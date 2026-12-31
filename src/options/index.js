/**
 * LinguaAI · Options page controller.
 *
 * Responsibilities:
 * - Render the data-driven choice groups from src/shared/settings.js.
 * - Mirror every form field into settings and auto-save (300 ms debounce for
 *   text fields, immediate for radios / switches / presets / provider changes).
 * - Request the optional origin permission synchronously inside the click
 *   gesture, save the full form, then run the connection test over the
 *   background Port.
 * - Navigation (hash deep links, hashchange, scroll-spy), cache clearing and
 *   the confirmed full reset.
 *
 * Security notes: the API Key never goes to console, toast, test result or any
 * attribute. It is only read into memory to be persisted via saveSettings().
 */
import {
  ANTHROPIC_MODELS,
  DEFAULT_SETTINGS,
  GEMINI_MODELS,
  OPENAI_PRESETS,
  PAGE_MODES,
  PAGE_RENDER_STYLES,
  PROVIDERS,
  SELECTION_TRIGGERS,
  TARGET_LANGUAGES,
  TEXT_STYLES,
  applyOpenAIPreset,
  applyProvider,
  getConfigIssue,
  getOriginPattern,
  getSettings,
  isLocalUrl,
  normalizeSettings,
  parseExcludedSites,
  saveSettings,
} from '../shared/settings.js';
import { CACHE_KEY, COMMANDS } from '../shared/messages.js';
import { createSaveController } from './save-controller.js';
import { TEST_TIMEOUT_MS, testConnection } from './port-test.js';

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const SAVE_DELAY_MS = 300;
const AUTH_DEBOUNCE_MS = 180;
const SHORTCUTS_URL = 'chrome://extensions/shortcuts';
const SAVE_LABELS = Object.freeze({
  loading: '正在读取设置…',
  saving: '保存中…',
  saved: '已保存',
  error: '保存失败',
});
const SECTION_LABELS = Object.freeze({
  ai: 'AI 服务',
  preferences: '翻译偏好',
  selection: '划词与页面',
  privacy: '隐私与数据',
  help: '使用帮助',
});
const PROVIDER_ICONS = Object.freeze({ openai: 'spark', anthropic: 'asterisk', gemini: 'gem' });
const STYLE_ICONS = Object.freeze({ natural: 'pen', formal: 'book', casual: 'spark' });
const TRIGGER_ICONS = Object.freeze({ button: 'cursor', auto: 'bolt', manual: 'keyboard' });
const SHORTCUT_META = Object.freeze({
  [COMMANDS.SELECTION]: { suggested: 'Alt+Shift+S' },
  [COMMANDS.PAGE]: { suggested: 'Alt+Shift+T' },
});
const RENDER_DEMO = Object.freeze({
  source: 'The margin is where ideas breathe.',
  target: '留白，是思想呼吸的地方。',
});

/* -------------------------------------------------------------------------- */
/* State                                                                      */
/* -------------------------------------------------------------------------- */

const state = {
  settings: normalizeSettings(DEFAULT_SETTINGS),
  ready: false,
  errorKind: null, // 'load' | 'save' | null
  loadingRetry: false,
  revealKey: false,
  authorizeBusy: false,
  resetting: false,
  test: { running: false },
  auth: { pattern: '', granted: false, status: 'idle' },
};

/** @type {ReturnType<typeof createSaveController> | null} */
let saveController = null;

let authTimer = null;
let authSeq = 0;

let toastTimer = null;
let scrollRaf = 0;
let suppressScrollSpyUntil = 0;
let activeSectionId = '';

/* -------------------------------------------------------------------------- */
/* Tiny DOM helpers                                                           */
/* -------------------------------------------------------------------------- */

const SVG_NS = 'http://www.w3.org/2000/svg';

/** @param {string} id */
function $(id) {
  return document.getElementById(id);
}

function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = String(value);
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (value === true) node.setAttribute(key, '');
    else node.setAttribute(key, String(value));
  }
  appendChildren(node, children);
  return node;
}

function appendChildren(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child && child.nodeType ? child : document.createTextNode(String(child)));
  }
}

function svgIcon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

function setText(id, text) {
  const el = $(id);
  if (el) el.textContent = String(text ?? '');
}

function setValue(id, value) {
  const el = $(id);
  if (el && 'value' in el) el.value = String(value ?? '');
}

function setChecked(id, checked) {
  const el = $(id);
  if (el && 'checked' in el) el.checked = Boolean(checked);
}

function setHidden(el, hidden) {
  if (el) el.hidden = Boolean(hidden);
}

function fieldValue(id, fallback = '') {
  const el = $(id);
  return el && typeof el.value === 'string' ? el.value : fallback;
}

function fieldChecked(id, fallback = false) {
  const el = $(id);
  return el && typeof el.checked === 'boolean' ? el.checked : fallback;
}

function checkedRadioValue(name) {
  try {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el && typeof el.value === 'string' ? el.value : '';
  } catch {
    return '';
  }
}

function setRadio(name, value) {
  try {
    for (const radio of document.querySelectorAll(`input[name="${name}"]`)) {
      radio.checked = radio.value === value;
    }
  } catch {
    /* ignore */
  }
}

function setButtonLoading(btn, labelEl, label, loading) {
  const busy = Boolean(loading);
  if (btn) {
    btn.disabled = busy;
    btn.dataset.loading = String(busy);
    btn.setAttribute('aria-busy', String(busy));
  }
  if (labelEl) labelEl.textContent = label;
}

