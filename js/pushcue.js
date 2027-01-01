/* 剪完一位客人後的提示「客人殘影」：完成瞬間爆出星星與光圈、訂單蓋章，接著客人連椅子左右晃，殘影滑向兩邊，
   箭頭和手勢跟著推。字幕沒有底框，才不會被當成按鈕。晃動與殘影在 3D 畫面裡 (最下面)。
   頭的後方有旋轉的光芒 (3D，不會蓋住臉)。等越久提示越強烈。無雙中會自動推走，不顯示。BOSS 剪完直接過關，只有星星和光芒。 */
{ const { shorn, orderCard } = Game, STAR = ['#ffd91f', '#ffffff', '#5ce1ff', '#ff7ab0', '#8dff9a'];
  const star = (c, x, y, r, a, col) => { c.beginPath(); for (let i = 0; i < 8; i++) { const k = a + i * Math.PI / 4, d = i % 2 ? r * .36 : r; c.lineTo(x + Math.cos(k) * d, y + Math.sin(k) * d); } c.closePath(); Art.ink(c, col, 4); };
  Game.shorn = function (q) {
    shorn.call(this, q); const r = this.run; if (r.state !== 'done' || r.musouT) return;
    [784, 988, 1175, 1568].forEach((f, i) => Sound.tone(f, .22, 'triangle', .16, f, .1 + i * .07)); r.cueN = 0;
    r.stars = [...Array(lite() ? 12 : 26)].map((_, i) => { const a = i / (lite() ? 12 : 26) * TAU + rnd(-.1, .1), v = rnd(260, 620); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rnd(9, 20), w: rnd(-6, 6), L: rnd(.6, 1.05), col: STAR[i % STAR.length] }; });
  };
  Game.pushCue = function (c, r, q) {
    const t = calm ? .3 : this.t, st = r.st, h = this.headAt(q), bad = q.angry, u = clamp((st - .3) / .22, 0, 1), late = clamp((st - 1.8) / 1.2, 0, 1), beat = Math.sin(t * (7 + late * 5)), main = bad ? '#ff6b5e' : '#ffd91f';
    // 1. 完成瞬間：光圈 + 星星
    if (!bad && !calm) {
      [0, .1].forEach(d => { const k = clamp((st - d) / .5, 0, 1); if (k > 0 && k < 1) { Art.ell(c, h.x, h.y, 90 + k * 260, 90 + k * 260); c.globalAlpha = 1 - k; c.strokeStyle = d ? '#fff' : '#ffd91f'; c.lineWidth = 26 * (1 - k) + 2; c.stroke(); c.globalAlpha = 1; } });
      (r.stars || []).forEach(s => { const k = st / s.L; if (k >= 1) return; const e = 1 - (1 - k) ** 2; star(c, h.x + s.vx * e * .55, h.y + s.vy * e * .55 + 260 * k * k, s.r * (1 - k * k), s.w * k, s.col); });
      for (let i = 0; i < 6; i++) { const k = (t * .9 + i / 6) % 1, a = i * 2.4 + Math.floor(t * .9 + i / 6), z = Math.sin(k * Math.PI); star(c, h.x + Math.cos(a) * 150, h.y - 40 + Math.sin(a) * 120, 15 * z, 0, '#fff7c2'); } // 頭邊持續閃亮
    }
    if (u <= 0 || q.boss) return; c.save(); c.globalAlpha = u; // BOSS 剪完會直接過關，不必推
    // 2. 左右箭頭：客人晃向哪邊，哪邊就亮
    const w = calm ? 0 : this.cueRock(r), d = w < 0 ? -1 : 1, mid = h.y + 50;
    [-1, 1].forEach(s => { const on = calm ? 1 : clamp(.4 + s * w * .9, .3, 1), z = (1 + late * .15) * (.9 + on * .15); c.save(); c.globalAlpha = u * on; c.translate(W / 2 + s * (205 + on * 10), mid); c.scale(s * z, z); c.lineCap = c.lineJoin = 'round'; const a = () => { c.beginPath(); c.moveTo(-62, 30); c.quadraticCurveTo(-10, -34, 42, -2); c.moveTo(14, -32); c.lineTo(44, -1); c.lineTo(8, 20); c.stroke(); }; c.strokeStyle = INK; c.lineWidth = 20; a(); c.strokeStyle = bad ? '#ff8a7e' : on > .7 ? '#ffe45c' : '#fff'; c.lineWidth = 10; a(); c.restore(); });
    // 3. 推的手勢 + 沒有底框的字
    const ty = Math.min(868 + OY, H - (r.hot ? 232 : 152)), pop = u < 1 ? 1.5 - u * .5 : 1 + Math.max(0, beat) * (.03 + late * .05); Art.se(c, bad ? '客訴！先推走客人' : '推他一把！', W / 2, ty, 40, { fill: bad ? '#ff9a8e' : '#fff', stroke: '#2c1e0d', lw: 12, w: 470, scale: pop });
    c.translate(W / 2 + w * 118, Math.max(ty - 158, 604 + OY)); c.rotate(w * .3); c.scale(1.05, 1.05); c.beginPath(); c.roundRect(-13, -8, 26, 74, 13); Art.ink(c, '#fff', 6); c.beginPath(); c.roundRect(-26, 42, 62, 54, 20); Art.ink(c, '#fff', 6); c.beginPath(); c.roundRect(-9, 30, 18, 24, 6); c.fillStyle = '#fff'; c.fill(); c.restore();
    if (st > 1.8 + (r.cueN || 0) * 1.6 && !bad) { r.cueN = (r.cueN || 0) + 1; Sound.tone(988, .12, 'triangle', .1, 1318); } // 等太久時輕聲提醒
  };
  // 4. 訂單卡蓋上「合格」
  Game.orderCard = function (c, r) {
    orderCard.call(this, c, r); const q = r.q; if (r.state !== 'done' || q.angry) return; const k = clamp((r.st - .12) / .16, 0, 1); if (!k) return; const z = 2.4 - 1.4 * k;
    c.save(); c.globalAlpha = k; c.translate(454, 200 + OY); c.rotate(-.28); c.scale(z, z); Art.ell(c, 0, 0, 56, 56); c.fillStyle = 'rgba(255,253,244,.72)'; c.fill(); c.strokeStyle = '#e02020'; c.lineWidth = 8; c.stroke(); Art.ell(c, 0, 0, 45, 45); c.lineWidth = 3; c.stroke(); Art.text(c, q.mood === this.moodMax() && !q.scar ? '合格' : '完成', 0, 2, Lang.i === 2 ? 28 : 36, { lw: 0, fill: '#e02020' }); c.restore();
  };
}
/* 頭後方的光芒：柔光 + 兩層反向旋轉的光束，放在客人和武將之間。推走時往外擴散消失；客訴的客人沒有光芒 */
if (window.G3) {
  const T = THREE, { sync } = G3, tex = fn => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); fn(x); return new T.CanvasTexture(c); };
  const fade = (x, S) => { const g = x.createRadialGradient(0, 0, 50, 0, 0, 254); S.forEach(([k, v]) => g.addColorStop(k, v)); return g; };
  const beams = (n, w, S) => tex(x => { x.fillStyle = fade(x, S); for (let i = 0; i < n; i++) { const a = i / n * TAU, R = i % 2 ? 205 : 254, k = w * (i % 2 ? .7 : 1); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - k) * R, Math.sin(a - k) * R); x.lineTo(Math.cos(a + k) * R, Math.sin(a + k) * R); x.fill(); } });
  const build = () => {
    const g = new T.Group(), geo = new T.PlaneGeometry(1, 1), add = (map, size, i) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })); m.scale.setScalar(size); m.position.z = i; m.renderOrder = i; g.add(m); return m; };
    g.glow = add(tex(x => { x.fillStyle = fade(x, [[0, 'rgba(255,252,225,1)'], [.3, 'rgba(255,240,150,.95)'], [.55, 'rgba(255,205,40,.5)'], [1, 'rgba(255,190,0,0)']]); x.fillRect(-256, -256, 512, 512); }), 560, 1);
    g.back = add(beams(16, .075, [[0, 'rgba(255,170,0,1)'], [.6, 'rgba(255,170,0,.85)'], [1, 'rgba(255,150,0,0)']]), 760, 2);
    g.front = add(beams(12, .085, [[0, 'rgba(255,255,255,1)'], [.55, 'rgba(255,248,190,.95)'], [1, 'rgba(255,230,90,0)']]), 660, 3); return g;
  };
  G3.sync = function (dt) {
    sync.call(this, dt); const r = Game.run, q = r && r.q, on = !!q && r.state === 'done' && !q.angry && !r.musouT && !r.cut && (!r.over || r.win) && !(typeof Drama !== 'undefined' && Drama.on); let h = this.halo;
    if (!on && !(h && h.visible)) return; if (!h) { h = this.halo = build(); h.k = h.out = 0; this.scene.add(h); }
    if (on) { const m = this.guests.get(q); if (!m) return; if (h.q !== q) { h.q = q; h.k = 0; } h.out = 0; h.k = Math.min(1, h.k + dt * (calm ? 99 : 4)); m.head.getWorldPosition(h.position); h.position.z -= 95 * m.scale.x; h.s = m.scale.x * (q.boss ? .76 : .94); } // BOSS 坐得高，縮小一點才不會蓋到武將的臉
    else { h.out += dt * 4.5; if (!r || r.cut || r.over || h.out >= 1) { h.visible = false; h.q = null; return; } }
    const t = calm ? 0 : Game.t, late = on && !q.boss ? clamp((r.st - 1.8) / 1.2, 0, 1) : 0, u = h.k, pop = u < 1 ? 1 + Math.sin(u * Math.PI) * .22 : 1, beat = calm ? 0 : Math.sin(t * (5 + late * 4)) * (.035 + late * .035), a = u * (1 - h.out);
    h.visible = true; h.scale.setScalar(h.s * (u * pop + beat) * (1 + late * .1 + h.out * .7) + .001); h.quaternion.copy(this.cam.quaternion); h.back.rotation.z = -t * .35; h.front.rotation.z = t * (.55 + late * .5);
    h.glow.material.opacity = a; h.back.material.opacity = a * .8; h.front.material.opacity = a * (.85 + beat * 2); h.updateMatrixWorld(true);
  };
}
/* 客人晃動與殘影：剪完時把客人拍進一張 GPU 貼圖 (不讀回，不會卡)，再用兩張半透明的平面滑向兩邊 */
Game.cueRock = r => { const u = r.st - .3; return u <= 0 ? 0 : Math.sin(u * 2.6 + Math.max(0, r.st - 1.8) * 1.2) * Math.min(1, u * 4); }; // -1～1，等越久晃越快
if (window.G3) {
  const T = THREE, { sync } = G3, FW = 640, FH = 760, MAX = 46;
  const shot = (g, m) => {
    const R = g.r, S = g.ghost || (g.ghost = (() => { const t = new T.WebGLRenderTarget(320, 380); t.texture.encoding = R.outputEncoding; t.texture.generateMipmaps = false; const c = new T.OrthographicCamera(-FW / 2, FW / 2, FH / 2, -FH / 2, 1, 4000), geo = new T.PlaneGeometry(FW, FH), P = [1, 2].map(i => { const p = new T.Mesh(geo, new T.MeshBasicMaterial({ map: t.texture, transparent: true, depthWrite: false, toneMapped: false })); p.renderOrder = 6 - i; p.visible = false; g.scene.add(p); return p; }); return { t, c, P }; })());
    const off = [], col = new T.Color(), al = R.getClearAlpha(), bg = g.scene.background; R.getClearColor(col); g.scene.children.forEach(x => { if (x !== m && !x.isLight && !x.isBone && x.visible) { off.push(x); x.visible = false; } });
    S.mid = m.position.y - 110 * m.scale.y; S.c.position.set(m.position.x, S.mid, m.position.z + 1500); S.c.updateMatrixWorld(); g.scene.background = null; R.shadowMap.needsUpdate = false; R.setClearColor(0, 0); R.setRenderTarget(S.t); R.clear(); R.render(g.scene, S.c); R.setRenderTarget(null); R.setClearColor(col, al); g.scene.background = bg; off.forEach(x => x.visible = true); return S;
  };
  G3.sync = function (dt) {
    sync.call(this, dt); const r = Game.run, q = r && r.q, S = this.ghost; if (S) S.P.forEach(p => p.visible = false); if (!r) return;
    r.leaving.forEach(o => { const m = o.cueX && this.guests.get(o); if (m) { m.position.x += o.cueX * Math.max(0, 1 - o.outT * 5); m.updateMatrixWorld(true); } }); // 推走時從晃到的位置接著滑出去
    if (calm || !q || q.boss || r.state !== 'done' || r.musouT || r.cut || r.over || this.lost || r.st < .3) return; const m = this.guests.get(q); if (!m) return;
    if (q.ghostN !== 1) { q.ghostN = 1; if (!eco()) shot(this, m); } const w = Game.cueRock(r), a = Math.abs(w), d = w < 0 ? -1 : 1, x0 = m.position.x; m.position.x += q.cueX = w * MAX; m.rotation.z -= w * .05; m.updateMatrixWorld(true);
    if (this.ghost && !eco()) this.ghost.P.forEach((p, i) => { p.visible = a > .05; p.position.set(x0 + d * a * (85 + i * 80), this.ghost.mid, m.position.z - 70 - i * 8); p.rotation.z = -w * .07; p.material.opacity = a * (.72 - i * .26); p.updateMatrixWorld(true); });
  };
}
