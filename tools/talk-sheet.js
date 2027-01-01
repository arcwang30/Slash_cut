/* 對話表情總覽圖 (不隨遊戲載入)。await TalkSheet([[關, 武將id, 第幾句, 第幾個字], …]) → canvas；關寫負數 = 輸給那一關 BOSS 的調侃 */
window.TalkSheet = async (L, cols = 5, cw = 240, ch = 520) => {
  const cv = document.createElement('canvas'); cv.width = cw * cols; cv.height = ch * Math.ceil(L.length / cols); const c = cv.getContext('2d');
  for (const [j, [k0, id, li, n, why]] of L.entries()) {
    Drama.on = false; Game.run = null; UI.hide(); Save.d.general = id; const k = Math.abs(k0) - 1;
    if (k0 < 0) { Game.start(STAGES[k], k, gen(id), {}); const r = Game.run; r.done = r.stage.n; r.state = 'intro'; r.st = 9; Game.update(1 / 60); let q = 0; while (r.state !== 'cut' && q++ < 400) Game.update(1 / 60); r.q.tufts.forEach((t, i) => { if (i % 3) t.alive = false; }); G3.sync(.016); r.over = true; r.why = why || 'hp'; Drama.taunt(r, () => {}); } else Drama.run(k, () => {});
    for (let i = 0; i < 70; i++) Drama.frame(1 / 60); while (Drama.i < li) { Drama.n = 999; Drama.step(); } Drama.n = n; Drama.write(n); for (let i = 0; i < 45; i++) { Drama.rest = 1; Drama.frame(1 / 60); } G3.draw();
    const d = G3.r.domElement, s = d.width / cw, x = j % cols * cw, y = (j / cols | 0) * ch; c.drawImage(d, 0, 0, d.width, ch * s, x, y, cw, ch); c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(x, y + ch - 64, cw, 64); c.fillStyle = '#ffe08a'; c.font = `900 16px ${UIFONT}`; c.textAlign = 'left'; c.fillText(Drama.feel(), x + 8, y + ch - 46); c.fillStyle = '#fff'; c.font = `700 13px ${UIFONT}`; const t = Drama.L[Drama.i].text; c.fillText(t.slice(0, 17), x + 8, y + ch - 26); c.fillText(t.slice(17, 34), x + 8, y + ch - 9); await new Promise(r => setTimeout(r, 0));
  }
  Drama.on = false; Game.run = null; UI.hide(); return cv;
};
