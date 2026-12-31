/**
 * LinguaAI settings schema, defaults, presets and storage helpers.
 * Trusted extension pages (popup/options/background) may import everything.
 * Content scripts must NOT import this module; they receive getPublicSettings()
 * from the background.
 */

export const SETTINGS_KEY = 'settings';

export const PROVIDERS = Object.freeze({
  openai: {
    id: 'openai',
    label: 'OpenAI 兼容',
    short: 'OpenAI 兼容',
    description: 'DeepSeek、小米 MiMo、OpenAI、OpenRouter、Ollama 与任意兼容网关',
    keyUrl: '',
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic',
    short: 'Anthropic',
    description: 'Claude 系列模型，原生 Messages API',
    keyUrl: 'https://console.anthropic.com/settings/keys',
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    short: 'Gemini',
    description: 'Google AI Studio 的 Gemini 模型',
    keyUrl: 'https://aistudio.google.com/app/apikey',
  },
});

export const OPENAI_PRESETS = Object.freeze({
  deepseek: {
    id: 'deepseek',
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-flash',
    models: ['deepseek-flash', 'deepseek-v4-pro'],
    keyUrl: 'https://platform.deepseek.com/api_keys',
    disableThinking: true,
    hint: 'DeepSeek 官方接口默认开启深度思考；这里默认关闭以换取更快的翻译速度。',
  },
  mimo: {
    id: 'mimo',
    label: '小米 MiMo',
    baseUrl: 'https://api.xiaomimimo.com/v1',
    model: 'mimo-v2.6-flash',
    models: ['mimo-v2.6-flash', 'mimo-v2.6-pro', 'mimo-v2.6-pro-ultraspeed'],
    keyUrl: 'https://mimo.mi.com/platform/console/api-keys',
    disableThinking: true,
    hint: '小米 MiMo V2.6 系列（V2.5 已下线）；默认关闭深度思考，翻译更快、更省 token，需要复杂推理时可关闭下方的快速模式。',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-5.4-mini',
    models: ['gpt-5.4-mini', 'gpt-5.4-nano', 'gpt-5.4'],
    keyUrl: 'https://platform.openai.com/api-keys',
    disableThinking: false,
    hint: '也可换成任何 OpenAI 兼容的代理地址；模型名需与你的账号权限一致。',
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'openai/gpt-5.4-mini',
    models: ['openai/gpt-5.4-mini', 'google/gemini-3.8-flash', 'deepseek/deepseek-v4-pro'],
    keyUrl: 'https://openrouter.ai/keys',
    disableThinking: false,
    hint: '一个 Key 访问多家模型；模型名请按 OpenRouter 的目录填写。',
  },
  ollama: {
    id: 'ollama',
    label: 'Ollama 本地',
    baseUrl: 'http://localhost:11434/v1',
    model: 'qwen3:8b',
    models: ['qwen3:8b', 'qwen3:14b', 'llama3.1:8b'],
    keyUrl: '',
    disableThinking: false,
    keyOptional: true,
    hint: '本地服务无需 API Key；确保 Ollama 已启动且模型已下载。',
  },
  custom: {
    id: 'custom',
    label: '自定义',
    baseUrl: '',
    model: '',
    models: [],
    keyUrl: '',
    disableThinking: false,
    hint: '填写兼容 /chat/completions 的服务地址；Base URL 通常以 /v1 结尾。',
  },
});

export const ANTHROPIC_MODELS = Object.freeze([
  'claude-haiku-5-5',
  'claude-sonnet-5-6',
  'claude-opus-5-6',
  'claude-fable-5-2',
]);

export const GEMINI_MODELS = Object.freeze([
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-pro-preview',
]);

export const TARGET_LANGUAGES = Object.freeze([
  { code: 'zh-CN', label: '简体中文', native: '简体中文', english: 'Simplified Chinese' },
  { code: 'zh-TW', label: '繁體中文', native: '繁體中文', english: 'Traditional Chinese' },
  { code: 'en', label: 'English', native: 'English', english: 'English' },
  { code: 'ja', label: '日本語', native: '日本語', english: 'Japanese' },
  { code: 'ko', label: '한국어', native: '한국어', english: 'Korean' },
  { code: 'fr', label: 'Français', native: 'Français', english: 'French' },
  { code: 'de', label: 'Deutsch', native: 'Deutsch', english: 'German' },
  { code: 'es', label: 'Español', native: 'Español', english: 'Spanish' },
  { code: 'ru', label: 'Русский', native: 'Русский', english: 'Russian' },
  { code: 'pt', label: 'Português', native: 'Português', english: 'Portuguese' },
]);

