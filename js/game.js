/* 核心玩法：剪 → 修剪完成 → 推 → 下一位 → BOSS → 結算 */
const W = 540;
let H = 960, OY = 0;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const HAIR_COLORS = ['#2b2440', '#6b3a2a', '#e0572f', '#2f6fe0', '#7b2cbf', '#d6336c', '#1f8a70'];
const SKINS = ['#ffd9b8', '#f3c39a', '#e0a577', '#c98a5e'], CAPES = ['#ff8fab', '#74c0fc', '#8ce99a', '#ffd43b'];
const PALS = [['#ffc94d', '#ffda7d', '#ff6b4a', '#2b3a8c'], ['#6ecbf5', '#93daf8', '#fff3b8', '#c5283d'], ['#ff9a8b', '#ffb3a3', '#fff0c2', '#5a2a82'], ['#8fd694', '#a9e2ab', '#ffe066', '#1a4299']];
const FACE = { x: 0, y: 32, rx: 76, ry: 60 };            // 臉部危險區 (頭部座標)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const Game = {
  cv: null, c: null, run: null, t: 0, attract: null, trail: [], bg: null, bgKey: '',

  boot(cv) {
    this.cv = cv; this.c = cv.getContext('2d'); this.resize(); addEventListener('resize', () => this.resize());
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    cv.addEventListener('pointerdown', e => { Sound.init(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} this.down(pos(e)); });
    cv.addEventListener('pointermove', e => { const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach(k => this.move(pos(k))); });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => this.up()));
    addEventListener('keydown', e => {
      if (!this.run || this.run.over) return;
      if (e.code === 'Space') { e.preventDefault(); this.musou(); }
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); this.push(e.code === 'ArrowLeft' ? -1 : 1); }
      if (e.code === 'Escape') UI.pause();
    });
    let last = performance.now();
    const loop = now => { // 省電模式：最高 30fps；暫停或被選單蓋住時每秒只畫 4 次
      requestAnimationFrame(loop); const m = document.getElementById("menu"), still = this.run && this.run.paused || !m.hidden && !/title|veil/.test(m.className); if (eco() && now - last < (still ? 250 : 1000 / 30) - 3) return;
      const dt = Math.min(eco() ? .05 : .04, (now - last) / 1000); last = now; this.frame(dt);
    };
    requestAnimationFrame(loop);
  },
  resize() {
    const vw = innerWidth, vh = document.documentElement.clientHeight || innerHeight;
    H = Math.round(clamp(W * vh / vw, 960, 1170)); OY = (H - 960) / 2;
    const s = Math.min(vw / W, vh / H), st = document.getElementById('stage');
    st.style.width = W + 'px'; st.style.height = H + 'px'; st.style.transform = `translate(-50%,-50%) scale(${s})`;
    this.k = Math.min(eco() ? 1.25 : 2, Math.max(1, s * (devicePixelRatio || 1))); this.cv.width = W * this.k; this.cv.height = H * this.k; this.bgKey = '';
  },
  background(i) {
    const key = i + '|' + H + '|' + this.k + '|' + document.fonts.status;
    if (this.bgKey !== key) { this.bgKey = key; const b = this.bg = document.createElement('canvas'); b.width = this.cv.width; b.height = this.cv.height; const c = b.getContext('2d'); c.scale(this.k, this.k); Art.drawShop(c, W, H, PALS[i % PALS.length]); }
    this.c.drawImage(this.bg, 0, 0, W, H);
  },

  /* ---------- 開局 ---------- */
  start(stage, idx, general, gear) {
    const P = general.perk, hp = CFG.hp + (P.hp || 0) + (gear.life ? 1 : 0);
    this.run = {
      stage, idx, g: general, P, mode: stage.mode || 'story', hp, hp0: hp, time: stage.sec + (P.time || 0) + (gear.sand ? 15 : 0),
      score: 0, combo: 0, best: 0, comboT: 0, gauge: gear.pill ? 100 : 0, bolt: gear.oil ? CFG.boltTime : 0, musouT: 0, invul: 0,
      done: 0, cuts: 0, hits: 0, state: 'intro', st: 0, q: null, leaving: [], queue: [], bits: [], pops: [], items: [], itemT: rnd(...CFG.itemEvery),
      swing: 1, dir: 1, cut: 0, shake: 0, paused: false, over: false, autoT: 0, hint: idx === 0 && !Save.d.tutorial, boss: false
    };
    this.run.time0 = this.run.time; this.trail = []; this.stroke = null;
    if (this.run.mode === 'boss') this.run.queue = []; else for (let i = 0; i < 6; i++) this.run.queue.push(this.soldier());
    Sound.startBgm(); Sound.taiko(.7); Voice.prepare(general); document.getElementById('hud').hidden = false;
  },
  soldier() {
    const style = pick(this.run.stage.hair);
    return { style, tufts: this.grow(style, this.run.idx + 1 >= CFG.thickFrom ? CFG.thickRate : 0), color: pick(HAIR_COLORS), skin: pick(SKINS), cape: pick(CAPES), brow: rnd(-6, 8), thick: pick([7, 10, 15]), stache: Math.random() < .35 ? INK : null, final: Math.random() * 5 | 0, ...this.pose0() };
  },
  grow(style, rate) { const T = Art.makeHair(style); T.forEach(t => t.hp = Math.random() < rate ? CFG.bossHairHp : 1); return T; },
  pose0() { return { x: 0, y: 0, rot: 0, act: null, actT: 0, nextAct: rnd(1.6, 3), scar: 0, hurtT: 0, say: '', sayT: 0, slide: 1, fin: 0, wob: 0 }; },
  makeBoss() {
    const b = this.run.stage.boss;
    return { boss: b, phase: 1, style: b.hair, tufts: this.grow(b.hair, 1), color: b.color, skin: '#eab48c', cape: '#b197fc', brow: 12, thick: 16, stache: INK, final: pick([0, 2, 4]), ...this.pose0() };
  },
  remaining() { const r = this.run; return r.mode === 'boss' ? 1 : Math.max(0, r.stage.n - r.done + (r.mode === 'story' && !r.bossDown ? 1 : 0)); },
  next() {
    const r = this.run;
    if (r.mode === 'count' ? r.done >= r.stage.n : r.bossDown) return this.finish(true);
    if (r.mode === 'boss' || r.mode === 'story' && r.done >= r.stage.n) { r.q = this.makeBoss(); r.boss = true; this.set('bossin'); r.q.slide = 0; Sound.musou(); return; }
    r.q = r.queue.shift(); r.queue.push(this.soldier()); r.q.say = pick(LINES.enter); r.q.sayT = 1.6; this.set('enter');
  },
  set(s) { this.run.state = s; this.run.st = 0; },
  left() { return this.run.q ? this.run.q.tufts.filter(t => t.alive).length : 0; },

  /* ---------- 輸入 ---------- */
  live() { const r = this.run; return r && !r.paused && !r.over && !r.cut; },
  down(p) { if (!this.live()) return; this.stroke = { sx: p.x, sy: p.y, x: p.x, y: p.y, n: 0, state: this.run.state, hair: new Set(), dead: false }; this.trail = [{ ...p, t: this.t }]; },
  move(p) {
    const s = this.stroke; if (!s || !this.live()) return;
    const d = Math.hypot(p.x - s.x, p.y - s.y); if (d < 3) return;
    this.trail.push({ ...p, t: this.t }); if (!s.sw && Math.hypot(p.x - s.sx, p.y - s.sy) > 40) { s.sw = 1; Sound.swish(); Voice.say(this.run.g, "attack"); this.swing(Math.sign(p.x - s.sx) || 1); }
    const n = Math.ceil(d / 7);
    for (let i = 1; i <= n; i++) this.probe(lerp(s.x, p.x, i / n), lerp(s.y, p.y, i / n), CFG.bladeRadius + (this.run.P.blade || 0), s);
    s.x = p.x; s.y = p.y;
    const r = this.run;
    // 剪完後需「重新下手」橫劃才算推，避免誤觸
    if (r.state === 'done' && s.state === 'done' && Math.abs(p.x - s.sx) > 80 && Math.abs(p.x - s.sx) > Math.abs(p.y - s.sy)) this.push(Math.sign(p.x - s.sx));
  },
  up() { const s = this.stroke; this.stroke = null; if (s && s.n >= 5 && this.run) { Voice.say(this.run.g, "heavy"); this.pop(s.n + '斬!', clamp(s.x, 90, 450), clamp(s.y - 50, 220 + OY, 700 + OY), 54, '#ffd91f'); this.run.score += s.n * 50; } },
  swing(d) { const r = this.run; if (r) { r.swing = 0; r.dir = d; } },

  headAt(q) { const s = q.boss ? 1.1 : 1; return { x: W / 2 + q.x + (1 - q.slide) * 420, y: 592 + OY + q.y, rot: q.rot, s }; },
  toHead(q, x, y) { const h = this.headAt(q), dx = (x - h.x) / h.s, dy = (y - h.y) / h.s, c = Math.cos(-h.rot), s = Math.sin(-h.rot); return { x: dx * c - dy * s, y: dx * s + dy * c }; },
  toWorld(q, x, y) { const h = this.headAt(q), c = Math.cos(h.rot), s = Math.sin(h.rot); return { x: h.x + (x * c - y * s) * h.s, y: h.y + (x * s + y * c) * h.s }; },
  safe() { const r = this.run; return r.bolt > 0 || r.musouT > 0 || r.invul > 0; },

  probe(x, y, rad, s) {
    const r = this.run, q = r.q;
    for (const it of r.items) if (!it.gone && Math.hypot(x - it.x, y - it.y) < 36 + rad * .4) this.useItem(it);
    if (!q || r.state !== 'cut' || s.dead) return;
    const l = this.toHead(q, x, y), R = r.musouT > 0 ? 60 : rad;
    if (q.hand && !this.safe() && Math.hypot(l.x - q.hand.x, l.y - q.hand.y) < q.hand.r) return this.hurt(x, y, s);
    let onHair = false;
    for (const t of q.tufts) {
      const d = Math.hypot(l.x - t.x, l.y - t.y);
      if (t.alive) { if (d < t.r * .85 + R) { if (!s.hair.has(t)) { s.hair.add(t); t.hp = (t.hp || 1) - (r.musouT ? 2 : 1); if (t.hp > 0) this.nick(q, t); else this.cutTuft(q, t, s); } onHair = true; if (r.state !== 'cut') return; } }
      else if (s.hair.has(t) && d < t.r + R) onHair = true;    // 這一刀剛剪掉的位置仍受頭髮保護
    }
    if (!onHair && !this.safe() && ((l.x - FACE.x) / FACE.rx) ** 2 + ((l.y - FACE.y) / FACE.ry) ** 2 < 1) this.hurt(x, y, s);
  },
  nick(q, t) { // 粗髮第一刀: 變短但還沒斷
    const r = this.run, w = this.toWorld(q, t.x, t.y); t.r *= .74; r.comboT = CFG.comboWindow + (r.P.combo || 0); r.score += 30; Sound.cut(0);
    for (let i = 0; i < 5; i++) r.bits.push({ x: w.x, y: w.y, color: q.color, vx: rnd(-240, 240), vy: rnd(-300, 60), rot: rnd(0, 6), vr: rnd(-9, 9), life: .6 });
  },
  cutTuft(q, t, s) {
    const r = this.run; t.alive = false; r.cuts++; r.combo++; r.best = Math.max(r.best, r.combo); r.comboT = CFG.comboWindow + (r.P.combo || 0); if (s) s.n++;
    r.score += CFG.scorePerTuft * (1 + Math.min(4, Math.floor(r.combo / 15)));
    if (!r.musouT) { const g = r.gauge; r.gauge = Math.min(100, g + CFG.gaugePerCut * (r.P.gauge || 1)); if (g < 100 && r.gauge >= 100) { this.pop('無雙 OK!', 150, H - 160, 34, '#ff7ab0'); Sound.item(); } }
    const w = this.toWorld(q, t.x, t.y), dx = this.stroke ? Math.sign(w.x - W / 2) : rnd(-1, 1);
    r.bits.push({ tuft: { ...t, x: 0, y: 0 }, color: q.color, x: w.x, y: w.y, vx: dx * rnd(80, 260), vy: rnd(-420, -200), rot: 0, vr: rnd(-7, 7), life: 1.3 });
    for (let i = 0; i < (eco() ? 2 : 4); i++) r.bits.push({ x: w.x, y: w.y, color: q.color, vx: rnd(-240, 240), vy: rnd(-300, 60), rot: rnd(0, 6), vr: rnd(-9, 9), life: .7 });
    Sound.cut(r.combo); if (Math.random() < .22) this.pop(pick(['ザクッ', 'シャキン', '喀嚓!', '唰!']), w.x + rnd(-30, 30), w.y - 30, 32, '#fff');
    if (this.left() === 0) this.shorn(q);
  },
  shorn(q) {
    const r = this.run;
    if (q.boss && q.phase < q.boss.phases) {
      q.phase++; q.regrow = .7; r.score += 1000; q.say = pick(LINES.boss); q.sayT = 1.5; q.act = null; this.set('regrow'); this.pop('一層剃光!', W / 2, 400 + OY, 46, '#ffd91f'); if (!calm) r.shake = .3; Sound.boom(); return;
    }
    q.fin = .01; q.act = null; q.say = pick(LINES.happy); q.sayT = 9; r.gain = q.scar ? 0 : CFG.perfectBonus; r.score += r.gain;
    if (q.boss) { r.score += 5000; if (!calm) r.shake = .5; Sound.boom(); }
    this.set('done'); this.pop(q.scar ? 'OK!' : 'PERFECT!', W / 2, 372 + OY, q.scar ? 80 : 62, q.scar ? '#5ce1ff' : '#ffd91f'); Sound.ok();
  },
  push(d) {
    const r = this.run; if (!r || r.paused || r.cut || r.state !== 'done') return;
    const q = r.q; q.out = d; q.outT = 0; r.leaving.push(q); r.q = null; r.score += CFG.pushBonus; r.gauge = Math.min(100, r.gauge + (r.musouT ? 0 : 3));
    if (q.boss) r.bossDown = true; else r.done++;
    this.pop('NEXT!', W / 2 + d * 90, 470 + OY, 58, '#ff7ab0'); Sound.push(); this.swing(d); this.stroke = null;
    if (r.hint) { r.hint = false; Save.d.tutorial = true; Save.write(); }
    this.next();
  },
  hurt(x, y, s) {
    const r = this.run, q = r.q; if (s) s.dead = true;
    r.hp--; r.hits++; r.combo = 0; r.invul = CFG.hurtInvul; r.score = Math.max(0, r.score - CFG.hurtPenalty); if (!calm) r.shake = .35;
    q.hurtT = 1.1; q.scar++; q.act = null; q.nextAct = 1.6; q.say = pick(LINES.hurt); q.sayT = 1.2; this.pop('DANGER!', W / 2, 446 + OY, 48, '#ff3b30', true); Sound.hurt();
    if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
    if (r.hp <= 0) this.finish(false, 'hp');
  },
  useItem(it) {
    const r = this.run; it.gone = true; let k = it.k; if (k === 'box') k = pick(['bomb', 'clock', 'bolt', 'heart']);
    this.pop(ITEMS[k].text, clamp(it.x, 110, 430), it.y, 46, k === 'bomb' ? '#ff3b30' : '#8dff9a', k === 'bomb');
    if (k === 'bomb') { if (this.safe()) { r.score += 300; } else { r.hp--; r.hits++; r.combo = 0; r.invul = CFG.hurtInvul; } if (!calm) r.shake = .5; Sound.boom(); for (let i = 0; i < (eco() ? 8 : 16); i++) r.bits.push({ x: it.x, y: it.y, color: pick(['#ffc51f', '#ff6b4a', '#3a3357']), vx: rnd(-420, 420), vy: rnd(-420, 200), rot: 0, vr: 6, life: .7, big: 1 }); if (r.hp <= 0) this.finish(false, 'hp'); return; }
    if (k === 'clock') r.time += 8; if (k === 'bolt') r.bolt = CFG.boltTime; if (k === 'heart') r.hp = Math.min(CFG.hpMax, r.hp + 1); Sound.item();
  },
  musou() { const r = this.run; if (!this.live() || r.gauge < 100 || r.musouT || !['cut', 'done', 'enter'].includes(r.state)) return; r.cut = 1.35; r.combo += 0; this.stroke = null; Sound.musou(); Voice.say(r.g, "musou"); },
  finish(win, why) {
    const r = this.run; if (r.over) return; r.over = true; r.win = win; r.why = why; r.endT = 0; this.stroke = null; Sound.stopBgm();
    if (win) { r.score += Math.ceil(r.time) * 50; Sound.win(); } else Sound.lose();
    this.pop(win ? '天下一剃!' : why === 'hp' ? '信譽掃地…' : '時間到!', W / 2, 420 + OY, 66, win ? '#ffd91f' : '#9ad0ff', false, 2);
  },
  pop(s, x, y, size, fill, burst, life = .85) { if (this.run) this.run.pops.push({ s, x, y, size, fill, burst, life, L: life, rot: rnd(-.16, .16) }); },

  /* ---------- 更新 ---------- */
  update(dt) {
    const r = this.run; r.swing = Math.min(1, r.swing + dt * 4.5); r.shake = Math.max(0, r.shake - dt);
    r.bits = r.bits.filter(b => (b.life -= dt) > 0); r.bits.forEach(b => { b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; });
    r.pops = r.pops.filter(p => (p.life -= dt) > 0); r.leaving = r.leaving.filter(q => (q.outT += dt) < .7);
    if (r.over) { r.endT += dt; if (r.endT > 1.9 && !r.shown) { r.shown = true; UI.result(r); } return; }
    if (r.cut) { r.cut = Math.max(0, r.cut - dt); if (!r.cut) { r.musouT = CFG.musouTime; } return; }
    r.st += dt; r.invul = Math.max(0, r.invul - dt); r.bolt = Math.max(0, r.bolt - dt);
    const q = r.q;
    if (r.state === 'intro') { if (r.st > 1.5) this.next(); return; }
    if (r.state === 'bossin') { q.slide = clamp((r.st - .9) * 2.5, 0, 1); if (r.st > 1.8) this.set('cut'); return; }
    r.time -= dt; if (r.time <= 0) { r.time = 0; return this.finish(false, 'time'); }
    if (r.combo && (r.comboT -= dt) <= 0) r.combo = 0;
    if (r.state === 'enter') { q.slide = 1 - (1 - clamp(r.st / .3, 0, 1)) ** 3; if (r.st > .3) { q.slide = 1; this.set('cut'); } }
    if (r.state === 'regrow') { if (r.st > .45 && this.left() === 0) { q.tufts = this.grow(q.boss.hair, 1); q.color = pick(HAIR_COLORS.slice(2).filter(k => k !== q.color)); } q.tufts.forEach(t => t.pop = clamp((r.st - .45) * 3, 0, 1)); if (r.st > .85) { q.tufts.forEach(t => t.pop = 1); this.set('cut'); } }
    this.behave(q, dt);
    if (r.musouT) {
      r.musouT = Math.max(0, r.musouT - dt); r.gauge = 100 * r.musouT / CFG.musouTime;
      if ((r.autoT -= dt) <= 0) {
        r.autoT = .13; const a = rnd(0, Math.PI), h = r.q ? this.headAt(r.q) : { x: 270, y: 560 + OY }, ox = rnd(-70, 70), oy = rnd(-190, 60), A = { x: h.x + ox - Math.cos(a) * 230, y: h.y + oy - Math.sin(a) * 230 }, B = { x: h.x + ox + Math.cos(a) * 230, y: h.y + oy + Math.sin(a) * 230 };
        r.slashes = (r.slashes || []).concat({ A, B, life: .22 }); this.swing(Math.random() < .5 ? -1 : 1); Voice.say(r.g, "attack", .34); const s = { hair: new Set(), n: 0 }; for (let i = 0; i <= 24; i++) this.probe(lerp(A.x, B.x, i / 24), lerp(A.y, B.y, i / 24), 30, s);
      }
      if (r.state === 'done' && r.st > .28) this.push(Math.random() < .5 ? -1 : 1);
    }
    if (r.over) return;
    r.slashes = (r.slashes || []).filter(s => (s.life -= dt) > 0);
    if ((r.itemT -= dt) <= 0 && r.state !== 'regrow') { r.itemT = rnd(...CFG.itemEvery); if (!r.hint) this.spawnItem(); }
    r.items.forEach(i => { i.x += i.vx * dt; i.a += dt; i.y = i.y0 + Math.sin(i.a * 2.6) * 46; }); r.items = r.items.filter(i => !i.gone && i.x > -60 && i.x < W + 60);
  },
  spawnItem() { let n = Math.random() * 100, k = 'bomb'; for (const [id, v] of Object.entries(ITEMS)) { if ((n -= v.w) < 0) { k = id; break; } } const d = Math.random() < .5 ? 1 : -1; this.run.items.push({ k, x: d > 0 ? -40 : W + 40, vx: d * rnd(95, 140), y0: rnd(400, 520) + OY, y: 0, a: rnd(0, 6) }); },
  behave(q, dt) { // 士兵搗亂: 晃頭 / 睡著後仰 / 抓癢
    if (!q) return; const r = this.run, st = r.stage; q.sayT -= dt; q.hurtT = Math.max(0, q.hurtT - dt); if (q.fin) q.fin = Math.min(1, q.fin + dt * 5);
    let tx = 0, ty = 0, tr = 0; q.hand = null;
    if (r.state === 'cut') {
      if (!q.act && (q.nextAct -= dt) <= 0 && !r.hint && !r.musouT) { q.act = pick(['sway', 'sleep', 'scratch']); q.actT = 0; q.side = Math.random() < .5 ? -1 : 1; q.dur = { sway: 3, sleep: 2.6, scratch: 2.2 }[q.act]; }
      if (q.act) {
        q.actT += dt; const T = q.actT - .55; // 前 0.55 秒是預告 (!)
        if (T > 0) {
          if (q.act === 'sway') { tx = Math.sin(T * 3.4 * st.spd) * 62; tr = Math.sin(T * 3.4 * st.spd) * .16; }
          if (q.act === 'sleep') { tr = q.side * .5; tx = q.side * 34; ty = -10 + Math.sin(T * 2.4) * 6; }
          if (q.act === 'scratch') { q.wob = Math.sin(T * 16); q.hand = { x: q.side * (66 + q.wob * 10), y: -98 + q.wob * 6, r: 38 }; }
          if (T > q.dur) { q.act = null; q.nextAct = st.act * rnd(.7, 1.3) * (q.boss ? .6 : 1); }
        }
      }
    }
    const k = 1 - Math.exp(-dt * 11); q.x = lerp(q.x, tx, k); q.y = lerp(q.y, ty, k); q.rot = lerp(q.rot, tr, k);
  },

  /* ---------- 繪製 ---------- */
  frame(dt) {
    const c = this.c, r = this.run; if (!(r && r.paused)) this.t += dt;
    if (r && !r.paused) this.update(dt);
    c.setTransform(this.k, 0, 0, this.k, 0, 0); c.save();
    if (r) { if (r.shake) c.translate(rnd(-9, 9) * r.shake * 2, rnd(-9, 9) * r.shake * 2); this.drawRun(c, r); } else this.drawTitle(c);
    c.restore();
  },
  drawTitle(c) {
    this.background(0); const t = this.t, g = GENERALS.find(x => x.id === Save.d.general) || GENERALS[0], q = this.demo || (this.demo = { tufts: Art.makeHair('bigafro'), color: '#e0572f', skin: '#ffd9b8', cape: '#74c0fc' });
    Art.rays(c, W / 2, OY + 560, 900, 14, 'rgba(255,255,255,.2)', calm ? 0 : t * .12);
    c.save(); c.translate(W / 2 - 20, OY + 424); c.scale(.9, .9); const cyc = (t % 2.2) / .5; Art.drawGeneral(c, g, { t, swing: calm ? 1 : Math.min(1, cyc), dir: 1, expr: 'angry' }); c.restore();
    c.save(); c.translate(W / 2 + Math.sin(t * 9) * 3, OY + 694); c.scale(.76, .76); Art.drawBody(c, q); Art.drawHair(c, q.tufts, q.color, false); Art.drawHead(c, { skin: q.skin, expr: 'scared', t, lookX: .7, lookY: -.7 }); Art.drawHair(c, q.tufts, q.color, true); c.restore();
    c.save(); c.translate(W / 2, OY + 176); c.rotate(-.06);
    c.beginPath(); c.moveTo(-262, -70); c.lineTo(230, -104); c.lineTo(262, 74); c.lineTo(-222, 100); c.closePath(); Art.ink(c, '#e8392f', 9);
    [['亂', -178, 4, 118], ['剪', -60, -10, 124], ['無', 62, 2, 118], ['雙', 180, -10, 126]].forEach(([s, x, y, z], i) => Art.text(c, s, x, y, z, { fill: i < 2 ? '#fff' : '#ffd91f', lw: 20, rot: [-.05, .04, -.03, .05][i] }));
    c.globalAlpha = .95; c.beginPath(); c.moveTo(-270, 62); c.quadraticCurveTo(0, 8, 276, -72); c.quadraticCurveTo(10, 26, -270, 62); c.fillStyle = '#ff2f7d'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); if (Lang.i === 2) Art.text(c, "SLASH CUT", -40, 104, 42); c.restore();
  },
  drawQ(c, q, o = {}) {
    const r = this.run, h = this.headAt(q), t = this.t; c.save();
    if (q.out) { const k = q.outT / .7; c.translate(q.out * k * k * 900 + q.out * k * 120, -Math.sin(k * 3) * 60); c.translate(h.x, h.y); c.rotate(q.out * k * 1.2); c.translate(-h.x, -h.y); }
    c.save(); c.translate(W / 2 + (1 - q.slide) * 420, 592 + OY); c.scale(h.s, h.s); Art.drawBody(c, q); c.restore();
    c.save(); c.translate(h.x, h.y); c.rotate(h.rot); c.scale(h.s, h.s);
    const s = this.stroke, near = s && r.state === 'cut' && (() => { const l = this.toHead(q, s.x, s.y); return ((l.x) / 150) ** 2 + ((l.y - 20) / 130) ** 2 < 1 ? { x: clamp(l.x / 80, -1, 1), y: clamp(l.y / 80, -1, 1) } : null; })();
    let e = 'normal'; if (q.boss) e = 'angry'; if (q.act === 'sleep' && q.actT > .55) e = 'sleep'; else if (near) e = 'scared'; if (q.fin) e = 'happy'; if (q.hurtT > 0) e = 'hurt';
    Art.drawHair(c, q.tufts, q.color, false);
    Art.drawHead(c, { skin: q.skin, expr: e, t, brow: q.brow, thick: q.thick, stache: q.stache, scar: q.scar, stubble: q.color, lookX: near ? near.x : 0, lookY: near ? near.y : 0 });
    Art.drawHair(c, q.tufts, q.color, true);
    if (q.fin) { const k = q.fin, z = k < 1 ? k * 1.35 : 1 + Math.sin(t * 5) * .03; Art.finalHair(c, q.final, q.color, z); }
    if (q.hand) Art.drawHand(c, q.side, q.wob, q.skin);
    c.restore();
    if (q.act && q.actT < .55 && r.state === 'cut') { Art.text(c, '!', h.x + 128, h.y - 104, 74, { fill: '#ff3b30', scale: 1 + Math.sin(t * 26) * .12, lw: 14, stroke: '#fff', out: INK }); }
    if (e === 'sleep') for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; c.globalAlpha = 1 - k; Art.text(c, 'Z', h.x + 96 + k * 60, h.y - 100 - k * 110, 24 + k * 24, { fill: '#9ad0ff' }); c.globalAlpha = 1; }
    if (q.sayT > 0 && q.say && !q.out) Art.bubble(c, q.say, 408, 716 + OY, { burst: q.hurtT > 0, color: q.hurtT > 0 ? '#c5183d' : INK, scale: 1 });
    c.restore();
  },
  drawRun(c, r) {
    const t = this.t, st = r.stage; this.background(r.idx < 0 ? 2 : r.idx);
    if (r.boss && !r.over) { c.fillStyle = 'rgba(70,10,90,.32)'; c.fillRect(0, 0, W, H); Art.rays(c, W / 2, OY + 560, 900, 18, 'rgba(255,60,120,.16)', calm ? 0 : t * .3); }
    c.save(); c.translate(W / 2 - r.dir * 14, 262 + OY); c.scale(.72, .72); Art.drawGeneral(c, r.g, { t, swing: r.swing, dir: r.dir, expr: r.over ? (r.win ? 'happy' : 'scared') : r.musouT ? 'angry' : r.invul ? 'scared' : 'cool' }); c.restore();
    if (r.q) this.drawQ(c, r.q); r.leaving.forEach(q => this.drawQ(c, q));
    r.bits.forEach(b => { c.save(); c.globalAlpha = Math.min(1, b.life * 3); c.translate(b.x, b.y); c.rotate(b.rot); if (b.tuft) { Art.tuftPath(c, b.tuft, b.tuft.r * .85); Art.ink(c, b.color, 6); } else { c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -8, 10, 2); c.strokeStyle = b.color; c.lineWidth = b.big ? 14 : 5; c.lineCap = 'round'; c.stroke(); } c.restore(); });
    r.items.forEach(i => { c.save(); c.translate(i.x, i.y); Art.ell(c, 0, 0, 46, 46); c.fillStyle = i.k === 'bomb' ? 'rgba(255,59,48,.35)' : 'rgba(255,255,255,.6)'; c.fill(); c.rotate(Math.sin(i.a * 4) * .15); Art.drawItem(c, i.k, t); c.restore(); });
    (r.slashes || []).forEach(s => this.crescent(c, [s.A, { x: (s.A.x + s.B.x) / 2 + 26, y: (s.A.y + s.B.y) / 2 - 26 }, s.B], s.life / .22, '#ff2f7d'));
    // 刀光
    this.trail = this.trail.filter(p => t - p.t < .17); if (this.trail.length > 1) this.crescent(c, this.trail, 1, r.bolt || r.musouT ? '#ffd91f' : '#ff2f7d');
    if (r.q) this.hairBar(c, r);
    if (r.state === 'done' && r.q && !r.hint && r.st > .5) { const k = Math.sin(t * 7) * 12;[-1, 1].forEach(s => { c.save(); c.translate(W / 2 + s * (205 + k), 560 + OY); c.scale(s, 1); Art.poly(c, [[-26, -17], [6, -17], [6, -40], [46, 0], [6, 40], [6, 17], [-26, 17]]); Art.ink(c, '#ffd91f', 7); c.restore(); }); Art.text(c, '推!', W / 2, 366 + OY, 62, { fill: '#fff' }); }
    r.pops.forEach(p => { const k = 1 - p.life / p.L, z = k < .16 ? 1.7 - k / .16 * .7 : 1; c.globalAlpha = Math.min(1, p.life * 4); if (p.burst) Art.bubble(c, p.s, p.x, p.y, { burst: 1, size: p.size * .7, scale: z, color: '#c5183d' }); else Art.text(c, p.s, p.x, p.y - k * 26, p.size, { fill: p.fill, rot: p.rot, scale: z }); c.globalAlpha = 1; });
    this.drawHud(c, r); if (r.hint) this.drawHint(c, r);
    if (r.state === 'intro') this.banner(c, r.idx < 0 ? '挑戰任務' : '第 ' + (r.idx + 1) + ' 關', st.name, '#2b3a8c', r.st / 1.5);
    if (r.state === 'bossin') this.banner(c, 'BOSS 上門', r.q.boss.name, '#c5183d', r.st / 1.8);
    if (r.cut) this.cutin(c, r);
  },
  crescent(c, P, a, col) {
    const n = P.length, L = [], R = []; for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], d = Math.hypot(q.x - p.x, q.y - p.y) || 1, w = Math.sin((i / (n - 1)) ** 1.6 * Math.PI * .92) * 15 * a + 1; L.push([P[i].x - (q.y - p.y) / d * w, P[i].y + (q.x - p.x) / d * w]); R.unshift([P[i].x + (q.y - p.y) / d * w, P[i].y - (q.x - p.x) / d * w]); }
    c.globalAlpha = a; Art.poly(c, L.concat(R)); c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = 15; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1;
  },
  hairBar(c, r) {
    const q = r.q; if (q.slide < 1) return; const x = 180, y = 790 + OY, w = 180, k = q.tufts.length && r.state !== 'regrow' ? this.left() / q.tufts.length : r.state === 'done' ? 0 : 1;
    c.beginPath(); c.roundRect(x, y, w, 24, 12); Art.ink(c, '#fff', 7); if (k > 0) { c.beginPath(); c.roundRect(x, y, Math.max(24, w * k), 24, 12); c.fillStyle = q.boss ? '#b14cff' : '#ffc51f'; c.fill(); } c.beginPath(); c.roundRect(x, y, w, 24, 12); Art.ink(c, null, 6);
    Art.text(c, '髮量', x - 34, y + 12, 24);
    if (q.boss) for (let i = 0; i < q.boss.phases; i++) { Art.ell(c, x + w + 24 + i * 24, y + 12, 9, 9); Art.ink(c, i < q.phase - (r.state === 'done' ? 0 : 1) ? '#fff' : '#b14cff', 5); }
  },
  drawHint(c, r) {
    const k = (this.t * .8) % 1; if (!r.q || r.state === 'enter') return; const done = r.state === 'done';
    const x = done ? lerp(400, 150, k) : lerp(150, 390, k), y = (done ? 640 : 500 - Math.sin(k * 3) * 60) + OY;
    c.save(); c.beginPath(); c.roundRect(112, H - 124, 412, 62, 20); Art.ink(c, '#2b3a8c', 6); Art.text(c, done ? '往左或往右劃，把客人推走！' : '劃掉頭髮，別碰到臉！', 318, H - 92, done ? 27 : 30, { lw: 0 });
    if (!done) { c.setLineDash([12, 12]); Art.ell(c, W / 2, 592 + 32 + OY, FACE.rx + 6, FACE.ry + 6); c.strokeStyle = '#ff3b30'; c.lineWidth = 6; c.stroke(); c.setLineDash([]); }
    c.globalAlpha = Math.sin(k * Math.PI); Art.ell(c, x, y, 26, 26); c.fillStyle = 'rgba(255,47,125,.6)'; c.fill(); c.translate(x, y); c.rotate(-.35); c.beginPath(); c.roundRect(-13, -8, 26, 74, 13); Art.ink(c, '#fff', 6); c.beginPath(); c.roundRect(-26, 44, 62, 56, 20); Art.ink(c, '#fff', 6); c.restore();
  },
  drawHud(c, r) {
    // 上方: 積分 / 時間 / 生命
    Art.text(c, 'SCORE', 18, 24, 20, { align: 'left', fill: '#ffd91f' }); Art.text(c, r.score.toLocaleString('en-US'), 18, 56, 34, { align: 'left' });
    Art.text(c, r.mode === 'count' ? `完成 ${r.done}/${r.stage.n}` : r.mode === 'boss' ? '限時魔王' : `剩餘 ${this.remaining()} 人`, 18, 96, 26, { align: 'left', fill: '#ffb3c6' });
    const low = r.time < 10 && !r.over; c.save(); c.translate(W / 2, 56); c.rotate(-.05); c.beginPath(); c.roundRect(-54, -40, 108, 80, 22); Art.ink(c, low ? '#ff3b30' : '#fff', 7); Art.text(c, Math.ceil(r.time) + '', 0, -4, 46, { lw: 0, fill: low ? '#fff' : INK, scale: low ? 1 + Math.sin(this.t * 12) * .08 : 1 }); Art.text(c, 'SEC', 0, 27, 16, { lw: 0, fill: low ? '#fff' : INK }); c.restore();
    const n = Math.max(r.hp0, r.hp); c.beginPath(); c.roundRect(528 - n * 30 - 12, 10, n * 30 + 12, 50, 16); Art.ink(c, "#2b3a8c", 6); for (let i = 0; i < n; i++) Art.scissorIcon(c, 504 - i * 30, 40, .21, i < r.hp);
    if (r.combo >= 3) { const z = 1 + Math.max(0, r.comboT - (CFG.comboWindow + (r.P.combo || 0)) + .12) * 2; c.save(); c.translate(92, 236 + OY); c.rotate(-.12); c.scale(z, z); Art.text(c, r.combo + '', -8, 0, 68, { fill: r.combo >= 30 ? '#ff7ab0' : '#5ce1ff' }); Art.text(c, 'COMBO', 0, 48, 24, { fill: '#ffd91f' }); c.restore(); }
    if (r.bolt) { Art.text(c, '無敵 ' + r.bolt.toFixed(1), 440, 226 + OY, 32, { fill: '#ffd91f' }); }
    // 下方: 無雙 / 來客
    const y = H - 92, full = r.gauge >= 100, x = 104, w = 414;
    c.beginPath(); c.rect(-10, H - 50, W + 20, 70); Art.ink(c, '#2b3a8c', 6);
    c.beginPath(); c.roundRect(x - 20, y - 14, w + 20, 32, 14); Art.ink(c, '#fff', 7); c.save(); c.beginPath(); c.roundRect(x - 20, y - 14, w + 20, 32, 14); c.clip(); c.fillStyle = full ? (Math.sin(this.t * 14) > 0 ? '#ffd91f' : '#ff2f7d') : '#ff2f7d'; c.fillRect(x - 20, y - 14, (w + 20) * r.gauge / 100, 32); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x - 20, y - 10, w + 20, 8); c.restore(); c.beginPath(); c.roundRect(x - 20, y - 14, w + 20, 32, 14); Art.ink(c, null, 7);
    if (full && !r.musouT) Art.text(c, '點左邊發動無雙!', 316, y + 2, 26);
    Art.text(c, '來客', 122, H - 23, 24, { align: 'left', fill: '#ffd91f', lw: 0 });
    if (r.mode !== 'boss') { const m = r.mode === 'count' ? 6 : clamp(r.stage.n - r.done - 1, 0, 6); for (let i = 0; i < m; i++) Art.miniFace(c, 212 + i * 52, H - 20, .16, r.queue[i]); if (r.mode === 'story' && !r.boss && m < 6) Art.text(c, 'BOSS', 226 + m * 52 + 14, H - 23, 24, { fill: '#ff7ab0', lw: 0 }); }
    if (r.boss) Art.text(c, "BOSS " + r.stage.boss.name, 188, H - 23, 24, { align: "left", fill: "#ff7ab0", lw: 0 });
    const b = document.getElementById('musou'); if (b.classList.contains('ready') !== full) { b.classList.toggle('ready', full); b.disabled = !full; }
  },
  banner(c, a, b, col, k) { // 斜切字幕
    const x = k < .15 ? (1 - k / .15) * 600 : k > .85 ? -(k - .85) / .15 * 600 : 0; c.save(); c.translate(W / 2, 450 + OY); c.rotate(-.1); Art.poly(c, [[-400, -88], [400, -88], [400, 88], [-400, 88]]); c.globalAlpha = Math.min(1, k * 8, (1 - k) * 8); Art.ink(c, col, 9); Art.halftone(c, -400, -84, 800, 168, 'rgba(255,255,255,.16)'); Art.text(c, a, x, -48, 32, { fill: '#ffd91f' }); Art.text(c, b, -x, 22, 86); c.restore();
  },
  cutin(c, r) { // 無雙特寫
    const k = 1 - r.cut / 1.35, n = NATIONS[r.g.nation]; c.fillStyle = 'rgba(29,20,51,.72)'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.moveTo(-10, 300 + OY); c.lineTo(550, 210 + OY); c.lineTo(550, 640 + OY); c.lineTo(-10, 730 + OY); c.closePath(); Art.ink(c, n.color, 12); c.clip();
    Art.rays(c, 330, 440 + OY, 900, 26, 'rgba(255,255,255,.28)', calm ? 0 : this.t * 2); const x = lerp(700, 340, Math.min(1, k * 5) ** .5) - k * 26; c.translate(x, 470 + OY); c.scale(1.55, 1.55); Art.drawGeneral(c, r.g, { t: this.t, expr: 'angry', swing: 1, dir: -1 }); c.restore();
    '無雙亂剪'.split('').forEach((s, i) => { if (k > .12 + i * .09) Art.text(c, s, 76 + (i % 2) * 16, 285 + OY + i * 112, 104, { fill: i < 2 ? '#ffd91f' : '#fff', lw: 20, rot: i % 2 ? .08 : -.08 }); }); Art.bubble(c, r.g.cry, 300, 770 + OY, { size: 30 });
  }
};
