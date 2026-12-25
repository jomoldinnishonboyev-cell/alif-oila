// Umumiy ko'rinish bo'laklari: manzara, mehrob shakli, yuqori qator, pastki menyu.

// ===== Manzara: Samarqand gumbazlari. Osmon kun vaqtiga qarab o'zgaradi =====
const hourNow = () => new Date().getHours();
const skyOf = (h = hourNow()) => (h < 5 || h >= 20 ? 'tun' : h < 10 ? 'tong' : h < 17 ? 'kun' : 'kech');
const SKY = {
  tong: {
    a: '#8fd8d6',
    b: '#ffe3c4',
    far: '#8cc9c6',
    sun: '#fff3d6',
    x: 342,
    y: 138,
    dome: '#19a9a6',
    rib: '#0c8587',
    lit: '#7fe0d9',
    wall: '#f0c795',
    shade: '#d59c66',
    door: '#0d5f6b',
    tile: '#0c7f86',
  },
  kun: {
    a: '#5cc9cf',
    b: '#dff6ee',
    far: '#9adcd8',
    sun: '#fff7dc',
    x: 342,
    y: 132,
    dome: '#10a3a4',
    rib: '#087a80',
    lit: '#8ceae0',
    wall: '#f4d3a2',
    shade: '#dba970',
    door: '#0b5a68',
    tile: '#0a7c85',
  },
  kech: {
    a: '#0f6f7c',
    b: '#ffb37a',
    far: '#3f8d8e',
    sun: '#ffe0ad',
    x: 342,
    y: 168,
    dome: '#0f8f94',
    rib: '#07666f',
    lit: '#ffc896',
    wall: '#dd9c68',
    shade: '#b0703f',
    door: '#063d49',
    tile: '#075d68',
  },
  tun: {
    a: '#04222b',
    b: '#0d5560',
    far: '#0a3d47',
    sun: '#ffe9bd',
    x: 342,
    y: 128,
    dome: '#0b6d75',
    rib: '#064b54',
    lit: '#4fc3bd',
    wall: '#4d5a58',
    shade: '#33423f',
    door: '#ffb45e',
    tile: '#07454d',
  },
};
const DOME = 'M-78 0C-102-32-100-82-62-120-38-144-11-154 0-182 11-154 38-144 62-120 100-82 102-32 78 0Z';
const ARCH = (x, y, w, h) =>
  `M${x} ${y + h}V${y + h * 0.42}C${x} ${y + h * 0.2} ${x + w * 0.24} ${y + h * 0.14} ${x + w / 2} ${y}C${x + w * 0.76} ${y + h * 0.14} ${x + w} ${y + h * 0.2} ${x + w} ${y + h * 0.42}V${y + h}Z`;
