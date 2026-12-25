const voices = (w) => ['all', 'a', 'i', 'u'].map((v) => `v_${key(w)}_${v}`);
function har() {
  const kid = view === 'khar',
    L = lets(les),
    w = L[i],
    last = i === 3,
    k = key(w);
  preload(voices(w));
  if (!last) preload(voices(L[i + 1]));
  app.className = kid ? 'kid' : 'adult';
  const tip =
    k === 'alif'
      ? 'Harakat olgan alif aslida hamza (ء) deb ataladi. Kasrada hamza alif ostiga tushadi.'
      : k === 'ayn'
        ? "' belgisi ayn tovushini bildiradi: tomoq o'rtasidan, qoriga taqlid qilib ayting."
        : k === 'ra'
          ? "Fatha va dammada “r” yo'g'on, kasrada ingichka aytiladi."
          : HEAVY.includes(k)
            ? "Bu harf yo'g'on: fatha bilan “a” tovushi “o”ga yaqin eshitiladi."
            : '';
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Darslar</button><span>${les + 1}-dars, ${i + 1} / 4</span></nav>
 <section class="stage"><h1>${w.name}</h1><p>${kid ? "Qo'shiqdek ayting: " + [0, 1, 2].map((v) => lat(w, v)).join(', ') + '.' : "Har birini bosib tinglang va qaytaring. Qori harf nomini, belgi nomini, keyin bo'g'inni aytadi."}</p>
 <div class="tri">${VOW.map((v, n) => `<button id="v${n}"><span lang="ar">${syl(w, n)}</span><span class="rd">${lat(w, n)}</span><small>${v[2]}</small></button>`).join('')}</div>
 <div class="row" style="margin-top:0"><button class="go" id="play">Hammasi</button><button class="alt" id="thrice">3 marta eshitish</button></div>
 ${
   kid
     ? `<div class="game"><b>Birga o'ynang</b>${["Bolani tizzangizga o'tqazing. Har bo'g'inda bir marta ohista sakrating.", "Uch marta qarsak chaling: har bo'g'inga bittadan. Keyin bolaning qo'lini ushlab takrorlang.", "Bo'g'inlarni avval shivirlab, keyin odatdagi ovozda ayting. Bola qaysi biriga kulishini kuzating.", 'Bolaga yuzma-yuz ayting va javob kutib turing. U nima desa ham, quvonib qaytaring.'][i]}</div>`
     : les === 0 && i === 0
       ? `<div class="game"><b>Uchta belgi, uchta unli</b>Fatha harf ustidagi qiya chiziq: “a”. Kasra harf ostidagi qiya chiziq: “i”. Damma harf ustidagi kichik vov: “u”. Unli qisqa aytiladi.<br>${tip}</div>`
       : tip
         ? `<div class="game">${tip}</div>`
         : ''
 }
 <p class="note" id="note" role="status"></p>
 <div class="row"><button class="alt" id="prev" ${i ? '' : 'disabled style="visibility:hidden"'}>Oldingi</button><button class="go" id="next">${last ? (kid ? 'Tugatish' : 'Mashqni boshlash') : 'Keyingi'}</button></div></section>`;
  on('back', up);
  VOW.forEach((v, n) => on('v' + n, () => play(vid(w, n))));
  on('play', () => play(`v_${k}_all`));
  on('thrice', () => play(`v_${k}_all`, 3));
  on('prev', () => {
    if (i) {
      stop();
      i--;
      har();
    }
  });
  on('next', () => {
    stop();
    if (!last) {
      i++;
      har();
      scrollTo(0, 0);
    } else if (kid) {
      mark('kh');
      go('kmap');
    } else go('hquiz');
  });
}
// 2-bosqich mashqi: toq savolda o'qiladi, juft savolda tinglab topiladi.
function hquiz() {
  app.className = 'adult';
  if (!hq) {
    const now = shuffle(lets(les)),
      old = shuffle(LET.slice(0, les * 4)).slice(0, 4);
    hq = {
      q: [...now, ...(old.length ? old : shuffle(now))].map((w, n) => ({
        w,
        v: (Math.random() * 3) | 0,
        read: n % 2 === 0,
      })),
      n: 0,
      score: 0,
    };
  }
  if (hq.n === hq.q.length) {
    const ok = hq.score >= 6;
    if (ok) mark('hd');
    app.innerHTML = `<section class="stage" style="justify-content:center"><h1>${hq.score} / 8 to'g'ri</h1><p>${ok ? (les < 6 ? "Dars tugadi. Endi keyingi 4 ta harfni harakat bilan o'qing." : "Endi har bir harfni a, i, u bilan o'qiy olasiz. Keyingi bosqich: harflarni ulash.") : "Darsni tugatish uchun 6 ta to'g'ri javob kerak. Bo'g'inlarni yana bir marta tinglang."}</p>
  <div class="row" style="margin-top:12px"><button class="alt" id="back">Darslar</button><button class="go" id="again">${ok ? 'Yana mashq qilish' : 'Darsni takrorlash'}</button></div></section>`;
    on('back', () => go('map'));
    on('again', () => go(ok ? 'hquiz' : 'har'));
    return;
  }
  const { w, v, read } = hq.q[hq.n];
  preload(hq.q.slice(hq.n, hq.n + 3).map((q) => vid(q.w, q.v)));
  let first = true;
  const other = shuffle(LET.slice(0, les * 4 + 4).filter((x) => x !== w))[0];
  const opts = read
    ? [0, 1, 2].map((n) => ({ ok: n === v, t: lat(w, n) }))
    : shuffle([0, 1, 2].map((n) => ({ ok: n === v, t: syl(w, n) })).concat({ ok: false, t: syl(other, v) }));
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Darslar</button><span>${hq.n + 1} / 8</span></nav>
 <section class="stage"><h1>${read ? "Qanday o'qiladi?" : "Qaysi bo'g'in?"}</h1>${read ? `<div class="ask" lang="ar">${syl(w, v)}</div>` : `<p>Tinglang va to'g'ri yozuvni tanlang.</p><button class="go" id="play" style="width:100%;padding:18px;margin:14px 0">Eshitish</button>`}
 <div class="opts ${read ? 'lat' : 'big'}">${opts.map((o, k) => `<button id="o${k}" ${read ? '' : 'lang="ar"'}>${o.t}</button>`).join('')}</div><p class="note" id="note" role="status"></p></section>`;
  on('back', () => go('map'));
  on('play', () => play(vid(w, v)));
  opts.forEach((o, k) =>
    on('o' + k, (e) => {
      const b = e.currentTarget,
        n = document.getElementById('note');
      if (!o.ok) {
        first = false;
        b.className = 'no';
        b.disabled = true;
        n.textContent = read ? 'Belgiga qarang: ustidami, ostidami?' : "Bu emas. Yana eshitib ko'ring.";
        return;
      }
      if (first) hq.score++;
      b.className = 'ok';
      document.querySelectorAll('.opts button').forEach((x) => (x.disabled = true));
      n.textContent = `To'g'ri: ${lat(w, v)}, ${VOW[v][2].toLowerCase()}`;
      stop();
      if (read) play(vid(w, v));
      timer2 = setTimeout(
        () => {
          hq.n++;
          hquiz();
        },
        read ? 2300 : 1300,
      );
    }),
  );
  if (!read) play(vid(w, v));
}
