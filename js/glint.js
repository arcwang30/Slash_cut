/* 剩餘頭髮的閃白提示：停手 3 秒沒剪到，還沒剪的頭髮輕輕閃一次白光。剩 3 撮以下不閃；客人要留的頭髮不閃；BOSS 出招、客人搗亂、「最後一刀」、無雙時也不閃。 */
{
  const T = THREE, S = { few: 3, wait: 3, time: .8, peak: .45 }; // 剩 few 撮以下不閃；停手 wait 秒後閃一次，亮 time 秒，最亮 peak
  const M = (color, side) => new T.MeshBasicMaterial({ color, side, transparent: true, opacity: 0, depthWrite: false }), fill = M('#ffffff', T.FrontSide), rim = M('#ffffff', T.BackSide), dark = M(INK, T.BackSide); // 深色外圈：背景是白色時也看得到
  fill.polygonOffset = true; fill.polygonOffsetFactor = fill.polygonOffsetUnits = -2;
  const { update, cutTuft, nick } = Game, sync = G3.sync; let lit = [], level = 0, q0 = null, n0 = 0;
  const clear = () => { lit.forEach(([p, a]) => a.forEach(x => p.remove(x))); lit = []; }, left = q => q.tufts.filter(t => t.alive && !t.keep);
  Game.cutTuft = function (q, t, s) { q.idle = 0; cutTuft.call(this, q, t, s); };
  Game.nick = function (q, t) { q.idle = 0; nick.call(this, q, t); };
  Game.update = function (dt) {
    update.call(this, dt); const r = this.run, q = r && r.q; level = 0; if (!q) return;
    if (r.state !== 'cut' || r.over || r.cut || r.musouT || r.last || r.hint || r.teach || q.act || q.sk || q.stun > 0 || q.tex === 'wire' && !(q.soft > 0) || this.left() <= S.few) { q.idle = 0; return; }
    const u = (q.idle = (q.idle || 0) + dt) - S.wait; if (u > S.time) q.idle = 0; else if (u > 0) level = S.peak * Math.sin(u / S.time * Math.PI);
  };
  G3.sync = function (dt) {
    sync.call(this, dt); const r = Game.run, q = r && r.q, m = q && level && this.guests.get(q); if (!m) { if (lit.length) clear(); return; }
    const L = left(q); if (!lit.length || q0 !== q || n0 !== L.length) {
      clear(); q0 = q; n0 = L.length;
      L.forEach(t => { const g = m.tufts.get(t); if (g) g.children.filter(x => x.isMesh).forEach(x => { const a = [fill, rim, dark].map((k, i) => { const y = new T.Mesh(x.geometry, k); y.scale.setScalar([1, 1.2, 1.36][i]); y.renderOrder = 3 - i; y.raycast = () => {}; x.add(y); return y; }); lit.push([x, a]); }); });
    }
    fill.opacity = level; rim.opacity = dark.opacity = level * 1.2;
  };
}
