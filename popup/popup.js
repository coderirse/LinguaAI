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
async function updateSettings(patch) {
  const current = await getSettings();
  return saveSettings(mergeSettings(current, patch));
}
function subscribeSettings(callback) {
  if (typeof chrome === "undefined" || !chrome.storage?.onChanged) return () => {
  };
  const listener = (changes, areaName) => {
    if (areaName !== "local" || !changes[SETTINGS_KEY]) return;
    callback(normalizeSettings(changes[SETTINGS_KEY].newValue));
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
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
function isConfigured(settings) {
  return getConfigIssue(settings) === "";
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
function getTargetLanguage(code) {
  return TARGET_LANGUAGES.find((lang) => lang.code === code) || TARGET_LANGUAGES[0];
}

// src/shared/markdown.js
var ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char]);
}
function safeHref(raw) {
  const candidate = String(raw || "").trim().replace(/^<|>$/g, "");
  try {
    const url = new URL(candidate);
    if (url.protocol === "http:" || url.protocol === "https:") return url.href;
  } catch {
  }
  return "";
}
function isSpecialStart(source, index) {
  const ch = source[index];
  if (ch === "`" || ch === "*" || ch === "_" || ch === "[" || ch === "~" || ch === "\\") return true;
  return (ch === "h" || ch === "H") && /^https?:\/\//i.test(source.slice(index));
}
function findClosing(source, marker, from) {
  let index = from;
  while (index < source.length) {
    index = source.indexOf(marker, index);
    if (index === -1) return -1;
    if (marker === "*" || marker === "_") {
      const before = source[index - 1];
      const after = source[index + 1];
      if (before !== marker && after !== marker && before && !/\s/.test(before)) {
        if (marker === "_" && after && /[A-Za-z0-9]/.test(after)) {
          index += 1;
          continue;
        }
        return index;
      }
    } else {
      return index;
    }
    index += 1;
  }
  return -1;
}
function renderInline(source) {
  const text = String(source ?? "");
  let out = "";
  let i = 0;
  let buffer = "";
  const flush = () => {
    if (buffer) {
      out += escapeHtml(buffer);
      buffer = "";
    }
  };
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\" && i + 1 < text.length && /[\\`*_{}[\]()#+\-.!~>|]/.test(text[i + 1])) {
      buffer += text[i + 1];
      i += 2;
      continue;
    }
    if (ch === "`") {
      let run = 1;
      while (text[i + run] === "`") run += 1;
      const fence = "`".repeat(run);
      const close = text.indexOf(fence, i + run);
      if (close !== -1) {
        flush();
        const code = text.slice(i + run, close).replace(/\n/g, " ");
        out += `<code>${escapeHtml(code)}</code>`;
        i = close + run;
        continue;
      }
    }
    if (ch === "[") {
      const linkMatch = /^\[([^\]]+)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+"[^"]*")?\s*\)/.exec(text.slice(i));
      if (linkMatch) {
        const href = safeHref(linkMatch[2]);
        if (href) {
          flush();
          out += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer nofollow">${renderInline(linkMatch[1])}</a>`;
          i += linkMatch[0].length;
          continue;
        }
      }
    }
    if ((ch === "*" || ch === "_") && text[i + 1] === ch && text[i + 2] && text[i + 2] !== " ") {
      const marker = ch + ch;
      const close = findClosing(text, marker, i + 2);
      if (close !== -1 && close > i + 2) {
        flush();
        let innerEnd = close;
        let consume = close + 2;
        if (text[close + 2] === ch) {
          innerEnd = close + 1;
          consume = close + 3;
        }
        out += `<strong>${renderInline(text.slice(i + 2, innerEnd))}</strong>`;
        i = consume;
        continue;
      }
    }
    if (ch === "~" && text[i + 1] === "~" && text[i + 2] && text[i + 2] !== " ") {
      const close = text.indexOf("~~", i + 2);
      if (close !== -1 && close > i + 2) {
        flush();
        out += `<del>${renderInline(text.slice(i + 2, close))}</del>`;
        i = close + 2;
        continue;
      }
    }
    if ((ch === "*" || ch === "_") && text[i + 1] && text[i + 1] !== " " && text[i + 1] !== ch) {
      const prevChar = text[i - 1] || "";
      if (ch === "_" && /[A-Za-z0-9]/.test(prevChar)) {
        buffer += ch;
        i += 1;
        continue;
      }
      const close = findClosing(text, ch, i + 1);
      if (close !== -1 && close > i + 1) {
        flush();
        out += `<em>${renderInline(text.slice(i + 1, close))}</em>`;
        i = close + 1;
        continue;
      }
    }
    if ((ch === "h" || ch === "H") && /^https?:\/\//i.test(text.slice(i))) {
      const match = /^https?:\/\/[^\s<>"'`]+/i.exec(text.slice(i));
      if (match) {
        let raw = match[0];
        let trailing = "";
        while (/[.,;:!?]$/.test(raw)) {
          trailing = raw.slice(-1) + trailing;
          raw = raw.slice(0, -1);
        }
        while (raw.endsWith(")") && (raw.match(/\)/g) || []).length > (raw.match(/\(/g) || []).length) {
          trailing = ")" + trailing;
          raw = raw.slice(0, -1);
        }
        const href = safeHref(raw);
        if (href) {
          flush();
          out += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(raw)}</a>`;
          buffer += trailing;
          i += match[0].length;
          continue;
        }
      }
    }
    if (isSpecialStart(text, i)) {
      buffer += ch;
      i += 1;
      continue;
    }
    buffer += ch;
    i += 1;
  }
  flush();
  return out;
}
var RE_FENCE = /^\s{0,3}(```+|~~~+)\s*([\w.+#-]*)\s*$/;
var RE_HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
var RE_HR = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
var RE_UL = /^\s{0,3}[-*+]\s+(.*)$/;
var RE_OL = /^\s{0,3}(\d{1,3})[.)]\s+(.*)$/;
var RE_QUOTE = /^\s{0,3}>\s?(.*)$/;
var RE_TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/;
function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}
function startsBlock(lines, index) {
  const line = lines[index];
  return RE_FENCE.test(line) || RE_HEADING.test(line) || RE_HR.test(line) || RE_UL.test(line) || RE_OL.test(line) || RE_QUOTE.test(line) || line.includes("|") && index + 1 < lines.length && RE_TABLE_SEP.test(lines[index + 1]);
}
function renderBlocks(lines) {
  let html = "";
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const fence = RE_FENCE.exec(line);
    if (fence) {
      const marker = fence[1][0].repeat(3);
      const lang = fence[2] || "";
      const codeLines = [];
      i += 1;
      while (i < lines.length && !new RegExp(`^\\s{0,3}${marker === "```" ? "```" : "~~~"}`).test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      html += `<pre><code${lang ? ` class="language-${escapeHtml(lang)}"` : ""}>${escapeHtml(codeLines.join("\n"))}</code></pre>`;
      continue;
    }
    const heading = RE_HEADING.exec(line);
    if (heading) {
      const level = Math.min(6, heading[1].length);
      html += `<h${level}>${renderInline(heading[2])}</h${level}>`;
      i += 1;
      continue;
    }
    if (RE_HR.test(line)) {
      html += "<hr>";
      i += 1;
      continue;
    }
    if (line.includes("|") && i + 1 < lines.length && RE_TABLE_SEP.test(lines[i + 1])) {
      const headers = splitTableRow(line);
      const aligns = splitTableRow(lines[i + 1]).map((cell) => {
        const left = cell.startsWith(":");
        const right = cell.endsWith(":");
        if (left && right) return "center";
        if (right) return "right";
        return "left";
      });
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const th = headers.map((cell, idx) => `<th style="text-align:${aligns[idx] || "left"}">${renderInline(cell)}</th>`).join("");
      const body = rows.map((row) => {
        const cells = headers.map((_, idx) => `<td style="text-align:${aligns[idx] || "left"}">${renderInline(row[idx] || "")}</td>`).join("");
        return `<tr>${cells}</tr>`;
      }).join("");
      html += `<div class="md-table-wrap"><table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`;
      continue;
    }
    if (RE_QUOTE.test(line)) {
      const quoteLines = [];
      while (i < lines.length && RE_QUOTE.test(lines[i])) {
        quoteLines.push(RE_QUOTE.exec(lines[i])[1]);
        i += 1;
      }
      html += `<blockquote>${renderBlocks(quoteLines)}</blockquote>`;
      continue;
    }
    if (RE_UL.test(line)) {
      const items = [];
      while (i < lines.length && RE_UL.test(lines[i])) {
        const content = [RE_UL.exec(lines[i])[1]];
        i += 1;
        while (i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !RE_UL.test(lines[i]) && !RE_OL.test(lines[i])) {
          content.push(lines[i].trim());
          i += 1;
        }
        items.push(content.map((part) => renderInline(part)).join("<br>"));
      }
      html += `<ul>${items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</ul>`;
      continue;
    }
    if (RE_OL.test(line)) {
      const start = Number(RE_OL.exec(line)[1]) || 1;
      const items = [];
      while (i < lines.length && RE_OL.test(lines[i])) {
        const content = [RE_OL.exec(lines[i])[2]];
        i += 1;
        while (i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !RE_UL.test(lines[i]) && !RE_OL.test(lines[i])) {
          content.push(lines[i].trim());
          i += 1;
        }
        items.push(content.map((part) => renderInline(part)).join("<br>"));
      }
      html += `<ol${start !== 1 ? ` start="${start}"` : ""}>${items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</ol>`;
      continue;
    }
    const paragraph = [line.trim()];
    i += 1;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines, i)) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    html += `<p>${paragraph.map((part) => renderInline(part)).join("<br>")}</p>`;
  }
  return html;
}
function renderMarkdown(markdown) {
  const source = String(markdown ?? "").replace(/\r\n?/g, "\n").replace(/\u0000/g, "");
  return renderBlocks(source.split("\n"));
}

