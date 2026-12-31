/**
 * Optional live test against Xiaomi MiMo's pay-as-you-go API.
 *
 * Key sources (never hard-code a key in this repo):
 *   - environment variable MIMO_API_KEY
 *   - or %TEMP%/linguaai-mimo-key.txt
 *
 * Usage:
 *   $env:MIMO_API_KEY='sk-...'; node tests/e2e/mimo-live-test.mjs
 *
 * The test verifies GET /v1/models, then exercises the same background task
 * pipeline used by the extension: quick translation, contextual word
 * explanation, chat follow-up, and a marker-protocol page batch.
 * If the account has no balance, the API's 402 is reported and the script
 * exits with code 2 (configuration/auth is fine, billing is the blocker).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { installFakeChrome } from '../unit/helpers.mjs';
import { normalizeSettings } from '../../src/shared/settings.js';
import { clearAllCache } from '../../src/background/cache.js';
import { runTask } from '../../src/background/runner.js';
import { PORT_EVENT, TASK } from '../../src/shared/messages.js';

const BASE_URL = 'https://api.xiaomimimo.com/v1';
const MODEL = process.env.MIMO_MODEL || 'mimo-v2.6-flash';

async function getKey() {
  if (process.env.MIMO_API_KEY) return process.env.MIMO_API_KEY.trim();
  try {
    return (await readFile(path.join(os.tmpdir(), 'linguaai-mimo-key.txt'), 'utf8')).trim();
  } catch {
    return '';
  }
}

const key = await getKey();
if (!key) {
  console.error('No MiMo key found. Set MIMO_API_KEY or create %TEMP%/linguaai-mimo-key.txt.');
  process.exit(1);
}

await mkdir('tests/e2e/artifacts', { recursive: true });
installFakeChrome();
await clearAllCache();

const settings = normalizeSettings({
  provider: 'openai',
  openai: {
    preset: 'mimo',
    baseUrl: BASE_URL,
    model: MODEL,
    apiKey: key,
    disableThinking: true,
  },
  targetLanguage: 'zh-CN',
  style: 'natural',
  selection: { trigger: 'button', includeContext: true },
  cacheEnabled: false,
});

const summary = { time: new Date().toISOString(), baseUrl: BASE_URL, model: MODEL, models: [], stages: [], ok: false, blockedByBalance: false };
const save = async () => writeFile('tests/e2e/artifacts/mimo-live-result.json', JSON.stringify(summary, null, 2));
class StopTest extends Error {
  constructor(exitCode) {
    super('stop');
    this.exitCode = exitCode;
  }
}

async function run(type, payload) {
  const events = [];
  const started = Date.now();
  try {
    await runTask({
      type,
      payload,
      settings,
      isExtensionPage: false,
      signal: new AbortController().signal,
      onEvent: (event) => events.push(event),
    });
    const done = events.at(-1);
    return { ok: true, ms: Date.now() - started, text: done?.text, data: done, deltas: events.filter((e) => e.event === PORT_EVENT.DELTA).length };
  } catch (error) {
    return { ok: false, ms: Date.now() - started, code: error?.code, status: error?.status, message: error?.message || String(error), deltas: events.filter((e) => e.event === PORT_EVENT.DELTA).length };
  }
}

try {
  console.log(`MiMo live test — base=${BASE_URL}, model=${MODEL}, key length=${key.length}`);
  const modelsRes = await fetch(`${BASE_URL}/models`, { headers: { Authorization: `Bearer ${key}` } });
  const modelsJson = await modelsRes.json().catch(() => ({}));
  const ids = Array.isArray(modelsJson.data) ? modelsJson.data.map((m) => m.id) : [];
  summary.modelsStatus = modelsRes.status;
  summary.models = ids;
  console.log(`GET /v1/models -> HTTP ${modelsRes.status}; models: ${ids.join(', ') || '(none)'}`);
  if (modelsRes.status === 401 || modelsRes.status === 403) {
    summary.stages.push({ stage: 'models', status: modelsRes.status, message: 'Invalid API key' });
    await save();
    throw new StopTest(1);
  }
  if (!modelsRes.ok) {
    summary.stages.push({ stage: 'models', status: modelsRes.status, message: JSON.stringify(modelsJson).slice(0, 300) });
    await save();
    throw new StopTest(1);
  }
  if (ids.length && !ids.includes(MODEL)) {
    console.log(`Warning: model ${MODEL} is not in the account's model list.`);
  }

  const quick = await run(TASK.QUICK_TRANSLATE, { text: 'Good reading is a conversation, not a race.' });
  summary.stages.push({ stage: 'quick-translate', ...quick });
  console.log(`quick-translate: ${quick.ok ? `OK in ${quick.ms}ms (${quick.deltas} deltas) → ${quick.text}` : `FAILED (${quick.code}/${quick.status}) in ${quick.ms}ms → ${quick.message}`}`);
  if (!quick.ok) {
    if (quick.status === 402 || quick.code === 'RATE_LIMIT') {
      summary.blockedByBalance = /余额|balance|402/i.test(`${quick.message} ${quick.status || ''}`);
      console.log(summary.blockedByBalance ? 'AUTH_OK_BUT_BALANCE_BLOCKED: the API key is valid, but the MiMo account has insufficient balance; inference cannot run until it is topped up.' : 'Inference was blocked by rate limit/quota.');
      await save();
      throw new StopTest(2);
    }
    await save();
    throw new StopTest(1);
  }

  const word = await run(TASK.TRANSLATE_SELECTION, {
    text: 'serendipity',
    kind: 'word',
    context: {
      title: 'The Quiet Power of Reading Slowly',
      sentence: 'You follow a footnote and discover serendipity: an essay that changes your mind.',
      site: 'example.com',
    },
  });
  summary.stages.push({ stage: 'selection-word', ...word });
  console.log(`selection-word: ${word.ok ? `OK in ${word.ms}ms (${word.deltas} deltas)\n${word.text}` : `FAILED: ${word.message}`}`);

  const chat = await run(TASK.CHAT, {
    text: 'serendipity',
    kind: 'word',
    context: { title: 'The Quiet Power of Reading Slowly', sentence: 'You follow a footnote and discover serendipity.', site: 'example.com' },
    history: [],
    message: '给个例句',
  });
  summary.stages.push({ stage: 'chat-followup', ...chat });
  console.log(`chat-followup: ${chat.ok ? `OK in ${chat.ms}ms\n${chat.text}` : `FAILED: ${chat.message}`}`);

  const batch = await run(TASK.PAGE_BATCH, {
    pageTitle: 'The Quiet Power of Reading Slowly',
    segments: [
      { id: '1', text: 'In a world that rewards speed, the most valuable thing a reader can do is linger.' },
      { id: '2', text: 'Attention is the rarest form of generosity.' },
      { id: '3', text: 'Read slowly enough, and the page begins to answer.' },
    ],
  });
  const translations = batch.data?.translations || {};
  const translationCount = Object.keys(translations).length;
  summary.stages.push({ stage: 'page-batch', ...batch, translationCount });
  console.log(`page-batch: ${batch.ok ? `OK in ${batch.ms}ms, parsed ${translationCount}/3` : `FAILED: ${batch.message}`}`);
  if (batch.ok) {
    for (const id of ['1', '2', '3']) console.log(`  [${id}] ${translations[id] || '(missing)'}`);
  }

  summary.ok = Boolean(quick.ok && word.ok && chat.ok && batch.ok && translationCount === 3);
  await save();
  console.log(summary.ok ? '\nMIMO_LIVE_OK' : '\nMIMO_LIVE_INCOMPLETE');
  process.exitCode = summary.ok ? 0 : 1;
} catch (error) {
  if (error instanceof StopTest) {
    process.exitCode = error.exitCode;
  } else {
    console.error('MiMo live test crashed:', error?.message || error);
    summary.stages.push({ stage: 'fatal', message: String(error?.message || error) });
    await save();
    process.exitCode = 1;
  }
} finally {
  await clearAllCache().catch(() => {});
}
