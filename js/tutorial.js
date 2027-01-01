/* 新手教學：六位客人各教一件事，沒學會就讓同一位客人重來。不會失敗、時間不會倒數。
   第一次遊玩 (還沒推走過任何客人) 會先進教學；第一次完成送金幣 (config.js 的 TUTORIAL)，之後可從軍寮的「教學」圖示重玩，沒有獎勵。
   存檔：Save.d.tut = 已完成並領過獎勵。每課：id、標題、兩行說明；done(r, q) 沒過就 again()。 */
const LESSONS = [
  { id: 'cut', name: '剪頭髮', text: ['手指劃過頭髮就能剪掉', '紅圈是臉，碰到會扣生命剪刀'], hair: 'afro' },
  { id: 'multi', name: '一刀多撮', text: ['一筆劃過去，一次剪 3 撮以上', '一刀剪越多，分數倍率越高'], hair: 'afro', miss: '再來！一筆剪 3 撮' },
  { id: 'order', name: '看訂單', text: ['右上角是客人想要的髮型', '夾著黃色髮夾的頭髮要留下'], hair: 'afro' },
  { id: 'item', name: '拿道具', text: ['劃到左邊的時鐘，時間 +8 秒', '黑色炸彈千萬別碰'], hair: 'spiky', miss: '先劃一下時鐘！' },
  { id: 'prank', name: '客人搗亂', text: ['出現「!」就先停手', '等客人停下來再剪'], hair: 'long', miss: '再練一次！' },
  { id: 'musou', name: '發動無雙', text: ['無雙滿了！點左下角的「無雙」', '一口氣把頭髮剪光'], hair: 'bigafro', miss: '要用無雙喔！' }
];
const TUT_FIN = 44;   // 教學專用的「見習生」造型，不在圖鑑裡 (finals.js)
const TUT_STAGE = { id: 'tut', mode: 'tut', name: '理髮入門', n: LESSONS.length, sec: 99, act: 99, spd: 1, hair: ['afro'], orders: ['fringe'], pranks: ['sway'] };
const Tut = { must() { const d = Save.d; return !d.tut && !d.tutorial && !Object.keys(d.stars).length; }, on(r = Game.run) { return !!r && r.mode === 'tut'; } };

