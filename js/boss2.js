/* 第 13～20 關 BOSS 的招式 (接在 boss.js 之後)。數值在 config.js 的 SKILL。
   twin 雙戟連揮 (連彈兩次)、flood 水淹 (先剪露出水面的)、fire 火燒連營 (火柱依序燒過去)、dodge 華麗閃身 (停下才剪得到)、
   read 看破 (同方向連劃會被擋)、magic 幻術 (落雷、畫戟、分身輪流)。孟獲沒有招式，靠 boss.thin：7 層、第二層起每層頭髮較少。
   每招：start 開始、tick 每幀、cut 剪到一撮、resist 回傳 true = 剪不動、draw 畫面 */
const BOSS_SK = {
  twin: { start(q, s, S) { s.k = 'halberd'; s.twin = true; s.n = 0; s.block = true; s.d = Math.random() < .5 ? 1 : -1; s.warn = Math.max(S.min, S.warn - .08 * q.phase); } },
  magic: { start(q, s) { const k = pick(['thunder', 'halberd', 'clone'].filter(k => k !== q.lastSk)); q.lastSk = k; q.sk = null; this.startSkill(q, k); } },

  flood: {
    start(q, s, S) { // 水位停在一半頭髮的高度，露出水面的一定夠剪
      const L = q.tufts.filter(t => t.alive && t.sy != null).map(t => t.sy).sort((a, b) => a - b); if (L.length < 3) return this.endSkill(q);
      const m = Math.max(1, Math.floor(L.length / 2)); s.to = (L[m - 1] + L[m]) / 2; s.y = H; s.need = Math.min(S.need, L.filter(y => y <= s.to).length); s.got = 0; Sound.hiss(700, 1, .4, 250);
    },
    tick(q, s, S, dt) {
      s.y = lerp(s.y, s.to, 1 - Math.exp(-dt * 5)); if (s.t < S.limit) return;
      this.endSkill(q); const r = this.run; r.time = Math.max(1, r.time - S.cost); this.pop('嗆到水!', W / 2, 420 + OY, 50, '#5ce1ff'); this.pop('-' + S.cost + ' 秒', W / 2, 150, 34, '#ff3b30'); Sound.hurt();
    },
    cut(q, s) { if (++s.got >= s.need) { this.endSkill(q); this.beaten(q, '退潮!'); } },
    resist(q, t, k, s) { if (t.sy <= s.y) return false; if (!(k.said > this.t - .35)) { k.said = this.t; this.pop('噗通!', t.sx, t.sy - 30, 36, '#5ce1ff', false, .5); Sound.tone(320, .16, 'sine', .12, 130); } return true; },
    draw(c, q, s) {
      const y = s.y, w = (x, a, b) => Math.sin(x / 46 + this.t * a) * 7 + Math.sin(x / 23 - this.t * b) * 3; c.save();
      [[0, 'rgba(70,170,230,.42)', 3], [16, 'rgba(24,96,170,.4)', 2.2]].forEach(([d, f, v]) => { c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 14) c.lineTo(x, y + d + w(x + d * 9, v, 2.4)); c.lineTo(W + 20, H + 20); c.fillStyle = f; c.fill(); });
      c.beginPath(); for (let x = -20; x <= W + 20; x += 14) c.lineTo(x, y + w(x, 3, 2.4)); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#e6f9ff'; c.stroke(); c.restore();
      Art.se(c, `${s.got} / ${s.need}`, 454, 250 + OY, 44, { fill: '#e6f9ff', stroke: '#123a5c' });
    }
  },

  fire: {
    start(q, s, S) { s.d = Math.random() < .5 ? 1 : -1; s.warn = Math.max(S.min, S.warn - .08 * q.phase); s.L = [0, 1, 2, 3, 4].map(i => ({ x: W / 2 + s.d * (i - 2) * 96, at: s.warn + i * S.gap, lit: false })); },
    tick(q, s, S) {
      const r = this.run, k = this.stroke;
      for (const [i, l] of s.L.entries()) {
        if (s.t < l.at || s.t > l.at + S.burnT) continue;
        if (!l.lit) { l.lit = true; Sound.hiss(1800, .3, .3, 500); if (i % 2) { const t = q.tufts.find(t => t.alive && t.sx != null && Math.abs(t.sx - l.x) < S.half); if (t && this.left() > 1) { this.cutTuft(q, t, null); if (q.sk !== s) return; } } }
        if (k && !k.dead && !s.hurt && Math.abs(k.x - l.x) < S.half - 6) { s.hurt = true; this.ouch('燙到!'); if (r.over) return; }
      }
      if (s.t > s.L[4].at + S.burnT) { this.endSkill(q); if (!s.hurt) { r.score += 500; this.pop('+500', W / 2, 420 + OY, 40, '#8dff9a'); } }
    },
    draw(c, q, s, S) {
      s.L.forEach((l, i) => {
        const u = s.t - l.at, x = l.x, top = 170 + OY, h = H - 320 - OY; if (u > S.burnT) return;
        if (u < 0) { const near = clamp(1 + u / .7, 0, 1), on = Math.sin(s.t * 22) > 0; c.fillStyle = `rgba(255,${on ? 150 : 80},30,${.14 + near * .3})`; c.fillRect(x - S.half, top, S.half * 2, h); c.setLineDash([14, 12]); c.lineWidth = 4; c.strokeStyle = near > .4 ? '#ff3b30' : '#ffb52e'; c.strokeRect(x - S.half, top, S.half * 2, h); c.setLineDash([]); Art.se(c, String(i + 1), x, top + 34, 40, { fill: '#ffd91f', stroke: INK }); return; }
        const a = Math.sin(clamp(u / S.burnT, 0, 1) * Math.PI) ** .4; [0, 1, 2].forEach(j => BOSS_SK.flame(c, x + Math.sin(this.t * 13 + j * 2) * 7, top + h * (j + 1) / 3 + 14, a * (4.6 + Math.sin(this.t * 19 + j) * .4)));
      });
    }
  },
  flame(c, x, y, s) { [['#ff4a1f', 1], ['#ffb52e', .66], ['#fff3a0', .34]].forEach(([f, k], i) => { const q = s * k; c.beginPath(); c.moveTo(x - 10 * q, y); c.bezierCurveTo(x - 16 * q, y - 15 * q, x - 6 * q, y - 19 * q, x - 6 * q, y - 33 * q); c.bezierCurveTo(x + 2 * q, y - 25 * q, x + 2 * q, y - 38 * q, x + 3 * q, y - 46 * q); c.bezierCurveTo(x + 8 * q, y - 28 * q, x + 16 * q, y - 14 * q, x + 10 * q, y); c.closePath(); if (!i) { c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); } c.fillStyle = f; c.fill(); }); },

  dodge: {
    start(q, s) { s.block = true; s.i = -1; s.from = s.to = 0; s.got = 0; },
    tick(q, s, S) {
      const r = this.run, stay = Math.max(S.min, S.stay - .05 * q.phase), cyc = S.go + stay, t = Math.max(0, s.t - .3), i = Math.floor(t / cyc), u = t % cyc; if (r.combo) r.comboT = Math.max(r.comboT, 1);
      if (i !== s.i) { if (i >= S.times) return this.endSkill(q); s.i = i; s.from = s.to; s.to = pick([-1, 0, 1].map(k => k * S.dx).filter(x => x !== s.from)); s.got = 0; Sound.swish(); }
      const k = clamp(u / S.go, 0, 1); s.block = k < 1; q.ox = lerp(s.from, s.to, k * k * (3 - 2 * k)); s.go = k;
    },
    cut(q, s, S) { if (++s.got >= S.need) { this.endSkill(q); this.beaten(q, '逮到了!'); } },
    draw(c, q, s, S) {
      const x = W / 2 + (q.ox || 0), y = SEAT.y - SEAT.boss + OY; if (s.go < 1) { const d = Math.sign(s.to - s.from); c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const v = y - 130 + i * 52, l = 70 + i % 3 * 34; [[INK, 13], ['#f3c4ff', 7]].forEach(([k, w]) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x - d * 170, v); c.lineTo(x - d * (170 + l), v); c.stroke(); }); } }
      else { Art.ell(c, x, y - 10, 178, 190); c.setLineDash([22, 14]); c.lineDashOffset = -this.t * 60; c.strokeStyle = '#8dff9a'; c.lineWidth = 7; c.stroke(); c.setLineDash([]); Art.text(c, '剪!', x, y - 226, 44, { fill: '#8dff9a' }); }
      Art.se(c, `${s.got} / ${S.need}`, 454, 250 + OY, 44, { fill: '#fff4dc', stroke: '#5b2a6a' });
    }
  },

  read: {
    start(q, s) { s.bad = pick(GRAIN); s.got = 0; s.hit = 0; },
    tick(q, s, S, dt) { s.hit = Math.max(0, s.hit - dt); if (s.t > S.limit) this.endSkill(q); },
    dir(k) { const x = k.ux ?? k.x - k.sx, y = k.uy ?? k.y - k.sy; return Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y) || 1]; },
    cut(q, s, S, k) { if (k) s.way = this.sk('read').dir(k); },
    resist(q, t, k, s) { const d = this.sk('read').dir(k); if (d[0] !== s.bad[0] || d[1] !== s.bad[1]) return false; if (!(k.said > this.t - .35)) { k.said = this.t; s.hit = .35; this.pop('看破!', t.sx, t.sy - 34, 46, '#ff9f43', false, .55); Sound.tone(1900, .1, 'square', .05, 1300); } return true; },
    sliced(q, s, S) { if (!s.way) return; s.bad = s.way; s.way = null; if (++s.got >= S.need) { this.endSkill(q); this.beaten(q, '出其不意!'); } else Sound.item(); },
    draw(c, q, s, S) {
      const z = 1 + s.hit * .8; c.save(); c.translate(452, 262 + OY); c.scale(z, z); Art.ell(c, 0, 0, 62, 62); Art.ink(c, s.hit ? '#ff6b4a' : '#fff4dc', 8); c.save(); c.rotate(Math.atan2(s.bad[1], s.bad[0])); Art.poly(c, [[-36, -12], [4, -12], [4, -30], [40, 0], [4, 30], [4, 12], [-36, 12]]); Art.ink(c, '#d8302f', 6); c.restore();
      [[INK, 17], ['#ff3b30', 9]].forEach(([k, w]) => { c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.moveTo(-41, 41); c.lineTo(41, -41); c.strokeStyle = k; c.lineWidth = w; c.stroke(); }); c.restore(); for (let i = 0; i < S.need; i++) { Art.ell(c, 452 + (i - (S.need - 1) / 2) * 30, 352 + OY, 10, 10); Art.ink(c, i < s.got ? '#8dff9a' : '#fff', 5); }
    }
  }
};
Game.sk = k => BOSS_SK[k];

