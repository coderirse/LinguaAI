/**
 * Shadow-DOM overlay for the floating launcher, selection pill, page toolbar and toasts.
 */

import { brandMark, icon } from './icons.js';
import { SHADOW_STYLES } from './shadowStyles.js';
import { clamp, createToast, escapeHtml } from './util.js';

const MODE_LABELS = [
  ['bilingual', '双语'],
  ['translation', '译文'],
  ['original', '原文'],
];

function toolbarMarkup(view) {
  const status = view.status || 'running';
  const total = Number(view.total || 0);
  const done = Number(view.done || 0);
  const failed = Number(view.failed || 0);
  const completed = done + failed;
  const progress = total > 0 ? Math.round((completed / total) * 100) : status === 'running' ? 12 : 0;
  const mode = view.mode || 'bilingual';
  const error = view.error || '';
  const showAlert = Boolean(error);
  const toneError = Boolean(error) || (status === 'done' && done === 0 && failed > 0);

  let statusText = '';
  if (status === 'running') {
    statusText = total ? `正在翻译 ${completed} / ${total}` : '正在准备…';
  } else if (status === 'stopped') {
    statusText = `已停止 · 已完成 ${completed} / ${total}`;
  } else if (status === 'done') {
    if (failed > 0 && done === 0) statusText = '翻译未完成';
    else if (failed > 0) statusText = `已翻译 ${done} 段 · ${failed} 段失败`;
    else statusText = `已翻译 ${done} 段`;
    if (view.truncated) statusText += ' · 长文已截取';
  }

  const modeButtons = MODE_LABELS.map(
    ([value, label]) =>
      `<button type="button" data-action="mode" data-mode="${value}" aria-pressed="${mode === value}">${label}</button>`,
  ).join('');

  let actions = '';
  if (status === 'running') {
    actions += `<button type="button" class="tb-btn" data-action="stop" title="停止翻译并保留已完成段落">${icon('stop', 12)}<span>停止</span></button>`;
  } else if (status === 'stopped') {
    actions += `<button type="button" class="tb-btn tb-btn--primary" data-action="retry">${icon('retry', 14)}<span>继续翻译</span></button>`;
    actions += `<button type="button" class="icon-btn" data-action="clear" title="移除译文并还原页面" aria-label="移除译文并还原页面">${icon('trash', 16)}</button>`;
  } else if (status === 'done') {
    if (failed > 0) {
      actions += `<button type="button" class="tb-btn tb-btn--primary" data-action="retry" title="只重试未完成的段落">${icon('retry', 14)}<span>重试失败</span></button>`;
    }
    if (done > 0) {
      actions += `<button type="button" class="icon-btn" data-action="restart" title="重新翻译整页" aria-label="重新翻译整页">${icon('retry', 16)}</button>`;
      actions += `<button type="button" class="icon-btn" data-action="clear" title="移除译文并还原页面" aria-label="移除译文并还原页面">${icon('trash', 16)}</button>`;
    }
  }
  actions += `<button type="button" class="icon-btn" data-action="close" title="收起工具条（保留译文）" aria-label="收起工具条">${icon('close', 17)}</button>`;

  const alertHtml = showAlert
    ? `<div class="toolbar__alert" role="alert"><span class="toolbar__alert-text">${icon('alert', 14)} ${escapeHtml(error)}</span><button type="button" class="tb-btn" data-action="settings">${icon('settings', 13)}<span>去设置</span></button></div>`
    : '';

  return `
    <div class="toolbar__row">
      <span class="toolbar__brand">${brandMark(23)}<span>LinguaAI</span></span>
      <span class="toolbar__divider" aria-hidden="true"></span>
      <div class="seg" role="group" aria-label="显示模式">${modeButtons}</div>
      <span class="toolbar__status ${toneError ? 'is-error' : ''} ${status === 'running' ? 'is-running' : ''}" title="${escapeHtml(statusText)}">${escapeHtml(statusText)}</span>
      <div class="toolbar__actions">${actions}</div>
    </div>
    ${alertHtml}
    <div class="toolbar__progress" role="progressbar" aria-label="翻译进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><div class="toolbar__bar" style="width:${progress}%"></div></div>
  `;
}

