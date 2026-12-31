/**
 * Provider adapters: OpenAI-compatible Chat Completions, Anthropic Messages,
 * and Google Gemini generateContent — all streamed over SSE.
 *
 * API keys are only ever read from the config passed in by the background
 * service worker; nothing here is imported by content scripts or pages.
 */

import { PROVIDERS, getOriginPattern } from '../shared/settings.js';
import {
  LinguaError,
  badResponse,
  httpError,
  payloadError,
} from './errors.js';
import { ERROR_CODES } from '../shared/messages.js';

const ANTHROPIC_VERSION = '2023-06-01';

function trimBase(baseUrl) {
  return String(baseUrl || '').trim().replace(/\/+$/, '');
}

/** Resolve an OpenAI-compatible Chat Completions URL from a user-supplied base. */
export function resolveOpenAIEndpoint(baseUrl) {
  const raw = trimBase(baseUrl);
  if (!raw) return '';
  if (/\/chat\/completions$/i.test(raw)) return raw;
  try {
    const parsed = new URL(raw);
    // DeepSeek's official base is https://api.deepseek.com (its /v1 prefix is compatibility-only).
    if (/(^|\.)deepseek\.com$/i.test(parsed.hostname) && (parsed.pathname === '/' || parsed.pathname === '')) {
      return `${parsed.origin}/chat/completions`;
    }
  } catch {
    // fall through to generic handling; fetchChecked will report an invalid URL as a network error
  }
  if (/\/v\d+(?:\.\d+)?(?:alpha|beta)?$/i.test(raw)) return `${raw}/chat/completions`;
  return `${raw}/v1/chat/completions`;
}

/** Resolve an Anthropic Messages URL from a user-supplied base. */
export function resolveAnthropicEndpoint(baseUrl) {
  const raw = trimBase(baseUrl);
  if (!raw) return '';
  if (/\/v1\/messages$/i.test(raw)) return raw;
  if (/\/v1$/i.test(raw)) return `${raw}/messages`;
  return `${raw}/v1/messages`;
}

/** Resolve a Gemini SSE URL from a user-supplied base and model. */
export function resolveGeminiEndpoint(baseUrl, model) {
  const raw = trimBase(baseUrl);
  if (!raw) return '';
  let url;
  if (/:streamGenerateContent/i.test(raw)) {
    url = raw;
  } else {
    const root = /\/v1(?:beta)?$/i.test(raw) ? raw : `${raw}/v1beta`;
    url = `${root}/models/${encodeURIComponent(model || '')}:streamGenerateContent`;
  }
  if (!/[?&]alt=sse(?:&|$)/i.test(url)) url += `${url.includes('?') ? '&' : '?'}alt=sse`;
  return url;
}

/**
 * Incrementally parse a Server-Sent Events byte stream.
 * Yields `{ event, data }` for each dispatched event.
 */
export async function* readSSE(body) {
  if (!body) return;
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let dataLines = [];
  let eventName = '';

  function* takeLine(rawLine) {
    let line = rawLine;
    if (line.endsWith('\r')) line = line.slice(0, -1);
    if (line === '') {
      if (dataLines.length) {
        const data = dataLines.join('\n');
        const event = eventName;
        dataLines = [];
        eventName = '';
        yield { event, data };
      } else {
        eventName = '';
      }
      return;
    }
    if (line.startsWith(':')) return; // comment / keepalive
    const colon = line.indexOf(':');
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? '' : line.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    if (field === 'data') dataLines.push(value);
    else if (field === 'event') eventName = value;
  }

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newline;
      while ((newline = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, newline);
        buffer = buffer.slice(newline + 1);
        yield* takeLine(line);
      }
    }
    buffer += decoder.decode();
    if (buffer.length) yield* takeLine(buffer);
    // Dispatch a trailing event that wasn't followed by a blank line.
    if (dataLines.length) {
      const data = dataLines.join('\n');
      const event = eventName;
      dataLines = [];
      eventName = '';
      yield { event, data };
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // The stream may already be closed or aborted.
    }
  }
}

