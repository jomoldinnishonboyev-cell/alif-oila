// Kirish (bismillah), chiqish (alhamdulillah), taklif sahifasi va birinchi tanishuv.
const gate = (sky, sheet, cls = '') => {
  const part = skyOf();
  app.className = `gate t-${part} ${cls}`;
  app.style.setProperty('--sky', SKY[part].a);
  app.innerHTML = `<section class="sky">${scene(part, cls ? 0.62 : 1)}${sky}</section><section class="sheet">${sheet}</section>`;
};
function bism() {
  gate(
    `<p class="bsm" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>`,
    `<p>Mehribon va rahmli Allohning nomi bilan boshlayman</p><button class="go wide" id="bs">Bismillah</button><button class="link" id="skip">Tinglamasdan kirish</button>${NOTE}`,
  );
  on('bs', (e) => {
    const b = e.currentTarget;
    buzz('tap');
    b.disabled = true;
    b.textContent = 'Birga ayting';
    document.getElementById('skip').textContent = 'Ilovaga kirish';
    play('bismillah');
    player.onended = () => {
      timer = setTimeout(() => {
        if (view === 'bism') enter();
      }, 500);
    };
  });
  on('skip', enter);
}
// Bismillahdan keyin: yangi odamga tanishuv, eskisiga bosh sahifa.
// Saqlangan natija 4 soniyada kelmasa, kutilmaydi: u kelganda sahifa o'zi yangilanadi.
async function enter() {
  const from = view;
  if (waiting() || !cloudDone) {
    const b = document.getElementById('skip');
    if (b) b.disabled = true;
    tell('Bir soniya...');
    await Promise.race([Promise.all([waiting() && settled, cloud]), new Promise((ok) => setTimeout(ok, 4000))]);
    if (view !== from) return;
  }
  const known =
    store.pref || waiting() || Object.keys(store.k || {}).length || Object.values(store.log || {}).some((x) => x.n);
  go(known || invite ? 'home' : 'hi');
}
let hi = { step: 0 };
function welcome() {
  const S = [
    {
      title: "Kim o'rganadi?",
      key: 'who',
      list: [
        ['men', 'person', "O'zim", 'Noldan, harflardan boshlab'],
        ['birga', 'both', 'Oilamiz bilan', 'Kattalar ham, bolalar ham'],
        ['bola', 'baby', 'Bolam bilan', "Men ko'rsataman, bolam tinglaydi"],
      ],
    },
    {
      title: 'Arab harflarini bilasizmi?',
      key: 'level',
      list: [
        ['0', 'sprout', "Yo'q, noldan boshlayman", 'Birinchi dars: alif va ba'],
        ['1', 'muscle', 'Ha, bilaman', "10 ta harfda tekshiramiz, keyin harakatlarga o'tasiz"],
      ],
    },
    {
      title: 'Kuniga qancha vaqt ajratasiz?',
      key: 'goal',
      list: [
        [5, 'cup', '5 daqiqa', 'Har kunga yetadigan odat'],
        [10, 'fire', '10 daqiqa', 'Dars va bitta mashq'],
        [15, 'trophy', '15 daqiqa', "Tezroq o'rganish uchun"],
      ],
    },
  ];
  const s = S[hi.step];
  gate(
    hi.step ? '' : `<h1>Alifdan Qur'ongacha</h1>`,
    `<div class="dots" role="img" aria-label="${hi.step + 1} / 3">${S.map((_, n) => `<i class="${n === hi.step ? 'f' : ''}"></i>`).join('')}</div><h1>${s.title}</h1><div class="pick">${s.list.map((x, n) => `<button class="item" id="c${n}">${emo(x[1])}<span><b>${x[2]}</b><small>${x[3]}</small></span></button>`).join('')}</div>`,
    'short',
  );
  s.list.forEach((x, n) =>
    on('c' + n, () => {
      buzz('tap');
      hi[s.key] = x[0];
      // Faqat bola bilan o'rganadigan ota-onadan harf bilishi so'ralmaydi.
      hi.step += hi.step === 0 && x[0] === 'bola' ? 2 : 1;
      if (hi.step < 3) return welcome();
      setPref({ who: hi.who, goal: hi.goal });
      const to = hi.level === '1' ? 'place' : hi.who === 'bola' ? 'kmap' : 'home';
      hi = { step: 0 };
      go(to);
    }),
  );
}
const gotToday = (L) =>
  L ? L.got.filter((x) => ITEMS.includes(x)).map((x) => ({ x, k: x.slice(2), w: byKey(x.slice(2)) })) : [];
function bye() {
  const L = store.last?.d === dayNo() ? store.last : null,
    got = gotToday(L);
  gate(
    `<p class="bsm" lang="ar">الْحَمْدُ لِلَّهِ</p>`,
    `<h1>${got.length ? `Bugun ${got.length} ta yangi bilim oldingiz` : L ? 'Bugun bilimingizni mustahkamladingiz' : "Allohga hamd bo'lsin"}</h1>
 ${got.length ? `<p>${got.map((g) => (g.x[0] === 'h' ? [0, 1, 2].map((n) => lat(g.w, n)).join('-') : `${g.w.name} harfi va ${WORD[g.k].read} (${WORD[g.k].uz.toLowerCase()})`)).join(', ')}</p>` : L ? '' : '<p>Bugungi dars hali turibdi. Vaqt topsangiz, 5 daqiqa kifoya.</p>'}
 <p><span lang="ar" style="font-size:24px;font-weight:700">رَبِّ زِدْنِي عِلْمًا</span><br><small class="lead">Rabbim, ilmimni ziyoda qil (Toha, 114)</small></p>
 <div class="row"><button class="alt" id="back">Qolish</button><button class="go" id="end">Alhamdulillah</button></div>${NOTE}`,
  );
  on('back', () => go('home'));
  on('end', (e) => {
    buzz('success');
    e.currentTarget.disabled = true;
    play('hamd');
    let done = 0;
    const shut = () => {
      if (view !== 'bye' || done++) return;
      if (tg?.initData) tg.close();
      else tell('Endi ilovani yopishingiz mumkin. Ertagacha!');
    };
    player.onended = () => (timer = setTimeout(shut, 400));
    timer2 = setTimeout(shut, 3500);
  });
}
