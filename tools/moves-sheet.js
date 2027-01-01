/* 武將動作總覽圖 (不隨遊戲載入)。在遊戲頁面：await MovesSheet(['guanyu', …]) → canvas。每列一位，欄 = 待機、揮剪一、揮剪二、歡呼、驚嚇 */
window.MovesSheet = async (ids, cw = 250, ch = 330) => {
  const cols = [['idle', 1.2, '待機'], ['slash', .31, '揮剪一'], ['slash', 1.5 + .31, '揮剪二'], ['happy', .55, '歡呼'], ['scared', 1.5, '驚嚇']], cv = document.createElement('canvas'); cv.width = cw * cols.length + 70; cv.height = ch * ids.length + 34; const c = cv.getContext('2d'); c.fillStyle = '#0d2f2a'; c.fillRect(0, 0, cv.width, cv.height); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 20px ${UIFONT}`; c.fillStyle = '#ffe08a'; cols.forEach((k, i) => c.fillText(k[2], 70 + cw * (i + .5), 18));
  const say = Voice.say; Voice.say = () => {}; Game.run = null; UI.hide(); G3.tour = null;
  for (const [j, id] of ids.entries()) {
    c.fillStyle = '#ffe08a'; c.font = `900 22px ${UIFONT}`; [...gen(id).name].forEach((s, i) => c.fillText(s, 36, 34 + ch * (j + .5) + i * 28 - 28));
    for (const [i, [act, at]] of cols.entries()) {
      G3.viewer = { yaw: 0, act, t: act === 'slash' ? Math.floor(at / 1.5) * 1.5 : 0, id }; const t0 = Math.floor(Game.t) + 10; Game.t = t0 - (at - G3.viewer.t); const n = 30, dt = (at - G3.viewer.t) / n; Game.t = act === 'slash' ? t0 : 60 - 0; for (let f = 0; f < n; f++) { Game.t += dt; G3.sync(dt); } G3.draw(); const d = G3.r.domElement, s = Math.min(d.width / 540, d.height / 960) , sw = d.width * .94, sh = sw * ch / cw; c.drawImage(d, d.width * .03, (d.height - sh) / 2, sw, sh, 70 + cw * i + 2, 34 + ch * j + 2, cw - 4, ch - 4);
    } await new Promise(r => setTimeout(r, 0));
  }
  Voice.say = say; G3.viewer = null; return cv;
};