{ const { startSkill, tickSkill, beaten, cutTuft, endSlice, resist, overlay, grow, shorn } = Game, now = q => q && q.sk && BOSS_SK[q.sk.k] ? BOSS_SK[q.sk.k] : null;
  Game.startSkill = function (q, kind) { startSkill.call(this, q, kind); };
  Game.tickSkill = function (q, dt) {
    const s = q.sk, B = now(q); if (B) { s.t += dt; return B.tick.call(this, q, s, SKILL[s.k], dt); } tickSkill.call(this, q, dt);
  };
  Game.beaten = function (q, text) { // 雙戟：第一下彈開後馬上換邊再揮一次
    const s = q.sk; if (s && s.twin && !s.n) { s.again = s.t; this.pop('還有一把!', W / 2, 400 + OY, 54, '#ff7ab0', false, .8); Sound.ok(); Sound.boom(); return; } beaten.call(this, q, text);
  };
  { const tick = Game.tickSkill; Game.tickSkill = function (q, dt) { const s = q.sk; if (s && s.again && s.t > s.again + .4) { s.n = 1; s.again = s.parry = 0; s.hit = s.swing = false; s.a = null; s.t = .15; s.d *= -1; s.warn = SKILL.twin.second; if (this.stroke) this.endSlice(this.stroke); } tick.call(this, q, dt); }; }
  Game.cutTuft = function (q, t, k) { const s = q.sk, B = now(q); cutTuft.call(this, q, t, k); if (B && B.cut && q.sk === s && this.run.state === 'cut' && !this.run.musouT) B.cut.call(this, q, s, SKILL[s.k], k); };
  Game.endSlice = function (k, p) { const q = this.run.q, B = now(q); endSlice.call(this, k, p); if (B && B.sliced && q.sk && this.run.state === 'cut') B.sliced.call(this, q, q.sk, SKILL[q.sk.k]); };
  Game.resist = function (q, t, k) { const B = now(q), r = this.run; if (B && B.resist && !r.bolt && !r.musouT && B.resist.call(this, q, t, k, q.sk)) return true; return resist.call(this, q, t, k); };
  Game.overlay = function (c, r) { const q = r.q, B = !r.cut && !r.over && now(q); if (B) B.draw.call(this, c, q, q.sk, SKILL[q.sk.k]); overlay.call(this, c, r); };
  /* 孟獲：七擒七剪 */
  Game.grow = function (style, rate) { const T = grow.call(this, style, rate), r = this.run, q = r && r.q; return q && q.boss && q.boss.thin && q.phase > 1 ? T.sort(() => Math.random() - .5).slice(0, Math.ceil(T.length * q.boss.thin)) : T; };
  Game.shorn = function (q) { const n = q.phase; shorn.call(this, q); if (q.boss && q.boss.thin && this.run.state === 'regrow') { q.say = pick(['這次不算！', '不服！再來！', '剛剛是手滑！', '我還沒準備好！']); q.sayT = 1.8; this.pop(`第 ${n} 擒!`, W / 2, 480 + OY, 44, '#8dff9a', false, 1); } };
}