/**
 * @param {{onLaunch?:Function, onToolbarAction?:(action:string, mode:string)=>void, onPillClick?:Function}} handlers
 */
export function createOverlay({ onLaunch, onToolbarAction, onPillClick } = {}) {
  const host = document.createElement('linguaai-overlay');
  host.setAttribute('data-linguaai-ui', 'overlay');
  host.style.cssText =
    'all: initial !important; position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 2147483646 !important; pointer-events: none !important; display: block !important;';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = SHADOW_STYLES;
  shadow.appendChild(style);

  const toast = createToast(shadow);

  // Launcher
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'launcher';
  launcher.hidden = true;
  launcher.setAttribute('aria-label', '用 LinguaAI 翻译当前页面');
  launcher.title = 'LinguaAI · 翻译本页（Alt+Shift+T）';
  launcher.innerHTML = `<span class="launcher__mark">${brandMark(27)}</span><span class="launcher__label">翻译本页</span>`;
  launcher.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    onLaunch?.();
  });
  shadow.appendChild(launcher);

  // Selection pill
  const pill = document.createElement('button');
  pill.type = 'button';
  pill.className = 'pill';
  pill.hidden = true;
  pill.setAttribute('aria-label', '用 LinguaAI 翻译选中的文字');
  pill.title = '翻译选中文字';
  pill.innerHTML = `<span class="pill__mark">${brandMark(18)}</span><span class="pill__text">译</span>`;
  pill.addEventListener('mousedown', (event) => event.preventDefault());
  pill.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    onPillClick?.();
  });
  shadow.appendChild(pill);

  // Toolbar
  const toolbar = document.createElement('section');
  toolbar.className = 'toolbar';
  toolbar.hidden = true;
  toolbar.setAttribute('role', 'region');
  toolbar.setAttribute('aria-label', 'LinguaAI 页面翻译工具条');
  toolbar.addEventListener('click', (event) => {
    const target = event.target?.closest?.('[data-action]');
    if (!target || target.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    onToolbarAction?.(target.dataset.action || '', target.dataset.mode || '');
  });
  shadow.appendChild(toolbar);

  // Keep page handlers (links, drag, shortcuts) from reacting to clicks in our UI.
  for (const type of ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'click', 'dblclick', 'contextmenu', 'touchstart', 'touchend']) {
    host.addEventListener(type, (event) => event.stopPropagation());
  }

  document.documentElement.appendChild(host);

  let pillVisible = false;
  let currentView = null;

  return {
    host,
    toast,

    isLauncherVisible() {
      return !launcher.hidden;
    },

    showLauncher() {
      launcher.hidden = false;
    },
    hideLauncher() {
      launcher.hidden = true;
    },

    showPill(left, top) {
      const maxLeft = window.innerWidth - 76;
      const maxTop = window.innerHeight - 44;
      const x = clamp(left, 8, maxLeft);
      const y = clamp(top, 8, maxTop);
      pill.style.left = `${Math.round(x)}px`;
      pill.style.top = `${Math.round(y)}px`;
      pill.hidden = false;
      pillVisible = true;
    },
    hidePill() {
      pill.hidden = true;
      pillVisible = false;
    },
    isPillVisible() {
      return pillVisible;
    },

    showToolbar(view) {
      currentView = { ...view, visible: true };
      toolbar.innerHTML = toolbarMarkup(currentView);
      toolbar.classList.toggle('is-error', Boolean(currentView.error) || (currentView.status === 'done' && (currentView.done || 0) === 0 && (currentView.failed || 0) > 0));
      toolbar.classList.toggle('is-stopped', currentView.status === 'stopped');
      toolbar.hidden = false;
    },
    hideToolbar() {
      toolbar.hidden = true;
      currentView = null;
    },
    getToolbarView() {
      return currentView;
    },

    destroy() {
      host.remove();
    },
  };
}
