/* 12 位 BOSS 的專屬造型：膚色、臉型、眼睛、鼻子、嘴巴、臉上花紋、髮型與配件。
   config.js 的 boss.look 對應這裡的 id。臉部平面圖座標：中心 (0,0)、y 向下、寬約 ±97；3D 零件座標：頭中心為原點、y 向上、臉朝 +z。
   eye = [寬, 上高, 下高, 眼尾上揚]、ir 瞳孔大小、ex 兩眼距離；head = 臉型 (jaw 越大下巴越尖，wx 臉寬)；colors = 每層頭髮的顏色 */
const BOSS_LOOK = (() => {
  const LEFT = [-1, 1], D = Math.PI / 180;
  const zigzag = (c, x0, x1, n, y, h) => { c.beginPath(); for (let i = 0; i <= n * 2; i++) c.lineTo(lerp(x0, x1, i / n / 2), y(i / n / 2) + (i % 2 ? h : 0)); };
  // 露齒嘴：w 半寬、y 高度、cv 嘴角上揚 (負 = 往下)、h 張開、n 牙齒數、tooth(i) 指定牙色 (null = 缺牙)、fang 尖牙位置
  const grin = (c, H, { w, y, cv, h, n, tooth, fang = [] }) => {
    const P = () => { c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + cv * 2, w, y); c.quadraticCurveTo(w * .8, y + cv + h, 0, y + cv + h); c.quadraticCurveTo(-w * .8, y + cv + h, -w, y); c.closePath(); };
    P(); c.fillStyle = '#4a0a1c'; c.fill(); c.save(); P(); c.clip(); const z = w * 2 / n; for (let i = 0; i < n; i++) { const k = tooth ? tooth(i) : '#fffdf4'; if (!k) continue; c.fillStyle = k; c.strokeStyle = INK; c.lineWidth = 1.6; const x = -w + i * z, t = y + cv * (1 - ((i + .5) / n * 2 - 1) ** 2) - 6; c.beginPath(); c.roundRect(x + .6, t, z - 1.2, h * .95 + 4, 3); c.fill(); c.stroke(); } c.restore();
    P(); c.strokeStyle = INK; c.lineWidth = 3.6; c.lineJoin = 'round'; c.stroke(); fang.forEach(([x, d]) => { const t = y + cv * (1 - (x / w) ** 2); c.beginPath(); c.moveTo(x - 5, t); c.lineTo(x + 5, t); c.lineTo(x, t + d); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }); H.line([-w - 4, y + 3, -w - 7, y - 3, -w - 3, y - 8], 2.6, H.dk); H.line([w + 4, y + 3, w + 7, y - 3, w + 3, y - 8], 2.6, H.dk);
  };
  const flat = (c, H, ...L) => L.forEach(p => H.line(p, 4, INK));
  const tri = (c, col, ...p) => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.fillStyle = col; c.fill(); };
  const blob = (c, col, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = col; c.fill(); };
  // 眉毛：在眉心座標畫 (x 往外側為正)
  const brow = pts => (c, e, tl) => { c.beginPath(); pts(tl).forEach((p, i) => i ? c.quadraticCurveTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
  const FLAME = brow(t => [[-26, t + 7], [-12, -8, 8, -8 - t * .5], [4, -16, 16, -26 - t * .4], [16, -14, 34, -20 - t * .7], [26, 2, 4, 4], [-12, 6, -26, t + 7]]);
  const L = {
    /* 1 張角：黃天神髮油推銷員。漩渦眼、長鉤鼻加痣、缺牙大笑、額頭貼符 */
    zhangjiao: {
      skin: '#e6c385', cape: '#ffd166', colors: ['#f2b51d', '#ff8c2e'], brow: '#c98a12', head: { jaw: .5, cheek: 2.4, chin: 1.3 }, eye: [24, 25, 20, -2], ir: 17, sclera: '#fff3b8', iris: '#e08a00', swirl: '#7a2f00',
      brows: brow(t => [[-20, t], [6, -20, 28, 2], [40, 18, 38, 44], [30, 22, 18, 6], [0, -4, -20, t + 7]]),
      paint(c, H) { LEFT.forEach(s => { H.rg(s * 37, 32, 26, 'rgba(120,70,20,1)', .5, .5); H.line([s * 58, 26, s * 74, 34, s * 78, 50], 2.2, H.dk); H.line([s * 40, 38, s * 58, 48, s * 60, 66], 2.4, H.dk); }); },
      mouth(c, H, e) { grin(c, H, { w: 42, y: e === 'angry' ? 66 : 56, cv: e === 'angry' ? -9 : 13, h: e === 'happy' ? 30 : 20, n: 8, tooth: i => i === 2 ? null : i === 5 ? '#ffc51f' : '#fff6d8' }); return true; },
      build(g, Z, m) { g.add(Z.nose([[0, 20, 90], [0, 2, 110], [0, -20, 130], [0, -44, 122]], 15, 13, m, { root: .7 }), Z.oval(9, 8, 10, m, -13, -30, 100, 3), Z.oval(9, 8, 10, m, 13, -30, 100, 3), Z.ball(5, '#7a3f1c', 10, -8, 118, 2)); const p = new Z.T.Group(); p.add(Z.lock([[0, 4, 0], [3, -20, 8], [-4, -58, 8], [8, -112, 0]], 13, 8, Z.hair('#c98a12'), { root: .8 })); p.position.set(0, -98, 66); g.add(p); Z.talisman(g); }
    },
    /* 2 華雄：刺蝟武將。豆豆眼加刀疤、黑鼻頭長吻、兩根上翹獠牙 */
    huaxiong: {
      skin: '#c67a4e', cape: '#ff8787', colors: ['#a8322a', '#6b2f1c'], brow: '#5a1712', head: { jaw: -.12, cheek: 2.6, chin: .2, wx: 1.06 }, eye: [17, 13, 12, 9], ir: 8.5, ex: 42, sclera: '#ffe9c4', iris: '#d42a1a',
      brows: FLAME, noBlush: 1,
      paint(c, H) { blob(c, H.rgba(Art.shadeHex(H.skin, .45), .9), 0, 58, 47, 38); H.line([-66, -26, -44, 8, -30, 38], 6, '#8c2f22'); [[-60, -14], [-49, 4], [-38, 22]].forEach(([x, y]) => H.line([x - 9, y + 5, x, y, x + 9, y - 6], 3, '#8c2f22')); LEFT.forEach(s => [0, 1, 2].forEach(i => blob(c, H.dk, s * (22 + i * 8), 50 + (i % 2) * 8, 2, 2))); },
      mouth(c, H, e) { if (e === 'happy') return grin(c, H, { w: 30, y: 62, cv: 8, h: 20, n: 6 }), true; flat(c, H, [-33, 74, 0, e === 'angry' ? 56 : 66, 33, 74]); return true; },
      build(g, Z, m) { const snout = Z.cm(Art.shadeHex('#c67a4e', .32)); g.add(Z.oval(27, 20, 27, snout, 0, -36, 92, 3), Z.oval(17, 13, 13, '#2a1a24', 0, -24, 116, 3), Z.oval(5, 3.4, 3, '#ffffff', -5, -19, 127, 0)); LEFT.forEach(s => g.add(Z.fang([[s * 27, -76, 80], [s * 33, -62, 96], [s * 32, -44, 100]], 8))); LEFT.forEach(s => { const e = Z.oval(24, 26, 10, m, s * 84, 58, 34, 3); e.add(Z.oval(.6, .6, .5, '#7a2f22', 0, 0, .7, 0)); g.add(e); }); }
    },
    /* 3 呂布：鬼神。黑眼白紅瞳、額紋、刀鋒鼻、尖牙冷笑、雉雞翎金冠 */
    lubu: {
      skin: '#efc4a2', cape: '#495057', colors: ['#7b2cbf', '#c2185b', '#2b2440', '#7b2cbf', '#c2185b'], brow: '#2a0f45', head: { jaw: .5, cheek: .3, chin: 1.6 }, eye: [27, 15, 10, 11], ir: 10, sclera: '#1b1026', iris: '#ff2d2d', slit: 1, glow: '#ff5a3a',
      brows: FLAME, noBlush: 1,
      paint(c, H) { LEFT.forEach(s => { H.rg(s * 42, 0, 34, 'rgba(160,20,60,1)', .6, .7); tri(c, '#c5183d', [s * 56, 18], [s * 90, 34], [s * 60, 27]); tri(c, '#c5183d', [s * 52, 26], [s * 78, 58], [s * 55, 38]); }); tri(c, '#c5183d', [0, -34], [-9, -58], [0, -84], [9, -58]); LEFT.forEach(s => tri(c, '#c5183d', [s * 8, -44], [s * 24, -64], [s * 13, -52])); },
      mouth(c, H, e) { if (e === 'normal' || e === 'cool') { flat(c, H, [-28, 60, 6, 78, 33, 50]); [[-14, 66], [17, 65]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + 5, y); c.lineTo(x, y + 14); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }); return true; } grin(c, H, { w: 36, y: e === 'angry' ? 64 : 56, cv: e === 'angry' ? -4 : 10, h: 24, n: 8, fang: [[-22, 17], [22, 17]] }); return true; },
      build(g, Z, m) { g.add(Z.nose([[0, 26, 88], [0, 0, 104], [0, -26, 118], [0, -38, 102]], 9, 11, m, { root: .8 })); },
      hat(g, Z) { const G = Z.GOLD(); LEFT.forEach(s => { g.add(Z.lock([[s * 34, 92, -30], [s * 74, 210, -46], [s * 142, 286, -40], [s * 208, 262, -20]], 15, 5, Z.stripe('#c5183d', '#ffd35a'), { n: 18, root: .5, ink: 4 }), Z.ball(12, G, s * 34, 94, -28, 3)); }); }
    },
    /* 4 袁術：蜂蜜皇帝。圓臉雙下巴、瞇瞇眼、大紅圓鼻、嘟嘴翹鬍子 */
    yuanshu: {
      skin: '#f3c79c', cape: '#ffa94d', colors: ['#f0a020', '#e8762a', '#ffd23f'], brow: '#8a4b12', head: { jaw: -.22, cheek: 5, chin: .1, wx: 1.14 }, eye: [17, 8, 9, 3], ir: 7.5, ex: 40, sclera: '#fffdf8', iris: '#6b3a12',
      brows: brow(() => [[-10, -2], [2, -14, 14, -2], [2, 8, -10, -2]]),
      paint(c, H) { LEFT.forEach(s => { H.rg(s * 66, 40, 34, 'rgba(255,60,70,1)', .75, .85); H.line([s * 24, 14, s * 40, 26, s * 58, 14], 2.4, H.dk); }); H.line([-44, 88, 0, 104, 44, 88], 3, H.dk); blob(c, '#ffb52b', 50, 74, 8, 11); blob(c, '#fff3c4', 47, 71, 2.4, 3.6); H.line([33, 62, 44, 60, 50, 66], 6, '#ffb52b'); },
      mouth(c, H, e) { if (e === 'happy') return false; const y = 67; c.lineWidth = 3; c.strokeStyle = INK; c.fillStyle = '#f0607a'; c.beginPath(); c.moveTo(-17, y); c.quadraticCurveTo(-12, y - 14, 0, y - 6); c.quadraticCurveTo(12, y - 14, 17, y); c.quadraticCurveTo(10, y + 15, 0, y + 14); c.quadraticCurveTo(-10, y + 15, -17, y); c.closePath(); c.fill(); c.stroke(); H.line([-11, y + 1, 0, e === 'angry' ? y - 6 : y + 5, 11, y + 1], 2.6, INK); return true; },
      build(g, Z, m) { g.add(Z.ball(18, Z.cm('#f2705a'), 0, -30, 104, 3), Z.oval(5, 4, 3, '#ffffff', -6, -23, 119, 0)); LEFT.forEach(s => { g.add(Z.lock([[s * 4, -50, 98], [s * 30, -56, 100], [s * 52, -48, 92], [s * 56, -30, 90], [s * 44, -26, 94]], 6, 5, Z.hair('#5a2f0c'), { n: 14, root: .9, ink: 2.6 })); const r = Z.torus(15, 5, Z.GOLD(), s * 116, -52, 0, 3); g.add(r, Z.ball(8, '#2fc48a', s * 116, -72, 2, 3)); }); }
    },
    /* 5 陳宮：熬夜軍師。圓眼鏡、厚黑眼圈、細長尖鼻、下垂苦嘴、耳後夾毛筆 */
    chengong: {
      skin: '#dccbb8', cape: '#a5b4d0', colors: ['#3d5a80', '#27415f', '#5b7aa6'], brow: '#22334d', head: { jaw: .68, cheek: -.6, chin: 1.7, wx: .92 }, eye: [19, 9, 13, -7], ir: 8, sclera: '#f4eee6', iris: '#5d7391', noBlush: 1,
      brows: brow(t => [[-24, -12 + t * .4], [0, -14, 26, 8], [0, -6, -24, -6 + t * .4]]),
      paint(c, H) { LEFT.forEach(s => { H.rg(s * 37, 24, 26, 'rgba(70,50,110,1)', .85, .62); H.line([s * 20, 30, s * 37, 42, s * 54, 28], 2.4, '#6a5a86'); H.line([s * 24, 38, s * 38, 48, s * 50, 36], 1.8, '#6a5a86'); H.line([s * 66, 40, s * 58, 58, s * 60, 72], 2.4, H.dk); }); [0, 1].forEach(i => H.line([-24, -56 - i * 12, 0, -52 - i * 12, 24, -56 - i * 12], 2, H.dk)); },
      mouth(c, H, e) { if (e === 'happy') return grin(c, H, { w: 20, y: 66, cv: 5, h: 10, n: 6 }), true; flat(c, H, e === 'angry' ? [-20, 78, 0, 58, 20, 78] : [-17, 74, 0, 64, 17, 74]); H.line([-6, 82, 0, 80, 6, 82], 2, H.dk); return true; },
      build(g, Z, m) { g.add(Z.nose([[0, 24, 88], [0, -4, 106], [0, -34, 138], [0, -42, 118]], 8, 9, m, { root: .7 })); LEFT.forEach(s => { g.add(Z.torus(28, 3.6, '#20283a', s * 37, -9, 106, 2)); const lens = new Z.T.Mesh(new Z.T.CircleGeometry(27, 28), new Z.T.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: .2, depthWrite: false })); lens.position.set(s * 37, -9, 106); g.add(lens, Z.limb(Z.V(s * 65, -5, 104), Z.V(s * 92, 0, 20), 2.6, '#20283a')); }); g.add(Z.limb(Z.V(-9, -6, 108), Z.V(9, -6, 108), 3, '#20283a'), Z.limb(Z.V(92, -28, 34), Z.V(116, 60, 18), 5, '#c5283d'), Z.lock([[91, -26, 34], [86, -44, 38], [85, -62, 42]], 8, 8, '#241a3a', { root: 1 })); [-1, 0, 1].forEach(i => g.add(Z.lock([[i * 6, -98, 74], [i * 12, -124, 80], [i * 9, -156 + Math.abs(i) * 16, 74]], 5, 4, Z.hair('#22334d'), { root: .9, ink: 2.4 }))); }
    },
    /* 6 袁紹：貴公子。星星眼、長睫毛、翹鼻、金牙、縱捲髮、寶石額冠 */
    yuanshao: {
      skin: '#ffe0c4', cape: '#ffd43b', colors: ['#f0c419', '#ffdf6b', '#e0962a'], brow: '#8a6410', head: { jaw: .38, cheek: .8, chin: 2.6 }, eye: [22, 26, 17, 6], ir: 14, sclera: '#ffffff', iris: '#2a8fd8', star: 1, lashes: 1,
      brows: brow(t => [[-24, t * .5 + 2], [4, -24, 30, -12], [6, -14, -24, t * .5 + 8]]),
      paint(c, H) { LEFT.forEach(s => H.rg(s * 42, -8, 32, 'rgba(60,140,230,1)', .6, .55)); blob(c, INK, 46, 46, 3.4, 3.4); H.line([0, 88, -2, 94, 0, 100], 3, H.dk); },
      mouth(c, H, e) { const w = e === 'angry' ? 28 : 31, y = e === 'angry' ? 66 : 57; grin(c, H, { w, y, cv: e === 'angry' ? -5 : 10, h: e === 'happy' ? 24 : 14, n: 6, tooth: i => i % 2 ? '#ffc51f' : '#ffe07a' }); if (e !== 'angry') { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 2.6 : 12; c.lineTo(27 + Math.sin(a) * r, 58 + Math.cos(a) * r); } c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); } return true; },
      build(g, Z, m) { g.add(Z.nose([[0, 24, 88], [0, 2, 102], [0, -16, 126], [0, -10, 130]], 9, 11, m, { root: .7 }), Z.oval(14, 9, 13, m, 0, -24, 108, 3), Z.oval(4, 3, 3, '#7a3b2a', -6, -30, 118, 0), Z.oval(4, 3, 3, '#7a3b2a', 6, -30, 118, 0)); LEFT.forEach(s => g.add(Z.oval(8, 12, 7, '#e83e6b', s * 104, -46, 8, 3))); },
      hat(g, Z) { const G = Z.GOLD(); g.add(Z.lock([[-84, 40, 52], [-50, 58, 82], [0, 52, 98]], 6, 5, G, { root: 1, ink: 3 }), Z.lock([[84, 40, 52], [50, 58, 82], [0, 52, 98]], 6, 5, G, { root: 1, ink: 3 }), Z.oval(10, 14, 7, '#2a6fe8', 0, 48, 102, 3)); }
    },
    /* 7 曹仁：鐵壁。方塊下巴、一字眉、塌鼻貼布、鋼牙 */
    caoren: {
      skin: '#c99068', cape: '#74c0fc', colors: ['#31708e', '#4b5563', '#1f8a70'], brow: '#17303d', head: { jaw: -.42, cheek: 1.5, chin: 1, wx: 1.08 }, eye: [20, 8, 7, 2], ir: 7, sclera: '#fffdf8', iris: '#3a6f8f', noBlush: 1, uni: 1,
      brows(c, e) { const y = e === 'scared' || e === 'hurt' ? -8 : 0; c.beginPath(); c.roundRect(-39, -9 + y, 68, 17, 3); c.fill(); },
      paint(c, H) { c.fillStyle = H.rgba('#2b3a4a', .42); c.beginPath(); c.moveTo(-92, 34); c.lineTo(-50, 44); c.lineTo(-44, 48); c.lineTo(44, 48); c.lineTo(50, 44); c.lineTo(92, 34); c.lineTo(80, 108); c.lineTo(-80, 108); c.closePath(); c.fill(); H.line([46, 24, 60, 38, 74, 50], 5, '#8a4a34'); H.line([72, 24, 60, 38, 48, 52], 5, '#8a4a34'); },
      mouth(c, H, e) { const y = 54, h = 28, w = e === 'happy' ? 42 : 36; c.beginPath(); c.roundRect(-w, y, w * 2, h, 5); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f4f9ff'); g.addColorStop(.5, '#9fb3c8'); g.addColorStop(1, '#dfe9f4'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(-w, y + h / 2); c.lineTo(w, y + h / 2); for (let i = 1; i < 6; i++) { const x = -w + w * 2 * i / 6; c.moveTo(x, y); c.lineTo(x, y + h); } c.stroke(); return true; },
      build(g, Z, m) { g.add(Z.oval(31, 14, 17, m, 0, -31, 96, 3), Z.oval(19, 15, 17, m, 0, -22, 100, 3), Z.oval(5, 3.4, 3, '#5a2a1c', -11, -40, 110, 0), Z.oval(5, 3.4, 3, '#5a2a1c', 11, -40, 110, 0)); const b = Z.box(44, 14, 8, '#fff0d8', 0, -12, 116, 2.4); b.rotation.x = -.4; g.add(b); LEFT.forEach(s => g.add(Z.cyl(10, 22, Z.STEEL(), s * 106, -34, 6, 3))); }
    },
    /* 8 夏侯恩：愛現的小跟班。鬥雞眼、雀斑、鼻涕、大暴牙、寶劍髮型 */
    xiahouen: {
      skin: '#ffd2a6', cape: '#8ce99a', colors: ['#2f9e6e', '#5b8e7d', '#86c232'], brow: '#1c4a36', head: { jaw: .12, cheek: 3, chin: .2 }, eye: [25, 30, 27, 0], ir: 9, ex: 32, sclera: '#ffffff', iris: '#4a8f4a', cross: 1,
      brows: brow(() => [[-9, -14], [6, -26, 20, -14], [6, -16, -9, -14]]),
      paint(c, H) { LEFT.forEach(s => [[52, 46], [62, 40], [70, 50], [60, 54]].forEach(([x, y]) => blob(c, '#c9743a', s * x, y, 2.8, 2.4))); },
      mouth(c, H, e) { if (e === 'happy') H.inside(() => { c.beginPath(); c.moveTo(-28, 56); c.quadraticCurveTo(0, 62, 28, 56); c.quadraticCurveTo(22, 96, 0, 96); c.quadraticCurveTo(-22, 96, -28, 56); c.closePath(); }, 0, 1); else flat(c, H, [-24, e === 'angry' ? 68 : 60, 0, e === 'angry' ? 54 : 66, 24, e === 'angry' ? 68 : 60]); c.fillStyle = '#fffdf4'; c.strokeStyle = INK; c.lineWidth = 2.8; [-13, 0].forEach(x => { c.beginPath(); c.roundRect(x, 60, 13, 23, 3); c.fill(); c.stroke(); }); return true; },
      build(g, Z, m) { g.add(Z.ball(12, Z.cm('#ff9d86'), 0, -27, 101, 3)); const sn = new Z.T.Mesh(new Z.T.SphereGeometry(1, 18, 14), new Z.T.MeshToonMaterial({ color: '#a8f0d8', transparent: true, opacity: .85 })); sn.scale.set(7, 15, 6); sn.position.set(9, -46, 104); g.add(sn); const pl = Z.box(34, 13, 5, '#f7c98f', -62, -48, 66, 2.4); pl.rotation.set(0, -.7, .4); g.add(pl); }
    },
    /* 9 蔡瑁：水軍都督。凸魚眼、沒有鼻樑、厚魚唇、鯰魚鬚、鱗片、浪花頭 */
    caimao: {
      skin: '#b8cfa8', cape: '#66d9e8', colors: ['#1f8fc4', '#1a6fb0', '#26b3a6', '#1f8fc4'], brow: '#134a68', head: { jaw: .02, cheek: 3.4, chin: -.4, wx: 1.08 }, eye: [24, 28, 26, -4], ir: 11, ex: 52, sclera: '#fff6c9', iris: '#e0862a', noBlush: 1,
      brows(c) { c.globalAlpha = 0; },
      paint(c, H) { c.strokeStyle = '#6f9a86'; c.lineWidth = 2.4; LEFT.forEach(s => [[66, 52], [80, 52], [73, 63], [59, 63], [66, 74], [80, 40]].forEach(([x, y]) => { c.beginPath(); c.arc(s * x, y, 7, 0, Math.PI); c.stroke(); })); [-22, 0, 22].forEach(x => { c.beginPath(); c.arc(x, -58, 9, 0, Math.PI); c.stroke(); }); LEFT.forEach(s => H.line([s * 5, 30, s * 9, 36, s * 6, 42], 4, '#4a6a58')); },
      mouth(c, H, e) { const y = 68, op = e === 'happy' ? 15 : e === 'angry' ? 11 : 5; c.beginPath(); c.ellipse(0, y, 44, 13 + op, 0, 0, TAU); c.fillStyle = '#ff8f7a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke(); c.beginPath(); c.moveTo(-33, y + 5); c.quadraticCurveTo(0, y - op * 1.5, 33, y + 5); c.quadraticCurveTo(0, y + op * 1.5 + 3, -33, y + 5); c.closePath(); c.fillStyle = '#5a1420'; c.fill(); c.lineWidth = 2.6; c.stroke(); H.line([-20, y - 9 - op * .6, 0, y - 15 - op * .5, 16, y - 10 - op * .6], 3, '#ffd0c4'); return true; },
      build(g, Z) { const w = Z.cm('#5f8f7c'); LEFT.forEach(s => { g.add(Z.lock([[s * 38, -52, 84], [s * 78, -40, 96], [s * 118, -70, 84], [s * 150, -48, 66]], 6, 5, w, { n: 16, root: 1, ink: 2.6 }), Z.lock([[s * 28, -90, 72], [s * 52, -116, 84], [s * 84, -122, 80], [s * 100, -146, 66]], 5, 4, w, { n: 14, root: 1, ink: 2.6 })); [0, 1, 2].forEach(i => g.add(Z.lock([[s * 100, -8 - i * 12, -4], [s * 122, 14 - i * 22, -14], [s * 146, 32 - i * 34, -22]], 13, 4, Z.cm('#3fa7a0'), { root: .9, ink: 3 }))); }); }
    },
    /* 10 馬超：銀獅。貓眼、獅鼻、ω 嘴尖牙、臉部紋飾、獅耳 */
    machao: {
      skin: '#f0b98a', cape: '#dee2e6', colors: ['#dfe6ee', '#f2c14e', '#b9c7d8', '#e8a04a'], brow: '#5b6a7c', head: { jaw: .26, cheek: 2, chin: .8 }, eye: [25, 20, 13, 9], ir: 13, sclera: '#fff7da', iris: '#f0a81c', slit: 1, liner: 1,
      brows: FLAME,
      paint(c, H) { blob(c, 'rgba(255,248,232,.85)', 0, 58, 36, 27); LEFT.forEach(s => { [[36, 70], [48, 82], [60, 92]].forEach(([y0], i) => tri(c, '#b4552a', [s * 94, y0 - 4], [s * (62 - i * 3), y0 + 2], [s * 92, y0 + 6])); tri(c, '#b4552a', [s * 8, -52], [s * 30, -72], [s * 14, -46]); }); tri(c, '#b4552a', [0, -40], [-7, -62], [0, -82], [7, -62]); },
      mouth(c, H, e) { if (e === 'happy' || e === 'angry') { grin(c, H, { w: 31, y: 62, cv: e === 'angry' ? -2 : 7, h: 25, n: 7, fang: [[-20, 17], [20, 17]] }); return true; } H.line([-28, 56, -14, 78, 0, 58], 4.2, INK); H.line([28, 56, 14, 78, 0, 58], 4.2, INK); LEFT.forEach(s => { c.beginPath(); c.moveTo(s * 12, 68); c.lineTo(s * 21, 66); c.lineTo(s * 16, 81); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }); return true; },
      build(g, Z, m) { g.add(Z.oval(17, 25, 15, m, 0, -14, 88, 0), Z.oval(17, 11, 11, '#7a3526', 0, -34, 106, 3), Z.oval(5, 3, 3, '#ffffff', -6, -29, 115, 0)); LEFT.forEach(s => { const e = Z.oval(25, 22, 13, Z.cm('#e2b35c'), s * 74, 84, 34, 4); e.rotation.z = -s * .7; e.add(Z.oval(.6, .55, .6, '#6b3a2a', 0, -.05, .62, 0)); g.add(e); [0, 1].forEach(i => g.add(Z.limb(Z.V(s * 28, -46 - i * 9, 94), Z.V(s * 88, -36 - i * 18, 92), 1.6, '#ffffff'))); }); }
    },
    /* 11 夏侯淵：神射鷹眼。一眼瞄準、鷹鉤嘴鼻、嘴裡咬箭、鷹翼髮 */
    xiahouyuan: {
      skin: '#d79a63', cape: '#91a7ff', colors: ['#4a4e8f', '#7a4a2a', '#2f6f8f', '#4a4e8f'], brow: '#e9eef8', head: { jaw: .34, cheek: .4, chin: 1.2 }, eye: [27, 25, 17, 11], ir: 15, sclera: '#fff3b0', iris: '#ffb400', wink: 1, noBlush: 1,
      brows: brow(t => [[-24, t + 6], [2, -20, 40, -30], [30, -12, 36, -10], [16, -4, 22, 2], [0, 0, -24, t + 13]]),
      paint(c, H) { LEFT.forEach(s => { tri(c, '#fffdf4', [s * 20, 34], [s * 78, 24], [s * 70, 38], [s * 26, 44]); tri(c, '#24285a', [s * 24, 44], [s * 74, 40], [s * 62, 54], [s * 32, 52]); }); },
      mouth(c, H) { c.beginPath(); c.roundRect(-28, 56, 56, 22, 8); c.fillStyle = '#fffdf4'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.lineWidth = 1.8; c.beginPath(); [-18, -9, 0, 9, 18].forEach(x => { c.moveTo(x, 57); c.lineTo(x, 77); }); c.stroke(); return true; },
      build(g, Z) { const b = Z.cm('#ffb52b', { spec: .3 }); g.add(Z.nose([[0, 14, 90], [0, -2, 116], [0, -24, 134], [0, -48, 120]], 17, 14, b, { root: .85 }), Z.oval(4, 2.6, 3, INK, -9, -12, 116, 0), Z.oval(4, 2.6, 3, INK, 9, -12, 116, 0)); const a = new Z.T.Group(); a.position.set(0, -68, 96); a.rotation.z = .1; a.add(Z.limb(Z.V(-122, 0, 0), Z.V(112, 0, 0), 4.5, '#a5673f'), Z.spike(11, 30, Z.STEEL(), Z.V(-134, 0, 0), Z.V(-1, 0, 0), 3)); [0, 1].forEach(i => LEFT.forEach(s => { const f = Z.plate([[0, 0], [34, 0], [44, 17], [12, 17]], 3, i ? '#fffdf4' : '#e8392f', 3); f.position.set(78 + i * 22, s * 2, 0); f.scale.set(.8, s * .9, 1); a.add(f); })); g.add(a); }
    },
    /* 12 司馬懿：狼顧之相。紫光細眼、第三隻眼、長尖鼻、裂到耳邊的笑、狼耳髮 */
    simayi: {
      skin: '#d6c8dc', cape: '#5f4b8b', colors: ['#5f3dc4', '#2b2440', '#364fc7', '#862e9c', '#5f3dc4'], brow: '#2a1650', head: { jaw: .74, cheek: .9, chin: 2.6, wx: .96 }, eye: [29, 10, 7, 12], ir: 8, sclera: '#f6ff9e', iris: '#8a1fd0', slit: 1, noBlush: 1, glow: '#d8ff4a',
      brows: brow(t => [[-26, t + 6], [6, -8, 36, -28], [10, -2, -24, t + 12]]),
      paint(c, H) { LEFT.forEach(s => { H.rg(s * 40, 6, 40, 'rgba(90,20,140,1)', .75, .7); H.line([s * 60, 34, s * 52, 52, s * 60, 66], 2.4, '#8a6fa0'); }); c.save(); c.translate(0, -54); c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(13, 0, 0, 20); c.quadraticCurveTo(-13, 0, 0, -20); c.fillStyle = '#f6ff9e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); blob(c, '#8a1fd0', 0, 0, 5, 8); blob(c, INK, 0, 0, 1.8, 7); c.restore(); },
      mouth(c, H, e) { const k = e === 'angry' ? .72 : 1, Y = u => 40 + (1 - (u * 2 - 1) ** 2) * 32 * k, P = () => { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(-58 + i * 5.8, Y(i / 20)); for (let i = 20; i >= 0; i--) c.lineTo(-58 + i * 5.8, Y(i / 20) + Math.sin(i / 20 * Math.PI) * (e === 'happy' ? 22 : 15)); c.closePath(); }; P(); c.fillStyle = '#3a0a2a'; c.fill(); c.save(); P(); c.clip(); c.fillStyle = '#fffdf4'; c.strokeStyle = INK; c.lineWidth = 1.5; [0, 1].forEach(b => { zigzag(c, -58, 58, 13, u => Y(u) + (b ? Math.sin(u * Math.PI) * (e === 'happy' ? 22 : 15) : 0), b ? -9 : 9); c.lineTo(60, b ? 130 : 0); c.lineTo(-60, b ? 130 : 0); c.closePath(); c.fill(); c.stroke(); }); c.restore(); P(); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineJoin = 'round'; c.stroke(); return true; },
      build(g, Z, m) { g.add(Z.nose([[0, 28, 86], [0, 0, 104], [0, -30, 126], [0, -46, 110]], 8, 10, m, { root: .7 })); LEFT.forEach(s => g.add(Z.lock([[s * 6, -44, 100], [s * 34, -44, 98], [s * 62, -74, 82], [s * 72, -140, 72], [s * 62, -186, 66]], 5.5, 5, Z.hair('#2a1650'), { n: 18, root: 1, ink: 2.6 }))); g.add(Z.lock([[0, -108, 62], [2, -140, 68], [-5, -190, 60]], 10, 7, Z.hair('#2a1650'), { root: .9, ink: 3 })); }
    }
  };
  /* ================= 髮型：每撮都能剪。kind 的形狀在下面 BossKit.tuft ================= */
  const HAIR = {
    zhangjiao(a, arc) { arc(8, 116, -200, 20, 38, 'puff'); LEFT.forEach(s => { a(s * 152, 6, 42, 'wave', 0, s > 0 ? -.2 : Math.PI + .2); a(s * 160, -78, 44, 'wave', 0, s > 0 ? -.55 : Math.PI + .55); a(s * 112, -152, 46, 'wave', 0, s > 0 ? -.95 : Math.PI + .95); a(s * 42, -190, 46, 'wave', 0, s > 0 ? -1.4 : Math.PI + 1.4); a(s * 62, -68, 30, 'puff', 1); }); a(0, -238, 40, 'wave', 0, -1.57); },
    huaxiong(a, arc) { arc(10, 122, -204, 24, 38, 'quill'); arc(7, 176, -172, -8, 34, 'quill'); [-48, 0, 48].forEach(x => a(x, -78, 28, 'quill', 1, -1.57 + x * .012)); },
    lubu(a) { a(0, -124, 44, 'flame', 0, -1.57); LEFT.forEach(s => { const A = d => s > 0 ? -d * D : Math.PI + d * D; a(s * 54, -114, 40, 'flame', 0, A(68)); a(s * 102, -74, 40, 'flame', 0, A(42)); a(s * 150, -116, 38, 'flame', 0, A(48)); a(s * 124, -12, 38, 'flame', 0, A(8)); a(s * 138, 46, 34, 'flame', 0, A(-22)); a(s * 124, 100, 30, 'flame', 0, A(-50)); a(s * 46, -76, 28, 'flame', 1, A(118)); }); a(0, -182, 44, 'flame', 0, -1.57); a(0, -238, 40, 'flame', 0, -1.57); },
    yuanshu(a) { [[-98, 3, 60, 42], [-146, 3, 48, 38], [-190, 2, 52, 36], [-230, 2, 34, 32], [-264, 1, 0, 30]].forEach(([y, n, w, r]) => { for (let i = 0; i < n; i++) a((i - (n - 1) / 2) * w, y, r, 'bun'); }); LEFT.forEach(s => { a(s * 112, -32, 34, 'wave', 0, s > 0 ? -.3 : Math.PI + .3); a(s * 122, 24, 30, 'wave', 0, s > 0 ? .4 : Math.PI - .4); a(s * 46, -70, 27, 'wave', 1, s > 0 ? .5 : Math.PI - .5); }); },
    chengong(a, arc) { arc(7, 106, -172, -8, 38, 'feather'); LEFT.forEach(s => { [[112, 6, 32], [122, 58, 32], [118, 112, 30]].forEach(([x, y, r]) => a(s * x, y, r, 'feather', 0, 1.57 - s * .12)); a(s * 64, -56, 30, 'feather', 1, 1.57 - s * .7); }); a(16, -80, 28, 'feather', 1, 1.1); a(-22, -84, 28, 'feather', 1, 2.1); a(0, -152, 28, 'feather', 0, -1.9); },
    yuanshao(a) { [[-46, -96, 40], [6, -110, 44], [58, -104, 42], [-20, -152, 42], [40, -160, 42], [10, -204, 36]].forEach(([x, y, r], i) => a(x, y, r, 'wave', i < 3, -1.1 + x * .004)); LEFT.forEach(s => { [[100, -52, 34], [124, 6, 34], [130, 66, 32], [124, 120, 28]].forEach(([x, y, r], i) => a(s * x, y, r, i ? 'drill' : 'puff', 0, 1.57 - s * .15)); [[172, 30, 30], [172, 84, 28]].forEach(([x, y, r]) => a(s * x, y, r, 'drill', 0, 1.57 - s * .25)); }); },
    caoren(a) { [-102, -154, -204].forEach((y, j) => [-81, -27, 27, 81].forEach(x => a(x, y, 32, 'block', 0, -1.57))); LEFT.forEach(s => { a(s * 116, -52, 30, 'block'); a(s * 116, 2, 28, 'block'); }); [-50, 0, 50].forEach(x => a(x, -72, 27, 'block', 1)); },
    xiahouen(a, arc) { arc(8, 108, -188, 8, 36, 'puff'); [-58, -20, 20, 58].forEach(x => a(x, -70, 27, 'feather', 1, 1.57)); a(0, -138, 30, 'bun'); LEFT.forEach(s => a(s * 52, -160, 28, 'flame', 0, s > 0 ? -.15 : Math.PI + .15)); [[-184, 34], [-226, 32], [-264, 26]].forEach(([y, r]) => a(0, y, r, 'feather', 0, -1.57)); },
    caimao(a) { for (let i = 0; i < 9; i++) { const t = (-198 + i * 27) * D; a(Math.cos(t) * 118, Math.sin(t) * 120 - 6, 40, 'wave', 0, t); } for (let i = 0; i < 6; i++) { const t = (-162 + i * 28) * D; a(Math.cos(t) * 176, Math.sin(t) * 172 - 8, 42, 'wave', 0, t); } [[-58, -70], [0, -80], [58, -70]].forEach(p => a(...p, 28, 'wave', 1, -.4)); [[-130, -190], [0, -236], [134, -186], [196, -76]].forEach(p => a(...p, 25, 'puff', 0, null, '#f2fbff')); },
    machao(a, arc) { arc(13, 124, -220, 40, 40, 'flame'); arc(9, 182, -205, 25, 38, 'flame', '#ffffff'); LEFT.forEach(s => a(s * 34, -80, 29, 'flame', 1, s > 0 ? .7 : Math.PI - .7)); },
    xiahouyuan(a) { LEFT.forEach(s => { const A = d => s > 0 ? -d * D : Math.PI + d * D; [[98, -62, 34, 38], [146, -98, 34, 36], [192, -132, 32, 34], [116, -12, 32, 16], [166, -38, 32, 16], [212, -62, 28, 16], [118, 38, 30, -6], [164, 20, 28, -4]].forEach(([x, y, r, d]) => a(s * x, y, r, 'feather', 0, A(d))); a(s * 46, -110, 36, 'feather', 0, A(66)); a(s * 44, -74, 27, 'feather', 1, A(-40)); }); a(0, -122, 38, 'feather', 0, -1.57); a(0, -176, 34, 'feather', 0, -1.57); },
    simayi(a, arc) { arc(6, 108, -160, -20, 38, 'feather'); LEFT.forEach(s => { a(s * 80, -142, 38, 'flame', 0, s > 0 ? -1.25 : -1.89); a(s * 94, -192, 32, 'flame', 0, s > 0 ? -1.35 : -1.79); [[116, -14, 34], [134, 38, 34], [144, 92, 32], [150, 140, 26]].forEach(([x, y, r]) => a(s * x, y, r, 'flame', 0, s > 0 ? 1.15 : 1.99)); a(s * 52, -72, 29, 'feather', 1, 1.57 - s * .8, s > 0 ? '#f1ecff' : null); }); a(178, 20, 28, 'flame', 0, .7); a(-178, 20, 28, 'flame', 0, 2.44); }
  };
  const make = Art.makeHair; Art.makeHair = function (style) {
    if (!HAIR[style.slice(5)] || !style.startsWith('boss_')) return make.call(this, style); const H = [];
    const add = (x, y, r, kind = 'puff', front = 0, a = null, color = null) => { const t = { x, y, r, kind, front: !!front, a: a ?? Math.atan2(y, x), alive: true, pop: 1 }; if (color) t.color = color; H.push(t); };
    HAIR[style.slice(5)](add, (n, R, a0, a1, r, kind, col) => { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * D; add(Math.cos(a) * R, Math.sin(a) * R * 1.04 - 6, r, kind, 0, a, col && i % 2 ? col : null); } }); return H;
  };
  STAGES.concat(CHALLENGES).forEach(s => { const b = s.boss; if (!b) return; b.hair = 'boss_' + b.look; b.color = L[b.look].colors[0]; });
  const mk = Game.makeBoss; Game.makeBoss = function () { const q = mk.call(this), K = L[q.boss.look]; return Object.assign(q, { skin: K.skin, cape: K.cape, stache: null, face: 0, brow: 0, thick: 9 }); };
  return L;
})();

