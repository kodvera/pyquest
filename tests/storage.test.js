// Uygulamanın tamamı sahte bir DOM ile açılır: bozuk kayıtlar ve yedek geri yükleme.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
// The entry module (type="module") imports js/app-*.js; list them in ES module evaluation order (depth first).
const moduleFiles = (file, seen = new Set(), order = []) => {
  if (seen.has(file)) return order;
  seen.add(file);
  for (const match of read(file).matchAll(/^(?:import|export)\b[^;]*?\bfrom '(\.[^']+)'|^import '(\.[^']+)'/gm)) {
    moduleFiles(path.posix.join(path.posix.dirname(file), match[1] || match[2]), seen, order);
  }
  order.push(file);
  return order;
};
const entry = read('index.html').match(/<script type="module" src="([^"]+)"><\/script>/)[1];
// vm cannot link ES modules without a flag, so the module graph runs as one strict script without import/export.
const moduleSource = `'use strict';\n${moduleFiles(entry).map((file) => read(file)
  .replace(/^import\b[^;]*;/gm, '')
  .replace(/^export (?=(?:async )?(?:function|const|let|class) )/gm, '')).join('\n;')}`;
const scripts = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
  .map((match) => new vm.Script(read(match[1]), { filename: match[1] }))
  .concat(new vm.Script(moduleSource, { filename: entry }));

// Her şeyi yutan nesne (canvas, ses vb. için).
const anything = () => new Proxy(function stub() {}, {
  get: (_t, key) => {
    if (key === Symbol.toPrimitive) return () => 0;
    return key === 'then' || typeof key === 'symbol' ? undefined : anything();
  },
  set: () => true,
  apply: () => anything(),
  construct: () => anything(),
});

function boot(saved = {}, failOnValue = null) {
  const data = new Map(Object.entries(saved));
  const localStorage = new Proxy({
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      if (failOnValue !== null && String(value) === failOnValue) throw Object.assign(new Error('quota'), { name: 'QuotaExceededError' });
      data.set(key, String(value));
    },
    removeItem: (key) => { data.delete(key); },
    clear: () => data.clear(),
    key: (index) => [...data.keys()][index] ?? null,
    get length() { return data.size; },
  }, {
    // Object.keys(localStorage) gerçek tarayıcıdaki gibi kayıt anahtarlarını verir.
    ownKeys: () => [...data.keys()],
    getOwnPropertyDescriptor: (_t, key) => (data.has(key) ? { configurable: true, enumerable: true, value: data.get(key) } : undefined),
  });

  const created = [];
  const byId = new Map();
  const element = (tag = 'div') => {
    const listeners = {};
    const attributes = {};
    const classes = new Set();
    const children = new Map();
    const el = {
      tagName: tag.toUpperCase(), listeners, children: [], childNodes: [], dataset: {}, value: '', textContent: '', innerHTML: '', className: '',
      style: { setProperty() {}, removeProperty() {} },
      classList: {
        add: (...names) => names.forEach((n) => classes.add(n)),
        remove: (...names) => names.forEach((n) => classes.delete(n)),
        contains: (n) => classes.has(n),
        toggle: (n, force = !classes.has(n)) => { classes[force ? 'add' : 'delete'](n); return force; },
      },
      addEventListener: (type, handler) => { (listeners[type] ||= []).push(handler); },
      removeEventListener() {},
      setAttribute: (name, value) => { attributes[name] = String(value); },
      getAttribute: (name) => attributes[name] ?? null,
      removeAttribute: (name) => { delete attributes[name]; },
      hasAttribute: (name) => name in attributes,
      appendChild(child) { this.children.push(child); return child; },
      insertBefore(child) { this.children.push(child); return child; },
      append(...items) { this.children.push(...items); },
      prepend(...items) { this.children.unshift(...items); },
      replaceChildren(...items) { this.children = items; },
      querySelector: (selector) => {
        if (!children.has(selector)) children.set(selector, element());
        return children.get(selector);
      },
      querySelectorAll: () => [],
      closest: () => null,
      contains: () => false,
      getContext: () => anything(),
      getBoundingClientRect: () => ({ top: 0, left: 0, width: 800, height: 600, right: 800, bottom: 600 }),
    };
    for (const name of ['remove', 'removeChild', 'focus', 'blur', 'click', 'select', 'show', 'showModal', 'close', 'scrollIntoView', 'scrollTo', 'setSelectionRange', 'after', 'before', 'insertAdjacentHTML', 'insertAdjacentElement', 'dispatchEvent', 'replaceWith', 'setPointerCapture', 'releasePointerCapture', 'animate', 'reset']) el[name] = () => anything();
    el.parentElement = null;
    return el;
  };
  const document = {
    ...element(),
    visibilityState: 'visible', activeElement: null, title: '',
    body: element('body'), documentElement: element('html'),
    createElement: (tag) => { const el = element(tag); created.push(el); return el; },
    createElementNS: (_ns, tag) => element(tag),
    createTextNode: (text) => ({ textContent: text }),
    createDocumentFragment: () => element(),
    createTreeWalker: () => ({ nextNode: () => null }),
    getElementById: (id) => {
      if (!byId.has(id)) byId.set(id, element());
      return byId.get(id);
    },
    execCommand: () => false,
  };
  let reloads = 0;
  const context = {
    document, localStorage, console, URL, Blob, Intl,
    navigator: { clipboard: { writeText: async () => {} }, language: 'tr-TR' },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class { observe() {} disconnect() {} },
    NodeFilter: { SHOW_TEXT: 4 },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {}, removeEventListener() {}, scrollTo() {},
    confirm: () => true, alert() {}, innerWidth: 1360, innerHeight: 860,
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    location: { reload: () => { reloads += 1; }, hash: '' },
    pyquestAPI: new Proxy({ update: new Proxy({}, { get: () => () => Promise.resolve({}) }), importBackup: async (text) => ({ text }), exportBackup: async (text) => text }, { get: (api, key) => api[key] || (() => Promise.resolve({})) }),
  };
  context.window = context;
  vm.createContext(context);
  for (const script of scripts) script.runInContext(context);
  context.PyQuestUI.confirm = async () => true; // sahte DOM'da modal kapanmaz; eski confirm: () => true ile aynı
  return {
    data, created,
    run: (code) => vm.runInContext(code, context),
    get reloads() { return reloads; },
  };
}

