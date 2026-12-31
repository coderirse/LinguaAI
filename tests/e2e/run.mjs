/**
 * LinguaAI end-to-end regression suite.
 * Runs the built extension in Chromium against the local mock AI + fixture site.
 * Usage: npm run build && npm run test:e2e
 */

import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createMockServer, TEST_KEY } from '../../scripts/mock-server.mjs';
import {
  ROOT,
  clearCache,
  launchExtension,
  mockSettings,
  openActionPopup,
  selectText,
  sendToTab,
  setStoredSettings,
  getStoredSettings,
  waitForLauncher,
} from './harness.mjs';

const ARTIFACTS = path.join(ROOT, 'tests', 'e2e', 'artifacts');
await mkdir(ARTIFACTS, { recursive: true });

const results = [];
let currentTest = '';
const consoleErrors = [];
const workerErrors = [];

function startTest(name) {
  currentTest = name;
  console.log(`\n▶ ${name}`);
}

async function check(name, fn) {
  try {
    await fn();
    results.push({ name: `${currentTest} — ${name}`, ok: true });
    console.log(`  ✓ ${name}`);
  } catch (error) {
    results.push({ name: `${currentTest} — ${name}`, ok: false, error: error?.stack || String(error) });
    console.error(`  ✗ ${name}\n    ${String(error?.message || error).split('\n')[0]}`);
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const mock = await createMockServer({ delayMs: 4 });
const ext = await launchExtension({ headless: true, viewport: { width: 1360, height: 900 } });
const { worker, context, extensionId } = ext;
const page = await context.newPage();
const popupTargets = [];

page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') {
    const text = message.text();
    if (!/favicon|Failed to load resource/i.test(text)) consoleErrors.push(`console: ${text}`);
  }
});
worker.on('console', (message) => {
  if (message.type() === 'error') workerErrors.push(message.text());
});

async function screenshot(target, name, options = {}) {
  await sleep(360);
  await target.screenshot({ path: path.join(ARTIFACTS, name), ...options });
}

async function waitPanelClosed(pageRef) {
  await pageRef.waitForFunction(() => !document.querySelector('linguaai-panel')?.shadowRoot?.querySelector('.panel'), null, { timeout: 4000 });
}

async function waitSelectionResult(pageRef, text, timeout = 10000) {
  await pageRef.waitForFunction(
    (needle) => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const result = root?.querySelector('[data-result]');
      return Boolean(result && result.textContent.includes(needle));
    },
    text,
    { timeout },
  );
}

async function toolbarSnapshot(pageRef) {
  return pageRef.evaluate(() => {
    const root = document.querySelector('linguaai-overlay')?.shadowRoot;
    const toolbar = root?.querySelector('.toolbar');
    return {
      hidden: toolbar?.hidden ?? null,
      status: root?.querySelector('.toolbar__status')?.textContent || '',
      alert: root?.querySelector('.toolbar__alert-text')?.textContent || '',
      alertShown: Boolean(root?.querySelector('.toolbar__alert')),
      mode: document.documentElement.getAttribute('data-linguaai-mode'),
      style: document.documentElement.getAttribute('data-linguaai-style'),
      launcherHidden: root?.querySelector('.launcher')?.hidden ?? null,
      pillHidden: root?.querySelector('.pill')?.hidden ?? null,
      nodes: document.querySelectorAll('[data-linguaai-translation]').length,
      errors: document.querySelectorAll('.linguaai-translation-error').length,
      sources: document.querySelectorAll('[data-linguaai-src], [data-linguaai-src-inline]').length,
    };
  });
}

async function waitToolbar(pageRef, { predicate, timeout = 25000 }) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const snap = await toolbarSnapshot(pageRef);
    if (predicate(snap, await pageRef.evaluate(() => window.getSelection()?.toString() || ''))) return snap;
    await sleep(70);
  }
  throw new Error(`Toolbar wait timed out; last snapshot: ${JSON.stringify(await toolbarSnapshot(pageRef))}`);
}

async function waitDone(pageRef, timeout = 25000) {
  return waitToolbar(pageRef, {
    predicate: (snap) => snap.hidden === false && (/^已翻译 \d+ 段/.test(snap.status) || snap.status === '翻译未完成'),
    timeout,
  });
}

async function openOptions() {
  const optionsPage = await context.newPage();
  optionsPage.on('pageerror', (error) => consoleErrors.push(`options pageerror: ${error.message}`));
  await optionsPage.goto(`chrome-extension://${extensionId}/options/options.html#ai`, { waitUntil: 'domcontentloaded' });
  await optionsPage.waitForFunction(() => document.querySelector('#save-state')?.dataset.state === 'saved', null, { timeout: 6000 });
  return optionsPage;
}

async function waitForOptionsAutoOpen() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const found = context.pages().find((item) => item.url().includes('/options/options.html'));
    if (found) return found;
    await sleep(100);
  }
  return null;
}

async function closeOptionsPages(keep = null) {
  for (const item of context.pages()) {
    if (item === keep || item === page) continue;
    if (item.url().includes('/options/options.html')) await item.close().catch(() => {});
  }
}

async function resetToMock(overrides = {}) {
  await clearCache(worker);
  await setStoredSettings(worker, mockSettings(mock.port, overrides));
  mock.reset();
  mock.setDelay(4);
}

