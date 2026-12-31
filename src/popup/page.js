/**
 * DOM-free helpers for the popup's "current page" panel.
 *
 * Responsibilities:
 *  - decide whether the active tab is worth attempting (http/https/file only);
 *  - PING the content script (with timeouts and chrome.runtime.lastError);
 *  - lazily inject content.css/content.js into tabs opened before the extension
 *    was installed/reloaded, then PING again;
 *  - send START_PAGE / SHOW_TOOLBAR and surface whatever the page answers.
 *
 * Nothing here touches settings or the DOM, so the module can be unit-tested
 * in Node with a mocked `chrome` global.
 */

import { MSG } from '../shared/messages.js';

export const PING_TIMEOUT_MS = 1600;
export const PING_RETRIES_AFTER_INJECT = 2;
export const PING_RETRY_DELAY_MS = 180;
export const INJECT_TIMEOUT_MS = 4500;
export const ACTION_TIMEOUT_MS = 8000;
export const TAB_QUERY_TIMEOUT_MS = 2400;
export const CONTENT_READY_TIMEOUT_MS = 2000;
export const CONTENT_READY_POLL_MS = 120;

const ATTEMPTABLE_PROTOCOLS = new Set(['http:', 'https:', 'file:']);

const RESTRICTED_LABELS = new Map([
  ['chrome:', '浏览器内置页面'],
  ['chrome-untrusted:', '浏览器内置页面'],
  ['chrome-search:', '浏览器内置页面'],
  ['edge:', '浏览器内置页面'],
  ['brave:', '浏览器内置页面'],
  ['opera:', '浏览器内置页面'],
  ['vivaldi:', '浏览器内置页面'],
  ['about:', '浏览器内置页面'],
  ['chrome-extension:', '扩展页面'],
  ['moz-extension:', '扩展页面'],
  ['devtools:', '开发者工具'],
  ['view-source:', '页面源代码'],
  ['data:', '内嵌数据页'],
  ['blob:', '临时页面'],
  ['filesystem:', '受限页面'],
]);

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error(`TIMEOUT:${label}`));
    }, ms);
    Promise.resolve(promise).then(
      (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function toCount(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
}

/** Collapse whitespace and cap extremely long tab titles for display. */
export function cleanPageTitle(title) {
  const cleaned = String(title ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned.length > 240 ? `${cleaned.slice(0, 239)}…` : cleaned;
}

/**
 * Classify a tab URL. Only http(s) and file pages may be attempted; browser
 * internals (chrome://, edge://, about:, devtools://, extensions, …) are not.
 * A missing URL is "unknown": we still try PING + injection and let Chrome
 * decide, which keeps the popup useful if activeTab hid the URL.
 */
export function parsePageUrl(rawUrl) {
  const raw = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!raw) {
    return { known: false, attemptable: false, protocol: '', host: '', restrictedLabel: '受限页面' };
  }
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return { known: true, attemptable: false, protocol: '', host: '', restrictedLabel: '受限页面' };
  }
  const protocol = parsed.protocol.toLowerCase();
  const attemptable = ATTEMPTABLE_PROTOCOLS.has(protocol);
  const host = protocol === 'file:' ? '本地文件' : parsed.hostname || '';
  return {
    known: true,
    attemptable,
    protocol,
    host,
    restrictedLabel: RESTRICTED_LABELS.get(protocol) || '受限页面',
  };
}

export function isAttemptableUrl(url) {
  return parsePageUrl(url).attemptable;
}

function monogramFor(host) {
  const text = String(host || '').trim();
  if (!text) return '译';
  if (text === '本地文件') return '文';
  const latin = /[A-Za-z0-9]/.exec(text);
  if (latin) return latin[0].toUpperCase();
  return text[0];
}

/**
 * Send a message to a tab while:
 *  - reading chrome.runtime.lastError inside the callback (so Chrome never
 *    reports an unchecked error);
 *  - rejecting with `TIMEOUT:…` when the page does not answer in time.
 */
export function sendTabMessage(tabId, message, timeoutMs = PING_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const tabs = globalThis.chrome?.tabs;
    if (!tabs || typeof tabs.sendMessage !== 'function') {
      reject(new Error('TABS_UNAVAILABLE'));
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('TIMEOUT:TAB_MESSAGE'));
    }, timeoutMs);
    const settle = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      callback(value);
    };
    try {
      tabs.sendMessage(tabId, message, (response) => {
        let lastError = null;
        try {
          lastError = globalThis.chrome?.runtime?.lastError || null;
        } catch {
          lastError = null;
        }
        if (lastError) {
          settle(reject, new Error(String(lastError.message || 'MESSAGE_FAILED')));
          return;
        }
        settle(resolve, response);
      });
    } catch (error) {
      settle(reject, error instanceof Error ? error : new Error('MESSAGE_FAILED'));
    }
  });
}

