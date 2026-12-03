import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {mkdir, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseEnv} from 'node:util';

const ENV_FILE = fileURLToPath(new URL('../../.env.tts', import.meta.url));
const DEFAULT_ENDPOINT = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation';
const LANGUAGES = new Set([
  'Auto', 'Chinese', 'English', 'German', 'Italian', 'Portuguese',
  'Spanish', 'Japanese', 'Korean', 'French', 'Russian',
]);

function requiredString(value, name) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${name} 不能为空。请检查 .env.tts 或调用参数。`);
  }
  return value.trim();
}

function language(value) {
  if (!LANGUAGES.has(value)) {
    throw new Error(`不支持的 TTS 语种，可选值：${[...LANGUAGES].join(', ')}。`);
  }
  return value;
}

/** Node.js only. Process environment overrides the repository's .env.tts file. */
export function createTtsClient({envFile = ENV_FILE, env = process.env} = {}) {
  let fileEnv = {};
  try {
    fileEnv = parseEnv(readFileSync(envFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    if (envFile !== ENV_FILE) throw new Error('找不到指定的 TTS 环境变量文件。');
  }
  const settings = {...fileEnv, ...env};
  const apiKey = requiredString(settings.DASHSCOPE_API_KEY, 'DASHSCOPE_API_KEY');
  const config = Object.freeze({
    endpoint: requiredString(settings.QWEN_TTS_ENDPOINT ?? DEFAULT_ENDPOINT, 'QWEN_TTS_ENDPOINT'),
    model: requiredString(settings.QWEN_TTS_MODEL ?? 'qwen3-tts-flash', 'QWEN_TTS_MODEL'),
    voice: requiredString(settings.QWEN_TTS_VOICE ?? 'Cherry', 'QWEN_TTS_VOICE'),
    language: language(settings.QWEN_TTS_LANGUAGE ?? 'Chinese'),
    timeoutMs: Number(settings.QWEN_TTS_TIMEOUT_MS ?? 120000),
  });
  let endpoint;
  try {
    endpoint = new URL(config.endpoint);
  } catch {
    throw new Error('QWEN_TTS_ENDPOINT 必须是有效的 HTTP(S) URL。');
  }
  if (!['https:', 'http:'].includes(endpoint.protocol) || endpoint.username || endpoint.password) {
    throw new Error('QWEN_TTS_ENDPOINT 必须是无用户名和密码的 HTTP(S) URL。');
  }
  if (!Number.isSafeInteger(config.timeoutMs) || config.timeoutMs <= 0 || config.timeoutMs > 2147483647) {
    throw new Error('QWEN_TTS_TIMEOUT_MS 必须是 1 到 2147483647 之间的整数。');
  }

  async function request(url, options, consume, stage) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(config.timeoutMs),
        // Do not forward credentials through redirects from the API endpoint.
        redirect: stage === '合成' ? 'error' : 'follow',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await consume(response);
    } catch (error) {
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        throw new Error(`TTS ${stage}超时（${config.timeoutMs} ms）。`);
      }
      // Avoid logging signed audio URLs, request bodies, or credentials.
      const status = /^HTTP \d{3}$/.test(error.message) ? `（${error.message}）` : '';
      throw new Error(`TTS ${stage}失败${status}，请检查网络、地域与 API Key 配置。`);
    }
  }

  async function synthesize(text, options = {}) {
    const inputText = requiredString(text, 'TTS text');
    if ([...inputText].length > 600) {
      throw new Error('Qwen-TTS 单次最多支持 600 字符，请按旁白句子分段调用。');
    }
    const model = requiredString(options.model ?? config.model, 'model');
    const voice = requiredString(options.voice ?? config.voice, 'voice');
    const inputLanguage = language(options.language ?? config.language);
    const result = await request(config.endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        input: {text: inputText, voice, language_type: inputLanguage},
      }),
    }, (response) => response.json(), '合成');

    if (!result || result.code || (result.status_code !== undefined && result.status_code !== 200)) {
      throw new Error('TTS API 返回业务错误，请在百炼控制台检查模型权限、额度和请求记录。');
    }
    const audio = result.output?.audio;
    let audioUrl;
    try {
      audioUrl = new URL(audio?.url);
      if (!['https:', 'http:'].includes(audioUrl.protocol) || audioUrl.username || audioUrl.password) throw new Error();
    } catch {
      throw new Error('TTS API 未返回有效的完整音频 URL。');
    }
    // The non-streaming API returns a complete WAV at audio.url (valid for 24h).
    // Download immediately; never send the API key to the audio host.
    const bytes = await request(audioUrl, {}, async (response) => Buffer.from(await response.arrayBuffer()), '音频下载');
    if (bytes.length < 12 || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WAVE') {
      throw new Error('TTS 下载结果不是有效的 WAV 音频。');
    }
    return {
      audio: bytes,
      model,
      voice,
      language: inputLanguage,
      requestId: result.request_id,
      audioId: audio.id,
      expiresAt: audio.expires_at,
      usage: result.usage,
    };
  }

  async function synthesizeToFile(text, outputPath, options = {}) {
    if (typeof outputPath !== 'string' || path.extname(outputPath).toLowerCase() !== '.wav') {
      throw new Error('TTS 输出路径必须以 .wav 结尾，其他格式请用 ffmpeg 转换。');
    }
    const {audio, ...metadata} = await synthesize(text, options);
    const resolvedPath = path.resolve(outputPath);
    const temporaryPath = `${resolvedPath}.${randomUUID()}.tmp`;
    await mkdir(path.dirname(resolvedPath), {recursive: true});
    try {
      await writeFile(temporaryPath, audio, {flag: 'wx'});
      await rename(temporaryPath, resolvedPath);
    } finally {
      await rm(temporaryPath, {force: true});
    }
    return {outputPath: resolvedPath, ...metadata};
  }

  // config is safe to use in narration metadata; it deliberately excludes apiKey.
  return {config, synthesize, synthesizeToFile};
}