function errorText(error, fallback = '未知错误') {
  if (!error) return fallback;
  let text = '';
  if (typeof error === 'string') text = error;
  else if (typeof error.message === 'string' && error.message) text = error.message;
  else text = String(error);
  text = text.trim();
  return text ? text.slice(0, 260) : fallback;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* Chrome API access (always guarded)                                         */
/* -------------------------------------------------------------------------- */

function extension() {
  try {
    return typeof chrome !== 'undefined' && chrome ? chrome : null;
  } catch {
    return null;
  }
}

function permissionsApi() {
  return extension()?.permissions || null;
}

function storageLocal() {
  return extension()?.storage?.local || null;
}

/* -------------------------------------------------------------------------- */
/* Toast                                                                      */
/* -------------------------------------------------------------------------- */

function showToast(message, type = 'info') {
  const toast = $('toast');
  const text = $('toast-text');
  if (!toast || !text) return;
  if (toastTimer !== null) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  toast.dataset.type = type === 'error' ? 'error' : type === 'success' ? 'success' : 'info';
  text.textContent = String(message ?? '');
  toast.hidden = false;
  // Restart the entrance animation if a toast is already on screen.
  try {
    toast.style.animation = 'none';
    void toast.offsetWidth;
    toast.style.animation = '';
  } catch {
    /* ignore */
  }
  toastTimer = setTimeout(
    () => {
      toast.hidden = true;
      toastTimer = null;
    },
    type === 'error' ? 5600 : 3400,
  );
}

/* -------------------------------------------------------------------------- */
/* Dynamic choice groups                                                      */
/* -------------------------------------------------------------------------- */

function buildProviderCards() {
  const grid = $('provider-grid');
  if (!grid) return;
  const cards = Object.values(PROVIDERS).map((provider) => {
    const input = h('input', {
      class: 'sr-only',
      type: 'radio',
      name: 'provider',
      id: `provider-${provider.id}`,
      value: provider.id,
    });
    return h(
      'label',
      { class: 'provider-card', 'data-provider-card': provider.id, 'data-configured': 'false' },
      input,
      h(
        'span',
        { class: 'provider-top' },
        h('span', { class: 'provider-icon' }, svgIcon(PROVIDER_ICONS[provider.id] || 'spark')),
        h('span', { class: 'choice-mark', 'aria-hidden': 'true' }, svgIcon('check')),
      ),
      h('span', { class: 'provider-name' }, provider.label),
      h('span', { class: 'provider-desc' }, provider.description),
      h(
        'span',
        { class: 'provider-foot' },
        h('span', { class: 'status-dot', 'aria-hidden': 'true' }),
        h('span', { 'data-provider-status': provider.id }, '待完善'),
        h('span', { class: 'in-use', 'data-provider-active': provider.id, hidden: true }, '使用中'),
      ),
    );
  });
  grid.replaceChildren(...cards);
}

function buildPresetChips() {
  const row = $('preset-row');
  if (!row) return;
  row.replaceChildren(
    ...Object.values(OPENAI_PRESETS).map((preset) =>
      h(
        'label',
        { class: 'preset-chip' },
        h('input', {
          class: 'sr-only',
          type: 'radio',
          name: 'openai-preset',
          id: `preset-${preset.id}`,
          value: preset.id,
        }),
        h('span', { class: 'preset-name' }, preset.label),
      ),
    ),
  );
}

function buildLanguageChips() {
  const grid = $('language-grid');
  if (!grid) return;
  grid.replaceChildren(
    ...TARGET_LANGUAGES.map((lang) =>
      h(
        'label',
        { class: 'lang-chip' },
        h('input', { class: 'sr-only', type: 'radio', name: 'target-language', value: lang.code }),
        h('span', { class: 'lang-native' }, lang.native),
        h('span', { class: 'lang-english' }, lang.english),
        h('span', { class: 'chip-check', 'aria-hidden': 'true' }, svgIcon('check')),
      ),
    ),
  );
}

function buildStyleCards() {
  const grid = $('style-grid');
  if (!grid) return;
  grid.replaceChildren(
    ...Object.values(TEXT_STYLES).map((style) =>
      h(
        'label',
        { class: 'choice-card' },
        h('input', { class: 'sr-only', type: 'radio', name: 'style', value: style.id }),
        h('span', { class: 'choice-mark', 'aria-hidden': 'true' }, svgIcon('check')),
        h(
          'span',
          { class: 'choice-icon', 'aria-hidden': 'true' },
          svgIcon(STYLE_ICONS[style.id] || 'pen'),
        ),
        h('span', { class: 'choice-title' }, style.label),
        h('span', { class: 'choice-desc' }, style.description),
      ),
    ),
  );
}

function buildTriggerCards() {
  const grid = $('trigger-grid');
  if (!grid) return;
  grid.replaceChildren(
    ...Object.values(SELECTION_TRIGGERS).map((trigger) =>
      h(
        'label',
        { class: 'choice-card' },
        h('input', { class: 'sr-only', type: 'radio', name: 'selection-trigger', value: trigger.id }),
        h('span', { class: 'choice-mark', 'aria-hidden': 'true' }, svgIcon('check')),
        h(
          'span',
          { class: 'choice-icon', 'aria-hidden': 'true' },
          svgIcon(TRIGGER_ICONS[trigger.id] || 'cursor'),
        ),
        h('span', { class: 'choice-title' }, trigger.label),
        h('span', { class: 'choice-desc' }, trigger.description),
      ),
    ),
  );
}

function buildRenderStyleCards() {
  const grid = $('render-style-grid');
  if (!grid) return;
  grid.replaceChildren(
    ...Object.values(PAGE_RENDER_STYLES).map((style) =>
      h(
        'label',
        { class: 'render-card' },
        h('input', { class: 'sr-only', type: 'radio', name: 'render-style', value: style.id }),
        h('span', { class: 'choice-mark', 'aria-hidden': 'true' }, svgIcon('check')),
        h(
          'span',
          { class: `render-demo demo--${style.id}`, 'aria-hidden': 'true' },
          h('span', { class: 'demo-source' }, RENDER_DEMO.source),
          h('span', { class: 'demo-target' }, RENDER_DEMO.target),
        ),
        h('span', { class: 'render-name' }, style.label),
        h('span', { class: 'render-desc' }, style.description),
      ),
    ),
  );
}

function buildPageModes() {
  const seg = $('page-mode-seg');
  if (!seg) return;
  seg.replaceChildren(
    ...Object.values(PAGE_MODES).map((mode) =>
      h(
        'label',
        { class: 'seg-item' },
        h('input', { class: 'sr-only', type: 'radio', name: 'page-mode', value: mode.id }),
        h('span', { class: 'seg-label' }, mode.label),
      ),
    ),
  );
}

function buildDynamicSections() {
  buildProviderCards();
  buildPresetChips();
  buildLanguageChips();
  buildStyleCards();
  buildTriggerCards();
  buildRenderStyleCards();
  buildPageModes();
}

/* -------------------------------------------------------------------------- */
/* Reading & writing the form                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Build a complete, normalized settings object from the DOM.
 * The three connection inputs (#base-url, #model, #api-key) always represent
 * the currently active provider; other providers come from state.settings.
 *
 * @param {string} [activeProviderOverride] used when switching providers so
 *   the outgoing provider's DOM values are captured before the shared inputs
 *   are repopulated with the new provider's values.
 */
function readForm(activeProviderOverride) {
  const base = state.settings;
  const providerFromDom = checkedRadioValue('provider') || base.provider;
  const active = PROVIDERS[activeProviderOverride] ? activeProviderOverride : providerFromDom;
  const presetFromDom = checkedRadioValue('openai-preset');
  const candidate = {
    ...clone(base),
    provider: providerFromDom,
    openai: {
      ...clone(base.openai),
      preset: OPENAI_PRESETS[presetFromDom] ? presetFromDom : base.openai.preset,
      disableThinking: fieldChecked('disable-thinking', base.openai.disableThinking),
    },
    anthropic: { ...clone(base.anthropic) },
    gemini: { ...clone(base.gemini) },
    targetLanguage: checkedRadioValue('target-language') || base.targetLanguage,
    style: checkedRadioValue('style') || base.style,
    customPrompt: fieldValue('custom-prompt', base.customPrompt),
    selection: {
      trigger: checkedRadioValue('selection-trigger') || base.selection.trigger,
      includeContext: fieldChecked('include-context', base.selection.includeContext),
    },
    page: {
      showLauncher: fieldChecked('show-launcher', base.page.showLauncher),
      renderStyle: checkedRadioValue('render-style') || base.page.renderStyle,
      defaultMode: checkedRadioValue('page-mode') || base.page.defaultMode,
    },
    excludedSites: parseExcludedSites(fieldValue('excluded-sites', (base.excludedSites || []).join('\n'))),
    cacheEnabled: fieldChecked('cache-enabled', base.cacheEnabled),
  };

  const connection = {
    baseUrl: fieldValue('base-url', ''),
    model: fieldValue('model', ''),
    apiKey: fieldValue('api-key', ''),
  };
  if (active === 'openai') candidate.openai = { ...candidate.openai, ...connection };
  else if (active === 'anthropic') candidate.anthropic = { ...candidate.anthropic, ...connection };
  else if (active === 'gemini') candidate.gemini = { ...candidate.gemini, ...connection };

  return normalizeSettings(candidate);
}

function fillProviderFields(settings) {
  const providerId = PROVIDERS[settings.provider] ? settings.provider : 'openai';
  const cfg = settings[providerId] || {};
  setValue('base-url', cfg.baseUrl || '');
  setValue('model', cfg.model || '');
  setValue('api-key', cfg.apiKey || '');
  setChecked('disable-thinking', Boolean(settings.openai?.disableThinking));
  state.revealKey = false;
  applyKeyVisibility();
}

function applySettingsToForm(settings) {
  const s = normalizeSettings(settings);
  state.settings = s;
  setRadio('provider', s.provider);
  setRadio('openai-preset', s.openai.preset);
  fillProviderFields(s);
  setRadio('target-language', s.targetLanguage);
  setRadio('style', s.style);
  setValue('custom-prompt', s.customPrompt);
  setRadio('selection-trigger', s.selection.trigger);
  setChecked('include-context', s.selection.includeContext);
  setChecked('show-launcher', s.page.showLauncher);
  setRadio('render-style', s.page.renderStyle);
  setRadio('page-mode', s.page.defaultMode);
  setValue('excluded-sites', (s.excludedSites || []).join('\n'));
  setChecked('cache-enabled', s.cacheEnabled);
}

/* -------------------------------------------------------------------------- */
/* Derived UI                                                                 */
/* -------------------------------------------------------------------------- */

function openAIAllModels() {
  const out = [];
  for (const preset of Object.values(OPENAI_PRESETS)) {
    for (const model of preset.models || []) out.push(model);
  }
  return out;
}

function currentModelSuggestions() {
  const providerId = state.settings.provider;
  if (providerId === 'openai') {
    const preset = OPENAI_PRESETS[state.settings.openai.preset] || OPENAI_PRESETS.custom;
    return preset.models && preset.models.length ? preset.models : openAIAllModels();
  }
  if (providerId === 'anthropic') return ANTHROPIC_MODELS;
  return GEMINI_MODELS;
}

function renderModelOptions() {
  const list = $('model-options');
  if (!list) return;
  const seen = new Set();
  const values = [];
  for (const value of [fieldValue('model', ''), ...currentModelSuggestions()]) {
    const v = String(value || '').trim();
    if (!v || seen.has(v)) continue;
    seen.add(v);
    values.push(v);
  }
  list.replaceChildren(...values.map((value) => h('option', { value })));
}

function updateKeyClearState() {
  const input = $('api-key');
  const clear = $('clear-key');
  if (clear) clear.disabled = !input || !input.value;
}

function applyKeyVisibility() {
  const input = $('api-key');
  const btn = $('toggle-key');
  if (input) input.type = state.revealKey ? 'text' : 'password';
  if (btn) {
    const label = state.revealKey ? '隐藏 API Key' : '显示 API Key';
    btn.dataset.revealed = String(state.revealKey);
    btn.setAttribute('aria-pressed', String(state.revealKey));
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }
}

function updateProviderMeta() {
  const s = state.settings;
  const providerId = PROVIDERS[s.provider] ? s.provider : 'openai';
  const provider = PROVIDERS[providerId];
  const isOpenAI = providerId === 'openai';
  const presetId = isOpenAI ? (OPENAI_PRESETS[s.openai.preset] ? s.openai.preset : 'custom') : '';
  const preset = isOpenAI ? OPENAI_PRESETS[presetId] : null;

  setHidden($('preset-field'), !isOpenAI);
  setHidden($('quick-mode-row'), !isOpenAI);
  const quickTitle = document.querySelector('#quick-mode-row .toggle-title');
  const quickDesc = document.querySelector('#quick-mode-row .toggle-desc');
  if (quickTitle) {
    quickTitle.textContent = presetId === 'deepseek' ? 'DeepSeek 快速模式' : presetId === 'mimo' ? 'MiMo 快速模式' : '快速模式（关闭深度思考）';
  }
  if (quickDesc) {
    quickDesc.textContent =
      presetId === 'mimo'
        ? 'MiMo V2.6 默认开启深度思考；关闭后翻译更快、更省 token，需要复杂推理时可关掉。'
        : '关闭深度思考，优先速度与成本，适合逐段翻译；需要模型仔细推理时可以关掉。';
  }

  let hint = '';
  let keyUrl = '';
  let keyName = '';
  if (isOpenAI) {
    hint = (preset && preset.hint) || OPENAI_PRESETS.custom.hint;
    keyUrl = (preset && preset.keyUrl) || '';
    keyName = preset ? preset.label : 'API';
  } else {
    hint = `${provider.description}。填写你的 API Key 与模型名；如果使用代理地址，可以直接替换 Base URL。`;
    keyUrl = provider.keyUrl || '';
    keyName = provider.label;
  }
  setText('provider-hint', hint);

  const keyLink = $('key-link');
  if (keyLink) {
    const safe = /^https:\/\//i.test(keyUrl);
    keyLink.hidden = !safe;
    if (safe) {
      keyLink.href = keyUrl;
      keyLink.setAttribute('target', '_blank');
      keyLink.setAttribute('rel', 'noopener noreferrer');
      setText('key-link-label', `获取 ${keyName} API Key`);
    } else {
      keyLink.removeAttribute('href');
    }
  }

  const baseUrlInput = $('base-url');
  const modelInput = $('model');
  const keyInput = $('api-key');
  const activeCfg = s[providerId] || {};
  const isLocal = isLocalUrl(activeCfg.baseUrl || '');

  if (baseUrlInput) {
    baseUrlInput.placeholder = isOpenAI
      ? preset?.baseUrl || 'https://your-gateway.example/v1'
      : providerId === 'anthropic'
        ? 'https://api.anthropic.com'
        : 'https://generativelanguage.googleapis.com';
  }
  if (modelInput) {
    modelInput.placeholder = isOpenAI
      ? preset?.model || '例如 deepseek-flash'
      : providerId === 'anthropic'
        ? ANTHROPIC_MODELS[0]
        : GEMINI_MODELS[0];
  }
  if (keyInput) {
    keyInput.placeholder = isLocal
      ? '本地服务可留空'
      : isOpenAI
        ? 'sk-…'
        : providerId === 'anthropic'
          ? 'sk-ant-…'
          : 'AIza…';
  }
  setText(
    'key-helper',
    isLocal
      ? '本地地址可以留空；Key 只保存在本机，不会离开这台设备。'
      : '只保存在本机，只会发送给你选择的服务商。',
  );

  const rawUrl = activeCfg.baseUrl || '';
  const invalidUrl = Boolean(rawUrl.trim()) && !getOriginPattern(rawUrl);
  const errEl = $('base-url-error');
  if (errEl) {
    errEl.hidden = !invalidUrl;
    errEl.textContent = invalidUrl ? 'API 地址格式不正确，应以 http:// 或 https:// 开头。' : '';
  }
  if (baseUrlInput) {
    if (invalidUrl) baseUrlInput.setAttribute('aria-invalid', 'true');
    else baseUrlInput.removeAttribute('aria-invalid');
  }

  renderModelOptions();
  updateKeyClearState();
}

function updateSummaryAndBadges() {
  const s = state.settings;
  const providerId = PROVIDERS[s.provider] ? s.provider : 'openai';
  const provider = PROVIDERS[providerId];
  const preset = providerId === 'openai' ? OPENAI_PRESETS[s.openai.preset] || OPENAI_PRESETS.custom : null;

  setText(
    'summary-provider',
    providerId === 'openai' && preset && preset.id !== 'custom'
      ? `${provider.label} · ${preset.label}`
      : provider.label,
  );
  const model = String(s[providerId]?.model || '').trim();
  setText('summary-model', model || '尚未填写模型');

  let issue = '';
  try {
    issue = getConfigIssue(s);
  } catch {
    issue = '暂时无法检查配置';
  }
  const ok = issue === '';
  const badge = $('summary-badge');
  if (badge) {
    badge.dataset.tone = ok ? 'ok' : 'warn';
    badge.textContent = ok ? '已就绪' : '待完善';
    badge.title = ok ? '配置完整，可以测试连接' : issue;
  }

  for (const id of Object.keys(PROVIDERS)) {
    const card = document.querySelector(`[data-provider-card="${id}"]`);
    if (!card) continue;
    let configured = false;
    try {
      configured = getConfigIssue({ ...s, provider: id }) === '';
    } catch {
      configured = false;
    }
    card.dataset.configured = String(configured);
    const status = card.querySelector(`[data-provider-status="${id}"]`);
    if (status) status.textContent = configured ? '已就绪' : '待完善';
    const activeBadge = card.querySelector(`[data-provider-active="${id}"]`);
    if (activeBadge) activeBadge.hidden = id !== providerId;
  }
}

function currentExcludedSites() {
  const textarea = $('excluded-sites');
  return parseExcludedSites(textarea ? textarea.value : state.settings.excludedSites);
}

function updatePromptCount() {
  const textarea = $('custom-prompt');
  if (!textarea) return;
  const len = textarea.value.length;
  const counter = $('prompt-count');
  if (!counter) return;
  counter.textContent = `${len} / 2000`;
  counter.classList.toggle('is-near', len >= 1800 && len < 2000);
  counter.classList.toggle('is-max', len >= 2000);
}

function renderExcluded() {
  const sites = currentExcludedSites();
  const tags = $('excluded-tags');
  if (tags) {
    if (!sites.length) {
      tags.replaceChildren(
        h(
          'p',
          { class: 'site-tags-empty' },
          '还没有排除任何站点。列表为空时，LinguaAI 可以在所有普通网页上工作。',
        ),
      );
    } else {
      tags.replaceChildren(
        ...sites.map((site) =>
          h(
            'span',
            { class: 'site-tag' },
            h('span', {}, site),
            h(
              'button',
              {
                type: 'button',
                class: 'tag-remove',
                'data-remove-site': site,
                'aria-label': `移除 ${site}`,
                title: `移除 ${site}`,
              },
              svgIcon('x'),
            ),
          ),
        ),
      );
    }
  }
  const count = $('excluded-count');
  if (count) {
    count.textContent = sites.length ? `已排除 ${sites.length} 个站点 · 同时匹配子域名` : '尚未排除任何站点';
  }
  const clear = $('clear-excluded');
  if (clear) {
    const textarea = $('excluded-sites');
    clear.disabled = sites.length === 0 && (!textarea || textarea.value.trim() === '');
  }
}

function renderDerived({ refreshAuth = true, authDebounce = 0 } = {}) {
  updateProviderMeta();
  updateSummaryAndBadges();
  renderExcluded();
  updatePromptCount();
  applyKeyVisibility();
  if (refreshAuth) syncAuthPattern({ debounce: authDebounce });
}

/* -------------------------------------------------------------------------- */
/* Save status & error banner                                                 */
/* -------------------------------------------------------------------------- */

function setSaveStatus(status, label) {
  const wrap = $('save-state');
  const text = $('save-status-text');
  if (wrap) wrap.dataset.state = status;
  if (text) text.textContent = label || SAVE_LABELS[status] || status;
}

function showSaveError(message) {
  const box = $('save-error');
  const text = $('save-error-text');
  if (text) text.textContent = message;
  if (box) box.hidden = false;
  const retry = $('save-retry');
  if (retry) retry.textContent = state.errorKind === 'load' ? '重新读取' : '重试保存';
}

function hideSaveError() {
  const box = $('save-error');
  if (box) box.hidden = true;
}

function handleSaveState({ status, error }) {
  if (status === 'saving') {
    state.errorKind = null;
    hideSaveError();
    setSaveStatus('saving');
  } else if (status === 'saved') {
    state.errorKind = null;
    hideSaveError();
    setSaveStatus('saved');
  } else if (status === 'error') {
    state.errorKind = 'save';
    const reason = errorText(error);
    setSaveStatus('error');
    showSaveError(`保存失败：${reason}。设置可能还没有写入本机，请点击「重试保存」。`);
    showToast(`保存失败：${reason}。请点击顶部的「重试保存」。`, 'error');
  }
}

function handleLoadError(error) {
  state.errorKind = 'load';
  const reason = errorText(error);
  setSaveStatus('error', '读取设置失败');
  showSaveError(`读取设置失败，已载入默认值：${reason}。请点击「重新读取」再试。`);
}

async function retryLoad() {
  if (state.loadingRetry) return;
  state.loadingRetry = true;
  hideSaveError();
  setSaveStatus('loading', '正在读取设置…');
  try {
    const loaded = await getSettings();
    state.errorKind = null;
    applySettingsToForm(loaded);
    clearTestResult();
    clearAuthMessage();
    renderDerived({ refreshAuth: true, authDebounce: 0 });
    setSaveStatus('saved');
    showToast('设置已重新读取。', 'success');
  } catch (error) {
    handleLoadError(error);
  } finally {
    state.loadingRetry = false;
  }
}

async function onSaveRetryClick() {
  if (state.errorKind === 'load') {
    await retryLoad();
    return;
  }
  if (!saveController) return;
  const retry = $('save-retry');
  if (retry) retry.disabled = true;
  try {
    await saveController.saveNow();
  } finally {
    if (retry) retry.disabled = false;
  }
}

/* -------------------------------------------------------------------------- */
/* Origin permission state                                                    */
/* -------------------------------------------------------------------------- */

function activeBaseUrl() {
  const s = state.settings;
  return (s[s.provider] && s[s.provider].baseUrl) || '';
}

function setAuthPill(tone, label) {
  const pill = $('auth-pill');
  const text = $('auth-pill-text');
  if (pill) pill.dataset.tone = tone;
  if (text) text.textContent = label;
}

function setAuthMessage(type, text) {
  const el = $('auth-message');
  if (!el) return;
  if (!text) {
    el.hidden = true;
    el.textContent = '';
    el.removeAttribute('data-type');
    return;
  }
  el.dataset.type = type || 'info';
  el.textContent = text;
  el.hidden = false;
}

function clearAuthMessage() {
  setAuthMessage('', '');
}

function syncAuthPattern({ debounce = AUTH_DEBOUNCE_MS } = {}) {
  if (authTimer !== null) {
    clearTimeout(authTimer);
    authTimer = null;
  }
  authSeq += 1;
  const pattern = getOriginPattern(activeBaseUrl());
  const code = $('origin-pattern');
  if (code) {
    code.textContent = pattern || '填写有效的 API 地址后显示';
    code.classList.toggle('is-empty', !pattern);
    if (pattern) code.title = pattern;
    else code.removeAttribute('title');
  }
  if (!pattern) {
    state.auth = { pattern: '', granted: false, status: 'idle' };
    setAuthPill('idle', '等待填写地址');
    return;
  }
  state.auth = { pattern, granted: false, status: 'checking' };
  setAuthPill('idle', '正在检查…');
  authTimer = setTimeout(
    () => {
      authTimer = null;
      void probeAuth(pattern);
    },
    Math.max(0, Number(debounce) || 0),
  );
}

async function probeAuth(pattern, { quiet = false } = {}) {
  if (!pattern) return;
  const seq = ++authSeq;
  if (!quiet && state.auth.pattern === pattern && state.auth.status !== 'granted') {
    setAuthPill('idle', '正在检查…');
  }
  const permissions = permissionsApi();
  if (!permissions || typeof permissions.contains !== 'function') {
    if (seq !== authSeq) return;
    state.auth = { pattern, granted: false, status: 'unknown' };
    setAuthPill('danger', '无法检测授权');
    return;
  }
  try {
    const granted = Boolean(await permissions.contains({ origins: [pattern] }));
    if (seq !== authSeq) return;
    state.auth = { pattern, granted, status: granted ? 'granted' : 'not-granted' };
    setAuthPill(granted ? 'ok' : 'warn', granted ? '已授权' : '尚未授权');
  } catch {
    if (seq !== authSeq) return;
    state.auth = { pattern, granted: false, status: 'unknown' };
    setAuthPill('danger', '无法检测授权');
  }
}

function applyAuthResult(pattern, granted) {
  if (authTimer !== null) {
    clearTimeout(authTimer);
    authTimer = null;
  }
  authSeq += 1;
  state.auth = { pattern, granted: Boolean(granted), status: granted ? 'granted' : 'not-granted' };
  setAuthPill(granted ? 'ok' : 'warn', granted ? '已授权' : '尚未授权');
}

function commitAuthResult(pattern, granted) {
  if (pattern !== getOriginPattern(activeBaseUrl())) {
    syncAuthPattern({ debounce: 0 });
    return;
  }
  applyAuthResult(pattern, granted);
}

function refreshAuth({ quiet = true } = {}) {
  if (!state.ready) return;
  const pattern = getOriginPattern(activeBaseUrl());
  if (!pattern) {
    if (!quiet) syncAuthPattern({ debounce: 0 });
    return;
  }
  if (state.auth.pattern !== pattern || state.auth.status === 'idle') {
    syncAuthPattern({ debounce: 0 });
    return;
  }
  void probeAuth(pattern, { quiet });
}

function onPermissionsChanged() {
  refreshAuth({ quiet: true });
}

function setAuthorizeBusy(busy) {
  state.authorizeBusy = Boolean(busy);
  setButtonLoading(
    $('authorize-btn'),
    $('authorize-btn-label'),
    state.authorizeBusy ? '等待授权…' : '仅授权域名',
    state.authorizeBusy,
  );
}

function authorizeFailure(pattern, error) {
  setAuthorizeBusy(false);
  authSeq += 1;
  if (pattern && pattern === getOriginPattern(activeBaseUrl())) {
    state.auth = { pattern, granted: false, status: 'not-granted' };
    setAuthPill('warn', '尚未授权');
  }
  const detail = errorText(error, '');
  const suffix = detail ? `（${detail}）` : '';
  setAuthMessage(
    'error',
    `Chrome 没有完成授权请求${suffix}。请直接点击「仅授权域名」重试，并在弹窗中选择「允许」；若反复失败，请确认此页面是扩展的设置页，并检查 chrome://extensions 中的「站点访问权限」。`,
  );
  showToast('域名授权没有完成，请重试并在弹窗中选择「允许」。', 'error');
}

/* -------------------------------------------------------------------------- */
/* Connection test                                                            */
/* -------------------------------------------------------------------------- */

function setTestButton(label, loading) {
  setButtonLoading($('test-btn'), $('test-btn-label'), label, loading);
}

function showTestResult(kind, title, detail, hint = '') {
  const box = $('test-result');
  if (!box) return;
  box.hidden = false;
  box.dataset.state = kind;
  setText('test-result-title', title || '');
  setText('test-result-detail', detail || '');
  const hintEl = $('test-result-hint');
  if (hintEl) {
    hintEl.textContent = hint || '';
    hintEl.hidden = !hint;
  }
}

function clearTestResult() {
  const box = $('test-result');
  if (!box) return;
  box.hidden = true;
  box.dataset.state = 'idle';
  setText('test-result-title', '');
  setText('test-result-detail', '');
  const hintEl = $('test-result-hint');
  if (hintEl) {
    hintEl.textContent = '';
    hintEl.hidden = true;
  }
}

function providerDisplayLabel(providerId, settings) {
  const base = PROVIDERS[providerId]?.label || providerId || 'AI 服务';
  if (providerId === 'openai') {
    const preset = OPENAI_PRESETS[settings?.openai?.preset];
    if (preset && preset.id !== 'custom') return `${base}（${preset.label}）`;
  }
  return base;
}

function testErrorHint(code) {
  switch (code) {
    case 'AUTH':
      return '请核对 API Key 是否复制完整、是否与当前服务商匹配，以及账号是否拥有该模型的权限。';
    case 'NOT_FOUND':
      return '请核对模型名称与 Base URL 是否与服务商文档一致（Base URL 是否带 /v1 因服务商而异）。';
    case 'RATE_LIMIT':
      return '请检查服务商余额与限流，稍等片刻再试，或换用更轻量的模型。';
    case 'NETWORK':
      return '请检查网络连接或代理设置；若使用 Ollama 等本地服务，请确认它已经启动，并已授权该本地域名。';
    case 'TIMEOUT':
      return '请检查网络与 API 地址是否可达；若服务商响应较慢，可以稍后重试。';
    case 'SERVER':
      return '服务商暂时不可用，请稍后重试。';
    case 'BAD_REQUEST':
    case 'BAD_RESPONSE':
      return '请确认该地址兼容 /chat/completions，且所选模型支持对话补全。';
    case 'NOT_CONFIGURED':
      return '请先补全服务商配置并等待自动保存，再重新测试。';
    case 'DISCONNECTED':
    case 'PORT_CONNECT':
    case 'PORT_POST':
    case 'PORT_LISTEN':
    case 'NO_RUNTIME':
      return '请重新加载扩展后，再打开设置页重试。';
    default:
      return '';
  }
}

function focusField(id) {
  const el = $(id);
  if (!el || typeof el.focus !== 'function') return;
  try {
    el.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  } catch {
    /* ignore */
  }
  try {
    el.focus({ preventScroll: true });
  } catch {
    try {
      el.focus();
    } catch {
      /* ignore */
    }
  }
}

function focusIssueField(issue) {
  const text = String(issue || '');
  if (text.includes('服务商')) {
    const radio = document.querySelector('input[name="provider"]:checked');
    if (radio) {
      try {
        radio.focus({ preventScroll: true });
      } catch {
        /* ignore */
      }
    }
    return;
  }
  if (text.includes('API 地址')) {
    focusField('base-url');
    return;
  }
  if (text.includes('模型')) {
    focusField('model');
    return;
  }
  if (text.includes('API Key')) focusField('api-key');
}

function handlePermissionRequestError(error) {
  authSeq += 1;
  const pattern = getOriginPattern(activeBaseUrl());
  if (pattern) {
    state.auth = { pattern, granted: false, status: 'not-granted' };
    setAuthPill('warn', '尚未授权');
  }
  const detail = errorText(error, '');
  const suffix = detail ? `（${detail}）` : '';
  showTestResult(
    'error',
    '无法申请域名授权，测试没有发出',
    `Chrome 没有完成授权请求${suffix}。请直接点击「测试并连接」重试，并在浏览器弹出的提示中选择「允许」。`,
    '授权必须由你的点击直接触发。若反复失败，请确认此页面是从扩展设置入口打开的，并检查 chrome://extensions 中的「站点访问权限」。',
  );
}

/**
 * Click handler for "测试并连接".
 * IMPORTANT: keep this function synchronous until chrome.permissions.request()
 * has been invoked. Awaiting anything before the request would drop the user
 * gesture and Chrome would refuse (or silently suppress) the permission prompt.
 */
function onTestClick() {
  if (state.test.running) return;

  const candidate = readForm();
  let issue = '';
  try {
    issue = getConfigIssue(candidate);
  } catch {
    issue = '暂时无法检查当前配置';
  }
  if (issue) {
    showTestResult(
      'error',
      '配置还不完整，测试没有发出',
      `请先补全：${issue}。填好后会自动保存，再点一次「测试并连接」。`,
    );
    focusIssueField(issue);
    return;
  }

  const providerId = candidate.provider;
  const pattern = getOriginPattern(candidate[providerId]?.baseUrl || '');
  if (!pattern) {
    showTestResult(
      'error',
      'API 地址格式不正确，测试没有发出',
      '请填写以 http:// 或 https:// 开头的 API 地址，例如 https://api.deepseek.com。',
    );
    focusField('base-url');
    return;
  }

  // Commit the latest form to memory. The actual write happens after permission.
  state.settings = normalizeSettings(candidate);
  clearAuthMessage();

  const alreadyGranted = state.auth.pattern === pattern && state.auth.granted === true;
  let permissionPromise = null;

  if (!alreadyGranted) {
    const permissions = permissionsApi();
    if (!permissions || typeof permissions.request !== 'function') {
      showTestResult(
        'error',
        '无法申请域名授权，测试没有发出',
        '当前环境不支持申请可选权限。请在已加载的 Chrome 扩展设置页中重试，或重新加载扩展后再试。',
      );
      return;
    }
    try {
      // Synchronous call inside the user gesture — do not await anything first.
      permissionPromise = permissions.request({ origins: [pattern] });
    } catch (error) {
      handlePermissionRequestError(error);
      return;
    }
  }

  state.test.running = true;
  void runConnectionFlow({
    candidate: state.settings,
    pattern,
    permissionPromise,
    needPermission: !alreadyGranted,
  })
    .catch((error) => {
      showTestResult(
        'error',
        '测试没有完成',
        `测试过程中出现意外错误：${errorText(error)}。请稍后重试。`,
      );
    })
    .finally(() => {
      state.test.running = false;
      setTestButton('测试并连接', false);
    });
}

async function runConnectionFlow({ candidate, pattern, permissionPromise, needPermission }) {
  setTestButton(needPermission ? '等待域名授权…' : '正在连接…', true);

  if (needPermission) {
    showTestResult(
      'info',
      '等待域名授权',
      '请在浏览器弹出的提示中选择「允许」。授权后会自动保存当前设置，并测试连接。',
    );
    let granted = false;
    try {
      granted = Boolean(await permissionPromise);
    } catch (error) {
      handlePermissionRequestError(error);
      return;
    }
    if (!granted) {
      commitAuthResult(pattern, false);
      showTestResult(
        'error',
        '尚未获得域名授权，测试没有发出',
        '浏览器没有收到「允许」。请再次点击「测试并连接」或「仅授权域名」，并在弹窗中选择「允许」。',
        '若没有出现弹窗，请确认此页面是从扩展设置入口打开的，并检查 chrome://extensions 中的「站点访问权限」。若刚更换了 Base URL，需要为新域名单独授权。',
      );
      return;
    }
    commitAuthResult(pattern, true);
    setTestButton('正在连接…', true);
    showTestResult(
      'loading',
      '已获得域名授权，正在测试连接…',
      '正在保存当前设置，并向所选服务商发送一次最小请求。',
    );
  } else {
    showTestResult(
      'loading',
      '正在保存并测试连接…',
      '正在保存当前设置，并向所选服务商发送一次最小请求。',
    );
  }

  let saveResult;
  try {
    state.settings = normalizeSettings(candidate);
    saveResult = saveController
      ? await saveController.saveNow()
      : { ok: false, error: new Error('保存控制器尚未就绪') };
  } catch (error) {
    saveResult = { ok: false, error };
  }
  if (!saveResult || !saveResult.ok) {
    showTestResult(
      'error',
      '设置保存失败，测试没有发出',
      `保存当前设置时出错：${errorText(saveResult?.error)}。请先点击顶部的「重试保存」，成功后再测试连接。`,
    );
    return;
  }

  // From here on the stored settings match the form, so the background test
  // uses exactly what is visible on screen.
  try {
    const info = await testConnection({
      timeoutMs: TEST_TIMEOUT_MS,
      onProgress: () => {
        showTestResult(
          'loading',
          '服务商已接受连接，等待确认…',
          '连接已经建立，正在等待服务商返回第一个响应。',
        );
      },
    });
    const resolvedProvider =
      info.provider && PROVIDERS[info.provider] ? info.provider : state.settings.provider;
    const label = providerDisplayLabel(resolvedProvider, state.settings);
    const model = info.model || state.settings[resolvedProvider]?.model || '';
    showTestResult(
      'success',
      '连接成功',
      `${label}${model ? ` · ${model}` : ''} 响应正常。当前设置已保存。`,
      '之后在网页划词或整页翻译时，请求会直接发往这个服务商。',
    );
    void refreshAuth({ quiet: true });
  } catch (error) {
    const code = typeof error?.code === 'string' ? error.code : 'UNKNOWN';
    const title =
      code === 'HOST_PERMISSION'
        ? '域名尚未授权或授权已失效'
        : code === 'TIMEOUT'
          ? '连接超时'
          : code === 'AUTH'
            ? 'API Key 被拒绝了'
            : '连接失败';
    let hint = testErrorHint(code);
    if (code === 'HOST_PERMISSION') {
      hint =
        '请点击「仅授权域名」重新授权，并在弹窗中选择「允许」；若没有弹窗，请再点一次「测试并连接」。仍失败时，可在 chrome://extensions 中查看扩展的「站点访问权限」。';
      void refreshAuth({ quiet: false });
    }
    showTestResult('error', title, errorText(error, '连接测试失败，请稍后重试。'), hint);
  }
}

/**
 * Click handler for the small "仅授权域名" button. Like onTestClick(), it stays
 * synchronous until chrome.permissions.request() is called.
 */
function onAuthorizeClick() {
  if (state.authorizeBusy) return;

  const candidate = readForm();
  const providerId = candidate.provider;
  const pattern = getOriginPattern(candidate[providerId]?.baseUrl || '');
  clearAuthMessage();

  if (!pattern) {
    setAuthMessage('error', '请先填写有效的 API 地址（以 http:// 或 https:// 开头），再授权域名。');
    showToast('请先填写有效的 API 地址。', 'error');
    focusField('base-url');
    return;
  }

  if (state.auth.pattern === pattern && state.auth.granted === true) {
    setAuthMessage('success', `已授权访问 ${pattern}，无需重复授权。可以直接点击「测试并连接」。`);
    showToast('该 API 域名已经授权。', 'info');
    return;
  }

  const permissions = permissionsApi();
  if (!permissions || typeof permissions.request !== 'function') {
    setAuthMessage(
      'error',
      '当前环境无法申请域名授权。请在已加载的 Chrome 扩展设置页中重试，或重新加载扩展。',
    );
    return;
  }

  let requestPromise;
  try {
    // Synchronous call inside the user gesture — do not await anything first.
    requestPromise = permissions.request({ origins: [pattern] });
  } catch (error) {
    authorizeFailure(pattern, error);
    return;
  }

  setAuthorizeBusy(true);
  setAuthMessage('info', '请在浏览器弹出的提示中选择「允许」，以授权访问该 API 域名。');

  Promise.resolve(requestPromise).then(
    (granted) => {
      setAuthorizeBusy(false);
      const ok = Boolean(granted);
      const stillCurrent = pattern === getOriginPattern(activeBaseUrl());
      if (stillCurrent) {
        applyAuthResult(pattern, ok);
        if (ok) {
          setAuthMessage('success', `已授权访问 ${pattern}。现在可以点击「测试并连接」了。`);
          showToast('域名授权成功。', 'success');
        } else {
          setAuthMessage(
            'error',
            '未获得域名授权。请再次点击「仅授权域名」，并在弹窗中选择「允许」；若没有出现弹窗，请检查 chrome://extensions 中的「站点访问权限」。',
          );
          showToast('未获得域名授权，请重试并在弹窗中选择「允许」。', 'error');
        }
      } else {
        syncAuthPattern({ debounce: 0 });
        clearAuthMessage();
        showToast(ok ? '域名授权成功。' : '未获得域名授权，请重试。', ok ? 'success' : 'error');
      }
    },
    (error) => {
      authorizeFailure(pattern, error);
    },
  );
}

/* -------------------------------------------------------------------------- */
/* Field handlers                                                             */
/* -------------------------------------------------------------------------- */

function onProviderChange(event) {
  const target = event.target;
  if (!target || target.name !== 'provider' || !target.checked) return;
  const nextId = PROVIDERS[target.value] ? target.value : 'openai';
  const previousId = state.settings.provider;

  // Capture the outgoing provider's DOM values before swapping the shared inputs.
  let captured;
  try {
    captured = readForm(previousId);
  } catch {
    captured = state.settings;
  }
  const next = applyProvider(captured, nextId);
  state.settings = next;
  fillProviderFields(next);
  clearAuthMessage();
  clearTestResult();
  renderDerived({ refreshAuth: true, authDebounce: 0 });
  if (saveController) void saveController.saveNow();
}

function onPresetChange(event) {
  const target = event.target;
  if (!target || target.name !== 'openai-preset' || !target.checked) return;
  const presetId = OPENAI_PRESETS[target.value] ? target.value : 'custom';
  const current = readForm();
  let nextOpenAI;
  try {
    nextOpenAI = applyOpenAIPreset(current.openai, presetId);
  } catch {
    showToast('切换预设时出错，请重试。', 'error');
    return;
  }
  const next = normalizeSettings({ ...current, openai: nextOpenAI });
  state.settings = next;
  fillProviderFields(next);
  clearTestResult();
  clearAuthMessage();
  renderDerived({ refreshAuth: true, authDebounce: 0 });
  if (saveController) void saveController.saveNow();
}

function onConnectionInput(field) {
  let candidate = readForm();
  const providerId = candidate.provider;

  // Manually editing the OpenAI-compatible endpoint/model leaves the preset:
  // switch to "custom" but keep the user's disableThinking value untouched.
  if (providerId === 'openai' && (field === 'baseUrl' || field === 'model')) {
    const presetId = candidate.openai.preset;
    if (presetId !== 'custom') {
      const preset = OPENAI_PRESETS[presetId];
      const expected = field === 'baseUrl' ? preset?.baseUrl : preset?.model;
      const typed = field === 'baseUrl' ? candidate.openai.baseUrl : candidate.openai.model;
      if (preset && typed !== expected) {
        const customRadio = document.querySelector('input[name="openai-preset"][value="custom"]');
        if (customRadio) customRadio.checked = true;
        candidate = normalizeSettings({
          ...candidate,
          openai: { ...candidate.openai, preset: 'custom' },
        });
      }
    }
  }

  state.settings = candidate;
  updateProviderMeta();
  updateSummaryAndBadges();
  clearTestResult();
  if (field === 'baseUrl') {
    clearAuthMessage();
    syncAuthPattern({ debounce: AUTH_DEBOUNCE_MS });
  }
  if (saveController) saveController.schedule();
}

function onQuickModeChange() {
  state.settings = readForm();
  updateSummaryAndBadges();
  clearTestResult();
  if (saveController) void saveController.saveNow();
}

function onSimpleChange() {
  state.settings = readForm();
  if (saveController) void saveController.saveNow();
}

function onPromptInput() {
  state.settings = readForm();
  updatePromptCount();
  if (saveController) saveController.schedule();
}

function onExcludedInput() {
  state.settings = readForm();
  renderExcluded();
  if (saveController) saveController.schedule();
}

function onExcludedBlur() {
  const textarea = $('excluded-sites');
  if (!textarea) return;
  const before = (state.settings.excludedSites || []).slice();
  const sites = parseExcludedSites(textarea.value);
  const normalized = sites.join('\n');
  if (textarea.value !== normalized) textarea.value = normalized;
  state.settings = readForm();
  renderExcluded();
  const changed =
    before.length !== sites.length || before.some((site, index) => site !== sites[index]);
  if (saveController && (changed || saveController.isPending())) void saveController.saveNow();
}

function onExcludedClear() {
  const textarea = $('excluded-sites');
  if (!textarea) return;
  if (!textarea.value && state.settings.excludedSites.length === 0) return;
  textarea.value = '';
  state.settings = readForm();
  renderExcluded();
  if (saveController) void saveController.saveNow();
  textarea.focus();
}

function onExcludedTagsClick(event) {
  const target = event.target;
  const button = target && typeof target.closest === 'function' ? target.closest('[data-remove-site]') : null;
  if (!button) return;
  const site = button.getAttribute('data-remove-site') || '';
  const textarea = $('excluded-sites');
  if (!textarea) return;
  const sites = parseExcludedSites(textarea.value);
  const index = sites.indexOf(site);
  if (index === -1) {
    renderExcluded();
    return;
  }
  sites.splice(index, 1);
  textarea.value = sites.join('\n');
  state.settings = readForm();
  renderExcluded();
  if (saveController) void saveController.saveNow();
  const remaining = $('excluded-tags')?.querySelectorAll('[data-remove-site]') || [];
  if (remaining.length) {
    const next = remaining[Math.min(index, remaining.length - 1)];
    if (next && typeof next.focus === 'function') next.focus();
  } else {
    textarea.focus();
  }
}

function onClearKeyClick() {
  const input = $('api-key');
  if (!input || !input.value) return;
  input.value = '';
  state.settings = readForm();
  state.revealKey = false;
  applyKeyVisibility();
  updateProviderMeta();
  updateSummaryAndBadges();
  clearTestResult();
  if (saveController) void saveController.saveNow();
  input.focus();
  showToast('已清空 API Key，并立即保存。', 'info');
}

function onToggleKeyClick() {
  state.revealKey = !state.revealKey;
  applyKeyVisibility();
}

/* -------------------------------------------------------------------------- */
/* Privacy actions: clear cache, reset everything                             */
/* -------------------------------------------------------------------------- */

async function onClearCacheClick() {
  const btn = $('clear-cache-btn');
  const label = $('clear-cache-label');
  if (!btn || btn.dataset.loading === 'true') return;
  setButtonLoading(btn, label, '清除中…', true);
  try {
    const local = storageLocal();
    if (!local || typeof local.remove !== 'function') {
      throw new Error('chrome.storage.local 不可用');
    }
    await local.remove(CACHE_KEY);
    showToast('翻译缓存已清除。', 'success');
  } catch (error) {
    showToast(`清除翻译缓存失败：${errorText(error)}。请稍后重试。`, 'error');
  } finally {
    setButtonLoading(btn, label, '清除缓存', false);
  }
}

function getResetDialog() {
  return $('reset-dialog');
}

function openResetDialog() {
  const dialog = getResetDialog();
  if (!dialog || state.resetting) return;
  const err = $('reset-error');
  if (err) {
    err.hidden = true;
    err.textContent = '';
  }
  try {
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  } catch {
    dialog.setAttribute('open', '');
  }
  const cancel = $('reset-cancel');
  if (cancel) {
    try {
      cancel.focus();
    } catch {
      /* ignore */
    }
  }
}

function closeResetDialog() {
  if (state.resetting) return;
  const dialog = getResetDialog();
  if (!dialog) return;
  try {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  } catch {
    dialog.removeAttribute('open');
  }
}

async function onResetConfirmClick() {
  if (state.resetting) return;
  const dialog = getResetDialog();
  const err = $('reset-error');
  const confirmBtn = $('reset-confirm');
  const cancelBtn = $('reset-cancel');
  const closeBtn = $('reset-close');
  const label = $('reset-confirm-label');

  state.resetting = true;
  if (err) {
    err.hidden = true;
    err.textContent = '';
  }
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.dataset.loading = 'true';
    confirmBtn.setAttribute('aria-busy', 'true');
  }
  if (cancelBtn) cancelBtn.disabled = true;
  if (closeBtn) closeBtn.disabled = true;
  if (label) label.textContent = '正在重置…';

  try {
    // Invalidate pending auth checks and debounce; the latest-wins save queue
    // persists the defaults after any in-flight write has finished.
    if (authTimer !== null) {
      clearTimeout(authTimer);
      authTimer = null;
    }
    authSeq += 1;

    state.settings = normalizeSettings(DEFAULT_SETTINGS);
    const saveResult = saveController
      ? await saveController.saveNow()
      : { ok: false, error: new Error('保存控制器尚未就绪') };
    if (!saveResult.ok) {
      // The DOM still shows the previous values; restore the in-memory mirror.
      state.settings = readForm();
      renderDerived({ refreshAuth: true, authDebounce: 0 });
      throw new Error(`保存默认设置失败：${errorText(saveResult.error)}`);
    }

    let cacheError = null;
    try {
      const local = storageLocal();
      if (!local || typeof local.remove !== 'function') {
        throw new Error('chrome.storage.local 不可用');
      }
      await local.remove(CACHE_KEY);
    } catch (error) {
      cacheError = error;
    }

    // Re-render everything from the freshly saved defaults.
    state.revealKey = false;
    state.auth = { pattern: '', granted: false, status: 'idle' };
    clearTestResult();
    clearAuthMessage();
    applySettingsToForm(state.settings);
    renderDerived({ refreshAuth: true, authDebounce: 0 });

    const currentDialog = getResetDialog();
    if (currentDialog) {
      try {
        if (typeof currentDialog.close === 'function' && currentDialog.open) currentDialog.close();
        else currentDialog.removeAttribute('open');
      } catch {
        currentDialog.removeAttribute('open');
      }
    }

    if (cacheError) {
      showToast(
        `已恢复默认设置，但清除翻译缓存失败：${errorText(cacheError)}。可在「隐私与数据」中再试一次。`,
        'error',
      );
    } else {
      showToast('已恢复默认设置，并清除了翻译缓存与已保存的 API Key。', 'success');
    }
  } catch (error) {
    if (err) {
      err.textContent = `重置没有完成：${errorText(error)}。请稍后重试。`;
      err.hidden = false;
    }
    showToast('重置没有完成，请稍后重试。', 'error');
  } finally {
    state.resetting = false;
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.dataset.loading = 'false';
      confirmBtn.removeAttribute('aria-busy');
    }
    if (cancelBtn) cancelBtn.disabled = false;
    if (closeBtn) closeBtn.disabled = false;
    if (label) label.textContent = '确认重置';
  }
  // The dialog is intentionally closed only on success; on failure it stays
  // open with the inline explanation so the user can retry or cancel.
  void dialog;
}

