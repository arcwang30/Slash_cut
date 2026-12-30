/* 2D 繪圖工具：文字、對話框、來客小頭像、介面圖示，以及髮型的髮束配置 (3D 也用這份)。角色與場景在 chars3d.js、scene3d.js。 */
const INK = '#1d1433';
const TAU = Math.PI * 2;
const DISPLAY = '"Dela Gothic One","Noto Sans TC","Microsoft JhengHei",sans-serif';   // 大字、擬聲字
let UIFONT = '"Noto Sans TC","Microsoft JhengHei",sans-serif';                      // 小字 (筆畫多的字才看得清楚)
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

  /* ---------- 斜切色塊與提示條 (赤焰戰旗風格) ---------- */
  slab(c, x, y, w, h, col, o = {}) { const k = h * .18, P = [[x + k, y], [x + w, y], [x + w - k, y + h], [x, y + h]]; if (o.shadow !== 0) { this.poly(c, P.map(p => [p[0] + 6, p[1] + 6])); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); } this.poly(c, P); c.fillStyle = col; c.fill(); if (o.bar) { this.poly(c, [[x + k, y], [x + k + 10, y], [x + 10, y + h], [x, y + h]]); c.fillStyle = o.bar; c.fill(); } },
  it(c, s, x, y, size, o = {}) { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.transform(1, 0, -.18, 1, 0, 0); this.text(c, s, 0, 0, size, { ...o, rot: 0 }); c.restore(); },
  tip(c, s, col) { const v = Lang.tr(s); c.save(); this.slab(c, 142, H - 126, 384, 64, col, { bar: '#ffd21f' }); c.font = fontOf(28); this.it(c, s, 338, H - 93, Math.min(28, 28 * 340 / c.measureText(v).width), { lw: 0 }); c.restore(); },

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
  headPath(c) { c.beginPath(); c.moveTo(-96, -20); c.bezierCurveTo(-96, -134, 96, -134, 96, -20); c.bezierCurveTo(96, 54, 50, 100, 0, 100); c.bezierCurveTo(-50, 100, -96, 54, -96, -20); c.closePath(); },

  /* ---------- 圖示 ---------- */
  scissorIcon(c, x, y, s, on) {
    c.save(); c.translate(x, y); c.rotate(.5); c.scale(s, s); c.globalAlpha = on ? 1 : .35;
    [-1, 1].forEach(k => { c.save(); c.translate(0, -50); c.rotate(k * .3);
      c.beginPath(); c.moveTo(-11, 14); c.lineTo(-13 * k - 1, -120); c.quadraticCurveTo(6 * k, -150, 12 * k, -110); c.lineTo(11, 14); c.closePath(); this.ink(c, k < 0 ? "#cfdbe8" : "#f4f9ff", 6);
      this.ell(c, -k * 22, 48, 24, 30, k * .3); c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = on ? "#ffd21f" : "#8a6a70"; c.stroke(); c.restore(); });
    this.ell(c, 0, -50, 10, 10); this.ink(c, "#ffc51f", 5); c.restore();
  },
  miniFace(c, x, y, s, q) { c.save(); c.translate(x, y); c.scale(s, s); this.drawHair(c, q.tufts, q.color, false); this.headPath(c); this.ink(c, q.skin, 16); this.drawHair(c, q.tufts, q.color, true); [-1, 1].forEach(k => { this.ell(c, k * 34, 16, 12, 16); this.ink(c, INK, 0); }); c.restore(); },
  bubble(c, s, x, y, o = {}) {
    const size = o.size || 24; c.save(); c.font = fontOf(size); const w = c.measureText(s).width / 2 + 24, h = size / 2 + 17;
    x = Math.max(w + 8, Math.min(532 - w, x)); c.translate(x, y); const k = o.scale ?? 1; c.scale(k, k);
    if (o.burst) { c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 1.05 : 1.42; c.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * 1.25 * r); } c.closePath(); this.ink(c, o.fill || '#ffd91f', 6); }
    else { const tx = o.tail ?? -w * .4, box = e => this.poly(c, [[-w + 9 - e, -h - e], [w + e * 1.3, -h - e], [w - 9 + e, h + e], [-w - e * 1.3, h + e]]), tail = e => this.poly(c, [[tx - 13 - e, -h + 4], [tx + 15 + e, -h + 4], [tx - 9, -h - 23 - e * 1.6]]); c.fillStyle = '#120a0d'; box(6); c.fill(); tail(6); c.fill(); c.fillStyle = '#fff'; box(0); c.fill(); tail(0); c.fill(); this.poly(c, [[-w + 9, -h], [-w + 17, -h], [-w + 8, h], [-w, h]]); c.fillStyle = '#ff3a22'; c.fill(); }
    c.fillStyle = o.color || INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 1); c.restore();
  },
  rays(c, x, y, R, n, col, rot = 0) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + Math.PI / n) * R, y + Math.sin(a + Math.PI / n) * R); c.fill(); } },
  halftone(c, x0, y0, w, h, col, flip) { c.fillStyle = col; for (let j = 0; j * 15 < h; j++) for (let i = 0; i * 18 < w; i++) { const k = flip ? 1 - j * 15 / h : j * 15 / h; if (k > .06) { c.beginPath(); c.arc(x0 + i * 18 + (j % 2) * 9, y0 + j * 15, k * 6.4, 0, TAU); c.fill(); } } }
};
