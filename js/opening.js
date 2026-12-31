/* 開場流程：開發團隊 LOGO → 點擊畫面開始 → 星空跑字 (js/crawl.js) → 開場動畫 (Opening.movie) → 標題 → 點擊後抖開圍布，進主選單 */
const Opening = {
  movie: null,   // 開場動畫 (movie.js 設定)；沒有就直接到標題
  async boot() { // LOGO 至少顯示 2.7 秒，並等圖片、字型載入 (最多 12 秒)
    const b = document.getElementById('boot'), t0 = performance.now(), wait = ms => new Promise(k => setTimeout(k, ms));
    this.gate(); Music.load('crawl'); await wait(650); const pre = Movie.ready = Movie.prepare().catch(e => { console.error(e); this.movie = null; }); await Promise.all([wait(2050), Promise.race([pre, wait(9000)])]); while (performance.now() - t0 < 12000 && !(document.readyState === 'complete' && (!document.fonts || document.fonts.status === 'loaded'))) await wait(100);
    if (!b) return; b.classList.add('off'); setTimeout(() => b.remove(), 600);
  },
  gate() { $('#stage').insertAdjacentHTML('beforeend', '<button id="gate" data-go="begin"><i aria-hidden="true"></i><b>點擊畫面開始</b></button>'); },
  /* 青銅大門：點擊後門縫透出光 (door)，等跑字的星空和配樂備妥，兩扇門往後推開 (open)。
     跑字結束後，畫面中央亮起火花 (glow)，爆開露出開場動畫的剪刀 (burst) */
  door(g) {
    const st = $('#stage'), wait = ms => new Promise(k => setTimeout(k, ms)), half = s => { const d = document.createElement('div'), k = g.cloneNode(true); d.className = 'door ' + s; k.removeAttribute('data-go'); k.disabled = true; k.tabIndex = -1; d.setAttribute('aria-hidden', 'true'); d.append(k); return d; };
    g.insertAdjacentHTML('beforebegin', '<div id="dark" aria-hidden="true"></div>'); st.insertAdjacentHTML('beforeend', '<i id="seam" aria-hidden="true"></i>'); $('#seam').before(half('l'), half('r')); g.remove();
    Sound.taiko(.7); Sound.hiss(240, .5, .35, 700); $('#seam').animate([{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    return this.folded = wait(260);
  },
  open() {
    const D = [...document.querySelectorAll('.door')], s = $('#seam'); if (!D.length || this.opening) return; this.opening = true; Sound.boom(); Sound.hiss(170, .9, .5, 90);
    D.forEach((d, i) => { const r = i ? 1 : -1, P = 'perspective(1500px) '; d.animate([{ transform: P + 'rotateY(0deg)', filter: 'brightness(1)' }, { transform: P + `rotateY(${r * 9}deg)`, filter: 'brightness(1.25)', offset: .2 }, { transform: P + `rotateY(${r * 96}deg)`, filter: 'brightness(.35)' }], { duration: 950, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' }); });
    if (s) s.animate([{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(3)', opacity: .9, offset: .3 }, { transform: 'scaleX(7)', opacity: 0 }], { duration: 800, easing: 'ease-in', fill: 'forwards' });
    setTimeout(() => { D.forEach(d => d.remove()); if (s) s.remove(); }, 960);
  },
  glow() { if ($('#dark') && !$('#spark')) $('#stage').insertAdjacentHTML('beforeend', '<i id="spark" aria-hidden="true"></i>'); },
  burst() {
    this.open(); const d = $('#dark'), s = $('#spark'); if (!d) return; Sound.swish(); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); if (s) s.animate(
[{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(5)', opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => { d.remove(); if (s) s.remove(); }, 390);
  },
  /* 抖開圍布：點擊處揚起布紋和碎髮，圍布「啪」地抖一下，甩上來蓋住畫面，換好選單後一把抽走。布的圖樣樣板在 tools/title-studio.js */
  tap: null, // 最後一次點擊的位置
  slash(next) {
    const st = $('#stage'); this.busy = true; Sound.hiss(4200, .06, .75, 900); Sound.hiss(1500, .15, .5, 260); Sound.tone(150, .08, 'sine', .3, 70); if (calm) { next(); this.busy = false; return; }
    const v = document.createElement('canvas'), c = v.getContext('2d'); v.className = 'drape'; v.width = W; v.height = H; st.append(v); const pat = this.cloth(), P = this.tap || { x: W / 2, y: H * .6 }, hair = Array.from({ length: 12 }, (_, i) => ({ a: -Math.PI / 2 + (i - 5.5) * .3 + rnd(-.1, .1), v: rnd(380, 720), r: rnd(0, 6), w: rnd(-9, 9), s: rnd(.7, 1.25), c: pick(['#2b2033', '#4a2f2a', '#6b3a24']) }));
    let t0 = 0, last = 0, t = 0, step = 0; const SNAP = .25, UP = .34, HOLD = .12, OFF = .44;
    const tick = now => { // 蓋滿後才換選單；選單第一次畫比較久，所以時間每格最多走 0.034 秒，圍布不會跳格
      if (!t0) { t0 = last = now; } t += Math.min(.034, (now - last) / 1000); last = now; const p = clamp((t - SNAP) / UP, 0, 1), q = clamp((t - SNAP - UP - HOLD) / OFF, 0, 1), flick = t < SNAP ? Math.sin(t / SNAP * Math.PI) * .13 : 0;
      if (p > 0 && !step) { step = 1; Sound.hiss(700, .36, .42, 2300); }
      c.clearRect(0, 0, W, H); this.drape(c, pat, t, Math.max(p, flick), q); if (p < 1) this.shake(c, P, t, hair);
      if (p >= 1 && step === 1) { step = 2; next(); Sound.hiss(480, .12, .35, 160); Sound.tone(110, .1, 'sine', .22, 60); }
      if (q > 0 && step === 2) { step = 3; Sound.hiss(2600, .3, .5, 700); }
      if (q < 1) requestAnimationFrame(tick); else { v.remove(); this.busy = false; }
    }; requestAnimationFrame(tick);
  },
  shake(c, P, t, hair) { // 點擊處：波浪布邊往外擴散，碎髮被抖起來
    [0, .09].forEach((d, i) => { const u = (t - d) / .42; if (u <= 0 || u >= 1) return; const R = 30 + (1 - (1 - u) ** 2.2) * (i ? 120 : 190), a = 1 - u; c.save(); c.translate(P.x, P.y); c.globalAlpha = Math.min(1, a * 1.8); c.beginPath(); for (let k = 0; k <= 72; k++) { const b = k / 72 * TAU, r = R + Math.sin(b * 9 + t * 16) * 11 * (1 - u * .4); c.lineTo(Math.cos(b) * r, Math.sin(b) * r * .86); } c.closePath(); c.lineJoin = 'round'; [[INK, 30], ['#fff8e6', 20], ['#f0a81f', 6]].forEach(([f, w]) => { c.strokeStyle = f; c.lineWidth = w * a + 2; c.stroke(); }); c.restore(); });
    hair.forEach(h => { const x = P.x + Math.cos(h.a) * h.v * t, y = P.y + Math.sin(h.a) * h.v * t + 1500 * t * t; c.save(); c.translate(x, y); c.rotate(h.r + h.w * t); c.scale(h.s, h.s); c.beginPath(); c.moveTo(-24, 5); c.quadraticCurveTo(0, -17, 25, 2); c.quadraticCurveTo(0, -3, -24, 5); Art.ink(c, h.c, 5); c.restore(); });
  },
  cloth() { // 圓點布料，先畫成一張圖
    const v = document.createElement('canvas'), c = v.getContext('2d'); v.width = W + 120; v.height = H + 260; c.fillStyle = '#fff8e6'; c.fillRect(0, 0, v.width, v.height); c.fillStyle = '#f0a81f'; for (let j = 0; j < v.height / 84 + 1; j++) for (let i = 0; i < 8; i++) { Art.ell(c, i * 96 + j % 2 * 48, j * 84 + 20, 21, 17, -.3); c.fill(); }
    c.transform(1, 0, -.16, 1, 110, 0); for (let i = 0; i < 9; i++) { const x = i * 92 + Math.sin(i * 9) * 14, g = c.createLinearGradient(x - 36, 0, x + 36, 0); g.addColorStop(0, 'rgba(120,70,40,0)'); g.addColorStop(.5, 'rgba(120,70,40,.26)'); g.addColorStop(1, 'rgba(120,70,40,0)'); c.fillStyle = g; c.fillRect(x - 36, 0, 72, v.height); } return v;
  },
  drape(c, pat, t, p, q) { // p 蓋上的進度、q 抽走的進度
    const f = 1 - (1 - p) ** 2.4, g = q * q, wob = (x, a) => Math.sin(x * 9 + t * 13) * a, top = x => lerp(H + 330, -110, f) - (1 - f) * (W - x) * .5 + wob(x / W, 26 * (1 - f * .6)) - g * 300, bot = x => H + 130 - g * (H + 560) + g * (W - x) * .9 + wob(x / W + .4, 34 * Math.min(1, q * 4));
    c.save(); c.beginPath(); for (let x = -30; x <= W + 30; x += 15) c.lineTo(x, top(x)); for (let x = W + 30; x >= -30; x -= 15) c.lineTo(x, bot(x)); c.closePath(); c.save(); c.clip(); c.drawImage(pat, -60 + wob(.3, 8), -120 + (1 - f) * 420 - g * 160); if (g) c.drawImage(pat, -60, H + 130 - g * 160); c.restore(); c.lineJoin = 'round'; c.strokeStyle = '#e8921a'; c.lineWidth = 26; c.stroke(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.restore();
  }
};
Object.assign(UI, {
  async begin() { const g = $('#gate'); if (!g || g.disabled) return; g.disabled = true; if (Opening.movie && !calm) Opening.door(g); else { g.classList.add('off'); setTimeout(() => g.remove(), 450); } Music.pause(); await Opening.crawl(); if (Opening.movie) { try { await Opening.movie(); } catch (e) { console.error(e); Movie.on = false; const s = $('#skip'); if (s) s.remove(); } Opening.burst(); this.title(); } },
  enter() { if (Opening.busy) return; Opening.slash(() => this[Save.d.general ? 'hub' : 'nation']()); }
});
{ const { title } = UI; UI.title = function () { title.call(this); const b = $('.titlebtns .btn.big'); if (b) b.outerHTML = '<b class="tapstart">點擊畫面開始</b>'; $('#menu').insertAdjacentHTML('afterbegin', '<button class="taparea" data-go="enter" aria-label="點擊畫面開始"></button>'); }; }
addEventListener('pointerdown', e => { const s = $('#stage'), b = s && s.getBoundingClientRect(); if (b && b.width) Opening.tap = { x: clamp((e.clientX - b.left) * W / b.width, 0, W), y: clamp((e.clientY - b.top) * H / b.height, 0, H) }; }, { capture: true, passive: true });
addEventListener('DOMContentLoaded', () => { if (window.G3) Opening.boot(); });
