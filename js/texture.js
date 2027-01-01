/* 髮質與「最後一刀」。數值在 config.js 的 TEXTURES 與 LAST。
   q.tex = 客人的髮質：curl 捲髮 (畫圈一次剪一片)、oil 油頭 (劃太快會滑刀)、wire 鋼絲頭 (敲 3 下變軟，幾秒內隨便剪，之後又變硬)。
   r.last = 進行中的最後一刀：剩最後一撮時變慢動作，圓圈重疊的瞬間劃下去就是會心一擊。
   無雙與閃電期間，髮質沒有影響。 */
const newTex = idx => idx < 0 ? null : Object.keys(TEXTURES).find(k => TEXTURES[k].from === idx + 1);
const GRAIN = [[1, 0], [-1, 0], [0, -1], [0, 1]];

{
  const { soldier, down, probe, move, cutTuft, update, overlay, musouStart, finish } = Game, seen = k => (Save.d.tex || (Save.d.tex = {}))[k] || 0, learn = k => { Save.d.tex[k] = seen(k) + 1; Save.write(); };
  const spark = (r, x, y, L, n) => { for (let i = 0; i < (lite() ? n >> 1 : n); i++) r.bits.push({ x, y, color: pick(L), vx: rnd(-420, 420), vy: rnd(-420, 120), rot: 0, vr: 8, life: rnd(.25, .5) }); };

  /* ---------- 髮質 ---------- */
  Game.soldier = function () {
    const q = soldier.call(this), r = this.run, n = r.made; if (r.mode !== 'story' || n < 2) return q;
    const fit = k => k !== 'curl' || q.tufts.filter(t => t.kind === 'puff').length > q.tufts.length * .6, L = (r.stage.texs || Object.keys(TEXTURES)).filter(k => TEXTURES[k].from <= r.idx + 1 && fit(k)), nw = newTex(r.idx); if (!L.length) return q;
    const k = nw && !r.texTaught && L.includes(nw) ? nw : Math.random() < (r.stage.tex ?? TEX_RATE) ? pick(nw && L.includes(nw) ? L.concat(nw) : L) : null; if (!k) return q; if (k === nw) r.texTaught = true; // 新髮質一定會在開頭登場
    q.tex = k; if (k === 'oil') q.color = pick(TEXTURES.oil.colors); if (k === 'wire') { q.color = pick(TEXTURES.wire.colors); q.knock = q.soft = 0; }
    q.tufts.forEach(t => { t.tex = k; t.hp = k === 'curl' && !t.keep && !r.P.heavy ? TEXTURES.curl.hp : 1; }); return q;
  };
  /* 回傳 true = 這一刀剪不動這撮頭髮 */
  Game.resist = function (q, t, s) {
    const r = this.run; if (r.last && s === r.last.from) return true; if (!q.tex || r.last || r.bolt || r.musouT) return false; const S = TEXTURES[q.tex], say = !(s.said > this.t - .3);
    if (q.tex === 'oil' && (s.v || 0) > S.fast) { if (say) { s.said = this.t; this.pop('滑~', t.sx + rnd(-20, 20), t.sy - 34, 40, '#9ff0ff', false, .5); Sound.tone(900, .16, 'sine', .1, 380); } return true; }
    if (q.tex === 'curl' && t.hp > 1 && say) { s.said = this.t; this.pop('彈~', t.sx, t.sy - 30, 34, '#ffb3e0', false, .45); Sound.tone(300, .12, 'sine', .1, 620); }
    return false;
  };
  /* 鋼絲頭還硬著：點頭或劃到頭都算敲一下，這一刀不會剪到頭髮，也不會砍傷臉 */
  const hard = (G, r) => { const q = r && r.q; return q && q.tex === 'wire' && !(q.soft > 0) && r.state === 'cut' && !q.act && !q.sk && !q.lastDone && !r.last && !r.bolt && !r.musouT && !r.cut; };
  Game.knockWire = function (q, x, y, s) {
    const r = this.run, S = TEXTURES.wire, h = this.headAt(q); if (s.knocked || Math.hypot(x - h.x, y - h.y + 40) > S.near) return; s.knocked = s.touch = true; q.knock++; q.rot = (x < h.x ? 1 : -1) * .13; q.ring = 1; if (!calm) r.shake = Math.max(r.shake || 0, .1);
    Sound.tone(1300 + q.knock * 320, .16, 'square', .07, 900 + q.knock * 260); Sound.tone(2600 + q.knock * 300, .3, 'sine', .08); Sound.hiss(6000, .06, .3, 3000); spark(r, x, y, ['#ffd91f', '#fff', '#ff9a1c'], 12); this.pop('鏗!', x, y - 46, 40 + q.knock * 8, '#ffd91f', false, .5);
    if (q.knock >= S.knock) { q.knock = 0; q.soft = S.soft; Sound.tone(620, .4, 'sine', .16, 190); this.pop('變軟了！快剪！', W / 2, 330 + OY, 46, '#8dff9a', true, 1); }
  };
  Game.down = function (p) { const h = this.live() && hard(this, this.run); down.call(this, p); if (h && this.stroke) this.knockWire(this.run.q, p.x, p.y, this.stroke); };
  Game.probe = function (x, y, rad, s) {
    const r = this.run; if (!s.dead && (s.knocked || hard(this, r) && s.who === r.q)) { for (const it of r.items) if (!it.gone && Math.hypot(x - it.x, y - it.y) < 38 + rad * .4) this.useItem(it); const q = r.q, h = q && this.headAt(q); if (q && !s.knocked && Math.hypot(x - h.x, y - h.y + 40) < 150) this.knockWire(q, x, y, s); if (s.knocked) s.touch = true; return; }
    probe.call(this, x, y, rad, s);
  };
  Game.move = function (p) {
    const s = this.stroke, r = this.run; if (!s || !this.live()) return move.call(this, p);
    const now = p.t ?? performance.now(), P = s.path || (s.path = [{ x: s.x, y: s.y, t: now }]); P.push({ x: p.x, y: p.y, t: now }); while (P.length > 2 && now - P[0].t > 100) P.shift(); // 最近 0.1 秒的速度
    let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); s.v = len / Math.max(.05, (now - P[0].t) / 1000);
    move.call(this, p); const q = r.q; if (q && q.tex === 'curl' && r.state === 'cut' && s.state === 'cut' && !s.dead && !r.last && !r.musouT && !q.act) this.curlLoop(r, q, s, p);
  };
  Game.curlLoop = function (r, q, s, p) { // 累積轉彎角度，轉滿一圈就把圈內附近的捲髮一次剪掉
    const C = TEXTURES.curl, l = s.loop || (s.loop = { P: [{ x: p.x, y: p.y }], a: 0 }), b = l.P[l.P.length - 1], dx = p.x - b.x, dy = p.y - b.y; if (Math.hypot(dx, dy) < 12) return;
    const h = Math.atan2(dy, dx); if (l.h != null) { let d = h - l.h; d -= Math.round(d / TAU) * TAU; if (d * l.a < 0 && Math.abs(d) > .5) { l.a = 0; l.P = [b]; } l.a += d; } l.h = h; l.P.push({ x: p.x, y: p.y }); if (l.P.length > 70) l.P.shift(); if (Math.abs(l.a) < C.turn) return;
    const X = l.P.map(o => o.x), Y = l.P.map(o => o.y), x = (Math.min(...X) + Math.max(...X)) / 2, y = (Math.min(...Y) + Math.max(...Y)) / 2, R = (Math.max(...X) - Math.min(...X) + Math.max(...Y) - Math.min(...Y)) / 4; s.loop = null; if (R < 16) return;
    const L = q.tufts.filter(t => t.alive && !t.keep && t.sx != null).map(t => [Math.hypot(t.sx - x, t.sy - y), t]).filter(o => o[0] < R + C.reach).sort((a, b) => a[0] - b[0]).slice(0, C.cut); if (!L.length) return;
    (r.curls = r.curls || []).push({ x, y, R, t: 0, d: Math.sign(l.a) }); this.pop('捲捲斬!', x, clamp(y - R - 30, 220 + OY, 700 + OY), 46, '#ffb3e0'); Sound.swish(); Sound.tone(500, .22, 'triangle', .14, 1300); for (const [, t] of L) if (r.state === 'cut' && !r.last) this.cutTuft(q, t, s);
  };

  /* ---------- 最後一刀 ---------- */
  Game.cutTuft = function (q, t, s) {
    const r = this.run, L = r.last && r.last.tuft === t ? r.last : null, x = t.sx, y = t.sy; if (L) r.last = null; cutTuft.call(this, q, t, s);
    if (L && !r.musouT) { // 判定時機
      const d = L.t - LAST.hit; if (Math.abs(d) > LAST.win) return this.pop(d < 0 ? '太早!' : '太晚!', x, y - 50, 36, '#9ad0ff', false, .7);
      r.crits = (r.crits || 0) + 1; r.score += LAST.bonus; r.gauge = Math.min(100, r.gauge + LAST.gauge); r.crit = { x, y, t: 0 }; r.pops = r.pops.filter(p => p.s !== 'PERFECT!' && p.s !== 'OK!'); this.pop('會心一擊!!', W / 2, 330 + OY, 60, '#ffd91f', true, 1.2); this.pop('+' + LAST.bonus, W / 2, 450 + OY, 40, '#fff', false, 1); Sound.boom(); Sound.taiko(.8); Sound.hiss(5200, .3, .4, 900); if (!calm) r.shake = .4; if (x != null) spark(r, x, y, ['#ffd91f', '#fff', '#ff7ab0'], 22); return;
    }
    if (r.state === 'cut' && this.left() === 1 && r.mode === 'story' && !r.last && !q.lastDone && !r.musouT && !r.cut && !r.hint && !q.sk && (!q.boss || q.phase === q.boss.phases)) this.startLast(r, q, s);
  };
  Game.startLast = function (r, q, s) {
    const t = q.tufts.find(t => t.alive && !t.keep), k = this.stroke; if (!t || t.sx == null) return; t.hp = 1; q.lastDone = true; if (q.act) this.endAct(q); q.nextAct = Math.max(q.nextAct, 1.2); if (q.skillT != null) q.skillT = Math.max(q.skillT, 1.5);
    r.last = { t: 0, tuft: t, from: k || s, tip: seen('last') < 3 }; if (r.last.tip) learn('last'); if (k) { this.endSlice(k); k.dead = true; } Sound.tone(150, .5, 'sine', .3, 70); // 必須重新下手，才有「最後一刀」的停頓
  };
  Game.update = function (dt) {
    const r = this.run, L = r.last; if (r.crit && (r.crit.t += dt) > .5) r.crit = null; if (r.curls) r.curls = r.curls.filter(o => (o.t += dt) < .4);
    if (L && (r.over || r.musouT || r.state !== 'cut' || (L.t += dt) > LAST.time)) r.last = null; update.call(this, r.last && !r.cut ? dt * LAST.slow : dt);
    const q = r.q; if (q && q.tex && r.state === 'cut' && !q.met) { q.met = true; r.texTip = seen(q.tex) < 2 ? q.tex : null; if (r.texTip) learn(q.tex); }
    if (q && q.tex === 'wire' && r.state === 'cut') {
      if (q.ring > 0) q.ring = Math.max(0, q.ring - dt * 3.5); if (q.soft > 0 && !q.act && !r.last && !r.cut && (q.soft -= dt) <= 0 && this.left() && !q.lastDone) { this.pop('又變硬了!', W / 2, 330 + OY, 40, '#b8c8dc'); Sound.tone(900, .2, 'square', .05, 1700); }
      q.tufts.forEach((t, i) => { if (t.alive) t.pop = q.soft > 0 ? (calm ? .94 : .94 + Math.sin(this.t * 9 + i) * .09) : 1 + (q.ring || 0) * .16 * Math.sin(this.t * 70 + i); });
    }
  };
  Game.musouStart = function (r) { r.last = null; musouStart.call(this, r); };
  Game.finish = function (w, y) { this.run.last = null; finish.call(this, w, y); };

  /* ---------- 畫面 ---------- */
  Game.texBadge = function (c, q) { // 訂單卡下方的髮質標示
    const S = TEXTURES[q.tex], t = this.t; c.save(); c.translate(454, 312 + OY); Art.tile(c, -76, -24, 152, 48, S.color, { r: 12, b: 5 }); Art.se(c, S.name, 18, 1, 25, { lw: 0, fill: INK, w: 90 }); c.translate(-48, 0); c.lineCap = 'round';
    if (q.tex === 'curl') { c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .42 + t * 3, R = 2 + i * .46; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } Art.ink(c, null, 4.5); }
    if (q.tex === 'oil') { c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(13, 2, 8, 9); c.quadraticCurveTo(0, 17, -8, 9); c.quadraticCurveTo(-13, 2, 0, -15); Art.ink(c, '#fff', 4); }
    if (q.tex === 'wire') { [-9, 0, 9].forEach(x => { c.beginPath(); c.moveTo(x, 13); q.soft > 0 ? c.quadraticCurveTo(x + 9, 0, x - 3, -12) : c.lineTo(x, -13); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }); } c.restore();
  };
  Game.overlay = function (c, r) {
    const L = r.last, q = r.q; if (L && !r.cut) { const g = c.createRadialGradient(L.tuft.sx, L.tuft.sy, 90, L.tuft.sx, L.tuft.sy, 620), k = clamp(L.t * 6, 0, 1) * .62; g.addColorStop(0, 'rgba(20,8,50,0)'); g.addColorStop(1, `rgba(20,8,50,${k})`); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40); }
    overlay.call(this, c, r); if (r.cut || r.over) return; const t = this.t;
    (r.curls || []).forEach(o => { const u = o.t / .4; c.save(); c.translate(o.x, o.y); c.rotate(o.d * u * 5); c.globalAlpha = 1 - u; [[INK, 20], ['#ffb3e0', 12], ['#fff', 4]].forEach(([k, w]) => { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .3, R = (o.R + 34) * (i / 40) * (1 + u * .4); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = k; c.stroke(); }); c.restore(); });
    if (r.crit) { const u = r.crit.t / .5, a = 1 - u; c.save(); c.translate(r.crit.x || W / 2, r.crit.y || 400); c.rotate(-.5); c.globalAlpha = a; [['#1d1433', 46], ['#ffd91f', 32], ['#fff', 15]].forEach(([k, h]) => { Art.poly(c, [[-560, 0], [0, -h * a], [560, 0], [0, h * a]]); c.fillStyle = k; c.fill(); }); c.restore(); if (u < .16 && !calm) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-20, -20, W + 40, H + 40); } }
    if (!q || r.state === 'intro') return; if (q.tex && !q.out && r.state !== 'done') this.texBadge(c, q);
    if (L && r.last === L && L.tuft.alive) {
      const x = L.tuft.sx, y = L.tuft.sy, u = L.t / LAST.hit, on = Math.abs(L.t - LAST.hit) <= LAST.win, R0 = 44, R = R0 + Math.max(0, 1 - u) * 130; c.save();
      Art.ell(c, x, y, R0, R0); c.strokeStyle = INK; c.lineWidth = 15; c.stroke(); c.strokeStyle = on ? '#8dff9a' : '#fff'; c.lineWidth = 8; c.stroke(); if (u < 1 || on) { Art.ell(c, x, y, R, R); c.strokeStyle = INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = on ? '#8dff9a' : '#ffd91f'; c.lineWidth = 7; c.stroke(); } c.restore();
      Art.text(c, on ? '斬!!' : '最後一刀', on ? x : W / 2, on ? y - 76 : 292 + OY, on ? 60 : 50, { fill: on ? '#8dff9a' : '#ffd91f', rot: on ? 0 : -.05 }); if (L.tip) this.tipBar(c, '圓圈重疊時劃下去！', 'red'); return;
    }
    if (r.state !== 'cut' || r.musouT || r.hint || q.act || q.sk) return;
    if (q.tex === 'wire') this.wireCue(c, q, t);
    if (q.tex && r.texTip === q.tex && !r.teach && !(q.soft > 0)) this.tipBar(c, TEXTURES[q.tex].tip, 'dark');
  };
  Game.wireCue = function (c, q, t) { // 硬：手套敲頭 + 三顆燈；軟：倒數條
    const S = TEXTURES.wire, h = this.headAt(q), y = h.y - 196; c.save();
    if (q.soft > S.soft - .9) return c.restore(); // 先讓「變軟了」的字顯示完
    if (q.soft > 0) { const k = q.soft / S.soft; Art.tile(c, h.x - 90, y - 14, 180, 28, '#06211e', { r: 14, b: 5, shadow: 0 }); c.beginPath(); c.roundRect(h.x - 82, y - 7, Math.max(14, 164 * k), 14, 7); c.fillStyle = k < .3 && Math.sin(t * 20) > 0 ? '#ff6a4a' : '#8dff9a'; c.fill(); return c.restore(); }
    for (let i = 0; i < S.knock; i++) { Art.ell(c, h.x + (i - (S.knock - 1) / 2) * 44, y, 14, 14); Art.ink(c, i < q.knock ? '#ffd91f' : '#3a4a58', 5); }
    const u = calm ? 1 : t * 1.7 % 1, hit = u < .45 ? 1 - u / .45 : u < .6 ? 0 : (u - .6) / .4, x = h.x + 58, yy = h.y - 92; if (u >= .45 || calm) { const v = calm ? .4 : (u - .45) / .55; c.globalAlpha = 1 - v; Art.ell(c, x, yy, 16 + v * 44, 16 + v * 44); c.strokeStyle = '#fff'; c.lineWidth = 7; c.stroke(); c.globalAlpha = 1; }
    Art.glove(c, x + hit * 34, yy + hit * 30, -.5, .8); c.restore();
  };
  Game.tipBar = function (c, s, col) { Art.tip(c, s, col); };

  const brief = UI.brief; UI.brief = function (k) { brief.call(this, k); const n = this.stage(k).mode ? null : newTex(+k), d = $('#menu .scroll dl'); if (n && d) d.insertAdjacentHTML('beforeend', `<dt>新髮質</dt><dd><b>${TEXTURES[n].name}</b><br>${TEXTURES[n].tip}</dd>`); };
}
