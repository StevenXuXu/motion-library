import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import test from 'node:test';
import {createTtsClient} from './index.mjs';

const run = promisify(execFile);
const KEY = 'test-key-do-not-log';
// A real, short PCM WAV, suitable for checking the downloaded file byte for byte.
const wav = Buffer.alloc(44 + 4800 * 2);
wav.write('RIFF');
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(24000, 24);
wav.writeUInt32LE(48000, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(wav.length - 44, 40);

async function fixture(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'motion-tts-test-'));
  const envFile = path.join(directory, '.env.tts');
  await writeFile(envFile, '');
  const requests = [];
  let origin;
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, origin);
    const mode = url.searchParams.get('mode');
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    requests.push({path: url.pathname, headers: req.headers, body: Buffer.concat(chunks).toString()});
    if (mode === 'slow') return;
    if (url.pathname === '/audio.wav') {
      if (mode === 'download-slow') return;
      if (mode === 'download-error') {
        res.writeHead(503).end();
      } else {
        res.end(mode === 'invalid-audio' ? '<html>error</html>' : wav);
      }
      return;
    }
    if (mode === 'http-error') return res.writeHead(401).end(KEY);
    if (mode === 'redirect') return res.writeHead(302, {Location: `${origin}/api`}).end();
    if (mode === 'malformed-json') return res.end('not json');
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(mode === 'business-error' ? {code: 'InvalidApiKey', message: KEY} : {
      status_code: 200,
      request_id: 'request-1',
      output: {audio: mode === 'missing-audio' ? {} : {
        url: `${origin}/audio.wav?mode=${mode ?? ''}`,
        id: 'audio-1',
        expires_at: 1234567890,
      }},
      usage: {characters: 2},
    }));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await rm(directory, {recursive: true, force: true});
  });
  const env = {DASHSCOPE_API_KEY: KEY, QWEN_TTS_ENDPOINT: `${origin}/api`};
  const client = (mode, extra = {}) => createTtsClient({
    envFile,
    env: {...env, QWEN_TTS_ENDPOINT: `${origin}/api?mode=${mode ?? ''}`, ...extra},
  });
  return {directory, envFile, requests, env, client};
}

test('sends the documented HTTP payload, downloads WAV without credentials, and returns metadata', async (t) => {
  const f = await fixture(t);
  const tts = f.client();
  const output = path.join(f.directory, 'nested', 'voice.wav');
  const result = await tts.synthesizeToFile('  你好  ', output, {voice: 'Ethan', language: 'Auto'});
  assert.deepEqual(JSON.parse(f.requests[0].body), {
    model: 'qwen3-tts-flash', input: {text: '你好', voice: 'Ethan', language_type: 'Auto'},
  });
  assert.equal(f.requests[0].headers.authorization, `Bearer ${KEY}`);
  assert.equal(f.requests[1].headers.authorization, undefined);
  assert.deepEqual(await readFile(output), wav);
  assert.equal(result.audioId, 'audio-1');
  assert.equal(result.requestId, 'request-1');
  assert.equal(result.usage.characters, 2);
  assert.equal(result.voice, 'Ethan');
  assert.equal(JSON.stringify(tts.config).includes(KEY), false);
  assert.deepEqual(await readdir(path.dirname(output)), ['voice.wav']);
});

test('loads a specified env file independent of cwd and lets process settings override it', async (t) => {
  const f = await fixture(t);
  await writeFile(f.envFile, `DASHSCOPE_API_KEY="${KEY}"\nQWEN_TTS_ENDPOINT=${f.env.QWEN_TTS_ENDPOINT}\nQWEN_TTS_VOICE=Cherry\nQWEN_TTS_LANGUAGE=English\n`);
  const tts = createTtsClient({envFile: f.envFile, env: {QWEN_TTS_VOICE: 'Ethan'}});
  await tts.synthesize('Hello');
  assert.equal(tts.config.voice, 'Ethan');
  assert.equal(JSON.parse(f.requests[0].body).input.language_type, 'English');
});