export const TEXT_STYLES = Object.freeze({
  natural: {
    id: 'natural',
    label: '自然准确',
    description: '通顺、忠实原意，像目标语言的母语者写的',
    prompt:
      '自然、准确、通顺，符合目标语言的表达习惯；忠实原意，不增删信息，不逐字硬译。',
  },
  formal: {
    id: 'formal',
    label: '正式书面',
    description: '适合论文、文档、商务与新闻',
    prompt:
      '使用正式、严谨的书面语，术语准确统一，句式清晰克制；忠实原意，不口语化。',
  },
  casual: {
    id: 'casual',
    label: '轻松口语',
    description: '适合博客、社交媒体与对话',
    prompt:
      '使用自然、轻松、口语化的表达，保留原文的语气与幽默感；不要过度正式。',
  },
});

export const SELECTION_TRIGGERS = Object.freeze({
  button: {
    id: 'button',
    label: '选中后显示「译」按钮',
    description: '最不打扰；点击按钮才翻译。',
  },
  auto: {
    id: 'auto',
    label: '选中后直接翻译',
    description: '松开鼠标即弹出译文面板，适合高频查词。',
  },
  manual: {
    id: 'manual',
    label: '仅右键或快捷键',
    description: '不显示悬浮按钮；Alt+Shift+S 或右键菜单触发。',
  },
});

export const PAGE_RENDER_STYLES = Object.freeze({
  border: { id: 'border', label: '边栏', description: '左侧玉绿细线，安静清晰' },
  underline: { id: 'underline', label: '下划线', description: '与原文同栏，仅以细线区隔' },
  card: { id: 'card', label: '卡片', description: '淡玉绿底色的独立译文卡片' },
});

export const PAGE_MODES = Object.freeze({
  bilingual: { id: 'bilingual', label: '双语对照' },
  translation: { id: 'translation', label: '仅译文' },
});

export const DEFAULT_SETTINGS = Object.freeze({
  schemaVersion: 1,
  provider: 'openai',
  openai: {
    preset: 'deepseek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-flash',
    apiKey: '',
    disableThinking: true,
  },
  anthropic: {
    baseUrl: 'https://api.anthropic.com',
    model: 'claude-haiku-5-5',
    apiKey: '',
  },
  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com',
    model: 'gemini-3.8-flash',
    apiKey: '',
  },
  targetLanguage: 'zh-CN',
  style: 'natural',
  customPrompt: '',
  selection: {
    trigger: 'button',
    includeContext: true,
  },
  page: {
    showLauncher: true,
    renderStyle: 'border',
    defaultMode: 'bilingual',
  },
  excludedSites: [],
  cacheEnabled: true,
});

