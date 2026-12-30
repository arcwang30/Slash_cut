/* 髮質與「最後一刀」。數值在 config.js 的 TEXTURES 與 LAST。
   q.tex = 客人的髮質：curl 捲髮 (畫圈一次剪一片)、oil 油頭 (劃太快會滑刀)、wire 鋼絲頭 (要順著箭頭剪)。
   r.last = 進行中的最後一刀：剩最後一撮時變慢動作，圓圈重疊的瞬間劃下去就是會心一擊。
   無雙與閃電期間，髮質沒有影響。 */
const newTex = idx => idx < 0 ? null : Object.keys(TEXTURES).find(k => TEXTURES[k].from === idx + 1);
const GRAIN = [[1, 0], [-1, 0], [0, -1], [0, 1]];

{
  const { soldier, move, cutTuft, update, overlay, musouStart, finish } = Game, seen = k => (Save.d.tex || (Save.d.tex = {}))[k] || 0, learn = k => { Save.d.tex[k] = seen(k) + 1; Save.write(); };
  const spark = (r, x, y, L, n) => { for (let i = 0; i < (lite() ? n >> 1 : n); i++) r.bits.push({ x, y, color: pick(L), vx: rnd(-420, 420), vy: rnd(-420, 120), rot: 0, vr: 8, life: rnd(.25, .5) }); };

  /* ---------- 髮質 ---------- */
  Game.soldier = function () {
    const q = soldier.call(this), r = this.run, n = r.made; if (r.mode !== 'story' || n < 2) return q;
    const fit = k => k !== 'curl' || q.tufts.filter(t => t.kind === 'puff').length > q.tufts.length * .6, L = Object.keys(TEXTURES).filter(k => TEXTURES[k].from <= r.idx + 1 && fit(k)), nw = newTex(r.idx); if (!L.length) return q;
    const k = nw && !r.texTaught && L.includes(nw) ? nw : Math.random() < TEX_RATE ? pick(nw && L.includes(nw) ? L.concat(nw) : L) : null; if (!k) return q; if (k === nw) r.texTaught = true; // 新髮質一定會在開頭登場
    q.tex = k; if (k === 'oil') q.color = pick(TEXTURES.oil.colors); if (k === 'wire') { q.color = pick(TEXTURES.wire.colors); q.grain = pick(GRAIN.slice(0, 2)); }
    q.tufts.forEach(t => { t.tex = k; t.hp = k === 'curl' && !t.keep && !r.P.heavy ? TEXTURES.curl.hp : 1; }); return q;
  };
  /* 回傳 true = 這一刀剪不動這撮頭髮 */
  Game.resist = function (q, t, s) {
    const r = this.run; if (r.last && s === r.last.from) return true; if (!q.tex || r.last || r.bolt || r.musouT) return false; const S = TEXTURES[q.tex], say = !(s.said > this.t - .3);
    if (q.tex === 'oil' && (s.v || 0) > S.fast) { if (say) { s.said = this.t; this.pop('滑~', t.sx + rnd(-20, 20), t.sy - 34, 40, '#9ff0ff', false, .5); Sound.tone(900, .16, 'sine', .1, 380); } return true; }
    if (q.tex === 'wire') { const [gx, gy] = q.grain, dx = s.ux ?? s.x - s.sx, dy = s.uy ?? s.y - s.sy, l = Math.hypot(dx, dy) || 1; if ((dx * gx + dy * gy) / l < S.dot) { if (say) { s.said = this.t; this.pop('鏗!', t.sx, t.sy - 30, 42, '#ffd91f', false, .5); Sound.tone(2100, .1, 'square', .05, 1500); spark(r, t.sx, t.sy, ['#ffd91f', '#fff'], 8); } return true; } }
    if (q.tex === 'curl' && t.hp > 1 && say) { s.said = this.t; this.pop('彈~', t.sx, t.sy - 30, 34, '#ffb3e0', false, .45); Sound.tone(300, .12, 'sine', .1, 620); }
    return false;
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
    if (q.tex === 'wire' && !q.turned && r.state === 'cut' && this.left() <= q.tufts.filter(t => !t.keep).length / 2) { q.turned = true; q.grain = pick(GRAIN.slice(0, 3).filter(g => g !== q.grain)); this.pop('換方向!', W / 2, 330 + OY, 40, '#ffd91f'); Sound.item(); }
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
  };
  Game.musouStart = function (r) { r.last = null; musouStart.call(this, r); };
  Game.finish = function (w, y) { this.run.last = null; finish.call(this, w, y); };

  /* ---------- 畫面 ---------- */
  Game.texBadge = function (c, q) { // 訂單卡下方的髮質標示
    const S = TEXTURES[q.tex], t = this.t; c.save(); c.translate(454, 312 + OY); c.beginPath(); c.roundRect(-74, -23, 148, 46, 16); Art.ink(c, S.color, 6); Art.text(c, S.name, 20, 1, 25, { lw: 0, fill: INK }); c.translate(-48, 0); c.lineCap = 'round';
    if (q.tex === 'curl') { c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .42 + t * 3, R = 2 + i * .46; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } Art.ink(c, null, 4.5); }
    if (q.tex === 'oil') { c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(13, 2, 8, 9); c.quadraticCurveTo(0, 17, -8, 9); c.quadraticCurveTo(-13, 2, 0, -15); Art.ink(c, '#fff', 4); }
    if (q.tex === 'wire') { c.rotate(Math.atan2(q.grain[1], q.grain[0])); Art.poly(c, [[-15, -5], [0, -5], [0, -13], [15, 0], [0, 13], [0, 5], [-15, 5]]); Art.ink(c, '#fff', 4); } c.restore();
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
      Art.text(c, on ? '斬!!' : '最後一刀', on ? x : W / 2, on ? y - 76 : 292 + OY, on ? 60 : 50, { fill: on ? '#8dff9a' : '#ffd91f', rot: on ? 0 : -.05 }); if (L.tip) this.tipBar(c, '圓圈重疊時劃下去！', '#c2266b'); return;
    }
    if (r.state !== 'cut' || r.musouT || r.hint || q.act || q.sk) return;
    if (q.tex === 'wire') { const h = this.headAt(q), [gx, gy] = q.grain, a = Math.atan2(gy, gx); [0, 1, 2].forEach(i => { const u = (t * .9 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(u * Math.PI) * .95; c.translate(W / 2 + gx * (u - .5) * 300 - (gy ? 176 : 0), (gy ? h.y : h.y - 186) + gy * (u - .5) * 260); c.rotate(a); c.scale(1.4, 1.4); Art.poly(c, [[-24, -11], [4, -11], [4, -27], [32, 0], [4, 27], [4, 11], [-24, 11]]); Art.ink(c, '#ffd91f', 6); c.restore(); }); }
    if (q.tex && r.texTip === q.tex && !r.teach) this.tipBar(c, TEXTURES[q.tex].tip, '#8a4b12');
  };
  Game.tipBar = function (c, s, col) { c.save(); c.beginPath(); c.roundRect(112, H - 124, 412, 62, 20); Art.ink(c, col, 6); Art.text(c, s, 318, H - 92, 27, { lw: 0 }); c.restore(); };

  const brief = UI.brief; UI.brief = function (k) { brief.call(this, k); const n = this.stage(k).mode ? null : newTex(+k), d = $('#menu .scroll dl'); if (n && d) d.insertAdjacentHTML('beforeend', `<dt>新髮質</dt><dd><b>${TEXTURES[n].name}</b><br>${TEXTURES[n].tip}</dd>`); };
}
