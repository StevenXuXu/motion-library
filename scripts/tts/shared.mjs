export function requiredString(value, name) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${name} 不能为空。请检查 .env.tts 或调用参数。`);
  }
  return value.trim();
}

export function httpEndpoint(value, name) {
  let endpoint;
  try {
    endpoint = new URL(value);
  } catch {
    throw new Error(`${name} 必须是有效的 HTTP(S) URL。`);
  }
  if (!['https:', 'http:'].includes(endpoint.protocol) || endpoint.username || endpoint.password) {
    throw new Error(`${name} 必须是无用户名和密码的 HTTP(S) URL。`);
  }
  return endpoint;
}

export function parseTimeout(value, name) {
  const timeoutMs = Number(value ?? 120000);
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0 || timeoutMs > 2147483647) {
    throw new Error(`${name} 必须是 1 到 2147483647 之间的整数。`);
  }
  return timeoutMs;
}

export function isWav(audio) {
  return audio.length >= 12 && audio.toString('ascii', 0, 4) === 'RIFF' && audio.toString('ascii', 8, 12) === 'WAVE';
}
