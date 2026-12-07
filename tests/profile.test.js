const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('../profile');

const ITEMS = [
  { id: 'avatar-default', slot: 'avatar', name: 'Varsayılan', price: 0, source: 'default' },
  { id: 'frame-bronze', slot: 'frame', name: 'Bronz', price: 0, source: 'level', unlockLevel: 3 },
  { id: 'title-cirak', slot: 'title', name: 'Çırak', price: 0, source: 'level', unlockLevel: 3 },
  { id: 'avatar-robot', slot: 'avatar', name: 'Robot', price: 0, source: 'level', unlockLevel: 6 },
  { id: 'frame-myth', slot: 'frame', name: 'Efsane', price: 0, source: 'level', unlockLevel: 25 },
  { id: 'avatar-ninja', slot: 'avatar', name: 'Ninja', price: 300, source: 'shop' },
  { id: 'badge-quest', slot: 'badge', name: 'Görevci', price: 0, source: 'quest' },
];
const fmt = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));

test('seviye formülü uygulama ile aynı', () => {
  assert.equal(P.levelOf(0), 1);
  assert.equal(P.levelOf(199), 1);
  assert.equal(P.levelOf(200), 2);
  assert.equal(P.levelOf(-5), 1);
  assert.equal(P.levelOf('abc'), 1);
});

test('ödül şeridi en az 20 seviye, daha yüksek ödül varsa ona kadar uzar', () => {
  const track = P.rewardTrack(ITEMS);
  assert.equal(track.length, 25);
  assert.deepEqual(track[2].items.map((i) => i.id), ['frame-bronze', 'title-cirak']);
  assert.equal(track[0].items.length, 0);
  assert.equal(P.rewardTrack([]).length, 20);
});

test('sıradaki ödül ve kalan XP', () => {
  assert.deepEqual(P.nextReward(ITEMS, 0).level, 3);
  assert.equal(P.nextReward(ITEMS, 0).xpLeft, 400);
  assert.equal(P.nextReward(ITEMS, 420).level, 6); // seviye 3, robot seviye 6'da
  assert.equal(P.nextReward(ITEMS, 420).xpLeft, 1000 - 420);
  assert.equal(P.nextReward(ITEMS, 24 * 200), null);
});

test('seviye atlayınca yalnızca aradaki ödüller açılır', () => {
  assert.deepEqual(P.newRewards(ITEMS, 2, 3).map((i) => i.id), ['frame-bronze', 'title-cirak']);
  assert.deepEqual(P.newRewards(ITEMS, 3, 5), []);
  assert.deepEqual(P.newRewards(ITEMS, 1, 6).map((i) => i.id), ['frame-bronze', 'title-cirak', 'avatar-robot']);
});

test('kilit durumu ve etiketi', () => {
  const owns = (id) => id === 'avatar-ninja';
  const by = (id) => ITEMS.find((i) => i.id === id);
  assert.deepEqual(P.lockInfo(by('avatar-default'), { level: 1 }), { unlocked: true, free: true, kind: 'default' });
  assert.equal(P.lockInfo(by('avatar-robot'), { level: 6 }).unlocked, true);
  assert.equal(P.lockInfo(by('avatar-robot'), { level: 6 }).free, true);
  const robot = P.lockInfo(by('avatar-robot'), { level: 5 });
  assert.equal(robot.unlocked, false);
  assert.equal(P.lockLabel(robot, fmt), 'Seviye 6');
  const ninja = P.lockInfo(by('avatar-ninja'), { level: 1 });
  assert.equal(P.lockLabel(ninja, fmt), 'Mağazada 300 PyCoin');
  assert.deepEqual(P.lockInfo(by('avatar-ninja'), { level: 1, owns }), { unlocked: true, free: false, kind: 'owned' });
  assert.equal(P.lockLabel(P.lockInfo(by('badge-quest'), { level: 9 }), fmt), 'Başarımlardan kazanılır');
  assert.equal(P.lockLabel(P.lockInfo({ id: 'avatar-penguin', slot: 'avatar', source: 'quest' }, { level: 9 }), fmt), 'Görev ödülü');
  assert.equal(P.lockLabel(P.lockInfo(by('avatar-default')), fmt), '');
});