// src/popup/page.js
var PING_TIMEOUT_MS = 1600;
var PING_RETRIES_AFTER_INJECT = 2;
var PING_RETRY_DELAY_MS = 180;
var INJECT_TIMEOUT_MS = 4500;
var ACTION_TIMEOUT_MS = 8e3;
var TAB_QUERY_TIMEOUT_MS = 2400;
var CONTENT_READY_TIMEOUT_MS = 2e3;
var CONTENT_READY_POLL_MS = 120;
var ATTEMPTABLE_PROTOCOLS = /* @__PURE__ */ new Set(["http:", "https:", "file:"]);
var RESTRICTED_LABELS = /* @__PURE__ */ new Map([
  ["chrome:", "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762"],
  ["chrome-untrusted:", "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762"],
  ["chrome-search:", "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762"],
  ["edge:", "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762"],
  ["brave:", "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762"],
  ["opera:", "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762"],
  ["vivaldi:", "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762"],
  ["about:", "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762"],
  ["chrome-extension:", "\u6269\u5C55\u9875\u9762"],
  ["moz-extension:", "\u6269\u5C55\u9875\u9762"],
  ["devtools:", "\u5F00\u53D1\u8005\u5DE5\u5177"],
  ["view-source:", "\u9875\u9762\u6E90\u4EE3\u7801"],
  ["data:", "\u5185\u5D4C\u6570\u636E\u9875"],
  ["blob:", "\u4E34\u65F6\u9875\u9762"],
  ["filesystem:", "\u53D7\u9650\u9875\u9762"]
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
      }
    );
  });
}
function toCount(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
}
function cleanPageTitle(title) {
  const cleaned = String(title ?? "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  return cleaned.length > 240 ? `${cleaned.slice(0, 239)}\u2026` : cleaned;
}
function parsePageUrl(rawUrl) {
  const raw = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (!raw) {
    return { known: false, attemptable: false, protocol: "", host: "", restrictedLabel: "\u53D7\u9650\u9875\u9762" };
  }
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return { known: true, attemptable: false, protocol: "", host: "", restrictedLabel: "\u53D7\u9650\u9875\u9762" };
  }
  const protocol = parsed.protocol.toLowerCase();
  const attemptable = ATTEMPTABLE_PROTOCOLS.has(protocol);
  const host = protocol === "file:" ? "\u672C\u5730\u6587\u4EF6" : parsed.hostname || "";
  return {
    known: true,
    attemptable,
    protocol,
    host,
    restrictedLabel: RESTRICTED_LABELS.get(protocol) || "\u53D7\u9650\u9875\u9762"
  };
}
function monogramFor(host) {
  const text = String(host || "").trim();
  if (!text) return "\u8BD1";
  if (text === "\u672C\u5730\u6587\u4EF6") return "\u6587";
  const latin = /[A-Za-z0-9]/.exec(text);
  if (latin) return latin[0].toUpperCase();
  return text[0];
}
function sendTabMessage(tabId, message, timeoutMs = PING_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const tabs = globalThis.chrome?.tabs;
    if (!tabs || typeof tabs.sendMessage !== "function") {
      reject(new Error("TABS_UNAVAILABLE"));
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error("TIMEOUT:TAB_MESSAGE"));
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
          settle(reject, new Error(String(lastError.message || "MESSAGE_FAILED")));
          return;
        }
        settle(resolve, response);
      });
    } catch (error) {
      settle(reject, error instanceof Error ? error : new Error("MESSAGE_FAILED"));
    }
  });
}
function normalizePingResponse(response) {
  if (!response || typeof response !== "object" || response.ok === false) return null;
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
    total: toCount(response.total)
  };
}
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
async function pingContentScript(tabId, options = {}) {
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : PING_TIMEOUT_MS;
  const retries = Math.max(1, Number.isInteger(options.retries) ? options.retries : 1);
  const retryDelayMs = Number.isFinite(options.retryDelayMs) ? options.retryDelayMs : PING_RETRY_DELAY_MS;
  let lastError = null;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const response = await sendTabMessage(tabId, { type: MSG.PING }, timeoutMs);
      const info = normalizePingResponse(response);
      if (info) return { ok: true, info };
      lastError = new Error("INVALID_PING_RESPONSE");
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("PING_FAILED");
    }
    if (attempt < retries - 1) await delay(retryDelayMs);
  }
  return { ok: false, error: lastError };
}
async function injectContentScripts(tabId) {
  const scripting = globalThis.chrome?.scripting;
  if (!scripting || typeof scripting.executeScript !== "function") {
    throw new Error("SCRIPTING_UNAVAILABLE");
  }
  if (typeof scripting.insertCSS === "function") {
    try {
      const cssPromise = scripting.insertCSS({ target: { tabId }, files: ["content.css"] });
      await withTimeout(Promise.resolve(cssPromise).catch(() => {
      }), INJECT_TIMEOUT_MS, "INJECT_CSS").catch(() => {
      });
    } catch {
    }
  }
  await withTimeout(
    Promise.resolve(scripting.executeScript({ target: { tabId }, files: ["content.js"] })),
    INJECT_TIMEOUT_MS,
    "INJECT_JS"
  );
  await delay(90);
}
async function queryActiveTab() {
  const tabs = globalThis.chrome?.tabs;
  if (!tabs || typeof tabs.query !== "function") throw new Error("TABS_UNAVAILABLE");
  const list = await withTimeout(
    Promise.resolve(tabs.query({ active: true, currentWindow: true })),
    TAB_QUERY_TIMEOUT_MS,
    "TABS_QUERY"
  );
  return Array.isArray(list) && list.length ? list[0] : null;
}
async function probeActivePage() {
  let tab;
  try {
    tab = await queryActiveTab();
  } catch {
    return {
      state: "unsupported",
      reason: "tab-query",
      tabId: null,
      title: "\u5F53\u524D\u9875\u9762",
      host: "\u672A\u627E\u5230\u6807\u7B7E\u9875",
      monogram: "\xB7",
      info: null,
      injected: false
    };
  }
  if (!tab || typeof tab.id !== "number") {
    return {
      state: "unsupported",
      reason: "no-tab",
      tabId: null,
      title: "\u5F53\u524D\u9875\u9762",
      host: "\u672A\u627E\u5230\u6807\u7B7E\u9875",
      monogram: "\xB7",
      info: null,
      injected: false
    };
  }
  const urlInfo = parsePageUrl(tab.url);
  const title = cleanPageTitle(tab.title) || "\u672A\u547D\u540D\u9875\u9762";
  if (urlInfo.known && !urlInfo.attemptable) {
    return {
      state: "unsupported",
      reason: "restricted",
      tabId: tab.id,
      title,
      host: urlInfo.restrictedLabel,
      monogram: "\xB7",
      info: null,
      injected: false
    };
  }
  const host = urlInfo.attemptable && urlInfo.host || "\u5F53\u524D\u9875\u9762";
  const monogram = monogramFor(host);
  let ping = await pingContentScript(tab.id, { retries: 1 });
  let injected = false;
  if (!ping.ok) {
    try {
      await injectContentScripts(tab.id);
      injected = true;
    } catch {
      injected = false;
    }
    ping = await pingContentScript(tab.id, { retries: PING_RETRIES_AFTER_INJECT });
  }
  if (!ping.ok) {
    return {
      state: "unsupported",
      reason: "inject-failed",
      tabId: tab.id,
      title,
      host,
      monogram,
      info: null,
      injected
    };
  }
  if (!ping.info.ready) {
    ping = await waitForContentReady(tab.id, ping);
  }
  if (!ping.info.supported) {
    return {
      state: "unsupported",
      reason: "excluded",
      tabId: tab.id,
      title,
      host,
      monogram,
      info: ping.info,
      injected
    };
  }
  return {
    state: "ready",
    reason: "",
    tabId: tab.id,
    title,
    host,
    monogram,
    info: ping.info,
    injected
  };
}
async function startPageTranslation(tabId, timeoutMs = ACTION_TIMEOUT_MS) {
  return sendTabMessage(tabId, { type: MSG.START_PAGE }, timeoutMs);
}
async function showPageToolbar(tabId, timeoutMs = ACTION_TIMEOUT_MS) {
  return sendTabMessage(tabId, { type: MSG.SHOW_TOOLBAR }, timeoutMs);
}

