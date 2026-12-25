function lesson() {
  const kid = view === 'kid',
    list = kid ? KIDS : ADULTS,
    w = list[i],
    last = i === list.length - 1;
  app.className = view;
  preload(list.map((x) => x.id));
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Orqaga</button><span>${i + 1} / ${list.length}</span></nav>
 <section class="stage">${kid ? `<button class="pic say" id="tp" aria-label="${w.uz}">${pic(w.id)}</button>` : ''}
 <h2 class="ar ${kid ? '' : 'long'}" lang="ar">${w.ar}</h2><p class="read"><b>${w.uz}</b><br>o'qilishi: ${w.read}</p>
 <div class="row" style="margin-top:0"><button class="go" id="play">Eshitish</button><button class="alt" id="thrice">3 marta eshitish</button></div>
 ${kid ? `<div class="game"><b>Birga o'ynang</b>${w.game}</div>` : w.tip ? `<div class="game">${w.tip}</div>` : ''}
 <p class="note" id="note" role="status">${kid && !i ? 'Telefon sizda tursin, bola ekranga emas, buyumga qarasin.' : ''}</p>
 <div class="row"><button class="alt" id="prev" ${i ? '' : 'disabled style="visibility:hidden"'}>Oldingi</button><button class="go" id="next">${last ? (kid ? 'Tugatish' : 'Mashqni boshlash') : 'Keyingi'}</button></div></section>`;
  on('back', up);
  on('play', () => play(w.id));
  on('thrice', () => play(w.id, 3));
  on('tp', (e) => say(e.currentTarget, w.id));
  on('prev', () => {
    if (i) {
      stop();
      i--;
      lesson();
    }
  });
  on('next', () => {
    stop();
    if (!last) {
      i++;
      lesson();
      scrollTo(0, 0);
    } else if (kid) {
      go('kmap');
    } else go('quiz');
  });
}
function ask() {
  app.className = 'adult';
  if (quiz.n === quiz.q.length) {
    app.innerHTML = `<section class="stage" style="justify-content:center"><h1>${quiz.score} / 6 to'g'ri</h1><p>${quiz.score === 6 ? "Hammasi to'g'ri. Endi shu gaplarni bugun uyda bir-biringizga ayting." : "Xato bo'lganlarini yana bir marta eshitib ko'ring."}</p>
  <div class="row" style="margin-top:12px"><button class="alt" id="back">Darslar</button><button class="go" id="again">Yana mashq qilish</button></div></section>`;
    on('back', up);
    on('again', () => go('quiz'));
    return;
  }
  const w = quiz.q[quiz.n],
    opts = shuffle([w, ...shuffle(ADULTS.filter((x) => x !== w)).slice(0, 2)]);
  let first = true;
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Orqaga</button><span>${quiz.n + 1} / 6</span></nav>
 <section class="stage"><h1>Nima deyildi?</h1><p>Tinglang va ma'nosini tanlang.</p><button class="go" id="play" style="width:100%;padding:18px;margin:14px 0">Eshitish</button>
 <div class="opts">${opts.map((o, k) => `<button id="o${k}">${o.uz}</button>`).join('')}</div><p class="note" id="note" role="status"></p></section>`;
  on('back', up);
  on('play', () => play(w.id));
  opts.forEach((o, k) =>
    on('o' + k, (e) => {
      const b = e.currentTarget;
      if (o !== w) {
        first = false;
        b.className = 'no';
        b.disabled = true;
        document.getElementById('note').textContent = "Bu emas. Yana eshitib ko'ring.";
        return;
      }
      if (first) quiz.score++;
      b.className = 'ok';
      document.querySelectorAll('.opts button').forEach((x) => (x.disabled = true));
      document.getElementById('note').innerHTML = `To'g'ri: <span lang="ar">${w.ar}</span>`;
      stop();
      timer = setTimeout(() => {
        quiz.n++;
        ask();
      }, 1500);
    }),
  );
  play(w.id);
}
