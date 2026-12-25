// Sahifalar orasida yurish va ishga tushirish. Oxirgi yuklanadi.
const PAGES = {
  home,
  inv: invited,
  fam: family,
  bism,
  bye,
  map,
  kmap: map,
  let: letter,
  klet: kletter,
  feed,
  fin: result,
  bpic: board,
  blet: board,
  har,
  khar: har,
  hquiz,
  lquiz,
  kid: lesson,
  adult: lesson,
  quiz: ask,
};
const PARENT = {
  let: 'map',
  lquiz: 'map',
  adult: 'map',
  quiz: 'map',
  har: 'map',
  hquiz: 'map',
  klet: 'kmap',
  kid: 'kmap',
  khar: 'kmap',
  bpic: 'kmap',
  blet: 'kmap',
};
// Sahifa ochilmay qolsa, odam bo'sh ekranda qolmaydi, xato esa jurnalga tushadi.
function show() {
  try {
    PAGES[view]();
  } catch (e) {
    report(e.message, String(e.stack || '').slice(0, 200));
    if (view === 'feed') {
      ses = null;
      delete store.ses;
      save();
    }
    app.className = 'gate';
    app.innerHTML = `<section class="stage"><h1>Sahifa ochilmadi</h1><p>Natijalaringiz joyida. Qaytadan urinib ko'ring.</p><button class="go" id="again" style="width:100%">Qayta ochish</button></section>`;
    on('again', () => location.reload());
  }
}
function go(v) {
  stop();
  clearTimeout(timer2);
  view = v;
  i = 0;
  scrollTo(0, 0);
  try {
    v === 'home' || v === 'bism' ? tg?.BackButton?.hide() : tg?.BackButton?.show();
    v === 'feed' ? tg?.disableVerticalSwipes?.() : tg?.enableVerticalSwipes?.();
  } catch {}
  if (v === 'feed') ses = null;
  if (v === 'lquiz') lq = null;
  if (v === 'hquiz') hq = null;
  if (v === 'quiz') quiz = { q: shuffle(ADULTS), n: 0, score: 0 };
  show();
}
const up = () => go(PARENT[view] || 'home');

if (tg?.initData) {
  const theme = () => (document.documentElement.dataset.theme = tg.colorScheme);
  theme();
  tg.onEvent('themeChanged', theme);
  tg.BackButton.onClick(up);
}
save();
preload(['bismillah', 'hamd']);
sync();
show();
try {
  tg?.ready();
  tg?.expand();
} catch {}
