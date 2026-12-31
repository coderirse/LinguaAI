// src/shared/settings.js
var SETTINGS_KEY = "settings";
var PROVIDERS = Object.freeze({
  openai: {
    id: "openai",
    label: "OpenAI \u517C\u5BB9",
    short: "OpenAI \u517C\u5BB9",
    description: "DeepSeek\u3001\u5C0F\u7C73 MiMo\u3001OpenAI\u3001OpenRouter\u3001Ollama \u4E0E\u4EFB\u610F\u517C\u5BB9\u7F51\u5173",
    keyUrl: ""
  },
  anthropic: {
    id: "anthropic",
    label: "Anthropic",
    short: "Anthropic",
    description: "Claude \u7CFB\u5217\u6A21\u578B\uFF0C\u539F\u751F Messages API",
    keyUrl: "https://console.anthropic.com/settings/keys"
  },
  gemini: {
    id: "gemini",
    label: "Google Gemini",
    short: "Gemini",
    description: "Google AI Studio \u7684 Gemini \u6A21\u578B",
    keyUrl: "https://aistudio.google.com/app/apikey"
  }
});
var OPENAI_PRESETS = Object.freeze({
  deepseek: {
    id: "deepseek",
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-flash",
    models: ["deepseek-flash", "deepseek-v4-pro"],
    keyUrl: "https://platform.deepseek.com/api_keys",
    disableThinking: true,
    hint: "DeepSeek \u5B98\u65B9\u63A5\u53E3\u9ED8\u8BA4\u5F00\u542F\u6DF1\u5EA6\u601D\u8003\uFF1B\u8FD9\u91CC\u9ED8\u8BA4\u5173\u95ED\u4EE5\u6362\u53D6\u66F4\u5FEB\u7684\u7FFB\u8BD1\u901F\u5EA6\u3002"
  },
  mimo: {
    id: "mimo",
    label: "\u5C0F\u7C73 MiMo",
    baseUrl: "https://api.xiaomimimo.com/v1",
    model: "mimo-v2.6-flash",
    models: ["mimo-v2.6-flash", "mimo-v2.6-pro", "mimo-v2.6-pro-ultraspeed"],
    keyUrl: "https://mimo.mi.com/platform/console/api-keys",
    disableThinking: true,
    hint: "\u5C0F\u7C73 MiMo V2.6 \u7CFB\u5217\uFF08V2.5 \u5DF2\u4E0B\u7EBF\uFF09\uFF1B\u9ED8\u8BA4\u5173\u95ED\u6DF1\u5EA6\u601D\u8003\uFF0C\u7FFB\u8BD1\u66F4\u5FEB\u3001\u66F4\u7701 token\uFF0C\u9700\u8981\u590D\u6742\u63A8\u7406\u65F6\u53EF\u5173\u95ED\u4E0B\u65B9\u7684\u5FEB\u901F\u6A21\u5F0F\u3002"
  },
  openai: {
    id: "openai",
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-5.4-mini",
    models: ["gpt-5.4-mini", "gpt-5.4-nano", "gpt-5.4"],
    keyUrl: "https://platform.openai.com/api-keys",
    disableThinking: false,
    hint: "\u4E5F\u53EF\u6362\u6210\u4EFB\u4F55 OpenAI \u517C\u5BB9\u7684\u4EE3\u7406\u5730\u5740\uFF1B\u6A21\u578B\u540D\u9700\u4E0E\u4F60\u7684\u8D26\u53F7\u6743\u9650\u4E00\u81F4\u3002"
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "openai/gpt-5.4-mini",
    models: ["openai/gpt-5.4-mini", "google/gemini-3.8-flash", "deepseek/deepseek-v4-pro"],
    keyUrl: "https://openrouter.ai/keys",
    disableThinking: false,
    hint: "\u4E00\u4E2A Key \u8BBF\u95EE\u591A\u5BB6\u6A21\u578B\uFF1B\u6A21\u578B\u540D\u8BF7\u6309 OpenRouter \u7684\u76EE\u5F55\u586B\u5199\u3002"
  },
  ollama: {
    id: "ollama",
    label: "Ollama \u672C\u5730",
    baseUrl: "http://localhost:11434/v1",
    model: "qwen3:8b",
    models: ["qwen3:8b", "qwen3:14b", "llama3.1:8b"],
    keyUrl: "",
    disableThinking: false,
    keyOptional: true,
    hint: "\u672C\u5730\u670D\u52A1\u65E0\u9700 API Key\uFF1B\u786E\u4FDD Ollama \u5DF2\u542F\u52A8\u4E14\u6A21\u578B\u5DF2\u4E0B\u8F7D\u3002"
  },
  custom: {
    id: "custom",
    label: "\u81EA\u5B9A\u4E49",
    baseUrl: "",
    model: "",
    models: [],
    keyUrl: "",
    disableThinking: false,
    hint: "\u586B\u5199\u517C\u5BB9 /chat/completions \u7684\u670D\u52A1\u5730\u5740\uFF1BBase URL \u901A\u5E38\u4EE5 /v1 \u7ED3\u5C3E\u3002"
  }
});
var ANTHROPIC_MODELS = Object.freeze([
  "claude-haiku-5-5",
  "claude-sonnet-5-6",
  "claude-opus-5-6",
  "claude-fable-5-2"
]);
var GEMINI_MODELS = Object.freeze([
  "gemini-3.8-flash",
  "gemini-3.7-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-pro-preview"
]);
var TARGET_LANGUAGES = Object.freeze([
  { code: "zh-CN", label: "\u7B80\u4F53\u4E2D\u6587", native: "\u7B80\u4F53\u4E2D\u6587", english: "Simplified Chinese" },
  { code: "zh-TW", label: "\u7E41\u9AD4\u4E2D\u6587", native: "\u7E41\u9AD4\u4E2D\u6587", english: "Traditional Chinese" },
  { code: "en", label: "English", native: "English", english: "English" },
  { code: "ja", label: "\u65E5\u672C\u8A9E", native: "\u65E5\u672C\u8A9E", english: "Japanese" },
  { code: "ko", label: "\uD55C\uAD6D\uC5B4", native: "\uD55C\uAD6D\uC5B4", english: "Korean" },
  { code: "fr", label: "Fran\xE7ais", native: "Fran\xE7ais", english: "French" },
  { code: "de", label: "Deutsch", native: "Deutsch", english: "German" },
  { code: "es", label: "Espa\xF1ol", native: "Espa\xF1ol", english: "Spanish" },
  { code: "ru", label: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", native: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", english: "Russian" },
  { code: "pt", label: "Portugu\xEAs", native: "Portugu\xEAs", english: "Portuguese" }
]);
var TEXT_STYLES = Object.freeze({
  natural: {
    id: "natural",
    label: "\u81EA\u7136\u51C6\u786E",
    description: "\u901A\u987A\u3001\u5FE0\u5B9E\u539F\u610F\uFF0C\u50CF\u76EE\u6807\u8BED\u8A00\u7684\u6BCD\u8BED\u8005\u5199\u7684",
    prompt: "\u81EA\u7136\u3001\u51C6\u786E\u3001\u901A\u987A\uFF0C\u7B26\u5408\u76EE\u6807\u8BED\u8A00\u7684\u8868\u8FBE\u4E60\u60EF\uFF1B\u5FE0\u5B9E\u539F\u610F\uFF0C\u4E0D\u589E\u5220\u4FE1\u606F\uFF0C\u4E0D\u9010\u5B57\u786C\u8BD1\u3002"
  },
  formal: {
    id: "formal",
    label: "\u6B63\u5F0F\u4E66\u9762",
    description: "\u9002\u5408\u8BBA\u6587\u3001\u6587\u6863\u3001\u5546\u52A1\u4E0E\u65B0\u95FB",
    prompt: "\u4F7F\u7528\u6B63\u5F0F\u3001\u4E25\u8C28\u7684\u4E66\u9762\u8BED\uFF0C\u672F\u8BED\u51C6\u786E\u7EDF\u4E00\uFF0C\u53E5\u5F0F\u6E05\u6670\u514B\u5236\uFF1B\u5FE0\u5B9E\u539F\u610F\uFF0C\u4E0D\u53E3\u8BED\u5316\u3002"
  },
  casual: {
    id: "casual",
    label: "\u8F7B\u677E\u53E3\u8BED",
    description: "\u9002\u5408\u535A\u5BA2\u3001\u793E\u4EA4\u5A92\u4F53\u4E0E\u5BF9\u8BDD",
    prompt: "\u4F7F\u7528\u81EA\u7136\u3001\u8F7B\u677E\u3001\u53E3\u8BED\u5316\u7684\u8868\u8FBE\uFF0C\u4FDD\u7559\u539F\u6587\u7684\u8BED\u6C14\u4E0E\u5E7D\u9ED8\u611F\uFF1B\u4E0D\u8981\u8FC7\u5EA6\u6B63\u5F0F\u3002"
  }
});
var SELECTION_TRIGGERS = Object.freeze({
  button: {
    id: "button",
    label: "\u9009\u4E2D\u540E\u663E\u793A\u300C\u8BD1\u300D\u6309\u94AE",
    description: "\u6700\u4E0D\u6253\u6270\uFF1B\u70B9\u51FB\u6309\u94AE\u624D\u7FFB\u8BD1\u3002"
  },
  auto: {
    id: "auto",
    label: "\u9009\u4E2D\u540E\u76F4\u63A5\u7FFB\u8BD1",
    description: "\u677E\u5F00\u9F20\u6807\u5373\u5F39\u51FA\u8BD1\u6587\u9762\u677F\uFF0C\u9002\u5408\u9AD8\u9891\u67E5\u8BCD\u3002"
  },
  manual: {
    id: "manual",
    label: "\u4EC5\u53F3\u952E\u6216\u5FEB\u6377\u952E",
    description: "\u4E0D\u663E\u793A\u60AC\u6D6E\u6309\u94AE\uFF1BAlt+Shift+S \u6216\u53F3\u952E\u83DC\u5355\u89E6\u53D1\u3002"
  }
});
var PAGE_RENDER_STYLES = Object.freeze({
  border: { id: "border", label: "\u8FB9\u680F", description: "\u5DE6\u4FA7\u7389\u7EFF\u7EC6\u7EBF\uFF0C\u5B89\u9759\u6E05\u6670" },
  underline: { id: "underline", label: "\u4E0B\u5212\u7EBF", description: "\u4E0E\u539F\u6587\u540C\u680F\uFF0C\u4EC5\u4EE5\u7EC6\u7EBF\u533A\u9694" },
  card: { id: "card", label: "\u5361\u7247", description: "\u6DE1\u7389\u7EFF\u5E95\u8272\u7684\u72EC\u7ACB\u8BD1\u6587\u5361\u7247" }
});
var PAGE_MODES = Object.freeze({
  bilingual: { id: "bilingual", label: "\u53CC\u8BED\u5BF9\u7167" },
  translation: { id: "translation", label: "\u4EC5\u8BD1\u6587" }
});
var DEFAULT_SETTINGS = Object.freeze({
  schemaVersion: 1,
  provider: "openai",
  openai: {
    preset: "deepseek",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-flash",
    apiKey: "",
    disableThinking: true
  },
  anthropic: {
    baseUrl: "https://api.anthropic.com",
    model: "claude-haiku-5-5",
    apiKey: ""
  },
  gemini: {
    baseUrl: "https://generativelanguage.googleapis.com",
    model: "gemini-3.8-flash",
    apiKey: ""
  },
  targetLanguage: "zh-CN",
  style: "natural",
  customPrompt: "",
  selection: {
    trigger: "button",
    includeContext: true
  },
  page: {
    showLauncher: true,
    renderStyle: "border",
    defaultMode: "bilingual"
  },
  excludedSites: [],
  cacheEnabled: true
});
var NESTED_KEYS = ["openai", "anthropic", "gemini", "selection", "page"];
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
function cleanString(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}
function mergeSettings(base, patch) {
  const sourceBase = isObject(base) ? base : DEFAULT_SETTINGS;
  const sourcePatch = isObject(patch) ? patch : {};
  const merged = { ...clone(DEFAULT_SETTINGS), ...clone(sourceBase) };
  for (const key of NESTED_KEYS) {
    merged[key] = {
      ...clone(DEFAULT_SETTINGS[key]),
      ...isObject(sourceBase[key]) ? clone(sourceBase[key]) : {},
      ...isObject(sourcePatch[key]) ? clone(sourcePatch[key]) : {}
    };
  }
  for (const key of Object.keys(sourcePatch)) {
    if (key === "settings" || NESTED_KEYS.includes(key)) continue;
    merged[key] = clone(sourcePatch[key]);
  }
  if (Array.isArray(sourcePatch.excludedSites)) merged.excludedSites = [...sourcePatch.excludedSites];
  return normalizeSettings(merged);
}
function normalizeSettings(raw) {
  const input = isObject(raw) ? raw : {};
  const out = { ...clone(DEFAULT_SETTINGS), ...clone(input) };
  out.schemaVersion = 1;
  for (const key of NESTED_KEYS) {
    out[key] = {
      ...clone(DEFAULT_SETTINGS[key]),
      ...isObject(input[key]) ? clone(input[key]) : {}
    };
  }
  if (!PROVIDERS[out.provider]) out.provider = "openai";
  out.openai.baseUrl = cleanString(out.openai.baseUrl, DEFAULT_SETTINGS.openai.baseUrl).trim();
  out.openai.model = cleanString(out.openai.model, DEFAULT_SETTINGS.openai.model).trim();
  out.openai.apiKey = cleanString(out.openai.apiKey).trim();
  if (!OPENAI_PRESETS[out.openai.preset]) out.openai.preset = "custom";
  out.openai.disableThinking = input.openai?.disableThinking === void 0 ? ["deepseek", "mimo"].includes(out.openai.preset) : Boolean(input.openai.disableThinking);
  out.anthropic.baseUrl = cleanString(out.anthropic.baseUrl, DEFAULT_SETTINGS.anthropic.baseUrl).trim();
  out.anthropic.model = cleanString(out.anthropic.model, DEFAULT_SETTINGS.anthropic.model).trim();
  out.anthropic.apiKey = cleanString(out.anthropic.apiKey).trim();
  out.gemini.baseUrl = cleanString(out.gemini.baseUrl, DEFAULT_SETTINGS.gemini.baseUrl).trim();
  out.gemini.model = cleanString(out.gemini.model, DEFAULT_SETTINGS.gemini.model).trim();
  out.gemini.apiKey = cleanString(out.gemini.apiKey).trim();
  if (!TARGET_LANGUAGES.some((lang) => lang.code === out.targetLanguage)) out.targetLanguage = "zh-CN";
  if (!TEXT_STYLES[out.style]) out.style = "natural";
  out.customPrompt = cleanString(out.customPrompt).slice(0, 2e3);
  if (!SELECTION_TRIGGERS[out.selection.trigger]) out.selection.trigger = "button";
  out.selection.includeContext = out.selection.includeContext !== false;
  out.page.showLauncher = out.page.showLauncher !== false;
  if (!PAGE_RENDER_STYLES[out.page.renderStyle]) out.page.renderStyle = "border";
  if (!PAGE_MODES[out.page.defaultMode]) out.page.defaultMode = "bilingual";
  const sites = Array.isArray(out.excludedSites) ? out.excludedSites : typeof out.excludedSites === "string" ? parseExcludedSites(out.excludedSites) : [];
  out.excludedSites = [...new Set(sites.map((s) => String(s).trim().toLowerCase()).filter(Boolean))];
  out.cacheEnabled = out.cacheEnabled !== false;
  return out;
}
function storageArea() {
  if (typeof chrome === "undefined" || !chrome.storage?.local) {
    throw new Error("chrome.storage.local is unavailable");
  }
  return chrome.storage.local;
}
async function getSettings() {
  const result = await storageArea().get(SETTINGS_KEY);
  return normalizeSettings(result?.[SETTINGS_KEY]);
}
async function saveSettings(next) {
  const normalized = normalizeSettings(next);
  await storageArea().set({ [SETTINGS_KEY]: normalized });
  return normalized;
}
function getActiveConfig(settings) {
  const s = normalizeSettings(settings);
  const provider = s.provider;
  const config = s[provider] || {};
  return {
    provider,
    baseUrl: config.baseUrl || "",
    model: config.model || "",
    apiKey: config.apiKey || "",
    disableThinking: Boolean(config.disableThinking)
  };
}
function isLocalUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^\[|\]$/g, "");
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "0.0.0.0" || host.endsWith(".localhost");
  } catch {
    return false;
  }
}
function getConfigIssue(settings) {
  const s = normalizeSettings(settings);
  if (!PROVIDERS[s.provider]) return "\u8BF7\u9009\u62E9 AI \u670D\u52A1\u5546";
  const cfg = getActiveConfig(s);
  if (!cfg.baseUrl) return "\u8BF7\u586B\u5199 API \u5730\u5740";
  let parsed;
  try {
    parsed = new URL(cfg.baseUrl);
  } catch {
    return "API \u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E\uFF0C\u5E94\u4EE5 http:// \u6216 https:// \u5F00\u5934";
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    return "API \u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E\uFF0C\u5E94\u4EE5 http:// \u6216 https:// \u5F00\u5934";
  }
  if (!cfg.model) return "\u8BF7\u586B\u5199\u6A21\u578B\u540D\u79F0";
  if (!cfg.apiKey && !isLocalUrl(cfg.baseUrl)) return "\u8BF7\u586B\u5199 API Key\uFF08\u672C\u5730\u670D\u52A1\u53EF\u7559\u7A7A\uFF09";
  return "";
}
function getOriginPattern(url) {
  try {
    const parsed = new URL(String(url).trim());
    if (!["http:", "https:"].includes(parsed.protocol)) return "";
    return `${parsed.origin}/*`;
  } catch {
    return "";
  }
}
function parseExcludedSites(input) {
  const raw = Array.isArray(input) ? input.join("\n") : String(input || "");
  return [
    ...new Set(
      raw.split(/[\n,，;；]+/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#")).map((line) => {
        let item = line.toLowerCase();
        item = item.replace(/^[a-z]+:\/\//, "").replace(/\/.*$/, "");
        item = item.replace(/:\d+$/, "");
        item = item.replace(/^\*\./, "").replace(/^\.+/, "");
        return item;
      }).filter(Boolean)
    )
  ];
}
function applyProvider(settings, providerId) {
  return mergeSettings(normalizeSettings(settings), { provider: PROVIDERS[providerId] ? providerId : "openai" });
}
function applyOpenAIPreset(currentOpenAI, presetId) {
  const preset = OPENAI_PRESETS[presetId] || OPENAI_PRESETS.custom;
  const current = isObject(currentOpenAI) ? currentOpenAI : {};
  return {
    ...clone(DEFAULT_SETTINGS.openai),
    ...clone(current),
    preset: preset.id,
    baseUrl: preset.baseUrl,
    model: preset.model,
    disableThinking: Boolean(preset.disableThinking)
  };
}

