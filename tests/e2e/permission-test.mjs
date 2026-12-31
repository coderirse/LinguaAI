/**
 * Production-manifest permission flow test (headed Chromium).
 * Run this in the background, then approve the browser prompt via CUA.
 * It verifies: optional host permission -> Allow -> save -> test -> real fetch.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { createMockServer, TEST_KEY } from '../../scripts/mock-server.mjs';
import { launchExtension, mockSettings, setStoredSettings, waitForLauncher } from './harness.mjs';

await mkdir('tests/e2e/artifacts', { recursive: true });
const mock = await createMockServer({ delayMs: 6 });
const ext = await launchExtension({ headless: false, production: true, viewport: { width: 1300, height: 860 } });
const log = (...args) => console.log(new Date().toISOString().slice(11, 19), ...args);
let exitCode = 0;
try {
  const { worker, context, extensionId } = ext;
  log('extension launched, id =', extensionId);
  await setStoredSettings(worker, mockSettings(mock.port));
  const optionsPage = await context.newPage();
  optionsPage.on('console', (message) => {
    if (message.type() === 'error') log('[options console]', message.text());
  });
  await optionsPage.goto(`chrome-extension://${extensionId}/options/options.html#ai`, { waitUntil: 'domcontentloaded' });
  await optionsPage.waitForFunction(() => document.querySelector('#save-state')?.dataset.state === 'saved', null, { timeout: 8000 });
  const origin = `http://127.0.0.1:${mock.port}/*`;
  const before = await worker.evaluate(async (pattern) => chrome.permissions.contains({ origins: [pattern] }), origin);
  log('permission before click:', before);
  log('options title:', await optionsPage.title());
  await optionsPage.locator('#test-btn').scrollIntoViewIfNeeded();
  await optionsPage.locator('#test-btn').click();
  log('PROMPT_SHOULD_BE_VISIBLE — please approve the Chrome permission bubble');

  const started = Date.now();
  let last = '';
  let result = null;
  while (Date.now() - started < 90000) {
    try {
      const snapshot = await optionsPage.evaluate(() => {
        const box = document.querySelector('#test-result');
        return {
          hidden: box?.hidden,
          state: box?.dataset.state || '',
          title: document.querySelector('#test-result-title')?.textContent || '',
          detail: document.querySelector('#test-result-detail')?.textContent || '',
          btn: document.querySelector('#test-btn-label')?.textContent || '',
          auth: document.querySelector('#auth-pill-text')?.textContent || '',
        };
      });
      const key = `${snapshot.state}|${snapshot.title}|${snapshot.btn}`;
      if (key !== last) {
        last = key;
        log('state:', JSON.stringify(snapshot));
      }
      if (snapshot.state === 'success' || snapshot.state === 'error') {
        result = snapshot;
        break;
      }
    } catch {
      // options page still alive
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  if (!result) throw new Error('Timed out waiting for permission/test result');
  const after = await worker.evaluate(async (pattern) => chrome.permissions.contains({ origins: [pattern] }), origin);
  log('permission after:', after, 'result:', result.state, '|', result.detail);
  await optionsPage.screenshot({ path: 'tests/e2e/artifacts/13-options-permission-success.png' });

  if (result.state !== 'success' || !after) throw new Error(`Permission test did not succeed: ${JSON.stringify(result)}`);

  // Prove a real translation fetch works after the user-granted permission.
  const article = await context.newPage();
  await article.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
  await waitForLauncher(article);
  await article.locator('linguaai-overlay').locator('button.launcher').click();
  await article.waitForFunction(() => document.querySelectorAll('[data-linguaai-translation]').length >= 5, null, { timeout: 20000 });
  const nodes = await article.evaluate(() => document.querySelectorAll('[data-linguaai-translation]').length);
  log('translation after permission, nodes =', nodes);
  await article.evaluate(() => window.scrollTo(0, 0));
  await new Promise((resolve) => setTimeout(resolve, 700));
  await article.screenshot({ path: 'tests/e2e/artifacts/14-page-after-permission.png' });
  await writeFile(
    'tests/e2e/permission-result.json',
    JSON.stringify({ ok: true, before, after, result, nodes, key: TEST_KEY.length, requests: mock.requests.length }, null, 2),
  );
  log('PERMISSION_FLOW_OK');
} catch (error) {
  exitCode = 1;
  log('PERMISSION_FLOW_FAILED:', error?.message || error);
  await writeFile('tests/e2e/permission-result.json', JSON.stringify({ ok: false, error: String(error?.message || error) }, null, 2));
} finally {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  await ext.cleanup().catch(() => {});
  await mock.close().catch(() => {});
  process.exitCode = exitCode;
}
