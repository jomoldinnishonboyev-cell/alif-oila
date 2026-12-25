function bism() {
  app.className = 'gate';
  app.innerHTML = `<section class="stage"><div class="sky">${BOOK}</div><p class="bsm" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p><p>Mehribon va rahmli Allohning nomi bilan boshlayman</p>
 <button class="go" id="bs" style="width:100%;padding:16px;font-size:20px">Bismillah</button><button class="wipe" id="skip">Tinglamasdan kirish</button><p class="note" id="note" role="status"></p></section>`;
  on('bs', (e) => {
    const b = e.currentTarget;
    buzz('tap');
    b.disabled = true;
    b.textContent = 'Birga ayting';
    app.classList.add('on');
    document.getElementById('skip').textContent = 'Ilovaga kirish';
    play('bismillah');
    player.onended = () => {
      timer = setTimeout(() => {
        if (view === 'bism') go('home');
      }, 500);
    };
  });
  on('skip', () => go('home'));
}
function bye() {
  const L = store.last?.d === dayNo() ? store.last : null,
    got = L ? L.got.filter((x) => ITEMS.includes(x)).map((x) => ({ x, k: x.slice(2), w: byKey(x.slice(2)) })) : [];
  app.className = 'gate on';
  app.innerHTML = `<section class="stage"><div class="sky">${BOOK}</div><p class="bsm" lang="ar">الْحَمْدُ لِلَّهِ</p>
 <h1>${got.length ? `Bugun ${got.length} ta yangi bilim oldingiz` : L ? 'Bugun bilimingizni mustahkamladingiz' : "Allohga hamd bo'lsin"}</h1>
 ${got.length ? `<p>${got.map((g) => (g.x[0] === 'h' ? [0, 1, 2].map((n) => lat(g.w, n)).join('-') : `${g.w.name} harfi va ${WORD[g.k].read} (${WORD[g.k].uz.toLowerCase()})`)).join(', ')}</p>` : L ? '' : '<p>Bugungi dars hali turibdi. Vaqt topsangiz, 5 daqiqa kifoya.</p>'}
 <p class="bsm" lang="ar" style="font-size:28px">رَبِّ زِدْنِي عِلْمًا</p><p>Rabbim, ilmimni ziyoda qil (Toha, 114)</p>
 <div class="row" style="margin-top:0"><button class="alt" id="back">Qolish</button><button class="go" id="end">Alhamdulillah</button></div><p class="note" id="note" role="status"></p></section>`;
  on('back', () => go('home'));
  on('end', (e) => {
    buzz('success');
    e.currentTarget.disabled = true;
    play('hamd');
    let done = 0;
    const shut = () => {
      if (view !== 'bye' || done++) return;
      if (tg?.initData) tg.close();
      else document.getElementById('note').textContent = 'Endi ilovani yopishingiz mumkin. Ertagacha!';
    };
    player.onended = () => (timer = setTimeout(shut, 400));
    timer2 = setTimeout(shut, 3500);
  });
}
