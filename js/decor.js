/* 裝飾道具：只改外觀、不影響玩法。清單與價格在 config.js 的 DECOR。
   存檔 Save.d.deco = { own: [買過的 id], tool, fx, cape, chair }，空字串 = 原本的樣子。
   Decor.on(欄位) 回傳現在該用哪一款；商店試看時以 Decor.tryon 優先。造型在 Decor3D (由 chars3d.js 呼叫)，刀光在最下面。 */
const Decor = {
  tryon: null,
  get d() { const D = Save.d; return D.deco || (D.deco = { own: [], tool: '', fx: '', cape: '', chair: '' }); },
  on(slot) { if (window.G3 && G3.tour) return ''; const t = this.tryon; return t && t.slot === slot ? t.id : this.d[slot] || ''; }, // 店面佈置頁要看得到原本的椅子
  toolFor(g) { return g.id === Save.d.general && !(typeof Movie !== 'undefined' && Movie.scene) ? this.on('tool') : ''; }, // 只換出戰武將手上的工具；開場動畫維持招牌武器
  wearFor(g) { // 出戰武將身上的配件與服裝
    if (g.id !== Save.d.general) return { key: '' }; const w = { head: this.on('head'), back: this.on('back'), suit: this.on('suit') }; w.key = w.head || w.back || w.suit ? `${w.head}|${w.back}|${w.suit}` : ''; return w;
  },
  solo() { return !!this.tryon && ['tool', 'head', 'back', 'suit'].includes(this.tryon.slot); } // 試看時只看武將
};

