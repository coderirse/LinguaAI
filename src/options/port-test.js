/**
 * One-shot connection test over the background Port RPC.
 *
 * Protocol (see src/background/runner.js and src/shared/messages.js):
 *   connect({ name: 'linguaai:ai' })
 *   postMessage({ id, type: 'test-connection', payload: {} })
 *   <- { id, event: 'open' }  then  { id, event: 'done', ok: true, provider, model }
 *   <- { id, event: 'error', message, code }
 *
 * The background aborts its request as soon as it sees a valid "open"; the UI
 * additionally enforces its own hard timeout so a silent service worker can
 * never leave the button spinning forever.
 */
import { PORT_EVENT, PORT_NAME, TASK } from '../shared/messages.js';

export const TEST_TIMEOUT_MS = 30000;

export class ConnectionTestError extends Error {
  /**
   * @param {string} message user-facing Chinese message
   * @param {string} [code] background error code or a local transport code
   */
  constructor(message, code = 'UNKNOWN') {
    super(message);
    this.name = 'ConnectionTestError';
    this.code = code;
  }
}

export function createRequestId() {
  return `options-test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function describeError(error) {
  if (!error) return '未知错误';
  if (typeof error === 'string') return error.slice(0, 180);
  return String(error.message || error).slice(0, 180);
}

/**
 * Test the currently saved provider configuration through the background.
 * Never throws synchronously; always resolves or rejects with ConnectionTestError.
 *
 * @param {object} [options]
 * @param {number} [options.timeoutMs=30000]
 * @param {(info: {phase: 'open'}) => void} [options.onProgress]
 * @param {object} [options.runtime] injectable chrome.runtime-like object (for tests)
 * @returns {Promise<{ok: true, provider: string, model: string}>}
 */
export function testConnection({ timeoutMs = TEST_TIMEOUT_MS, onProgress = () => {}, runtime } = {}) {
  return new Promise((resolve, reject) => {
    const fail = (message, code) => reject(new ConnectionTestError(message, code));

    let rt = runtime;
    if (!rt) {
      try {
        rt = typeof chrome !== 'undefined' ? chrome?.runtime : null;
      } catch {
        rt = null;
      }
    }
    if (!rt || typeof rt.connect !== 'function') {
      fail('无法连接到扩展后台服务。请在 Chrome 中重新打开设置页，确认扩展已加载后再试。', 'NO_RUNTIME');
      return;
    }

    let port;
    try {
      port = rt.connect({ name: PORT_NAME });
    } catch (error) {
      fail(`无法连接到扩展后台服务：${describeError(error)}。请重新加载扩展后再试。`, 'PORT_CONNECT');
      return;
    }
    if (!port || typeof port.postMessage !== 'function') {
      fail('扩展后台没有返回可用的连接。请重新加载扩展后再试。', 'PORT_CONNECT');
      try {
        port?.disconnect?.();
      } catch {
        /* ignore */
      }
      return;
    }

    const id = createRequestId();
    const ms = Math.max(1, Number(timeoutMs) || TEST_TIMEOUT_MS);
    const limitSeconds = Math.max(1, Math.round(ms / 1000));
    let settled = false;
    let opened = false;
    let timer = null;

    const cleanup = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      try {
        port.onMessage?.removeListener?.(onMessage);
      } catch {
        /* ignore */
      }
      try {
        port.onDisconnect?.removeListener?.(onDisconnect);
      } catch {
        /* ignore */
      }
      try {
        port.disconnect?.();
      } catch {
        /* ignore */
      }
    };

    const succeed = (value) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(value);
    };

    const failOnce = (message, code) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new ConnectionTestError(message, code));
    };

    function onMessage(message) {
      if (!message || message.id !== id) return;
      const event = message.event;

      if (event === PORT_EVENT.OPEN) {
        if (opened) return;
        opened = true;
        try {
          onProgress({ phase: 'open' });
        } catch {
          /* UI progress callbacks must never break the test */
        }
        return;
      }

      if (event === PORT_EVENT.DELTA) return;

      if (event === PORT_EVENT.DONE) {
        if (message.ok === false) {
          const failure = typeof message.message === 'string' && message.message.trim();
          failOnce(
            failure ? message.message.trim() : '服务商返回了失败结果，测试没有通过。请查看服务商状态后重试。',
            typeof message.code === 'string' && message.code ? message.code : 'TEST_FAILED',
          );
          return;
        }
        succeed({
          ok: true,
          provider: typeof message.provider === 'string' ? message.provider : '',
          model: typeof message.model === 'string' ? message.model : '',
        });
        return;
      }

      if (event === PORT_EVENT.ERROR) {
        const text =
          typeof message.message === 'string' && message.message.trim()
            ? message.message.trim()
            : '连接测试失败，后台没有返回具体原因。请稍后重试。';
        failOnce(text, typeof message.code === 'string' && message.code ? message.code : 'UNKNOWN');
      }
    }

    function onDisconnect() {
      if (settled) return;
      let detail = '';
      try {
        // Reading lastError here also prevents Chrome's "Unchecked runtime.lastError" noise.
        detail = rt.lastError?.message || '';
      } catch {
        detail = '';
      }
      const suffix = detail ? `（${detail}）` : '';
      if (opened) {
        failOnce(
          `连接已建立，但与扩展后台的连接意外断开，测试结果未知。${suffix}请重新加载扩展后再试。`,
          'DISCONNECTED',
        );
      } else {
        failOnce(`与扩展后台的连接意外断开，测试未完成。${suffix}请重新加载扩展后再试。`, 'DISCONNECTED');
      }
    }

    timer = setTimeout(() => {
      failOnce(
        `连接超时：${limitSeconds} 秒内没有收到服务商的响应。请检查网络、API 地址与模型是否可用，或稍后重试。`,
        'TIMEOUT',
      );
    }, ms);

    try {
      port.onMessage?.addListener?.(onMessage);
      port.onDisconnect?.addListener?.(onDisconnect);
    } catch (error) {
      failOnce(`无法监听扩展后台的响应：${describeError(error)}。请重新加载扩展后再试。`, 'PORT_LISTEN');
      return;
    }

    try {
      port.postMessage({ id, type: TASK.TEST_CONNECTION, payload: {} });
    } catch (error) {
      failOnce(`无法向扩展后台发送测试请求：${describeError(error)}。请重新加载扩展后再试。`, 'PORT_POST');
    }
  });
}
