import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeChrome } from './helpers.mjs';
import { createMockServer, TEST_KEY } from '../../scripts/mock-server.mjs';
import { runTask } from '../../src/background/runner.js';
import { LinguaError } from '../../src/background/errors.js';
import { ERROR_CODES, PORT_EVENT, TASK } from '../../src/shared/messages.js';
import { normalizeSettings } from '../../src/shared/settings.js';
import { clearAllCache, resetMemoryCache } from '../../src/background/cache.js';

let mock;

function makeSettings(overrides = {}) {
  const base = normalizeSettings({
    provider: 'openai',
    openai: {
      preset: 'custom',
      baseUrl: `${mock.baseUrl}/v1`,
      model: 'mock-model',
      apiKey: TEST_KEY,
      disableThinking: false,
    },
    anthropic: { baseUrl: mock.baseUrl, model: 'claude-mock', apiKey: TEST_KEY },
    gemini: { baseUrl: mock.baseUrl, model: 'gemini-mock', apiKey: TEST_KEY },
    targetLanguage: 'zh-CN',
    style: 'natural',
    customPrompt: '',
    selection: { trigger: 'button', includeContext: true },
    page: { showLauncher: true, renderStyle: 'border', defaultMode: 'bilingual' },
    excludedSites: [],
    cacheEnabled: true,
  });
  return normalizeSettings({
    ...base,
    ...overrides,
    openai: { ...base.openai, ...(overrides.openai || {}) },
    anthropic: { ...base.anthropic, ...(overrides.anthropic || {}) },
    gemini: { ...base.gemini, ...(overrides.gemini || {}) },
  });
}

async function run(settings, type, payload, { signal, isExtensionPage = false } = {}) {
  const events = [];
  let error = null;
  try {
    await runTask({
      type,
      payload,
      settings,
      isExtensionPage,
      signal: signal || new AbortController().signal,
      onEvent: (event) => events.push(event),
    });
  } catch (caught) {
    error = caught;
  }
  return { events, error };
}

before(async () => {
  mock = await createMockServer({ delayMs: 0 });
});
after(async () => {
  await mock?.close();
});
beforeEach(async () => {
  installFakeChrome();
  await clearAllCache();
  resetMemoryCache();
  mock.reset();
  mock.setDelay(0);
});

test('translate-selection streams markdown and sends page context', async () => {
  const { events, error } = await run(makeSettings(), TASK.TRANSLATE_SELECTION, {
    text: 'serendipity',
    kind: 'word',
    context: { title: 'Slow Reading', sentence: 'You follow a footnote and discover serendipity.', site: 'example.com' },
  });
  assert.equal(error, null);
  assert.ok(events.filter((e) => e.event === PORT_EVENT.DELTA).length >= 1);
  const done = events.at(-1);
  assert.equal(done.event, PORT_EVENT.DONE);
  assert.match(done.text, /机缘巧合/);
  assert.equal(mock.requests.length, 1);
  const request = mock.requests[0].body;
  assert.match(request.messages[1].content, /Page title: Slow Reading/);
  assert.match(request.messages[1].content, /Surrounding sentence: You follow a footnote and discover serendipity\./);
  assert.match(request.messages[0].content, /简体中文/);
});

test('chat follow-up includes history, context and the new question', async () => {
  const { events, error } = await run(makeSettings(), TASK.CHAT, {
    text: 'serendipity',
    kind: 'word',
    context: { title: 'Slow Reading', sentence: 'Discover serendipity.', site: 'example.com' },
    history: [{ role: 'user', content: '给个例句' }, { role: 'assistant', content: '先前的回答' }],
    message: '解释用法',
  });
  assert.equal(error, null);
  assert.match(events.at(-1).text, /用法/);
  const request = mock.requests[0].body;
  assert.match(request.messages[0].content, /follow-up questions/);
  const roles = request.messages.slice(1).map((m) => m.role);
  assert.deepEqual(roles, ['user', 'assistant', 'user']);
  assert.equal(request.messages.at(-1).content, '解释用法');
});

test('quick translate returns streaming text', async () => {
  const { events, error } = await run(makeSettings(), TASK.QUICK_TRANSLATE, { text: 'Hello, world!' });
  assert.equal(error, null);
  assert.ok(events.some((e) => e.event === PORT_EVENT.DELTA));
  assert.equal(events.at(-1).text, '你好，世界！');
});

