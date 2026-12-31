/**
 * LinguaAI popup controller.
 *
 * Sections:
 *  1. configuration & target language
 *  2. current-page panel (PING → lazy inject → START_PAGE / SHOW_TOOLBAR)
 *  3. quick translate (named Port streaming, stop / retry / copy)
 *  4. lifecycle cleanup
 *
 * The popup never renders the API key and never logs settings or model output.
 */

import { PORT_EVENT, PORT_NAME, TASK } from '../shared/messages.js';
import {
  TARGET_LANGUAGES,
  getConfigIssue,
  getSettings,
  getTargetLanguage,
  isConfigured,
  subscribeSettings,
  updateSettings,
} from '../shared/settings.js';
import { renderMarkdown } from '../shared/markdown.js';
import { probeActivePage, showPageToolbar, startPageTranslation } from './page.js';

const MAX_QUICK_CHARS = 4000;
const QUICK_IDLE_TIMEOUT_MS = 45_000;
const CLOSE_DELAY_MS = 750;
const COPY_RESET_MS = 1800;
const COPY_FEEDBACK_MS = 4200;
const LANG_FEEDBACK_MS = 1800;
const LANG_ERROR_MS = 3600;
const ANNOUNCE_DELAY_MS = 30;

const ERROR_FALLBACKS = Object.freeze({
  NOT_CONFIGURED: '还没有完成 AI 配置。请打开设置连接你的 AI 后再试。',
  HOST_PERMISSION: '需要授权访问该 API 域名。请到设置页点击「测试并授权」后重试。',
  AUTH: 'API Key 无效或没有权限，请检查设置后重试。',
  NOT_FOUND: '接口或模型不存在，请检查设置中的 API 地址与模型名称。',
  RATE_LIMIT: '请求过于频繁或额度不足（429）。请检查余额，稍后再试。',
  SERVER: '服务商暂时不可用，请稍后重试。',
  NETWORK: '网络连接失败。请检查网络、代理设置，或确认已授权访问该 API 域名。',
  TIMEOUT: '等待响应超时，请稍后重试。',
  BAD_RESPONSE: '服务商返回了无法解析的内容，请稍后重试。',
  BAD_REQUEST: '请求失败，请检查 API 地址、模型名称与输入后重试。',
  INVALID_REQUEST: '请求内容不符合要求，请检查输入后重试。',
  ABORTED: '请求已取消，请重试。',
  UNKNOWN: '翻译失败，请稍后重试。',
});

let els = null;
let langChain = Promise.resolve();

function createInitialPageState() {
  return {
    status: 'checking',
    reason: '',
    tabId: null,
    title: '正在读取当前页面…',
    host: 'LinguaAI',
    monogram: '…',
    active: false,
    translating: false,
    toolbarVisible: false,
    done: 0,
    total: 0,
    busy: false,
    busyAction: '',
    success: false,
    successAction: '',
    alert: '',
  };
}

const state = {
  settingsLoaded: false,
  settings: null,
  configured: false,
  isMac: false,
  langSaving: false,
  langToken: 0,
  unsubscribeSettings: null,
  page: createInitialPageState(),
  quick: {
    phase: 'idle', // idle | loading | done | stopped | error
    text: '',
    error: '',
  },
  request: null,
  requestSeq: 0,
  timers: {
    close: 0,
    copyReset: 0,
    copyFeedback: 0,
    langFeedback: 0,
    announce: 0,
  },
};

// ---------------------------------------------------------------------------
// Small utilities
// ---------------------------------------------------------------------------

function getChrome() {
  return globalThis.chrome || null;
}

function detectMac() {
  try {
    const platform = String(navigator.platform || '');
    const agent = String(navigator.userAgent || '');
    return /mac|iphone|ipad|ipod/i.test(platform) || /mac os x/i.test(agent);
  } catch {
    return false;
  }
}

function announce(text) {
  if (!els?.srStatus) return;
  window.clearTimeout(state.timers.announce);
  els.srStatus.textContent = '';
  state.timers.announce = window.setTimeout(() => {
    state.timers.announce = 0;
    if (els?.srStatus) els.srStatus.textContent = text;
  }, ANNOUNCE_DELAY_MS);
}

