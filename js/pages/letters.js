// Harf sahifalari: kattalar uchun yozish, bolalar uchun harf va rasm, bosilsa gapiradigan taxtalar.
// Dars ichida oldinga va orqaga yurish. draw = shu sahifa, end = oxirgi qadamdan keyin.
function pager(draw, count, end) {
  const move = (d) => {
    stop();
    i += d;
    draw();
    scrollTo(0, 0);
  };
  on('back', up);
  on('prev', () => move(-1));
  on('next', () => (i < count - 1 ? move(1) : (stop(), end())));
}
const lessonBar = () => bar('', i + 1, 4);
function letter() {
  const L = lets(les),
    w = L[i],
    two = ONLY2.includes(w.ch);
  preload(L.map((q) => q.id));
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
  app.className = 'work';
  app.innerHTML = `${lessonBar()}<section class="stage"><h1>${w.name}</h1><p>${w.how}</p>
 <div class="pad">${NICHE}${arabic(w.ch)}<canvas id="cv" aria-label="Harf ustidan barmoq bilan yozish maydoni"></canvas><button class="erase" id="wipe" aria-label="Yozganni tozalash">${ico('erase')}</button></div>
 <p>Harf ustidan barmog'ingiz bilan yozing</p>${hearBtns()}
 <div class="forms">${forms.map((f) => `<div>${arabic(f[1])}${f[0]}</div>`).join('')}</div>${two ? "<p>Bu harf o'zidan keyingi harfga ulanmaydi.</p>" : ''}
 ${NOTE}${steps(i === 3 ? 'Mashqni boshlash' : 'Keyingi')}</section>`;
  draw();
  on('play', () => play(w.id));
  on('thrice', () => play(w.id, 3));
  pager(letter, 4, () => go('lquiz'));
}
function kletter() {
  const L = lets(les),
    w = L[i],
    x = WORD[key(w)];
  preload(L.flatMap((q) => [q.id, WORD[key(q)].id]));
  app.className = 'kid';
  app.innerHTML = `${lessonBar()}<section class="stage"><p>Harfni yoki rasmni bosing, o'zi aytadi</p>
 <div class="two"><button class="say" id="tl">${arabic(w.ch)}<b>${w.name}</b></button><button class="say" id="tp">${art(key(w))}<b>${x.uz}</b></button></div>
 <p class="wn" lang="ar">${x.ar}</p><p>o'qilishi: ${x.read}</p>
 <button class="soft wide" id="both">${ico('sound')}Harf va rasm birga</button>
 <div class="game"><b>Birga o'ynang</b>${PLAY[i]}</div>${NOTE}${steps(i === 3 ? 'Tugatish' : 'Keyingi')}</section>`;
  const $ = (q) => document.getElementById(q);
  on('tl', () => say($('tl'), w.id));
  on('tp', () => say($('tp'), x.id));
  on('both', () => say($('tl'), w.id, () => say($('tp'), x.id)));
  pager(kletter, 4, () => {
    mark('kd');
    go('kmap');
  });
}
function board() {
  const pics = view === 'bpic';
  app.className = 'kid';
  preload(LET.map((w) => (pics ? WORD[key(w)].id : w.id)));
  app.innerHTML = `${bar(pics ? 'Hayvonlar va buyumlar' : 'Harflar taxtasi')}<section class="page"><div class="cap" id="cap" role="status"><h1>${pics ? 'Rasmni bosing' : 'Harfni bosing'}</h1></div>
 <div class="grid">${LET.map((w, n) => `<button class="say" id="b${n}" aria-label="${pics ? WORD[key(w)].uz : w.name}">${pics ? art(key(w)) : arabic(w.ch)}</button>`).join('')}</div>${NOTE}</section>`;
  on('back', up);
  LET.forEach((w, n) =>
    on('b' + n, (e) => {
      const x = WORD[key(w)];
      say(e.currentTarget, pics ? x.id : w.id);
      document.getElementById('cap').innerHTML = pics
        ? `${arabic(x.ar)}<span><b>${x.uz}</b><br>${x.read}</span>`
        : `${arabic(w.ch)}<h1>${w.name}</h1>`;
    }),
  );
}
function draw() {
  const c = document.getElementById('cv'),
    x = c.getContext('2d'),
    q = devicePixelRatio || 1,
    b = c.getBoundingClientRect();
  c.width = b.width * q;
  c.height = b.height * q;
  x.scale(q, q);
  x.lineWidth = 14;
  x.lineCap = x.lineJoin = 'round';
  x.strokeStyle = x.fillStyle = '#ff9a2e';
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
    x.arc(...p, 7, 0, 7);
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
