import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeChrome } from './helpers.mjs';
import {
  DEFAULT_SETTINGS,
  OPENAI_PRESETS,
  PROVIDERS,
  TARGET_LANGUAGES,
  applyOpenAIPreset,
  applyProvider,
  getActiveConfig,
  getConfigIssue,
  getOriginPattern,
  getPublicSettings,
  getSettings,
  getTargetLanguage,
  isConfigured,
  isLocalUrl,
  matchesExcludedSite,
  mergeSettings,
  normalizeSettings,
  parseExcludedSites,
  saveSettings,
  subscribeSettings,
  updateSettings,
} from '../../src/shared/settings.js';

test('defaults point at current providers and hide no key in public settings', () => {
  const s = normalizeSettings();
  assert.equal(s.provider, 'openai');
  assert.equal(s.openai.baseUrl, 'https://api.deepseek.com');
  assert.equal(s.openai.model, 'deepseek-flash');
  assert.equal(s.openai.disableThinking, true);
  assert.equal(s.anthropic.model, 'claude-haiku-5-5');
  assert.equal(s.gemini.model, 'gemini-3.8-flash');
  assert.equal(s.targetLanguage, 'zh-CN');
  assert.deepEqual(Object.keys(PROVIDERS), ['openai', 'anthropic', 'gemini']);
  assert.equal(OPENAI_PRESETS.openai.model, 'gpt-5.4-mini');
  assert.equal(OPENAI_PRESETS.mimo.baseUrl, 'https://api.xiaomimimo.com/v1');
  assert.equal(OPENAI_PRESETS.mimo.model, 'mimo-v2.6-flash');
  assert.deepEqual(OPENAI_PRESETS.mimo.models, ['mimo-v2.6-flash', 'mimo-v2.6-pro', 'mimo-v2.6-pro-ultraspeed']);
  assert.equal(OPENAI_PRESETS.mimo.keyUrl, 'https://mimo.mi.com/platform/console/api-keys');
  assert.equal(OPENAI_PRESETS.mimo.disableThinking, true);
  assert.ok(TARGET_LANGUAGES.length >= 6);
});

test('normalizeSettings sanitizes invalid enums, urls, arrays and custom prompt length', () => {
  const s = normalizeSettings({
    provider: 'unknown',
    openai: { baseUrl: '  https://example.test/v1  ', model: ' m ', preset: 'nope', apiKey: ' k ' },
    selection: { trigger: 'bogus', includeContext: false },
    page: { showLauncher: false, renderStyle: 'neon', defaultMode: 'weird' },
    targetLanguage: 'xx',
    style: 'unknown',
    customPrompt: 'x'.repeat(3000),
    excludedSites: 'Example.com, https://news.example.org/path\n# comment\n*.foo.test',
    cacheEnabled: false,
  });
  assert.equal(s.provider, 'openai');
  assert.equal(s.openai.baseUrl, 'https://example.test/v1');
  assert.equal(s.openai.model, 'm');
  assert.equal(s.openai.preset, 'custom');
  assert.equal(s.openai.apiKey, 'k');
  assert.equal(s.selection.trigger, 'button');
  assert.equal(s.selection.includeContext, false);
  assert.equal(s.page.showLauncher, false);
  assert.equal(s.page.renderStyle, 'border');
  assert.equal(s.page.defaultMode, 'bilingual');
  assert.equal(s.targetLanguage, 'zh-CN');
  assert.equal(s.style, 'natural');
  assert.equal(s.customPrompt.length, 2000);
  assert.deepEqual(s.excludedSites, ['example.com', 'news.example.org', 'foo.test']);
  assert.equal(s.cacheEnabled, false);
});

test('mergeSettings deep merges known groups and preserves keys when a provider switches', () => {
  const base = normalizeSettings({
    openai: { apiKey: 'oa-key' },
    anthropic: { apiKey: 'an-key' },
    page: { renderStyle: 'card' },
  });
  const next = mergeSettings(base, { provider: 'anthropic', page: { showLauncher: false } });
  assert.equal(next.provider, 'anthropic');
  assert.equal(next.openai.apiKey, 'oa-key');
  assert.equal(next.anthropic.apiKey, 'an-key');
  assert.equal(next.page.renderStyle, 'card');
  assert.equal(next.page.showLauncher, false);
  assert.equal(applyProvider(next, 'gemini').provider, 'gemini');
  assert.equal(applyProvider(next, 'gemini').anthropic.apiKey, 'an-key');
});

test('applyOpenAIPreset sets endpoint/model/thinking while preserving the key', () => {
  const deepseek = applyOpenAIPreset({ apiKey: 'keep-me' }, 'deepseek');
  assert.equal(deepseek.preset, 'deepseek');
  assert.equal(deepseek.baseUrl, 'https://api.deepseek.com');
  assert.equal(deepseek.model, 'deepseek-flash');
  assert.equal(deepseek.disableThinking, true);
  assert.equal(deepseek.apiKey, 'keep-me');
  const openai = applyOpenAIPreset({ apiKey: 'keep-me' }, 'openai');
  assert.equal(openai.model, 'gpt-5.4-mini');
  assert.equal(openai.disableThinking, false);
  const mimo = applyOpenAIPreset({ apiKey: 'keep-me' }, 'mimo');
  assert.equal(mimo.preset, 'mimo');
  assert.equal(mimo.baseUrl, 'https://api.xiaomimimo.com/v1');
  assert.equal(mimo.model, 'mimo-v2.6-flash');
  assert.equal(mimo.disableThinking, true);
  assert.equal(mimo.apiKey, 'keep-me');
  assert.equal(mimo.keyUrl, undefined);
  const normalizedMimo = normalizeSettings({ openai: { preset: 'mimo', apiKey: 'k' } });
  assert.equal(normalizedMimo.openai.disableThinking, true, 'MiMo defaults to fast mode when not specified');
  const custom = applyOpenAIPreset({ apiKey: 'keep-me', model: 'x' }, 'nope');
  assert.equal(custom.preset, 'custom');
  assert.equal(custom.apiKey, 'keep-me');
});

