// Takrorlash tizimi: nima o'rganilgan, nimani qachon takrorlash kerak, bugungi dars nimadan iborat.
const dayNo = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const GAP = [1, 2, 4, 7, 15, 30]; // pog'ona bo'yicha necha kundan keyin so'raladi
const lets = (n) => LET.slice(n * 4, n * 4 + 4);
const byKey = (k) => LET.find((w) => w.id === 'l_' + k);
const doneL = (m) => store[m] || [];
// O'rganish tartibi: avval 28 harf, keyin shu harflarning bo'g'inlari.
const ITEMS = [...LET.map((w) => w.id), ...LET.map((w) => 'h_' + key(w))];
const changed = () => {
  store.wait = (store.wait || 0) + 1;
}; // serverga yuborilmagan yangilik bor
// Bitta yozuv: b = pog'ona, d = keyingi takror kuni, r = javob berilgan vaqt, w = serverga yuborilmagan.
const put = (x, b, d, r = 0) => {
  store.k[x] = { b, d, r, w: 1 };
  changed();
};
const mem = () => {
  store.k = store.k || {};
  doneL('ld').forEach((n) =>
    lets(n).forEach((w) => {
      if (!store.k[w.id]) put(w.id, 0, 0);
    }),
  );
  doneL('hd').forEach((n) =>
    lets(n).forEach((w) => {
      const v = 'h_' + key(w);
      if (!store.k[v]) put(v, 0, 0);
    }),
  );
  return store.k;
};
const pct = () => {
  const k = mem(),
    have = new Set(LET.filter((w) => k[w.id]).map((w) => w.ch));
  return Math.round(([...FATIHA].filter((c) => have.has(c)).length / FATIHA.length) * 100);
};
const finished = () =>
  Object.keys(store.log || {})
    .filter((d) => store.log[d].f)
    .map(Number);

// Ketma-ket kunlar: bugungi dars hali olinmagan bo'lsa, kechagacha sanaladi.
const streak = () => {
  const d = new Set(finished()),
    from = dayNo() - (d.has(dayNo()) ? 0 : 1);
  let n = 0;
  while (d.has(from - n)) n++;
  return n;
};
// Butun davr: ilm, soniya va dars olingan kunlar.
const allTime = () => {
  const o = { n: 0, s: 0, d: finished().length };
  for (const l of Object.values(store.log || {})) {
    o.n += l.n;
    o.s += l.s;
  }
  return o;
};
// Harflarni biladigan odam: hamma harf tanish deb belgilanadi, takrori bir haftaga bo'linadi. Ilm balli qo'shilmaydi.
function knowLetters() {
  const k = mem(),
    t = dayNo();
  LET.forEach((w, n) => {
    if (!k[w.id] || k[w.id].b < 2) put(w.id, 2, t + 1 + (n % 7), (Date.now() / 1000) | 0);
  });
  store.ld = [0, 1, 2, 3, 4, 5, 6];
  changed();
  save();
  sync();
}

// Takror yig'ilib qolsa, yangi harf kamayadi va takror ko'payadi: [yangi, takror].
const load = (due, left) =>
  !left ? [0, Math.min(Math.max(due, 8), 12)] : due > 10 ? [0, 12] : due > 6 ? [1, 8] : [2, Math.max(due, 4)];
function build() {
  const k = mem(),
    t = dayNo(),
    known = ITEMS.filter((x) => k[x]),
    unknown = ITEMS.filter((x) => !k[x]);
  const due = shuffle(known.filter((x) => k[x].d <= t)).sort((a, b) => k[a].d - k[b].d),
    rest = shuffle(known.filter((x) => k[x].d > t));
  const [a, b] = load(due.length, unknown.length),
    fresh = unknown.slice(0, a),
    rev = [...due, ...rest].slice(0, b),
    c = [];
  const syll = (x) => x[0] === 'h',
    v = () => (Math.random() * 3) | 0;
  const teach = (x) =>
    syll(x)
      ? [
          { t: 'har', x },
          { t: 'read', x, v: v() },
        ]
      : [
          { t: 'let', x },
          { t: 'pic', x },
          { t: 'hear', x },
        ];
  const quizOf = (x) =>
    syll(x) ? { t: 'read', x, v: v(), rev: 1 } : { t: Math.random() < 0.5 ? 'hear' : 'match', x, rev: 1 };
  if (fresh[0]) c.push(...teach(fresh[0]));
  c.push(...rev.slice(0, 2).map(quizOf));
  if (fresh[1]) c.push(...teach(fresh[1]));
  c.push(...rev.slice(2).map(quizOf));
  if (fresh.length && rev.length < 2)
    c.push(...fresh.map((x) => (syll(x) ? { t: 'read', x, v: v() } : { t: 'match', x })));
  return { d: t, c, n: 0, fresh, rev, graded: [], from: pct(), s0: today().s };
}
// Birinchi tanishuvda r = 0: boshqa telefondagi haqiqiy javob undan ustun turadi.
function grade(x, ok) {
  const o = mem()[x],
    t = dayNo(),
    r = (Date.now() / 1000) | 0;
  if (!o) return put(x, 0, t + 1);
  if (ses.graded.includes(x)) return;
  ses.graded.push(x);
  if (!ok) put(x, 0, t + 1, r);
  else if (o.d <= t) {
    const b = Math.min(o.b + 1, 5);
    put(x, b, t + GAP[b], r);
  }
}
function mark(k) {
  if (!doneL(k).includes(les)) {
    store[k] = [...doneL(k), les];
    changed();
    learn(4);
  }
  save();
}
