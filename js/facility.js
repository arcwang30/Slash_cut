/* 店面升級。設施、價格與加成在 config.js 的 FACILITY；存檔 Save.d.fac = { chair, lamp, sign }，0 = 初始。
   理髮椅的造型在 chars3d.js 的 makeGuest；燈籠與招牌在這裡的 G3.decorate。 */
const Fac = {
  lv(k) { return Save.d.fac[k] || 0; },
  val(k, lv = this.lv(k)) { return FACILITY[k].step * lv; },
  calm() { return 1 + this.val('chair') / 100; },     // 搗亂間隔倍率
  coin() { return 1 + this.val('sign') / 100; }
};
{ const start = Game.start; Game.start = function (...a) { G3.tour = null; start.apply(this, a); const n = Fac.val('lamp'); this.run.time += n; this.run.time0 += n; }; }

Object.assign(UI, {
  facility(k) {
    const d = Save.d, id = k || G3.tour || 'chair', F = FACILITY[id], lv = Fac.lv(id), max = F.cost.length, cost = F.cost[lv]; G3.tour = id;
    this.show(`${this.head('店面升級', 'hub')}<div class="facview"></div><section class="fac"><div class="tabs">${Object.entries(FACILITY).map(([i, f]) => `<button class="btn ${i === id ? '' : 'yellow'}" aria-pressed="${i === id}" data-go="facility:${i}">${f.name}</button>`).join('')}</div>
    <h2>${F.looks[lv]}<em data-raw>Lv.${lv + 1}</em></h2><div class="pips" aria-hidden="true">${[0, ...F.cost].map((_, i) => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</div>
    <p>${lv ? F.text.replace('#', Fac.val(id)) : '尚無加成'}</p>${lv < max ? `<p class="nx"><b>下一級</b><span>${F.looks[lv + 1]}</span><span>${F.text.replace('#', Fac.val(id, lv + 1))}</span></p><button class="btn big" data-go="upgrade:${id}" ${d.coins < cost ? 'disabled' : ''}>升級 ${cost} 金</button>` : '<p class="nx"><b>已滿級</b></p>'}</section>`, 'veil facpage');
  },
  upgrade(id) {
    const d = Save.d, lv = Fac.lv(id), cost = FACILITY[id].cost[lv]; if (cost == null || d.coins < cost) return this.facility(id);
    d.coins -= cost; d.fac[id] = lv + 1; Save.write(); G3.demo = G3.tourQ = null; G3.decorate(); Sound.win(); this.facility(id); $('.fac').classList.add('pop');
  }
});
{ const { hub, title } = UI;
  UI.title = function () { G3.tour = null; title.call(this); };
  UI.hub = function () { G3.tour = null; hub.call(this); const b = $('#menu .grid [data-go="credit:hub"]'); if (b) { b.dataset.go = 'facility'; b.textContent = '店面升級'; } }; // CREDIT 在標題與設定裡
}

if (window.G3) {
  const { T, V, ball, oval, box, cyl, torus, paint, toon, mesh, limb, slab } = G3.kit, init = G3.init, GOLD = '#ffc51f';
  G3.init = function (cv) { init.call(this, cv); this.shop.lamps0 = this.shop.lamps; this.decorate(); };
  const lamp = (x, y, z, k, gold, ch) => { // 燈籠
    const g = new T.Group(), col = gold ? '#ffb52b' : '#e8392f'; g.position.set(x, y, z); g.scale.setScalar(k); const cap = GOLD;
    g.add(cyl(2, 90, INK, 0, -30, 0, 0), oval(38, 48, 38, new T.MeshToonMaterial({ color: col, emissive: gold ? '#a85a10' : '#8c1c14' }), 0, -112, 0), cyl(22, 13, cap, 0, -66, 0), cyl(22, 13, cap, 0, -158, 0), limb(V(0, -164, 0), V(0, -200, 0), 5, gold ? '#e8392f' : cap));
    if (ch) { const m = new T.Mesh(new T.PlaneGeometry(50, 50), new T.MeshBasicMaterial({ transparent: true, map: paint(128, 128, c => Art.text(c, ch, 64, 68, 104, { lw: 0, fill: gold ? '#8c1c14' : '#fff6df' })) })); m.position.set(0, -112, 40); g.add(m); } return g;
  };
  const plaque = (x, s, lv) => { // 直式招牌
    const g = new T.Group(), bg = ['', '#a5673f', '#241a3a', '#c5221c'][lv], ink = lv > 1 ? '#ffd95a' : '#2b1a12'; g.position.set(x, 178, -404);
    const face = paint(128, 256, c => { c.fillStyle = bg; c.fillRect(0, 0, 128, 256); if (lv === 1) { c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(10 + i * 18, 0); c.quadraticCurveTo(i * 18, 128, 14 + i * 18, 256); c.stroke(); } } [...s].forEach((ch, i) => Art.text(c, ch, 64, 70 + i * 116, 96, { lw: 0, fill: ink })); });
    g.add(box(86, 176, 10, lv > 1 ? GOLD : '#6b3a2a', 0, 0, 0)); const f = new T.Mesh(new T.PlaneGeometry(72, 160), new T.MeshBasicMaterial({ map: face })); f.position.z = 8; g.add(f); if (lv > 2) [-1, 1].forEach(k => g.add(ball(10, GOLD, k * 40, 92, 4, 3), ball(10, GOLD, k * 40, -92, 4, 3))); return g;
  };
  G3.decorate = function () {
    const S = this.shop, L = Fac.lv('lamp'), N = Fac.lv('sign'), D = new T.Group(); if (this.deco) S.remove(this.deco); this.deco = D; S.add(D); S.lamps0.forEach(l => l.visible = !L); S.lamps = S.lamps0;
    if (L) { const A = [-1, 1].map((s, i) => lamp(s * 226, 424, -80, 1.12, L > 2, '剪髮'[i])); if (L > 1) A.push(...[-1, 1].map((s, i) => lamp(s * 142, 402, -262, .74, L > 2, '天下'[i])));
      if (L > 2) for (let i = 0; i < 7; i++) { const x = (i - 3) * 78; A.push(lamp(x, 372 + x * x * .0009, -306, .36, i % 2 === 0)); } A.forEach(l => D.add(l)); S.lamps = A; }
    if (N) {
      D.add(plaque(-166, '天下', N), plaque(166, '一剃', N));
      if (N > 1) { const rod = cyl(9, 600, GOLD, 0, 442, -284); rod.rotation.z = Math.PI / 2; D.add(rod, box(566, 9, 5, GOLD, 0, 334, -286, 2)); }
      if (N > 2) { D.add(torus(206, 9, GOLD, 0, 190, -418)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, m = ball(11, i % 2 ? '#ffffff' : '#e8392f', Math.cos(a) * 206, 190 + Math.sin(a) * 206, -410, 3); D.add(m); } }
    }
    G3.kit.bake(D, S.lamps);
  };
  /* 升級頁的鏡頭：物件要落在畫面上半部，下半部是選單 */
  const TOUR = { chair: [0, 40, 1120, -330], lamp: [0, 120, 1180, 90], sign: [0, 170, 1120, 20] };
  G3.tourCam = function (t, eye, look) { const [, y, d, ly] = TOUR[this.tour], a = calm ? .18 : Math.sin(t * .7) * (this.tour === "chair" ? .24 : .14); eye.set(Math.sin(a) * d, y, Math.cos(a) * d); look.set(0, ly, 0); if (this.tour === "sign") for (const k in this.gens) this.gens[k].visible = false; }; // 看招牌時武將先讓開
}
