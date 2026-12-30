/* 武將的配件與服裝 (只改外觀)。清單、價格在 config.js 的 DECOR：slot = head 頭部配件 / back 背後配件 / suit 服裝。
   makeGeneral 建立武將時呼叫：suits[k].cloth / build 決定布料與版型，suits[k].wear 加上細節；15 位武將都能穿。 */
window.Wardrobe = Z => {
  const { K, T, V, UP, PI, mesh, ball, oval, cyl, box, torus, spike, plate, Sweep, Spring, mat, cm, memo, tex, clothTex, GOLD, STEEL, makeTool, shell, bow, flower } = Z;
  const X = V(1, 0, 0), F = V(0, 0, 1);
  const topOf = (head, x, z) => { // 頭上這個位置的高度：每位武將的帽子、髮型都不同
    head.updateWorldMatrix(true, true); const r = new T.Raycaster(head.localToWorld(V(x, 420, z)), V(0, -1, 0)), L = []; head.traverse(o => { if (o.isMesh && !o.material.isShaderMaterial) L.push(o); }); const h = r.intersectObjects(L, false)[0]; return h ? head.worldToLocal(h.point.clone()).y : 96;
  };
  /* ---------- 頭部 ---------- */
  const HEAD = {
    shades(head) { // 墨鏡
      const G = GOLD(), L = cm('#1b1530', { spec: 1, rim: .5 }), g = new T.Group(); g.position.set(0, -6, 101);
      [-1, 1].forEach(s => { const o = new T.Group(); o.position.set(s * 38, 0, 0); o.rotation.y = s * .3; const sh = new T.Shape(); sh.moveTo(-33, 20); sh.lineTo(33, 20); sh.quadraticCurveTo(37, -8, 18, -25); sh.quadraticCurveTo(0, -33, -18, -25); sh.quadraticCurveTo(-37, -8, -33, 20); const f = K.slab(sh, 6, G, 3); o.add(f); const l = K.slab(sh, 6, L, 0); l.scale.set(.87, .85, 1); l.position.z = 3; o.add(l); const w = plate([[-22, 12], [-10, 12], [-22, -14], [-27, -8]], 1, new T.MeshBasicMaterial({ color: '#d9ecff' }), 0); w.position.z = 7.5; o.add(w); g.add(o, K.limb(V(s * 70, 12, -12), V(s * 108, 8, -92), 4.5, G)); }); g.add(K.limb(V(-9, 10, 6), V(9, 10, 6), 4.5, G)); head.add(g);
    },
    cat(head) { // 貓耳
      const m = cm('#2b2536', { rim: .35 }), p = cm('#ff9ab8', { rim: .2 });
      [-1, 1].forEach(s => { const y = topOf(head, s * 56, 6), g = new T.Group(), tri = k => { const q = new T.Shape(); q.moveTo(-34 * k, -16); q.quadraticCurveTo(-26 * k, 34 * k, s * 9, 66 * k); q.quadraticCurveTo(28 * k, 30 * k, 34 * k, -16); q.closePath(); return q; }; g.position.set(s * 56, y - 6, 6); g.rotation.set(-.08, s * .25, -s * .28); const a = K.slab(tri(1), 20, m, 3), b = K.slab(tri(.62), 4, p, 0); b.position.z = 12; g.add(a, b); head.add(g); });
    },
    chick(head) { // 頭頂小雞
      const Y = cm('#ffd83a', { rim: .3 }), O = cm('#ff8a1f'), g = new T.Group(), z = 8; g.position.set(0, topOf(head, 0, z) + 24, z); g.add(oval(36, 32, 34, Y, 0, 0, 0, 3), ball(26, Y, 0, 36, 6, 3), spike(7, 18, O, V(0, 33, 38), F, 2)); [-1, 1].forEach(s => { g.add(ball(4.2, '#1d1433', s * 11, 41, 29, 0), oval(5, 3, 2, cm('#ff9a7a'), s * 18, 33, 25, 0)); const w = oval(9, 19, 22, Y, s * 34, 2, -4, 3); w.rotation.z = s * .5; g.add(w); }); [-6, 0, 7].forEach((x, i) => g.add(spike(3.4, 20, Y, V(x, 68, 2), V((i - 1) * .4, 1, -.1), 2))); g.add(spike(12, 26, Y, V(0, 6, -36), V(0, .5, -1), 3)); head.add(g);
    }
  };
  /* ---------- 背後 (掛在胸骨上，會跟著上半身轉) ---------- */
  const BACK = {
    flags(at, w, n) { // 背後軍旗
      const pole = cm('#6b3a22', { spec: .3 }), m = memo('flag' + n.color, () => mat({ map: tex(256, 340, c => { c.fillStyle = '#ffc51f'; c.fillRect(0, 0, 256, 340); c.fillStyle = n.color; c.fillRect(18, 18, 220, 304); c.strokeStyle = '#fff3c0'; c.lineWidth = 5; c.strokeRect(32, 32, 192, 276); Art.text(c, '剪', 128, 172, 168, { lw: 0, fill: '#fff6d8' }); }), rim: .1, side: T.DoubleSide }));
      const g = new T.Group(); [-.98, -.5, .5, .98].forEach(a => { const o = new T.Group(); o.rotation.z = -a; const L = Math.abs(a) > .7 ? 268 : 296, s = Math.sign(a); o.add(cyl(5, L, pole, 0, L / 2, 0, 2), spike(8, 28, GOLD(), V(0, L + 12, 0), UP, 2)); const f = new T.PlaneGeometry(74, 98, 8, 1), p = f.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 37) / 74 * 5) * 5); f.computeVertexNormals(); o.add(mesh(f, m, s * 42, L - 54, 0, 3)); g.add(o); }); at(g, 0, -190, -98);
    },
    scissors(at, w) { // 背後巨剪
      const G = GOLD(), S = STEEL(), H = cm('#e8392f', { spec: .5, rim: .3 }), g = new T.Group(); [-1, 1].forEach(s => { const b = new T.Group(); b.rotation.z = s * .82; b.position.z = s * 6; b.add(plate([[-20, -40], [20, -40], [25, 40], [20 * s, 206], [-2 * s, 262], [-24 * s, 206], [-25, 40]], 9, S, 4), plate([[-5, 20], [5, 20], [3 * s, 214], [-2, 214]], 13, cm('#8fa4bd'), 0), torus(42, 14, H, -s * 26, -112, 0, 4), cyl(14, 50, G, -s * 10, -56, 0, 3)); g.add(b); }); const p = cyl(18, 30, G, 0, 0, 0, 3); p.rotation.x = PI / 2; g.add(p); g.scale.setScalar(1.2); at(g, 0, -150, -106);
    },
    wings(at) { // 天使翅膀
      const W = [cm('#ffffff', { rim: .2 }), cm('#dfeaff', { rim: .2 })], g = new T.Group(); [-1, 1].forEach(s => { [0, 1].forEach(r => { const S = new Sweep(), N = r ? 6 : 8; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = lerp(r ? .7 : .95, r ? -.9 : -1.15, u), L = lerp(r ? 118 : 196, r ? 62 : 84, u), b = V(s * (34 + 46 * (1 - u)), 62 * (1 - u) - 18, r * 9); S.lock([b, b.clone().add(V(s * Math.cos(a) * L * .4, Math.sin(a) * L * .4 + 9, 2)), b.clone().add(V(s * Math.cos(a) * L * .75, Math.sin(a) * L * .75 + 6, 0)), b.clone().add(V(s * Math.cos(a) * L, Math.sin(a) * L - 8, -6))], r ? 17 : 21, 5, V(0, 0, -400), { root: .5, n: 10, seg: 10 }); } g.add(mesh(S.geo(), W[r ? 0 : 1], 0, 0, 0, 3)); }); g.add(K.limb(V(s * 14, -22, 14), V(s * 84, 52, 14), 13, W[0])); }); const h = torus(44, 5, cm('#ffe27a', { rim: .5 }), 0, 0, 0, 2); g.add(h); h.position.set(0, -10, -6); at(g, 0, -142, -92);
    }
  };
  /* ---------- 服裝 ---------- */
  const skirtOf = (R, B, w, rows, m, wave, o = {}) => { const G = new T.Group(); rows.forEach(([L, a0, a1, mt, wv]) => G.add(mesh(shell(new Sweep(), L, a0, a1, 4, 60, wv).geo(), mt, 0, 0, 0, 3))); B.hips.add(G); R.sway.push({ o: G, s: new Spring(60, 6), z: new Spring(60, 6), g: .16 }); return G; };
  const shirt = (c0, stripe) => () => tex(128, 128, c => { c.fillStyle = c0; c.fillRect(0, 0, 128, 128); c.fillStyle = stripe; for (let i = 0; i < 8; i++) c.fillRect(i * 16, 0, 2.5, 128); });
  const summer = (c0, ink) => memo('yuk' + c0, () => tex(512, 512, c => { // 煙火、金魚、水紋
    c.fillStyle = c0; c.fillRect(0, 0, 512, 512); c.lineCap = 'round'; const fw = (x, y, r, col) => { c.strokeStyle = col; c.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .35, y + Math.sin(a) * r * .35); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } c.fillStyle = col; c.beginPath(); c.arc(x, y, r * .16, 0, TAU); c.fill(); };
    const fish = (x, y, k, r) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); c.fillStyle = '#ff6a4d'; c.beginPath(); c.ellipse(0, 0, 26, 15, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-52, -30, -58, -10); c.quadraticCurveTo(-46, 0, -58, 14); c.quadraticCurveTo(-48, 28, -20, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(15, -4, 4, 0, TAU); c.fill(); c.restore(); };
    c.strokeStyle = ink; c.globalAlpha = .45; c.lineWidth = 5; [[250, 60], [60, 300], [400, 330], [230, 470]].forEach(([x, y]) => { [16, 30].forEach(r => { c.beginPath(); c.ellipse(x, y, r * 1.7, r * .7, 0, 0, TAU); c.stroke(); }); }); c.globalAlpha = 1; fw(110, 110, 66, '#ffe27a'); fw(380, 180, 58, ink); fw(170, 400, 54, ink); fw(440, 440, 48, '#ffe27a'); fish(250, 260, 1.2, -.5); fish(60, 220, .9, .6); fish(330, 60, .9, .2); fish(320, 400, 1.1, 2.6);
  }));
  const SUITS = {
    barber: { // 現代理髮師：白襯衫、深色背心、領結、工具圍裙
      cloth: () => ({ color: '#eef3fb', dark: '#2b3350' }), tex: (c, t, o) => c === '#eef3fb' ? memo('shirt', shirt('#f7faff', '#c9d8f2')) : memo('vestx', shirt('#2b3350', '#3b4670')),
      build: fem => fem ? { armor: 0, dress: 'work', plain: 1, skirt: { inner: '#ffffff', trim: '#e8392f', sash: '#e8392f', flower: '#ff8fae' }, sock: '#ffffff', boot: '#2a2033' } : { armor: 0, dress: 'suit', plain: 1, sock: '#2b3350', boot: '#2a2033' }, skirtColor: '#2b3350',
      wear({ R, B, w, zf, attach, fem }) {
        const red = cm('#e8392f', { rim: .3 }), t = bow(red, .5, 14); attach('chest', t, 0, -146, zf + 14); [-196, -222, -248].forEach(y => attach('chest', ball(4.5, GOLD(), 0, 0, 0, 2), 0, y, zf + 12));
        const pole = memo('poleband', () => mat({ map: tex(128, 64, c => { ['#ffffff', '#e8392f', '#ffffff', '#2f6fe0'].forEach((f, i) => { for (let k = -1; k < 3; k++) { c.fillStyle = f; c.beginPath(); const x = k * 64 + i * 16; c.moveTo(x, 64); c.lineTo(x + 16, 64); c.lineTo(x + 48, 0); c.lineTo(x + 32, 0); c.fill(); } }); }), rim: .2 })); ['L', 'R'].forEach((k, i) => { const s = i ? 1 : -1, A = B['arm' + k].userData.w, E = B['fore' + k].userData.w, c = A.clone().lerp(E, .5), b = cyl(38, 17, pole, 0, 0, 0, 3); b.quaternion.setFromUnitVectors(UP, E.clone().sub(A).normalize()); attach('arm' + k, b, c.x, c.y, c.z); }); // 臂章是理髮院的三色燈柱
        if (fem) return; const hp = new Sweep(), k = w * .6 + .4; shell(hp, [[-376, 98 * w, 74 * k, 1], [-340, 98 * w, 73 * k, .6], [-300, 95 * w, 71 * k, .2], [-286, 91 * w, 68 * k, 0]], -PI, PI, 3, 40); attach('hips', mesh(hp.geo(), cm('#2b3350'), 0, 0, 0, 3), 0, 0, 0); // 襯衫紮進褲子
        const ap = new T.Group(); ap.position.set(0, 34, 66 * (w * .6 + .4)); const lea = memo('barap', () => mat({ map: tex(256, 256, c => { c.fillStyle = '#7a4a2a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#ffe0a0'; c.lineWidth = 4; c.setLineDash([12, 8]); c.strokeRect(10, 14, 236, 228); }) })); ap.add(mesh(new Sweep().strip([[6, 74, 3], [0, 78, 5], [-90, 84, 6], [-168, 84, 6], [-176, 76, 3]].map(([y, a, b], j) => ({ c: V(0, y, 14 - y * .1), s: V(-1, 0, 0), f: F, rx: a * w, rz: b, v: j / 4 })), 22).geo(), lea, 0, 0, 0, 3));
        [-1, 1].forEach(s => { const p = new T.Group(); p.position.set(s * 40 * w, -62, 30); p.add(box(56, 50, 12, '#5e3518', 0, 0, 0, 3), box(58, 8, 14, '#a8703c', 0, 22, 0, 2)); if (s < 0) for (let i = 0; i < 6; i++) p.add(box(3, 22, 4, cm('#ffd34a'), -13 + i * 5, 40, 2, 1.4)); else [-1, 1].forEach(q => p.add(torus(9, 3.5, STEEL(), q * 10, 40, 2, 2))); if (s < 0) p.add(box(34, 8, 5, cm('#ffd34a'), 0, 30, 2, 1.6)); ap.add(p); }); B.hips.add(ap); R.sway.push({ o: ap, s: new Spring(60, 6), z: new Spring(70, 7), g: .4, min: -.02 });
      }
    },
    yukata: { // 夏日祭浴衣
      cloth: (g, fem) => fem ? { color: { shu: '#c9f0dc', wei: '#d9e4ff', wu: '#ffd9e4' }[g.nation], dark: { shu: '#2f9a6c', wei: '#4a62c9', wu: '#e0527d' }[g.nation] } : { color: { shu: '#1e6b50', wei: '#29428f', wu: '#a3283a' }[g.nation], dark: '#241b3a' }, tex: (c, t, o, n, fem) => summer(n.color, fem ? n.dark : '#ffffff'),
      build: () => ({ armor: 0, dress: 'yukata', skirt: undefined, plain: 1, sleeve: 1, shin: 1, boot: '#fffaf0' }),
      wear({ g, R, B, n, w, zf, attach, fem, P }) {
        const m = memo('yukm' + n.color, () => mat({ map: summer(n.color, fem ? n.dark : '#ffffff'), rim: .15, side: T.DoubleSide })), hem = fem ? 104 : 122, rows = (y1, off) => { const o = []; for (let i = 8; i >= 0; i--) { const u = i / 8, y = lerp(56, y1, u); o.push([y, lerp(80 * w, Math.max(hem * w, 100), Math.pow(u, .7)) + off, lerp(58 * (w * .6 + .4), 86, Math.pow(u, .7)) + off, u * 1.6]); } return o; };
        skirtOf(R, B, w, [[rows(-262, 0), -PI, PI, m, (a, v) => Math.cos(a * 9) * .012 * v], [rows(-268, 7), -.5, 2.9, m]]); // 右襟壓在下面，左片往前疊
        const ob = memo('obi' + n.dark, () => mat({ map: clothTex(fem ? n.dark : '#241b3a', '#ffd76a', { hem: false }), rim: .2 })), S = new Sweep(), k = w * .6 + .4; shell(S, [[-306, 88 * w, 66 * k, 1], [-300, 94 * w, 72 * k, .85], [fem ? -244 : -266, 90 * w, 69 * k, .15], [fem ? -240 : -262, 84 * w, 63 * k, 0]], -PI, PI, 3, 40); attach('spine', mesh(S.geo(), ob, 0, 0, 0, 3), 0, 0, 0);
        const cord = torus(1, .04, cm(fem ? '#ffffff' : '#ffc51f'), 0, 0, 0, 2); cord.scale.set(95 * w, 73 * k, 90); cord.rotation.x = PI / 2; attach('spine', cord, 0, fem ? -272 : -284, 0);
        if (fem) { const b = bow(cm(n.dark, { rim: .3 }), 1.7, 70); b.rotation.y = PI; attach('spine', b, 0, -262, -74); attach('chest', flower('#ffd34a', 11), -40 * w, -178, zf + 14); }
        const u = new T.Group(), fan = memo('uchiwa', () => mat({ map: tex(256, 256, c => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#e8392f'; c.beginPath(); c.arc(128, 128, 96, 0, TAU); c.fill(); Art.text(c, '祭', 128, 134, 120, { lw: 0, fill: '#fffaf0' }); }) })), d = new T.CircleGeometry(38, 28); u.add(mesh(d, fan, 0, 34, 3, 0), cyl(40, 4, cm('#fffaf0'), 0, 34, 0, 3), cyl(4, 62, cm('#c98a4a'), 0, -26, 0, 2)); u.children[1].rotation.x = PI / 2; u.rotation.z = .42; u.rotation.y = -.2; attach('spine', u, -62 * w, -262, 74 * k + 10); // 腰間插團扇
      }
    },
    noir: { // 黑金鎧甲
      cloth: () => ({ color: '#2d2638', dark: '#1b1626', apron: '#241d30', stripe: '#ffc51f' }), tex: null,
      build: fem => fem ? { armor: 1, skirt: { inner: '#c9242f', trim: '#ffcf4a', sash: '#ffc51f', flower: '#ffcf4a', shawl: '#c9242f' }, sock: '#2d2638', boot: '#1b1626' } : { armor: 1, dress: undefined },
      wear({ B, w, zf, attach }) {
        const G = GOLD(), red = cm('#e8262a', { spec: .9, rim: .4 }), col = torus(1, .13, G, 0, 0, 0, 3); col.scale.set(58 * w, 50, 90); col.rotation.x = PI / 2 - .1; attach('chest', col, 0, -136, -2);
        ['L', 'R'].forEach((k, i) => { const s = i ? 1 : -1, A = B['arm' + k].userData.w, o = new T.Group(); o.add(oval(30, 25, 27, G, 0, 0, 0, 3), oval(16, 12, 15, G, 0, -6, 23, 3), ball(5, red, -11, 7, 23, 2), ball(5, red, 11, 7, 23, 2), box(15, 4, 4, INK, 0, -9, 37, 0)); for (let j = 0; j < 7; j++) { const a = lerp(-.4, PI + .4, j / 6); o.add(spike(6, 26, G, V(Math.cos(a) * 32, Math.sin(a) * 28, 0), V(Math.cos(a), Math.sin(a), -.25), 2)); } attach('arm' + k, o, A.x + s * 14, A.y + 26, 16); }); // 獅頭肩甲
        const gem = new T.Group(); gem.add(plate([[-26, -6], [0, -34], [26, -6], [15, 16], [-15, 16]], 8, G, 3), plate([[-15, -5], [0, -23], [15, -5], [9, 9], [-9, 9]], 12, red, 0)); attach('chest', gem, 0, -160, zf + 16);
      }
    }
  };
  return { HEAD, BACK, SUITS };
};
