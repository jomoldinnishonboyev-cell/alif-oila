function kletter() {
  const L = lets(les),
    w = L[i],
    k = w.id.slice(2),
    x = WORD[k],
    last = i === 3;
  preload(L.flatMap((q) => [q.id, WORD[key(q)].id]));
  app.className = 'kid';
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Darslar</button><span>${les + 1}-dars, ${i + 1} / 4</span></nav>
 <section class="stage"><p>Harfni yoki rasmni bosing, o'zi aytadi.</p>
 <div class="two"><button class="say" id="tl"><span lang="ar">${w.ch}</span><b>${w.name}</b></button><button class="say" id="tp">${art(k)}<b>${x.uz}</b></button></div>
 <p class="wn" lang="ar">${x.ar}</p><p>o'qilishi: ${x.read}</p>
 <div class="row" style="margin-top:0"><button class="go" id="both">Harf va rasm birga</button></div>
 <div class="game"><b>Birga o'ynang</b>${PLAY[i]}</div>
 <p class="note" id="note" role="status"></p>
 <div class="row"><button class="alt" id="prev" ${i ? '' : 'disabled style="visibility:hidden"'}>Oldingi</button><button class="go" id="next">${last ? 'Tugatish' : 'Keyingi'}</button></div></section>`;
  const $ = (q) => document.getElementById(q);
  on('back', up);
  on('tl', () => say($('tl'), w.id));
  on('tp', () => say($('tp'), x.id));
  on('both', () => say($('tl'), w.id, () => say($('tp'), x.id)));
  on('prev', () => {
    if (i) {
      stop();
      i--;
      kletter();
    }
  });
  on('next', () => {
    stop();
    if (!last) {
      i++;
      kletter();
      scrollTo(0, 0);
    } else {
      mark('kd');
      go('kmap');
    }
  });
}
function board() {
  const pics = view === 'bpic';
  app.className = 'kid';
  preload(LET.map((w) => (pics ? WORD[key(w)].id : w.id)));
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Orqaga</button></nav><section class="map"><div class="cap" id="cap" role="status"><h1>${pics ? 'Rasmni bosing' : 'Harfni bosing'}</h1></div>
 <div class="grid">${LET.map((w, n) => {
   const k = w.id.slice(2);
   return `<button class="say" id="b${n}" aria-label="${pics ? WORD[k].uz : w.name}">${pics ? art(k) : `<span lang="ar">${w.ch}</span>`}</button>`;
 }).join('')}</div><p class="note" id="note" role="status"></p></section>`;
  on('back', up);
  LET.forEach((w, n) =>
    on('b' + n, (e) => {
      const x = WORD[w.id.slice(2)];
      say(e.currentTarget, pics ? x.id : w.id);
      document.getElementById('cap').innerHTML = pics
        ? `<span lang="ar">${x.ar}</span><span><b>${x.uz}</b><br>${x.read}</span>`
        : `<span lang="ar">${w.ch}</span><b>${w.name}</b>`;
    }),
  );
}
function letter() {
  const kid = view === 'klet',
    L = lets(les),
    w = L[i],
    last = i === 3,
    two = ONLY2.includes(w.ch);
  preload(L.map((q) => q.id));
  app.className = kid ? 'kid' : 'adult';
  const forms = two
    ? [
        ['Alohida', w.ch],
        ['Oxirida', Z + w.ch],
      ]
    : [
        ['Alohida', w.ch],
        ['Boshida', w.ch + Z],
        ["O'rtada", Z + w.ch + Z],
        ['Oxirida', Z + w.ch],
      ];
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Darslar</button><span>${les + 1}-dars, ${i + 1} / 4</span></nav>
 <section class="stage"><div class="pad"><span lang="ar">${w.ch}</span>${kid ? '' : '<canvas id="cv" aria-label="Harf ustidan barmoq bilan yozish maydoni"></canvas>'}</div>
 ${kid ? '' : '<button class="wipe" id="wipe">Ustidan yozing. Tozalash</button>'}
 <p class="read"><b style="font-size:26px">${w.name}</b>${kid ? '' : `<br>${w.how}`}</p>
 <div class="row" style="margin-top:0"><button class="go" id="play">Eshitish</button><button class="alt" id="thrice">3 marta eshitish</button></div>
 ${kid ? `<div class="game"><b>Birga o'ynang</b>${PLAY[i]}</div>` : `<div class="forms ${two ? 'two' : ''}">${forms.map((f) => `<div><span lang="ar">${f[1]}</span>${f[0]}</div>`).join('')}</div>${two ? "<p>Bu harf o'zidan keyingi harfga ulanmaydi.</p>" : ''}`}
 <p class="note" id="note" role="status"></p>
 <div class="row"><button class="alt" id="prev" ${i ? '' : 'disabled style="visibility:hidden"'}>Oldingi</button><button class="go" id="next">${last ? (kid ? 'Tugatish' : 'Mashqni boshlash') : 'Keyingi'}</button></div></section>`;
  if (!kid) draw();
  on('back', up);
  on('play', () => play(w.id));
  on('thrice', () => play(w.id, 3));
  on('prev', () => {
    if (i) {
      stop();
      i--;
      letter();
    }
  });
  on('next', () => {
    stop();
    if (!last) {
      i++;
      letter();
      scrollTo(0, 0);
    } else if (kid) {
      mark('kd');
      go('kmap');
    } else go('lquiz');
  });
}
function draw() {
  const c = document.getElementById('cv'),
    x = c.getContext('2d'),
    q = devicePixelRatio || 1,
    b = c.getBoundingClientRect();
  c.width = b.width * q;
  c.height = b.height * q;
  x.scale(q, q);
  x.lineWidth = 13;
  x.lineCap = x.lineJoin = 'round';
  x.strokeStyle = x.fillStyle = '#e23d3d';
  let on1 = false;
  const at = (e) => {
    const r = c.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  c.onpointerdown = (e) => {
    on1 = true;
    try {
      c.setPointerCapture(e.pointerId);
    } catch {}
    const p = at(e);
    x.beginPath();
    x.arc(...p, 6.5, 0, 7);
    x.fill();
    x.beginPath();
    x.moveTo(...p);
  };
  c.onpointermove = (e) => {
    if (on1) {
      x.lineTo(...at(e));
      x.stroke();
    }
  };
  c.onpointerup = c.onpointercancel = () => (on1 = false);
  on('wipe', () => x.clearRect(0, 0, b.width, b.height));
}
// Mashq: shu darsning 4 harfi va avvalgi darslardan 4 tagacha takror.
function lquiz() {
  app.className = 'adult';
  if (!lq) {
    const old = shuffle(LET.slice(0, les * 4)).slice(0, 4),
      now = lets(les);
    lq = { q: shuffle([...now, ...(old.length ? old : now)]), n: 0, score: 0 };
  }
  if (lq.n === lq.q.length) {
    const ok = lq.score >= 6;
    if (ok) mark('ld');
    app.innerHTML = `<section class="stage" style="justify-content:center"><h1>${lq.score} / 8 to'g'ri</h1><p>${ok ? (les < 6 ? "Dars tugadi. Keyingi 4 ta harfga o'tishingiz mumkin." : "28 ta harfning hammasini o'tdingiz. Keyingi bosqich: harakatlar.") : "Darsni tugatish uchun 6 ta to'g'ri javob kerak. Harflarni yana bir marta tinglab ko'ring."}</p>
  <div class="row" style="margin-top:12px"><button class="alt" id="back">Darslar</button><button class="go" id="again">${ok ? 'Yana mashq qilish' : 'Harflarni takrorlash'}</button></div></section>`;
    on('back', () => go('map'));
    on('again', () => go(ok ? 'lquiz' : 'let'));
    return;
  }
  preload(lq.q.map((q) => q.id));
  const w = lq.q[lq.n],
    pool = LET.slice(0, les * 4 + 4),
    near = pool.filter((x) => x !== w),
    opts = shuffle([w, ...shuffle(near).slice(0, 3)]);
  let first = true;
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Darslar</button><span>${lq.n + 1} / 8</span></nav>
 <section class="stage"><h1>Qaysi harf?</h1><p>Tinglang va harfni tanlang.</p><button class="go" id="play" style="width:100%;padding:18px;margin:14px 0">Eshitish</button>
 <div class="opts big">${opts.map((o, k) => `<button id="o${k}" lang="ar">${o.ch}</button>`).join('')}</div><p class="note" id="note" role="status"></p></section>`;
  on('back', () => go('map'));
  on('play', () => play(w.id));
  opts.forEach((o, k) =>
    on('o' + k, (e) => {
      const b = e.currentTarget,
        n = document.getElementById('note');
      if (o !== w) {
        first = false;
        b.className = 'no';
        b.disabled = true;
        n.textContent = `Bu ${o.name}. Yana eshitib ko'ring.`;
        return;
      }
      if (first) lq.score++;
      b.className = 'ok';
      document.querySelectorAll('.opts button').forEach((x) => (x.disabled = true));
      n.textContent = `To'g'ri: ${w.name}`;
      stop();
      timer = setTimeout(() => {
        lq.n++;
        lquiz();
      }, 1200);
    }),
  );
  play(w.id);
}