test('validates credentials, configuration, text length, language and output format before requesting', async (t) => {
  const f = await fixture(t);
  assert.throws(() => f.client('', {DASHSCOPE_API_KEY: ''}), /DASHSCOPE_API_KEY/);
  assert.throws(() => f.client('', {QWEN_TTS_TIMEOUT_MS: 'NaN'}), /TIMEOUT_MS/);
  assert.throws(() => f.client('', {QWEN_TTS_ENDPOINT: 'ftp://example.com'}), /HTTP\(S\)/);
  assert.throws(() => f.client('', {QWEN_TTS_LANGUAGE: 'invalid'}), /语种/);
  const tts = f.client();
  await assert.rejects(tts.synthesize('  '), /不能为空/);
  await assert.rejects(tts.synthesize('中'.repeat(601)), /600/);
  await assert.rejects(tts.synthesize('hello', {language: 'invalid'}), /语种/);
  await assert.rejects(tts.synthesizeToFile('hello', 'voice.mp3'), /wav/);
  assert.equal(f.requests.length, 0);
  // Count Unicode code points rather than UTF-16 code units.
  await tts.synthesize('😀'.repeat(600));
  assert.equal(f.requests.length, 2);
});

test('reports HTTP, business and malformed responses without exposing secrets', async (t) => {
  const f = await fixture(t);
  for (const mode of ['http-error', 'business-error', 'malformed-json', 'missing-audio']) {
    await assert.rejects(f.client(mode).synthesize('你好'), (error) => {
      assert.match(error.message, /TTS/);
      assert.equal(error.message.includes(KEY), false);
      return true;
    });
  }
});

test('keeps an existing output intact when download fails or is not WAV', async (t) => {
  const f = await fixture(t);
  const output = path.join(f.directory, 'voice.wav');
  await writeFile(output, 'existing audio');
  for (const mode of ['download-error', 'invalid-audio']) {
    await assert.rejects(f.client(mode).synthesizeToFile('你好', output), /TTS/);
    assert.equal(await readFile(output, 'utf8'), 'existing audio');
  }
  assert.deepEqual((await readdir(f.directory)).sort(), ['.env.tts', 'voice.wav']);
});

test('times out stalled synthesis and download requests', async (t) => {
  const f = await fixture(t);
  await assert.rejects(f.client('slow', {QWEN_TTS_TIMEOUT_MS: '50'}).synthesize('你好'), /超时/);
  await assert.rejects(f.client('download-slow', {QWEN_TTS_TIMEOUT_MS: '50'}).synthesize('你好'), /音频下载超时/);
});

test('does not follow synthesis redirects with credentials', async (t) => {
  const f = await fixture(t);
  await assert.rejects(f.client('redirect').synthesize('你好'), /合成失败/);
  assert.equal(f.requests.length, 1);
});

test('CLI works from another directory for inline text and text files', async (t) => {
  const f = await fixture(t);
  const cli = fileURLToPath(new URL('./cli.mjs', import.meta.url));
  const options = {cwd: f.directory, env: {...process.env, ...f.env, QWEN_TTS_VOICE: 'Cherry', QWEN_TTS_LANGUAGE: 'Chinese'}};
  const inline = await run(process.execPath, [cli, '--text', '你好', '--out', 'inline.wav'], options);
  assert.match(inline.stdout, /TTS 已生成/);
  await writeFile(path.join(f.directory, 'narration.txt'), '你好');
  await run(process.execPath, [cli, '--text-file', 'narration.txt', '--out', 'file.wav'], options);
  assert.deepEqual(await readFile(path.join(f.directory, 'inline.wav')), wav);
  assert.deepEqual(await readFile(path.join(f.directory, 'file.wav')), wav);
  await assert.rejects(run(process.execPath, [cli, '--text', '你好', '--text-file', 'narration.txt', '--out', 'bad.wav'], options));
});