{ const { start, next, shorn, wrong, endSlice, update, overlay, musou } = Game;
  const lesson = q => LESSONS[q.les];
  const again = (g, r, q, s) => { // 同一位客人的頭髮長回來，再試一次
    q.tufts = copyHair(q.hair0); q.goal = q.tufts.filter(t => t.keep).map(t => ({ ...t })); q.mood = g.moodMax(); q.tries = (q.tries || 0) + 1; if (g.stroke) g.stroke.dead = true; q.nextAct = 99; r.combo = 0; g.set('cut'); g.pop(s, W / 2, 400 + OY, 44, '#9ad0ff', false, 1.3); Sound.item();
  };
  Game.start = function (...a) {
    start.apply(this, a); const r = this.run; if (!Tut.on(r)) return;
    r.queue = LESSONS.map((L, i) => { const q = this.order({ style: L.hair, tufts: this.grow(L.hair, 0), color: HAIR_COLORS[i % HAIR_COLORS.length], skin: SKINS[i % SKINS.length], cape: CAPES[i % CAPES.length], brow: 0, thick: 10, stache: null, face: i % 5, final: TUT_FIN, ...this.pose0() }, L.id === 'order' ? 3 : 1); return Object.assign(q, { les: i, styled: true, nextAct: 99, hair0: copyHair(q.tufts) }); });
  };
  Game.next = function () {
    const r = this.run; if (!Tut.on(r)) return next.call(this); if (r.done >= LESSONS.length) return this.finish(true);
    const q = r.q = r.queue.shift(); r.ok = false; q.say = ORDERS[q.order].say; q.sayT = 1.6; if (lesson(q).id === 'musou') r.gauge = 100; Sound.item(); this.set('enter');
  };
  const passed = (g, r, q) => { const id = lesson(q).id; return id === 'multi' ? r.ok || g.stroke && g.stroke.n >= 3 : ['item', 'prank', 'musou'].includes(id) ? r.ok : true; };
  Game.endSlice = function (s, p) { const r = this.run; if (Tut.on(r) && r.q && lesson(r.q).id === 'multi' && s.n >= 3) r.ok = true; endSlice.call(this, s, p); };
  Game.shorn = function (q) { const r = this.run; if (Tut.on(r) && !passed(this, r, q)) return again(this, r, q, lesson(q).miss); shorn.call(this, q); };
  Game.wrong = function (q, t, s) { wrong.call(this, q, t, s); if (Tut.on()) { q.say = pick(LINES.wrong); again(this, this.run, q, '剪錯了，再來！'); } };
  Game.musou = function () { const r = this.run; if (Tut.on(r) && r.q && lesson(r.q).id !== 'musou') return; musou.call(this); };
  Game.update = function (dt) {
    const r = this.run, q = r.q; if (!Tut.on(r) || r.over) return update.call(this, dt); const id = q && lesson(q).id;
    r.time = r.time0 = 99; r.itemT = 99; if (id !== 'musou') r.gauge = 0; if (!r.invul) r.hp = r.hp0;
    if (q && r.state === 'cut') {
      if (id === 'multi' && this.stroke && this.stroke.n >= 3) r.ok = true;
      if (id === 'item' && !r.ok) { const i = r.items.find(i => i.tut); if (!i) { if (r.tutItem) { r.ok = true; r.tutItem = false; } else if (r.st > .3) { r.items.push({ k: 'clock', tut: 1, x: 74, vx: 0, y0: 470 + OY, y: 470 + OY, a: 0 }); r.tutItem = true; } } }
      if (id === 'prank') { if (q.act) { r.ok = true; } else if (!r.ok) q.nextAct = Math.min(q.nextAct, .25); else q.nextAct = 99; }
      if (id === 'musou' && (r.musouT || r.cut)) r.ok = true;
    }
    if (q && q.act == null && id !== 'prank') q.nextAct = 99;
    update.call(this, dt);
  };
  const fit = (c, s, x, y, z, w, o) => { const v = Lang.tr(s); c.font = fontOf(z); Art.text(c, s, x, y, Math.min(z, z * w / c.measureText(v).width), o); };
  const hand = (c, x, y, k = 1) => { c.save(); c.globalAlpha *= k; Art.ell(c, x, y, 26, 26); c.fillStyle = 'rgba(255,47,125,.6)'; c.fill(); Art.glove(c, x, y, -.35, .85); c.restore(); };
  /* 無雙按鈕是 HTML，疊在畫布上面，所以指著它的手也要用另一張疊在按鈕上的畫布 */
  const point = on => { const v = document.getElementById('tuthand'); if (v.hidden !== on) return; v.hidden = !on; if (on && !v.inked) { v.inked = true; const k = v.getContext('2d'); k.scale(2, 2); Art.glove(k, 26, 46, -1.05, .85); } };
  Game.overlay = function (c, r) {
    overlay.call(this, c, r); const q = r.q; point(!!q && Tut.on(r) && !r.ok && r.state === 'cut' && !r.over && !r.cut && !r.musouT && !r.paused && lesson(q).id === 'musou'); if (!Tut.on(r) || !q || r.over || r.cut || r.musouT || r.state !== 'cut' && r.state !== 'enter') return; const L = lesson(q), t = this.t, k = (t * .8) % 1, cut = r.state === 'cut' && !this.stroke;
    c.save(); c.translate(W / 2, 770 + OY); Art.tile(c, -258, -52, 516, 104, 'dark', { r: 18, b: 7 }); fit(c, L.text[0], 0, -14, 30, 464, { lw: 0, fill: '#ffd91f' }); fit(c, L.text[1], 0, 25, 25, 464, { lw: 0 });
    const n = `${q.les + 1}/${LESSONS.length} `, v = n + Lang.tr(L.name); c.font = fontOf(24); const w = c.measureText(v).width + 34; Art.tile(c, 240 - w, -88, w + 14, 48, 'red', { r: 14, b: 5, shadow: 0 }); Art.text(c, v, 247 - w / 2, -64, 24, { lw: 0 }); c.restore();
    if (L.id === 'cut') { c.setLineDash([12, 12]); Art.ell(c, W / 2, SEAT.y + 32 * SEAT.s + OY, FACE.rx * SEAT.s + 6, FACE.ry * SEAT.s + 6); c.strokeStyle = '#ff3b30'; c.lineWidth = 6; c.stroke(); c.setLineDash([]); }
    if (!cut || calm) return; const a = calm ? 1 : Math.sin(k * Math.PI), h = this.headAt(q);
    if (L.id === 'cut' || L.id === 'multi' && !r.ok) { const u = lerp(-2.75, -.4, k); hand(c, h.x + Math.cos(u) * 138, h.y + Math.sin(u) * 132, a); }
    if (L.id === 'item' && !r.ok && r.tutItem) hand(c, lerp(30, 150, k), 470 + OY, a);
    if (L.id === 'order') q.tufts.forEach(o => { if (o.keep && o.alive && o.sx != null) { Art.ell(c, o.sx, o.sy, 34 + Math.sin(t * 6) * 4, 34 + Math.sin(t * 6) * 4); c.strokeStyle = '#8dff9a'; c.lineWidth = 5; c.stroke(); } });
  };

  const { hub, hero, pause, result } = UI, BOOK = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M24 8C19 3 11 2 3 4v29c8-2 16-1 21 4 5-5 13-6 21-4V4c-8-2-16-1-21 4z" fill="#fff" stroke="#1d1433" stroke-width="4" stroke-linejoin="round"/><path d="M24 8v29M10 13c3-.4 6 0 8 1.5M10 21c3-.4 6 0 8 1.5M38 13c-3-.4-6 0-8 1.5M38 21c-3-.4-6 0-8 1.5" fill="none" stroke="#1d1433" stroke-width="3" stroke-linecap="round"/></svg>';
  Object.assign(UI, {
    hub() { if (Save.d.general && Tut.must()) return this.tutorial(); hub.call(this); },
    hero(d) { hero.call(this, d); const h = $('#menu .hero'); if (h) h.insertAdjacentHTML('beforeend', `<button class="tut" data-go="tutorial">${BOOK}<span>${Lang.tr('教學')}</span>${Save.d.tut ? '' : '<em class="dot" data-raw></em>'}</button>`); },
    tutorial() { // 說明頁；第一次遊玩時沒有返回鍵
      Game.run = null; $('#hud').hidden = true; const must = Tut.must(), d = Save.d; Music.start('hub');
      this.show(`${this.head('新手教學', must ? '' : 'hub')}<article class="scroll"><h2>理髮入門</h2><ol class="lessons">${LESSONS.map(L => `<li><b>${L.name}</b><span>${L.text[0]}</span></li>`).join('')}</ol></article><p class="tutgift">${d.tut ? '重玩不會再獲得獎勵' : `第一次完成獎勵：${TUTORIAL.gold} 金`}</p><button class="btn big wide" data-go="teach">開始教學</button>`);
    },
    teach() { this.hide(); this.cur = 'tut'; this.gear = {}; Game.start(TUT_STAGE, -1, gen(Save.d.general), {}); },
    pause() { pause.call(this); if (!Tut.on()) return; const b = $('#menu .modal [data-go^="brief:"]'), h = $('#menu .modal [data-go=hub]'); if (b) b.dataset.go = 'teach'; if (h && Tut.must()) h.remove(); },
    result(r) {
      if (!Tut.on(r)) return result.call(this, r); const d = Save.d, first = !d.tut; if (first) { d.tut = true; d.coins += TUTORIAL.gold; } d.tutorial = d.orderSeen = true; Save.write(); this.show('', 'veil');
      this.modal(`<h2 class="win">教學完成！</h2><p>${first ? `獲得 <b>${TUTORIAL.gold}</b> 金幣` : '重玩不會再獲得獎勵'}</p><p>想複習時，點軍寮右上角的「教學」</p><button class="btn" data-go="brief:0">挑戰第 1 關</button><button class="btn blue" data-go="hub">回軍寮</button>`);
    }
  });
}
