/**
 * Task runner: validation, prompt building, streaming, retries, batching, caching.
 * Used by the background service worker (and directly unit-testable in Node).
 */

import { ERROR_CODES, PORT_EVENT, TASK } from '../shared/messages.js';
import {
  PROVIDERS,
  getActiveConfig,
  getConfigIssue,
  isConfigured,
} from '../shared/settings.js';
import {
  LinguaError,
  abortedError,
  badResponse,
  toLinguaError,
} from './errors.js';
import { streamChat } from './providers.js';
import {
  KINDS,
  buildChatPrompt,
  buildPageBatchPrompt,
  buildQuickPrompt,
  buildSelectionPrompt,
  buildSingleSegmentPrompt,
  buildTestPrompt,
  classifySelection,
  parsePageTranslations,
} from './prompts.js';
import { getCachedMany, pageCacheKey, setCachedMany } from './cache.js';

const MAX_SELECTION_CHARS = 12000;
const MAX_QUICK_CHARS = 8000;
const MAX_SEGMENTS = 24;
const MAX_SEGMENT_CHARS = 12000;
const MAX_BATCH_TOTAL = 24000;
const MAX_HISTORY_TURNS = 16;

function invalid(message) {
  return new LinguaError(`请求参数无效：${message}`, { code: ERROR_CODES.INVALID_REQUEST });
}

function providerLabel(config) {
  return PROVIDERS[config.provider]?.label || 'AI 服务';
}

function cleanContext(context) {
  const c = context && typeof context === 'object' ? context : {};
  return {
    title: typeof c.title === 'string' ? c.title.slice(0, 240) : '',
    sentence: typeof c.sentence === 'string' ? c.sentence.slice(0, 1200) : '',
    site: typeof c.site === 'string' ? c.site.slice(0, 120) : '',
  };
}

function requireText(value, label, max) {
  if (typeof value !== 'string' || !value.trim()) throw invalid(`${label}不能为空`);
  const text = value.replace(/\u0000/g, '').trim();
  if (!text) throw invalid(`${label}不能为空`);
  if (text.length > max) throw invalid(`${label}过长（上限 ${max} 字符）`);
  return text;
}

function validateKind(kind, text) {
  return KINDS.includes(kind) ? kind : classifySelection(text);
}

function validateHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (turn) =>
        turn &&
        (turn.role === 'user' || turn.role === 'assistant') &&
        typeof turn.content === 'string' &&
        turn.content.trim(),
    )
    .slice(-MAX_HISTORY_TURNS)
    .map((turn) => ({ role: turn.role, content: turn.content.slice(0, 8000) }));
}

function validateSegments(raw) {
  if (!Array.isArray(raw) || raw.length === 0) throw invalid('segments 不能为空');
  if (raw.length > MAX_SEGMENTS) throw invalid(`单批段落数过多（上限 ${MAX_SEGMENTS}）`);
  const seen = new Set();
  let total = 0;
  const segments = raw.map((segment, index) => {
    if (!segment || typeof segment !== 'object') throw invalid(`第 ${index + 1} 段格式不正确`);
    const rawId = segment.id;
    if (typeof rawId !== 'string' && typeof rawId !== 'number') throw invalid(`第 ${index + 1} 段缺少 id`);
    const id = String(rawId).trim();
    if (!id || id.length > 64) throw invalid(`第 ${index + 1} 段 id 不合法`);
    if (seen.has(id)) throw invalid(`段落 id 重复：${id}`);
    seen.add(id);
    const text = requireText(segment.text, `第 ${index + 1} 段`, MAX_SEGMENT_CHARS);
    total += text.length;
    return { id, text };
  });
  if (total > MAX_BATCH_TOTAL) throw invalid(`单批文本过长（上限 ${MAX_BATCH_TOTAL} 字符）`);
  return segments;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

function makeTimeout(parentSignal, ms) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, ms);
  const onParentAbort = () => controller.abort();
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort();
    else parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }
  return {
    signal: controller.signal,
    clear() {
      clearTimeout(timer);
      parentSignal?.removeEventListener('abort', onParentAbort);
    },
    didTimeout: () => timedOut,
    abort() {
      controller.abort();
    },
  };
}

function timeoutError() {
  return new LinguaError('请求超时了。请检查网络或服务商状态，稍后重试。', {
    code: ERROR_CODES.TIMEOUT,
    retryable: false,
  });
}

function mapRunError(error, timeout) {
  if (timeout.didTimeout()) return timeoutError();
  return toLinguaError(error);
}