/** Yield SSE events from an already-read string (used for non-SSE content types that carry SSE). */
export function* readSSEText(text) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
  let dataLines = [];
  let eventName = '';
  for (const line of lines) {
    if (line === '') {
      if (dataLines.length) {
        yield { event: eventName, data: dataLines.join('\n') };
        dataLines = [];
      }
      eventName = '';
      continue;
    }
    if (line.startsWith(':')) continue;
    const colon = line.indexOf(':');
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? '' : line.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    if (field === 'data') dataLines.push(value);
    else if (field === 'event') eventName = value;
  }
  if (dataLines.length) yield { event: eventName, data: dataLines.join('\n') };
}

async function transportError(url, original) {
  const origin = (() => {
    try {
      return new URL(url).origin;
    } catch {
      return '';
    }
  })();
  let permitted = true;
  const pattern = getOriginPattern(url);
  if (pattern && typeof chrome !== 'undefined' && chrome.permissions?.contains) {
    try {
      permitted = await chrome.permissions.contains({ origins: [pattern] });
    } catch {
      permitted = true;
    }
  }
  if (!permitted) {
    return new LinguaError(
      `尚未授权访问 ${origin}。请打开设置 → AI 服务，点击「测试并连接」，在浏览器提示中允许访问后重试。`,
      { code: ERROR_CODES.HOST_PERMISSION, retryable: false },
    );
  }
  return new LinguaError(
    `无法连接到 ${origin || 'API 服务'}。请检查网络或代理设置${original?.message ? `（${String(original.message).slice(0, 120)}）` : ''}。`,
    { code: ERROR_CODES.NETWORK, retryable: true },
  );
}

async function fetchChecked(url, init, providerLabel) {
  if (!url) {
    throw new LinguaError('API 地址为空，请先在设置中填写。', { code: ERROR_CODES.NOT_CONFIGURED });
  }
  let response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    if (error?.name === 'AbortError' || init?.signal?.aborted) throw error;
    throw await transportError(url, error);
  }
  if (!response.ok) {
    let raw = '';
    try {
      raw = await response.text();
    } catch {
      // ignore unreadable error bodies
    }
    throw httpError(response.status, providerLabel, raw, response.headers);
  }
  return response;
}

function isEventStream(response) {
  return (response.headers.get('content-type') || '').toLowerCase().includes('text/event-stream');
}

function asArray(value) {
  return Array.isArray(value) ? value : [value];
}

function extractOpenAIText(payload) {
  let text = '';
  for (const item of asArray(payload)) {
    if (!item) continue;
    if (item.error) throw item.error;
    for (const choice of item.choices || []) {
      if (typeof choice?.delta?.content === 'string') text += choice.delta.content;
      else if (typeof choice?.message?.content === 'string') text += choice.message.content;
      else if (typeof choice?.text === 'string') text += choice.text;
    }
  }
  return text;
}

function extractAnthropicText(payload) {
  let text = '';
  for (const item of asArray(payload)) {
    if (!item) continue;
    if (item.type === 'error' || item.error) throw item.error || item;
    if (typeof item.completion === 'string') text += item.completion;
    if (Array.isArray(item.content)) {
      for (const block of item.content) {
        if (block?.type === 'text' && typeof block.text === 'string') text += block.text;
      }
    }
  }
  return text;
}

function extractGeminiText(payload) {
  let text = '';
  const finishReasons = [];
  for (const item of asArray(payload)) {
    if (!item) continue;
    if (item.error) throw item.error;
    if (item.promptFeedback?.blockReason) {
      const reason = item.promptFeedback.blockReason;
      throw new LinguaError(`Gemini 出于安全策略拦截了该请求（${reason}）。请调整文本后重试。`, {
        code: ERROR_CODES.BAD_RESPONSE,
      });
    }
    for (const candidate of item.candidates || []) {
      for (const part of candidate?.content?.parts || []) {
        if (typeof part?.text === 'string' && !part.thought) text += part.text;
      }
      if (candidate?.finishReason) finishReasons.push(candidate.finishReason);
    }
  }
  return { text, finishReasons };
}

