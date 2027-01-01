/* 提示手勢的 3 款樣板：在主控台載入後執行 Hands.sheet()，回傳一張 canvas。
   每款的原點都是指尖 (或掌尖)，往下畫；z 是大小，press 0～1 是按下的程度。 */
const Hands = (() => {
  const P = (c, f, w = 6, s = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = s; if (f) { c.fillStyle = f; c.fill(); } c.stroke(); };
  const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(-30, y0, 30, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const at = (c, x, y, a, z, f) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); f(); c.restore(); };
  /* 食指伸直、其他手指收起的手。col = [亮, 暗] */
  const fist = (c, col, line) => {
    const f = grad(c, 0, 110, ...col);
    c.beginPath(); c.moveTo(-22, 62); c.bezierCurveTo(-46, 46, -62, 52, -58, 68); c.bezierCurveTo(-54, 82, -36, 88, -24, 104); c.lineTo(0, 100); c.closePath(); P(c, f); // 拇指
    c.beginPath(); c.moveTo(-26, 62); c.lineTo(-19, 12); c.bezierCurveTo(-18, -8, 17, -8, 18, 12); c.lineTo(19, 46); c.bezierCurveTo(30, 36, 44, 42, 44, 54); c.bezierCurveTo(56, 48, 67, 56, 65, 70); c.lineTo(62, 92); c.bezierCurveTo(60, 116, 44, 126, 14, 126); c.bezierCurveTo(-12, 126, -28, 112, -28, 92); c.closePath(); P(c, f);
    c.beginPath(); c.moveTo(19, 46); c.lineTo(20, 74); c.moveTo(44, 54); c.lineTo(43, 78); P(c, null, 5, line);
    c.beginPath(); c.moveTo(-10, 16); c.lineTo(-13, 46); P(c, null, 6, 'rgba(255,255,255,.95)');
  };
  const cheek = (c, x, y) => { Art.ell(c, x, y, 7, 4.5); c.fillStyle = 'rgba(255,110,140,.6)'; c.fill(); };
  return {
    glove: { name: 'A 理髮師白手套', note: '圓潤白手套，翡翠袖口、金釦子', draw(c) {
      c.beginPath(); c.roundRect(-36, 116, 96, 42, 14); P(c, grad(c, 116, 158, '#3fc39a', '#0f6a52')); c.beginPath(); c.roundRect(-42, 108, 108, 20, 10); P(c, grad(c, 108, 128, '#ffe9a0', '#d99a28'), 5); Art.ell(c, 12, 142, 8, 8); P(c, '#ffd95a', 4);
      fist(c, ['#ffffff', '#dbe6f5'], '#8fa0b8'); c.beginPath(); c.moveTo(0, 88); c.lineTo(0, 104); c.moveTo(18, 90); c.lineTo(18, 106); c.moveTo(36, 88); c.lineTo(36, 103); P(c, null, 4, '#aebbd0');
    } },
    paw: { name: 'B 軟萌貓掌', note: '胖胖橘貓掌，粉紅肉球和小鈴鐺', draw(c) {
      const f = grad(c, 0, 130, '#ffd08a', '#f79a3c');
      c.beginPath(); c.moveTo(-34, 78); c.bezierCurveTo(-40, 120, -40, 140, -36, 164); c.lineTo(40, 164); c.bezierCurveTo(46, 140, 44, 120, 38, 78); c.closePath(); P(c, f); c.beginPath(); c.moveTo(-37, 112); c.lineTo(-20, 116); c.moveTo(41, 112); c.lineTo(24, 116); P(c, null, 8, '#d9701c');
      [[-38, 32, 19], [-14, 12, 20], [16, 12, 20], [40, 32, 19]].forEach(([x, y, r]) => { Art.ell(c, x, y, r, r * 1.12); P(c, f); }); Art.ell(c, 1, 58, 50, 42); P(c, f); [[-38, 36, 16], [-14, 20, 17], [16, 20, 17], [40, 36, 16]].forEach(([x, y, r]) => { Art.ell(c, x, y, r, r); c.fillStyle = '#ffc074'; c.fill(); });
      [[-38, 32], [-14, 12], [16, 12], [40, 32]].forEach(([x, y]) => { Art.ell(c, x, y, 9, 11); c.fillStyle = '#ff8fab'; c.fill(); Art.ell(c, x - 3, y - 4, 3, 3.5); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); });
      c.beginPath(); c.moveTo(1, 42); c.bezierCurveTo(18, 40, 36, 62, 27, 76); c.bezierCurveTo(20, 86, 10, 78, 1, 80); c.bezierCurveTo(-8, 78, -18, 86, -25, 76); c.bezierCurveTo(-34, 62, -16, 40, 1, 42); c.fillStyle = '#ff8fab'; c.fill(); Art.ell(c, -10, 55, 6, 4); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
      c.beginPath(); c.roundRect(-42, 124, 88, 16, 8); P(c, '#e8352c', 5); Art.ell(c, 2, 143, 13, 13); P(c, grad(c, 130, 156, '#fff0a0', '#f0a81e'), 5); c.beginPath(); c.moveTo(-9, 143); c.lineTo(13, 143); c.moveTo(2, 146); c.lineTo(2, 152); P(c, null, 3.5);
    } },
    hero: { name: 'C 小武將拳套', note: '有表情的小手，金護腕、紅纓飄帶', draw(c, t = 0) {
      const s = Math.sin(t * 5) * 8; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(16, 140); c.bezierCurveTo(16 + k * 40, 146 + s, 16 + k * 50, 176 - s, 16 + k * 66, 172 + s); c.lineTo(16 + k * 52, 196 + s); c.bezierCurveTo(16 + k * 34, 190, 16 + k * 20, 168, 16, 156); c.closePath(); P(c, '#e8352c', 5); });
      c.beginPath(); c.moveTo(-34, 114); c.lineTo(66, 114); c.lineTo(58, 158); c.lineTo(-26, 158); c.closePath(); P(c, grad(c, 114, 158, '#ffe48a', '#d48a1c')); c.beginPath(); c.moveTo(-28, 128); c.lineTo(61, 128); P(c, null, 4, '#a8660f'); Art.ell(c, 16, 143, 10, 10); P(c, grad(c, 133, 153, '#ff8a7a', '#c0161c'), 4);
      fist(c, ['#ffe6cc', '#ffbf93'], '#c8794e'); [[6, 86], [34, 86]].forEach(([x, y]) => { Art.ell(c, x, y, 5, 7); c.fillStyle = INK; c.fill(); Art.ell(c, x - 1.5, y - 2.5, 2, 2); c.fillStyle = '#fff'; c.fill(); }); cheek(c, -6, 98); cheek(c, 47, 98); c.beginPath(); c.arc(20, 94, 8, .15, Math.PI - .15); P(c, '#d8403c', 4);
    } },
    at,
    /* 每款：上方大圖，下方是推客人與教學滑動的實際樣子 (bg = 兩張遊戲截圖) */
    sheet(bg) {
      const L = [this.glove, this.paw, this.hero], X = 560, cv = document.createElement('canvas'); cv.width = X * 3 + 24; cv.height = 1330; const c = cv.getContext('2d'); c.fillStyle = '#0d2f2a'; c.fillRect(0, 0, cv.width, cv.height);
      L.forEach((D, i) => { c.save(); c.translate(24 + i * X, 24); c.fillStyle = '#17614f'; c.beginPath(); c.roundRect(0, 0, 536, 440, 24); c.fill(); at(c, 250, 62, -.12, 1.85, () => D.draw(c, .4));
        c.textAlign = 'center'; c.fillStyle = '#ffe08a'; c.font = `900 42px ${UIFONT}`; c.fillText(D.name, 268, 500); c.fillStyle = '#dff3ea'; c.font = `700 23px ${UIFONT}`; c.fillText(D.note, 268, 540);
        c.save(); c.beginPath(); c.roundRect(0, 570, 536, 712, 20); c.clip(); c.drawImage(bg, 0, 330, W, 712, 0, 570, 536, 712); c.translate(0, 570 - 330); at(c, W / 2 + 84, 700 + OY, .22, .95, () => D.draw(c, .4)); Art.se(c, '推他一把！', W / 2, 890 + OY, 40, { fill: '#fff', stroke: '#2c1e0d', lw: 12 }); c.restore(); c.restore(); });
      return cv;
    }
  };
})();