// src/shared/messages.js
var PORT_NAME = "linguaai:ai";
var PORT_EVENT = Object.freeze({
  OPEN: "open",
  DELTA: "delta",
  DONE: "done",
  ERROR: "error"
});
var TASK = Object.freeze({
  TRANSLATE_SELECTION: "translate-selection",
  CHAT: "chat",
  QUICK_TRANSLATE: "quick-translate",
  PAGE_BATCH: "page-batch",
  TEST_CONNECTION: "test-connection"
});
var MSG = Object.freeze({
  PING: "linguaai:ping",
  START_PAGE: "linguaai:start-page",
  SHOW_TOOLBAR: "linguaai:show-toolbar",
  TRANSLATE_SELECTION: "linguaai:translate-selection",
  GET_PUBLIC_SETTINGS: "linguaai:get-public-settings",
  SETTINGS_UPDATED: "linguaai:settings-updated",
  OPEN_OPTIONS: "linguaai:open-options"
});
var CONTEXT_MENU_IDS = Object.freeze({
  PAGE: "linguaai-translate-page",
  SELECTION: "linguaai-translate-selection"
});
var COMMANDS = Object.freeze({
  PAGE: "translate-page",
  SELECTION: "translate-selection"
});
var CACHE_KEY = "linguaai:cache:v1";
var ERROR_CODES = Object.freeze({
  NOT_CONFIGURED: "NOT_CONFIGURED",
  HOST_PERMISSION: "HOST_PERMISSION",
  AUTH: "AUTH",
  NOT_FOUND: "NOT_FOUND",
  RATE_LIMIT: "RATE_LIMIT",
  SERVER: "SERVER",
  NETWORK: "NETWORK",
  ABORTED: "ABORTED",
  BAD_RESPONSE: "BAD_RESPONSE",
  BAD_REQUEST: "BAD_REQUEST",
  INVALID_REQUEST: "INVALID_REQUEST",
  TIMEOUT: "TIMEOUT",
  UNKNOWN: "UNKNOWN"
});

// src/options/save-controller.js
var DEFAULT_SAVE_DELAY = 300;
function createSaveController({ snapshot, save, delay = DEFAULT_SAVE_DELAY, onState = () => {
} } = {}) {
  if (typeof snapshot !== "function" || typeof save !== "function") {
    throw new TypeError("createSaveController requires snapshot() and save() functions");
  }
  let requested = 0;
  let completed = 0;
  let timer = null;
  let running = null;
  let lastError = null;
  let lastErrorKind = null;
  const wait = Math.max(0, Number.isFinite(Number(delay)) ? Number(delay) : DEFAULT_SAVE_DELAY);
  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }
  function emit(status, extra = {}) {
    try {
      onState({ status, error: lastError, errorKind: lastErrorKind, ...extra });
    } catch {
    }
  }
  function kick() {
    if (running) return running;
    running = (async () => {
      try {
        while (completed < requested) {
          const target = requested;
          let snap;
          try {
            snap = snapshot();
          } catch (error) {
            completed = target;
            lastError = error;
            lastErrorKind = "snapshot";
            emit("error");
            break;
          }
          emit("saving");
          try {
            const result = await save(snap);
            completed = target;
            lastError = null;
            lastErrorKind = null;
            if (completed >= requested) emit("saved", { saved: result });
          } catch (error) {
            completed = target;
            lastError = error;
            lastErrorKind = "save";
            if (completed < requested) {
              lastError = null;
              lastErrorKind = null;
              continue;
            }
            emit("error");
            break;
          }
        }
      } finally {
        running = null;
      }
      if (completed < requested && !lastError) return kick();
      return void 0;
    })();
    return running;
  }
  function schedule() {
    clearTimer();
    requested += 1;
    lastError = null;
    lastErrorKind = null;
    emit("saving");
    timer = setTimeout(() => {
      timer = null;
      void kick();
    }, wait);
    return Promise.resolve();
  }
  async function saveNow() {
    clearTimer();
    requested += 1;
    lastError = null;
    lastErrorKind = null;
    emit("saving");
    await kick();
    return { ok: lastError === null && completed >= requested, error: lastError };
  }
  function flush() {
    if (lastError || timer !== null || completed < requested) return saveNow();
    return Promise.resolve({ ok: true, error: null });
  }
  function isPending() {
    return completed < requested;
  }
  return {
    schedule,
    saveNow,
    flush,
    isPending,
    getLastError: () => lastError
  };
}

