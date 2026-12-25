const SPAN = { kun: ['Bugun', 'bugun'], hafta: ['Hafta', 'shu hafta'], oy: ['Oy', 'shu oy'], yil: ['Yil', 'shu yil'] };
const since = (p) => {
  const d = new Date(),
    t = dayNo();
  return p === 'kun'
    ? t
    : p === 'hafta'
      ? t - ((d.getDay() + 6) % 7)
      : p === 'oy'
        ? t - d.getDate() + 1
        : dayNo(new Date(d.getFullYear(), 0, 1));
};
const COL = ['#ffcb3d', '#ff9db0', '#8fd3ff', '#9fe3b4', '#d9c2ff', '#ffb87a', '#a8ece6', '#e6e08a'];
const total = (_, p) => {
  const o = { n: 0, s: 0 },
    t = dayNo();
  for (let d = since(p); d <= t; d++) {
    const l = store.log?.[d];
    if (l) {
      o.n += l.n;
      o.s += l.s;
    }
  }
  return o;
};
const myName = () => store.name || tg?.initDataUnsafe?.user?.first_name || 'Siz';
// Saqlangan jadval eski kundan qolgan bo'lsa, "Bugun" ustuni nol deb olinadi.
const ranks = (p) =>
  [
    ...(store.fam?.m || []).map((m) => {
      const v = since(p) > store.fam.t ? [0, 0] : m[p];
      return { id: m.id, name: m.name, c: COL[m.c % 8], n: +v[0], s: +v[1] };
    }),
    { name: myName(), c: COL[(store.fam?.c || 0) % 8], me: 1, ...total(null, p) },
  ].sort((a, b) => b.n - a.n || b.s - a.s);
const av = (x) => `<i class="av" style="background:${x.c}" aria-hidden="true">${esc([...x.name][0])}</i>`;
let span = 'kun',
  adding = false,
  edit = false,
  invite = tg?.initDataUnsafe?.start_param || '',
  peek = null;
const link = (c) => 'https://t.me/alifoila_bot?startapp=' + c;
const share = (x) =>
  `https://t.me/share/url?url=${encodeURIComponent(link(x.code))}&text=${encodeURIComponent(`${x.name}, arab tilini birga o'rganamiz. "${store.fam.group}" guruhimizga qo'shiling: havolani bosing.\nHavola ochilmasa, @alifoila_bot da Darslar, keyin "Guruh" ga kirib, shu kodni yozing: ${x.code}`)}`;
