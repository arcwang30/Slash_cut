/* BOSS 專屬招式。config.js 的 boss.skill 決定用哪一招，數值在 SKILL。沒設定 skill 的 BOSS 不受影響。
   q.sk = 進行中的招式 { k 種類, t 經過秒數, block 是否暫停剪髮判定 }；q.stun = 暈眩剩餘秒數。
   發動無雙、剃光一層或結束關卡時，招式會立刻中止。 */
Object.assign(Game, {
  startSkill(q, kind) { // kind = 指定招式 (左慈的幻術)
    const r = this.run, k = kind || q.boss.skill, s = q.sk = { k, t: 0 }, S = SKILL[k]; q.act = null; if (k === 'magic') return BOSS_SK.magic.start.call(this, q, s); r.skillN = (r.skillN || 0) + 1; this.pop(S.name, W / 2, 400 + OY, 54, '#ff7ab0', false, 1); Sound.taiko(.7); Sound.taiko(.7, .15);
    if (BOSS_SK[k]) { if (S.stop && this.stroke) this.endSlice(this.stroke); return BOSS_SK[k].start.call(this, q, s, S); } // 第 13 關以後的招式在 boss2.js
    if (k === 'thunder') { // 第一道盯著手指 (沒下手就落在頭附近)，第二層起多一道
      const a = clamp(this.stroke ? this.stroke.x : W / 2 + rnd(-90, 90), 90, W - 90); s.lanes = [a]; if (q.phase > 1) s.lanes.push(a < W / 2 ? a + rnd(150, 200) : a - rnd(150, 200)); s.warn = Math.max(S.min, S.warn - .1 * q.phase);
    } else { if (this.stroke) this.endSlice(this.stroke); s.block = true; q.sayT = 0; }
    if (k === 'halberd') { s.d = Math.random() < .5 ? 1 : -1; s.warn = Math.max(S.min, S.warn - .12 * q.phase); }
    if (k === 'clone') {
      const copy = () => ({ ...q, tufts: q.tufts.filter(t => t.alive).map(t => ({ ...t })), fake: true, sk: null, fakes: null }); q.fakes = [copy(), copy()]; s.who = [q.fakes[0], q, q.fakes[1]]; s.n = Math.min(S.swapMax, 2 + q.phase); s.each = Math.max(.34, .52 - .03 * q.phase); s.done = 0; this.puff(W / 2, SEAT.y + OY); Sound.boom();
    }
  },
  endSkill(q) {
    if (!q || !q.sk) return; if (q.fakes) q.fakes.forEach(f => this.puffAt(f)); q.fakes = null; q.sk = null; q.tell = false; q.skillT = rnd(...SKILL.every);
  },
  beaten(q, text) { // 破解成功：暈眩 + 加分
    const r = this.run; q.stun = SKILL.stun; q.hurtT = .5; r.score += SKILL.bonus; r.gauge = Math.min(100, r.gauge + 10); this.pop(text, W / 2, 400 + OY, 60, '#8dff9a', false, 1.1); Sound.ok(); Sound.boom(); if (!calm) r.shake = .3;
  },
  ouch(text) {
    const r = this.run; if (this.safe()) return this.pop('無敵!!', W / 2, 440 + OY, 44, '#ffd91f'); r.hp--; r.hits++; r.combo = 0; r.invul = CFG.hurtInvul + (r.P.guard || 0); if (!calm) r.shake = .45; if (this.stroke) this.stroke.dead = true;
    this.pop(text, W / 2, 446 + OY, 54, '#ff3b30', true); Sound.hurt(); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {} if (r.hp <= 0) this.finish(false, 'hp');
  },
  tickSkill(q, dt) {
    const r = this.run, s = q.sk, S = SKILL[s.k]; s.t += dt;
    if (s.k === 'thunder') {
      if (!s.hit && s.t >= s.warn) { // 落下：打到手指扣生命，也會燒掉張角自己的頭髮
        s.hit = true; Sound.boom(); Sound.hiss(6000, .25, .5, 500); if (!calm) r.shake = Math.max(r.shake, .25); const inLane = x => s.lanes.some(l => Math.abs(x - l) < S.half);
        if (this.stroke && !this.stroke.dead && inLane(this.stroke.x)) this.ouch('觸電!'); if (r.over) return;
        const L = q.tufts.filter(t => t.alive && t.sx != null && inLane(t.sx)).slice(0, S.burn); if (L.length) this.pop('燒到自己!', W / 2, 372 + OY, 40, '#ffd91f'); for (const t of L) if (r.state === 'cut') this.cutTuft(q, t, null);
      } else if (s.hit && s.t > s.warn + .4) this.endSkill(q);
    }
    if (s.k === 'halberd') {
      if (s.parry) { if (s.t > s.parry + .45) this.endSkill(q); }
      else { if (!s.swing && s.t > s.warn - .16) { s.swing = true; Sound.push(); } if (!s.hit && s.t >= s.warn) { s.hit = true; this.ouch('命中!'); } if (q.sk && s.t > s.warn + .35) this.endSkill(q); }
    }
    if (s.k === 'clone') {
      const X = [-165, 0, 165], u0 = clamp(s.t / .4, 0, 1), t = s.t - .6;
      if (!s.pick && t >= 0) {
        const i = Math.floor(t / s.each); if (i !== s.i) { if (s.swap) { const [a, b] = s.swap; [s.who[a], s.who[b]] = [s.who[b], s.who[a]]; s.swap = null; } s.i = i; if (i >= s.n) { s.pick = s.t; Sound.item(); } else { const P = [[0, 1], [1, 2], [0, 2]].filter(p => p + '' !== s.last); s.swap = pick(P); s.last = s.swap + ''; Sound.swish(); } }
      }
      const f = s.swap ? (t / s.each) % 1 : 0, e = f * f * (3 - 2 * f);
      s.who.forEach((m, i) => { if (!m) return; let x = X[i], z = 0; if (s.swap) { const [a, b] = s.swap; if (i === a || i === b) { x = lerp(X[i], X[i === a ? b : a], e); z = Math.sin(e * Math.PI) * (i === a ? 170 : -50); } } m.ox = x * u0; m.oz = z; m.sc = lerp(1, S.scale, u0); });
      q.fakes.forEach(m => { m.x = q.x; m.y = q.y; m.rot = q.rot; m.hurtT = 0; });
      if (s.pick) { q.tell = s.t - s.pick > S.tell; if (s.t - s.pick > S.limit) this.endSkill(q); } // 過一會兒真身會心虛冒汗
    }
  },
  choose(q, x, y, s) { // 分身：劃到誰
    const k = q.sk; if (!k.pick || s.dead) return; let best = null, bd = 80;
    k.who.forEach(m => { if (!m) return; const p = this.guestAt(m), d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = m; } }); if (!best) return; s.dead = true;
    if (best === q) { this.endSkill(q); this.beaten(q, '看穿了!'); return; }
    const r = this.run; this.puffAt(best); k.who[k.who.indexOf(best)] = null; q.fakes = q.fakes.filter(f => f !== best); r.combo = 0; r.time = Math.max(1, r.time - SKILL.clone.cost); Sound.hurt();
    this.pop('假的!', clamp(x, 110, 430), y - 60, 50, '#ff9f43'); this.pop('-' + SKILL.clone.cost + ' 秒', W / 2, 130, 34, '#ff3b30'); if (!q.fakes.length) this.endSkill(q);
  },
  guestAt(m) { const g = G3.guests.get(m); return g ? G3.screen(g.head.getWorldPosition(g.position.clone())) : { x: W / 2 + (m.ox || 0), y: SEAT.y + OY }; },
  puff(x, y) { const r = this.run; (r.puffs = r.puffs || []).push({ x, y, t: 0 }); },
  puffAt(m) { const p = this.guestAt(m); this.puff(p.x, p.y); },

  /* ---------- 特效 ---------- */
  drawLanes(c, s) {
    const S = SKILL.thunder, k = clamp(s.t / s.warn, 0, 1), on = Math.sin(s.t * (14 + k * 22)) > -.2;
    s.lanes.forEach((x, i) => {
      if (!s.hit) { c.fillStyle = on ? 'rgba(255,217,31,.42)' : 'rgba(255,59,48,.26)'; c.fillRect(x - S.half, 150 + OY, S.half * 2, H - 300 - OY); c.setLineDash([16, 12]); c.strokeStyle = '#ff3b30'; c.lineWidth = 6; c.strokeRect(x - S.half, 150 + OY, S.half * 2, H - 300 - OY); c.setLineDash([]); }
      else { const a = 1 - clamp((s.t - s.warn) / .4, 0, 1), P = []; for (let j = 0; j <= 8; j++) P.push([x + (j % 2 ? 26 : -26) * (j && j < 8 ? 1 : 0) + Math.sin(j * 9 + i) * 10, 170 + OY + j * (H - 330 - OY) / 8]); c.globalAlpha = a; [[INK, 34], ['#ffd91f', 22], ['#fff', 9]].forEach(([k, w]) => { Art.poly(c, P, false); c.strokeStyle = k; c.lineWidth = w; c.lineJoin = 'miter'; c.stroke(); }); c.globalAlpha = 1; }
      const y = 168 + OY, w = 1 + Math.sin(s.t * 20) * .04; c.save(); c.translate(x, y); c.scale(w, w); [[-34, 6, 26], [34, 6, 26], [0, -8, 34]].forEach(p => { Art.ell(c, ...p.slice(0, 2), p[2], p[2] * .8); Art.ink(c, '#5b4a86', 7); }); [[-34, 6, 24], [34, 6, 24], [0, -8, 32]].forEach(p => { Art.ell(c, ...p.slice(0, 2), p[2] - 2, p[2] * .8 - 2); c.fillStyle = '#7a66ad'; c.fill(); }); if (!s.hit) Art.text(c, '!', 0, -2, 44, { fill: '#ffd91f' }); c.restore();
    });
  },
  drawParry(c, s) { // 該往哪邊劃
    if (s.parry || s.hit) return; const d = -s.d, k = (s.t * 1.7) % 1;
    [0, 1, 2].forEach(i => { const u = (k + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(W / 2 + d * (u - .5) * 330, 440 + OY); c.scale(d * 1.25, 1.25); Art.poly(c, [[-26, -17], [6, -17], [6, -40], [46, 0], [6, 40], [6, 17], [-26, 17]]); Art.ink(c, '#5ce1ff', 7); c.restore(); });
    const w = 260, p = clamp(1 - s.t / s.warn, 0, 1); c.beginPath(); c.roundRect(W / 2 - w / 2, 372 + OY, w, 18, 9); Art.ink(c, '#fff', 6); c.beginPath(); c.roundRect(W / 2 - w / 2, 372 + OY, Math.max(18, w * p), 18, 9); c.fillStyle = p < .35 ? '#ff3b30' : '#ffd91f'; c.fill(); // 剩餘反應時間
  },
  drawStun(c, q) { const h = this.headAt(q); for (let i = 0; i < 4; i++) { const a = this.t * 5 + i * TAU / 4; c.save(); c.translate(h.x + Math.cos(a) * 118, h.y - 118 + Math.sin(a) * 26); c.rotate(a); c.beginPath(); for (let j = 0; j < 10; j++) { const b = j * Math.PI / 5, R = j % 2 ? 8 : 19; c.lineTo(Math.sin(b) * R, -Math.cos(b) * R); } c.closePath(); Art.ink(c, '#ffd91f', 5); c.restore(); } },
  drawPuffs(c, r) { (r.puffs || []).forEach(p => { const k = p.t / .5; c.globalAlpha = 1 - k; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, R = 30 + k * 90; Art.ell(c, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R * .9, 44 * (1 - k * .4), 40 * (1 - k * .4)); Art.ink(c, '#fff', 6); } c.globalAlpha = 1; }); },
  drawTip(c, s) { Art.tip(c, s.k === 'clone' && s.pick ? '劃真的那個！' : s.axe ? '往箭頭方向劃，彈開大斧！' : SKILL[s.k].tip, 'red'); }
});

