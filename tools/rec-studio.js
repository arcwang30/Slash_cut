/* 逐格錄影 (不隨遊戲載入)：把畫面一格一格存到 design/rec/，再用 ffmpeg 接成影片。需要測試伺服器。 */
window.Rec = {
  n: 0, cap: '',
  async frame(dt = 1 / 30) {
    Game.t += dt; Game.update(dt); G3.sync(dt); G3.draw(); const v = this.v || (this.v = Object.assign(document.createElement('canvas'), { width: W, height: Math.ceil(H / 2) * 2 + 90 })), c = v.getContext('2d'); c.fillStyle = '#0d2f2a'; c.fillRect(0, 0, v.width, v.height); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.drawImage(G3.r.domElement, 0, 0, W, H); Game.overlay(c, Game.run); c.restore();
    c.fillStyle = '#ffe08a'; c.font = `900 29px ${UIFONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(this.cap, W / 2, v.height - 44); const b = v.toDataURL('image/jpeg', .9).split(',')[1], i = this.n++; await fetch(`/design/rec/${this.tag || 'f'}-${String(i).padStart(4, '0')}.jpg`, { method: 'POST', body: b });
  },
  async run(sec, cap) { if (cap != null) this.cap = cap; for (let i = 0; i < sec * 30; i++) await this.frame(); },
  async cut(t) { const d = t.x > 0 ? 1 : -1, x = t.sx, y = t.sy; Game.down({ x: x + d * 90, y: y - 70 }); for (let i = 1; i <= 5; i++) { Game.move({ x: x + d * (90 - i * 24), y: y - 70 + i * 22 }); await this.frame(); if (!t.alive) break; } Game.up && Game.up({ x, y }); },
  ready(i, gid) { Game.run = null; UI.hide(); Game.start(STAGES[i], i, gen(gid), {}); const r = Game.run; r.hint = null; r.pops = []; return r; }
};
/* 閃白提示的示範影片：await Rec.hint() → design/rec/hint-*.jpg */
Rec.hint = async () => {
  const r = Rec.ready(0, 'zhaoyun'); for (let i = 0; i < 120 && r.state !== 'cut'; i++) { Game.update(1 / 30); G3.sync(1 / 30); }
  const q = r.q, A = () => q.tufts.filter(t => t.alive), run = async (s, cap) => { r.items.length = 0; await Rec.run(s, cap); }; q.nextAct = 99; q.sayT = 0; q.tufts.forEach(t => t.hp = 1); Rec.tag = 'hint'; Rec.n = 0; G3.sync(1 / 30);
  await run(.5, '還剩很多頭髮'); await run(3.6, '停手 3 秒：輕輕閃一次'); const L = A().sort((a, b) => a.y - b.y), lo = L.slice(-4), K = [L[1], lo.reduce((a, b) => a.x < b.x ? a : b), lo.reduce((a, b) => a.x > b.x ? a : b)]; K.forEach(t => t.hp = 999); Rec.cap = '繼續剪：不會閃';
  for (const t of L) if (!K.includes(t) && t.alive) { r.items.length = 0; await Rec.cut(t); } K.forEach(t => t.hp = 1); r.pops = [];
  await run(4, '剩 3 撮：每 0.8 秒閃白光'); await Rec.cut(A()[0]); await run(2.8, '剩 2 撮：繼續閃'); while (A().length > 1) await Rec.cut(A()[0]); while (r.last) await run(1 / 30, '最後一刀的圓圈（原本就有）'); await run(3.2, '錯過後：沒有光圈，只有同樣的閃白'); if (A()[0]) await Rec.cut(A()[0]); await run(1, '剪完');
};
