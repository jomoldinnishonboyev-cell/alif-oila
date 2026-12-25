// Sahifalar orasida yurish va ishga tushirish. Oxirgi yuklanadi.
const PAGES = {
  home,
  inv: invited,
  fam: family,
  bism,
  bye,
  map,
  kmap,
  me: profile,
  hi: welcome,
  let: letter,
  klet: kletter,
  feed,
  fin: result,
  bpic: board,
  blet: board,
  har,
  khar: har,
  hquiz: quizPage,
  lquiz: quizPage,
  place: quizPage,
  kid: lesson,
  adult: lesson,
  quiz: quizPage,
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
    app.className = '';
    app.innerHTML = `<section class="stage mid"><h1>Sahifa ochilmadi</h1><p>Natijalaringiz joyida. Qaytadan urinib ko'ring.</p><button class="go wide" id="again">Qayta ochish</button></section>`;
    on('again', () => location.reload());
  }
  tabs();
  paint();
}
// Telegramning tepa va past qismi ilova rangiga moslanadi.
function paint() {
  if (!tg?.initData) return;
  const color = (el) => getComputedStyle(el).getPropertyValue('--bg').trim(),
    bg = color(app),
    full = (c) => (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c);
  try {
    if (tg.isVersionAtLeast?.('6.9')) tg.setHeaderColor(app.querySelector('.scene') ? SKY[skyOf()].a : full(bg));
    if (tg.isVersionAtLeast?.('6.1')) tg.setBackgroundColor(full(bg));
    if (tg.isVersionAtLeast?.('7.10')) tg.setBottomBarColor(full(bg));
  } catch {}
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
  if (v === 'fam') {
    span = 'kun';
    adding = edit = false;
  }
  qz = null;
  show();
}
const up = () => go(PARENT[view] || 'home');

const dark = matchMedia('(prefers-color-scheme: dark)');
const theme = () => {
  document.documentElement.dataset.theme = tg?.initData ? tg.colorScheme : dark.matches ? 'dark' : 'light';
  paint();
};
theme();
dark.addEventListener?.('change', theme);
if (tg?.initData) {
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