// src/options/port-test.js
var TEST_TIMEOUT_MS = 3e4;
var ConnectionTestError = class extends Error {
  /**
   * @param {string} message user-facing Chinese message
   * @param {string} [code] background error code or a local transport code
   */
  constructor(message, code = "UNKNOWN") {
    super(message);
    this.name = "ConnectionTestError";
    this.code = code;
  }
};
function createRequestId() {
  return `options-test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
function describeError(error) {
  if (!error) return "\u672A\u77E5\u9519\u8BEF";
  if (typeof error === "string") return error.slice(0, 180);
  return String(error.message || error).slice(0, 180);
}
function testConnection({ timeoutMs = TEST_TIMEOUT_MS, onProgress = () => {
}, runtime } = {}) {
  return new Promise((resolve, reject) => {
    const fail = (message, code) => reject(new ConnectionTestError(message, code));
    let rt = runtime;
    if (!rt) {
      try {
        rt = typeof chrome !== "undefined" ? chrome?.runtime : null;
      } catch {
        rt = null;
      }
    }
    if (!rt || typeof rt.connect !== "function") {
      fail("\u65E0\u6CD5\u8FDE\u63A5\u5230\u6269\u5C55\u540E\u53F0\u670D\u52A1\u3002\u8BF7\u5728 Chrome \u4E2D\u91CD\u65B0\u6253\u5F00\u8BBE\u7F6E\u9875\uFF0C\u786E\u8BA4\u6269\u5C55\u5DF2\u52A0\u8F7D\u540E\u518D\u8BD5\u3002", "NO_RUNTIME");
      return;
    }
    let port;
    try {
      port = rt.connect({ name: PORT_NAME });
    } catch (error) {
      fail(`\u65E0\u6CD5\u8FDE\u63A5\u5230\u6269\u5C55\u540E\u53F0\u670D\u52A1\uFF1A${describeError(error)}\u3002\u8BF7\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u540E\u518D\u8BD5\u3002`, "PORT_CONNECT");
      return;
    }
    if (!port || typeof port.postMessage !== "function") {
      fail("\u6269\u5C55\u540E\u53F0\u6CA1\u6709\u8FD4\u56DE\u53EF\u7528\u7684\u8FDE\u63A5\u3002\u8BF7\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u540E\u518D\u8BD5\u3002", "PORT_CONNECT");
      try {
        port?.disconnect?.();
      } catch {
      }
      return;
    }
    const id = createRequestId();
    const ms = Math.max(1, Number(timeoutMs) || TEST_TIMEOUT_MS);
    const limitSeconds = Math.max(1, Math.round(ms / 1e3));
    let settled = false;
    let opened = false;
    let timer = null;
    const cleanup = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      try {
        port.onMessage?.removeListener?.(onMessage);
      } catch {
      }
      try {
        port.onDisconnect?.removeListener?.(onDisconnect);
      } catch {
      }
      try {
        port.disconnect?.();
      } catch {
      }
    };
    const succeed = (value) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(value);
    };
    const failOnce = (message, code) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new ConnectionTestError(message, code));
    };
    function onMessage(message) {
      if (!message || message.id !== id) return;
      const event = message.event;
      if (event === PORT_EVENT.OPEN) {
        if (opened) return;
        opened = true;
        try {
          onProgress({ phase: "open" });
        } catch {
        }
        return;
      }
      if (event === PORT_EVENT.DELTA) return;
      if (event === PORT_EVENT.DONE) {
        if (message.ok === false) {
          const failure = typeof message.message === "string" && message.message.trim();
          failOnce(
            failure ? message.message.trim() : "\u670D\u52A1\u5546\u8FD4\u56DE\u4E86\u5931\u8D25\u7ED3\u679C\uFF0C\u6D4B\u8BD5\u6CA1\u6709\u901A\u8FC7\u3002\u8BF7\u67E5\u770B\u670D\u52A1\u5546\u72B6\u6001\u540E\u91CD\u8BD5\u3002",
            typeof message.code === "string" && message.code ? message.code : "TEST_FAILED"
          );
          return;
        }
        succeed({
          ok: true,
          provider: typeof message.provider === "string" ? message.provider : "",
          model: typeof message.model === "string" ? message.model : ""
        });
        return;
      }
      if (event === PORT_EVENT.ERROR) {
        const text = typeof message.message === "string" && message.message.trim() ? message.message.trim() : "\u8FDE\u63A5\u6D4B\u8BD5\u5931\u8D25\uFF0C\u540E\u53F0\u6CA1\u6709\u8FD4\u56DE\u5177\u4F53\u539F\u56E0\u3002\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
        failOnce(text, typeof message.code === "string" && message.code ? message.code : "UNKNOWN");
      }
    }
    function onDisconnect() {
      if (settled) return;
      let detail = "";
      try {
        detail = rt.lastError?.message || "";
      } catch {
        detail = "";
      }
      const suffix = detail ? `\uFF08${detail}\uFF09` : "";
      if (opened) {
        failOnce(
          `\u8FDE\u63A5\u5DF2\u5EFA\u7ACB\uFF0C\u4F46\u4E0E\u6269\u5C55\u540E\u53F0\u7684\u8FDE\u63A5\u610F\u5916\u65AD\u5F00\uFF0C\u6D4B\u8BD5\u7ED3\u679C\u672A\u77E5\u3002${suffix}\u8BF7\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u540E\u518D\u8BD5\u3002`,
          "DISCONNECTED"
        );
      } else {
        failOnce(`\u4E0E\u6269\u5C55\u540E\u53F0\u7684\u8FDE\u63A5\u610F\u5916\u65AD\u5F00\uFF0C\u6D4B\u8BD5\u672A\u5B8C\u6210\u3002${suffix}\u8BF7\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u540E\u518D\u8BD5\u3002`, "DISCONNECTED");
      }
    }
    timer = setTimeout(() => {
      failOnce(
        `\u8FDE\u63A5\u8D85\u65F6\uFF1A${limitSeconds} \u79D2\u5185\u6CA1\u6709\u6536\u5230\u670D\u52A1\u5546\u7684\u54CD\u5E94\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC\u3001API \u5730\u5740\u4E0E\u6A21\u578B\u662F\u5426\u53EF\u7528\uFF0C\u6216\u7A0D\u540E\u91CD\u8BD5\u3002`,
        "TIMEOUT"
      );
    }, ms);
    try {
      port.onMessage?.addListener?.(onMessage);
      port.onDisconnect?.addListener?.(onDisconnect);
    } catch (error) {
      failOnce(`\u65E0\u6CD5\u76D1\u542C\u6269\u5C55\u540E\u53F0\u7684\u54CD\u5E94\uFF1A${describeError(error)}\u3002\u8BF7\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u540E\u518D\u8BD5\u3002`, "PORT_LISTEN");
      return;
    }
    try {
      port.postMessage({ id, type: TASK.TEST_CONNECTION, payload: {} });
    } catch (error) {
      failOnce(`\u65E0\u6CD5\u5411\u6269\u5C55\u540E\u53F0\u53D1\u9001\u6D4B\u8BD5\u8BF7\u6C42\uFF1A${describeError(error)}\u3002\u8BF7\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u540E\u518D\u8BD5\u3002`, "PORT_POST");
    }
  });
}

// src/options/index.js
var SAVE_DELAY_MS = 300;
var AUTH_DEBOUNCE_MS = 180;
var SHORTCUTS_URL = "chrome://extensions/shortcuts";
var SAVE_LABELS = Object.freeze({
  loading: "\u6B63\u5728\u8BFB\u53D6\u8BBE\u7F6E\u2026",
  saving: "\u4FDD\u5B58\u4E2D\u2026",
  saved: "\u5DF2\u4FDD\u5B58",
  error: "\u4FDD\u5B58\u5931\u8D25"
});
var SECTION_LABELS = Object.freeze({
  ai: "AI \u670D\u52A1",
  preferences: "\u7FFB\u8BD1\u504F\u597D",
  selection: "\u5212\u8BCD\u4E0E\u9875\u9762",
  privacy: "\u9690\u79C1\u4E0E\u6570\u636E",
  help: "\u4F7F\u7528\u5E2E\u52A9"
});
var PROVIDER_ICONS = Object.freeze({ openai: "spark", anthropic: "asterisk", gemini: "gem" });
var STYLE_ICONS = Object.freeze({ natural: "pen", formal: "book", casual: "spark" });
var TRIGGER_ICONS = Object.freeze({ button: "cursor", auto: "bolt", manual: "keyboard" });
var SHORTCUT_META = Object.freeze({
  [COMMANDS.SELECTION]: { suggested: "Alt+Shift+S" },
  [COMMANDS.PAGE]: { suggested: "Alt+Shift+T" }
});
var RENDER_DEMO = Object.freeze({
  source: "The margin is where ideas breathe.",
  target: "\u7559\u767D\uFF0C\u662F\u601D\u60F3\u547C\u5438\u7684\u5730\u65B9\u3002"
});
var state = {
  settings: normalizeSettings(DEFAULT_SETTINGS),
  ready: false,
  errorKind: null,
  // 'load' | 'save' | null
  loadingRetry: false,
  revealKey: false,
  authorizeBusy: false,
  resetting: false,
  test: { running: false },
  auth: { pattern: "", granted: false, status: "idle" }
};
var saveController = null;
var authTimer = null;
var authSeq = 0;
var toastTimer = null;
var scrollRaf = 0;
var suppressScrollSpyUntil = 0;
var activeSectionId = "";
var SVG_NS = "http://www.w3.org/2000/svg";
function $(id) {
  return document.getElementById(id);
}
function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === void 0 || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = String(value);
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (value === true) node.setAttribute(key, "");
    else node.setAttribute(key, String(value));
  }
  appendChildren(node, children);
  return node;
}
function appendChildren(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === void 0 || child === false) continue;
    node.append(child && child.nodeType ? child : document.createTextNode(String(child)));
  }
}
function svgIcon(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#i-${name}`);
  svg.append(use);
  return svg;
}
function setText(id, text) {
  const el = $(id);
  if (el) el.textContent = String(text ?? "");
}
function setValue(id, value) {
  const el = $(id);
  if (el && "value" in el) el.value = String(value ?? "");
}
function setChecked(id, checked) {
  const el = $(id);
  if (el && "checked" in el) el.checked = Boolean(checked);
}
function setHidden(el, hidden) {
  if (el) el.hidden = Boolean(hidden);
}
function fieldValue(id, fallback = "") {
  const el = $(id);
  return el && typeof el.value === "string" ? el.value : fallback;
}
function fieldChecked(id, fallback = false) {
  const el = $(id);
  return el && typeof el.checked === "boolean" ? el.checked : fallback;
}
function checkedRadioValue(name) {
  try {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el && typeof el.value === "string" ? el.value : "";
  } catch {
    return "";
  }
}
function setRadio(name, value) {
  try {
    for (const radio of document.querySelectorAll(`input[name="${name}"]`)) {
      radio.checked = radio.value === value;
    }
  } catch {
  }
}
function setButtonLoading(btn, labelEl, label, loading) {
  const busy = Boolean(loading);
  if (btn) {
    btn.disabled = busy;
    btn.dataset.loading = String(busy);
    btn.setAttribute("aria-busy", String(busy));
  }
  if (labelEl) labelEl.textContent = label;
}
function errorText(error, fallback = "\u672A\u77E5\u9519\u8BEF") {
  if (!error) return fallback;
  let text = "";
  if (typeof error === "string") text = error;
  else if (typeof error.message === "string" && error.message) text = error.message;
  else text = String(error);
  text = text.trim();
  return text ? text.slice(0, 260) : fallback;
}
function clone2(value) {
  return JSON.parse(JSON.stringify(value));
}
function prefersReducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
function extension() {
  try {
    return typeof chrome !== "undefined" && chrome ? chrome : null;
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
function showToast(message, type = "info") {
  const toast = $("toast");
  const text = $("toast-text");
  if (!toast || !text) return;
  if (toastTimer !== null) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  toast.dataset.type = type === "error" ? "error" : type === "success" ? "success" : "info";
  text.textContent = String(message ?? "");
  toast.hidden = false;
  try {
    toast.style.animation = "none";
    void toast.offsetWidth;
    toast.style.animation = "";
  } catch {
  }
  toastTimer = setTimeout(
    () => {
      toast.hidden = true;
      toastTimer = null;
    },
    type === "error" ? 5600 : 3400
  );
}
function buildProviderCards() {
  const grid = $("provider-grid");
  if (!grid) return;
  const cards = Object.values(PROVIDERS).map((provider) => {
    const input = h("input", {
      class: "sr-only",
      type: "radio",
      name: "provider",
      id: `provider-${provider.id}`,
      value: provider.id
    });
    return h(
      "label",
      { class: "provider-card", "data-provider-card": provider.id, "data-configured": "false" },
      input,
      h(
        "span",
        { class: "provider-top" },
        h("span", { class: "provider-icon" }, svgIcon(PROVIDER_ICONS[provider.id] || "spark")),
        h("span", { class: "choice-mark", "aria-hidden": "true" }, svgIcon("check"))
      ),
      h("span", { class: "provider-name" }, provider.label),
      h("span", { class: "provider-desc" }, provider.description),
      h(
        "span",
        { class: "provider-foot" },
        h("span", { class: "status-dot", "aria-hidden": "true" }),
        h("span", { "data-provider-status": provider.id }, "\u5F85\u5B8C\u5584"),
        h("span", { class: "in-use", "data-provider-active": provider.id, hidden: true }, "\u4F7F\u7528\u4E2D")
      )
    );
  });
  grid.replaceChildren(...cards);
}
function buildPresetChips() {
  const row = $("preset-row");
  if (!row) return;
  row.replaceChildren(
    ...Object.values(OPENAI_PRESETS).map(
      (preset) => h(
        "label",
        { class: "preset-chip" },
        h("input", {
          class: "sr-only",
          type: "radio",
          name: "openai-preset",
          id: `preset-${preset.id}`,
          value: preset.id
        }),
        h("span", { class: "preset-name" }, preset.label)
      )
    )
  );
}
function buildLanguageChips() {
  const grid = $("language-grid");
  if (!grid) return;
  grid.replaceChildren(
    ...TARGET_LANGUAGES.map(
      (lang) => h(
        "label",
        { class: "lang-chip" },
        h("input", { class: "sr-only", type: "radio", name: "target-language", value: lang.code }),
        h("span", { class: "lang-native" }, lang.native),
        h("span", { class: "lang-english" }, lang.english),
        h("span", { class: "chip-check", "aria-hidden": "true" }, svgIcon("check"))
      )
    )
  );
}
function buildStyleCards() {
  const grid = $("style-grid");
  if (!grid) return;
  grid.replaceChildren(
    ...Object.values(TEXT_STYLES).map(
      (style) => h(
        "label",
        { class: "choice-card" },
        h("input", { class: "sr-only", type: "radio", name: "style", value: style.id }),
        h("span", { class: "choice-mark", "aria-hidden": "true" }, svgIcon("check")),
        h(
          "span",
          { class: "choice-icon", "aria-hidden": "true" },
          svgIcon(STYLE_ICONS[style.id] || "pen")
        ),
        h("span", { class: "choice-title" }, style.label),
        h("span", { class: "choice-desc" }, style.description)
      )
    )
  );
}
function buildTriggerCards() {
  const grid = $("trigger-grid");
  if (!grid) return;
  grid.replaceChildren(
    ...Object.values(SELECTION_TRIGGERS).map(
      (trigger) => h(
        "label",
        { class: "choice-card" },
        h("input", { class: "sr-only", type: "radio", name: "selection-trigger", value: trigger.id }),
        h("span", { class: "choice-mark", "aria-hidden": "true" }, svgIcon("check")),
        h(
          "span",
          { class: "choice-icon", "aria-hidden": "true" },
          svgIcon(TRIGGER_ICONS[trigger.id] || "cursor")
        ),
        h("span", { class: "choice-title" }, trigger.label),
        h("span", { class: "choice-desc" }, trigger.description)
      )
    )
  );
}
function buildRenderStyleCards() {
  const grid = $("render-style-grid");
  if (!grid) return;
  grid.replaceChildren(
    ...Object.values(PAGE_RENDER_STYLES).map(
      (style) => h(
        "label",
        { class: "render-card" },
        h("input", { class: "sr-only", type: "radio", name: "render-style", value: style.id }),
        h("span", { class: "choice-mark", "aria-hidden": "true" }, svgIcon("check")),
        h(
          "span",
          { class: `render-demo demo--${style.id}`, "aria-hidden": "true" },
          h("span", { class: "demo-source" }, RENDER_DEMO.source),
          h("span", { class: "demo-target" }, RENDER_DEMO.target)
        ),
        h("span", { class: "render-name" }, style.label),
        h("span", { class: "render-desc" }, style.description)
      )
    )
  );
}
function buildPageModes() {
  const seg = $("page-mode-seg");
  if (!seg) return;
  seg.replaceChildren(
    ...Object.values(PAGE_MODES).map(
      (mode) => h(
        "label",
        { class: "seg-item" },
        h("input", { class: "sr-only", type: "radio", name: "page-mode", value: mode.id }),
        h("span", { class: "seg-label" }, mode.label)
      )
    )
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
function readForm(activeProviderOverride) {
  const base = state.settings;
  const providerFromDom = checkedRadioValue("provider") || base.provider;
  const active = PROVIDERS[activeProviderOverride] ? activeProviderOverride : providerFromDom;
  const presetFromDom = checkedRadioValue("openai-preset");
  const candidate = {
    ...clone2(base),
    provider: providerFromDom,
    openai: {
      ...clone2(base.openai),
      preset: OPENAI_PRESETS[presetFromDom] ? presetFromDom : base.openai.preset,
      disableThinking: fieldChecked("disable-thinking", base.openai.disableThinking)
    },
    anthropic: { ...clone2(base.anthropic) },
    gemini: { ...clone2(base.gemini) },
    targetLanguage: checkedRadioValue("target-language") || base.targetLanguage,
    style: checkedRadioValue("style") || base.style,
    customPrompt: fieldValue("custom-prompt", base.customPrompt),
    selection: {
      trigger: checkedRadioValue("selection-trigger") || base.selection.trigger,
      includeContext: fieldChecked("include-context", base.selection.includeContext)
    },
    page: {
      showLauncher: fieldChecked("show-launcher", base.page.showLauncher),
      renderStyle: checkedRadioValue("render-style") || base.page.renderStyle,
      defaultMode: checkedRadioValue("page-mode") || base.page.defaultMode
    },
    excludedSites: parseExcludedSites(fieldValue("excluded-sites", (base.excludedSites || []).join("\n"))),
    cacheEnabled: fieldChecked("cache-enabled", base.cacheEnabled)
  };
  const connection = {
    baseUrl: fieldValue("base-url", ""),
    model: fieldValue("model", ""),
    apiKey: fieldValue("api-key", "")
  };
  if (active === "openai") candidate.openai = { ...candidate.openai, ...connection };
  else if (active === "anthropic") candidate.anthropic = { ...candidate.anthropic, ...connection };
  else if (active === "gemini") candidate.gemini = { ...candidate.gemini, ...connection };
  return normalizeSettings(candidate);
}
function fillProviderFields(settings) {
  const providerId = PROVIDERS[settings.provider] ? settings.provider : "openai";
  const cfg = settings[providerId] || {};
  setValue("base-url", cfg.baseUrl || "");
  setValue("model", cfg.model || "");
  setValue("api-key", cfg.apiKey || "");
  setChecked("disable-thinking", Boolean(settings.openai?.disableThinking));
  state.revealKey = false;
  applyKeyVisibility();
}
function applySettingsToForm(settings) {
  const s = normalizeSettings(settings);
  state.settings = s;
  setRadio("provider", s.provider);
  setRadio("openai-preset", s.openai.preset);
  fillProviderFields(s);
  setRadio("target-language", s.targetLanguage);
  setRadio("style", s.style);
  setValue("custom-prompt", s.customPrompt);
  setRadio("selection-trigger", s.selection.trigger);
  setChecked("include-context", s.selection.includeContext);
  setChecked("show-launcher", s.page.showLauncher);
  setRadio("render-style", s.page.renderStyle);
  setRadio("page-mode", s.page.defaultMode);
  setValue("excluded-sites", (s.excludedSites || []).join("\n"));
  setChecked("cache-enabled", s.cacheEnabled);
}
function openAIAllModels() {
  const out = [];
  for (const preset of Object.values(OPENAI_PRESETS)) {
    for (const model of preset.models || []) out.push(model);
  }
  return out;
}
function currentModelSuggestions() {
  const providerId = state.settings.provider;
  if (providerId === "openai") {
    const preset = OPENAI_PRESETS[state.settings.openai.preset] || OPENAI_PRESETS.custom;
    return preset.models && preset.models.length ? preset.models : openAIAllModels();
  }
  if (providerId === "anthropic") return ANTHROPIC_MODELS;
  return GEMINI_MODELS;
}
function renderModelOptions() {
  const list = $("model-options");
  if (!list) return;
  const seen = /* @__PURE__ */ new Set();
  const values = [];
  for (const value of [fieldValue("model", ""), ...currentModelSuggestions()]) {
    const v = String(value || "").trim();
    if (!v || seen.has(v)) continue;
    seen.add(v);
    values.push(v);
  }
  list.replaceChildren(...values.map((value) => h("option", { value })));
}
function updateKeyClearState() {
  const input = $("api-key");
  const clear = $("clear-key");
  if (clear) clear.disabled = !input || !input.value;
}
function applyKeyVisibility() {
  const input = $("api-key");
  const btn = $("toggle-key");
  if (input) input.type = state.revealKey ? "text" : "password";
  if (btn) {
    const label = state.revealKey ? "\u9690\u85CF API Key" : "\u663E\u793A API Key";
    btn.dataset.revealed = String(state.revealKey);
    btn.setAttribute("aria-pressed", String(state.revealKey));
    btn.setAttribute("aria-label", label);
    btn.title = label;
  }
}
function updateProviderMeta() {
  const s = state.settings;
  const providerId = PROVIDERS[s.provider] ? s.provider : "openai";
  const provider = PROVIDERS[providerId];
  const isOpenAI = providerId === "openai";
  const presetId = isOpenAI ? OPENAI_PRESETS[s.openai.preset] ? s.openai.preset : "custom" : "";
  const preset = isOpenAI ? OPENAI_PRESETS[presetId] : null;
  setHidden($("preset-field"), !isOpenAI);
  setHidden($("quick-mode-row"), !isOpenAI);
  const quickTitle = document.querySelector("#quick-mode-row .toggle-title");
  const quickDesc = document.querySelector("#quick-mode-row .toggle-desc");
  if (quickTitle) {
    quickTitle.textContent = presetId === "deepseek" ? "DeepSeek \u5FEB\u901F\u6A21\u5F0F" : presetId === "mimo" ? "MiMo \u5FEB\u901F\u6A21\u5F0F" : "\u5FEB\u901F\u6A21\u5F0F\uFF08\u5173\u95ED\u6DF1\u5EA6\u601D\u8003\uFF09";
  }
  if (quickDesc) {
    quickDesc.textContent = presetId === "mimo" ? "MiMo V2.6 \u9ED8\u8BA4\u5F00\u542F\u6DF1\u5EA6\u601D\u8003\uFF1B\u5173\u95ED\u540E\u7FFB\u8BD1\u66F4\u5FEB\u3001\u66F4\u7701 token\uFF0C\u9700\u8981\u590D\u6742\u63A8\u7406\u65F6\u53EF\u5173\u6389\u3002" : "\u5173\u95ED\u6DF1\u5EA6\u601D\u8003\uFF0C\u4F18\u5148\u901F\u5EA6\u4E0E\u6210\u672C\uFF0C\u9002\u5408\u9010\u6BB5\u7FFB\u8BD1\uFF1B\u9700\u8981\u6A21\u578B\u4ED4\u7EC6\u63A8\u7406\u65F6\u53EF\u4EE5\u5173\u6389\u3002";
  }
  let hint = "";
  let keyUrl = "";
  let keyName = "";
  if (isOpenAI) {
    hint = preset && preset.hint || OPENAI_PRESETS.custom.hint;
    keyUrl = preset && preset.keyUrl || "";
    keyName = preset ? preset.label : "API";
  } else {
    hint = `${provider.description}\u3002\u586B\u5199\u4F60\u7684 API Key \u4E0E\u6A21\u578B\u540D\uFF1B\u5982\u679C\u4F7F\u7528\u4EE3\u7406\u5730\u5740\uFF0C\u53EF\u4EE5\u76F4\u63A5\u66FF\u6362 Base URL\u3002`;
    keyUrl = provider.keyUrl || "";
    keyName = provider.label;
  }
  setText("provider-hint", hint);
  const keyLink = $("key-link");
  if (keyLink) {
    const safe = /^https:\/\//i.test(keyUrl);
    keyLink.hidden = !safe;
    if (safe) {
      keyLink.href = keyUrl;
      keyLink.setAttribute("target", "_blank");
      keyLink.setAttribute("rel", "noopener noreferrer");
      setText("key-link-label", `\u83B7\u53D6 ${keyName} API Key`);
    } else {
      keyLink.removeAttribute("href");
    }
  }
  const baseUrlInput = $("base-url");
  const modelInput = $("model");
  const keyInput = $("api-key");
  const activeCfg = s[providerId] || {};
  const isLocal = isLocalUrl(activeCfg.baseUrl || "");
  if (baseUrlInput) {
    baseUrlInput.placeholder = isOpenAI ? preset?.baseUrl || "https://your-gateway.example/v1" : providerId === "anthropic" ? "https://api.anthropic.com" : "https://generativelanguage.googleapis.com";
  }
  if (modelInput) {
    modelInput.placeholder = isOpenAI ? preset?.model || "\u4F8B\u5982 deepseek-flash" : providerId === "anthropic" ? ANTHROPIC_MODELS[0] : GEMINI_MODELS[0];
  }
  if (keyInput) {
    keyInput.placeholder = isLocal ? "\u672C\u5730\u670D\u52A1\u53EF\u7559\u7A7A" : isOpenAI ? "sk-\u2026" : providerId === "anthropic" ? "sk-ant-\u2026" : "AIza\u2026";
  }
  setText(
    "key-helper",
    isLocal ? "\u672C\u5730\u5730\u5740\u53EF\u4EE5\u7559\u7A7A\uFF1BKey \u53EA\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u4E0D\u4F1A\u79BB\u5F00\u8FD9\u53F0\u8BBE\u5907\u3002" : "\u53EA\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u53EA\u4F1A\u53D1\u9001\u7ED9\u4F60\u9009\u62E9\u7684\u670D\u52A1\u5546\u3002"
  );
  const rawUrl = activeCfg.baseUrl || "";
  const invalidUrl = Boolean(rawUrl.trim()) && !getOriginPattern(rawUrl);
  const errEl = $("base-url-error");
  if (errEl) {
    errEl.hidden = !invalidUrl;
    errEl.textContent = invalidUrl ? "API \u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E\uFF0C\u5E94\u4EE5 http:// \u6216 https:// \u5F00\u5934\u3002" : "";
  }
  if (baseUrlInput) {
    if (invalidUrl) baseUrlInput.setAttribute("aria-invalid", "true");
    else baseUrlInput.removeAttribute("aria-invalid");
  }
  renderModelOptions();
  updateKeyClearState();
}
function updateSummaryAndBadges() {
  const s = state.settings;
  const providerId = PROVIDERS[s.provider] ? s.provider : "openai";
  const provider = PROVIDERS[providerId];
  const preset = providerId === "openai" ? OPENAI_PRESETS[s.openai.preset] || OPENAI_PRESETS.custom : null;
  setText(
    "summary-provider",
    providerId === "openai" && preset && preset.id !== "custom" ? `${provider.label} \xB7 ${preset.label}` : provider.label
  );
  const model = String(s[providerId]?.model || "").trim();
  setText("summary-model", model || "\u5C1A\u672A\u586B\u5199\u6A21\u578B");
  let issue = "";
  try {
    issue = getConfigIssue(s);
  } catch {
    issue = "\u6682\u65F6\u65E0\u6CD5\u68C0\u67E5\u914D\u7F6E";
  }
  const ok = issue === "";
  const badge = $("summary-badge");
  if (badge) {
    badge.dataset.tone = ok ? "ok" : "warn";
    badge.textContent = ok ? "\u5DF2\u5C31\u7EEA" : "\u5F85\u5B8C\u5584";
    badge.title = ok ? "\u914D\u7F6E\u5B8C\u6574\uFF0C\u53EF\u4EE5\u6D4B\u8BD5\u8FDE\u63A5" : issue;
  }
  for (const id of Object.keys(PROVIDERS)) {
    const card = document.querySelector(`[data-provider-card="${id}"]`);
    if (!card) continue;
    let configured = false;
    try {
      configured = getConfigIssue({ ...s, provider: id }) === "";
    } catch {
      configured = false;
    }
    card.dataset.configured = String(configured);
    const status = card.querySelector(`[data-provider-status="${id}"]`);
    if (status) status.textContent = configured ? "\u5DF2\u5C31\u7EEA" : "\u5F85\u5B8C\u5584";
    const activeBadge = card.querySelector(`[data-provider-active="${id}"]`);
    if (activeBadge) activeBadge.hidden = id !== providerId;
  }
}
function currentExcludedSites() {
  const textarea = $("excluded-sites");
  return parseExcludedSites(textarea ? textarea.value : state.settings.excludedSites);
}
function updatePromptCount() {
  const textarea = $("custom-prompt");
  if (!textarea) return;
  const len = textarea.value.length;
  const counter = $("prompt-count");
  if (!counter) return;
  counter.textContent = `${len} / 2000`;
  counter.classList.toggle("is-near", len >= 1800 && len < 2e3);
  counter.classList.toggle("is-max", len >= 2e3);
}
function renderExcluded() {
  const sites = currentExcludedSites();
  const tags = $("excluded-tags");
  if (tags) {
    if (!sites.length) {
      tags.replaceChildren(
        h(
          "p",
          { class: "site-tags-empty" },
          "\u8FD8\u6CA1\u6709\u6392\u9664\u4EFB\u4F55\u7AD9\u70B9\u3002\u5217\u8868\u4E3A\u7A7A\u65F6\uFF0CLinguaAI \u53EF\u4EE5\u5728\u6240\u6709\u666E\u901A\u7F51\u9875\u4E0A\u5DE5\u4F5C\u3002"
        )
      );
    } else {
      tags.replaceChildren(
        ...sites.map(
          (site) => h(
            "span",
            { class: "site-tag" },
            h("span", {}, site),
            h(
              "button",
              {
                type: "button",
                class: "tag-remove",
                "data-remove-site": site,
                "aria-label": `\u79FB\u9664 ${site}`,
                title: `\u79FB\u9664 ${site}`
              },
              svgIcon("x")
            )
          )
        )
      );
    }
  }
  const count = $("excluded-count");
  if (count) {
    count.textContent = sites.length ? `\u5DF2\u6392\u9664 ${sites.length} \u4E2A\u7AD9\u70B9 \xB7 \u540C\u65F6\u5339\u914D\u5B50\u57DF\u540D` : "\u5C1A\u672A\u6392\u9664\u4EFB\u4F55\u7AD9\u70B9";
  }
  const clear = $("clear-excluded");
  if (clear) {
    const textarea = $("excluded-sites");
    clear.disabled = sites.length === 0 && (!textarea || textarea.value.trim() === "");
  }
}
function renderDerived({ refreshAuth: refreshAuth2 = true, authDebounce = 0 } = {}) {
  updateProviderMeta();
  updateSummaryAndBadges();
  renderExcluded();
  updatePromptCount();
  applyKeyVisibility();
  if (refreshAuth2) syncAuthPattern({ debounce: authDebounce });
}
function setSaveStatus(status, label) {
  const wrap = $("save-state");
  const text = $("save-status-text");
  if (wrap) wrap.dataset.state = status;
  if (text) text.textContent = label || SAVE_LABELS[status] || status;
}
function showSaveError(message) {
  const box = $("save-error");
  const text = $("save-error-text");
  if (text) text.textContent = message;
  if (box) box.hidden = false;
  const retry = $("save-retry");
  if (retry) retry.textContent = state.errorKind === "load" ? "\u91CD\u65B0\u8BFB\u53D6" : "\u91CD\u8BD5\u4FDD\u5B58";
}
function hideSaveError() {
  const box = $("save-error");
  if (box) box.hidden = true;
}
function handleSaveState({ status, error }) {
  if (status === "saving") {
    state.errorKind = null;
    hideSaveError();
    setSaveStatus("saving");
  } else if (status === "saved") {
    state.errorKind = null;
    hideSaveError();
    setSaveStatus("saved");
  } else if (status === "error") {
    state.errorKind = "save";
    const reason = errorText(error);
    setSaveStatus("error");
    showSaveError(`\u4FDD\u5B58\u5931\u8D25\uFF1A${reason}\u3002\u8BBE\u7F6E\u53EF\u80FD\u8FD8\u6CA1\u6709\u5199\u5165\u672C\u673A\uFF0C\u8BF7\u70B9\u51FB\u300C\u91CD\u8BD5\u4FDD\u5B58\u300D\u3002`);
    showToast(`\u4FDD\u5B58\u5931\u8D25\uFF1A${reason}\u3002\u8BF7\u70B9\u51FB\u9876\u90E8\u7684\u300C\u91CD\u8BD5\u4FDD\u5B58\u300D\u3002`, "error");
  }
}
function handleLoadError(error) {
  state.errorKind = "load";
  const reason = errorText(error);
  setSaveStatus("error", "\u8BFB\u53D6\u8BBE\u7F6E\u5931\u8D25");
  showSaveError(`\u8BFB\u53D6\u8BBE\u7F6E\u5931\u8D25\uFF0C\u5DF2\u8F7D\u5165\u9ED8\u8BA4\u503C\uFF1A${reason}\u3002\u8BF7\u70B9\u51FB\u300C\u91CD\u65B0\u8BFB\u53D6\u300D\u518D\u8BD5\u3002`);
}
async function retryLoad() {
  if (state.loadingRetry) return;
  state.loadingRetry = true;
  hideSaveError();
  setSaveStatus("loading", "\u6B63\u5728\u8BFB\u53D6\u8BBE\u7F6E\u2026");
  try {
    const loaded = await getSettings();
    state.errorKind = null;
    applySettingsToForm(loaded);
    clearTestResult();
    clearAuthMessage();
    renderDerived({ refreshAuth: true, authDebounce: 0 });
    setSaveStatus("saved");
    showToast("\u8BBE\u7F6E\u5DF2\u91CD\u65B0\u8BFB\u53D6\u3002", "success");
  } catch (error) {
    handleLoadError(error);
  } finally {
    state.loadingRetry = false;
  }
}
async function onSaveRetryClick() {
  if (state.errorKind === "load") {
    await retryLoad();
    return;
  }
  if (!saveController) return;
  const retry = $("save-retry");
  if (retry) retry.disabled = true;
  try {
    await saveController.saveNow();
  } finally {
    if (retry) retry.disabled = false;
  }
}
function activeBaseUrl() {
  const s = state.settings;
  return s[s.provider] && s[s.provider].baseUrl || "";
}
function setAuthPill(tone, label) {
  const pill = $("auth-pill");
  const text = $("auth-pill-text");
  if (pill) pill.dataset.tone = tone;
  if (text) text.textContent = label;
}
function setAuthMessage(type, text) {
  const el = $("auth-message");
  if (!el) return;
  if (!text) {
    el.hidden = true;
    el.textContent = "";
    el.removeAttribute("data-type");
    return;
  }
  el.dataset.type = type || "info";
  el.textContent = text;
  el.hidden = false;
}
function clearAuthMessage() {
  setAuthMessage("", "");
}
function syncAuthPattern({ debounce = AUTH_DEBOUNCE_MS } = {}) {
  if (authTimer !== null) {
    clearTimeout(authTimer);
    authTimer = null;
  }
  authSeq += 1;
  const pattern = getOriginPattern(activeBaseUrl());
  const code = $("origin-pattern");
  if (code) {
    code.textContent = pattern || "\u586B\u5199\u6709\u6548\u7684 API \u5730\u5740\u540E\u663E\u793A";
    code.classList.toggle("is-empty", !pattern);
    if (pattern) code.title = pattern;
    else code.removeAttribute("title");
  }
  if (!pattern) {
    state.auth = { pattern: "", granted: false, status: "idle" };
    setAuthPill("idle", "\u7B49\u5F85\u586B\u5199\u5730\u5740");
    return;
  }
  state.auth = { pattern, granted: false, status: "checking" };
  setAuthPill("idle", "\u6B63\u5728\u68C0\u67E5\u2026");
  authTimer = setTimeout(
    () => {
      authTimer = null;
      void probeAuth(pattern);
    },
    Math.max(0, Number(debounce) || 0)
  );
}
async function probeAuth(pattern, { quiet = false } = {}) {
  if (!pattern) return;
  const seq = ++authSeq;
  if (!quiet && state.auth.pattern === pattern && state.auth.status !== "granted") {
    setAuthPill("idle", "\u6B63\u5728\u68C0\u67E5\u2026");
  }
  const permissions = permissionsApi();
  if (!permissions || typeof permissions.contains !== "function") {
    if (seq !== authSeq) return;
    state.auth = { pattern, granted: false, status: "unknown" };
    setAuthPill("danger", "\u65E0\u6CD5\u68C0\u6D4B\u6388\u6743");
    return;
  }
  try {
    const granted = Boolean(await permissions.contains({ origins: [pattern] }));
    if (seq !== authSeq) return;
    state.auth = { pattern, granted, status: granted ? "granted" : "not-granted" };
    setAuthPill(granted ? "ok" : "warn", granted ? "\u5DF2\u6388\u6743" : "\u5C1A\u672A\u6388\u6743");
  } catch {
    if (seq !== authSeq) return;
    state.auth = { pattern, granted: false, status: "unknown" };
    setAuthPill("danger", "\u65E0\u6CD5\u68C0\u6D4B\u6388\u6743");
  }
}
function applyAuthResult(pattern, granted) {
  if (authTimer !== null) {
    clearTimeout(authTimer);
    authTimer = null;
  }
  authSeq += 1;
  state.auth = { pattern, granted: Boolean(granted), status: granted ? "granted" : "not-granted" };
  setAuthPill(granted ? "ok" : "warn", granted ? "\u5DF2\u6388\u6743" : "\u5C1A\u672A\u6388\u6743");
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
  if (state.auth.pattern !== pattern || state.auth.status === "idle") {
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
    $("authorize-btn"),
    $("authorize-btn-label"),
    state.authorizeBusy ? "\u7B49\u5F85\u6388\u6743\u2026" : "\u4EC5\u6388\u6743\u57DF\u540D",
    state.authorizeBusy
  );
}
function authorizeFailure(pattern, error) {
  setAuthorizeBusy(false);
  authSeq += 1;
  if (pattern && pattern === getOriginPattern(activeBaseUrl())) {
    state.auth = { pattern, granted: false, status: "not-granted" };
    setAuthPill("warn", "\u5C1A\u672A\u6388\u6743");
  }
  const detail = errorText(error, "");
  const suffix = detail ? `\uFF08${detail}\uFF09` : "";
  setAuthMessage(
    "error",
    `Chrome \u6CA1\u6709\u5B8C\u6210\u6388\u6743\u8BF7\u6C42${suffix}\u3002\u8BF7\u76F4\u63A5\u70B9\u51FB\u300C\u4EC5\u6388\u6743\u57DF\u540D\u300D\u91CD\u8BD5\uFF0C\u5E76\u5728\u5F39\u7A97\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\uFF1B\u82E5\u53CD\u590D\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u6B64\u9875\u9762\u662F\u6269\u5C55\u7684\u8BBE\u7F6E\u9875\uFF0C\u5E76\u68C0\u67E5 chrome://extensions \u4E2D\u7684\u300C\u7AD9\u70B9\u8BBF\u95EE\u6743\u9650\u300D\u3002`
  );
  showToast("\u57DF\u540D\u6388\u6743\u6CA1\u6709\u5B8C\u6210\uFF0C\u8BF7\u91CD\u8BD5\u5E76\u5728\u5F39\u7A97\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\u3002", "error");
}
function setTestButton(label, loading) {
  setButtonLoading($("test-btn"), $("test-btn-label"), label, loading);
}
function showTestResult(kind, title, detail, hint = "") {
  const box = $("test-result");
  if (!box) return;
  box.hidden = false;
  box.dataset.state = kind;
  setText("test-result-title", title || "");
  setText("test-result-detail", detail || "");
  const hintEl = $("test-result-hint");
  if (hintEl) {
    hintEl.textContent = hint || "";
    hintEl.hidden = !hint;
  }
}
function clearTestResult() {
  const box = $("test-result");
  if (!box) return;
  box.hidden = true;
  box.dataset.state = "idle";
  setText("test-result-title", "");
  setText("test-result-detail", "");
  const hintEl = $("test-result-hint");
  if (hintEl) {
    hintEl.textContent = "";
    hintEl.hidden = true;
  }
}
function providerDisplayLabel(providerId, settings) {
  const base = PROVIDERS[providerId]?.label || providerId || "AI \u670D\u52A1";
  if (providerId === "openai") {
    const preset = OPENAI_PRESETS[settings?.openai?.preset];
    if (preset && preset.id !== "custom") return `${base}\uFF08${preset.label}\uFF09`;
  }
  return base;
}
function testErrorHint(code) {
  switch (code) {
    case "AUTH":
      return "\u8BF7\u6838\u5BF9 API Key \u662F\u5426\u590D\u5236\u5B8C\u6574\u3001\u662F\u5426\u4E0E\u5F53\u524D\u670D\u52A1\u5546\u5339\u914D\uFF0C\u4EE5\u53CA\u8D26\u53F7\u662F\u5426\u62E5\u6709\u8BE5\u6A21\u578B\u7684\u6743\u9650\u3002";
    case "NOT_FOUND":
      return "\u8BF7\u6838\u5BF9\u6A21\u578B\u540D\u79F0\u4E0E Base URL \u662F\u5426\u4E0E\u670D\u52A1\u5546\u6587\u6863\u4E00\u81F4\uFF08Base URL \u662F\u5426\u5E26 /v1 \u56E0\u670D\u52A1\u5546\u800C\u5F02\uFF09\u3002";
    case "RATE_LIMIT":
      return "\u8BF7\u68C0\u67E5\u670D\u52A1\u5546\u4F59\u989D\u4E0E\u9650\u6D41\uFF0C\u7A0D\u7B49\u7247\u523B\u518D\u8BD5\uFF0C\u6216\u6362\u7528\u66F4\u8F7B\u91CF\u7684\u6A21\u578B\u3002";
    case "NETWORK":
      return "\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5\u6216\u4EE3\u7406\u8BBE\u7F6E\uFF1B\u82E5\u4F7F\u7528 Ollama \u7B49\u672C\u5730\u670D\u52A1\uFF0C\u8BF7\u786E\u8BA4\u5B83\u5DF2\u7ECF\u542F\u52A8\uFF0C\u5E76\u5DF2\u6388\u6743\u8BE5\u672C\u5730\u57DF\u540D\u3002";
    case "TIMEOUT":
      return "\u8BF7\u68C0\u67E5\u7F51\u7EDC\u4E0E API \u5730\u5740\u662F\u5426\u53EF\u8FBE\uFF1B\u82E5\u670D\u52A1\u5546\u54CD\u5E94\u8F83\u6162\uFF0C\u53EF\u4EE5\u7A0D\u540E\u91CD\u8BD5\u3002";
    case "SERVER":
      return "\u670D\u52A1\u5546\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
    case "BAD_REQUEST":
    case "BAD_RESPONSE":
      return "\u8BF7\u786E\u8BA4\u8BE5\u5730\u5740\u517C\u5BB9 /chat/completions\uFF0C\u4E14\u6240\u9009\u6A21\u578B\u652F\u6301\u5BF9\u8BDD\u8865\u5168\u3002";
    case "NOT_CONFIGURED":
      return "\u8BF7\u5148\u8865\u5168\u670D\u52A1\u5546\u914D\u7F6E\u5E76\u7B49\u5F85\u81EA\u52A8\u4FDD\u5B58\uFF0C\u518D\u91CD\u65B0\u6D4B\u8BD5\u3002";
    case "DISCONNECTED":
    case "PORT_CONNECT":
    case "PORT_POST":
    case "PORT_LISTEN":
    case "NO_RUNTIME":
      return "\u8BF7\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u540E\uFF0C\u518D\u6253\u5F00\u8BBE\u7F6E\u9875\u91CD\u8BD5\u3002";
    default:
      return "";
  }
}
function focusField(id) {
  const el = $(id);
  if (!el || typeof el.focus !== "function") return;
  try {
    el.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  } catch {
  }
  try {
    el.focus({ preventScroll: true });
  } catch {
    try {
      el.focus();
    } catch {
    }
  }
}
function focusIssueField(issue) {
  const text = String(issue || "");
  if (text.includes("\u670D\u52A1\u5546")) {
    const radio = document.querySelector('input[name="provider"]:checked');
    if (radio) {
      try {
        radio.focus({ preventScroll: true });
      } catch {
      }
    }
    return;
  }
  if (text.includes("API \u5730\u5740")) {
    focusField("base-url");
    return;
  }
  if (text.includes("\u6A21\u578B")) {
    focusField("model");
    return;
  }
  if (text.includes("API Key")) focusField("api-key");
}
function handlePermissionRequestError(error) {
  authSeq += 1;
  const pattern = getOriginPattern(activeBaseUrl());
  if (pattern) {
    state.auth = { pattern, granted: false, status: "not-granted" };
    setAuthPill("warn", "\u5C1A\u672A\u6388\u6743");
  }
  const detail = errorText(error, "");
  const suffix = detail ? `\uFF08${detail}\uFF09` : "";
  showTestResult(
    "error",
    "\u65E0\u6CD5\u7533\u8BF7\u57DF\u540D\u6388\u6743\uFF0C\u6D4B\u8BD5\u6CA1\u6709\u53D1\u51FA",
    `Chrome \u6CA1\u6709\u5B8C\u6210\u6388\u6743\u8BF7\u6C42${suffix}\u3002\u8BF7\u76F4\u63A5\u70B9\u51FB\u300C\u6D4B\u8BD5\u5E76\u8FDE\u63A5\u300D\u91CD\u8BD5\uFF0C\u5E76\u5728\u6D4F\u89C8\u5668\u5F39\u51FA\u7684\u63D0\u793A\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\u3002`,
    "\u6388\u6743\u5FC5\u987B\u7531\u4F60\u7684\u70B9\u51FB\u76F4\u63A5\u89E6\u53D1\u3002\u82E5\u53CD\u590D\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u6B64\u9875\u9762\u662F\u4ECE\u6269\u5C55\u8BBE\u7F6E\u5165\u53E3\u6253\u5F00\u7684\uFF0C\u5E76\u68C0\u67E5 chrome://extensions \u4E2D\u7684\u300C\u7AD9\u70B9\u8BBF\u95EE\u6743\u9650\u300D\u3002"
  );
}
function onTestClick() {
  if (state.test.running) return;
  const candidate = readForm();
  let issue = "";
  try {
    issue = getConfigIssue(candidate);
  } catch {
    issue = "\u6682\u65F6\u65E0\u6CD5\u68C0\u67E5\u5F53\u524D\u914D\u7F6E";
  }
  if (issue) {
    showTestResult(
      "error",
      "\u914D\u7F6E\u8FD8\u4E0D\u5B8C\u6574\uFF0C\u6D4B\u8BD5\u6CA1\u6709\u53D1\u51FA",
      `\u8BF7\u5148\u8865\u5168\uFF1A${issue}\u3002\u586B\u597D\u540E\u4F1A\u81EA\u52A8\u4FDD\u5B58\uFF0C\u518D\u70B9\u4E00\u6B21\u300C\u6D4B\u8BD5\u5E76\u8FDE\u63A5\u300D\u3002`
    );
    focusIssueField(issue);
    return;
  }
  const providerId = candidate.provider;
  const pattern = getOriginPattern(candidate[providerId]?.baseUrl || "");
  if (!pattern) {
    showTestResult(
      "error",
      "API \u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E\uFF0C\u6D4B\u8BD5\u6CA1\u6709\u53D1\u51FA",
      "\u8BF7\u586B\u5199\u4EE5 http:// \u6216 https:// \u5F00\u5934\u7684 API \u5730\u5740\uFF0C\u4F8B\u5982 https://api.deepseek.com\u3002"
    );
    focusField("base-url");
    return;
  }
  state.settings = normalizeSettings(candidate);
  clearAuthMessage();
  const alreadyGranted = state.auth.pattern === pattern && state.auth.granted === true;
  let permissionPromise = null;
  if (!alreadyGranted) {
    const permissions = permissionsApi();
    if (!permissions || typeof permissions.request !== "function") {
      showTestResult(
        "error",
        "\u65E0\u6CD5\u7533\u8BF7\u57DF\u540D\u6388\u6743\uFF0C\u6D4B\u8BD5\u6CA1\u6709\u53D1\u51FA",
        "\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u7533\u8BF7\u53EF\u9009\u6743\u9650\u3002\u8BF7\u5728\u5DF2\u52A0\u8F7D\u7684 Chrome \u6269\u5C55\u8BBE\u7F6E\u9875\u4E2D\u91CD\u8BD5\uFF0C\u6216\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u540E\u518D\u8BD5\u3002"
      );
      return;
    }
    try {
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
    needPermission: !alreadyGranted
  }).catch((error) => {
    showTestResult(
      "error",
      "\u6D4B\u8BD5\u6CA1\u6709\u5B8C\u6210",
      `\u6D4B\u8BD5\u8FC7\u7A0B\u4E2D\u51FA\u73B0\u610F\u5916\u9519\u8BEF\uFF1A${errorText(error)}\u3002\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`
    );
  }).finally(() => {
    state.test.running = false;
    setTestButton("\u6D4B\u8BD5\u5E76\u8FDE\u63A5", false);
  });
}
async function runConnectionFlow({ candidate, pattern, permissionPromise, needPermission }) {
  setTestButton(needPermission ? "\u7B49\u5F85\u57DF\u540D\u6388\u6743\u2026" : "\u6B63\u5728\u8FDE\u63A5\u2026", true);
  if (needPermission) {
    showTestResult(
      "info",
      "\u7B49\u5F85\u57DF\u540D\u6388\u6743",
      "\u8BF7\u5728\u6D4F\u89C8\u5668\u5F39\u51FA\u7684\u63D0\u793A\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\u3002\u6388\u6743\u540E\u4F1A\u81EA\u52A8\u4FDD\u5B58\u5F53\u524D\u8BBE\u7F6E\uFF0C\u5E76\u6D4B\u8BD5\u8FDE\u63A5\u3002"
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
        "error",
        "\u5C1A\u672A\u83B7\u5F97\u57DF\u540D\u6388\u6743\uFF0C\u6D4B\u8BD5\u6CA1\u6709\u53D1\u51FA",
        "\u6D4F\u89C8\u5668\u6CA1\u6709\u6536\u5230\u300C\u5141\u8BB8\u300D\u3002\u8BF7\u518D\u6B21\u70B9\u51FB\u300C\u6D4B\u8BD5\u5E76\u8FDE\u63A5\u300D\u6216\u300C\u4EC5\u6388\u6743\u57DF\u540D\u300D\uFF0C\u5E76\u5728\u5F39\u7A97\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\u3002",
        "\u82E5\u6CA1\u6709\u51FA\u73B0\u5F39\u7A97\uFF0C\u8BF7\u786E\u8BA4\u6B64\u9875\u9762\u662F\u4ECE\u6269\u5C55\u8BBE\u7F6E\u5165\u53E3\u6253\u5F00\u7684\uFF0C\u5E76\u68C0\u67E5 chrome://extensions \u4E2D\u7684\u300C\u7AD9\u70B9\u8BBF\u95EE\u6743\u9650\u300D\u3002\u82E5\u521A\u66F4\u6362\u4E86 Base URL\uFF0C\u9700\u8981\u4E3A\u65B0\u57DF\u540D\u5355\u72EC\u6388\u6743\u3002"
      );
      return;
    }
    commitAuthResult(pattern, true);
    setTestButton("\u6B63\u5728\u8FDE\u63A5\u2026", true);
    showTestResult(
      "loading",
      "\u5DF2\u83B7\u5F97\u57DF\u540D\u6388\u6743\uFF0C\u6B63\u5728\u6D4B\u8BD5\u8FDE\u63A5\u2026",
      "\u6B63\u5728\u4FDD\u5B58\u5F53\u524D\u8BBE\u7F6E\uFF0C\u5E76\u5411\u6240\u9009\u670D\u52A1\u5546\u53D1\u9001\u4E00\u6B21\u6700\u5C0F\u8BF7\u6C42\u3002"
    );
  } else {
    showTestResult(
      "loading",
      "\u6B63\u5728\u4FDD\u5B58\u5E76\u6D4B\u8BD5\u8FDE\u63A5\u2026",
      "\u6B63\u5728\u4FDD\u5B58\u5F53\u524D\u8BBE\u7F6E\uFF0C\u5E76\u5411\u6240\u9009\u670D\u52A1\u5546\u53D1\u9001\u4E00\u6B21\u6700\u5C0F\u8BF7\u6C42\u3002"
    );
  }
  let saveResult;
  try {
    state.settings = normalizeSettings(candidate);
    saveResult = saveController ? await saveController.saveNow() : { ok: false, error: new Error("\u4FDD\u5B58\u63A7\u5236\u5668\u5C1A\u672A\u5C31\u7EEA") };
  } catch (error) {
    saveResult = { ok: false, error };
  }
  if (!saveResult || !saveResult.ok) {
    showTestResult(
      "error",
      "\u8BBE\u7F6E\u4FDD\u5B58\u5931\u8D25\uFF0C\u6D4B\u8BD5\u6CA1\u6709\u53D1\u51FA",
      `\u4FDD\u5B58\u5F53\u524D\u8BBE\u7F6E\u65F6\u51FA\u9519\uFF1A${errorText(saveResult?.error)}\u3002\u8BF7\u5148\u70B9\u51FB\u9876\u90E8\u7684\u300C\u91CD\u8BD5\u4FDD\u5B58\u300D\uFF0C\u6210\u529F\u540E\u518D\u6D4B\u8BD5\u8FDE\u63A5\u3002`
    );
    return;
  }
  try {
    const info = await testConnection({
      timeoutMs: TEST_TIMEOUT_MS,
      onProgress: () => {
        showTestResult(
          "loading",
          "\u670D\u52A1\u5546\u5DF2\u63A5\u53D7\u8FDE\u63A5\uFF0C\u7B49\u5F85\u786E\u8BA4\u2026",
          "\u8FDE\u63A5\u5DF2\u7ECF\u5EFA\u7ACB\uFF0C\u6B63\u5728\u7B49\u5F85\u670D\u52A1\u5546\u8FD4\u56DE\u7B2C\u4E00\u4E2A\u54CD\u5E94\u3002"
        );
      }
    });
    const resolvedProvider = info.provider && PROVIDERS[info.provider] ? info.provider : state.settings.provider;
    const label = providerDisplayLabel(resolvedProvider, state.settings);
    const model = info.model || state.settings[resolvedProvider]?.model || "";
    showTestResult(
      "success",
      "\u8FDE\u63A5\u6210\u529F",
      `${label}${model ? ` \xB7 ${model}` : ""} \u54CD\u5E94\u6B63\u5E38\u3002\u5F53\u524D\u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u3002`,
      "\u4E4B\u540E\u5728\u7F51\u9875\u5212\u8BCD\u6216\u6574\u9875\u7FFB\u8BD1\u65F6\uFF0C\u8BF7\u6C42\u4F1A\u76F4\u63A5\u53D1\u5F80\u8FD9\u4E2A\u670D\u52A1\u5546\u3002"
    );
    void refreshAuth({ quiet: true });
  } catch (error) {
    const code = typeof error?.code === "string" ? error.code : "UNKNOWN";
    const title = code === "HOST_PERMISSION" ? "\u57DF\u540D\u5C1A\u672A\u6388\u6743\u6216\u6388\u6743\u5DF2\u5931\u6548" : code === "TIMEOUT" ? "\u8FDE\u63A5\u8D85\u65F6" : code === "AUTH" ? "API Key \u88AB\u62D2\u7EDD\u4E86" : "\u8FDE\u63A5\u5931\u8D25";
    let hint = testErrorHint(code);
    if (code === "HOST_PERMISSION") {
      hint = "\u8BF7\u70B9\u51FB\u300C\u4EC5\u6388\u6743\u57DF\u540D\u300D\u91CD\u65B0\u6388\u6743\uFF0C\u5E76\u5728\u5F39\u7A97\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\uFF1B\u82E5\u6CA1\u6709\u5F39\u7A97\uFF0C\u8BF7\u518D\u70B9\u4E00\u6B21\u300C\u6D4B\u8BD5\u5E76\u8FDE\u63A5\u300D\u3002\u4ECD\u5931\u8D25\u65F6\uFF0C\u53EF\u5728 chrome://extensions \u4E2D\u67E5\u770B\u6269\u5C55\u7684\u300C\u7AD9\u70B9\u8BBF\u95EE\u6743\u9650\u300D\u3002";
      void refreshAuth({ quiet: false });
    }
    showTestResult("error", title, errorText(error, "\u8FDE\u63A5\u6D4B\u8BD5\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"), hint);
  }
}
function onAuthorizeClick() {
  if (state.authorizeBusy) return;
  const candidate = readForm();
  const providerId = candidate.provider;
  const pattern = getOriginPattern(candidate[providerId]?.baseUrl || "");
  clearAuthMessage();
  if (!pattern) {
    setAuthMessage("error", "\u8BF7\u5148\u586B\u5199\u6709\u6548\u7684 API \u5730\u5740\uFF08\u4EE5 http:// \u6216 https:// \u5F00\u5934\uFF09\uFF0C\u518D\u6388\u6743\u57DF\u540D\u3002");
    showToast("\u8BF7\u5148\u586B\u5199\u6709\u6548\u7684 API \u5730\u5740\u3002", "error");
    focusField("base-url");
    return;
  }
  if (state.auth.pattern === pattern && state.auth.granted === true) {
    setAuthMessage("success", `\u5DF2\u6388\u6743\u8BBF\u95EE ${pattern}\uFF0C\u65E0\u9700\u91CD\u590D\u6388\u6743\u3002\u53EF\u4EE5\u76F4\u63A5\u70B9\u51FB\u300C\u6D4B\u8BD5\u5E76\u8FDE\u63A5\u300D\u3002`);
    showToast("\u8BE5 API \u57DF\u540D\u5DF2\u7ECF\u6388\u6743\u3002", "info");
    return;
  }
  const permissions = permissionsApi();
  if (!permissions || typeof permissions.request !== "function") {
    setAuthMessage(
      "error",
      "\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u7533\u8BF7\u57DF\u540D\u6388\u6743\u3002\u8BF7\u5728\u5DF2\u52A0\u8F7D\u7684 Chrome \u6269\u5C55\u8BBE\u7F6E\u9875\u4E2D\u91CD\u8BD5\uFF0C\u6216\u91CD\u65B0\u52A0\u8F7D\u6269\u5C55\u3002"
    );
    return;
  }
  let requestPromise;
  try {
    requestPromise = permissions.request({ origins: [pattern] });
  } catch (error) {
    authorizeFailure(pattern, error);
    return;
  }
  setAuthorizeBusy(true);
  setAuthMessage("info", "\u8BF7\u5728\u6D4F\u89C8\u5668\u5F39\u51FA\u7684\u63D0\u793A\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\uFF0C\u4EE5\u6388\u6743\u8BBF\u95EE\u8BE5 API \u57DF\u540D\u3002");
  Promise.resolve(requestPromise).then(
    (granted) => {
      setAuthorizeBusy(false);
      const ok = Boolean(granted);
      const stillCurrent = pattern === getOriginPattern(activeBaseUrl());
      if (stillCurrent) {
        applyAuthResult(pattern, ok);
        if (ok) {
          setAuthMessage("success", `\u5DF2\u6388\u6743\u8BBF\u95EE ${pattern}\u3002\u73B0\u5728\u53EF\u4EE5\u70B9\u51FB\u300C\u6D4B\u8BD5\u5E76\u8FDE\u63A5\u300D\u4E86\u3002`);
          showToast("\u57DF\u540D\u6388\u6743\u6210\u529F\u3002", "success");
        } else {
          setAuthMessage(
            "error",
            "\u672A\u83B7\u5F97\u57DF\u540D\u6388\u6743\u3002\u8BF7\u518D\u6B21\u70B9\u51FB\u300C\u4EC5\u6388\u6743\u57DF\u540D\u300D\uFF0C\u5E76\u5728\u5F39\u7A97\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\uFF1B\u82E5\u6CA1\u6709\u51FA\u73B0\u5F39\u7A97\uFF0C\u8BF7\u68C0\u67E5 chrome://extensions \u4E2D\u7684\u300C\u7AD9\u70B9\u8BBF\u95EE\u6743\u9650\u300D\u3002"
          );
          showToast("\u672A\u83B7\u5F97\u57DF\u540D\u6388\u6743\uFF0C\u8BF7\u91CD\u8BD5\u5E76\u5728\u5F39\u7A97\u4E2D\u9009\u62E9\u300C\u5141\u8BB8\u300D\u3002", "error");
        }
      } else {
        syncAuthPattern({ debounce: 0 });
        clearAuthMessage();
        showToast(ok ? "\u57DF\u540D\u6388\u6743\u6210\u529F\u3002" : "\u672A\u83B7\u5F97\u57DF\u540D\u6388\u6743\uFF0C\u8BF7\u91CD\u8BD5\u3002", ok ? "success" : "error");
      }
    },
    (error) => {
      authorizeFailure(pattern, error);
    }
  );
}
function onProviderChange(event) {
  const target = event.target;
  if (!target || target.name !== "provider" || !target.checked) return;
  const nextId = PROVIDERS[target.value] ? target.value : "openai";
  const previousId = state.settings.provider;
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
  if (!target || target.name !== "openai-preset" || !target.checked) return;
  const presetId = OPENAI_PRESETS[target.value] ? target.value : "custom";
  const current = readForm();
  let nextOpenAI;
  try {
    nextOpenAI = applyOpenAIPreset(current.openai, presetId);
  } catch {
    showToast("\u5207\u6362\u9884\u8BBE\u65F6\u51FA\u9519\uFF0C\u8BF7\u91CD\u8BD5\u3002", "error");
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
  if (providerId === "openai" && (field === "baseUrl" || field === "model")) {
    const presetId = candidate.openai.preset;
    if (presetId !== "custom") {
      const preset = OPENAI_PRESETS[presetId];
      const expected = field === "baseUrl" ? preset?.baseUrl : preset?.model;
      const typed = field === "baseUrl" ? candidate.openai.baseUrl : candidate.openai.model;
      if (preset && typed !== expected) {
        const customRadio = document.querySelector('input[name="openai-preset"][value="custom"]');
        if (customRadio) customRadio.checked = true;
        candidate = normalizeSettings({
          ...candidate,
          openai: { ...candidate.openai, preset: "custom" }
        });
      }
    }
  }
  state.settings = candidate;
  updateProviderMeta();
  updateSummaryAndBadges();
  clearTestResult();
  if (field === "baseUrl") {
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
  const textarea = $("excluded-sites");
  if (!textarea) return;
  const before = (state.settings.excludedSites || []).slice();
  const sites = parseExcludedSites(textarea.value);
  const normalized = sites.join("\n");
  if (textarea.value !== normalized) textarea.value = normalized;
  state.settings = readForm();
  renderExcluded();
  const changed = before.length !== sites.length || before.some((site, index) => site !== sites[index]);
  if (saveController && (changed || saveController.isPending())) void saveController.saveNow();
}
function onExcludedClear() {
  const textarea = $("excluded-sites");
  if (!textarea) return;
  if (!textarea.value && state.settings.excludedSites.length === 0) return;
  textarea.value = "";
  state.settings = readForm();
  renderExcluded();
  if (saveController) void saveController.saveNow();
  textarea.focus();
}
function onExcludedTagsClick(event) {
  const target = event.target;
  const button = target && typeof target.closest === "function" ? target.closest("[data-remove-site]") : null;
  if (!button) return;
  const site = button.getAttribute("data-remove-site") || "";
  const textarea = $("excluded-sites");
  if (!textarea) return;
  const sites = parseExcludedSites(textarea.value);
  const index = sites.indexOf(site);
  if (index === -1) {
    renderExcluded();
    return;
  }
  sites.splice(index, 1);
  textarea.value = sites.join("\n");
  state.settings = readForm();
  renderExcluded();
  if (saveController) void saveController.saveNow();
  const remaining = $("excluded-tags")?.querySelectorAll("[data-remove-site]") || [];
  if (remaining.length) {
    const next = remaining[Math.min(index, remaining.length - 1)];
    if (next && typeof next.focus === "function") next.focus();
  } else {
    textarea.focus();
  }
}
function onClearKeyClick() {
  const input = $("api-key");
  if (!input || !input.value) return;
  input.value = "";
  state.settings = readForm();
  state.revealKey = false;
  applyKeyVisibility();
  updateProviderMeta();
  updateSummaryAndBadges();
  clearTestResult();
  if (saveController) void saveController.saveNow();
  input.focus();
  showToast("\u5DF2\u6E05\u7A7A API Key\uFF0C\u5E76\u7ACB\u5373\u4FDD\u5B58\u3002", "info");
}
function onToggleKeyClick() {
  state.revealKey = !state.revealKey;
  applyKeyVisibility();
}
async function onClearCacheClick() {
  const btn = $("clear-cache-btn");
  const label = $("clear-cache-label");
  if (!btn || btn.dataset.loading === "true") return;
  setButtonLoading(btn, label, "\u6E05\u9664\u4E2D\u2026", true);
  try {
    const local = storageLocal();
    if (!local || typeof local.remove !== "function") {
      throw new Error("chrome.storage.local \u4E0D\u53EF\u7528");
    }
    await local.remove(CACHE_KEY);
    showToast("\u7FFB\u8BD1\u7F13\u5B58\u5DF2\u6E05\u9664\u3002", "success");
  } catch (error) {
    showToast(`\u6E05\u9664\u7FFB\u8BD1\u7F13\u5B58\u5931\u8D25\uFF1A${errorText(error)}\u3002\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`, "error");
  } finally {
    setButtonLoading(btn, label, "\u6E05\u9664\u7F13\u5B58", false);
  }
}
function getResetDialog() {
  return $("reset-dialog");
}
function openResetDialog() {
  const dialog = getResetDialog();
  if (!dialog || state.resetting) return;
  const err = $("reset-error");
  if (err) {
    err.hidden = true;
    err.textContent = "";
  }
  try {
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  } catch {
    dialog.setAttribute("open", "");
  }
  const cancel = $("reset-cancel");
  if (cancel) {
    try {
      cancel.focus();
    } catch {
    }
  }
}
function closeResetDialog() {
  if (state.resetting) return;
  const dialog = getResetDialog();
  if (!dialog) return;
  try {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  } catch {
    dialog.removeAttribute("open");
  }
}
async function onResetConfirmClick() {
  if (state.resetting) return;
  const dialog = getResetDialog();
  const err = $("reset-error");
  const confirmBtn = $("reset-confirm");
  const cancelBtn = $("reset-cancel");
  const closeBtn = $("reset-close");
  const label = $("reset-confirm-label");
  state.resetting = true;
  if (err) {
    err.hidden = true;
    err.textContent = "";
  }
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.dataset.loading = "true";
    confirmBtn.setAttribute("aria-busy", "true");
  }
  if (cancelBtn) cancelBtn.disabled = true;
  if (closeBtn) closeBtn.disabled = true;
  if (label) label.textContent = "\u6B63\u5728\u91CD\u7F6E\u2026";
  try {
    if (authTimer !== null) {
      clearTimeout(authTimer);
      authTimer = null;
    }
    authSeq += 1;
    state.settings = normalizeSettings(DEFAULT_SETTINGS);
    const saveResult = saveController ? await saveController.saveNow() : { ok: false, error: new Error("\u4FDD\u5B58\u63A7\u5236\u5668\u5C1A\u672A\u5C31\u7EEA") };
    if (!saveResult.ok) {
      state.settings = readForm();
      renderDerived({ refreshAuth: true, authDebounce: 0 });
      throw new Error(`\u4FDD\u5B58\u9ED8\u8BA4\u8BBE\u7F6E\u5931\u8D25\uFF1A${errorText(saveResult.error)}`);
    }
    let cacheError = null;
    try {
      const local = storageLocal();
      if (!local || typeof local.remove !== "function") {
        throw new Error("chrome.storage.local \u4E0D\u53EF\u7528");
      }
      await local.remove(CACHE_KEY);
    } catch (error) {
      cacheError = error;
    }
    state.revealKey = false;
    state.auth = { pattern: "", granted: false, status: "idle" };
    clearTestResult();
    clearAuthMessage();
    applySettingsToForm(state.settings);
    renderDerived({ refreshAuth: true, authDebounce: 0 });
    const currentDialog = getResetDialog();
    if (currentDialog) {
      try {
        if (typeof currentDialog.close === "function" && currentDialog.open) currentDialog.close();
        else currentDialog.removeAttribute("open");
      } catch {
        currentDialog.removeAttribute("open");
      }
    }
    if (cacheError) {
      showToast(
        `\u5DF2\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E\uFF0C\u4F46\u6E05\u9664\u7FFB\u8BD1\u7F13\u5B58\u5931\u8D25\uFF1A${errorText(cacheError)}\u3002\u53EF\u5728\u300C\u9690\u79C1\u4E0E\u6570\u636E\u300D\u4E2D\u518D\u8BD5\u4E00\u6B21\u3002`,
        "error"
      );
    } else {
      showToast("\u5DF2\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E\uFF0C\u5E76\u6E05\u9664\u4E86\u7FFB\u8BD1\u7F13\u5B58\u4E0E\u5DF2\u4FDD\u5B58\u7684 API Key\u3002", "success");
    }
  } catch (error) {
    if (err) {
      err.textContent = `\u91CD\u7F6E\u6CA1\u6709\u5B8C\u6210\uFF1A${errorText(error)}\u3002\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`;
      err.hidden = false;
    }
    showToast("\u91CD\u7F6E\u6CA1\u6709\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", "error");
  } finally {
    state.resetting = false;
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.dataset.loading = "false";
      confirmBtn.removeAttribute("aria-busy");
    }
    if (cancelBtn) cancelBtn.disabled = false;
    if (closeBtn) closeBtn.disabled = false;
    if (label) label.textContent = "\u786E\u8BA4\u91CD\u7F6E";
  }
  void dialog;
}
async function refreshShortcutStatus() {
  const nodes = Array.from(document.querySelectorAll("[data-shortcut-status]"));
  if (!nodes.length) return;
  const commands = extension()?.commands;
  if (!commands || typeof commands.getAll !== "function") {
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
  const byName = /* @__PURE__ */ new Map();
  for (const item of all) {
    if (item && typeof item.name === "string") byName.set(item.name, item);
  }
  for (const node of nodes) {
    const name = node.getAttribute("data-shortcut-status") || "";
    const meta = SHORTCUT_META[name];
    if (!meta) {
      node.hidden = true;
      continue;
    }
    const actual = String(byName.get(name)?.shortcut || "").trim();
    node.hidden = false;
    if (!actual) {
      node.dataset.state = "warn";
      node.textContent = "\u5F53\u524D\u672A\u751F\u6548\uFF1A\u53EF\u80FD\u88AB\u5176\u4ED6\u6269\u5C55\u6216\u7CFB\u7EDF\u5360\u7528";
      node.title = "\u8BF7\u5230\u5FEB\u6377\u952E\u7BA1\u7406\u9875\u91CD\u65B0\u6307\u5B9A\u4E00\u4E2A\u53EF\u7528\u7684\u7EC4\u5408\u952E\u3002";
    } else if (actual !== meta.suggested) {
      node.dataset.state = "info";
      node.textContent = `\u5F53\u524D\u5B9E\u9645\u7ED1\u5B9A\uFF1A${actual}`;
      node.title = "\u8FD9\u91CC\u663E\u793A\u7684\u9ED8\u8BA4\u5FEB\u6377\u952E\u6CA1\u6709\u751F\u6548\uFF0CChrome \u5F53\u524D\u4F7F\u7528\u7684\u662F\u5B9E\u9645\u7ED1\u5B9A\u7684\u7EC4\u5408\u3002";
    } else {
      node.dataset.state = "ok";
      node.textContent = "\u5F53\u524D\u5DF2\u751F\u6548";
      node.title = "";
    }
  }
}
async function onOpenShortcutsClick() {
  try {
    const tabs = extension()?.tabs;
    if (!tabs || typeof tabs.create !== "function") {
      throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u6253\u5F00\u65B0\u6807\u7B7E\u9875");
    }
    await tabs.create({ url: SHORTCUTS_URL });
    showToast("\u5DF2\u5728\u65B0\u6807\u7B7E\u9875\u6253\u5F00\u5FEB\u6377\u952E\u7BA1\u7406\u9875\u3002", "info");
  } catch {
    showToast(
      "\u65E0\u6CD5\u81EA\u52A8\u6253\u5F00\u5FEB\u6377\u952E\u8BBE\u7F6E\u9875\u3002\u8BF7\u5728\u5730\u5740\u680F\u8F93\u5165 chrome://extensions/shortcuts \u624B\u52A8\u6253\u5F00\u3002",
      "error"
    );
  }
}
function getSections() {
  return Array.from(document.querySelectorAll("main section[id]"));
}
function sectionFromHash() {
  let raw = "";
  try {
    raw = decodeURIComponent(String(location.hash || "").replace(/^#/, ""));
  } catch {
    raw = String(location.hash || "").replace(/^#/, "");
  }
  return getSections().some((section) => section.id === raw) ? raw : "";
}
function revealActiveNavLink(link) {
  const list = link.closest(".nav-list");
  if (!list) return;
  if (list.scrollWidth <= list.clientWidth + 2) return;
  const listRect = list.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  if (linkRect.left >= listRect.left && linkRect.right <= listRect.right) return;
  const target = list.scrollLeft + (linkRect.left - listRect.left) - (list.clientWidth - linkRect.width) / 2;
  try {
    list.scrollTo({ left: Math.max(0, target), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  } catch {
    list.scrollLeft = Math.max(0, target);
  }
}
function setActiveSection(id, { scrollNav = true } = {}) {
  if (!getSections().some((section) => section.id === id)) return;
  activeSectionId = id;
  let activeLink = null;
  for (const link of document.querySelectorAll(".nav-link[data-section]")) {
    const isActive = link.getAttribute("data-section") === id;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
      activeLink = link;
    } else {
      link.removeAttribute("aria-current");
    }
  }
  setText("topbar-section", SECTION_LABELS[id] || id);
  if (scrollNav && activeLink) revealActiveNavLink(activeLink);
}
function updateScrollOffset() {
  let mobile = false;
  try {
    mobile = window.matchMedia("(max-width: 900px)").matches;
  } catch {
    mobile = false;
  }
  const nav = document.querySelector(".sidebar");
  const topbar = document.querySelector(".topbar");
  const navHeight = mobile && nav ? nav.getBoundingClientRect().height : 0;
  const topbarHeight = topbar ? topbar.getBoundingClientRect().height : 0;
  document.documentElement.style.setProperty(
    "--lq-sticky-offset",
    `${Math.round(navHeight + topbarHeight)}px`
  );
}
function scrollToSection(id, { smooth = true, updateHash = false } = {}) {
  const target = getSections().find((section) => section.id === id);
  if (!target) return;
  const reduce = prefersReducedMotion();
  const behavior = smooth && !reduce ? "smooth" : "auto";
  if (updateHash) {
    try {
      history.pushState(null, "", `#${id}`);
    } catch {
    }
  }
  setActiveSection(id);
  suppressScrollSpyUntil = performance.now() + (behavior === "smooth" ? 950 : 160);
  try {
    target.scrollIntoView({ behavior, block: "start" });
  } catch {
    target.scrollIntoView();
  }
  window.setTimeout(() => updateActiveFromScroll(), behavior === "smooth" ? 980 : 180);
}
function updateActiveFromScroll() {
  const list = getSections();
  if (!list.length) return;
  if (performance.now() < suppressScrollSpyUntil) return;
  let current = list[0].id;
  if (window.scrollY > 4) {
    const topbar = document.querySelector(".topbar");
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
  const link = target && typeof target.closest === "function" ? target.closest(".nav-link[data-section]") : null;
  if (!link) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const id = link.getAttribute("data-section");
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
  updateActiveFromScroll();
}
function onBackToTopClick() {
  const reduce = prefersReducedMotion();
  try {
    history.replaceState(null, "", `${location.pathname}${location.search}`);
  } catch {
  }
  suppressScrollSpyUntil = performance.now() + (reduce ? 60 : 750);
  try {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  } catch {
    window.scrollTo(0, 0);
  }
  setActiveSection(getSections()[0]?.id || "ai");
  window.setTimeout(() => updateActiveFromScroll(), reduce ? 90 : 800);
}
function setupNavigation() {
  const list = getSections();
  if (!list.length) return;
  const navList = $("nav-list");
  if (navList) navList.addEventListener("click", onNavClick);
  window.addEventListener("hashchange", onHashChange);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("scrollend", () => {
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
            target.scrollIntoView({ behavior: "auto", block: "start" });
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
function setVersion() {
  let version = "";
  try {
    version = extension()?.runtime?.getManifest?.()?.version || "";
  } catch {
    version = "";
  }
  const text = version || "\u2014";
  for (const el of document.querySelectorAll("[data-version]")) el.textContent = text;
}
function onWindowFocus() {
  if (!state.ready) return;
  refreshAuth({ quiet: true });
  void refreshShortcutStatus();
}
function onVisibilityChange() {
  if (document.visibilityState === "visible") {
    onWindowFocus();
    return;
  }
  if (saveController && saveController.isPending()) void saveController.flush();
}
function bindEvents() {
  const on = (id, type, handler, options) => {
    const el = $(id);
    if (el && typeof el.addEventListener === "function") el.addEventListener(type, handler, options);
  };
  const providerGrid = $("provider-grid");
  if (providerGrid) providerGrid.addEventListener("change", onProviderChange);
  const presetRow = $("preset-row");
  if (presetRow) presetRow.addEventListener("change", onPresetChange);
  for (const id of ["language-grid", "style-grid", "trigger-grid", "render-style-grid", "page-mode-seg"]) {
    const el = $(id);
    if (el) el.addEventListener("change", onSimpleChange);
  }
  on("include-context", "change", onSimpleChange);
  on("show-launcher", "change", onSimpleChange);
  on("cache-enabled", "change", onSimpleChange);
  on("base-url", "input", () => onConnectionInput("baseUrl"));
  on("model", "input", () => onConnectionInput("model"));
  on("api-key", "input", () => onConnectionInput("apiKey"));
  on("disable-thinking", "change", onQuickModeChange);
  on("clear-key", "click", onClearKeyClick);
  on("toggle-key", "click", onToggleKeyClick);
  on("custom-prompt", "input", onPromptInput);
  on("excluded-sites", "input", onExcludedInput);
  on("excluded-sites", "blur", onExcludedBlur);
  on("excluded-tags", "click", onExcludedTagsClick);
  on("clear-excluded", "click", onExcludedClear);
  on("test-btn", "click", onTestClick);
  on("authorize-btn", "click", onAuthorizeClick);
  on("clear-cache-btn", "click", () => {
    void onClearCacheClick();
  });
  on("reset-open-btn", "click", openResetDialog);
  on("reset-cancel", "click", closeResetDialog);
  on("reset-close", "click", closeResetDialog);
  on("reset-confirm", "click", () => {
    void onResetConfirmClick();
  });
  on("open-shortcuts-btn", "click", () => {
    void onOpenShortcutsClick();
  });
  on("back-to-top", "click", onBackToTopClick);
  on("save-retry", "click", () => {
    void onSaveRetryClick();
  });
  const dialog = getResetDialog();
  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeResetDialog();
    });
    dialog.addEventListener("cancel", (event) => {
      if (state.resetting) event.preventDefault();
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !state.resetting) {
        event.preventDefault();
        closeResetDialog();
      }
    });
  }
  window.addEventListener("focus", onWindowFocus);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pagehide", () => {
    if (saveController) void saveController.flush();
  });
  const permissions = permissionsApi();
  if (permissions?.onAdded?.addListener) {
    try {
      permissions.onAdded.addListener(onPermissionsChanged);
    } catch {
    }
  }
  if (permissions?.onRemoved?.addListener) {
    try {
      permissions.onRemoved.addListener(onPermissionsChanged);
    } catch {
    }
  }
}
var initStarted = false;
async function init() {
  if (initStarted) return;
  initStarted = true;
  buildDynamicSections();
  saveController = createSaveController({
    snapshot: () => normalizeSettings(state.settings),
    save: (snapshot) => saveSettings(snapshot),
    delay: SAVE_DELAY_MS,
    onState: handleSaveState
  });
  bindEvents();
  setVersion();
  setSaveStatus("loading");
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
    setSaveStatus("saved");
  }
}
if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    () => {
      void init();
    },
    { once: true }
  );
} else {
  void init();
}