function geminiFinishError(reasons) {
  const reason = reasons.find((r) => r && r !== 'STOP' && r !== 'MAX_TOKENS') || reasons[reasons.length - 1] || '';
  if (reason && reason !== 'STOP' && reason !== 'MAX_TOKENS') {
    return new LinguaError(`Gemini 未能完成翻译（${reason}）。请调整内容或更换模型后重试。`, {
      code: ERROR_CODES.BAD_RESPONSE,
    });
  }
  return badResponse('Gemini');
}

async function* streamOpenAI({ config, system, messages, signal, onOpen, providerLabel }) {
  const url = resolveOpenAIEndpoint(config.baseUrl);
  const headers = { 'Content-Type': 'application/json' };
  if (config.apiKey) headers.Authorization = `Bearer ${config.apiKey}`;
  const body = {
    model: config.model,
    messages: [{ role: 'system', content: system }, ...messages],
    stream: true,
  };
  // DeepSeek's official API defaults to thinking mode; only send this flag when the user enabled it.
  if (config.disableThinking) body.thinking = { type: 'disabled' };

  const response = await fetchChecked(url, { method: 'POST', headers, body: JSON.stringify(body), signal }, providerLabel);
  let opened = false;
  const markOpen = () => {
    if (!opened) {
      opened = true;
      onOpen?.();
    }
  };

  let sawAnyEvent = false;
  const handlePayload = (payload) => {
    if (payload?.error) throw payloadError(payload.error, providerLabel);
    markOpen();
    return extractOpenAIText(payload);
  };

  if (isEventStream(response)) {
    for await (const { data } of readSSE(response.body)) {
      const trimmed = String(data || '').trim();
      if (!trimmed) continue;
      if (trimmed === '[DONE]') break;
      let payload;
      try {
        payload = JSON.parse(trimmed);
      } catch {
        continue;
      }
      sawAnyEvent = true;
      const text = handlePayload(payload);
      if (text) yield text;
    }
  } else {
    const raw = await response.text();
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      if (/^\s*(?:data:|event:)/m.test(raw)) {
        for (const { data } of readSSEText(raw)) {
          const trimmed = String(data || '').trim();
          if (!trimmed || trimmed === '[DONE]') continue;
          try {
            const item = JSON.parse(trimmed);
            sawAnyEvent = true;
            const text = handlePayload(item);
            if (text) yield text;
          } catch (error) {
            if (error instanceof LinguaError) throw error;
          }
        }
      } else {
        throw badResponse(providerLabel);
      }
    }
    if (payload !== undefined) {
      sawAnyEvent = true;
      const text = handlePayload(payload);
      if (text) yield text;
    }
  }

  if (!sawAnyEvent) throw badResponse(providerLabel);
  if (!opened) markOpen();
}

