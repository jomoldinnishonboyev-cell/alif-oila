// Ilova sinovi: haqiqiy sahifa, haqiqiy server kodi, soxta Telegram. Brauzer: playwright.
import assert from 'assert/strict';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { sql, freshDb, migrate, sign, loadFunction, serve, state, ROOT } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
let n = 0;
const ok = (t) => console.log(`  ${++n}. ${t}`),
  SHOTS = process.env.SHOTS;
freshDb();
for (const f of ['001_oila.sql', '002_guruh.sql', '003_asos.sql']) migrate(f);
await loadFunction();
const srv = await serve(),
  URL_ = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const bad = [];
const phone = () => b.newContext({ viewport: { width: 390, height: 760 } });
async function open(c, id, name, o = {}) {
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => bad.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('/audio/')) bad.push(r.url());
  });
  await p.route(/telegram\.org|googleapis|gstatic/, (r) => r.abort());
  await p.addInitScript(
    (d) => {
      if (d.old && !localStorage.oila1_nusxa) localStorage.oila1 = JSON.stringify(d.old);
      if (d.i)
        window.Telegram = {
          WebApp: {
            initData: d.i,
            initDataUnsafe: { user: { id: d.id, first_name: d.name }, start_param: d.sp },
            ready() {},
            expand() {},
            onEvent() {},
            close() {
              window.CLOSED = 1;
            },
            openTelegramLink: (u) => (window.LINK = u),
            isVersionAtLeast: () => true,
            CloudStorage: {
              getItem: (k, f) => setTimeout(f, 20, null, localStorage['bulut_' + d.id] || ''),
              setItem: (k, v) => (localStorage['bulut_' + d.id] = v),
            },
            setHeaderColor: (c) => ((window.HEAD = window.HEAD || []), HEAD.push(c)),
            setBackgroundColor: (c) => HEAD.push(c),
            setBottomBarColor: (c) => HEAD.push(c),
            checkHomeScreenStatus: (f) => f('missed'),
            addToHomeScreen: () => (window.SCREEN = 1),
            disableVerticalSwipes() {},
            enableVerticalSwipes() {},
            BackButton: { show() {}, hide() {}, onClick() {} },
            HapticFeedback: { impactOccurred() {}, notificationOccurred() {} },
          },
        };
    },
    { i: id && sign(id, name), id, name, ...o },
  );
  await p.goto(URL_);
  await p.click('#skip');
  await p.waitForFunction(() => view !== 'bism');
  if (!o.raw && (await p.evaluate(() => view)) === 'hi') for (const c of ['#c0', '#c0', '#c0']) await p.click(c);
  return p;
}
const answer = async (p) => {
  for (const o of await p.$$('.opts button')) {
    await o.click();
    if (await p.$('.opts .ok')) break;
  }
  await p.click('#next');
};
const lesson = async (p) => {
  while (await p.$('.card')) await answer(p);
};
const text = (p, s = '#app') => p.textContent(s),
  saved = (p, k) => p.evaluate((k) => JSON.parse(localStorage[KEY])[k], k),
  shot = (p, f) => SHOTS && p.screenshot({ path: `${SHOTS}/${f}.png` });