window.Decor3D = Z => {
  const { K, T, V, UP, PI, mesh, ball, oval, cyl, box, torus, spike, plate, Sweep, mat, cm, memo, tex, GOLD, STEEL } = Z;
  const X = V(1, 0, 0), F = V(0, 0, 1), rings = L => new Sweep().strip(L.map(([y, a, b, x], i) => ({ c: V(x || 0, y, 0), s: X, f: F, rx: a, rz: b ?? a, v: i / (L.length - 1) })), 20).geo();
  const pair = (g, y, blade) => { g.blades = [-1, 1].map(s => { const b = new T.Group(); blade(b, s); b.position.set(0, y, s * 5); g.add(b); return b; }); };

  /* ---------- 理髮工具：原點 = 握住的地方，往 +y 延伸 ---------- */
  const TOOLS = {
    gold(g) { // 黃金剪
      const G = GOLD(), L = cm('#ffe680', { spec: .9, rim: .5 }), ruby = cm('#e8392f', { spec: .9 });
      pair(g, 50, (b, s) => { b.add(plate([[-12, -14], [12, -14], [17, 24], [15 * s, 116], [-1 * s, 156], [-16 * s, 116], [-17, 24]], 8, G), plate([[-3, 22], [3, 22], [2 * s, 118], [-1, 118]], 12, L, 0), torus(28, 9, G, -s * 26, -52, 0), cyl(10, 26, L, -s * 10, -18, 0, 3)); [0, 1, 2, 3].forEach(i => b.add(ball(5, i % 2 ? cm('#ffffff', { spec: .9 }) : ruby, -s * 26 + Math.sin(i * PI / 2) * 28, -52 + Math.cos(i * PI / 2) * 28, 9, 2))); });
      const p = cyl(16, 30, L, 0, 50, 0, 3); p.rotation.x = PI / 2; g.add(p, ball(10, ruby, 0, 50, 17, 3)); g.userData.y = 8;
    },
    dragon(g) { // 青龍剪：兩片偃月刀
      const G = GOLD(), S = STEEL(), jade = cm('#1f9e6a', { spec: .5, rim: .35 }), dk = cm('#12603f');
      pair(g, 50, (b, s) => {
        const q = new T.Shape(); q.moveTo(-11 * s, -8); q.lineTo(9 * s, -8); q.bezierCurveTo(16 * s, 40, 50 * s, 74, 40 * s, 132); q.bezierCurveTo(34 * s, 158, 12 * s, 170, -8 * s, 172); q.bezierCurveTo(4 * s, 150, -8 * s, 136, -16 * s, 126); q.lineTo(-25 * s, 116); q.lineTo(-13 * s, 104); q.closePath();
        const m = K.slab(q, 7, S); b.add(m, plate([[-5 * s, 8], [4 * s, 8], [22 * s, 88], [18 * s, 128], [0, 134], [-5 * s, 90]], 11, jade, 0), torus(27, 9, jade, -s * 25, -52, 0), cyl(9, 26, G, -s * 9, -18, 0, 3)); [.4, 1.4, 2.4, 3.4].forEach(a => b.add(spike(6, 14, G, V(-s * 25 - s * Math.sin(a) * 34, -52 - Math.cos(a) * 34, 0), V(-s * Math.sin(a), -Math.cos(a), 0), 2)));
      });
      const h = new T.Group(); h.position.set(0, 50, 18); h.add(oval(20, 22, 13, jade, 0, 0, 0, 3), oval(13, 9, 12, jade, 0, -13, 9, 3)); [-1, 1].forEach(s => h.add(ball(6, '#ffffff', s * 8, 5, 11, 2), ball(3, INK, s * 8, 4, 16, 0), spike(5, 28, G, V(s * 13, 25, -2), V(s * .6, 1, -.2), 2), ball(2.4, dk, s * 5, -10, 20, 0), spike(3, 26, G, V(s * 22, -16, 8), V(s, -.4, .2), 1.5))); g.add(h);
      const t = new T.Group(); t.position.set(0, 30, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; t.add(spike(6, 46, cm('#e8392f'), V(Math.cos(a) * 9, -20, Math.sin(a) * 9), V(Math.cos(a) * .2, -1, Math.sin(a) * .2), 2)); } g.add(t); g.tassel = t; g.userData.y = 8;
    },
    duster(g) { // 雞毛撢子
      const cane = cm('#e0b35a', { spec: .3 }); g.add(cyl(8, 150, cane, 0, -12, 0), torus(12, 3, cm('#e8392f'), 0, -90, 0, 2)); [-60, -20, 20].forEach(y => g.add(cyl(10, 5, cm('#a8762c'), 0, y, 0, 2)));
      ['#6b3516', '#9a5220', '#c97a2e'].forEach((col, k) => { const S = new Sweep(); for (let r = k; r < 11; r += 3) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r * .37, y = 56 + r * 15, R = 34 * Math.sin(clamp((r + 2.5) / 13, 0, 1) * PI) + 12, d = V(Math.cos(a), 0, Math.sin(a)); S.lock([V(0, y - 6, 0).addScaledVector(d, 4), V(0, y + 12, 0).addScaledVector(d, R * .7), V(0, y + 10 + r, 0).addScaledVector(d, R * 1.15), V(0, y - 6 + r * 2, 0).addScaledVector(d, R * 1.4)], 13, 5, V(0, y - 40, 0), { n: 6, seg: 6 }); } g.add(mesh(S.geo(), cm(col, { rim: .3 }), 0, 0, 0, 2.6)); });
      const S = new Sweep(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; S.lock([V(0, 206, 0), V(Math.cos(a) * 9, 226, Math.sin(a) * 9), V(Math.cos(a) * 20, 240, Math.sin(a) * 20), V(Math.cos(a) * 34, 234, Math.sin(a) * 34)], 10, 5, V(0, 190, 0), { n: 6, seg: 6 }); } g.add(mesh(S.geo(), cm('#e39a45', { rim: .3 }), 0, 0, 0, 2.6));
    },
    onion(g) { // 大蔥
      const W = cm('#fdfdf0', { spec: .3, rim: .2 }), M = cm('#bfe38a', { spec: .2 }), N = cm('#3fa345', { spec: .25, rim: .25 });
      g.add(mesh(rings([[-84, 1], [-82, 13], [-72, 19], [-52, 17], [40, 15], [72, 16], [76, 1]]), W), mesh(rings([[66, 1], [68, 17], [96, 18], [100, 1]]), M));
      const S = new Sweep(); [[-34, 236, -6, 13], [30, 250, 10, 14], [4, 214, -22, 12], [-8, 196, 22, 11]].forEach(([x, y, z, w]) => S.lock([V(x * .1, 88, z * .3), V(x * .35, 88 + (y - 88) * .4, z * .6), V(x, 88 + (y - 88) * .78, z), V(x * 2.1, y, z)], w, 9, V(0, 60, -200), { root: 1, n: 12, seg: 10 })); g.add(mesh(S.geo(), N));
      const Q = new Sweep(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; Q.lock([V(0, -80, 0), V(Math.cos(a) * 9, -94, Math.sin(a) * 9), V(Math.cos(a) * 14, -110, Math.sin(a) * 14)], 3, 3, V(0, 0, 0), { n: 5, seg: 5 }); } g.add(mesh(Q.geo(), cm('#e8d9a8'), 0, 0, 0, 1.8));
    },
    fish(g) { // 鹹魚：抓著尾巴
      const sk = memo('fishm', () => mat({ map: tex(256, 256, c => { const q = c.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, '#5f7f9c'); q.addColorStop(.28, '#8fb0c8'); q.addColorStop(.5, '#e6eef2'); q.addColorStop(.72, '#8fb0c8'); q.addColorStop(1, '#5f7f9c'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(40,60,90,.35)'; c.lineWidth = 3; for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * 32 + j % 2 * 16, j * 22, 13, .2, PI - .2); c.stroke(); } }), spec: .35, rim: .3 }));
      const b = mesh(rings([[-20, 8, 7], [20, 11, 8], [60, 27, 15], [110, 39, 20], [150, 36, 20], [184, 24, 16], [206, 9, 8], [210, 1, 1]]), sk); g.add(b); const fin = cm('#4f6d8a', { rim: .3 });
      g.add(plate([[-6, -14], [6, -14], [38, -62], [10, -50], [0, -42], [-10, -50], [-38, -62]], 6, fin), plate([[34, 76], [62, 104], [56, 136], [36, 140]], 5, fin, 3), plate([[-26, 62], [-50, 74], [-38, 96]], 5, fin, 3));
      [-1, 1].forEach(s => { const e = new T.Group(); e.position.set(4, 168, s * 19); [-1, 1].forEach(k => { const x = box(20, 5, 4, INK, 0, 0, 0, 0); x.rotation.z = k * PI / 4; e.add(x); }); g.add(e); }); g.add(torus(15, 4, cm('#d9a441'), 0, 12, 0, 2)); g.children[g.children.length - 1].rotation.x = PI / 2;
    }
  };
  const buildTool = k => { const g = new T.Group(); TOOLS[k](g); g.position.set(0, g.userData.y || 0, 17); return g; };

  /* ---------- 圍布：1024×512 的貼圖，左右 = 繞一圈 (中央是正面)，上 = 領口 ---------- */
  const folds = (c, w, h) => { for (let i = 0; i < 18; i++) { const x = i * w / 18 + 20, g = c.createLinearGradient(x - 24, 0, x + 24, 0); g.addColorStop(0, 'rgba(50,30,70,0)'); g.addColorStop(.6, 'rgba(50,30,70,.26)'); g.addColorStop(.68, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 24, 60, 48, h); } };
  const CAPES = {
    tiger: { col: '#ff9a2e', draw(c, w, h) {
      c.fillStyle = '#ffab45'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h * .62, 20, w / 2, h * .62, 170); g.addColorStop(0, '#fff6e0'); g.addColorStop(.7, '#fff0d0'); g.addColorStop(1, 'rgba(255,240,208,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#2b1a1a';
      for (let j = 0; j < 7; j++) [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) { const x = w / 2 + s * (92 + i * 112 + j % 2 * 34), y = 34 + j * 68, L = 88 - i * 4; c.beginPath(); c.moveTo(x - s * 34, y + 12); c.quadraticCurveTo(x + s * 12, y - 16, x + s * L * .8, y - 4); c.quadraticCurveTo(x + s * 14, y + 14, x - s * 34, y + 12); c.fill(); } }); folds(c, w, h); c.fillStyle = '#fff6e0'; for (let i = 0; i < 52; i++) { c.beginPath(); c.arc(i * 20, h - 8, 15, 0, TAU); c.fill(); }
    } },
    melon: { col: '#2f9e44', draw(c, w, h) {
      c.fillStyle = '#5cc463'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d6b34'; for (let i = 0; i < 18; i++) { const x = i * w / 18; c.beginPath(); c.moveTo(x, 0); for (let y = 0; y <= 300; y += 20) c.lineTo(x + 8 + (y / 20 % 2 ? 10 : 0), y); for (let y = 300; y >= 0; y -= 20) c.lineTo(x + 32 + (y / 20 % 2 ? 0 : 10), y); c.fill(); }
      const B = (y, a, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x / w * TAU * 9) * a); c.lineTo(w, h); c.fill(); }; B(236, 10, '#e6f7c8'); B(266, 10, '#ff5a5f'); c.fillStyle = '#2b1a1a'; for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) { c.save(); c.translate(i * 51.2 + j % 2 * 25 + 12, 318 + j * 62); c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(12, 8, 0, 11); c.quadraticCurveTo(-12, 8, 0, -15); c.fill(); c.restore(); } folds(c, w, h);
    } },
    brocade: { col: '#c5221c', draw(c, w, h) {
      c.fillStyle = '#c5221c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,197,31,.6)'; c.lineWidth = 5; c.lineCap = 'round'; for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const x = i * 86 + j % 2 * 43, y = 70 + j * 104; if (Math.abs(x - w / 2) < 130 && y > 90) continue; c.beginPath(); c.arc(x, y, 15, 2.4, 7.4); c.moveTo(x + 30, y + 10); c.arc(x + 18, y + 10, 12, 0, 3.4, true); c.moveTo(x - 32, y + 18); c.lineTo(x + 32, y + 22); c.stroke(); } folds(c, w, h);
      c.fillStyle = '#ffc51f'; c.fillRect(0, h - 48, w, 48); c.fillStyle = '#8c1c14'; for (let i = 0; i < 32; i++) { c.fillRect(i * 32 + 6, h - 36, 20, 6); c.fillRect(i * 32 + 6, h - 36, 6, 24); c.fillRect(i * 32 + 14, h - 18, 12, 6); }
      c.save(); c.translate(w / 2, 292); c.scale(.92, 1); c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.fillStyle = '#ffc51f'; c.fill(); c.beginPath(); c.arc(0, 0, 98, 0, TAU); c.fillStyle = '#8c1c14'; c.fill(); c.beginPath(); c.arc(0, 0, 90, 0, TAU); c.strokeStyle = '#ffc51f'; c.lineWidth = 4; c.stroke(); Art.text(c, '龍', 0, 6, 132, { lw: 0, fill: '#ffd95a' }); c.restore();
    } }
  };
  const capeOf = () => { const k = Decor.on('cape'), o = CAPES[k]; return o && { col: o.col, mat: memo('dcape' + k, () => mat({ map: tex(1024, 512, o.draw), rim: .1 })) }; };

  /* ---------- 椅子：座面 y -262、扶手 x ±158 y -208，和原本的椅子同位置 ---------- */
  const CHAIRS = {
    toilet(g) { // 馬桶椅
      const W = cm('#f7fbff', { spec: .5, rim: .15 }), S = STEEL(), B = cm('#8fd0f5', { spec: .4 });
      const lathe = (L, m) => mesh(new T.LatheGeometry(L.map(p => new T.Vector2(...p)), 32), m); const bowl = lathe([[0, -408], [92, -408], [88, -388], [58, -372], [54, -340], [92, -306], [124, -276], [124, -262], [0, -262]], W); bowl.scale.z = 1.05; g.add(bowl);
      const ring = torus(116, 14, B, 0, -254, 4); ring.rotation.x = PI / 2; g.add(ring, box(322, 172, 62, W, 0, -152, -128), box(344, 24, 78, W, 0, -58, -128), cyl(17, 13, GOLD(), 0, -42, -128, 3));
      const lid = oval(124, 92, 9, B, 0, -160, -92); g.add(lid, box(44, 12, 12, GOLD(), 136, -98, -92, 3), ball(9, GOLD(), 116, -98, -92, 3));
      [-1, 1].forEach(s => g.add(K.limb(V(s * 158, -212, -84), V(s * 158, -212, 92), 12, S), K.limb(V(s * 158, -212, 92), V(s * 158, -392, 92), 9, S)));
      const p = cyl(30, 46, cm('#ffffff'), 206, -262, 74, 4); p.rotation.z = PI / 2; const h = cyl(10, 50, cm('#b98a5a'), 206, -262, 74, 2); h.rotation.z = PI / 2; g.add(p, h, box(42, 64, 4, cm('#ffffff'), 206, -304, 103, 3), K.limb(V(158, -262, 74), V(232, -262, 74), 5, S)); // 捲筒衛生紙
      g.add(cyl(8, 150, cm('#c98232'), -214, -290, 60, 3)); const u = mesh(new T.SphereGeometry(38, 20, 12, 0, TAU, 0, PI / 2), cm('#e8392f', { rim: .3 }), -214, -396, 60); g.add(u); // 通樂吸盤
      g.add(box(176, 10, 66, B, 0, -368, 150, 3));
    },
    panda(g) { // 熊貓椅：抱著客人的大熊貓
      const W = cm('#fffdf6', { rim: .12 }), D = cm('#2b2838', { rim: .3 }), P = cm('#ff9ab0');
      g.add(oval(158, 128, 62, W, 0, -204, -112), oval(142, 96, 116, W, 0, -322, -8)); [-1, 1].forEach(s => {
        const e = oval(46, 46, 22, D, s * 134, -76, -120); g.add(e, oval(24, 24, 10, P, s * 136, -76, -100, 0));
        g.add(K.limb(V(s * 150, -190, -92), V(s * 162, -214, 40), 31, D), oval(34, 30, 38, D, s * 160, -220, 88), K.limb(V(s * 92, -330, 40), V(s * 128, -362, 96), 38, D)); const f = oval(47, 50, 24, D, s * 136, -354, 142); g.add(f, oval(20, 16, 6, P, s * 136, -366, 163, 0)); [-1, 0, 1].forEach(i => g.add(oval(8, 8, 5, P, s * 136 + i * 21, -336 + (i ? 0 : 7), 163, 0)));
      });
      const bam = cm('#58b04a', { spec: .2, rim: .3 }); g.add(cyl(9, 150, bam, 206, -196, 98, 3)); [-240, -196, -152].forEach(y => g.add(cyl(11, 5, cm('#2f7d33'), 206, y, 98, 2))); [[.7, -128], [-.6, -140], [1.1, -160]].forEach(([a, y]) => { const l = oval(9, 30, 4, bam, 206 + a * 24, y + 14, 98, 2.4); l.rotation.z = -a; g.add(l); });
      g.add(box(176, 10, 66, cm('#8a5a30'), 0, -368, 150, 3));
    }
  };
  return { buildTool, capeOf, chairs: CHAIRS };
};