test('vitrin: en fazla 3, yinelenmez, yalnızca açık rozetler', () => {
  const open = (id) => id !== 'kilitli';
  assert.deepEqual(P.normalizeShowcase(['a', 'a', 'kilitli', 'b', 7, 'c', 'd'], open), ['a', 'b', 'c']);
  assert.deepEqual(P.normalizeShowcase('bozuk', open), []);
  assert.deepEqual(P.normalizeShowcase(null, open), []);
});

test('vitrine ekle/çıkar ve dolu vitrin reddi', () => {
  assert.deepEqual(P.toggleShowcase(['a'], 'b'), { ids: ['a', 'b'], full: false });
  assert.deepEqual(P.toggleShowcase(['a', 'b'], 'a'), { ids: ['b'], full: false });
  assert.deepEqual(P.toggleShowcase(['a', 'b', 'c'], 'd'), { ids: ['a', 'b', 'c'], full: true });
  assert.equal(P.SHOWCASE_KEY, 'pyquest_profile_showcase_v1');
});

test('sıradaki ödüle ilerleme yüzdesi son ödül seviyesinden ölçülür', () => {
  assert.equal(P.rewardProgress(ITEMS, 0).pct, 0); // 1 -> 3
  assert.equal(P.rewardProgress(ITEMS, 200).pct, 50);
  const mid = P.rewardProgress(ITEMS, 700); // seviye 4, son ödül 3, sıradaki 6
  assert.equal(mid.from, 3);
  assert.equal(mid.pct, Math.round((300 / 600) * 100));
  assert.equal(P.rewardProgress(ITEMS, 24 * 200), null);
});

test('son ödüller: en yeni başta, tekrar yok, en fazla 12', () => {
  let list = [];
  for (let i = 0; i < 15; i += 1) list = P.pushRecent(list, `item-${i}`, i);
  assert.equal(list.length, P.RECENT_MAX);
  assert.equal(list[0].id, 'item-14');
  list = P.pushRecent(list, 'item-10', 99);
  assert.deepEqual(list.slice(0, 2).map((e) => e.id), ['item-10', 'item-14']);
  assert.equal(list.filter((e) => e.id === 'item-10').length, 1);
  assert.deepEqual(P.pushRecent([], ['a', 'a', '', 5, 'b'], 1).map((e) => e.id), ['a', 'b']);
  assert.deepEqual(P.normalizeRecent('bozuk'), []);
  assert.deepEqual(P.normalizeRecent([{ id: 'x', at: 'y' }, null, { id: 'z', at: 2 }]), [{ id: 'z', at: 2 }]);
  assert.equal(P.RECENT_KEY, 'pyquest_profile_recent_v1');
});

test('envanter farkı ve gösterilecek son 6 ödül', () => {
  assert.deepEqual(P.addedIds(['a'], ['a', 'b', 'c']), ['b', 'c']);
  assert.deepEqual(P.addedIds(null, ['a']), ['a']);
  const ids = P.recentRewardIds([{ id: 'frame-bronze', at: 5 }], ['avatar-ninja', 'badge-quest'], ITEMS, 6, 6);
  assert.deepEqual(ids, ['frame-bronze', 'badge-quest', 'avatar-ninja', 'avatar-robot', 'title-cirak']);
  assert.equal(P.recentRewardIds([], ['a', 'b', 'c', 'd', 'e', 'f', 'g'], [], 1, 6).length, 6);
});

test('etkin süre saat/dakikaya bölünür', () => {
  assert.deepEqual(P.splitDuration(0), { h: 0, m: 0 });
  assert.deepEqual(P.splitDuration('3725'), { h: 1, m: 2 });
  assert.deepEqual(P.splitDuration(-9), { h: 0, m: 0 });
  assert.deepEqual(P.splitDuration(null), { h: 0, m: 0 });
});

test('profil kartı: uzun metin "…" ile genişliğe sığar, emoji bölünmez', () => {
  const measure = (s) => Array.from(s).length * 10; // her karakter 10px
  assert.equal(P.fitText('Ayşe', 100, measure), 'Ayşe');
  assert.equal(P.fitText('Çok uzun bir profil adı', 60, measure), 'Çok u…');
  assert.equal(P.fitText('🐍🐍🐍🐍', 30, measure), '🐍🐍…');
  assert.equal(P.fitText('', 10, measure), '');
  assert.equal(P.fitText('abc', 0, measure), '…');
});