test('isConfigured / getConfigIssue validate key, URL, model and local services', () => {
  assert.match(getConfigIssue(DEFAULT_SETTINGS), /API Key/);
  assert.equal(isConfigured(DEFAULT_SETTINGS), false);
  const cloud = normalizeSettings({ openai: { apiKey: 'sk-test' } });
  assert.equal(getConfigIssue(cloud), '');
  assert.equal(isConfigured(cloud), true);
  assert.match(getConfigIssue(normalizeSettings({ openai: { apiKey: 'x', baseUrl: 'not a url' } })), /API 地址/);
  assert.match(getConfigIssue(normalizeSettings({ openai: { apiKey: 'x', model: '' } })), /模型/);
  assert.equal(isLocalUrl('http://localhost:11434/v1'), true);
  assert.equal(isLocalUrl('http://127.0.0.1:8080/v1'), true);
  assert.equal(isLocalUrl('http://[::1]:8080/v1'), true);
  assert.equal(isLocalUrl('https://api.openai.com/v1'), false);
  const local = normalizeSettings({ openai: { preset: 'ollama', baseUrl: 'http://localhost:11434/v1', model: 'qwen3:8b', apiKey: '' } });
  assert.equal(isConfigured(local), true);
  assert.equal(getActiveConfig(local).disableThinking, false);
});

test('origin patterns and excluded-site parsing', () => {
  assert.equal(getOriginPattern('https://api.deepseek.com/v1'), 'https://api.deepseek.com/*');
  assert.equal(getOriginPattern('http://127.0.0.1:11434/v1'), 'http://127.0.0.1:11434/*');
  assert.equal(getOriginPattern('not-a-url'), '');
  assert.equal(getOriginPattern('ftp://example.com'), '');
  assert.deepEqual(parseExcludedSites('https://Example.com/abc, *.sub.test\n# comment\nbad\nmail.example.com:8443'), [
    'example.com',
    'sub.test',
    'bad',
    'mail.example.com',
  ]);
  assert.equal(matchesExcludedSite('example.com', ['example.com']), true);
  assert.equal(matchesExcludedSite('news.example.com', ['example.com']), true);
  assert.equal(matchesExcludedSite('notexample.com', ['example.com']), false);
  assert.equal(matchesExcludedSite('foo.test', ['*.foo.test']), true);
  assert.equal(matchesExcludedSite('a.b.foo.test', ['foo.test']), true);
  assert.equal(matchesExcludedSite('other.test', ['foo.test']), false);
});

test('public settings never expose API keys, endpoints, models or custom prompts', () => {
  const s = normalizeSettings({
    openai: { apiKey: 'super-secret-key', baseUrl: 'https://secret.example/v1', model: 'secret-model' },
    customPrompt: 'my private glossary',
    targetLanguage: 'ja',
    excludedSites: ['example.com'],
  });
  const pub = getPublicSettings(s);
  const serialized = JSON.stringify(pub);
  assert.equal(serialized.includes('super-secret-key'), false);
  assert.equal(serialized.includes('secret.example'), false);
  assert.equal(serialized.includes('secret-model'), false);
  assert.equal(serialized.includes('my private glossary'), false);
  assert.equal(pub.configured, true);
  assert.equal(pub.targetLanguage, 'ja');
  assert.equal(pub.targetLanguageLabel, '日本語');
  assert.deepEqual(pub.excludedSites, ['example.com']);
  assert.equal(getTargetLanguage('zh-TW').label, '繁體中文');
  assert.equal(getTargetLanguage('missing').code, 'zh-CN');
});

test('storage get/save/update/subscribe work with normalized settings', async () => {
  installFakeChrome();
  const initial = await getSettings();
  assert.equal(initial.provider, 'openai');
  const saved = await saveSettings({ ...initial, targetLanguage: 'en', openai: { ...initial.openai, apiKey: 'sk-local' } });
  assert.equal(saved.targetLanguage, 'en');
  assert.equal(saved.openai.apiKey, 'sk-local');
  assert.equal((await getSettings()).targetLanguage, 'en');
  const updated = await updateSettings({ page: { renderStyle: 'card' }, targetLanguage: 'ja' });
  assert.equal(updated.page.renderStyle, 'card');
  assert.equal(updated.page.defaultMode, 'bilingual');
  assert.equal(updated.targetLanguage, 'ja');
  assert.equal(updated.openai.apiKey, 'sk-local');
  let seen = null;
  const unsubscribe = subscribeSettings((next) => {
    seen = next;
  });
  await updateSettings({ style: 'formal' });
  assert.equal(seen.style, 'formal');
  unsubscribe();
  await updateSettings({ style: 'casual' });
  assert.equal(seen.style, 'formal');
});