test('page-batch translates and caches; second call makes no requests and a bypass makes fresh requests', async () => {
  const settings = makeSettings();
  const payload = {
    pageTitle: 'Slow Reading',
    segments: [
      { id: '1', text: 'Hello, world!' },
      { id: '2', text: 'The Quiet Power of Reading Slowly' },
      { id: '3', text: 'Read slowly enough, and the page begins to answer.' },
    ],
  };
  const first = await run(settings, TASK.PAGE_BATCH, payload);
  assert.equal(first.error, null);
  assert.deepEqual(first.events.at(-1), {
    event: PORT_EVENT.DONE,
    translations: {
      1: '你好，世界！',
      2: '慢读的安静力量',
      3: '读得足够慢，书页就会开始回应你。',
    },
    failed: [],
  });
  assert.equal(mock.requests.length, 1);

  // Second identical batch is served from cache.
  const second = await run(settings, TASK.PAGE_BATCH, payload);
  assert.equal(second.error, null);
  assert.deepEqual(second.events.at(-1).translations, first.events.at(-1).translations);
  assert.equal(mock.requests.length, 1);

  // bypassCache skips reading the cache (used by "重新翻译整页").
  const third = await run(settings, TASK.PAGE_BATCH, { ...payload, bypassCache: true });
  assert.equal(third.error, null);
  assert.equal(mock.requests.length, 2);
  assert.deepEqual(third.events.at(-1).translations, first.events.at(-1).translations);
});

test('cache disabled causes every batch to hit the provider', async () => {
  const settings = makeSettings({ cacheEnabled: false });
  const payload = { pageTitle: 'T', segments: [{ id: '1', text: 'Hello, world!' }] };
  await run(settings, TASK.PAGE_BATCH, payload);
  await run(settings, TASK.PAGE_BATCH, payload);
  assert.equal(mock.requests.length, 2);
});

test('missing batch markers are recovered with single-segment fallback calls', async () => {
  const settings = makeSettings({ openai: { model: 'mock-missing' } });
  const payload = {
    pageTitle: 'T',
    segments: [
      { id: '1', text: 'Hello, world!' },
      { id: '2', text: 'Read to finish' },
      { id: '3', text: 'Stay a little longer' },
    ],
  };
  const { events, error } = await run(settings, TASK.PAGE_BATCH, payload);
  assert.equal(error, null);
  const done = events.at(-1);
  assert.deepEqual(done.failed, []);
  assert.equal(done.translations[3], '再多停留一会儿');
  assert.equal(mock.requests.length, 2);
  assert.match(mock.requests[1].body.messages[1].content, /<source_text>\nStay a little longer\n<\/source_text>/);
});

test('unparseable batch output falls back to translating every segment individually', async () => {
  const settings = makeSettings({ openai: { model: 'mock-garbage' } });
  const payload = {
    pageTitle: 'T',
    segments: [
      { id: '1', text: 'Hello, world!' },
      { id: '2', text: 'Before' },
    ],
  };
  const { events, error } = await run(settings, TASK.PAGE_BATCH, payload);
  assert.equal(error, null);
  const done = events.at(-1);
  assert.deepEqual(done.failed, []);
  assert.deepEqual(done.translations, { 1: '你好，世界！', 2: '之前' });
  assert.equal(mock.requests.length, 3);
});

test('streaming retries once on a retryable 500 and succeeds', async () => {
  const settings = makeSettings({ openai: { model: 'mock-flaky' } });
  const { events, error } = await run(settings, TASK.QUICK_TRANSLATE, { text: 'Hello, world!' });
  assert.equal(error, null);
  assert.equal(events.at(-1).event, PORT_EVENT.DONE);
  assert.equal(events.at(-1).text, '你好，世界！');
  assert.equal(mock.requests.length, 2);
});

test('429 on a page batch surfaces RATE_LIMIT after one retry', async () => {
  const settings = makeSettings({ openai: { model: 'mock-429' } });
  const { events, error } = await run(settings, TASK.PAGE_BATCH, {
    pageTitle: 'T',
    segments: [{ id: '1', text: 'Hello, world!' }],
  });
  assert.ok(error instanceof LinguaError);
  assert.equal(error.code, ERROR_CODES.RATE_LIMIT);
  assert.equal(error.status, 429);
  assert.match(error.message, /429/);
  assert.equal(events.length, 0);
  assert.equal(mock.requests.length, 2);
});

