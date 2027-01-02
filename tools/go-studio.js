/* BOSS 登場後「開剪宣告」的樣板 (不隨遊戲載入)。遊戲頁載入 rec-studio.js 後：await Go.rec('slam'|'ribbon'|'count') → design/rec/go-*.jpg */
window.Go = (() => {
  const S = Math.sin, C = Math.cos, DK = '#1a0608', GOLD = '#ffd91f', RED = '#d81e1e', ez = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
  /* A 已放進遊戲 (js/entrance.js 的 drawGo) */
  const TIME = { slam: 1.1, ribbon: 1.45, count: 1.75 }, OPEN = { slam: .45, ribbon: .75, count: 1.2 }; // 全長；OPEN = 從這一刻起可以剪
  const Y = () => 600 + OY;
  const shade = (c, a) => { c.fillStyle = `rgba(14,6,34,${a})`; c.fillRect(-20, -20, W + 40, H + 40); };
  const flash = (c, u) => { if (u >= 0 && u < .18) { c.fillStyle = `rgba(255,250,225,${.7 * (1 - u / .18)})`; c.fillRect(-20, -20, W + 40, H + 40); } };
  const ring = (c, u, y, col = GOLD) => { if (u < 0 || u > .5) return; for (let i = 0; i < 2; i++) { c.save(); c.globalAlpha = 1 - u / .5; Art.ell(c, W / 2, y, 90 + u * (900 - i * 260), 90 + u * (900 - i * 260)); c.lineWidth = 16 - i * 8; c.strokeStyle = col; c.stroke(); c.restore(); } };
  const word = (c, s, y, size, z, a, rot = 0, fill = '#fff4dc', w = 500) => { c.save(); c.globalAlpha = a; c.translate(W / 2 + size * .15, y); c.rotate(rot); c.scale(z, z); Art.se(c, s, 0, 0, size, { fill, stroke: DK, lw: size * .2, w }); c.restore(); };
  const shears = (c, x, y, rot, k, open) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); for (const m of [-1, 1]) { c.save(); c.scale(m, 1); c.rotate(open); GoldShears.half(c, GoldShears); c.restore(); } Art.ell(c, 0, 0, 15, 15); Art.ink(c, GOLD, 5); c.restore(); };
  const D = {
    /* A 重擊大字：朱漆筆刷橫掃，「開剪」兩字左右撞在一起 */
    slam(c, t) {
      const out = clamp((1.1 - t) * 5, 0, 1), y = Y(), k = ez(t / .16), hit = t - .22; shade(c, .45 * clamp(t * 9, 0, 1) * out); c.save(); c.globalAlpha = out; c.translate(W / 2, y); c.rotate(-.07);
      const w = 700 * k; c.beginPath(); c.moveTo(-350, -92); for (let i = 0; i <= 14; i++) c.lineTo(-350 + w * i / 14, -92 + S(i * 2.3) * 9); for (let i = 0; i < 6; i++) c.lineTo(-350 + w + (i % 2 ? 44 : -14), -92 + i * 37); for (let i = 14; i >= 0; i--) c.lineTo(-350 + w * i / 14, 96 + C(i * 1.9) * 9); c.closePath(); c.fillStyle = DK; c.save(); c.translate(0, 12); c.fill(); c.restore(); c.fillStyle = RED; c.fill(); c.fillStyle = GOLD; c.fillRect(-350, -72, w, 7); c.fillRect(-350, 69, w, 7); c.restore();
      const d = 420 * (1 - ez((t - .06) / .16)), q = hit > 0 ? 1 + .16 * Math.exp(-hit * 13) : 1, a = clamp((t - .06) * 12, 0, 1) * out; c.save(); c.translate(W / 2, y); c.rotate(-.07); c.scale(q, q); c.globalAlpha = a; [['開', -140 - d], ['剪', 42 + d]].forEach(([s, x]) => Art.se(c, s, x, 2, 168, { fill: '#fff4dc', stroke: DK, lw: 32 })); Art.se(c, '！', 196 + d, 2, 140, { fill: GOLD, stroke: DK, lw: 28 }); c.restore(); ring(c, hit, y); flash(c, hit);
    },
    /* B 剪綵：紅綵帶拉開，金剪刀喀嚓剪斷，綵帶落下、彩紙飛出 */
    ribbon(c, t) {
      const y = Y(), cut = .62, u = t - cut, out = clamp((1.45 - t) * 5, 0, 1); shade(c, .4 * clamp(t * 9, 0, 1) * (u > 0 ? clamp(1 - u * 1.6, 0, 1) : 1)); const k = ez(t / .22);
      for (const s of [-1, 1, -2, 2]) { const top = Math.abs(s) > 1; c.save(); c.translate(W / 2 + Math.sign(s) * 290, y); if (u > 0) { c.rotate(Math.sign(s) * -Math.min(1.35, u * u * 9 + u * 1.2)); c.translate(0, u * u * 420); } c.scale(Math.sign(s), 1); const L = 290 * k; c.beginPath(); const wave = (x, o) => o + S((290 - x) * .03 * (u > 0 ? 1 : Math.sign(s)) + t * 9) * (u > 0 ? 12 : 4); for (let x = 0; x <= L; x += 10) c.lineTo(-x, wave(x, -36)); if (u > 0) c.lineTo(-L + 20, 0); for (let x = Math.floor(L / 10) * 10; x >= 0; x -= 10) c.lineTo(-x, wave(x, 36)); c.closePath(); c.lineJoin = 'round'; if (!top) { c.lineWidth = 14; c.strokeStyle = DK; c.stroke(); c.restore(); continue; } c.fillStyle = RED; c.fill(); c.lineWidth = 6; c.strokeStyle = GOLD; for (const o of [-24, 24]) { c.beginPath(); for (let x = 0; x <= L; x += 10) c.lineTo(-x, wave(x, o)); c.stroke(); } c.restore(); }
      if (t > .14 && u < .34) { const o = u < -.1 ? .42 : u < 0 ? .42 * clamp(-u * 10, 0, 1) : 0, yy = y + 190 + 420 * (1 - ez((t - .14) / .26)) + (u > .1 ? (u - .1) * 1600 : 0); shears(c, W / 2, yy, 0, .92, o); }
      if (u > 0) { for (let i = 0; i < 34; i++) { const a = i * 2.4, v = 260 + i * 37 % 420, x = W / 2 + C(a) * v * u, yy = y + S(a) * v * u - 180 * u + 620 * u * u; c.save(); c.globalAlpha = out; c.translate(x, yy); c.rotate(a + t * 8); c.fillStyle = [GOLD, '#fff', '#ff6a5a', '#6fe0b4'][i % 4]; c.fillRect(-9, -5, 18, 10 * Math.abs(C(t * 10 + i))); c.restore(); } const z = 1 + .9 * (1 - ez(u / .16)); word(c, '開剪！', y, 168, z, clamp(u * 10, 0, 1) * out, -.05, GOLD); flash(c, u); }
    },
    /* C 倒數：三、二、一 跟著鼓點跳出，最後「剪！」 */
    count(c, t) {
      const y = Y(), i = Math.floor(t / .4), out = clamp((1.75 - t) * 5, 0, 1); if (i < 3) { const u = t - i * .4, z = 1 + .7 * (1 - ez(u / .14)), a = clamp((.4 - u) * 10, 0, 1); shade(c, .42); c.save(); c.globalAlpha = a; c.translate(W / 2, y); c.scale(z, z); Art.ell(c, 0, 0, 132, 132); Art.ink(c, '#a8783a', 12); Art.ell(c, 0, 0, 108, 108); Art.ink(c, '#12443c', 6); c.beginPath(); c.arc(0, 0, 120, -TAU / 4, -TAU / 4 + TAU * (1 - u / .4)); c.lineWidth = 14; c.strokeStyle = GOLD; c.stroke(); Art.se(c, '三二一'[i], 0, 4, 138, { fill: '#fff4dc', stroke: DK, lw: 22 }); c.restore(); return; }
      const u = t - 1.2; shade(c, .42 * clamp(1 - u * 4, 0, 1)); c.save(); c.globalAlpha = out; c.translate(W / 2, y); c.fillStyle = 'rgba(255,217,31,.85)'; for (let j = 0; j < 18; j++) { c.rotate(TAU / 18); const r = 190 + ez(u / .2) * 170; c.beginPath(); c.moveTo(-9, -165); c.lineTo(0, -r - j % 2 * 50); c.lineTo(9, -165); c.fill(); } c.restore(); word(c, '剪！', y, 250, 1 + .9 * (1 - ez(u / .14)), clamp(u * 12, 0, 1) * out, -.06, GOLD); ring(c, u, y); flash(c, u);
    }
  };
  const api = { TIME, OPEN, D, kind: '', t: 0,
    async rec(kind, cap, i = 2) {
      const r = Rec.ready(i, 'zhaoyun'); r.done = r.stage.n; for (let j = 0; j < 90 && r.state !== 'bossin'; j++) { Game.update(1 / 30); G3.sync(1 / 30); } while (r.state === 'bossin' && r.st < 2.7) { Game.update(1 / 30); G3.sync(1 / 30); }
      Rec.tag = 'go'; Rec.cap = cap; r.pops = []; while (r.state === 'bossin' && r.st < ENTRANCE.end - .17) await Rec.frame(); const q = r.q, T = r.time; q.nextAct = 99; r.items.length = 0;
      for (this.kind = kind, this.t = 0; this.t < TIME[kind]; this.t += 1 / 30) { q.nextAct = q.cool = 99; r.time = T; r.items.length = 0; await Rec.frame(); }
      this.kind = ''; const L = q.tufts.filter(t => t.alive && !t.keep).sort((a, b) => a.sy - b.sy); for (const t of L.slice(0, 2)) await Rec.cut(t); await Rec.run(.5);
    } };
  const ov = Game.overlay; Game.overlay = function (c, r) { ov.call(this, c, r); if (api.kind) D[api.kind](c, api.t); };
  return api;
})();
