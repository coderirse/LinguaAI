/**
 * Bilingual page translation engine.
 *
 * Extraction walks block-level elements, collects each block's "own" inline text
 * (excluding nested blocks, code blocks, navigation, forms, hidden nodes, etc.),
 * deduplicates identical text into segments, batches them, and inserts translations
 * as sibling/child nodes without replacing the site's original DOM.
 */

import { TASK } from '../shared/messages.js';
import { normalizeInlineText } from '../shared/text.js';
import { startPortTask, isAbortError } from './aiClient.js';

const SKIP_TAGS = new Set([
  'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'MATH', 'CANVAS', 'IFRAME', 'FRAME',
  'OBJECT', 'EMBED', 'VIDEO', 'AUDIO', 'SOURCE', 'TRACK', 'IMG', 'PICTURE', 'MAP', 'AREA',
  'PRE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'OPTGROUP', 'BUTTON', 'NAV', 'FOOTER',
  'HEAD', 'TITLE', 'LINK', 'META', 'DIALOG', 'HR', 'CITE',
]);

const SKIP_ROLES = new Set([
  'navigation', 'contentinfo', 'menu', 'menubar', 'toolbar', 'tablist', 'button',
  'banner', 'search', 'dialog', 'alertdialog', 'status',
]);

const BLOCK_DISPLAYS = new Set([
  'block', 'flow-root', 'list-item', 'table-cell', 'table-caption', 'flex', 'grid',
  'table', 'table-row', 'table-row-group', 'table-header-group', 'table-footer-group',
]);

// Elements where a translation child is safer than a sibling (tables, definition lists, details).
const INSIDE_PLACEMENT_TAGS = new Set(['TD', 'TH', 'DT', 'DD', 'CAPTION', 'SUMMARY']);

const FATAL_CODES = new Set(['AUTH', 'HOST_PERMISSION', 'NOT_CONFIGURED', 'RATE_LIMIT']);

const MAX_UNITS = 1600;
const MAX_VISITED = 14000;
const MAX_SEGMENTS = 800;
const MAX_TOTAL_CHARS = 120000;
const MAX_BATCH_SEGMENTS = 12;
const MAX_BATCH_CHARS = 1500;

function shouldSkipElement(element) {
  const tag = element.tagName;
  if (SKIP_TAGS.has(tag)) return true;
  if (element.hasAttribute('hidden')) return true;
  if (element.getAttribute('aria-hidden') === 'true') return true;
  if (element.getAttribute('translate') === 'no') return true;
  if (element.classList.contains('notranslate')) return true;
  if (
    element.hasAttribute('data-linguaai') ||
    element.hasAttribute('data-linguaai-ui') ||
    element.hasAttribute('data-linguaai-translation') ||
    element.hasAttribute('data-linguaai-src') ||
    element.hasAttribute('data-linguaai-src-inline')
  ) {
    return true;
  }
  if ((element.id || '').startsWith('linguaai-')) return true;
  if (element.isContentEditable) return true;
  const role = (element.getAttribute('role') || '').toLowerCase();
  if (SKIP_ROLES.has(role)) return true;
  if (role === 'dialog' && element.getAttribute('aria-modal') === 'true') return true;
  if (tag === 'HEADER') {
    const parent = element.parentElement;
    if (parent === document.body || parent === document.documentElement || element.getAttribute('role') === 'banner') return true;
  }
  return false;
}

function isHiddenStyle(style) {
  return style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse';
}

function isBlockStyle(style) {
  return BLOCK_DISPLAYS.has(style.display);
}

function createStyleCache() {
  const cache = new WeakMap();
  return (element) => {
    let style = cache.get(element);
    if (!style) {
      style = getComputedStyle(element);
      cache.set(element, style);
    }
    return style;
  };
}