/** Stream a selection/chat/quick translation, retrying once if nothing was emitted yet. */
async function runStreaming({ prompt, config, signal, onEvent, timeoutMs = 120000 }) {
  const label = providerLabel(config);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const timeout = makeTimeout(signal, timeoutMs);
    let attemptText = '';
    try {
      for await (const chunk of streamChat({
        config,
        system: prompt.system,
        messages: prompt.messages,
        signal: timeout.signal,
      })) {
        if (!chunk) continue;
        attemptText += chunk;
        onEvent({ event: PORT_EVENT.DELTA, text: chunk });
      }
      timeout.clear();
      if (!attemptText.trim()) throw badResponse(label);
      onEvent({ event: PORT_EVENT.DONE, text: attemptText });
      return;
    } catch (error) {
      timeout.clear();
      const mapped = mapRunError(error, timeout);
      const canRetry =
        attempt === 0 &&
        mapped.retryable &&
        !attemptText &&
        !signal.aborted &&
        mapped.code !== ERROR_CODES.ABORTED;
      if (canRetry) {
        await delay(Math.min(mapped.retryAfterMs || 800, 3000));
        continue;
      }
      throw mapped;
    }
  }
}

/** Collect a complete response with one retry on retryable failures. */
async function collectOnce(prompt, config, signal, timeoutMs) {
  const timeout = makeTimeout(signal, timeoutMs);
  try {
    let text = '';
    for await (const chunk of streamChat({
      config,
      system: prompt.system,
      messages: prompt.messages,
      signal: timeout.signal,
    })) {
      text += chunk;
    }
    timeout.clear();
    if (!text.trim()) throw badResponse(providerLabel(config));
    return text;
  } catch (error) {
    timeout.clear();
    throw mapRunError(error, timeout);
  }
}

async function collectWithRetry(prompt, config, signal, timeoutMs = 150000) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await collectOnce(prompt, config, signal, timeoutMs);
    } catch (error) {
      lastError = toLinguaError(error);
      const canRetry =
        attempt === 0 &&
        lastError.retryable &&
        !signal.aborted &&
        lastError.code !== ERROR_CODES.ABORTED;
      if (!canRetry) throw lastError;
      await delay(Math.min(lastError.retryAfterMs || 800, 3000));
    }
  }
  throw lastError;
}

async function mapLimit(items, limit, worker) {
  let cursor = 0;
  const runners = [];
  for (let i = 0; i < Math.min(limit, items.length); i += 1) {
    runners.push(
      (async () => {
        while (cursor < items.length) {
          const index = cursor;
          cursor += 1;
          await worker(items[index], index);
        }
      })(),
    );
  }
  await Promise.all(runners);
}

/** Translate page segments in a batch; recover missing segments individually; cache results. */
async function runPageBatch({ payload, settings, signal, onEvent }) {
  const config = getActiveConfig(settings);
  const pageTitle = typeof payload.pageTitle === 'string' ? payload.pageTitle.slice(0, 240) : '';
  const segments = validateSegments(payload.segments);
  const cacheEnabled = settings.cacheEnabled !== false;
  const readCache = cacheEnabled && payload.bypassCache !== true;
  const translations = {};
  const failed = [];

  const withKeys = await Promise.all(
    segments.map(async (segment) => ({
      ...segment,
      key: await pageCacheKey({ text: segment.text, settings, pageTitle }),
    })),
  );

  let remaining = withKeys;
  if (readCache) {
    const hits = await getCachedMany(withKeys.map((segment) => segment.key));
    remaining = [];
    for (const segment of withKeys) {
      if (typeof hits[segment.key] === 'string' && hits[segment.key]) translations[segment.id] = hits[segment.key];
      else remaining.push(segment);
    }
  }

  if (remaining.length) {
    const prompt = buildPageBatchPrompt(
      { segments: remaining.map(({ id, text }) => ({ id, text })), pageTitle },
      settings,
    );
    const raw = await collectWithRetry(prompt, config, signal, 150000);
    const parsed = parsePageTranslations(
      raw,
      remaining.map((segment) => segment.id),
    );
    const byId = new Map(remaining.map((segment) => [segment.id, segment]));
    const toCache = [];
    for (const [id, value] of Object.entries(parsed.translations)) {
      const trimmed = String(value || '').trim();
      if (!trimmed) continue;
      translations[id] = trimmed;
      const segment = byId.get(id);
      if (segment) toCache.push({ key: segment.key, value: trimmed });
    }

    const missing = parsed.missing.map((id) => byId.get(id)).filter(Boolean);
    await mapLimit(missing, 2, async (segment) => {
      if (signal.aborted) throw abortedError();
      try {
        const singlePrompt = buildSingleSegmentPrompt({ text: segment.text, pageTitle }, settings);
        const value = (await collectWithRetry(singlePrompt, config, signal, 90000)).trim();
        if (!value) throw badResponse(providerLabel(config));
        translations[segment.id] = value;
        if (cacheEnabled) toCache.push({ key: segment.key, value });
      } catch (error) {
        const mapped = toLinguaError(error);
        if (mapped.code === ERROR_CODES.ABORTED || signal.aborted) throw mapped;
        failed.push(segment.id);
      }
    });

    if (signal.aborted) throw abortedError();
    if (cacheEnabled && toCache.length) await setCachedMany(toCache);
  }

  onEvent({ event: PORT_EVENT.DONE, translations, failed });
}

