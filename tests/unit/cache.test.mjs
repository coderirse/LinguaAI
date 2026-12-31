import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeChrome } from './helpers.mjs';
import {
  MAX_CACHE_ENTRIES,
  clearAllCache,
  getCachedMany,
  pageCacheKey,
  resetMemoryCache,
  setCachedMany,
} from '../../src/background/cache.js';
import { CACHE_KEY } from '../../src/shared/messages.js';
import { normalizeSettings } from '../../src/shared/settings.js';

const baseSettings = normalizeSettings({
  provider: 'openai',
  openai: { baseUrl: 'https://api.test/v1', model: 'model-a', apiKey: 'key' },
  targetLanguage: 'zh-CN',
  style: 'natural',
  customPrompt: '',
});

test('cache key is stable and changes with every semantic input', async () => {
  const args = { text: 'Hello world', settings: baseSettings, pageTitle: 'A Title' };
  const a = await pageCacheKey(args);
  const b = await pageCacheKey({ ...args });
  assert.equal(a, b);
  assert.match(a, /^[0-9a-f]{64}$/);

  const variants = [
    { ...args, text: 'Hello world!' },
    { ...args, pageTitle: 'Another Title' },
    { ...args, settings: normalizeSettings({ ...baseSettings, targetLanguage: 'ja' }) },
    { ...args, settings: normalizeSettings({ ...baseSettings, style: 'formal' }) },
    { ...args, settings: normalizeSettings({ ...baseSettings, customPrompt: 'keep terms' }) },
    { ...args, settings: normalizeSettings({ ...baseSettings, openai: { ...baseSettings.openai, model: 'model-b' } }) },
    { ...args, settings: normalizeSettings({ ...baseSettings, provider: 'gemini', gemini: { ...baseSettings.gemini, model: 'model-a' } }) },
  ];
  const keys = await Promise.all(variants.map((variant) => pageCacheKey(variant)));
  for (const key of keys) assert.notEqual(key, a);
  assert.equal(new Set(keys).size, keys.length);
});

test('cache entries round-trip through memory, persist to storage and survive reload', async () => {
  installFakeChrome();
  await clearAllCache();
  resetMemoryCache();
  const settings = baseSettings;
  const key1 = await pageCacheKey({ text: 'One', settings, pageTitle: 'T' });
  const key2 = await pageCacheKey({ text: 'Two', settings, pageTitle: 'T' });
  assert.deepEqual(await getCachedMany([key1, key2]), {});
  await setCachedMany([
    { key: key1, value: '一' },
    { key: key2, value: '二' },
    { key: '', value: 'ignored' },
    { key: 'empty', value: '' },
  ]);
  assert.deepEqual(await getCachedMany([key1, key2, 'missing']), { [key1]: '一', [key2]: '二' });

  // Simulate a service worker restart: memory is empty but storage remains.
  resetMemoryCache();
  assert.deepEqual(await getCachedMany([key1, key2]), { [key1]: '一', [key2]: '二' });

  // Updating an existing key overwrites its value.
  await setCachedMany([{ key: key1, value: '壹' }]);
  assert.equal((await getCachedMany([key1]))[key1], '壹');

  // Removing the storage key (as the options page does) plus a background reset empties the cache.
  await chrome.storage.local.remove(CACHE_KEY);
  resetMemoryCache();
  assert.deepEqual(await getCachedMany([key1, key2]), {});
  await clearAllCache();
});

test('cache trims least-recently-used entries beyond the limit', async () => {
  installFakeChrome();
  await clearAllCache();
  resetMemoryCache();
  const old = Array.from({ length: 5 }, (_, i) => ({ key: `old-${i}`, value: `v${i}` }));
  await setCachedMany(old);
  await new Promise((resolve) => setTimeout(resolve, 4));
  const fresh = Array.from({ length: MAX_CACHE_ENTRIES }, (_, i) => ({ key: `new-${i}`, value: `v${i}` }));
  await setCachedMany(fresh);
  const hitsOld = await getCachedMany(old.map((item) => item.key));
  assert.equal(Object.keys(hitsOld).length, 0);
  const hitsNew = await getCachedMany(fresh.map((item) => item.key));
  assert.equal(Object.keys(hitsNew).length, MAX_CACHE_ENTRIES);
  resetMemoryCache();
  const afterReload = await getCachedMany(fresh.map((item) => item.key));
  assert.equal(Object.keys(afterReload).length, MAX_CACHE_ENTRIES);
  await clearAllCache();
});
