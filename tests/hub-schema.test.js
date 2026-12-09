// Rekabet Merkezi göçü (server/migrations/002_competitive_hub.sql) için veritabanı gerektirmeyen denetimler:
// sözleşmedeki RPC'ler, yetkiler, search_path, RLS, tekrar çalıştırılabilirlik, XP kataloğu ve ödül eşya kimlikleri.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('../server/gen-hub-catalog');

const root = path.join(__dirname, '..');
// Windows'ta git CRLF ile çıkarabilir; düzenli ifadeler LF bekler.
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const sql = read('server/migrations/002_competitive_hub.sql');
const sql001 = read('server/supabase-schema.sql');
const contract = read('docs/hub-contract.md');
const code = sql.replace(/--[^\n]*/g, ''); // yorumsuz SQL
const norm = (type) => ({ integer: 'int', int4: 'int' }[type] || type);

// create or replace function public.name( ... ) ... as $$ ... $$;
function functionsIn(text) {
  return [...text.replace(/--[^\n]*/g, '').matchAll(/create or replace function public\.(\w+)\(([\s\S]*?)\)\s*returns([\s\S]*?)\$\$([\s\S]*?)\$\$;/g)]
    .map(([, name, params, header, body]) => ({
      name,
      header,
      body,
      params: params.split(',').map((p) => p.trim()).filter(Boolean).map((p) => {
        const [pname, type] = p.replace(/\s+default\s+.*$/i, '').split(/\s+/);
        return { name: pname, type: norm(type) };
      }),
    }));
}
const fns = functionsIn(sql);
const byName = new Map([...functionsIn(sql001), ...fns].map((f) => [f.name, f]));

const contractRpcs = (() => {
  const block = contract.split('## 3. RPCs')[1].match(/```\n([\s\S]*?)```/)[1];
  return block.trim().split('\n').map((line) => {
    const [, name, params] = line.match(/^(\w+)\((.*)\)$/);
    return { name, params: params.split(',').map((p) => p.trim().split(/\s+/)).map(([n, t]) => ({ name: n, type: norm(t) })) };
  });
})();

test('sözleşmedeki her RPC SQL\'de aynı parametre adları/türleriyle var ve anon\'a açık', () => {
  assert.ok(contractRpcs.length >= 8);
  for (const rpc of contractRpcs) {
    const fn = byName.get(rpc.name);
    assert.ok(fn, `${rpc.name} SQL'de yok`);
    assert.deepEqual(fn.params, rpc.params, rpc.name);
    const types = rpc.params.map((p) => p.type).join(', ');
    assert.ok(code.includes(`grant execute on function public.${rpc.name}(${types}) to anon, authenticated;`), `${rpc.name} grant`);
    assert.ok(code.includes(`revoke all on function public.${rpc.name}(${types}) from public, anon, authenticated;`), `${rpc.name} revoke`);
  }
});

test('002\'deki her fonksiyon: search_path sabit, PUBLIC/anon yetkisi geri alınmış; yalnız sözleşme RPC\'leri açılmış', () => {
  const rpcNames = new Set(contractRpcs.map((r) => r.name));
  for (const fn of fns) {
    assert.match(fn.header, /set search_path = ''/, `${fn.name} search_path`);
    const types = fn.params.map((p) => p.type).join(', ');
    assert.ok(code.includes(`revoke all on function public.${fn.name}(${types}) from public, anon, authenticated;`), `${fn.name} revoke`);
    const granted = code.includes(`grant execute on function public.${fn.name}(`);
    assert.equal(granted, rpcNames.has(fn.name), `${fn.name} grant`);
    assert.equal(/security definer/.test(fn.header), rpcNames.has(fn.name), `${fn.name}: yalnız sözleşme RPC'leri SECURITY DEFINER`);
  }
  // Hiçbir yerde anon'a tablo/görünüm yetkisi verilmez, politika açılmaz.
  assert.doesNotMatch(code, /grant\s+(select|insert|update|delete|all)[^;]*on\s+(table\s+)?public\./i);
  assert.doesNotMatch(code, /create policy/i);
});

