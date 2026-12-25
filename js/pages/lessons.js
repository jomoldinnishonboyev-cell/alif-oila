// Darslar (kattalar) va Bolajon sahifalari.
const WEEK = [0, 1, 2, 3, 4, 5, 6];
// Mehrob ko'rinishidagi 7 ta dars. id = tugma belgisi, text = harflar, sub = tushuntirish.
const arches = (id, done, text, sub) => {
  const cur = WEEK.find((n) => !done.includes(n));
  return `<div class="arches">${WEEK.map((n) => {
    const ok = done.includes(n);
    return `<button class="les ${ok ? 'done' : n === cur ? 'now' : ''}" id="${id}${n}">${NICHE}${ok || n === cur ? `<i class="tick">${ico(ok ? 'check' : 'play')}</i>` : ''}<span lang="ar">${text(n)}</span><b>${n + 1}-dars</b><small>${ok ? 'Tugatilgan' : n === cur ? 'Hozirgi dars' : sub(n)}</small></button>`;
  }).join('')}</div>`;
};
const letterText = (n) =>
  lets(n)
    .map((x) => x.ch)
    .join(' ');
const letterNames = (n) =>
  lets(n)
    .map((x) => x.name.split(' ')[0])
    .join(', ');
const sylText = (n) =>
  lets(n)
    .map((x, k) => syl(x, k % 3))
    .join(' ');
const sylNames = (n) =>
  lets(n)
    .map((x, k) => lat(x, k % 3))
    .join(', ');
const bindLessons = (letterView, sylView) =>
  WEEK.forEach((n) => {
    on('m' + n, () => {
      les = n;
      go(letterView);
    });
    on('h' + n, () => {
      les = n;
      go(sylView);
    });
  });
let part = null;
function map() {
  const L = doneL('ld'),
    H = doneL('hd'),
    p = part ?? (L.length > 6 ? 1 : 0),
    head = (done, title, text) =>
      `<div class="box"><h2>${title}</h2><p class="lead">${text}</p><div class="line" role="img" aria-label="7 darsdan ${done.length} tasi tugadi"><i style="width:${(done.length / 7) * 100}%"></i></div></div>`;
  app.className = '';
  app.innerHTML = `<section class="page"><h1>Darslar</h1>
 <div class="seg">${['Alifbo', 'Harakatlar', 'Iboralar'].map((x, n) => `<button id="p${n}" aria-pressed="${n === p}">${x}</button>`).join('')}</div>
 ${
   p === 0
     ? head(L, '28 ta harf', "Harfni tinglaysiz, ustidan yozasiz va mashq qilasiz. Arabcha o'ngdan chapga yoziladi.") +
       arches('m', L, letterText, letterNames) +
       (L.length < 7 ? '<button class="link" id="plc">Harflarni bilaman, tekshirib ko\'ring</button>' : '')
     : p === 1
       ? head(
           H,
           'Ba, bi, bu',
           L.length > 6
             ? "Harflarni qisqa unlilar bilan o'qiysiz."
             : "Harflarni qisqa unlilar bilan o'qiysiz. Avval alifboni tugatsangiz, oson bo'ladi.",
         ) + arches('h', H, sylText, sylNames)
       : `<div class="box"><h2>Kundalik iboralar</h2><p class="lead">Salomlashish va uydagi oddiy gaplar. Harflar bilan yonma-yon tinglang, quloq o'rgansin.</p></div><button class="go wide" id="ph">6 ta iborani boshlash</button><button class="alt wide" id="pq">Mashq qilish</button>`
 }
 <h2 style="margin-top:14px">Keyingi bosqichlar</h2><p class="lead">Ustida ishlayapmiz, tayyor bo'lsa shu yerda ochiladi.</p><ol class="road">${ROAD.map((x) => `<li>${ico('lock')}<span><b>${x[0]}</b><small>${x[1]}</small></span></li>`).join('')}</ol></section>`;
  [0, 1, 2].forEach((n) =>
    on('p' + n, () => {
      part = n;
      buzz('tap');
      map();
    }),
  );
  bindLessons('let', 'har');
  on('plc', () => go('place'));
  on('ph', () => go('adult'));
  on('pq', () => go('quiz'));
}
function kmap() {
  app.className = 'kid';
  app.innerHTML = `<section class="page"><h1>Bolajon</h1><p class="lead">Telefon sizda tursin, bola ekranga emas, sizga qarasin. Kuniga bir-ikki harf yetadi.</p>
 <div class="boards"><button id="bp"><span class="pics">${['alif', 'fa', 'zay', 'lam'].map(art).join('')}</span><b>Hayvonlar va buyumlar</b><small>28 ta rasm. Bosing, o'zi aytadi</small></button>
 <button id="bl"><span class="pics" lang="ar">ا ب ت</span><b>Harflar taxtasi</b><small>28 ta harf</small></button>
 <button id="ph"><span class="pics">${pic('halib')}${pic('kura')}</span><b>So'zlar</b><small>5 ta buyum bilan o'yin</small></button></div>
 <h2 style="margin-top:10px">Harf va rasm</h2>${arches('m', doneL('kd'), letterText, letterNames)}
 <h2 style="margin-top:10px">Ba, bi, bu qo'shig'i</h2>${arches('h', doneL('kh'), sylText, sylNames)}</section>`;
  bindLessons('klet', 'khar');
  on('bp', () => go('bpic'));
  on('bl', () => go('blet'));
  on('ph', () => go('kid'));
}
