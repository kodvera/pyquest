// leaderboard.js'i tarayıcıdaki gibi yükler: vm bağlamı, bellek içi localStorage, verilen fetch/confirm.
// Kullananlar: tests/privacy.test.js, scripts/live-smoke.js. Gerçek tarayıcı/Electron deposuna dokunmaz.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const root = path.join(__dirname, '..', '..');

function loadLeaderboard({ config, fetch, stored = {}, confirm = () => true, t } = {}) {
  const data = new Map(Object.entries(stored));
  const ctx = {
    PYQUEST_LEADERBOARD: config,
    localStorage: { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) },
    fetch, confirm,
    addEventListener: () => {}, dispatchEvent: () => {},
    CustomEvent: class { constructor(type) { this.type = type; } },
    setTimeout: () => 0, clearTimeout: () => {},
    crypto: crypto.webcrypto, AbortController, atob,
  };
  if (t) ctx.t = t;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'leaderboard.js'), 'utf8'), ctx);
  return { api: ctx.PyQuestLeaderboard, hub: ctx.PyQuestHub, data };
}

module.exports = { loadLeaderboard };
