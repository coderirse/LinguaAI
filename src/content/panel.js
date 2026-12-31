/**
 * Selection translation / follow-up panel (Shadow DOM).
 * Streams the initial translation, supports contextual quick prompts and free-form chat.
 */

import { TASK } from '../shared/messages.js';
import { renderMarkdown } from '../shared/markdown.js';
import { startPortTask, isAbortError } from './aiClient.js';
import { brandMark, icon } from './icons.js';
import { SHADOW_STYLES } from './shadowStyles.js';
import { clamp, copyText, escapeHtml, isOurUiEvent } from './util.js';

const WORD_CHIPS = ['给个例句', '解释用法', '换个说法'];
const PASSAGE_CHIPS = ['总结要点', '解释难句', '换个说法'];

const MIN_PANEL_WIDTH = 320;
const MIN_PANEL_HEIGHT = 220;
const PANEL_EDGE_MARGIN = 12;
const COMPACT_PANEL_WIDTH = 360;
const RESIZE_CURSORS = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  nw: 'nwse-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  se: 'nwse-resize',
};

/**
 * Edge + corner resize handles. The scroll area is inset by 6px on the right
 * (see .panel__scroll) so the east handle never sits on top of the scrollbar.
 */
function resizeHandlesMarkup() {
  return `
      <div class="panel__resizers" aria-hidden="true">
        <span class="panel__resizer panel__resizer--n" data-resize="n"></span>
        <span class="panel__resizer panel__resizer--s" data-resize="s"></span>
        <span class="panel__resizer panel__resizer--e" data-resize="e"></span>
        <span class="panel__resizer panel__resizer--w" data-resize="w"></span>
        <span class="panel__resizer panel__resizer--nw" data-resize="nw"></span>
        <span class="panel__resizer panel__resizer--ne" data-resize="ne"></span>
        <span class="panel__resizer panel__resizer--sw" data-resize="sw"></span>
        <span class="panel__resizer panel__resizer--se" data-resize="se"></span>
        <span class="panel__resize-grip">${icon('resize', 13)}</span>
      </div>`;
}

function kindMeta(kind, textLength) {
  if (kind === 'word') return { badge: '划词精译', label: '语境释义', word: true };
  if (kind === 'phrase') return { badge: '短语精译', label: '语境释义', word: true };
  if (kind === 'sentence') return { badge: '整句翻译', label: '参考译文', word: false };
  if (kind === 'passage' && textLength <= 100) return { badge: '划词精译', label: '参考译文', word: false };
  return { badge: '整段翻译', label: '参考译文', word: false };
}

function setupMarkup() {
  return `
    <section class="panel panel--setup" role="dialog" aria-label="连接你的 AI" tabindex="-1" data-panel>
      <header class="panel__head" data-drag-handle title="按住顶部拖动窗口；拖动边缘或四角缩放；双击复位">
        <div class="panel__brand"><span class="panel__grip" aria-hidden="true">${icon('grip', 16)}</span>${brandMark(25)}<span class="panel__name">LinguaAI</span></div>
        <div class="panel__head-right"><button type="button" class="icon-btn" data-close aria-label="关闭">${icon('close', 17)}</button></div>
      </header>
      <div class="setup">
        <div class="setup__mark">${brandMark(60)}</div>
        <p class="setup__eyebrow">ONE MORE STEP</p>
        <h2 class="setup__title">先连接你的 AI</h2>
        <p class="setup__lead">填入自己的 API Key，翻译会直接发往你选择的服务商。没有中转服务器，没有广告，也不收订阅费。</p>
        <ol class="setup__steps">
          <li><b>1</b><span>打开设置，选择 DeepSeek、小米 MiMo、OpenAI、Claude 或 Gemini。</span></li>
          <li><b>2</b><span>填入 API Key 与模型名，点击「测试并连接」。</span></li>
          <li><b>3</b><span>回到网页，选中文字或点击右下角「译」。</span></li>
        </ol>
        <div class="setup__actions">
          <button type="button" class="btn btn--primary" data-open-settings>${icon('settings', 15)}<span>打开设置</span></button>
          <button type="button" class="btn btn--ghost" data-close>稍后再说</button>
        </div>
        <p class="setup__note">${icon('shield', 14)}<span>Key 只保存在这台电脑的 Chrome 扩展存储里，网页脚本读不到它；扩展不包含任何统计代码。</span></p>
      </div>${resizeHandlesMarkup()}
    </section>`;
}

