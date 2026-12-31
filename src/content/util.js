/** Small DOM/UI utilities for content scripts. */

import { icon } from './icons.js';

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

/** Copy text with a graceful fallback for pages where the async clipboard is blocked. */
export async function copyText(text) {
  const value = String(text ?? '');
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to execCommand
  }
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none;';
    (document.body || document.documentElement).appendChild(area);
    area.select();
    area.setSelectionRange(0, value.length);
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function isOurUiNode(node) {
  const el = node?.nodeType === 1 ? node : node?.parentElement;
  if (!el) return false;
  return Boolean(el.closest?.('linguaai-overlay, linguaai-panel'));
}

/** Check whether an event originated inside one of our shadow hosts. */
export function isOurUiEvent(event) {
  const path = typeof event?.composedPath === 'function' ? event.composedPath() : [];
  if (path.some((node) => node?.tagName && /^LINGUAAI-(OVERLAY|PANEL)$/.test(node.tagName))) return true;
  return isOurUiNode(event?.target);
}

export function setupButtonHtml(className = 'btn btn--primary') {
  return `<button type="button" class="${className}" data-open-settings>${icon('settings', 15)}<span>打开设置</span></button>`;
}

/** Announcement that works inside Shadow DOM without fighting page live regions. */
export function createToast(root) {
  let timer = null;
  let node = null;
  function ensure() {
    if (node && node.isConnected) return node;
    node = document.createElement('div');
    node.className = 'toast';
    node.setAttribute('role', 'status');
    node.setAttribute('aria-live', 'polite');
    root.appendChild(node);
    return node;
  }
  return {
    show(message, duration = 2600) {
      const el = ensure();
      el.textContent = String(message || '');
      el.classList.add('is-visible');
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove('is-visible'), duration);
    },
    hide() {
      if (timer) clearTimeout(timer);
      node?.classList.remove('is-visible');
    },
  };
}