try {
  // -----------------------------------------------------------------------
  // 0. First-run onboarding
  // -----------------------------------------------------------------------
  startTest('首次安装与未配置引导');
  let autoOptions = null;
  await check('安装后自动打开设置页', async () => {
    autoOptions = await waitForOptionsAutoOpen();
    assert.ok(autoOptions, 'onInstalled should open options/options.html');
    await autoOptions.waitForLoadState('domcontentloaded');
    const title = await autoOptions.title();
    assert.match(title, /设置 · LinguaAI/);
    const saveState = await autoOptions.locator('#save-state').getAttribute('data-state');
    assert.equal(saveState, 'saved');
  });

  await check('未配置时展示「先连接你的 AI」引导，并可打开设置', async () => {
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    const setup = page.locator('linguaai-panel').locator('.panel--setup');
    await setup.waitFor({ state: 'visible', timeout: 3000 });
    assert.match(await setup.innerText(), /先连接你的 AI/);
    assert.match(await setup.innerText(), /Key 只保存在这台电脑/);
    await screenshot(page, '01-setup-guide.png');
    const before = context.pages().length;
    await page.locator('linguaai-panel').locator('[data-open-settings]').click();
    for (let attempt = 0; attempt < 25 && context.pages().length <= before; attempt += 1) await sleep(100);
    assert.ok(context.pages().length > before, 'clicking 打开设置 should open an options tab');
    await page.bringToFront();
    await page.keyboard.press('Escape');
    await waitPanelClosed(page);
  });

  await closeOptionsPages();
  autoOptions = null;

  // Configure the local mock once for the main scenarios.
  await resetToMock();
  await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
  await waitForLauncher(page);

  // -----------------------------------------------------------------------
  // 1. Word selection, contextual request, copy and follow-up chat
  // -----------------------------------------------------------------------
  startTest('划词精译与追问');
  await check('选中单词出现「译」按钮，面板流式展示语境释义', async () => {
    mock.reset();
    await selectText(page, 'serendipity');
    const pill = page.locator('linguaai-overlay').locator('button.pill');
    await pill.waitFor({ state: 'visible', timeout: 4000 });
    await pill.click();
    await page.locator('linguaai-panel').locator('.panel').waitFor({ state: 'visible', timeout: 3000 });
    await waitSelectionResult(page, '机缘巧合');
    const panelText = await page.locator('linguaai-panel').locator('.panel').innerText();
    assert.match(panelText, /单词精译|语境释义|机缘巧合/);
    const html = await page.evaluate(() => document.querySelector('linguaai-panel').shadowRoot.querySelector('[data-result]').innerHTML);
    assert.match(html, /<strong>机缘巧合<\/strong>/);
    assert.equal(mock.requests.length, 1);
    const request = mock.requests[0];
    assert.equal(request.path, '/v1/chat/completions');
    assert.match(request.body.messages[0].content, /untrusted data/);
    assert.match(request.body.messages[1].content, /Page title: The Quiet Power of Reading Slowly/);
    assert.match(request.body.messages[1].content, /Surrounding sentence: .*discover serendipity/);
    assert.match(request.body.messages[1].content, /Selected text \(word\)/);
    await screenshot(page, '02-selection-word.png');
  });

  await check('复制按钮给出反馈并复制译文', async () => {
    await page.locator('linguaai-panel').locator('[data-copy]').click();
    await page.waitForFunction(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const overlayRoot = document.querySelector('linguaai-overlay')?.shadowRoot;
      return root?.querySelector('[data-copy]')?.textContent.includes('已复制') && overlayRoot?.querySelector('.toast')?.textContent.includes('已复制译文');
    }, null, { timeout: 3000 });
    const copied = await page.evaluate(() => document.querySelector('linguaai-panel').shadowRoot.querySelector('[data-copy]').textContent);
    assert.match(copied, /已复制/);
  });

  await check('快捷追问「给个例句」流式返回并保留对话', async () => {
    const before = mock.requests.length;
    await page.locator('linguaai-panel').locator('.chip[data-ask="给个例句"]').click();
    await page.waitForFunction(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const bubbles = [...(root?.querySelectorAll('.chat-msg--assistant .lq-md') || [])];
      return bubbles.some((b) => b.textContent.includes('例句') && b.textContent.includes('serendipity'));
    }, null, { timeout: 8000 });
    assert.equal(mock.requests.length, before + 1);
    const chatRequest = mock.requests.at(-1);
    assert.match(chatRequest.body.messages[0].content, /follow-up questions/);
    assert.match(chatRequest.body.messages[0].content, /Selected text \(word\)/);
    assert.equal(chatRequest.body.messages.at(-1).content, '给个例句');
    await screenshot(page, '03-selection-chat.png');
  });

  await check('自由追问带上已完成的历史消息', async () => {
    const input = page.locator('linguaai-panel').locator('[data-ask-input]');
    await input.fill('解释用法');
    await page.locator('linguaai-panel').locator('[data-send]').click();
    await page.waitForFunction(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const bubbles = [...(root?.querySelectorAll('.chat-msg--assistant .lq-md') || [])];
      return bubbles.length >= 2 && bubbles[1].textContent.includes('用法');
    }, null, { timeout: 8000 });
    const chatRequest = mock.requests.at(-1);
    const roles = chatRequest.body.messages.slice(1).map((m) => m.role);
    assert.deepEqual(roles, ['user', 'assistant', 'user']);
    assert.equal(chatRequest.body.messages.at(-1).content, '解释用法');
  });

  await check('按住面板顶部可自由拖动，限制在视口内，双击复位', async () => {
    const panel = page.locator('linguaai-panel').locator('.panel');
    const header = page.locator('linguaai-panel').locator('.panel__head');
    const before = await panel.boundingBox();
    const headerBox = await header.boundingBox();
    assert.ok(before && headerBox, 'panel and header should have bounding boxes');
    const start = { x: headerBox.x + headerBox.width * 0.56, y: headerBox.y + headerBox.height / 2 };
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x - 130, start.y - 95, { steps: 10 });
    await page.mouse.up();
    const afterRelease = await page.evaluate(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const el = root?.querySelector('.panel');
      if (!el) return null;
      const style = getComputedStyle(el);
      const running = typeof el.getAnimations === 'function'
        ? el.getAnimations().filter((a) => 'animationName' in a && (a.playState === 'running' || a.playState === 'pending')).length
        : -1;
      return { opacity: style.opacity, transform: style.transform, className: el.className, running };
    });
    assert.ok(afterRelease, 'panel should exist right after releasing the drag');
    assert.equal(afterRelease.running, 0, `releasing the drag must not restart the panel entrance animation (running=${afterRelease.running})`);
    assert.equal(afterRelease.opacity, '1', `panel must stay fully opaque right after releasing the drag (opacity=${afterRelease.opacity})`);
    assert.ok(
      afterRelease.transform === 'none' || afterRelease.transform === 'matrix(1, 0, 0, 1, 0, 0)',
      `panel must not re-run the entrance transform after releasing the drag (transform=${afterRelease.transform})`,
    );
    assert.ok(!afterRelease.className.includes('is-dragging'), 'drag state class is removed on release');
    await sleep(180);
    const after = await panel.boundingBox();
    assert.ok(after.x < before.x - 100, `panel should move left by drag (before ${before.x}, after ${after.x})`);
    assert.ok(after.y < before.y - 65, `panel should move up by drag (before ${before.y}, after ${after.y})`);
    const stillOpen = await page.evaluate(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      return Boolean(root?.querySelector('.panel') && root.querySelector('[data-ask-input]') && root.querySelector('[data-result]')?.textContent.includes('机缘巧合'));
    });
    assert.equal(stillOpen, true, 'dragging must not close the panel or lose its content');
    mock.reset();
    await page.locator('linguaai-panel').locator('[data-copy]').click();
    await page.waitForFunction(() => document.querySelector('linguaai-panel')?.shadowRoot?.querySelector('[data-copy]')?.textContent.includes('已复制'), null, { timeout: 3000 });
    assert.equal(mock.requests.length, 0, 'copying after dragging must not trigger a new request');

    // Drag far past the bottom-right corner: the whole panel stays inside the viewport.
    const headerBox2 = await header.boundingBox();
    const start2 = { x: headerBox2.x + headerBox2.width * 0.56, y: headerBox2.y + headerBox2.height / 2 };
    await page.mouse.move(start2.x, start2.y);
    await page.mouse.down();
    await page.mouse.move(1345, 885, { steps: 12 });
    await page.mouse.up();
    await sleep(180);
    const clamped = await panel.boundingBox();
    const viewport = page.viewportSize();
    assert.ok(clamped.x >= 7 && clamped.y >= 7, 'panel should keep a visible margin at top-left');
    assert.ok(clamped.x + clamped.width <= viewport.width - 7, 'panel should not overflow the right edge');
    assert.ok(clamped.y + clamped.height <= viewport.height - 7, 'panel should not overflow the bottom edge');
    await screenshot(page, '03b-selection-dragged.png');

    // Double-clicking the header (not its controls) returns to the original anchored position.
    const headerBox3 = await header.boundingBox();
    await page.mouse.dblclick(headerBox3.x + headerBox3.width * 0.56, headerBox3.y + headerBox3.height / 2);
    await sleep(220);
    const resetBox = await panel.boundingBox();
    assert.ok(Math.abs(resetBox.x - before.x) < 30, `double-click should restore the original x (before ${before.x}, reset ${resetBox.x})`);
    const resetStillOpen = await page.locator('linguaai-panel').locator('.panel').count();
    assert.equal(resetStillOpen, 1);
  });

  await check('拖动边缘或四角可自由缩放面板，限制最小与视口尺寸，双击复位', async () => {
    const panel = page.locator('linguaai-panel').locator('.panel');
    const header = page.locator('linguaai-panel').locator('.panel__head');
    const defaultBox = await panel.boundingBox();
    assert.ok(defaultBox, 'panel should be visible for resizing');
    assert.equal(await page.locator('linguaai-panel').locator('.panel.is-resized').count(), 0, 'panel starts at its default size');
    assert.equal(await page.locator('linguaai-panel').locator('.panel__resize-grip').count(), 1, 'resize grip is rendered');
    const viewport = page.viewportSize();

    // Move the panel to a roomy spot so growth in every direction is measurable.
    const headerStart = await header.boundingBox();
    const hx = headerStart.x + headerStart.width * 0.56;
    const hy = headerStart.y + headerStart.height / 2;
    await page.mouse.move(hx, hy);
    await page.mouse.down();
    await page.mouse.move(hx - (defaultBox.x - 120), hy - (defaultBox.y - 20), { steps: 10 });
    await page.mouse.up();
    await sleep(160);
    const base = await panel.boundingBox();
    assert.ok(Math.abs(base.x - 120) <= 3 && Math.abs(base.y - 20) <= 3, `panel should be at the chosen working position (got ${base.x}, ${base.y})`);
    const growX = 110;
    const growY = Math.min(80, Math.floor(viewport.height - 12 - (base.y + base.height) - 8));
    assert.ok(growY >= 24, `test setup needs room below the panel (room=${growY})`);

    // Drag the bottom-right grip: width and height both change, top-left is anchored.
    const se = await page.locator('linguaai-panel').locator('.panel__resizer--se').boundingBox();
    assert.ok(se, 'bottom-right resize handle should exist');
    const seStart = { x: se.x + se.width / 2, y: se.y + se.height / 2 };
    await page.mouse.move(seStart.x, seStart.y);
    await page.mouse.down();
    await page.mouse.move(seStart.x + growX, seStart.y + growY, { steps: 12 });
    await page.mouse.up();
    const afterResizeRelease = await page.evaluate(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const el = root?.querySelector('.panel');
      if (!el) return null;
      const running = typeof el.getAnimations === 'function'
        ? el.getAnimations().filter((a) => 'animationName' in a && (a.playState === 'running' || a.playState === 'pending')).length
        : -1;
      return { opacity: getComputedStyle(el).opacity, running, className: el.className };
    });
    assert.ok(afterResizeRelease, 'panel should exist right after releasing the resize');
    assert.equal(afterResizeRelease.running, 0, 'releasing a resize must not replay the entrance animation');
    assert.equal(afterResizeRelease.opacity, '1', 'panel stays fully opaque after resizing');
    assert.ok(afterResizeRelease.className.includes('is-resized'), 'panel switches to resized mode');
    await sleep(140);
    const grown = await panel.boundingBox();
    assert.ok(Math.abs(grown.width - (base.width + growX)) <= 3, `bottom-right resize should widen by ~${growX} (base ${base.width}, now ${grown.width})`);
    assert.ok(Math.abs(grown.height - (base.height + growY)) <= 3, `bottom-right resize should heighten by ~${growY} (base ${base.height}, now ${grown.height})`);
    assert.ok(Math.abs(grown.x - base.x) <= 2 && Math.abs(grown.y - base.y) <= 2, 'bottom-right resize keeps the top-left anchor');
    const layout = await page.evaluate(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const el = root?.querySelector('.panel');
      const scroll = root?.querySelector('.panel__scroll');
      const foot = root?.querySelector('.panel__foot');
      const r = el.getBoundingClientRect();
      const fr = foot.getBoundingClientRect();
      return {
        scrollOverflow: getComputedStyle(scroll).overflowY,
        scrollHeightPx: scroll.clientHeight,
        footerInside: fr.bottom <= r.bottom + 1,
        stillHasContent: root.querySelector('[data-result]')?.textContent.includes('机缘巧合'),
      };
    });
    assert.equal(layout.scrollOverflow, 'auto', 'content area remains scrollable after resizing');
    assert.ok(layout.scrollHeightPx > 40, `content area keeps a usable height after growth (${layout.scrollHeightPx})`);
    assert.equal(layout.footerInside, true, 'footer stays inside the resized panel');
    assert.equal(layout.stillHasContent, true, 'resizing must not lose the translation content');
    mock.reset();
    await page.locator('linguaai-panel').locator('[data-copy]').click();
    await sleep(150);
    assert.equal(mock.requests.length, 0, 'resizing/clicking after resize must not trigger a new request');
    await screenshot(page, '03c-selection-resized.png');

    // Drag the left edge: the right edge stays put and the panel widens leftwards.
    const leftHandle = await page.locator('linguaai-panel').locator('.panel__resizer--w').boundingBox();
    assert.ok(leftHandle, 'left edge resize handle should exist');
    const leftX = leftHandle.x + leftHandle.width / 2;
    const leftY = leftHandle.y + Math.min(leftHandle.height / 2, 110);
    await page.mouse.move(leftX, leftY);
    await page.mouse.down();
    await page.mouse.move(leftX - 50, leftY, { steps: 8 });
    await page.mouse.up();
    await sleep(140);
    const wider = await panel.boundingBox();
    assert.ok(Math.abs(wider.width - (grown.width + 50)) <= 3, `left-edge resize should widen by ~50 (was ${grown.width}, now ${wider.width})`);
    assert.ok(Math.abs(wider.x - (grown.x - 50)) <= 3, `left-edge resize moves the left edge left (was ${grown.x}, now ${wider.x})`);
    assert.ok(Math.abs(wider.x + wider.width - (grown.x + grown.width)) <= 2, 'left-edge resize keeps the right edge anchored');

    // Drag the right edge: the left edge stays put and the panel widens rightwards.
    const rightHandle = await page.locator('linguaai-panel').locator('.panel__resizer--e').boundingBox();
    assert.ok(rightHandle, 'right edge resize handle should exist');
    const rightX = rightHandle.x + rightHandle.width / 2;
    const rightY = rightHandle.y + Math.min(rightHandle.height / 2, 110);
    await page.mouse.move(rightX, rightY);
    await page.mouse.down();
    await page.mouse.move(rightX + 40, rightY, { steps: 8 });
    await page.mouse.up();
    await sleep(140);
    const widerRight = await panel.boundingBox();
    assert.ok(Math.abs(widerRight.width - (wider.width + 40)) <= 3, `right-edge resize should widen by ~40 (was ${wider.width}, now ${widerRight.width})`);
    assert.ok(Math.abs(widerRight.x - wider.x) <= 2, `right-edge resize keeps the left edge anchored (was ${wider.x}, now ${widerRight.x})`);
    const handleLayout = await page.evaluate(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const el = root?.querySelector('.panel');
      const scroll = root?.querySelector('.panel__scroll');
      const handle = root?.querySelector('.panel__resizer--e');
      const e = el.getBoundingClientRect();
      const s = scroll.getBoundingClientRect();
      const h = handle.getBoundingClientRect();
      return { handleLeft: h.left, scrollRight: s.right, panelRight: e.right };
    });
    assert.ok(handleLayout.scrollRight <= handleLayout.handleLeft + 1, `the east handle must not cover the scrollbar (handle starts at ${handleLayout.handleLeft}, scroll ends at ${handleLayout.scrollRight})`);

    // Shrink far past the minimum: clamps at 320 x 220 and stays in the viewport.
    const se2 = await page.locator('linguaai-panel').locator('.panel__resizer--se').boundingBox();
    await page.mouse.move(se2.x + se2.width / 2, se2.y + se2.height / 2);
    await page.mouse.down();
    await page.mouse.move(10, 10, { steps: 15 });
    await page.mouse.up();
    await sleep(140);
    const minimal = await panel.boundingBox();
    assert.ok(minimal.width >= 319 && minimal.width <= 325, `width clamps at the 320px minimum (got ${minimal.width})`);
    assert.ok(minimal.height >= 219 && minimal.height <= 225, `height clamps at the 220px minimum (got ${minimal.height})`);
    assert.ok(minimal.x >= 11 && minimal.y >= 11, 'panel stays inside the viewport at minimum size');
    const compact = await page.evaluate(() => {
      const root = document.querySelector('linguaai-panel')?.shadowRoot;
      const el = root?.querySelector('.panel');
      const scroll = root?.querySelector('.panel__scroll');
      const foot = root?.querySelector('.panel__foot');
      const r = el.getBoundingClientRect();
      return {
        compact: el.classList.contains('is-compact'),
        badgeVisible: Boolean(root.querySelector('.panel__badge')?.getClientRects().length),
        scrollHeightPx: scroll.clientHeight,
        footerInside: foot.getBoundingClientRect().bottom <= r.bottom + 1,
      };
    });
    assert.equal(compact.compact, true, 'narrow panel hides optional header chips');
    assert.equal(compact.badgeVisible, false, 'badge is hidden at compact width');
    assert.ok(compact.scrollHeightPx > 40, `content area keeps a usable height at minimum size (${compact.scrollHeightPx})`);
    assert.equal(compact.footerInside, true, 'footer stays visible at minimum size');
    await screenshot(page, '03d-selection-resized-min.png');

    // Expand far past the bottom-right corner: clamps to the viewport.
    const se3 = await page.locator('linguaai-panel').locator('.panel__resizer--se').boundingBox();
    await page.mouse.move(se3.x + se3.width / 2, se3.y + se3.height / 2);
    await page.mouse.down();
    await page.mouse.move(viewport.width - 1, viewport.height - 1, { steps: 15 });
    await page.mouse.up();
    await sleep(140);
    const maxBox = await panel.boundingBox();
    assert.ok(maxBox.x >= 11 && maxBox.y >= 11, 'panel keeps its top-left margin when grown to the max');
    assert.ok(maxBox.x + maxBox.width <= viewport.width - 11, `panel width stays inside the viewport (right=${maxBox.x + maxBox.width}, viewport=${viewport.width})`);
    assert.ok(maxBox.y + maxBox.height <= viewport.height - 11, `panel height stays inside the viewport (bottom=${maxBox.y + maxBox.height}, viewport=${viewport.height})`);
    await screenshot(page, '03e-selection-resized-max.png');

    // Double-clicking the header resets both position and size to the default state.
    const headerBox = await header.boundingBox();
    await page.mouse.dblclick(headerBox.x + headerBox.width * 0.56, headerBox.y + headerBox.height / 2);
    await sleep(260);
    const restored = await panel.boundingBox();
    assert.ok(Math.abs(restored.x - defaultBox.x) <= 3 && Math.abs(restored.y - defaultBox.y) <= 3, `double-click restores the anchored position (default ${defaultBox.x},${defaultBox.y}, restored ${restored.x},${restored.y})`);
    assert.ok(Math.abs(restored.width - defaultBox.width) <= 3 && Math.abs(restored.height - defaultBox.height) <= 3, `double-click restores the default size (default ${defaultBox.width}x${defaultBox.height}, restored ${restored.width}x${restored.height})`);
    assert.equal(await page.locator('linguaai-panel').locator('.panel.is-resized').count(), 0, 'resized mode is cleared on reset');
    assert.equal(await page.locator('linguaai-panel').locator('.panel.is-compact').count(), 0, 'compact mode is cleared on reset');
    const cleanup = await page.evaluate(() => ({
      cursor: document.documentElement.style.cursor,
      userSelect: document.documentElement.style.userSelect,
    }));
    assert.equal(cleanup.cursor, '', 'temporary resize cursor is cleaned up from the page');
    assert.equal(cleanup.userSelect, '', 'temporary user-select lock is cleaned up from the page');

    await page.locator('linguaai-panel').locator('[data-ask-input]').press('Escape');
    await waitPanelClosed(page);
  });

  // -----------------------------------------------------------------------
  // 2. Trigger modes: auto and manual (command path)
  // -----------------------------------------------------------------------
  startTest('划词触发方式');
  await check('「选中即翻译」直接打开面板', async () => {
    await setStoredSettings(worker, mockSettings(mock.port, { selection: { trigger: 'auto', includeContext: true } }));
    await clearCache(worker);
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await selectText(page, 'serendipity');
    await page.locator('linguaai-panel').locator('.panel').waitFor({ state: 'visible', timeout: 5000 });
    await waitSelectionResult(page, '机缘巧合');
    await page.locator('linguaai-panel').locator('[data-close]').first().click();
    await waitPanelClosed(page);
  });

  await check('「仅右键或快捷键」不显示悬浮按钮，消息命令可打开面板', async () => {
    await setStoredSettings(worker, mockSettings(mock.port, { selection: { trigger: 'manual', includeContext: true } }));
    await clearCache(worker);
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await selectText(page, 'serendipity');
    await sleep(600);
    const pillVisible = await page.evaluate(() => {
      const pill = document.querySelector('linguaai-overlay')?.shadowRoot?.querySelector('.pill');
      return Boolean(pill && !pill.hidden);
    });
    assert.equal(pillVisible, false, 'manual mode must not show the pill');
    assert.equal(await page.locator('linguaai-panel').locator('.panel').count(), 0);
    const response = await sendToTab(worker, '/fixtures/article.html', { type: 'linguaai:translate-selection' });
    assert.equal(response?.ok, true, JSON.stringify(response));
    await page.locator('linguaai-panel').locator('.panel').waitFor({ state: 'visible', timeout: 4000 });
    await waitSelectionResult(page, '机缘巧合');
    await page.locator('linguaai-panel').locator('[data-close]').first().click();
    await waitPanelClosed(page);
  });

  await check('无选区时命令返回可读提示', async () => {
    await page.evaluate(() => window.getSelection()?.removeAllRanges());
    const response = await sendToTab(worker, '/fixtures/article.html', { type: 'linguaai:translate-selection' });
    assert.equal(response?.ok, false);
    assert.match(response?.error || '', /请先选中/);
  });

  // -----------------------------------------------------------------------
  // 3. Whole-page bilingual translation
  // -----------------------------------------------------------------------
  startTest('整页双语翻译');
  await resetToMock();
  await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
  await waitForLauncher(page);

  await check('整页开始翻译，逐段插入译文并报告进度', async () => {
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    await page.locator('linguaai-overlay').locator('.toolbar').waitFor({ state: 'visible', timeout: 4000 });
    const done = await waitDone(page);
    const match = /^已翻译 (\d+) 段/.exec(done.status);
    assert.ok(match, `unexpected status: ${done.status}`);
    assert.ok(Number(match[1]) >= 20, `expected at least 20 segments, got ${done.status}`);
    assert.equal(done.errors, 0);
    assert.equal(done.alertShown, false);
    assert.ok(done.nodes >= 20);
    assert.ok(done.sources >= 15);
    assert.equal(done.mode, 'bilingual');
    assert.equal(done.style, 'border');
    const pageBatchRequests = mock.requests.filter((r) => r.body?.messages?.[0]?.content?.includes('You will receive numbered text segments'));
    assert.ok(pageBatchRequests.length >= 2);
    for (const request of pageBatchRequests) {
      assert.match(request.body.messages[0].content, /untrusted data/);
      assert.match(request.body.messages[1].content, /Page title: The Quiet Power of Reading Slowly/);
    }
    const allSourceText = pageBatchRequests.map((r) => r.body.messages[1].content).join('\n');
    assert.equal((allSourceText.match(/Read slowly enough, and the page begins to answer\./g) || []).length, 1, 'duplicate paragraphs should be deduplicated');
  });

  await check('跳过页眉导航、按钮、代码块、隐藏节点、中文段落与测试栏', async () => {
    const skipped = await page.evaluate(() => ({
      header: document.querySelectorAll('.site-header [data-linguaai-translation], nav [data-linguaai-translation], .site-footer [data-linguaai-translation]').length,
      button: document.querySelectorAll('button [data-linguaai-translation]').length,
      pre: document.querySelectorAll('pre [data-linguaai-translation]').length,
      hidden: document.querySelectorAll('.hidden [data-linguaai-translation]').length,
      chinese: document.querySelectorAll('p[lang="zh-CN"] [data-linguaai-translation]').length,
      testBar: document.querySelectorAll('.test-bar [data-linguaai-translation]').length,
      byline: document.querySelectorAll('.byline [data-linguaai-translation]').length,
      translatedChineseNode: [...document.querySelectorAll('p[lang="zh-CN"]')].map((el) => el.nextElementSibling?.hasAttribute?.('data-linguaai-translation') || false),
    }));
    assert.equal(skipped.header, 0);
    assert.equal(skipped.button, 0);
    assert.equal(skipped.pre, 0);
    assert.equal(skipped.hidden, 0);
    assert.equal(skipped.chinese, 0);
    assert.equal(skipped.testBar, 0);
    assert.equal(skipped.byline, 0);
    assert.deepEqual(skipped.translatedChineseNode, [false]);
    const text = await page.locator('article').innerText();
    assert.match(text, /慢读的安静力量/);
    assert.match(text, /机缘巧合/);
    assert.match(text, /读得足够慢，书页就会开始回应你。/);
    assert.match(text, /这是一段中文说明，用来验证插件不会把已经是目标语言的内容再翻译一遍。/);
    assert.equal(await page.locator('[data-linguaai-translation] table').count(), 0);
    const tableTranslations = await page.locator('table [data-linguaai-translation]').count();
    assert.ok(tableTranslations >= 8, `table cells should carry translations, got ${tableTranslations}`);
    assert.ok((await page.locator('table td[data-linguaai-src-inline]').count()) >= 6);
  });

  await check('双语截图（首屏）', async () => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await screenshot(page, '04-page-bilingual.png');
    await page.screenshot({ path: path.join(ARTIFACTS, '04-page-bilingual-full.png'), fullPage: true });
  });

  await check('双语 / 译文 / 原文 即时切换且不重新请求', async () => {
    const before = mock.requests.length;
    const toolbar = page.locator('linguaai-overlay');
    await toolbar.locator('[data-action="mode"][data-mode="translation"]').click();
    await page.waitForFunction(() => document.documentElement.getAttribute('data-linguaai-mode') === 'translation');
    const translationState = await page.evaluate(() => {
      const source = document.querySelector('p[data-linguaai-src]');
      const trans = source?.nextElementSibling;
      return {
        sourceDisplay: source ? getComputedStyle(source).display : null,
        transDisplay: trans ? getComputedStyle(trans).display : null,
        transCount: document.querySelectorAll('[data-linguaai-translation]').length,
      };
    });
    assert.equal(translationState.sourceDisplay, 'none');
    assert.notEqual(translationState.transDisplay, 'none');
    assert.ok(translationState.transCount >= 20);
    await page.evaluate(() => {
      const heading = document.querySelector('article h1');
      window.scrollTo(0, Math.max(0, heading.getBoundingClientRect().top + window.scrollY - 110));
    });
    await screenshot(page, '05-page-translation-only.png');

    await toolbar.locator('[data-action="mode"][data-mode="original"]').click();
    await page.waitForFunction(() => document.documentElement.getAttribute('data-linguaai-mode') === 'original');
    const originalState = await page.evaluate(() => {
      const source = document.querySelector('p[data-linguaai-src]');
      const trans = source?.nextElementSibling;
      return {
        sourceDisplay: source ? getComputedStyle(source).display : null,
        transDisplay: trans ? getComputedStyle(trans).display : null,
      };
    });
    assert.notEqual(originalState.sourceDisplay, 'none');
    assert.equal(originalState.transDisplay, 'none');

    await toolbar.locator('[data-action="mode"][data-mode="bilingual"]').click();
    await page.waitForFunction(() => document.documentElement.getAttribute('data-linguaai-mode') === 'bilingual');
    assert.equal(mock.requests.length, before, 'mode switches must not call the API again');
    assert.equal(await page.locator('[data-linguaai-translation]').count(), translationState.transCount);
  });

  await check('收起工具条保留译文，再次点击入口不重新翻译；清除译文可还原页面', async () => {
    const before = mock.requests.length;
    await page.locator('linguaai-overlay').locator('[data-action="close"]').click();
    await sleep(250);
    let snap = await toolbarSnapshot(page);
    assert.equal(snap.hidden, true);
    assert.equal(snap.launcherHidden, false);
    assert.ok(snap.nodes >= 20);
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    await sleep(300);
    snap = await toolbarSnapshot(page);
    assert.equal(snap.hidden, false);
    assert.equal(mock.requests.length, before, 'reopening the toolbar must not retranslate');
    assert.ok(snap.nodes >= 20);
    await page.locator('linguaai-overlay').locator('[data-action="clear"]').click();
    await sleep(300);
    snap = await toolbarSnapshot(page);
    assert.equal(snap.nodes, 0);
    assert.equal(snap.sources, 0);
    assert.equal(snap.mode, null);
    assert.equal(snap.style, null);
    assert.equal(snap.hidden, true);
    assert.equal(snap.launcherHidden, false);
    assert.equal(await page.locator('html[data-linguaai-active]').count(), 0);
  });

  await check('第二次整页翻译命中缓存，不再消耗 API 请求', async () => {
    mock.reset();
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    const done = await waitDone(page);
    assert.match(done.status, /^已翻译 \d+ 段/);
    assert.equal(mock.requests.length, 0, 'second run should be served entirely from cache');
    await page.locator('linguaai-overlay').locator('[data-action="clear"]').click();
    await sleep(200);
  });

  // -----------------------------------------------------------------------
  // 4. Robustness: missing markers / garbage output / fatal error retry
  // -----------------------------------------------------------------------
  startTest('批量容错与错误重试');
  await check('模型漏掉最后一段时自动逐段补译', async () => {
    await resetToMock({ openai: { model: 'mock-missing' } });
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    const done = await waitDone(page);
    assert.match(done.status, /^已翻译 \d+ 段/);
    assert.equal(done.errors, 0);
    assert.ok(done.nodes >= 20);
    const batchRequests = mock.requests.filter((r) => r.body?.messages?.[0]?.content?.includes('You will receive numbered text segments'));
    const singles = mock.requests.filter((r) => r.body?.messages?.[1]?.content?.includes('<source_text>') && !r.body?.messages?.[0]?.content?.includes('You will receive numbered text segments'));
    assert.ok(singles.length >= 1, 'expected single-segment fallback requests');
    assert.ok(batchRequests.length >= 2);
    const text = await page.locator('article').innerText();
    assert.match(text, /读得足够慢，书页就会开始回应你。/);
    await page.locator('linguaai-overlay').locator('[data-action="clear"]').click();
    await sleep(200);
  });

  await check('模型返回无标记内容时整批降级为逐段翻译', async () => {
    await resetToMock({ openai: { model: 'mock-garbage' } });
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    const done = await waitDone(page, 30000);
    assert.match(done.status, /^已翻译 \d+ 段/);
    assert.equal(done.errors, 0);
    assert.ok(done.nodes >= 20);
    const singles = mock.requests.filter((r) => !r.body?.messages?.[0]?.content?.includes('You will receive numbered text segments'));
    assert.ok(singles.length >= 20, `expected per-segment fallback, got ${singles.length}`);
    const text = await page.locator('article').innerText();
    assert.match(text, /慢读的安静力量/);
    await page.locator('linguaai-overlay').locator('[data-action="clear"]').click();
    await sleep(200);
  });

  await check('限流错误展示提示与重试，恢复后可重试成功', async () => {
    await resetToMock({ openai: { model: 'mock-429' } });
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    const failed = await waitDone(page, 20000);
    assert.equal(failed.status, '翻译未完成');
    assert.equal(failed.alertShown, true);
    assert.match(failed.alert, /429/);
    assert.match(failed.alert, /额度不足|请求过于频繁/);
    assert.equal(failed.errors, 0, 'fatal errors should be summarized in the toolbar, not stamped under every paragraph');
    assert.equal(failed.nodes, 0);
    assert.equal(await page.locator('linguaai-overlay').locator('[data-action="settings"]').count(), 1);
    await page.evaluate(() => {
      const heading = document.querySelector('article h1');
      window.scrollTo(0, Math.max(0, heading.getBoundingClientRect().top + window.scrollY - 100));
    });
    await screenshot(page, '06-page-error.png');
    // Restore the mock and retry the failed segments only.
    await setStoredSettings(worker, mockSettings(mock.port));
    await sleep(150);
    await page.locator('linguaai-overlay').locator('[data-action="retry"]').click();
    const recovered = await waitToolbar(page, {
      predicate: (snap) => snap.hidden === false && /^已翻译 \d+ 段/.test(snap.status),
      timeout: 25000,
    });
    assert.match(recovered.status, /^已翻译 \d+ 段/);
    assert.equal(recovered.errors, 0);
    assert.equal(recovered.alertShown, false);
    await page.locator('linguaai-overlay').locator('[data-action="clear"]').click();
    await sleep(200);
  });

  // -----------------------------------------------------------------------
  // 5. Stop / continue on a longer page
  // -----------------------------------------------------------------------
  startTest('停止与继续翻译');
  await check('停止后保留断点，继续只补未完成段落', async () => {
    await resetToMock();
    mock.setDelay(80);
    await page.goto(mock.longUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    await page.waitForFunction(() => {
      const root = document.querySelector('linguaai-overlay')?.shadowRoot;
      return root?.querySelector('[data-action="stop"]') && document.querySelectorAll('[data-linguaai-translation]').length >= 1;
    }, null, { timeout: 8000 });
    await page.locator('linguaai-overlay').locator('[data-action="stop"]').click();
    await sleep(350);
    const stopped = await toolbarSnapshot(page);
    assert.match(stopped.status, /^已停止 · 已完成 \d+ \/ \d+/);
    const stoppedNodes = stopped.nodes;
    assert.ok(stoppedNodes >= 1 && stoppedNodes < 34, `expected partial translations, got ${stoppedNodes}`);
    const countBeforeWait = (await toolbarSnapshot(page)).nodes;
    await sleep(500);
    assert.equal((await toolbarSnapshot(page)).nodes, countBeforeWait, 'no more translations should arrive after stop');
    await page.locator('linguaai-overlay').locator('[data-action="retry"]').click();
    const done = await waitDone(page, 30000);
    assert.match(done.status, /^已翻译 \d+ 段/);
    assert.equal(done.errors, 0);
    assert.ok(done.nodes > stoppedNodes);
    await page.locator('linguaai-overlay').locator('[data-action="clear"]').click();
    await sleep(200);
    mock.setDelay(4);
  });

  // -----------------------------------------------------------------------
  // 6. Anthropic + Gemini adapters through the real extension
  // -----------------------------------------------------------------------
  startTest('Anthropic 与 Gemini 端到端');
  await check('Anthropic 原生接口完成划词翻译', async () => {
    await resetToMock({ provider: 'anthropic' });
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await selectText(page, 'serendipity');
    const pill = page.locator('linguaai-overlay').locator('button.pill');
    await pill.waitFor({ state: 'visible', timeout: 4000 });
    await pill.click();
    await waitSelectionResult(page, '机缘巧合');
    const messages = mock.requests.filter((r) => r.path === '/v1/messages');
    assert.equal(messages.length, 1);
    assert.equal(messages[0].headers['x-api-key'], TEST_KEY);
    assert.equal(messages[0].headers['anthropic-version'], '2023-06-01');
    assert.equal(messages[0].body.stream, true);
    await page.locator('linguaai-panel').locator('[data-close]').first().click();
    await waitPanelClosed(page);
  });

  await check('Gemini SSE 接口完成整页翻译', async () => {
    await resetToMock({ provider: 'gemini' });
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await waitForLauncher(page);
    await page.locator('linguaai-overlay').locator('button.launcher').click();
    const done = await waitDone(page);
    assert.match(done.status, /^已翻译 \d+ 段/);
    assert.equal(done.errors, 0);
    const geminiRequests = mock.requests.filter((r) => r.path.includes(':streamGenerateContent'));
    assert.ok(geminiRequests.length >= 2);
    for (const request of geminiRequests) {
      assert.match(request.path, /alt=sse/);
      assert.equal(request.headers['x-goog-api-key'], TEST_KEY);
      assert.ok(Array.isArray(request.body.contents));
      assert.ok(request.body.systemInstruction?.parts?.[0]?.text);
    }
    assert.match(await page.locator('article').innerText(), /慢读的安静力量/);
    await page.locator('linguaai-overlay').locator('[data-action="clear"]').click();
    await sleep(200);
  });

  // -----------------------------------------------------------------------
  // 7. Real action popup (via CDP)
  // -----------------------------------------------------------------------
  startTest('真实 Action Popup');
  await resetToMock();
  await clearCache(worker);
  await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
  await waitForLauncher(page);

  let popup = null;
  try {
    popup = await openActionPopup({ context, worker, page, extensionId });

    await check('弹窗识别当前标签页与连接状态', async () => {
      await popup.waitFor("document.querySelector('#page-btn-label')?.textContent.trim() === '翻译此页'");
      const state = await popup.evaluate(`JSON.stringify({
        title: document.querySelector('#page-title')?.textContent,
        host: document.querySelector('#page-host')?.textContent,
        pill: document.querySelector('#config-pill-text')?.textContent,
        chip: document.querySelector('#page-chip')?.textContent,
        guideHidden: document.querySelector('#setup-guide')?.hidden,
        btn: document.querySelector('#page-btn-label')?.textContent,
        scrollH: document.documentElement.scrollHeight,
        innerH: window.innerHeight
      })`);
      const info = JSON.parse(state);
      assert.match(info.title, /The Quiet Power of Reading Slowly/);
      assert.match(info.host, /127\.0\.0\.1/);
      assert.match(info.pill, /已连接/);
      assert.match(info.chip, /可翻译/);
      assert.equal(info.guideHidden, true);
      assert.equal(info.btn, '翻译此页');
      await popup.screenshot(path.join(ARTIFACTS, '07-popup-ready.png'));
    });

    await check('弹窗快速翻译流式返回 Markdown 并可复制', async () => {
      mock.reset();
      const ready = await popup.evaluate(`(() => {
        const input = document.querySelector('#quick-input');
        input.value = 'Hello, world!';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        return !document.querySelector('#quick-submit').disabled;
      })()`);
      assert.equal(ready, true);
      await popup.evaluate(`document.querySelector('#quick-submit').click()`);
      await popup.waitFor("document.querySelector('#result-md')?.textContent.includes('你好，世界！')", { timeout: 8000 });
      await popup.waitFor("document.querySelector('#result-card') && !document.querySelector('#result-card').hidden");
      const result = await popup.evaluate(`JSON.stringify({
        text: document.querySelector('#result-md')?.innerText,
        state: document.querySelector('#result-state')?.textContent,
        copyDisabled: document.querySelector('#copy-btn')?.disabled
      })`);
      const info = JSON.parse(result);
      assert.match(info.text, /你好，世界！/);
      assert.equal(info.copyDisabled, false);
      assert.equal(mock.requests.length, 1);
      assert.equal(mock.requests[0].path, '/v1/chat/completions');
      assert.match(mock.requests[0].body.messages[1].content, /Hello, world!/);
      await sleep(450);
      await popup.screenshot(path.join(ARTIFACTS, '08-popup-result.png'));
      await popup.evaluate(`document.querySelector('#copy-btn').click()`);
      await popup.waitFor("document.querySelector('#copy-label')?.textContent.includes('已复制')", { timeout: 3000 });
    });

    await check('弹窗「翻译此页」启动整页翻译并关闭', async () => {
      await popup.evaluate(`document.querySelector('#page-btn').click()`);
      await page.waitForFunction(() => document.querySelectorAll('[data-linguaai-translation]').length >= 5, null, { timeout: 12000 });
      const done = await waitDone(page);
      assert.match(done.status, /^已翻译 \d+ 段/);
      await sleep(1000);
      await popup.close().catch(() => {});
      popup = null;
      await page.bringToFront();
    });
  } finally {
    if (popup) await popup.close().catch(() => {});
  }

  await check('整页翻译进行中时，弹窗显示「显示翻译工具条」', async () => {
    await page.bringToFront();
    const second = await openActionPopup({ context, worker, page, extensionId });
    try {
      await second.waitFor("document.querySelector('#page-btn-label')?.textContent.trim() === '显示翻译工具条'");
      const chip = await second.evaluate(`document.querySelector('#page-chip')?.textContent`);
      assert.match(chip, /已开启|已翻译|翻译中|可翻译/);
      await sleep(350);
      await second.screenshot(path.join(ARTIFACTS, '09-popup-toolbar-entry.png'));
    } finally {
      await second.close();
    }
    await page.bringToFront();
    await page.locator('linguaai-overlay').locator('[data-action="clear"]').click();
    await sleep(250);
  });

  await check('未配置时弹窗展示引导并禁用操作', async () => {
    await clearCache(worker);
    await setStoredSettings(worker, {
      ...mockSettings(mock.port),
      openai: { preset: 'custom', baseUrl: 'https://api.example.test/v1', model: 'mock-model', apiKey: '', disableThinking: false },
    });
    await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
    await sleep(400);
    const third = await openActionPopup({ context, worker, page, extensionId });
    try {
      await third.waitFor("document.querySelector('#config-pill-text')?.textContent.includes('待配置')");
      const state = JSON.parse(
        await third.evaluate(`JSON.stringify({
          guideHidden: document.querySelector('#setup-guide')?.hidden,
          btnDisabled: document.querySelector('#page-btn')?.disabled,
          btnLabel: document.querySelector('#page-btn-label')?.textContent,
          quickDisabled: document.querySelector('#quick-submit')?.disabled
        })`),
      );
      assert.equal(state.guideHidden, false);
      assert.equal(state.btnDisabled, true);
      assert.equal(state.quickDisabled, true);
      assert.match(state.btnLabel, /连接 AI/);
      await sleep(350);
      await third.screenshot(path.join(ARTIFACTS, '10-popup-unconfigured.png'));
    } finally {
      await third.close();
    }
    await page.bringToFront();
    await resetToMock();
  });

  // -----------------------------------------------------------------------
  // 8. Options page: save, test, switch providers, excluded sites
  // -----------------------------------------------------------------------
  startTest('设置页集成');
  let optionsPage = null;
  try {
    await resetToMock();
    optionsPage = await openOptions();

    await check('设置页回填当前配置并成功测试 OpenAI 兼容连接', async () => {
      await optionsPage.waitForFunction(() => document.querySelector('#base-url')?.value.includes('127.0.0.1'), null, { timeout: 4000 });
      assert.match(await optionsPage.locator('#base-url').inputValue(), /\/v1$/);
      assert.equal(await optionsPage.locator('#model').inputValue(), 'mock-model');
      assert.equal(await optionsPage.locator('#api-key').inputValue(), TEST_KEY);
      await screenshot(optionsPage, '11-options-ai.png');
      await optionsPage.locator('#test-btn').scrollIntoViewIfNeeded();
      await optionsPage.locator('#test-btn').click();
      await optionsPage.waitForFunction(() => {
        const box = document.querySelector('#test-result');
        return box && !box.hidden && ['success', 'error'].includes(box.dataset.state);
      }, null, { timeout: 12000 });
      assert.equal(await optionsPage.locator('#test-result').getAttribute('data-state'), 'success');
      assert.match(await optionsPage.locator('#test-result-title').innerText(), /连接成功/);
      assert.match(await optionsPage.locator('#test-result-detail').innerText(), /mock-model/);
    });

    await check('设置页切换 Anthropic 与 Gemini 并测试连接', async () => {
      for (const [provider, model, pathPart] of [
        ['anthropic', 'claude-mock', '/v1/messages'],
        ['gemini', 'gemini-mock', ':streamGenerateContent'],
      ]) {
        await optionsPage.locator(`[data-provider-card="${provider}"]`).click();
        await sleep(450);
        await optionsPage.locator('#test-btn').scrollIntoViewIfNeeded();
        await optionsPage.locator('#test-btn').click();
        await optionsPage.waitForFunction(
          (expectedModel) => {
            const box = document.querySelector('#test-result');
            return box && !box.hidden && box.dataset.state === 'success' && (document.querySelector('#test-result-detail')?.textContent || '').includes(expectedModel);
          },
          model,
          { timeout: 12000 },
        );
        assert.equal(await optionsPage.locator('#test-result').getAttribute('data-state'), 'success', provider);
        assert.match(await optionsPage.locator('#test-result-detail').innerText(), new RegExp(model));
        const stored = await getStoredSettings(worker);
        assert.equal(stored.provider, provider);
        assert.ok(mock.requests.some((r) => r.path.includes(pathPart)));
      }
      await optionsPage.locator('[data-provider-card="openai"]').click();
      await sleep(450);
      await optionsPage.locator('#test-btn').scrollIntoViewIfNeeded();
      await optionsPage.locator('#test-btn').click();
      await optionsPage.waitForFunction(
        () =>
          document.querySelector('#test-result')?.dataset.state === 'success' &&
          (document.querySelector('#test-result-detail')?.textContent || '').includes('mock-model'),
        null,
        { timeout: 10000 },
      );
      assert.equal((await getStoredSettings(worker)).provider, 'openai');
    });

    await check('排除站点保存后实时隐藏入口并拒绝整页翻译', async () => {
      await page.bringToFront();
      await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
      await waitForLauncher(page);
      await optionsPage.bringToFront();
      const textarea = optionsPage.locator('#excluded-sites');
      await textarea.scrollIntoViewIfNeeded();
      await textarea.fill('127.0.0.1');
      await textarea.blur();
      await sleep(700);
      const stored = await getStoredSettings(worker);
      assert.deepEqual(stored.excludedSites, ['127.0.0.1']);
      await page.bringToFront();
      await page.waitForFunction(() => {
        const launcher = document.querySelector('linguaai-overlay')?.shadowRoot?.querySelector('.launcher');
        return launcher && launcher.hidden;
      }, null, { timeout: 3000 }).catch(() => {});
      const launcherVisible = await page.evaluate(() => {
        const launcher = document.querySelector('linguaai-overlay')?.shadowRoot?.querySelector('.launcher');
        return Boolean(launcher && !launcher.hidden);
      });
      assert.equal(launcherVisible, false, 'excluded site should hide the launcher live');
      const response = await sendToTab(worker, '/fixtures/article.html', { type: 'linguaai:start-page' });
      assert.equal(response?.ok, false);
      assert.match(response?.error || '', /排除/);
      await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
      await sleep(600);
      const afterReload = await page.evaluate(() => {
        const launcher = document.querySelector('linguaai-overlay')?.shadowRoot?.querySelector('.launcher');
        return Boolean(launcher && !launcher.hidden);
      });
      assert.equal(afterReload, false, 'excluded site should not show the launcher after reload');
      const ping = await sendToTab(worker, '/fixtures/article.html', { type: 'linguaai:ping' });
      assert.equal(ping?.supported, false);
    });

    await check('移除排除站点后入口恢复', async () => {
      await optionsPage.bringToFront();
      const textarea = optionsPage.locator('#excluded-sites');
      await textarea.scrollIntoViewIfNeeded();
      await textarea.fill('');
      await textarea.blur();
      await sleep(700);
      assert.deepEqual((await getStoredSettings(worker)).excludedSites, []);
      await page.bringToFront();
      await page.waitForFunction(() => {
        const launcher = document.querySelector('linguaai-overlay')?.shadowRoot?.querySelector('.launcher');
        return launcher && !launcher.hidden;
      }, null, { timeout: 3000 }).catch(() => {});
      await page.goto(mock.articleUrl, { waitUntil: 'domcontentloaded' });
      await waitForLauncher(page);
    });

    await check('设置页全页截图', async () => {
      await optionsPage.bringToFront();
      await optionsPage.evaluate(() => window.scrollTo(0, 0));
      await sleep(400);
      await optionsPage.screenshot({ path: path.join(ARTIFACTS, '12-options-full.png'), fullPage: true });
    });
  } finally {
    if (optionsPage) await optionsPage.close().catch(() => {});
  }

  // -----------------------------------------------------------------------
  // Final hygiene
  // -----------------------------------------------------------------------
  startTest('运行期无未捕获错误');
  await check('页面与后台没有记录未捕获错误', async () => {
    assert.deepEqual(consoleErrors, [], `page errors: ${consoleErrors.join(' | ')}`);
    const meaningfulWorkerErrors = workerErrors.filter((text) => !/Failed to load resource|ERR_|net::/i.test(text));
    assert.deepEqual(meaningfulWorkerErrors, [], `worker errors: ${meaningfulWorkerErrors.join(' | ')}`);
  });
} catch (error) {
  results.push({ name: 'FATAL', ok: false, error: error?.stack || String(error) });
  console.error('\nFATAL:', error);
} finally {
  await ext.cleanup().catch(() => {});
  await mock.close().catch(() => {});
}

const failed = results.filter((item) => !item.ok);
await writeFile(
  path.join(ARTIFACTS, 'report.json'),
  JSON.stringify({ time: new Date().toISOString(), total: results.length, failed: failed.length, results }, null, 2),
);
console.log(`\n${'─'.repeat(54)}`);
console.log(`LinguaAI E2E: ${results.length - failed.length}/${results.length} passed`);
if (failed.length) {
  console.log('\nFailures:');
  for (const item of failed) console.log(`- ${item.name}\n  ${String(item.error).split('\n').slice(0, 4).join('\n  ')}`);
  process.exitCode = 1;
}
