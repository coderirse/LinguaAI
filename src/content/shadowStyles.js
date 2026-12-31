/**
 * Styles injected into both Shadow DOM hosts (overlay + panel).
 * Page CSS cannot leak in; every element carries explicit typography/colors.
 */
export const SHADOW_STYLES = `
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
