/* BOSS 登場「三聲戰鼓」：熄燈、兩聲鼓 → 黑影與紅眼 → 第三聲鼓落雷亮燈、名字寫出 → 絕招預告。點畫面可以略過，不扣關卡時間。
   game.js 的 bossin 狀態呼叫 bossIn (時間與聲音)，scene3d.js 呼叫 drawEntrance (畫面)。 */
const ENTRANCE = { music: .05, drum: [.05, .383], dark: .68, eyes: .85, flash: 1.383, card: 1.88, end: 3.5, endPlain: 2.85, skip: .35 }; // 秒；music = 短曲 (assets/music/boss.aac) 開始，鼓聲、落雷都對準它的拍子；endPlain = 沒有絕招的 BOSS
STR.push(['桃園結義', '桃園の誓い', 'PEACH GARDEN OATH'], ['絕招預告', '必殺技に注意', 'SPECIAL MOVE'], ['輪流使出多種絕招！', 'いろいろな技を順番に使う！', 'Uses several moves in turn!'], ['雙戟連揮，要彈開兩次！', '二連撃！2回はじき返せ！', 'Two swings! Deflect both!'], ['義兄弟輪流助陣！', '義兄弟が順番に助太刀！', 'Sworn brothers join in turn!']);
{
  const S = Math.sin, C = Math.cos, E = ENTRANCE, GOLD = '#ffd91f', DK = '#1a0608'; let pic = null;
  const cvs = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; };
  const info = b => { // 絕招名稱與破解方法
    const k = b.skill; if (!k) return null; if (k === 'oath') return { names: ['桃園結義'], tip: '義兄弟輪流助陣！' };
    const L = k === 'mix' ? b.mix : k === 'magic' ? ['thunder', 'halberd', 'clone'] : [k]; if (L.length > 1) return { names: L.map(x => SKILL[x].name), tip: '輪流使出多種絕招！' };
    return { names: [b.call || SKILL[k].name], tip: k === 'twin' ? '雙戟連揮，要彈開兩次！' : b.axe ? '往箭頭方向劃，彈開大斧！' : SKILL[k].tip };
  };
  const strike = (c, x0, y0, x1, y1, seed) => { c.beginPath(); for (let i = 0; i <= 9; i++) { const k = i / 9, x = lerp(x0, x1, k) + (i && i < 9 ? S(i * 12.9 + seed) * 52 : 0), y = lerp(y0, y1, k); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineJoin = 'miter'; [[30, 'rgba(255,190,60,.45)'], [13, '#ffe27a'], [5, '#fff']].forEach(([w, col]) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }); };
  Object.assign(Game, {
    bossIn(r, q, dt) {
      const t = r.st, was = t - dt, at = x => was < x && t >= x, end = q.boss.skill ? E.end : E.endPlain; q.slide = t >= E.dark - .15 ? 1 : 0;
      if (t <= dt * 1.5) { pic = null; r.skipIn = false; Music.sting(Math.max(0, E.music - t)); } // 新的一場
      if (r.skipIn) { r.skipIn = false; q.slide = 1; pic = null; r.shake = 0; this.bossGo(.35); return; }
      E.drum.forEach(x => { if (at(x)) { Sound.taiko(1); Sound.tone(62, .5, 'sine', .5, 34); if (!calm) r.shake = .16; } });
      if (at(E.eyes)) { Sound.tone(70, .5, 'sawtooth', .12, 130); Sound.hiss(300, .45, .2, 900); }
      if (at(E.flash)) { Sound.boom(); Sound.taiko(1); Sound.hiss(6000, .5, .55, 400); if (!calm) r.shake = .4; }
      if (q.boss.skill && at(E.card)) Sound.taiko(.5);
      if (t > end) { pic = null; this.bossGo(1.2); }
    },
    bossGo(fade) { Music.stingOff(fade); Music.duck(1, fade); this.set('cut'); }, // 開打：短曲淡出，戰鬥曲回到原本音量
    drawEntrance(c, r, q) {
      const t = r.st, end = q.boss.skill ? E.end : E.endPlain, out = clamp((end - t) * 5, 0, 1), name = Lang.tr(q.boss.name);
      if (t < E.flash) {
        c.fillStyle = '#05030f'; c.globalAlpha = .86 * clamp(t * 9, 0, 1); c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1;
        if (t < E.dark) { // 戰鼓
          const i = t < E.drum[1] ? 0 : 1, u = t - E.drum[i]; if (u < 0) return; const y = 470 + OY, k = calm ? 1 : 1 + .16 * Math.exp(-u * 14), R = 118 * k; c.save(); c.globalAlpha = clamp((E.dark - t) * 9, 0, 1);
          for (let j = 0; j < 3; j++) { const z = R + 20 + j * 44 + u * 260, a = clamp(.85 - j * .2 - u * 1.9, 0, 1); if (!a) continue; c.save(); c.globalAlpha *= a; Art.ell(c, W / 2, y, z, z); c.lineWidth = 13 - j * 3; c.strokeStyle = GOLD; c.stroke(); c.restore(); }
          Art.ell(c, W / 2, y, R, R); Art.ink(c, '#8f1a14', 10); Art.ell(c, W / 2, y, R * .8, R * .8); Art.ink(c, '#f3e2b8', 7); for (let j = 0; j < 14; j++) { const a = j / 14 * TAU; Art.ell(c, W / 2 + C(a) * R * .9, y + S(a) * R * .9, 5, 5); c.fillStyle = GOLD; c.fill(); } Art.se(c, '戰', W / 2, y + 3, R * .9, { fill: '#d81e1e', lw: 0 }); c.restore();
        } else { // 黑影與紅眼
          const a = clamp((t - E.dark) * 6, 0, 1), h = this.headAt(q), g = c.createRadialGradient(W / 2, h.y, 60, W / 2, h.y, 430); g.addColorStop(0, `rgba(200,40,30,${.8 * a})`); g.addColorStop(1, 'rgba(60,5,20,0)'); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
          if (pic && pic.q === q) { c.save(); c.globalAlpha = a; c.drawImage(pic.v, 0, 0, W, H); c.restore(); const u = clamp((t - E.eyes) * 7, 0, 1); if (u) pic.eyes.forEach(([x, y], i) => { const s = i ? 1 : -1, R = 62 * (calm ? 1 : 1 + S(t * 30) * .08), g = c.createRadialGradient(x, y, 2, x, y, R); g.addColorStop(0, `rgba(255,60,30,${.95 * u})`); g.addColorStop(1, 'rgba(255,30,20,0)'); c.fillStyle = g; c.fillRect(x - 80, y - 80, 160, 160); c.save(); c.translate(x, y); c.scale(1, u); c.beginPath(); c.moveTo(-s * 24, 9); c.lineTo(s * 24, -13); c.lineTo(s * 15, 12); c.closePath(); c.fillStyle = '#fff3b0'; c.fill(); c.restore(); }); }
        }
        return;
      }
      const u = t - E.flash, fade = clamp(1 - u / .55, 0, 1); c.fillStyle = `rgba(26,10,58,${.34 * out})`; c.fillRect(-20, -20, W + 40, H + 40);
      const h = this.headAt(q); c.save(); c.translate(W / 2, h.y); c.fillStyle = `rgba(255,233,160,${.2 * out})`; for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); c.beginPath(); c.moveTo(-9, -215); c.lineTo(-38, -1200); c.lineTo(38, -1200); c.lineTo(9, -215); c.fill(); } c.restore();
      if (fade) { c.save(); c.globalAlpha = Math.min(1, fade * 2); strike(c, 120, -10, 62, 800, 2); strike(c, 470, -10, 500, 620, 5); c.restore(); if (!calm) { c.fillStyle = `rgba(255,250,225,${clamp(1 - u / .2, 0, 1) * .8})`; c.fillRect(-20, -20, W + 40, H + 40); } }
      const z = calm ? 1 : 1 + 1.1 * (1 - clamp(u / .18, 0, 1)) ** 2; c.save(); c.globalAlpha = out * clamp(u * 9, 0, 1);
      if (Lang.i === 2) { c.translate(W / 2, 268 + OY); c.scale(z, z); c.beginPath(); c.roundRect(-250, -56, 500, 112, 14); c.fillStyle = 'rgba(16,6,12,.88)'; c.fill(); c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke(); Art.se(c, name, 0, 3, 76, { fill: GOLD, stroke: DK, lw: 12, w: 440 }); }
      else { const N = [...name], s = N.length > 3 ? 82 : N.length > 2 ? 98 : 120, hh = N.length * s + 44; c.translate(456, 196 + OY + hh / 2); c.scale(z, z); c.beginPath(); c.roundRect(-72, -hh / 2, 144, hh, 14); c.fillStyle = 'rgba(16,6,12,.88)'; c.fill(); c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke(); N.forEach((x, i) => Art.se(c, x, 0, -hh / 2 + 24 + s * (i + .5), s, { fill: GOLD, stroke: DK, lw: 18 })); }
      c.restore(); const I = info(q.boss), v = clamp((t - E.card) * 6, 0, 1); if (!I || !v) return;
      c.save(); c.globalAlpha = v * out; c.translate(W / 2, 800 + OY + (1 - v) * 60); Art.tile(c, -246, -78, 492, 156, 'dark', { r: 14, b: 7 }); Art.tile(c, -112, -102, 224, 46, 'red', { r: 12, b: 5 }); Art.se(c, '絕招預告', 0, -78, 27, { fill: '#fff4dc', lw: 0, w: 190 });
      Art.se(c, I.names.map(x => Lang.tr(x).replace(/[!！]$/, '')).join(Lang.i === 2 ? ' / ' : '・'), 0, -20, 42, { fill: '#ffb45a', stroke: '#2c1e0d', lw: 8, w: 450 }); Art.se(c, Lang.tr(I.tip), 0, 36, 31, { fill: '#fff4dc', lw: 0, w: 450 }); c.restore();
    }
  });
  const down = Game.down, draw = G3.draw;
  Game.down = function (p) { const r = this.run; if (r && r.state === 'bossin' && !r.paused && !r.over) { if (r.st > E.skip) r.skipIn = true; return; } down.call(this, p); };
  G3.draw = function () { // 黑影只在登場時拍一次：只留 BOSS 一人、塗黑
    const r = Game.run, q = r && r.q, m = r && r.state === 'bossin' && q.slide && r.st < E.flash && !(pic && pic.q === q) && this.guests.get(q);
    if (m) {
      const off = this.scene.children.filter(x => x !== m && !x.isLight && x.visible), bg = this.scene.background, v = cvs(W / 2 | 0, H / 2 | 0), c = v.getContext('2d'), P = new THREE.Vector3(); off.forEach(x => x.visible = false); this.scene.background = null; this.r.render(this.scene, this.cam); c.drawImage(this.r.domElement, 0, 0, v.width, v.height); off.forEach(x => x.visible = true); this.scene.background = bg;
      c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0a0206'; c.fillRect(0, 0, v.width, v.height); const L = m.head.userData.eyes.map(e => { const p = this.screen(e.getWorldPosition(P)); return [p.x, p.y]; }).sort((a, b) => a[0] - b[0]); pic = { q, v, eyes: [L[0], L[L.length - 1]] };
    }
    draw.call(this);
  };
}
