/** Reading and contextualizing the page's current text selection. */

import { classifySelection, normalizeInlineText } from '../shared/text.js';

const BLOCK_DISPLAY = /^(block|flow-root|list-item|table-cell|table-caption|flex|grid|table-row|table-row-group|table-header-group|table-footer-group)$/;

function isEditableOrOurUi(element) {
  if (!element) return false;
  if (element.closest?.('linguaai-overlay, linguaai-panel')) return true;
  if (element.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""], [role="textbox"]')) return true;
  if (element.isContentEditable) return true;
  return false;
}

function nearestBlock(node) {
  let element = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
  while (element && element !== document.body && element !== document.documentElement) {
    const style = getComputedStyle(element);
    if (BLOCK_DISPLAY.test(style.display)) return element;
    element = element.parentElement;
  }
  return document.body;
}

function buildSentenceContext(range, selectedText) {
  const block = nearestBlock(range.startContainer);
  const raw = normalizeInlineText(block?.innerText || block?.textContent || '');
  if (!raw) return '';
  if (raw.length <= 620) return raw;
  const needle = selectedText.slice(0, 64).toLowerCase();
  const index = raw.toLowerCase().indexOf(needle);
  if (index === -1) return `${raw.slice(0, 600)}…`;
  const start = Math.max(0, index - 230);
  const end = Math.min(raw.length, index + selectedText.length + 250);
  return `${start > 0 ? '…' : ''}${raw.slice(start, end).trim()}${end < raw.length ? '…' : ''}`;
}

/**
 * Read the current selection. Returns null when there is nothing usable
 * (collapsed selection, editable content, or selection inside our own UI).
 */
export function readSelection({ includeContext = true } = {}) {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const rawText = selection.toString();
  const text = rawText
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!text) return null;

  const range = selection.getRangeAt(0);
  const startElement =
    range.startContainer.nodeType === Node.ELEMENT_NODE
      ? range.startContainer
      : range.startContainer.parentElement;
  if (isEditableOrOurUi(startElement) || isEditableOrOurUi(range.commonAncestorContainer?.parentElement)) {
    return null;
  }

  const rect = range.getBoundingClientRect();
  const clientRects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
  const lastRect = clientRects.length ? clientRects[clientRects.length - 1] : rect;
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight,
  };

  const context = {
    title: document.title || '',
    sentence: includeContext ? buildSentenceContext(range, text) : '',
    site: location.hostname || '',
  };

  return {
    text,
    kind: classifySelection(text),
    tooLong: text.length > 12000,
    wordCount: text.split(/\s+/).filter(Boolean).length,
    rect: {
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
    },
    pillRect: {
      left: lastRect.left,
      right: lastRect.right,
      top: lastRect.top,
      bottom: lastRect.bottom,
      width: lastRect.width,
      height: lastRect.height,
    },
    viewport,
    context,
  };
}
