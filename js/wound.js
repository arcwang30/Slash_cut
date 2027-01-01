/* 失誤紅光。只要扣生命，畫面四周就泛紅、生命框變紅；砍傷客人 (Game.hurt) 時再加上全畫面紅閃、刀痕與飛濺的紅星。
   畫在 HUD 和文字的下面，不會蓋住分數。系統開了「減少動態效果」時只有四周紅光，不閃爍。音效在 Sound.wound。 */
{
  const LEN = .85, overlay = Game.overlay;
  /* 紅光強度 0～1 */
  Game.hurtK = function (r) { return r.ouchT == null ? 0 : clamp(1 - (this.t - r.ouchT) / LEN, 0, 1); };
  Game.overlay = function (c, r) {
    if (r.hpSeen != null && r.hp < r.hpSeen) { r.ouchT = this.t; r.wound = r.cutAt; r.cutAt = null; }
    r.hpSeen = r.hp;
    const k = this.hurtK(r); if (k > 0) this.drawOuch(c, r.wound, k);
    overlay.call(this, c, r);
  };
  Game.drawOuch = function (c, w, k) {
    const age = (1 - k) * LEN; c.save();
    if (w && !calm && age < .16) { c.globalAlpha = .5 * (1 - age / .16); c.fillStyle = '#ff1408'; c.fillRect(0, 0, W, H); }
    c.globalAlpha = Math.min(1, k * 1.5) * (calm ? .7 : 1);
    const g = c.createRadialGradient(W / 2, H / 2, W * .36, W / 2, H / 2, H * .62); g.addColorStop(0, 'rgba(230,16,8,0)'); g.addColorStop(.55, 'rgba(225,14,8,.5)'); g.addColorStop(1, 'rgba(170,0,0,.95)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (w) {
      c.translate(w.x, w.y); c.globalAlpha = Math.min(1, k * 2);
      const n = calm ? 0 : 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + .3, d = 40 + 130 * (1 - (1 - age / LEN) ** 3), s = (i % 3 + 2) * 4 * k; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d + age * age * 160); c.rotate(a + age * 5); Art.poly(c, [[0, -s * 1.5], [s * .4, -s * .4], [s * 1.5, 0], [s * .4, s * .4], [0, s * 1.5], [-s * .4, s * .4], [-s * 1.5, 0], [-s * .4, -s * .4]]); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.fillStyle = i % 2 ? '#ff3b30' : '#ffd0c8'; c.fill(); c.restore(); }
      c.rotate(w.a); const L = 150 * Math.min(1, .35 + age * 9), h = 20 * Math.min(1, k * 1.6);
      [[1.12, h + 9, INK], [1, h, '#ff1f14'], [.8, h * .36, '#fff']].forEach(([m, t, f]) => { Art.poly(c, [[-L * m, 0], [0, -t], [L * m, 0], [0, t]]); c.fillStyle = f; c.fill(); });
    }
    c.restore();
  };
}
