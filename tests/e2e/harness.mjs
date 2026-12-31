/** Shared harness for Playwright extension tests. */

import { chromium } from 'playwright';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * Copy the built extension to a temp folder.
 * By default adds localhost host permission for unattended tests; pass
 * `{ production: true }` to keep the shipped manifest (optional permissions only).
 */
export async function stageExtension({ production = false } = {}) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'linguaai-ext-'));
  for (const item of ['manifest.json', 'background.js', 'content.js', 'content.css', 'popup', 'options', 'icons', 'styles']) {
    await cp(path.join(ROOT, item), path.join(dir, item), { recursive: true });
  }
  const manifest = JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8'));
  if (!production) {
    manifest.host_permissions = ['http://127.0.0.1/*', 'http://localhost/*'];
    manifest.optional_host_permissions = ['https://*/*'];
    await writeFile(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  }
  return dir;
}

export async function launchExtension({ headless = true, viewport = { width: 1360, height: 900 }, production = false } = {}) {
  const extensionDir = await stageExtension({ production });
  const profileDir = await mkdtemp(path.join(os.tmpdir(), 'linguaai-profile-'));
  const context = await chromium.launchPersistentContext(profileDir, {
    channel: 'chromium',
    headless,
    viewport,
    args: [
      `--disable-extensions-except=${extensionDir}`,
      `--load-extension=${extensionDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-features=Translate,msEdgeTranslate',
    ],
  });
  let [worker] = context.serviceWorkers();
  if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 15000 });
  const extensionId = new URL(worker.url()).host;
  return {
    context,
    worker,
    extensionId,
    profileDir,
    extensionDir,
    async cleanup() {
      await context.close().catch(() => {});
      await rm(profileDir, { recursive: true, force: true }).catch(() => {});
      await rm(extensionDir, { recursive: true, force: true }).catch(() => {});
    },
  };
}

export function mockSettings(port, overrides = {}) {
  const baseUrl = `http://127.0.0.1:${port}`;
  const settings = {
    schemaVersion: 1,
    provider: 'openai',
    openai: {
      preset: 'custom',
      baseUrl: `${baseUrl}/v1`,
      model: 'mock-model',
      apiKey: 'test-key',
      disableThinking: false,
    },
    anthropic: { baseUrl, model: 'claude-mock', apiKey: 'test-key' },
    gemini: { baseUrl, model: 'gemini-mock', apiKey: 'test-key' },
    targetLanguage: 'zh-CN',
    style: 'natural',
    customPrompt: '',
    selection: { trigger: 'button', includeContext: true },
    page: { showLauncher: true, renderStyle: 'border', defaultMode: 'bilingual' },
    excludedSites: [],
    cacheEnabled: true,
  };
  return {
    ...settings,
    ...overrides,
    openai: { ...settings.openai, ...(overrides.openai || {}) },
    anthropic: { ...settings.anthropic, ...(overrides.anthropic || {}) },
    gemini: { ...settings.gemini, ...(overrides.gemini || {}) },
    selection: { ...settings.selection, ...(overrides.selection || {}) },
    page: { ...settings.page, ...(overrides.page || {}) },
  };
}

export async function setStoredSettings(worker, settings) {
  await worker.evaluate(async (value) => {
    await chrome.storage.local.set({ settings: value });
  }, settings);
}

export async function clearStorage(worker) {
  await worker.evaluate(async () => {
    await chrome.storage.local.clear();
  });
}

export async function getStoredSettings(worker) {
  return worker.evaluate(async () => {
    const result = await chrome.storage.local.get('settings');
    return result.settings || null;
  });
}

export async function waitForLauncher(page, { timeout = 6000 } = {}) {
  await page.locator('linguaai-overlay').locator('button.launcher').waitFor({ state: 'visible', timeout });
}

export async function clearCache(worker) {
  await worker.evaluate(async () => {
    await chrome.storage.local.remove('linguaai:cache:v1');
  });
  await new Promise((resolve) => setTimeout(resolve, 60));
}

export async function sendToTab(worker, urlPart, message) {
  return worker.evaluate(
    async ({ urlPart: needle, message: payload }) => {
      const tabs = await chrome.tabs.query({});
      const tab = tabs.find((item) => (item.url || '').includes(needle));
      if (!tab) return { ok: false, error: `No tab matching ${needle}` };
      try {
        return await chrome.tabs.sendMessage(tab.id, payload);
      } catch (error) {
        return { ok: false, error: error?.message || String(error) };
      }
    },
    { urlPart, message },
  );
}

/**
 * Open the real extension action popup, attach to its target through the browser
 * CDP endpoint, and return helpers to evaluate/screenshot/close it.
 */
export async function openActionPopup({ context, worker, page, extensionId }) {
  await page.bringToFront();
  const browser = context.browser();
  const cdp = await browser.newBrowserCDPSession();
  const pending = new Map();
  const events = [];
  let seq = 0;
  cdp.on('Target.receivedMessageFromTarget', (event) => {
    let message;
    try {
      message = JSON.parse(event.message);
    } catch {
      return;
    }
    if (message.id && pending.has(message.id)) {
      const entry = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message));
      else entry.resolve(message.result);
    } else {
      events.push(message);
    }
  });
  const sendTo = (sessionId, method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      cdp
        .send('Target.sendMessageToTarget', { sessionId, message: JSON.stringify({ id, method, params }) })
        .catch(reject);
    });

  const popupUrl = `chrome-extension://${extensionId}/popup/popup.html`;
  const openResult = await worker.evaluate(async () => {
    try {
      await chrome.action.openPopup();
      return 'ok';
    } catch (error) {
      return `ERR: ${error?.message || error}`;
    }
  });
  if (openResult !== 'ok') {
    await cdp.detach().catch(() => {});
    throw new Error(`chrome.action.openPopup failed: ${openResult}`);
  }

  let target = null;
  for (let attempt = 0; attempt < 30 && !target; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    const { targetInfos } = await cdp.send('Target.getTargets');
    target = targetInfos.find((item) => item.url.startsWith(popupUrl));
  }
  if (!target) {
    await cdp.detach().catch(() => {});
    throw new Error('Popup target did not appear');
  }
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId: target.targetId, flatten: false });
  await sendTo(sessionId, 'Runtime.enable');

  const evaluate = async (expression) => {
    const result = await sendTo(sessionId, 'Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (result.exceptionDetails) {
      const text = result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'evaluation failed';
      throw new Error(`Popup evaluate failed: ${text}`);
    }
    return result.result?.value;
  };

  return {
    targetId: target.targetId,
    evaluate,
    async waitFor(expression, { timeout = 8000, interval = 80 } = {}) {
      const started = Date.now();
      while (Date.now() - started < timeout) {
        try {
          if (await evaluate(expression)) return true;
        } catch {
          // popup may be closing
        }
        await new Promise((resolve) => setTimeout(resolve, interval));
      }
      throw new Error(`Popup waitFor timed out: ${expression.slice(0, 140)}`);
    },
    async screenshot(filePath) {
      const shot = await sendTo(sessionId, 'Page.captureScreenshot', { format: 'png' });
      const { writeFile } = await import('node:fs/promises');
      await writeFile(filePath, Buffer.from(shot.data, 'base64'));
    },
    async close() {
      try {
        await cdp.send('Target.closeTarget', { targetId: target.targetId });
      } catch {
        // already closed by window.close()
      }
      await cdp.detach().catch(() => {});
    },
    events,
  };
}

/** Select a text snippet in the page and trigger the mouseup path. */
export async function selectText(page, snippet, { realMouse = true } = {}) {
  const box = await page.evaluate((needle) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const index = node.nodeValue.indexOf(needle);
      if (index !== -1) {
        node.parentElement?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + needle.length);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        const rect = range.getBoundingClientRect();
        return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
      }
    }
    return null;
  }, snippet);
  if (!box) throw new Error(`Snippet not found: ${snippet}`);
  if (!realMouse) {
    await page.evaluate(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 0, clientX: 10, clientY: 10 }));
    });
    return box;
  }
  await page.mouse.move(box.x + 1, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 1, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  return box;
}