/* -------------------------------------------------------------------------- */
/* Help: shortcuts & opening the shortcuts manager                            */
/* -------------------------------------------------------------------------- */

async function refreshShortcutStatus() {
  const nodes = Array.from(document.querySelectorAll('[data-shortcut-status]'));
  if (!nodes.length) return;
  const commands = extension()?.commands;
  if (!commands || typeof commands.getAll !== 'function') {
    for (const node of nodes) node.hidden = true;
    return;
  }
  let all = [];
  try {
    all = await commands.getAll();
  } catch {
    for (const node of nodes) node.hidden = true;
    return;
  }
  if (!Array.isArray(all)) return;
  const byName = new Map();
  for (const item of all) {
    if (item && typeof item.name === 'string') byName.set(item.name, item);
  }
  for (const node of nodes) {
    const name = node.getAttribute('data-shortcut-status') || '';
    const meta = SHORTCUT_META[name];
    if (!meta) {
      node.hidden = true;
      continue;
    }
    const actual = String(byName.get(name)?.shortcut || '').trim();
    node.hidden = false;
    if (!actual) {
      node.dataset.state = 'warn';
      node.textContent = '当前未生效：可能被其他扩展或系统占用';
      node.title = '请到快捷键管理页重新指定一个可用的组合键。';
    } else if (actual !== meta.suggested) {
      node.dataset.state = 'info';
      node.textContent = `当前实际绑定：${actual}`;
      node.title = '这里显示的默认快捷键没有生效，Chrome 当前使用的是实际绑定的组合。';
    } else {
      node.dataset.state = 'ok';
      node.textContent = '当前已生效';
      node.title = '';
    }
  }
}

