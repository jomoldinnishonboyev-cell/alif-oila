// Bosh sahifa: salom, bugungi dars, natijalar va kun hikmati.
const first = () => tg?.initDataUnsafe?.user?.first_name || (store.name ? store.name : '');
const statTile = (e, n, t) => `<div>${emo(e)}<b>${n}</b><small>${t}</small></div>`;
const weekRow = () => {
  const t = dayNo(),
    mon = t - ((new Date().getDay() + 6) % 7),
    days = finished();
  return `<div class="week">${['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((d, n) => `<span class="${days.includes(mon + n) ? 'y' : ''} ${mon + n === t ? 't' : ''}"><i>${days.includes(mon + n) ? ico('check') : ''}</i>${d}</span>`).join('')}</div>`;
};
function home() {
  if (invite && online()) return go('inv');
  const t = dayNo(),
    half = store.ses?.d === t && store.ses.n > 0 ? store.ses : null,
    got = !half && store.last?.d === t,
    min = Math.floor(today().s / 60),
    goal = goalMin(),
    [text, src] = WIS[t % 7];
  app.className = '';
  app.innerHTML = `<header class="hero t-${skyOf()}">${scene()}<div class="hello"><div><p>${first() ? hail() : 'Assalomu alaykum'}</p><h1>${esc(first() || "Alifdan Qur'ongacha")}</h1></div><button class="round" id="out" aria-label="Alhamdulillah deb chiqish">${ico('exit')}</button></div></header>
 <section class="page sheet">
 <button class="today" id="td"><b>${got ? 'Bugungi dars olindi' : 'Bugungi dars'}</b><small>${half ? `${half.n + 1}-kartada to'xtagansiz. ${half.c.length - half.n} ta karta qoldi` : got ? "Bugun nima olganingizni ko'ring" : store.last ? 'Yangi bilim va eskisini takrorlash, 5 daqiqa' : "2 ta yangi harf va 2 ta yangi so'z, 5 daqiqa"}</small>${ring(min / goal, min >= goal ? `<b>${min}</b><small>daqiqa</small>` : `<b>${min}/${goal}</b><small>daqiqa</small>`)}<i class="go">${half ? 'Davom etish' : got ? "Ko'rish" : 'Boshlash'}</i></button>
 <div class="stats">${statTile('fire', `${streak()} kun`, 'ketma-ket')}${statTile('star', allTime().n, 'ta ilm oldingiz')}${statTile('book', `${pct()}%`, 'Fotiha harflari')}</div>
 ${store.pref?.who && store.pref.who !== 'men' ? `<button class="item" id="kids">${emo('baby')}<span><b>Bolajon bilan o'ynash</b><small>Bosilsa gapiradigan harf va rasmlar</small></span>${ico('next')}</button>` : ''}
 ${strip()}
 <p class="wis">“${text}”<small>${src}</small></p></section>`;
  on('out', () => go('bye'));
  on('fam', () => go('fam'));
  on('kids', () => go('kmap'));
  on('td', () => go(got ? 'fin' : 'feed'));
}
// Bosh sahifadagi guruh qatori.
function strip() {
  if (!store.fam)
    return `<button class="item" id="fam">${emo('both')}<span><b>Birga o'rganing</b><small>Oilangizni qo'shing, natijani birga ko'ring</small></span>${ico('next')}</button>`;
  const L = ranks('kun'),
    k = L.findIndex((x) => x.me);
  return `<button class="item" id="fam"><span><b>${esc(store.fam.group || 'Oilam')}, bugun</b><small>${k ? `${esc(L[0].name)} ${L[0].n} ta ilm oldi. Siz ${k + 1}‑o'rindasiz` : L[0].n ? `Siz oldindasiz: ${L[0].n} ta ilm` : 'Bugun hali hech kim boshlamadi'}</small></span><div class="faces">${L.slice(
    0,
    4,
  )
    .map((x) => av(x))
    .join('')}</div></button>`;
}