/** Collect an element's own inline text, excluding nested block-level descendants. */
function collectOwnText(element, getStyle) {
  const chunks = [];
  let parts = [];
  let lastTextNode = null;
  let pendingBreak = false;
  let hasNestedBlock = false;

  const flushChunk = () => {
    const text = normalizeInlineText(parts.join(''));
    if (text) chunks.push({ text, lastTextNode });
    parts = [];
    lastTextNode = null;
  };

  const visit = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const data = node.nodeValue || '';
      if (!data) return;
      if (pendingBreak) {
        // Whitespace between two <br>s does not cancel a potential paragraph break.
        if (!data.trim()) return;
        parts.push(' ');
        pendingBreak = false;
      }
      parts.push(data);
      if (data.trim()) lastTextNode = node;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node;
    if (el !== element && shouldSkipElement(el)) return;
    const style = getStyle(el);
    if (isHiddenStyle(style)) return;
    if (el.tagName === 'BR') {
      // A pair of consecutive <br>s is a paragraph boundary (common on older sites
      // that use <br><br> instead of <p>). A single <br> remains a soft line break.
      if (pendingBreak) {
        flushChunk();
        pendingBreak = false;
      } else {
        pendingBreak = true;
      }
      return;
    }
    if (isBlockStyle(style)) {
      hasNestedBlock = true;
      return;
    }
    for (const child of el.childNodes) visit(child);
  };

  for (const child of element.childNodes) visit(child);
  flushChunk();
  return {
    text: chunks.map((chunk) => chunk.text).join(' '),
    lastTextNode: chunks.length ? chunks[chunks.length - 1].lastTextNode : null,
    hasNestedBlock,
    chunks,
  };
}

function findNextBlockAfter(element, lastTextNode, getStyle) {
  if (!lastTextNode) return null;
  let node = lastTextNode;
  while (node && node.parentNode !== element) node = node.parentNode;
  if (!node) return null;
  let sibling = node.nextSibling;
  while (sibling) {
    if (sibling.nodeType === Node.ELEMENT_NODE && !shouldSkipElement(sibling)) {
      const style = getStyle(sibling);
      if (!isHiddenStyle(style) && isBlockStyle(style)) return sibling;
    }
    sibling = sibling.nextSibling;
  }
  return null;
}

function isPredominantlyTargetLanguage(text, targetLanguage) {
  const base = String(targetLanguage || 'zh-CN').toLowerCase().split('-')[0];
  if (!['zh', 'ja', 'ko'].includes(base)) return false;
  const letters = text.match(/\p{L}/gu) || [];
  if (letters.length < 4) return false;
  let matches = 0;
  if (base === 'zh') matches = (text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g) || []).length;
  else if (base === 'ja') matches = (text.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/g) || []).length;
  else matches = (text.match(/[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/g) || []).length;
  return matches / letters.length >= 0.5;
}

function isTranslatableText(text, targetLanguage) {
  if (text.length < 2) return false;
  const letters = text.match(/\p{L}/gu);
  if (!letters || letters.length < 2) return false;
  if (isPredominantlyTargetLanguage(text, targetLanguage)) return false;
  return true;
}

/**
 * Extract translatable blocks from the page.
 * @returns {Array<{element:Element, text:string, placement:'after'|'before'|'inside', anchorEl:Element|null}>}
 */
export function extractPageUnits({ root = document.body, targetLanguage = 'zh-CN' } = {}) {
  if (!root) return [];
  const getStyle = createStyleCache();
  const units = [];
  let visited = 0;

  const walk = (element) => {
    if (!element || element.nodeType !== Node.ELEMENT_NODE) return;
    if (units.length >= MAX_UNITS || visited >= MAX_VISITED) return;
    visited += 1;
    if (shouldSkipElement(element)) return;
    const style = getStyle(element);
    if (isHiddenStyle(style)) return;
    if (isBlockStyle(style)) {
      const own = collectOwnText(element, getStyle);
      if (!own.hasNestedBlock && own.chunks.length > 1) {
        // Legacy <br><br> prose or text containers with several hard-break paragraphs:
        // translate each paragraph separately and anchor it right after its own text.
        for (const chunk of own.chunks) {
          if (units.length >= MAX_UNITS) break;
          if (chunk.text.length < 2 || chunk.text.length > 12000) continue;
          if (!isTranslatableText(chunk.text, targetLanguage)) continue;
          units.push({
            element,
            text: chunk.text,
            placement: 'range',
            anchorEl: null,
            rangeAfterNode: chunk.lastTextNode,
          });
        }
      } else {
        const text = normalizeInlineText(own.text);
        if (text.length >= 2 && text.length <= 12000 && isTranslatableText(text, targetLanguage)) {
          const anchorEl = findNextBlockAfter(element, own.lastTextNode, getStyle);
          let placement = 'after';
          if (INSIDE_PLACEMENT_TAGS.has(element.tagName) || own.hasNestedBlock) {
            placement = anchorEl ? 'before' : 'inside';
          } else if (element.tagName === 'LI') {
            placement = 'after';
          }
          units.push({ element, text, placement, anchorEl });
        }
      }
    }
    for (const child of element.children) {
      walk(child);
      if (units.length >= MAX_UNITS) break;
    }
  };

  for (const child of root.children) {
    walk(child);
    if (units.length >= MAX_UNITS) break;
  }
  return units;
}