// src/popup/index.js
var MAX_QUICK_CHARS = 4e3;
var QUICK_IDLE_TIMEOUT_MS = 45e3;
var CLOSE_DELAY_MS = 750;
var COPY_RESET_MS = 1800;
var COPY_FEEDBACK_MS = 4200;
var LANG_FEEDBACK_MS = 1800;
var LANG_ERROR_MS = 3600;
var ANNOUNCE_DELAY_MS = 30;
var ERROR_FALLBACKS = Object.freeze({
  NOT_CONFIGURED: "\u8FD8\u6CA1\u6709\u5B8C\u6210 AI \u914D\u7F6E\u3002\u8BF7\u6253\u5F00\u8BBE\u7F6E\u8FDE\u63A5\u4F60\u7684 AI \u540E\u518D\u8BD5\u3002",
  HOST_PERMISSION: "\u9700\u8981\u6388\u6743\u8BBF\u95EE\u8BE5 API \u57DF\u540D\u3002\u8BF7\u5230\u8BBE\u7F6E\u9875\u70B9\u51FB\u300C\u6D4B\u8BD5\u5E76\u6388\u6743\u300D\u540E\u91CD\u8BD5\u3002",
  AUTH: "API Key \u65E0\u6548\u6216\u6CA1\u6709\u6743\u9650\uFF0C\u8BF7\u68C0\u67E5\u8BBE\u7F6E\u540E\u91CD\u8BD5\u3002",
  NOT_FOUND: "\u63A5\u53E3\u6216\u6A21\u578B\u4E0D\u5B58\u5728\uFF0C\u8BF7\u68C0\u67E5\u8BBE\u7F6E\u4E2D\u7684 API \u5730\u5740\u4E0E\u6A21\u578B\u540D\u79F0\u3002",
  RATE_LIMIT: "\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\u6216\u989D\u5EA6\u4E0D\u8DB3\uFF08429\uFF09\u3002\u8BF7\u68C0\u67E5\u4F59\u989D\uFF0C\u7A0D\u540E\u518D\u8BD5\u3002",
  SERVER: "\u670D\u52A1\u5546\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
  NETWORK: "\u7F51\u7EDC\u8FDE\u63A5\u5931\u8D25\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC\u3001\u4EE3\u7406\u8BBE\u7F6E\uFF0C\u6216\u786E\u8BA4\u5DF2\u6388\u6743\u8BBF\u95EE\u8BE5 API \u57DF\u540D\u3002",
  TIMEOUT: "\u7B49\u5F85\u54CD\u5E94\u8D85\u65F6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
  BAD_RESPONSE: "\u670D\u52A1\u5546\u8FD4\u56DE\u4E86\u65E0\u6CD5\u89E3\u6790\u7684\u5185\u5BB9\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
  BAD_REQUEST: "\u8BF7\u6C42\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5 API \u5730\u5740\u3001\u6A21\u578B\u540D\u79F0\u4E0E\u8F93\u5165\u540E\u91CD\u8BD5\u3002",
  INVALID_REQUEST: "\u8BF7\u6C42\u5185\u5BB9\u4E0D\u7B26\u5408\u8981\u6C42\uFF0C\u8BF7\u68C0\u67E5\u8F93\u5165\u540E\u91CD\u8BD5\u3002",
  ABORTED: "\u8BF7\u6C42\u5DF2\u53D6\u6D88\uFF0C\u8BF7\u91CD\u8BD5\u3002",
  UNKNOWN: "\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
});
var els = null;
var langChain = Promise.resolve();
function createInitialPageState() {
  return {
    status: "checking",
    reason: "",
    tabId: null,
    title: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u9875\u9762\u2026",
    host: "LinguaAI",
    monogram: "\u2026",
    active: false,
    translating: false,
    toolbarVisible: false,
    done: 0,
    total: 0,
    busy: false,
    busyAction: "",
    success: false,
    successAction: "",
    alert: ""
  };
}
var state = {
  settingsLoaded: false,
  settings: null,
  configured: false,
  isMac: false,
  langSaving: false,
  langToken: 0,
  unsubscribeSettings: null,
  page: createInitialPageState(),
  quick: {
    phase: "idle",
    // idle | loading | done | stopped | error
    text: "",
    error: ""
  },
  request: null,
  requestSeq: 0,
  timers: {
    close: 0,
    copyReset: 0,
    copyFeedback: 0,
    langFeedback: 0,
    announce: 0
  }
};
function getChrome() {
  return globalThis.chrome || null;
}
function detectMac() {
  try {
    const platform = String(navigator.platform || "");
    const agent = String(navigator.userAgent || "");
    return /mac|iphone|ipad|ipod/i.test(platform) || /mac os x/i.test(agent);
  } catch {
    return false;
  }
}
function announce(text) {
  if (!els?.srStatus) return;
  window.clearTimeout(state.timers.announce);
  els.srStatus.textContent = "";
  state.timers.announce = window.setTimeout(() => {
    state.timers.announce = 0;
    if (els?.srStatus) els.srStatus.textContent = text;
  }, ANNOUNCE_DELAY_MS);
}
function scrollIntoViewNearest(element) {
  try {
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  } catch {
  }
}
function setSlotIcon(slot, iconName, spinning = false) {
  if (!slot) return;
  const svg = slot.querySelector("svg");
  const use = slot.querySelector("use");
  if (use) use.setAttribute("href", `#i-${iconName}`);
  if (svg) svg.classList.toggle("is-spinning", Boolean(spinning));
}
function collectElements() {
  const byId = (id) => {
    const element = document.getElementById(id);
    if (!element) throw new Error(`Missing popup element #${id}`);
    return element;
  };
  return {
    body: document.body,
    configPill: byId("config-pill"),
    configPillText: byId("config-pill-text"),
    settingsBtn: byId("settings-btn"),
    setupGuide: byId("setup-guide"),
    guideCta: byId("guide-cta"),
    pageSection: byId("page-section"),
    pageChip: byId("page-chip"),
    pageMonogram: byId("page-monogram"),
    pageTitle: byId("page-title"),
    pageHost: byId("page-host"),
    pageBtn: byId("page-btn"),
    pageBtnIcon: byId("page-btn-icon"),
    pageBtnLabel: byId("page-btn-label"),
    pageBtnTrailing: byId("page-btn-trailing"),
    pageAlert: byId("page-alert"),
    pageAlertText: byId("page-alert-text"),
    pageNoteDefault: byId("page-note-default"),
    pageNoteState: byId("page-note-state"),
    langSelect: byId("target-language"),
    langFeedback: byId("lang-feedback"),
    charCount: byId("char-count"),
    charNow: byId("char-now"),
    quickInput: byId("quick-input"),
    quickNote: byId("quick-note"),
    quickSubmit: byId("quick-submit"),
    quickBtnIcon: byId("quick-btn-icon"),
    quickBtnLabel: byId("quick-btn-label"),
    quickBtnKbd: byId("quick-btn-kbd"),
    resultCard: byId("result-card"),
    resultLang: byId("result-lang"),
    resultState: byId("result-state"),
    resultMd: byId("result-md"),
    resultWait: byId("result-wait"),
    resultWaitText: byId("result-wait-text"),
    copyBtn: byId("copy-btn"),
    copyLabel: byId("copy-label"),
    copyFeedback: byId("copy-feedback"),
    errorCard: byId("error-card"),
    errorMsg: byId("error-msg"),
    retryBtn: byId("retry-btn"),
    srStatus: byId("sr-status")
  };
}
function populateLanguageOptions() {
  const fragment = document.createDocumentFragment();
  for (const language of TARGET_LANGUAGES) {
    const option = document.createElement("option");
    option.value = language.code;
    option.textContent = language.label;
    fragment.appendChild(option);
  }
  els.langSelect.replaceChildren(fragment);
  els.langSelect.value = "zh-CN";
}
function syncLanguageSelect() {
  const code = state.settings?.targetLanguage || "zh-CN";
  const valid = TARGET_LANGUAGES.some((language) => language.code === code) ? code : "zh-CN";
  if (els.langSelect.value !== valid) els.langSelect.value = valid;
}
function renderConfigUI() {
  const configured = state.configured;
  const loaded = state.settingsLoaded;
  els.body.classList.toggle("is-unconfigured", loaded && !configured);
  els.configPill.dataset.state = loaded && configured ? "connected" : "pending";
  els.configPillText.textContent = loaded && configured ? "\u5DF2\u8FDE\u63A5" : "\u5F85\u914D\u7F6E";
  let pillTitle = "AI \u914D\u7F6E\u72B6\u6001";
  if (loaded && configured) {
    pillTitle = "AI \u914D\u7F6E\u5B8C\u6574\uFF0C\u5DF2\u5C31\u7EEA";
  } else if (loaded) {
    const issue = state.settings ? getConfigIssue(state.settings) : "";
    pillTitle = issue ? `\u5F85\u914D\u7F6E\uFF1A${issue}` : "\u8FD8\u5DEE\u4E00\u6B65\uFF1A\u8FDE\u63A5\u4F60\u7684 AI";
  }
  els.configPill.title = pillTitle;
  els.setupGuide.hidden = !(loaded && !configured);
  const language = getTargetLanguage(state.settings?.targetLanguage || "zh-CN");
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
  if (!next || typeof next !== "object") return;
  state.settings = next;
  state.configured = isConfigured(next);
  state.settingsLoaded = true;
  if (!state.langSaving) syncLanguageSelect();
  renderConfigUI();
  renderPageState();
  renderQuickState();
}
function showLangFeedback(text, tone = "neutral", timeoutMs = 0) {
  window.clearTimeout(state.timers.langFeedback);
  state.timers.langFeedback = 0;
  els.langFeedback.textContent = text || "";
  els.langFeedback.dataset.tone = tone;
  els.langFeedback.hidden = !text;
  if (text && timeoutMs > 0) {
    state.timers.langFeedback = window.setTimeout(() => {
      state.timers.langFeedback = 0;
      els.langFeedback.hidden = true;
      els.langFeedback.textContent = "";
    }, timeoutMs);
  }
}
function handleLanguageChange() {
  if (!state.settings) return;
  const desired = els.langSelect.value;
  const token = state.langToken += 1;
  if (desired === state.settings.targetLanguage && !state.langSaving) return;
  state.langSaving = true;
  window.clearTimeout(state.timers.langFeedback);
  state.timers.langFeedback = 0;
  showLangFeedback("", "neutral");
  langChain = langChain.then(async () => {
    if (token !== state.langToken) return;
    const previous = state.settings?.targetLanguage || "zh-CN";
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
        showLangFeedback("\u5DF2\u5207\u6362", "success", LANG_FEEDBACK_MS);
      }
    } catch {
      if (token === state.langToken) {
        const fallback = state.settings?.targetLanguage || previous;
        els.langSelect.value = fallback;
        showLangFeedback("\u5207\u6362\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5", "error", LANG_ERROR_MS);
      }
    }
  }).catch(() => {
  }).finally(() => {
    if (token === state.langToken) state.langSaving = false;
  });
}
function pageUnsupportedDetail(reason) {
  switch (reason) {
    case "excluded":
      return "\u6B64\u7AD9\u70B9\u53EF\u80FD\u5DF2\u5728\u8BBE\u7F6E\u4E2D\u88AB\u6392\u9664\uFF0C\u6216\u9875\u9762\u4E0D\u5141\u8BB8\u6CE8\u5165\u7FFB\u8BD1\u3002";
    case "restricted":
      return "\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762\u3001\u6269\u5C55\u5546\u5E97\u7B49\u53D7\u9650\u7AD9\u70B9\u65E0\u6CD5\u8FD0\u884C\u7FFB\u8BD1\u811A\u672C\u3002";
    case "no-tab":
    case "tab-query":
      return "\u6CA1\u6709\u8BFB\u53D6\u5230\u5F53\u524D\u6807\u7B7E\u9875\uFF0C\u8BF7\u5207\u6362\u9875\u9762\u540E\u91CD\u8BD5\u3002";
    case "probe-failed":
      return "\u65E0\u6CD5\u8BFB\u53D6\u5F53\u524D\u9875\u9762\u4FE1\u606F\uFF0C\u8BF7\u5173\u95ED\u5F39\u7A97\u540E\u91CD\u8BD5\u3002";
    case "inject-failed":
    default:
      return "\u65E0\u6CD5\u5728\u6B64\u9875\u9762\u6CE8\u5165\u7FFB\u8BD1\u811A\u672C\u3002\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\uFF1B\u6D4F\u89C8\u5668\u5185\u7F6E\u9875\u9762\u4E0E\u6269\u5C55\u5546\u5E97\u4E0D\u652F\u6301\u7FFB\u8BD1\u3002";
  }
}
function renderPageState() {
  const page = state.page;
  const configured = state.configured;
  const status = page.status;
  els.pageTitle.textContent = page.title || "\u672A\u547D\u540D\u9875\u9762";
  els.pageTitle.title = page.title || "";
  els.pageHost.textContent = page.host || "\u5F53\u524D\u9875\u9762";
  els.pageMonogram.textContent = page.monogram || "\u8BD1";
  els.pageMonogram.dataset.tone = status === "unsupported" ? "muted" : "jade";
  if (page.alert) {
    els.pageAlertText.textContent = page.alert;
    els.pageAlert.hidden = false;
  } else {
    els.pageAlert.hidden = true;
    els.pageAlertText.textContent = "";
  }
  let chipText = "\u68C0\u67E5\u4E2D";
  let chipTone = "neutral";
  if (status === "unsupported") {
    chipText = "\u4E0D\u652F\u6301";
    chipTone = "muted";
  } else if (status === "ready") {
    if (page.translating) {
      chipText = page.total > 0 ? `\u7FFB\u8BD1\u4E2D ${Math.min(page.done, page.total)}/${page.total}` : "\u7FFB\u8BD1\u4E2D";
      chipTone = "amber";
    } else if (page.active) {
      chipText = "\u5DF2\u5F00\u542F";
      chipTone = "jade";
    } else {
      chipText = "\u53EF\u7FFB\u8BD1";
      chipTone = "jade";
    }
  }
  els.pageChip.textContent = chipText;
  els.pageChip.dataset.tone = chipTone;
  let stateNote = "";
  let showDefaultHint = false;
  if (status === "checking") {
    stateNote = "\u6B63\u5728\u786E\u8BA4\u9875\u9762\u662F\u5426\u53EF\u4EE5\u7FFB\u8BD1\u2026";
  } else if (status === "unsupported") {
    stateNote = pageUnsupportedDetail(page.reason);
  } else if (page.success) {
    stateNote = page.successAction === "toolbar" ? "\u5DE5\u5177\u6761\u5DF2\u663E\u793A\uFF0C\u6B63\u5728\u8FD4\u56DE\u9875\u9762\u2026" : "\u5DF2\u5F00\u59CB\u7FFB\u8BD1\uFF0C\u6B63\u5728\u8FD4\u56DE\u9875\u9762\u2026";
  } else if (!configured) {
    stateNote = "\u8FDE\u63A5 AI \u540E\u5373\u53EF\u7FFB\u8BD1\u6B64\u9875\uFF0C\u4E5F\u53EF\u4EE5\u5212\u8BCD\u7FFB\u8BD1\u3002";
  } else {
    showDefaultHint = true;
  }
  els.pageNoteDefault.hidden = !showDefaultHint;
  if (stateNote) {
    els.pageNoteState.textContent = stateNote;
    els.pageNoteState.hidden = false;
  } else {
    els.pageNoteState.textContent = "";
    els.pageNoteState.hidden = true;
  }
  let icon = "spark";
  let label = "\u7FFB\u8BD1\u6B64\u9875";
  let spinning = false;
  let enabled = false;
  let showKbd = false;
  let successStyle = false;
  if (status === "checking") {
    icon = "spinner";
    spinning = true;
    label = "\u6B63\u5728\u68C0\u67E5\u9875\u9762\u2026";
  } else if (status === "unsupported") {
    icon = "lock";
    label = "\u6B64\u9875\u9762\u4E0D\u652F\u6301\u7FFB\u8BD1";
  } else if (page.success) {
    icon = "check";
    label = page.successAction === "toolbar" ? "\u5DF2\u663E\u793A\u5DE5\u5177\u6761" : "\u5DF2\u5F00\u59CB\u7FFB\u8BD1";
    successStyle = true;
  } else if (page.busy) {
    icon = "spinner";
    spinning = true;
    label = page.busyAction === "toolbar" ? "\u6B63\u5728\u663E\u793A\u5DE5\u5177\u6761\u2026" : "\u6B63\u5728\u5F00\u59CB\u7FFB\u8BD1\u2026";
  } else if (!configured) {
    icon = "key";
    label = "\u8FDE\u63A5 AI \u540E\u7FFB\u8BD1\u6B64\u9875";
  } else if (page.active) {
    icon = "toolbar";
    label = "\u663E\u793A\u7FFB\u8BD1\u5DE5\u5177\u6761";
    enabled = true;
  } else {
    icon = "spark";
    label = "\u7FFB\u8BD1\u6B64\u9875";
    enabled = true;
    showKbd = true;
  }
  const working = status === "checking" || page.busy;
  els.pageBtn.disabled = !enabled;
  els.pageBtn.classList.toggle("is-success", successStyle);
  els.pageBtn.setAttribute("aria-busy", working ? "true" : "false");
  els.pageBtnLabel.textContent = label;
  els.pageBtnTrailing.hidden = !showKbd;
  setSlotIcon(els.pageBtnIcon, icon, spinning);
  els.pageSection.setAttribute("aria-busy", working ? "true" : "false");
}
function applyPageProbe(probe) {
  const info = probe?.info || null;
  state.page = {
    status: probe?.state === "ready" ? "ready" : "unsupported",
    reason: probe?.reason || "",
    tabId: typeof probe?.tabId === "number" ? probe.tabId : null,
    title: probe?.title || "\u672A\u547D\u540D\u9875\u9762",
    host: probe?.host || "\u5F53\u524D\u9875\u9762",
    monogram: probe?.monogram || "\u8BD1",
    active: Boolean(info?.active),
    translating: Boolean(info?.translating),
    toolbarVisible: Boolean(info?.toolbarVisible),
    done: Number.isFinite(info?.done) ? info.done : 0,
    total: Number.isFinite(info?.total) ? info.total : 0,
    busy: false,
    busyAction: "",
    success: false,
    successAction: "",
    alert: ""
  };
  renderPageState();
}
function pageResponseError(response, action) {
  const fallback = action === "toolbar" ? "\u672A\u80FD\u663E\u793A\u9875\u9762\u5DE5\u5177\u6761\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002" : "\u672A\u80FD\u5F00\u59CB\u9875\u9762\u7FFB\u8BD1\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002";
  for (const key of ["error", "message"]) {
    const value = response && typeof response[key] === "string" ? response[key].trim() : "";
    if (value) return value.slice(0, 400);
  }
  return fallback;
}
function describePageActionError(error, action) {
  const verb = action === "toolbar" ? "\u663E\u793A\u5DE5\u5177\u6761" : "\u5F00\u59CB\u7FFB\u8BD1";
  const message = String(error?.message || "");
  if (/^TIMEOUT/i.test(message)) return `\u9875\u9762\u54CD\u5E94\u8D85\u65F6\uFF0C\u672A\u80FD${verb}\u3002\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002`;
  return `\u672A\u80FD${verb}\uFF1A\u9875\u9762\u6CA1\u6709\u54CD\u5E94\u3002\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002`;
}
async function handlePageAction() {
  const page = state.page;
  if (!state.configured || page.status !== "ready" || page.busy || page.success) return;
  if (typeof page.tabId !== "number") return;
  const action = page.active ? "toolbar" : "start";
  page.busy = true;
  page.busyAction = action;
  page.alert = "";
  page.success = false;
  state.timers.close = 0;
  renderPageState();
  try {
    const response = action === "toolbar" ? await showPageToolbar(page.tabId) : await startPageTranslation(page.tabId);
    if (state.page !== page) return;
    page.busy = false;
    page.busyAction = "";
    if (response && response.ok === true) {
      const surfacedToolbar = action === "toolbar" || response.started === false;
      page.success = true;
      page.successAction = surfacedToolbar ? "toolbar" : "start";
      page.active = true;
      if (surfacedToolbar) page.toolbarVisible = true;
      else page.translating = true;
      renderPageState();
      announce(surfacedToolbar ? "\u5DF2\u663E\u793A\u7FFB\u8BD1\u5DE5\u5177\u6761\uFF0C\u6B63\u5728\u8FD4\u56DE\u9875\u9762\u3002" : "\u5DF2\u5F00\u59CB\u7FFB\u8BD1\uFF0C\u6B63\u5728\u8FD4\u56DE\u9875\u9762\u3002");
      window.clearTimeout(state.timers.close);
      state.timers.close = window.setTimeout(() => {
        state.timers.close = 0;
        try {
          window.close();
        } catch {
        }
      }, CLOSE_DELAY_MS);
    } else {
      page.alert = pageResponseError(response, action);
      if (action === "toolbar") {
        page.active = false;
        page.translating = false;
        page.toolbarVisible = false;
      }
      renderPageState();
    }
  } catch (error) {
    if (state.page !== page) return;
    page.busy = false;
    page.busyAction = "";
    page.alert = describePageActionError(error, action);
    renderPageState();
  }
}
function friendlyErrorMessage(message, code) {
  const text = typeof message === "string" ? message.trim() : "";
  if (text) return text.slice(0, 600);
  return ERROR_FALLBACKS[code] || ERROR_FALLBACKS.UNKNOWN;
}
function resetCopyButton() {
  els.copyBtn.classList.remove("is-copied");
  els.copyLabel.textContent = "\u590D\u5236";
  els.copyBtn.setAttribute("aria-label", "\u590D\u5236\u8BD1\u6587");
}
function hideCopyFeedback() {
  window.clearTimeout(state.timers.copyFeedback);
  state.timers.copyFeedback = 0;
  els.copyFeedback.hidden = true;
  els.copyFeedback.textContent = "";
}
function showCopyFeedback(text) {
  window.clearTimeout(state.timers.copyFeedback);
  els.copyFeedback.textContent = text;
  els.copyFeedback.hidden = false;
  state.timers.copyFeedback = window.setTimeout(() => {
    state.timers.copyFeedback = 0;
    els.copyFeedback.hidden = true;
    els.copyFeedback.textContent = "";
  }, COPY_FEEDBACK_MS);
}
function renderQuickState() {
  const value = els.quickInput.value;
  const length = Math.min(value.length, MAX_QUICK_CHARS);
  const hasText = value.trim().length > 0;
  const configured = state.configured;
  const phase = state.quick.phase;
  const loading = phase === "loading";
  els.charNow.textContent = String(length);
  els.charCount.dataset.tone = length >= MAX_QUICK_CHARS ? "full" : length > MAX_QUICK_CHARS - 400 ? "near" : "normal";
  els.quickSubmit.classList.toggle("btn-primary", !loading);
  els.quickSubmit.classList.toggle("btn-stop", loading);
  els.quickSubmit.disabled = loading ? false : !configured || !hasText;
  if (loading) {
    setSlotIcon(els.quickBtnIcon, "stop", false);
    els.quickBtnLabel.textContent = "\u505C\u6B62";
    els.quickBtnKbd.hidden = true;
    els.quickSubmit.setAttribute("aria-label", "\u505C\u6B62\u751F\u6210");
  } else {
    setSlotIcon(els.quickBtnIcon, "spark", false);
    els.quickBtnLabel.textContent = "\u7FFB\u8BD1";
    els.quickBtnKbd.hidden = false;
    els.quickBtnKbd.textContent = state.isMac ? "\u2318 \u21B5" : "Ctrl \u21B5";
    els.quickSubmit.setAttribute("aria-label", configured ? "\u7FFB\u8BD1\u6587\u672C" : "\u8BF7\u5148\u914D\u7F6E AI");
  }
  els.quickSubmit.setAttribute("aria-busy", "false");
  let note = "\u8BD1\u6587\u53EA\u663E\u793A\u5728\u5F53\u524D\u5F39\u7A97\uFF0C\u4E0D\u4F1A\u88AB\u4FDD\u5B58\u3002";
  if (loading) note = "\u6B63\u5728\u63A5\u6536\u8BD1\u6587\uFF0C\u53EF\u968F\u65F6\u505C\u6B62\u3002";
  else if (!configured) note = "\u8FDE\u63A5 AI \u540E\u5373\u53EF\u5F00\u59CB\u7FFB\u8BD1\u3002";
  else if (phase === "error") note = hasText ? "\u53EF\u4FEE\u6539\u6587\u672C\u540E\u91CD\u8BD5\u3002" : "\u8F93\u5165\u6587\u672C\u540E\u5373\u53EF\u91CD\u8BD5\u3002";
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
      if (typeof request.port?.disconnect === "function") request.port.disconnect();
    } catch {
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
  els.errorMsg.textContent = "";
  els.resultCard.hidden = false;
  els.resultWait.hidden = false;
  els.resultWait.dataset.mode = "loading";
  els.resultWaitText.textContent = "\u6B63\u5728\u7FFB\u8BD1";
  els.resultMd.innerHTML = "";
  els.resultMd.classList.remove("is-streaming");
  els.resultMd.setAttribute("aria-busy", "true");
  els.resultMd.scrollTop = 0;
  els.resultState.dataset.tone = "loading";
  els.resultState.textContent = "\u6B63\u5728\u7FFB\u8BD1\u2026";
  els.copyBtn.disabled = true;
  els.resultLang.textContent = getTargetLanguage(state.settings?.targetLanguage || "zh-CN").label;
  scrollIntoViewNearest(els.resultCard);
}
function renderStreamingResult(text) {
  const md = els.resultMd;
  const nearBottom = md.scrollHeight - md.scrollTop - md.clientHeight < 36;
  const value = typeof text === "string" ? text : "";
  els.resultWait.hidden = true;
  md.classList.add("is-streaming");
  md.setAttribute("aria-busy", "true");
  md.innerHTML = renderMarkdown(value);
  const caret = document.createElement("span");
  caret.className = "stream-caret";
  caret.setAttribute("aria-hidden", "true");
  md.appendChild(caret);
  els.copyBtn.disabled = !value.trim();
  els.resultState.dataset.tone = "loading";
  els.resultState.textContent = "\u6B63\u5728\u7FFB\u8BD1\u2026";
  if (nearBottom) md.scrollTop = md.scrollHeight;
}
function finishQuickSuccess(text) {
  const finalText = typeof text === "string" ? text : "";
  if (!finalText.trim()) {
    showQuickError("\u6CA1\u6709\u6536\u5230\u8BD1\u6587\u5185\u5BB9\uFF0C\u8BF7\u91CD\u8BD5\u3002", "");
    return;
  }
  state.quick.phase = "done";
  state.quick.text = finalText;
  state.quick.error = "";
  els.errorCard.hidden = true;
  els.errorMsg.textContent = "";
  els.resultCard.hidden = false;
  els.resultMd.classList.remove("is-streaming");
  els.resultMd.setAttribute("aria-busy", "false");
  els.resultWait.hidden = true;
  els.resultMd.innerHTML = renderMarkdown(finalText);
  els.copyBtn.disabled = false;
  els.resultState.dataset.tone = "success";
  els.resultState.textContent = "\u5DF2\u5B8C\u6210";
  renderQuickState();
}
function finishQuickStopped(partial) {
  const text = typeof partial === "string" ? partial : "";
  state.quick.phase = "stopped";
  state.quick.text = text;
  state.quick.error = "";
  els.errorCard.hidden = true;
  els.errorMsg.textContent = "";
  els.resultCard.hidden = false;
  els.resultMd.classList.remove("is-streaming");
  els.resultMd.setAttribute("aria-busy", "false");
  els.resultState.dataset.tone = "muted";
  els.resultState.textContent = "\u5DF2\u505C\u6B62\u751F\u6210";
  if (text.trim()) {
    els.resultWait.hidden = true;
    els.resultMd.innerHTML = renderMarkdown(text);
    els.copyBtn.disabled = false;
  } else {
    els.resultMd.innerHTML = "";
    els.copyBtn.disabled = true;
    els.resultWait.hidden = false;
    els.resultWait.dataset.mode = "stopped";
    els.resultWaitText.textContent = "\u5DF2\u505C\u6B62\u751F\u6210\uFF0C\u5C1A\u672A\u6536\u5230\u8BD1\u6587\u3002";
  }
  renderQuickState();
}
function showQuickError(message, partialText) {
  const text = typeof partialText === "string" ? partialText : "";
  const safeMessage = String(message || "").trim().slice(0, 600) || ERROR_FALLBACKS.UNKNOWN;
  state.quick.phase = "error";
  state.quick.error = safeMessage;
  state.quick.text = text;
  els.resultMd.classList.remove("is-streaming");
  els.resultMd.setAttribute("aria-busy", "false");
  if (text.trim()) {
    els.resultCard.hidden = false;
    els.resultWait.hidden = true;
    els.resultMd.innerHTML = renderMarkdown(text);
    els.copyBtn.disabled = false;
    els.resultState.dataset.tone = "danger";
    els.resultState.textContent = "\u5DF2\u4E2D\u65AD";
  } else {
    els.resultCard.hidden = true;
    els.resultMd.innerHTML = "";
    els.resultWait.hidden = true;
    els.copyBtn.disabled = true;
    els.resultState.dataset.tone = "muted";
    els.resultState.textContent = "";
  }
  els.errorMsg.textContent = safeMessage;
  els.errorCard.hidden = false;
  renderQuickState();
  scrollIntoViewNearest(els.errorCard);
}
function stopQuickByUser() {
  const request = state.request;
  if (!request || request.finished) {
    if (state.quick.phase === "loading") finishQuickStopped(state.quick.text || "");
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
  retireActiveRequest();
  const requestId = `quick-${Date.now().toString(36)}-${state.requestSeq += 1}`;
  state.quick.phase = "loading";
  state.quick.text = "";
  state.quick.error = "";
  beginResultLoading();
  renderQuickState();
  let port;
  try {
    if (!chromeApi?.runtime || typeof chromeApi.runtime.connect !== "function") {
      throw new Error("RUNTIME_UNAVAILABLE");
    }
    port = chromeApi.runtime.connect({ name: PORT_NAME });
    if (!port || typeof port.postMessage !== "function") throw new Error("PORT_UNAVAILABLE");
  } catch {
    showQuickError("\u65E0\u6CD5\u8FDE\u63A5\u5230\u7FFB\u8BD1\u670D\u52A1\uFF0C\u8BF7\u786E\u8BA4\u6269\u5C55\u5DF2\u6B63\u786E\u52A0\u8F7D\u540E\u91CD\u8BD5\u3002", "");
    return;
  }
  const request = {
    id: requestId,
    port,
    inputText: rawText,
    text: "",
    finished: false,
    cancelled: false,
    timedOut: false,
    timer: 0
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
        `\u7B49\u5F85\u54CD\u5E94\u8D85\u65F6\uFF08${Math.round(QUICK_IDLE_TIMEOUT_MS / 1e3)} \u79D2\uFF09\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216\u670D\u52A1\u5546\u540E\u91CD\u8BD5\u3002`,
        partial
      );
    }, QUICK_IDLE_TIMEOUT_MS);
  };
  const isCurrent = () => state.request === request && !request.finished;
  const handleEvent = (message) => {
    if (!isCurrent()) return;
    if (!message || typeof message !== "object" || message.id !== requestId) return;
    resetIdleTimer();
    const event = message.event;
    if (event === PORT_EVENT.DELTA) {
      if (typeof message.text === "string" && message.text) {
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
      const finalText = typeof message.text === "string" && message.text.trim() ? message.text : request.text;
      finishRequest(request, { disconnect: true });
      finishQuickSuccess(finalText);
      return;
    }
    if (event === PORT_EVENT.ERROR) {
      if (message.code === "ABORTED") {
        finishRequest(request, { disconnect: true });
        finishQuickStopped(request.text);
        return;
      }
      finishRequest(request, { disconnect: true });
      showQuickError(friendlyErrorMessage(message.message, message.code), request.text);
      return;
    }
  };
  try {
    port.onMessage.addListener((message) => {
      try {
        handleEvent(message);
      } catch {
        if (!isCurrent()) return;
        finishRequest(request, { disconnect: true });
        showQuickError("\u5904\u7406\u8BD1\u6587\u65F6\u51FA\u73B0\u5F02\u5E38\uFF0C\u8BF7\u91CD\u8BD5\u3002", request.text);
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
      const detail = String(runtimeError?.message || "");
      const isNoReceiver = /receiving end does not exist|could not establish connection/i.test(detail);
      const errorText = isNoReceiver ? "\u65E0\u6CD5\u8FDE\u63A5\u5230\u7FFB\u8BD1\u670D\u52A1\uFF0C\u8BF7\u786E\u8BA4\u6269\u5C55\u5DF2\u6B63\u786E\u52A0\u8F7D\u540E\u91CD\u8BD5\u3002" : "\u4E0E\u7FFB\u8BD1\u670D\u52A1\u7684\u8FDE\u63A5\u5DF2\u65AD\u5F00\uFF0C\u8BF7\u91CD\u8BD5\u3002";
      showQuickError(errorText, partial);
    });
  } catch {
    finishRequest(request, { disconnect: true });
    showQuickError("\u65E0\u6CD5\u8FDE\u63A5\u5230\u7FFB\u8BD1\u670D\u52A1\uFF0C\u8BF7\u91CD\u8BD5\u3002", "");
    return;
  }
  resetIdleTimer();
  try {
    port.postMessage({ id: requestId, type: TASK.QUICK_TRANSLATE, payload: { text: rawText } });
  } catch {
    if (isCurrent()) {
      finishRequest(request, { disconnect: true });
      showQuickError("\u65E0\u6CD5\u53D1\u9001\u7FFB\u8BD1\u8BF7\u6C42\uFF0C\u8BF7\u91CD\u8BD5\u3002", request.text);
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
  if (event.key !== "Enter" || event.isComposing === true || event.keyCode === 229) return;
  if (!event.ctrlKey && !event.metaKey) return;
  event.preventDefault();
  if (state.quick.phase === "loading") {
    const request = state.request;
    const current = els.quickInput.value.slice(0, MAX_QUICK_CHARS);
    if (request && current === request.inputText) return;
    startQuickTranslation();
    return;
  }
  startQuickTranslation();
}
function handleQuickSubmitClick() {
  if (state.quick.phase === "loading") {
    stopQuickByUser();
    return;
  }
  startQuickTranslation();
}
function handleRetryClick() {
  if (state.quick.phase !== "error" || !state.configured) return;
  if (!els.quickInput.value.trim()) return;
  startQuickTranslation();
}
function selectResultContents() {
  try {
    if (!els.resultMd || typeof document.createRange !== "function") return false;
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
  els.copyBtn.classList.add("is-copied");
  els.copyLabel.textContent = "\u5DF2\u590D\u5236";
  els.copyBtn.setAttribute("aria-label", "\u5DF2\u590D\u5236\u8BD1\u6587");
  announce("\u8BD1\u6587\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F\u3002");
  state.timers.copyReset = window.setTimeout(() => {
    state.timers.copyReset = 0;
    resetCopyButton();
  }, COPY_RESET_MS);
}
async function handleCopyClick() {
  const text = state.quick.text || "";
  if (!text.trim()) return;
  window.clearTimeout(state.timers.copyReset);
  state.timers.copyReset = 0;
  let copied = false;
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      throw new Error("CLIPBOARD_UNAVAILABLE");
    }
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    copied = false;
  }
  if (!copied) {
    const selected = selectResultContents();
    let legacyCopied = false;
    if (selected) {
      try {
        legacyCopied = typeof document.execCommand === "function" && document.execCommand("copy");
      } catch {
        legacyCopied = false;
      }
    }
    if (legacyCopied) {
      copied = true;
    } else {
      showCopyFeedback(
        selected ? "\u590D\u5236\u5931\u8D25\uFF0C\u5DF2\u9009\u4E2D\u8BD1\u6587\uFF0C\u8BF7\u6309 Ctrl/\u2318 + C \u624B\u52A8\u590D\u5236\u3002" : "\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9\u8BD1\u6587\u540E\u590D\u5236\u3002"
      );
      els.copyBtn.classList.remove("is-copied");
      els.copyLabel.textContent = "\u590D\u5236";
      els.copyBtn.setAttribute("aria-label", "\u590D\u5236\u8BD1\u6587");
      return;
    }
  }
  showCopySuccess();
}
async function handleOpenOptions() {
  const chromeApi = getChrome();
  let url = "";
  try {
    url = chromeApi?.runtime?.getURL?.("options/options.html#ai") || "";
  } catch {
    url = "";
  }
  if (!url) return;
  try {
    await chromeApi.tabs.create({ url });
    try {
      window.close();
    } catch {
    }
  } catch {
    try {
      window.open(url, "_blank", "noopener");
    } catch {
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
  if (typeof state.unsubscribeSettings === "function") {
    try {
      state.unsubscribeSettings();
    } catch {
    }
    state.unsubscribeSettings = null;
  }
}
function bindStaticEvents() {
  els.settingsBtn.addEventListener("click", handleOpenOptions);
  els.guideCta.addEventListener("click", handleOpenOptions);
  els.langSelect.addEventListener("change", handleLanguageChange);
  els.pageBtn.addEventListener("click", handlePageAction);
  els.quickInput.addEventListener("input", handleQuickInput);
  els.quickInput.addEventListener("keydown", handleQuickKeydown);
  els.quickSubmit.addEventListener("click", handleQuickSubmitClick);
  els.retryBtn.addEventListener("click", handleRetryClick);
  els.copyBtn.addEventListener("click", handleCopyClick);
  window.addEventListener("pagehide", cleanupOnClose);
  window.addEventListener("beforeunload", cleanupOnClose);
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
    state.unsubscribeSettings = typeof unsubscribe === "function" ? unsubscribe : null;
  } catch {
    state.unsubscribeSettings = null;
  }
  const probePromise = probeActivePage().catch(() => ({
    state: "unsupported",
    reason: "probe-failed",
    tabId: null,
    title: "\u5F53\u524D\u9875\u9762",
    host: "\u53D7\u9650\u9875\u9762",
    monogram: "\xB7",
    info: null,
    injected: false
  }));
  await loadInitialSettings();
  const probe = await probePromise;
  applyPageProbe(probe);
}
init().catch(() => {
  try {
    const fallbackNote = document.getElementById("page-note-state");
    const defaultHint = document.getElementById("page-note-default");
    if (fallbackNote && defaultHint) {
      defaultHint.hidden = true;
      fallbackNote.hidden = false;
      fallbackNote.textContent = "\u5F39\u7A97\u521D\u59CB\u5316\u9047\u5230\u95EE\u9898\uFF0C\u8BF7\u5173\u95ED\u540E\u91CD\u65B0\u6253\u5F00\uFF1B\u82E5\u4ECD\u5931\u8D25\uFF0C\u8BF7\u5230\u8BBE\u7F6E\u9875\u68C0\u67E5\u3002";
    }
  } catch {
  }
});
