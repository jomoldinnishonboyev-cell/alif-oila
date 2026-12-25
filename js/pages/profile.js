// Profil: jami natijalar, harflar xaritasi, haftalik davomat, kunlik maqsad, ulashish va manbalar.
const share1 = (text) =>
  `https://t.me/share/url?url=${encodeURIComponent('https://t.me/alifoila_bot')}&text=${encodeURIComponent(text)}`;
const homeScreen = () => tg?.initData && tg.isVersionAtLeast?.('8.0') && tg.checkHomeScreenStatus && tg.addToHomeScreen;
const short = (s) => (s < 3600 ? `${(s / 60) | 0} daqiqa` : `${(s / 3600) | 0} soat ${((s % 3600) / 60) | 0} daq`);
function profile() {
  const k = mem(),
    a = allTime(),
    photo = tg?.initDataUnsafe?.user?.photo_url,
    // Harf uch marta to'g'ri topilgan bo'lsa mustahkam hisoblanadi.
    level = (w) => (!k[w.id] ? 0 : k[w.id].b < 2 ? 1 : 2),
    known = LET.filter((w) => level(w)).length;
  app.className = '';
  app.innerHTML = `<section class="page"><div class="who"><i class="av">${photo ? `<img src="${esc(photo)}" alt="" referrerpolicy="no-referrer">` : esc([...myName()][0])}</i><div><h1>${esc(myName())}</h1><p class="lead">${known ? `${known} ta harfni taniysiz` : "Yo'l alifdan boshlanadi"}</p></div></div>
 <div class="stats four">${statTile('star', a.n, 'ta ilm')}${statTile('clock', short(a.s), "o'rgandingiz")}${statTile('calendar', `${a.d} kun`, 'dars oldingiz')}${statTile('fire', `${streak()} kun`, 'ketma-ket')}</div>
 <div class="box"><h2>Harflarim</h2><div class="abc">${LET.map((w, n) => `<button class="a${level(w)}" id="a${n}" lang="ar" aria-label="${w.name}">${w.ch}</button>`).join('')}</div><p class="key"><span><i></i>Hali o'tilmagan</span><span><i class="a1"></i>O'rganilyapti</span><span><i class="a2"></i>Mustahkam</span></p>${NOTE}</div>
 <div class="box"><h2>Shu hafta</h2>${weekRow()}</div>
 <div class="box"><h2>Kunlik maqsad</h2><div class="seg">${[5, 10, 15].map((n) => `<button id="g${n}" aria-pressed="${goalMin() === n}">${n} daqiqa</button>`).join('')}</div></div>
 <button class="item" id="scr" hidden>${emo('spark')}<span><b>Telefon ekraniga qo'yish</b><small>Ilova bitta bosishda ochiladi</small></span>${ico('next')}</button>
 <a class="alt wide" id="shr" href="${share1("Arab tilini noldan, alifdan boshlab o'rganyapman. Siz ham qo'shiling:")}">${ico('send')}Do'stlarga ulashish</a>
 <button class="alt wide" id="out">Alhamdulillah, chiqish</button>
 <details><summary>Ovoz va rasmlar manbasi</summary>Bismillah, harf va bo'g'inlar ovozi: Mufti Mohammed Ghiyas Mohiuddin, “Al Qaida Al Nooraniya”, Qamar Apps, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Yozuvlar bo'laklarga ajratilgan, sukunat kesilgan, ovoz balandligi tenglashtirilgan. So'z va iboralar ovozi sun'iy (ElevenLabs). Rasmlar: Fluent Emoji (Microsoft, MIT). Belgilar: Phosphor Icons (MIT).</details></section>`;
  LET.forEach((w, n) =>
    on('a' + n, () => {
      buzz('tap');
      play(w.id);
      tell(w.name);
    }),
  );
  [5, 10, 15].forEach((n) =>
    on('g' + n, () => {
      buzz('tap');
      setPref({ goal: n });
      [5, 10, 15].forEach((q) => document.getElementById('g' + q).setAttribute('aria-pressed', q === n));
    }),
  );
  on('shr', openLink);
  on('out', () => go('bye'));
  try {
    if (homeScreen())
      tg.checkHomeScreenStatus((s) => {
        const b = document.getElementById('scr');
        if (b && (s === 'missed' || s === 'unknown')) b.hidden = false;
      });
  } catch {}
  on('scr', () => tg.addToHomeScreen());
}