const NESTED_KEYS = ['openai', 'anthropic', 'gemini', 'selection', 'page'];

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function cleanString(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

/** Merge a partial patch into base settings (deep for the known nested groups). */
export function mergeSettings(base, patch) {
  const sourceBase = isObject(base) ? base : DEFAULT_SETTINGS;
  const sourcePatch = isObject(patch) ? patch : {};
  const merged = { ...clone(DEFAULT_SETTINGS), ...clone(sourceBase) };

  for (const key of NESTED_KEYS) {
    merged[key] = {
      ...clone(DEFAULT_SETTINGS[key]),
      ...(isObject(sourceBase[key]) ? clone(sourceBase[key]) : {}),
      ...(isObject(sourcePatch[key]) ? clone(sourcePatch[key]) : {}),
    };
  }
  for (const key of Object.keys(sourcePatch)) {
    if (key === 'settings' || NESTED_KEYS.includes(key)) continue;
    merged[key] = clone(sourcePatch[key]);
  }
  if (Array.isArray(sourcePatch.excludedSites)) merged.excludedSites = [...sourcePatch.excludedSites];
  return normalizeSettings(merged);
}

/** Coerce arbitrary stored data into a safe, complete settings object. */
export function normalizeSettings(raw) {
  const input = isObject(raw) ? raw : {};
  const out = { ...clone(DEFAULT_SETTINGS), ...clone(input) };
  out.schemaVersion = 1;

  for (const key of NESTED_KEYS) {
    out[key] = {
      ...clone(DEFAULT_SETTINGS[key]),
      ...(isObject(input[key]) ? clone(input[key]) : {}),
    };
  }

  if (!PROVIDERS[out.provider]) out.provider = 'openai';

  out.openai.baseUrl = cleanString(out.openai.baseUrl, DEFAULT_SETTINGS.openai.baseUrl).trim();
  out.openai.model = cleanString(out.openai.model, DEFAULT_SETTINGS.openai.model).trim();
  out.openai.apiKey = cleanString(out.openai.apiKey).trim();
  if (!OPENAI_PRESETS[out.openai.preset]) out.openai.preset = 'custom';
  out.openai.disableThinking =
    input.openai?.disableThinking === undefined
      ? ['deepseek', 'mimo'].includes(out.openai.preset)
      : Boolean(input.openai.disableThinking);

  out.anthropic.baseUrl = cleanString(out.anthropic.baseUrl, DEFAULT_SETTINGS.anthropic.baseUrl).trim();
  out.anthropic.model = cleanString(out.anthropic.model, DEFAULT_SETTINGS.anthropic.model).trim();
  out.anthropic.apiKey = cleanString(out.anthropic.apiKey).trim();

  out.gemini.baseUrl = cleanString(out.gemini.baseUrl, DEFAULT_SETTINGS.gemini.baseUrl).trim();
  out.gemini.model = cleanString(out.gemini.model, DEFAULT_SETTINGS.gemini.model).trim();
  out.gemini.apiKey = cleanString(out.gemini.apiKey).trim();

  if (!TARGET_LANGUAGES.some((lang) => lang.code === out.targetLanguage)) out.targetLanguage = 'zh-CN';
  if (!TEXT_STYLES[out.style]) out.style = 'natural';
  out.customPrompt = cleanString(out.customPrompt).slice(0, 2000);

  if (!SELECTION_TRIGGERS[out.selection.trigger]) out.selection.trigger = 'button';
  out.selection.includeContext = out.selection.includeContext !== false;

  out.page.showLauncher = out.page.showLauncher !== false;
  if (!PAGE_RENDER_STYLES[out.page.renderStyle]) out.page.renderStyle = 'border';
  if (!PAGE_MODES[out.page.defaultMode]) out.page.defaultMode = 'bilingual';

  const sites = Array.isArray(out.excludedSites)
    ? out.excludedSites
    : typeof out.excludedSites === 'string'
      ? parseExcludedSites(out.excludedSites)
      : [];
  out.excludedSites = [...new Set(sites.map((s) => String(s).trim().toLowerCase()).filter(Boolean))];

  out.cacheEnabled = out.cacheEnabled !== false;
  return out;
}

function storageArea() {
  if (typeof chrome === 'undefined' || !chrome.storage?.local) {
    throw new Error('chrome.storage.local is unavailable');
  }
  return chrome.storage.local;
}

/** Read and normalize settings from chrome.storage.local. */
export async function getSettings() {
  const result = await storageArea().get(SETTINGS_KEY);
  return normalizeSettings(result?.[SETTINGS_KEY]);
}

/** Persist full settings. Returns the normalized settings that were saved. */
export async function saveSettings(next) {
  const normalized = normalizeSettings(next);
  await storageArea().set({ [SETTINGS_KEY]: normalized });
  return normalized;
}

/** Merge a patch into current stored settings, save, and return the result. */
export async function updateSettings(patch) {
  const current = await getSettings();
  return saveSettings(mergeSettings(current, patch));
}

/** Subscribe to settings changes. Returns an unsubscribe function. */
export function subscribeSettings(callback) {
  if (typeof chrome === 'undefined' || !chrome.storage?.onChanged) return () => {};
  const listener = (changes, areaName) => {
    if (areaName !== 'local' || !changes[SETTINGS_KEY]) return;
    callback(normalizeSettings(changes[SETTINGS_KEY].newValue));
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}

/** Return the active provider connection fields. */
export function getActiveConfig(settings) {
  const s = normalizeSettings(settings);
  const provider = s.provider;
  const config = s[provider] || {};
  return {
    provider,
    baseUrl: config.baseUrl || '',
    model: config.model || '',
    apiKey: config.apiKey || '',
    disableThinking: Boolean(config.disableThinking),
  };
}

export function isLocalUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^\[|\]$/g, '');
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.endsWith('.localhost')
    );
  } catch {
    return false;
  }
}

