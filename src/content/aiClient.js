/**
 * Content-script side of the background port RPC.
 * One port per request; cancelling disconnects the port and aborts the fetch.
 */

import { PORT_EVENT, PORT_NAME } from '../shared/messages.js';

let sequence = 0;

function makeError(message, code = 'UNKNOWN') {
  const error = new Error(message || '请求失败，请重试。');
  error.name = 'LinguaAiClientError';
  error.code = code;
  return error;
}

function friendlyDisconnect(rawMessage = '') {
  if (/Receiving end does not exist|Could not establish connection/i.test(rawMessage)) {
    return '扩展后台暂时不可用。请刷新页面后重试；如果刚更新过扩展，请重新打开页面。';
  }
  if (/Extension context invalidated/i.test(rawMessage)) {
    return '扩展已更新或重新加载，请刷新页面后再试。';
  }
  return '与扩展后台的连接中断了，请重试。';
}

/**
 * Start a background task over a fresh Port.
 * @param {{type:string, payload:object, onEvent?:(event:object)=>void, timeoutMs?:number}} params
 * @returns {{promise: Promise<object>, cancel: () => void}}
 */
export function startPortTask({ type, payload, onEvent, timeoutMs = 150000 }) {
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
      // already disconnected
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
        onEvent?.({ type: 'open' });
        return;
      }
      if (message.event === PORT_EVENT.DELTA) {
        onEvent?.({ type: 'delta', text: message.text || '' });
        return;
      }
      if (message.event === PORT_EVENT.DONE) {
        onEvent?.({ type: 'done', data: message });
        settle(resolvePromise, message);
        return;
      }
      if (message.event === PORT_EVENT.ERROR) {
        const error = makeError(message.message, message.code || 'UNKNOWN');
        onEvent?.({ type: 'error', message: error.message, code: error.code });
        settle(rejectPromise, error);
      }
    });

    port.onDisconnect.addListener(() => {
      if (settled) return;
      if (cancelled) {
        settle(rejectPromise, makeError('已停止。', 'ABORTED'));
        return;
      }
      const lastError = chrome.runtime.lastError?.message || '';
      settle(rejectPromise, makeError(friendlyDisconnect(lastError), 'DISCONNECTED'));
    });

    timer = setTimeout(() => {
      settle(rejectPromise, makeError('请求超时了，请稍后重试。', 'TIMEOUT'));
    }, timeoutMs);

    port.postMessage({ id, type, payload });
  } catch (error) {
    settle(rejectPromise, makeError(friendlyDisconnect(error?.message || ''), 'DISCONNECTED'));
  }

  return {
    promise,
    cancel() {
      if (settled) return;
      cancelled = true;
      settle(rejectPromise, makeError('已停止。', 'ABORTED'));
    },
  };
}

export function isAbortError(error) {
  return error?.code === 'ABORTED' || error?.name === 'AbortError';
}