/** Deduplicate identical text into segments and apply long-page caps. */
export function buildSegments(units, { maxSegments = MAX_SEGMENTS, maxTotalChars = MAX_TOTAL_CHARS } = {}) {
  const byText = new Map();
  const segments = [];
  let totalChars = 0;
  let truncated = false;

  for (const unit of units) {
    const existing = byText.get(unit.text);
    if (existing) {
      existing.units.push(unit);
      continue;
    }
    if (segments.length >= maxSegments || totalChars + unit.text.length > maxTotalChars) {
      truncated = true;
      break;
    }
    const segment = {
      // Numeric ids keep the marker protocol simple for every model to reproduce.
      id: String(segments.length + 1),
      text: unit.text,
      units: [unit],
      status: 'pending',
      translation: '',
      error: '',
      fatal: false,
    };
    byText.set(unit.text, segment);
    segments.push(segment);
    totalChars += unit.text.length;
  }
  return { segments, truncated };
}

/** Greedy batching: at most 12 segments / 1500 chars per request (long single segments go alone). */
export function buildBatches(segments, { maxSegments = MAX_BATCH_SEGMENTS, maxChars = MAX_BATCH_CHARS } = {}) {
  const batches = [];
  let current = [];
  let chars = 0;
  const flush = () => {
    if (current.length) batches.push(current);
    current = [];
    chars = 0;
  };
  for (const segment of segments) {
    if (current.length && (current.length >= maxSegments || chars + segment.text.length > maxChars)) flush();
    current.push(segment);
    chars += segment.text.length;
    if (current.length >= maxSegments) flush();
  }
  flush();
  return batches;
}

function setSourceMarker(unit, on) {
  const element = unit.element;
  if (!element?.isConnected) return;
  const attribute = unit.placement === 'after' ? 'data-linguaai-src' : 'data-linguaai-src-inline';
  if (on) element.setAttribute(attribute, '1');
  else element.removeAttribute(attribute);
}

function removeUnitTerminal(unit) {
  if (unit.terminal) {
    try {
      unit.terminal.remove();
    } catch {
      // node may already be gone
    }
    unit.terminal = null;
  }
}

function insertTerminal(unit, node) {
  const element = unit.element;
  try {
    if (unit.placement === 'range') {
      const anchor = unit.rangeAfterNode;
      if (anchor?.isConnected) {
        const range = document.createRange();
        range.setStartAfter(anchor);
        range.collapse(true);
        range.insertNode(node);
      } else {
        element.appendChild(node);
      }
    } else if (unit.placement === 'after') {
      element.insertAdjacentElement('afterend', node);
    } else if (unit.placement === 'before' && unit.anchorEl?.parentNode === element) {
      element.insertBefore(node, unit.anchorEl);
    } else {
      element.appendChild(node);
    }
  } catch {
    // The site may have detached the element during translation; ignore this unit.
  }
}

function buildTerminal(segment, targetLanguage) {
  const node = document.createElement('div');
  node.setAttribute('data-linguaai-translation', '1');
  node.setAttribute('data-linguaai', '1');
  node.setAttribute('lang', targetLanguage || 'zh-CN');
  if (segment.status === 'failed') {
    node.classList.add('linguaai-translation-error');
    const message = document.createElement('span');
    // Keep per-block failures compact; full provider details live in the toolbar alert.
    message.textContent = '翻译失败';
    if (segment.error) message.title = segment.error;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'linguaai-retry-btn';
    retry.setAttribute('data-linguaai-retry', segment.id);
    retry.textContent = '重试';
    if (segment.error) retry.title = segment.error;
    node.append(message, retry);
  } else {
    node.textContent = segment.translation;
  }
  return node;
}

/**
 * Create a page translation session. It owns DOM mutations, batching, progress,
 * stop/continue, per-segment retry and cleanup.
 *
 * @param {object} params
 * @param {Array} params.units extracted units
 * @param {object} params.settings public settings (page.renderStyle/defaultMode, cacheEnabled)
 * @param {string} [params.pageTitle]
 * @param {(snapshot:object)=>void} [params.onUpdate]
 */
