/** Inline SVG icons for content-script Shadow DOM UI. */

const ICON_PATHS = {
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m4.5 12.5 5 5L19.5 7"/>',
  copy: '<rect x="9" y="9" width="10.5" height="10.5" rx="2.2"/><path d="M15 9V6.8A2.3 2.3 0 0 0 12.7 4.5H6.8A2.3 2.3 0 0 0 4.5 6.8v5.9A2.3 2.3 0 0 0 6.8 15H9"/>',
  arrowRight: '<path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5"/>',
  external: '<path d="M13.5 5H19v5.5M19 5l-7.5 7.5M10 6.5H6.8A2.3 2.3 0 0 0 4.5 8.8v8.4A2.3 2.3 0 0 0 6.8 19.5h8.4a2.3 2.3 0 0 0 2.3-2.3V14"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',
  retry: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.2h-4.2"/>',
  trash: '<path d="M4.8 7h14.4M9.5 7V4.8h5V7M6.8 7l.8 12.2h8.8L17.2 7M10 10.5v5.2M14 10.5v5.2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.7 7.7 0 0 0 0-3l1.7-1.3-1.8-3.1-2 .8a7.4 7.4 0 0 0-2.6-1.5L14.3 3h-3.6l-.4 2.4A7.4 7.4 0 0 0 7.7 6.9l-2-.8-1.8 3.1 1.7 1.3a7.7 7.7 0 0 0 0 3l-1.7 1.3 1.8 3.1 2-.8a7.4 7.4 0 0 0 2.6 1.5l.4 2.4h3.6l.4-2.4a7.4 7.4 0 0 0 2.6-1.5l2 .8 1.8-3.1-1.7-1.3Z"/>',
  send: '<path d="M20 4 9.5 14.5M20 4l-6.2 16-4.3-5.5L4 10.2 20 4Z"/>',
  spark: '<path d="M12 3.5c.7 4.4 2.6 6.3 7 7-4.4.7-6.3 2.6-7 7-.7-4.4-2.6-6.3-7-7 4.4-.7 6.3-2.6 7-7Z"/>',
  alert: '<path d="M12 4.2 21 19.2H3L12 4.2ZM12 9.6v4.3M12 16.5v.2"/>',
  key: '<circle cx="8.2" cy="15.8" r="3.7"/><path d="m11 13 8.3-8.3M16.2 7.8l2.2 2.2M18.8 5.2l2 2"/>',
  shield: '<path d="M12 3.2 19 6v5.2c0 4.5-2.9 7.7-7 9.6-4.1-1.9-7-5.1-7-9.6V6l7-2.8Z"/><path d="m8.8 11.8 2.2 2.2 4.3-4.5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  arrowUp: '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  book: '<path d="M4 5.8A2.3 2.3 0 0 1 6.3 3.5H11v15.8H6.3A2.3 2.3 0 0 0 4 21.6V5.8ZM20 5.8a2.3 2.3 0 0 0-2.3-2.3H13v15.8h4.7A2.3 2.3 0 0 1 20 21.6V5.8Z"/>',
  grip: '<circle cx="9" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.5" fill="currentColor" stroke="none"/>',
  resize: '<path d="M20 9.5V20H9.5"/><path d="M20 15.5V20h-4.5"/>',
};

export function icon(name, size = 18, className = '') {
  const body = ICON_PATHS[name] || ICON_PATHS.spark;
  return `<svg class="lq-icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

/** Brand mark: jade speech bubble with a serif "A" and amber spark. */
export function brandMark(size = 24) {
  return `<svg class="lq-brand-mark" width="${size}" height="${size}" viewBox="0 0 128 128" aria-hidden="true" focusable="false"><defs><linearGradient id="lqbm${size}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12836C"/><stop offset="1" stop-color="#0A4E41"/></linearGradient></defs><rect x="4" y="4" width="120" height="120" rx="30" fill="url(#lqbm${size})"/><path d="M25 33c0-6.6 5.4-12 12-12h39c11 0 20 9 20 20v31c0 10-8 18-18 18H57L38 106c-3.4 2.4-8 .3-8-4V33Z" fill="#F9F5EB"/><path d="M48.5 76 62.7 43.5c1.9-4.4 8.1-4.4 10 0L86 76" fill="none" stroke="#0B5647" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 65.5h27.5" fill="none" stroke="#0B5647" stroke-width="6.8" stroke-linecap="round"/><circle cx="100" cy="30" r="11" fill="#F0B45F"/><path d="M100 23.5v13M93.5 30h13" stroke="#12382F" stroke-width="3.2" stroke-linecap="round"/></svg>`;
}