/** Normalize a PING reply. Returns null when the reply is not usable. */
export function normalizePingResponse(response) {
  if (!response || typeof response !== 'object' || response.ok === false) return null;
  return {
    supported: response.supported !== false,
    excluded: response.excluded === true,
    // The content script answers PING before its settings sync completes. Treat
    // a missing flag as ready (older content scripts), but never act on the
    // placeholder supported/configured values while it explicitly says false.
    ready: response.ready !== false,
    active: response.active === true,
    translating: response.translating === true,
    toolbarVisible: response.toolbarVisible === true,
    done: toCount(response.done),
    total: toCount(response.total),
  };
}

/**
 * Poll a reachable content script until it reports ready (settings synced).
 * Falls back to the latest successful PING when the budget runs out.
 */
async function waitForContentReady(tabId, initialPing, options = {}) {
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : CONTENT_READY_TIMEOUT_MS;
  const pollMs = Number.isFinite(options.pollMs) ? options.pollMs : CONTENT_READY_POLL_MS;
  let latest = initialPing;
  const deadline = Date.now() + timeoutMs;
  while (latest.ok && !latest.info.ready && Date.now() < deadline) {
    await delay(pollMs);
    const next = await pingContentScript(tabId, { retries: 1, timeoutMs: PING_TIMEOUT_MS });
    if (next.ok) latest = next;
  }
  return latest;
}

/**
 * PING the content script. Resolves `{ ok: true, info }` or `{ ok: false, error }`.
 * Never rejects, so callers can use the result directly.
 */
export async function pingContentScript(tabId, options = {}) {
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : PING_TIMEOUT_MS;
  const retries = Math.max(1, Number.isInteger(options.retries) ? options.retries : 1);
  const retryDelayMs = Number.isFinite(options.retryDelayMs) ? options.retryDelayMs : PING_RETRY_DELAY_MS;
  let lastError = null;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const response = await sendTabMessage(tabId, { type: MSG.PING }, timeoutMs);
      const info = normalizePingResponse(response);
      if (info) return { ok: true, info };
      lastError = new Error('INVALID_PING_RESPONSE');
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('PING_FAILED');
    }
    if (attempt < retries - 1) await delay(retryDelayMs);
  }
  return { ok: false, error: lastError };
}

/**
 * Inject the content stylesheet (best-effort) and script into a tab that was
 * opened before the extension loaded. Throws when the page refuses injection.
 */
export async function injectContentScripts(tabId) {
  const scripting = globalThis.chrome?.scripting;
  if (!scripting || typeof scripting.executeScript !== 'function') {
    throw new Error('SCRIPTING_UNAVAILABLE');
  }
  if (typeof scripting.insertCSS === 'function') {
    try {
      const cssPromise = scripting.insertCSS({ target: { tabId }, files: ['content.css'] });
      await withTimeout(Promise.resolve(cssPromise).catch(() => {}), INJECT_TIMEOUT_MS, 'INJECT_CSS').catch(() => {});
    } catch {
      // Stylesheet injection is optional; the script still gives us PING/translate.
    }
  }
  await withTimeout(
    Promise.resolve(scripting.executeScript({ target: { tabId }, files: ['content.js'] })),
    INJECT_TIMEOUT_MS,
    'INJECT_JS',
  );
  // Give the freshly injected script a beat to register its message listener.
  await delay(90);
}

