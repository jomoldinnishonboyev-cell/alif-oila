// Hamma mashq va savollar uchun bitta tizim.
// Variantlar: opts = [{ok, h}]. right(birinchi urinishmi) va wrong(variant) chaqiriladi.
const optsHtml = (opts, cls) =>
  `<div class="opts ${cls}">${opts.map((o, n) => `<button id="o${n}">${o.h}</button>`).join('')}</div>`;
function choose(opts, right, wrong) {
  let first = true;
  opts.forEach((o, n) =>
    on('o' + n, (e) => {
      const b = e.currentTarget;
      if (!o.ok) {
        first = false;
        b.className = 'no';
        b.disabled = true;
        buzz('error');
        return wrong(o);
      }
      buzz('success');
      b.className = 'ok';
      document.querySelectorAll('.opts button').forEach((x) => (x.disabled = true));
      right(first);
    }),
  );
}
const arabic = (t) => `<span lang="ar">${t}</span>`;
const oldOnes = (now) => {
  const old = shuffle(LET.slice(0, les * 4)).slice(0, 4);
  return old.length ? old : shuffle(now);
};
// Har bir mashq: list = savollar, card = savol ko'rinishi, pass = nechta to'g'ri kerak, end = natija sahifasi.
const QUIZ = {
  lquiz: {
    pass: 6,
    list: () => shuffle([...lets(les), ...oldOnes(lets(les))]),
    card: (w) => {
      const near = LET.slice(0, les * 4 + 4).filter((x) => x !== w);
      return {
        title: 'Qaysi harf?',
        hint: 'Tinglang va harfni tanlang.',
        sound: w.id,
        cls: 'big',
        opts: shuffle([w, ...shuffle(near).slice(0, 3)]).map((x) => ({
          ok: x === w,
          h: arabic(x.ch),
          no: `Bu ${x.name}. Yana eshitib ko'ring.`,
        })),
        yes: `To'g'ri: ${w.name}`,
      };
    },
    end: (ok) => {
      if (ok) mark('ld');
      return ok
        ? {
            text:
              les < 6
                ? "Dars tugadi. Keyingi 4 ta harfga o'tishingiz mumkin."
                : "28 ta harfning hammasini o'tdingiz. Keyingi bosqich: harakatlar.",
          }
        : {
            text: "Darsni tugatish uchun 6 ta to'g'ri javob kerak. Harflarni yana bir marta tinglab ko'ring.",
            again: ['Harflarni takrorlash', 'let'],
          };
    },
  },
  // Toq savolda o'qiladi, juft savolda tinglab topiladi.
  hquiz: {
    pass: 6,
    list: () => {
      const now = shuffle(lets(les));
      return [...now, ...oldOnes(now)].map((w, n) => ({ w, v: (Math.random() * 3) | 0, read: n % 2 === 0 }));
    },
    card: ({ w, v, read }) => {
      const other = shuffle(LET.slice(0, les * 4 + 4).filter((x) => x !== w))[0],
        three = [0, 1, 2].map((n) => ({ ok: n === v, h: read ? lat(w, n) : arabic(syl(w, n)) }));
      return {
        title: read ? "Qanday o'qiladi?" : "Qaysi bo'g'in?",
        hint: read ? '' : "Tinglang va to'g'ri yozuvni tanlang.",
        face: read ? syl(w, v) : '',
        sound: vid(w, v),
        after: read,
        cls: read ? 'lat' : 'big',
        opts: read ? three : shuffle([...three, { ok: false, h: arabic(syl(other, v)) }]),
        no: read ? 'Belgiga qarang: ustidami, ostidami?' : "Bu emas. Yana eshitib ko'ring.",
        yes: `To'g'ri: ${lat(w, v)}, ${VOW[v][2].toLowerCase()}`,
      };
    },
    end: (ok) => {
      if (ok) mark('hd');
      return ok
        ? {
            text:
              les < 6
                ? "Dars tugadi. Endi keyingi 4 ta harfni harakat bilan o'qing."
                : "Endi har bir harfni a, i, u bilan o'qiy olasiz. Keyingi bosqich: harflarni ulash.",
          }
        : {
            text: "Darsni tugatish uchun 6 ta to'g'ri javob kerak. Bo'g'inlarni yana bir marta tinglang.",
            again: ['Darsni takrorlash', 'har'],
          };
    },
  },
  quiz: {
    pass: 5,
    list: () => shuffle(ADULTS),
    card: (w) => ({
      title: 'Nima deyildi?',
      hint: "Tinglang va ma'nosini tanlang.",
      sound: w.id,
      cls: 'text',
      opts: shuffle([w, ...shuffle(ADULTS.filter((x) => x !== w)).slice(0, 2)]).map((x) => ({ ok: x === w, h: x.uz })),
      yes: `To'g'ri: ${w.read}`,
    }),
    end: (ok, all) => ({
      text: all
        ? "Hammasi to'g'ri. Endi shu gaplarni bugun uyda bir-biringizga ayting."
        : "Xato bo'lganlarini yana bir marta eshitib ko'ring.",
    }),
  },
  // Harflarni biladigan odam uchun: 10 tadan 9 tasi to'g'ri bo'lsa, alifbo o'tilgan hisoblanadi.
  place: {
    pass: 9,
    list: () => shuffle(LET).slice(0, 10),
    card: (w) => ({
      title: 'Qaysi harf?',
      hint: 'Tinglang va harfni tanlang.',
      sound: w.id,
      cls: 'big',
      opts: shuffle([w, ...shuffle(LET.filter((x) => x !== w)).slice(0, 3)]).map((x) => ({
        ok: x === w,
        h: arabic(x.ch),
        no: `Bu ${x.name}.`,
      })),
      yes: `To'g'ri: ${w.name}`,
    }),
    end: (ok) => {
      if (ok) knowLetters();
      return {
        text: ok
          ? 'Harflarni yaxshi bilasiz. Darsingiz harakatlardan boshlanadi: ba, bi, bu.'
          : "Hechqisi yo'q, harflarni birga mustahkamlaymiz. Dars alifdan boshlanadi.",
        home: true,
      };
    },
  },
};
let qz = null;
function quizPage() {
  const Q = QUIZ[view],
    leave = view === 'place' ? 'home' : 'map';
  if (qz?.kind !== view) qz = { kind: view, q: Q.list(), n: 0, score: 0 };
  app.className = 'work';
  const total = qz.q.length;
  if (qz.n === total) {
    const ok = qz.score >= Q.pass,
      r = Q.end(ok, qz.score === total);
    app.innerHTML = `<section class="stage mid">${ring(qz.score / total, `<b>${qz.score}</b><small>${total} tadan</small>`, 'xl')}<h1>${ok ? 'Barakalla!' : 'Yana ozgina qoldi'}</h1><p>${r.text}</p>
 <div class="row">${r.home ? `<button class="go" id="back">Boshlash</button>` : `<button class="alt" id="again">${r.again?.[0] || 'Yana mashq qilish'}</button><button class="go" id="back">Darslarga qaytish</button>`}</div></section>`;
    const kind = view;
    on('back', () => go(leave));
    on('again', () => go(r.again?.[1] || kind));
    return;
  }
  const c = Q.card(qz.q[qz.n]);
  preload(qz.q.slice(qz.n, qz.n + 3).map((x) => (x.w ? vid(x.w, x.v) : x.id)));
  app.innerHTML = `${bar('', qz.n + 1, total)}<section class="stage"><h1>${c.title}</h1>${c.hint ? `<p>${c.hint}</p>` : ''}
 ${c.face ? `<div class="ask">${NICHE}${arabic(c.face)}</div>` : `<button class="ear" id="play" aria-label="Eshitish">${ico('sound')}</button>`}
 ${optsHtml(c.opts, c.cls)}${NOTE}</section>`;
  on('back', () => go(leave));
  on('play', () => play(c.sound));
  choose(
    c.opts,
    (first) => {
      if (first) qz.score++;
      tell(c.yes);
      stop();
      if (c.after) play(c.sound);
      timer2 = setTimeout(
        () => {
          qz.n++;
          quizPage();
        },
        c.after ? 2200 : 1200,
      );
    },
    (o) => tell(o.no || c.no || "Bu emas. Yana eshitib ko'ring."),
  );
  if (!c.after) play(c.sound);
}
