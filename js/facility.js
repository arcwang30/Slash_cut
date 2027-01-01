/* 店面佈置：只改外觀，沒有能力。款式與價格在 config.js 的 FACILITY，每款單獨購買、可隨時換回。
   存檔 Save.d.fac = 使用中的款式、Save.d.facOwn = 已擁有的款式，0 = 初始。
   理髮椅的造型在 chars3d.js 的 makeGuest；燈籠與招牌在這裡的 G3.decorate。 */
const Fac = {
  see: null, // 試看中的款式 { k, n }
  lv(k) { return this.see && this.see.k === k ? this.see.n : Save.d.fac[k] || 0; },
  own(k) { const d = Save.d; if (!d.facOwn) d.facOwn = {}; if (!d.facOwn[k]) d.facOwn[k] = [0, 1, 2, 3, 4, 5].slice(0, (d.fac[k] || 0) + 1); return d.facOwn[k]; }, // 舊存檔：升級過的每一級都算已擁有
  count() { return Object.keys(FACILITY).reduce((a, k) => a + this.own(k).length - 1, 0); },
  leave() { if (G3.tour) { G3.tour = this.see = null; G3.decorate(); } }
};
{ const start = Game.start; Game.start = function (...a) { Fac.leave(); start.apply(this, a); }; }

Object.assign(UI, {
  facility(k = '') { // k = 分類，或「分類-款式」
    const d = Save.d, [c, m] = k.split('-'), id = c || G3.tour || 'room', F = FACILITY[id], own = Fac.own(id), now = d.fac[id] || 0, n = m ? +m : now, has = own.includes(n), on = now === n, cost = F.cost[n];
    if (Decor.tryon) { Decor.tryon = null; G3.demo = G3.demoBits = null; } const tabs = this.shopTabs('facility'); // 會先收掉試看，所以放在最前面
    (G3.debris || []).forEach(x => x.life = 0); G3.tour = id; Fac.see = { k: id, n }; G3.tourQ = null; G3.decorate();
    this.show(`${this.head('冒險商店', 'hub')}${tabs}<div class="facview"></div><section class="fac deco own"><div class="tabs">${Object.entries(FACILITY).map(([i, f]) => `<button class="btn ${i === id ? '' : 'yellow'}" aria-pressed="${i === id}" data-go="facility:${i}">${f.name}</button>`).join('')}</div>
    <div class="picks n${F.looks.length}">${F.looks.map((l, i) => `<button aria-pressed="${i === n}" class="${i === now ? 'on' : ''}" data-go="facility:${id}-${i}"><b>${l}</b><small>${i === now ? '使用中' : own.includes(i) ? '已擁有' : F.cost[i] + ' 金'}</small></button>`).join('')}</div>
    <button class="btn big" ${has ? on ? 'disabled' : `data-go="facUse:${id}-${n}"` : `data-go="upgrade:${id}-${n}" ${d.coins < cost ? 'disabled' : ''}`}>${on ? '使用中' : has ? '使用' : `購買 ${cost} 金`}</button><small class="only">只改變外觀，不影響能力</small></section>`, 'veil facpage');
  },
  facUse(k) { const [id, n] = k.split('-'); if (!Fac.own(id).includes(+n)) return; Save.d.fac[id] = +n; if (id === 'chair') Decor.d.chair = ''; Save.write(); G3.demo = null; this.facility(k); }, // 換上這裡的椅子時，收起商店買的椅子
  upgrade(k) { // 購買
    const d = Save.d, [id, n] = k.split('-'), cost = FACILITY[id].cost[+n]; if (Fac.own(id).includes(+n) || d.coins < cost) return this.facility(k);
    d.coins -= cost; d.facOwn[id].push(+n); this.facUse(k); Sound.win(); $('.fac').classList.add('pop');
  }
});
{ const { hub, title } = UI;
  UI.hub = function () { Fac.leave(); hub.call(this); };
  UI.title = function () { Fac.leave(); title.call(this); };
}

if (window.G3) {
  const { T, V, ball, oval, box, cyl, torus, paint, toon, mesh, limb, slab } = G3.kit, init = G3.init, GOLD = '#ffc51f';
  G3.init = function (cv) { init.call(this, cv); this.base = this.shop; this.shop.lamps0 = this.shop.lamps; this.decorate(); };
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
    const room = Fac.lv('room'); if (room !== (this.roomN || 0)) this.enter(room);
    const S = this.shop, lx = S.lampX || 226, L = Fac.lv('lamp'), N = Fac.lv('sign'), D = new T.Group(); if (this.deco) { S.remove(this.deco); Rooms.free(this.deco); } this.deco = D; S.add(D); S.lamps0.forEach(l => l.visible = !L); S.lamps = S.lamps0;
    if (L) { const A = [-1, 1].map((s, i) => lamp(s * lx, 424, -80, 1.12, L > 2, '剪髮'[i])); if (L > 1) A.push(...[-1, 1].map((s, i) => lamp(s * (lx < 200 ? 112 : 142), 402, -262, .74, L > 2, '天下'[i])));
      if (L > 2) for (let i = 0; i < 7; i++) { const x = (i - 3) * 78; A.push(lamp(x, 372 + x * x * .0009, -306, .36, i % 2 === 0)); } A.forEach(l => D.add(l)); S.lamps = A; }
    if (N) {
      D.add(plaque(-166, '天下', N), plaque(166, '一剃', N));
      if (N > 1) { const rod = cyl(9, 600, GOLD, 0, 442, -284); rod.rotation.z = Math.PI / 2; D.add(rod, box(566, 9, 5, GOLD, 0, 334, -286, 2)); }
      if (N > 2) { D.add(torus(206, 9, GOLD, 0, 190, -418)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, m = ball(11, i % 2 ? '#ffffff' : '#e8392f', Math.cos(a) * 206, 190 + Math.sin(a) * 206, -410, 3); D.add(m); } }
    }
    G3.kit.bake(D, S.lamps);
  };
  /* 升級頁的鏡頭：物件要落在畫面上半部，下半部是選單 */
  const TOUR = { room: [0, 60, 1740, -130], chair: [0, 40, 1420, -300], lamp: [0, 120, 1380, 90], sign: [0, 170, 1320, 20] };
  G3.tourCam = function (t, eye, look) { const [, y, d, ly] = TOUR[this.tour], a = calm ? .18 : Math.sin(t * .7) * (this.tour === "chair" ? .24 : this.tour === "room" ? .04 : .14); eye.set(Math.sin(a) * d, y, Math.cos(a) * d); look.set(0, ly, 0); if (this.tour === "sign" || this.tour === "room") for (const k in this.gens) this.gens[k].visible = false; if (this.tour === "room") this.guests.forEach(m => m.visible = false); }; // 看招牌時武將先讓開
}