function scrollIntoViewNearest(element) {
  try {
    if (element && typeof element.scrollIntoView === 'function') {
      element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  } catch {
    // Scrolling into view is best-effort only.
  }
}

function setSlotIcon(slot, iconName, spinning = false) {
  if (!slot) return;
  const svg = slot.querySelector('svg');
  const use = slot.querySelector('use');
  if (use) use.setAttribute('href', `#i-${iconName}`);
  if (svg) svg.classList.toggle('is-spinning', Boolean(spinning));
}

function collectElements() {
  const byId = (id) => {
    const element = document.getElementById(id);
    if (!element) throw new Error(`Missing popup element #${id}`);
    return element;
  };
  return {
    body: document.body,
    configPill: byId('config-pill'),
    configPillText: byId('config-pill-text'),
    settingsBtn: byId('settings-btn'),
    setupGuide: byId('setup-guide'),
    guideCta: byId('guide-cta'),
    pageSection: byId('page-section'),
    pageChip: byId('page-chip'),
    pageMonogram: byId('page-monogram'),
    pageTitle: byId('page-title'),
    pageHost: byId('page-host'),
    pageBtn: byId('page-btn'),
    pageBtnIcon: byId('page-btn-icon'),
    pageBtnLabel: byId('page-btn-label'),
    pageBtnTrailing: byId('page-btn-trailing'),
    pageAlert: byId('page-alert'),
    pageAlertText: byId('page-alert-text'),
    pageNoteDefault: byId('page-note-default'),
    pageNoteState: byId('page-note-state'),
    langSelect: byId('target-language'),
    langFeedback: byId('lang-feedback'),
    charCount: byId('char-count'),
    charNow: byId('char-now'),
    quickInput: byId('quick-input'),
    quickNote: byId('quick-note'),
    quickSubmit: byId('quick-submit'),
    quickBtnIcon: byId('quick-btn-icon'),
    quickBtnLabel: byId('quick-btn-label'),
    quickBtnKbd: byId('quick-btn-kbd'),
    resultCard: byId('result-card'),
    resultLang: byId('result-lang'),
    resultState: byId('result-state'),
    resultMd: byId('result-md'),
    resultWait: byId('result-wait'),
    resultWaitText: byId('result-wait-text'),
    copyBtn: byId('copy-btn'),
    copyLabel: byId('copy-label'),
    copyFeedback: byId('copy-feedback'),
    errorCard: byId('error-card'),
    errorMsg: byId('error-msg'),
    retryBtn: byId('retry-btn'),
    srStatus: byId('sr-status'),
  };
}

// ---------------------------------------------------------------------------
// Configuration, status pill and guide
// ---------------------------------------------------------------------------

function populateLanguageOptions() {
  const fragment = document.createDocumentFragment();
  for (const language of TARGET_LANGUAGES) {
    const option = document.createElement('option');
    option.value = language.code;
    option.textContent = language.label;
    fragment.appendChild(option);
  }
  els.langSelect.replaceChildren(fragment);
  els.langSelect.value = 'zh-CN';
}

function syncLanguageSelect() {
  const code = state.settings?.targetLanguage || 'zh-CN';
  const valid = TARGET_LANGUAGES.some((language) => language.code === code) ? code : 'zh-CN';
  if (els.langSelect.value !== valid) els.langSelect.value = valid;
}

function renderConfigUI() {
  const configured = state.configured;
  const loaded = state.settingsLoaded;
  els.body.classList.toggle('is-unconfigured', loaded && !configured);

  els.configPill.dataset.state = loaded && configured ? 'connected' : 'pending';
  els.configPillText.textContent = loaded && configured ? '已连接' : '待配置';
  let pillTitle = 'AI 配置状态';
  if (loaded && configured) {
    pillTitle = 'AI 配置完整，已就绪';
  } else if (loaded) {
    const issue = state.settings ? getConfigIssue(state.settings) : '';
    pillTitle = issue ? `待配置：${issue}` : '还差一步：连接你的 AI';
  }
  els.configPill.title = pillTitle;

  els.setupGuide.hidden = !(loaded && !configured);

  const language = getTargetLanguage(state.settings?.targetLanguage || 'zh-CN');
  els.resultLang.textContent = language.label;
}

async function loadInitialSettings() {
  try {
    const settings = await getSettings();
    state.settings = settings;
    state.configured = isConfigured(settings);
  } catch {
    state.settings = null;
    state.configured = false;
  }
  state.settingsLoaded = true;
  renderConfigUI();
  if (!state.langSaving) syncLanguageSelect();
  renderPageState();
  renderQuickState();
}

function handleSettingsChanged(next) {
  if (!next || typeof next !== 'object') return;
  state.settings = next;
  state.configured = isConfigured(next);
  state.settingsLoaded = true;
  if (!state.langSaving) syncLanguageSelect();
  renderConfigUI();
  renderPageState();
  renderQuickState();
}

function showLangFeedback(text, tone = 'neutral', timeoutMs = 0) {
  window.clearTimeout(state.timers.langFeedback);
  state.timers.langFeedback = 0;
  els.langFeedback.textContent = text || '';
  els.langFeedback.dataset.tone = tone;
  els.langFeedback.hidden = !text;
  if (text && timeoutMs > 0) {
    state.timers.langFeedback = window.setTimeout(() => {
      state.timers.langFeedback = 0;
      els.langFeedback.hidden = true;
      els.langFeedback.textContent = '';
    }, timeoutMs);
  }
}

/**
 * Persist the selected language. Writes are chained so rapid keyboard changes
 * land in storage in order; the select stays usable throughout. If the latest
 * save fails, the control rolls back to the last persisted value.
 */
function handleLanguageChange() {
  if (!state.settings) return;
  const desired = els.langSelect.value;
  const token = (state.langToken += 1);
  if (desired === state.settings.targetLanguage && !state.langSaving) return;
  state.langSaving = true;
  window.clearTimeout(state.timers.langFeedback);
  state.timers.langFeedback = 0;
  showLangFeedback('', 'neutral');

  langChain = langChain
    .then(async () => {
      if (token !== state.langToken) return;
      const previous = state.settings?.targetLanguage || 'zh-CN';
      if (desired === previous) return;
      try {
        const saved = await updateSettings({ targetLanguage: desired });
        state.settings = saved;
        state.configured = isConfigured(saved);
        state.settingsLoaded = true;
        if (token === state.langToken && els.langSelect.value !== saved.targetLanguage) {
          els.langSelect.value = saved.targetLanguage;
        }
        renderConfigUI();
        renderPageState();
        renderQuickState();
        if (token === state.langToken) {
          showLangFeedback('已切换', 'success', LANG_FEEDBACK_MS);
        }
      } catch {
        if (token === state.langToken) {
          const fallback = state.settings?.targetLanguage || previous;
          els.langSelect.value = fallback;
          showLangFeedback('切换失败，请重试', 'error', LANG_ERROR_MS);
        }
      }
    })
    .catch(() => {})
    .finally(() => {
      if (token === state.langToken) state.langSaving = false;
    });
}

// ---------------------------------------------------------------------------
// Current page panel
// ---------------------------------------------------------------------------

function pageUnsupportedDetail(reason) {
  switch (reason) {
    case 'excluded':
      return '此站点可能已在设置中被排除，或页面不允许注入翻译。';
    case 'restricted':
      return '浏览器内置页面、扩展商店等受限站点无法运行翻译脚本。';
    case 'no-tab':
    case 'tab-query':
      return '没有读取到当前标签页，请切换页面后重试。';
    case 'probe-failed':
      return '无法读取当前页面信息，请关闭弹窗后重试。';
    case 'inject-failed':
    default:
      return '无法在此页面注入翻译脚本。请刷新页面后重试；浏览器内置页面与扩展商店不支持翻译。';
  }
}

function renderPageState() {
  const page = state.page;
  const configured = state.configured;
  const status = page.status;

  els.pageTitle.textContent = page.title || '未命名页面';
  els.pageTitle.title = page.title || '';
  els.pageHost.textContent = page.host || '当前页面';
  els.pageMonogram.textContent = page.monogram || '译';
  els.pageMonogram.dataset.tone = status === 'unsupported' ? 'muted' : 'jade';

  if (page.alert) {
    els.pageAlertText.textContent = page.alert;
    els.pageAlert.hidden = false;
  } else {
    els.pageAlert.hidden = true;
    els.pageAlertText.textContent = '';
  }

  let chipText = '检查中';
  let chipTone = 'neutral';
  if (status === 'unsupported') {
    chipText = '不支持';
    chipTone = 'muted';
  } else if (status === 'ready') {
    if (page.translating) {
      chipText = page.total > 0 ? `翻译中 ${Math.min(page.done, page.total)}/${page.total}` : '翻译中';
      chipTone = 'amber';
    } else if (page.active) {
      chipText = '已开启';
      chipTone = 'jade';
    } else {
      chipText = '可翻译';
      chipTone = 'jade';
    }
  }
  els.pageChip.textContent = chipText;
  els.pageChip.dataset.tone = chipTone;

  let stateNote = '';
  let showDefaultHint = false;
  if (status === 'checking') {
    stateNote = '正在确认页面是否可以翻译…';
  } else if (status === 'unsupported') {
    stateNote = pageUnsupportedDetail(page.reason);
  } else if (page.success) {
    stateNote = page.successAction === 'toolbar' ? '工具条已显示，正在返回页面…' : '已开始翻译，正在返回页面…';
  } else if (!configured) {
    stateNote = '连接 AI 后即可翻译此页，也可以划词翻译。';
  } else {
    showDefaultHint = true;
  }
  els.pageNoteDefault.hidden = !showDefaultHint;
  if (stateNote) {
    els.pageNoteState.textContent = stateNote;
    els.pageNoteState.hidden = false;
  } else {
    els.pageNoteState.textContent = '';
    els.pageNoteState.hidden = true;
  }

  let icon = 'spark';
  let label = '翻译此页';
  let spinning = false;
  let enabled = false;
  let showKbd = false;
  let successStyle = false;
  if (status === 'checking') {
    icon = 'spinner';
    spinning = true;
    label = '正在检查页面…';
  } else if (status === 'unsupported') {
    icon = 'lock';
    label = '此页面不支持翻译';
  } else if (page.success) {
    icon = 'check';
    label = page.successAction === 'toolbar' ? '已显示工具条' : '已开始翻译';
    successStyle = true;
  } else if (page.busy) {
    icon = 'spinner';
    spinning = true;
    label = page.busyAction === 'toolbar' ? '正在显示工具条…' : '正在开始翻译…';
  } else if (!configured) {
    icon = 'key';
    label = '连接 AI 后翻译此页';
  } else if (page.active) {
    icon = 'toolbar';
    label = '显示翻译工具条';
    enabled = true;
  } else {
    icon = 'spark';
    label = '翻译此页';
    enabled = true;
    showKbd = true;
  }

  const working = status === 'checking' || page.busy;
  els.pageBtn.disabled = !enabled;
  els.pageBtn.classList.toggle('is-success', successStyle);
  els.pageBtn.setAttribute('aria-busy', working ? 'true' : 'false');
  els.pageBtnLabel.textContent = label;
  els.pageBtnTrailing.hidden = !showKbd;
  setSlotIcon(els.pageBtnIcon, icon, spinning);
  els.pageSection.setAttribute('aria-busy', working ? 'true' : 'false');
}

function applyPageProbe(probe) {
  const info = probe?.info || null;
  state.page = {
    status: probe?.state === 'ready' ? 'ready' : 'unsupported',
    reason: probe?.reason || '',
    tabId: typeof probe?.tabId === 'number' ? probe.tabId : null,
    title: probe?.title || '未命名页面',
    host: probe?.host || '当前页面',
    monogram: probe?.monogram || '译',
    active: Boolean(info?.active),
    translating: Boolean(info?.translating),
    toolbarVisible: Boolean(info?.toolbarVisible),
    done: Number.isFinite(info?.done) ? info.done : 0,
    total: Number.isFinite(info?.total) ? info.total : 0,
    busy: false,
    busyAction: '',
    success: false,
    successAction: '',
    alert: '',
  };
  renderPageState();
}

function pageResponseError(response, action) {
  const fallback =
    action === 'toolbar' ? '未能显示页面工具条，请刷新页面后重试。' : '未能开始页面翻译，请刷新页面后重试。';
  for (const key of ['error', 'message']) {
    const value = response && typeof response[key] === 'string' ? response[key].trim() : '';
    if (value) return value.slice(0, 400);
  }
  return fallback;
}

function describePageActionError(error, action) {
  const verb = action === 'toolbar' ? '显示工具条' : '开始翻译';
  const message = String(error?.message || '');
  if (/^TIMEOUT/i.test(message)) return `页面响应超时，未能${verb}。请刷新页面后重试。`;
  return `未能${verb}：页面没有响应。请刷新页面后重试。`;
}

async function handlePageAction() {
  const page = state.page;
  if (!state.configured || page.status !== 'ready' || page.busy || page.success) return;
  if (typeof page.tabId !== 'number') return;

  const action = page.active ? 'toolbar' : 'start';
  page.busy = true;
  page.busyAction = action;
  page.alert = '';
  page.success = false;
  state.timers.close = 0;
  renderPageState();

  try {
    const response =
      action === 'toolbar' ? await showPageToolbar(page.tabId) : await startPageTranslation(page.tabId);
    if (state.page !== page) return;
    page.busy = false;
    page.busyAction = '';
    if (response && response.ok === true) {
      // `started:false` means the content script surfaced an existing session's
      // toolbar instead of starting a new translation.
      const surfacedToolbar = action === 'toolbar' || response.started === false;
      page.success = true;
      page.successAction = surfacedToolbar ? 'toolbar' : 'start';
      page.active = true;
      if (surfacedToolbar) page.toolbarVisible = true;
      else page.translating = true;
      renderPageState();
      announce(surfacedToolbar ? '已显示翻译工具条，正在返回页面。' : '已开始翻译，正在返回页面。');
      window.clearTimeout(state.timers.close);
      state.timers.close = window.setTimeout(() => {
        state.timers.close = 0;
        try {
          window.close();
        } catch {
          // The popup may already be gone.
        }
      }, CLOSE_DELAY_MS);
    } else {
      page.alert = pageResponseError(response, action);
      if (action === 'toolbar') {
        // The session may have gone stale. A fresh START_PAGE is the safe next
        // step: it either restarts the page or surfaces an existing toolbar.
        page.active = false;
        page.translating = false;
        page.toolbarVisible = false;
      }
      renderPageState();
    }
  } catch (error) {
    if (state.page !== page) return;
    page.busy = false;
    page.busyAction = '';
    page.alert = describePageActionError(error, action);
    renderPageState();
  }
}

// ---------------------------------------------------------------------------
// Quick translate — port streaming
// ---------------------------------------------------------------------------

function friendlyErrorMessage(message, code) {
  const text = typeof message === 'string' ? message.trim() : '';
  if (text) return text.slice(0, 600);
  return ERROR_FALLBACKS[code] || ERROR_FALLBACKS.UNKNOWN;
}

function resetCopyButton() {
  els.copyBtn.classList.remove('is-copied');
  els.copyLabel.textContent = '复制';
  els.copyBtn.setAttribute('aria-label', '复制译文');
}

function hideCopyFeedback() {
  window.clearTimeout(state.timers.copyFeedback);
  state.timers.copyFeedback = 0;
  els.copyFeedback.hidden = true;
  els.copyFeedback.textContent = '';
}

function showCopyFeedback(text) {
  window.clearTimeout(state.timers.copyFeedback);
  els.copyFeedback.textContent = text;
  els.copyFeedback.hidden = false;
  state.timers.copyFeedback = window.setTimeout(() => {
    state.timers.copyFeedback = 0;
    els.copyFeedback.hidden = true;
    els.copyFeedback.textContent = '';
  }, COPY_FEEDBACK_MS);
}

function renderQuickState() {
  const value = els.quickInput.value;
  const length = Math.min(value.length, MAX_QUICK_CHARS);
  const hasText = value.trim().length > 0;
  const configured = state.configured;
  const phase = state.quick.phase;
  const loading = phase === 'loading';

  els.charNow.textContent = String(length);
  els.charCount.dataset.tone =
    length >= MAX_QUICK_CHARS ? 'full' : length > MAX_QUICK_CHARS - 400 ? 'near' : 'normal';

  els.quickSubmit.classList.toggle('btn-primary', !loading);
  els.quickSubmit.classList.toggle('btn-stop', loading);
  els.quickSubmit.disabled = loading ? false : !configured || !hasText;
  if (loading) {
    setSlotIcon(els.quickBtnIcon, 'stop', false);
    els.quickBtnLabel.textContent = '停止';
    els.quickBtnKbd.hidden = true;
    els.quickSubmit.setAttribute('aria-label', '停止生成');
  } else {
    setSlotIcon(els.quickBtnIcon, 'spark', false);
    els.quickBtnLabel.textContent = '翻译';
    els.quickBtnKbd.hidden = false;
    els.quickBtnKbd.textContent = state.isMac ? '⌘ ↵' : 'Ctrl ↵';
    els.quickSubmit.setAttribute('aria-label', configured ? '翻译文本' : '请先配置 AI');
  }
  els.quickSubmit.setAttribute('aria-busy', 'false');

  let note = '译文只显示在当前弹窗，不会被保存。';
  if (loading) note = '正在接收译文，可随时停止。';
  else if (!configured) note = '连接 AI 后即可开始翻译。';
  else if (phase === 'error') note = hasText ? '可修改文本后重试。' : '输入文本后即可重试。';
  els.quickNote.textContent = note;

  els.retryBtn.disabled = !(configured && hasText);
}

function finishRequest(request, { disconnect = true } = {}) {
  if (!request || request.finished) return false;
  request.finished = true;
  window.clearTimeout(request.timer);
  request.timer = 0;
  if (state.request === request) state.request = null;
  if (disconnect) {
    try {
      if (typeof request.port?.disconnect === 'function') request.port.disconnect();
    } catch {
      // The port is already gone.
    }
  }
  return true;
}

function retireActiveRequest() {
  const request = state.request;
  if (!request) return;
  request.cancelled = true;
  finishRequest(request, { disconnect: true });
  state.request = null;
}

function beginResultLoading() {
  hideCopyFeedback();
  resetCopyButton();
  window.clearTimeout(state.timers.copyReset);
  state.timers.copyReset = 0;

  els.errorCard.hidden = true;
  els.errorMsg.textContent = '';
  els.resultCard.hidden = false;
  els.resultWait.hidden = false;
  els.resultWait.dataset.mode = 'loading';
  els.resultWaitText.textContent = '正在翻译';
  els.resultMd.innerHTML = '';
  els.resultMd.classList.remove('is-streaming');
  els.resultMd.setAttribute('aria-busy', 'true');
  els.resultMd.scrollTop = 0;
  els.resultState.dataset.tone = 'loading';
  els.resultState.textContent = '正在翻译…';
  els.copyBtn.disabled = true;
  els.resultLang.textContent = getTargetLanguage(state.settings?.targetLanguage || 'zh-CN').label;
  scrollIntoViewNearest(els.resultCard);
}

function renderStreamingResult(text) {
  const md = els.resultMd;
  const nearBottom = md.scrollHeight - md.scrollTop - md.clientHeight < 36;
  const value = typeof text === 'string' ? text : '';
  els.resultWait.hidden = true;
  md.classList.add('is-streaming');
  md.setAttribute('aria-busy', 'true');
  md.innerHTML = renderMarkdown(value);
  const caret = document.createElement('span');
  caret.className = 'stream-caret';
  caret.setAttribute('aria-hidden', 'true');
  md.appendChild(caret);
  els.copyBtn.disabled = !value.trim();
  els.resultState.dataset.tone = 'loading';
  els.resultState.textContent = '正在翻译…';
  if (nearBottom) md.scrollTop = md.scrollHeight;
}

function finishQuickSuccess(text) {
  const finalText = typeof text === 'string' ? text : '';
  if (!finalText.trim()) {
    showQuickError('没有收到译文内容，请重试。', '');
    return;
  }
  state.quick.phase = 'done';
  state.quick.text = finalText;
  state.quick.error = '';
  els.errorCard.hidden = true;
  els.errorMsg.textContent = '';
  els.resultCard.hidden = false;
  els.resultMd.classList.remove('is-streaming');
  els.resultMd.setAttribute('aria-busy', 'false');
  els.resultWait.hidden = true;
  els.resultMd.innerHTML = renderMarkdown(finalText);
  els.copyBtn.disabled = false;
  els.resultState.dataset.tone = 'success';
  els.resultState.textContent = '已完成';
  renderQuickState();
}

function finishQuickStopped(partial) {
  const text = typeof partial === 'string' ? partial : '';
  state.quick.phase = 'stopped';
  state.quick.text = text;
  state.quick.error = '';
  els.errorCard.hidden = true;
  els.errorMsg.textContent = '';
  els.resultCard.hidden = false;
  els.resultMd.classList.remove('is-streaming');
  els.resultMd.setAttribute('aria-busy', 'false');
  els.resultState.dataset.tone = 'muted';
  els.resultState.textContent = '已停止生成';
  if (text.trim()) {
    els.resultWait.hidden = true;
    els.resultMd.innerHTML = renderMarkdown(text);
    els.copyBtn.disabled = false;
  } else {
    els.resultMd.innerHTML = '';
    els.copyBtn.disabled = true;
    els.resultWait.hidden = false;
    els.resultWait.dataset.mode = 'stopped';
    els.resultWaitText.textContent = '已停止生成，尚未收到译文。';
  }
  renderQuickState();
}

function showQuickError(message, partialText) {
  const text = typeof partialText === 'string' ? partialText : '';
  const safeMessage = String(message || '').trim().slice(0, 600) || ERROR_FALLBACKS.UNKNOWN;
  state.quick.phase = 'error';
  state.quick.error = safeMessage;
  state.quick.text = text;
  els.resultMd.classList.remove('is-streaming');
  els.resultMd.setAttribute('aria-busy', 'false');
  if (text.trim()) {
    els.resultCard.hidden = false;
    els.resultWait.hidden = true;
    els.resultMd.innerHTML = renderMarkdown(text);
    els.copyBtn.disabled = false;
    els.resultState.dataset.tone = 'danger';
    els.resultState.textContent = '已中断';
  } else {
    els.resultCard.hidden = true;
    els.resultMd.innerHTML = '';
    els.resultWait.hidden = true;
    els.copyBtn.disabled = true;
    els.resultState.dataset.tone = 'muted';
    els.resultState.textContent = '';
  }
  // Fill the alert before revealing it, so assistive tech reads the message.
  els.errorMsg.textContent = safeMessage;
  els.errorCard.hidden = false;
  renderQuickState();
  scrollIntoViewNearest(els.errorCard);
}

function stopQuickByUser() {
  const request = state.request;
  if (!request || request.finished) {
    if (state.quick.phase === 'loading') finishQuickStopped(state.quick.text || '');
    return;
  }
  const partial = request.text;
  finishRequest(request, { disconnect: true });
  finishQuickStopped(partial);
}

function startQuickTranslation() {
  const chromeApi = getChrome();
  if (!state.configured || !state.settingsLoaded) return;
  const rawText = els.quickInput.value.slice(0, MAX_QUICK_CHARS);
  if (!rawText.trim()) return;

  // A fresh request always retires the previous port first (cancel + keep state clean).
  retireActiveRequest();

  const requestId = `quick-${Date.now().toString(36)}-${(state.requestSeq += 1)}`;
  state.quick.phase = 'loading';
  state.quick.text = '';
  state.quick.error = '';
  beginResultLoading();
  renderQuickState();

  let port;
  try {
    if (!chromeApi?.runtime || typeof chromeApi.runtime.connect !== 'function') {
      throw new Error('RUNTIME_UNAVAILABLE');
    }
    port = chromeApi.runtime.connect({ name: PORT_NAME });
    if (!port || typeof port.postMessage !== 'function') throw new Error('PORT_UNAVAILABLE');
  } catch {
    showQuickError('无法连接到翻译服务，请确认扩展已正确加载后重试。', '');
    return;
  }

  const request = {
    id: requestId,
    port,
    inputText: rawText,
    text: '',
    finished: false,
    cancelled: false,
    timedOut: false,
    timer: 0,
  };
  state.request = request;

  const resetIdleTimer = () => {
    if (request.finished) return;
    window.clearTimeout(request.timer);
    request.timer = window.setTimeout(() => {
      if (request.finished || state.request !== request) return;
      request.timedOut = true;
      const partial = request.text;
      finishRequest(request, { disconnect: true });
      showQuickError(
        `等待响应超时（${Math.round(QUICK_IDLE_TIMEOUT_MS / 1000)} 秒）。请检查网络或服务商后重试。`,
        partial,
      );
    }, QUICK_IDLE_TIMEOUT_MS);
  };

  const isCurrent = () => state.request === request && !request.finished;

  const handleEvent = (message) => {
    if (!isCurrent()) return;
    if (!message || typeof message !== 'object' || message.id !== requestId) return;
    resetIdleTimer();
    const event = message.event;
    if (event === PORT_EVENT.DELTA) {
      if (typeof message.text === 'string' && message.text) {
        request.text += message.text;
        state.quick.text = request.text;
        renderStreamingResult(request.text);
      }
      return;
    }
    if (event === PORT_EVENT.DONE) {
      if (message.ok === false) {
        finishRequest(request, { disconnect: true });
        showQuickError(friendlyErrorMessage(message.message, message.code), request.text);
        return;
      }
      const finalText =
        typeof message.text === 'string' && message.text.trim() ? message.text : request.text;
      finishRequest(request, { disconnect: true });
      finishQuickSuccess(finalText);
      return;
    }
    if (event === PORT_EVENT.ERROR) {
      if (message.code === 'ABORTED') {
        finishRequest(request, { disconnect: true });
        finishQuickStopped(request.text);
        return;
      }
      finishRequest(request, { disconnect: true });
      showQuickError(friendlyErrorMessage(message.message, message.code), request.text);
      return;
    }
    // PORT_EVENT.OPEN or unknown events: the idle timer was reset above; keep waiting.
  };

  try {
    port.onMessage.addListener((message) => {
      try {
        handleEvent(message);
      } catch {
        if (!isCurrent()) return;
        finishRequest(request, { disconnect: true });
        showQuickError('处理译文时出现异常，请重试。', request.text);
      }
    });
    port.onDisconnect.addListener(() => {
      let runtimeError = null;
      try {
        runtimeError = chromeApi.runtime.lastError || null;
      } catch {
        runtimeError = null;
      }
      if (!isCurrent()) return;
      const partial = request.text;
      finishRequest(request, { disconnect: false });
      const detail = String(runtimeError?.message || '');
      const isNoReceiver = /receiving end does not exist|could not establish connection/i.test(detail);
      const errorText = isNoReceiver
        ? '无法连接到翻译服务，请确认扩展已正确加载后重试。'
        : '与翻译服务的连接已断开，请重试。';
      showQuickError(errorText, partial);
    });
  } catch {
    finishRequest(request, { disconnect: true });
    showQuickError('无法连接到翻译服务，请重试。', '');
    return;
  }

  resetIdleTimer();
  try {
    port.postMessage({ id: requestId, type: TASK.QUICK_TRANSLATE, payload: { text: rawText } });
  } catch {
    if (isCurrent()) {
      finishRequest(request, { disconnect: true });
      showQuickError('无法发送翻译请求，请重试。', request.text);
    }
  }
}

function handleQuickInput() {
  if (els.quickInput.value.length > MAX_QUICK_CHARS) {
    els.quickInput.value = els.quickInput.value.slice(0, MAX_QUICK_CHARS);
  }
  renderQuickState();
}

function handleQuickKeydown(event) {
  if (event.key !== 'Enter' || event.isComposing === true || event.keyCode === 229) return;
  if (!event.ctrlKey && !event.metaKey) return;
  event.preventDefault();
  if (state.quick.phase === 'loading') {
    const request = state.request;
    const current = els.quickInput.value.slice(0, MAX_QUICK_CHARS);
    if (request && current === request.inputText) return; // already translating this exact text
    startQuickTranslation(); // cancels the in-flight port first
    return;
  }
  startQuickTranslation();
}

function handleQuickSubmitClick() {
  if (state.quick.phase === 'loading') {
    stopQuickByUser();
    return;
  }
  startQuickTranslation();
}

function handleRetryClick() {
  if (state.quick.phase !== 'error' || !state.configured) return;
  if (!els.quickInput.value.trim()) return;
  startQuickTranslation();
}

// ---------------------------------------------------------------------------
// Copy
// ---------------------------------------------------------------------------

function selectResultContents() {
  try {
    if (!els.resultMd || typeof document.createRange !== 'function') return false;
    const range = document.createRange();
    range.selectNodeContents(els.resultMd);
    const selection = window.getSelection();
    if (!selection) return false;
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  } catch {
    return false;
  }
}

function showCopySuccess() {
  hideCopyFeedback();
  window.clearTimeout(state.timers.copyReset);
  els.copyBtn.classList.add('is-copied');
  els.copyLabel.textContent = '已复制';
  els.copyBtn.setAttribute('aria-label', '已复制译文');
  announce('译文已复制到剪贴板。');
  state.timers.copyReset = window.setTimeout(() => {
    state.timers.copyReset = 0;
    resetCopyButton();
  }, COPY_RESET_MS);
}

async function handleCopyClick() {
  const text = state.quick.text || '';
  if (!text.trim()) return;
  window.clearTimeout(state.timers.copyReset);
  state.timers.copyReset = 0;
  let copied = false;
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      throw new Error('CLIPBOARD_UNAVAILABLE');
    }
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    copied = false;
  }
  if (!copied) {
    // Fallback: select the rendered result and try the legacy copy command;
    // if that fails too, leave the text selected and explain what to do.
    const selected = selectResultContents();
    let legacyCopied = false;
    if (selected) {
      try {
        legacyCopied = typeof document.execCommand === 'function' && document.execCommand('copy');
      } catch {
        legacyCopied = false;
      }
    }
    if (legacyCopied) {
      copied = true;
    } else {
      showCopyFeedback(
        selected
          ? '复制失败，已选中译文，请按 Ctrl/⌘ + C 手动复制。'
          : '复制失败，请手动选择译文后复制。',
      );
      els.copyBtn.classList.remove('is-copied');
      els.copyLabel.textContent = '复制';
      els.copyBtn.setAttribute('aria-label', '复制译文');
      return;
    }
  }
  showCopySuccess();
}

