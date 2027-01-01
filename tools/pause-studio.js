/* 暫停圖示的 3 款樣板：載入後執行 Pauses.sheet(bg)。每款以 (0, 0) 為中心、直徑約 100 */
const Pauses = (() => {
  const lin = (c, y0, y1, L) => { const g = c.createLinearGradient(0, y0, 0, y1); L.forEach((s, i) => g.addColorStop(i / (L.length - 1), s)); return g; }, rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const BZ = ['#f7e6bd', '#dcb878', '#8a5c26'];
  const disc = (c, L) => { Art.ell(c, 0, 4, 52, 52); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); Art.ell(c, 0, 0, 50, 50); Art.ink(c, lin(c, -50, 50, BZ), 5); Art.ell(c, 0, 0, 39, 39); Art.ink(c, lin(c, -39, 39, L), 4); };
  return {
    gong: { name: 'A 青銅玉鏡', note: '圓形銅鏡配金色雙柱，和中間的時間同一組', draw(c) {
      disc(c, ['#1f7a63', '#0c3a31', '#06211e']); for (let i = 0; i < 24; i++) { c.save(); c.rotate(i / 24 * TAU); c.fillStyle = '#5b3d1c'; c.fillRect(-1.6, -48, 3.2, 6); c.restore(); }
      [-14, 14].forEach(x => { rr(c, x - 8, -21, 16, 42, 6); Art.ink(c, lin(c, -21, 21, ['#fff6cf', '#ffd35a', '#c98a1e']), 4); rr(c, x - 4, -16, 4, 20, 2); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); });
    } },
    pole: { name: 'B 理髮轉燈', note: '兩支紅白藍理髮轉燈，剛好是暫停的形狀', draw(c) {
      disc(c, ['#fff8e2', '#f2dfb2', '#d9b877']); [-15, 15].forEach(x => { c.save(); rr(c, x - 9, -20, 18, 40, 4); c.fillStyle = '#fff'; c.fill(); c.clip(); for (let i = -4; i < 6; i++) { c.beginPath(); const y = i * 11; c.moveTo(x - 10, y + 9); c.lineTo(x + 10, y - 5); c.lineTo(x + 10, y); c.lineTo(x - 10, y + 14); c.closePath(); c.fillStyle = i & 1 ? '#2f6fe0' : '#e8352c'; c.fill(); } c.restore(); rr(c, x - 9, -20, 18, 40, 4); Art.ink(c, null, 4); [[-27, 9], [18, 9]].forEach(([y, h]) => { rr(c, x - 12, y, 24, h, 4); Art.ink(c, lin(c, y, y + h, ['#ffe680', '#f0a81e']), 3.5); }); });
    } },
    tea: { name: 'C 喝杯茶', note: '冒煙的青瓷茶杯，休息一下再剪', draw(c) {
      disc(c, ['#e2583a', '#a8261a', '#5e0f10']); c.lineCap = 'round'; [-12, 2, 16].forEach((x, i) => { c.beginPath(); c.moveTo(x, -10); c.bezierCurveTo(x - 8, -17, x + 8, -22, x, -30 + (i === 1 ? -2 : 2)); c.lineWidth = 5; c.strokeStyle = '#fff6df'; c.stroke(); });
      c.beginPath(); c.ellipse(25, 8, 10, 9, 0, 0, TAU); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#8fe0c4'; c.stroke(); Art.ell(c, 1, 26, 30, 5); Art.ink(c, '#ffe9a0', 4);
      c.beginPath(); c.moveTo(-25, -4); c.lineTo(25, -4); c.bezierCurveTo(25, 16, 14, 25, 0, 25); c.bezierCurveTo(-14, 25, -25, 16, -25, -4); c.closePath(); Art.ink(c, lin(c, -4, 25, ['#c8f5e2', '#4fbf9b']), 4.5); Art.ell(c, 0, -4, 25, 5); Art.ink(c, '#a8702c', 4);
      [-8, 6].forEach(x => { Art.ell(c, x, 9, 2.6, 3.4); c.fillStyle = INK; c.fill(); }); c.beginPath(); c.arc(-1, 12, 4, .2, Math.PI - .2); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke();
    } },
    sheet(bg) {
      const L = [this.gong, this.pole, this.tea], X = 560, cv = document.createElement('canvas'); cv.width = X * 3 + 24; cv.height = 1010; const c = cv.getContext('2d'); c.fillStyle = '#0d2f2a'; c.fillRect(0, 0, cv.width, cv.height);
      L.forEach((D, i) => { c.save(); c.translate(24 + i * X, 24); c.fillStyle = '#17614f'; rr(c, 0, 0, 536, 340, 24); c.fill(); c.save(); c.translate(268, 168); c.scale(2.8, 2.8); D.draw(c); c.restore(); c.textAlign = 'center'; c.fillStyle = '#ffe08a'; c.font = `900 42px ${UIFONT}`; c.fillText(D.name, 268, 398); c.fillStyle = '#dff3ea'; c.font = `700 22px ${UIFONT}`; c.fillText(D.note, 268, 438);
        rr(c, 0, 465, 536, 490, 20); c.clip(); c.translate(0, 465); c.drawImage(bg, 0, 0, W, 490, 0, 0, 536, 490); c.translate(W - 46, 116); c.scale(.64, .64); D.draw(c); c.restore(); }); return cv;
    }
  };
})();