async function* streamAnthropic({ config, system, messages, signal, onOpen, providerLabel }) {
  const url = resolveAnthropicEndpoint(config.baseUrl);
  const headers = {
    'Content-Type': 'application/json',
    'anthropic-version': ANTHROPIC_VERSION,
    'anthropic-dangerous-direct-browser-access': 'true',
  };
  if (config.apiKey) headers['x-api-key'] = config.apiKey;
  const body = {
    model: config.model,
    max_tokens: 8192,
    system,
    messages,
    stream: true,
  };
  const response = await fetchChecked(url, { method: 'POST', headers, body: JSON.stringify(body), signal }, providerLabel);
  let opened = false;
  const markOpen = () => {
    if (!opened) {
      opened = true;
      onOpen?.();
    }
  };

  let sawAnyEvent = false;
  if (isEventStream(response)) {
    for await (const { data } of readSSE(response.body)) {
      const trimmed = String(data || '').trim();
      if (!trimmed || trimmed === '[DONE]') continue;
      let payload;
      try {
        payload = JSON.parse(trimmed);
      } catch {
        continue;
      }
      sawAnyEvent = true;
      if (payload.type === 'error' || payload.error) throw payloadError(payload.error || payload, providerLabel);
      markOpen();
      if (payload.type === 'content_block_delta' && payload.delta?.type === 'text_delta' && payload.delta.text) {
        yield payload.delta.text;
      } else if (
        payload.type === 'content_block_start' &&
        payload.content_block?.type === 'text' &&
        typeof payload.content_block.text === 'string' &&
        payload.content_block.text
      ) {
        yield payload.content_block.text;
      }
    }
  } else {
    const raw = await response.text();
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      throw badResponse(providerLabel);
    }
    sawAnyEvent = true;
    if (payload.type === 'error' || payload.error) throw payloadError(payload.error || payload, providerLabel);
    markOpen();
    const text = extractAnthropicText(payload);
    if (text) yield text;
  }
  if (!sawAnyEvent) throw badResponse(providerLabel);
}

async function* streamGemini({ config, system, messages, signal, onOpen, providerLabel }) {
  const url = resolveGeminiEndpoint(config.baseUrl, config.model);
  const headers = { 'Content-Type': 'application/json' };
  if (config.apiKey) headers['x-goog-api-key'] = config.apiKey;
  const contents = messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }],
  }));
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents,
  };
  const response = await fetchChecked(url, { method: 'POST', headers, body: JSON.stringify(body), signal }, providerLabel);
  let opened = false;
  const markOpen = () => {
    if (!opened) {
      opened = true;
      onOpen?.();
    }
  };
  let anyText = false;
  const finishReasons = [];
  let sawAnyEvent = false;

  const handlePayload = (payload) => {
    if (payload?.error) throw payloadError(payload.error, providerLabel);
    markOpen();
    const { text, finishReasons: reasons } = extractGeminiText(payload);
    finishReasons.push(...reasons);
    return text;
  };

  if (isEventStream(response)) {
    for await (const { data } of readSSE(response.body)) {
      const trimmed = String(data || '').trim();
      if (!trimmed || trimmed === '[DONE]') continue;
      let payload;
      try {
        payload = JSON.parse(trimmed);
      } catch {
        continue;
      }
      sawAnyEvent = true;
      const text = handlePayload(payload);
      if (text) {
        anyText = true;
        yield text;
      }
    }
  } else {
    const raw = await response.text();
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      throw badResponse(providerLabel);
    }
    sawAnyEvent = true;
    const text = handlePayload(payload);
    if (text) {
      anyText = true;
      yield text;
    }
  }

  if (!sawAnyEvent) throw badResponse(providerLabel);
  if (!anyText) throw geminiFinishError(finishReasons);
}

/**
 * Stream plain text deltas from the configured provider.
 *
 * @param {object} params
 * @param {{provider:string, baseUrl:string, model:string, apiKey:string, disableThinking?:boolean}} params.config
 * @param {string} params.system
 * @param {{role:'user'|'assistant', content:string}[]} params.messages
 * @param {AbortSignal} [params.signal]
 * @param {() => void} [params.onOpen] called once the HTTP response and first event are valid
 * @returns {AsyncGenerator<string>}
 */
export async function* streamChat({ config, system, messages, signal, onOpen = () => {} }) {
  const provider = config?.provider;
  const label = PROVIDERS[provider]?.label || 'AI 服务';
  const params = { config, system, messages, signal, onOpen, providerLabel: label };
  if (provider === 'openai') {
    yield* streamOpenAI(params);
  } else if (provider === 'anthropic') {
    yield* streamAnthropic(params);
  } else if (provider === 'gemini') {
    yield* streamGemini(params);
  } else {
    throw new LinguaError(`不支持的服务商：${provider || '未知'}`, { code: ERROR_CODES.NOT_CONFIGURED });
  }
}
