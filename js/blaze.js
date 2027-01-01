/* 無雙滿值「烈火燎原」：無雙條與按鈕燒起來、畫面下緣泛紅、火星往上飄。game.js 的 drawHud 呼叫。
   按鈕本身是 HTML (bronze.css 的 #musou.ready)，這裡把火畫在它後面。省電／效能模式火焰較少、沒有火星。 */
{
  const S = Math.sin, FIRE = ['#e8320c', '#ff9a1c', '#fff0a0'];
  const flame = (c, x, y, h, w, t) => FIRE.forEach((col, i) => { const z = 1 - i * .28, q = S(t * 9 + x * .7) * w * .35; c.beginPath(); c.moveTo(x - w * z, y); c.bezierCurveTo(x - w * 1.25 * z, y - h * .45 * z, x - w * .1 + q, y - h * .5 * z, x + q * 1.4, y - h * z); c.bezierCurveTo(x + w * .3 + q, y - h * .6 * z, x + w * 1.25 * z, y - h * .4 * z, x + w * z, y); c.closePath(); c.fillStyle = col; c.fill(); });
  Object.assign(Game, {
    /* k：剛滿時火勢由小變大，0～1 */
    blazeBack(c, k) { const g = c.createLinearGradient(0, H - 330, 0, H); g.addColorStop(0, 'rgba(255,90,10,0)'); g.addColorStop(1, `rgba(255,90,10,${.6 * k})`); c.fillStyle = g; c.fillRect(-20, H - 330, W + 40, 330); },
    blaze(c, k) {
      const t = calm ? .6 : this.t, low = lite(), y = H - 116, bx = 68, by = H - 100, z = k < 1 ? k * (1 + S(k * Math.PI) * .6) : 1, n = low ? 8 : 13, m = low ? 7 : 11;
      for (let i = 0; i < n; i++) flame(c, 130 + i * 385 / (n - 1), y + 16, (56 + S(t * 8 + i * 2.1) * 20) * z, low ? 30 : 20, t + i);
      for (let i = 0; i < m; i++) { const a = Math.PI * (1 + i / (m - 1)); flame(c, bx + Math.cos(a) * 60, by + S(a) * 56 + 12, (78 + S(t * 9 + i * 1.7) * 22 - Math.abs(i - (m - 1) / 2) * 5) * z, low ? 28 : 21, t + i * .7); }
      if (!low && !calm) for (let i = 0; i < 16; i++) { const u = (t * .6 + i * .377) % 1; Art.ell(c, 20 + i * 97 % 520 + S(t * 3 + i) * 12, y - u * 190, 5 * (1 - u), 5 * (1 - u)); c.fillStyle = i % 2 ? '#ffe36b' : '#ff8a1c'; c.fill(); }
    },
    blazeShine(c, x, y, w) { if (calm) return; const u = (this.t * .9) % 1, a = x + u * (w + 160) - 80; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(a, y); c.lineTo(a + 44, y); c.lineTo(a + 14, y + 50); c.lineTo(a - 30, y + 50); c.fill(); }
  });
}
