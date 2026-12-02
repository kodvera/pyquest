const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const data = new Map();
globalThis.localStorage = {
  getItem: (k) => (data.has(k) ? data.get(k) : null),
  setItem: (k, v) => data.set(k, String(v)),
  removeItem: (k) => data.delete(k),
};
const Economy = require('../economy');
globalThis.PyQuestEconomy = Economy;
const League = require('../hub-league');

const WEEK = '2026-11-30';
const claims = () => JSON.parse(data.get(League.CLAIMS_KEY) || '{}');
const rpcError = (code) => Object.assign(new Error(code), { code });

// Sunucudaki hub_claim davranışı: ilk nonce ödülün sahibi olur; aynı nonce tekrar true alır.
function stubHub({ failures = [], owner = null, coins = 120, items = ['badge-league-silver'] } = {}) {
  const hub = {
    calls: [], owner,
    active: () => true,
    async call(name, params) {
      assert.equal(name, 'hub_claim');
      assert.equal(claims()[params.p_week].nonce, params.p_nonce, 'nonce must be persisted before the call');
      hub.calls.push(params.p_nonce);
      const fail = failures.shift();
      if (fail === 'before') throw rpcError('offline');
      hub.owner ??= params.p_nonce;
      if (fail === 'after') throw rpcError('timeout'); // sunucu işledi, yanıt kayboldu
      return { week_start: params.p_week, grant: hub.owner === params.p_nonce, coins, items };
    },
  };
  globalThis.PyQuestHub = hub;
  return hub;
}

beforeEach(() => data.clear());

test('claim grants once, however often it is repeated or double-clicked', async () => {
  const hub = stubHub();
  const first = League.claim(WEEK);
  assert.strictEqual(League.claim(WEEK), first);
  assert.equal((await first).status, 'granted');
  assert.equal((await League.claim(WEEK)).status, 'done');
  await League.resumeClaims();
  assert.equal(hub.calls.length, 1);
  assert.equal(Economy.coins(), 120);
  assert.deepEqual(Economy.inventory(), ['badge-league-silver']);
  assert.equal(claims()[WEEK].granted, true);
});

test('network failures keep one nonce; retry (also after reload) grants exactly once', async () => {
  const hub = stubHub({ failures: ['before', 'after'] });
  assert.equal((await League.claim(WEEK)).status, 'error');
  assert.equal((await League.claim(WEEK)).status, 'error');
  assert.equal(Economy.coins(), 0);
  delete require.cache[require.resolve('../hub-league')];
  const reloaded = require('../hub-league');
  assert.deepEqual((await reloaded.resumeClaims()).map((r) => r.status), ['granted']);
  await reloaded.resumeClaims();
  assert.equal((await reloaded.claim(WEEK)).status, 'done');
  assert.equal(new Set(hub.calls).size, 1);
  assert.equal(hub.calls.length, 3);
  assert.equal(Economy.coins(), 120);
});

test('grant:false marks the week done without granting', async () => {
  stubHub({ owner: 'someone-else' });
  assert.equal((await League.claim(WEEK)).status, 'already');
  assert.equal(Economy.coins(), 0);
  assert.deepEqual(Economy.inventory(), []);
  assert.equal(claims()[WEEK].granted, true);
});

test('no_reward drops the pending claim; malformed responses and bad weeks grant nothing', async () => {
  globalThis.PyQuestHub = { active: () => true, call: async () => { throw rpcError('no_reward'); } };
  assert.equal((await League.claim(WEEK)).status, 'gone');
  assert.deepEqual(claims(), {});
  for (const reply of [null, { grant: 'true', coins: 5 }, { week_start: '2026-12-07', grant: true, coins: 5 }]) {
    globalThis.PyQuestHub = { active: () => true, call: async () => reply };
    assert.equal((await League.claim(WEEK)).status, 'error');
    assert.equal(claims()[WEEK].granted, false);
  }
  assert.equal((await League.claim('__proto__')).status, 'error');
  assert.equal(Economy.coins(), 0);
});

test('hostile reward values are clamped and filtered', async () => {
  stubHub({ coins: 1e9, items: ['title-weekly-champion', '<img>', 7] });
  assert.equal((await League.claim(WEEK)).coins, 1000);
  assert.deepEqual(Economy.inventory(), ['title-weekly-champion']);
});

test('nothing is sent when the nonce cannot be stored or the hub is inactive', async () => {
  const hub = stubHub();
  const original = localStorage.setItem;
  localStorage.setItem = () => { throw new Error('quota'); };
  assert.equal((await League.claim(WEEK)).status, 'error');
  localStorage.setItem = original;
  hub.active = () => false;
  assert.equal((await League.claim(WEEK)).status, 'error');
  assert.equal(hub.calls.length, 0);
});

test('zones follow the server settlement rule', () => {
  const zone = (place, weekXp) => League.zoneOf({ size: 10, promote: 2, demote: 2, minXp: 100, place, weekXp });
  assert.deepEqual([1, 2, 3, 8, 9, 10].map((p) => zone(p, 500)), ['promote', 'promote', 'safe', 'safe', 'demote', 'demote']);
  assert.equal(zone(1, 99), 'safe');
  assert.equal(League.zoneOf({ place: 1, weekXp: 100, size: 1, promote: 1, demote: 0 }), 'promote');
  assert.equal(League.zoneOf({ place: 5, weekXp: 10, size: 5, promote: 0, demote: 1 }), 'demote');
  assert.equal(League.zoneOf({ place: null, weekXp: 0, size: 5, promote: 1, demote: 1 }), 'safe');
});

test('friend code input is normalised like the server and validated', () => {
  assert.equal(League.normalizeCode(' 38fh-egdt '), '38FHEGDT');
  assert.equal(League.normalizeCode('oOiI lL00'), '00111100');
  assert.equal(League.normalizeCode('İı345678'), '11345678');
  for (const bad of ['', null, '38FHEGD', '38FHEGDTA', '38FHEGDU', '38FH_EGDT', '<script>', 'ŞŞŞŞŞŞŞŞ']) {
    assert.equal(League.normalizeCode(bad), null, String(bad));
  }
  assert.equal(League.formatCode('38FHEGDT'), '38FH-EGDT');
  assert.equal(League.formatCode('x'), '');
});

test('XP needed to pass uses weekly XP, then all-time XP as tie-break', () => {
  const me = { week_xp: 100, xp: 1000 };
  assert.equal(League.xpToPass(me, { week_xp: 150, xp: 500 }), 50);
  assert.equal(League.xpToPass(me, { week_xp: 150, xp: 5000 }), 51);
  assert.equal(League.xpToPass(me, { week_xp: 100, xp: 5000 }), 1);
  assert.deepEqual(League.countdownParts(90061000), { total: 90061, d: 1, h: 1, m: 1, s: 1 });
  assert.equal(League.countdownParts(-5).total, 0);
});

test('exports the render functions the hub page calls', () => {
  assert.equal(typeof League.renderLeague, 'function');
  assert.equal(typeof League.renderFriends, 'function');
});
