// Server sinovi: imzo, eski ma'lumotning saqlanishi, natijalarni birlashtirish, chegara va xatolar jurnali.
import assert from 'assert/strict';
import { sql, freshDb, migrate, sign, loadFunction, call } from './server.mjs';
const T = (Date.now() / 864e5) | 0,
  now = (Date.now() / 1000) | 0;
let n = 0;
const ok = (t) => console.log(`  ${++n}. ${t}`);
freshDb();
migrate('001_oila.sql');
migrate('002_guruh.sql');
await loadFunction();
const A = (o) => call({ i: sign(1, 'Ali'), t: T, ...o }),
  B = (o) => call({ i: sign(2, 'Vali'), t: T, ...o });

// Eski server va eski ma'lumot, keyin yangilash
await A({ a: 'new', group: 'Oilam', days: { [T - 1]: { n: 18, s: 581 } } });
const inv = (await A({ a: 'add', who: 'Vali' })).inv[0].code;
await B({ a: 'join', code: inv, days: { [T]: { n: 2, s: 60 } } });
const before =
  sql('select json_agg(x) from (select uid,fam,name,mid from members order by uid) x') +
  sql('select json_agg(x) from (select uid,day,n,s from days order by uid,day) x') +
  sql('select json_agg(f) from (select id,code,name,owner from fams) f');
migrate('003_asos.sql');
const after =
  sql('select json_agg(x) from (select uid,fam,name,mid from members order by uid) x') +
  sql('select json_agg(x) from (select uid,day,n,s from days order by uid,day) x') +
  sql('select json_agg(f) from (select id,code,name,owner from fams) f');
assert.equal(after, before);
ok("yangilash eski a'zolar, kunlar va guruhga tegmaydi");
let r = await A({ a: 'sync', days: { [T]: { n: 5, s: 100 } } });
assert.equal(r.m.length, 2);
assert.equal(r.mem, undefined);
ok('eski ilova yangi server bilan ishlayveradi');

assert.equal((await call({ i: sign(1, 'Ali', { bad: 1 }), a: 'sync' })).status, 401);
assert.equal((await call({ i: sign(1, 'Ali', { at: 1e9 }), a: 'sync' })).status, 401);
assert.equal((await call({ a: 'sync' })).status, 401);
ok("soxta, eskirgan va imzosiz so'rov rad etiladi");
await A({ a: 'sync', uid: 2, k: { l_zay: [1, T, now] } });
assert.equal(sql("select uid from progress where item='l_zay'"), '1');
ok("birov nomidan natija yozib bo'lmaydi");

await A({
  a: 'sync',
  k: { l_alif: [2, T + 4, now - 100], l_ba: [0, T + 1, 0] },
  done: { ld: [0, 1], kd: [] },
  days: { [T]: { n: 6, s: 120, f: 1 } },
  last: { d: T, got: ['l_alif'], rev: 0, from: 0, min: 3 },
});
r = (await A({ a: 'sync', full: 1 })).mem;
assert.deepEqual(r.k.l_alif, [2, T + 4, now - 100]);
assert.deepEqual(r.done, { ld: [0, 1] });
assert.deepEqual(r.f, [T]);
assert.equal(r.last.min, 3);
ok("natija saqlanadi va to'liq qaytadi");
await A({ a: 'sync', k: { l_alif: [5, T + 30, now - 200], l_ba: [3, T + 7, now] } });
r = (await A({ a: 'sync', full: 1 })).mem;
assert.deepEqual(r.k.l_alif, [2, T + 4, now - 100]);
assert.equal(r.k.l_ba[0], 3);
ok('ikki telefonda oxirgi javob ustun turadi');
await A({ a: 'sync', last: { d: T - 1, got: ['l_ta', 'l_ba'], rev: 9 } });
assert.equal((await A({ a: 'sync', full: 1 })).mem.last.d, T);
ok('eski dars natijasi yangisini bosib ketmaydi');
await A({
  a: 'sync',
  k: { l_tha: [99, 9999999, now + 9e6], "x'); drop table days;--": [1, 1, 1], l_jim: 'x' },
  done: { ld: ['abc', 500], 'zz zz': [1] },
});
r = (await A({ a: 'sync', full: 1 })).mem;
assert.equal(r.k.l_tha[0], 5);
assert.ok(r.k.l_tha[1] <= T + 61 && r.k.l_tha[2] <= now + 400);
assert.equal(r.k.l_jim, undefined);
assert.deepEqual(r.done.ld, [0, 1]);
ok("noto'g'ri qiymatlar tozalanadi");
r = (await B({ a: 'sync', full: 1 })).mem;
assert.deepEqual(r.k, {});
ok("har kim faqat o'z natijasini oladi");

for (let q = 0; q < 25; q++) await B({ a: 'err', err: { v: '10', msg: 'xato ' + q, src: 'x'.repeat(900), ua: 't' } });
assert.equal(sql('select count(*),max(length(src)) from errors'), '20|300');
ok("xatolar yoziladi, kuniga ko'pi bilan 20 ta");
let slow = 0;
for (let q = 0; q < 70; q++) if ((await call({ i: sign(3, 'Tez'), a: 'sync', t: T })).error === 'slow') slow++;
assert.ok((slow >= 9 && slow <= 10) || (slow === 0 && new Date().getSeconds() < 8), slow);
ok("daqiqasiga 60 tadan ko'p so'rov to'xtatiladi");
for (const role of ['anon', 'authenticated'])
  for (const q of [
    "select api('{}')",
    "select guruh_api('{}')",
    'select my_progress(1)',
    'select * from progress',
    'select * from errors',
    'select * from done',
  ])
    assert.throws(() => sql(`set role ${role}; ${q}`), /permission denied/);
ok('tashqaridan jadval va funksiyalar yopiq');
console.log(`Server: ${n} ta sinov o'tdi`);