/** Verify credentials by opening the stream and aborting as soon as the first valid event arrives. */
async function runTest({ config, signal, onEvent }) {
  const prompt = buildTestPrompt();
  const timeout = makeTimeout(signal, 25000);
  let opened = false;
  try {
    for await (const chunk of streamChat({
      config,
      system: prompt.system,
      messages: prompt.messages,
      signal: timeout.signal,
      onOpen: () => {
        if (opened) return;
        opened = true;
        onEvent({ event: PORT_EVENT.OPEN });
        timeout.clear();
        timeout.abort();
      },
    })) {
      void chunk;
      break;
    }
  } catch (error) {
    timeout.clear();
    if (!opened) throw mapRunError(error, timeout);
  }
  timeout.clear();
  if (!opened) throw badResponse(providerLabel(config));
  onEvent({
    event: PORT_EVENT.DONE,
    ok: true,
    provider: config.provider,
    model: config.model,
  });
}

/**
 * Execute one port task. Emits events via onEvent; throws LinguaError on failure.
 *
 * @param {object} params
 * @param {string} params.type
 * @param {object} params.payload
 * @param {object} params.settings
 * @param {boolean} params.isExtensionPage
 * @param {AbortSignal} params.signal
 * @param {(event: object) => void} params.onEvent
 */
export async function runTask({ type, payload, settings, isExtensionPage, signal, onEvent }) {
  if (!Object.values(TASK).includes(type)) {
    throw new LinguaError('不支持的任务类型。', { code: ERROR_CODES.INVALID_REQUEST });
  }
  const p = payload && typeof payload === 'object' ? payload : {};

  if (type === TASK.TEST_CONNECTION) {
    if (!isExtensionPage) {
      throw new LinguaError('只有扩展的设置页可以测试连接。', { code: ERROR_CODES.INVALID_REQUEST });
    }
    const issue = getConfigIssue(settings);
    if (issue) throw new LinguaError(`配置还不完整：${issue}`, { code: ERROR_CODES.NOT_CONFIGURED });
    await runTest({ config: getActiveConfig(settings), signal, onEvent });
    return;
  }

  if (!isConfigured(settings)) {
    const issue = getConfigIssue(settings);
    throw new LinguaError(`还没有完成 AI 配置：${issue || '请前往设置填写'}。打开设置 → AI 服务即可连接你的模型。`, {
      code: ERROR_CODES.NOT_CONFIGURED,
    });
  }

  const config = getActiveConfig(settings);
  switch (type) {
    case TASK.TRANSLATE_SELECTION: {
      const text = requireText(p.text, '选中文本', MAX_SELECTION_CHARS);
      const prompt = buildSelectionPrompt(
        { text, kind: validateKind(p.kind, text), context: cleanContext(p.context) },
        settings,
      );
      await runStreaming({ prompt, config, signal, onEvent, timeoutMs: 120000 });
      return;
    }
    case TASK.CHAT: {
      const text = requireText(p.text, '选中文本', MAX_SELECTION_CHARS);
      const message = requireText(p.message, '追问内容', 4000);
      const prompt = buildChatPrompt(
        {
          text,
          kind: validateKind(p.kind, text),
          context: cleanContext(p.context),
          history: validateHistory(p.history),
          message,
        },
        settings,
      );
      await runStreaming({ prompt, config, signal, onEvent, timeoutMs: 120000 });
      return;
    }
    case TASK.QUICK_TRANSLATE: {
      const text = requireText(p.text, '待翻译文本', MAX_QUICK_CHARS);
      const prompt = buildQuickPrompt({ text }, settings);
      await runStreaming({ prompt, config, signal, onEvent, timeoutMs: 120000 });
      return;
    }
    case TASK.PAGE_BATCH: {
      await runPageBatch({ payload: p, settings, signal, onEvent });
      return;
    }
    default:
      throw new LinguaError('不支持的任务类型。', { code: ERROR_CODES.INVALID_REQUEST });
  }
}
