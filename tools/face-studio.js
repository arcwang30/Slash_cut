/* 武將頭像產生器 (開發用，不會載入遊戲)。改了武將造型後，在遊戲頁的主控台載入這個檔案，執行 await Face.all()，
   會把 15 位的預設頭像存成 assets/face-<id>.webp (需要能接收 POST 的測試伺服器)。 */
window.Face = {
  async all() {
    const D = Save.d.general, r = []; Save.d.general = ''; G3.live = true; G3.snaps = {};
    for (const g of GENERALS) { const v = document.createElement('canvas'); v.width = v.height = 512; v.getContext('2d').drawImage(G3.snap('face' + g.id, () => { const m = G3.kit.makeGeneral(g, '', { key: '' }); m.pose(1.1, { swing: 1, dir: 1, expr: 'cool', now: 1 }); m.rotation.y = -.32; return m; }, [-280, 280, 250, -310]), 0, 0, 512, 512); r.push((await fetch(`/assets/face-${g.id}.webp`, { method: 'POST', body: v.toDataURL('image/webp', .9).split(',')[1] })).status); }
    G3.live = false; Save.d.general = D; return r;
  }
};