const T = Math.round(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 864e5);
const until = async (f, t) => {
  for (let q = 0; q < 40; q++) {
    if (f()) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.fail(t);
};

// 1. Eski versiyadan o'tish
const old = {
  k: { l_alif: { b: 2, d: T + 3 }, l_ba: { b: 1, d: T } },
  ld: [0],
  days: [T - 1],
  log: { [T - 1]: { n: 18, s: 581 } },
  last: { d: T - 1, got: ['l_alif', 'l_ba'], rev: 0, from: 0, min: 4 },
};
const c1 = await phone(),
  a = await open(c1, 1, 'Ali', { old });
await until(() => sql('select count(*) from progress where uid=1') === '4', 'yozilmadi');
assert.equal(sql("select b||'/'||d from progress where uid=1 and item='l_alif'"), `2/${T + 3}`);
assert.equal(sql('select n,s,lesson from days where uid=1'), '18|581|t');
assert.equal(sql('select track,n from done where uid=1'), 'ld|0');
assert.equal(await a.evaluate(() => localStorage.oila1), undefined);
ok("eski telefondagi natijalar to'liq serverga ko'chadi");

// 2. Yangi telefon
const c2 = await phone(),
  a2 = await open(c2, 1, 'Ali');
await a2.waitForFunction(() => store.k?.l_alif?.b === 2);
await a2.click('[data-tab=map]');
assert.match(await text(a2, '#m0'), /Tugatilgan/);
await a2.click('[data-tab=home]');
await a2.click('#td');
assert.doesNotMatch(await text(a2, 'h1'), /^Alif$/);
ok('boshqa telefonda darslar joyida turadi');
state.delay = 900;
const a3 = await open(await phone(), 1, 'Ali');
assert.equal(await a3.evaluate(() => view), 'home'); // eski odamga tanishuv chiqmaydi
await a3.click('#td');
await a3.waitForSelector('.card');
assert.equal(await a3.evaluate(() => store.k.l_alif.b), 2);
assert.ok(!(await a3.evaluate(() => ses.fresh.includes('l_alif'))));
state.delay = 0;
ok("internet sekin bo'lsa ham dars boshidan boshlanib ketmaydi");

// 3. Bitta telefonda ikki akkaunt
const v = await open(c1, 2, 'Vali');
await v.waitForFunction(() => pulled);
assert.equal(await v.evaluate(() => Object.keys(store.k || {}).length), 0);
assert.equal(sql('select count(*) from progress where uid=2'), '0');
assert.equal(sql('select coalesce(sum(n),0) from days where uid=2'), '0');
ok('bitta telefondagi ikki akkaunt aralashmaydi');

// 4. Chala dars
await v.click('#td');
const swipe = () =>
  v.evaluate(() => {
    const at = (y) => new Touch({ identifier: 1, target: document.body, clientX: 200, clientY: y });
    scrollTo(0, 1e4);
    dispatchEvent(new TouchEvent('touchstart', { touches: [at(600)] }));
    dispatchEvent(new TouchEvent('touchend', { changedTouches: [at(300)] }));
    return ses.n;
  });
assert.deepEqual([await swipe(), await swipe(), await swipe()], [1, 2, 2]); // savolga javob bermay o'tib bo'lmaydi
await answer(v);
const card = await v.getAttribute('.line', 'aria-label');
await v.close();
const v2 = await open(c1, 2, 'Vali');
assert.match(await text(v2, '#td'), /Davom etish/);
await shot(v2, 'chala');
await v2.click('#td');
assert.equal(await v2.getAttribute('.line', 'aria-label'), card);
assert.match(card, /^4 /);
await lesson(v2);
await v2.waitForSelector('.got');
await shot(v2, 'natija');
await until(() => sql(`select n,lesson from days where uid=2 and day=${T}`).endsWith('|t'), 'dars yozilmadi');
assert.equal(await saved(v2, 'ses'), undefined);
await v2.click('#back');
assert.match(await text(v2, '#td'), /Ko'rish/);
ok("chala dars to'xtagan kartadan davom etadi va natijasi yoziladi");

// 5. Internet yo'q payti
state.down = true;
const c3 = await phone(),
  w = await open(c3, 3, 'Guli');
await w.click('#td');
await w.waitForSelector('.card');
await lesson(w);
await w.waitForSelector('.got');
assert.ok((await saved(w, 'wait')) > 0);
assert.equal(sql('select count(*) from members where uid=3'), '0');
state.down = false;
await w.evaluate(() => dispatchEvent(new Event('online')));
await until(() => +sql('select count(*) from progress where uid=3') >= 2, 'keyin yozilmadi');
await w.waitForFunction(() => store.wait === 0);
ok("internetsiz o'qilgan dars keyin serverga yoziladi");

// 6. Hamma sahifa ochiladi, hamma ovoz bor
const ids = await w.evaluate(() => [
  ...LET.flatMap((x) => [x.id, WORD[key(x)].id, `v_${key(x)}_all`, ...[0, 1, 2].map((q) => vid(x, q))]),
  ...KIDS.map((x) => x.id),
  ...ADULTS.map((x) => x.id),
  'bismillah',
  'hamd',
]);
for (const x of ids) assert.ok(fs.existsSync(path.join(ROOT, 'audio', x + '.mp3')), x);
for (const p of await w.evaluate(() => Object.keys(PAGES).filter((x) => x !== 'inv')))
  for (const width of [320, 390, 1280]) {
    await w.setViewportSize({ width, height: 740 });
    await w.evaluate((p) => {
      les = 3;
      go(p);
    }, p);
    assert.ok((await text(w)).length > 20, p);
    assert.doesNotMatch(await text(w), /Sahifa ochilmadi|undefined|NaN/, p);
    assert.ok(await w.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${p} ${width}`);
  }
await w.setViewportSize({ width: 390, height: 760 });
ok(`hamma sahifa 3 xil ekranda ochiladi, ${ids.length} ta ovoz bor`);
await w.evaluate(() => go('blet'));
await w.waitForFunction(() => clips.l_ba);
await w.click('#b1');
await w.waitForFunction(() => !player.paused && player.currentTime > 0);
await w.waitForFunction(() => !document.querySelector('.say.on'));
ok('harf bosilganda ovoz chiqadi va tugaydi');

// 7. Alifbo darsi va mashqi
await w.evaluate(() => {
  les = 0;
  go('lquiz');
});
for (let q = 0; q < 8; q++) {
  const at = await text(w, '.bar span');
  const id = await w.evaluate(() => qz.q[qz.n].ch);
  await w.locator('.opts button', { hasText: id }).first().click();
  await w.waitForFunction((a) => document.querySelector('.bar span')?.textContent !== a, at);
}
assert.match(await text(w), /88 tadan/);
await until(() => sql("select n from done where uid=3 and track='ld'") === '0', 'dars belgisi yozilmadi');
ok("mashq 8/8 bo'lganda dars tugagan deb saqlanadi");

// 8. Pastki menyu, tanishuv, sinov savollari va profil
await w.click('#back');
for (const [t, h] of [
  ['map', 'Darslar'],
  ['kmap', 'Bolajon'],
  ['fam', "Birga o'rganing"],
  ['me', 'Guli'],
  ['home', 'Guli'],
]) {
  await w.click(`[data-tab=${t}]`);
  assert.equal((await text(w, 'h1')).trim(), h);
  assert.equal(await w.getAttribute('#tabs [aria-current]', 'data-tab'), t);
}
await w.click('#td');
assert.ok(!(await w.isVisible('#tabs')));
ok('pastki menyu beshta sahifani ochadi, dars ichida yashirinadi');
const n1 = await open(await phone(), 6, 'Yangi', { raw: 1 });
assert.match(await text(n1), /Kim o'rganadi/);
await shot(n1, 'tanishuv');
await n1.click('#c1');
await n1.click('#c1');
await n1.click('#c1');
assert.equal(await n1.evaluate(() => view), 'place');
for (let q = 0; q < 10; q++) {
  const c = await n1.evaluate(() => [qz.q[qz.n].ch, qz.n]);
  await n1.locator('.opts button', { hasText: c[0] }).first().click();
  await n1.waitForFunction((k) => qz.n > k, c[1]);
}
await n1.waitForFunction(() => /1010 tadan/.test(app.textContent));
await n1.click('#back');
assert.deepEqual(await n1.evaluate(() => [store.ld.length, store.pref.who, store.pref.goal, allTime().n]), [
  7,
  'birga',
  10,
  0,
]);
assert.ok(await n1.isVisible('#kids'));
assert.ok(await n1.evaluate(() => build().fresh.every((x) => x[0] === 'h')));
await until(() => sql("select count(*) from done where uid=6 and track='ld'") === '7', 'sinov natijasi yozilmadi');
assert.ok(await n1.evaluate(() => HEAD.length && HEAD.every((c) => /^#[0-9a-f]{6}$/.test(c))));
await n1.click('[data-tab=me]');
assert.equal(await n1.locator('.abc .a2').count(), 28);
await n1.click('#g15');
assert.equal((await saved(n1, 'pref')).goal, 15);
await n1.click('#scr');
assert.equal(await n1.evaluate(() => SCREEN), 1);
await shot(n1, 'profil');
await n1.reload();
await n1.click('#skip');
await n1.waitForFunction(() => view === 'home');
ok('yangi odamga tanishuv chiqadi, harf bilgan odam harakatlardan boshlaydi, tanlovlar saqlanadi');
const b1 = await open(await phone(), 8, 'Ona', { raw: 1 });
await b1.click('#c2');
await b1.click('#c0');
assert.equal(await b1.evaluate(() => view), 'kmap'); // faqat bolasi bilan: harf savoli so'ralmaydi
assert.deepEqual(
  await b1.evaluate(() => {
    const t = dayNo(),
      n = (days) => {
        store.log = {};
        for (const d of days) store.log[t - d] = { n: 1, s: 1, f: 1 };
        return streak();
      };
    return [n([]), n([0]), n([1, 2]), n([0, 1, 2, 4]), n([2, 3])];
  }),
  [0, 1, 2, 3, 0],
);
ok("bola bilan kirgan ota-ona bolajon bo'limiga tushadi, ketma-ket kunlar to'g'ri sanaladi");

// 9. Guruh
await a.click('#fam');
await a.click('#fnew');
await a.waitForSelector('.chips');
await a.click('[data-who=Ukam]');
await a.waitForSelector('li.wait');
const code = new URL(new URL(await a.getAttribute('.snd', 'href')).searchParams.get('url')).searchParams.get(
  'startapp',
);
const c4 = await phone(),
  u = await open(c4, 4, 'Uka <b>', { sp: code });
await u.click('#yes');
await u.waitForSelector('.rank');
assert.match(await text(u, '.rank'), /Ali/);
assert.match(await text(u, '.rank'), /Uka <b>/);
await shot(u, 'guruh');
const again = await open(await phone(), 5, 'Begona', { sp: code });
await again.waitForSelector('h1:has-text("Taklif ochilmadi")');
ok("guruh, taklif havolasi va ishlatilgan taklif to'g'ri ishlaydi");

// 10. Xato bo'lsa
await u.evaluate(() => {
  store.last = { d: 1 };
  go('fin');
});
assert.match(await text(u), /Sahifa ochilmadi/);
await until(() => +sql('select count(*) from errors where uid=4') > 0, 'xato yozilmadi');
await u.click('#again');
await u.waitForSelector('#bs');
ok("xato bo'lsa tushunarli sahifa chiqadi va jurnalga yoziladi");

// 11. 60 kunlik takrorlash
const s = await open(await phone(), 0, '');
for (const acc of [1, 0.85]) {
  const r = await s.evaluate((acc) => {
    const D = Date;
    let off = 0;
    window.Date = class extends D {
      constructor(...a) {
        a.length ? super(...a) : super(D.now() + off);
      }
      static now() {
        return D.now() + off;
      }
    };
    for (const k in store) delete store[k];
    let late = 0,
      max = 0,
      cards = 0,
      full = 0;
    for (let d = 0; d < 60; d++) {
      off = d * 864e5;
      ses = build();
      cards = Math.max(cards, ses.c.length);
      const t = dayNo();
      for (const x of ses.rev) grade(x, Math.random() < acc);
      for (const x of ses.fresh) grade(x, true);
      late = Object.values(store.k).filter((o) => o.d <= t).length;
      max = Math.max(max, late);
      if (!full && Object.keys(store.k).length === ITEMS.length) full = d + 1;
    }
    window.Date = D;
    return { cards, max, full };
  }, acc);
  console.log(
    `     to'g'ri javob ${acc * 100}%: eng uzun dars ${r.cards} karta, ko'pi bilan ${r.max} ta kechikkan takror, yangi mazmun ${r.full}-kunda tugaydi`,
  );
  assert.ok(r.max <= 8 && r.cards <= 13 && r.full, JSON.stringify(r));
}
ok("60 kunda takrorlar yig'ilib qolmaydi");
assert.deepEqual(bad, []);
await b.close();
srv.close();
console.log(`Ilova: ${n} ta sinov o'tdi`);
