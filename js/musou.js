/* 武將專屬無雙。config.js 的 GENERALS[].mu 決定招式 (k) 與秒數 (time)，效果數值在 MUSOU。
   無雙期間不會受傷、不會剪到要留的頭髮，玩家照樣可以自己劃 (刀刃變大)。 */
{
  const targets = r => r.q && r.state === 'cut' ? r.q.tufts.filter(t => t.alive && !t.keep && t.sx != null) : [];
  const near = (L, x, y) => L.slice().sort((a, b) => Math.hypot(a.sx - x, a.sy - y) - Math.hypot(b.sx - x, b.sy - y));

  Object.assign(Game, {
    chop(L, s) { const r = this.run, q = r.q; for (const t of L) { if (r.state !== 'cut' || r.q !== q) return; if (t.alive) this.cutTuft(q, t, s); } },
    fx(k, o, life) { const r = this.run; (r.fx = r.fx || []).push({ k, t: 0, life, ...o }); },

    musouStart(r) {
      const m = r.g.mu; r.musouT = r.musouMax = m.time; r.autoT = .1; r.musouN = (r.musouN || 0) + 1; r.charge = 0; r.shots = [];
      if (m.k === 'roar') { r.time += MUSOU.roar.time; this.pop('+' + MUSOU.roar.time + ' 秒', W / 2, 130, 34, '#8dff9a'); }
      if (m.k === 'frenzy' && r.hp < r.hp0) { r.hp++; this.pop('生命 +1', W / 2, 330 + OY, 44, '#8dff9a'); }
      if (m.k === 'beat') { const S = MUSOU.beat; r.beats = []; for (let t = S.first; t < m.time - .15; t += S.every) r.beats.push({ t }); }
    },
    musouTick(r, dt) {
      const S = MUSOU[r.g.mu.k], L = targets(r), at = r.musouMax - r.musouT, act = () => { this.swing(Math.random() < .5 ? -1 : 1); Voice.say(r.g, "attack", .34); };
      this['mu_' + r.g.mu.k](r, dt, S, L, at, act);
    },
    ready(r, dt, every) { if ((r.autoT -= dt) > 0) return false; r.autoT = every; return true; },

    /* 關羽：一刀橫掃，砍掉同一橫排的所有頭髮，並套用一刀倍率 */
    mu_sweep(r, dt, S, L, at, act) {
      if (!L.length || !this.ready(r, dt, S.every)) return; act();
      const band = y => L.filter(t => Math.abs(t.sy - y) < S.band), y = L.reduce((b, t) => band(t.sy).length > band(b).length ? t.sy : b, L[0].sy), hit = band(y), s = { n: 0, pts: 0 }; this.fx('sweep', { y, d: r.dir }, .32); Sound.boom(); if (!calm) r.shake = Math.max(r.shake, .2);
      this.chop(hit, s); const m = Math.min(S.mult, this.multOf(s.n)); if (m > 1) { r.score += Math.round(s.pts * (m - 1)); this.pop(s.n + '斬! ×' + m, W / 2, clamp(y - 70, 240 + OY, 640 + OY), 50, '#8dff9a'); }
    },
    /* 張飛：怒吼震飛頭髮，順便炸飛炸彈 */
    mu_roar(r, dt, S, L, at, act) {
      r.items.forEach(i => { if (i.k === 'bomb' && !i.gone) { i.gone = true; r.score += 300; this.puff(i.x, i.y || i.y0); } });
      if (!L.length || !this.ready(r, dt, S.every)) return; act(); this.fx('roar', {}, .55); Sound.boom(); if (!calm) r.shake = Math.max(r.shake, .3);
      this.chop(near(L, W / 2, 300 + OY).slice(0, Math.max(S.min, Math.ceil(L.length * S.part))), { n: 0, pts: 0 });
    },
    /* 曹操：電推剪把頭髮吸走，每撮換金幣 */
    mu_vacuum(r, dt, S, L, at, act) {
      if (!L.length || !this.ready(r, dt, S.every)) return; const t = near(L, 410, 380 + OY)[0]; act(); this.fx('coin', { x: t.sx, y: t.sy }, .45); r.loot = (r.loot || 0) + S.gold; this.chop([t], { n: 0, pts: 0 });
    },
    /* 夏侯惇：四面八方亂斬 */
    mu_frenzy(r, dt, S, L, at, act) {
      if (!this.ready(r, dt, S.every)) return; const a = rnd(0, Math.PI), h = r.q ? this.headAt(r.q) : { x: 270, y: 500 + OY }, ox = rnd(-70, 70), oy = rnd(-190, 60), A = { x: h.x + ox - Math.cos(a) * 230, y: h.y + oy - Math.sin(a) * 230 }, B = { x: h.x + ox + Math.cos(a) * 230, y: h.y + oy + Math.sin(a) * 230 };
      r.slashes = (r.slashes || []).concat({ A, B, life: .22 }); act(); const s = { hair: new Set(), n: 0 }; for (let i = 0; i <= 24; i++) this.probe(lerp(A.x, B.x, i / 24), lerp(A.y, B.y, i / 24), 30, s);
    },
    /* 周瑜：跟著圓圈點擊，越準剪越多；沒點也會剪一點 */
    mu_beat(r, dt, S, L, at, act) {
      r.beats.forEach(b => { if (!b.done && at > b.t + S.good) { b.done = 1; r.charge += S.cut[0]; } });
      if (r.charge > 0 && L.length && this.ready(r, dt, .035)) { r.charge--; this.chop([near(L, 270, 420 + OY)[0]], { n: 0, pts: 0 }); }
    },
    tapBeat(r) {
      const S = MUSOU.beat, at = r.musouMax - r.musouT, b = r.beats.filter(b => !b.done).sort((a, c) => Math.abs(a.t - at) - Math.abs(c.t - at))[0]; if (!b || Math.abs(b.t - at) > S.good) return; b.done = 1; const p = Math.abs(b.t - at) < S.perfect, i = r.beats.indexOf(b);
      r.charge += S.cut[p ? 2 : 1]; if (p) r.score += S.bonus; this.pop(p ? 'PERFECT!' : 'GOOD!', W / 2, 330 + OY, p ? 48 : 38, p ? '#ffd91f' : '#5ce1ff', false, .5); this.fx('ring', { p }, .3); this.swing(i % 2 ? 1 : -1); Voice.say(r.g, "attack", .34); Sound.tone(440 * 2 ** ([0, 3, 5, 7, 10, 12, 10, 7, 5, 12][i % 10] / 12), .22, 'triangle', .22);
    },
    /* 孫尚香：剪刀連射，點擊或劃動會朝那裡多射幾把 */
    mu_shots(r, dt, S, L, at, act) {
      r.shots.forEach(s => { s.t += dt; if (s.t >= S.fly && !s.hit) { s.hit = 1; if (r.q === s.q) this.chop([s.to], { n: 0, pts: 0 }); } }); r.shots = r.shots.filter(s => !s.hit);
      if (!L.length || !this.ready(r, dt, S.every)) return; act(); this.shoot(r, W / 2 + rnd(-150, 150), 500 + OY + rnd(-150, 100), 1);
    },
    shoot(r, x, y, n) { const busy = new Set(r.shots.map(s => s.to)); near(targets(r).filter(t => !busy.has(t)), x, y).slice(0, n).forEach(to => r.shots.push({ to, q: r.q, t: 0, a: rnd(0, 6) })); if (n > 1) Sound.swish(); },

    /* ---------- 特效 ---------- */
    drawMusou(c, r) {
      (r.fx || []).forEach(f => {
        const u = f.t / f.life; c.save();
        if (f.k === 'sweep') { const w = 78 * (1 - u) + 4, d = f.d; c.globalAlpha = 1 - u * u; [[INK, w + 14], ['#3ecb74', w], ['#fff', w * .45]].forEach(([k, z]) => { c.beginPath(); c.moveTo(W / 2 - d * 330, f.y + 34); c.quadraticCurveTo(W / 2, f.y - 70 - z, W / 2 + d * 330, f.y - 30); c.quadraticCurveTo(W / 2, f.y - 70 + z, W / 2 - d * 330, f.y + 34); c.fillStyle = k; c.fill(); }); }
        if (f.k === 'roar') { c.globalAlpha = 1 - u; [0, 1, 2].forEach(i => { const R = 60 + (u * 1.3 + i * .22) * 360; Art.ell(c, W / 2, 330 + OY, R, R * .86); c.strokeStyle = INK; c.lineWidth = 26 * (1 - u) + 8; c.stroke(); c.strokeStyle = i % 2 ? '#fff' : '#ffc51f'; c.lineWidth = 16 * (1 - u) + 3; c.stroke(); }); Art.text(c, '喝啊!!', W / 2, 318 + OY, 70 + u * 40, { fill: '#ffd91f', rot: -.08 }); }
        if (f.k === 'coin') { const e = u * u, x = lerp(f.x, 412, e), y = lerp(f.y, 376 + OY, e) - Math.sin(u * Math.PI) * 50; Art.ell(c, x, y, 15 * Math.abs(Math.cos(u * 9)) + 3, 15); Art.ink(c, '#ffd91f', 5); }
        if (f.k === 'ring') { c.globalAlpha = 1 - u; Art.ell(c, W / 2, 430 + OY, 48 + u * 90, 48 + u * 90); c.strokeStyle = f.p ? '#ffd91f' : '#5ce1ff'; c.lineWidth = 14 * (1 - u) + 2; c.stroke(); }
        c.restore();
      });
      if (!r.musouT) return; const k = r.g.mu.k;
      if (k === 'beat') { const at = r.musouMax - r.musouT, b = r.beats.find(b => !b.done); Art.ell(c, W / 2, 430 + OY, 46, 46); c.save(); c.globalAlpha = .88; Art.ink(c, '#ff2f7d', 7); c.restore(); Art.text(c, '♪', W / 2, 428 + OY, 46); if (b) { const u = clamp((b.t - at) / .5, 0, 1); Art.ell(c, W / 2, 430 + OY, 46 + u * 110, 46 + u * 110); c.strokeStyle = INK; c.lineWidth = 14; c.stroke(); c.strokeStyle = '#ffd91f'; c.lineWidth = 7; c.stroke(); } }
      if (k === 'shots') r.shots.forEach(s => { const u = Math.min(1, s.t / MUSOU.shots.fly); Art.scissorIcon(c, lerp(410, s.to.sx, u), lerp(350 + OY, s.to.sy, u), .42, true); });
      if (r.musouN <= 2 && r.g.mu.tip) { c.beginPath(); c.roundRect(112, H - 124, 412, 62, 20); Art.ink(c, '#ff2f7d', 6); Art.text(c, r.g.mu.tip, 318, H - 92, 27, { lw: 0 }); }
    }
  });

  const { update, down, move, overlay } = Game;
  Game.update = function (dt) { const r = this.run; if (r.fx) r.fx = r.fx.filter(f => (f.t += dt) < f.life); update.call(this, dt); };
  Game.down = function (p) { down.call(this, p); const r = this.run; if (!r || !r.musouT || !this.live()) return; if (r.g.mu.k === 'beat') this.tapBeat(r); if (r.g.mu.k === 'shots') { this.shoot(r, p.x, p.y, MUSOU.shots.tap); this.shotAt = p; } };
  Game.move = function (p) { move.call(this, p); const r = this.run, a = this.shotAt; if (r && r.musouT && this.stroke && a && r.g.mu.k === 'shots' && Math.hypot(p.x - a.x, p.y - a.y) > 60) { this.shotAt = p; this.shoot(r, p.x, p.y, 2); } };
  Game.overlay = function (c, r) { overlay.call(this, c, r); if (!r.cut && !r.over) this.drawMusou(c, r); };
}
