/* 第 21～50 關 BOSS 的招式 (接在 boss2.js 之後，寫法相同)。數值在 config.js 的 SKILL。
   躲開：charge 白馬衝陣、dagger 飛刀、rocks 落石　　劃開：tiger 虎爪、arrows 連珠箭、talisman 符咒、ice 寒冰、poison 毒霧
   剪法改變：dance 踩拍子、stealth 隱形、chain 一刀連完、rattan 先破藤甲、heal 會長回來
   組合：mix 依 boss.mix 輪流、oath 桃園結義 (關羽、張飛、自己的淚水)
   比 boss2.js 多一個 move(q, s, S, p, k)：手指移動時呼叫；down(q, s, S, p)：手指按下時呼叫 */
{
  const near = (k, x, y, r) => k && !k.dead && Math.hypot(k.x - x, k.y - y) < r;
  const segDist = (ax, ay, bx, by, x, y) => { const dx = bx - ax, dy = by - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(ax + dx * u - x, ay + dy * u - y); };
  const late = (g, q, S, text) => { g.endSkill(q); const r = g.run; r.time = Math.max(1, r.time - S.cost); g.pop(text, W / 2, 420 + OY, 50, '#ff9f43'); g.pop('-' + S.cost + ' 秒', W / 2, 150, 34, '#ff3b30'); Sound.hurt(); };
  const clean = (g, q, s) => { g.endSkill(q); if (!s.hurt) { g.run.score += 500; g.pop('+500', W / 2, 420 + OY, 40, '#8dff9a'); } };
  const count = (c, a, b) => Art.se(c, `${a} / ${b}`, 454, 250 + OY, 44, { fill: '#fff4dc', stroke: '#2c1e0d' });
  const warnBox = (c, x, y, w, h, t, k) => { const on = Math.sin(t * (14 + k * 20)) > -.2; c.fillStyle = on ? 'rgba(255,217,31,.34)' : 'rgba(255,59,48,.26)'; c.fillRect(x, y, w, h); c.setLineDash([16, 12]); c.strokeStyle = '#ff3b30'; c.lineWidth = 5; c.strokeRect(x, y, w, h); c.setLineDash([]); };
  const head = (g, q) => g.headAt(q), say = (g, k, text, t, col, size = 36) => { if (k.said > g.t - .35) return; k.said = g.t; g.pop(text, t.sx, t.sy - 32, size, col, false, .5); };
  const live = q => q.tufts.filter(t => t.alive && !t.keep && t.sx != null);

  Object.assign(BOSS_SK, {
    /* ---------- 躲開 ---------- */
    charge: {
      start(q, s, S) { const h = head(this, q), Y = [h.y - 120, h.y + 10, h.y + 120].sort(() => Math.random() - .5), d = Math.random() < .5 ? 1 : -1; s.warn = Math.max(S.min, S.warn - .06 * q.phase); s.n = Math.min(S.times, 1 + Math.ceil(q.phase / 2)); s.L = Y.slice(0, s.n).map((y, i) => ({ y, d: i % 2 ? -d : d, at: s.warn + i * (S.run + S.gap) })); },
      tick(q, s, S) {
        for (const l of s.L) { const u = (s.t - l.at) / S.run; if (u < 0 || u > 1) continue; if (!l.go) { l.go = true; Sound.push(); [0, .1, .2, .3].forEach(a => Sound.taiko(.35, a)); } l.x = lerp(-130, W + 130, l.d > 0 ? u : 1 - u); const k = this.stroke; if (k && !k.dead && !s.hurt && Math.abs(k.y - l.y) < S.half && Math.abs(k.x - l.x) < 105) { s.hurt = true; this.ouch('撞到馬!'); if (this.run.over) return; } }
        if (s.t > s.L[s.n - 1].at + S.run) clean(this, q, s);
      },
      draw(c, q, s, S) { s.L.forEach(l => { const u = (s.t - l.at) / S.run; if (u > 1) return; if (u < 0) { const k = clamp(1 + (s.t - l.at) / .9, 0, 1); if (!k) return; warnBox(c, -10, l.y - S.half, W + 20, S.half * 2, s.t, k); for (let i = 0; i < 3; i++) { const x = W / 2 + l.d * ((i - 1) * 130 + s.t * 160 % 130 - 65); c.save(); c.translate(x, l.y); c.scale(l.d * 1.1, 1.1); Art.poly(c, [[-22, -24], [0, -24], [22, 0], [0, 24], [-22, 24], [0, 0]]); Art.ink(c, '#fff', 6); c.restore(); } return; } BOSS_SK.horse(c, l.x, l.y + 40, l.d, this.t); }); }
    },
    horse(c, x, y, d, t) { // 白馬
      c.save(); c.translate(x, y + Math.abs(Math.sin(t * 20)) * -12); c.scale(d * 1.25, 1.25); const leg = Math.sin(t * 24) * 16; c.lineCap = 'round';
      [[-44, leg], [-34, -leg], [26, leg], [38, -leg]].forEach(([a, b]) => [[INK, 17], ['#eef2f8', 10]].forEach(([k, w]) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(a, -24); c.lineTo(a + b * .5, -2); c.lineTo(a + b, 16); c.stroke(); }));
      c.beginPath(); c.moveTo(-54, -58); c.bezierCurveTo(-96, -62, -98, -30, -112, -18); c.bezierCurveTo(-84, -14, -70, -24, -52, -38); c.closePath(); Art.ink(c, '#cfd8e6', 6);
      c.beginPath(); c.moveTo(-56, -56); c.bezierCurveTo(-20, -66, 14, -60, 30, -66); c.lineTo(58, -112); c.lineTo(64, -126); c.lineTo(72, -110); c.bezierCurveTo(96, -104, 106, -86, 112, -76); c.bezierCurveTo(108, -62, 96, -64, 84, -70); c.bezierCurveTo(74, -52, 62, -34, 48, -22); c.bezierCurveTo(10, -10, -40, -12, -58, -24); c.closePath(); Art.ink(c, '#fff', 7);
      c.beginPath(); c.moveTo(56, -114); c.bezierCurveTo(30, -104, 22, -84, 12, -62); c.bezierCurveTo(34, -66, 44, -84, 60, -100); c.closePath(); Art.ink(c, '#cfd8e6', 5); Art.ell(c, 82, -92, 4, 5); c.fillStyle = INK; c.fill(); Art.poly(c, [[-26, -62], [16, -62], [20, -34], [-22, -30]]); Art.ink(c, '#3f7fe0', 5); c.restore();
    },
    dagger: {
      start(q, s, S) { s.d = Math.random() < .5 ? 1 : -1; s.warn = Math.max(S.min, S.warn - .05 * q.phase); s.h = { ...head(this, q) }; s.trips = q.phase > 1 ? S.trips : 1; },
      at(s, leg, u) { const out = leg % 2 === 0, trip = leg >> 1, x = lerp(-70, W + 70, (out ? u : 1 - u)), X = s.d > 0 ? x : W - x, a = Math.sin(u * Math.PI); return { x: X, y: s.h.y + (out ? -95 - a * 60 : 70 + a * 60) * (trip ? -.75 : 1) + (trip ? 20 : 0) }; },
      tick(q, s, S) { const t = s.t - s.warn, leg = Math.floor(t / S.fly); if (t < 0) return; if (leg >= s.trips * 2) return clean(this, q, s); if (leg !== s.leg) { s.leg = leg; Sound.swish(); Sound.tone(700, .25, 'triangle', .08, 1100); } s.p = this.sk('dagger').at(s, leg, t / S.fly % 1); if (!s.hurt && near(this.stroke, s.p.x, s.p.y, S.r)) { s.hurt = true; this.ouch('被飛刀削到!'); } },
      draw(c, q, s, S) {
        const B = BOSS_SK.dagger, t = s.t - s.warn, leg = Math.max(0, Math.floor(t / S.fly)); [leg, leg + 1].forEach((l, i) => { if (l >= s.trips * 2) return; c.beginPath(); for (let j = 0; j <= 20; j++) { const p = B.at(s, l, j / 20); j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.lineCap = 'round'; c.globalAlpha = i ? .35 : .8; c.setLineDash([4, 20]); c.lineDashOffset = -this.t * 90; c.lineWidth = 12; c.strokeStyle = i ? '#ffb52e' : '#ff3b30'; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; });
        if (!s.p || t < 0) return; c.save(); c.translate(s.p.x, s.p.y); BOSS_SK.flame(c, 0, 26, 1.5); c.rotate(this.t * 24); Art.poly(c, [[-9, 8], [-15, -30], [0, -66], [15, -30], [9, 8]]); Art.ink(c, '#e8eef6', 6); Art.poly(c, [[-20, 8], [20, 8], [20, 18], [-20, 18]]); Art.ink(c, '#ffc51f', 5); c.beginPath(); c.roundRect(-7, 18, 14, 34, 6); Art.ink(c, '#c5283d', 5); c.restore();
      }
    },
    rocks: {
      start(q, s, S) { s.warn = Math.max(S.min, S.warn - .04 * q.phase); let x = this.stroke ? this.stroke.x : W / 2; s.L = Array.from({ length: S.n + (q.phase > 3 ? 1 : 0) }, (_, i) => { if (i) { let n; do n = rnd(80, W - 80); while (Math.abs(n - x) < 90); x = n; } return { x: clamp(x, 80, W - 80), at: s.warn + i * S.gap, a: rnd(0, 6) }; }); },
      tick(q, s, S) { for (const l of s.L) { const u = (s.t - l.at) / S.fall; if (u < 0 || u > 1) continue; if (!l.go) { l.go = true; Sound.tone(190, .3, 'sine', .2, 60); } l.y = lerp(60, H - 130, u * u * .6 + u * .4); if (!s.hurt && near(this.stroke, l.x, l.y, S.r)) { s.hurt = true; this.ouch('被石頭砸到!'); if (this.run.over) return; } if (u > .93 && !l.end) { l.end = true; Sound.boom(); this.puff(l.x, H - 150); if (!calm) this.run.shake = Math.max(this.run.shake, .15); } } if (s.t > s.L[s.L.length - 1].at + S.fall) clean(this, q, s); },
      draw(c, q, s, S) { s.L.forEach(l => { const u = (s.t - l.at) / S.fall; if (u > 1 || s.t < l.at - .95) return; if (u < 0) { const k = clamp(1 + (s.t - l.at) / .95, 0, 1); warnBox(c, l.x - S.r + 10, 165 + OY, S.r * 2 - 20, H - 320 - OY, s.t, k); Art.text(c, '!', l.x, 200 + OY + Math.sin(s.t * 18) * 5, 56, { fill: '#ffd91f' }); return; } c.save(); c.translate(l.x, l.y); c.rotate(l.a + s.t * 6); Art.poly(c, [[-50, -14], [-34, -44], [4, -52], [40, -36], [54, 2], [38, 40], [-2, 52], [-42, 34]]); Art.ink(c, '#8d8478', 8); Art.poly(c, [[-34, -12], [-22, -34], [6, -40], [26, -28], [0, -14]]); c.fillStyle = '#b5ab9c'; c.fill(); c.beginPath(); c.moveTo(-10, 8); c.lineTo(6, 20); c.lineTo(2, 36); c.moveTo(24, -4); c.lineTo(36, 8); Art.ink(c, null, 5); c.restore(); }); }
    },

    /* ---------- 劃開 ---------- */
    tiger: {
      start(q, s, S) { s.block = true; s.n = 0; s.need = q.phase > 2 ? 2 : 1; s.warn = Math.max(S.min, S.warn - .07 * q.phase); this.sk('tiger').aim(s); Sound.tone(120, .5, 'sawtooth', .16, 62); },
      aim(s) { s.side = s.side ? -s.side : Math.random() < .5 ? 1 : -1; s.t0 = s.t; s.len = 0; },
      tick(q, s, S) {
        const h = head(this, q), u = clamp((s.t - s.t0) / s.warn, 0, 1); s.u = u; s.x = h.x + s.side * lerp(150, 46, u * u); s.y = lerp(185 + OY, h.y - 40, u ** 2.4);
        if (u >= 1 && !s.hit) { s.hit = true; this.ouch('被抓到了!'); if (!this.run.over) this.endSkill(q); }
      },
      move(q, s, S, p, k) { if (s.hit || s.x == null) return; if (s.lx != null && segDist(s.lx, s.ly, p.x, p.y, s.x, s.y) < 92) s.len += Math.hypot(p.x - s.lx, p.y - s.ly); s.lx = p.x; s.ly = p.y; if (s.len > S.swipe) { this.puff(s.x, s.y); if (++s.n >= s.need) { this.endSkill(q); this.beaten(q, '打退老虎!'); } else { this.pop('還有一隻!', W / 2, 400 + OY, 50, '#ff7ab0', false, .8); Sound.ok(); s.warn = Math.max(S.min - .1, s.warn - .25); this.sk('tiger').aim(s); } if (this.stroke) this.endSlice(this.stroke); } },
      down(q, s) { s.lx = null; },
      draw(c, q, s) {
        if (s.x == null) return; const g = 1 + s.u * .35, sh = Math.sin(this.t * 30) * (1 - s.u) * 5; c.save(); c.translate(s.x + sh, s.y); c.rotate(s.side * .22); c.scale(g, g);
        c.beginPath(); c.moveTo(-46, 10); c.lineTo(-40, -260); c.lineTo(40, -260); c.lineTo(46, 10); c.closePath(); Art.ink(c, '#ff9a3a', 9); [[-60], [-112], [-164], [-216]].forEach(([y], i) => { [-1, 1].forEach(d => { Art.poly(c, [[d * 43, y - 11], [d * 8, y], [d * 44, y + 11]]); c.fillStyle = '#3a2030'; c.fill(); }); });
        [-50, -18, 18, 50].forEach((x, i) => { Art.poly(c, [[x - 11, 44], [x + 11, 44], [x + 2, 84]]); Art.ink(c, '#fff', 6); }); Art.ell(c, 0, 14, 72, 48); Art.ink(c, '#ffb05a', 9); [-46, -16, 16, 46].forEach(x => { Art.ell(c, x, 36, 19, 20); Art.ink(c, '#ffb05a', 7); }); Art.ell(c, 0, 4, 28, 20); Art.ink(c, '#ff8fa0', 5); c.restore();
        const k = (this.t * 1.8) % 1, d = -s.side; c.save(); c.globalAlpha = Math.sin(k * Math.PI); c.translate(s.x + d * (k - .5) * 220, s.y + 8); c.scale(d * 1.2, 1.2); Art.poly(c, [[-26, -17], [6, -17], [6, -40], [46, 0], [6, 40], [6, 17], [-26, 17]]); Art.ink(c, '#5ce1ff', 7); c.restore();
      }
    },
    arrows: {
      start(q, s, S) { s.block = true; const h = head(this, q), n = Math.min(7, S.n + (q.phase >> 1)); s.got = 0; s.L = Array.from({ length: n }, (_, i) => { const d = i % 2 ? 1 : -1, x = W / 2 + d * rnd(290, 320), y = h.y + rnd(-230, 150); return { x0: x, y0: y, x1: h.x + d * 40, y1: h.y + rnd(-50, 40), at: .55 + i * S.gap }; }); if (Math.random() < .5) s.L.forEach(l => { l.x0 = W - l.x0; l.x1 = W - l.x1; }); },
      tick(q, s, S) { for (const l of s.L) { if (l.off || s.t < l.at) continue; if (!l.go) { l.go = true; Sound.swish(); } const u = (s.t - l.at) / S.fly; l.x = lerp(l.x0, l.x1, u); l.y = lerp(l.y0, l.y1, u); if (u >= 1) { l.off = true; this.ouch('中箭!'); if (!this.run.over) this.endSkill(q); return; } } if (s.L.every(l => l.off)) { this.endSkill(q); this.beaten(q, '箭無虛發!'); } },
      move(q, s, S, p) { const a = s.lp || p; for (const l of s.L) if (l.go && !l.off && segDist(a.x, a.y, p.x, p.y, l.x, l.y) < S.r) { l.off = true; s.got++; this.run.score += 150; this.pop('擋!', l.x, l.y - 30, 40, '#8dff9a', false, .5); Sound.cut(s.got * 3); this.puff(l.x, l.y); } s.lp = { x: p.x, y: p.y }; },
      down(q, s, S, p) { s.lp = null; BOSS_SK.arrows.move.call(this, q, s, S, p); s.lp = p; },
      draw(c, q, s, S) { s.L.forEach(l => { if (l.off || s.t < l.at - .5) return; const a = Math.atan2(l.y1 - l.y0, l.x1 - l.x0); if (!l.go) { const x = clamp(l.x0, 40, W - 40); Art.text(c, '!', x, l.y0, 54, { fill: '#ff3b30' }); return; } c.save(); c.translate(l.x, l.y); Art.ell(c, 0, 0, 44, 44); c.setLineDash([11, 9]); c.strokeStyle = '#5ce1ff'; c.lineWidth = 5; c.stroke(); c.setLineDash([]); c.rotate(a); [[INK, 15], ['#c98a4a', 7]].forEach(([k, w]) => { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-78, 0); c.lineTo(20, 0); c.stroke(); }); Art.poly(c, [[14, -17], [54, 0], [14, 17], [23, 0]]); Art.ink(c, '#e8eef6', 6); [-1, 1].forEach(d => { Art.poly(c, [[-84, 0], [-98, d * 17], [-66, d * 17], [-52, 0]]); Art.ink(c, '#e8392f', 5); }); c.restore(); }); count(c, s.got, s.L.length); }
    },
    talisman: {
      start(q, s, S) { s.block = true; const L = live(q).sort(() => Math.random() - .5), P = []; for (const t of L) if (P.length < S.n + (q.phase > 3 ? 1 : 0) && P.every(p => Math.hypot(p.sx - t.sx, p.sy - t.sy) > 105)) P.push(t); s.L = P.map((t, i) => ({ t, sx: t.sx, sy: t.sy, a: rnd(-.25, .25), pull: 0, at: i * .12 })); Sound.hiss(2600, .2, .3, 900); },
      tick(q, s, S) { s.L.forEach(l => { if (l.t.sx != null) { l.sx = l.t.sx; l.sy = l.t.sy; } }); if (s.t > S.limit) late(this, q, S, '被咒語定住!'); },
      move(q, s, S, p) { const a = s.lp || p; for (const l of s.L) if (!l.off && segDist(a.x, a.y, p.x, p.y, l.sx, l.sy) < 62) { l.pull = Math.max(0, l.pull + (p.y - a.y)); if (l.pull > S.pull) { l.off = true; this.pop('嘶啦!', l.sx, l.sy - 40, 42, '#ffd91f', false, .5); Sound.hiss(3800, .16, .35, 1200); for (let i = 0; i < 6; i++) this.run.bits.push({ x: l.sx, y: l.sy, color: '#ffd84a', vx: rnd(-260, 260), vy: rnd(-280, 40), rot: rnd(0, 6), vr: 9, life: .7 }); } } s.lp = { x: p.x, y: p.y }; if (s.L.every(l => l.off)) { this.endSkill(q); this.beaten(q, '符咒破解!'); } },
      down(q, s, S, p) { s.lp = p; s.L.forEach(l => l.pull = 0); },
      draw(c, q, s) { s.L.forEach(l => { if (l.off) return; const z = clamp((s.t - l.at) * 5, 0, 1); c.save(); c.translate(l.sx, l.sy + l.pull * .5); c.rotate(l.a + Math.sin(this.t * 3 + l.at * 9) * .06); c.scale(1.5 - z * .5, 1.5 - z * .5); c.globalAlpha = z; c.beginPath(); c.roundRect(-28, -54, 56, 108, 5); Art.ink(c, '#ffd84a', 6); c.lineWidth = 3; c.strokeStyle = '#c5283d'; c.strokeRect(-20, -46, 40, 92); Art.se(c, '不', 0, -25, 29, { lw: 0, fill: '#c5283d' }); Art.se(c, '准', 0, 3, 29, { lw: 0, fill: '#c5283d' }); Art.se(c, '剪', 0, 31, 29, { lw: 0, fill: '#c5283d' }); c.restore(); const u = (this.t * 1.4) % 1; c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(l.sx, l.sy + 20 + u * 60); Art.poly(c, [[-9, -20], [9, -20], [9, 2], [24, 2], [0, 28], [-24, 2], [-9, 2]]); Art.ink(c, '#5ce1ff', 5); c.restore(); }); count(c, s.L.filter(l => l.off).length, s.L.length); }
    },
    ice: {
      start(q, s) { s.block = true; s.n = 0; s.len = 0; s.kick = 0; s.C = Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * TAU + rnd(-.3, .3), j: rnd(-.4, .4) })); Sound.tone(1800, .5, 'sine', .1, 2600); },
      hit(q, s, S) { s.n++; s.kick = .25; Sound.tone(1500 + s.n * 140, .09, 'square', .06, 900); Sound.hiss(5200, .08, .25, 2400); const h = head(this, q); for (let i = 0; i < 5; i++) this.run.bits.push({ x: h.x + rnd(-90, 90), y: h.y + rnd(-90, 60), color: '#c8f0ff', vx: rnd(-300, 300), vy: rnd(-320, 60), rot: rnd(0, 6), vr: 9, life: .6 }); if (s.n < S.need) return; this.endSkill(q); this.beaten(q, '冰塊碎了!'); for (const t of live(q).slice(0, 2)) if (this.run.state === 'cut' && this.left() > 1) this.cutTuft(q, t, null); },
      tick(q, s, S, dt) { s.kick = Math.max(0, s.kick - dt); if (s.t > S.limit) late(this, q, S, '凍僵了!'); },
      down(q, s, S, p) { const h = head(this, q); s.len = 0; s.lp = p; if (Math.hypot(p.x - h.x, p.y - h.y) < 215) BOSS_SK.ice.hit.call(this, q, s, S); },
      move(q, s, S, p) { const h = head(this, q), a = s.lp || p; s.lp = { x: p.x, y: p.y }; if (Math.hypot(p.x - h.x, p.y - h.y) < 215 && (s.len += Math.hypot(p.x - a.x, p.y - a.y)) > 190) { s.len = 0; BOSS_SK.ice.hit.call(this, q, s, S); } },
      draw(c, q, s, S) {
        const h = head(this, q), z = Math.min(1, s.t * 4) + Math.sin(s.kick * 60) * s.kick * .15; c.save(); c.translate(h.x, h.y - 20); c.scale(z, z); Art.poly(c, [[-150, -150], [-60, -205], [60, -200], [160, -140], [190, 0], [160, 130], [60, 180], [-70, 176], [-164, 124], [-188, -10]]); c.fillStyle = 'rgba(150,222,255,.5)'; c.fill(); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#2f6f9a'; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#eafaff'; c.stroke();
        [[-120, -110, -60, -165], [-142, -60, -96, -112], [104, 92, 142, 50]].forEach(p => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineCap = 'round'; c.lineWidth = 15; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); });
        s.C.slice(0, Math.ceil(s.n / S.need * 9)).forEach(o => { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(o.a) * 70, Math.sin(o.a) * 70); c.lineTo(Math.cos(o.a + o.j) * 120, Math.sin(o.a + o.j) * 120); c.lineTo(Math.cos(o.a + o.j * .4) * 172, Math.sin(o.a + o.j * .4) * 166); c.lineWidth = 8; c.strokeStyle = '#2f6f9a'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); }); c.restore();
        Art.text(c, '敲!', h.x, h.y - 30, 62 + Math.sin(this.t * 14) * 7, { fill: '#fff' }); count(c, s.n, S.need);
      }
    },
    poison: {
      start(q, s) { s.block = true; const h = head(this, q); s.P = []; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) s.P.push({ x: h.x + x * 92 + (y & 1 ? 30 : -14), y: h.y - 10 + y * 84, r: rnd(66, 84), w: rnd(0, 6), on: 1 }); s.n0 = s.P.length; Sound.hiss(500, .8, .35, 220); },
      tick(q, s, S, dt) { s.P.forEach(p => { if (p.on < 1) p.on = Math.max(0, p.on - dt * 5); }); s.fade = Math.min(1, s.t * 2.2); if (s.t > S.limit) late(this, q, S, '頭昏眼花!'); },
      move(q, s, S, p) { const a = s.lp || p; s.P.forEach(f => { if (f.on === 1 && segDist(a.x, a.y, p.x, p.y, f.x, f.y) < S.r) { f.on = .99; f.vx = p.x - a.x; f.vy = p.y - a.y; if (!(s.snd > this.t - .12)) { s.snd = this.t; Sound.hiss(1600, .1, .12, 700); } } }); s.lp = { x: p.x, y: p.y }; if (s.P.filter(f => f.on === 1).length <= s.n0 * S.left) { this.endSkill(q); this.beaten(q, '毒霧散了!'); } },
      down(q, s, S, p) { s.lp = p; },
      draw(c, q, s, S) { const t = this.t, k = s.fade || 0; c.fillStyle = `rgba(40,14,60,${.3 * k})`; c.fillRect(-20, -20, W + 40, H + 40); [['#3c1f5c', 7], ['#7a4bb0', 0], ['#a97be0', -14]].forEach(([f, d], j) => { c.fillStyle = f; c.beginPath(); s.P.forEach(p => { if (!p.on) return; const r = (p.r + d) * k * p.on, x = p.x + Math.sin(t * 1.3 + p.w) * 9 + (p.vx || 0) * (1 - p.on) * 4 - j * 5, y = p.y + Math.cos(t * 1.1 + p.w) * 7 + (p.vy || 0) * (1 - p.on) * 4 - j * 7; c.moveTo(x + r, y); c.arc(x, y, Math.max(0, r - (j === 2 ? 20 : 0)), 0, TAU); }); c.globalAlpha = j ? .78 : .9; c.fill(); }); c.globalAlpha = 1; s.P.forEach((p, i) => { if (p.on !== 1 || i % 6 !== 3) return; c.save(); c.translate(p.x, p.y + Math.sin(t * 2 + i) * 6); Art.ell(c, 0, 0, 20, 17); Art.ink(c, '#f3e6ff', 5); c.beginPath(); c.roundRect(-10, 10, 20, 13, 3); Art.ink(c, '#f3e6ff', 5); [-7, 7].forEach(x => { Art.ell(c, x, 0, 5, 6); c.fillStyle = INK; c.fill(); }); c.restore(); }); }
    },

    /* ---------- 剪法改變 ---------- */
    dance: {
      start(q, s) { s.got = 0; s.b = -1; },
      off(s, S) { const u = (s.t - .5) % S.beat; return s.t < .3 ? 9 : Math.min(u < 0 ? -u : u, S.beat - u); },
      tick(q, s, S) { const b = Math.floor((s.t - .5) / S.beat); if (b !== s.b && b >= 0) { s.b = b; Sound.taiko(b % 2 ? .4 : .6); Sound.tone([523, 659, 784, 880][b % 4], .22, 'triangle', .1); } q.nod = Math.cos((s.t - .5) / S.beat * TAU) * .07; q.ox = Math.sin((s.t - .5) / S.beat * Math.PI) * 26; if (this.run.combo) this.run.comboT = Math.max(this.run.comboT, .8); if (s.t > S.limit) late(this, q, S, '跟不上拍子!'); },
      resist(q, t, k, s) { const S = SKILL.dance; if (BOSS_SK.dance.off(s, S) <= S.win) return false; say(this, k, '沒踩到拍子!', t, '#ff9fd0', 30); return true; },
      cut(q, s, S) { const b = Math.round((s.t - .5) / S.beat); if (b === s.last) return; s.last = b; s.got++; this.pop('好拍子!', W / 2, 330 + OY, 44, '#ff9fd0', false, .6); if (s.got >= S.need) { this.endSkill(q); this.beaten(q, '完美共舞!'); } },
      draw(c, q, s, S) { const h = head(this, q), u = clamp(((s.t - .5) % S.beat + S.beat) % S.beat / S.beat, 0, 1), on = BOSS_SK.dance.off(s, S) <= S.win, R = 182, k = R + (1 - u) * 130; Art.ell(c, h.x, h.y - 20, R, R); c.strokeStyle = INK; c.lineWidth = 16; c.stroke(); c.strokeStyle = on ? '#8dff9a' : '#ffd0e6'; c.lineWidth = 9; c.stroke(); if (!on || u > .5) { Art.ell(c, h.x, h.y - 20, k, k); c.strokeStyle = INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = on ? '#8dff9a' : '#ff5c9e'; c.lineWidth = 7; c.stroke(); } for (let i = 0; i < 6; i++) { const a = this.t * .9 + i / 6 * TAU; c.save(); c.translate(h.x + Math.cos(a) * 205, h.y - 20 + Math.sin(a) * 205); c.rotate(a * 2); c.beginPath(); c.ellipse(0, 0, 13, 8, 0, 0, TAU); Art.ink(c, '#ff9fc8', 4); c.restore(); } if (on) Art.text(c, '剪!', h.x, h.y - 232, 52, { fill: '#8dff9a' }); count(c, s.got, S.need); }
    },
    stealth: {
      start(q, s) { s.got = 0; Sound.tone(900, .6, 'sine', .12, 200); },
      tick(q, s, S) { const t = s.t - .5, f = t % S.every; q.veil = t > 0 && f > S.flash ? 1 : t < 0 ? +(Math.sin(s.t * 50) > 0) : 0; if (s.t > S.limit) late(this, q, S, '找不到頭髮!'); },
      cut(q, s, S) { if (++s.got >= S.need) { this.endSkill(q); this.beaten(q, '記性真好!'); } },
      draw(c, q, s, S) { if (q.veil) live(q).forEach((t, i) => { const a = .25 + .25 * Math.sin(this.t * 5 + i * 1.7); c.globalAlpha = a; Art.ell(c, t.sx, t.sy, 6, 6); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; }); count(c, s.got, S.need); }
    },
    chain: {
      start(q, s, S) { const A = live(q), L = [pick(A)], n = Math.min(S.n + (q.phase > 3 ? 1 : 0), A.length); while (L.length < n) { const e = L[L.length - 1], far = A.filter(t => L.every(o => Math.hypot(o.sx - t.sx, o.sy - t.sy) > 60)), R = (far.length ? far : A.filter(t => !L.includes(t))).sort((a, b) => Math.hypot(a.sx - e.sx, a.sy - e.sy) - Math.hypot(b.sx - e.sx, b.sy - e.sy)); L.push(R[0]); } s.L = L; Sound.tone(1400, .1, 'square', .06, 800); Sound.tone(1200, .1, 'square', .06, 700); },
      tick(q, s, S) { if (s.t > S.limit) late(this, q, S, '解不開!'); },
      resist(q, t, k, s) { if (!s.L.includes(t)) return false; if (k.chK !== s) { k.chK = s; k.ch = new Set(); } if (!k.ch.has(t)) { k.ch.add(t); Sound.tone(600 + k.ch.size * 170, .12, 'triangle', .14); if (k.ch.size === s.L.length) { s.open = k; } } return true; },
      move(q, s, S, p, k) { if (!s.open) return; const L = s.L; this.endSkill(q); this.beaten(q, '連環破解!'); for (const t of L) if (t.alive && this.run.state === 'cut') { k.hair.add(t); this.cutTuft(q, t, k); } },
      draw(c, q, s) {
        const k = this.stroke, on = k && k.chK === s ? k.ch : null, P = s.L.filter(t => t.sx != null), link = (a, b) => { const n = Math.max(2, Math.round(Math.hypot(b.sx - a.sx, b.sy - a.sy) / 20)), g = Math.atan2(b.sy - a.sy, b.sx - a.sx); for (let i = 0; i <= n; i++) { c.save(); c.translate(lerp(a.sx, b.sx, i / n), lerp(a.sy, b.sy, i / n)); c.rotate(g); c.beginPath(); c.ellipse(0, 0, 14, i % 2 ? 4 : 9, 0, 0, TAU); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#c9d2de'; c.stroke(); c.restore(); } };
        for (let i = 1; i < P.length; i++) link(P[i - 1], P[i]); P.forEach((t, i) => { const y = on && on.has(t); Art.ell(c, t.sx, t.sy, 25, 25); Art.ink(c, y ? '#8dff9a' : '#ffd91f', 7); Art.se(c, String(i + 1), t.sx, t.sy + 2, 30, { lw: 0, fill: INK }); }); count(c, on ? on.size : 0, P.length);
      }
    },
    rattan: {
      start(q, s, S) { s.V = new Set(live(q).sort(() => Math.random() - .5).slice(0, S.n)); s.V.forEach(t => t.hp = 1); s.n0 = s.V.size; s.got = 0; Sound.hiss(900, .3, .3, 400); },
      tick(q, s, S) { if (s.t > S.limit) { this.endSkill(q); this.pop('藤甲太硬了!', W / 2, 420 + OY, 46, '#9ad0ff'); } },
      resist(q, t, k, s) { if (s.V.has(t)) { s.V.delete(t); t.vineT = this.t; t.vineK = k; s.got++; this.pop('啪!', t.sx, t.sy - 30, 38, '#b8f06a', false, .5); Sound.hiss(2400, .09, .3, 900); for (let i = 0; i < 4; i++) this.run.bits.push({ x: t.sx, y: t.sy, color: '#7fb83a', vx: rnd(-280, 280), vy: rnd(-300, 60), rot: rnd(0, 6), vr: 9, life: .6 }); if (!s.V.size) s.done = true; return true; } return t.vineK === k && this.t - t.vineT < .45; },
      move(q, s) { if (s.done) { this.endSkill(q); this.beaten(q, '藤甲破了!'); } },
      draw(c, q, s) { s.V.forEach(t => { if (!t.alive || t.sx == null) return; const R = clamp(t.sr, 26, 46); c.save(); c.translate(t.sx, t.sy); Art.ell(c, 0, 0, R, R); Art.ink(c, '#8fbf45', 7); c.save(); c.clip(); [-1, 0, 1].forEach(i => [1, -1].forEach(d => { c.beginPath(); c.moveTo(-R, i * R * .62 - d * R); c.lineTo(R, i * R * .62 + d * R); c.lineWidth = 7; c.strokeStyle = '#5d8a26'; c.stroke(); })); c.restore(); Art.ell(c, 0, 0, R, R); Art.ink(c, null, 5); c.restore(); }); count(c, s.got, s.n0); }
    },
    heal: {
      start(q, s) { s.got = 0; s.nx = .7; Sound.tone(520, .5, 'sine', .14, 1040); },
      tick(q, s, S, dt) {
        q.tufts.forEach(t => { if (t.healT != null) { t.healT += dt; t.pop = clamp(t.healT * 3.5, .05, 1); if (t.healT > .6) t.healT = null; } });
        if (s.t > s.nx) { s.nx += Math.max(.5, S.every - .03 * q.phase); const i = q.tufts.findIndex(t => !t.alive && !t.healed); if (i >= 0) { const o = q.tufts[i]; o.healed = 1; q.tufts[i] = { ...o, alive: true, hp: 1, r: o.r0 || o.r, pop: .05, healT: 0, healed: 0 }; (q.regrown = q.regrown || []).push(q.tufts[i]); if (o.sx != null) this.pop('+', o.sx, o.sy - 20, 54, '#8dff9a', false, .6); Sound.tone(880, .15, 'sine', .1, 1320); } }
        if (s.t > S.limit) late(this, q, S, '又長回來了!');
      },
      cut(q, s, S) { if (++s.got >= S.need) { this.endSkill(q); this.beaten(q, '妙手回春失敗!'); } },
      draw(c, q, s, S) { const h = head(this, q); for (let i = 0; i < 8; i++) { const u = (this.t * .5 + i / 8) % 1, x = h.x + Math.sin(i * 2.4) * 190, y = h.y + 150 - u * 360; c.globalAlpha = Math.sin(u * Math.PI) * .9; c.save(); c.translate(x, y); [[INK, 18], ['#8dff9a', 10]].forEach(([k, w]) => { c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.moveTo(0, -13); c.lineTo(0, 13); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = k; c.stroke(); }); c.restore(); } c.globalAlpha = 1; count(c, s.got, S.need); }
    }
  });

  /* ---------- 接到玩法 ---------- */
  const { startSkill, tickSkill, move, down, endSkill, endAct, overlay, beaten } = Game;
  const ALLY = { guanyu: ['halberd', '關羽助陣!'], zhangfei: ['rocks', '張飛大吼!'], zhaoyun: ['charge', '趙雲助陣!'] }, FACES = {};
  const face = id => FACES[id] || (FACES[id] = Object.assign(new Image(), { src: `assets/face-${id}.webp` }));
  const debut = (q, idx) => q.boss.skill !== 'mix' && STAGES.findIndex(s => s.boss.skill === q.boss.skill) === idx; // 這一招第一次登場的關卡
  Game.startSkill = function (q, kind) {
    let k = kind || q.boss.skill, ally = null, call = kind ? null : q.boss.call; const n = q.mixN = (q.mixN || 0) + (kind ? 0 : 1);
    if (k === 'mix') k = q.boss.mix[(n - 1) % q.boss.mix.length];
    if (k === 'oath') { ally = ['guanyu', 'zhangfei', null][(n - 1) % 3]; if (ally && ally === this.run.g.id) ally = 'zhaoyun'; [k, call] = ally ? ALLY[ally] : ['flood', '淚流成河!']; if (ally) face(ally); } // 玩家自己是關羽或張飛時，由趙雲代打
    const r = this.run, had = r.pops.length; startSkill.call(this, q, k); if (q.sk) { q.sk.ally = ally; q.sk.axe = !!q.boss.axe; q.sk.tears = call === '淚流成河!'; } if (call) { const p = r.pops.slice(had).find(p => p.s === SKILL[k].name); if (p) p.s = call; }
    if (!kind && n === 1 && q.sk && debut(q, r.idx)) q.sk.slow = SKILL.debut; // 新招第一次出手放慢，讓玩家看懂
  };
  Game.beaten = function (q, text) { beaten.call(this, q, text); if (q.stun > 0 && q.sk) q.sk.block = false; }; // 暈眩時馬上就能剪
  Game.tickSkill = function (q, dt) { tickSkill.call(this, q, dt * (q.boss && q.boss.quick || 1) * (q.sk.slow || 1)); };
  Game.endSkill = function (q) { if (q) { q.veil = 0; if (q.sk && q.sk.k === 'heal') q.tufts.forEach(t => { if (t.healT != null) { t.healT = null; t.pop = 1; } }); } endSkill.call(this, q); };
  const hook = (g, fn, p) => { const q = g.run && g.run.q, s = q && q.sk, B = s && BOSS_SK[s.k]; if (B && B[fn] && g.stroke && g.live() && g.run.state === 'cut' && !g.run.musouT) B[fn].call(g, q, s, SKILL[s.k], p, g.stroke); };
  Game.move = function (p) { move.call(this, p); hook(this, 'move', p); };
  Game.down = function (p) { down.call(this, p); hook(this, 'down', p); };
  Game.endAct = function (q) { endAct.call(this, q); if (q.boss && q.boss.fuss) { q.nextAct *= q.boss.fuss; if (Math.random() < .6) { q.say = pick(['嗚哇～我要回家！', '我不要剪啦！', '你們都欺負我！', '嗚嗚…我的頭髮…']); q.sayT = 1.5; } } };
  Game.overlay = function (c, r) { // 桃園結義：幫手的頭像從旁邊探出來
    overlay.call(this, c, r); const s = !r.cut && !r.over && r.q && r.q.sk; if (!s || !s.ally) return; const im = face(s.ally); if (!im.complete || !im.naturalWidth) return;
    const u = clamp(s.t * 4, 0, 1), x = lerp(-100, 82, 1 - (1 - u) ** 3), y = 300 + OY; c.save(); c.translate(x, y); Art.ell(c, 0, 0, 72, 72); c.fillStyle = '#0c4437'; c.fill(); c.save(); c.clip(); const z = 150 / im.naturalWidth; c.drawImage(im, -75, -72, 150, im.naturalHeight * z); c.restore(); Art.ring(c, 0, 0, 152); Art.se(c, ALLY[s.ally][1].slice(0, 2), 0, 74, 30, { fill: '#f7e2ac', stroke: '#2c1e0d' }); c.restore();
  };
}