async function onOpenShortcutsClick() {
  try {
    const tabs = extension()?.tabs;
    if (!tabs || typeof tabs.create !== 'function') {
      throw new Error('当前环境不支持打开新标签页');
    }
    await tabs.create({ url: SHORTCUTS_URL });
    showToast('已在新标签页打开快捷键管理页。', 'info');
  } catch {
    showToast(
      '无法自动打开快捷键设置页。请在地址栏输入 chrome://extensions/shortcuts 手动打开。',
      'error',
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Navigation: hash deep links, hashchange, scroll highlight                  */
/* -------------------------------------------------------------------------- */

function getSections() {
  return Array.from(document.querySelectorAll('main section[id]'));
}

function sectionFromHash() {
  let raw = '';
  try {
    raw = decodeURIComponent(String(location.hash || '').replace(/^#/, ''));
  } catch {
    raw = String(location.hash || '').replace(/^#/, '');
  }
  return getSections().some((section) => section.id === raw) ? raw : '';
}

function revealActiveNavLink(link) {
  const list = link.closest('.nav-list');
  if (!list) return;
  if (list.scrollWidth <= list.clientWidth + 2) return;
  const listRect = list.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  if (linkRect.left >= listRect.left && linkRect.right <= listRect.right) return;
  const target =
    list.scrollLeft + (linkRect.left - listRect.left) - (list.clientWidth - linkRect.width) / 2;
  try {
    list.scrollTo({ left: Math.max(0, target), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  } catch {
    list.scrollLeft = Math.max(0, target);
  }
}

function setActiveSection(id, { scrollNav = true } = {}) {
  if (!getSections().some((section) => section.id === id)) return;
  activeSectionId = id;
  let activeLink = null;
  for (const link of document.querySelectorAll('.nav-link[data-section]')) {
    const isActive = link.getAttribute('data-section') === id;
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'location');
      activeLink = link;
    } else {
      link.removeAttribute('aria-current');
    }
  }
  setText('topbar-section', SECTION_LABELS[id] || id);
  if (scrollNav && activeLink) revealActiveNavLink(activeLink);
}

function updateScrollOffset() {
  let mobile = false;
  try {
    mobile = window.matchMedia('(max-width: 900px)').matches;
  } catch {
    mobile = false;
  }
  const nav = document.querySelector('.sidebar');
  const topbar = document.querySelector('.topbar');
  const navHeight = mobile && nav ? nav.getBoundingClientRect().height : 0;
  const topbarHeight = topbar ? topbar.getBoundingClientRect().height : 0;
  document.documentElement.style.setProperty(
    '--lq-sticky-offset',
    `${Math.round(navHeight + topbarHeight)}px`,
  );
}

function scrollToSection(id, { smooth = true, updateHash = false } = {}) {
  const target = getSections().find((section) => section.id === id);
  if (!target) return;
  const reduce = prefersReducedMotion();
  const behavior = smooth && !reduce ? 'smooth' : 'auto';
  if (updateHash) {
    try {
      history.pushState(null, '', `#${id}`);
    } catch {
      /* ignore */
    }
  }
  setActiveSection(id);
  suppressScrollSpyUntil = performance.now() + (behavior === 'smooth' ? 950 : 160);
  try {
    target.scrollIntoView({ behavior, block: 'start' });
  } catch {
    target.scrollIntoView();
  }
  window.setTimeout(() => updateActiveFromScroll(), behavior === 'smooth' ? 980 : 180);
}

function updateActiveFromScroll() {
  const list = getSections();
  if (!list.length) return;
  if (performance.now() < suppressScrollSpyUntil) return;
  let current = list[0].id;
  if (window.scrollY > 4) {
    const topbar = document.querySelector('.topbar');
    const line = (topbar ? topbar.getBoundingClientRect().bottom : 0) + 64;
    for (const section of list) {
      if (section.getBoundingClientRect().top <= line) current = section.id;
      else break;
    }
    const doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
      current = list[list.length - 1].id;
    }
  }
  if (current !== activeSectionId) setActiveSection(current);
}

function onScroll() {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    updateActiveFromScroll();
  });
}

function onResize() {
  updateScrollOffset();
  onScroll();
}

function onNavClick(event) {
  const target = event.target;
  const link =
    target && typeof target.closest === 'function' ? target.closest('.nav-link[data-section]') : null;
  if (!link) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const id = link.getAttribute('data-section');
  if (!id || !getSections().some((section) => section.id === id)) return;
  event.preventDefault();
  scrollToSection(id, { smooth: true, updateHash: true });
}

function onHashChange() {
  const id = sectionFromHash();
  if (id) {
    scrollToSection(id, { smooth: true });
    return;
  }
  // Unrelated hash (for example the skip link) — leave scrolling to the browser.
  updateActiveFromScroll();
}

function onBackToTopClick() {
  const reduce = prefersReducedMotion();
  try {
    history.replaceState(null, '', `${location.pathname}${location.search}`);
  } catch {
    /* ignore */
  }
  suppressScrollSpyUntil = performance.now() + (reduce ? 60 : 750);
  try {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  } catch {
    window.scrollTo(0, 0);
  }
  setActiveSection(getSections()[0]?.id || 'ai');
  window.setTimeout(() => updateActiveFromScroll(), reduce ? 90 : 800);
}

function setupNavigation() {
  const list = getSections();
  if (!list.length) return;

  const navList = $('nav-list');
  if (navList) navList.addEventListener('click', onNavClick);
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scrollend', () => {
    suppressScrollSpyUntil = 0;
    updateActiveFromScroll();
  });

  updateScrollOffset();
  const initial = sectionFromHash();
  if (initial) {
    setActiveSection(initial);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        updateScrollOffset();
        const target = getSections().find((section) => section.id === initial);
        if (target) {
          suppressScrollSpyUntil = performance.now() + 240;
          try {
            target.scrollIntoView({ behavior: 'auto', block: 'start' });
          } catch {
            target.scrollIntoView();
          }
        }
        setActiveSection(initial);
      });
    });
  } else {
    setActiveSection(list[0].id);
  }
  updateActiveFromScroll();
}