/* ================= 刀光與飛髮 ================= */
{ const FX = {
    fire:    { bands: [['#e8291c', 24], ['#ff8a1f', 15], ['#ffe066', 7]], hair: ['#ff5a1f', '#ff9a2e', '#ffd43b'], glow: '#6b1604' },
    sakura:  { bands: [['#ff8fbf', 20], ['#ffd3e6', 11], ['#ffffff', 4]], hair: ['#ffb3d1', '#ff8fbf', '#ffe3ef'] },
    ink:     { bands: [['#ffffff', 25], ['#1a1424', 18], ['#4b4460', 5]], hair: ['#1a1424', '#2f2840'] },
    rainbow: { bands: [['#ff4d4d', 27], ['#ff9f2e', 22], ['#ffe14d', 17], ['#4fd66b', 12], ['#3f9bff', 7], ['#b06bff', 3]], hair: ['#ff4d4d', '#ff9f2e', '#ffe14d', '#4fd66b', '#3f9bff', '#b06bff'] },
    ingot:   { bands: [['#b8700a', 22], ['#ffc51f', 15], ['#fff6c2', 6]], hair: ['#ffc51f', '#ffd95a', '#f0a41a'], glow: '#5a3200' }
  };
  const drawBit = { // 以 (0,0) 為中心，大小約 ±12
    fire(c, b, k) { const s = .6 + k; c.scale(s, s); [['#e8291c', 1], ['#ffb02e', .62], ['#fff3a0', .3]].forEach(([f, z]) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, -17 * z); c.quadraticCurveTo(14 * z, 0, 0, 12 * z); c.quadraticCurveTo(-14 * z, 0, 0, -17 * z); c.fill(); }); },
    sakura(c, b) { c.fillStyle = b.hue % 2 ? '#ffb3d1' : '#ffe3ef'; c.strokeStyle = '#e0558f'; c.lineWidth = 2; c.scale(1, .55 + .45 * Math.abs(Math.sin(b.rot * 2))); c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-15, 2, -9, -13, -3, -11); c.lineTo(0, -7); c.lineTo(3, -11); c.bezierCurveTo(9, -13, 15, 2, 0, 12); c.fill(); c.stroke(); },
    ink(c, b) { c.fillStyle = '#1a1424'; c.beginPath(); c.arc(0, 0, 5 + b.hue % 4 * 2, 0, TAU); c.arc(11, 5, 3, 0, TAU); c.arc(-9, 8, 2, 0, TAU); c.fill(); },
    rainbow(c, b) { c.fillStyle = FX.rainbow.hair[b.hue % 6]; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? 5.5 : 12; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.closePath(); c.stroke(); c.fill(); },
    ingot(c, b) { c.rotate(Math.sin(b.rot) * .4 - b.rot); c.fillStyle = "#ffc51f"; c.strokeStyle = "#7a4300"; c.lineWidth = 3; c.lineJoin = "round"; c.beginPath(); c.ellipse(0, -3, 9, 9, 0, Math.PI, 0); c.fillStyle = "#ffe680"; c.stroke(); c.fill(); c.beginPath(); c.moveTo(-20, -9); c.quadraticCurveTo(-12, -1, 0, -1); c.quadraticCurveTo(12, -1, 20, -9); c.quadraticCurveTo(19, 5, 11, 12); c.lineTo(-11, 12); c.quadraticCurveTo(-19, 5, -20, -9); c.closePath(); c.fillStyle = "#ffc51f"; c.stroke(); c.fill(); c.fillStyle = "#fff3b0"; c.fillRect(-9, 3, 12, 3); }
  };
  const count = () => lite() || window.G3 && G3.low > 1 ? 0 : 1;
  Object.assign(Decor, {
    bit(c, b) { drawBit[b.fx](c, b, Math.min(1, b.life * 1.6)); },
    dress(b) { const k = this.on('fx'); if (k) { b.fx = k; b.hue = Math.random() * 12 | 0; if (k === 'ingot') b.vr *= .4; } return b; },
    tint(x) { // 飛出去的髮束換色
      const k = this.on('fx'); if (!k) return x; const f = FX[k], M = f.mats || (f.mats = f.hair.map(col => new THREE.MeshToonMaterial({ color: col, emissive: f.glow || '#000000' }))), m = pick(M); x.traverse(o => { if (o.isMesh && !o.material.isShaderMaterial && !o.material.transparent) o.material = m; }); return x;
    }
  });
  const { crescent, cutTuft, move } = Game;
  Object.assign(Game, {
    crescent(c, P, a, col) {
      const k = Decor.on('fx'); if (!k) return crescent.call(this, c, P, a, col); const n = P.length, f = FX[k], full = col === '#ffd91f' ? 1.25 : 1; if (n < 2) return; // 無雙、閃電時刀光加粗
      const N = P.map((_, i) => { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], d = Math.hypot(q.x - p.x, q.y - p.y) || 1; return [-(q.y - p.y) / d, (q.x - p.x) / d, Math.sin((i / (n - 1)) ** 1.6 * Math.PI * .92)]; });
      c.globalAlpha = a; c.lineJoin = 'round'; f.bands.forEach(([col, w], j) => {
        const e = i => k === 'fire' && j < 2 ? 1 + .45 * Math.sin(i * 2.3 + this.t * 40 + j) : k === 'ink' && j === 1 ? 1 + .25 * Math.sin(i * 4.1) : 1, W0 = i => N[i][2] * w * a * full * e(i) + 1.5;
        c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(P[i].x + N[i][0] * W0(i), P[i].y + N[i][1] * W0(i)); for (let i = n - 1; i >= 0; i--) c.lineTo(P[i].x - N[i][0] * W0(i), P[i].y - N[i][1] * W0(i)); c.closePath(); c.fillStyle = col; c.fill();
      }); c.globalAlpha = 1;
    },
    cutTuft(q, t, s) { const B = this.run.bits, n = B.length; cutTuft.call(this, q, t, s); if (Decor.on('fx') && this.run) for (let i = n; i < B.length; i++) { Decor.dress(B[i]); B[i].life = .85; } },
    move(p) { // 刀尖沿路灑落
      const s = this.stroke, x = s && s.x, y = s && s.y; move.call(this, p); const r = this.run; if (!s || !r || !count() || !Decor.on('fx') || !this.live() || r.bits.length > 90) return; s.fxd = (s.fxd || 0) + Math.hypot(p.x - x, p.y - y); if (s.fxd < 46) return; s.fxd = 0; r.bits.push(Decor.dress({ x: p.x, y: p.y, color: '#fff', vx: rnd(-90, 90), vy: rnd(-160, 40), rot: rnd(0, 6), vr: rnd(-6, 6), life: .5 }));
    }
  });
}

