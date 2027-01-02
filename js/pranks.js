/* 客人搗亂。config.js 的 PRANKS 決定每招從第幾關登場、說明文字與數值；這裡是動作與判定。
   q.act = 進行中的招式，前 0.55 秒是「!」預告；之後每幀呼叫 pk_招式(q, T, spd)，回傳頭部位移 [x, y, 旋轉]。
   q.nod 前後點頭、q.expr 指定表情、q.up 站起來的高度、q.grip 舉起的手 (碰到不會受傷，q.hand 才會)。 */
const prankPool = (idx, st) => st.pranks || Object.keys(PRANKS).filter(k => PRANKS[k].from <= idx + 1);
const newPrank = idx => idx < 0 ? null : Object.keys(PRANKS).find(k => PRANKS[k].from === idx + 1);

const PRANKS_SAY = { helmet: ['看不到我～', '這樣就安全了！', '我在戰場！'], guard: ['不准剪！', '救命啊！', '我的頭髮！'], spin: ['我不想看！', '咻～轉一圈！', '椅子好好玩！'] };

Object.assign(Game, {
  startAct(q) {
    const r = this.run, pool = prankPool(r.idx, r.stage), nw = newPrank(r.idx); let k = nw && !r.taught ? nw : pick(nw ? pool.concat(nw) : pool); // 本關新招一定先出場，之後機率也加倍
    if (k === 'sneeze' && this.left() < 4) k = pool.find(p => p !== 'sneeze'); if (k === nw) r.taught = true;
    Object.assign(q, { act: k, actT: -(r.P.foresee || 0), side: Math.random() < .5 ? -1 : 1, dur: k === 'sneeze' ? PRANKS[k].dur : PRANKS[k].dur * (r.P.hush || 1), pk: {} });
    r.prankTip = PRANKS[k].tip && (Save.d.pranks[k] || 0) < 2 ? k : null; if (r.prankTip) { Save.d.pranks[k] = (Save.d.pranks[k] || 0) + 1; Save.write(); }
  },
  endAct(q) { const r = this.run; q.act = null; q.nextAct = r.stage.act * rnd(.7, 1.3) * (q.boss ? .6 : 1); },
  outwit(q, text, x, y) { const r = this.run; r.score += PRANK_BONUS * (r.P.outwit || 1); r.gauge = Math.min(100, r.gauge + (r.musouT ? 0 : 5)); this.pop(text, clamp(x, 130, 410), y, 52, '#8dff9a', false, 1); Sound.ok(); this.endAct(q); },

  pk_sway(q, T, spd) { const a = Math.sin(T * 3.4 * spd); return [a * 62, 0, a * .16]; },
  pk_sleep(q, T) { return [q.side * 34, -10 + Math.sin(T * 2.4) * 6, q.side * .5]; },
  pk_scratch(q, T) { q.wob = Math.sin(T * 16); q.hand = { x: q.side * (66 + q.wob * 10), y: -98 + q.wob * 6, r: 38 }; return [0, 0, 0]; },

  /* 打噴嚏：「哈…哈…」時放開手指。放手的話噴嚏會幫忙噴掉幾撮頭髮，手還在頭上就會手滑 */
  pk_sneeze(q, T) {
    const r = this.run, S = PRANKS.sneeze, p = q.pk, u = clamp(T / S.at, 0, 1), h = this.headAt(q);
    [.05, .5].forEach((a, i) => { if (T > a && !(p.n > i)) { p.n = i + 1; this.pop('哈…', h.x + (i ? 120 : -120), h.y - 130, 40 + i * 16, '#fff', false, .6); Sound.hiss(1200 + i * 700, .22, .14, 2600); } });
    if (T < S.at) { q.nod = -.42 * u; q.expr = 'sleep'; return [Math.sin(T * 40) * 3 * u, -22 * u, 0]; }
    if (!p.done) {
      p.done = true; this.pop('哈啾!!', W / 2, 400 + OY, 78, '#5ce1ff', false, 1); Sound.hiss(3200, .35, .6, 500); Sound.tone(420, .2, 'triangle', .14, 160); if (!calm) r.shake = Math.max(r.shake, .3);
      for (let i = 0; i < (lite() ? 8 : 18); i++) r.bits.push({ x: h.x + rnd(-30, 30), y: h.y + 60, color: i % 3 ? '#d8f6ff' : '#fff', vx: rnd(-520, 520), vy: rnd(-200, 420), rot: rnd(0, 6), vr: 8, life: .6 });
      const s = this.stroke; if (s && !s.dead && !this.safe() && Math.hypot(s.x - h.x, s.y - h.y) < S.near) { this.pop('手滑了!', W / 2, 500 + OY, 44, '#ff9f43'); this.hurt(s.x, s.y, s); return [0, 40, 0]; }
      const L = q.tufts.filter(t => t.alive && !t.keep).sort(() => Math.random() - .5).slice(0, S.blow); for (const t of L) if (r.state === 'cut') this.cutTuft(q, t, null);
    }
    q.nod = .5; q.expr = 'scared'; return [0, 46, 0];
  },
  /* 偷看手機：點一下手機 = 沒收；劃到 = 摔壞，扣分並中斷 COMBO */
  pk_phone(q, T) { q.nod = .2; q.expr = 'happy'; q.grip = { x: q.side * (108 + Math.sin(T * 1.3) * 14), y: -34 + Math.sin(T * 2.1) * 10 }; return [q.side * 12, 8, q.side * .05]; },
  /* 突然站起來：剪不到，往下劃按回座位 */
  pk_stand(q, T, spd) { if (!q.pk.said) { q.pk.said = 1; q.say = pick(PRANKS.stand.say); q.sayT = 1.8; Sound.push(); } const r = this.run; if (r.combo) r.comboT = Math.max(r.comboT, 1); q.up = PRANKS.stand.up; return [Math.sin(T * 5) * 14, -q.up, Math.sin(T * 5) * .05]; },
  /* 頭上有蜜蜂：飛的時候別碰；停在頭髮上時劃掉 */
  pk_bee(q, T, spd) {
    const S = PRANKS.bee, p = q.pk, c = T % (S.fly + S.rest), rest = c > S.fly; if (rest && !p.rest) { const L = q.tufts.filter(t => t.alive); p.on = L.length ? pick(L) : null; } p.rest = rest && !!p.on && p.on.alive;
    if (Math.floor(T * 7) !== p.bz) { p.bz = Math.floor(T * 7); if (!p.rest) Sound.tone(210 + p.bz % 3 * 14, .13, 'sawtooth', .035, 190); }
    const a = T * 2.1 * Math.sqrt(spd) + q.side; p.to = p.rest ? { x: p.on.x, y: -p.on.y + 10, z: p.on.z + p.on.r + 16 } : { x: Math.cos(a) * 142, y: 34 + Math.sin(a * 1.7) * 84, z: 112 }; q.expr = p.rest ? null : 'scared';
    return [Math.sin(T * 9) * 7, 0, Math.sin(T * 9) * .02];
  },

  /* 戴頭盔偷躲：往上劃掀掉 */
  pk_helmet(q, T) { const r = this.run; if (!q.pk.said) { q.pk.said = 1; q.say = pick(PRANKS_SAY.helmet); q.sayT = 1.6; Sound.tone(700, .12, 'square', .05, 300); } if (r.combo) r.comboT = Math.max(r.comboT, 1); q.helm = 1; q.nod = .1 + Math.sin(T * 5) * .05; return [Math.sin(T * 7) * 5, 0, 0]; },
  /* 雙手護頭：點兩下拍開；劃到手會受傷 */
  pk_guard(q, T) { const r = this.run, p = q.pk; if (!p.said) { p.said = 1; q.say = pick(PRANKS_SAY.guard); q.sayT = 1.6; } p.kick = Math.max(0, (p.kick || 0) - .05); if (r.combo) r.comboT = Math.max(r.comboT, 1); const k = p.kick * 46, j = Math.sin(T * 20) * 2; q.expr = 'scared'; q.grip = { x: q.side * (84 + k), y: -88 - k + j }; q.guard = { x: 84 + k, y: -88 - k - j }; q.nod = .14; return [0, 8, 0]; },
  /* 轉椅子：整張椅子轉到背面，往反方向劃回來 */
  pk_spin(q, T) { const r = this.run; if (!q.pk.said) { q.pk.said = 1; q.say = pick(PRANKS_SAY.spin); q.sayT = 1.6; Sound.push(); Sound.tone(260, .4, 'triangle', .1, 520); } if (r.combo) r.comboT = Math.max(r.comboT, 1); q.spin = q.side * Math.PI; return [0, 0, 0]; },
  flowArrows(c, dx, dy, L) { const t = this.t, a = Math.atan2(dy, dx); [0, 1, 2].forEach(i => { const u = (t * 1.5 + i / 3) % 1; L.forEach(([x, y]) => { c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(x + dx * (u - .5) * 240, y + dy * (u - .5) * 240); c.rotate(a); Art.poly(c, [[-26, -17], [6, -17], [6, -40], [46, 0], [6, 40], [6, 17], [-26, 17]]); Art.ink(c, '#5ce1ff', 7); c.restore(); }); }); },

  drawPrankTip(c, k) { Art.tip(c, PRANKS[k].tip, 'dark'); },
  drawPrank(c, r, q) {
    const T = q.actT - .55, t = this.t; if (T <= 0) return;
    if (q.act === 'phone' && q.phoneS) { const k = 1 + Math.sin(t * 9) * .08; Art.ell(c, q.phoneS.x, q.phoneS.y, 66 * k, 66 * k); c.setLineDash([14, 10]); c.strokeStyle = '#5ce1ff'; c.lineWidth = 6; c.stroke(); c.setLineDash([]); Art.text(c, '點!', q.phoneS.x, q.phoneS.y - 88, 34, { fill: '#5ce1ff' }); }
    if (q.act === 'bee' && q.beeS) { const p = q.pk.rest, k = 1 + Math.sin(t * 12) * .08; Art.ell(c, q.beeS.x, q.beeS.y, 44 * k, 44 * k); c.strokeStyle = p ? '#8dff9a' : '#ff3b30'; c.lineWidth = p ? 7 : 4; c.setLineDash(p ? [] : [9, 9]); c.stroke(); c.setLineDash([]); if (p) Art.text(c, '劃!', q.beeS.x, q.beeS.y - 64, 34, { fill: '#8dff9a' }); }
    if (q.act === 'guard') [q.handS, q.handS2].forEach(h => { if (!h) return; const k = 1 + Math.sin(t * 9) * .07; Art.ell(c, h.x, h.y, 60 * k, 60 * k); c.setLineDash([14, 10]); c.strokeStyle = '#5ce1ff'; c.lineWidth = 6; c.stroke(); c.setLineDash([]); Art.text(c, '點!', h.x, h.y - 78, 34, { fill: '#5ce1ff' }); });
    if (q.act === 'helmet') this.flowArrows(c, 0, -1, [[W / 2 - 190, 400 + OY], [W / 2 + 190, 440 + OY]]);
    if (q.act === 'spin') this.flowArrows(c, -q.side, 0, [[W / 2, 330 + OY], [W / 2, 560 + OY]]);
    if (q.act === 'stand') [0, 1, 2].forEach(i => { const u = (t * 1.7 + i / 3) % 1; [-1, 1].forEach(s => { c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(W / 2 + s * 178, 360 + OY + u * 230); c.rotate(Math.PI / 2); Art.poly(c, [[-26, -17], [6, -17], [6, -40], [46, 0], [6, 40], [6, 17], [-26, 17]]); Art.ink(c, '#5ce1ff', 7); c.restore(); }); });
  }
});

