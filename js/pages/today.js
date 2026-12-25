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
    app.className = 'feed';
    app.innerHTML = `<section class="stage" style="justify-content:center"><h1>Natijalaringiz olinmoqda</h1><p>Bir soniya kuting.</p></section>`;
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
  app.className = 'feed';
  let body = '',
    free = false,
    opts = null,
    sound = null,
    auto = null;
  if (t === 'let') {
    free = true;
    auto = w.id;
    body = `<p>Yangi harf</p><button class="say face" id="tp"><span lang="ar">${w.ch}</span></button><h1>${w.name}</h1><p>${w.how}</p>`;
    sound = w.id;
  }
  if (t === 'pic') {
    free = true;
    auto = sound = wd.id;
    body = `<p>${w.name} harfi bilan boshlanadi</p><button class="say face" id="tp">${art(k)}</button><p class="wn" lang="ar">${wd.ar}</p><p><b>${wd.uz}</b>, o'qilishi: ${wd.read}</p>`;
  }
  if (t === 'har') {
    free = true;
    sound = `v_${k}_all`;
    body = `<p>Yangi bo'g'inlar</p><h1>${w.name}</h1><div class="tri">${VOW.map((q, n) => `<button id="v${n}"><span lang="ar">${syl(w, n)}</span><span class="rd">${lat(w, n)}</span><small>${q[2]}</small></button>`).join('')}</div>`;
  }
  const near = shuffle(
    LET.filter((q) => q !== w && (mem()[q.id] || Math.abs(LET.indexOf(q) - LET.indexOf(w)) < 4)),
  ).slice(0, 3);
  if (t === 'hear') {
    auto = sound = w.id;
    opts = shuffle([w, ...near]).map((q) => ({ ok: q === w, h: `<span lang="ar">${q.ch}</span>` }));
    body = `<p>${rev ? 'Esingizdami?' : 'Endi toping'}</p><h1>Qaysi harfni eshitdingiz?</h1>`;
  }
  if (t === 'match') {
    sound = wd.id;
    opts = shuffle([w, ...near]).map((q) => ({ ok: q === w, h: `<span lang="ar">${q.ch}</span>` }));
    body = `<p>${rev ? 'Esingizdami?' : 'Endi toping'}</p><h1>${wd.uz} arabcha qaysi harfdan boshlanadi?</h1><button class="say face" id="tp" style="width:min(48%,24vh)">${art(k)}</button>`;
  }
  if (t === 'read') {
    sound = vid(w, v);
    opts = [0, 1, 2].map((n) => ({ ok: n === v, h: lat(w, n) }));
    body = `<p>${rev ? 'Esingizdami?' : 'Endi toping'}</p><h1>Qanday o'qiladi?</h1><div class="ask" lang="ar">${syl(w, v)}</div>`;
  }
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Chiqish</button><div class="bars" role="img" aria-label="${ses.n + 1} / ${ses.c.length}">${ses.c.map((_, n) => `<i class="${n <= ses.n ? 'f' : ''}"></i>`).join('')}</div></nav>
 <section class="stage card">${body}${t === 'read' ? '' : `<button class="alt" id="play" style="padding:0 22px;font-weight:700">Eshitish</button>`}
 ${opts ? `<div class="opts ${t === 'read' ? 'lat' : 'big'}">${opts.map((o, n) => `<button id="o${n}">${o.h}</button>`).join('')}</div>` : ''}
 <p class="note" id="note" role="status"></p><div class="row"><button class="go" id="next" ${free ? '' : 'disabled style="visibility:hidden"'}>${ses.n === ses.c.length - 1 ? 'Yakunlash' : 'Keyingi (yoki yuqoriga suring)'}</button></div></section>`;
  free_ = free;
  let first = true;
  const tp = document.getElementById('tp'),
    pl = () => (tp && (t === 'let' || t === 'pic' || t === 'match') ? say(tp, sound) : play(sound));
  on('back', () => go('home'));
  on('play', pl);
  on('tp', pl);
  VOW.forEach((q, n) => on('v' + n, () => play(vid(w, n))));
  on('next', advance);
  opts?.forEach((o, n) =>
    on('o' + n, (e) => {
      const b = e.currentTarget,
        m = document.getElementById('note');
      if (!o.ok) {
        first = false;
        b.className = 'no';
        b.disabled = true;
        buzz('error');
        m.textContent = 'Bu emas, yana bir urining.';
        return;
      }
      buzz('success');
      b.className = 'ok';
      document.querySelectorAll('.opts button').forEach((q) => (q.disabled = true));
      m.textContent = first ? "To'g'ri, barakalla!" : "To'g'ri. Bu ertaga yana so'raladi.";
      if (ses.rev.includes(x)) grade(x, first);
      save();
      if (t !== 'hear') play(sound);
      free_ = true;
      const nx = document.getElementById('next');
      nx.disabled = false;
      nx.style.visibility = '';
      nx.focus({ preventScroll: true });
    }),
  );
  if (auto) play(auto);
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
    days = finished(),
    t = dayNo(),
    mon = t - ((new Date().getDay() + 6) % 7),
    got = L.got.filter((x) => ITEMS.includes(x)).map((x) => ({ x, k: x.slice(2), w: byKey(x.slice(2)) }));
  const names = got.map((g) =>
    g.x[0] === 'h'
      ? [0, 1, 2].map((n) => lat(g.w, n)).join('-')
      : `${g.w.name} (${g.w.ch}), ${WORD[g.k].read}: ${WORD[g.k].uz.toLowerCase()}`,
  );
  const text = `Bugun arab tilidan shuni oldim, alhamdulillah:\n${names.length ? names.join('\n') : `${L.rev} ta harf va bo'g'inni takrorladim`}\nFotihadagi harflarning ${p} foizini taniyman.`;
  app.className = 'fin';
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Bosh sahifa</button></nav><section class="stage"><p class="ham" lang="ar">الْحَمْدُ لِلَّهِ</p><h1>Bugun shuni oldim</h1>
 ${got.length ? `<div class="got">${got.map((g, n) => (g.x[0] === 'h' ? `<button class="say" id="g${n}"><span lang="ar">${[0, 1, 2].map((q) => syl(g.w, q)).join(' ')}</span><b>${[0, 1, 2].map((q) => lat(g.w, q)).join(', ')}</b></button>` : `<button class="say" id="g${n}"><span lang="ar">${g.w.ch}</span><b>${g.w.name}</b></button><button class="say" id="p${n}">${art(g.k)}<b>${WORD[g.k].read}: ${WORD[g.k].uz.toLowerCase()}</b></button>`)).join('')}</div>` : ''}
 <p>${L.rev ? `${L.rev} ta eski bilim takrorlandi. ` : ''}Sarflangan vaqt: ${L.min} daqiqa.</p>
 <div class="box"><b>Fotihadagi harflarning ${p} foizini taniysiz</b>${p > L.from ? `<br>Bugun ${L.from} foizdan ${p} foizga o'sdi.` : ''}<div class="meter"><i style="width:${p}%"></i></div></div>
 <div class="box"><b>Jami ${days.length} kun ilm oldingiz</b><div class="week">${['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((d, n) => `<span class="${days.includes(mon + n) ? 'y' : ''} ${mon + n === t ? 't' : ''}"><i></i>${d}</span>`).join('')}</div></div>
 <p class="note" id="note" role="status">Bugunga yetarli. Endi shuni oilangizga aytib bering.</p>
 <div class="row"><a class="link go" id="share" href="https://t.me/share/url?url=${encodeURIComponent('https://t.me/alifoila_bot')}&text=${encodeURIComponent(text)}">Oilaga yuborish</a><button class="alt" id="leave">Alhamdulillah, chiqish</button></div>
 <button class="wipe" id="tofam">Guruhni ko'rish</button><button class="wipe" id="more">Yana bir dars olish</button></section>`;
  preload(got.flatMap((g) => (g.x[0] === 'h' ? [`v_${g.k}_all`] : [g.w.id, WORD[g.k].id])));
  got.forEach((g, n) => {
    on('g' + n, (e) => say(e.currentTarget, g.x[0] === 'h' ? `v_${g.k}_all` : g.w.id));
    on('p' + n, (e) => say(e.currentTarget, WORD[g.k].id));
  });
  on('back', () => go('home'));
  on('more', () => go('feed'));
  on('tofam', () => {
    span = 'kun';
    go('fam');
  });
  on('leave', () => go('bye'));
  on('share', (e) => {
    if (tg?.initData && tg.openTelegramLink) {
      e.preventDefault();
      tg.openTelegramLink(e.currentTarget.href);
    }
  });
}
