/* 開場剪刀「雙龍金剪」。只畫半把：原點是軸心，刀尖朝上，另一半由鏡射得到；合上時兩半拼成一個完整的龍頭。
   先畫成一張圖 (ready)，播放時只旋轉貼上，手機比較省力。其他款式的樣板在 tools/shears-studio.js。 */
const GoldShears = {
  lin(c, x0, y0, x1, y1, L) { const g = c.createLinearGradient(x0, y0, x1, y1); L.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (L.length - 1), s)); return g; },
  GOLD: ['#5e3505', '#c98a1c', '#ffe08a', '#fffbe0'],
  fill(c, f, lw = 4, s = '#1a0f12') { c.lineJoin = 'round'; if (lw) { c.lineWidth = lw * 2; c.strokeStyle = s; c.stroke(); } c.fillStyle = f; c.fill(); },
  /* 金屬圓管：由外而內四層，看起來有厚度 */
  tube(c, path, w, P, out = 5) { c.lineCap = c.lineJoin = 'round'; [[w + out * 2, '#1a0f12', 0], [w, P[0], 0], [w * .74, P[1], -w * .06], [w * .42, P[2], -w * .13], [w * .14, P[3], -w * .2]].forEach(([l, s, d]) => { c.save(); c.translate(d, d); c.beginPath(); path(c); c.lineWidth = l; c.strokeStyle = s; c.stroke(); c.restore(); }); },
  gem(c, x, y, r, a, b, rim = this.GOLD) { // 寶石：金爪座 + 切面 + 亮點
    c.beginPath(); c.arc(x, y, r * 1.42, 0, TAU); this.fill(c, this.lin(c, x - r, y - r, x + r, y + r, [rim[3], rim[2], rim[1], rim[0]]), 3); c.beginPath(); c.arc(x, y, r * 1.06, 0, TAU); c.fillStyle = '#1a0f12'; c.fill();
    const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.28, a); g.addColorStop(1, b); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = r * .08; for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; c.beginPath(); c.moveTo(x + Math.cos(q) * r * .45, y + Math.sin(q) * r * .45); c.lineTo(x + Math.cos(q) * r * .95, y + Math.sin(q) * r * .95); c.stroke(); }
    c.beginPath(); c.ellipse(x - r * .32, y - r * .42, r * .3, r * .17, -.6, 0, TAU); c.fillStyle = '#fff'; c.fill();
  },
  /* 刀身外形：w 刀背最寬處，belly 弧度。刀刃 x≈-5，刀尖 (−2,−350) */
  shape(c, w = 27, belly = 12) { c.beginPath(); c.moveTo(-6, 22); c.lineTo(-5, -300); c.quadraticCurveTo(-4, -332, -2, -352); c.bezierCurveTo(w * .55, -310, w + belly * .4, -230, w, -120); c.quadraticCurveTo(w - 4, -40, 18, 22); c.closePath(); },
  /* 刀身：底色 → 紋路 → 刀背金邊 → 開鋒亮面 */
  blade(c, o) {
    this.shape(c, o.w, o.belly); this.fill(c, this.lin(c, -8, 0, o.w + 4, 0, o.body), 5); c.save(); this.shape(c, o.w, o.belly); c.clip(); if (o.etch) o.etch(c);
    c.beginPath(); c.moveTo(-8, 30); c.lineTo(-8, -360); c.lineTo(0, -352); c.quadraticCurveTo(7, -250, 5, 30); c.closePath(); c.fillStyle = this.lin(c, -8, 0, 7, 0, o.edge); c.fill(); c.beginPath(); c.moveTo(-1, -346); c.quadraticCurveTo(7, -250, 5, 30); c.strokeStyle = 'rgba(20,10,20,.35)'; c.lineWidth = 1.6; c.stroke();
    if (o.rim) { this.shape(c, o.w, o.belly); c.strokeStyle = this.lin(c, 0, -350, 0, 20, o.rim); c.lineWidth = 9; c.stroke(); this.shape(c, o.w, o.belly); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.26)'; for (const [y, h] of [[-262, 44], [-206, 12]]) { c.beginPath(); c.moveTo(-10, y); c.lineTo(50, y - 40); c.lineTo(50, y - 40 + h); c.lineTo(-10, y + h); c.fill(); } c.restore();
  },
  curl(c, x, y, r, d = 1) { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU * 1.35, q = r * (1 - i / 30); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a * d) * q, y + Math.sin(a * d) * q); } c.stroke(); },
  drop(c, x, y, l, w, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w, -l * .25, w * .9, -l * .75, 0, -l); c.bezierCurveTo(-w * .5, -l * .7, -w * .7, -l * .25, 0, 0); c.restore(); },

  half(c, S) {
    const G = S.GOLD, ring = p => p.ellipse(-64, 152, 38, 54, .4, 0, TAU), neck = p => { p.moveTo(14, -10); p.bezierCurveTo(26, 44, -10, 70, -34, 104); };
    S.blade(c, { w: 25, body: ['#8a98b8', '#f4f8ff', '#aebbd6', '#5d6a8c'], edge: ['#fff', '#c9d6ee'], rim: G.slice(1), etch: c => { c.strokeStyle = 'rgba(190,125,20,.85)'; c.lineWidth = 2.4; for (let i = 0; i < 7; i++) S.curl(c, 16 - i * .6, -118 - i * 30, 8 - i * .5, i % 2 ? 1 : -1); } });
    S.tube(c, neck, 32, G); S.tube(c, ring, 22, G); c.strokeStyle = 'rgba(94,53,5,.8)'; c.lineWidth = 2.6; // 龍鱗
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, x = Math.cos(a) * 38, y = Math.sin(a) * 54, X = -64 + x * Math.cos(.4) - y * Math.sin(.4), Y = 152 + x * Math.sin(.4) + y * Math.cos(.4); c.beginPath(); c.arc(X, Y, 7, a + .4, a + 3.4); c.stroke(); }
    for (let i = 0; i < 5; i++) { const u = i / 4, x = 17 - u * u * 40, y = 14 + u * 74; for (const q of [-8, 2, 11]) { c.beginPath(); c.arc(x + q, y + q * .4, 7, -.2, 3); c.stroke(); } }
  },
  /* 龍頭的一半：在正中央 (x = 0) 切開，合上時拼成一個。最後才畫，兩半都不會被刀身蓋住 */
  head(c, S) {
    const G = S.GOLD, gold = (x0, y0, x1, y1) => S.lin(c, x0, y0, x1, y1, [G[3], G[2], G[1], G[0]]);
    for (const [x, y, l, w, a] of [[44, -8, 66, 14, 1.72], [42, 6, 64, 14, 2.1], [32, 20, 58, 14, 2.5], [14, 26, 50, 13, 2.95]]) { S.drop(c, x, y, l, w, a); S.fill(c, S.lin(c, x, y, x + Math.sin(a) * l, y - Math.cos(a) * l, ['#ffd45a', '#e2571c', '#8a1208']), 4); } // 火焰鬃毛
    S.tube(c, p => { p.moveTo(46, -26); p.bezierCurveTo(76, -26, 90, -56, 84, -98); }, 13, G, 4); S.tube(c, p => { p.moveTo(82, -52); p.quadraticCurveTo(104, -58, 108, -82); }, 9, G, 4); S.tube(c, p => { p.moveTo(46, -26); p.bezierCurveTo(76, -26, 90, -56, 84, -98); }, 13, G, 0); // 分岔的角
    S.tube(c, p => { p.moveTo(42, -108); p.bezierCurveTo(70, -122, 80, -152, 60, -176); }, 5, G, 3); // 龍鬚
    for (const [x, y, l, a] of [[12, -56, 20, -1.1], [17, -76, 23, -1], [23, -95, 17, -.9]]) { S.drop(c, x + 6, y + 2, l, 8, a); S.fill(c, S.lin(c, x + 6, y, x - 12, y - 8, ['#d9c9a0', '#fffdf2']), 3.4); } // 獠牙
    c.save(); c.beginPath(); c.rect(-1, -400, 400, 700); c.clip();
    c.beginPath(); c.moveTo(-1, 34); c.lineTo(-1, -34); c.quadraticCurveTo(10, -46, 15, -66); c.quadraticCurveTo(18, -92, 25, -106); c.quadraticCurveTo(32, -124, 47, -116); c.quadraticCurveTo(60, -104, 48, -90); c.quadraticCurveTo(52, -76, 62, -66); c.quadraticCurveTo(70, -44, 58, -28); c.quadraticCurveTo(60, 2, 36, 22); c.quadraticCurveTo(18, 36, -1, 38); c.closePath(); S.fill(c, gold(4, -90, 58, 26), 5);
    c.save(); c.clip(); c.lineWidth = 2.4; c.strokeStyle = 'rgba(110,62,6,.6)'; for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = i * 13 + (r % 2) * 6.5, y = -16 + r * 11; c.beginPath(); c.arc(x, y, 7, .1, 3.05); c.stroke(); } c.restore(); // 臉頰的鱗片
    c.strokeStyle = '#7a4a0a'; c.lineWidth = 3; for (const y of [-74, -84, -94]) { c.beginPath(); c.moveTo(30, y + 2); c.quadraticCurveTo(38, y - 5, 47, y + 1); c.stroke(); } c.beginPath(); c.ellipse(42, -106, 5.4, 3.6, -.7, 0, TAU); c.fillStyle = '#3a1a04'; c.fill(); // 鼻梁皺褶、鼻孔
    c.beginPath(); c.moveTo(13, -28); c.quadraticCurveTo(30, -58, 58, -54); c.quadraticCurveTo(50, -28, 30, -23); c.quadraticCurveTo(20, -22, 13, -28); c.closePath(); c.fillStyle = '#1a0608'; c.fill(); // 眼窩
    c.beginPath(); c.ellipse(37, -38, 14, 9.5, -.5, 0, TAU); const e = c.createRadialGradient(37, -38, 1, 37, -38, 14); e.addColorStop(0, '#fff2a8'); e.addColorStop(.35, '#ff5a2a'); e.addColorStop(1, '#a30010'); c.fillStyle = e; c.fill(); c.beginPath(); c.ellipse(37, -38, 2.6, 8.5, .25, 0, TAU); c.fillStyle = '#1a0204'; c.fill(); c.beginPath(); c.arc(32.5, -41.5, 2.6, 0, TAU); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.moveTo(7, -31); c.quadraticCurveTo(26, -62, 66, -72); c.quadraticCurveTo(62, -56, 46, -52); c.quadraticCurveTo(28, -48, 15, -26); c.closePath(); S.fill(c, gold(20, -66, 44, -36), 3.4); c.restore(); // 怒眉
  },
  ready() { return this.v || (this.v = [this.stamp('half'), this.stamp('head')]); },
  stamp(part) { const v = document.createElement('canvas'), Z = 2; v.width = 300 * Z; v.height = 660 * Z; const a = document.createElement('canvas'); a.width = v.width; a.height = v.height; const k = a.getContext('2d'); k.scale(Z, Z); k.translate(160, 372); this[part](k, this); const c = v.getContext('2d'); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 22; c.drawImage(a, 0, 0); a.width = a.height = 1; return v; },
  free() { if (this.v) { this.v.forEach(v => v.width = v.height = 1); this.v = null; } },
  draw(c, t) { // 0～.36 秒張開，.5 秒「喀嚓」合上
    const e = 1 - (1 - clamp((t - .36) / .14, 0, 1)) ** 3, open = t < .5 ? lerp(.5, .62, t / .35) * (1 - e) : 0, z = 1.2 + t * .2, X = W / 2, Y = H * .56, L = '255,178,50';
    const g = c.createRadialGradient(X, Y - 90, 10, X, Y - 90, 520); g.addColorStop(0, `rgba(${L},${t < .5 ? .5 : .85 - (t - .5) * .5})`); g.addColorStop(.5, `rgba(${L},.16)`); g.addColorStop(1, `rgba(${L},0)`); c.fillStyle = '#07060f'; c.fillRect(0, 0, W, H); c.fillStyle = g; c.fillRect(0, 0, W, H); Art.rays(c, X, Y - 40, 900, 16, `rgba(${L},.1)`, .1 + t * .4);
    c.save(); c.translate(X, Y); c.scale(z, z); for (const v of this.ready()) [-1, 1].forEach(k => { c.save(); c.rotate(k * open); c.scale(k, 1); c.drawImage(v, -160, -372, 300, 660); c.restore(); }); this.gem(c, 0, 0, 15, '#ff5a4a', '#8a0010'); c.restore();
    const f = t >= .5 ? Math.max(0, 1 - (t - .5) / .4) : 0; if (f) { const Q = Y - 230; c.save(); c.globalCompositeOperation = 'lighter'; const b = c.createRadialGradient(X, Q, 0, X, Q, 260); b.addColorStop(0, `rgba(255,255,255,${f})`); b.addColorStop(.25, `rgba(${L},${f * .5})`); b.addColorStop(1, `rgba(${L},0)`); c.fillStyle = b; c.fillRect(0, 0, W, H); c.restore(); }
  }
};