const openLink = (e) => {
  if (tg?.initData && tg.openTelegramLink) {
    e.preventDefault();
    tg.openTelegramLink(e.currentTarget.href);
  }
};
// Taklif havolasidan kelgan odam: bitta tugma bilan qo'shiladi.
function invited() {
  app.className = 'gate on';
  const draw = () => {
    app.innerHTML = `<section class="stage"><div class="sky">${BOOK}</div>${
      peek?.group
        ? `<p>${esc(peek.by || '')} sizni chaqiryapti</p><h1>${esc(peek.group)}</h1><p>Guruhda hamma bir-birining qancha ilm olgani va qancha vaqt o'rganganini ko'radi.${peek.other ? ` Qo'shilsangiz, hozirgi “${esc(peek.other)}” guruhidan chiqasiz.` : ''}</p>
 <button class="go" id="yes" style="width:100%;padding:16px;font-size:20px">Guruhga qo'shilish</button><button class="wipe" id="no">Hozir emas</button>`
        : peek
          ? `<h1>Taklif ochilmadi</h1><p>${peek.error === 'code' ? "Bu taklif eskirgan yoki ishlatilgan. Yangisini so'rang." : ERR[peek.error] || ERR.net}</p><button class="go" id="no" style="width:100%">Bosh sahifa</button>`
          : '<p>Taklif ochilyapti...</p>'
    }${FOOT}</section>`;
    on('no', () => {
      invite = '';
      go('home');
    });
    on('yes', (e) =>
      act2(e.currentTarget, 'join', { code: invite }, () => {
        invite = '';
        span = 'kun';
        go('fam');
      }),
    );
  };
  draw();
  if (!peek)
    sync('peek', { code: invite }).then((j) => {
      peek = j || { error: 'net' };
      if (view !== 'inv') return;
      if (peek.in) {
        invite = '';
        sync();
        go('fam');
      } else draw();
    });
}
function join() {
  app.className = 'fam';
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Bosh sahifa</button></nav><section class="map"><h1>Guruh</h1><p>Oilangizni qo'shing: kim qancha ilm oldi va qancha vaqt o'rgandi, hamma ko'rib turadi.</p>
 ${
   online()
     ? `<div class="push" style="margin-top:14px"><label class="fld">Guruh nomi<input id="fg" maxlength="24" autocomplete="off" value="Oilam"></label><button class="go" id="fnew">Guruh ochish</button></div>
 <p class="sum"><button class="wipe" id="has" style="padding:0">Menga taklif kodi kelgan</button></p><div class="push" id="cd" hidden><label class="fld">Taklif kodi<input id="fc" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button class="alt" id="fjoin">Qo'shilish</button></div>${FOOT}`
     : `<div class="push" style="margin-top:14px"><b>Guruh Telegram ichida ochiladi</b><p>@alifoila_bot ga kirib, Darslar tugmasini bosing.</p></div>`
 }</section>`;
  on('back', () => go('home'));
  on('has', () => {
    const c = document.getElementById('cd');
    c.hidden = false;
    document.getElementById('fc').focus();
  });
  on('fnew', (e) =>
    act2(e.currentTarget, 'new', { group: document.getElementById('fg').value }, () => {
      adding = true;
      if (view === 'fam') show();
    }),
  );
  on('fjoin', (e) => {
    const code = document.getElementById('fc').value.trim();
    if (!code) {
      tell('Kodni yozing.');
      return;
    }
    act2(e.currentTarget, 'join', { code }, () => {
      if (view === 'fam') show();
    });
  });
}
function family() {
  if (!store.fam) return join();
  if (Date.now() - lastSync > 5e3) sync();
  const F = store.fam,
    inv = F.inv || [],
    L = ranks(span),
    k = L.findIndex((x) => x.me),
    me = L[k],
    up1 = L[k - 1],
    w = SPAN[span][1],
    W = w[0].toUpperCase() + w.slice(1);
  app.className = 'fam';
  app.innerHTML = `<nav class="bar"><button class="back" id="back">Bosh sahifa</button></nav><section class="map"><h1>${esc(F.group || 'Oilam')}</h1><p>${L.length} kishi${inv.length ? `, ${inv.length} ta taklif kutilyapti` : ''}</p>
 <div class="tabs">${Object.keys(SPAN)
   .map((p) => `<button id="s_${p}" aria-pressed="${p === span}">${SPAN[p][0]}</button>`)
   .join('')}</div>
 <ol class="rank">${L.map((x, n) => `<li class="${x.me ? 'me' : ''}">${av(x)}<b>${n + 1}. ${esc(x.name)}${x.me ? ' (siz)' : ''}</b><span class="n">${x.n} ta ilm</span>${x.me || x.n || x.s ? `<small ${x.me ? 'id="myt"' : ''}>${hms(x.s)}</small>` : `<small>${W} hali boshlamadi</small>`}${edit && F.own && !x.me ? `<button class="rm" data-mid="${x.id}">Guruhdan chiqarish</button>` : ''}</li>`).join('')}
 ${inv.map((x) => `<li class="wait">${av({ name: x.name, c: '' })}<b>${esc(x.name)}</b><small>Hali kirmadi</small><a class="snd" href="${esc(share(x))}">Yuborish</a>${edit ? `<button class="rm" data-inv="${x.id}">Taklifni o'chirish</button>` : ''}</li>`).join('')}</ol>
 ${
   adding
     ? `<div class="push" style="margin-top:12px"><b>Kimni qo'shasiz?</b><div class="chips">${[
         'Ayolim',
         'Erim',
         'Dadam',
         'Oyim',
         'Akam',
         'Ukam',
         'Opam',
         'Singlim',
       ]
         .filter((x) => !inv.some((q) => q.name === x))
         .map((x) => `<button data-who="${x}">${x}</button>`)
         .join('')}</div>
 <label class="fld" for="fw">Boshqa ism</label><div class="two2 fld"><input id="fw" maxlength="24" autocomplete="off"><button class="go" id="fadd">Qo'shish</button></div><p style="font-size:15px">Ro'yxatga qo'shib, yonidagi “Yuborish” ni bosing va o'sha odamni tanlang. U havolani bosib kiradi.</p><button class="alt" id="ok">Tayyor</button></div>`
     : `<button class="plus" id="plus">+ Odam qo'shish</button>`
 }${FOOT}
 ${L.length > 1 && !adding ? `<div class="push"><b>${up1 ? `Yana ${up1.n - me.n + 1} ta ilm olsangiz, ${esc(up1.name)} sizdan keyinda qoladi` : me.n ? `Mashaalloh, ${w} siz oldindasiz` : 'Birinchi ilmni siz oling'}</b><button class="go" id="fl">${store.last?.d === dayNo() ? 'Yana bir dars olish' : 'Bugungi darsni boshlash'}</button></div>` : ''}
 <p class="sum"><small>1 ta ilm: o'rgangan yoki takrorlagan bitta harf yoki bo'g'in. Vaqt faqat ilova ishlatilayotganda yuradi.</small></p>
 <p class="sum">${edit ? '<button class="wipe" id="lv" style="padding:0">Guruhdan chiqish</button> <button class="wipe" id="ed">Yopish</button>' : `<button class="wipe" id="ed" style="padding:0">Guruh sozlamalari</button>`}</p></section>`;
  const re = () => {
    if (view === 'fam') show();
  };
  on('back', () => {
    adding = edit = false;
    go('home');
  });
  on('fl', () => go('feed'));
  Object.keys(SPAN).forEach((p) =>
    on('s_' + p, () => {
      span = p;
      buzz('tap');
      family();
    }),
  );
  on('plus', () => {
    adding = true;
    re();
  });
  on('ok', () => {
    adding = false;
    re();
  });
  on('ed', () => {
    edit = !edit;
    re();
  });
  const add = (b, who) => act2(b, 'add', { who }, re);
  on('fadd', (e) => {
    const v = document.getElementById('fw').value.trim();
    if (!v) {
      tell('Ismini yozing.');
      return;
    }
    add(e.currentTarget, v);
  });
  app.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => add(b, b.dataset.who)));
  app.querySelectorAll('.snd').forEach((b) => b.addEventListener('click', openLink));
  const sure = (b, f) => {
    if (b.dataset.ok) return f();
    b.dataset.ok = 1;
    b.textContent = 'Rostdanmi? Yana bosing';
  };
  app
    .querySelectorAll('.rm')
    .forEach((b) =>
      b.addEventListener('click', () =>
        sure(b, () => act2(b, 'del', b.dataset.mid ? { mid: b.dataset.mid } : { inv: b.dataset.inv }, re)),
      ),
    );
  on('lv', (e) => {
    const b = e.currentTarget;
    sure(b, () =>
      act2(b, 'leave', {}, () => {
        edit = adding = false;
        re();
      }),
    );
  });
}
