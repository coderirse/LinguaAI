/** Shared message / port names. Keep in sync with src/background/runner.js. */

export const PORT_NAME = 'linguaai:ai';

export const PORT_EVENT = Object.freeze({
  OPEN: 'open',
  DELTA: 'delta',
  DONE: 'done',
  ERROR: 'error',
});

export const TASK = Object.freeze({
  TRANSLATE_SELECTION: 'translate-selection',
  CHAT: 'chat',
  QUICK_TRANSLATE: 'quick-translate',
  PAGE_BATCH: 'page-batch',
  TEST_CONNECTION: 'test-connection',
});

export const MSG = Object.freeze({
  PING: 'linguaai:ping',
  START_PAGE: 'linguaai:start-page',
  SHOW_TOOLBAR: 'linguaai:show-toolbar',
  TRANSLATE_SELECTION: 'linguaai:translate-selection',
  GET_PUBLIC_SETTINGS: 'linguaai:get-public-settings',
  SETTINGS_UPDATED: 'linguaai:settings-updated',
  OPEN_OPTIONS: 'linguaai:open-options',
});

export const CONTEXT_MENU_IDS = Object.freeze({
  PAGE: 'linguaai-translate-page',
  SELECTION: 'linguaai-translate-selection',
});

export const COMMANDS = Object.freeze({
  PAGE: 'translate-page',
  SELECTION: 'translate-selection',
});

/** chrome.storage.local key used by the background translation cache. */
export const CACHE_KEY = 'linguaai:cache:v1';

/** Runtime error codes returned on port error events. */
export const ERROR_CODES = Object.freeze({
  NOT_CONFIGURED: 'NOT_CONFIGURED',
  HOST_PERMISSION: 'HOST_PERMISSION',
  AUTH: 'AUTH',
  NOT_FOUND: 'NOT_FOUND',
  RATE_LIMIT: 'RATE_LIMIT',
  SERVER: 'SERVER',
  NETWORK: 'NETWORK',
  ABORTED: 'ABORTED',
  BAD_RESPONSE: 'BAD_RESPONSE',
  BAD_REQUEST: 'BAD_REQUEST',
  INVALID_REQUEST: 'INVALID_REQUEST',
  TIMEOUT: 'TIMEOUT',
  UNKNOWN: 'UNKNOWN',
});