function mainMarkup(info) {
  const meta = kindMeta(info.kind, info.text.length);
  const long = info.text.length > 180 || info.text.split('\n').length > 3;
  const chips = (meta.word ? WORD_CHIPS : PASSAGE_CHIPS)
    .map((label) => `<button type="button" class="chip" data-ask="${escapeHtml(label)}">${escapeHtml(label)}</button>`)
    .join('');
  const quoteTag = long ? 'button' : 'div';
  const quoteAttrs = long ? 'type="button" aria-expanded="false"' : '';
  return `
    <section class="panel" role="dialog" aria-label="LinguaAI 划词翻译" tabindex="-1" data-panel>
      <header class="panel__head" data-drag-handle title="按住顶部拖动窗口；拖动边缘或四角缩放；双击复位">
        <div class="panel__brand">
          <span class="panel__grip" aria-hidden="true">${icon('grip', 16)}</span>
          ${brandMark(25)}
          <span class="panel__name">LinguaAI</span>
          <span class="panel__badge">${meta.badge}</span>
        </div>
        <div class="panel__head-right">
          <span class="panel__lang" title="目标语言">→ ${escapeHtml(info.targetLabel || '简体中文')}</span>
          <button type="button" class="icon-btn" data-close aria-label="关闭面板">${icon('close', 17)}</button>
        </div>
      </header>
      <div class="panel__scroll" data-scroll>
        <${quoteTag} class="quote ${long ? 'is-long' : ''}" ${quoteAttrs} data-quote>
          <span class="quote__label">原文</span>
          <span class="quote__text ${meta.word ? 'quote__text--word' : ''} ${long ? 'is-clamped' : ''}" data-quote-text>${escapeHtml(info.text)}</span>
          ${long ? `<span class="quote__more"><span data-quote-more>展开原文</span>${icon('chevron', 12)}</span>` : ''}
        </${quoteTag}>
        <div class="result-bar">
          <span class="result-label">${meta.label}</span>
          <button type="button" class="copy-btn" data-copy hidden>${icon('copy', 13)}<span>复制</span></button>
        </div>
        <div class="result lq-md" data-result aria-live="polite"></div>
        <div class="skeleton" data-skeleton aria-hidden="true">
          <div class="skeleton__line"></div>
          <div class="skeleton__line"></div>
          <div class="skeleton__line"></div>
          <div class="thinking"><span class="thinking__dots"><i></i><i></i><i></i></span><span>正在结合语境翻译…</span></div>
        </div>
        <div class="panel-error" data-error hidden role="alert">
          <span class="panel-error__icon">${icon('alert', 13)}</span>
          <div class="panel-error__body">
            <p class="panel-error__text" data-error-text></p>
            <div class="panel-error__actions">
              <button type="button" class="btn btn--primary btn--sm" data-retry>${icon('retry', 13)}<span>重试</span></button>
              <button type="button" class="btn btn--ghost btn--sm" data-settings>${icon('settings', 13)}<span>检查 AI 设置</span></button>
            </div>
          </div>
        </div>
        <div class="chips" data-chips hidden>${chips}</div>
        <div class="chat" data-chat hidden></div>
        <form class="ask" data-ask-form hidden autocomplete="off">
          <input class="ask__field" type="text" maxlength="500" placeholder="继续问 AI…" aria-label="继续问 AI" data-ask-input />
          <button type="submit" class="ask__send" data-send aria-label="发送追问" title="发送（Enter）" disabled>${icon('send', 16)}</button>
        </form>
      </div>
      <footer class="panel__foot">
        <span>划词与追问只发送到你的 AI 服务商</span>
        <kbd>Esc</kbd>
      </footer>${resizeHandlesMarkup()}
    </section>`;
}

/**
 * @param {{ onOpenSettings?:Function, onToast?:(message:string)=>void, onClose?:Function }} handlers
 */
