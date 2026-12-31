/**
 * Debounced, serialized, latest-wins save controller for the options page.
 *
 * Guarantees:
 * - Text edits call schedule(), which writes at most once per `delay` ms.
 * - Immediate controls and explicit flows call saveNow(), which cancels any
 *   pending debounce and resolves only after every requested change is written.
 * - Writes are serialized. A slow earlier write can never land after a newer
 *   one, because each write snapshots the latest state at write time and the
 *   loop keeps going until `completed >= requested`.
 * - A failed write is reported through onState({ status: 'error', error }).
 *   A newer request supersedes the failure and is retried with the newest data.
 */

export const DEFAULT_SAVE_DELAY = 300;

/**
 * @param {object} deps
 * @param {() => object} deps.snapshot returns the latest full settings snapshot (sync)
 * @param {(snapshot: object) => Promise<any>} deps.save persists the snapshot
 * @param {number} [deps.delay=300]
 * @param {(state: {status: 'saving'|'saved'|'error', error: any, errorKind: 'save'|'snapshot'|null, saved?: any}) => void} [deps.onState]
 */
export function createSaveController({ snapshot, save, delay = DEFAULT_SAVE_DELAY, onState = () => {} } = {}) {
  if (typeof snapshot !== 'function' || typeof save !== 'function') {
    throw new TypeError('createSaveController requires snapshot() and save() functions');
  }

  let requested = 0;
  let completed = 0;
  let timer = null;
  let running = null;
  let lastError = null;
  let lastErrorKind = null;

  const wait = Math.max(0, Number.isFinite(Number(delay)) ? Number(delay) : DEFAULT_SAVE_DELAY);

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function emit(status, extra = {}) {
    try {
      onState({ status, error: lastError, errorKind: lastErrorKind, ...extra });
    } catch {
      /* A UI callback must never break persistence. */
    }
  }

  function kick() {
    if (running) return running;
    running = (async () => {
      try {
        while (completed < requested) {
          const target = requested;
          let snap;
          try {
            snap = snapshot();
          } catch (error) {
            completed = target;
            lastError = error;
            lastErrorKind = 'snapshot';
            emit('error');
            break;
          }

          emit('saving');
          try {
            const result = await save(snap);
            completed = target;
            lastError = null;
            lastErrorKind = null;
            if (completed >= requested) emit('saved', { saved: result });
          } catch (error) {
            completed = target;
            lastError = error;
            lastErrorKind = 'save';
            if (completed < requested) {
              // A newer edit arrived while this write was failing: try the latest snapshot.
              lastError = null;
              lastErrorKind = null;
              continue;
            }
            emit('error');
            break;
          }
        }
      } finally {
        running = null;
      }
      if (completed < requested && !lastError) return kick();
      return undefined;
    })();
    return running;
  }

  /** Queue a debounced save (status flips to "saving" immediately). */
  function schedule() {
    clearTimer();
    requested += 1;
    lastError = null;
    lastErrorKind = null;
    emit('saving');
    timer = setTimeout(() => {
      timer = null;
      void kick();
    }, wait);
    return Promise.resolve();
  }

  /**
   * Flush immediately. Resolves once all requested writes have settled.
   * @returns {Promise<{ok: boolean, error: any}>}
   */
  async function saveNow() {
    clearTimer();
    requested += 1;
    lastError = null;
    lastErrorKind = null;
    emit('saving');
    await kick();
    return { ok: lastError === null && completed >= requested, error: lastError };
  }

  /** Flush pending work; retries a previous failure; useful on pagehide/visibility. */
  function flush() {
    if (lastError || timer !== null || completed < requested) return saveNow();
    return Promise.resolve({ ok: true, error: null });
  }

  function isPending() {
    return completed < requested;
  }

  return {
    schedule,
    saveNow,
    flush,
    isPending,
    getLastError: () => lastError,
  };
}