export function createPageTranslation({ units, settings, pageTitle = document.title, onUpdate = () => {} }) {
  const html = document.documentElement;
  const { segments, truncated: initialTruncated } = buildSegments(units);
  const batches = buildBatches(segments);
  const activeRequests = new Set();

  let mode = settings.page?.defaultMode === 'translation' ? 'translation' : 'bilingual';
  let styleName = settings.page?.renderStyle || 'border';
  let status = 'idle';
  let generation = 0;
  let toolbarVisible = true;
  let fatalError = null;
  let errorMessage = '';
  let errorCode = '';
  let noCache = false;
  const truncated = initialTruncated;
  const targetLanguage = settings.targetLanguage || 'zh-CN';

  function applyHtmlAttributes() {
    html.setAttribute('data-linguaai-mode', mode);
    html.setAttribute('data-linguaai-style', styleName);
    html.setAttribute('data-linguaai-active', '1');
  }
  applyHtmlAttributes();

  function snapshot() {
    let done = 0;
    let failed = 0;
    for (const segment of segments) {
      if (segment.status === 'done') done += 1;
      else if (segment.status === 'failed') failed += 1;
    }
    return {
      status,
      done,
      failed,
      total: segments.length,
      error: errorMessage,
      errorCode,
      fatal: Boolean(fatalError),
      mode,
      toolbarVisible,
      truncated,
      visible: toolbarVisible,
    };
  }

  function emit() {
    onUpdate(snapshot());
  }

  function abortActive() {
    for (const request of [...activeRequests]) {
      try {
        request.cancel();
      } catch {
        // ignore
      }
    }
    activeRequests.clear();
  }

  function applySegment(segment) {
    for (const unit of segment.units) {
      if (!unit.element?.isConnected) continue;
      // A fatal error (bad key, quota, missing host permission) is explained once
      // in the toolbar; do not stamp big error cards under every paragraph.
      if (segment.status === 'failed' && segment.fatal) {
        removeUnitTerminal(unit);
        setSourceMarker(unit, false);
        continue;
      }
      removeUnitTerminal(unit);
      setSourceMarker(unit, true);
      const node = buildTerminal(segment, targetLanguage);
      if (segment.status !== 'failed') {
        // Keep translations readable regardless of the site's heading/hero scale:
        // body text follows the source (clamped to 12.5–20px); headings become a
        // calm 14–19px subtitle rather than inheriting a 72px hero font.
        const rawSize = parseFloat(getComputedStyle(unit.element).fontSize) || 16;
        const isHeading = /^H[1-6]$/.test(unit.element.tagName);
        const size = isHeading
          ? Math.min(19, Math.max(14, rawSize * 0.55))
          : Math.min(20, Math.max(12.5, rawSize));
        node.style.setProperty('font-size', `${Math.round(size * 10) / 10}px`, 'important');
        // Anchor the text color to the source block, not to an inline child
        // (e.g. a footnote link) that happened to own the last text node.
        if (styleName !== 'card') {
          const computed = getComputedStyle(unit.element);
          if (computed.color) node.style.setProperty('color', computed.color, 'important');
        }
      }
      insertTerminal(unit, node);
      unit.terminal = node;
    }
  }

  function clearSegmentVisual(segment) {
    for (const unit of segment.units) {
      removeUnitTerminal(unit);
      setSourceMarker(unit, false);
    }
  }

  async function requestBatch(payload) {
    const request = startPortTask({ type: TASK.PAGE_BATCH, payload });
    activeRequests.add(request);
    try {
      return await request.promise;
    } finally {
      activeRequests.delete(request);
    }
  }

  async function run() {
    if (status === 'running') return;
    status = 'running';
    fatalError = null;
    errorMessage = '';
    errorCode = '';
    toolbarVisible = true;
    const gen = ++generation;
    emit();

    const queue = batches.filter((batch) => batch.some((segment) => segment.status !== 'done'));
    let fatal = null;

    const worker = async () => {
      while (true) {
        if (gen !== generation || status !== 'running' || fatal) return;
        const batch = queue.shift();
        if (!batch) return;
        const pending = batch.filter((segment) => segment.status !== 'done');
        if (!pending.length) continue;
        for (const segment of pending) {
          segment.status = 'pending';
          segment.error = '';
          for (const unit of segment.units) removeUnitTerminal(unit);
        }
        emit();
        try {
          const payload = {
            segments: pending.map((segment) => ({ id: segment.id, text: segment.text })),
            pageTitle,
          };
          if (noCache) payload.bypassCache = true;
          const result = await requestBatch(payload);
          if (gen !== generation || status !== 'running') return;
          const translations = result.translations || {};
          const failedIds = new Set((result.failed || []).map(String));
          for (const segment of pending) {
            const value = translations[segment.id];
            if (failedIds.has(segment.id) || typeof value !== 'string' || !value.trim()) {
              segment.status = 'failed';
              segment.error = '这段未能完成翻译，点击重试。';
              segment.fatal = false;
              applySegment(segment);
            } else {
              segment.status = 'done';
              segment.translation = value.trim();
              segment.error = '';
              segment.fatal = false;
              applySegment(segment);
            }
          }
        } catch (error) {
          if (gen !== generation || status !== 'running') return;
          if (isAbortError(error)) return;
          const code = error?.code || 'UNKNOWN';
          const message = error?.message || '翻译失败，请稍后重试。';
          const isFatal = FATAL_CODES.has(code);
          for (const segment of pending) {
            segment.status = 'failed';
            segment.error = message;
            segment.fatal = isFatal;
            applySegment(segment);
          }
          if (isFatal) fatal = { message, code };
        }
        emit();
      }
    };

    try {
      await Promise.all([worker(), worker()]);
    } catch (error) {
      if (gen !== generation || status !== 'running') return;
      fatal = { message: error?.message || '翻译任务意外中断，请重试。', code: error?.code || 'UNKNOWN' };
    }
    if (gen !== generation || status !== 'running') return;
    if (fatal) {
      for (const segment of segments) {
        if (segment.status !== 'done') {
          segment.status = 'failed';
          segment.error = fatal.message;
          segment.fatal = true;
          applySegment(segment);
        }
      }
    }
    status = 'done';
    fatalError = fatal;
    errorMessage = fatal?.message || '';
    errorCode = fatal?.code || '';
    noCache = false;
    emit();
  }

  function kickRun() {
    run().catch((error) => {
      if (isAbortError(error)) return;
      status = 'done';
      fatalError = { message: error?.message || '翻译任务意外中断，请重试。', code: error?.code || 'UNKNOWN' };
      errorMessage = fatalError.message;
      errorCode = fatalError.code;
      emit();
    });
  }

  return {
    segments,
    units,

    start() {
      kickRun();
    },

    stop() {
      if (status !== 'running') return;
      generation += 1;
      abortActive();
      status = 'stopped';
      emit();
    },

    retryUnfinished() {
      if (status === 'running') return;
      fatalError = null;
      errorMessage = '';
      errorCode = '';
      for (const segment of segments) {
        if (segment.status === 'failed') {
          segment.status = 'pending';
          segment.error = '';
          segment.fatal = false;
          for (const unit of segment.units) removeUnitTerminal(unit);
        }
      }
      noCache = false;
      kickRun();
    },

    retrySegment(id) {
      if (status === 'running') return;
      const segment = segments.find((item) => item.id === String(id));
      if (!segment || segment.status === 'done') return;
      segment.status = 'pending';
      segment.error = '';
      segment.fatal = false;
      for (const unit of segment.units) removeUnitTerminal(unit);
      fatalError = null;
      errorMessage = '';
      errorCode = '';
      noCache = false;
      kickRun();
    },

    restart({ fresh = true } = {}) {
      generation += 1;
      abortActive();
      for (const segment of segments) {
        clearSegmentVisual(segment);
        segment.status = 'pending';
        segment.translation = '';
        segment.error = '';
        segment.fatal = false;
      }
      status = 'idle';
      fatalError = null;
      errorMessage = '';
      errorCode = '';
      noCache = fresh;
      applyHtmlAttributes();
      kickRun();
    },

    setMode(nextMode) {
      if (!['bilingual', 'translation', 'original'].includes(nextMode)) return;
      mode = nextMode;
      applyHtmlAttributes();
      emit();
    },

    setStyle(nextStyle) {
      if (!['border', 'underline', 'card'].includes(nextStyle)) return;
      styleName = nextStyle;
      applyHtmlAttributes();
    },

    showToolbar() {
      toolbarVisible = true;
      emit();
    },

    hideToolbar() {
      toolbarVisible = false;
      emit();
    },

    isStale() {
      return units.length > 0 && units.every((unit) => !unit.element?.isConnected);
    },

    snapshot,

    destroy() {
      generation += 1;
      abortActive();
      for (const segment of segments) clearSegmentVisual(segment);
      html.removeAttribute('data-linguaai-mode');
      html.removeAttribute('data-linguaai-style');
      html.removeAttribute('data-linguaai-active');
      status = 'destroyed';
    },
  };
}
