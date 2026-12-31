/* 日文「散髪無双」與英文名稱的 LOGO 樣板 (設計用，不會載入遊戲)。沿用 logo-studio.js 的黃金斬：鎏金鋼鐵字、紅黑描邊、一刀斬開。
   一閃 one：最接近現在的 LOGO；剪斷 two：上小下大，剪刀沿刀痕剪過去；筆勢 three：毛筆金字、紅日、三色燈柱。 */
const JA = ['散髪', '無双'], NAMES = [['BARBER', 'WARLORDS'], ['SLASH', 'BARBERS'], ['SHEAR', 'FURY']];
const GOLD = [[0, '#fff6c8'], [.3, '#ffd23c'], [.49, '#e79a12'], [.5, '#8f4208'], [.62, '#d88412'], [.85, '#ffe27a'], [1, '#fff3bd']], WHITE = [[0, '#ffffff'], [.5, '#eef2fb'], [.52, '#b9c4dc'], [1, '#ffffff']];
Object.assign(Logo, {
  steel(k) { const g = k.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, '#7f8ba6'); g.addColorStop(.5, '#e9f0fb'); g.addColorStop(1, '#8f9bb8'); return g; },
  /* 一行字排成指定寬度，頭尾兩個字放大 */
  line(font, s, cx, cy, W, z, k = -.16, big = 1.12, r = 0) {
    const c = this.cv(8, 8)[1], L = [...s], Z = L.map((_, i) => z * (i && i < L.length - 1 ? 1 : big)), A = L.map((t, i) => { c.font = `${Z[i]}px "${font}"`; return c.measureText(t).width; }), sum = A.reduce((a, b) => a + b, 0), sx = W / sum; let x = -W / 2;
    return L.map((t, i) => { const m = x + A[i] * sx / 2; x += A[i] * sx; return [t, cx + m * Math.cos(r), cy + m * Math.sin(r), Z[i], r, k, sx]; });
  },
  metal(c, m, ramp, y0, y1, o = {}) { const w = o.w || 1; this.grow(c, m, 23 * w, INK, 4, 9); this.grow(c, m, 16 * w, o.rim || '#c5151b'); this.grow(c, m, 8 * w, INK); c.drawImage(this.bevel(m, ramp, { r: 3.5, k: 1.5, grain: .12, y0, y1 }), 0, 0); },
  cut(c, q, a, b, d = 11) { const W = c.canvas.width, H = c.canvas.height; [[1, d, -d * .7], [0, -d, d * .7]].forEach(([up, dx, dy]) => { c.save(); c.translate(dx, dy); c.beginPath(); c.moveTo(-60, a); c.lineTo(W + 60, b); c.lineTo(W + 60, up ? -80 : H + 80); c.lineTo(-60, up ? -80 : H + 80); c.closePath(); c.clip(); c.drawImage(q, 0, 0); c.restore(); }); },
  flash(c, a, b, w = 22) { const W = c.canvas.width; c.save(); c.translate(W / 2, (a + b) / 2); c.rotate(Math.atan2(b - a, W + 120)); [[w, '#ff2f4d'], [w * .6, '#fff']].forEach(([h, col]) => { c.beginPath(); c.moveTo(-W * .507, 0); c.quadraticCurveTo(60, -h * .62, W * .51, 0); c.quadraticCurveTo(60, h * .62, -W * .507, 0); c.fillStyle = col; c.fill(); }); c.restore(); },
  star(c, x, y, R = 42) { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? R / 6 : R; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); },
  cap(c, s, x, y, z, w, sp = 10) { c.save(); c.font = `900 ${z}px "Noto Sans TC"`; c.letterSpacing = sp + 'px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = w; c.strokeText(s, x + sp / 2, y); c.fillStyle = '#fff'; c.fillText(s, x + sp / 2, y); c.restore(); },
  hair(c, seed, n, box) { const R = this.rng(seed); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = box[0] + R() * box[2], y = box[1] + R() * box[3], a = R() * TAU, l = 14 + R() * 26; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + 9, y + Math.sin(a) * l * .5 - 9, x + Math.cos(a) * l, y + Math.sin(a) * l); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#ffd34a'; c.lineWidth = 4; c.stroke(); } },

  one(T, ja) { // 一閃
    const W = 1080, H = ja ? 640 : 760, [v, c] = this.cv(W, H), [q, k] = this.cv(W, H); this.scissors(c, 540, ja ? 330 : 400, ja ? 1.12 : 1.18, 0, .62, this.steel);
    if (ja) { const t = [...T.join('')], m = this.mask(W, H, 'Reggae One', [[t[0], 176, 318, 272, 0, -.16], [t[1], 416, 318, 240, 0, -.16], [t[2], 650, 318, 240, 0, -.16], [t[3], 898, 318, 272, 0, -.16]], 1); this.metal(k, m, GOLD, 180, 456); this.cut(c, q, 432, 210); this.flash(c, 432, 210); this.star(c, 74, 410); this.star(c, 1002, 236); this.cap(c, 'SANPATSU MUSOU', 540, 556, 50, 22, 14); return v; }
    const a = this.mask(W, H, 'Reggae One', this.line('Reggae One', T[0], 520, 272, T[0].length < 6 ? 800 : 880, 250), 2), b = this.mask(W, H, 'Reggae One', this.line('Reggae One', T[1], 550, 500, T[1].length < 5 ? 760 : 930, 262), 2);
    this.metal(k, a, GOLD, 172, 372); this.metal(k, b, GOLD, 398, 604); this.cut(c, q, 508, 262); this.flash(c, 508, 262); this.star(c, 66, 484); this.star(c, 1012, 282); this.cap(c, 'THREE KINGDOMS HAIRCUTS', 540, 690, 44, 20, 8); return v; },

  two(T, ja) { // 剪斷：上排白字紅底，下排特大金字，剪刀沿刀痕剪過去
    const W = 1080, H = 800, [v, c] = this.cv(W, H), [q, k] = this.cv(W, H), F = ja ? 'Dela Gothic One' : 'Anton', r = -.07;
    c.save(); c.translate(ja ? 400 : 440, 186); c.rotate(r); const bw = ja ? 330 : 400; c.beginPath(); c.moveTo(-bw + 26, -106); c.lineTo(bw + 40, -106); c.lineTo(bw - 10, 106); c.lineTo(-bw - 24, 106); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 24; c.stroke(); const g = c.createLinearGradient(0, -106, 0, 106); g.addColorStop(0, '#e8262a'); g.addColorStop(1, '#9c0f1d'); c.fillStyle = g; c.fill(); c.strokeStyle = '#ffd34a'; c.lineWidth = 6; c.stroke(); c.restore();
    const a = this.mask(W, H, F, this.line(F, T[0], ja ? 400 : 440, 186, ja ? 440 : 570, ja ? 206 : 178, -.16, 1, r), 2), z = ja ? 420 : 330, b = this.mask(W, H, F, this.line(F, T[1], 540, 480, ja ? 900 : T[1].length < 5 ? 820 : 940, z, -.16, 1.06, r), 3);
    this.grow(c, a, 11, INK, 3, 6); c.drawImage(this.bevel(a, WHITE, { r: 3, k: 1.2, y0: 90, y1: 280 }), 0, 0); this.metal(k, b, GOLD, 310, 660); this.cut(c, q, 600, 356, 13); this.flash(c, 600, 356, 26);
    this.scissors(c, 910, 158, .66, -2.2, .2, this.steel); this.hair(c, 6, 9, [690, 210, 190, 90]); this.star(c, 64, 584, 46); this.cap(c, ja ? 'SANPATSU MUSOU' : 'THREE KINGDOMS HAIRCUTS', 540, 738, ja ? 50 : 44, 22, ja ? 14 : 8); return v; },

  three(T, ja) { // 筆勢：紅日前的毛筆金字，下面是理髮店三色燈柱
    const W = 1080, H = 820, [v, c] = this.cv(W, H), F = ja ? 'Yuji Boku' : 'Knewave'; c.beginPath(); c.arc(540, 350, 318, 0, TAU); c.strokeStyle = INK; c.lineWidth = 26; c.stroke(); const g = c.createRadialGradient(540, 300, 40, 540, 350, 330); g.addColorStop(0, '#f2382f'); g.addColorStop(1, '#a30f1e'); c.fillStyle = g; c.fill(); c.strokeStyle = '#ffd34a'; c.lineWidth = 8; c.beginPath(); c.arc(540, 350, 298, 0, TAU); c.stroke();
    this.scissors(c, 540, 250, .72, 0, .5, this.steel); const L = ja ? [['散', 170, 330, 330, -.06, -.1], ['髪', 420, 350, 292, -.02, -.1], ['無', 664, 340, 300, 0, -.1], ['双', 896, 322, 330, .04, -.1]] : [...this.line(F, T[0], 530, 270, T[0].length < 6 ? 760 : 860, 250, -.08, 1.08, -.06), ...this.line(F, T[1], 550, 490, T[1].length < 5 ? 740 : 880, 262, -.08, 1.1, -.06)];
    const m = this.brush(this.mask(W, H, F, L, ja ? 5 : 2), { amp: 3.4, dry: ja ? .34 : .26, a: -.32 }); this.grow(c, m, 17, INK, 5, 10); this.grow(c, m, 11, INK); c.drawImage(this.bevel(m, [[0, '#fff8d0'], [.4, '#ffd23c'], [.62, '#f09a12'], [1, '#ffe88f']], { r: 4, k: 1.2, y0: ja ? 180 : 150, y1: ja ? 520 : 610 }), 0, 0);
    this.stroke(c, 1060, ja ? 500 : 598, 30, ja ? 566 : 664, 16, '#fff', { seed: 31, bend: -8, tail: .1 });
    c.save(); c.translate(540, 716); c.beginPath(); c.roundRect(-400, -46, 800, 92, 46); c.strokeStyle = INK; c.lineWidth = 22; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.clip(); for (let i = -14; i < 15; i++) { c.fillStyle = i & 1 ? '#e8262a' : '#2456c9'; c.beginPath(); c.moveTo(i * 62, -50); c.lineTo(i * 62 + 28, -50); c.lineTo(i * 62 - 22, 50); c.lineTo(i * 62 - 50, 50); c.fill(); } c.restore(); [-1, 1].forEach(s => { c.beginPath(); c.arc(540 + s * 412, 716, 38, 0, TAU); c.fillStyle = '#ffd34a'; c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.fill(); });
    this.cap(c, ja ? 'SANPATSU MUSOU' : 'THREE KINGDOMS HAIRCUTS', 540, 717, ja ? 48 : 40, 24, ja ? 12 : 6); return v; },

  async ready() { const s = JA.join('') + NAMES.flat().join('') + 'SANPATSUMUSOUTHREEKINGDOMSHAIRCUTS'; await Promise.all(['100px "Reggae One"', '100px "Dela Gothic One"', '100px "Anton"', '100px "Knewave"', '100px "Yuji Boku"', '900 60px "Noto Sans TC"'].map(f => document.fonts.load(f, s + '亂剪無雙日文英一閃斷筆勢'))); },
  sheet(cols, rows, get, title, colT, rowT) { const w = 640, h = 500, t = 90, l = rowT ? 0 : 0, [v, c] = this.cv(cols * w + 40, t + rows * (h + 40) + 20); const g = c.createLinearGradient(0, 0, 0, v.height); g.addColorStop(0, '#f6ddb6'); g.addColorStop(1, '#d9a878'); c.fillStyle = g; c.fillRect(0, 0, v.width, v.height); c.fillStyle = '#2b1a12'; c.font = '900 40px "Noto Sans TC"'; c.textBaseline = 'middle'; c.fillText(title, 30, 48);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const p = get(i, j), x = 20 + i * w, y = t + j * (h + 40), k = Math.min((w - 50) / p.width, (h - 60) / p.height); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.roundRect(x + 6, y, w - 12, h + 26, 22); c.fill(); c.fillStyle = '#7a1420'; c.font = '900 28px "Noto Sans TC"'; c.fillText((rowT ? rowT[j] + '　' : '') + colT[i], x + 26, y + 28); c.drawImage(p, x + (w - p.width * k) / 2, y + 48 + (h - 40 - p.height * k) / 2, p.width * k, p.height * k); } return v; },
  async post(n, v) { return (await fetch('/design/' + n + '.png', { method: 'POST', body: v.toDataURL('image/png').split(',')[1] })).status; }
});
/* 遊戲用的三張「一閃」：zh 亂剪無雙、ja 散髪無双、en BARBER WARLORDS → assets/logo-*.webp (需要能接收 POST 的測試伺服器) */
Logo.game = async function () {
  await this.ready(); await document.fonts.load('100px "Reggae One"', '亂剪無雙'); this.eng = 'BARBER WARLORDS';
  const L = { zh: this.B(WORDS.zh), ja: this.one(JA, true), en: this.wide(NAMES[0].join(' ')) }; for (const k in L) await fetch(`/assets/logo-${k}.webp`, { method: 'POST', body: L[k].toDataURL('image/webp', .92).split(',')[1] }); return L;
};
Logo.wide = function (s) { // 一閃的一行版：英文用，短螢幕也不會蓋到布簾
  const W = 1080, H = 520, F = 'Reggae One', [v, c] = this.cv(W, H), [q, k] = this.cv(W, H), m = this.mask(W, H, F, this.line(F, s, 540, 260, 1010, 212, -.16, 1.1), 2);
  this.scissors(c, 540, 240, .86, 0, .62, this.steel); this.metal(k, m, GOLD, 160, 360, { w: .7 }); this.cut(c, q, 340, 180); this.flash(c, 340, 180, 18); this.star(c, 60, 325, 34); this.star(c, 1020, 190, 34); this.cap(c, 'THREE KINGDOMS HAIRCUTS', 540, 440, 48, 22, 8); return v;
};
