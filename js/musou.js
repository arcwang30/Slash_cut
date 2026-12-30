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

  /* ---------- 九位新武將 ----------
     tap_招式 = 點下去、slide_招式 = 手指滑動時呼叫 */
  const one = () => ({ n: 0, pts: 0 });
  Object.assign(Game, {
    /* 趙雲：左右來回衝刺，第七趟把剩下的一次清光 */
    mu_dash(r, dt, S, L, at, act) {
      if (!L.length || r.pass >= 7 || !this.ready(r, dt, S.every)) return; act(); r.pass = (r.pass || 0) + 1; const d = r.pass % 2 ? 1 : -1, last = r.pass === 7, k = d * .28, on = (t, y) => Math.abs(t.sy - y - k * (t.sx - W / 2)) < S.band, y = L.reduce((b, t) => { const c = t.sy - k * (t.sx - W / 2); return L.filter(q => on(q, c)).length > L.filter(q => on(q, b)).length ? c : b; }, 440 + OY);
      this.fx('dash', { y, d }, .34); Sound.boom(); if (!calm) r.shake = Math.max(r.shake, last ? .4 : .15); if (last) { r.score += S.bonus; this.pop('七進七出!', W / 2, 330 + OY, 58, '#8dff9a', false, 1); } this.chop(last ? L : L.filter(t => on(t, y)), one());
    },
    /* 諸葛亮：往哪邊滑，風就往哪邊吹 */
    mu_wind(r, dt, S, L, at, act) {
      r.gust = Math.max(0, (r.gust || 0) - dt); r.wdir = r.wdir || 1; if (Math.random() < dt * (r.gust ? 26 : 9)) this.fx('wind', { y: rnd(240, 640) + OY, d: r.wdir, s: rnd(.6, 1.3) }, .5);
      if (!L.length || !this.ready(r, dt, S.every)) return; act(); this.chop(L.sort((a, b) => (b.sx - a.sx) * r.wdir).slice(0, r.gust ? S.gust : 1), one());
    },
    slide_wind(r, p, a) { if (Math.abs(p.x - a.x) < 24) return false; const d = Math.sign(p.x - a.x); if (d !== r.wdir || !r.gust) { Sound.hiss(900, .3, .25, 2600); } r.wdir = d; r.gust = .32; },
    /* 黃月英：三台小牛機器人自動剪，也會拆炸彈 */
    mu_robots(r, dt, S, L, at, act) {
      r.bots = r.bots && r.bots.length ? r.bots : [0, 1, 2].map(i => ({ x: 120 + i * 150, y: 760 + OY, t: 0, i })); r.items.forEach(i => { if (i.k === 'bomb' && !i.gone) { i.gone = true; r.score += 300; this.puff(i.x, i.y || i.y0); } });
      const busy = new Set(r.bots.map(b => b.to)); r.bots.forEach(b => { if (!b.to || !b.to.alive || b.q !== r.q) { b.to = near(L.filter(t => !busy.has(t)), b.x, b.y)[0]; b.q = r.q; busy.add(b.to); } if (!b.to) return; const dx = b.to.sx - b.x, dy = b.to.sy - b.y, d = Math.hypot(dx, dy), v = S.speed * dt; if (d <= v + 8) { b.x = b.to.sx; b.y = b.to.sy; const t = b.to; b.to = null; b.hit = .12; this.chop([t], one()); if (this.ready(r, dt, .3)) act(); } else { b.x += dx / d * v; b.y += dy / d * v; } }); r.autoT -= dt; r.bots.forEach(b => b.hit = Math.max(0, (b.hit || 0) - dt));
    },
    /* 張遼：時間暫停，客人不敢動，放心自己剪 */
    mu_freeze(r, dt, S, L, at, act) { r.time += dt; if (r.combo) r.comboT = CFG.comboWindow; if (!L.length || !this.ready(r, dt, S.every)) return; act(); this.chop([near(L, W / 2, 260 + OY)[0]], one()); },
    /* 許褚：點一下槌一下，震落整片頭髮 */
    mu_quake(r, dt, S, L, at, act) { r.cool = Math.max(0, (r.cool || 0) - dt); if (!L.length || !this.ready(r, dt, S.auto)) return; const t = pick(L); this.slam(r, t.sx, t.sy, S.weak); act(); },
    slam(r, x, y, n) { const L = near(targets(r), x, y).slice(0, n); this.fx('slam', { x, y, big: n > 4 }, .36); Sound.boom(); if (!calm) r.shake = Math.max(r.shake, .3); this.chop(L, one()); },
    tap_quake(r, p) { if (r.cool > 0) return; r.cool = MUSOU.quake.cool; r.autoT = MUSOU.quake.auto; this.swing(r.dir > 0 ? -1 : 1); Voice.say(r.g, 'heavy', .34); this.slam(r, p.x, p.y, MUSOU.quake.cut); },
    /* 甄姬：手指依序滑過音符，連得越長剪越多 */
    mu_notes(r, dt, S, L, at, act) { const n = r.note = r.note || this.newNote(r); n.t += dt; if (n.t > S.wait) { r.chain = 0; r.note = this.newNote(r); this.chop(near(L, n.x, n.y).slice(0, S.miss), one()); act(); } },
    newNote(r) { const b = r.note || { x: W / 2, y: 430 + OY }, i = r.noteN = (r.noteN || 0) + 1, a = i * 2.05 + .6; let x = W / 2 + Math.cos(a) * 150, y = 440 + OY + Math.sin(a) * 128; if (Math.hypot(x - b.x, y - b.y) < 90) x = W - x; return { x, y, t: 0 }; },
    slide_notes(r, p) { const n = r.note, S = MUSOU.notes; if (!n || Math.hypot(p.x - n.x, p.y - n.y) > S.r) return false; r.chain = (r.chain || 0) + 1; const k = Math.min(S.max, r.chain + 1); this.fx('ring2', { x: n.x, y: n.y }, .3); this.pop('♪ ' + r.chain, n.x, n.y - 50, 30 + Math.min(16, r.chain * 2), '#ffb3e0', false, .45); Sound.tone(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, r.chain - 1)] / 12), .24, 'triangle', .2); r.score += r.chain * 20; const L = near(targets(r), n.x, n.y).slice(0, k); r.note = this.newNote(r); this.swing(r.dir > 0 ? -1 : 1); this.chop(L, one()); },
    tap_notes(r, p) { this.slide_notes(r, p); },
    /* 孫策：連點越快剪越快，每 10 下爆發一次 */
    mu_rush(r, dt, S, L, at, act) { r.heat = Math.max(0, (r.heat || 0) - dt * 2.2); if (!L.length || !this.ready(r, dt, S.auto)) return; act(); this.chop([near(L, W / 2 + rnd(-120, 120), 430 + OY)[0]], one()); },
    tap_rush(r, p) { const S = MUSOU.rush, L = targets(r); r.rushN = (r.rushN || 0) + 1; r.heat = Math.min(10, (r.heat || 0) + 1); const big = r.rushN % 10 === 0; this.fx('punch', { x: p.x, y: p.y, big }, big ? .4 : .2); this.swing(r.dir > 0 ? -1 : 1); Voice.say(r.g, big ? 'heavy' : 'attack', big ? 0 : .3); if (big) { Sound.boom(); if (!calm) r.shake = Math.max(r.shake, .3); this.pop(r.rushN + ' 連打!', W / 2, 330 + OY, 54, '#ffd91f'); } this.chop(near(L, p.x, p.y).slice(0, big ? S.burst : S.cut + (r.heat > 5 ? 1 : 0)), one()); },
    /* 甘寧：夜襲。頭髮發光，自己劃中的分數加倍 */
    mu_night(r, dt, S, L, at, act) { if (!L.length || !this.ready(r, dt, S.every)) return; act(); const t = pick(L); this.fx('claw', { x: t.sx, y: t.sy, a: rnd(0, 3) }, .2); this.chop([t], one()); },
    /* 小喬：花瓣繞圈把頭髮捲走；期間送走的客人多給好評 */
    mu_petal(r, dt, S, L, at, act) { r.pa = (r.pa || 0) + dt * S.spin; if (r.combo) r.comboT = CFG.comboWindow; if (!L.length || !this.ready(r, dt, S.every)) return; const c = { x: W / 2, y: 440 + OY }, off = t => { const d = (Math.atan2(t.sy - c.y, t.sx - c.x) - r.pa) % TAU; return Math.abs(d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d); }; act(); this.chop(L.sort((a, b) => off(a) - off(b)).slice(0, 1), one()); },

    drawMusou2(c, r) {
      const t = this.t; (r.fx || []).forEach(f => {
        const u = f.t / f.life; c.save();
        if (f.k === 'dash') { const x = W / 2 + f.d * lerp(-420, 420, u); c.translate(x, f.y + f.d * .28 * (x - W / 2)); c.rotate(f.d * .27); c.scale(f.d, 1); c.globalAlpha = 1 - u * u; [['#1d1433', 62], ['#8fe8ff', 48], ['#fff', 26]].forEach(([k, h]) => { Art.poly(c, [[120, 0], [20, -h], [-420, 0], [20, h]]); c.fillStyle = k; c.fill(); }); }
        if (f.k === 'wind') { const x = f.d > 0 ? lerp(-260, W + 60, u) : lerp(W + 260, -60, u); c.globalAlpha = Math.sin(u * Math.PI) * .9; c.lineCap = 'round'; [[INK, 13], ['#d8fff0', 7]].forEach(([k, w]) => { c.beginPath(); c.moveTo(x - f.d * 190 * f.s, f.y); c.quadraticCurveTo(x - f.d * 60, f.y + 16, x, f.y - 6); c.arc(x, f.y - 26 * f.s, 20 * f.s, Math.PI / 2, f.d > 0 ? -Math.PI : TAU, f.d > 0); c.strokeStyle = k; c.lineWidth = w; c.stroke(); }); }
        if (f.k === 'slam') { const R = (f.big ? 60 : 34) + u * (f.big ? 170 : 80); c.globalAlpha = 1 - u; [0, .6].forEach(k => { Art.ell(c, f.x, f.y, R * (1 - k * .4), R * .7 * (1 - k * .4)); c.strokeStyle = INK; c.lineWidth = 22 * (1 - u) + 6; c.stroke(); c.strokeStyle = k ? '#fff' : '#ffb52e'; c.lineWidth = 13 * (1 - u) + 2; c.stroke(); }); if (f.big) Art.text(c, 'ドゴォ!', f.x, f.y - 30 - u * 40, 52, { fill: '#ffd91f', rot: -.12 }); }
        if (f.k === 'ring2') { c.globalAlpha = 1 - u; Art.ell(c, f.x, f.y, 40 + u * 70, 40 + u * 70); c.strokeStyle = '#ffb3e0'; c.lineWidth = 12 * (1 - u) + 2; c.stroke(); }
        if (f.k === 'punch') { c.globalAlpha = 1 - u; c.translate(f.x, f.y); const n = f.big ? 14 : 9, R = (f.big ? 150 : 62) * (.5 + u * .6); Art.poly(c, [...Array(n * 2)].map((_, i) => { const a = i / n * Math.PI, q = i % 2 ? R * .5 : R; return [Math.cos(a) * q, Math.sin(a) * q]; })); Art.ink(c, f.big ? '#ff5a2a' : '#ffd91f', 7); }
        if (f.k === 'claw') { c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = 1 - u; [-20, 0, 20].forEach(y => { Art.poly(c, [[-70, y], [0, y - 7], [70, y], [0, y + 5]]); c.fillStyle = '#ff5a4a'; c.fill(); }); }
        c.restore();
      });
      if (!r.musouT) return; const k = r.g.mu.k;
      if (k === 'robots') (r.bots || []).forEach(b => { const j = Math.sin(t * 40 + b.i * 2) * 3; c.save(); c.translate(b.x, b.y + j); c.scale(.8 + (b.hit || 0) * 2, .8 + (b.hit || 0) * 2); [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 26, -22); c.quadraticCurveTo(s * 54, -26, s * 46, -56); c.quadraticCurveTo(s * 36, -36, s * 16, -34); Art.ink(c, '#fff3d6', 5); Art.ell(c, s * 38, 22, 12, 14); Art.ink(c, '#ffc51f', 5); }); c.beginPath(); c.roundRect(-34, -34, 68, 64, 16); Art.ink(c, '#b8763a', 6); Art.ell(c, 0, 12, 24, 15); Art.ink(c, '#f0c48e', 4); [-1, 1].forEach(s => { Art.ell(c, s * 15, -12, 9, 10); Art.ink(c, '#fff', 3); Art.ell(c, s * 15, -11, 4, 5); c.fillStyle = INK; c.fill(); Art.ell(c, s * 8, 12, 3, 4); c.fill(); }); c.restore(); });
      if (k === 'freeze') { const g = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 640); g.addColorStop(0, 'rgba(90,140,255,.05)'); g.addColorStop(1, 'rgba(40,70,220,.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = .9; c.translate(96, 360 + OY); Art.ell(c, 0, 0, 44, 44); Art.ink(c, '#fff', 7); c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 0); c.lineTo(18, 10); Art.ink(c, null, 6); Art.text(c, '停', 0, 66, 34, { fill: '#9ad0ff' }); c.restore(); }
      if (k === 'notes' && r.note) { const n = r.note, u = n.t / MUSOU.notes.wait, z = 1 + Math.sin(t * 9) * .06; c.save(); c.globalAlpha = .92; Art.ell(c, n.x, n.y, 44 * z, 44 * z); Art.ink(c, '#a46bff', 7); c.beginPath(); c.arc(n.x, n.y, 58, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - u)); c.strokeStyle = '#ffd91f'; c.lineWidth = 8; c.stroke(); c.restore(); Art.text(c, '♪', n.x, n.y, 46); }
      if (k === 'rush') { const h = r.heat || 0; c.beginPath(); c.roundRect(170, 224 + OY, 200, 22, 11); Art.ink(c, '#fff', 6); if (h > .3) { c.beginPath(); c.roundRect(170, 224 + OY, Math.max(22, 20 * h), 22, 11); c.fillStyle = h > 5 ? '#ff3b30' : '#ffb52e'; c.fill(); } }
      if (k === 'night') { c.fillStyle = 'rgba(12,6,40,.62)'; c.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'lighter'; targets(r).forEach((q, i) => { const R = q.sr * (1.5 + Math.sin(t * 8 + i) * .12), g = c.createRadialGradient(q.sx, q.sy, 2, q.sx, q.sy, R); g.addColorStop(0, 'rgba(255,190,60,.8)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(q.sx - R, q.sy - R, R * 2, R * 2); }); c.restore(); }
      if (k === 'petal') for (let i = 0; i < (lite() ? 14 : 28); i++) { const q = i / 28, a = (r.pa || 0) - q * 5.4, R = 150 + Math.sin(i * 2.3) * 44; c.save(); c.translate(W / 2 + Math.cos(a) * R * 1.1, 440 + OY + Math.sin(a) * R * .95); c.rotate(a * 2 + i); c.globalAlpha = 1 - q * .7; c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(17, 0, 0, 15); c.quadraticCurveTo(-17, 0, 0, -15); Art.ink(c, i % 3 ? '#ff9ec2' : '#fff', 3); c.restore(); }
    }
  });
  const { musouStart, cutTuft, shorn, drawMusou } = Game;
  Game.musouStart = function (r) { musouStart.call(this, r); Object.assign(r, { pass: 0, gust: 0, bots: null, cool: 0, note: null, noteN: 0, chain: 0, rushN: 0, heat: 0, pa: 0 }); };
  Game.cutTuft = function (q, t, s) { const r = this.run; cutTuft.call(this, q, t, s); if (r.musouT && r.g.mu.k === 'night' && s && s.sx != null) { r.score += CFG.scorePerTuft * (MUSOU.night.mult - 1); } };
  Game.shorn = function (q) { const r = this.run; shorn.call(this, q); if (r.musouT && r.g.mu.k === 'petal' && r.state === 'done') { r.score += MUSOU.petal.bonus; this.pop('好評! +' + MUSOU.petal.bonus, W / 2, 318 + OY, 36, '#ffb3cf'); } };
  Game.drawMusou = function (c, r) { this.drawMusou2(c, r); drawMusou.call(this, c, r); };

  const { update, down, move, overlay } = Game;
  Game.update = function (dt) { const r = this.run; if (r.fx) r.fx = r.fx.filter(f => (f.t += dt) < f.life); update.call(this, dt); };
  Game.down = function (p) { down.call(this, p); const r = this.run; if (!r || !r.musouT || !this.live()) return; if (r.g.mu.k === 'beat') this.tapBeat(r); if (r.g.mu.k === 'shots') { this.shoot(r, p.x, p.y, MUSOU.shots.tap); this.shotAt = p; } this.slideAt = p; const f = this['tap_' + r.g.mu.k]; if (f) f.call(this, r, p); };
  Game.move = function (p) { move.call(this, p); const r = this.run, a = this.shotAt; if (r && r.musouT && this.stroke && a && r.g.mu.k === 'shots' && Math.hypot(p.x - a.x, p.y - a.y) > 60) { this.shotAt = p; this.shoot(r, p.x, p.y, 2); } const f = r && r.musouT && this.stroke && this.live() && this['slide_' + r.g.mu.k]; if (f && f.call(this, r, p, this.slideAt || p) !== false) this.slideAt = p; };
  Game.overlay = function (c, r) { overlay.call(this, c, r); if (!r.cut && !r.over) this.drawMusou(c, r); };
}