const VIEWS = ['path', 'dashboard', 'stats', 'badges', 'review', 'about', 'settings'];
function visitEverything(app) {
  for (const view of VIEWS) app.run(`switchView('${view}', true)`);
  app.run("renderSandboxLibrary('snippets'); renderSandboxLibrary('history')");
}

const KEYS = [
  'done', 'xp', 'activity_v1', 'activity_start_v1', 'study_seconds_v1', 'study_state_v1', 'review_v1', 'exams_v1',
  'sandbox_snippets_v1', 'sandbox_history_v1', 'sandbox_draft_v1', 'last_lesson_id', 'last_date', 'streak',
  'daily_date', 'daily_xp', 'daily_goal', 'theme_v1', 'lang_v1', 'track_v1', 'profile_name_v1',
].map((name) => `pyquest_${name}`);
// Sınav anahtarının adı uygulamadan okunur.
const keys = () => [...new Set([...KEYS, boot().run('EXAM_KEY')])];

test('the app starts with an empty profile', () => {
  visitEverything(boot());
});

for (const broken of ['[null]', 'null', '{bozuk', '"yazi"', '[1,"a",{}]', '{"1":null}']) {
  test(`damaged records (${broken}) do not stop the app`, () => {
    const failures = [];
    for (const key of keys()) {
      try {
        visitEverything(boot({ [key]: broken }));
      } catch (error) {
        failures.push(`${key}: ${error.message}`);
      }
    }
    assert.deepEqual(failures, []);
  });
}

// Ayarlar ekranındaki "Yedekten yükle" dosya alanına metni verir.
async function restore(app, text) {
  app.run("switchView('settings', true)");
  const input = app.created.filter((el) => el.type === 'file').at(-1);
  assert.ok(input, 'no backup file input on the settings screen');
  input.files = [{ name: 'yedek.json', size: text.length, text: async () => text }];
  for (const handler of input.listeners.change || []) await handler({ target: input });
  if (input.onchange) await input.onchange({ target: input });
}

