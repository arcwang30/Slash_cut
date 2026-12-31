/* 開場剪刀的設計樣板。在遊戲頁面載入後：document.body.append(await Shears.sheet())；Shears.post() 存成 design/opening-shears.png。
   每款只畫「半把」：原點是軸心，刀尖朝上 (y -350)，刀刃在左、刀背在右，握把往左下；另一半由鏡射得到。 */
window.Shears = {
  /* ---------- 工具 ---------- */
  lin(c, x0, y0, x1, y1, L) { const g = c.createLinearGradient(x0, y0, x1, y1); L.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (L.length - 1), s)); return g; },
  GOLD: ['#5e3505', '#c98a1c', '#ffe08a', '#fffbe0'], SILVER: ['#3c4866', '#8f9dbd', '#e8f0ff', '#ffffff'], BRONZE: ['#3d2a10', '#8d6a30', '#d9b770', '#fff2c8'], BLACK: ['#17141f', '#3b3650', '#7a7298', '#e2dcf6'],
  fill(c, f, lw = 4, s = '#1a0f12') { c.lineJoin = 'round'; if (lw) { c.lineWidth = lw * 2; c.strokeStyle = s; c.stroke(); } c.fillStyle = f; c.fill(); },
  /* 金屬圓管：由外而內四層，看起來有厚度 */
  tube(c, path, w, P, out = 5) { c.lineCap = c.lineJoin = 'round'; [[w + out * 2, '#1a0f12', 0], [w, P[0], 0], [w * .74, P[1], -w * .06], [w * .42, P[2], -w * .13], [w * .14, P[3], -w * .2]].forEach(([l, s, d]) => { c.save(); c.translate(d, d); c.beginPath(); path(c); c.lineWidth = l; c.strokeStyle = s; c.stroke(); c.restore(); }); },
  gem(c, x, y, r, a, b, rim = this.GOLD) { // 寶石：金爪座 + 切面 + 亮點
    c.beginPath(); c.arc(x, y, r * 1.42, 0, TAU); this.fill(c, this.lin(c, x - r, y - r, x + r, y + r, [rim[3], rim[2], rim[1], rim[0]]), 3); c.beginPath(); c.arc(x, y, r * 1.06, 0, TAU); c.fillStyle = '#1a0f12'; c.fill();
    const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.28, a); g.addColorStop(1, b); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = r * .08; for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; c.beginPath(); c.moveTo(x + Math.cos(q) * r * .45, y + Math.sin(q) * r * .45); c.lineTo(x + Math.cos(q) * r * .95, y + Math.sin(q) * r * .95); c.stroke(); }
    c.beginPath(); c.ellipse(x - r * .32, y - r * .42, r * .3, r * .17, -.6, 0, TAU); c.fillStyle = '#fff'; c.fill();
  },
  /* 刀身外形：w 刀背最寬處，belly 弧度。刀刃 x≈-5，刀尖 (−2,−350) */
  shape(c, w = 27, belly = 12) { c.beginPath(); c.moveTo(-6, 22); c.lineTo(-5, -300); c.quadraticCurveTo(-4, -332, -2, -352); c.bezierCurveTo(w * .55, -310, w + belly * .4, -230, w, -120); c.quadraticCurveTo(w - 4, -40, 18, 22); c.closePath(); },
  /* 刀身：底色 → 紋路 → 刀背金邊 → 開鋒亮面 */
  blade(c, o) {
    this.shape(c, o.w, o.belly); this.fill(c, this.lin(c, -8, 0, o.w + 4, 0, o.body), 5); c.save(); this.shape(c, o.w, o.belly); c.clip(); if (o.etch) o.etch(c);
    c.beginPath(); c.moveTo(-8, 30); c.lineTo(-8, -360); c.lineTo(0, -352); c.quadraticCurveTo(7, -250, 5, 30); c.closePath(); c.fillStyle = this.lin(c, -8, 0, 7, 0, o.edge); c.fill(); c.beginPath(); c.moveTo(-1, -346); c.quadraticCurveTo(7, -250, 5, 30); c.strokeStyle = 'rgba(20,10,20,.35)'; c.lineWidth = 1.6; c.stroke();
    if (o.rim) { this.shape(c, o.w, o.belly); c.strokeStyle = this.lin(c, 0, -350, 0, 20, o.rim); c.lineWidth = 9; c.stroke(); this.shape(c, o.w, o.belly); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.26)'; for (const [y, h] of [[-262, 44], [-206, 12]]) { c.beginPath(); c.moveTo(-10, y); c.lineTo(50, y - 40); c.lineTo(50, y - 40 + h); c.lineTo(-10, y + h); c.fill(); } c.restore();
  },
  curl(c, x, y, r, d = 1) { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU * 1.35, q = r * (1 - i / 30); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a * d) * q, y + Math.sin(a * d) * q); } c.stroke(); },
  drop(c, x, y, l, w, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w, -l * .25, w * .9, -l * .75, 0, -l); c.bezierCurveTo(-w * .5, -l * .7, -w * .7, -l * .25, 0, 0); c.restore(); },

  /* ---------- 五款 ---------- */
  LIST: [
    { k: 'dragon', n: 'A 雙龍金剪', d: ['兩條金龍咬住刀身', '紅寶石龍眼、龍鱗握把'], glow: '255,178,50', pin: ['#ff5a4a', '#8a0010'],
      half(c, S) {
        const G = S.GOLD, ring = p => p.ellipse(-64, 152, 38, 54, .4, 0, TAU), neck = p => { p.moveTo(14, -10); p.bezierCurveTo(26, 44, -10, 70, -34, 104); };
        S.blade(c, { w: 25, body: ['#8a98b8', '#f4f8ff', '#aebbd6', '#5d6a8c'], edge: ['#fff', '#c9d6ee'], rim: G.slice(1), etch: c => { c.strokeStyle = 'rgba(190,125,20,.85)'; c.lineWidth = 2.4; for (let i = 0; i < 7; i++) S.curl(c, 16 - i * .6, -118 - i * 30, 8 - i * .5, i % 2 ? 1 : -1); } });
        S.tube(c, neck, 32, G); S.tube(c, ring, 22, G); c.strokeStyle = 'rgba(94,53,5,.8)'; c.lineWidth = 2.6; // 龍鱗
        for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, x = Math.cos(a) * 38, y = Math.sin(a) * 54, X = -64 + x * Math.cos(.4) - y * Math.sin(.4), Y = 152 + x * Math.sin(.4) + y * Math.cos(.4); c.beginPath(); c.arc(X, Y, 7, a + .4, a + 3.4); c.stroke(); }
        for (let i = 0; i < 5; i++) { const u = i / 4, x = 17 - u * u * 40, y = 14 + u * 74; for (const q of [-8, 2, 11]) { c.beginPath(); c.arc(x + q, y + q * .4, 7, -.2, 3); c.stroke(); } }
        for (const [x, y, l, a] of [[40, 4, 58, 2.1], [38, -14, 52, 1.75], [30, 24, 46, 2.5]]) { S.drop(c, x, y, l, 12, a); S.fill(c, S.lin(c, x, y - 20, x + 50, y + 40, ['#ffd45a', '#e2571c', '#8a1208']), 4); } // 火焰鬃毛
        c.beginPath(); c.moveTo(-9, 16); c.quadraticCurveTo(-16, -26, -10, -62); c.lineTo(0, -44); c.lineTo(5, -58); c.lineTo(10, -40); c.lineTo(15, -58); c.lineTo(20, -78); c.lineTo(24, -96); c.quadraticCurveTo(28, -120, 44, -112); c.quadraticCurveTo(56, -102, 44, -90); c.quadraticCurveTo(48, -72, 56, -58); c.quadraticCurveTo(64, -40, 52, -28); c.quadraticCurveTo(52, 6, 26, 24); c.closePath(); S.fill(c, S.lin(c, -10, -60, 56, 10, [G[3], G[2], G[1], G[0]]), 5); // 龍頭
        S.tube(c, p => { p.moveTo(44, -30); p.bezierCurveTo(72, -30, 84, -52, 82, -84); }, 11, G, 4); S.tube(c, p => { p.moveTo(42, -104); p.bezierCurveTo(66, -122, 72, -150, 56, -170); }, 4.5, G, 3); // 角、龍鬚
        c.strokeStyle = '#5e3505'; c.lineWidth = 3; S.curl(c, 42, -101, 6); c.beginPath(); c.moveTo(22, -62); c.quadraticCurveTo(36, -70, 50, -56); c.stroke(); S.gem(c, 35, -46, 7.5, '#ff4a3a', '#7a000c'); c.beginPath(); c.arc(10, 2, 13, 3.4, 5.6); c.stroke();
      } },
    { k: 'phoenix', n: 'B 鳳羽流光剪', d: ['刀背展開火紅鳳羽', '合起來像一對翅膀'], glow: '255,96,40', pin: ['#ffd24a', '#c04a00'],
      half(c, S) {
        const G = S.GOLD, F = [['#fff0a0', '#ff9a1f', '#d81e14', '#6e0418'], ['#ffe27a', '#ff6a1a', '#b80f1c', '#5a0320']];
        for (let i = 8; i >= 0; i--) { const u = i / 8, y = 6 - u * 178, l = 128 - u * 58, a = 1.32 - u * .92; S.drop(c, 14 + Math.sin(u * 3) * 6, y, l, 19 - u * 5, a); const e = [14 + Math.sin(a) * l, y - Math.cos(a) * l]; S.fill(c, S.lin(c, 14, y, e[0], e[1], [...F[i % 2]].reverse()), 4); c.strokeStyle = '#ffe9a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(16, y); c.lineTo(14 + Math.sin(a) * l * .86, y - Math.cos(a) * l * .86); c.stroke(); const m = .74, X = 14 + Math.sin(a) * l * m, Y = y - Math.cos(a) * l * m; if (i < 6) { c.beginPath(); c.ellipse(X, Y, 6, 9, a, 0, TAU); c.fillStyle = '#ffe27a'; c.fill(); c.beginPath(); c.ellipse(X, Y, 3.4, 5.4, a, 0, TAU); c.fillStyle = '#0d7f86'; c.fill(); } }
        S.blade(c, { w: 21, belly: 8, body: ['#ffe6c0', '#fff', '#ffd59a', '#d07a3a'], edge: ['#fff', '#ffe9d0'], rim: G.slice(1), etch: c => { c.strokeStyle = 'rgba(200,60,20,.6)'; c.lineWidth = 2; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(6, -40 - i * 25); c.quadraticCurveTo(15, -52 - i * 25, 26, -48 - i * 25); c.stroke(); } } });
        for (const [x, y, l, w, a] of [[-62, 176, 58, 13, 3.3], [-52, 184, 78, 15, 2.95], [-38, 182, 66, 13, 2.55]]) { S.drop(c, x, y, l, w, a); S.fill(c, S.lin(c, x, y, x + Math.sin(a) * l, y - Math.cos(a) * l, F[0]), 4); }
        S.tube(c, p => { p.moveTo(12, -16); p.bezierCurveTo(20, 40, -12, 62, -30, 96); }, 24, G); S.tube(c, p => p.ellipse(-60, 146, 36, 50, .42, 0, TAU), 17, G); S.tube(c, p => { p.moveTo(-10, 66); p.bezierCurveTo(24, 78, 34, 110, 14, 122); p.bezierCurveTo(2, 126, -2, 112, 8, 106); }, 8, G, 3); S.gem(c, -30, 100, 9, '#ff5a3a', '#8a0418');
      } },
    { k: 'jade', n: 'C 青銅玉環剪', d: ['青銅古刃配翡翠玉環', '和現在的介面最搭'], glow: '90,235,180', pin: ['#7dffc8', '#0b6b4c'],
      half(c, S) {
        const B = S.BRONZE;
        S.blade(c, { w: 32, belly: 16, body: ['#e9cf94', '#b98f4a', '#6f5a2c', '#2f5a4a'], edge: ['#fffbe6', '#e8cf90'], rim: ['#fff0c0', '#d9b05e', '#8d6a30'], etch: c => { c.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = -52 - i * 27, w = 15 - Math.max(0, i - 5) * 2; for (const [s, o] of [['rgba(30,22,8,.75)', 0], ['rgba(255,240,190,.55)', 1.6]]) { c.strokeStyle = s; c.beginPath(); c.moveTo(9 + o, y + o); c.lineTo(9 + w + o, y + o); c.lineTo(9 + w + o, y - 16 + o); c.lineTo(13 + o, y - 16 + o); c.lineTo(13 + o, y - 7 + o); c.lineTo(4 + w + o, y - 7 + o); c.stroke(); } } } });
        S.tube(c, p => { p.moveTo(12, -8); p.bezierCurveTo(18, 44, -8, 60, -28, 88); }, 34, B); c.save(); c.translate(-62, 150); c.rotate(.35); // 玉環
        c.beginPath(); c.ellipse(0, 0, 56, 68, 0, 0, TAU); c.ellipse(0, 0, 25, 35, 0, 0, TAU, true); const g = c.createRadialGradient(-20, -30, 6, 0, 0, 74); g.addColorStop(0, '#e8fff0'); g.addColorStop(.35, '#7fe0b0'); g.addColorStop(.75, '#1f9a70'); g.addColorStop(1, '#0a5540'); S.fill(c, g, 5); c.save(); c.clip('evenodd'); c.strokeStyle = 'rgba(235,255,240,.4)'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-70, -40 + i * 34); c.bezierCurveTo(-20, -70 + i * 34, 20, 0 + i * 30, 70, -30 + i * 34); c.stroke(); } c.restore();
        c.strokeStyle = 'rgba(8,70,50,.8)'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; S.curl(c, Math.cos(a) * 41, Math.sin(a) * 52, 7, i % 2 ? 1 : -1); } c.beginPath(); c.ellipse(-14, -44, 24, 7, -.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.restore();
        c.save(); c.translate(-30, 92); c.rotate(.6); c.beginPath(); c.roundRect(-30, -17, 60, 34, 8); S.fill(c, S.lin(c, -30, -17, 30, 17, [B[3], B[2], B[1], B[0]]), 4); c.strokeStyle = B[0]; c.lineWidth = 3; S.curl(c, -13, 0, 8); S.curl(c, 13, 0, 8, -1); c.restore();
        c.beginPath(); c.moveTo(-10, 22); c.lineTo(-12, -30); c.lineTo(10, -46); c.lineTo(40, -34); c.lineTo(50, -52); c.lineTo(48, -10); c.lineTo(28, 24); c.closePath(); S.fill(c, S.lin(c, -10, -40, 46, 20, [B[3], B[2], B[1], B[0]]), 5); c.strokeStyle = B[0]; c.lineWidth = 3.4; S.curl(c, 36, -20, 9); S.curl(c, 14, 8, 8, -1); // 獸面肩
      } },
    { k: 'black', n: 'D 玄鐵鎏金剪', d: ['黑刃金紋、紅繩流蘇', '最有武將氣勢'], glow: '255,60,40', pin: ['#ffd75a', '#8d5000'],
      half(c, S) {
        const G = S.GOLD, K = S.BLACK;
        S.blade(c, { w: 34, belly: 18, body: ['#3a3548', '#17141f', '#2c2838', '#0a090e'], edge: ['#fffbe0', '#ffc94a'], rim: G.slice(1), etch: c => { c.strokeStyle = '#f0b93a'; c.lineWidth = 2.8; [[20, -70, 11], [22, -104, 9], [19, -138, 11], [22, -172, 8], [17, -202, 9], [17, -232, 6]].forEach(([x, y, r], i) => { S.curl(c, x, y, r, i % 2 ? 1 : -1); c.beginPath(); c.moveTo(x - r, y + 4); c.quadraticCurveTo(x, y + 20, x + r + 4, y + 14); c.stroke(); }); c.fillStyle = 'rgba(255,205,90,.4)'; c.beginPath(); c.moveTo(5, 20); for (let y = 20; y > -350; y -= 6) c.lineTo(9 + Math.sin(y * .11) * 3, y); c.lineTo(0, -350); c.closePath(); c.fill(); } });
        const neck = p => { p.moveTo(14, -6); p.bezierCurveTo(22, 44, -10, 66, -34, 100); }; S.tube(c, neck, 31, K); for (let i = 0; i < 6; i++) { const u = i / 5, x = 15 - u * u * 38, y = 18 + u * 62; c.save(); c.translate(x, y); c.rotate(.3 + u * .6); c.beginPath(); c.roundRect(-19, -5, 38, 9, 4); S.fill(c, S.lin(c, -19, 0, 19, 0, ['#ff6a50', '#c5151b', '#6e0410']), 2.5); c.restore(); }
        S.tube(c, p => p.ellipse(-64, 152, 40, 54, .4, 0, TAU), 24, K); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2, x = Math.cos(a) * 40, y = Math.sin(a) * 54; c.save(); c.translate(-64 + x * Math.cos(.4) - y * Math.sin(.4), 152 + x * Math.sin(.4) + y * Math.cos(.4)); c.rotate(Math.atan2(Math.cos(a) * 54, -Math.sin(a) * 40) + .4); c.beginPath(); c.roundRect(-4.5, -16, 9, 32, 3); S.fill(c, S.lin(c, 0, -16, 0, 16, [G[3], G[2], G[1], G[0]]), 2.5); c.restore(); }
        c.beginPath(); c.moveTo(-11, 20); c.lineTo(-11, -22); c.quadraticCurveTo(14, -34, 34, -30); c.quadraticCurveTo(62, -30, 60, -62); c.quadraticCurveTo(80, -28, 50, -8); c.quadraticCurveTo(40, 6, 28, 22); c.closePath(); S.fill(c, S.lin(c, -10, -30, 60, 10, [G[3], G[2], G[1], G[0]]), 5); // 金護手
      },
      hang(c, S) { // 流蘇：永遠垂直往下
        c.save(); S.tube(c, p => { p.moveTo(0, 0); p.lineTo(-4, 26); }, 5, ['#6e0410', '#c5151b', '#ff6a50', '#ffc0b0'], 3); c.beginPath(); c.moveTo(-14, 34); c.lineTo(8, 34); c.lineTo(15, 118); c.lineTo(-24, 118); c.closePath(); S.fill(c, S.lin(c, -22, 0, 14, 0, ['#ff7a5c', '#d41a1e', '#7a0612']), 4); c.strokeStyle = 'rgba(80,0,10,.6)'; c.lineWidth = 2; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(-3 + i * 4, 44); c.lineTo(-4 + i * 7.5, 116); c.stroke(); } S.gem(c, -4, 30, 8, '#8dffd0', '#0b6b4c'); c.restore();
      } },
    { k: 'moon', n: 'E 月華寶石剪', d: ['白金花紋鋼、藍寶石', '新月握把，最典雅'], glow: '120,170,255', pin: ['#8fd0ff', '#1638a8'],
      half(c, S) {
        const P = ['#4a5478', '#a9b6d6', '#f2f6ff', '#ffffff'], G = S.GOLD;
        S.blade(c, { w: 22, belly: 9, body: ['#c3cfe8', '#ffffff', '#b8c5e2', '#7383aa'], edge: ['#fff', '#dfe9ff'], rim: ['#fff', '#cfdcf8', '#8f9dc4'], etch: c => { c.lineWidth = 1.7; for (let i = 0; i < 34; i++) { c.strokeStyle = i % 2 ? 'rgba(70,90,150,.42)' : 'rgba(255,255,255,.8)'; c.beginPath(); for (let x = -8; x <= 34; x += 3) c[x > -8 ? 'lineTo' : 'moveTo'](x, 10 - i * 11 + Math.sin(x * .24 + i * .9) * 5); c.stroke(); } } });
        [[13, -84, 7], [13, -112, 5.6], [12.5, -136, 4.6], [12, -156, 3.6]].forEach(([x, y, r]) => S.gem(c, x, y, r, '#5ab0ff', '#12258c', P));
        S.tube(c, p => { p.moveTo(8, -10); p.bezierCurveTo(16, 40, -12, 58, -32, 92); }, 20, P); S.tube(c, p => { p.moveTo(6, 34); p.bezierCurveTo(46, 40, 52, 84, 24, 92); p.bezierCurveTo(6, 94, 6, 74, 20, 74); }, 7, G, 3); S.tube(c, p => { p.moveTo(-22, 74); p.bezierCurveTo(-62, 54, -72, 28, -52, 16); p.bezierCurveTo(-38, 12, -34, 28, -46, 32); }, 7, G, 3);
        c.save(); c.translate(-62, 150); c.rotate(.4); c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.arc(13, -9, 43, 0, TAU, true); S.fill(c, S.lin(c, -60, -50, 50, 60, ['#ffffff', '#dfe8ff', '#93a3cc', '#4a5478']), 5); c.beginPath(); c.arc(13, -9, 47, 0, TAU); c.strokeStyle = S.lin(c, -40, -50, 50, 50, [G[3], G[2], G[1]]); c.lineWidth = 5; c.stroke(); // 新月環
        for (let i = 0; i < 7; i++) { const a = 1.35 + i * .37, r = 57 - Math.abs(i - 3) * .8; S.gem(c, Math.cos(a) * r, Math.sin(a) * r, i === 3 ? 6 : 3.4, '#8fd0ff', '#1a30a0', P); } c.restore(); S.gem(c, -32, 92, 8, '#5ab0ff', '#12258c');
        c.beginPath(); c.moveTo(-9, 18); c.bezierCurveTo(-14, -20, 0, -40, 11, -66); c.bezierCurveTo(24, -40, 46, -40, 44, -16); c.bezierCurveTo(40, 4, 26, 4, 22, 20); c.closePath(); S.fill(c, S.lin(c, -8, -60, 44, 16, [P[3], P[2], P[1], P[0]]), 4); c.strokeStyle = G[1]; c.lineWidth = 3; S.curl(c, 30, -18, 8); S.curl(c, 6, -20, 7, -1);
      } }
  ],
  Z: 2.2,
  stamp(d) { return d.v || (d.v = (() => { const v = document.createElement('canvas'), Z = this.Z; v.width = 300 * Z; v.height = 720 * Z; const c = v.getContext('2d'); c.scale(Z, Z); c.translate(160, 372); d.half(c, this); return v; })()); },
  /* t：動畫時間 (0～.5 張開合上，.5 迸火花) */
  draw(c, d, t) {
    const open = t < .5 ? lerp(.5, .62, t / .35) * (1 - Movie_ease((t - .36) / .14)) + .02 : .02, z = 1.2 + t * .2, X = W / 2, Y = H * .56; c.save();
    c.fillStyle = '#07060f'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(X, Y - 90, 10, X, Y - 90, 520); g.addColorStop(0, `rgba(${d.glow},${t < .5 ? .5 : .85})`); g.addColorStop(.5, `rgba(${d.glow},.16)`); g.addColorStop(1, `rgba(${d.glow},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'lighter'; Art.rays(c, X, Y - 40, 900, 16, `rgba(${d.glow},.09)`, .1 + t * .4); c.restore();
    c.translate(X, Y); c.scale(z, z); const v = this.stamp(d); [-1, 1].forEach(k => { c.save(); c.rotate(k * open); c.scale(k, 1); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 22; c.drawImage(v, -160, -372, 300, 720); c.shadowBlur = 0; if (d.hang) { c.translate(-78, 206); c.rotate(-open); d.hang(c, this); } c.restore(); }); this.gem(c, 0, 0, 15, ...d.pin); c.restore();
    if (t >= .5) { const Q = Y - 250; c.save(); c.globalCompositeOperation = 'lighter'; const b = c.createRadialGradient(X, Q, 0, X, Q, 170); b.addColorStop(0, 'rgba(255,255,255,.95)'); b.addColorStop(.2, `rgba(${d.glow},.6)`); b.addColorStop(1, `rgba(${d.glow},0)`); c.fillStyle = b; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff6c8'; c.lineCap = 'round'; for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 80 + (i * 53 % 190); c.lineWidth = 2 + i % 4; c.beginPath(); c.moveTo(X + Math.cos(a) * r, Q + Math.sin(a) * r); c.lineTo(X + Math.cos(a) * (r + 34), Q + Math.sin(a) * (r + 34)); c.stroke(); } c.restore(); }
  },
  old(c, t) { c.fillStyle = '#07060f'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, 420); g.addColorStop(0, `rgba(197,34,28,${t < .5 ? .3 : .75})`); g.addColorStop(1, 'rgba(197,34,28,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); Movie.blades(c, t); },
  sheet() {
    window.Movie_ease = u => 1 - (1 - clamp(u, 0, 1)) ** 3; const s = .6, w = W * s, h = 900 * s, L = [...(Movie.blades ? [{ n: '現在', d: ['目前遊戲裡的剪刀', ''] }] : []), ...this.LIST], v = document.createElement('canvas'), top = 104; v.width = L.length * (w + 16) + 24; v.height = top + 2 * (h + 14) + 10; const c = v.getContext('2d'); c.fillStyle = '#f3ead0'; c.fillRect(0, 0, v.width, v.height);
    L.forEach((d, i) => { const x = 20 + i * (w + 16); c.fillStyle = i ? '#5b1605' : '#666'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '900 34px "Noto Serif TC",serif'; c.fillText(d.n, x, 26); c.fillStyle = '#2c1e0d'; c.font = '700 20px "Noto Sans TC",sans-serif'; d.d.forEach((q, j) => c.fillText(q, x, 58 + j * 26));
      [.2, .56].forEach((t, j) => { const f = document.createElement('canvas'); f.width = W; f.height = H; const k = f.getContext('2d'); d.k ? this.draw(k, d, t) : this.old(k, t); c.drawImage(f, 0, (H - 900) / 2, W, 900, x, top + j * (h + 14), w, h); }); });
    return v;
  },
  async post(v = this.sheet()) { return (await fetch('/design/opening-shears.png', { method: 'POST', body: v.toDataURL('image/png').split(',')[1] })).status; }
};