test('lig ödülü eşyaları kendi kilit türünü ve etiketini alır (görev/başarım değil)', () => {
  for (const slot of ['badge', 'title']) {
    const state = P.lockInfo({ id: `${slot}-league`, slot, source: 'league' }, { level: 99 });
    assert.deepEqual(state, { unlocked: false, free: false, kind: 'league' });
    assert.equal(P.lockLabel(state, fmt), 'Lig ödülü');
  }
  assert.equal(P.lockInfo({ id: 'badge-league', source: 'league' }, { owns: () => true }).unlocked, true);
});

test('rekabet profili: hub_state özeti, bilinmeyen alanlar null, bozuk veri gizlenir', () => {
  const leagues = [{ id: 'bronze' }, { id: 'silver' }];
  const data = P.hubProfile({
    me: { league: 1, xp: 450, level: 3, rank: 2, best_rank: 1, week_xp: 0, streak: 4, lessons: 7, bosses: 0, friend_code: 'T8BE5N5V' },
    league: { place: null, size: 6 },
  }, leagues);
  assert.equal(data.league.id, 'silver');
  assert.equal(data.friendCode, 'T8BE-5N5V');
  assert.deepEqual([data.level, data.rank, data.bestRank, data.weekPlace, data.weekXp, data.bosses], [3, 2, 1, null, 0, 0]);
  const sparse = P.hubProfile({ me: { league: 0, xp: 0, friend_code: '<b>' } });
  assert.deepEqual([sparse.level, sparse.rank, sparse.friendCode, sparse.league], [1, null, null, null]);
  for (const bad of [null, {}, { me: null }, { me: { xp: 5 } }, { me: { league: 0, xp: '5' } }]) assert.equal(P.hubProfile(bad, leagues), null);
});

test('rekabet bölümü yalnız katılmış ve veri varken çizilir; çevrimdışı olunca gizlenir', async () => {
  const node = () => ({
    className: '', textContent: '', children: [], dataset: {}, style: { setProperty() {} },
    classList: { add() {}, toggle() {} },
    append(...kids) { this.children.push(...kids); }, appendChild(kid) { this.children.push(kid); }, prepend() {},
    setAttribute() {}, addEventListener() {}, querySelector: () => node(), closest: () => ({}),
  });
  const host = node();
  // render() host'u textContent='' ile temizler.
  Object.defineProperty(host, 'textContent', { set() { this.children = []; } });
  const listeners = {};
  let joined = false;
  let reply = { me: { league: 0, xp: 10, friend_code: 'T8BE5N5V' } };
  let calls = 0;
  const sandbox = {
    localStorage: { getItem: () => null, setItem() {} },
    document: { createElement: node, getElementById: (id) => (id === 'profile-root' ? host : null), querySelector: () => null },
    addEventListener: (name, fn) => { listeners[name] = fn; },
    PyQuestHub: { active: () => joined, state: () => { calls += 1; return Promise.resolve(reply); }, LEAGUES: [{ id: 'bronze', tr: 'Bronz', en: 'Bronze' }] },
  };
  const source = require('node:fs').readFileSync(require.resolve('../profile'), 'utf8');
  const emblem = require('node:fs').readFileSync(require.resolve('../league-emblem'), 'utf8');
  require('node:vm').runInNewContext(emblem + source, sandbox);
  const api = sandbox.PyQuestProfile;
  const shown = () => host.children[1].children.some((c) => c.className.includes('pqp-hub'));
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  api.init();
  api.render(); await settle();
  assert.deepEqual([shown(), calls], [false, 0], 'katılmadan ağ çağrısı yok');
  joined = true;
  api.render(); await settle();
  assert.deepEqual([shown(), calls], [true, 1]);
  listeners['pyquest:hub-state']({ detail: reply });
  assert.equal(calls, 1, 'olay yeni istek doğurmaz');
  reply = null; // çevrimdışı
  api.render(); await settle();
  assert.equal(shown(), false);
});
