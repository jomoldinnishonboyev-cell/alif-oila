// Umumiy asos: xotira, ovoz, xatolar jurnali va kichik yordamchilar. Birinchi yuklanadi.
const V = '11',
  API = 'https://catgsuqgydvrhrsbqukl.supabase.co/functions/v1/oila';
const app = document.getElementById('app'),
  tg = window.Telegram?.WebApp;
const online = () => API && tg?.initData;
let view = 'bism',
  i = 0,
  les = 0,
  timer = 0,
  timer2 = 0;

// ===== Xatolar jurnali: bir ochilishda ko'pi bilan 5 ta, bir xili bir marta =====
const reported = new Set();
function report(msg, src = '') {
  msg = String(msg);
  if (!online() || reported.size > 4 || reported.has(msg) || msg === 'Script error.') return;
  reported.add(msg);
  fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({
      i: tg.initData,
      a: 'err',
      err: { v: V, msg, src: `${view} ${src}`, ua: navigator.userAgent },
    }),
  }).catch(() => {});
}
addEventListener('error', (e) => report(e.message, `${(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}`));
addEventListener('unhandledrejection', (e) =>
  report(e.reason?.message || e.reason, String(e.reason?.stack || '').slice(0, 200)),
);

// ===== Xotira: har bir Telegram akkauntining natijasi alohida saqlanadi =====
// store: k = takrorlash xotirasi, ld kd hd kh = tugagan darslar, log[kun] = {n: ilm, s: soniya, f: dars tugadi}, last = oxirgi dars, ses = chala dars, fam = guruh
const UID = tg?.initDataUnsafe?.user?.id || 0,
  KEY = 'oila2_' + UID;
const readKey = (k) => {
  try {
    const s = JSON.parse(localStorage.getItem(k));
    return s && typeof s === 'object' ? s : null;
  } catch {
    return null;
  }
};
// Eski versiyada (oila1) xotira hammaga bitta edi: uni birinchi ochgan odam oladi.
function upgrade() {
  const s = readKey('oila1');
  if (!s) return {};
  s.log = s.log || {};
  for (const d of s.days || []) (s.log[d] = s.log[d] || { n: 0, s: 0 }).f = 1;
  for (const x in s.k || {}) s.k[x] = { b: s.k[x].b, d: s.k[x].d, r: 0, w: 1 };
  delete s.days;
  delete s.synced;
  delete s.kid;
  delete s.best;
  s.wait = 1;
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    if (UID) {
      localStorage.setItem('oila1_nusxa', localStorage.getItem('oila1'));
      localStorage.removeItem('oila1');
    }
  } catch (e) {
    report(e.message, 'upgrade');
  }
  return s;
}
const store = readKey(KEY) || upgrade();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch (e) {
    report(e.message, 'save');
  }
};

// ===== Tanlovlar: kim o'rganadi (who) va kunlik maqsad (goal, daqiqa). Telegram bulutida ham turadi =====
const goalMin = () => store.pref?.goal || 5;
const cloudBox = () => (tg?.initData && tg.isVersionAtLeast?.('6.9') ? tg.CloudStorage : null);
function setPref(p) {
  store.pref = { ...store.pref, ...p };
  save();
  try {
    cloudBox()?.setItem('pref', JSON.stringify(store.pref));
  } catch {}
}
let cloudDone = false;
const cloud = new Promise((ok) => {
  if (store.pref || !cloudBox()) return ok();
  setTimeout(ok, 1500);
  try {
    cloudBox().getItem('pref', (e, v) => {
      try {
        if (v && !store.pref) store.pref = JSON.parse(v);
      } catch {}
      ok();
    });
  } catch {
    ok();
  }
}).then(() => (cloudDone = true));

// ===== Ovoz: audio/ papkasidan, oldindan yuklab qo'yiladi =====
const player = new Audio(),
  clips = {},
  getting = {};
const clip = (id) => clips[id] || `audio/${id}.mp3`;
const preload = (ids) =>
  ids.forEach((id) => {
    if (clips[id] || getting[id]) return;
    getting[id] = fetch(`audio/${id}.mp3`)
      .then((r) => {
        if (!r.ok) throw Error(`${id} ${r.status}`);
        return r.blob();
      })
      .then(
        (b) =>
          new Promise((ok, no) => {
            const f = new FileReader();
            f.onload = () => {
              clips[id] = f.result;
              ok();
            };
            f.onerror = no;
            f.readAsDataURL(b);
          }),
      )
      .catch(() => {})
      .finally(() => delete getting[id]);
  });
let slow = 0;
const LOADING = 'Ovoz yuklanmoqda...';
player.onplaying = () => {
  clearTimeout(slow);
  if (document.getElementById('note')?.textContent === LOADING) tell('');
};
function stop() {
  clearTimeout(timer);
  clearTimeout(slow);
  player.onended = null;
  player.pause();
}
function play(id, times = 1) {
  stop();
  player.src = clip(id);
  player.onended = () => {
    if (--times > 0) timer = setTimeout(() => player.play().catch(fail), 1500);
  };
  slow = setTimeout(() => {
    if (player.readyState < 3) tell(LOADING);
  }, 700);
  player.play().catch(fail);
}
// Bosilgan rasm yoki harf gapiradi va yonib turadi.
function say(el, id, then) {
  document.querySelectorAll('.say.on').forEach((x) => x.classList.remove('on'));
  play(id);
  buzz('tap');
  void el.offsetWidth;
  el.classList.add('on');
  player.onended = () => {
    el.classList.remove('on');
    if (then) timer = setTimeout(then, 350);
  };
}
function fail(e) {
  if (e.name === 'AbortError') return;
  clearTimeout(slow);
  document.querySelectorAll('.say.on').forEach((x) => x.classList.remove('on'));
  if (e.name === 'NotAllowedError') return tell('Ovozni eshitish uchun tugmani bosing.');
  tell('Ovoz yuklanmadi. Internetni tekshirib, yana bosing.');
  if (navigator.onLine) report(`ovoz: ${e.message}`, player.src.slice(-40));
}

// ===== Yordamchilar =====
const shuffle = (a) => {
  a = [...a];
  for (let k = a.length - 1; k > 0; k--) {
    const j = (Math.random() * (k + 1)) | 0;
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
};
const on = (id, f) => document.getElementById(id)?.addEventListener('click', f);
const tell = (t) => {
  const n = document.getElementById('note');
  if (n) n.textContent = t;
};
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt()};`);
const buzz = (k) => {
  try {
    if (tg?.initData)
      k === 'tap' ? tg.HapticFeedback.impactOccurred('light') : tg.HapticFeedback.notificationOccurred(k);
  } catch {}
};
const hail = () => {
  const h = new Date().getHours();
  return h < 5 ? "Tungi ilmingiz barakali bo'lsin" : h < 11 ? 'Xayrli tong' : h < 17 ? 'Xayrli kun' : 'Xayrli kech';
};
const hms = (s) => {
  const h = (s / 3600) | 0,
    m = ((s % 3600) / 60) | 0,
    q = s % 60;
  return `${h ? h + ' soat ' : ''}${h || m ? m + ' daqiqa ' : ''}${q} soniya`;
};
const Z = '\u200d'; // harfni ulangan ko'rinishga keltiradi