test('yeni tablolar: RLS açık ve tüm roller için yetki geri alınmış', () => {
  const tables = [...code.matchAll(/create table if not exists public\.(\w+)/g)].map((m) => m[1]);
  assert.ok(tables.length >= 7);
  for (const table of tables) {
    assert.match(code, new RegExp(`alter table public\\.${table}\\s+enable row level security;`), table);
    assert.match(code, new RegExp(`revoke all on table public\\.${table}\\s+from public, anon, authenticated;`), table);
  }
  assert.match(code, /revoke all on sequence public\.pq_xp_ledger_id_seq from public, anon, authenticated;/);
});

test('eski istemci-XP yolu kapatılır; delete_player açık kalır', () => {
  assert.match(code, /revoke all on function public\.submit_score\([^)]*\)\s+from public, anon, authenticated;/);
  assert.match(code, /revoke all on function public\.top_players\(text, int, date\) from public, anon, authenticated;/);
  assert.match(code, /revoke all on function public\.my_rank\(uuid, text, date\) from public, anon, authenticated;/);
  // delete_player 002'de aynı imzayla yeniden tanımlanır ve sezon kapanışıyla aynı danışma kilidini paylaşımlı alır.
  assert.match(byName.get('delete_player').body, /pg_advisory_xact_lock_shared\(735001\)/);
  // Kendi satır kilitleri NO KEY UPDATE (FK KEY SHARE ile çakışmaz).
  assert.doesNotMatch(code, /for update/);
  // Yeni tablolar oyuncu silinince birlikte silinir.
  const fks = code.match(/references public\.players \(player_id\)[^,\n]*/g);
  assert.ok(fks.length >= 5 && fks.every((fk) => fk.includes('on delete cascade')));
});

test('göç tekrar çalıştırılabilir ve ekleyicidir (veri silmez)', () => {
  assert.match(code.trim(), /^begin;[\s\S]*commit;$/);
  assert.doesNotMatch(code, /create table (?!if not exists)/);
  assert.doesNotMatch(code, /create (unique )?index (?!if not exists)/);
  assert.doesNotMatch(code, /create function/);
  assert.doesNotMatch(code, /add column (?!if not exists)/);
  assert.doesNotMatch(code, /\b(drop|truncate)\b/i);
  // Satır silen tek yer: delete_player (kullanıcının kendi isteği).
  const otherBodies = fns.filter((f) => f.name !== 'delete_player').map((f) => f.body).join('\n');
  assert.doesNotMatch(otherBodies, /delete from public\.(players|pq_xp_ledger|pq_week_results|pq_week_scores)\b/);
  // Her ON CONFLICT hedefi bir birincil/benzersiz anahtara karşılık gelir.
  const targets = new Set([...code.matchAll(/on conflict \(([^)]+)\)/g)].map((m) => m[1]));
  assert.deepEqual([...targets].sort(), ['kind, ref', 'player_id', 'player_id, friend_id', 'player_id, kind, ref', 'snap_day', 'week_start', 'week_start, player_id'].sort());
});

test('SECURITY DEFINER gövdeleri: değişkenler v_/p_ önekli (sütun adlarıyla çakışmaz), OUT/RETURNS TABLE yok', () => {
  for (const fn of fns.filter((f) => f.body.includes('declare'))) {
    const decl = fn.body.split(/\bbegin\b/)[0].split('declare')[1];
    const vars = [...decl.matchAll(/^\s*(\w+)\s/gm)].map((m) => m[1]);
    vars.forEach((v) => assert.match(v, /^v_/, `${fn.name}: ${v}`));
  }
  fns.forEach((fn) => assert.doesNotMatch(fn.header, /returns table/i, fn.name));
  fns.filter((f) => f.name.startsWith('hub_') || f.name.startsWith('pq_')).forEach((fn) =>
    fn.params.forEach((p) => assert.match(p.name, /^p(_|$)/, `${fn.name}.${p.name}`)));
});

