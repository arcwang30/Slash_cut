/* 開場動畫「六將集結」10 秒：0 剪刀開合 → 1～7 六位武將各 1 秒 → 7 六人並肩揮剪 → 9 頭髮飄落、LOGO 登場。
   畫面跟著配樂 opening.aac 的時間走 (120 BPM，1 秒 = 2 拍)，手機變慢也不會和音樂錯開。點一下可略過。 */
const Movie = (() => {
  const LEN = 10, V = (x, y, z) => new THREE.Vector3(x, y, z), ease = u => 1 - (1 - clamp(u, 0, 1)) ** 3, span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  /* 每位武將的招牌動作：r/l 右手、左手位置，e 武器角度，b 軀幹 [前傾, 扭轉, 側傾]；yaw 轉身，side 姓名在哪一側 */
  const CAST = [
    { id: 'guanyu', side: -1, yaw: -.3, expr: 'cool', key: { r: [150, -120, 90], e: [.05, 0, -.02], l: [-26, -168, 112], b: [-.06, .2, 0] } },
    { id: 'zhangfei', side: 1, yaw: .3, expr: 'angry', key: { r: [176, -26, 50], e: [.1, 0, -.5], l: [-196, -120, 60], b: [-.12, -.25, .1] } },
    { id: 'caocao', side: -1, yaw: -.35, expr: 'cool', key: { r: [150, -150, 120], e: [.45, 0, -.25], l: [-190, -190, 50], b: [.02, -.3, 0] } },
    { id: 'xiahou', side: 1, yaw: .35, expr: 'angry', key: { r: [30, -205, 160], e: [.25, .2, 1.2], l: [-186, -210, 20], b: [.24, .4, -.1] } },
    { id: 'zhouyu', side: -1, yaw: -.25, expr: 'cool', key: { r: [140, -110, 80], e: [0, 0, -.1], l: [-120, -176, 110], b: [-.05, -.35, -.12] } },
    { id: 'sunshang', side: 1, yaw: .25, expr: 'happy', key: { r: [150, -48, 80], e: [0, 0, -.25], l: [-112, -260, 40], b: [.02, .25, .12] } }
  ];
  const ROWS = { zhangfei: [-262, 0, 130], guanyu: [0, 0, 210], xiahou: [262, 0, 130], caocao: [-150, 268, -190], sunshang: [0, 300, -230], zhouyu: [150, 268, -190] };
  const M = {
    on: false, t: 0, flash: 0, models: {}, takes: {}, curls: [], sparks: [],
    /* 團隊 LOGO 顯示時先把六個模型做好，播放時才不會卡 */
    async prepare() {
      if (calm || this.scene) return; const { T, paint, box, mesh } = G3.kit, wait = ms => new Promise(k => setTimeout(k, ms)), s = this.scene = new T.Scene(); G3.lights(s); this.cam = new T.PerspectiveCamera(38, W / H, 40, 6000);
      const bg = (a, b, ch) => paint(512, 1024, c => { const g = c.createRadialGradient(256, 512, 20, 256, 512, 620); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 512, 1024); Art.rays(c, 256, 512, 900, 20, 'rgba(255,255,255,.1)', .1); if (ch) { c.globalAlpha = .34; c.save(); c.translate(256, 420); c.scale(.62, 1); Art.text(c, ch, 0, 0, 620, { lw: 0, fill: '#fff' }); c.restore(); c.globalAlpha = 1; } });
      this.bgs = Object.fromEntries(Object.entries(NATIONS).map(([k, n]) => [k, bg(Art.shadeHex(n.color, .3), Art.shadeHex(n.dark, -.35), n.name)])); this.bgs.all = bg('#ffcf4a', '#a3121c');
      this.back = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: this.bgs.shu, depthWrite: false })); this.back.renderOrder = -1; s.add(this.back);
      this.steps = new T.Group(); this.steps.add(box(1700, 60, 900, '#4a1a2a', 0, -420, 150), box(1000, 268, 330, '#6b2433', 0, -256, -230)); s.add(this.steps);
      for (const a of CAST) { await wait(60); const g = gen(a.id), m = G3.gens[a.id] || G3.kit.makeGeneral(g, '', Decor.wearFor(g)).tune(); m.scale.setScalar(.84); if (!G3.gens[a.id]) { G3.gens[a.id] = m; m.visible = false; } this.models[a.id] = m; }
      document.fonts.load('60px "Dela Gothic One"', GENERALS.map(g => Lang.tr(g.name) + g.name).join('')).catch(() => {}); Music.load('opening');
      if (this.on || Game.run) return; await wait(30); this.take(); this.shot(7.4, .016); G3.r.render(s, this.cam); this.give(); // 先畫一次，讓顯示卡把貼圖與材質準備好 (此時被團隊 LOGO 蓋住)
    },
    take() { CAST.forEach(a => this.scene.add(this.models[a.id])); },
    give() { CAST.forEach(a => { const m = this.models[a.id]; m.visible = false; m.rotation.set(0, 0, 0); G3.scene.add(m); }); },
    async play() {
      if (calm) return; await (this.ready || (this.ready = this.prepare())); if (!this.scene) return;
      const wait = ms => new Promise(k => setTimeout(k, ms)); this.t = 0; this.fired = 0; this.curls = []; this.sparks = []; this.on = true; UI.hide(); this.take(); this.back.material.map = this.bgs.shu;
      $('#stage').insertAdjacentHTML('beforeend', '<button id="skip" data-go="skip"><span>點擊略過</span></button>');
      const done = new Promise(k => this.end = k); this.clock = null; await Opening.folded;
      if (Sound.ac) for (const a of CAST) { if (!Voice.cache[a.id + 'attack']) { this.takes[a.id + 'attack'] = Voice.take(a.id, 'attack', 0); await wait(0); } }
      if (this.on) { Music.id = ''; await Promise.race([Music.start('opening'), wait(1500)]); this.t0 = performance.now(); Opening.burst(); this.burst(W / 2, H / 2, 34); this.clock = () => Music.src && Music.id === 'opening' ? Sound.ac.currentTime - Music.at : null; }
      await done; const s = $('#skip'); if (s) s.remove(); this.on = false; this.give(); this.flash = 1; this.takes = {}; this.free();
    },
    free() { // 動畫用的五個模型用完就清掉，把記憶體還給遊戲
      const cur = (gen(Save.d.general) || GENERALS[0]).id; CAST.forEach(a => { if (a.id === cur) return; const m = this.models[a.id]; G3.scene.remove(m); G3.free(m); delete G3.gens[a.id]; }); this.models = {}; Object.values(this.bgs).forEach(t => t.dispose()); this.steps.traverse(o => o.geometry && o.geometry.dispose()); this.scene = null; this.ready = null; Opening.movie = null;
    },
    cry(id) { const k = id + 'attack', had = Voice.cache[k]; if (!had && !this.takes[k]) return; if (!had) Voice.cache[k] = [this.takes[k]]; Voice.say(gen(id), 'attack', 0); if (!had) delete Voice.cache[k]; },
    cues: [[.5, m => { Sound.cut(24); Sound.hiss(7200, .3, .4, 2400); m.burst(W / 2, H * .44, 34); }], ...CAST.map((a, i) => [1.06 + i, m => { Sound.swish(); m.cry(a.id); }]), [7, () => Sound.swish()], [8.2, m => { Sound.swish(); Sound.hiss(6200, .3, .5, 1200); m.cry('guanyu'); }], [8.34, m => { Sound.boom(); m.snow(); }], [9, m => { Sound.boom(); Sound.cut(30); m.burst(W / 2, 220 + OY, 40); }]],
    burst(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(200, 900); this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, L: rnd(.25, .7), life: 1 }); } },
    snow() { for (let i = 0, n = lite() ? 34 : 70; i < n; i++) this.curls.push({ x: rnd(-20, W + 20), y: rnd(-900, 60), vy: rnd(420, 760), s: rnd(.5, 1.5), a: rnd(0, 6), w: rnd(-3, 3), p: rnd(0, 6), c: HAIR_COLORS[i % HAIR_COLORS.length] }); },

    /* ---------- 3D：鏡頭與動作 ---------- */
    shot(t, dt) {
      const i = Math.floor(t) - 1, team = t >= 7, eye = V(0, 0, 0), look = V(0, 0, 0); this.steps.visible = team;
      CAST.forEach((a, j) => { this.models[a.id].visible = team || i === j; });
      if (!team && i >= 0) {
        const a = CAST[i], u = t - 1 - i, m = this.models[a.id], hit = u >= .46, n = gen(a.id).nation; this.back.material.map = this.bgs[n]; m.position.set(-a.side * 34 * ease(u / .5), 177, 0); m.rotation.set(0, a.yaw * (hit ? 1 : .3), 0);
        m.pose(t, hit ? { swing: 1, expr: a.expr, key: a.key } : { swing: Math.min(1, u / .46) * .7, dir: a.side, expr: 'angry' });
        const k = ease((u - .06) / .46), dr = Math.max(0, u - .5); eye.set(lerp(a.side * 130, -a.side * 90, k), lerp(150, 40, k), lerp(560, 1240 - dr * 130, k)); look.set(0, lerp(172, 44, k), 0);
      } else if (team) {
        const u = t - 7, sw = clamp((t - 8) / .52, 0, 1); this.back.material.map = this.bgs.all;
        CAST.forEach((a, j) => { const m = this.models[a.id], p = ROWS[a.id], k = ease((u - .05 * j) / .4); m.position.set(p[0] * lerp(1.7, 1, k), 187 + p[1] - (1 - k) * 160, p[2]); m.rotation.set(0, -p[0] * .0007, 0); m.pose(t, t < 8 ? { swing: 1, expr: a.expr, key: a.key } : sw < 1 ? { swing: sw, dir: 1, expr: 'angry' } : { swing: 1, expr: 'happy' }); });
        const k = ease(u / 1.1); eye.set(lerp(380, 0, k), lerp(20, 210, k), lerp(1500, 2150 - Math.max(0, u - 1.1) * 40, k)); look.set(0, lerp(220, 150, k), 0); if (t > 8.95) { const q = ease((t - 8.95) / .3); eye.z += 260 * q; look.y += 276 * q; eye.y += 120 * q; }
      }
      const sh = t > 9 && t < 9.4 ? (9.4 - t) * 60 : t > 8.34 && t < 8.6 ? (8.6 - t) * 90 : 0; eye.x += rnd(-sh, sh); eye.y += rnd(-sh, sh);
      this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); this.cam.position.copy(eye); this.cam.lookAt(look); const b = this.back, d = 3600, h = 2 * d * Math.tan(19 * Math.PI / 180) * 1.06; b.quaternion.copy(this.cam.quaternion); b.position.copy(eye).add(V(0, 0, -d).applyQuaternion(this.cam.quaternion)); b.scale.set(h * W / H, h, 1); if (!this.back.material.map) return;
    },

    /* ---------- 2D：剪刀、姓名、刀光、頭髮、LOGO ---------- */
    blades(c, t) { // 開場剪刀：張開 → 0.5 秒合上迸出火花
      const open = t < .5 ? lerp(.5, .62, t / .35) * (1 - ease((t - .36) / .14)) + .02 : .02, z = 1.25 + t * .2; c.save(); c.translate(W / 2, H * .6); c.scale(z, z);
      [-1, 1].forEach(k => { c.save(); c.rotate(k * open); c.scale(k, 1); const g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, '#5f6c8c'); g.addColorStop(.55, '#f4f8ff'); g.addColorStop(1, '#8794b4'); c.beginPath(); c.moveTo(-15, 26); c.lineTo(-17, -160); c.quadraticCurveTo(-12, -290, 6, -350); c.quadraticCurveTo(16, -180, 15, 26); c.closePath(); Art.ink(c, g, 8); c.beginPath(); c.moveTo(-14, 20); c.quadraticCurveTo(-20, 80, -44, 104); c.lineTo(-14, 120); c.quadraticCurveTo(14, 80, 15, 20); Art.ink(c, '#c5151b', 8); Art.ell(c, -50, 154, 40, 54, .35); c.strokeStyle = INK; c.lineWidth = 32; c.stroke(); c.strokeStyle = '#ffc51f'; c.lineWidth = 17; c.stroke(); c.restore(); }); Art.ell(c, 0, 0, 13, 13); Art.ink(c, '#ffe28a', 6); c.restore();
    },
    name(c, a, u) { // 姓名大字：中文、日文直書，英文橫書
      const g = gen(a.id), s = Lang.tr(g.name), X = W / 2 + a.side * 186, k = u - .46; if (k < 0) return; const n = NATIONS[g.nation];
      c.save(); const y = H - 200 - OY * .5; c.translate(W / 2, y); c.rotate(-a.side * .05); c.beginPath(); c.moveTo(-340, -44); c.lineTo(-340 + 680 * ease(k / .12), -52); c.lineTo(-340 + 680 * ease(k / .12), 46); c.lineTo(-340, 54); c.closePath(); Art.ink(c, n.dark, 9); if (k > .08) { const v = Lang.tr(g.tool); c.font = fontOf(38); const w = c.measureText(v).width; Art.text(c, v, 0, 2, Math.min(38, 38 * 470 / w), { fill: '#ffd91f', lw: 10 }); } c.restore();
      if (Lang.i === 2) { c.font = fontOf(104); const z = Math.min(104, 104 * 440 / c.measureText(s).width); Art.text(c, s, W / 2, y - 104, z, { scale: 1 + 1.4 * (1 - ease(k / .14)), rot: -a.side * .05, lw: 24 }); }
      else [...s].forEach((h, i) => { const q = k - i * .05; if (q > 0) Art.text(c, h, X, y - 120 - (s.length - 1 - i) * 130, s.length > 2 ? 124 : 138, { scale: 1 + 1.6 * (1 - ease(q / .13)), rot: (i % 2 ? .05 : -.05), lw: 26, fill: i ? '#fff' : '#ffd91f' }); });
    },
    streak(c, k, dir, w = 110) { // 一道刀光掃過，中間最寬時換鏡頭
      if (k <= 0 || k >= 1) return; const z = Math.sin(k * Math.PI) * w, L = 1500; c.save(); c.translate(W / 2 + dir * (k - .5) * 900, H / 2); c.rotate(dir * -.62); [[z, '#ff2f7d'], [z * .66, '#fff']].forEach(([h, col]) => { c.beginPath(); c.moveTo(-L / 2, 0); c.quadraticCurveTo(0, -h * 1.6, L / 2, 0); c.quadraticCurveTo(0, h * 1.6, -L / 2, 0); c.fillStyle = col; c.fill(); }); c.restore();
    },
    draw(c, t, dt) {
      if (t < 1) { c.fillStyle = '#07060f'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, 420); g.addColorStop(0, `rgba(197,34,28,${t < .5 ? .3 : .75 * (1 - (t - .5) * .7)})`); g.addColorStop(1, 'rgba(197,34,28,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); this.blades(c, t); }
      const i = Math.floor(t) - 1, u = t % 1; if (i >= 0 && i < 6) { if (u < .4) { c.fillStyle = 'rgba(255,255,255,.5)'; for (let j = 0; j < 20; j++) { const a = j / 20 * TAU + rnd(-.1, .1); Art.poly(c, [[W / 2 + Math.cos(a) * 340, H / 2 + Math.sin(a) * 440], [W / 2 + Math.cos(a - .025) * 900, H / 2 + Math.sin(a - .025) * 900], [W / 2 + Math.cos(a + .025) * 900, H / 2 + Math.sin(a + .025) * 900]]); c.fill(); } } this.name(c, CAST[i], u); }
      for (let n = 1; n <= 7; n++) this.streak(c, (t - n + .08) / .18, n % 2 ? 1 : -1, 240);
      if (t > 8.2 && t < 8.6) { const k = (t - 8.2) / .4; this.streak(c, .25 + k * .75, 1, 170); this.streak(c, .1 + k * .9, -1, 120); }
      this.curls.forEach(h => { h.y += h.vy * dt; h.a += h.w * dt; const x = h.x + Math.sin(t * 3 + h.p) * 26; if (h.y < -60 || h.y > H + 60) return; c.save(); c.translate(x, h.y); c.rotate(h.a); c.scale(h.s, h.s); c.beginPath(); c.moveTo(-34, 10); c.quadraticCurveTo(-18, -26, 14, -20); c.quadraticCurveTo(34, -16, 38, 6); c.quadraticCurveTo(20, -4, 6, 2); c.quadraticCurveTo(-12, 8, -34, 10); c.closePath(); Art.ink(c, h.c, 6); c.beginPath(); c.moveTo(-22, 4); c.quadraticCurveTo(-8, -14, 22, -9); c.moveTo(-14, 5); c.quadraticCurveTo(2, -7, 26, -4); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 2.5; c.stroke(); c.restore(); });
      if (t >= 8.93) { const k = ease((t - 8.93) / .12); c.save(); c.globalAlpha = Math.min(1, k * 2); c.translate(W / 2, OY + 160); c.scale(lerp(2.6, 1, k), lerp(2.6, 1, k)); c.translate(-W / 2, -OY - 160); Game.logo(c); c.restore(); }
      this.sparks = this.sparks.filter(p => { p.life -= dt / p.L; if (p.life <= 0) return false; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); c.lineCap = 'round'; c.lineWidth = 6 * p.life; c.strokeStyle = p.life > .5 ? '#fff6c8' : '#ffb51f'; c.stroke(); return true; });
      const w = Math.max(.9 - Math.abs(t - .52) * 12, 0) * (t > .5 ? 1 : 0) + Math.max(0, .7 - Math.max(0, t - 9) * 4) * (t > 9 ? 1 : 0) + Math.max(0, (t - 9.88) / .12); if (w > 0) { c.globalAlpha = Math.min(1, w); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    },
    frame(dt) {
      const c = Game.c, was = this.t; if (this.clock) { const a = this.clock(); this.t = Math.max(was, a != null ? a : was + dt); } const t = this.t, d = clamp(t - was, 0, .1);
      while (this.fired < this.cues.length && t >= this.cues[this.fired][0]) { const q = this.cues[this.fired++]; if (t - q[0] < .4) q[1](this); }
      if (t >= LEN) return this.end(); if (t >= .9) { this.shot(Math.max(1, t), d); G3.r.render(this.scene, this.cam); }
      c.setTransform(Game.k, 0, 0, Game.k, 0, 0); c.clearRect(0, 0, W, H); c.save(); this.draw(c, t, d); c.restore();
    }
  };
  UI.skip = () => { if (M.on && M.end) { Voice.src && Voice.src.g.gain.setTargetAtTime(0, Sound.ac.currentTime, .02); M.end(); } };
  const frame = Game.frame; Game.frame = function (dt) { if (M.on) return M.frame(dt); frame.call(this, dt); if (M.flash > 0) { M.flash -= dt * 3; const c = this.c; c.save(); c.globalAlpha = clamp(M.flash, 0, 1); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); } };
  Opening.movie = () => M.play(); return M;
})();
