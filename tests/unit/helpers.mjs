/** Shared helpers for Node unit tests (no browser required). */

export function installFakeChrome() {
  const store = {};
  const changeListeners = [];
  const local = {
    async get(keys) {
      if (keys == null) return { ...store };
      if (typeof keys === 'string') return keys in store ? { [keys]: store[keys] } : {};
      if (Array.isArray(keys)) {
        const out = {};
        for (const key of keys) if (key in store) out[key] = store[key];
        return out;
      }
      const out = {};
      for (const [key, fallback] of Object.entries(keys)) out[key] = key in store ? store[key] : fallback;
      return out;
    },
    async set(values) {
      const changes = {};
      for (const [key, value] of Object.entries(values)) {
        changes[key] = { oldValue: store[key], newValue: value };
        store[key] = value;
      }
      for (const listener of [...changeListeners]) listener(changes, 'local');
    },
    async remove(keys) {
      const list = Array.isArray(keys) ? keys : [keys];
      const changes = {};
      for (const key of list) {
        if (key in store) {
          changes[key] = { oldValue: store[key], newValue: undefined };
          delete store[key];
        }
      }
      if (Object.keys(changes).length) for (const listener of [...changeListeners]) listener(changes, 'local');
    },
    async clear() {
      for (const key of Object.keys(store)) delete store[key];
    },
  };
  globalThis.chrome = {
    runtime: {
      id: 'test-extension-id',
      getURL: (resource = '') => `chrome-extension://test-extension-id/${String(resource).replace(/^\//, '')}`,
    },
    storage: {
      local,
      onChanged: {
        addListener(listener) {
          changeListeners.push(listener);
        },
        removeListener(listener) {
          const index = changeListeners.indexOf(listener);
          if (index !== -1) changeListeners.splice(index, 1);
        },
      },
    },
    permissions: {
      async contains() {
        return false;
      },
    },
  };
  return { store, local, changeListeners };
}