/* ---------- 接到玩法 ---------- */
{ const { probe, down, move, up, musouStart, overlay } = Game, on = (q, k) => q && q.act === k && q.actT > .55;
  Game.probe = function (x, y, rad, s) {
    const r = this.run, q = r.q; if (!q || r.state !== 'cut' || s.dead || q.sk && q.sk.block) return probe.call(this, x, y, rad, s);
    if (on(q, 'stand')) { s.touch = true; for (const it of r.items) if (!it.gone && Math.hypot(x - it.x, y - it.y) < 38 + rad * .4) this.useItem(it); return; }
    if (on(q, 'helmet') || on(q, 'spin')) { s.touch = true; for (const it of r.items) if (!it.gone && Math.hypot(x - it.x, y - it.y) < 38 + rad * .4) this.useItem(it); const h = this.headAt(q); if (q.act === 'helmet' && !(s.said > this.t - .35) && Math.abs(x - h.x) < 120 && Math.abs(y - h.y + 40) < 70) { s.said = this.t; this.pop('鏗!', x, y - 30, 38, '#fff', false, .45); Sound.tone(1500, .1, 'square', .04, 1100); } return; }
    if (on(q, 'guard') && [q.handS, q.handS2].some(h => h && this.onHand(h, x, y))) { s.touch = true; if (Math.hypot(x - s.sx, y - s.sy) < 40) return; return this.safe() ? this.outwit(q, '拍開!', x, y - 60) : this.hurt(x, y, s); }
    if (on(q, 'phone') && q.phoneS && Math.hypot(x - q.phoneS.x, y - q.phoneS.y) < PRANKS.phone.r) {
      s.touch = true; if (Math.hypot(x - s.sx, y - s.sy) < 40) return; if (this.safe()) return this.outwit(q, '沒收!', x, y - 60);
      s.dead = true; r.combo = 0; r.score = Math.max(0, r.score - PRANKS.phone.cost); q.say = '我的手機！'; q.sayT = 1.4; q.hurtT = .5; this.pop('摔壞了! -' + PRANKS.phone.cost, W / 2, 440 + OY, 46, '#ff9f43'); Sound.hurt(); return this.endAct(q);
    }
    if (on(q, 'bee') && q.beeS) { const d = Math.hypot(x - q.beeS.x, y - q.beeS.y), S = PRANKS.bee; if (d < (q.pk.rest ? S.hit : S.sting)) { s.touch = true; if (q.pk.rest || this.safe()) return this.outwit(q, '打中了!', x, y - 60); this.endAct(q); return this.ouch('被叮!'); } }
    probe.call(this, x, y, rad, s);
  };
  Game.down = function (p) { const q = this.run && this.run.q; if (q && q.pk) q.pk.top = q.pk.low = null; down.call(this, p); };
  Game.move = function (p) {
    move.call(this, p); const q = this.run && this.run.q, s = this.stroke; if (!s || s.dead || !this.live()) return; const k = q && q.pk;
    if (on(q, 'helmet')) { if (k.low == null || p.y > k.low) k.low = p.y; if (k.low - p.y > PRANKS.helmet.swipe) { s.dead = true; q.helmOff = true; Sound.push(); this.outwit(q, '掀掉!', W / 2, 400 + OY); } return; }
    if (on(q, 'spin')) { const u = -q.side * p.x; if (k.low == null || u < k.low) k.low = u; if (u - k.low > PRANKS.spin.swipe) { s.dead = true; Sound.push(); this.outwit(q, '轉回來!', W / 2, 400 + OY); } return; }
    if (!on(q, 'stand')) return; if (k.top == null || p.y < k.top) k.top = p.y;
    if (p.y - k.top > PRANKS.stand.swipe) { s.dead = true; Sound.taiko(.6); this.outwit(q, '坐好!', W / 2, 400 + OY); }
  };
  Game.up = function () { const s = this.stroke, q = this.run && this.run.q; if (s && !s.dead && this.live() && on(q, 'phone') && q.phoneS && Math.hypot(s.x - s.sx, s.y - s.sy) < 26 && Math.hypot(s.sx - q.phoneS.x, s.sy - q.phoneS.y) < PRANKS.phone.r + 18) this.outwit(q, '沒收!', q.phoneS.x, q.phoneS.y - 70);
    if (s && !s.dead && this.live() && on(q, 'guard') && Math.hypot(s.x - s.sx, s.y - s.sy) < 26) { const h = [q.handS, q.handS2].find(h => h && Math.hypot(s.sx - h.x, s.sy - h.y) < h.r + 24); if (h) { const p = q.pk; p.n = (p.n || 0) + 1; p.kick = 1; Sound.taiko(.5); if (p.n >= PRANKS.guard.taps) this.outwit(q, '拍開!', W / 2, 400 + OY); else this.pop('啪!', h.x, h.y - 60, 46, '#5ce1ff', false, .5); } } up.call(this); };
  Game.musouStart = function (r) { if (r.q && r.q.act) this.endAct(r.q); musouStart.call(this, r); };
  Game.overlay = function (c, r) {
    overlay.call(this, c, r); const q = r.q; if (!q || r.cut || r.over || r.state !== 'cut' || !q.act) return; this.drawPrank(c, r, q);
    if (r.prankTip === q.act && !r.hint && !r.musouT && !(q.sk && r.skillN <= 3)) this.drawPrankTip(c, q.act);
  };
}