test('input validation rejects invalid requests before any network call', async () => {
  const settings = makeSettings();
  const cases = [
    [TASK.TRANSLATE_SELECTION, { text: '' }],
    [TASK.TRANSLATE_SELECTION, { text: 'x'.repeat(12001) }],
    [TASK.CHAT, { text: 'serendipity', message: '' }],
    [TASK.QUICK_TRANSLATE, { text: '   ' }],
    [TASK.PAGE_BATCH, { segments: [] }],
    [TASK.PAGE_BATCH, { segments: [{ id: '1', text: 'ok' }, { id: '1', text: 'dupe' }] }],
    [TASK.PAGE_BATCH, { segments: [{ id: '1', text: '' }] }],
  ];
  for (const [type, payload] of cases) {
    const { error } = await run(settings, type, payload);
    assert.equal(error?.code, ERROR_CODES.INVALID_REQUEST, `${type} should reject`);
    assert.ok(error instanceof LinguaError);
  }
  assert.equal(mock.requests.length, 0);
  const unknown = await run(settings, 'not-a-task', {});
  assert.equal(unknown.error?.code, ERROR_CODES.INVALID_REQUEST);
});

test('unconfigured settings reject with NOT_CONFIGURED', async () => {
  const settings = makeSettings({ openai: { apiKey: '', baseUrl: 'https://api.example.test/v1' } });
  const { events, error } = await run(settings, TASK.QUICK_TRANSLATE, { text: 'Hello' });
  assert.equal(error?.code, ERROR_CODES.NOT_CONFIGURED);
  assert.equal(events.length, 0);
  assert.equal(mock.requests.length, 0);
});

test('test-connection requires an extension page and succeeds for all providers', async () => {
  const notPage = await run(makeSettings(), TASK.TEST_CONNECTION, {}, { isExtensionPage: false });
  assert.equal(notPage.error?.code, ERROR_CODES.INVALID_REQUEST);
  assert.equal(mock.requests.length, 0);

  for (const provider of ['openai', 'anthropic', 'gemini']) {
    const settings = makeSettings({ provider });
    const { events, error } = await run(settings, TASK.TEST_CONNECTION, {}, { isExtensionPage: true });
    assert.equal(error, null, provider);
    assert.equal(events[0].event, PORT_EVENT.OPEN);
    assert.equal(events.at(-1).event, PORT_EVENT.DONE);
    assert.equal(events.at(-1).ok, true);
    assert.equal(events.at(-1).provider, provider);
  }
  assert.equal(mock.requests.length, 3);
});

test('test-connection reports bad credentials as AUTH', async () => {
  const settings = makeSettings({ openai: { apiKey: 'bad-key' } });
  const { events, error } = await run(settings, TASK.TEST_CONNECTION, {}, { isExtensionPage: true });
  assert.equal(error?.code, ERROR_CODES.AUTH);
  assert.equal(events.some((e) => e.event === PORT_EVENT.DONE), false);
});

test('aborting mid-stream stops without a done event', async () => {
  const settings = makeSettings({ openai: { model: 'mock-slow' } });
  const controller = new AbortController();
  const events = [];
  let caught = null;
  try {
    await runTask({
      type: TASK.TRANSLATE_SELECTION,
      payload: { text: 'serendipity', kind: 'word', context: { title: 'T', sentence: 'Discover serendipity.' } },
      settings,
      isExtensionPage: false,
      signal: controller.signal,
      onEvent: (event) => {
        events.push(event);
        if (event.event === PORT_EVENT.DELTA) controller.abort();
      },
    });
  } catch (error) {
    caught = error;
  }
  assert.equal(caught?.code, ERROR_CODES.ABORTED);
  assert.ok(events.some((e) => e.event === PORT_EVENT.DELTA));
  assert.equal(events.some((e) => e.event === PORT_EVENT.DONE), false);
  assert.equal(mock.requests.length, 1);
});

test('provider-specific request bodies carry thinking for DeepSeek-compatible config', async () => {
  const settings = makeSettings({ openai: { disableThinking: true } });
  const { error } = await run(settings, TASK.QUICK_TRANSLATE, { text: 'Hello, world!' });
  assert.equal(error, null);
  assert.deepEqual(mock.requests[0].body.thinking, { type: 'disabled' });
});
