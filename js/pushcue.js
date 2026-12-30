/* 剪完一位客人後的提示：完成瞬間爆出星星與光圈、訂單蓋章，接著用箭頭、手勢與字幕提醒玩家把客人推走。
   等越久提示越強烈。無雙中會自動推走，不顯示。 */
{ const { shorn, orderCard } = Game, STAR = ['#ffd91f', '#ffffff', '#5ce1ff', '#ff7ab0', '#8dff9a'];
  const star = (c, x, y, r, a, col) => { c.beginPath(); for (let i = 0; i < 8; i++) { const k = a + i * Math.PI / 4, d = i % 2 ? r * .36 : r; c.lineTo(x + Math.cos(k) * d, y + Math.sin(k) * d); } c.closePath(); Art.ink(c, col, 4); };
  Game.shorn = function (q) {
    shorn.call(this, q); const r = this.run; if (r.state !== 'done' || r.musouT) return;
    [784, 988, 1175, 1568].forEach((f, i) => Sound.tone(f, .22, 'triangle', .16, f, .1 + i * .07)); r.cueN = 0;
    r.stars = [...Array(eco() ? 12 : 26)].map((_, i) => { const a = i / (eco() ? 12 : 26) * TAU + rnd(-.1, .1), v = rnd(260, 620); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rnd(9, 20), w: rnd(-6, 6), L: rnd(.6, 1.05), col: STAR[i % STAR.length] }; });
  };
  Game.pushCue = function (c, r, q) {
    const t = calm ? .3 : this.t, st = r.st, h = this.headAt(q), bad = q.angry, u = clamp((st - .3) / .22, 0, 1), late = clamp((st - 1.8) / 1.2, 0, 1), beat = Math.sin(t * (7 + late * 5)), main = bad ? '#ff6b5e' : '#ffd91f';
    // 1. 完成瞬間：光圈 + 星星
    if (!bad && !calm) {
      [0, .1].forEach(d => { const k = clamp((st - d) / .5, 0, 1); if (k > 0 && k < 1) { Art.ell(c, h.x, h.y, 90 + k * 260, 90 + k * 260); c.globalAlpha = 1 - k; c.strokeStyle = d ? '#fff' : '#ffd91f'; c.lineWidth = 26 * (1 - k) + 2; c.stroke(); c.globalAlpha = 1; } });
      (r.stars || []).forEach(s => { const k = st / s.L; if (k >= 1) return; const e = 1 - (1 - k) ** 2; star(c, h.x + s.vx * e * .55, h.y + s.vy * e * .55 + 260 * k * k, s.r * (1 - k * k), s.w * k, s.col); });
      for (let i = 0; i < 6; i++) { const k = (t * .9 + i / 6) % 1, a = i * 2.4 + Math.floor(t * .9 + i / 6), z = Math.sin(k * Math.PI); star(c, h.x + Math.cos(a) * 150, h.y - 40 + Math.sin(a) * 120, 15 * z, 0, '#fff7c2'); } // 頭邊持續閃亮
    }
    if (u <= 0) return; c.save(); c.globalAlpha = u;
    // 2. 左右兩側發光，箭頭往外流動
    [-1, 1].forEach(s => {
      const x0 = s < 0 ? 0 : W, g = c.createRadialGradient(0, 0, 10, 0, 0, 150), a = .5 + beat * .18 + late * .15; g.addColorStop(0, bad ? `rgba(255,70,60,${a})` : `rgba(255,200,20,${a})`); g.addColorStop(1, 'rgba(255,200,20,0)'); c.save(); c.translate(x0, 500 + OY); c.scale(1, 2.1); c.fillStyle = g; c.fillRect(-150, -150, 300, 300); c.restore();
      for (let i = 0; i < 3; i++) { const k = calm ? .5 : (t * 1.5 + i / 3) % 1, x = W / 2 + s * (150 + k * 112), z = (.8 + k * .35) * (1 + late * .15); c.save(); c.globalAlpha = u * Math.sin(k * Math.PI) ** .6; c.translate(x, 500 + OY); c.scale(s * z, z); Art.poly(c, [[-24, -52], [6, -52], [38, 0], [6, 52], [-24, 52], [8, 0]]); Art.ink(c, i % 2 ? '#fff' : main, 8); c.restore(); }
    });
    // 3. 字幕 + 滑動的手
    const pop = u < 1 ? 1.5 - u * .5 : 1 + Math.max(0, beat) * (.03 + late * .05), y = 742 + OY; c.save(); c.translate(W / 2, y); c.rotate(-.025); c.scale(pop, pop); Art.poly(c, [[-250, -46], [256, -50], [244, 48], [-258, 44]]); Art.ink(c, bad ? '#c5183d' : '#ff2f7d', 9); Art.text(c, bad ? '客訴！先推走客人' : '剪好了！推走客人', 0, -10, Lang.i ? 32 : 42, { fill: bad ? '#fff' : '#ffd91f' }); Art.text(c, '左右劃，換下一位', 0, 27, 21, { lw: 0 }); c.restore();
    const k = calm ? .5 : (t * .62) % 1, d = Math.floor(t * .62) % 2 && !calm ? -1 : 1, e = clamp((k - .12) / .6, 0, 1), m = e * e * (3 - 2 * e), hx = W / 2 + d * lerp(-110, 130, m), hy = 812 + OY, al = Math.min(1, k * 9, (1 - k) * 6);
    c.globalAlpha = u * al; if (m > .03) { const x1 = W / 2 - d * 110, g = c.createLinearGradient(x1, 0, hx, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, main); c.strokeStyle = g; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, hy); c.lineTo(hx + d * .1, hy); c.stroke(); }
    c.translate(hx, hy); c.rotate(d * .16 - .2); c.scale(.82, .82); Art.ell(c, 0, 0, 24, 24); c.fillStyle = 'rgba(255,47,125,.55)'; c.fill(); c.beginPath(); c.roundRect(-13, -8, 26, 74, 13); Art.ink(c, '#fff', 6); c.beginPath(); c.roundRect(-26, 42, 62, 54, 20); Art.ink(c, '#fff', 6); c.beginPath(); c.roundRect(-9, 30, 18, 24, 6); c.fillStyle = '#fff'; c.fill(); c.restore();
    if (st > 1.8 + (r.cueN || 0) * 1.6 && !bad) { r.cueN = (r.cueN || 0) + 1; Sound.tone(988, .12, 'triangle', .1, 1318); } // 等太久時輕聲提醒
  };
  // 4. 訂單卡蓋上「合格」
  Game.orderCard = function (c, r) {
    orderCard.call(this, c, r); const q = r.q; if (r.state !== 'done' || q.angry) return; const k = clamp((r.st - .12) / .16, 0, 1); if (!k) return; const z = 2.4 - 1.4 * k;
    c.save(); c.globalAlpha = k; c.translate(454, 200 + OY); c.rotate(-.28); c.scale(z, z); Art.ell(c, 0, 0, 56, 56); c.fillStyle = 'rgba(255,253,244,.72)'; c.fill(); c.strokeStyle = '#e02020'; c.lineWidth = 8; c.stroke(); Art.ell(c, 0, 0, 45, 45); c.lineWidth = 3; c.stroke(); Art.text(c, q.mood === this.moodMax() && !q.scar ? '合格' : '完成', 0, 2, Lang.i === 2 ? 28 : 36, { lw: 0, fill: '#e02020' }); c.restore();
  };
}
