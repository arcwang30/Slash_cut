/* 設計用（不隨遊戲發佈）：「點擊畫面開始」→ 開場剪刀的三種銜接，在遊戲頁面載入後呼叫 Trans.sheet() 輸出分鏡圖 */
window.Trans = {
  LEN: .7,
  async load() {
    const css = getComputedStyle(document.documentElement), pic = async n => { const i = new Image(); i.src = css.getPropertyValue(n).trim().replace(/^url\("?|"?\)$/g, '').replace(/\\"/g, '"'); await i.decode(); return i; };
    this.key = await pic('--key'); this.fret = await pic('--fret'); await document.fonts.load('48px "Noto Serif TC"', '點擊畫面開始');
  },
  paint(fn) { const v = document.createElement('canvas'); v.width = W; v.height = H; fn(v.getContext('2d')); return v; },
  back(c) { const g = c.createRadialGradient(W / 2, H * .46, 10, W / 2, H * .46, H * .6); g.addColorStop(0, '#17614f'); g.addColorStop(.62, '#082a28'); g.addColorStop(1, '#041514'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = c.createPattern(this.key, 'repeat'); c.fillRect(0, 0, W, H); },
  band(c, h = 190) { const y = H / 2 - h / 2; c.fillStyle = '#0b352c'; c.fillRect(0, y, W, h); for (const q of [y, y + h - 22]) { c.fillStyle = '#b98a47'; c.fillRect(0, q, W, 22); c.save(); c.translate(0, q); c.scale(1, 22 / 26); c.fillStyle = c.createPattern(this.fret, 'repeat-x'); c.fillRect(0, 0, W, 26); c.restore(); } c.fillStyle = '#2c1e0d'; c.fillRect(0, y + 22, W, 4); c.fillRect(0, y + h - 26, W, 4); },
  word(c, a = 1) { c.save(); c.globalAlpha = a; Art.se(c, '點擊畫面開始', W / 2, H / 2, 48, { fill: '#f0d9a0' }); c.restore(); },
  gate(c) { this.back(c); this.band(c); this.word(c); },
  scissors(c, t) { c.fillStyle = '#07060f'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 420); g.addColorStop(0, `rgba(197,34,28,${t < .5 ? .3 : .75})`); g.addColorStop(1, 'rgba(197,34,28,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); Movie.blades(c, t); },
  glow(c, x, y, r, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,246,200,${a})`); g.addColorStop(.3, `rgba(255,190,80,${a * .55})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); },
  sparks(c, x, y, n, len, seed = 1) { let s = seed; const R = () => (s = s * 16807 % 2147483647) / 2147483647; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = R() * 6.283, d = len * (.25 + R() * .75), l = 14 + R() * 34; c.beginPath(); c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.lineTo(x + Math.cos(a) * (d + l), y + Math.sin(a) * (d + l)); c.lineWidth = 2 + R() * 4; c.strokeStyle = R() > .5 ? '#fff6c8' : '#ffb51f'; c.stroke(); } },
  /* A 青銅大門：中間裂開一道光，左右門扇打開，後面就是剪刀 */
  a(c, u) {
    const v = this.g, k = Math.max(0, (u - .28) / .72), open = k * k * (3 - 2 * k) * W * .52, sh = u < .28 ? Math.sin(u * 90) * 5 : 0; this.scissors(c, .1 + u * .3);
    for (const d of [-1, 1]) { const w = W / 2, sx = d < 0 ? 0 : w, sq = 1 - k * .35; c.save(); c.translate(W / 2 + d * open + sh, 0); c.scale(sq, 1); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 40; c.drawImage(v, sx, 0, w, H, d < 0 ? -w : 0, 0, w, H); c.shadowBlur = 0; const e = d < 0 ? -20 : 0; c.globalAlpha = Math.min(1, u * 6); c.fillStyle = Art.bronze(c, e, 0, 20, H); c.fillRect(e, 0, 20, H); c.strokeStyle = '#2c1e0d'; c.lineWidth = 3; c.strokeRect(e, -4, 20, H + 8); c.globalAlpha = 1; c.fillStyle = `rgba(0,0,0,${k * .45})`; c.fillRect(d < 0 ? -w : 0, 0, w, H); Art.ring(c, d * 74, H / 2 + 190, 96); c.restore(); }
    const l = u < .28 ? u / .28 : 1 - k; if (l > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const q = 26 + 90 * l, g = c.createLinearGradient(W / 2 - q, 0, W / 2 + q, 0); g.addColorStop(0, 'rgba(255,180,70,0)'); g.addColorStop(.5, `rgba(255,240,190,${l})`); g.addColorStop(1, 'rgba(255,180,70,0)'); c.fillStyle = g; c.fillRect(W / 2 - q, 0, q * 2, H); c.restore(); }
  },
  /* B 一刀剪開：剪刀沿橫幅由左剪到右，畫面像布一樣上下分開 */
  b(c, u) {
    const v = this.g, cut = Math.min(1, u / .55), x = -80 + cut * (W + 240), k = Math.max(0, (u - .5) / .5), fall = k * k; this.scissors(c, .1 + u * .3); const y = H / 2;
    const gap = q => q > x ? 0 : Math.min(1, (x - q) / 420) * 46;
    for (const d of [-1, 1]) { c.save(); c.translate(0, d * fall * H * .56); c.rotate(d * fall * .1); c.beginPath(); c.moveTo(-60, y); for (let q = -60; q <= W + 60; q += 20) c.lineTo(q, y + d * gap(q)); c.lineTo(W + 60, d < 0 ? -H : H * 2); c.lineTo(-60, d < 0 ? -H : H * 2); c.closePath(); c.save(); c.clip(); c.drawImage(v, 0, 0); c.restore(); c.beginPath(); for (let q = -60; q <= Math.min(x, W + 60); q += 20) c.lineTo(q, y + d * gap(q)); c.strokeStyle = '#ffe9a8'; c.lineWidth = 7; c.stroke(); c.restore(); }
    if (cut < 1) { c.save(); c.translate(x, y); c.rotate(Math.PI / 2); c.scale(.62, .62); const o = Math.abs(Math.sin(u * 22)) * .3 + .06; [-1, 1].forEach(s => { c.save(); c.rotate(s * o); c.scale(s, 1); const g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, '#5f6c8c'); g.addColorStop(.55, '#f4f8ff'); g.addColorStop(1, '#8794b4'); c.beginPath(); c.moveTo(-15, 26); c.lineTo(-17, -160); c.quadraticCurveTo(-12, -290, 6, -350); c.quadraticCurveTo(16, -180, 15, 26); c.closePath(); Art.ink(c, g, 8); Art.ell(c, -44, 130, 38, 50, .35); c.strokeStyle = INK; c.lineWidth = 32; c.stroke(); c.strokeStyle = '#ffc51f'; c.lineWidth = 17; c.stroke(); c.restore(); }); c.restore(); this.sparks(c, x + 130, y, 14, 90, 7); }
  },
  /* C 收成一道光：橫幅合攏成一條光線，再縮成一點火花，火花爆開變成剪刀 */
  c(c, u) {
    const p = Math.min(1, u / .4), q = Math.min(1, Math.max(0, (u - .4) / .25)), r = Math.max(0, (u - .65) / .35), y = H / 2;
    if (r > 0) { this.scissors(c, .1 + u * .3); c.fillStyle = `rgba(7,6,15,${1 - Math.min(1, r * 1.6)})`; c.fillRect(0, 0, W, H); this.glow(c, W / 2, y, 120 + r * 420, 1 - r); this.sparks(c, W / 2, y, Math.round(34 * (1 - r)), 80 + r * 330, 11); return; }
    c.fillStyle = '#07060f'; c.fillRect(0, 0, W, H); const h = Math.max(4, H * (1 - p) ** 2); c.save(); c.beginPath(); c.rect(0, y - h / 2, W, h); c.clip(); c.translate(0, y); c.scale(1, Math.max(.05, 1 - p * .8)); c.translate(0, -y); c.drawImage(this.g, 0, 0); c.fillStyle = `rgba(255,236,180,${p * p})`; c.fillRect(0, 0, W, H); c.restore();
    const w = W * (1 - q * q); if (p > .55) { c.save(); c.globalCompositeOperation = 'lighter'; const a = Math.min(1, (p - .55) * 2.4), g = c.createLinearGradient(0, y - 46, 0, y + 46); g.addColorStop(0, 'rgba(255,170,60,0)'); g.addColorStop(.5, `rgba(255,248,214,${a})`); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(W / 2, y, Math.max(12, w / 2 + 60 * (1 - q)), 46, 0, 0, 7); c.fill(); c.restore(); this.glow(c, W / 2, y, 60 + 90 * q, q); }
  },
  async sheet() {
    await this.load(); this.g = this.paint(c => this.gate(c)); const T = [0, .2, .42, .6, .8, 1], s = .5, w = W * s, h = H * s, L = [['a', 'A 青銅大門', '門縫透出光，左右門扇打開，剪刀就在門後'], ['b', 'B 一刀剪開', '剪刀沿橫幅剪過去，畫面像布一樣上下分開'], ['c', 'C 收成一道光', '畫面收成一條光線，縮成火花，再爆開變成剪刀']];
    const pad = 24, v = document.createElement('canvas'); v.width = pad + T.length * (w + 14) + 10; v.height = L.length * (h + 104) + 20; const c = v.getContext('2d'); c.fillStyle = '#f3ead0'; c.fillRect(0, 0, v.width, v.height);
    L.forEach(([k, n, d], j) => { const y = j * (h + 104) + 20; c.fillStyle = '#5b1605'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '900 38px "Noto Serif TC",serif'; c.fillText(n, pad, y + 26); const tw = c.measureText(n).width; c.fillStyle = '#2c1e0d'; c.font = '700 23px "Noto Sans TC",sans-serif'; c.fillText(d, pad + tw + 24, y + 28); T.forEach((u, i) => { const f = this.paint(x => this[k](x, u)), X = pad + i * (w + 14); c.drawImage(f, X, y + 56, w, h); c.strokeStyle = '#2c1e0d'; c.lineWidth = 3; c.strokeRect(X, y + 56, w, h); c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(X, y + 56, 82, 30); c.fillStyle = '#fff'; c.font = '700 18px "Noto Sans TC",sans-serif'; c.fillText((u * this.LEN).toFixed(2) + ' 秒', X + 9, y + 72); }); });
    return v;
  }
};
