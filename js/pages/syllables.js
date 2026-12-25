// Harakatlar: har bir harf a, i, u bilan. Kattalar (har) va bolajon (khar) uchun.
const voices = (w) => ['all', 'a', 'i', 'u'].map((v) => `v_${key(w)}_${v}`);
const KPLAY = [
  "Bolani tizzangizga o'tqazing. Har bo'g'inda bir marta ohista sakrating.",
  "Uch marta qarsak chaling: har bo'g'inga bittadan. Keyin bolaning qo'lini ushlab takrorlang.",
  "Bo'g'inlarni avval shivirlab, keyin odatdagi ovozda ayting. Bola qaysi biriga kulishini kuzating.",
  'Bolaga yuzma-yuz ayting va javob kutib turing. U nima desa ham, quvonib qaytaring.',
];
const harTip = (k) =>
  k === 'alif'
    ? 'Harakat olgan alif aslida hamza (ء) deb ataladi. Kasrada hamza alif ostiga tushadi.'
    : k === 'ayn'
      ? "' belgisi ayn tovushini bildiradi: tomoq o'rtasidan, qoriga taqlid qilib ayting."
      : k === 'ra'
        ? "Fatha va dammada “r” yo'g'on, kasrada ingichka aytiladi."
        : HEAVY.includes(k)
          ? "Bu harf yo'g'on: fatha bilan “a” tovushi “o”ga yaqin eshitiladi."
          : '';
// Uchta bo'g'in tugmasi: bosilsa o'zi aytadi.
const trio = (w) =>
  `<div class="tri">${VOW.map((v, n) => `<button id="v${n}">${arabic(syl(w, n))}<span class="rd">${lat(w, n)}</span><small>${v[2]}</small></button>`).join('')}</div>`;
const bindTrio = (w) => VOW.forEach((v, n) => on('v' + n, () => play(vid(w, n))));
function har() {
  const kid = view === 'khar',
    L = lets(les),
    w = L[i],
    k = key(w),
    tip = harTip(k);
  preload(voices(w));
  if (i < 3) preload(voices(L[i + 1]));
  app.className = kid ? 'kid' : 'work';
  const box = kid
    ? `<div class="game"><b>Birga o'ynang</b>${KPLAY[i]}</div>`
    : les === 0 && i === 0
      ? `<div class="game"><b>Uchta belgi, uchta unli</b>Fatha harf ustidagi qiya chiziq: “a”. Kasra harf ostidagi qiya chiziq: “i”. Damma harf ustidagi kichik vov: “u”. Unli qisqa aytiladi.<br>${tip}</div>`
      : tip
        ? `<div class="game">${tip}</div>`
        : '';
  app.innerHTML = `${lessonBar()}<section class="stage"><h1>${w.name}</h1><p>${kid ? `Qo'shiqdek ayting: ${[0, 1, 2].map((v) => lat(w, v)).join(', ')}` : "Har birini bosib tinglang va qaytaring. Qori harf nomini, belgi nomini, keyin bo'g'inni aytadi."}</p>
 ${trio(w)}${hearBtns('Hammasi')}${box}${NOTE}${steps(i < 3 ? 'Keyingi' : kid ? 'Tugatish' : 'Mashqni boshlash')}</section>`;
  bindTrio(w);
  on('play', () => play(`v_${k}_all`));
  on('thrice', () => play(`v_${k}_all`, 3));
  pager(har, 4, () => {
    if (!kid) return go('hquiz');
    mark('kh');
    go('kmap');
  });
}
