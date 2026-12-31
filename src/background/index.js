/**
 * LinguaAI background service worker.
 * Owns API credentials, port RPC, streaming, context menus, commands and injection.
 */

import {
  CACHE_KEY,
  COMMANDS,
  CONTEXT_MENU_IDS,
  MSG,
  PORT_EVENT,
  PORT_NAME,
} from '../shared/messages.js';
import {
  getPublicSettings,
  getSettings,
  normalizeSettings,
} from '../shared/settings.js';
import { resetMemoryCache } from './cache.js';
import { toLinguaError } from './errors.js';
import { runTask } from './runner.js';

const OPTION_SECTIONS = new Set(['ai', 'preferences', 'selection', 'privacy', 'help']);
const DEFAULT_ACTION_TITLE = 'LinguaAI · 语境翻译';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function openOptions(section = 'ai') {
  const safe = OPTION_SECTIONS.has(section) ? section : 'ai';
  await chrome.tabs.create({ url: chrome.runtime.getURL(`options/options.html#${safe}`) });
}

// ---------------------------------------------------------------------------
// Context menus and commands
// ---------------------------------------------------------------------------

async function ensureContextMenus() {
  await new Promise((resolve) => {
    try {
      chrome.contextMenus.removeAll(() => resolve());
    } catch {
      resolve();
    }
  });
  try {
    chrome.contextMenus.create({
      id: CONTEXT_MENU_IDS.PAGE,
      title: '用 LinguaAI 翻译整页（双语对照）',
      contexts: ['page'],
    });
    chrome.contextMenus.create({
      id: CONTEXT_MENU_IDS.SELECTION,
      title: '用 LinguaAI 翻译选中文本',
      contexts: ['selection'],
    });
  } catch {
    // Duplicate IDs or unsupported context: nothing fatal.
  }
}

chrome.runtime.onInstalled.addListener((details) => {
  ensureContextMenus();
  if (details.reason === 'install') {
    openOptions('ai').catch(() => {});
  }
});

chrome.runtime.onStartup.addListener(() => {
  ensureContextMenus();
});

function isTranslatableUrl(url) {
  return /^(https?|file):\/\//i.test(String(url || ''));
}

async function notifyTabError(tabId, message) {
  if (!tabId) return;
  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: '#B54535' });
    await chrome.action.setBadgeText({ tabId, text: '!' });
    await chrome.action.setTitle({ tabId, title: `LinguaAI：${message || '当前页面无法使用'}` });
    setTimeout(() => {
      chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
      chrome.action.setTitle({ tabId, title: DEFAULT_ACTION_TITLE }).catch(() => {});
    }, 4500);
  } catch {
    // Badge feedback is best-effort.
  }
}

/**
 * Send a message to the tab's content script, injecting it first when the tab
 * predates the extension (or the content script was otherwise not present).
 */
async function sendToTabWithInjection(tab, message) {
  if (!tab?.id) return { ok: false, injectionFailed: true, error: '找不到当前标签页。' };
  if (tab.url && !isTranslatableUrl(tab.url)) {
    return {
      ok: false,
      injectionFailed: true,
      error: '当前页面不支持翻译（浏览器内置页面、扩展商店等无法注入脚本）。',
    };
  }
  try {
    return await chrome.tabs.sendMessage(tab.id, message);
  } catch {
    try {
      await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['content.css'] }).catch(() => {});
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
      await sleep(80);
      return await chrome.tabs.sendMessage(tab.id, message);
    } catch {
      return {
        ok: false,
        injectionFailed: true,
        error: '当前页面暂时无法翻译。请刷新页面后重试；浏览器内置页面与扩展商店不支持注入。',
      };
    }
  }
}