/* ================= 商店頁 ================= */
{ const TABS = [['cut', '理髮', ['tool', 'fx']], ['look', '造型', ['acc', 'suit']], ['room', '店面', ['cape', 'chair']], ['keep', '紀念', ['frame', 'title']]], // 依用途分四類，每類兩個小分類
  SUBS = { tool: ['工具', ['tool']], fx: ['刀光', ['fx']], acc: ['配件', ['head', 'back']], suit: ['服裝', ['suit']], cape: ['圍布', ['cape']], chair: ['椅子', ['chair']], frame: ['相框', ['frame']], title: ['稱號', []] }, { shop, buy, hub, title } = UI;
  const pages = deco => `<div class="shoptabs">${[['shop', '裝飾道具', deco], ['goods', '關卡道具', !deco]].map(([go, n, on]) => `<button class="btn ${on ? '' : 'yellow'}" aria-pressed="${on}" data-go="${go}">${n}</button>`).join('')}</div>`;
  const fresh = () => { G3.demo = G3.demoBits = null; };
  const tabs = s => { const T = TABS.find(t => t[2].includes(s)); return `<div class="tabs">${TABS.map(t => `<button class="btn ${t === T ? '' : 'yellow'}" aria-pressed="${t === T}" data-go="decor:${t[0]}">${t[1]}</button>`).join('')}</div><div class="subs">${T[2].map(k => `<button aria-pressed="${k === s}" data-go="decor:${k}">${SUBS[k][0]}</button>`).join('')}</div>`; };
  Object.assign(UI, {
    shop() { this.decor(); }, // 商店預設顯示裝飾道具
    goods() { Decor.tryon = null; shop.call(this); $('#menu .bar').insertAdjacentHTML('afterend', pages(false)); }, // 關卡道具
    buy(id) { const s = this.shop; this.shop = this.goods; buy.call(this, id); this.shop = s; },
    titles() { // 稱號：靠成就取得，不用買
      Decor.tryon = null; Honor.fresh(); Save.write(); const D = Decor.d; this.show(`${this.head('冒險商店', 'hub')}${pages(true)}<section class="fac deco">${tabs('title')}</section><p class="note">達成條件就能使用，會顯示在軍寮和分享照片上。</p><div class="titles">${TITLES.map(t => { const ok = Honor.got(t), on = D.title === t.id; return `<button class="${ok ? on ? 'on' : '' : 'lock'}" aria-pressed="${on}" ${ok ? `data-go="wear:${t.id}"` : 'disabled'}><b>${t.name}</b><span>${t.how}</span><small>${on ? '使用中' : ok ? '使用' : `<i data-raw>${Math.min(t.now(), t.need)} / ${t.need}</i>`}</small></button>`; }).join('')}</div>`);
    },
    async framePic(id) { // 相框試看
      const job = this.fjob = (this.fjob || 0) + 1; await new Promise(k => setTimeout(k, 20)); const v = await Photo.sample(id), b = $('#menu .facview'); if (job !== this.fjob || !b || !Decor.tryon || Decor.tryon.id !== id) return; b.className = 'fpic'; b.replaceChildren(v);
    },
    decor(id) { // id = 道具 id 或分頁
      if (id === 'title') return this.titles();
      const d = Save.d, D = Decor.d, g = TABS.find(t => t[0] === id), T = g ? g[2][0] : SUBS[id] ? id : Object.keys(SUBS).find(k => SUBS[k][1].includes((DECOR[id] || {}).slot)) || 'tool', L = Object.entries(DECOR).filter(([, x]) => SUBS[T][1].includes(x.slot)); if (!DECOR[id]) id = (L.find(([k, x]) => D[x.slot] === k) || L[0])[0];
      const x = DECOR[id], own = D.own.includes(id), on = D[x.slot] === id, old = Decor.tryon; Decor.tryon = { slot: x.slot, id }; if (!old || old.id !== id) fresh(); if (!d.decoSeen) { d.decoSeen = true; Save.write(); }
      this.show(`${this.head('冒險商店', 'hub')}${pages(true)}<div class="facview"></div><section class="fac deco">${tabs(T)}
      <div class="picks n${L.length}">${L.map(([k, y]) => `<button aria-pressed="${k === id}" class="${D[y.slot] === k ? 'on' : ''}" data-go="decor:${k}"><b>${y.name}</b><small>${D[y.slot] === k ? '使用中' : D.own.includes(k) ? '已擁有' : y.cost + ' 金'}</small></button>`).join('')}</div>
      <p>${x.desc}</p><button class="btn big" ${own ? `data-go="decorUse:${id}"` : `data-go="decorBuy:${id}" ${d.coins < x.cost ? 'disabled' : ''}`}>${on ? '換回原本的' : own ? '使用' : `購買 ${x.cost} 金`}</button><small class="only">只改變外觀，不影響能力</small></section>`, 'veil facpage'); if (x.slot === 'frame') this.framePic(id);
    },
    decorBuy(id) { const d = Save.d, D = Decor.d, x = DECOR[id]; if (D.own.includes(id) || d.coins < x.cost) return this.decor(id); d.coins -= x.cost; D.own.push(id); D[x.slot] = id; Save.write(); Sound.win(); this.decor(id); $('.fac').classList.add('pop'); },
    decorUse(id) { const D = Decor.d, x = DECOR[id]; D[x.slot] = D[x.slot] === id ? '' : id; Save.write(); this.decor(id); }
  });
  UI.hub = function () { if (Decor.tryon) { Decor.tryon = null; } fresh(); hub.call(this); const b = $('#menu .grid [data-go=shop]'); if (b && !Save.d.decoSeen) b.insertAdjacentHTML('beforeend', '<em class="dot" data-raw></em>'); };
  UI.title = function () { Decor.tryon = null; title.call(this); };
}
/* 試看時的鏡頭：武將和客人放在畫面上半部；看工具時客人先讓開 */
Decor.cam = function (t, eye, look) { const k = this.tryon.slot, a = calm ? .12 : Math.sin(t * .7) * (k === 'chair' ? .26 : .12), [d, y, ly] = k === 'chair' ? [1240, 60, -270] : k === 'cape' ? [1160, 90, -250] : k === "tool" ? [1160, 130, 0] : k === 'head' ? [1120, 170, 80] : k === 'back' ? [1420, 160, 20] : k === 'suit' ? [1560, 150, -90] : [1480, 120, -110]; if (this.solo()) G3.guests.forEach(m => m.visible = false); const [z, up] = { head: [1.24, 100], tool: [1.2, 62], fx: [1.25, -14], suit: [1.2, 50], back: [1.2, 40], chair: [1.5, -28] }[k] || [1.2, 26], D = d * z; eye.set(Math.sin(a) * D, y + up, Math.cos(a) * D); look.set(k === "tool" ? 34 : 0, ly + up, 0); }; // z 拉遠、up 把畫面往下移：讓開上方的商店頁籤