const CURRENT = {
  pyquest_done: '[1,2]', pyquest_xp: '110', pyquest_streak: '4', pyquest_profile_name_v1: 'Ada',
  pyquest_sandbox_draft_v1: 'print("eski")',
};
const backup = (data) => JSON.stringify({ format: 'pyquest-backup-v1', createdAt: '2026-01-01T00:00:00.000Z', data });

test('a write error during restore keeps the existing data', async () => {
  const app = boot(CURRENT, 'SIGMAYAN-DEGER');
  const before = Object.fromEntries(app.data);
  await restore(app, backup({ pyquest_xp: '9999', pyquest_done: '[3]', pyquest_sandbox_draft_v1: 'SIGMAYAN-DEGER', pyquest_streak: '1' }));
  const after = Object.fromEntries(app.data);
  for (const [key, value] of Object.entries(before)) {
    // Çalışma süresi sayaçları geri yüklemeden bağımsız olarak değişebilir.
    if (key !== 'pyquest_study_seconds_v1') assert.equal(after[key], value, `${key} was lost or overwritten`);
  }
  assert.equal(app.reloads, 0, 'the app reloaded after a failed restore');
});

test('a valid backup in the old format is restored', async () => {
  const old = {
    pyquest_done: '[1,16,2]', pyquest_xp: '170', pyquest_streak: '2', pyquest_last_date: '2026-11-01',
    pyquest_activity_v1: '{"2026-11-01":170}', pyquest_theme_v1: 'light', pyquest_lang_v1: 'tr',
    pyquest_sandbox_draft_v1: '', pyquest_sandbox_snippets_v1: '[{"id":"a","name":"x","code":"print(1)","savedAt":"2026-11-01T00:00:00.000Z"}]',
    pyquest_lesson_draft_v1_1: 'print(1)', pyquest_bg: '0',
  };
  const app = boot(CURRENT);
  await restore(app, backup(old));
  for (const [key, value] of Object.entries(old)) assert.equal(app.data.get(key), value, key);
  assert.equal(app.data.has('pyquest_profile_name_v1'), false, 'restore replaces the old progress');
  assert.equal(app.reloads, 1);
  visitEverything(boot(Object.fromEntries(app.data)));
});

test('removed themes: old records are migrated on start, also from a restored backup', async () => {
  const old = {
    pyquest_theme_v1: 'sakura', pyquest_bg: '1', pyquest_coins_v1: '10', pyquest_coins_earned_v1: '2000',
    pyquest_inventory_v1: '["theme-sakura","theme-synthwave","avatar-robot"]',
    pyquest_equipped_v1: '{"theme":"theme-sakura","avatar":"avatar-robot"}',
  };
  const app = boot(CURRENT);
  await restore(app, backup(old));
  assert.equal(app.reloads, 1, 'a backup with old theme records is accepted');
  const next = boot(Object.fromEntries(app.data));
  assert.equal(next.data.get('pyquest_theme_v1'), 'light');
  assert.equal(next.run('document.documentElement.dataset.theme'), 'light');
  assert.equal(next.data.has('pyquest_bg'), false);
  assert.equal(next.data.get('pyquest_coins_v1'), '960'); // 10 + 350 + 600
  assert.equal(next.data.get('pyquest_coins_earned_v1'), '2000');
  assert.equal(next.data.get('pyquest_inventory_v1'), '["avatar-robot"]');
  assert.equal(next.data.get('pyquest_equipped_v1'), '{"avatar":"avatar-robot"}');
  const again = boot(Object.fromEntries(next.data));
  assert.equal(again.data.get('pyquest_coins_v1'), '960', 'the refund happens once');
  assert.equal(boot({ pyquest_theme_v1: 'matrix' }).data.get('pyquest_theme_v1'), 'dark');
});

test('a foreign file leaves the data untouched', async () => {
  const app = boot(CURRENT);
  const before = Object.fromEntries(app.data);
  await restore(app, '{"data":{"pyquest_xp":"1"}}');
  assert.deepEqual(Object.fromEntries(app.data), before);
  assert.equal(app.reloads, 0);
});