/* ---------- 接到玩法 ---------- */
{ const { behave, probe, move, down, musou, shorn, finish, overlay } = Game;
  Game.behave = function (q, dt) {
    const r = this.run; if (r.puffs) r.puffs = r.puffs.filter(p => (p.t += dt) < .5);
    if (q && q.boss && q.boss.skill) {
      const k = 1 - Math.exp(-dt * 12); if (!q.fakes) { q.ox = lerp(q.ox || 0, 0, k); q.oz = lerp(q.oz || 0, 0, k); q.sc = lerp(q.sc || 1, 1, k); }
      if (r.state === 'cut') {
        if (q.stun > 0) { q.stun -= dt; q.nextAct = Math.max(q.nextAct, .6); }
        else if (q.sk) { q.nextAct = Math.max(q.nextAct, 1); this.tickSkill(q, dt); if (r.over || r.q !== q) return; }
        else if ((q.skillT = (q.skillT ?? SKILL.first) - dt) <= 0) { q.nextAct = Math.max(q.nextAct, .5); if (!q.act && !r.musouT && this.left() >= 3) this.startSkill(q); }
      }
    }
    behave.call(this, q, dt);
  };
  Game.probe = function (x, y, rad, s) {
    const r = this.run, q = r.q; if (!q || !q.sk || !q.sk.block) return probe.call(this, x, y, rad, s);
    s.touch = true; for (const it of r.items) if (!it.gone && Math.hypot(x - it.x, y - it.y) < 38 + rad * .4) this.useItem(it); if (q.sk && q.sk.k === 'clone') this.choose(q, x, y, s);
  };
  Game.down = function (p) { const k = this.run && this.run.q && this.run.q.sk; if (k) k.a = null; down.call(this, p); };
  Game.move = function (p) {
    move.call(this, p); const q = this.run && this.run.q, k = q && q.sk; if (!k || k.k !== 'halberd' || k.parry || k.hit || !this.stroke || !this.live()) return;
    const v = -k.d * p.x; if (k.a == null || v < k.a) k.a = v; if (v - k.a > SKILL.halberd.swipe) { k.parry = k.t; this.beaten(q, '彈開!'); }
  };
  Game.musou = function () { const r = this.run, had = r && r.cut; musou.call(this); if (r && r.cut && !had) this.endSkill(r.q); };
  Game.shorn = function (q) { this.endSkill(q); q.stun = 0; q.skillT = SKILL.first; shorn.call(this, q); };
  Game.finish = function (win, why) { this.endSkill(this.run.q); finish.call(this, win, why); };
  Game.overlay = function (c, r) {
    const q = r.q, s = q && !r.cut ? q.sk : null; if (s && s.k === 'thunder' && !r.over) this.drawLanes(c, s); overlay.call(this, c, r); if (r.cut) return;
    if (s && s.k === 'halberd') this.drawParry(c, s); if (s && r.skillN <= 3) this.drawTip(c, s); if (q && q.stun > 0 && r.state === 'cut') this.drawStun(c, q); this.drawPuffs(c, r);
  };
}