export function createPanel({ onOpenSettings, onToast, onClose } = {}) {
  let host = null;
  let shadow = null;
  let panelEl = null;
  let els = {};
  let open = false;
  let setupMode = false;
  let info = null;
  let activeRequest = null;
  let initialText = '';
  let history = [];
  let pendingQuestion = null;
  let lastError = null;
  let busy = false;
  let renderTimer = null;
  let chatTimer = null;
  let resizeObserver = null;
  let initialRaw = '';
  let dragState = null;
  let resizeState = null;
  let lastAnchorRect = null;

  function ensureHost() {
    if (host && host.isConnected) return;
    host = document.createElement('linguaai-panel');
    host.setAttribute('data-linguaai-ui', 'panel');
    host.style.cssText =
      'all: initial !important; position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 2147483647 !important; pointer-events: none !important; display: block !important;';
    shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = SHADOW_STYLES;
    shadow.appendChild(style);

    for (const type of ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'click', 'dblclick', 'contextmenu', 'touchstart', 'touchend']) {
      host.addEventListener(type, (event) => event.stopPropagation());
    }
    host.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    });
    host.addEventListener('keyup', (event) => event.stopPropagation());
    document.documentElement.appendChild(host);
  }

  function clearTimers() {
    if (renderTimer) clearTimeout(renderTimer);
    if (chatTimer) clearTimeout(chatTimer);
    renderTimer = null;
    chatTimer = null;
  }

  function cancelActive() {
    const request = activeRequest;
    activeRequest = null;
    if (request) request.cancel();
  }

  function bindCommon() {
    panelEl = shadow.querySelector('[data-panel]');
    els.close = panelEl.querySelectorAll('[data-close]');
    els.close.forEach((button) => button.addEventListener('click', () => close()));
    els.openSettings = panelEl.querySelector('[data-open-settings]');
    els.openSettings?.addEventListener('click', () => onOpenSettings?.());
    bindDrag();
    bindResize();
  }

  // ------------------------------------------------------------------
  // Free dragging: grab the header anywhere except on its controls.
  // ------------------------------------------------------------------
  function canStartDrag(event) {
    if (!panelEl || !open) return false;
    if (event.pointerType === 'mouse' && event.button !== 0) return false;
    return !event.target?.closest?.('button, a, input, textarea, select, [data-no-drag]');
  }

  function beginDrag(event) {
    if (!canStartDrag(event)) return;
    const header = event.currentTarget;
    try {
      header.setPointerCapture?.(event.pointerId);
    } catch {
      // Pointer capture is a nice-to-have; dragging still works while inside the header.
    }
    const rect = panelEl.getBoundingClientRect();
    dragState = {
      pointerId: event.pointerId,
      header,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    };
    panelEl.classList.add('is-dragging');
    event.preventDefault();
    event.stopPropagation();
  }

  function moveDrag(event) {
    if (!dragState || event.pointerId !== dragState.pointerId || !panelEl) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = panelEl.offsetWidth;
    const height = panelEl.offsetHeight;
    const maxLeft = Math.max(8, vw - width - 8);
    const maxTop = Math.max(8, vh - height - 8);
    const left = clamp(event.clientX - dragState.offsetX, 8, maxLeft);
    const top = clamp(event.clientY - dragState.offsetY, 8, maxTop);
    panelEl.style.left = `${Math.round(left)}px`;
    panelEl.style.top = `${Math.round(top)}px`;
    event.preventDefault();
  }

  function endDrag(event) {
    if (!dragState) return;
    if (event && event.pointerId !== undefined && event.pointerId !== dragState.pointerId) return;
    const { header, pointerId } = dragState;
    dragState = null;
    panelEl?.classList.remove('is-dragging');
    try {
      if (header?.hasPointerCapture?.(pointerId)) header.releasePointerCapture(pointerId);
    } catch {
      // ignore lost capture
    }
    if (event) event.preventDefault();
  }

  function resetPanelPosition() {
    if (!panelEl || dragState || resizeState) return;
    panelEl.classList.remove('is-resized', 'is-resizing', 'is-compact');
    panelEl.style.width = '';
    panelEl.style.height = '';
    positionPanel(lastAnchorRect);
    keepInViewport();
  }

  function bindDrag() {
    const header = panelEl?.querySelector('[data-drag-handle]');
    if (!header) return;
    header.addEventListener('pointerdown', beginDrag);
    header.addEventListener('pointermove', moveDrag);
    header.addEventListener('pointerup', endDrag);
    header.addEventListener('pointercancel', endDrag);
    header.addEventListener('lostpointercapture', () => endDrag());
    header.addEventListener('dblclick', (event) => {
      if (event.target?.closest?.('button, a, input, textarea, select')) return;
      event.preventDefault();
      resetPanelPosition();
    });
  }

  // ------------------------------------------------------------------
  // Free resizing: drag an edge, corner or the bottom-right grip to any
  // width/height ratio. The opposite edge stays anchored, size is clamped
  // to sensible minimums and to the viewport, and the content area scrolls.
  // ------------------------------------------------------------------
  function updateCompact(width) {
    if (!panelEl) return;
    panelEl.classList.toggle('is-compact', width < COMPACT_PANEL_WIDTH);
  }

  function beginResize(event) {
    if (!panelEl || !open) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const handle = event.currentTarget;
    const dir = handle?.dataset?.resize;
    if (!dir || !RESIZE_CURSORS[dir]) return;
    event.preventDefault();
    event.stopPropagation();
    try {
      handle.setPointerCapture?.(event.pointerId);
    } catch {
      // Pointer capture is a nice-to-have; resizing still works while inside the handle.
    }
    const rect = panelEl.getBoundingClientRect();
    const rootStyle = document.documentElement.style;
    resizeState = {
      pointerId: event.pointerId,
      handle,
      dir,
      startX: event.clientX,
      startY: event.clientY,
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      cursor: RESIZE_CURSORS[dir],
      prevCursor: rootStyle.cursor,
      prevUserSelect: rootStyle.userSelect,
    };
    // Pin the current box before adding classes, so content doesn't reflow.
    panelEl.style.width = `${Math.round(rect.width)}px`;
    panelEl.style.height = `${Math.round(rect.height)}px`;
    panelEl.style.left = `${Math.round(rect.left)}px`;
    panelEl.style.top = `${Math.round(rect.top)}px`;
    panelEl.classList.add('is-resized', 'is-resizing');
    updateCompact(rect.width);
    rootStyle.cursor = resizeState.cursor;
    rootStyle.userSelect = 'none';
  }

  function moveResize(event) {
    if (!resizeState || event.pointerId !== resizeState.pointerId || !panelEl) return;
    const s = resizeState;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = PANEL_EDGE_MARGIN;
    const minWidth = Math.min(MIN_PANEL_WIDTH, Math.max(120, vw - margin * 2));
    const minHeight = Math.min(MIN_PANEL_HEIGHT, Math.max(120, vh - margin * 2));
    const maxWidth = Math.max(minWidth, vw - margin * 2);
    const maxHeight = Math.max(minHeight, vh - margin * 2);
    const dx = event.clientX - s.startX;
    const dy = event.clientY - s.startY;
    const right = s.left + s.width;
    const bottom = s.top + s.height;
    let left = s.left;
    let top = s.top;
    let width = s.width;
    let height = s.height;
    if (s.dir.includes('w')) {
      width = clamp(s.width - dx, minWidth, Math.min(maxWidth, right - margin));
      left = right - width;
    } else if (s.dir.includes('e')) {
      width = clamp(s.width + dx, minWidth, Math.min(maxWidth, vw - margin - s.left));
    }
    if (s.dir.includes('n')) {
      height = clamp(s.height - dy, minHeight, Math.min(maxHeight, bottom - margin));
      top = bottom - height;
    } else if (s.dir.includes('s')) {
      height = clamp(s.height + dy, minHeight, Math.min(maxHeight, vh - margin - s.top));
    }
    left = clamp(left, margin, Math.max(margin, vw - margin - width));
    top = clamp(top, margin, Math.max(margin, vh - margin - height));
    panelEl.style.left = `${Math.round(left)}px`;
    panelEl.style.top = `${Math.round(top)}px`;
    panelEl.style.width = `${Math.round(width)}px`;
    panelEl.style.height = `${Math.round(height)}px`;
    updateCompact(width);
    event.preventDefault();
  }

  function endResize(event) {
    if (!resizeState) return;
    if (event && event.pointerId !== undefined && event.pointerId !== resizeState.pointerId) return;
    const { handle, pointerId, prevCursor, prevUserSelect } = resizeState;
    resizeState = null;
    panelEl?.classList.remove('is-resizing');
    const rootStyle = document.documentElement.style;
    rootStyle.cursor = prevCursor || '';
    rootStyle.userSelect = prevUserSelect || '';
    try {
      if (handle?.hasPointerCapture?.(pointerId)) handle.releasePointerCapture(pointerId);
    } catch {
      // ignore lost capture
    }
    if (event) event.preventDefault();
    keepInViewport();
  }

  function bindResize() {
    if (!panelEl) return;
    panelEl.querySelectorAll('[data-resize]').forEach((handle) => {
      handle.addEventListener('pointerdown', beginResize);
      handle.addEventListener('pointermove', moveResize);
      handle.addEventListener('pointerup', endResize);
      handle.addEventListener('pointercancel', endResize);
      handle.addEventListener('lostpointercapture', () => endResize());
    });
  }

  function positionPanel(anchorRect) {
    if (!panelEl) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    panelEl.style.visibility = 'hidden';
    panelEl.style.left = '12px';
    panelEl.style.top = '12px';
    const width = Math.min(panelEl.offsetWidth || 396, vw - 24);
    const height = Math.min(panelEl.offsetHeight || 420, vh - 24);
    updateCompact(width);
    let left;
    let top;
    if (anchorRect && anchorRect.width >= 0) {
      left = anchorRect.left;
      const below = anchorRect.bottom + 10;
      const above = anchorRect.top - height - 10;
      if (below + height <= vh - 12) top = below;
      else if (above >= 12) top = above;
      else top = clamp(below, 12, vh - height - 12);
    } else {
      left = vw - width - 18;
      top = vh - height - 72;
    }
    panelEl.style.left = `${Math.round(clamp(left, 12, Math.max(12, vw - width - 12)))}px`;
    panelEl.style.top = `${Math.round(clamp(top, 12, Math.max(12, vh - height - 12)))}px`;
    panelEl.style.visibility = '';
  }

  function keepInViewport() {
    if (!panelEl || !open || dragState || resizeState) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let rect = panelEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (panelEl.classList.contains('is-resized')) {
      const maxWidth = Math.max(120, vw - PANEL_EDGE_MARGIN * 2);
      const maxHeight = Math.max(120, vh - PANEL_EDGE_MARGIN * 2);
      let clamped = false;
      if (rect.width > maxWidth + 0.5) {
        panelEl.style.width = `${Math.round(maxWidth)}px`;
        clamped = true;
      }
      if (rect.height > maxHeight + 0.5) {
        panelEl.style.height = `${Math.round(maxHeight)}px`;
        clamped = true;
      }
      if (clamped) rect = panelEl.getBoundingClientRect();
    }
    updateCompact(rect.width);
    let left = rect.left;
    let top = rect.top;
    if (rect.right > vw - 12) left = vw - 12 - rect.width;
    if (rect.left < 12) left = 12;
    if (rect.bottom > vh - 12) top = vh - 12 - rect.height;
    if (rect.top < 12) top = 12;
    if (Math.abs(left - rect.left) > 1) panelEl.style.left = `${Math.round(left)}px`;
    if (Math.abs(top - rect.top) > 1) panelEl.style.top = `${Math.round(top)}px`;
  }

  function attachResizeObserver() {
    if (resizeObserver) resizeObserver.disconnect();
    if (typeof ResizeObserver === 'function' && panelEl) {
      resizeObserver = new ResizeObserver(() => keepInViewport());
      resizeObserver.observe(panelEl);
    }
  }

  function scrollToBottom(force = false) {
    if (!els.scroll) return;
    const nearBottom = els.scroll.scrollHeight - els.scroll.scrollTop - els.scroll.clientHeight < 96;
    if (force || nearBottom) els.scroll.scrollTop = els.scroll.scrollHeight;
  }

  // ------------------------------------------------------------------
  // Setup card
  // ------------------------------------------------------------------
  function openSetup({ anchorRect } = {}) {
    ensureHost();
    closeCurrent();
    open = true;
    setupMode = true;
    lastAnchorRect = anchorRect || null;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = setupMarkup();
    panelEl = wrapper.firstElementChild;
    shadow.appendChild(panelEl);
    bindCommon();
    positionPanel(lastAnchorRect);
    attachResizeObserver();
    keepInViewport();
    panelEl.querySelector('[data-open-settings]')?.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------
  // Main panel
  // ------------------------------------------------------------------
  function bindMainEvents() {
    els.scroll = panelEl.querySelector('[data-scroll]');
    els.result = panelEl.querySelector('[data-result]');
    els.resultBar = panelEl.querySelector('.result-bar');
    els.copy = panelEl.querySelector('[data-copy]');
    els.skeleton = panelEl.querySelector('[data-skeleton]');
    els.error = panelEl.querySelector('[data-error]');
    els.errorText = panelEl.querySelector('[data-error-text]');
    els.retry = panelEl.querySelector('[data-retry]');
    els.settings = panelEl.querySelector('[data-settings]');
    els.chips = panelEl.querySelector('[data-chips]');
    els.chat = panelEl.querySelector('[data-chat]');
    // Note: chips also carry data-ask="…" attributes, so the form uses its own hook.
    els.ask = panelEl.querySelector('[data-ask-form]');
    els.askInput = panelEl.querySelector('[data-ask-input]');
    els.send = panelEl.querySelector('[data-send]');
    els.quote = panelEl.querySelector('[data-quote]');
    els.quoteText = panelEl.querySelector('[data-quote-text]');
    els.quoteMore = panelEl.querySelector('[data-quote-more]');
    els.dots = '<span class="thinking__dots"><i></i><i></i><i></i></span>';

    els.quote?.addEventListener('click', () => {
      if (!els.quote.classList.contains('is-long')) return;
      const expanded = els.quote.classList.toggle('is-expanded');
      els.quoteText.classList.toggle('is-clamped', !expanded);
      els.quote.setAttribute('aria-expanded', String(expanded));
      if (els.quoteMore) els.quoteMore.textContent = expanded ? '收起原文' : '展开原文';
      keepInViewport();
    });

    els.copy.addEventListener('click', async () => {
      if (!initialText.trim()) return;
      const ok = await copyText(initialText.trim());
      if (ok) {
        els.copy.classList.add('is-copied');
        els.copy.innerHTML = `${icon('check', 13)}<span>已复制</span>`;
        onToast?.('已复制译文');
        setTimeout(() => {
          if (!els.copy || !els.copy.isConnected) return;
          els.copy.classList.remove('is-copied');
          els.copy.innerHTML = `${icon('copy', 13)}<span>复制</span>`;
        }, 1700);
      } else {
        onToast?.('复制失败，请手动选择译文复制');
      }
    });

    els.retry.addEventListener('click', () => {
      if (!lastError) return;
      const phase = lastError.phase;
      els.error.hidden = true;
      lastError = null;
      if (phase === 'chat' && pendingQuestion) sendQuestion(pendingQuestion);
      else startInitial();
    });

    els.settings.addEventListener('click', () => onOpenSettings?.());

    els.chips.addEventListener('click', (event) => {
      const chip = event.target.closest?.('[data-ask]');
      if (!chip || busy || activeRequest) return;
      sendQuestion(chip.dataset.ask || '');
    });

    els.ask.addEventListener('submit', (event) => {
      event.preventDefault();
      if (busy || activeRequest) return;
      const value = els.askInput.value.trim();
      if (!value) {
        els.askInput.focus();
        return;
      }
      els.askInput.value = '';
      sendQuestion(value);
    });
    els.askInput.addEventListener('input', updateSendButton);
  }

  function updateSendButton() {
    if (!els.send || !els.askInput) return;
    els.send.disabled = busy || !els.askInput.value.trim();
  }

  function setAskBusy(value) {
    busy = value;
    if (!els.ask || !els.askInput) return;
    els.askInput.disabled = value;
    els.askInput.placeholder = value ? '正在思考…' : '继续问 AI…';
    els.chips.querySelectorAll('button').forEach((button) => {
      button.disabled = value;
    });
    updateSendButton();
  }

  function showError(message, code) {
    lastError = { message, code: code || 'UNKNOWN', phase: currentPhase };
    els.errorText.textContent = message;
    els.error.hidden = false;
    const label = els.retry.querySelector('span');
    if (label) label.textContent = currentPhase === 'chat' ? '重试追问' : '重试';
    keepInViewport();
  }

  let currentPhase = 'initial';

  function startInitial() {
    currentPhase = 'initial';
    cancelActive();
    clearTimers();
    initialText = '';
    history = [];
    pendingQuestion = null;
    lastError = null;
    busy = false;
    els.result.innerHTML = '';
    els.result.classList.remove('is-streaming');
    els.resultBar.hidden = false;
    els.copy.hidden = true;
    els.copy.classList.remove('is-copied');
    els.copy.innerHTML = `${icon('copy', 13)}<span>复制</span>`;
    els.skeleton.hidden = false;
    els.error.hidden = true;
    els.chips.hidden = true;
    els.chat.hidden = true;
    els.chat.innerHTML = '';
    els.ask.hidden = true;
    els.askInput.value = '';
    els.askInput.disabled = true;
    els.askInput.placeholder = '继续问 AI…';
    els.chips.querySelectorAll('button').forEach((button) => {
      button.disabled = false;
    });
    setAskBusy(true);
    els.scroll.scrollTop = 0;
    keepInViewport();

    const request = startPortTask({
      type: TASK.TRANSLATE_SELECTION,
      payload: { text: info.text, kind: info.kind, context: info.context },
      onEvent: (event) => {
        if (event.type !== 'delta' || activeRequest !== request) return;
        initialText += event.text;
        if (renderTimer) return;
        renderTimer = setTimeout(() => {
          renderTimer = null;
          if (!open || activeRequest !== request || !els.result) return;
          els.skeleton.hidden = true;
          els.result.classList.add('is-streaming');
          els.result.innerHTML = renderMarkdown(initialText);
          els.copy.hidden = !initialText.trim();
          scrollToBottom();
          keepInViewport();
        }, 55);
      },
    });
    activeRequest = request;
    request.promise
      .then((message) => {
        if (activeRequest !== request) return;
        activeRequest = null;
        if (renderTimer) {
          clearTimeout(renderTimer);
          renderTimer = null;
        }
        if (!initialText.trim() && typeof message.text === 'string') initialText = message.text;
        finishInitial();
      })
      .catch((error) => {
        if (activeRequest !== request) return;
        activeRequest = null;
        if (renderTimer) {
          clearTimeout(renderTimer);
          renderTimer = null;
        }
        if (isAbortError(error)) return;
        failInitial(error);
      });
  }

  function finishInitial() {
    const finalText = initialText.trim();
    if (!finalText) {
      failInitial(new Error('模型没有返回内容，请重试或更换模型。'));
      return;
    }
    initialText = finalText;
    els.skeleton.hidden = true;
    els.result.classList.remove('is-streaming');
    els.result.innerHTML = renderMarkdown(finalText);
    els.copy.hidden = false;
    els.error.hidden = true;
    els.chips.hidden = false;
    els.chat.hidden = true;
    els.ask.hidden = false;
    setAskBusy(false);
    updateSendButton();
    keepInViewport();
  }

  function failInitial(error) {
    els.skeleton.hidden = true;
    els.result.classList.remove('is-streaming');
    if (initialText.trim()) {
      els.result.innerHTML = renderMarkdown(initialText);
      els.copy.hidden = false;
    } else {
      els.result.innerHTML = '';
      els.copy.hidden = true;
    }
    els.chips.hidden = true;
    els.chat.hidden = true;
    els.ask.hidden = true;
    setAskBusy(false);
    currentPhase = 'initial';
    showError(error?.message || '翻译失败，请重试。', error?.code);
    keepInViewport();
  }

  function sendQuestion(rawQuestion) {
    const question = String(rawQuestion || '').trim();
    if (!question || activeRequest) return;
    currentPhase = 'chat';
    pendingQuestion = question;
    lastError = null;
    els.error.hidden = true;
    els.chat.hidden = false;

    const userBubble = document.createElement('div');
    userBubble.className = 'chat-msg chat-msg--user';
    userBubble.textContent = question;
    els.chat.appendChild(userBubble);

    const assistantBubble = document.createElement('div');
    assistantBubble.className = 'chat-msg chat-msg--assistant is-streaming';
    const assistantBody = document.createElement('div');
    assistantBody.className = 'lq-md';
    assistantBody.innerHTML = `<p><span class="thinking">${els.dots}<span>正在思考…</span></span></p>`;
    assistantBubble.appendChild(assistantBody);
    els.chat.appendChild(assistantBubble);
    setAskBusy(true);
    scrollToBottom(true);
    keepInViewport();

    let replyText = '';
    const paint = () => {
      if (!assistantBody.isConnected || activeRequest !== request) return;
      if (!replyText) return;
      assistantBody.innerHTML = renderMarkdown(replyText);
      scrollToBottom();
      keepInViewport();
    };

    const request = startPortTask({
      type: TASK.CHAT,
      payload: {
        text: info.text,
        kind: info.kind,
        context: info.context,
        history: history.slice(-16),
        message: question,
      },
      onEvent: (event) => {
        if (event.type !== 'delta' || activeRequest !== request) return;
        replyText += event.text;
        if (chatTimer) return;
        chatTimer = setTimeout(() => {
          chatTimer = null;
          paint();
        }, 55);
      },
    });
    activeRequest = request;
    request.promise
      .then((message) => {
        if (activeRequest !== request) return;
        activeRequest = null;
        if (chatTimer) {
          clearTimeout(chatTimer);
          chatTimer = null;
        }
        if (!replyText.trim() && typeof message.text === 'string') replyText = message.text;
        const finalReply = replyText.trim();
        if (!finalReply) {
          userBubble.remove();
          assistantBubble.remove();
          setAskBusy(false);
          showError('模型没有返回内容，请重试或换一种问法。', 'BAD_RESPONSE');
          return;
        }
        assistantBody.innerHTML = renderMarkdown(finalReply);
        assistantBubble.classList.remove('is-streaming');
        history.push({ role: 'user', content: question }, { role: 'assistant', content: finalReply });
        pendingQuestion = null;
        setAskBusy(false);
        updateSendButton();
        scrollToBottom();
        keepInViewport();
      })
      .catch((error) => {
        if (activeRequest !== request) return;
        activeRequest = null;
        if (chatTimer) {
          clearTimeout(chatTimer);
          chatTimer = null;
        }
        if (isAbortError(error)) return;
        userBubble.remove();
        assistantBubble.remove();
        setAskBusy(false);
        showError(error?.message || '追问失败了，请重试。', error?.code);
      });
  }

  function openMain(options) {
    ensureHost();
    closeCurrent();
    open = true;
    setupMode = false;
    lastAnchorRect = options.anchorRect || null;
    info = {
      text: String(options.text || '').trim(),
      kind: options.kind || 'passage',
      context: options.context || { title: '', sentence: '', site: '' },
      targetLabel: options.targetLabel || '简体中文',
    };
    const wrapper = document.createElement('div');
    wrapper.innerHTML = mainMarkup(info);
    panelEl = wrapper.firstElementChild;
    shadow.appendChild(panelEl);
    bindCommon();
    bindMainEvents();
    positionPanel(lastAnchorRect);
    attachResizeObserver();
    keepInViewport();
    startInitial();
  }

  function closeCurrent() {
    endDrag();
    endResize();
    cancelActive();
    clearTimers();
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (panelEl) panelEl.remove();
    panelEl = null;
    els = {};
    info = null;
    initialText = '';
    history = [];
    pendingQuestion = null;
    lastError = null;
    busy = false;
    lastAnchorRect = null;
  }

  function close() {
    if (!open) return;
    open = false;
    closeCurrent();
    onClose?.();
  }

  // Close when clicking outside the panel (capture phase so page handlers don't matter).
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!open || isOurUiEvent(event)) return;
      close();
    },
    true,
  );
  window.addEventListener('resize', () => keepInViewport());
  window.addEventListener('blur', () => {
    endDrag();
    endResize();
  });

  return {
    open(options) {
      if (!options?.configured) {
        openSetup({ anchorRect: options?.anchorRect || null });
        return;
      }
      openMain(options);
    },
    openSetup(options = {}) {
      openSetup(options);
    },
    close,
    isOpen() {
      return open;
    },
    isSetup() {
      return open && setupMode;
    },
  };
}