// ---------------------------------------------------------------------------
// Options page & lifecycle
// ---------------------------------------------------------------------------

async function handleOpenOptions() {
  const chromeApi = getChrome();
  let url = '';
  try {
    url = chromeApi?.runtime?.getURL?.('options/options.html#ai') || '';
  } catch {
    url = '';
  }
  if (!url) return;
  try {
    await chromeApi.tabs.create({ url });
    try {
      window.close();
    } catch {
      // Popup may already be closing.
    }
  } catch {
    try {
      window.open(url, '_blank', 'noopener');
    } catch {
      // Nothing else we can do from the popup.
    }
  }
}

function cleanupOnClose() {
  retireActiveRequest();
  for (const key of Object.keys(state.timers)) {
    if (state.timers[key]) {
      window.clearTimeout(state.timers[key]);
      state.timers[key] = 0;
    }
  }
  if (typeof state.unsubscribeSettings === 'function') {
    try {
      state.unsubscribeSettings();
    } catch {
      // Storage listener may already be gone with the document.
    }
    state.unsubscribeSettings = null;
  }
}

function bindStaticEvents() {
  els.settingsBtn.addEventListener('click', handleOpenOptions);
  els.guideCta.addEventListener('click', handleOpenOptions);
  els.langSelect.addEventListener('change', handleLanguageChange);
  els.pageBtn.addEventListener('click', handlePageAction);
  els.quickInput.addEventListener('input', handleQuickInput);
  els.quickInput.addEventListener('keydown', handleQuickKeydown);
  els.quickSubmit.addEventListener('click', handleQuickSubmitClick);
  els.retryBtn.addEventListener('click', handleRetryClick);
  els.copyBtn.addEventListener('click', handleCopyClick);
  window.addEventListener('pagehide', cleanupOnClose);
  window.addEventListener('beforeunload', cleanupOnClose);
}