/* ---------- 3D 道具與姿勢 ---------- */
if (window.G3) {
  const { V, ball, oval, box, cyl, limb } = G3.kit, { pose, sync } = G3;
  const makePhone = () => { const g = new THREE.Group(); g.add(box(66, 116, 10, '#ff5fa2'), box(54, 98, 3, '#c9f4ff', 0, 0, -6, 0), box(22, 22, 5, INK, -16, 38, 6, 2), ball(6, '#5ce1ff', -16, 38, 10, 0), oval(15, 12, 4, '#ffd91f', 6, -14, 6, 2)); [-1, 1].forEach(s => g.add(ball(6, '#ffd91f', 6 + s * 11, -2, 6, 2), ball(2.4, INK, 6 + s * 5, -14, 11, 0))); return g; };
  const makeBee = () => { const g = new THREE.Group(), w = new THREE.MeshToonMaterial({ color: '#dff6ff', transparent: true, opacity: .8 }); g.add(oval(24, 19, 19, '#ffd21f', 0, 0, 0, 4)); [-8, 7].forEach(x => { const m = cyl(19.4, 6, INK, x, 0, 0, 0); m.rotation.z = Math.PI / 2; g.add(m); }); g.add(ball(14, '#ffd21f', 24, 4, 2, 3), ball(4.5, INK, 31, 8, 12, 0), limb(V(28, 14, 4), V(38, 28, 6), 1.8, INK), limb(V(22, 15, 4), V(26, 31, 6), 1.8, INK)); g.wings = [-1, 1].map(s => { const m = oval(9, 20, 4, w, -2, 28, s * 8, 2); g.add(m); return m; }); return g; };
  const makeHelmet = () => { // 足輕風的鐵盔：盔體、帽簷、護頸、金色前立
    const g = new THREE.Group(), dome = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), G3.kit.toon('#4a5a86')); dome.scale.set(124, 128, 122); const rim = G3.kit.torus(122, 9, '#e8392f', 0, 0, 0, 3); rim.rotation.x = Math.PI / 2; const visor = oval(96, 9, 50, '#2f3a5e', 0, 2, 104, 3); visor.rotation.x = .28; g.add(dome, rim, visor, ball(15, '#ffc51f', 0, 128, 0, 3));
    for (let i = -2; i <= 2; i++) { const a = i * .5; g.add(limb(V(Math.sin(a) * 118, 20, Math.cos(a) * 116), V(0, 126, 0), 3.5, '#ffc51f')); } [-1, 1].forEach(s => { g.add(oval(16, 48, 52, '#2f3a5e', s * 122, -26, -14, 3), limb(V(s * 10, 44, 122), V(s * 52, 118, 134), 9, '#ffc51f'), limb(V(s * 52, 118, 134), V(s * 56, 158, 130), 6, '#ffc51f')); }); g.add(ball(19, '#e8392f', 0, 44, 118, 3)); return g;
  };
  G3.pose = function (q, m, dt, t, o) {
    if (q.grip) q.wob = 0; pose.call(this, q, m, dt, t, o);
    const u = m.rise = lerp(m.rise || 0, q.up || 0, 1 - Math.exp(-dt * 11)); if (u > .5) { const s = 1 + u / 178; m.torso.scale.y *= s; m.torso.position.y = 272 * (s - 1); } else m.torso.position.y = 0; // 站起來：圍布往上拉長
    m.guard(q.guard, -q.side, q.guard && -q.side * q.guard.x, q.guard && -q.guard.y);
    m.turn = lerp(m.turn || 0, q.spin || 0, 1 - Math.exp(-dt * 9)); if (Math.abs(m.turn) > .002) m.rotation.y += m.turn; else m.turn = 0; m.torso.position.z = Math.min(1, Math.abs(m.turn)) * 46; // 轉到背面時圍布往前移，才不會穿出椅背
    const hy = o2 => { m.helm.position.set(0, o2, 6); }; if (q.helm && !m.helm) { m.helm = G3.kit.bake(makeHelmet()); m.hd = 1; m.head.add(m.helm); } if (m.helm) { const h = m.helm; if (q.helm) { m.hd = lerp(m.hd, 0, 1 - Math.exp(-dt * 14)); hy(18 + m.hd * 260); h.rotation.set(-.08, 0, Math.sin(t * 9) * .03); h.off = 0; } else { h.off = (h.off || 0) + dt; h.position.y += dt * 900; h.position.x += dt * 260; h.rotation.z -= dt * 11; if (h.off > .7) { m.head.remove(h); G3.toss(h); m.helm = null; } } }
    m.tufts.forEach((x, f) => { x.visible = !(q.helm && m.hd < .35 && f.y < 20); }); // 戴著頭盔時，頭髮收在裡面
    const ph = q.grip && q.act === 'phone'; if (ph && !m.phone) { m.phone = G3.kit.bake(makePhone()); m.head.add(m.phone); } if (m.phone) { m.phone.visible = !!ph; if (ph) { m.phone.position.set(q.grip.x, -q.grip.y + 34, 112); m.phone.rotation.set(.1, -q.side * .5, -q.side * .1); } }
    const b = q.act === 'bee' && q.pk && q.pk.to; if (b && !m.bee) { m.bee = makeBee(); G3.kit.bake(m.bee, m.bee.wings); m.bee.position.set(q.side * 330, 260, 120); m.head.add(m.bee); } if (m.bee) { if (!b) { m.bee.position.x += dt * 700; m.bee.position.y += dt * 420; if (m.bee.position.x > 460) { m.head.remove(m.bee); G3.toss(m.bee); m.bee = null; } } else { const p = m.bee.position, x0 = p.x; p.lerp(V(b.x, b.y, b.z), 1 - Math.exp(-dt * 9)); if (Math.abs(p.x - x0) > .4) m.bee.rotation.y = p.x > x0 ? 0 : Math.PI; } if (m.bee) m.bee.wings.forEach((w, i) => w.rotation.x = (i ? 1 : -1) * (.5 + Math.sin(t * 70) * .5)); }
  };
  G3.sync = function (dt) { sync.call(this, dt); const q = Game.run && Game.run.q, m = q && this.guests.get(q); if (!m) return; const at = o => this.screen(o.getWorldPosition(V(0, 0, 0))); q.phoneS = m.phone && m.phone.visible ? at(m.phone) : null; q.beeS = m.bee && q.act === 'bee' ? at(m.bee) : null; const h2 = m.hand2; if (h2 && h2.hand.visible) { const p = at(h2.hand), e = at(h2.B.el); q.handS2 = { x: p.x, y: p.y, r: 48 * p.k, ex: e.x, ey: e.y, er: 27 * p.k }; } else q.handS2 = null; };
}

/* ---------- 關卡說明：預告本關新搗亂 ---------- */
{ const brief = UI.brief; UI.brief = function (k) { brief.call(this, k); const n = this.stage(k).mode ? null : newPrank(+k), d = $('#menu .scroll dl'); if (n && d) d.insertAdjacentHTML('beforeend', `<dt>新搗亂</dt><dd><b>${PRANKS[n].name}</b><br>${PRANKS[n].tip || PRANKS[n].desc}</dd>`);
  if (d && !this.stage(k).mode) { if (+k + 1 === CFG.thickFrom) d.insertAdjacentHTML('beforeend', '<dt>新髮質</dt><dd><b>粗髮</b><br>同一撮要剪兩刀</dd>'); if (+k + 1 === ORDERS.beard.from) d.insertAdjacentHTML('beforeend', `<dt>新訂單</dt><dd><b>${ORDERS.beard.name}</b><br>鬍子一撮都別剪到</dd>`); } }; }
