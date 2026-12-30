/* 程式繪製的日式卡通美術：粗墨線 + 兩階賽璐珞上色。
   正式版要換成美術圖時，只要替換這裡的 draw* 函式即可，玩法程式不用動。 */
const INK = '#1d1433';
const TAU = Math.PI * 2;
const DISPLAY = '"Dela Gothic One","Noto Sans TC","Microsoft JhengHei",sans-serif';   // 大字、擬聲字
const UIFONT = '"Noto Sans TC","Microsoft JhengHei",sans-serif';                      // 小字 (筆畫多的字才看得清楚)
const fontOf = size => size < 50 ? `900 ${size}px ${UIFONT}` : `${size}px ${DISPLAY}`;

const Art = {
  ink(c, fill, lw = 6) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  },
  ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); },
  poly(c, pts, close = true) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); },
  shade(hex, k) { // k<0 變暗, k>0 變亮
    const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
    return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (t - v) * a)).join(',') + ')';
  },
  text(c, s, x, y, size, o = {}) {
    c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.scale || 1, o.scale || 1);
    c.font = fontOf(size); c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (o.out) { c.strokeStyle = o.out; c.lineWidth = (o.lw || size * .22) + size * .16; c.strokeText(s, 0, 0); }
    if (o.lw !== 0) { c.strokeStyle = o.stroke || INK; c.lineWidth = o.lw || size * .22; c.strokeText(s, 0, 0); }
    c.fillStyle = o.fill || '#fff'; c.fillText(s, 0, 0); c.restore();
  },

  /* ---------- 頭髮 ---------- */
  makeHair(style) {
    const H = [];
    const add = (x, y, r, kind = 'puff', front = false, a = null) => H.push({ x, y, r, kind, front, a: a ?? Math.atan2(y, x), alive: true, pop: 1 });
    const arc = (n, R, a0, a1, r, kind) => { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; add(Math.cos(a) * R, Math.sin(a) * R * 1.04 - 6, r, kind, false, a); } };
    const fringe = (kind = 'puff', r = 30) => { [[-58, -62], [-20, -76], [20, -76], [58, -62]].forEach(p => add(p[0], p[1], r, kind, true, Math.PI / 2 + p[0] * -.006)); };
    switch (style) {
      case 'afro': arc(8, 114, -195, 15, 40); fringe(); break;
      case 'bigafro': arc(11, 172, -205, 25, 46); arc(8, 112, -195, 15, 42); fringe(); break;
      case 'spiky': arc(10, 118, -192, 12, 38, 'spike'); fringe('spike', 27); break;
      case 'long': arc(7, 108, -172, -8, 38); [-1, 1].forEach(s => { add(s * 116, 28, 30); add(s * 120, 74, 30); add(s * 112, 120, 27); }); fringe(); break;
      case 'pomp': arc(5, 104, -196, -110, 34); add(104, -8, 26); [[-34, -92, 40], [14, -108, 44], [64, -112, 46], [112, -122, 46], [146, -94, 34]].forEach(p => add(p[0], p[1], p[2], 'puff', true)); break;
      case 'ronin': [-1, 1].forEach(s => { add(s * 100, -38, 32); add(s * 106, 6, 28); add(s * 62, -84, 32); }); add(0, -104, 32); add(0, -148, 30, 'spike'); add(-30, -160, 30, 'spike', false, -2.2); add(30, -160, 30, 'spike', false, -.94); break;
      case 'beard': arc(6, 110, -178, -2, 38); fringe('puff', 28); [150, 125, 102, 78, 55, 30].forEach(d => { const a = d * Math.PI / 180; add(Math.cos(a) * 112, Math.sin(a) * 122 + 8, 27, 'spike', true, a); }); break;
      case 'tower': [-1, 1].forEach(s => { add(s * 98, -34, 32); add(s * 104, 8, 26); }); [[-104, 3], [-150, 3], [-196, 2], [-238, 2], [-276, 1]].forEach(([y, n]) => { for (let i = 0; i < n; i++) add((i - (n - 1) / 2) * 52, y, 38); }); fringe('puff', 27); break;
      case 'lubu': arc(12, 126, -200, 20, 42, 'spike'); arc(5, 176, -150, -30, 38, 'spike'); fringe('spike', 28); add(-118, 72, 28, 'spike', false, 2.0); add(118, 72, 28, 'spike', false, 1.14); break;
    }
    return H;
  },
  tuftPath(c, t, r) {
    c.beginPath();
    if (t.kind === 'spike') {
      const cx = Math.cos(t.a), cy = Math.sin(t.a), px = -cy, py = cx, w = r * .86;
      const bx = t.x - cx * r * .9, by = t.y - cy * r * .9, tx = t.x + cx * r * 1.45 + px * r * .3, ty = t.y + cy * r * 1.45 + py * r * .3;
      c.moveTo(bx + px * w, by + py * w);
      c.quadraticCurveTo(t.x + px * w * 1.15, t.y + py * w * 1.15, tx, ty);
      c.quadraticCurveTo(t.x - px * w * .7, t.y - py * w * .7, bx - px * w, by - py * w);
      c.closePath();
    } else c.arc(t.x, t.y, r, 0, TAU);
  },
  drawHair(c, tufts, color, front) {
    const L = tufts.filter(t => t.alive && t.front === front);
    if (!L.length) return;
    c.strokeStyle = INK; c.lineWidth = 13; c.lineJoin = 'round';
    L.forEach(t => { this.tuftPath(c, t, t.r * t.pop); c.stroke(); });
    c.fillStyle = color; L.forEach(t => { this.tuftPath(c, t, t.r * t.pop); c.fill(); });
    c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = this.shade(color, .38);
    L.forEach(t => {
      c.beginPath();
      if (t.kind === 'spike') { const x = Math.cos(t.a), y = Math.sin(t.a); c.moveTo(t.x - x * t.r * .25, t.y - y * t.r * .25); c.lineTo(t.x + x * t.r * .6, t.y + y * t.r * .6); }
      else c.arc(t.x, t.y, t.r * .58, -2.6, -1.5);
      c.stroke();
    });
  },
  /* 剪完後的爆笑成品 */
  finalHair(c, kind, color, s) {
    c.save(); c.translate(0, -92); c.scale(s, s);
    if (kind === 0) { // 光頭閃亮
      c.translate(38, 26); this.star(c, 26); this.ink(c, '#fff', 4);
    } else if (kind === 1) { // 月代頭
      c.beginPath(); c.roundRect(-14, -44, 28, 50, 12); this.ink(c, color); this.ell(c, 14, -48, 32, 14, -.15); this.ink(c, color); c.fillStyle = '#e8392f'; c.fillRect(-15, -18, 30, 9);
    } else if (kind === 2) { // 愛心頭
      c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(-88, -34, -44, -92, 0, -52); c.bezierCurveTo(44, -92, 88, -34, 0, 16); this.ink(c, color);
    } else if (kind === 3) { // 盆栽頭
      this.poly(c, [[-9, 12], [9, 12], [5, -30], [-5, -30]]); this.ink(c, '#7a4a21', 5);
      [[-26, -34, 22], [26, -34, 22], [0, -56, 26]].forEach(p => { this.ell(c, p[0], p[1], p[2], p[2] * .8); this.ink(c, '#35b35f', 5); });
    } else { // 富士山頭
      this.poly(c, [[-58, 18], [-18, -62], [18, -62], [58, 18]]); this.ink(c, '#2f6fe0'); this.poly(c, [[-30, -38], [-18, -62], [18, -62], [30, -38], [12, -28], [0, -40], [-12, -28]]); this.ink(c, '#fff', 4);
    }
    c.restore();
  },

  /* ---------- 臉 ---------- */
  headPath(c) { c.beginPath(); c.moveTo(-96, -20); c.bezierCurveTo(-96, -134, 96, -134, 96, -20); c.bezierCurveTo(96, 54, 50, 100, 0, 100); c.bezierCurveTo(-50, 100, -96, 54, -96, -20); c.closePath(); },
  drawHead(c, o) {
    const sh = this.shade(o.skin, -.2);
    [-1, 1].forEach(s => { this.ell(c, s * 96, 12, 18, 23); this.ink(c, o.skin); });
    this.headPath(c); this.ink(c, o.skin, 7);
    c.save(); this.headPath(c); c.clip(); c.fillStyle = sh; c.beginPath(); c.rect(-130, -140, 260, 280); c.ellipse(-16, -14, 102, 106, 0, 0, TAU, true); c.fill();
    if (o.stubble) { c.fillStyle = o.stubble; c.globalAlpha = .2; c.beginPath(); c.ellipse(0, -76, 104, 48, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    c.restore();
    this.headPath(c); this.ink(c, null, 7);
    this.drawFace(c, o);
  },
  drawFace(c, o) {
    const e = o.expr || 'normal', t = o.t || 0, ink = (l = 6) => this.ink(c, null, l);
    // 腮紅
    if (e !== 'hurt') { c.fillStyle = 'rgba(255,80,90,.35)'; [-1, 1].forEach(s => { this.ell(c, s * 62, 44, 17, 10); c.fill(); }); }
    // 眉
    const by = e === 'hurt' || e === 'scared' ? -40 : e === 'happy' ? -30 : -22, tilt = { angry: 12, cool: 7, scared: -9, hurt: -10, normal: o.brow || 0 }[e] || 0;
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 18, by + tilt); c.lineTo(s * 54, by - tilt); ink(o.thick || 9); });
    // 眼
    [-1, 1].forEach(s => {
      const x = s * 36, y = 10;
      if (o.eyes === 'patch' && s > 0) { this.ell(c, x, y, 25, 22); this.ink(c, INK, 4); c.beginPath(); c.moveTo(-90, -48); c.lineTo(92, 26); ink(6); return; }
      if (e === 'happy') { c.beginPath(); c.arc(x, y + 8, 16, Math.PI * 1.08, Math.PI * 1.92); ink(8); }
      else if (e === 'sleep') { c.beginPath(); c.arc(x, y - 4, 16, .2, Math.PI - .2); ink(7); }
      else if (e === 'hurt') { this.ell(c, x, y - 4, s > 0 ? 31 : 25, s > 0 ? 31 : 25); this.ink(c, '#fff', 5); this.ell(c, x + Math.sin(t * 40) * 3, y - 4, 5, 5); this.ink(c, INK, 0); }
      else if (e === 'scared') { this.ell(c, x, y, 21, 23); this.ink(c, '#fff', 5); this.ell(c, x + (o.lookX || 0) * 9, y + (o.lookY || 0) * 9, 7, 8); this.ink(c, INK, 0); }
      else if (o.eyes === 'slim' || e === 'cool' && o.eyes !== 'pretty' && o.eyes !== 'round') { c.beginPath(); c.moveTo(x - 20, y - s * 5); c.quadraticCurveTo(x, y - 13, x + 20, y + s * -5 + (s > 0 ? 0 : 0)); c.quadraticCurveTo(x, y + 14, x - 20, y - s * 5); this.ink(c, '#fff', 5); this.ell(c, x, y - 1, 7, 8); this.ink(c, INK, 0); }
      else if (e === 'angry') { c.beginPath(); c.moveTo(x - s * 20, y); c.lineTo(x + s * 20, y - 15); c.quadraticCurveTo(x + s * 20, y + 18, x, y + 16); c.quadraticCurveTo(x - s * 18, y + 15, x - s * 20, y); this.ink(c, '#fff', 5); this.ell(c, x, y + 3, 6, 7); this.ink(c, '#e8392f', 3); }
      else {
        const p = o.eyes === 'pretty', blink = (t % 3.4) < .12;
        if (blink) { c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x + 13, y); ink(6); return; }
        this.ell(c, x, y, p ? 15 : 12, p ? 21 : 17); this.ink(c, INK, 0); this.ell(c, x - 4, y - 7, 5, 6); this.ink(c, '#fff', 0); this.ell(c, x + 4, y + 7, 3, 3); this.ink(c, '#fff', 0);
        if (p) { c.beginPath(); c.moveTo(x - s * 12, y - 19); c.quadraticCurveTo(x + s * 8, y - 27, x + s * 22, y - 13); ink(6); }
      }
    });
    // 鼻
    c.beginPath(); c.moveTo(-5, 34); c.quadraticCurveTo(0, 40, 6, 34); ink(4);
    // 嘴
    if (e === 'happy') { c.beginPath(); c.moveTo(-28, 50); c.quadraticCurveTo(0, 58, 28, 50); c.quadraticCurveTo(22, 86, 0, 86); c.quadraticCurveTo(-22, 86, -28, 50); this.ink(c, '#a3182b', 5); this.ell(c, 0, 76, 12, 6); this.ink(c, '#ff8a8a', 0); }
    else if (e === 'hurt') { c.beginPath(); c.roundRect(-34, 50, 68, 34, 14); this.ink(c, '#fff', 5); c.beginPath(); c.moveTo(-34, 67); c.lineTo(34, 67); [-17, 0, 17].forEach(x => { c.moveTo(x, 50); c.lineTo(x, 84); }); ink(3); }
    else if (e === 'scared') { c.beginPath(); c.moveTo(-26, 64); for (let i = 0; i < 6; i++) c.lineTo(-21 + i * 9, i % 2 ? 70 : 57); ink(5); }
    else if (e === 'sleep') { this.ell(c, 0, 64, 10, 13); this.ink(c, '#a3182b', 5); const r = 14 + Math.sin(t * 3) * 7; this.ell(c, 14 + r * .6, 40 + r * .3, r, r); this.ink(c, 'rgba(190,235,255,.85)', 3); }
    else if (e === 'angry') { c.beginPath(); c.moveTo(-30, 72); c.quadraticCurveTo(0, 44, 30, 72); c.quadraticCurveTo(0, 82, -30, 72); this.ink(c, '#fff', 5); }
    else if (e === 'cool') { c.beginPath(); c.moveTo(-14, 62); c.quadraticCurveTo(8, 70, 24, 54); ink(6); }
    else { c.beginPath(); c.moveTo(-14, 62); c.quadraticCurveTo(0, 56 + Math.sin(t * 2) * 3, 14, 62); ink(6); }
    if (o.stache) { [-1, 1].forEach(s => { c.beginPath(); c.moveTo(0, 46); c.quadraticCurveTo(s * 22, 36, s * 44, 56); c.quadraticCurveTo(s * 20, 58, 0, 52); this.ink(c, o.stache, 3); }); }
    // 汗、淚、傷
    if (e === 'scared') { c.beginPath(); const y = -14 + (t * 60 % 30); c.moveTo(78, y); c.quadraticCurveTo(94, y + 26, 78, y + 28); c.quadraticCurveTo(64, y + 26, 78, y); this.ink(c, '#7fd8ff', 4); }
    if (e === 'hurt') { [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 50, 28); c.quadraticCurveTo(s * 110, 20 + Math.sin(t * 20) * 8, s * 122, 78); c.quadraticCurveTo(s * 92, 60, s * 50, 28); this.ink(c, '#7fd8ff', 4); }); }
    if (o.scar) { for (let i = 0; i < Math.min(o.scar, 3); i++) { c.save(); c.translate([-54, 56, 4][i], [60, 58, -46][i]); c.rotate([.4, -.5, .1][i]); c.beginPath(); c.roundRect(-20, -8, 40, 16, 7); this.ink(c, '#ffd9a0', 4); c.fillStyle = '#e39c5b'; c.fillRect(-7, -5, 14, 10); c.restore(); } }
  },

  /* ---------- 客人 ---------- */
  drawBody(c, q) { // 圍布 + 椅子, 原點 = 頭中心
    c.beginPath(); c.roundRect(-118, 96, 236, 170, 34); this.ink(c, '#c5283d', 7);
    c.beginPath(); c.moveTo(-34, 96); c.bezierCurveTo(-120, 110, -158, 170, -166, 262); c.quadraticCurveTo(0, 292, 166, 262); c.bezierCurveTo(158, 170, 120, 110, 34, 96); c.closePath(); this.ink(c, '#fffdf4', 7);
    c.save(); c.clip(); c.fillStyle = q.cape; c.globalAlpha = .9;
    for (let y = 150, k = 0; y < 300; y += 36, k++) for (let x = -170 + (k % 2) * 28; x < 180; x += 56) { c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = 'rgba(29,20,51,.13)'; c.beginPath(); c.moveTo(60, 90); c.quadraticCurveTo(110, 180, 96, 300); c.lineTo(200, 300); c.lineTo(200, 90); c.fill(); c.restore();
    c.beginPath(); c.roundRect(-46, 88, 92, 22, 11); this.ink(c, q.cape, 6);
  },
  drawHand(c, side, wob, skin) { // 抓癢的手, 以頭為原點
    const x = side * (66 + wob * 10), y = -98 + wob * 6;
    c.beginPath(); c.moveTo(side * 150, 170); c.quadraticCurveTo(side * 214, 0, x + side * 26, y + 8); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 52; c.stroke(); c.strokeStyle = skin; c.lineWidth = 38; c.stroke();
    this.ell(c, x, y, 36, 30); this.ink(c, skin, 6);
    for (let i = 0; i < 4; i++) { this.ell(c, x - side * (24 + (i === 0 || i === 3 ? -4 : 4)), y - 22 + i * 15, 17, 9, side * .1); this.ink(c, skin, 5); }
    return { x, y, r: 38 };
  },

  /* ---------- 工具(武器) 原點 = 握把, 朝上 ---------- */
  drawTool(c, kind, color, open = .2) {
    if (kind === 'scissors') {
      [-1, 1].forEach(s => { c.save(); c.translate(0, -50); c.rotate(s * open);
        c.beginPath(); c.moveTo(-11, 14); c.lineTo(-13 * s - 1, -120); c.quadraticCurveTo(6 * s, -150, 12 * s, -110); c.lineTo(11, 14); c.closePath(); this.ink(c, s < 0 ? '#cfdbe8' : '#f4f9ff', 6);
        this.ell(c, -s * 22, 48, 24, 30, s * .3); c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = color; c.stroke(); c.restore(); });
      this.ell(c, 0, -50, 10, 10); this.ink(c, '#ffc51f', 5);
    } else if (kind === 'razor') {
      c.beginPath(); c.roundRect(-9, -70, 18, 170, 9); this.ink(c, color, 6);
      c.beginPath(); c.moveTo(-16, -62); c.lineTo(-20, -176); c.quadraticCurveTo(46, -190, 56, -140); c.quadraticCurveTo(52, -90, 18, -62); c.closePath(); this.ink(c, '#f4f9ff', 6);
      c.beginPath(); c.moveTo(-10, -82); c.lineTo(-12, -160); c.lineTo(8, -164); c.lineTo(8, -80); c.fillStyle = '#b9c9da'; c.fill();
      c.beginPath(); c.roundRect(-22, -72, 44, 18, 8); this.ink(c, '#ffc51f', 5);
    } else {
      c.beginPath(); c.roundRect(-26, -96, 52, 160, 20); this.ink(c, color, 6);
      c.beginPath(); c.roundRect(-34, -122, 68, 30, 6); this.ink(c, '#cfdbe8', 6);
      for (let i = -2; i <= 2; i++) { this.poly(c, [[i * 13 - 7, -122], [i * 13 + 7, -122], [i * 13, -148]]); this.ink(c, '#f4f9ff', 4); }
      this.ell(c, 0, -56, 11, 11); this.ink(c, '#ffc51f', 5);
    }
  },

  /* ---------- 玩家武將 原點 = 頭中心 ---------- */
  drawGeneral(c, g, o = {}) {
    const nat = NATIONS[g.nation], L = g.look, t = o.t || 0, sw = o.swing || 0, dir = o.dir || 1, hair = g.hair, bob = Math.sin(t * 3) * 3;
    c.save(); c.translate(0, bob);
    // 後髮
    if (L.hat === 'pony') { c.beginPath(); c.moveTo(-88, -60); c.bezierCurveTo(-160, 60, -130, 150, -96, 190); c.lineTo(96, 190); c.bezierCurveTo(130, 150, 160, 60, 88, -60); c.closePath(); this.ink(c, hair, 7); c.beginPath(); c.moveTo(0, -118); c.bezierCurveTo(70, -210, 170, -150, 150, -40); c.bezierCurveTo(130, -100, 70, -120, 20, -100); c.closePath(); this.ink(c, hair, 7); }
    if (L.hat === 'buns') [-1, 1].forEach(s => { this.ell(c, s * 82, -98, 40, 40); this.ink(c, hair, 7); c.beginPath(); c.arc(s * 82, -98, 20, .4, 4); this.ink(c, null, 4); this.poly(c, [[s * 74, -66], [s * 118, -22], [s * 98, -14], [s * 90, 10], [s * 66, -52]]); this.ink(c, nat.color, 5); });
    if (L.hat === 'spikes') { const sp = [-200, -172, -144, -116, -90, -64, -36, -8, 20].map(d => { const a = d * Math.PI / 180; return { x: Math.cos(a) * 100, y: Math.sin(a) * 100, r: 44, a, kind: 'spike', alive: true, pop: 1, front: false }; }); this.drawHair(c, sp, hair, false); }
    if (L.beard === 'wild') { const sp = [165, 140, 115, 90, 65, 40, 15].map(d => { const a = d * Math.PI / 180; return { x: Math.cos(a) * 100, y: Math.sin(a) * 96, r: 38, a, kind: 'spike', alive: true, pop: 1, front: false }; }); this.drawHair(c, sp, hair, false); }
    // 身體: 鎧甲 + 圍裙
    c.beginPath(); c.moveTo(-56, 90); c.bezierCurveTo(-130, 100, -138, 170, -120, 300); c.lineTo(120, 300); c.bezierCurveTo(138, 170, 130, 100, 56, 90); c.closePath(); this.ink(c, nat.color, 7);
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 60, 98); c.quadraticCurveTo(s * 160, 92, s * 164, 176); c.quadraticCurveTo(s * 118, 188, s * 84, 164); c.closePath(); this.ink(c, nat.dark, 6); c.beginPath(); c.moveTo(s * 84, 138); c.quadraticCurveTo(s * 124, 154, s * 160, 146); c.strokeStyle = '#ffc51f'; c.lineWidth = 6; c.stroke(); });
    c.beginPath(); c.moveTo(-62, 128); c.lineTo(62, 128); c.lineTo(78, 300); c.lineTo(-78, 300); c.closePath(); this.ink(c, '#fffdf4', 6);
    this.ell(c, 0, 206, 34, 34); this.ink(c, nat.color, 5); this.text(c, nat.name, 0, 208, 40, { lw: 0 });
    // 左手叉腰
    c.beginPath(); c.moveTo(-dir * 128, 166); c.quadraticCurveTo(-dir * 186, 226, -dir * 96, 250); c.strokeStyle = INK; c.lineWidth = 44; c.lineCap = 'round'; c.stroke(); c.strokeStyle = nat.color; c.lineWidth = 31; c.stroke();
    // 頭
    this.drawHead(c, { skin: g.skin, expr: o.expr || 'cool', eyes: L.eyes, t, thick: L.beard === 'wild' ? 14 : 10, stache: ['goatee', 'stache', 'long', 'wild'].includes(L.beard) ? hair : null });
    if (L.beard === 'long') { c.beginPath(); c.moveTo(-60, 70); c.quadraticCurveTo(-30, 80, 0, 78); c.quadraticCurveTo(30, 80, 60, 70); c.quadraticCurveTo(58, 170, 8 + Math.sin(t * 2) * 8, 236); c.quadraticCurveTo(-54, 170, -60, 70); this.ink(c, hair, 6); c.beginPath(); c.moveTo(-18, 100); c.lineTo(-6, 176); c.moveTo(20, 100); c.lineTo(10, 170); c.strokeStyle = this.shade(hair, .35); c.lineWidth = 4; c.stroke(); }
    if (L.beard === 'goatee') { c.beginPath(); c.moveTo(-15, 78); c.lineTo(15, 78); c.lineTo(3, 132); c.closePath(); this.ink(c, hair, 5); }
    // 前髮 / 頭飾
    const cap = (y = -40) => { c.beginPath(); c.moveTo(-98, y); c.bezierCurveTo(-100, -138, 100, -138, 98, y); };
    if (L.hat === 'scarf') { cap(-34); c.quadraticCurveTo(0, -78, -98, -34); this.ink(c, '#1f9e5a', 7); c.beginPath(); c.moveTo(-50, -106); c.quadraticCurveTo(0, -176, 50, -106); c.closePath(); this.ink(c, '#27bd6d', 6); this.ell(c, 0, -84, 13, 13); this.ink(c, '#ffc51f', 5); }
    if (L.hat === 'band') { cap(-40); c.lineTo(70, -62); c.lineTo(52, -44); c.lineTo(28, -68); c.lineTo(0, -46); c.lineTo(-28, -68); c.lineTo(-52, -44); c.lineTo(-70, -62); c.closePath(); this.ink(c, hair, 7); this.ell(c, 0, -134, 32, 26); this.ink(c, hair, 7); c.beginPath(); c.roundRect(-24, -122, 48, 16, 7); this.ink(c, '#e8392f', 5); }
    if (L.hat === 'crown') { cap(-36); c.quadraticCurveTo(50, -72, 0, -50); c.quadraticCurveTo(-50, -72, -98, -36); this.ink(c, hair, 7); c.beginPath(); c.roundRect(-34, -168, 68, 56, 10); this.ink(c, '#ffc51f', 6); this.ell(c, 0, -140, 11, 11); this.ink(c, '#e8392f', 4); c.beginPath(); c.moveTo(-76, -148); c.lineTo(76, -148); this.ink(c, null, 12); c.strokeStyle = '#ffe89a'; c.lineWidth = 4; c.stroke(); }
    if (L.hat === 'spikes') { cap(-38); c.lineTo(60, -58); c.lineTo(30, -34); c.lineTo(6, -66); c.lineTo(-30, -36); c.lineTo(-58, -62); c.closePath(); this.ink(c, hair, 7); }
    if (L.hat === 'pony' || L.hat === 'buns') { cap(-20); c.quadraticCurveTo(86, -56, 44, -72); c.quadraticCurveTo(20, -34, -20, -30); c.quadraticCurveTo(-4, -52, -4, -70); c.quadraticCurveTo(-70, -60, -98, -20); this.ink(c, hair, 7); c.beginPath(); c.arc(-20, -30, 66, -2.2, -1.5); c.strokeStyle = this.shade(hair, .4); c.lineWidth = 7; c.stroke(); if (L.hat === 'pony') { c.beginPath(); c.roundRect(-20, -138, 42, 24, 9); this.ink(c, '#ffc51f', 5); } }
    // 持刀手
    const a = dir * (.55 + Math.sin(sw * Math.PI) * 2.0), hx = dir * (178 - Math.sin(sw * Math.PI) * 70), hy = 150 + Math.sin(sw * Math.PI) * 60;
    c.beginPath(); c.moveTo(dir * 126, 160); c.quadraticCurveTo(dir * 164, 200, hx, hy); c.strokeStyle = INK; c.lineWidth = 44; c.stroke(); c.strokeStyle = nat.color; c.lineWidth = 31; c.stroke();
    c.save(); c.translate(hx, hy); c.rotate(a); this.drawTool(c, g.weapon, nat.color, .1 + Math.abs(Math.sin(t * 5)) * .22); c.restore();
    this.ell(c, hx, hy, 25, 23); this.ink(c, g.skin, 6);
    c.restore();
  },

  /* ---------- 圖示 ---------- */
  star(c, r, n = 4, k = .3) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, R = i % 2 ? r * k : r; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } c.closePath(); },
  drawItem(c, k, t = 0) { // 半徑約 34
    if (k === 'bomb') { this.ell(c, 0, 5, 29, 29); this.ink(c, '#3a3357', 6); this.ell(c, -10, -6, 7, 5, -.6); this.ink(c, '#fff', 0); c.beginPath(); c.moveTo(14, -20); c.quadraticCurveTo(22, -40, 36, -32); this.ink(c, null, 6); c.save(); c.translate(38, -32); c.rotate(t * 6); this.star(c, 15, 6, .5); this.ink(c, '#ffc51f', 4); c.restore(); [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 4, 6); c.lineTo(s * 17, 0); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }); }
    if (k === 'clock') { [-1, 1].forEach(s => { this.ell(c, s * 20, -24, 11, 11); this.ink(c, '#ffc51f', 5); }); this.ell(c, 0, 2, 30, 30); this.ink(c, '#22b8cf', 6); this.ell(c, 0, 2, 20, 20); this.ink(c, '#fff', 4); c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 2); c.lineTo(10, 6); this.ink(c, null, 5); }
    if (k === 'bolt') { this.poly(c, [[6, -36], [-24, 6], [-4, 6], [-10, 36], [24, -8], [4, -8], [16, -36]]); this.ink(c, '#ffd91f', 6); }
    if (k === 'heart') { c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-56, -8, -26, -46, 0, -18); c.bezierCurveTo(26, -46, 56, -8, 0, 30); this.ink(c, '#ff4d6d', 6); this.ell(c, -15, -11, 7, 5, -.6); this.ink(c, '#fff', 0); }
    if (k === 'box') { c.beginPath(); c.roundRect(-29, -27, 58, 56, 9); this.ink(c, '#ff9f1c', 6); this.text(c, '?', 0, 3, 42, { lw: 7 }); }
  },
  scissorIcon(c, x, y, s, on) { c.save(); c.translate(x, y); c.rotate(.5); c.scale(s, s); c.globalAlpha = on ? 1 : .35; this.drawTool(c, 'scissors', on ? '#ff4d6d' : '#8a84a0', .3); c.restore(); },
  miniFace(c, x, y, s, q) { c.save(); c.translate(x, y); c.scale(s, s); this.drawHair(c, q.tufts, q.color, false); this.headPath(c); this.ink(c, q.skin, 16); this.drawHair(c, q.tufts, q.color, true); [-1, 1].forEach(k => { this.ell(c, k * 34, 16, 12, 16); this.ink(c, INK, 0); }); c.restore(); },
  bubble(c, s, x, y, o = {}) {
    const size = o.size || 24; c.save(); c.font = fontOf(size); const w = c.measureText(s).width / 2 + 24, h = size / 2 + 17;
    x = Math.max(w + 8, Math.min(532 - w, x)); c.translate(x, y); const k = o.scale ?? 1; c.scale(k, k);
    if (o.burst) { c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 1.05 : 1.42; c.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * 1.25 * r); } c.closePath(); this.ink(c, o.fill || '#ffd91f', 6); }
    else { c.beginPath(); c.roundRect(-w, -h, w * 2, h * 2, h); this.ink(c, '#fff', 11); const tx = o.tail ?? -w * .4; this.poly(c, [[tx - 12, -h + 4], [tx + 14, -h + 4], [tx - 8, -h - 22]]); this.ink(c, '#fff', 5); c.beginPath(); c.roundRect(-w + 3, -h + 3, w * 2 - 6, h * 2 - 6, h - 3); c.fillStyle = '#fff'; c.fill(); }
    c.fillStyle = o.color || INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 1); c.restore();
  },
  rays(c, x, y, R, n, col, rot = 0) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + Math.PI / n) * R, y + Math.sin(a + Math.PI / n) * R); c.fill(); } },
  halftone(c, x0, y0, w, h, col, flip) { c.fillStyle = col; for (let j = 0; j * 15 < h; j++) for (let i = 0; i * 18 < w; i++) { const k = flip ? 1 - j * 15 / h : j * 15 / h; if (k > .06) { c.beginPath(); c.arc(x0 + i * 18 + (j % 2) * 9, y0 + j * 15, k * 6.4, 0, TAU); c.fill(); } } },

  /* ---------- 戰國理髮店背景 (預先繪製) ---------- */
  drawShop(c, W, H, pal) {
    const oy = (H - 960) / 2, floor = oy + 720;
    c.fillStyle = pal[0]; c.fillRect(0, 0, W, H); this.rays(c, W / 2, oy + 330, 900, 16, pal[1], .1);
    this.ell(c, W / 2, oy + 330, 165, 165); c.fillStyle = pal[2]; c.fill();
    this.halftone(c, 0, floor - 230, W, 230, 'rgba(29,20,51,.13)');
    // 紙門
    [-1, 1].forEach(s => { const x = s < 0 ? -20 : W - 88; c.beginPath(); c.rect(x, oy + 150, 108, 575); this.ink(c, '#fff6df', 7); c.beginPath(); for (let y = oy + 246; y < floor; y += 96) { c.moveTo(x, y); c.lineTo(x + 108, y); } c.moveTo(x + 54, oy + 150); c.lineTo(x + 54, oy + 530); this.ink(c, null, 5); c.beginPath(); c.rect(x, oy + 630, 108, 95); this.ink(c, '#a5673f', 6); });
    // 三色燈
    [-1, 1].forEach(s => { const x = W / 2 + s * 212, y = oy + 262; c.save(); c.beginPath(); c.roundRect(x - 20, y, 40, 190, 12); c.fillStyle = '#fff'; c.fill(); c.clip(); for (let i = -2; i < 9; i++) { this.poly(c, [[x - 20, y + i * 48 + 30], [x + 20, y + i * 48], [x + 20, y + i * 48 + 17], [x - 20, y + i * 48 + 47]]); c.fillStyle = i % 2 ? '#e8392f' : '#2f6fe0'; c.fill(); } c.restore(); c.beginPath(); c.roundRect(x - 20, y, 40, 190, 12); this.ink(c, null, 6);[y - 12, y + 186].forEach(k => { c.beginPath(); c.roundRect(x - 27, k, 54, 20, 7); this.ink(c, '#ffc51f', 6); }); });
    // 樑 + 暖簾
    c.beginPath(); c.rect(-10, -10, W + 20, oy + 122); this.ink(c, '#6b3a2a', 7);
    for (let i = 0; i < 5; i++) { const x = i * 108; c.beginPath(); c.moveTo(x + 3, oy + 108); c.lineTo(x + 105, oy + 108); c.lineTo(x + 101, oy + 178); c.quadraticCurveTo(x + 54, oy + 190, x + 7, oy + 178); c.closePath(); this.ink(c, pal[3], 6); this.text(c, '亂剪斬無雙'[i], x + 54, oy + 146, 42, { lw: 0, fill: '#fff6df' }); }
    // 榻榻米
    c.beginPath(); c.rect(-10, floor, W + 20, H - floor + 10); this.ink(c, '#b9c25c', 7); c.beginPath(); [-260, -90, 90, 260].forEach(k => { c.moveTo(W / 2 + k * .8, floor); c.lineTo(W / 2 + k * 1.9, H); }); c.strokeStyle = '#5f7a34'; c.lineWidth = 12; c.stroke();
    c.beginPath(); c.moveTo(0, floor + 88); c.lineTo(W, floor + 88); c.lineWidth = 9; c.stroke();
  }
};
