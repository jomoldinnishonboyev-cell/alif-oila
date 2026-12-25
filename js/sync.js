// Server bilan aloqa: natijalar serverda saqlanadi, telefon esa internetsiz ham ishlayveradi.
const today = () => {
  store.log = store.log || {};
  return (store.log[dayNo()] = store.log[dayNo()] || { n: 0, s: 0 });
};
const learn = (n) => {
  today().n += n;
  changed();
  save();
  sync();
};
const ERR = {
  code: 'Bunday kod topilmadi. Harflarni tekshirib, yana yozing.',
  full: 'Bu oilada joy qolmagan.',
  auth: 'Ilovani yopib, botdagi Darslar tugmasidan qayta oching.',
  slow: "Juda tez-tez bosildi. Bir daqiqadan keyin urinib ko'ring.",
  net: "Internet yo'q yoki server javob bermadi. Yana urining.",
};
let busy = 0,
  again = false,
  lastSync = 0,
  seq = 0,
  act = Date.now();
// pulled: serverdagi natijalar olindi. settled: birinchi urinish tugadi (olindi yoki bo'lmadi).
let pulled = false,
  settle;
const settled = new Promise((ok) => (settle = ok));
let firstTry = true;
settled.then(() => (firstTry = false));
// Yangi telefonda dars alifdan boshlanib ketmasligi uchun avval saqlangan natija kutiladi.
const waiting = () => online() && firstTry && !Object.keys(store.k || {}).length;

const weight = (l) => (l ? [l.d, l.got.length + (l.rev || 0)] : [0, 0]);
function merge(m) {
  const k = (store.k = store.k || {}),
    log = (store.log = store.log || {});
  for (const x in m.k) {
    const [b, d, r] = m.k[x],
      o = k[x];
    if (!o || r > (o.r || 0) || (r === (o.r || 0) && d > o.d)) k[x] = { b, d, r };
  }
  for (const t in m.done) store[t] = [...new Set([...doneL(t), ...m.done[t]])].sort((a, b) => a - b);
  for (const d of m.f) (log[d] = log[d] || { n: 0, s: 0 }).f = 1;
  const a = weight(m.last),
    b = weight(store.last);
  if (a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])) store.last = m.last;
}

// a: sync | new, add, peek, join, del, leave (guruh amallari). Javob: guruh a'zolari va mening kunlarim.
async function sync(a = 'sync', x = {}) {
  if (!online()) return null;
  if (busy && a === 'sync') {
    again = true;
    return null;
  }
  busy++;
  lastSync = Date.now();
  const my = ++seq,
    stopper = new AbortController(),
    limit = setTimeout(() => stopper.abort(), 15e3);
  try {
    mem();
    const t = dayNo(),
      days = {},
      k = {},
      wait = store.wait || 0;
    for (const d in store.log || {}) if (+d > t - (a === 'sync' && store.synced ? 8 : 400)) days[d] = store.log[d];
    for (const id of Object.keys(store.k || {})
      .filter((id) => store.k[id].w)
      .slice(0, 900)) {
      const o = store.k[id];
      k[id] = [o.b, o.d, o.r || 0];
    }
    const body = JSON.stringify({
      i: tg.initData,
      a,
      t,
      days,
      k,
      done: { ld: doneL('ld'), kd: doneL('kd'), hd: doneL('hd'), kh: doneL('kh') },
      last: store.last,
      full: pulled ? 0 : 1,
      name: store.name || tg.initDataUnsafe?.user?.first_name,
      ...x,
    });
    const q = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body,
      signal: stopper.signal,
      keepalive: body.length < 3e4,
    }).catch(() => null);
    if (!q) return { error: 'net' };
    const j = await q.json();
    if (j.error) return j;
    for (const id in k)
      if (store.k[id] && (store.k[id].r || 0) === k[id][2] && store.k[id].d === k[id][1]) delete store.k[id].w;
    if ((store.wait || 0) === wait) store.wait = 0;
    const news = !!j.mem;
    if (news) {
      merge(j.mem);
      pulled = true;
    }
    save();
    if (a === 'peek' || (a === 'sync' && my !== seq)) return j;
    store.synced = 1;
    store.log = store.log || {};
    for (const d in j.mine) {
      const o = (store.log[d] = store.log[d] || { n: 0, s: 0 }),
        m = j.mine[d];
      o.n = Math.max(o.n, m.n);
      o.s = Math.max(o.s, m.s);
    }
    const me = j.m.find((m) => m.me);
    if (j.code) store.name = me?.name;
    store.fam = j.code
      ? {
          code: j.code,
          group: j.group,
          own: j.own,
          inv: j.inv || [],
          me: me?.id,
          t: j.t,
          m: j.m.filter((m) => !m.me),
          c: me?.c || 0,
        }
      : null;
    save();
    if (
      view === 'home' ||
      (news && ['map', 'kmap', 'me'].includes(view)) ||
      (view === 'fam' && !document.querySelector('.fld,[data-ok]'))
    )
      show();
    return j;
  } catch (e) {
    if (e.name !== 'AbortError') report(e.message, 'sync');
    return { error: 'net' };
  } finally {
    clearTimeout(limit);
    busy--;
    settle();
    if (again && !busy) {
      again = false;
      sync();
    }
  }
}
setInterval(() => {
  if (
    !document.hidden &&
    (store.fam || store.wait) &&
    Date.now() - act < 6e4 &&
    Date.now() - lastSync > (view === 'fam' ? 15e3 : 6e4)
  )
    sync();
}, 5000);
document.addEventListener('visibilitychange', () => {
  save();
  sync();
});
addEventListener('online', () => {
  if (store.wait) sync();
});
['pointerdown', 'keydown', 'touchmove'].forEach((e) =>
  addEventListener(e, () => (act = Date.now()), { passive: true }),
);
// Soat faqat ilova ochiq va odam ishlatayotganda yuradi: 1 daqiqa hech narsa bosilmasa, to'xtaydi.
setInterval(() => {
  if (document.hidden || view === 'bism' || view === 'bye' || Date.now() - act > 6e4) return;
  const d = today();
  d.s++;
  if (d.s % 5 === 0) save();
  const e = document.getElementById('myt');
  if (e) e.textContent = hms(total(null, span).s);
}, 1000);
// Server so'rovi: tugma o'chadi, xato bo'lsa sababi yoziladi.
async function act2(b, a, x, done) {
  if (b) b.disabled = true;
  tell('Bir soniya...');
  const j = await sync(a, x);
  if (j && !j.error) {
    buzz('success');
    done(j);
  } else {
    if (b) b.disabled = false;
    buzz('error');
    tell(ERR[j?.error] || ERR.net);
  }
}