/** Human-readable issue with the active provider config; empty means usable. */
export function getConfigIssue(settings) {
  const s = normalizeSettings(settings);
  if (!PROVIDERS[s.provider]) return '请选择 AI 服务商';
  const cfg = getActiveConfig(s);
  if (!cfg.baseUrl) return '请填写 API 地址';
  let parsed;
  try {
    parsed = new URL(cfg.baseUrl);
  } catch {
    return 'API 地址格式不正确，应以 http:// 或 https:// 开头';
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return 'API 地址格式不正确，应以 http:// 或 https:// 开头';
  }
  if (!cfg.model) return '请填写模型名称';
  if (!cfg.apiKey && !isLocalUrl(cfg.baseUrl)) return '请填写 API Key（本地服务可留空）';
  return '';
}

export function isConfigured(settings) {
  return getConfigIssue(settings) === '';
}

/** Return the origin permission pattern for a URL, e.g. https://api.openai.com/*. */
export function getOriginPattern(url) {
  try {
    const parsed = new URL(String(url).trim());
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    return `${parsed.origin}/*`;
  } catch {
    return '';
  }
}

/** Accept newline/comma separated hosts, stripping protocol/path/port/comment noise. */
export function parseExcludedSites(input) {
  const raw = Array.isArray(input) ? input.join('\n') : String(input || '');
  return [
    ...new Set(
      raw
        .split(/[\n,，;；]+/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#'))
        .map((line) => {
          let item = line.toLowerCase();
          item = item.replace(/^[a-z]+:\/\//, '').replace(/\/.*$/, '');
          item = item.replace(/:\d+$/, '');
          item = item.replace(/^\*\./, '').replace(/^\.+/, '');
          return item;
        })
        .filter(Boolean),
    ),
  ];
}

/** Does hostname match any excluded host (exact or subdomain)? */
export function matchesExcludedSite(hostname, excludedSites) {
  const host = String(hostname || '').toLowerCase().replace(/\.$/, '');
  if (!host) return false;
  const sites = Array.isArray(excludedSites) ? excludedSites : parseExcludedSites(excludedSites);
  return sites.some((site) => {
    const pattern = String(site).trim().toLowerCase().replace(/^\*\./, '').replace(/^\.+/, '');
    if (!pattern) return false;
    return host === pattern || host.endsWith(`.${pattern}`);
  });
}

export function getTargetLanguage(code) {
  return TARGET_LANGUAGES.find((lang) => lang.code === code) || TARGET_LANGUAGES[0];
}

export function getStyle(id) {
  return TEXT_STYLES[id] || TEXT_STYLES.natural;
}

/** Apply a provider switch while keeping per-provider credentials. Returns new settings. */
export function applyProvider(settings, providerId) {
  return mergeSettings(normalizeSettings(settings), { provider: PROVIDERS[providerId] ? providerId : 'openai' });
}

/** Apply an OpenAI-compatible preset to the openai config. Returns just the openai group. */
export function applyOpenAIPreset(currentOpenAI, presetId) {
  const preset = OPENAI_PRESETS[presetId] || OPENAI_PRESETS.custom;
  const current = isObject(currentOpenAI) ? currentOpenAI : {};
  return {
    ...clone(DEFAULT_SETTINGS.openai),
    ...clone(current),
    preset: preset.id,
    baseUrl: preset.baseUrl,
    model: preset.model,
    disableThinking: Boolean(preset.disableThinking),
  };
}

/** Safe settings for content scripts: no API keys, endpoints, models or prompts. */
export function getPublicSettings(settings) {
  const s = normalizeSettings(settings);
  const target = getTargetLanguage(s.targetLanguage);
  const provider = PROVIDERS[s.provider];
  return {
    configured: isConfigured(s),
    provider: s.provider,
    providerLabel: provider ? provider.label : '',
    targetLanguage: s.targetLanguage,
    targetLanguageLabel: target.label,
    style: s.style,
    selection: {
      trigger: s.selection.trigger,
      includeContext: s.selection.includeContext,
    },
    page: {
      showLauncher: s.page.showLauncher,
      renderStyle: s.page.renderStyle,
      defaultMode: s.page.defaultMode,
    },
    excludedSites: [...s.excludedSites],
    cacheEnabled: s.cacheEnabled,
  };
}