async function init() {
  els = collectElements();
  state.isMac = detectMac();
  populateLanguageOptions();
  bindStaticEvents();
  renderConfigUI();
  renderPageState();
  renderQuickState();

  try {
    const unsubscribe = subscribeSettings((next) => handleSettingsChanged(next));
    state.unsubscribeSettings = typeof unsubscribe === 'function' ? unsubscribe : null;
  } catch {
    state.unsubscribeSettings = null;
  }

  const probePromise = probeActivePage().catch(() => ({
    state: 'unsupported',
    reason: 'probe-failed',
    tabId: null,
    title: '当前页面',
    host: '受限页面',
    monogram: '·',
    info: null,
    injected: false,
  }));

  await loadInitialSettings();
  const probe = await probePromise;
  applyPageProbe(probe);
}

init().catch(() => {
  // Keep the failure quiet and generic: never echo settings or model output.
  try {
    const fallbackNote = document.getElementById('page-note-state');
    const defaultHint = document.getElementById('page-note-default');
    if (fallbackNote && defaultHint) {
      defaultHint.hidden = true;
      fallbackNote.hidden = false;
      fallbackNote.textContent = '弹窗初始化遇到问题，请关闭后重新打开；若仍失败，请到设置页检查。';
    }
  } catch {
    // Nothing more to surface.
  }
});
