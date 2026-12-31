/**
 * LinguaAI content script: wires together page translation, selection panel,
 * overlay UI, background messaging and settings updates.
 */

import { MSG } from '../shared/messages.js';
import { createOverlay } from './overlay.js';
import { createPanel } from './panel.js';
import { readSelection } from './selection.js';
import { createPageTranslation, extractPageUnits } from './page.js';
import { isOurUiEvent } from './util.js';

const FALLBACK_SETTINGS = {
  configured: false,
  provider: 'openai',
  providerLabel: 'AI 服务',
  targetLanguage: 'zh-CN',
  targetLanguageLabel: '简体中文',
  style: 'natural',
  selection: { trigger: 'button', includeContext: true },
  page: { showLauncher: true, renderStyle: 'border', defaultMode: 'bilingual' },
  excludedSites: [],
  cacheEnabled: true,
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizePublic(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  return {
    ...FALLBACK_SETTINGS,
    ...input,
    selection: { ...FALLBACK_SETTINGS.selection, ...(input.selection || {}) },
    page: { ...FALLBACK_SETTINGS.page, ...(input.page || {}) },
    excludedSites: Array.isArray(input.excludedSites) ? input.excludedSites : [],
  };
}

function matchesExcluded(hostname, sites) {
  const host = String(hostname || '').toLowerCase().replace(/\.$/, '');
  if (!host) return false;
  return (sites || []).some((site) => {
    const pattern = String(site).trim().toLowerCase().replace(/^\*\./, '').replace(/^\.+/, '');
    return Boolean(pattern) && (host === pattern || host.endsWith(`.${pattern}`));
  });
}

function init() {
  const state = {
    ready: false,
    settings: { ...FALLBACK_SETTINGS },
    excluded: false,
    session: null,
    pendingSelection: null,
    selectionTimer: null,
    panelOpenMode: null,
  };

  let overlay;
  let panel;

  function openOptions(section = 'ai') {
    try {
      chrome.runtime.sendMessage({ type: MSG.OPEN_OPTIONS, section }).catch(() => {});
    } catch {
      // background may be unavailable during an extension reload
    }
  }

  function launcherHiddenForLanguage() {
    const targetBase = String(state.settings.targetLanguage || 'zh-CN').toLowerCase().split('-')[0];
    const pageBase = String(document.documentElement.lang || '').toLowerCase().split('-')[0];
    return Boolean(pageBase && pageBase === targetBase);
  }

  function sessionActive() {
    return Boolean(state.session && state.session.snapshot().status !== 'destroyed');
  }

  function refreshLauncher() {
    const snap = state.session?.snapshot();
    const toolbarVisible = Boolean(sessionActive() && snap?.toolbarVisible);
    const setupOpen = panel?.isOpen() && panel.isSetup();
    const shouldShow =
      state.ready &&
      !state.excluded &&
      state.settings.page.showLauncher &&
      !toolbarVisible &&
      !setupOpen &&
      !launcherHiddenForLanguage();
    if (shouldShow) overlay.showLauncher();
    else overlay.hideLauncher();
  }

  function hidePill() {
    overlay?.hidePill();
  }

  function discardSession() {
    const session = state.session;
    state.session = null;
    if (session) {
      try {
        session.destroy();
      } catch {
        // ignore cleanup errors on detached DOM
      }
    }
    overlay.hideToolbar();
    refreshLauncher();
  }

  // ------------------------------------------------------------------
  // Page translation
  // ------------------------------------------------------------------
  function handleSessionUpdate(snapshot) {
    if (!snapshot || snapshot.status === 'destroyed') return;
    if (snapshot.toolbarVisible) {
      overlay.hideLauncher();
      overlay.showToolbar(snapshot);
    } else {
      overlay.hideToolbar();
      refreshLauncher();
    }
  }

  async function startPageTranslation() {
    if (state.excluded) {
      overlay.toast.show('当前站点已在排除列表中，可在设置中调整。');
      return { ok: false, error: '当前站点已在排除列表中。', code: 'EXCLUDED' };
    }
    if (state.session) {
      if (state.session.isStale()) {
        discardSession();
      } else {
        hidePill();
        state.session.showToolbar();
        return { ok: true, started: false };
      }
    }
    if (!state.settings.configured) {
      openSetupPanel(null);
      return { ok: false, error: '请先连接你的 AI。', code: 'NOT_CONFIGURED', setup: true };
    }
    hidePill();
    let units;
    try {
      units = extractPageUnits({ targetLanguage: state.settings.targetLanguage });
    } catch {
      overlay.toast.show('读取页面正文时出错了，请刷新页面后重试。');
      return { ok: false, error: '读取页面正文时出错了，请刷新页面后重试。', code: 'EXTRACT_FAILED' };
    }
    if (!units.length) {
      overlay.toast.show('没有找到可翻译的正文内容。');
      return { ok: false, error: '没有找到可翻译的正文内容。', code: 'NO_CONTENT' };
    }
    const session = createPageTranslation({
      units,
      settings: state.settings,
      pageTitle: document.title,
      onUpdate: handleSessionUpdate,
    });
    state.session = session;
    if (session.snapshot().truncated) {
      overlay.toast.show('页面较长，本次先翻译前部内容（约 12 万字符上限）。', 3400);
    }
    session.start();
    return { ok: true, started: true };
  }

  function showExistingToolbar() {
    if (!state.session) {
      return { ok: false, error: '当前页面还没有翻译内容。' };
    }
    if (state.session.isStale()) {
      discardSession();
      return { ok: false, error: '页面内容已更新，请重新点击翻译。' };
    }
    state.session.showToolbar();
    return { ok: true };
  }

  function handleToolbarAction(action, mode) {
    if (panel.isOpen()) panel.close();
    if (action === 'settings') {
      openOptions('ai');
      return;
    }
    const session = state.session;
    if (!session) return;
    if (action === 'mode') session.setMode(mode);
    else if (action === 'stop') session.stop();
    else if (action === 'retry') session.retryUnfinished();
    else if (action === 'restart') session.restart({ fresh: true });
    else if (action === 'clear') discardSession();
    else if (action === 'close') session.hideToolbar();
  }

  async function handleLaunchClick() {
    if (panel.isOpen()) panel.close();
    if (state.excluded) {
      overlay.toast.show('当前站点已在排除列表中，可在设置中调整。');
      return;
    }
    if (!state.ready) return;
    if (state.session && !state.session.isStale()) {
      hidePill();
      state.session.showToolbar();
      return;
    }
    if (state.session?.isStale()) discardSession();
    if (!state.settings.configured) {
      openSetupPanel(null);
      return;
    }
    await startPageTranslation();
  }

  // ------------------------------------------------------------------
  // Selection
  // ------------------------------------------------------------------
  function openSetupPanel(anchorRect) {
    hidePill();
    state.panelOpenMode = 'setup';
    overlay.hideLauncher();
    panel.open({ configured: false, anchorRect: anchorRect || null });
  }

  function openSelectionPanel(info) {
    if (info.tooLong) {
      overlay.toast.show('选中内容过长（超过 12000 字符）。请分段选择，或直接使用整页翻译。', 3200);
      return;
    }
    hidePill();
    if (!state.settings.configured) {
      openSetupPanel(info.rect);
      return;
    }
    if (panel.isOpen()) panel.close();
    const includeContext = state.settings.selection.includeContext !== false;
    state.panelOpenMode = 'selection';
    panel.open({
      configured: true,
      text: info.text,
      kind: info.kind,
      context: {
        title: info.context?.title || document.title || '',
        sentence: includeContext ? info.context?.sentence || '' : '',
        site: info.context?.site || location.hostname || '',
      },
      anchorRect: info.rect,
      targetLabel: state.settings.targetLanguageLabel || '简体中文',
    });
  }

  function handlePillClick() {
    const info = state.pendingSelection;
    overlay.hidePill();
    if (!info) return;
    openSelectionPanel(info);
  }

  function placePill(info) {
    const rect = info.pillRect;
    let left = rect.right + 8;
    let top = rect.bottom + 8;
    if (left + 78 > window.innerWidth - 8) left = window.innerWidth - 78 - 8;
    if (top + 40 > window.innerHeight - 8) {
      top = rect.top - 42 >= 8 ? rect.top - 42 : window.innerHeight - 44;
    }
    overlay.showPill(left, top);
  }

  function evaluateSelection() {
    if (state.excluded || !state.ready) {
      hidePill();
      return;
    }
    if (panel.isOpen()) {
      hidePill();
      return;
    }
    const trigger = state.settings.selection.trigger;
    if (trigger === 'manual') {
      hidePill();
      return;
    }
    const includeContext = state.settings.selection.includeContext !== false;
    const info = readSelection({ includeContext });
    if (!info) {
      state.pendingSelection = null;
      hidePill();
      return;
    }
    state.pendingSelection = info;
    if (trigger === 'auto' && state.settings.configured && !info.tooLong) {
      hidePill();
      openSelectionPanel(info);
      return;
    }
    placePill(info);
  }

  function scheduleSelectionCheck() {
    if (state.selectionTimer) clearTimeout(state.selectionTimer);
    if (state.excluded || !state.ready) {
      hidePill();
      return;
    }
    if (state.settings.selection.trigger === 'manual') {
      hidePill();
      return;
    }
    const delay = state.settings.selection.trigger === 'auto' ? 90 : 20;
    state.selectionTimer = setTimeout(() => {
      state.selectionTimer = null;
      evaluateSelection();
    }, delay);
  }

  async function translateSelectionByCommand() {
    if (!state.ready) await loadSettings();
    if (state.excluded) {
      overlay.toast.show('当前站点已在排除列表中，可在设置中调整。');
      return { ok: false, error: '当前站点已在排除列表中。', code: 'EXCLUDED' };
    }
    if (panel.isOpen()) panel.close();
    const includeContext = state.settings.selection.includeContext !== false;
    const info = readSelection({ includeContext });
    if (!info) {
      overlay.toast.show('请先选中要翻译的文字。');
      return { ok: false, error: '请先选中要翻译的文字。', code: 'NO_SELECTION' };
    }
    state.pendingSelection = info;
    openSelectionPanel(info);
    return { ok: true };
  }

  // ------------------------------------------------------------------
  // Settings sync
  // ------------------------------------------------------------------
  async function fetchPublicSettings() {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await chrome.runtime.sendMessage({ type: MSG.GET_PUBLIC_SETTINGS });
        if (response?.ok && response.settings) return normalizePublic(response.settings);
      } catch {
        // background may still be starting; retry once
      }
      if (attempt === 0) await sleep(220);
    }
    return null;
  }

  function sceneSettingsChanged() {
    state.excluded = matchesExcluded(location.hostname, state.settings.excludedSites);
    if (state.excluded) {
      hidePill();
      state.pendingSelection = null;
      if (state.selectionTimer) {
        clearTimeout(state.selectionTimer);
        state.selectionTimer = null;
      }
      if (state.session) discardSession();
      overlay.hideLauncher();
      if (panel.isOpen()) panel.close();
      return;
    }
    if (state.session) state.session.setStyle(state.settings.page.renderStyle);
    refreshLauncher();
  }

  function applySettings(raw) {
    if (!raw || typeof raw !== 'object') return;
    state.settings = normalizePublic(raw);
    sceneSettingsChanged();
  }

  async function loadSettings() {
    const settings = await fetchPublicSettings();
    state.ready = true;
    if (settings) applySettings(settings);
    else {
      state.excluded = false;
      refreshLauncher();
    }
  }

  async function refreshSettingsFromBackground() {
    const settings = await fetchPublicSettings();
    if (settings) applySettings(settings);
  }

  // ------------------------------------------------------------------
  // UI bootstrap
  // ------------------------------------------------------------------
  overlay = createOverlay({
    onLaunch: handleLaunchClick,
    onToolbarAction: handleToolbarAction,
    onPillClick: handlePillClick,
  });

  panel = createPanel({
    onOpenSettings: () => openOptions('ai'),
    onToast: (message) => overlay.toast.show(message),
    onClose: () => {
      state.panelOpenMode = null;
      refreshLauncher();
    },
  });

  // Selection events (capture phase so page stopPropagation doesn't hide the pill).
  document.addEventListener(
    'mouseup',
    (event) => {
      if (event.button !== 0 || isOurUiEvent(event)) return;
      scheduleSelectionCheck();
    },
    true,
  );
  // Fallback for selection paths that don't produce a usable mouseup (keyboard
  // selection, some drag implementations, assistive tools). Debounced so the
  // pill/panel only appears after the selection has settled.
  let selectionDebounce = null;
  document.addEventListener('selectionchange', () => {
    if (selectionDebounce) clearTimeout(selectionDebounce);
    selectionDebounce = setTimeout(() => {
      selectionDebounce = null;
      if (panel.isOpen()) return;
      if (!state.ready || state.excluded) return;
      if (state.settings.selection.trigger === 'manual') return;
      scheduleSelectionCheck();
    }, 240);
  });
  document.addEventListener(
    'keyup',
    (event) => {
      if (isOurUiEvent(event)) return;
      if (event.key === 'Shift' || event.shiftKey) scheduleSelectionCheck();
    },
    true,
  );
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (isOurUiEvent(event)) return;
      if (overlay.isPillVisible()) hidePill();
    },
    true,
  );
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || isOurUiEvent(event)) return;
      if (overlay.isPillVisible()) hidePill();
      if (panel.isOpen()) panel.close();
    },
    true,
  );
  document.addEventListener(
    'click',
    (event) => {
      const retry = event.target?.closest?.('[data-linguaai-retry]');
      if (!retry) return;
      event.preventDefault();
      event.stopPropagation();
      if (!state.session) return;
      state.session.retrySegment(retry.getAttribute('data-linguaai-retry'));
    },
    true,
  );
  window.addEventListener(
    'scroll',
    () => {
      if (overlay.isPillVisible()) hidePill();
    },
    true,
  );
  window.addEventListener('resize', () => hidePill());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.ready) refreshSettingsFromBackground();
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;
    if (message.type === MSG.PING) {
      const snap = state.session?.snapshot();
      const active = Boolean(sessionActive() && snap);
      sendResponse({
        ok: true,
        active,
        translating: Boolean(active && snap?.status === 'running'),
        done: snap?.done || 0,
        total: snap?.total || 0,
        toolbarVisible: Boolean(active && snap?.toolbarVisible),
        supported: !state.excluded,
        excluded: state.excluded,
        configured: state.settings.configured,
        ready: state.ready,
      });
      return false;
    }
    if (message.type === MSG.START_PAGE) {
      startPageTranslation()
        .then((result) => sendResponse(result))
        .catch((error) =>
          sendResponse({ ok: false, error: error?.message || '开始翻译失败，请重试。', code: error?.code || 'UNKNOWN' }),
        );
      return true;
    }
    if (message.type === MSG.SHOW_TOOLBAR) {
      sendResponse(showExistingToolbar());
      return false;
    }
    if (message.type === MSG.TRANSLATE_SELECTION) {
      translateSelectionByCommand()
        .then((result) => sendResponse(result))
        .catch((error) =>
          sendResponse({ ok: false, error: error?.message || '无法翻译选中文本。', code: error?.code || 'UNKNOWN' }),
        );
      return true;
    }
    if (message.type === MSG.SETTINGS_UPDATED) {
      applySettings(message.settings);
      return false;
    }
    return false;
  });

  loadSettings().catch(() => {
    state.ready = true;
    refreshLauncher();
  });
}

// Guard against double injection (manifest content script + scripting.executeScript).
if (!globalThis.__LINGUAAI_CONTENT_LOADED__) {
  globalThis.__LINGUAAI_CONTENT_LOADED__ = true;
  try {
    if (chrome?.runtime?.id) init();
  } catch {
    // Extension context was invalidated (for example after an extension reload).
  }
}
