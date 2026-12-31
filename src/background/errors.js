import { ERROR_CODES } from '../shared/messages.js';

export class LinguaError extends Error {
  /**
   * @param {string} message user-facing Chinese message
   * @param {{code?: string, status?: number, retryable?: boolean, retryAfterMs?: number, detail?: string}} [meta]
   */
  constructor(message, meta = {}) {
    super(message);
    this.name = 'LinguaError';
    this.code = meta.code || ERROR_CODES.UNKNOWN;
    this.status = meta.status || 0;
    this.retryable = Boolean(meta.retryable);
    this.retryAfterMs = meta.retryAfterMs || 0;
    this.detail = meta.detail || '';
  }
}

/** Pull a concise human-readable detail out of a provider error body. */
export function extractErrorDetail(rawText) {
  const raw = String(rawText || '').trim();
  if (!raw) return '';
  try {
    const parsed = JSON.parse(raw);
    const err = parsed?.error ?? parsed;
    const detail =
      (typeof err === 'string' && err) ||
      err?.message ||
      err?.detail ||
      err?.msg ||
      (Array.isArray(err) ? err.map((item) => item?.message || '').filter(Boolean).join('; ') : '') ||
      '';
    return String(detail).replace(/\s+/g, ' ').trim().slice(0, 220);
  } catch {
    return raw
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220);
  }
}

function retryAfterFromHeaders(headers) {
  const value = headers?.get?.('retry-after');
  if (!value) return 0;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.min(Math.max(0, seconds * 1000), 5000);
  const date = Date.parse(value);
  if (Number.isFinite(date)) return Math.min(Math.max(0, date - Date.now()), 5000);
  return 0;
}

/** Map an HTTP error response from a provider into a friendly LinguaError. */
export function httpError(status, providerLabel, rawText, headers) {
  const detail = extractErrorDetail(rawText);
  const suffix = detail ? ` 服务商提示：${detail}` : '';
  const retryAfterMs = retryAfterFromHeaders(headers);

  if (status === 402) {
    return new LinguaError(`账户余额不足（402）。请到服务商控制台充值，或检查套餐额度后再试。${suffix}`, {
      code: ERROR_CODES.RATE_LIMIT,
      status,
      retryable: false,
      detail,
    });
  }
  if (status === 401 || status === 403) {
    return new LinguaError(`${providerLabel} 拒绝了请求（${status}）。请检查 API Key 是否正确、是否有该模型的权限，以及账号状态。${suffix}`, {
      code: ERROR_CODES.AUTH,
      status,
      detail,
    });
  }
  if (status === 404) {
    return new LinguaError(`接口或模型不存在（404）。请检查设置中的 API 地址与模型名称。${suffix}`, {
      code: ERROR_CODES.NOT_FOUND,
      status,
      detail,
    });
  }
  if (status === 429) {
    return new LinguaError(`请求过于频繁或额度不足（429）。请检查服务商余额与限流，稍后再试。${suffix}`, {
      code: ERROR_CODES.RATE_LIMIT,
      status,
      retryable: true,
      retryAfterMs,
      detail,
    });
  }
  if (status === 408) {
    return new LinguaError(`服务商请求超时（408）。请稍后重试。${suffix}`, {
      code: ERROR_CODES.TIMEOUT,
      status,
      retryable: true,
      retryAfterMs,
      detail,
    });
  }
  if (status >= 500) {
    return new LinguaError(`服务商暂时不可用（${status}）。请稍后重试。${suffix}`, {
      code: ERROR_CODES.SERVER,
      status,
      retryable: true,
      retryAfterMs: retryAfterMs || 900,
      detail,
    });
  }
  return new LinguaError(`请求失败（${status}）。请检查 API 地址、模型名称与请求参数。${suffix}`, {
    code: ERROR_CODES.BAD_REQUEST,
    status,
    detail,
  });
}

/** Map an in-payload error object (HTTP 200) into a LinguaError. */
export function payloadError(errorObject, providerLabel, status = 0) {
  const detail = extractErrorDetail(JSON.stringify({ error: errorObject }));
  const lower = detail.toLowerCase();
  let code = ERROR_CODES.BAD_RESPONSE;
  let retryable = false;
  if (/rate|quota|limit|余额|额度/.test(lower)) {
    code = ERROR_CODES.RATE_LIMIT;
    retryable = true;
  } else if (/api.?key|unauthor|authentication|permission|forbidden|invalid.*key/.test(lower)) {
    code = ERROR_CODES.AUTH;
  } else if (/model.*(not|does not|unknown)|not found|不存在/.test(lower)) {
    code = ERROR_CODES.NOT_FOUND;
  }
  return new LinguaError(`${providerLabel} 返回了错误：${detail || '未知错误'}`, {
    code,
    status,
    retryable,
    detail,
  });
}

export function badResponse(providerLabel, hint = '') {
  return new LinguaError(
    `${providerLabel} 返回了无法解析的内容，请确认该模型支持对话补全接口，或稍后重试。${hint ? ` ${hint}` : ''}`,
    { code: ERROR_CODES.BAD_RESPONSE },
  );
}

export function abortedError() {
  return new LinguaError('已停止。', { code: ERROR_CODES.ABORTED });
}

/** Normalize any thrown value into a LinguaError with a safe user-facing message. */
export function toLinguaError(error) {
  if (error instanceof LinguaError) return error;
  if (error?.name === 'AbortError') return abortedError();
  const message = String(error?.message || error || '');
  if (/abort/i.test(message) || /aborted/i.test(message)) return abortedError();
  if (/failed to fetch|networkerror|load failed|network request failed|fetch failed/i.test(message)) {
    return new LinguaError('网络请求失败。请检查网络连接、代理设置，或确认已在设置页授权访问该 API 域名。', {
      code: ERROR_CODES.NETWORK,
      retryable: true,
    });
  }
  return new LinguaError(`发生未知错误：${message.slice(0, 200) || '请稍后重试'}`, {
    code: ERROR_CODES.UNKNOWN,
  });
}
