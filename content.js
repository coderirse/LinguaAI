(() => {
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

  // src/content/icons.js
  var ICON_PATHS = {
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
    resize: '<path d="M20 9.5V20H9.5"/><path d="M20 15.5V20h-4.5"/>'
  };
  function icon(name, size = 18, className = "") {
    const body = ICON_PATHS[name] || ICON_PATHS.spark;
    return `<svg class="lq-icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }
  function brandMark(size = 24) {
    return `<svg class="lq-brand-mark" width="${size}" height="${size}" viewBox="0 0 128 128" aria-hidden="true" focusable="false"><defs><linearGradient id="lqbm${size}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12836C"/><stop offset="1" stop-color="#0A4E41"/></linearGradient></defs><rect x="4" y="4" width="120" height="120" rx="30" fill="url(#lqbm${size})"/><path d="M25 33c0-6.6 5.4-12 12-12h39c11 0 20 9 20 20v31c0 10-8 18-18 18H57L38 106c-3.4 2.4-8 .3-8-4V33Z" fill="#F9F5EB"/><path d="M48.5 76 62.7 43.5c1.9-4.4 8.1-4.4 10 0L86 76" fill="none" stroke="#0B5647" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 65.5h27.5" fill="none" stroke="#0B5647" stroke-width="6.8" stroke-linecap="round"/><circle cx="100" cy="30" r="11" fill="#F0B45F"/><path d="M100 23.5v13M93.5 30h13" stroke="#12382F" stroke-width="3.2" stroke-linecap="round"/></svg>`;
  }

  // src/content/shadowStyles.js
  var SHADOW_STYLES = `
:host {
  --paper: #f5f1e8;
  --paper-deep: #ebe4d7;
  --surface: #fffdf8;
  --surface-soft: #faf7f0;
  --ink: #14251f;
  --ink-soft: #40544c;
  --ink-muted: #718079;
  --jade: #0e7562;
  --jade-deep: #0a5748;
  --jade-bright: #15927a;
  --jade-soft: #dcefe9;
  --jade-tint: #edf6f2;
  --amber: #d9963b;
  --amber-deep: #a66a1f;
  --amber-soft: #f6e8cf;
  --line: rgba(20, 37, 31, 0.11);
  --line-strong: rgba(20, 37, 31, 0.19);
  --danger: #b54535;
  --danger-soft: #f9e7e2;
  --success: #1e7a53;
  --shadow-sm: 0 1px 2px rgba(20, 37, 31, 0.05), 0 4px 14px rgba(20, 37, 31, 0.06);
  --shadow-md: 0 12px 32px rgba(20, 37, 31, 0.12), 0 2px 6px rgba(20, 37, 31, 0.06);
  --shadow-lg: 0 24px 70px rgba(15, 32, 27, 0.2), 0 6px 18px rgba(15, 32, 27, 0.08);
  --font-ui: "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  --font-display: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", "Noto Serif SC", "Songti SC", Georgia, serif;
  --font-mono: "Cascadia Code", "SFMono-Regular", Consolas, monospace;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
}
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
button, input, textarea { font-family: var(--font-ui); }
button { -webkit-tap-highlight-color: transparent; }
button:focus-visible, input:focus-visible, [tabindex]:focus-visible {
  outline: 2px solid var(--jade-bright) !important;
  outline-offset: 2px !important;
}
.lq-icon { display: block; flex: none; }
.lq-brand-mark { display: block; flex: none; }

/* ---------- Floating launcher ---------- */
.launcher {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  height: 46px;
  padding: 5px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: linear-gradient(145deg, #12836c 0%, #0a5748 100%);
  color: #fbf8f0;
  box-shadow: 0 10px 26px rgba(8, 48, 40, 0.28), 0 2px 5px rgba(8, 48, 40, 0.16);
  cursor: pointer;
  pointer-events: auto;
  transition: transform 0.22s var(--ease), box-shadow 0.22s var(--ease);
  animation: lq-rise 0.36s var(--ease) both;
  font-family: var(--font-ui);
}
.launcher:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(8, 48, 40, 0.32), 0 2px 5px rgba(8, 48, 40, 0.16); }
.launcher:active { transform: translateY(0); }
.launcher__mark {
  width: 36px; height: 36px; border-radius: 50%;
  display: grid; place-items: center;
  background: #f9f5eb;
  box-shadow: inset 0 0 0 1px rgba(10, 87, 72, 0.08);
  overflow: hidden;
}
.launcher__mark .lq-brand-mark { width: 27px; height: 27px; }
.launcher__label {
  max-width: 0; opacity: 0; overflow: hidden; white-space: nowrap;
  font-size: 13px; font-weight: 650; letter-spacing: 0.01em;
  transition: max-width 0.3s var(--ease), opacity 0.2s ease, margin 0.3s var(--ease);
}
.launcher:hover .launcher__label, .launcher:focus-visible .launcher__label { max-width: 92px; opacity: 1; margin: 0 11px 0 8px; }

/* ---------- Floating selection pill ---------- */
.pill {
  position: fixed;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 11px 0 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  background: linear-gradient(145deg, #12836c 0%, #0a5748 100%);
  color: #fbf8f0;
  font-family: var(--font-ui);
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.02em;
  box-shadow: 0 8px 22px rgba(8, 48, 40, 0.3), 0 1px 3px rgba(8, 48, 40, 0.2);
  cursor: pointer;
  pointer-events: auto;
  animation: lq-pop 0.2s var(--ease) both;
  transition: background 0.16s ease, transform 0.16s var(--ease);
}
.pill:hover { background: linear-gradient(145deg, #15927a 0%, #0c6050 100%); transform: translateY(-1px); }
.pill__mark { width: 23px; height: 23px; border-radius: 50%; background: #f9f5eb; display: grid; place-items: center; overflow: hidden; }
.pill__mark .lq-brand-mark { width: 18px; height: 18px; }
.pill__text { line-height: 1; }

/* ---------- Page toolbar ---------- */
.toolbar {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 4;
  width: min(700px, calc(100vw - 24px));
  padding: 10px 12px 9px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: var(--shadow-lg);
  color: var(--ink);
  font-family: var(--font-ui);
  pointer-events: auto;
  animation: lq-rise 0.28s var(--ease) both;
}
.toolbar__row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; row-gap: 8px; }
.toolbar__brand { display: inline-flex; align-items: center; gap: 7px; font-family: var(--font-display); font-size: 15px; font-weight: 700; letter-spacing: -0.01em; padding-right: 2px; }
.toolbar__brand .lq-brand-mark { width: 23px; height: 23px; }
.toolbar__divider { width: 1px; height: 18px; background: var(--line); flex: none; }
.seg { display: inline-flex; align-items: center; padding: 3px; gap: 1px; border-radius: 999px; background: var(--paper); border: 1px solid rgba(20, 37, 31, 0.05); }
.seg button {
  appearance: none; border: 0; background: transparent; color: var(--ink-soft);
  height: 26px; padding: 0 10px; border-radius: 999px;
  font-size: 12px; font-weight: 600; line-height: 1; cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
  white-space: nowrap;
}
.seg button:hover { color: var(--ink); }
.seg button[aria-pressed="true"] { background: var(--surface); color: var(--jade-deep); box-shadow: 0 1px 3px rgba(20, 37, 31, 0.12); }
.toolbar__status {
  flex: 1 1 110px; min-width: 90px;
  font-size: 12.5px; color: var(--ink-soft); line-height: 1.35;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.toolbar__status.is-error { color: var(--danger); }
.toolbar__status.is-running::before {
  content: ""; display: inline-block; width: 6px; height: 6px; border-radius: 50%;
  background: var(--jade-bright); margin-right: 6px; vertical-align: 1px;
  animation: lq-pulse 1.2s ease-in-out infinite;
}
.toolbar__actions { display: inline-flex; align-items: center; gap: 3px; margin-left: auto; }
.tb-btn {
  appearance: none; border: 1px solid transparent; background: transparent;
  color: var(--ink-soft); height: 30px; padding: 0 9px; border-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.tb-btn:hover { background: var(--paper); color: var(--ink); }
.tb-btn--primary { background: var(--jade); color: #fffdf8; }
.tb-btn--primary:hover { background: var(--jade-deep); color: #fffdf8; }
.tb-btn--danger { color: var(--danger); }
.tb-btn--danger:hover { background: var(--danger-soft); color: var(--danger); }
.tb-btn:disabled { opacity: 0.55; cursor: default; }
.icon-btn {
  appearance: none; border: 0; background: transparent; color: var(--ink-muted);
  width: 30px; height: 30px; padding: 0; border-radius: 50%;
  display: inline-grid; place-items: center; cursor: pointer; flex: none;
  transition: background 0.15s ease, color 0.15s ease;
}
.icon-btn:hover { background: var(--paper); color: var(--ink); }
.toolbar__alert {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  margin-top: 8px; padding: 8px 10px; border-radius: 10px;
  background: var(--danger-soft); color: #7d3025;
  font-size: 12px; line-height: 1.5;
}
.toolbar__alert-text { flex: 1 1 180px; min-width: 0; overflow-wrap: anywhere; display: flex; align-items: flex-start; gap: 6px; }
.toolbar__alert-text .lq-icon { margin-top: 2px; }
.toolbar__alert button { flex: none; }
.toolbar__progress { height: 3px; margin-top: 8px; border-radius: 99px; background: var(--paper-deep); overflow: hidden; }
.toolbar__bar { height: 100%; width: 0%; border-radius: inherit; background: linear-gradient(90deg, #0e7562, #3ab59a); transition: width 0.35s var(--ease); }
.toolbar.is-error .toolbar__bar { background: linear-gradient(90deg, #b54535, #d57a66); }
.toolbar.is-stopped .toolbar__bar { background: linear-gradient(90deg, #a8906a, #d3b98c); }

/* ---------- Toast ---------- */
.toast {
  position: fixed; left: 50%; bottom: 88px; z-index: 8;
  max-width: min(520px, calc(100vw - 32px));
  padding: 10px 16px; border-radius: 999px;
  background: #14251f; color: #fbf8f0;
  font-family: var(--font-ui); font-size: 13px; line-height: 1.45; text-align: center;
  box-shadow: var(--shadow-lg);
  opacity: 0; transform: translate(-50%, 8px);
  transition: opacity 0.2s ease, transform 0.25s var(--ease);
  pointer-events: none;
}
.toast.is-visible { opacity: 1; transform: translate(-50%, 0); }

/* ---------- Selection panel ---------- */
.panel {
  position: fixed;
  z-index: 6;
  width: min(396px, calc(100vw - 24px));
  max-height: min(650px, calc(100vh - 24px));
  display: flex; flex-direction: column;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 20px;
  box-shadow: var(--shadow-lg);
  color: var(--ink);
  font-family: var(--font-ui);
  pointer-events: auto;
  animation: lq-panel-in 0.24s var(--ease) both;
  transition: box-shadow 0.18s var(--ease);
  outline: none;
}
.panel::before {
  content: ""; position: absolute; inset: 0 0 auto 0; height: 3px;
  background: linear-gradient(90deg, #0e7562 0%, #3fae93 42%, #e2ad62 100%);
  opacity: 0.95;
}
.panel__head {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 13px 12px 10px 16px;
  border-bottom: 1px solid rgba(20, 37, 31, 0.06);
  position: relative;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}
.panel__head button, .panel__head a { cursor: pointer; position: relative; z-index: 8; }
/* Keep the entrance animation untouched here: toggling a class that changes
   animation would restart lq-panel-in on pointerup and flash the panel. */
.panel.is-dragging { box-shadow: var(--shadow-lg), 0 0 0 1px rgba(14, 117, 98, 0.24); }
.panel.is-dragging .panel__head { cursor: grabbing; }

/* Free resizing: corner + edge handles, visible grip at the bottom-right. */
.panel.is-resized { max-width: none; max-height: none; }
.panel.is-resized .setup { flex: 1 1 auto; min-height: 0; }
.panel.is-compact .panel__badge, .panel.is-compact .panel__lang { display: none; }
.panel.is-resizing { box-shadow: var(--shadow-lg), 0 0 0 1px rgba(14, 117, 98, 0.28); user-select: none; -webkit-user-select: none; }
.panel__resizers { position: absolute; inset: 0; z-index: 7; pointer-events: none; }
.panel__resizer { position: absolute; pointer-events: auto; touch-action: none; }
.panel__resizer--n { top: 0; left: 16px; right: 16px; height: 7px; cursor: ns-resize; }
.panel__resizer--s { bottom: 0; left: 16px; right: 16px; height: 9px; cursor: ns-resize; }
.panel__resizer--e { right: 0; top: 16px; bottom: 16px; width: 6px; cursor: ew-resize; }
.panel__resizer--w { left: 0; top: 16px; bottom: 16px; width: 7px; cursor: ew-resize; }
.panel__resizer--nw { top: 0; left: 0; width: 16px; height: 16px; cursor: nwse-resize; }
.panel__resizer--ne { top: 0; right: 0; width: 16px; height: 16px; cursor: nesw-resize; }
.panel__resizer--sw { bottom: 0; left: 0; width: 16px; height: 16px; cursor: nesw-resize; }
.panel__resizer--se { bottom: 0; right: 0; width: 20px; height: 20px; cursor: nwse-resize; }
.panel__resize-grip {
  position: absolute; right: 5px; bottom: 5px; width: 13px; height: 13px;
  display: inline-flex; align-items: center; justify-content: center;
  color: var(--ink-muted); opacity: 0.42; pointer-events: none;
  transition: opacity 0.16s ease, color 0.16s ease;
}
.panel:hover .panel__resize-grip { opacity: 0.8; color: var(--jade); }
.panel.is-resizing .panel__resize-grip { opacity: 1; color: var(--jade); }
.panel__grip {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 14px; height: 24px; margin: 0 -2px 0 -3px;
  color: var(--ink-muted); opacity: 0.55;
  transition: opacity 0.16s ease, color 0.16s ease;
}
.panel__head:hover .panel__grip { opacity: 0.95; color: var(--jade); }
.panel__brand { display: inline-flex; align-items: center; gap: 7px; min-width: 0; }
.panel__brand .lq-brand-mark { width: 25px; height: 25px; }
.panel__name { font-family: var(--font-display); font-size: 16px; font-weight: 700; letter-spacing: -0.01em; }
.panel__badge {
  display: inline-flex; align-items: center; height: 21px; padding: 0 8px;
  border-radius: 999px; background: var(--jade-tint); color: var(--jade-deep);
  font-size: 10.5px; font-weight: 650; letter-spacing: 0.03em; white-space: nowrap;
}
.panel__head-right { display: inline-flex; align-items: center; gap: 3px; }
.panel__lang { font-size: 11px; color: var(--ink-muted); white-space: nowrap; max-width: 106px; overflow: hidden; text-overflow: ellipsis; }
.panel__scroll {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  padding: 14px 16px 12px; margin-right: 6px;
  scrollbar-width: thin; scrollbar-color: rgba(20, 37, 31, 0.22) transparent;
}
.panel__scroll::-webkit-scrollbar { width: 7px; }
.panel__scroll::-webkit-scrollbar-thumb { background: rgba(20, 37, 31, 0.18); border-radius: 99px; border: 2px solid var(--surface); }
.quote {
  appearance: none; display: block; width: 100%; text-align: left; cursor: default;
  border: 0; border-radius: 12px; background: var(--surface-soft);
  padding: 10px 12px 10px 13px; margin: 0 0 12px;
  color: var(--ink); position: relative;
  box-shadow: inset 0 0 0 1px rgba(20, 37, 31, 0.055);
  font-family: var(--font-ui);
}
.quote.is-long { cursor: pointer; }
.quote.is-long:hover { background: #f7f3ea; }
.quote__label {
  display: flex; align-items: center; gap: 5px;
  font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--ink-muted); margin-bottom: 5px;
}
.quote__label::before { content: ""; width: 12px; height: 1px; background: var(--amber); }
.quote__text {
  display: block; font-size: 13px; line-height: 1.65; color: var(--ink-soft);
  overflow-wrap: anywhere; white-space: pre-wrap;
}
.quote__text--word {
  font-family: var(--font-display); font-size: 23px; line-height: 1.3;
  font-weight: 600; letter-spacing: -0.015em; color: var(--ink);
  overflow-wrap: anywhere;
}
.quote__text.is-clamped {
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden;
}
.quote__more { display: inline-flex; align-items: center; gap: 3px; margin-top: 5px; font-size: 11px; font-weight: 600; color: var(--jade); }
.quote__more .lq-icon { transition: transform 0.2s var(--ease); }
.quote.is-expanded .quote__more .lq-icon { transform: rotate(180deg); }

.result-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 5px; min-height: 24px; }
.result-label { font-size: 10.5px; font-weight: 700; letter-spacing: 0.1em; color: var(--ink-muted); text-transform: uppercase; display: inline-flex; align-items: center; gap: 5px; }
.result-label::before { content: ""; width: 5px; height: 5px; border-radius: 50%; background: var(--jade-bright); }
.copy-btn {
  appearance: none; border: 0; background: transparent; color: var(--ink-soft);
  height: 26px; padding: 0 8px; border-radius: 999px;
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 11.5px; font-weight: 600; cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.copy-btn:hover { background: var(--paper); color: var(--jade-deep); }
.copy-btn.is-copied { color: var(--success); }
.result { min-height: 24px; }
.result.is-streaming > :last-child::after {
  content: ""; display: inline-block; width: 2px; height: 1em; margin-left: 2px;
  vertical-align: -0.14em; background: var(--jade-bright); border-radius: 2px;
  animation: lq-blink 0.9s steps(2, start) infinite;
}

/* Loading skeleton */
.skeleton { display: flex; flex-direction: column; gap: 9px; padding: 3px 0 5px; }
.skeleton__line { height: 11px; border-radius: 99px; background: linear-gradient(90deg, #ece6db 0%, #f7f3ec 48%, #ece6db 100%); background-size: 220% 100%; animation: lq-shimmer 1.35s ease-in-out infinite; }
.skeleton__line:nth-child(1) { width: 82%; }
.skeleton__line:nth-child(2) { width: 94%; }
.skeleton__line:nth-child(3) { width: 58%; }
.thinking { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--ink-muted); margin-top: 2px; }
.thinking__dots { display: inline-flex; gap: 3px; }
.thinking__dots i { width: 4px; height: 4px; border-radius: 50%; background: var(--jade-bright); animation: lq-bounce 1.05s ease-in-out infinite; }
.thinking__dots i:nth-child(2) { animation-delay: 0.14s; }
.thinking__dots i:nth-child(3) { animation-delay: 0.28s; }

/* Error state */
.panel-error {
  display: flex; align-items: flex-start; gap: 9px;
  margin-top: 8px; padding: 10px 11px;
  border-radius: 12px; background: var(--danger-soft); color: #7d3025;
  font-size: 12.5px; line-height: 1.6;
}
.panel-error__icon { flex: none; width: 19px; height: 19px; border-radius: 50%; background: rgba(181, 69, 53, 0.14); display: grid; place-items: center; margin-top: 1px; }
.panel-error__body { min-width: 0; flex: 1; }
.panel-error__text { margin: 0; overflow-wrap: anywhere; }
.panel-error__actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 8px; }

/* Inline buttons */
.btn {
  appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 34px; padding: 0 13px; border-radius: 999px; border: 1px solid transparent;
  font-family: var(--font-ui); font-size: 12.5px; font-weight: 650; line-height: 1; cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease, transform 0.16s var(--ease);
  white-space: nowrap;
}
.btn:active { transform: translateY(1px); }
.btn:disabled { opacity: 0.5; cursor: default; transform: none; }
.btn--primary { background: var(--jade); color: #fffdf8; box-shadow: 0 4px 12px rgba(14, 117, 98, 0.22); }
.btn--primary:hover { background: var(--jade-deep); }
.btn--ghost { background: transparent; color: var(--ink-soft); border-color: var(--line-strong); }
.btn--ghost:hover { background: var(--paper); color: var(--ink); }
.btn--sm { height: 29px; padding: 0 10px; font-size: 12px; }

/* Follow-up chips */
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.chip {
  appearance: none; border: 1px solid rgba(14, 117, 98, 0.17); background: var(--jade-tint);
  color: var(--jade-deep); height: 29px; padding: 0 11px; border-radius: 999px;
  font-family: var(--font-ui); font-size: 12px; font-weight: 600; cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s var(--ease);
}
.chip:hover { background: #e2f2ec; border-color: rgba(14, 117, 98, 0.3); transform: translateY(-1px); }
.chip:disabled { opacity: 0.5; cursor: default; transform: none; }

/* Follow-up conversation */
.chat { display: flex; flex-direction: column; gap: 11px; margin-top: 14px; padding-top: 13px; border-top: 1px dashed var(--line); }
.chat-msg { max-width: 92%; font-size: 13px; line-height: 1.65; overflow-wrap: anywhere; }
.chat-msg--user {
  align-self: flex-end; padding: 7px 11px; border-radius: 13px 13px 4px 13px;
  background: var(--jade-tint); color: #173c33; font-weight: 500;
  box-shadow: inset 0 0 0 1px rgba(14, 117, 98, 0.08);
}
.chat-msg--assistant {
  align-self: flex-start; padding-left: 11px; border-left: 2px solid var(--jade-soft);
  color: var(--ink);
}
.chat-msg--assistant.is-streaming .lq-md > :last-child::after {
  content: ""; display: inline-block; width: 2px; height: 1em; margin-left: 2px;
  vertical-align: -0.14em; background: var(--jade-bright); border-radius: 2px;
  animation: lq-blink 0.9s steps(2, start) infinite;
}

.ask { display: flex; align-items: center; gap: 6px; margin-top: 12px; }
.ask__field {
  flex: 1; min-width: 0; height: 38px; padding: 0 13px;
  border-radius: 999px; border: 1px solid var(--line-strong);
  background: #fff; color: var(--ink); font-family: var(--font-ui); font-size: 13px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.ask__field::placeholder { color: #8c9892; }
.ask__field:focus { outline: none !important; border-color: var(--jade-bright); box-shadow: 0 0 0 3px rgba(21, 146, 122, 0.13); }
.ask__field:disabled { background: var(--surface-soft); color: var(--ink-muted); }
.ask__send {
  appearance: none; flex: none; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%;
  background: var(--jade); color: #fffdf8; display: grid; place-items: center; cursor: pointer;
  box-shadow: 0 4px 12px rgba(14, 117, 98, 0.22);
  transition: background 0.16s ease, transform 0.16s var(--ease), opacity 0.16s ease;
}
.ask__send:hover { background: var(--jade-deep); }
.ask__send:disabled { opacity: 0.42; cursor: default; box-shadow: none; }
.ask__hint { margin: 6px 0 0; font-size: 10.5px; color: var(--ink-muted); line-height: 1.5; }

.panel__foot {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 28px 9px 16px; border-top: 1px solid rgba(20, 37, 31, 0.06);
  background: linear-gradient(180deg, rgba(250, 247, 240, 0.5), rgba(250, 247, 240, 0.95));
  font-size: 10.5px; color: var(--ink-muted); line-height: 1.45;
}
.panel__foot span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
kbd {
  display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 19px;
  padding: 0 5px; border-radius: 5px; background: var(--surface); border: 1px solid var(--line);
  box-shadow: 0 1px 0 rgba(20, 37, 31, 0.08); font-family: var(--font-ui); font-size: 10px; font-weight: 600; color: var(--ink-muted);
  flex: none;
}

/* Setup card */
.panel--setup { width: min(370px, calc(100vw - 24px)); }
.setup { padding: 8px 22px 22px; overflow-y: auto; }
.setup__mark { width: 60px; height: 60px; border-radius: 18px; overflow: hidden; margin-bottom: 14px; box-shadow: 0 10px 24px rgba(10, 87, 72, 0.22); }
.setup__mark .lq-brand-mark { width: 60px; height: 60px; }
.setup__eyebrow { margin: 0 0 6px; font-size: 10px; font-weight: 700; letter-spacing: 0.16em; color: var(--amber-deep); }
.setup__title { margin: 0 0 8px; font-family: var(--font-display); font-size: 25px; line-height: 1.25; font-weight: 600; letter-spacing: -0.015em; color: var(--ink); }
.setup__lead { margin: 0 0 15px; font-size: 13px; line-height: 1.7; color: var(--ink-soft); }
.setup__steps { list-style: none; margin: 0 0 18px; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.setup__steps li { display: flex; align-items: flex-start; gap: 9px; font-size: 12.5px; line-height: 1.55; color: var(--ink-soft); }
.setup__steps b { flex: none; width: 19px; height: 19px; border-radius: 50%; background: var(--jade-tint); color: var(--jade-deep); font-size: 10.5px; font-weight: 700; display: grid; place-items: center; margin-top: 0; }
.setup__actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.setup__note { margin: 14px 0 0; padding-top: 11px; border-top: 1px dashed var(--line); font-size: 11px; line-height: 1.6; color: var(--ink-muted); display: flex; align-items: flex-start; gap: 5px; }
.setup__note .lq-icon { margin-top: 1px; color: var(--jade); }

/* ---------- Safe Markdown rendering ---------- */
.lq-md { font-size: 14.5px; line-height: 1.78; color: var(--ink); overflow-wrap: anywhere; }
.lq-md > :first-child { margin-top: 0; }
.lq-md > :last-child { margin-bottom: 0; }
.lq-md p { margin: 0 0 0.68em; }
.lq-md h1, .lq-md h2, .lq-md h3, .lq-md h4, .lq-md h5, .lq-md h6 {
  margin: 0.9em 0 0.4em; font-family: var(--font-display); font-weight: 600; line-height: 1.35; letter-spacing: -0.01em; color: var(--ink);
}
.lq-md h1 { font-size: 1.32em; }
.lq-md h2 { font-size: 1.2em; }
.lq-md h3 { font-size: 1.1em; }
.lq-md h4, .lq-md h5, .lq-md h6 { font-size: 1em; }
.lq-md strong { font-weight: 700; color: #0f2c24; }
.lq-md em { font-style: italic; }
.lq-md del { color: var(--ink-muted); }
.lq-md a { color: var(--jade-deep); text-decoration: underline; text-decoration-color: rgba(14, 117, 98, 0.35); text-underline-offset: 2px; }
.lq-md a:hover { text-decoration-color: var(--jade); }
.lq-md code {
  font-family: var(--font-mono); font-size: 0.88em; padding: 1px 5px; border-radius: 5px;
  background: var(--paper); color: #21453b; border: 1px solid rgba(20, 37, 31, 0.06);
}
.lq-md pre {
  margin: 0.7em 0; padding: 10px 12px; border-radius: 10px; background: #182a25; color: #eef4ef;
  overflow-x: auto; font-size: 12px; line-height: 1.65;
}
.lq-md pre code { padding: 0; background: transparent; color: inherit; border: 0; font-size: inherit; }
.lq-md ul, .lq-md ol { margin: 0.35em 0 0.75em; padding-left: 1.35em; }
.lq-md li { margin: 0.22em 0; padding-left: 0.1em; }
.lq-md li::marker { color: var(--jade); font-weight: 600; }
.lq-md blockquote {
  margin: 0.65em 0; padding: 3px 0 3px 11px; border-left: 2px solid var(--jade-soft);
  color: var(--ink-soft);
}
.lq-md hr { border: 0; border-top: 1px dashed var(--line-strong); margin: 0.9em 0; }
.md-table-wrap { width: 100%; overflow-x: auto; margin: 0.6em 0; border-radius: 10px; border: 1px solid var(--line); }
.lq-md table { border-collapse: collapse; width: 100%; font-size: 12.5px; line-height: 1.55; }
.lq-md th, .lq-md td { padding: 6px 9px; border-bottom: 1px solid var(--line); vertical-align: top; }
.lq-md th { background: var(--paper); font-weight: 650; color: var(--ink); }
.lq-md tr:last-child td { border-bottom: 0; }

@keyframes lq-rise { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes lq-pop { from { opacity: 0; transform: translateY(4px) scale(0.9); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes lq-panel-in { from { opacity: 0; transform: translateY(8px) scale(0.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes lq-shimmer { 0% { background-position: 110% 0; } 100% { background-position: -110% 0; } }
@keyframes lq-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
@keyframes lq-pulse { 0%, 100% { opacity: 0.35; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1); } }
@keyframes lq-bounce { 0%, 60%, 100% { transform: translateY(0); opacity: 0.45; } 30% { transform: translateY(-3px); opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
}
@media (max-width: 560px) {
  .toolbar { right: 12px; bottom: 12px; padding: 9px 10px 8px; }
  .toolbar__brand { font-size: 14px; }
  .toolbar__divider { display: none; }
  .toolbar__status { order: 5; flex-basis: 100%; }
  .toolbar__actions { margin-left: auto; }
  .launcher { right: 14px; bottom: 14px; }
  .panel__badge { display: none; }
}
`;

  // src/content/util.js
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), Math.max(min, max));
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }
  async function copyText(text) {
    const value = String(text ?? "");
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch {
    }
    try {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none;";
      (document.body || document.documentElement).appendChild(area);
      area.select();
      area.setSelectionRange(0, value.length);
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
  function isOurUiNode(node) {
    const el = node?.nodeType === 1 ? node : node?.parentElement;
    if (!el) return false;
    return Boolean(el.closest?.("linguaai-overlay, linguaai-panel"));
  }
  function isOurUiEvent(event) {
    const path = typeof event?.composedPath === "function" ? event.composedPath() : [];
    if (path.some((node) => node?.tagName && /^LINGUAAI-(OVERLAY|PANEL)$/.test(node.tagName))) return true;
    return isOurUiNode(event?.target);
  }
  function createToast(root) {
    let timer = null;
    let node = null;
    function ensure() {
      if (node && node.isConnected) return node;
      node = document.createElement("div");
      node.className = "toast";
      node.setAttribute("role", "status");
      node.setAttribute("aria-live", "polite");
      root.appendChild(node);
      return node;
    }
    return {
      show(message, duration = 2600) {
        const el = ensure();
        el.textContent = String(message || "");
        el.classList.add("is-visible");
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => el.classList.remove("is-visible"), duration);
      },
      hide() {
        if (timer) clearTimeout(timer);
        node?.classList.remove("is-visible");
      }
    };
  }

  // src/content/overlay.js
  var MODE_LABELS = [
    ["bilingual", "\u53CC\u8BED"],
    ["translation", "\u8BD1\u6587"],
    ["original", "\u539F\u6587"]
  ];
  function toolbarMarkup(view) {
    const status = view.status || "running";
    const total = Number(view.total || 0);
    const done = Number(view.done || 0);
    const failed = Number(view.failed || 0);
    const completed = done + failed;
    const progress = total > 0 ? Math.round(completed / total * 100) : status === "running" ? 12 : 0;
    const mode = view.mode || "bilingual";
    const error = view.error || "";
    const showAlert = Boolean(error);
    const toneError = Boolean(error) || status === "done" && done === 0 && failed > 0;
    let statusText = "";
    if (status === "running") {
      statusText = total ? `\u6B63\u5728\u7FFB\u8BD1 ${completed} / ${total}` : "\u6B63\u5728\u51C6\u5907\u2026";
    } else if (status === "stopped") {
      statusText = `\u5DF2\u505C\u6B62 \xB7 \u5DF2\u5B8C\u6210 ${completed} / ${total}`;
    } else if (status === "done") {
      if (failed > 0 && done === 0) statusText = "\u7FFB\u8BD1\u672A\u5B8C\u6210";
      else if (failed > 0) statusText = `\u5DF2\u7FFB\u8BD1 ${done} \u6BB5 \xB7 ${failed} \u6BB5\u5931\u8D25`;
      else statusText = `\u5DF2\u7FFB\u8BD1 ${done} \u6BB5`;
      if (view.truncated) statusText += " \xB7 \u957F\u6587\u5DF2\u622A\u53D6";
    }
    const modeButtons = MODE_LABELS.map(
      ([value, label]) => `<button type="button" data-action="mode" data-mode="${value}" aria-pressed="${mode === value}">${label}</button>`
    ).join("");
    let actions = "";
    if (status === "running") {
      actions += `<button type="button" class="tb-btn" data-action="stop" title="\u505C\u6B62\u7FFB\u8BD1\u5E76\u4FDD\u7559\u5DF2\u5B8C\u6210\u6BB5\u843D">${icon("stop", 12)}<span>\u505C\u6B62</span></button>`;
    } else if (status === "stopped") {
      actions += `<button type="button" class="tb-btn tb-btn--primary" data-action="retry">${icon("retry", 14)}<span>\u7EE7\u7EED\u7FFB\u8BD1</span></button>`;
      actions += `<button type="button" class="icon-btn" data-action="clear" title="\u79FB\u9664\u8BD1\u6587\u5E76\u8FD8\u539F\u9875\u9762" aria-label="\u79FB\u9664\u8BD1\u6587\u5E76\u8FD8\u539F\u9875\u9762">${icon("trash", 16)}</button>`;
    } else if (status === "done") {
      if (failed > 0) {
        actions += `<button type="button" class="tb-btn tb-btn--primary" data-action="retry" title="\u53EA\u91CD\u8BD5\u672A\u5B8C\u6210\u7684\u6BB5\u843D">${icon("retry", 14)}<span>\u91CD\u8BD5\u5931\u8D25</span></button>`;
      }
      if (done > 0) {
        actions += `<button type="button" class="icon-btn" data-action="restart" title="\u91CD\u65B0\u7FFB\u8BD1\u6574\u9875" aria-label="\u91CD\u65B0\u7FFB\u8BD1\u6574\u9875">${icon("retry", 16)}</button>`;
        actions += `<button type="button" class="icon-btn" data-action="clear" title="\u79FB\u9664\u8BD1\u6587\u5E76\u8FD8\u539F\u9875\u9762" aria-label="\u79FB\u9664\u8BD1\u6587\u5E76\u8FD8\u539F\u9875\u9762">${icon("trash", 16)}</button>`;
      }
    }
    actions += `<button type="button" class="icon-btn" data-action="close" title="\u6536\u8D77\u5DE5\u5177\u6761\uFF08\u4FDD\u7559\u8BD1\u6587\uFF09" aria-label="\u6536\u8D77\u5DE5\u5177\u6761">${icon("close", 17)}</button>`;
    const alertHtml = showAlert ? `<div class="toolbar__alert" role="alert"><span class="toolbar__alert-text">${icon("alert", 14)} ${escapeHtml(error)}</span><button type="button" class="tb-btn" data-action="settings">${icon("settings", 13)}<span>\u53BB\u8BBE\u7F6E</span></button></div>` : "";
    return `
    <div class="toolbar__row">
      <span class="toolbar__brand">${brandMark(23)}<span>LinguaAI</span></span>
      <span class="toolbar__divider" aria-hidden="true"></span>
      <div class="seg" role="group" aria-label="\u663E\u793A\u6A21\u5F0F">${modeButtons}</div>
      <span class="toolbar__status ${toneError ? "is-error" : ""} ${status === "running" ? "is-running" : ""}" title="${escapeHtml(statusText)}">${escapeHtml(statusText)}</span>
      <div class="toolbar__actions">${actions}</div>
    </div>
    ${alertHtml}
    <div class="toolbar__progress" role="progressbar" aria-label="\u7FFB\u8BD1\u8FDB\u5EA6" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><div class="toolbar__bar" style="width:${progress}%"></div></div>
  `;
  }
  function createOverlay({ onLaunch, onToolbarAction, onPillClick } = {}) {
    const host = document.createElement("linguaai-overlay");
    host.setAttribute("data-linguaai-ui", "overlay");
    host.style.cssText = "all: initial !important; position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 2147483646 !important; pointer-events: none !important; display: block !important;";
    const shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = SHADOW_STYLES;
    shadow.appendChild(style);
    const toast = createToast(shadow);
    const launcher = document.createElement("button");
    launcher.type = "button";
    launcher.className = "launcher";
    launcher.hidden = true;
    launcher.setAttribute("aria-label", "\u7528 LinguaAI \u7FFB\u8BD1\u5F53\u524D\u9875\u9762");
    launcher.title = "LinguaAI \xB7 \u7FFB\u8BD1\u672C\u9875\uFF08Alt+Shift+T\uFF09";
    launcher.innerHTML = `<span class="launcher__mark">${brandMark(27)}</span><span class="launcher__label">\u7FFB\u8BD1\u672C\u9875</span>`;
    launcher.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onLaunch?.();
    });
    shadow.appendChild(launcher);
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "pill";
    pill.hidden = true;
    pill.setAttribute("aria-label", "\u7528 LinguaAI \u7FFB\u8BD1\u9009\u4E2D\u7684\u6587\u5B57");
    pill.title = "\u7FFB\u8BD1\u9009\u4E2D\u6587\u5B57";
    pill.innerHTML = `<span class="pill__mark">${brandMark(18)}</span><span class="pill__text">\u8BD1</span>`;
    pill.addEventListener("mousedown", (event) => event.preventDefault());
    pill.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onPillClick?.();
    });
    shadow.appendChild(pill);
    const toolbar = document.createElement("section");
    toolbar.className = "toolbar";
    toolbar.hidden = true;
    toolbar.setAttribute("role", "region");
    toolbar.setAttribute("aria-label", "LinguaAI \u9875\u9762\u7FFB\u8BD1\u5DE5\u5177\u6761");
    toolbar.addEventListener("click", (event) => {
      const target = event.target?.closest?.("[data-action]");
      if (!target || target.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      onToolbarAction?.(target.dataset.action || "", target.dataset.mode || "");
    });
    shadow.appendChild(toolbar);
    for (const type of ["mousedown", "mouseup", "pointerdown", "pointerup", "click", "dblclick", "contextmenu", "touchstart", "touchend"]) {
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
        toolbar.classList.toggle("is-error", Boolean(currentView.error) || currentView.status === "done" && (currentView.done || 0) === 0 && (currentView.failed || 0) > 0);
        toolbar.classList.toggle("is-stopped", currentView.status === "stopped");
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
      }
    };
  }

  // src/shared/markdown.js
  var ESCAPES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  function escapeHtml2(value) {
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
        out += escapeHtml2(buffer);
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
          out += `<code>${escapeHtml2(code)}</code>`;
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
            out += `<a href="${escapeHtml2(href)}" target="_blank" rel="noopener noreferrer nofollow">${renderInline(linkMatch[1])}</a>`;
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
            out += `<a href="${escapeHtml2(href)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml2(raw)}</a>`;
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
        html += `<pre><code${lang ? ` class="language-${escapeHtml2(lang)}"` : ""}>${escapeHtml2(codeLines.join("\n"))}</code></pre>`;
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

  // src/content/aiClient.js
  var sequence = 0;
  function makeError(message, code = "UNKNOWN") {
    const error = new Error(message || "\u8BF7\u6C42\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002");
    error.name = "LinguaAiClientError";
    error.code = code;
    return error;
  }
  function friendlyDisconnect(rawMessage = "") {
    if (/Receiving end does not exist|Could not establish connection/i.test(rawMessage)) {
      return "\u6269\u5C55\u540E\u53F0\u6682\u65F6\u4E0D\u53EF\u7528\u3002\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\uFF1B\u5982\u679C\u521A\u66F4\u65B0\u8FC7\u6269\u5C55\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u9875\u9762\u3002";
    }
    if (/Extension context invalidated/i.test(rawMessage)) {
      return "\u6269\u5C55\u5DF2\u66F4\u65B0\u6216\u91CD\u65B0\u52A0\u8F7D\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u518D\u8BD5\u3002";
    }
    return "\u4E0E\u6269\u5C55\u540E\u53F0\u7684\u8FDE\u63A5\u4E2D\u65AD\u4E86\uFF0C\u8BF7\u91CD\u8BD5\u3002";
  }
  function startPortTask({ type, payload, onEvent, timeoutMs = 15e4 }) {
    let port = null;
    let settled = false;
    let cancelled = false;
    let timer = null;
    let resolvePromise;
    let rejectPromise;
    const id = `req-${Date.now().toString(36)}-${++sequence}-${Math.random().toString(36).slice(2, 8)}`;
    const promise = new Promise((resolve, reject) => {
      resolvePromise = resolve;
      rejectPromise = reject;
    });
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      timer = null;
      const current = port;
      port = null;
      try {
        current?.disconnect();
      } catch {
      }
    };
    const settle = (fn, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      fn(value);
    };
    try {
      port = chrome.runtime.connect({ name: PORT_NAME });
      port.onMessage.addListener((message) => {
        if (!message || message.id !== id) return;
        if (message.event === PORT_EVENT.OPEN) {
          onEvent?.({ type: "open" });
          return;
        }
        if (message.event === PORT_EVENT.DELTA) {
          onEvent?.({ type: "delta", text: message.text || "" });
          return;
        }
        if (message.event === PORT_EVENT.DONE) {
          onEvent?.({ type: "done", data: message });
          settle(resolvePromise, message);
          return;
        }
        if (message.event === PORT_EVENT.ERROR) {
          const error = makeError(message.message, message.code || "UNKNOWN");
          onEvent?.({ type: "error", message: error.message, code: error.code });
          settle(rejectPromise, error);
        }
      });
      port.onDisconnect.addListener(() => {
        if (settled) return;
        if (cancelled) {
          settle(rejectPromise, makeError("\u5DF2\u505C\u6B62\u3002", "ABORTED"));
          return;
        }
        const lastError = chrome.runtime.lastError?.message || "";
        settle(rejectPromise, makeError(friendlyDisconnect(lastError), "DISCONNECTED"));
      });
      timer = setTimeout(() => {
        settle(rejectPromise, makeError("\u8BF7\u6C42\u8D85\u65F6\u4E86\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", "TIMEOUT"));
      }, timeoutMs);
      port.postMessage({ id, type, payload });
    } catch (error) {
      settle(rejectPromise, makeError(friendlyDisconnect(error?.message || ""), "DISCONNECTED"));
    }
    return {
      promise,
      cancel() {
        if (settled) return;
        cancelled = true;
        settle(rejectPromise, makeError("\u5DF2\u505C\u6B62\u3002", "ABORTED"));
      }
    };
  }
  function isAbortError(error) {
    return error?.code === "ABORTED" || error?.name === "AbortError";
  }

  // src/content/panel.js
  var WORD_CHIPS = ["\u7ED9\u4E2A\u4F8B\u53E5", "\u89E3\u91CA\u7528\u6CD5", "\u6362\u4E2A\u8BF4\u6CD5"];
  var PASSAGE_CHIPS = ["\u603B\u7ED3\u8981\u70B9", "\u89E3\u91CA\u96BE\u53E5", "\u6362\u4E2A\u8BF4\u6CD5"];
  var MIN_PANEL_WIDTH = 320;
  var MIN_PANEL_HEIGHT = 220;
  var PANEL_EDGE_MARGIN = 12;
  var COMPACT_PANEL_WIDTH = 360;
  var RESIZE_CURSORS = {
    n: "ns-resize",
    s: "ns-resize",
    e: "ew-resize",
    w: "ew-resize",
    nw: "nwse-resize",
    ne: "nesw-resize",
    sw: "nesw-resize",
    se: "nwse-resize"
  };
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
        <span class="panel__resize-grip">${icon("resize", 13)}</span>
      </div>`;
  }
  function kindMeta(kind, textLength) {
    if (kind === "word") return { badge: "\u5212\u8BCD\u7CBE\u8BD1", label: "\u8BED\u5883\u91CA\u4E49", word: true };
    if (kind === "phrase") return { badge: "\u77ED\u8BED\u7CBE\u8BD1", label: "\u8BED\u5883\u91CA\u4E49", word: true };
    if (kind === "sentence") return { badge: "\u6574\u53E5\u7FFB\u8BD1", label: "\u53C2\u8003\u8BD1\u6587", word: false };
    if (kind === "passage" && textLength <= 100) return { badge: "\u5212\u8BCD\u7CBE\u8BD1", label: "\u53C2\u8003\u8BD1\u6587", word: false };
    return { badge: "\u6574\u6BB5\u7FFB\u8BD1", label: "\u53C2\u8003\u8BD1\u6587", word: false };
  }
  function setupMarkup() {
    return `
    <section class="panel panel--setup" role="dialog" aria-label="\u8FDE\u63A5\u4F60\u7684 AI" tabindex="-1" data-panel>
      <header class="panel__head" data-drag-handle title="\u6309\u4F4F\u9876\u90E8\u62D6\u52A8\u7A97\u53E3\uFF1B\u62D6\u52A8\u8FB9\u7F18\u6216\u56DB\u89D2\u7F29\u653E\uFF1B\u53CC\u51FB\u590D\u4F4D">
        <div class="panel__brand"><span class="panel__grip" aria-hidden="true">${icon("grip", 16)}</span>${brandMark(25)}<span class="panel__name">LinguaAI</span></div>
        <div class="panel__head-right"><button type="button" class="icon-btn" data-close aria-label="\u5173\u95ED">${icon("close", 17)}</button></div>
      </header>
      <div class="setup">
        <div class="setup__mark">${brandMark(60)}</div>
        <p class="setup__eyebrow">ONE MORE STEP</p>
        <h2 class="setup__title">\u5148\u8FDE\u63A5\u4F60\u7684 AI</h2>
        <p class="setup__lead">\u586B\u5165\u81EA\u5DF1\u7684 API Key\uFF0C\u7FFB\u8BD1\u4F1A\u76F4\u63A5\u53D1\u5F80\u4F60\u9009\u62E9\u7684\u670D\u52A1\u5546\u3002\u6CA1\u6709\u4E2D\u8F6C\u670D\u52A1\u5668\uFF0C\u6CA1\u6709\u5E7F\u544A\uFF0C\u4E5F\u4E0D\u6536\u8BA2\u9605\u8D39\u3002</p>
        <ol class="setup__steps">
          <li><b>1</b><span>\u6253\u5F00\u8BBE\u7F6E\uFF0C\u9009\u62E9 DeepSeek\u3001\u5C0F\u7C73 MiMo\u3001OpenAI\u3001Claude \u6216 Gemini\u3002</span></li>
          <li><b>2</b><span>\u586B\u5165 API Key \u4E0E\u6A21\u578B\u540D\uFF0C\u70B9\u51FB\u300C\u6D4B\u8BD5\u5E76\u8FDE\u63A5\u300D\u3002</span></li>
          <li><b>3</b><span>\u56DE\u5230\u7F51\u9875\uFF0C\u9009\u4E2D\u6587\u5B57\u6216\u70B9\u51FB\u53F3\u4E0B\u89D2\u300C\u8BD1\u300D\u3002</span></li>
        </ol>
        <div class="setup__actions">
          <button type="button" class="btn btn--primary" data-open-settings>${icon("settings", 15)}<span>\u6253\u5F00\u8BBE\u7F6E</span></button>
          <button type="button" class="btn btn--ghost" data-close>\u7A0D\u540E\u518D\u8BF4</button>
        </div>
        <p class="setup__note">${icon("shield", 14)}<span>Key \u53EA\u4FDD\u5B58\u5728\u8FD9\u53F0\u7535\u8111\u7684 Chrome \u6269\u5C55\u5B58\u50A8\u91CC\uFF0C\u7F51\u9875\u811A\u672C\u8BFB\u4E0D\u5230\u5B83\uFF1B\u6269\u5C55\u4E0D\u5305\u542B\u4EFB\u4F55\u7EDF\u8BA1\u4EE3\u7801\u3002</span></p>
      </div>${resizeHandlesMarkup()}
    </section>`;
  }
  function mainMarkup(info) {
    const meta = kindMeta(info.kind, info.text.length);
    const long = info.text.length > 180 || info.text.split("\n").length > 3;
    const chips = (meta.word ? WORD_CHIPS : PASSAGE_CHIPS).map((label) => `<button type="button" class="chip" data-ask="${escapeHtml(label)}">${escapeHtml(label)}</button>`).join("");
    const quoteTag = long ? "button" : "div";
    const quoteAttrs = long ? 'type="button" aria-expanded="false"' : "";
    return `
    <section class="panel" role="dialog" aria-label="LinguaAI \u5212\u8BCD\u7FFB\u8BD1" tabindex="-1" data-panel>
      <header class="panel__head" data-drag-handle title="\u6309\u4F4F\u9876\u90E8\u62D6\u52A8\u7A97\u53E3\uFF1B\u62D6\u52A8\u8FB9\u7F18\u6216\u56DB\u89D2\u7F29\u653E\uFF1B\u53CC\u51FB\u590D\u4F4D">
        <div class="panel__brand">
          <span class="panel__grip" aria-hidden="true">${icon("grip", 16)}</span>
          ${brandMark(25)}
          <span class="panel__name">LinguaAI</span>
          <span class="panel__badge">${meta.badge}</span>
        </div>
        <div class="panel__head-right">
          <span class="panel__lang" title="\u76EE\u6807\u8BED\u8A00">\u2192 ${escapeHtml(info.targetLabel || "\u7B80\u4F53\u4E2D\u6587")}</span>
          <button type="button" class="icon-btn" data-close aria-label="\u5173\u95ED\u9762\u677F">${icon("close", 17)}</button>
        </div>
      </header>
      <div class="panel__scroll" data-scroll>
        <${quoteTag} class="quote ${long ? "is-long" : ""}" ${quoteAttrs} data-quote>
          <span class="quote__label">\u539F\u6587</span>
          <span class="quote__text ${meta.word ? "quote__text--word" : ""} ${long ? "is-clamped" : ""}" data-quote-text>${escapeHtml(info.text)}</span>
          ${long ? `<span class="quote__more"><span data-quote-more>\u5C55\u5F00\u539F\u6587</span>${icon("chevron", 12)}</span>` : ""}
        </${quoteTag}>
        <div class="result-bar">
          <span class="result-label">${meta.label}</span>
          <button type="button" class="copy-btn" data-copy hidden>${icon("copy", 13)}<span>\u590D\u5236</span></button>
        </div>
        <div class="result lq-md" data-result aria-live="polite"></div>
        <div class="skeleton" data-skeleton aria-hidden="true">
          <div class="skeleton__line"></div>
          <div class="skeleton__line"></div>
          <div class="skeleton__line"></div>
          <div class="thinking"><span class="thinking__dots"><i></i><i></i><i></i></span><span>\u6B63\u5728\u7ED3\u5408\u8BED\u5883\u7FFB\u8BD1\u2026</span></div>
        </div>
        <div class="panel-error" data-error hidden role="alert">
          <span class="panel-error__icon">${icon("alert", 13)}</span>
          <div class="panel-error__body">
            <p class="panel-error__text" data-error-text></p>
            <div class="panel-error__actions">
              <button type="button" class="btn btn--primary btn--sm" data-retry>${icon("retry", 13)}<span>\u91CD\u8BD5</span></button>
              <button type="button" class="btn btn--ghost btn--sm" data-settings>${icon("settings", 13)}<span>\u68C0\u67E5 AI \u8BBE\u7F6E</span></button>
            </div>
          </div>
        </div>
        <div class="chips" data-chips hidden>${chips}</div>
        <div class="chat" data-chat hidden></div>
        <form class="ask" data-ask-form hidden autocomplete="off">
          <input class="ask__field" type="text" maxlength="500" placeholder="\u7EE7\u7EED\u95EE AI\u2026" aria-label="\u7EE7\u7EED\u95EE AI" data-ask-input />
          <button type="submit" class="ask__send" data-send aria-label="\u53D1\u9001\u8FFD\u95EE" title="\u53D1\u9001\uFF08Enter\uFF09" disabled>${icon("send", 16)}</button>
        </form>
      </div>
      <footer class="panel__foot">
        <span>\u5212\u8BCD\u4E0E\u8FFD\u95EE\u53EA\u53D1\u9001\u5230\u4F60\u7684 AI \u670D\u52A1\u5546</span>
        <kbd>Esc</kbd>
      </footer>${resizeHandlesMarkup()}
    </section>`;
  }
  function createPanel({ onOpenSettings, onToast, onClose } = {}) {
    let host = null;
    let shadow = null;
    let panelEl = null;
    let els = {};
    let open = false;
    let setupMode = false;
    let info = null;
    let activeRequest = null;
    let initialText = "";
    let history = [];
    let pendingQuestion = null;
    let lastError = null;
    let busy = false;
    let renderTimer = null;
    let chatTimer = null;
    let resizeObserver = null;
    let initialRaw = "";
    let dragState = null;
    let resizeState = null;
    let lastAnchorRect = null;
    function ensureHost() {
      if (host && host.isConnected) return;
      host = document.createElement("linguaai-panel");
      host.setAttribute("data-linguaai-ui", "panel");
      host.style.cssText = "all: initial !important; position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 2147483647 !important; pointer-events: none !important; display: block !important;";
      shadow = host.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = SHADOW_STYLES;
      shadow.appendChild(style);
      for (const type of ["mousedown", "mouseup", "pointerdown", "pointerup", "click", "dblclick", "contextmenu", "touchstart", "touchend"]) {
        host.addEventListener(type, (event) => event.stopPropagation());
      }
      host.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      });
      host.addEventListener("keyup", (event) => event.stopPropagation());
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
      panelEl = shadow.querySelector("[data-panel]");
      els.close = panelEl.querySelectorAll("[data-close]");
      els.close.forEach((button) => button.addEventListener("click", () => close()));
      els.openSettings = panelEl.querySelector("[data-open-settings]");
      els.openSettings?.addEventListener("click", () => onOpenSettings?.());
      bindDrag();
      bindResize();
    }
    function canStartDrag(event) {
      if (!panelEl || !open) return false;
      if (event.pointerType === "mouse" && event.button !== 0) return false;
      return !event.target?.closest?.("button, a, input, textarea, select, [data-no-drag]");
    }
    function beginDrag(event) {
      if (!canStartDrag(event)) return;
      const header = event.currentTarget;
      try {
        header.setPointerCapture?.(event.pointerId);
      } catch {
      }
      const rect = panelEl.getBoundingClientRect();
      dragState = {
        pointerId: event.pointerId,
        header,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top
      };
      panelEl.classList.add("is-dragging");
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
      if (event && event.pointerId !== void 0 && event.pointerId !== dragState.pointerId) return;
      const { header, pointerId } = dragState;
      dragState = null;
      panelEl?.classList.remove("is-dragging");
      try {
        if (header?.hasPointerCapture?.(pointerId)) header.releasePointerCapture(pointerId);
      } catch {
      }
      if (event) event.preventDefault();
    }
    function resetPanelPosition() {
      if (!panelEl || dragState || resizeState) return;
      panelEl.classList.remove("is-resized", "is-resizing", "is-compact");
      panelEl.style.width = "";
      panelEl.style.height = "";
      positionPanel(lastAnchorRect);
      keepInViewport();
    }
    function bindDrag() {
      const header = panelEl?.querySelector("[data-drag-handle]");
      if (!header) return;
      header.addEventListener("pointerdown", beginDrag);
      header.addEventListener("pointermove", moveDrag);
      header.addEventListener("pointerup", endDrag);
      header.addEventListener("pointercancel", endDrag);
      header.addEventListener("lostpointercapture", () => endDrag());
      header.addEventListener("dblclick", (event) => {
        if (event.target?.closest?.("button, a, input, textarea, select")) return;
        event.preventDefault();
        resetPanelPosition();
      });
    }
    function updateCompact(width) {
      if (!panelEl) return;
      panelEl.classList.toggle("is-compact", width < COMPACT_PANEL_WIDTH);
    }
    function beginResize(event) {
      if (!panelEl || !open) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const handle = event.currentTarget;
      const dir = handle?.dataset?.resize;
      if (!dir || !RESIZE_CURSORS[dir]) return;
      event.preventDefault();
      event.stopPropagation();
      try {
        handle.setPointerCapture?.(event.pointerId);
      } catch {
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
        prevUserSelect: rootStyle.userSelect
      };
      panelEl.style.width = `${Math.round(rect.width)}px`;
      panelEl.style.height = `${Math.round(rect.height)}px`;
      panelEl.style.left = `${Math.round(rect.left)}px`;
      panelEl.style.top = `${Math.round(rect.top)}px`;
      panelEl.classList.add("is-resized", "is-resizing");
      updateCompact(rect.width);
      rootStyle.cursor = resizeState.cursor;
      rootStyle.userSelect = "none";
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
      if (s.dir.includes("w")) {
        width = clamp(s.width - dx, minWidth, Math.min(maxWidth, right - margin));
        left = right - width;
      } else if (s.dir.includes("e")) {
        width = clamp(s.width + dx, minWidth, Math.min(maxWidth, vw - margin - s.left));
      }
      if (s.dir.includes("n")) {
        height = clamp(s.height - dy, minHeight, Math.min(maxHeight, bottom - margin));
        top = bottom - height;
      } else if (s.dir.includes("s")) {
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
      if (event && event.pointerId !== void 0 && event.pointerId !== resizeState.pointerId) return;
      const { handle, pointerId, prevCursor, prevUserSelect } = resizeState;
      resizeState = null;
      panelEl?.classList.remove("is-resizing");
      const rootStyle = document.documentElement.style;
      rootStyle.cursor = prevCursor || "";
      rootStyle.userSelect = prevUserSelect || "";
      try {
        if (handle?.hasPointerCapture?.(pointerId)) handle.releasePointerCapture(pointerId);
      } catch {
      }
      if (event) event.preventDefault();
      keepInViewport();
    }
    function bindResize() {
      if (!panelEl) return;
      panelEl.querySelectorAll("[data-resize]").forEach((handle) => {
        handle.addEventListener("pointerdown", beginResize);
        handle.addEventListener("pointermove", moveResize);
        handle.addEventListener("pointerup", endResize);
        handle.addEventListener("pointercancel", endResize);
        handle.addEventListener("lostpointercapture", () => endResize());
      });
    }
    function positionPanel(anchorRect) {
      if (!panelEl) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      panelEl.style.visibility = "hidden";
      panelEl.style.left = "12px";
      panelEl.style.top = "12px";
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
      panelEl.style.visibility = "";
    }
    function keepInViewport() {
      if (!panelEl || !open || dragState || resizeState) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let rect = panelEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (panelEl.classList.contains("is-resized")) {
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
      if (typeof ResizeObserver === "function" && panelEl) {
        resizeObserver = new ResizeObserver(() => keepInViewport());
        resizeObserver.observe(panelEl);
      }
    }
    function scrollToBottom(force = false) {
      if (!els.scroll) return;
      const nearBottom = els.scroll.scrollHeight - els.scroll.scrollTop - els.scroll.clientHeight < 96;
      if (force || nearBottom) els.scroll.scrollTop = els.scroll.scrollHeight;
    }
    function openSetup({ anchorRect } = {}) {
      ensureHost();
      closeCurrent();
      open = true;
      setupMode = true;
      lastAnchorRect = anchorRect || null;
      const wrapper = document.createElement("div");
      wrapper.innerHTML = setupMarkup();
      panelEl = wrapper.firstElementChild;
      shadow.appendChild(panelEl);
      bindCommon();
      positionPanel(lastAnchorRect);
      attachResizeObserver();
      keepInViewport();
      panelEl.querySelector("[data-open-settings]")?.focus({ preventScroll: true });
    }
    function bindMainEvents() {
      els.scroll = panelEl.querySelector("[data-scroll]");
      els.result = panelEl.querySelector("[data-result]");
      els.resultBar = panelEl.querySelector(".result-bar");
      els.copy = panelEl.querySelector("[data-copy]");
      els.skeleton = panelEl.querySelector("[data-skeleton]");
      els.error = panelEl.querySelector("[data-error]");
      els.errorText = panelEl.querySelector("[data-error-text]");
      els.retry = panelEl.querySelector("[data-retry]");
      els.settings = panelEl.querySelector("[data-settings]");
      els.chips = panelEl.querySelector("[data-chips]");
      els.chat = panelEl.querySelector("[data-chat]");
      els.ask = panelEl.querySelector("[data-ask-form]");
      els.askInput = panelEl.querySelector("[data-ask-input]");
      els.send = panelEl.querySelector("[data-send]");
      els.quote = panelEl.querySelector("[data-quote]");
      els.quoteText = panelEl.querySelector("[data-quote-text]");
      els.quoteMore = panelEl.querySelector("[data-quote-more]");
      els.dots = '<span class="thinking__dots"><i></i><i></i><i></i></span>';
      els.quote?.addEventListener("click", () => {
        if (!els.quote.classList.contains("is-long")) return;
        const expanded = els.quote.classList.toggle("is-expanded");
        els.quoteText.classList.toggle("is-clamped", !expanded);
        els.quote.setAttribute("aria-expanded", String(expanded));
        if (els.quoteMore) els.quoteMore.textContent = expanded ? "\u6536\u8D77\u539F\u6587" : "\u5C55\u5F00\u539F\u6587";
        keepInViewport();
      });
      els.copy.addEventListener("click", async () => {
        if (!initialText.trim()) return;
        const ok = await copyText(initialText.trim());
        if (ok) {
          els.copy.classList.add("is-copied");
          els.copy.innerHTML = `${icon("check", 13)}<span>\u5DF2\u590D\u5236</span>`;
          onToast?.("\u5DF2\u590D\u5236\u8BD1\u6587");
          setTimeout(() => {
            if (!els.copy || !els.copy.isConnected) return;
            els.copy.classList.remove("is-copied");
            els.copy.innerHTML = `${icon("copy", 13)}<span>\u590D\u5236</span>`;
          }, 1700);
        } else {
          onToast?.("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9\u8BD1\u6587\u590D\u5236");
        }
      });
      els.retry.addEventListener("click", () => {
        if (!lastError) return;
        const phase = lastError.phase;
        els.error.hidden = true;
        lastError = null;
        if (phase === "chat" && pendingQuestion) sendQuestion(pendingQuestion);
        else startInitial();
      });
      els.settings.addEventListener("click", () => onOpenSettings?.());
      els.chips.addEventListener("click", (event) => {
        const chip = event.target.closest?.("[data-ask]");
        if (!chip || busy || activeRequest) return;
        sendQuestion(chip.dataset.ask || "");
      });
      els.ask.addEventListener("submit", (event) => {
        event.preventDefault();
        if (busy || activeRequest) return;
        const value = els.askInput.value.trim();
        if (!value) {
          els.askInput.focus();
          return;
        }
        els.askInput.value = "";
        sendQuestion(value);
      });
      els.askInput.addEventListener("input", updateSendButton);
    }
    function updateSendButton() {
      if (!els.send || !els.askInput) return;
      els.send.disabled = busy || !els.askInput.value.trim();
    }
    function setAskBusy(value) {
      busy = value;
      if (!els.ask || !els.askInput) return;
      els.askInput.disabled = value;
      els.askInput.placeholder = value ? "\u6B63\u5728\u601D\u8003\u2026" : "\u7EE7\u7EED\u95EE AI\u2026";
      els.chips.querySelectorAll("button").forEach((button) => {
        button.disabled = value;
      });
      updateSendButton();
    }
    function showError(message, code) {
      lastError = { message, code: code || "UNKNOWN", phase: currentPhase };
      els.errorText.textContent = message;
      els.error.hidden = false;
      const label = els.retry.querySelector("span");
      if (label) label.textContent = currentPhase === "chat" ? "\u91CD\u8BD5\u8FFD\u95EE" : "\u91CD\u8BD5";
      keepInViewport();
    }
    let currentPhase = "initial";
    function startInitial() {
      currentPhase = "initial";
      cancelActive();
      clearTimers();
      initialText = "";
      history = [];
      pendingQuestion = null;
      lastError = null;
      busy = false;
      els.result.innerHTML = "";
      els.result.classList.remove("is-streaming");
      els.resultBar.hidden = false;
      els.copy.hidden = true;
      els.copy.classList.remove("is-copied");
      els.copy.innerHTML = `${icon("copy", 13)}<span>\u590D\u5236</span>`;
      els.skeleton.hidden = false;
      els.error.hidden = true;
      els.chips.hidden = true;
      els.chat.hidden = true;
      els.chat.innerHTML = "";
      els.ask.hidden = true;
      els.askInput.value = "";
      els.askInput.disabled = true;
      els.askInput.placeholder = "\u7EE7\u7EED\u95EE AI\u2026";
      els.chips.querySelectorAll("button").forEach((button) => {
        button.disabled = false;
      });
      setAskBusy(true);
      els.scroll.scrollTop = 0;
      keepInViewport();
      const request = startPortTask({
        type: TASK.TRANSLATE_SELECTION,
        payload: { text: info.text, kind: info.kind, context: info.context },
        onEvent: (event) => {
          if (event.type !== "delta" || activeRequest !== request) return;
          initialText += event.text;
          if (renderTimer) return;
          renderTimer = setTimeout(() => {
            renderTimer = null;
            if (!open || activeRequest !== request || !els.result) return;
            els.skeleton.hidden = true;
            els.result.classList.add("is-streaming");
            els.result.innerHTML = renderMarkdown(initialText);
            els.copy.hidden = !initialText.trim();
            scrollToBottom();
            keepInViewport();
          }, 55);
        }
      });
      activeRequest = request;
      request.promise.then((message) => {
        if (activeRequest !== request) return;
        activeRequest = null;
        if (renderTimer) {
          clearTimeout(renderTimer);
          renderTimer = null;
        }
        if (!initialText.trim() && typeof message.text === "string") initialText = message.text;
        finishInitial();
      }).catch((error) => {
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
        failInitial(new Error("\u6A21\u578B\u6CA1\u6709\u8FD4\u56DE\u5185\u5BB9\uFF0C\u8BF7\u91CD\u8BD5\u6216\u66F4\u6362\u6A21\u578B\u3002"));
        return;
      }
      initialText = finalText;
      els.skeleton.hidden = true;
      els.result.classList.remove("is-streaming");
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
      els.result.classList.remove("is-streaming");
      if (initialText.trim()) {
        els.result.innerHTML = renderMarkdown(initialText);
        els.copy.hidden = false;
      } else {
        els.result.innerHTML = "";
        els.copy.hidden = true;
      }
      els.chips.hidden = true;
      els.chat.hidden = true;
      els.ask.hidden = true;
      setAskBusy(false);
      currentPhase = "initial";
      showError(error?.message || "\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002", error?.code);
      keepInViewport();
    }
    function sendQuestion(rawQuestion) {
      const question = String(rawQuestion || "").trim();
      if (!question || activeRequest) return;
      currentPhase = "chat";
      pendingQuestion = question;
      lastError = null;
      els.error.hidden = true;
      els.chat.hidden = false;
      const userBubble = document.createElement("div");
      userBubble.className = "chat-msg chat-msg--user";
      userBubble.textContent = question;
      els.chat.appendChild(userBubble);
      const assistantBubble = document.createElement("div");
      assistantBubble.className = "chat-msg chat-msg--assistant is-streaming";
      const assistantBody = document.createElement("div");
      assistantBody.className = "lq-md";
      assistantBody.innerHTML = `<p><span class="thinking">${els.dots}<span>\u6B63\u5728\u601D\u8003\u2026</span></span></p>`;
      assistantBubble.appendChild(assistantBody);
      els.chat.appendChild(assistantBubble);
      setAskBusy(true);
      scrollToBottom(true);
      keepInViewport();
      let replyText = "";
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
          message: question
        },
        onEvent: (event) => {
          if (event.type !== "delta" || activeRequest !== request) return;
          replyText += event.text;
          if (chatTimer) return;
          chatTimer = setTimeout(() => {
            chatTimer = null;
            paint();
          }, 55);
        }
      });
      activeRequest = request;
      request.promise.then((message) => {
        if (activeRequest !== request) return;
        activeRequest = null;
        if (chatTimer) {
          clearTimeout(chatTimer);
          chatTimer = null;
        }
        if (!replyText.trim() && typeof message.text === "string") replyText = message.text;
        const finalReply = replyText.trim();
        if (!finalReply) {
          userBubble.remove();
          assistantBubble.remove();
          setAskBusy(false);
          showError("\u6A21\u578B\u6CA1\u6709\u8FD4\u56DE\u5185\u5BB9\uFF0C\u8BF7\u91CD\u8BD5\u6216\u6362\u4E00\u79CD\u95EE\u6CD5\u3002", "BAD_RESPONSE");
          return;
        }
        assistantBody.innerHTML = renderMarkdown(finalReply);
        assistantBubble.classList.remove("is-streaming");
        history.push({ role: "user", content: question }, { role: "assistant", content: finalReply });
        pendingQuestion = null;
        setAskBusy(false);
        updateSendButton();
        scrollToBottom();
        keepInViewport();
      }).catch((error) => {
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
        showError(error?.message || "\u8FFD\u95EE\u5931\u8D25\u4E86\uFF0C\u8BF7\u91CD\u8BD5\u3002", error?.code);
      });
    }
    function openMain(options) {
      ensureHost();
      closeCurrent();
      open = true;
      setupMode = false;
      lastAnchorRect = options.anchorRect || null;
      info = {
        text: String(options.text || "").trim(),
        kind: options.kind || "passage",
        context: options.context || { title: "", sentence: "", site: "" },
        targetLabel: options.targetLabel || "\u7B80\u4F53\u4E2D\u6587"
      };
      const wrapper = document.createElement("div");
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
      initialText = "";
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
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!open || isOurUiEvent(event)) return;
        close();
      },
      true
    );
    window.addEventListener("resize", () => keepInViewport());
    window.addEventListener("blur", () => {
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
      }
    };
  }

  // src/shared/text.js
  function classifySelection(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed) return "passage";
    if (/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(trimmed)) {
      if (trimmed.length <= 12 && !/[。！？.!?]/.test(trimmed)) return "word";
      if (trimmed.length <= 40 && !/[。！？.!?]/.test(trimmed)) return "phrase";
      if (trimmed.length <= 100 && !/\n/.test(trimmed)) return "sentence";
      return "passage";
    }
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length <= 1) return "word";
    if (words.length <= 4 && trimmed.length <= 48 && !/[.!?。！？]$/.test(trimmed)) return "phrase";
    if (words.length <= 40 && !/\n/.test(trimmed)) return "sentence";
    return "passage";
  }
  function normalizeInlineText(text) {
    return String(text ?? "").replace(/\u00a0/g, " ").replace(/[\t\f\v ]+/g, " ").replace(/\s*\n\s*/g, " ").replace(/ {2,}/g, " ").trim();
  }

  // src/content/selection.js
  var BLOCK_DISPLAY = /^(block|flow-root|list-item|table-cell|table-caption|flex|grid|table-row|table-row-group|table-header-group|table-footer-group)$/;
  function isEditableOrOurUi(element) {
    if (!element) return false;
    if (element.closest?.("linguaai-overlay, linguaai-panel")) return true;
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
    const raw = normalizeInlineText(block?.innerText || block?.textContent || "");
    if (!raw) return "";
    if (raw.length <= 620) return raw;
    const needle = selectedText.slice(0, 64).toLowerCase();
    const index = raw.toLowerCase().indexOf(needle);
    if (index === -1) return `${raw.slice(0, 600)}\u2026`;
    const start = Math.max(0, index - 230);
    const end = Math.min(raw.length, index + selectedText.length + 250);
    return `${start > 0 ? "\u2026" : ""}${raw.slice(start, end).trim()}${end < raw.length ? "\u2026" : ""}`;
  }
  function readSelection({ includeContext = true } = {}) {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
    const rawText = selection.toString();
    const text = rawText.replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (!text) return null;
    const range = selection.getRangeAt(0);
    const startElement = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer : range.startContainer.parentElement;
    if (isEditableOrOurUi(startElement) || isEditableOrOurUi(range.commonAncestorContainer?.parentElement)) {
      return null;
    }
    const rect = range.getBoundingClientRect();
    const clientRects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    const lastRect = clientRects.length ? clientRects[clientRects.length - 1] : rect;
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight
    };
    const context = {
      title: document.title || "",
      sentence: includeContext ? buildSentenceContext(range, text) : "",
      site: location.hostname || ""
    };
    return {
      text,
      kind: classifySelection(text),
      tooLong: text.length > 12e3,
      wordCount: text.split(/\s+/).filter(Boolean).length,
      rect: {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height
      },
      pillRect: {
        left: lastRect.left,
        right: lastRect.right,
        top: lastRect.top,
        bottom: lastRect.bottom,
        width: lastRect.width,
        height: lastRect.height
      },
      viewport,
      context
    };
  }

  // src/content/page.js
  var SKIP_TAGS = /* @__PURE__ */ new Set([
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "TEMPLATE",
    "SVG",
    "MATH",
    "CANVAS",
    "IFRAME",
    "FRAME",
    "OBJECT",
    "EMBED",
    "VIDEO",
    "AUDIO",
    "SOURCE",
    "TRACK",
    "IMG",
    "PICTURE",
    "MAP",
    "AREA",
    "PRE",
    "TEXTAREA",
    "INPUT",
    "SELECT",
    "OPTION",
    "OPTGROUP",
    "BUTTON",
    "NAV",
    "FOOTER",
    "HEAD",
    "TITLE",
    "LINK",
    "META",
    "DIALOG",
    "HR",
    "CITE"
  ]);
  var SKIP_ROLES = /* @__PURE__ */ new Set([
    "navigation",
    "contentinfo",
    "menu",
    "menubar",
    "toolbar",
    "tablist",
    "button",
    "banner",
    "search",
    "dialog",
    "alertdialog",
    "status"
  ]);
  var BLOCK_DISPLAYS = /* @__PURE__ */ new Set([
    "block",
    "flow-root",
    "list-item",
    "table-cell",
    "table-caption",
    "flex",
    "grid",
    "table",
    "table-row",
    "table-row-group",
    "table-header-group",
    "table-footer-group"
  ]);
  var INSIDE_PLACEMENT_TAGS = /* @__PURE__ */ new Set(["TD", "TH", "DT", "DD", "CAPTION", "SUMMARY"]);
  var FATAL_CODES = /* @__PURE__ */ new Set(["AUTH", "HOST_PERMISSION", "NOT_CONFIGURED", "RATE_LIMIT"]);
  var MAX_UNITS = 1600;
  var MAX_VISITED = 14e3;
  var MAX_SEGMENTS = 800;
  var MAX_TOTAL_CHARS = 12e4;
  var MAX_BATCH_SEGMENTS = 12;
  var MAX_BATCH_CHARS = 1500;
  function shouldSkipElement(element) {
    const tag = element.tagName;
    if (SKIP_TAGS.has(tag)) return true;
    if (element.hasAttribute("hidden")) return true;
    if (element.getAttribute("aria-hidden") === "true") return true;
    if (element.getAttribute("translate") === "no") return true;
    if (element.classList.contains("notranslate")) return true;
    if (element.hasAttribute("data-linguaai") || element.hasAttribute("data-linguaai-ui") || element.hasAttribute("data-linguaai-translation") || element.hasAttribute("data-linguaai-src") || element.hasAttribute("data-linguaai-src-inline")) {
      return true;
    }
    if ((element.id || "").startsWith("linguaai-")) return true;
    if (element.isContentEditable) return true;
    const role = (element.getAttribute("role") || "").toLowerCase();
    if (SKIP_ROLES.has(role)) return true;
    if (role === "dialog" && element.getAttribute("aria-modal") === "true") return true;
    if (tag === "HEADER") {
      const parent = element.parentElement;
      if (parent === document.body || parent === document.documentElement || element.getAttribute("role") === "banner") return true;
    }
    return false;
  }
  function isHiddenStyle(style) {
    return style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse";
  }
  function isBlockStyle(style) {
    return BLOCK_DISPLAYS.has(style.display);
  }
  function createStyleCache() {
    const cache = /* @__PURE__ */ new WeakMap();
    return (element) => {
      let style = cache.get(element);
      if (!style) {
        style = getComputedStyle(element);
        cache.set(element, style);
      }
      return style;
    };
  }
  function collectOwnText(element, getStyle) {
    const chunks = [];
    let parts = [];
    let lastTextNode = null;
    let pendingBreak = false;
    let hasNestedBlock = false;
    const flushChunk = () => {
      const text = normalizeInlineText(parts.join(""));
      if (text) chunks.push({ text, lastTextNode });
      parts = [];
      lastTextNode = null;
    };
    const visit = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const data = node.nodeValue || "";
        if (!data) return;
        if (pendingBreak) {
          if (!data.trim()) return;
          parts.push(" ");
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
      if (el.tagName === "BR") {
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
      text: chunks.map((chunk) => chunk.text).join(" "),
      lastTextNode: chunks.length ? chunks[chunks.length - 1].lastTextNode : null,
      hasNestedBlock,
      chunks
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
    const base = String(targetLanguage || "zh-CN").toLowerCase().split("-")[0];
    if (!["zh", "ja", "ko"].includes(base)) return false;
    const letters = text.match(new RegExp("\\p{L}", "gu")) || [];
    if (letters.length < 4) return false;
    let matches = 0;
    if (base === "zh") matches = (text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g) || []).length;
    else if (base === "ja") matches = (text.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/g) || []).length;
    else matches = (text.match(/[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/g) || []).length;
    return matches / letters.length >= 0.5;
  }
  function isTranslatableText(text, targetLanguage) {
    if (text.length < 2) return false;
    const letters = text.match(new RegExp("\\p{L}", "gu"));
    if (!letters || letters.length < 2) return false;
    if (isPredominantlyTargetLanguage(text, targetLanguage)) return false;
    return true;
  }
  function extractPageUnits({ root = document.body, targetLanguage = "zh-CN" } = {}) {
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
          for (const chunk of own.chunks) {
            if (units.length >= MAX_UNITS) break;
            if (chunk.text.length < 2 || chunk.text.length > 12e3) continue;
            if (!isTranslatableText(chunk.text, targetLanguage)) continue;
            units.push({
              element,
              text: chunk.text,
              placement: "range",
              anchorEl: null,
              rangeAfterNode: chunk.lastTextNode
            });
          }
        } else {
          const text = normalizeInlineText(own.text);
          if (text.length >= 2 && text.length <= 12e3 && isTranslatableText(text, targetLanguage)) {
            const anchorEl = findNextBlockAfter(element, own.lastTextNode, getStyle);
            let placement = "after";
            if (INSIDE_PLACEMENT_TAGS.has(element.tagName) || own.hasNestedBlock) {
              placement = anchorEl ? "before" : "inside";
            } else if (element.tagName === "LI") {
              placement = "after";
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
  function buildSegments(units, { maxSegments = MAX_SEGMENTS, maxTotalChars = MAX_TOTAL_CHARS } = {}) {
    const byText = /* @__PURE__ */ new Map();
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
        status: "pending",
        translation: "",
        error: "",
        fatal: false
      };
      byText.set(unit.text, segment);
      segments.push(segment);
      totalChars += unit.text.length;
    }
    return { segments, truncated };
  }
  function buildBatches(segments, { maxSegments = MAX_BATCH_SEGMENTS, maxChars = MAX_BATCH_CHARS } = {}) {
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
    const attribute = unit.placement === "after" ? "data-linguaai-src" : "data-linguaai-src-inline";
    if (on) element.setAttribute(attribute, "1");
    else element.removeAttribute(attribute);
  }
  function removeUnitTerminal(unit) {
    if (unit.terminal) {
      try {
        unit.terminal.remove();
      } catch {
      }
      unit.terminal = null;
    }
  }
  function insertTerminal(unit, node) {
    const element = unit.element;
    try {
      if (unit.placement === "range") {
        const anchor = unit.rangeAfterNode;
        if (anchor?.isConnected) {
          const range = document.createRange();
          range.setStartAfter(anchor);
          range.collapse(true);
          range.insertNode(node);
        } else {
          element.appendChild(node);
        }
      } else if (unit.placement === "after") {
        element.insertAdjacentElement("afterend", node);
      } else if (unit.placement === "before" && unit.anchorEl?.parentNode === element) {
        element.insertBefore(node, unit.anchorEl);
      } else {
        element.appendChild(node);
      }
    } catch {
    }
  }
  function buildTerminal(segment, targetLanguage) {
    const node = document.createElement("div");
    node.setAttribute("data-linguaai-translation", "1");
    node.setAttribute("data-linguaai", "1");
    node.setAttribute("lang", targetLanguage || "zh-CN");
    if (segment.status === "failed") {
      node.classList.add("linguaai-translation-error");
      const message = document.createElement("span");
      message.textContent = "\u7FFB\u8BD1\u5931\u8D25";
      if (segment.error) message.title = segment.error;
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "linguaai-retry-btn";
      retry.setAttribute("data-linguaai-retry", segment.id);
      retry.textContent = "\u91CD\u8BD5";
      if (segment.error) retry.title = segment.error;
      node.append(message, retry);
    } else {
      node.textContent = segment.translation;
    }
    return node;
  }
  function createPageTranslation({ units, settings, pageTitle = document.title, onUpdate = () => {
  } }) {
    const html = document.documentElement;
    const { segments, truncated: initialTruncated } = buildSegments(units);
    const batches = buildBatches(segments);
    const activeRequests = /* @__PURE__ */ new Set();
    let mode = settings.page?.defaultMode === "translation" ? "translation" : "bilingual";
    let styleName = settings.page?.renderStyle || "border";
    let status = "idle";
    let generation = 0;
    let toolbarVisible = true;
    let fatalError = null;
    let errorMessage = "";
    let errorCode = "";
    let noCache = false;
    const truncated = initialTruncated;
    const targetLanguage = settings.targetLanguage || "zh-CN";
    function applyHtmlAttributes() {
      html.setAttribute("data-linguaai-mode", mode);
      html.setAttribute("data-linguaai-style", styleName);
      html.setAttribute("data-linguaai-active", "1");
    }
    applyHtmlAttributes();
    function snapshot() {
      let done = 0;
      let failed = 0;
      for (const segment of segments) {
        if (segment.status === "done") done += 1;
        else if (segment.status === "failed") failed += 1;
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
        visible: toolbarVisible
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
        }
      }
      activeRequests.clear();
    }
    function applySegment(segment) {
      for (const unit of segment.units) {
        if (!unit.element?.isConnected) continue;
        if (segment.status === "failed" && segment.fatal) {
          removeUnitTerminal(unit);
          setSourceMarker(unit, false);
          continue;
        }
        removeUnitTerminal(unit);
        setSourceMarker(unit, true);
        const node = buildTerminal(segment, targetLanguage);
        if (segment.status !== "failed") {
          const rawSize = parseFloat(getComputedStyle(unit.element).fontSize) || 16;
          const isHeading = /^H[1-6]$/.test(unit.element.tagName);
          const size = isHeading ? Math.min(19, Math.max(14, rawSize * 0.55)) : Math.min(20, Math.max(12.5, rawSize));
          node.style.setProperty("font-size", `${Math.round(size * 10) / 10}px`, "important");
          if (styleName !== "card") {
            const computed = getComputedStyle(unit.element);
            if (computed.color) node.style.setProperty("color", computed.color, "important");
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
      if (status === "running") return;
      status = "running";
      fatalError = null;
      errorMessage = "";
      errorCode = "";
      toolbarVisible = true;
      const gen = ++generation;
      emit();
      const queue = batches.filter((batch) => batch.some((segment) => segment.status !== "done"));
      let fatal = null;
      const worker = async () => {
        while (true) {
          if (gen !== generation || status !== "running" || fatal) return;
          const batch = queue.shift();
          if (!batch) return;
          const pending = batch.filter((segment) => segment.status !== "done");
          if (!pending.length) continue;
          for (const segment of pending) {
            segment.status = "pending";
            segment.error = "";
            for (const unit of segment.units) removeUnitTerminal(unit);
          }
          emit();
          try {
            const payload = {
              segments: pending.map((segment) => ({ id: segment.id, text: segment.text })),
              pageTitle
            };
            if (noCache) payload.bypassCache = true;
            const result = await requestBatch(payload);
            if (gen !== generation || status !== "running") return;
            const translations = result.translations || {};
            const failedIds = new Set((result.failed || []).map(String));
            for (const segment of pending) {
              const value = translations[segment.id];
              if (failedIds.has(segment.id) || typeof value !== "string" || !value.trim()) {
                segment.status = "failed";
                segment.error = "\u8FD9\u6BB5\u672A\u80FD\u5B8C\u6210\u7FFB\u8BD1\uFF0C\u70B9\u51FB\u91CD\u8BD5\u3002";
                segment.fatal = false;
                applySegment(segment);
              } else {
                segment.status = "done";
                segment.translation = value.trim();
                segment.error = "";
                segment.fatal = false;
                applySegment(segment);
              }
            }
          } catch (error) {
            if (gen !== generation || status !== "running") return;
            if (isAbortError(error)) return;
            const code = error?.code || "UNKNOWN";
            const message = error?.message || "\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
            const isFatal = FATAL_CODES.has(code);
            for (const segment of pending) {
              segment.status = "failed";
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
        if (gen !== generation || status !== "running") return;
        fatal = { message: error?.message || "\u7FFB\u8BD1\u4EFB\u52A1\u610F\u5916\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u8BD5\u3002", code: error?.code || "UNKNOWN" };
      }
      if (gen !== generation || status !== "running") return;
      if (fatal) {
        for (const segment of segments) {
          if (segment.status !== "done") {
            segment.status = "failed";
            segment.error = fatal.message;
            segment.fatal = true;
            applySegment(segment);
          }
        }
      }
      status = "done";
      fatalError = fatal;
      errorMessage = fatal?.message || "";
      errorCode = fatal?.code || "";
      noCache = false;
      emit();
    }
    function kickRun() {
      run().catch((error) => {
        if (isAbortError(error)) return;
        status = "done";
        fatalError = { message: error?.message || "\u7FFB\u8BD1\u4EFB\u52A1\u610F\u5916\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u8BD5\u3002", code: error?.code || "UNKNOWN" };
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
        if (status !== "running") return;
        generation += 1;
        abortActive();
        status = "stopped";
        emit();
      },
      retryUnfinished() {
        if (status === "running") return;
        fatalError = null;
        errorMessage = "";
        errorCode = "";
        for (const segment of segments) {
          if (segment.status === "failed") {
            segment.status = "pending";
            segment.error = "";
            segment.fatal = false;
            for (const unit of segment.units) removeUnitTerminal(unit);
          }
        }
        noCache = false;
        kickRun();
      },
      retrySegment(id) {
        if (status === "running") return;
        const segment = segments.find((item) => item.id === String(id));
        if (!segment || segment.status === "done") return;
        segment.status = "pending";
        segment.error = "";
        segment.fatal = false;
        for (const unit of segment.units) removeUnitTerminal(unit);
        fatalError = null;
        errorMessage = "";
        errorCode = "";
        noCache = false;
        kickRun();
      },
      restart({ fresh = true } = {}) {
        generation += 1;
        abortActive();
        for (const segment of segments) {
          clearSegmentVisual(segment);
          segment.status = "pending";
          segment.translation = "";
          segment.error = "";
          segment.fatal = false;
        }
        status = "idle";
        fatalError = null;
        errorMessage = "";
        errorCode = "";
        noCache = fresh;
        applyHtmlAttributes();
        kickRun();
      },
      setMode(nextMode) {
        if (!["bilingual", "translation", "original"].includes(nextMode)) return;
        mode = nextMode;
        applyHtmlAttributes();
        emit();
      },
      setStyle(nextStyle) {
        if (!["border", "underline", "card"].includes(nextStyle)) return;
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
        html.removeAttribute("data-linguaai-mode");
        html.removeAttribute("data-linguaai-style");
        html.removeAttribute("data-linguaai-active");
        status = "destroyed";
      }
    };
  }

  // src/content/index.js
  var FALLBACK_SETTINGS = {
    configured: false,
    provider: "openai",
    providerLabel: "AI \u670D\u52A1",
    targetLanguage: "zh-CN",
    targetLanguageLabel: "\u7B80\u4F53\u4E2D\u6587",
    style: "natural",
    selection: { trigger: "button", includeContext: true },
    page: { showLauncher: true, renderStyle: "border", defaultMode: "bilingual" },
    excludedSites: [],
    cacheEnabled: true
  };
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function normalizePublic(raw) {
    const input = raw && typeof raw === "object" ? raw : {};
    return {
      ...FALLBACK_SETTINGS,
      ...input,
      selection: { ...FALLBACK_SETTINGS.selection, ...input.selection || {} },
      page: { ...FALLBACK_SETTINGS.page, ...input.page || {} },
      excludedSites: Array.isArray(input.excludedSites) ? input.excludedSites : []
    };
  }
  function matchesExcluded(hostname, sites) {
    const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
    if (!host) return false;
    return (sites || []).some((site) => {
      const pattern = String(site).trim().toLowerCase().replace(/^\*\./, "").replace(/^\.+/, "");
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
      panelOpenMode: null
    };
    let overlay;
    let panel;
    function openOptions(section = "ai") {
      try {
        chrome.runtime.sendMessage({ type: MSG.OPEN_OPTIONS, section }).catch(() => {
        });
      } catch {
      }
    }
    function launcherHiddenForLanguage() {
      const targetBase = String(state.settings.targetLanguage || "zh-CN").toLowerCase().split("-")[0];
      const pageBase = String(document.documentElement.lang || "").toLowerCase().split("-")[0];
      return Boolean(pageBase && pageBase === targetBase);
    }
    function sessionActive() {
      return Boolean(state.session && state.session.snapshot().status !== "destroyed");
    }
    function refreshLauncher() {
      const snap = state.session?.snapshot();
      const toolbarVisible = Boolean(sessionActive() && snap?.toolbarVisible);
      const setupOpen = panel?.isOpen() && panel.isSetup();
      const shouldShow = state.ready && !state.excluded && state.settings.page.showLauncher && !toolbarVisible && !setupOpen && !launcherHiddenForLanguage();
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
        }
      }
      overlay.hideToolbar();
      refreshLauncher();
    }
    function handleSessionUpdate(snapshot) {
      if (!snapshot || snapshot.status === "destroyed") return;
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
        overlay.toast.show("\u5F53\u524D\u7AD9\u70B9\u5DF2\u5728\u6392\u9664\u5217\u8868\u4E2D\uFF0C\u53EF\u5728\u8BBE\u7F6E\u4E2D\u8C03\u6574\u3002");
        return { ok: false, error: "\u5F53\u524D\u7AD9\u70B9\u5DF2\u5728\u6392\u9664\u5217\u8868\u4E2D\u3002", code: "EXCLUDED" };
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
        return { ok: false, error: "\u8BF7\u5148\u8FDE\u63A5\u4F60\u7684 AI\u3002", code: "NOT_CONFIGURED", setup: true };
      }
      hidePill();
      let units;
      try {
        units = extractPageUnits({ targetLanguage: state.settings.targetLanguage });
      } catch {
        overlay.toast.show("\u8BFB\u53D6\u9875\u9762\u6B63\u6587\u65F6\u51FA\u9519\u4E86\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002");
        return { ok: false, error: "\u8BFB\u53D6\u9875\u9762\u6B63\u6587\u65F6\u51FA\u9519\u4E86\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002", code: "EXTRACT_FAILED" };
      }
      if (!units.length) {
        overlay.toast.show("\u6CA1\u6709\u627E\u5230\u53EF\u7FFB\u8BD1\u7684\u6B63\u6587\u5185\u5BB9\u3002");
        return { ok: false, error: "\u6CA1\u6709\u627E\u5230\u53EF\u7FFB\u8BD1\u7684\u6B63\u6587\u5185\u5BB9\u3002", code: "NO_CONTENT" };
      }
      const session = createPageTranslation({
        units,
        settings: state.settings,
        pageTitle: document.title,
        onUpdate: handleSessionUpdate
      });
      state.session = session;
      if (session.snapshot().truncated) {
        overlay.toast.show("\u9875\u9762\u8F83\u957F\uFF0C\u672C\u6B21\u5148\u7FFB\u8BD1\u524D\u90E8\u5185\u5BB9\uFF08\u7EA6 12 \u4E07\u5B57\u7B26\u4E0A\u9650\uFF09\u3002", 3400);
      }
      session.start();
      return { ok: true, started: true };
    }
    function showExistingToolbar() {
      if (!state.session) {
        return { ok: false, error: "\u5F53\u524D\u9875\u9762\u8FD8\u6CA1\u6709\u7FFB\u8BD1\u5185\u5BB9\u3002" };
      }
      if (state.session.isStale()) {
        discardSession();
        return { ok: false, error: "\u9875\u9762\u5185\u5BB9\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u70B9\u51FB\u7FFB\u8BD1\u3002" };
      }
      state.session.showToolbar();
      return { ok: true };
    }
    function handleToolbarAction(action, mode) {
      if (panel.isOpen()) panel.close();
      if (action === "settings") {
        openOptions("ai");
        return;
      }
      const session = state.session;
      if (!session) return;
      if (action === "mode") session.setMode(mode);
      else if (action === "stop") session.stop();
      else if (action === "retry") session.retryUnfinished();
      else if (action === "restart") session.restart({ fresh: true });
      else if (action === "clear") discardSession();
      else if (action === "close") session.hideToolbar();
    }
    async function handleLaunchClick() {
      if (panel.isOpen()) panel.close();
      if (state.excluded) {
        overlay.toast.show("\u5F53\u524D\u7AD9\u70B9\u5DF2\u5728\u6392\u9664\u5217\u8868\u4E2D\uFF0C\u53EF\u5728\u8BBE\u7F6E\u4E2D\u8C03\u6574\u3002");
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
    function openSetupPanel(anchorRect) {
      hidePill();
      state.panelOpenMode = "setup";
      overlay.hideLauncher();
      panel.open({ configured: false, anchorRect: anchorRect || null });
    }
    function openSelectionPanel(info) {
      if (info.tooLong) {
        overlay.toast.show("\u9009\u4E2D\u5185\u5BB9\u8FC7\u957F\uFF08\u8D85\u8FC7 12000 \u5B57\u7B26\uFF09\u3002\u8BF7\u5206\u6BB5\u9009\u62E9\uFF0C\u6216\u76F4\u63A5\u4F7F\u7528\u6574\u9875\u7FFB\u8BD1\u3002", 3200);
        return;
      }
      hidePill();
      if (!state.settings.configured) {
        openSetupPanel(info.rect);
        return;
      }
      if (panel.isOpen()) panel.close();
      const includeContext = state.settings.selection.includeContext !== false;
      state.panelOpenMode = "selection";
      panel.open({
        configured: true,
        text: info.text,
        kind: info.kind,
        context: {
          title: info.context?.title || document.title || "",
          sentence: includeContext ? info.context?.sentence || "" : "",
          site: info.context?.site || location.hostname || ""
        },
        anchorRect: info.rect,
        targetLabel: state.settings.targetLanguageLabel || "\u7B80\u4F53\u4E2D\u6587"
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
      if (trigger === "manual") {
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
      if (trigger === "auto" && state.settings.configured && !info.tooLong) {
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
      if (state.settings.selection.trigger === "manual") {
        hidePill();
        return;
      }
      const delay = state.settings.selection.trigger === "auto" ? 90 : 20;
      state.selectionTimer = setTimeout(() => {
        state.selectionTimer = null;
        evaluateSelection();
      }, delay);
    }
    async function translateSelectionByCommand() {
      if (!state.ready) await loadSettings();
      if (state.excluded) {
        overlay.toast.show("\u5F53\u524D\u7AD9\u70B9\u5DF2\u5728\u6392\u9664\u5217\u8868\u4E2D\uFF0C\u53EF\u5728\u8BBE\u7F6E\u4E2D\u8C03\u6574\u3002");
        return { ok: false, error: "\u5F53\u524D\u7AD9\u70B9\u5DF2\u5728\u6392\u9664\u5217\u8868\u4E2D\u3002", code: "EXCLUDED" };
      }
      if (panel.isOpen()) panel.close();
      const includeContext = state.settings.selection.includeContext !== false;
      const info = readSelection({ includeContext });
      if (!info) {
        overlay.toast.show("\u8BF7\u5148\u9009\u4E2D\u8981\u7FFB\u8BD1\u7684\u6587\u5B57\u3002");
        return { ok: false, error: "\u8BF7\u5148\u9009\u4E2D\u8981\u7FFB\u8BD1\u7684\u6587\u5B57\u3002", code: "NO_SELECTION" };
      }
      state.pendingSelection = info;
      openSelectionPanel(info);
      return { ok: true };
    }
    async function fetchPublicSettings() {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const response = await chrome.runtime.sendMessage({ type: MSG.GET_PUBLIC_SETTINGS });
          if (response?.ok && response.settings) return normalizePublic(response.settings);
        } catch {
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
      if (!raw || typeof raw !== "object") return;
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
    overlay = createOverlay({
      onLaunch: handleLaunchClick,
      onToolbarAction: handleToolbarAction,
      onPillClick: handlePillClick
    });
    panel = createPanel({
      onOpenSettings: () => openOptions("ai"),
      onToast: (message) => overlay.toast.show(message),
      onClose: () => {
        state.panelOpenMode = null;
        refreshLauncher();
      }
    });
    document.addEventListener(
      "mouseup",
      (event) => {
        if (event.button !== 0 || isOurUiEvent(event)) return;
        scheduleSelectionCheck();
      },
      true
    );
    let selectionDebounce = null;
    document.addEventListener("selectionchange", () => {
      if (selectionDebounce) clearTimeout(selectionDebounce);
      selectionDebounce = setTimeout(() => {
        selectionDebounce = null;
        if (panel.isOpen()) return;
        if (!state.ready || state.excluded) return;
        if (state.settings.selection.trigger === "manual") return;
        scheduleSelectionCheck();
      }, 240);
    });
    document.addEventListener(
      "keyup",
      (event) => {
        if (isOurUiEvent(event)) return;
        if (event.key === "Shift" || event.shiftKey) scheduleSelectionCheck();
      },
      true
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (isOurUiEvent(event)) return;
        if (overlay.isPillVisible()) hidePill();
      },
      true
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape" || isOurUiEvent(event)) return;
        if (overlay.isPillVisible()) hidePill();
        if (panel.isOpen()) panel.close();
      },
      true
    );
    document.addEventListener(
      "click",
      (event) => {
        const retry = event.target?.closest?.("[data-linguaai-retry]");
        if (!retry) return;
        event.preventDefault();
        event.stopPropagation();
        if (!state.session) return;
        state.session.retrySegment(retry.getAttribute("data-linguaai-retry"));
      },
      true
    );
    window.addEventListener(
      "scroll",
      () => {
        if (overlay.isPillVisible()) hidePill();
      },
      true
    );
    window.addEventListener("resize", () => hidePill());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && state.ready) refreshSettingsFromBackground();
    });
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (!message || typeof message !== "object") return false;
      if (message.type === MSG.PING) {
        const snap = state.session?.snapshot();
        const active = Boolean(sessionActive() && snap);
        sendResponse({
          ok: true,
          active,
          translating: Boolean(active && snap?.status === "running"),
          done: snap?.done || 0,
          total: snap?.total || 0,
          toolbarVisible: Boolean(active && snap?.toolbarVisible),
          supported: !state.excluded,
          excluded: state.excluded,
          configured: state.settings.configured,
          ready: state.ready
        });
        return false;
      }
      if (message.type === MSG.START_PAGE) {
        startPageTranslation().then((result) => sendResponse(result)).catch(
          (error) => sendResponse({ ok: false, error: error?.message || "\u5F00\u59CB\u7FFB\u8BD1\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002", code: error?.code || "UNKNOWN" })
        );
        return true;
      }
      if (message.type === MSG.SHOW_TOOLBAR) {
        sendResponse(showExistingToolbar());
        return false;
      }
      if (message.type === MSG.TRANSLATE_SELECTION) {
        translateSelectionByCommand().then((result) => sendResponse(result)).catch(
          (error) => sendResponse({ ok: false, error: error?.message || "\u65E0\u6CD5\u7FFB\u8BD1\u9009\u4E2D\u6587\u672C\u3002", code: error?.code || "UNKNOWN" })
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
  if (!globalThis.__LINGUAAI_CONTENT_LOADED__) {
    globalThis.__LINGUAAI_CONTENT_LOADED__ = true;
    try {
      if (chrome?.runtime?.id) init();
    } catch {
    }
  }
})();
