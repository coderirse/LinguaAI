/**
 * Small LRU-ish translation cache stored in chrome.storage.local.
 * Only page segment translations are cached; selections and chats stay contextual.
 */

import { CACHE_KEY } from '../shared/messages.js';
import { PROMPT_VERSION } from './prompts.js';

export const MAX_CACHE_ENTRIES = 600;

let memory = null;
let writeChain = Promise.resolve();

function storage() {
  return typeof chrome !== 'undefined' ? chrome.storage?.local : null;
}

async function ensureLoaded() {
  if (memory) return memory;
  try {
    const result = await storage()?.get(CACHE_KEY);
    const raw = result?.[CACHE_KEY];
    const entries = raw && typeof raw.entries === 'object' && raw.entries ? raw.entries : {};
    memory = { entries: { ...entries } };
  } catch {
    memory = { entries: {} };
  }
  return memory;
}

/** Reset the in-memory copy (after the cache key is removed from storage or tests). */
export function resetMemoryCache() {
  // Setting this to null forces the next read to reload from chrome.storage.local.
  // (A service-worker restart or an options-page cache removal both rely on this.)
  memory = null;
}

export async function clearAllCache() {
  memory = { entries: {} };
  try {
    await storage()?.remove(CACHE_KEY);
  } catch {
    // ignore storage errors
  }
}

/** Build a cache key from everything that materially affects a page segment translation. */
export async function pageCacheKey({ text, settings, pageTitle = '' }) {
  const config = settings[settings.provider] || {};
  const material = JSON.stringify({
    v: PROMPT_VERSION,
    provider: settings.provider,
    model: config.model || '',
    target: settings.targetLanguage,
    style: settings.style,
    custom: String(settings.customPrompt || '').trim(),
    title: String(pageTitle || '').trim(),
    text,
  });
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(material));
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }
  // Extremely defensive fallback for environments without WebCrypto.
  let hash = 5381;
  for (let i = 0; i < material.length; i += 1) hash = ((hash << 5) + hash + material.charCodeAt(i)) >>> 0;
  return `fnv-${hash.toString(16)}`;
}

/** Return `{ [key]: translation }` for cache hits. */
export async function getCachedMany(keys) {
  const state = await ensureLoaded();
  const hits = {};
  for (const key of keys) {
    const item = state.entries[key];
    if (item && typeof item.v === 'string' && item.v) {
      hits[key] = item.v;
      item.t = Date.now();
    }
  }
  return hits;
}

/** Insert/update entries and persist, trimming the oldest entries beyond the limit. */
export async function setCachedMany(items) {
  const valid = (items || []).filter((item) => item && typeof item.key === 'string' && typeof item.value === 'string' && item.value);
  if (!valid.length) return;
  const state = await ensureLoaded();
  const now = Date.now();
  for (const item of valid) state.entries[item.key] = { v: item.value, t: now };
  const keys = Object.keys(state.entries);
  if (keys.length > MAX_CACHE_ENTRIES) {
    keys.sort((a, b) => (state.entries[b]?.t || 0) - (state.entries[a]?.t || 0));
    for (const key of keys.slice(MAX_CACHE_ENTRIES)) delete state.entries[key];
  }
  const snapshot = { version: 1, entries: { ...state.entries } };
  writeChain = writeChain
    .then(() => storage()?.set({ [CACHE_KEY]: snapshot }))
    .catch(() => {})
    .then(() => undefined);
  await writeChain;
}
