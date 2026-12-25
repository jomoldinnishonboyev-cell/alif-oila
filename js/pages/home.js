function home() {
  if (invite && online()) return go('inv');
  const n = doneL('ld').length,
    k = doneL('kd').length;
  const half = store.ses?.d === dayNo() && store.ses.n > 0 ? store.ses : null,
    got = !half && store.last?.d === dayNo();
  app.className = '';
  app.innerHTML = `<header class="top"><h1>Oilaviy arab tili</h1><button class="out" id="out">Chiqish</button><p>Assalomu alaykum. ${hail()}!</p></header>
 <button class="today" id="td"><b>${got ? 'Bugungi dars olindi' : 'Bugungi dars'}</b><small>${half ? `${half.n + 1}-kartada to'xtagansiz. ${half.c.length - half.n} ta karta qoldi` : got ? "Bugun nima olganingizni ko'ring" : store.last ? `5 daqiqa. Fotihadagi harflarning ${pct()} foizi sizniki` : "5 daqiqa: 2 ta yangi harf, 2 ta yangi so'z"}</small><i>${half ? 'Davom etish' : got ? "Ko'rish" : 'Boshlash'}</i></button>${strip()}<p class="wis">“${WIS[dayNo() % 7][0]}”<small>${WIS[dayNo() % 7][1]}</small></p>
 <div class="doors"><button class="door adult" id="a"><span><b>Kattalar</b>Harfni tinglaysiz, yozasiz va mashq qilasiz.<em>${doneL('hd').length ? `Harakatlar: ${doneL('hd').length}/7 dars tugadi` : n ? `Alifbo: ${n}/7 dars tugadi` : '1-dars: ا ب ت ث'}</em></span><i>${pic('talk')}</i></button>
 <button class="door kid" id="k"><span><b>Bolajon</b>Siz eshittirasiz, bolangiz siz bilan o'ynaydi.<em>${k ? `Harflar: ${k}/7 dars` : 'Bosilsa gapiradigan harf va rasmlar'}</em></span><i>${pic('qitta')}</i></button></div>`;
  on('out', () => go('bye'));
  on('fam', () => {
    span = 'kun';
    go('fam');
  });
  on('td', () => go(got ? 'fin' : 'feed'));
  on('a', () => go('map'));
  on('k', () => go('kmap'));
}
function map() {
  const kid = view === 'kmap',
    d = doneL(kid ? 'kd' : 'ld'),
    d2 = doneL(kid ? 'kh' : 'hd'),
    cur2 = d.length > 6 ? [0, 1, 2, 3, 4, 5, 6].find((n) => !d2.includes(n)) : -1;
  let cur = [0, 1, 2, 3, 4, 5, 6].find((n) => !d.includes(n));
  app.className = kid ? 'kid' : 'adult';
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Bosh sahifa</button></nav><section class="map"><h1>${kid ? 'Bolajon' : 'Darslar'}</h1>
 <p>${kid ? 'Kuniga bir-ikki harf yetadi. Telefon sizda tursin, bola ekranga emas, sizga qarasin.' : "Arabcha o'ngdan chapga yoziladi. Kuniga bitta dars qiling, xohlasangiz takrorlang."}</p>
 ${kid ? `<h2>Bosing, o'zi aytadi</h2><button class="les wide" id="bp"><b>Hayvonlar va buyumlar</b><small>28 ta rasm, arabcha nomi bilan</small></button><button class="les wide" id="bl"><b>Harflar taxtasi</b><small>28 ta harfning hammasi</small></button>` : ''}
 <h2>${kid ? 'Harflar' : '1-bosqich. Alifbo: 28 harf'}</h2>
 ${[0, 1, 2, 3, 4, 5, 6]
   .map(
     (n) =>
       `<button class="les ${n === cur ? 'now' : ''}" id="m${n}"><b>${n + 1}-dars</b><span lang="ar">${lets(n)
         .map((x) => x.ch)
         .join(' ')}</span><small>${
         d.includes(n)
           ? 'Tugatilgan'
           : n === cur
             ? 'Shu yerdan davom eting'
             : lets(n)
                 .map((x) => x.name.split(' ')[0])
                 .join(', ')
       }</small></button>`,
   )
   .join('')}
 <h2>${kid ? "Ba, bi, bu qo'shig'i" : '2-bosqich. Harakatlar: ba, bi, bu'}</h2>${kid || d.length > 6 ? '' : "<p style='margin:0 4px 4px'>Avval alifboni tugatsangiz, bu bosqich oson bo'ladi.</p>"}
 ${[0, 1, 2, 3, 4, 5, 6]
   .map(
     (n) =>
       `<button class="les ${n === cur2 ? 'now' : ''}" id="h${n}"><b>${n + 1}-dars</b><span lang="ar">${lets(n)
         .map((x, k) => syl(x, k % 3))
         .join(' ')}</span><small>${
         d2.includes(n)
           ? 'Tugatilgan'
           : n === cur2
             ? 'Shu yerdan davom eting'
             : lets(n)
                 .map((x, k) => lat(x, k % 3))
                 .join(', ')
       }</small></button>`,
   )
   .join('')}
 <h2>${kid ? "So'zlar" : 'Kundalik iboralar'}</h2><button class="les" id="ph"><b>${kid ? "5 ta so'z: sut, to'p, mushuk, kitob, olma" : 'Salomlashish va uydagi gaplar'}</b><small>${kid ? "Buyum bilan o'yin" : "Quloq o'rgansin: harflar bilan yonma-yon tinglang"}</small></button>
 ${kid ? '' : `<h2>Keyingi bosqichlar</h2><ol class="road">${ROAD.map((x) => `<li><b>${x[0]}</b>${x[1]}</li>`).join('')}</ol><p style="margin-top:12px">Bu bo'limlar keyin qo'shiladi.</p>`}
 <p class="cred">Bismillah, harf va bo'g'inlar ovozi: Mufti Mohammed Ghiyas Mohiuddin, “Al Qaida Al Nooraniya”, Qamar Apps, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Yozuvlar bo'laklarga ajratilgan, sukunat kesilgan, ovoz balandligi tenglashtirilgan. So'z va iboralar ovozi sun'iy (ElevenLabs). Rasmlar: Fluent Emoji, Microsoft, MIT.</p></section>`;
  on('back', () => go('home'));
  for (let n = 0; n < 7; n++)
    on('m' + n, () => {
      les = n;
      go(kid ? 'klet' : 'let');
    });
  for (let n = 0; n < 7; n++)
    on('h' + n, () => {
      les = n;
      go(kid ? 'khar' : 'har');
    });
  on('bp', () => go('bpic'));
  on('bl', () => go('blet'));
  on('ph', () => go(kid ? 'kid' : 'adult'));
}
function strip() {
  if (!store.fam)
    return `<button class="fams" id="fam"><span><b>Guruh ochish</b><small>Oilangizni qo'shing va birga ilm oling</small></span></button>`;
  const L = ranks('kun'),
    k = L.findIndex((x) => x.me);
  return `<button class="fams" id="fam"><span><b>${esc(store.fam.group || 'Oilam')}, bugun</b><small>${k ? `${esc(L[0].name)} ${L[0].n} ta ilm oldi. Siz ${k + 1}‑o'rindasiz` : `Siz oldindasiz: ${L[0].n} ta ilm`}</small></span><div>${L.slice(0, 4).map(av).join('')}</div></button>`;
}