async function getTargetTab(tabHint) {
  if (tabHint?.id) return tabHint;
  const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return tabs[0] || null;
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const targetTab = await getTargetTab(tab);
  let message = null;
  if (info.menuItemId === CONTEXT_MENU_IDS.PAGE) message = { type: MSG.START_PAGE };
  else if (info.menuItemId === CONTEXT_MENU_IDS.SELECTION) message = { type: MSG.TRANSLATE_SELECTION };
  if (!message) return;
  const response = await sendToTabWithInjection(targetTab, message);
  if (response?.injectionFailed) notifyTabError(targetTab?.id, response.error);
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  let message = null;
  if (command === COMMANDS.PAGE) message = { type: MSG.START_PAGE };
  else if (command === COMMANDS.SELECTION) message = { type: MSG.TRANSLATE_SELECTION };
  if (!message) return;
  const targetTab = await getTargetTab(tab);
  if (!targetTab) return;
  const response = await sendToTabWithInjection(targetTab, message);
  if (response?.injectionFailed) notifyTabError(targetTab.id, response.error);
});

// ---------------------------------------------------------------------------
// Runtime messages (content script / popup -> background)
// ---------------------------------------------------------------------------

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== 'object') return false;

  if (message.type === MSG.GET_PUBLIC_SETTINGS) {
    (async () => {
      try {
        const settings = await getSettings();
        sendResponse({ ok: true, settings: getPublicSettings(settings) });
      } catch {
        sendResponse({ ok: false, error: '读取设置失败，请重新打开设置页。' });
      }
    })();
    return true;
  }

  if (message.type === MSG.OPEN_OPTIONS) {
    openOptions(message.section)
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false, error: '无法打开设置页。' }));
    return true;
  }

  return false;
});

// ---------------------------------------------------------------------------
// Settings / cache change broadcasts
// ---------------------------------------------------------------------------

async function broadcastToTabs(message) {
  try {
    const tabs = await chrome.tabs.query({});
    await Promise.allSettled(
      tabs.filter((tab) => tab.id != null).map((tab) => chrome.tabs.sendMessage(tab.id, message)),
    );
  } catch {
    // no tabs / no receivers
  }
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local') return;
  if (changes[CACHE_KEY] && changes[CACHE_KEY].newValue === undefined) {
    resetMemoryCache();
  }
  if (changes.settings) {
    const next = normalizeSettings(changes.settings.newValue);
    broadcastToTabs({ type: MSG.SETTINGS_UPDATED, settings: getPublicSettings(next) });
  }
});

// ---------------------------------------------------------------------------
// Streaming port RPC
// ---------------------------------------------------------------------------

async function handlePortRequest(port, message, controllers, isExtensionPage) {
  const id = typeof message?.id === 'string' && message.id ? message.id : '';
  if (!id) return;
  const send = (event) => {
    try {
      port.postMessage({ id, ...event });
    } catch {
      // Port was closed by the caller.
    }
  };

  const controller = new AbortController();
  controllers.set(id, controller);
  try {
    const settings = await getSettings();
    await runTask({
      type: message.type,
      payload: message.payload || {},
      settings,
      isExtensionPage,
      signal: controller.signal,
      onEvent: send,
    });
  } catch (error) {
    const friendly = toLinguaError(error);
    if (friendly.code !== 'ABORTED' || !controller.signal.aborted) {
      send({ event: PORT_EVENT.ERROR, message: friendly.message, code: friendly.code });
    }
  } finally {
    controllers.delete(id);
  }
}

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== PORT_NAME) return;
  const controllers = new Map();
  const sender = port.sender || {};
  // Extension pages opened in a tab still carry sender.tab; the trusted signal is
  // the sender URL (content scripts send the http(s) page URL instead).
  const isExtensionPage = String(sender.url || '').startsWith(chrome.runtime.getURL(''));

  port.onMessage.addListener((message) => {
    handlePortRequest(port, message, controllers, isExtensionPage);
  });

  port.onDisconnect.addListener(() => {
    for (const controller of controllers.values()) controller.abort();
    controllers.clear();
  });
});
