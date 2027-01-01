/* 房間裝潢的總覽圖 (不會放進遊戲)。房間本身在 js/rooms.js。關卡進行中載入後執行 await RoomStudio.post()，輸出 design/rooms.png。 */
const RoomStudio = {
  async shoot(d, mode) { // mode：0 遊戲中、1 空房間
    G3.enter(d.build ? FACILITY.room.looks.indexOf(d.n) : 0);
    Game.run.musou = 30; G3.sync(0); G3.ready = 0; G3.sync(0); const hid = []; if (mode) { [...G3.guests.values(), ...Object.values(G3.gens)].forEach(m => { if (m.visible) { m.visible = false; hid.push(m); } }); }
    G3.scene.updateMatrixWorld(); G3.r.shadowMap.needsUpdate = true; G3.r.render(G3.scene, G3.cam); const v = document.createElement('canvas'); v.width = W; v.height = H; v.getContext('2d').drawImage(G3.r.domElement, 0, 0, W, H); hid.forEach(m => m.visible = true); d.info = { ...G3.r.info.render }; return v;
  },
  async sheet() {
    const L = [{ n: '現在', d: ['目前遊戲裡的房間', ''] }, ...Rooms.LIST], s = .68, w = W * s, h = H * s, h2 = h * .74, top = 112, v = document.createElement('canvas'); v.width = L.length * (w + 16) + 24; v.height = top + h + h2 + 36; const c = v.getContext('2d'); c.fillStyle = '#f3ead0'; c.fillRect(0, 0, v.width, v.height);
    for (let i = 0; i < L.length; i++) { const d = L[i], x = 20 + i * (w + 16); c.textBaseline = 'middle'; c.fillStyle = i ? '#5b1605' : '#666'; c.font = '900 34px "Noto Serif TC",serif'; c.fillText(d.n, x, 30); c.fillStyle = '#2c1e0d'; c.font = '700 20px "Noto Sans TC",sans-serif'; d.d.forEach((q, j) => c.fillText(q, x, 64 + j * 26)); c.drawImage(await this.shoot(d, 0), x, top, w, h); const e = await this.shoot(d, 1); c.drawImage(e, 0, H * .1, W, H * .74, x, top + h + 14, w, h2); }
    G3.decorate(); return v;
  },
  async post(v) { v = v || await this.sheet(); return (await fetch('/design/rooms.png', { method: 'POST', body: v.toDataURL('image/png').split(',')[1] })).status; }
};
window.RoomStudio = RoomStudio;
