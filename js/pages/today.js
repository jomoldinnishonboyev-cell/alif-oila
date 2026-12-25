// Bugungi dars: 2 tagacha yangi narsa va vaqti kelgan takrorlar, har biri bitta karta. Chala qolsa, shu kartadan davom etadi.
let ses = null,
  free_ = false; // free_: keyingi kartaga o'tsa bo'ladi
const sounds = ({ t, x, v }) => {
  const k = x.slice(2),
    w = byKey(k);
  return t === 'har'
    ? [`v_${k}_all`, ...[0, 1, 2].map((n) => vid(w, n))]
    : t === 'read'
      ? [vid(w, v)]
      : t === 'pic' || t === 'match'
        ? [WORD[k].id]
        : [w.id];
};
function feed() {
  if (!ses && waiting()) {
    app.className = 'work';
    app.innerHTML = `<section class="stage mid"><h1>Natijalaringiz olinmoqda</h1><p>Bir soniya kuting.</p></section>`;
    settled.then(() => {
      if (view === 'feed' && !ses) show();
    });
    return;
  }
  if (!ses) ses = store.ses?.d === dayNo() && store.ses.n < store.ses.c.length ? store.ses : (store.ses = build());
  if (ses.n >= ses.c.length) return finish();
  preload(ses.c.slice(ses.n, ses.n + 3).flatMap(sounds));
  const { t, x, rev } = ses.c[ses.n],
    k = x.slice(2),
    w = byKey(k),
    wd = WORD[k],
    v = ses.c[ses.n].v;
  app.className = 'work';
  // free: javobsiz ham o'tsa bo'ladigan karta. sound: Eshitish tugmasi. auto: ochilganda o'zi aytadi.
  let body = '',
    free = false,
    opts = null,
    sound = null,
    auto = false;
  const hint = `<p>${rev ? 'Esingizdami?' : 'Endi toping'}</p>`;
  if (t === 'let') {
    free = auto = true;
    sound = w.id;
    body = `<p>Yangi harf</p><button class="say arch" id="tp" aria-label="${w.name}, eshitish">${NICHE}${arabic(w.ch)}</button><h1>${w.name}</h1><p>${w.how}</p>`;
  }
  if (t === 'pic') {
    free = auto = true;
    sound = wd.id;
    body = `<p>${w.name} harfi bilan boshlanadi</p><button class="say face" id="tp" aria-label="${wd.uz}, eshitish">${art(k)}</button><p class="wn" lang="ar">${wd.ar}</p><h1>${wd.uz}</h1><p>o'qilishi: ${wd.read}</p>`;
  }
  if (t === 'har') {
    free = true;
    sound = `v_${k}_all`;
    body = `<p>Yangi bo'g'inlar</p><h1>${w.name}</h1><p>Har birini bosib tinglang</p>${trio(w)}`;
  }
  const near = shuffle(
    LET.filter((q) => q !== w && (mem()[q.id] || Math.abs(LET.indexOf(q) - LET.indexOf(w)) < 4)),
  ).slice(0, 3);
  const four = () => shuffle([w, ...near]).map((q) => ({ ok: q === w, h: arabic(q.ch) }));
  if (t === 'hear') {
    auto = true;
    sound = w.id;
    opts = four();
    body = `${hint}<h1>Qaysi harfni eshitdingiz?</h1><button class="ear" id="play" aria-label="Eshitish">${ico('sound')}</button>`;
  }
  if (t === 'match') {
    sound = wd.id;
    opts = four();
    body = `${hint}<h1>${wd.uz} arabcha qaysi harfdan boshlanadi?</h1><button class="say face small" id="tp" aria-label="${wd.uz}, eshitish">${art(k)}</button>`;
  }
  if (t === 'read') {
    sound = vid(w, v);
    opts = [0, 1, 2].map((n) => ({ ok: n === v, h: lat(w, n) }));
    body = `${hint}<h1>Qanday o'qiladi?</h1><div class="ask">${NICHE}${arabic(syl(w, v))}</div>`;
  }
  app.innerHTML = `${bar('', ses.n + 1, ses.c.length)}<section class="stage card">${body}
 ${t === 'hear' || t === 'read' ? '' : `<button class="soft" id="play">${ico('sound')}Eshitish</button>`}
 ${opts ? optsHtml(opts, t === 'read' ? 'lat' : 'big') : ''}${NOTE}<div class="row"><button class="go" id="next" ${free ? '' : 'disabled hidden'}>${ses.n === ses.c.length - 1 ? 'Yakunlash' : 'Keyingi'}</button></div></section>`;
  if (!ses.n && free) tell("Yuqoriga sursangiz ham keyingisiga o'tadi");
  free_ = free;
  const tp = document.getElementById('tp'),
    pl = () => (tp ? say(tp, sound) : play(sound));
  on('back', () => go('home'));
  on('play', pl);
  on('tp', pl);
  if (t === 'har') bindTrio(w);
  on('next', advance);
  if (opts)
    choose(
      opts,
      (first) => {
        tell(first ? "To'g'ri, barakalla!" : "To'g'ri. Bu ertaga yana so'raladi.");
        if (ses.rev.includes(x)) grade(x, first);
        save();
        if (t !== 'hear') play(sound);
        free_ = true;
        const nx = document.getElementById('next');
        nx.disabled = nx.hidden = false;
        nx.focus({ preventScroll: true });
      },
      () => tell('Bu emas, yana bir urining.'),
    );
  if (auto) pl();
}
function advance() {
  if (!ses || !free_) return;
  stop();
  const c = ses.c[ses.n],
    later = ses.c.slice(ses.n + 1).some((q) => q.x === c.x);
  if (ses.fresh.includes(c.x) && !later) grade(c.x, true);
  free_ = false;
  ses.n++;
  save();
  scrollTo(0, 0);
  show();
}
let ty = null;
addEventListener(
  'touchstart',
  (e) => {
    ty =
      view === 'feed' && scrollY + innerHeight >= document.documentElement.scrollHeight - 4
        ? e.touches[0].clientY
        : null;
  },
  { passive: true },
);
addEventListener(
  'touchend',
  (e) => {
    if (ty !== null && view === 'feed' && ty - e.changedTouches[0].clientY > 70) advance();
    ty = null;
  },
  { passive: true },
);
function finish() {
  const t = dayNo(),
    old = store.last?.d === t ? store.last : null,
    min = Math.max(1, Math.round((today().s - ses.s0) / 60));
  store.last = {
    d: t,
    got: [...new Set([...(old?.got || []), ...ses.fresh])],
    rev: (old?.rev || 0) + ses.rev.length,
    from: old ? old.from : ses.from,
    min: (old?.min || 0) + min,
  };
  today().f = 1;
  const n = ses.fresh.length + ses.rev.length;
  ses = null;
  delete store.ses;
  learn(n);
  view = 'fin';
  show();
}
function result() {
  const L = store.last,
    p = pct(),
    got = gotToday(L),
    run = streak(),
    three = (g, f) => [0, 1, 2].map((n) => f(g.w, n));
  const names = got.map((g) =>
    g.x[0] === 'h'
      ? three(g, lat).join('-')
      : `${g.w.name} (${g.w.ch}), ${WORD[g.k].read}: ${WORD[g.k].uz.toLowerCase()}`,
  );
  const text = `Bugun arab tilidan shuni oldim, alhamdulillah:\n${names.length ? names.join('\n') : `${L.rev} ta harf va bo'g'inni takrorladim`}\nFotihadagi harflarning ${p} foizini taniyman.`;
  const chip = (id, face, b) => `<button class="say" id="${id}">${face}<b>${b}</b></button>`;
  app.className = '';
  app.innerHTML = `<header class="hero t-${skyOf()}">${scene()}<div class="done"><p class="bsm" lang="ar">الْحَمْدُ لِلَّهِ</p></div></header><section class="page sheet"><h1>Bugun shuni oldim</h1>
 ${got.length ? `<div class="got">${got.map((g, n) => (g.x[0] === 'h' ? chip('g' + n, arabic(three(g, syl).join(' ')), three(g, lat).join(', ')) : chip('g' + n, arabic(g.w.ch), g.w.name) + chip('p' + n, art(g.k), `${WORD[g.k].read}: ${WORD[g.k].uz.toLowerCase()}`))).join('')}</div>` : ''}
 <div class="stats">${statTile('clock', L.min, 'daqiqa')}${statTile('spark', L.rev, 'ta takror')}${statTile('fire', run, 'kun ketma-ket')}</div>
 <div class="box"><b>Fotihadagi harflarning ${p} foizini taniysiz</b>${p > L.from ? `<p class="lead">Bugun ${L.from} foizdan ${p} foizga o'sdi</p>` : ''}<div class="line"><i style="width:${p}%"></i></div></div>
 <div class="box"><b>Shu hafta</b>${weekRow()}</div>
 <a class="go wide" id="share" href="${share1(text)}">${ico('send')}Oilaga yuborish</a>
 <button class="alt wide" id="leave">Alhamdulillah, chiqish</button>
 <div class="two2"><button class="link" id="more">Yana bir dars olish</button><button class="link" id="back">Bosh sahifa</button></div>${NOTE}</section>`;
  preload(got.flatMap((g) => (g.x[0] === 'h' ? [`v_${g.k}_all`] : [g.w.id, WORD[g.k].id])));
  got.forEach((g, n) => {
    on('g' + n, (e) => say(e.currentTarget, g.x[0] === 'h' ? `v_${g.k}_all` : g.w.id));
    on('p' + n, (e) => say(e.currentTarget, WORD[g.k].id));
  });
  on('back', () => go('home'));
  on('more', () => go('feed'));
  on('leave', () => go('bye'));
  on('share', openLink);
}