/* -------------------------------------------------------------------------- */
/* Misc UI                                                                    */
/* -------------------------------------------------------------------------- */

function setVersion() {
  let version = '';
  try {
    version = extension()?.runtime?.getManifest?.()?.version || '';
  } catch {
    version = '';
  }
  const text = version || '—';
  for (const el of document.querySelectorAll('[data-version]')) el.textContent = text;
}

function onWindowFocus() {
  if (!state.ready) return;
  refreshAuth({ quiet: true });
  void refreshShortcutStatus();
}

function onVisibilityChange() {
  if (document.visibilityState === 'visible') {
    onWindowFocus();
    return;
  }
  if (saveController && saveController.isPending()) void saveController.flush();
}

/* -------------------------------------------------------------------------- */
/* Event binding                                                              */
/* -------------------------------------------------------------------------- */

function bindEvents() {
  const on = (id, type, handler, options) => {
    const el = $(id);
    if (el && typeof el.addEventListener === 'function') el.addEventListener(type, handler, options);
  };

  const providerGrid = $('provider-grid');
  if (providerGrid) providerGrid.addEventListener('change', onProviderChange);
  const presetRow = $('preset-row');
  if (presetRow) presetRow.addEventListener('change', onPresetChange);

  for (const id of ['language-grid', 'style-grid', 'trigger-grid', 'render-style-grid', 'page-mode-seg']) {
    const el = $(id);
    if (el) el.addEventListener('change', onSimpleChange);
  }

  on('include-context', 'change', onSimpleChange);
  on('show-launcher', 'change', onSimpleChange);
  on('cache-enabled', 'change', onSimpleChange);

  on('base-url', 'input', () => onConnectionInput('baseUrl'));
  on('model', 'input', () => onConnectionInput('model'));
  on('api-key', 'input', () => onConnectionInput('apiKey'));
  on('disable-thinking', 'change', onQuickModeChange);
  on('clear-key', 'click', onClearKeyClick);
  on('toggle-key', 'click', onToggleKeyClick);

  on('custom-prompt', 'input', onPromptInput);
  on('excluded-sites', 'input', onExcludedInput);
  on('excluded-sites', 'blur', onExcludedBlur);
  on('excluded-tags', 'click', onExcludedTagsClick);
  on('clear-excluded', 'click', onExcludedClear);

  on('test-btn', 'click', onTestClick);
  on('authorize-btn', 'click', onAuthorizeClick);

  on('clear-cache-btn', 'click', () => {
    void onClearCacheClick();
  });
  on('reset-open-btn', 'click', openResetDialog);
  on('reset-cancel', 'click', closeResetDialog);
  on('reset-close', 'click', closeResetDialog);
  on('reset-confirm', 'click', () => {
    void onResetConfirmClick();
  });
  on('open-shortcuts-btn', 'click', () => {
    void onOpenShortcutsClick();
  });
  on('back-to-top', 'click', onBackToTopClick);
  on('save-retry', 'click', () => {
    void onSaveRetryClick();
  });

  const dialog = getResetDialog();
  if (dialog) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeResetDialog();
    });
    dialog.addEventListener('cancel', (event) => {
      if (state.resetting) event.preventDefault();
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !state.resetting) {
        event.preventDefault();
        closeResetDialog();
      }
    });
  }

  window.addEventListener('focus', onWindowFocus);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', () => {
    if (saveController) void saveController.flush();
  });

  const permissions = permissionsApi();
  if (permissions?.onAdded?.addListener) {
    try {
      permissions.onAdded.addListener(onPermissionsChanged);
    } catch {
      /* ignore */
    }
  }
  if (permissions?.onRemoved?.addListener) {
    try {
      permissions.onRemoved.addListener(onPermissionsChanged);
    } catch {
      /* ignore */
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */

let initStarted = false;

async function init() {
  if (initStarted) return;
  initStarted = true;

  buildDynamicSections();
  saveController = createSaveController({
    snapshot: () => normalizeSettings(state.settings),
    save: (snapshot) => saveSettings(snapshot),
    delay: SAVE_DELAY_MS,
    onState: handleSaveState,
  });
  bindEvents();
  setVersion();
  setSaveStatus('loading');

  let loaded;
  let loadError = null;
  try {
    loaded = await getSettings();
  } catch (error) {
    loadError = error;
    loaded = normalizeSettings(DEFAULT_SETTINGS);
  }

  state.settings = loaded;
  applySettingsToForm(loaded);
  renderDerived({ refreshAuth: true, authDebounce: 0 });
  setupNavigation();
  void refreshShortcutStatus();
  state.ready = true;

  if (loadError) {
    handleLoadError(loadError);
  } else {
    state.errorKind = null;
    hideSaveError();
    setSaveStatus('saved');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener(
    'DOMContentLoaded',
    () => {
      void init();
    },
    { once: true },
  );
} else {
  void init();
}