/* 舊存檔：刀光「櫻花亂舞」和相框「櫻花」曾共用 sakura 這個代號，分不出買的是哪一個，所以兩個都給 */
{ const { load } = Save;
  Save.load = function () {
    load.call(this); const d = this.d, D = d.deco; if (d.petalFix) return; d.petalFix = true;
    if (D.own.includes('sakura') && !D.own.includes('petal')) D.own.push('petal'); if (D.frame === 'sakura') D.frame = 'petal';
    if (d.ach) ['done', 'got'].forEach(k => { const L = d.ach[k] || []; if (L.includes('deco28')) L.push('deco' + Object.keys(DECOR).length); }); // 道具總數 28 → 29，已領過的獎不會重複領
    this.write();
  };
}

/* 舊存檔：關卡評價從 3 星改成 5 星。1→2、2→4、3→5，每一關只會變多，星星成就的目標也同比例提高，已達成、已領獎的照樣保留 */
{ const { load } = Save;
  Save.load = function () {
    load.call(this); const d = this.d; if (d.star5) return; d.star5 = true;
    for (const k in d.stars) d.stars[k] = [0, 2, 4, 5][d.stars[k]] ?? 5;
    const M = { stars12: 'stars20', stars24: 'stars40', stars36: 'stars60', stars48: 'stars80', stars60: 'stars100' };
    if (d.ach) ['done', 'got'].forEach(k => d.ach[k] = (d.ach[k] || []).map(x => M[x] || x));
    this.write();
  };
}
