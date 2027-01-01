/* 2D 繪圖工具：文字、對話框、來客小頭像、介面圖示，以及髮型的髮束配置 (3D 也用這份)。角色與場景在 chars3d.js、scene3d.js。 */
const INK = '#1d1433';
const TAU = Math.PI * 2;
const DISPLAY = '"Dela Gothic One","Noto Sans TC","Microsoft JhengHei",sans-serif';   // 大字、擬聲字
let UIFONT = '"Noto Serif TC","Noto Sans TC","Microsoft JhengHei",serif';           // 介面的字 (明體)
let SERIF = false;   // Art.se 用：大字也用明體
const fontOf = size => size < 50 || SERIF ? `900 ${size}px ${UIFONT}` : `${size}px ${DISPLAY}`;

const Art = {
  ink(c, fill, lw = 6) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  },
  ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); },
  poly(c, pts, close = true) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); },
  poly2(c, pts) { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }, // 接在現有路徑後面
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

  /* ---------- 青銅框、玉石、回紋 (青銅玉璽風格) ---------- */
  FILL: { jade: ['#8fdcbc', '#2f9271', '#176a50', '#25856a'], red: ['#ffcf98', '#d35a25', '#a33413', '#c44c1e'], dark: ['#125243', '#0e4438', '#0a2f28', '#06211e'], ink: ['#3a2812', '#2c1e0d', '#2c1e0d', '#22170a'] },
  bronze(c, x, y, w, h) { const g = c.createLinearGradient(x, y, x + w * .35, y + h); [[0, '#f0d9a0'], [.3, '#a8783a'], [.55, '#5b3d1c'], [.8, '#c99a55'], [1, '#6a4722']].forEach(s => g.addColorStop(...s)); return g; },
  tile(c, x, y, w, h, kind = 'dark', o = {}) { // 青銅框 + 玉石／朱漆面；kind 也可以是色碼
    const b = o.b ?? 6, R = Math.min(o.r ?? 14, h / 2), f = this.FILL[kind]; if (o.shadow !== 0) { c.beginPath(); c.roundRect(x, y + 5, w, h, R); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(); }
    c.beginPath(); c.roundRect(x, y, w, h, R); c.fillStyle = this.bronze(c, x, y, w, h); c.fill(); c.strokeStyle = '#2c1e0d'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.roundRect(x + b, y + b, w - b * 2, h - b * 2, Math.max(2, R - b)); if (f) { const g = c.createLinearGradient(0, y + b, 0, y + h - b); [0, .22, .64, 1].forEach((k, i) => g.addColorStop(k, f[i])); c.fillStyle = g; } else c.fillStyle = kind; c.fill();
  },
  keep: {}, // 花紋較多的圖先畫好一次，之後直接貼上 (2 倍解析度)
  stamp(c, id, x, y, w, h, draw) { let v = this.keep[id]; if (!v) { v = this.keep[id] = document.createElement('canvas'); v.width = w * 2; v.height = h * 2; const k = v.getContext('2d'); k.scale(2, 2); draw(k); } c.drawImage(v, x, y, w, h); },
  fret(c, x, y, w) { this.stamp(c, 'fret' + w, x, y, w, 20, k => { k.fillStyle = '#b98a47'; k.fillRect(0, 0, w, 20); k.strokeStyle = '#2c1e0d'; k.lineWidth = 3; for (let i = 0; i * 28 < w; i++) { const a = i * 28 + 2; k.beginPath(); k.moveTo(a, 17); k.lineTo(a, 4); k.lineTo(a + 23, 4); k.lineTo(a + 23, 15); k.lineTo(a + 8, 15); k.lineTo(a + 8, 9); k.lineTo(a + 17, 9); k.stroke(); } k.fillStyle = '#2c1e0d'; k.fillRect(0, 0, w, 2); k.fillRect(0, 18, w, 2); }); },
  ring(c, x, y, d) { this.stamp(c, 'ring' + d, x - d / 2, y - d / 2, d, d, k => { k.translate(d / 2, d / 2); k.scale(d / 400, d / 400); const o = (R, s, w, dash) => { k.beginPath(); k.arc(0, 0, R, 0, TAU); k.setLineDash(dash || []); k.strokeStyle = s; k.lineWidth = w; k.stroke(); }, g = k.createLinearGradient(-200, -200, 200, 200); [[0, '#f7e2ac'], [.35, '#9c6c33'], [.6, '#5b3d1c'], [1, '#d9ab62']].forEach(s => g.addColorStop(...s)); o(178, g, 42); o(178, '#2c1e0d', 16, [14, 9, 4, 9]); o(197, '#2c1e0d', 5); o(156, '#7fe0c0', 6); }); },
  se(c, s, x, y, size, o = {}) { SERIF = true; const v = Lang.tr(s); c.font = fontOf(size); this.text(c, s, x, y, o.w ? Math.min(size, size * o.w / c.measureText(v).width) : size, o); SERIF = false; }, // 明體，o.w = 最大寬度
  /* 提示手勢「理髮師白手套」。(x, y) = 指尖，a = 傾斜，z = 大小。樣板在 tools/hand-studio.js */
  glove(c, x, y, a = 0, z = 1) {
    const g = (y0, y1, p, q) => { const v = c.createLinearGradient(-30, y0, 30, y1); v.addColorStop(0, p); v.addColorStop(1, q); return v; }, line = (w, s) => { c.lineWidth = w; c.strokeStyle = s; c.stroke(); };
    c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.roundRect(-36, 116, 96, 42, 14); this.ink(c, g(116, 158, '#3fc39a', '#0f6a52'), 6); c.beginPath(); c.roundRect(-42, 108, 108, 20, 10); this.ink(c, g(108, 128, '#ffe9a0', '#d99a28'), 5); this.ell(c, 12, 142, 8, 8); this.ink(c, '#ffd95a', 4);
    const f = g(0, 110, '#ffffff', '#dbe6f5'); c.beginPath(); c.moveTo(-22, 62); c.bezierCurveTo(-46, 46, -62, 52, -58, 68); c.bezierCurveTo(-54, 82, -36, 88, -24, 104); c.lineTo(0, 100); c.closePath(); this.ink(c, f, 6);
    c.beginPath(); c.moveTo(-26, 62); c.lineTo(-19, 12); c.bezierCurveTo(-18, -8, 17, -8, 18, 12); c.lineTo(19, 46); c.bezierCurveTo(30, 36, 44, 42, 44, 54); c.bezierCurveTo(56, 48, 67, 56, 65, 70); c.lineTo(62, 92); c.bezierCurveTo(60, 116, 44, 126, 14, 126); c.bezierCurveTo(-12, 126, -28, 112, -28, 92); c.closePath(); this.ink(c, f, 6);
    c.beginPath(); c.moveTo(19, 46); c.lineTo(20, 74); c.moveTo(44, 54); c.lineTo(43, 78); line(5, '#8fa0b8'); c.beginPath(); c.moveTo(0, 88); c.lineTo(0, 104); c.moveTo(18, 90); c.lineTo(18, 106); c.moveTo(36, 88); c.lineTo(36, 103); line(4, '#aebbd0'); c.beginPath(); c.moveTo(-10, 16); c.lineTo(-13, 46); line(6, '#fff'); c.restore();
  },
  tip(c, s, kind) { this.tile(c, 134, H - 128, 392, 66, kind); this.se(c, s, 330, H - 94, 28, { lw: 0, fill: '#fff4dc', w: 356 }); },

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
      this.ell(c, -k * 22, 48, 24, 30, k * .3); c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = on ? "#46c295" : "#5d6f68"; c.stroke(); c.restore(); });
    this.ell(c, 0, -50, 10, 10); this.ink(c, "#ffc51f", 5); c.restore();
  },
  miniFace(c, x, y, s, q) { c.save(); c.translate(x, y); c.scale(s, s); this.drawHair(c, q.tufts, q.color, false); this.headPath(c); this.ink(c, q.skin, 16); this.drawHair(c, q.tufts, q.color, true); [-1, 1].forEach(k => { this.ell(c, k * 34, 16, 12, 16); this.ink(c, INK, 0); }); c.restore(); },
  bubble(c, s, x, y, o = {}) {
    const size = o.size || 24; c.save(); c.font = fontOf(size); const w = c.measureText(s).width / 2 + 24, h = size / 2 + 17;
    x = Math.max(w + 8, Math.min(532 - w, x)); c.translate(x, y); const k = o.scale ?? 1; c.scale(k, k);
    if (o.burst) { c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 1.05 : 1.42; c.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * 1.25 * r); } c.closePath(); this.ink(c, o.fill || '#ffd91f', 6); }
    else { const tx = o.tail ?? -w * .4, shape = () => { c.beginPath(); c.roundRect(-w, -h, w * 2, h * 2, 15); this.poly2(c, [[tx - 9, -h - 22], [tx + 15, -h + 3], [tx - 13, -h + 3]]); }; c.lineJoin = 'round'; [['#2c1e0d', 13], ['#c99a55', 8]].forEach(([k, n]) => { shape(); c.strokeStyle = k; c.lineWidth = n; c.stroke(); }); shape(); c.fillStyle = '#fff8e2'; c.fill(); }
    c.fillStyle = o.color || INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 1); c.restore();
  },
  rays(c, x, y, R, n, col, rot = 0) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + Math.PI / n) * R, y + Math.sin(a + Math.PI / n) * R); c.fill(); } },
  halftone(c, x0, y0, w, h, col, flip) { c.fillStyle = col; for (let j = 0; j * 15 < h; j++) for (let i = 0; i * 18 < w; i++) { const k = flip ? 1 - j * 15 / h : j * 15 / h; if (k > .06) { c.beginPath(); c.arc(x0 + i * 18 + (j % 2) * 9, y0 + j * 15, k * 6.4, 0, TAU); c.fill(); } } }
};
