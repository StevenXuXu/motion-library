import {httpEndpoint, isWav, parseTimeout, requiredString} from './shared.mjs';

const DEFAULT_ENDPOINT = 'https://api.elevenlabs.io/v1/text-to-speech';
const DEFAULT_MODEL = 'eleven_multilingual_v2';

export function createElevenLabsClient(settings) {
  const apiKey = requiredString(settings.ELEVENLABS_API_KEY, 'ELEVENLABS_API_KEY');
  const config = Object.freeze({
    endpoint: requiredString(settings.ELEVENLABS_TTS_ENDPOINT ?? DEFAULT_ENDPOINT, 'ELEVENLABS_TTS_ENDPOINT'),
    model: requiredString(settings.ELEVENLABS_TTS_MODEL ?? DEFAULT_MODEL, 'ELEVENLABS_TTS_MODEL'),
    voice: settings.ELEVENLABS_VOICE_ID?.trim() || undefined,
    language: 'Auto',
    outputFormat: 'wav_24000',
    timeoutMs: parseTimeout(settings.ELEVENLABS_TTS_TIMEOUT_MS, 'ELEVENLABS_TTS_TIMEOUT_MS'),
  });
  const endpoint = httpEndpoint(config.endpoint, 'ELEVENLABS_TTS_ENDPOINT');

  async function synthesize(text, options = {}) {
    const inputText = requiredString(text, 'TTS text');
    const voice = requiredString(options.voice ?? config.voice, 'ElevenLabs 音色 ID（ELEVENLABS_VOICE_ID）');
    if (!/^[A-Za-z0-9_-]+$/.test(voice)) {
      throw new Error('ElevenLabs 音色 ID 只能包含字母、数字、下划线和连字符。');
    }
    const model = requiredString(options.model ?? config.model, 'model');
    const language = options.language ?? config.language;
    const body = {text: inputText, model_id: model};
    if (language !== 'Auto') {
      if (model === DEFAULT_MODEL) {
        throw new Error('ElevenLabs 的 eleven_multilingual_v2 自动识别语种，--language 请留空或使用 Auto。');
      }
      if (typeof language !== 'string' || !/^[a-z]{2}$/.test(language)) {
        throw new Error('ElevenLabs 语种须使用 ISO 639-1 语言代码，如 zh、en，或使用 Auto。');
      }
      body.language_code = language;
    }

    const url = new URL(endpoint);
    url.pathname = `${url.pathname.replace(/\/$/, '')}/${voice}`;
    url.searchParams.set('output_format', config.outputFormat);
    let audio;
    let requestId;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {'xi-api-key': apiKey, 'Content-Type': 'application/json'},
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(config.timeoutMs),
        redirect: 'error',
      });
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error(`HTTP ${response.status}`);
      }
      audio = Buffer.from(await response.arrayBuffer());
      requestId = response.headers.get('request-id') ?? undefined;
    } catch (error) {
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        throw new Error(`ElevenLabs TTS 合成超时（${config.timeoutMs} ms）。`);
      }
      const status = /^HTTP \d{3}$/.test(error.message) ? `（${error.message}）` : '';
      throw new Error(`ElevenLabs TTS 合成失败${status}，请检查网络、API Key、音色 ID 与账户额度。`);
    }
    if (audio.length <= 44 || !isWav(audio)) {
      throw new Error('ElevenLabs TTS 未返回有效的 WAV 音频。');
    }
    return {audio, model, voice, language, requestId};
  }

  return {config, synthesize};
}
