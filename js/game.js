/* 核心玩法 (畫面與命中判定在 scene3d.js)：剪 → 修剪完成 → 推 → 下一位 → BOSS → 結算 */
const W = 540;
let H = 960, OY = 0;
const SEAT = { y: 525, s: .84, boss: 34 };                      // 客人頭部的畫面高度與大小：坐在理髮椅上，椅子、踏板、地板都看得到
const HERO = { y: 228, z: -185 };                        // 武將頭部的畫面高度與前後位置：站在客人後方的站台上
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const HAIR_COLORS = ['#2b2440', '#6b3a2a', '#e0572f', '#2f6fe0', '#7b2cbf', '#d6336c', '#1f8a70'];
const SKINS = ['#ffd9b8', '#f3c39a', '#e0a577', '#c98a5e'], CAPES = ['#ff8fab', '#74c0fc', '#8ce99a', '#ffd43b'];
const PALS = [['#ffc94d', '#ffda7d', '#ff6b4a', '#2b3a8c'], ['#6ecbf5', '#93daf8', '#fff3b8', '#c5283d'], ['#ff9a8b', '#ffb3a3', '#fff0c2', '#5a2a82'], ['#8fd694', '#a9e2ab', '#ffe066', '#1a4299']];
const FACE = { x: 0, y: 32, rx: 76, ry: 60 };            // 臉部危險區 (頭部座標)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const Game = {
  cv: null, c: null, run: null, t: 0, trail: [],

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
    let last = performance.now(), due = last, was = false, touched = last; ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(n => addEventListener(n, () => touched = performance.now(), { capture: true, passive: true }));
    const loop = now => { // 最高 60fps (120Hz 螢幕也一樣)、省電 30fps、效能模式不降 fps；標題、結算等畫面 10 秒沒人碰就降到 30fps；暫停或被選單蓋住時每秒只更新 4 次
      requestAnimationFrame(loop); if (Portrait.blocked || Opening.crawling) return; const m = document.getElementById("menu"), still = !!(this.run && this.run.paused || !m.hidden && !/title|veil/.test(m.className)); this.lazy = !still && (!this.run || this.run.shown) && !(typeof Movie !== 'undefined' && Movie.on) && !(typeof Drama !== 'undefined' && Drama.on) && now - touched > 10000; const gap = still ? 250 : this.lazy || eco() || G3.low > 2 && !perf() ? 1000 / 30 : 1000 / 60;
      if (was && !still) due = now; was = still; if (now < due - 2) return; due = Math.max(due + gap, now + gap * .5);
      const dt = Math.min(gap > 20 ? .05 : .04, (now - last) / 1000); last = now; this.frame(dt);
    };
    requestAnimationFrame(loop);
  },
  resize() {
    const vw = innerWidth, vh = document.documentElement.clientHeight || innerHeight;
    H = Math.round(clamp(W * vh / vw, 960, 1170)); OY = (H - 960) / 2;
    const s = Math.min(vw / W, vh / H), st = document.getElementById('stage');
    st.style.width = W + 'px'; st.style.height = H + 'px'; st.style.transform = `translate(-50%,-50%) scale(${s})`;
    this.k = Math.min(lite() ? 1.25 : TOUCH ? 1.75 : 2, Math.max(1, s * (devicePixelRatio || 1))); this.cv.width = W * this.k; this.cv.height = H * this.k;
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
    const style = pick(this.run.stage.hair), n = this.run.made = (this.run.made || 0) + 1;
    return this.order({ style, tufts: this.grow(style, this.run.idx + 1 >= CFG.thickFrom && !this.run.P.heavy ? CFG.thickRate : 0), color: pick(HAIR_COLORS), skin: pick(SKINS), cape: pick(CAPES), brow: rnd(-6, 8), thick: pick([7, 10, 15]), stache: Math.random() < .35 ? INK : null, face: Math.random() * 5 | 0, final: -1, ...this.pose0() }, n);
  },
  order(q, n) { // 配一張訂單；每關第一位固定剃光當暖身，第三位一定有指定髮型
    const T = q.tufts, kept = id => { const K = T.filter(ORDERS[id].keep); return T.filter(t => K.some(k => k === t || Math.hypot(k.x - t.x, k.y - t.y) < k.r * .45 + 16)); }; // 和要留的疊在一起、分不開的也一起留
    const can = (this.run.stage.orders || ORDER_MIX).filter(id => { const k = kept(id).length; return id === 'all' || k && T.length - k >= 3 && (ORDERS[id].from || 0) <= this.run.idx + 1; }); // 只抽這個髮型做得到的訂單
    const id = n === 1 || !can.length ? 'all' : pick(n === 3 && can.some(o => o !== 'all') ? can.filter(o => o !== 'all') : can), keep = kept(id);
    keep.forEach(t => { t.keep = true; t.hp = 1; }); q.goal = keep.map(t => ({ ...t }));
    return Object.assign(q, { order: id, mood: this.moodMax() });
  },
  moodMax() { return CFG.mood + (this.run.P.mood || 0); },
  grow(style, rate) { const T = Art.makeHair(style); const b = style.startsWith('boss_') && this.run && this.run.stage.boss; T.forEach(t => t.hp = Math.random() < rate ? b && b.hp || CFG.bossHairHp : 1); return T; },
  pose0() { return { x: 0, y: 0, rot: 0, act: null, actT: 0, nextAct: rnd(...CFG.firstAct), scar: 0, hurtT: 0, say: '', sayT: 0, slide: 1, fin: 0, wob: 0 }; },
  makeBoss() {
    const b = this.run.stage.boss;
    return { boss: b, phase: 1, style: b.hair, tufts: this.grow(b.hair, this.run.P.heavy ? .5 : 1), color: b.color, skin: '#eab48c', cape: '#b197fc', brow: 12, thick: 16, stache: INK, face: pick([0, 2, 4]), final: -1, ...this.pose0() };
  },
  remaining() { const r = this.run; return r.mode === 'boss' ? 1 : Math.max(0, r.stage.n - r.done + (r.mode === 'story' && !r.bossDown ? 1 : 0)); },
  next() {
    const r = this.run;
    if (r.mode === 'count' ? r.done >= r.stage.n : r.bossDown) return this.finish(true);
    if (r.mode === 'boss' || r.mode === 'story' && r.done >= r.stage.n) { r.q = this.makeBoss(); r.boss = true; this.set('bossin'); r.q.slide = 0; G3.tidy(); return; }
    r.q = r.queue.shift(); r.queue.push(this.soldier()); const o = r.q.order; r.q.say = o === 'all' ? pick(LINES.enter) : ORDERS[o].say; r.q.sayT = o === 'all' ? 1.6 : 2.4; r.teach = o !== 'all' && !Save.d.orderSeen; this.set('enter');
  },
  set(s) { this.run.state = s; this.run.st = 0; },
  left() { return this.run.q ? this.run.q.tufts.filter(t => t.alive && !t.keep).length : 0; },

  /* ---------- 輸入 ---------- */
  live() { const r = this.run; return r && !r.paused && !r.over && !r.cut; },
  down(p) { if (!this.live()) return; this.stroke = { sx: p.x, sy: p.y, x: p.x, y: p.y, state: this.run.state, hair: new Set(), dead: false, ...this.slice0(p) }; this.trail = [{ ...p, t: this.t }]; },
  move(p) {
    const s = this.stroke; if (!s || !this.live()) return;
    const d = Math.hypot(p.x - s.x, p.y - s.y); if (d < 3) return;
    this.trail.push({ ...p, t: this.t }); if (!s.sw && Math.hypot(p.x - s.sx, p.y - s.sy) > 40) { s.sw = 1; Sound.swish(); Voice.say(this.run.g, "attack"); this.swing(Math.sign(p.x - s.sx) || 1); }
    // 急轉彎 = 新的一刀 (來回亂塗不會累積倍率)
    const ax = p.x - s.ax, ay = p.y - s.ay, al = Math.hypot(ax, ay);
    if (al > 26) { const ux = ax / al, uy = ay / al; if (s.ux != null && s.ux * ux + s.uy * uy < -.2) this.endSlice(s, { x: s.x, y: s.y }); s.ux = ux; s.uy = uy; s.ax = p.x; s.ay = p.y; }
    s.len += d; const n = Math.ceil(d / 7);
    for (let i = 1; i <= n; i++) this.probe(lerp(s.x, p.x, i / n), lerp(s.y, p.y, i / n), CFG.bladeRadius + (this.run.P.blade || 0), s);
    s.x = p.x; s.y = p.y;
    const r = this.run;
    // 剪完後需「重新下手」橫劃才算推，避免誤觸
    if (r.state === 'done' && s.state === 'done' && Math.abs(p.x - s.sx) > 80 && Math.abs(p.x - s.sx) > Math.abs(p.y - s.sy)) this.push(Math.sign(p.x - s.sx));
  },
  up() { const s = this.stroke; if (s && this.run) this.endSlice(s); this.stroke = null; },

  /* ---------- 一刀的結算 ---------- */
  slice0(p) { return { n: 0, pts: 0, len: 0, touch: false, t0: this.t, ax: p.x, ay: p.y, ux: null, uy: null, from: this.run.state, who: this.run.q }; },
  multOf(n) { const e = this.run && this.run.P.flow || 0, m = CFG.strokeMult.find(m => n + e >= m[0]); return m ? m[1] : 1; },
  endSlice(s, p = s) {
    const r = this.run, m = this.multOf(s.n);
    if (!s.dead && m > 1) {
      const add = Math.round(s.pts * (m - 1)); r.score += add; r.bestN = Math.max(r.bestN || 0, s.n);
      this.pop(s.n + '斬! ×' + m, clamp(s.x, 130, 410), clamp(s.y - 50, 220 + OY, 700 + OY), 34 + Math.min(18, s.n * 2), m >= 3 ? '#ff7ab0' : '#ffd91f'); if (s.n >= 5) Voice.say(r.g, "heavy");
    } else if (!s.dead && !s.touch && s.len > CFG.strokeMiss && r.combo && !r.musouT && r.state === 'cut' && s.from === 'cut' && s.who === r.q) { if (r.combo >= 3) this.pop('MISS', clamp(s.x, 90, 450), clamp(s.y - 40, 220 + OY, 700 + OY), 40, '#9ad0ff'); r.combo = 0; }
    Object.assign(s, this.slice0(p));
  },
  swing(d) { const r = this.run; if (r) { r.swing = 0; r.dir = d; } },

  headAt(q) { const s = SEAT.s * (q.boss ? 1.1 : 1); return { x: W / 2 + q.x * s + (1 - q.slide) * 420, y: SEAT.y - (q.boss ? SEAT.boss : 0) + OY + q.y * s, rot: q.rot, s }; },
  toWorld(q, x, y) { const h = this.headAt(q), c = Math.cos(h.rot), s = Math.sin(h.rot); return { x: h.x + (x * c - y * s) * h.s, y: h.y + (x * s + y * c) * h.s }; },
  safe() { const r = this.run; return r.bolt > 0 || r.musouT > 0 || r.invul > 0; },

  nick(q, t) { // 粗髮第一刀: 變短但還沒斷
    const r = this.run, w = this.toWorld(q, t.x, t.y); t.r *= .74; r.comboT = CFG.comboWindow + (r.P.combo || 0); r.score += 30; Sound.cut(0);
    for (let i = 0; i < 5; i++) r.bits.push({ x: w.x, y: w.y, color: q.color, vx: rnd(-240, 240), vy: rnd(-300, 60), rot: rnd(0, 6), vr: rnd(-9, 9), life: .6 });
  },
  wrong(q, t, s) { // 剪到訂單要留的頭髮
    const r = this.run, w = this.toWorld(q, t.x, t.y); t.alive = false; s.n = s.pts = 0; r.combo = 0; q.mood--; q.say = pick(LINES.wrong); q.sayT = 1.3; Sound.hurt();
    for (let i = 0; i < 4; i++) r.bits.push({ x: w.x, y: w.y, color: q.color, vx: rnd(-240, 240), vy: rnd(-300, 60), rot: rnd(0, 6), vr: rnd(-9, 9), life: .7 });
    if (q.mood > 0) return this.pop('剪錯了!', W / 2, 400 + OY, 50, '#ff9f43');
    q.angry = true; q.fin = .01; q.act = null; q.hurtT = .9; q.say = '我要客訴！'; q.sayT = 9; s.dead = true; r.hp--; r.hits++; r.gain = 0; r.invul = CFG.hurtInvul + (r.P.guard || 0); if (!calm) r.shake = .35;
    this.set('done'); this.pop('客訴!', W / 2, 400 + OY, 66, '#ff3b30', true); if (r.hp <= 0) this.finish(false, 'hp');
  },
  cutTuft(q, t, s) {
    const r = this.run; t.alive = false; r.cuts++; r.combo++; r.best = Math.max(r.best, r.combo); r.comboT = CFG.comboWindow + (r.P.combo || 0); const pts = CFG.scorePerTuft * (1 + Math.min(4, Math.floor(r.combo / 15)));
    r.score += pts; if (s) { s.n++; s.pts = (s.pts || 0) + pts; }
    if (!r.musouT) { const g = r.gauge; r.gauge = Math.min(100, g + CFG.gaugePerCut * (r.P.gauge || 1)); if (g < 100 && r.gauge >= 100) { this.pop('無雙 OK!', 150, H - 160, 34, '#ff7ab0'); Sound.item(); Sound.boom(); } }
    const w = this.toWorld(q, t.x, t.y);
    for (let i = 0; i < (lite() ? 2 : 4); i++) r.bits.push({ x: w.x, y: w.y, color: q.color, vx: rnd(-240, 240), vy: rnd(-300, 60), rot: rnd(0, 6), vr: rnd(-9, 9), life: .7 });
    Sound.cut(r.combo); if (Math.random() < .22) this.pop(pick(['嚓嚓!', '鏘!', '喀嚓!', '唰!']), w.x + rnd(-30, 30), w.y - 30, 32, '#fff');
    if (this.left() === 0) this.shorn(q);
  },
  shorn(q) {
    const r = this.run;
    if (q.boss && q.phase < q.boss.phases) {
      q.phase++; q.regrow = .7; r.score += 1000; q.say = pick(LINES.boss); q.sayT = 1.5; q.act = null; this.set('regrow'); this.pop('一層剪完!', W / 2, 400 + OY, 46, '#ffd91f'); if (!calm) r.shake = .3; Sound.boom(); return;
    }
    q.fin = .01; q.act = null; q.say = pick(LINES.happy); q.sayT = 9; const ok = !q.scar && (q.boss || q.mood === this.moodMax()); r.gain = ok ? CFG.perfectBonus + (q.goal && q.goal.length ? CFG.orderBonus * (r.P.order || 1) : 0) : 0; r.score += r.gain;
    if (q.boss) { this.clearItems(); r.itemT = 9; r.score += 5000; if (!calm) r.shake = .5; Sound.boom(); }
    this.set('done'); this.pop(ok ? 'PERFECT!' : 'OK!', W / 2, 372 + OY, ok ? 62 : 80, ok ? '#ffd91f' : '#5ce1ff'); Sound.ok();
  },
  bossEnd() { // BOSS 剪完不必推走：秀一下新髮型就直接過關，BOSS 留在椅子上
    const r = this.run; r.bossDown = true; r.bossQ = r.q; r.musouT = 0; r.score += CFG.pushBonus; if (r.hint) { r.hint = false; Save.d.tutorial = true; Save.write(); } this.finish(true);
  },
  push(d) {
    const r = this.run; if (!r || r.paused || r.cut || r.state !== 'done' || r.q.boss) return;
    if (this.stroke) this.endSlice(this.stroke); if (r.teach) { r.teach = false; Save.d.orderSeen = true; Save.write(); }
    const q = r.q; q.out = d; q.outT = 0; r.leaving.push(q); r.q = null; r.score += CFG.pushBonus; r.gauge = Math.min(100, r.gauge + (r.musouT ? 0 : 3));
    r.done++;
    this.pop('NEXT!', W / 2 + d * 90, 470 + OY, 58, '#ff7ab0'); Sound.push(); this.swing(d); this.stroke = null;
    if (r.hint) { r.hint = false; Save.d.tutorial = true; Save.write(); }
    this.next();
  },
  hurt(x, y, s) {
    const r = this.run, q = r.q; if (s) s.dead = true;
    r.hp--; r.hits++; r.combo = 0; r.invul = CFG.hurtInvul + (r.P.guard || 0); r.score = Math.max(0, r.score - CFG.hurtPenalty); if (!calm) r.shake = .35;
    q.hurtT = 1.1; q.scar++; q.act = null; q.nextAct = 1.6; q.say = pick(LINES.hurt); q.sayT = 1.2; this.pop('DANGER!', W / 2, 300 + OY, 48, '#ff3b30', true); Sound.wound(); r.cutAt = { x, y, a: s ? Math.atan2(y - s.sy, x - s.sx) : -.6 };
    if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
    if (r.hp <= 0) this.finish(false, 'hp');
  },
  useItem(it) {
    const r = this.run; it.gone = true; let k = it.k; if (k === 'box') k = pick(['bomb', 'clock', 'bolt', 'heart']);
    this.pop(ITEMS[k].text, clamp(it.x, 110, 430), it.y, 46, k === 'bomb' ? '#ff3b30' : '#8dff9a', k === 'bomb');
    if (k === 'bomb') { if (this.safe()) { r.score += 300; } else { r.hp--; r.hits++; r.combo = 0; r.invul = CFG.hurtInvul + (r.P.guard || 0); } if (!calm) r.shake = .5; Sound.boom(); for (let i = 0; i < (lite() ? 8 : 16); i++) r.bits.push({ x: it.x, y: it.y, color: pick(['#ffc51f', '#ff6b4a', '#3a3357']), vx: rnd(-420, 420), vy: rnd(-420, 200), rot: 0, vr: 6, life: .7, big: 1 }); if (r.hp <= 0) this.finish(false, 'hp'); return; }
    if (k === 'clock') r.time += 8; if (k === 'bolt') r.bolt = CFG.boltTime; if (k === 'heart') r.hp = Math.min(CFG.hpMax, r.hp + 1); Sound.item();
  },
  musou() { const r = this.run; if (!this.live() || r.gauge < 100 || r.musouT || r.state === 'done' && r.q.boss || !['cut', 'done', 'enter'].includes(r.state)) return; if (this.stroke) this.endSlice(this.stroke); r.cut = 1.35; this.stroke = null; Sound.musou(); Voice.say(r.g, "musou"); },
  clearItems() { this.run.items.forEach(i => { if (!i.gone) this.puff(i.x, i.y || i.y0); }); this.run.items = []; }, // 收場：場上的炸彈、道具化成一陣煙
  finish(win, why) {
    const r = this.run; if (r.over) return; r.over = true; r.win = win; r.why = why; r.endT = 0; this.stroke = null; this.trail = []; this.clearItems(); Sound.stopBgm();
    if (win) { r.score += Math.ceil(r.time) * 50; Sound.win(); if (r.mode === 'story' && r.idx >= 0) { const S = Save.d.stars; S[r.idx] = Math.max(S[r.idx] || 0, starsOf(r)); Save.write(); } } // 過關當下就存檔：之後的演出、劇情中斷也不用重打
    else Sound.lose();
    this.pop(win ? '天下一剃!' : why === 'hp' ? '信譽掃地…' : '時間到!', W / 2, 420 + OY, 66, win ? '#ffd91f' : '#9ad0ff', false, 2);
  },
  pop(s, x, y, size, fill, burst, life = .85) { if (this.run) this.run.pops.push({ s, x, y, size, fill, burst, life, L: life, rot: rnd(-.16, .16) }); },

  /* ---------- 更新 ---------- */
  update(dt) {
    const r = this.run; r.swing = Math.min(1, r.swing + dt * 4.5); r.shake = Math.max(0, r.shake - dt);
    r.bits = r.bits.filter(b => (b.life -= dt) > 0); r.bits.forEach(b => { b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; });
    r.pops = r.pops.filter(p => (p.life -= dt) > 0); r.leaving = r.leaving.filter(q => (q.outT += dt) < .7);
    r.slashes = (r.slashes || []).filter(s => (s.life -= dt) > 0); // 放在收場判斷之前，過關後斬擊光才會消失
    if (r.over) { if (r.puffs) r.puffs = r.puffs.filter(p => (p.t += dt) < .5); r.endT += dt; if (r.endT > 1.9 && !r.shown) { r.shown = true; UI.result(r); } return; }
    if (r.cut) { r.cut = Math.max(0, r.cut - dt); if (!r.cut) this.musouStart(r); return; }
    if (this.stroke && this.t - this.stroke.t0 > CFG.strokeTime) this.endSlice(this.stroke);
    r.st += dt; r.invul = Math.max(0, r.invul - dt); r.bolt = Math.max(0, r.bolt - dt);
    const q = r.q;
    if (r.state === 'intro') { if (r.st > 1.5) this.next(); return; }
    if (r.state === 'bossin') { this.bossIn(r, q, dt); return; }
    const crown = r.state === 'done' && q.boss; if (!crown) r.time -= dt; if (r.time <= 0) { r.time = 0; return this.finish(false, 'time'); }
    if (r.combo && (r.comboT -= dt) <= 0) r.combo = 0;
    if (r.state === 'enter') { q.slide = 1 - (1 - clamp(r.st / .3, 0, 1)) ** 3; if (r.st > .3) { q.slide = 1; this.set('cut'); } }
    if (r.state === 'regrow') { if (r.st > .45 && this.left() === 0) { q.tufts = this.grow(q.boss.hair, r.P.heavy ? .5 : 1); const C = BOSS_LOOK[q.boss.look].colors; q.color = C[(q.phase - 1) % C.length]; } q.tufts.forEach(t => t.pop = clamp((r.st - .45) * 3, 0, 1)); if (r.st > .85) { q.tufts.forEach(t => t.pop = 1); this.set('cut'); } }
    this.behave(q, dt);
    if (r.musouT) {
      r.musouT = Math.max(0, r.musouT - dt); r.gauge = 100 * r.musouT / r.musouMax; this.musouTick(r, dt);
      if (r.state === 'done' && !crown && r.st > .28) this.push(Math.random() < .5 ? -1 : 1);
    }
    if (r.over) return; if (crown && r.st > 1) return this.bossEnd();
    if ((r.itemT -= dt) <= 0 && r.state !== 'regrow') { r.itemT = rnd(...CFG.itemEvery) * (r.P.items || 1); if (!r.hint) this.spawnItem(); }
    r.items.forEach(i => { i.x += i.vx * dt; i.a += dt; i.y = i.y0 + Math.sin(i.a * 2.6) * 46; }); r.items = r.items.filter(i => !i.gone && i.x > -60 && i.x < W + 60);
  },
  spawnItem() { let n = Math.random() * 100, k = 'bomb'; for (const [id, v] of Object.entries(ITEMS)) { if ((n -= v.w) < 0) { k = id; break; } } const d = Math.random() < .5 ? 1 : -1; this.run.items.push({ k, x: d > 0 ? -40 : W + 40, vx: d * rnd(95, 140), y0: rnd(350, 470) + OY, y: 0, a: rnd(0, 6) }); },
  behave(q, dt) { // 士兵搗亂：各招在 pranks.js
    if (!q) return; const r = this.run, st = r.stage; q.sayT -= dt; q.hurtT = Math.max(0, q.hurtT - dt); if (q.fin) q.fin = Math.min(1, q.fin + dt * 5);
    let tx = 0, ty = 0, tr = 0; q.hand = q.grip = q.expr = null; q.nod = q.up = q.spin = q.helm = 0; q.guard = null;
    if (r.state === 'cut') {
      if (!q.act && (q.nextAct -= dt) <= 0 && !r.hint && !r.musouT) this.startAct(q);
      if (q.act) {
        q.actT += dt; const T = q.actT - .55; // 前 0.55 秒是預告 (!)
        if (T > 0) {
          [tx, ty, tr] = this['pk_' + q.act](q, T, st.spd); if (r.over || r.state !== 'cut') return;
          if (q.act && T > q.dur) this.endAct(q);
        }
      }
    }
    const k = 1 - Math.exp(-dt * 11); q.x = lerp(q.x, tx, k); q.y = lerp(q.y, ty, k); q.rot = lerp(q.rot, tr, k);
  },

  /* ---------- 疊在 3D 畫面上的 2D 介面 ----------
     畫面更新 frame / logo / overlay 與命中判定 probe 在 scene3d.js */
  crescent(c, P, a, col) {
    const n = P.length, L = [], R = []; for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], d = Math.hypot(q.x - p.x, q.y - p.y) || 1, w = Math.sin((i / (n - 1)) ** 1.6 * Math.PI * .92) * 15 * a + 1; L.push([P[i].x - (q.y - p.y) / d * w, P[i].y + (q.x - p.x) / d * w]); R.unshift([P[i].x + (q.y - p.y) / d * w, P[i].y - (q.x - p.x) / d * w]); }
    c.globalAlpha = a; Art.poly(c, L.concat(R)); c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = 15; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1;
  },
  hairBar(c, r) {
    const q = r.q; if (q.slide < 1 || r.state === 'bossin' || q.fakes || r.state === 'done') return; const x = 180, y = 684 + OY, w = 180, k = q.tufts.length && r.state !== 'regrow' ? this.left() / q.tufts.length : r.state === 'done' ? 0 : 1;
    Art.tile(c, x - 6, y - 5, w + 12, 34, '#06211e', { r: 17, b: 5 }); if (k > 0) { const g = c.createLinearGradient(0, y, 0, y + 24); (q.boss ? ['#ffcf98', '#d35a25', '#a33413'] : ['#d6ffec', '#46c295', '#17765a']).forEach((f, i) => g.addColorStop([0, .35, 1][i], f)); c.beginPath(); c.roundRect(x, y + 1, Math.max(22, w * k), 22, 11); c.fillStyle = g; c.fill(); }
    Art.se(c, '髮量', x - 38, y + 12, 25, { stroke: '#2c1e0d', fill: '#f0d9a0', w: 56 });
    if (q.boss) for (let i = 0; i < q.boss.phases; i++) { const on = i >= q.phase - (r.state === 'done' ? 0 : 1); Art.tile(c, x + w + 12 + i * Math.min(25, 146 / q.boss.phases), y, 24, 24, on ? 'red' : '#06211e', { r: 12, b: 4, shadow: 0 }); }
  },
  orderCard(c, r) { // 訂單：完成後的樣子 + 名稱 + 滿意度
    const q = r.q, z = r.state === 'enter' ? .6 + clamp(r.st / .3, 0, 1) * .5 : 1 + Math.max(0, .1 - r.st * .4) * (r.state === 'cut' ? 1 : 0), top = Math.min(-112, ...q.goal.map(t => t.y - t.r * (t.kind === 'spike' ? 1.5 : 1.1))), s = 63 / (106 - top);
    c.save(); c.translate(454, 208 + OY); c.scale(z, z); Art.tile(c, -76, -74, 152, 152, 'dark', { r: 18, b: 7 });
    c.beginPath(); c.roundRect(-62, -61, 124, 70, 8); c.fillStyle = '#f3ead0'; c.fill(); Art.miniFace(c, 0, -60 - top * s, s, { tufts: q.goal, color: q.color, skin: q.skin });
    Art.se(c, ORDERS[q.order].name, 0, 25, 26, { lw: 0, fill: '#f0d9a0', w: 126 });
    for (let i = 0, n = this.moodMax(); i < n; i++) { const on = i < q.mood, x = (i - (n - 1) / 2) * (n > 3 ? 31 : 34); Art.ell(c, x, 53, 12, 12); Art.ink(c, on ? '#ffd91f' : '#cfc8dc', 4); c.beginPath(); on ? c.arc(x, 53, 6, .3, Math.PI - .3) : c.arc(x, 61, 6, Math.PI + .4, -.4); Art.ink(c, null, 3); }
    c.restore();
  },
  keepClips(c, q) { // 要留的頭髮夾上黃色髮夾
    q.tufts.forEach(t => { if (!t.keep || !t.alive || t.sx == null) return; const k = clamp(t.sr / 34, .7, 1.2); c.save(); c.translate(t.sx, t.sy); c.rotate(-.5 + q.rot); c.scale(k, k); c.beginPath(); c.roundRect(-20, -9, 40, 18, 9); Art.ink(c, '#ffd91f', 5); c.beginPath(); c.moveTo(-10, 0); c.lineTo(11, 0); Art.ink(c, null, 4); c.restore(); });
  },
  drawTeach(c) { Art.tip(c, '夾著黃色髮夾的頭髮要留下！', 'dark'); },
  drawHint(c, r) {
    const k = (this.t * .8) % 1; if (!r.q || r.state === 'enter') return; const done = r.state === 'done'; if (done) return; // 剪完的提示在 pushcue.js
    const x = lerp(150, 390, k), y = 435 - Math.sin(k * 3) * 50 + OY;
    Art.tip(c, '劃掉頭髮，別碰到臉！', 'dark'); c.save();
    { c.setLineDash([12, 12]); Art.ell(c, W / 2, SEAT.y + 32 * SEAT.s + OY, FACE.rx * SEAT.s + 6, FACE.ry * SEAT.s + 6); c.strokeStyle = '#ff3b30'; c.lineWidth = 6; c.stroke(); c.setLineDash([]); }
    c.globalAlpha = Math.sin(k * Math.PI); Art.ell(c, x, y, 26, 26); c.fillStyle = 'rgba(255,47,125,.6)'; c.fill(); Art.glove(c, x, y, -.35, .85); c.restore();
  },
  drawHud(c, r) { // 上方青銅板：積分、銅鏡裡的時間、生命；下方無雙玉管與來客
    const low = r.time < 10 && !r.over, mirror = W / 2, grad = (y, h, L) => { const g = c.createLinearGradient(0, y, 0, y + h); L.forEach((f, i) => g.addColorStop([0, .35, 1][i], f)); return g; };
    Art.stamp(c, 'hudtop', -20, -20, W + 40, 98, k => { { const g = k.createLinearGradient(0, 14, 0, 80); [[0, '#f7e6bd'], [.45, '#dcb878'], [1, '#a8783a']].forEach(s => g.addColorStop(...s)); k.fillStyle = g; } k.fillRect(0, 0, W + 40, 80); Art.fret(k, 0, 78, W + 40); });
    Art.se(c, r.score.toLocaleString('en-US'), 16, 20, 35, { align: 'left', lw: 0, fill: '#2c1e0d', w: 178 }); Art.se(c, r.mode === 'count' ? `完成 ${r.done}/${r.stage.n}` : r.mode === 'boss' ? '限時魔王' : `剩餘 ${this.remaining()} 人`, 16, 46, 20, { align: 'left', fill: '#2c1e0d', lw: 0, w: 170 });
    Art.ell(c, mirror, 62, 50, 50); c.fillStyle = low ? '#b5330f' : '#07302a'; c.fill(); Art.ring(c, mirror, 62, 126); Art.se(c, Math.ceil(r.time) + '', mirror, 62, r.time >= 100 ? 42 : 52, { lw: 0, fill: '#fbf3da', scale: low ? 1 + Math.sin(this.t * 12) * .08 : 1 });
    // 生命：5 把以內一把一把畫；6 把以上改成「剪刀 ×數字」，剪刀不縮小也不超出框
    const many = r.hp > 5, n = Math.min(5, Math.max(r.hp0, r.hp)), g = 31.6, pw = many ? 112 : n * g + 18; Art.tile(c, W - 10 - pw, 4, pw, 50, this.hurtK(r) > .25 ? '#c4160f' : '#06211e', { r: 25, b: 4, shadow: 0 });
    if (many) { Art.scissorIcon(c, W - 94, 38, .155, true); Art.se(c, '×' + r.hp, W - 50, 30, 34, { lw: 0, fill: '#f7e2ac' }); } else for (let i = 0; i < n; i++) Art.scissorIcon(c, W - 36 - i * g, 38, .155, i < r.hp);
    if (r.combo >= 3) { const z = 1 + Math.max(0, r.comboT - (CFG.comboWindow + (r.P.combo || 0)) + .12) * 2, s = r.combo + ''; c.save(); c.translate(90, 238 + OY); c.scale(z, z); Art.se(c, s, 0, 0, s.length > 2 ? 72 : 88, { fill: r.combo >= 30 ? '#ffb45a' : '#f7e2ac', stroke: '#2c1e0d', lw: 16 }); Art.se(c, 'COMBO', 0, 56, 28, { fill: '#7fe0c0', stroke: '#2c1e0d', lw: 9 }); c.restore(); }
    if (r.bolt && !r.over) Art.se(c, '無敵 ' + r.bolt.toFixed(1), mirror, 146, 30, { fill: '#f7e2ac', stroke: '#2c1e0d' });
    // 下方：無雙／來客
    const y = H - 116, full = r.gauge >= 100, x = 104, w = 424, k = r.gauge / 100, hot = full && !r.musouT; r.hot = hot ? Math.min(1, (r.hot || 0) + .04) : 0; if (hot) this.blazeBack(c, r.hot); c.fillStyle = '#082a24'; c.fillRect(-20, H - 48, W + 40, 90); c.fillStyle = '#c99a55'; c.fillRect(-20, H - 48, W + 40, 5); c.fillStyle = '#2c1e0d'; c.fillRect(-20, H - 43, W + 40, 2);
    if (hot) this.blaze(c, r.hot); Art.tile(c, x, y, w, 50, '#06211e', { r: 25, b: 7 }); if (k > 0) { c.save(); c.beginPath(); c.roundRect(x + 7, y + 7, w - 14, 36, 18); c.clip(); c.fillStyle = grad(y + 7, 36, hot ? ['#fff7b0', '#ffb51e', '#e8480c'] : ['#d6ffec', '#46c295', '#17765a']); c.fillRect(x + 7, y + 7, 14 + (w - 28) * k, 36); if (hot) this.blazeShine(c, x, y, w); c.restore(); }
    if (hot) Art.se(c, '◀ 點燃無雙！', x + w / 2 + 22, y + 25, 32, { stroke: '#7a1504', fill: '#fff', lw: 10, w: 320, scale: calm ? 1 : 1 + Math.sin(this.t * 7) * .04 });
    Art.se(c, '來客', 22, H - 20, 25, { align: 'left', fill: '#f0d9a0', lw: 0, w: 78 });
    if (r.q && r.q.order && !r.q.out && r.state !== 'intro') this.orderCard(c, r);
    if (r.mode !== 'boss') { const m = r.mode === 'count' ? 6 : clamp(r.stage.n - r.done - 1, 0, 6); for (let i = 0; i < m; i++) Art.miniFace(c, 122 + i * 56, H - 17, .16, r.queue[i]); if (r.mode === 'story' && !r.boss && m < 6) Art.se(c, 'BOSS', 138 + m * 56 + 14, H - 20, 24, { fill: '#ff9a5a', lw: 0 }); }
    if (r.boss && (r.state !== 'bossin' || r.st > ENTRANCE.flash)) Art.se(c, "BOSS " + r.stage.boss.name, 104, H - 20, 25, { align: "left", lw: 0, fill: '#ffb45a' });
    const b = document.getElementById('musou'); if (b.classList.contains('ready') !== full) { b.classList.toggle('ready', full); b.disabled = !full; }
  },
  banner(c, a, b, kind, k) { // 橫幅：上下回紋，字從兩側滑入
    const x = k < .15 ? (1 - k / .15) * 600 : k > .85 ? -(k - .85) / .15 * 600 : 0, f = Art.FILL[kind]; c.save(); c.globalAlpha = Math.min(1, k * 8, (1 - k) * 8); c.translate(0, 450 + OY); const g = c.createLinearGradient(0, -94, 0, 94); [0, .22, .64, 1].forEach((p, i) => g.addColorStop(p, f[kind === 'red' && !i ? 1 : i])); c.fillStyle = g; c.fillRect(-20, -94, W + 40, 188); Art.fret(c, -20, -112, W + 40); Art.fret(c, -20, 92, W + 40);
    Art.se(c, a, W / 2 + x, -54, 34, { fill: '#7fe0c0', stroke: '#2c1e0d', w: 460 }); Art.se(c, b, W / 2 - x, 22, 92, { fill: '#f7e2ac', stroke: '#2c1e0d', lw: 14, w: 480 }); c.restore();
  }
};
