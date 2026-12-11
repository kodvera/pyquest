// Düğme hijyeni ve basılı tut onayının saf mantığı (DOM kurulmaz).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { holdProgress, isHoldKey } = require('../js/hold-confirm.js');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const appSources = () => [...fs.readdirSync(root).filter((f) => f.endsWith('.js')), ...fs.readdirSync(path.join(root, 'js')).map((f) => `js/${f}`)];

test('holdProgress: 0..1 arasında kalır, eşikte 1 olur', () => {
  assert.equal(holdProgress(0, 3000), 0);
  assert.equal(holdProgress(1500, 3000), 0.5);
  assert.equal(holdProgress(2999, 3000) < 1, true, 'eşikten önce tamamlanmaz');
  assert.equal(holdProgress(3000, 3000), 1);
  assert.equal(holdProgress(9000, 3000), 1);
  assert.equal(holdProgress(-50, 3000), 0);
  assert.equal(holdProgress(10, 0), 1);
});

test('isHoldKey: yalnız Enter ve Space', () => {
  assert.equal(isHoldKey('Enter'), true);
  assert.equal(isHoldKey(' '), true);
  for (const key of ['Escape', 'Tab', 'a', 'Spacebar', '']) assert.equal(isHoldKey(key), false, key);
});

test('uygulamada window.confirm / tarayıcı confirm() çağrısı kalmadı', () => {
  for (const file of appSources()) {
    assert.doesNotMatch(read(file), /(window|root)\.confirm\(|[^.\w]confirm\(\s*t\(/, file);
  }
});

test('veri sıfırlama ve sıralamadan ayrılma basılı tut onayını kullanır', () => {
  const source = read('js/app-dashboard.js');
  assert.match(source, /PyQuestHold\.holdToConfirm\(leave,/);
  assert.match(source, /PyQuestHold\.holdToConfirm\(resetButton,/);
  const html = read('index.html');
  assert.ok(html.indexOf('js/hold-confirm.js') > html.indexOf('ui.js'), 'ui.js sonrası yüklenir');
});

test('index.html: her <button> açık type taşır; submit yalnız bir <form> içinde', () => {
  const html = read('index.html');
  const tags = [...html.matchAll(/<button\b[^>]*>/g)];
  assert.ok(tags.length > 10);
  for (const { 0: tag, index } of tags) {
    const type = tag.match(/\stype="(\w+)"/)?.[1];
    const before = html.slice(0, index);
    const inForm = before.lastIndexOf('<form') > before.lastIndexOf('</form>');
    assert.ok(type === 'button' || (type === 'submit' && inForm), tag);
  }
});

test('düğme yardımcıları type="button" verir', () => {
  for (const file of ['games.js', 'hub-league.js', 'leaderboard.js', 'titles.js', 'update.js', 'study.js', 'ui.js']) {
    assert.match(read(file), /\.type = 'button'/, file);
  }
});

test('sıralama ekranındaki #lb-leave de basılı tut onayıyla sarılı; leave() tıklamaya bağlı değil', () => {
  const source = read('leaderboard.js');
  assert.match(source, /holdButton\(button\('[^']*lb-leave', tr\('Sıralamadan ayrıl ve verilerimi sil'\), \(\) => \{\}, 'lb-leave'\)\)/);
  assert.match(source, /holdToConfirm\(node, \{ onConfirm: leave \}\)/);
  assert.doesNotMatch(source, /button\([^)]*,\s*leave\s*[,)]/, 'leave doğrudan tıklama işleyicisi olmamalı');
});

test('games.js: metinsiz button() çağrıları aria-label verir', () => {
  const calls = read('games.js').match(/button\('',[^\n]*/g) || [];
  assert.ok(calls.length >= 2);
  for (const call of calls) assert.match(call, /'chevLeft', `\$\{tr\(/, call);
});
