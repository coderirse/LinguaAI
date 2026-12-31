/** Pure text helpers shared by background prompts and content scripts. */

/** Heuristic classification for prompt selection. */
export function classifySelection(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 'passage';
  if (/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(trimmed)) {
    if (trimmed.length <= 12 && !/[。！？.!?]/.test(trimmed)) return 'word';
    if (trimmed.length <= 40 && !/[。！？.!?]/.test(trimmed)) return 'phrase';
    if (trimmed.length <= 100 && !/\n/.test(trimmed)) return 'sentence';
    return 'passage';
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return 'word';
  if (words.length <= 4 && trimmed.length <= 48 && !/[.!?。！？]$/.test(trimmed)) return 'phrase';
  if (words.length <= 40 && !/\n/.test(trimmed)) return 'sentence';
  return 'passage';
}

/** Collapse HTML whitespace into readable single-space prose. */
export function normalizeInlineText(text) {
  return String(text ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/[\t\f\v ]+/g, ' ')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trim();
}

/** Shorten with an ellipsis for UI snippets. */
export function shorten(text, max = 80) {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim();
  return value.length > max ? `${value.slice(0, Math.max(0, max - 1))}…` : value;
}
