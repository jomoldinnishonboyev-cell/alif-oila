// So'zlar (bolajon) va kundalik iboralar (kattalar).
function lesson() {
  const kid = view === 'kid',
    list = kid ? KIDS : ADULTS,
    w = list[i];
  app.className = kid ? 'kid' : 'work';
  preload(list.map((x) => x.id));
  app.innerHTML = `${bar('', i + 1, list.length)}<section class="stage">${kid ? `<button class="pic say" id="tp" aria-label="${w.uz}">${pic(w.id)}</button>` : ''}
 <p class="${kid ? 'wn' : 'phrase'}" lang="ar">${w.ar}</p><h1>${w.uz}</h1><p>o'qilishi: ${w.read}</p>${hearBtns()}
 ${kid ? `<div class="game"><b>Birga o'ynang</b>${w.game}</div>` : w.tip ? `<div class="game">${w.tip}</div>` : ''}
 ${NOTE}${steps(i < list.length - 1 ? 'Keyingi' : kid ? 'Tugatish' : 'Mashqni boshlash')}</section>`;
  if (kid && !i) tell('Telefon sizda tursin, bola buyumga qarasin.');
  on('play', () => play(w.id));
  on('thrice', () => play(w.id, 3));
  on('tp', (e) => say(e.currentTarget, w.id));
  pager(lesson, list.length, () => go(kid ? 'kmap' : 'quiz'));
}