// k: bino kattaligi. Ustida yozuv turadigan joylarda kichikroq chiziladi.
function scene(part = skyOf(), k = 0.72) {
  // Katta manzarada chetlari kesiladi: quyosh va oy gumbaz yonida turadi.
  const near = k === 1 ? { x: 258, y: part === 'kun' || part === 'tun' ? 68 : 128 } : {},
    c = { ...SKY[part], ...near },
    ribs = [-3, -2, -1, 0, 1, 2, 3]
      .map((k) => `M${19.5 * k} 0C${25 * k}-32 ${25 * k}-82 ${15.5 * k}-120 ${9.5 * k}-144 ${2.6 * k}-154 0-182`)
      .join(''),
    dome = (x, y, s, far) =>
      far
        ? `<g transform="translate(${x} ${y}) scale(${s})" fill="${c.far}"><path d="${DOME}"/><path d="M-66 0h132v90H-66zM-2-200h4v20h-4z"/></g>`
        : `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.500-204h5v26h-5z" fill="${c.wall}"/><circle cy="-206" r="6" fill="${c.wall}"/><path d="${DOME}" fill="${c.dome}"/><path d="M0-182C-11-154-38-144-62-120-100-82-102-32-78 0H-39C-50-32-50-82-31-120-19-144-5-154 0-182Z" fill="${c.rib}" opacity=".55"/><path d="${ribs}" fill="none" stroke="${c.rib}" stroke-width="3"/><path d="M8-160C28-142 60-126 74-88" fill="none" stroke="${c.lit}" stroke-width="7" stroke-linecap="round" opacity=".8"/>
  <path d="M-82 0H82V13H-82z" fill="${c.wall}"/><path d="M-70 13H70V92H-70z" fill="${c.wall}"/><path d="M-70 13H-28V92H-70z" fill="${c.shade}" opacity=".6"/><path d="M-70 24H70V50H-70z" fill="${c.tile}"/><path d="${[-60, -40, -20, 0, 20, 40, 60].map((k) => `M${k} 27l9 10-9 10-9-10z`).join('')}" fill="${c.lit}"/></g>`,
    minaret = (x, y, s) =>
      `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13 0-9-168H9L13 0Z" fill="${c.wall}"/><path d="M-13 0-9-168H-2L-4 0Z" fill="${c.shade}" opacity=".7"/><path d="M-10.300-120h20.600l.6 24h-21.800zM-11.700-60h23.400l.5 20h-24.400z" fill="${c.tile}"/><path d="M-15-168H15L11-180H-11Z" fill="${c.wall}"/><path d="M-9-180C-11-192-4-198 0-208 4-198 11-192 9-180Z" fill="${c.dome}"/></g>`;
  const stars =
    part === 'tun'
      ? [
          [30, 40, 1.6],
          [70, 92, 1.1],
          [118, 30, 1.3],
          [168, 66, 1],
          [214, 24, 1.7],
          [246, 96, 1.1],
          [296, 140, 1.3],
          [372, 34, 1.2],
          [18, 128, 1.2],
          [140, 118, 0.9],
          [60, 160, 1.2],
          [246, 158, 1],
        ]
          // Yozuv ustiga yulduz tushmaydi: arabchada u nuqtaga o'xshab qoladi.
          .filter(([x, y]) => (k === 1 ? y > 62 : x > 285 || y > 115))
          .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
          .join('')
      : '';
  return `<svg class="scene" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient></defs><path d="M0 0H390V300H0z" fill="url(#sky)"/><g fill="#fff">${stars}</g>
 ${part === 'tun' ? `<path d="M${c.x} ${c.y - 22}a22 22 0 1 0 20 31 18 18 0 1 1-20-31z" fill="${c.sun}"/>` : `<circle cx="${c.x}" cy="${c.y}" r="38" fill="${c.sun}" opacity=".35"/><circle cx="${c.x}" cy="${c.y}" r="24" fill="${c.sun}"/>`}
 <g transform="translate(195 300) scale(${k}) translate(-195 -300)">${dome(52, 250, 0.42, 1)}${dome(352, 256, 0.36, 1)}${minaret(292, 262, 0.92)}${dome(196, 208, 0.66)}${minaret(100, 262, 0.92)}
 <path d="M-100 262H490V300H-100z" fill="${c.wall}"/><path d="M146 232H246V300H146z" fill="${c.wall}"/><path d="M146 232h100v8H146z" fill="${c.tile}"/><path d="${ARCH(168, 246, 56, 60)}" fill="${c.door}"/><path d="${[-60, -24, 12, 48, 84, 262, 298, 334, 370, 406].map((x) => ARCH(x, 272, 26, 34)).join('')}" fill="${c.shade}"/><path d="M-100 262H146v5H-100zM246 262H490v5H246z" fill="${c.tile}"/></g></svg>`;
}

// Mehrob (o'tkir uchli peshtoq) shakli: harflar shu ichida turadi.
const NICHE = `<svg class="niche" viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true"><path d="M3 112V50C3 31 27 23 50 3 73 23 97 31 97 50V112Q97 117 92 117H8Q3 117 3 112Z" vector-effect="non-scaling-stroke"/></svg>`;

// Yuqori qator: orqaga tugmasi, yo'l chizig'i va hisob.
const bar = (title, n, of) =>
  `<nav class="bar"><button class="back" id="back" aria-label="Orqaga">${ico('left')}</button>${of ? `<div class="line" role="img" aria-label="${n} / ${of}"><i style="width:${(n / of) * 100}%"></i></div><span>${n} / ${of}</span>` : `<b>${title}</b>`}</nav>`;
const NOTE = `<p class="note" id="note" role="status"></p>`;
// Pastdagi ikki tugma: oldingi va keyingi.
const steps = (next, prev = i > 0) =>
  `<div class="row">${prev ? `<button class="alt" id="prev">Oldingi</button>` : ''}<button class="go" id="next">${next}</button></div>`;
const hearBtns = (label = 'Eshitish') =>
  `<div class="hear"><button class="play" id="play">${ico('sound')}${label}</button><button class="soft" id="thrice">${ico('repeat')}3 marta</button></div>`;
// Doira ko'rinishidagi hisob.
const ring = (part, inside, cls = '') =>
  `<span class="ring ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle class="v" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${Math.min(100, Math.max(part * 100, 0.01))} 100"/></svg><span>${inside}</span></span>`;

// ===== Pastki menyu =====
const TABS = [
  ['home', 'home', 'Asosiy'],
  ['map', 'path', 'Darslar'],
  ['kmap', 'baby', 'Bolajon'],
  ['fam', 'group', 'Guruh'],
  ['me', 'me', 'Profil'],
];
function tabs() {
  const n = document.getElementById('tabs'),
    here = TABS.some((t) => t[0] === view);
  n.hidden = !here;
  document.body.classList.toggle('tabbed', here);
  if (here)
    n.querySelectorAll('button').forEach((b, k) => {
      const me = TABS[k][0] === view;
      b.innerHTML = `${ico(TABS[k][1] + (me ? '2' : ''))}<span>${TABS[k][2]}</span>`;
      me ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    });
}
document.getElementById('tabs').innerHTML = TABS.map((t) => `<button data-tab="${t[0]}"></button>`).join('');
document.querySelectorAll('[data-tab]').forEach((b) =>
  b.addEventListener('click', () => {
    buzz('tap');
    go(b.dataset.tab);
  }),
);