export async function queryActiveTab() {
  const tabs = globalThis.chrome?.tabs;
  if (!tabs || typeof tabs.query !== 'function') throw new Error('TABS_UNAVAILABLE');
  const list = await withTimeout(
    Promise.resolve(tabs.query({ active: true, currentWindow: true })),
    TAB_QUERY_TIMEOUT_MS,
    'TABS_QUERY',
  );
  return Array.isArray(list) && list.length ? list[0] : null;
}

/**
 * Probe the active tab end-to-end.
 *
 * Returns a plain descriptor consumed by index.js:
 *   { state: 'ready' | 'unsupported', reason, tabId, title, host, monogram, info, injected }
 */
export async function probeActivePage() {
  let tab;
  try {
    tab = await queryActiveTab();
  } catch {
    return {
      state: 'unsupported',
      reason: 'tab-query',
      tabId: null,
      title: '当前页面',
      host: '未找到标签页',
      monogram: '·',
      info: null,
      injected: false,
    };
  }
  if (!tab || typeof tab.id !== 'number') {
    return {
      state: 'unsupported',
      reason: 'no-tab',
      tabId: null,
      title: '当前页面',
      host: '未找到标签页',
      monogram: '·',
      info: null,
      injected: false,
    };
  }

  const urlInfo = parsePageUrl(tab.url);
  const title = cleanPageTitle(tab.title) || '未命名页面';

  // Browser-internal pages are rejected up-front without poking them.
  if (urlInfo.known && !urlInfo.attemptable) {
    return {
      state: 'unsupported',
      reason: 'restricted',
      tabId: tab.id,
      title,
      host: urlInfo.restrictedLabel,
      monogram: '·',
      info: null,
      injected: false,
    };
  }

  const host = (urlInfo.attemptable && urlInfo.host) || '当前页面';
  const monogram = monogramFor(host);

  let ping = await pingContentScript(tab.id, { retries: 1 });
  let injected = false;
  if (!ping.ok) {
    // Likely a tab opened before the extension was installed or reloaded.
    try {
      await injectContentScripts(tab.id);
      injected = true;
    } catch {
      injected = false;
    }
    // Re-PING even when injection threw: the script may have been there but slow.
    ping = await pingContentScript(tab.id, { retries: PING_RETRIES_AFTER_INJECT });
  }

  if (!ping.ok) {
    return {
      state: 'unsupported',
      reason: 'inject-failed',
      tabId: tab.id,
      title,
      host,
      monogram,
      info: null,
      injected,
    };
  }
  // The listener is registered before the content script finishes reading its
  // public settings. Wait for `ready` so an excluded site (or a configured
  // account) is not misread from the placeholder values.
  if (!ping.info.ready) {
    ping = await waitForContentReady(tab.id, ping);
  }
  if (!ping.info.supported) {
    return {
      state: 'unsupported',
      reason: 'excluded',
      tabId: tab.id,
      title,
      host,
      monogram,
      info: ping.info,
      injected,
    };
  }
  return {
    state: 'ready',
    reason: '',
    tabId: tab.id,
    title,
    host,
    monogram,
    info: ping.info,
    injected,
  };
}

/** Ask the content script to start translating the page. */
export async function startPageTranslation(tabId, timeoutMs = ACTION_TIMEOUT_MS) {
  return sendTabMessage(tabId, { type: MSG.START_PAGE }, timeoutMs);
}

/** Ask the content script to show its existing page toolbar. */
export async function showPageToolbar(tabId, timeoutMs = ACTION_TIMEOUT_MS) {
  return sendTabMessage(tabId, { type: MSG.SHOW_TOOLBAR }, timeoutMs);
}