test('XP kataloğu üretilmiş blokla aynı ve uygulamanın dersleriyle eşleşiyor', () => {
  assert.equal(gen.currentBlock(sql), gen.catalogSql(), 'node server/gen-hub-catalog.js çalıştırın');
  const data = gen.loadData();
  const rows = gen.catalogRows(data);
  const lessons = rows.filter((r) => r[0] === 'lesson');
  assert.equal(lessons.length, data.LESSONS.length);
  assert.equal(new Set(lessons.map((r) => r[1])).size, lessons.length, 'ders kimlikleri benzersiz');
  data.LESSONS.forEach((l) => {
    const row = lessons.find((r) => r[1] === String(l.id));
    assert.ok(row && row[2] === l.xp && row[3] === l.chapter, `ders ${l.id}`);
  });
  data.BOSSES.forEach((b) => assert.ok(rows.some((r) => r[0] === 'boss' && r[1] === b.id && r[2] === b.xp), b.id));
  const chapters = new Set(data.LESSONS.map((l) => l.chapter));
  assert.equal(rows.filter((r) => r[0] === 'exam').length, chapters.size);
  assert.ok(rows.every((r) => r[0] !== 'exam' || r[2] === data.EXAM_XP));
  assert.deepEqual(rows.find((r) => r[0] === 'review').slice(0, 3), ['review', '*', data.REVIEW_XP]);
  // Bağımlılıklar gerçek bölümler.
  rows.forEach((r) => r[5].forEach((ch) => assert.ok(chapters.has(ch), `${r[0]}:${r[1]} -> ${ch}`)));
});

test('ödül eşyaları katalogda var ya da sözleşmede "yeni kimlik" olarak listelenmiş', () => {
  const { PyQuestCatalog } = require('../catalog');
  const newIds = [...contract.split('New catalog ids')[1].split('\n\n')[1].matchAll(/^- `([a-z0-9-]+)`$/gm)].map((m) => m[1]);
  const sqlIds = [...new Set([...code.matchAll(/'((?:badge|title|avatar|frame|theme)-[a-z0-9-]+)'/g)].map((m) => m[1]))];
  assert.ok(sqlIds.length >= 7);
  sqlIds.forEach((id) => assert.ok(PyQuestCatalog.get(id) || newIds.includes(id), id));
  newIds.forEach((id) => assert.ok(sqlIds.includes(id), `${id} sözleşmede var ama SQL'de yok`));
});

test('sözleşmedeki hata kodları SQL\'in fırlattıklarıyla aynı', () => {
  const raised = new Set([...code.matchAll(/raise exception '(\w+)'/g)].map((m) => m[1]));
  const table = contract.split('## 2.')[1].split('## 3.')[0];
  const documented = new Set([...table.matchAll(/^\| `(\w+)`(?: \/ `(\w+)`)? \|/gm)].flatMap((m) => [m[1], m[2]]).filter(Boolean));
  assert.deepEqual([...raised].sort(), [...documented].sort());
});

test('yanıtlarda oyuncu kimliği ve gizli özet yok', () => {
  for (const fn of fns.filter((f) => f.name.startsWith('hub_'))) {
    const built = [...fn.body.matchAll(/jsonb_build_object\(([^;]*)/g)].map((m) => m[1]).join(' ');
    assert.doesNotMatch(built, /'(player_id|secret_hash|secret|friend_id)'/, fn.name);
  }
  const card = byName.get('pq_card').body;
  assert.doesNotMatch(card, /player_id|secret|friend_code/);
});

test('yapımcı bayrağı kartta, ama hiçbir hub_ fonksiyonu yazmıyor', () => {
  assert.match(byName.get('pq_card').body, /'creator', p\.is_creator/);
  for (const fn of fns.filter((f) => f.name.startsWith('hub_'))) assert.doesNotMatch(fn.body, /is_creator\s*=/, fn.name);
});
