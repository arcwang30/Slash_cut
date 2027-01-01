/* 圖鑑髮型總覽 (不隨遊戲載入)。在遊戲頁面載入後：StyleSheet.board(STYLES.slice(a, b)) → canvas */
window.StyleSheet = {
  board(L, n = 9) {
    const v = document.createElement('canvas'), c = v.getContext('2d'), w = 196, h = 232; v.width = w * n + 20; v.height = h * Math.ceil(L.length / n) + 20; c.fillStyle = '#0a2f28'; c.fillRect(0, 0, v.width, v.height); c.textAlign = 'center';
    L.forEach((s, i) => { const x = 10 + i % n * w, y = 10 + (i / n | 0) * h; c.fillStyle = ['#2f6f5f', '#2f5f9a', '#a87a1c'][s.rar - 1]; c.beginPath(); c.roundRect(x + 4, y + 4, w - 8, h - 8, 12); c.fill(); c.drawImage(G3.portrait(s), x + 6, y + 4, w - 12, w - 12); c.fillStyle = '#fff'; c.font = '900 20px "Noto Serif TC"'; c.fillText(Lang.t ? Lang.t(s.name) : s.name, x + w / 2, y + h - 16); }); return v;
  },
  save: async (n, v) => (await fetch('/design/' + n + '.png', { method: 'POST', body: v.toDataURL('image/png').split(',')[1] })).status
};