/* 3D 零件。由 chars3d.js 傳入它的工具 */
window.BossKit = Z0 => {
  const { K, T, V, UP, PI, mesh, Sweep, mat, cm, memo, tex, hairMat, hairTex } = Z0;
  const M = m => typeof m === 'string' ? cm(m) : m, pts = P => P.map(p => V(...p));
  const lock = (P, w, th, m, o = {}) => mesh(new Sweep().lock(pts(P), w, th, V(0, o.hy ?? P[0][1] - 10, o.hz ?? -40), { n: 12, seg: 12, ...o }).geo(), M(m), 0, 0, 0, o.ink ?? 3);
  const Z = { ...K, ...Z0, V, T, lock, hair: hairMat,
    nose: (P, w, th, m, o = {}) => { const S = new Sweep(), cv = new T.CatmullRomCurve3(pts(P)), R = []; for (let i = 0; i <= 14; i++) { const u = i / 14, c = cv.getPoint(u), t = cv.getTangent(u), s = V(1, 0, 0), f = s.clone().cross(t).normalize(), e = u < .7 ? (o.root ?? .7) + (1 - (o.root ?? .7)) * u / .7 : Math.sqrt(Math.max(0, 1 - ((u - .7) / .3) ** 2)); R.push({ c, s, f, rx: Math.max(.2, w * e), rz: Math.max(.2, th * e), v: u }); } return mesh(S.strip(R, 18).geo(), m, 0, 0, 0, 3); },
    fang: (P, r) => { const m = lock(P, r, r, cm('#fffbe8', { spec: .3 }), { root: 1 }); return m; },
    stripe: (a, b) => memo('bstripe' + a, () => mat({ map: tex(64, 512, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; for (let i = 0; i < 9; i++) c.fillRect(0, i * 58 + 14, w, 15); c.fillStyle = INK; for (let i = 0; i < 9; i++) c.fillRect(0, i * 58 + 29, w, 5); }), rim: .2 })),
    talisman: g => { const f = K.paint(128, 256, c => { c.fillStyle = '#ffe14a'; c.fillRect(0, 0, 128, 256); c.strokeStyle = '#d42a1a'; c.lineWidth = 9; c.strokeRect(10, 10, 108, 236); Art.text(c, '黃', 64, 74, 72, { lw: 0, fill: '#d42a1a' }); Art.text(c, '髮', 64, 164, 72, { lw: 0, fill: '#d42a1a' }); }), p = mesh(new T.BoxGeometry(44, 78, 2), new T.MeshBasicMaterial({ map: f }), 0, 66, 99, 3); p.rotation.x = -.42; g.add(p); }
  };
  const quillMat = col => memo('quill' + col, () => mat({ map: tex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, Art.shade(col, -.35)); g.addColorStop(.45, col); g.addColorStop(.6, col); g.addColorStop(.72, '#fff1cf'); g.addColorStop(1, '#fffdf4'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), rim: .2 }));
  const G = { // 單位大小的髮束，+y 為生長方向
    wave: () => new Sweep().lock(pts([[0, -.95, 0], [.32, -.3, .05], [.36, .45, .1], [-.1, .98, .12], [-.72, .78, .14], [-.82, .22, .16], [-.42, .02, .18], [-.2, .34, .2]]), .5, .5, V(0, 0, -5), { n: 26, seg: 12, root: .95, min: .01 }),
    flame: () => new Sweep().lock(pts([[0, -.85, 0], [.2, -.2, .12], [-.06, .5, .12], [.12, 1.0, .06], [.46, 1.55, 0]]), .66, .5, V(0, 0, -5), { n: 14, seg: 12, root: .85, min: .01 }),
    feather: () => { const S = new Sweep(); S.lock(pts([[0, -1, 0], [.1, 0, .16], [.02, .9, .12], [-.12, 1.6, 0]]), .56, .26, V(0, 0, -5), { n: 14, seg: 12, root: .5, min: .01 }); S.lock(pts([[-.2, -.8, -.1], [-.42, -.1, .02], [-.46, .5, .02], [-.7, 1.0, -.05]]), .36, .2, V(0, 0, -5), { n: 10, seg: 10, root: .6, min: .01 }); return S; },
    drill: () => { const R = []; for (let i = 0; i <= 34; i++) { const u = i / 34, k = u < .1 ? u / .1 : Math.pow(1 - (u - .1) / .9, .62); R.push({ c: V(Math.sin(u * TAU * 3) * .1, -.95 + u * 2.45, Math.cos(u * TAU * 3) * .1), s: V(1, 0, 0), f: V(0, 0, 1), rx: Math.max(.01, .74 * k), rz: Math.max(.01, .74 * k), v: u, r: a => 1 + .17 * Math.sin(a - u * TAU * 3.2) }); } return new Sweep().strip(R, 24); },
    quill: () => { const S = new Sweep(); [[0, 0, 1], [-.42, -.1, .86], [.42, .06, .84], [-.2, .45, .74], [.22, -.42, .74]].forEach(([x, z, k]) => S.lock(pts([[x * .5, -.8, z * .5], [x, .2, z], [x * 1.5, 1.75 * k, z * 1.4]]), .27, .27, V(0, 0, -5), { n: 10, seg: 8, root: .9, min: .01 })); return S; }
  };
  return {
    tuft(t, color) { // 回傳 null = 用一般髮束
      const k = t.kind; if (!G[k] && k !== 'bun' && k !== 'block') return null; const g = new T.Group(), r = t.r0, dir = V(Math.cos(t.a), -Math.sin(t.a), t.front ? .22 : 0).normalize(), m = k === 'quill' ? quillMat(color) : hairMat(color);
      const one = (x, y, z, s, d = dir) => { let o; if (k === 'bun') { o = mesh(memo('b_bun', () => new T.SphereGeometry(1, 30, 18)), m, x, y, z); o.scale.set(r * s * 1.12, r * s * .8, r * s * 1.05); } else if (k === 'block') { o = mesh(memo('b_block', () => new T.BoxGeometry(1.7, 1.62, 1.5)), m, x, y, z); o.scale.setScalar(r * s); } else { o = mesh(memo('b_' + k, () => G[k]().geo()), m, x, y, z); const f = r * s * (k === 'wave' ? 1.02 : .92); o.scale.set(f * (k === 'wave' && t.x > 0 ? -1 : 1), f, f); if (k === 'flame' && t.x < 0) o.scale.x *= -1; o.quaternion.setFromUnitVectors(UP, d); if (Math.abs(d.y + 1) < .02) o.quaternion.setFromAxisAngle(V(0, 0, 1), PI); } return o; };
      g.add(one(0, 0, 0, 1)); if (!t.front) g.add(one(-t.x * .2, t.y * .16, -56, 1.02, V(dir.x, dir.y, -.35).normalize())); return g;
    },
    build(q, G0, head) { const L = q.boss && BOSS_LOOK[q.boss.look]; if (!L) return; const g = new T.Group(), hat = G0.hat = new T.Group(); L.build(g, Z, cm(q.skin, { rim: .14 })); if (L.hat) L.hat(hat, Z); [g, hat].forEach(x => { x.traverse(o => o.raycast = () => {}); head.add(x); }); }
  };
};
