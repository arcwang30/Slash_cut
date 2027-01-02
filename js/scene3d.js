/* 3D 畫面層 (three.js r128)：場景、鏡頭、模型鑑賞、命中判定。玩法、關卡、選單在 game / config / ui。
   座標：1 單位 = 舞台 1px，z=0 平面與介面畫布對齊，z 正向朝鏡頭。 */
(() => {
  const T = window.THREE;
  if (!T) { addEventListener('DOMContentLoaded', () => { document.body.innerHTML = '<p style="color:#fff;padding:32px;font-weight:700">無法載入 3D 引擎，請確認網路連線後重新整理。</p>'; }); return; }
  const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0), FOV = 38;

  /* ---------- 材質：三階賽璐珞 + 反向外殼墨線 ---------- */
  const ramp = new T.DataTexture(new Uint8Array([125, 200, 255]), 3, 1, T.LuminanceFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
  const mats = {}, toon = (color, map) => { const k = map ? null : color; if (k && mats[k]) return mats[k]; const m = new T.MeshToonMaterial({ color, gradientMap: ramp, map: map || null }); if (k) mats[k] = m; return m; };
  const inks = {}, inkMat = w => inks[w] || (inks[w] = new T.ShaderMaterial({
    side: T.BackSide, uniforms: { w: { value: w }, c: { value: new T.Color(INK) } },
    vertexShader: 'attribute vec3 sn; uniform float w; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); p.xyz += normalize(normalMatrix*sn)*w; gl_Position = projectionMatrix*p; }',
    fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.); }'
  }));
  const smooth = g => { // 合併同位置頂點的法線，方盒的墨線才不會裂開
    if (g.attributes.sn) return g; const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 20)).join();
    for (let i = 0; i < p.count; i++) { const k = key(i), v = m.get(k) || V(0, 0, 0); v.add(V(n.getX(i), n.getY(i), n.getZ(i))); m.set(k, v); }
    const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = m.get(key(i)).clone().normalize(); a.set([v.x, v.y, v.z], i * 3); }
    g.setAttribute('sn', new T.BufferAttribute(a, 3)); return g;
  };
  const mesh = (geo, mat, x = 0, y = 0, z = 0, ink = 4) => {
    const m = new T.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
    if (ink) { const o = new T.Mesh(smooth(geo), inkMat(ink)); o.raycast = () => {}; m.add(o); } return m;
  };
  const SPH = new T.SphereGeometry(1, 28, 20), SPS = new T.SphereGeometry(1, 14, 10), sph = r => r > 1.5 && r < 13 ? SPS : SPH, CONE = new T.ConeGeometry(1, 1, 14), CYL = new T.CylinderGeometry(1, 1, 1, 24);
  const ball = (r, mat, x, y, z, ink) => { const m = mesh(sph(r), mat, x, y, z, ink); m.scale.setScalar(r); return m; }; // 小零件用面數少的球
  const oval = (rx, ry, rz, mat, x, y, z, ink) => { const m = mesh(sph(Math.max(rx, ry, rz)), mat, x, y, z, ink); m.scale.set(rx, ry, rz); return m; };
  const cyl = (r, h, mat, x, y, z, ink) => { const m = mesh(CYL, mat, x, y, z, ink); m.scale.set(r, h, r); return m; };
  const box = (w, h, d, mat, x, y, z, ink) => mesh(new T.BoxGeometry(w, h, d), mat, x, y, z, ink);
  const torus = (r, t, mat, x, y, z, ink) => mesh(new T.TorusGeometry(r, t, r < 40 ? 8 : 12, r > 1 && r < 20 ? 18 : 28), mat, x, y, z, ink);
  const spike = (r, h, mat, p, dir, ink) => { const m = mesh(CONE, mat, p.x, p.y, p.z, ink); m.scale.set(r, h, r); m.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); return m; };
  const limb = (a, b, r, mat) => { const g = new T.Group(), d = b.clone().sub(a), m = mesh(CYL, mat); m.scale.set(r, d.length(), r); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(UP, d.clone().normalize()); g.add(m, ball(r, mat, a.x, a.y, a.z), ball(r, mat, b.x, b.y, b.z)); return g; };
  const plate = (pts, depth, mat, ink) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return slab(s, depth, mat, ink); };
  const slab = (s, depth, mat, ink = 4) => { const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 1, curveSegments: 14 }); g.translate(0, 0, -depth / 2); return mesh(g, mat, 0, 0, 0, ink); };
  const heartShape = k => { const s = new T.Shape(); s.moveTo(0, -30 * k); s.bezierCurveTo(-56 * k, 8 * k, -26 * k, 46 * k, 0, 18 * k); s.bezierCurveTo(26 * k, 46 * k, 56 * k, 8 * k, 0, -30 * k); return s; };
  let inked = false; const texts = []; // 含文字的貼圖在字型載入後重畫
  const paint = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), t = new T.CanvasTexture(c); t.anisotropy = 4; const go = () => { x.clearRect(0, 0, w, h); fn(x); t.needsUpdate = true; }; go(); t.redraw = go; if (!inked) texts.push(go); return t; };
  const lathe = (pts, mat, ink) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 36), mat, 0, 0, 0, ink);

  /* ---------- 角色模組 (js/chars3d.js) ---------- */
  const { makeGeneral, makeGuest, makeTuft, shared, bake, trim } = window.Chars3D({ T, V, UP, toon, mesh, ball, oval, cyl, box, torus, spike, limb, plate, slab, paint, smooth, ramp, inkMat });
  const DEMO_HAIR = ['afro', 'bigafro', 'spiky', 'long', 'pomp', 'ronin', 'beard', 'boss_huaxiong', 'boss_chengong', 'boss_machao', 'boss_xiahouyuan'];
  const kit = { bake, makeGeneral, makeGuest, makeTuft, T, V, UP, toon, mesh, ball, oval, cyl, box, torus, spike, limb, plate, slab, paint };
  const more = window.Finals3D(kit);
  const makeFinal = (k, col) => {
    const g = new T.Group(); g.position.y = 98;
    if (k === 0) { const s = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 8 : 34; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const m = slab(s, 5, new T.MeshBasicMaterial({ color: '#ffffff' }), 3); m.position.set(42, -10, 66); g.add(m); }
    if (k === 1) { g.add(cyl(16, 46, col, 0, 14, -10), oval(20, 17, 42, col, 0, 42, 8)); const b = cyl(19, 12, '#e8392f', 0, 18, -10); g.add(b); }
    if (k === 2) { const m = slab(heartShape(1.25), 34, col); m.position.y = 32; g.add(m); }
    if (k === 3) { g.add(cyl(8, 50, '#7a4a21', 0, 18, 0), oval(32, 24, 28, '#35b35f', -26, 40, 0), oval(32, 24, 28, '#35b35f', 28, 46, 6), oval(34, 27, 30, '#35b35f', 0, 68, -4)); }
    if (k === 4) { g.add(mesh(new T.CylinderGeometry(16, 66, 84, 26), '#2f6fe0', 0, 26, 0), mesh(new T.CylinderGeometry(17, 38, 34, 26), '#ffffff', 0, 53, 0, 3)); }
    const eyes = (x, y, z, r = 5) => [-1, 1].forEach(s => g.add(ball(r, INK, s * x, y, z, 0)));
    if (k === 5) { [[62, 15, 2], [66, 15, 20], [58, 13, 36]].forEach(([r, t, y], i) => { const m = torus(r, t, i % 2 ? '#8a5a30' : '#a87440', 0, y, 0); m.rotation.x = Math.PI / 2; m.rotation.z = i; g.add(m); }); for (let i = 0; i < 9; i++) { const a = i * .7; g.add(limb(V(Math.cos(a) * 60, 6 + i % 3 * 12, Math.sin(a) * 60), V(Math.cos(a + .5) * 88, 16 + i % 3 * 14, Math.sin(a + .5) * 80), 4, '#6b431f')); } g.add(oval(17, 21, 17, '#fdf6e3', -30, 40, 18), oval(17, 21, 17, '#fdf6e3', 32, 38, 24), ball(27, '#ffd91f', 0, 58, -6), ball(20, '#ffd91f', 0, 92, 0), spike(8, 20, '#ff8a1f', V(0, 90, 25), V(0, 0, 1))); eyes(9, 97, 17, 4); }
    if (k === 6) { const s = new T.Shape(); s.moveTo(-50, 0); s.quadraticCurveTo(-74, 2, -62, 26); s.lineTo(-16, 98); s.quadraticCurveTo(0, 116, 16, 98); s.lineTo(62, 26); s.quadraticCurveTo(74, 2, 50, 0); s.lineTo(-50, 0); g.add(slab(s, 46, '#fffdf6'), box(46, 42, 54, '#23402f', 0, 20, 0)); eyes(17, 58, 26); const m = torus(8, 2.5, INK, 0, 50, 26, 0); m.rotation.z = Math.PI; m.scale.y = .7; g.add(m); }
    if (k === 7) { g.add(oval(50, 56, 48, '#ff5a4a', 0, 56, 0)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, x = Math.cos(a), z = Math.sin(a); g.add(limb(V(x * 34, 16, z * 34), V(x * 78, -8, z * 70), 13, '#ff5a4a'), ball(12, '#ff5a4a', x * 88, 6, z * 78)); } [-1, 1].forEach(s => g.add(ball(13, '#ffffff', s * 19, 62, 40, 3), ball(6, INK, s * 18, 62, 52, 0))); g.add(torus(9, 5, '#ff9a8a', 0, 38, 47, 3), cyl(40, 9, '#ffffff', 0, 104, 0), cyl(30, 9, '#2f6fe0', 0, 112, 0)); }
    if (k === 8) { g.add(cyl(72, 12, '#ffffff', 0, -2, 0), cyl(62, 40, '#ffb3cf', 0, 22, 0), cyl(64, 12, '#fffdf4', 0, 46, 0), cyl(40, 32, '#fffdf4', 0, 66, 0)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.add(ball(10, '#fffdf4', Math.cos(a) * 54, 53, Math.sin(a) * 54, 3)); if (i % 2) g.add(spike(9, 18, '#e8392f', V(Math.cos(a) * 54, 66, Math.sin(a) * 54), UP, 3)); } [-22, 0, 22].forEach((x, i) => g.add(cyl(5, 34, ['#5ce1ff', '#ffd91f', '#8dff9a'][i], x, 98, 0, 3), oval(7, 12, 7, '#ff9f1c', x, 126, 0, 3))); }
    if (k === 9) { const c = '#ffc51f'; [[62, 24, 8], [48, 22, 36], [33, 19, 62], [18, 16, 84]].forEach(([r, t, y], i) => { g.add(oval(r, t, r * .92, c, i % 2 ? 3 : -3, y, 0)); }); g.add(spike(13, 34, c, V(5, 108, 0), V(.35, 1, 0))); eyes(17, 40, 43, 6); [-1, 1].forEach(s => g.add(ball(7, '#ff9a5a', s * 30, 30, 42, 0))); const m = torus(8, 2.5, INK, 0, 32, 45, 0); m.rotation.z = Math.PI; g.add(m); [[-74, 70], [78, 52], [52, 112]].forEach(([x, y]) => { const s = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 15; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const q = slab(s, 3, new T.MeshBasicMaterial({ color: '#fff7c2' }), 3); q.position.set(x, y, 20); g.add(q); }); }
    more(k, g, col); return bake(g);
  };
  const makeItem = k => {
    const g = new T.Group();
    if (k === 'bomb') { g.add(ball(30, '#4a4270'), cyl(11, 14, '#8a84a0', 0, 31, 0), ball(9, '#ffc51f', 10, 46, 0, 2)); [-1, 1].forEach(s => g.add(ball(6, '#ffffff', s * 11, 4, 27, 0))); }
    if (k === 'clock') { const f = cyl(31, 18, '#22b8cf'), w = cyl(22, 21, '#ffffff', 0, 0, 0, 0); f.rotation.x = w.rotation.x = Math.PI / 2; g.add(f, w, box(5, 17, 4, INK, 0, 7, 12, 0), box(14, 5, 4, INK, 5, 0, 12, 0)); [-1, 1].forEach(s => g.add(ball(11, '#ffc51f', s * 21, 27, 0))); }
    if (k === 'bolt') g.add(plate([[6, 36], [-24, -6], [-4, -6], [-10, -36], [24, 8], [4, 8], [16, 36]], 14, '#ffd91f'));
    if (k === 'heart') g.add(slab(heartShape(1), 18, '#ff4d6d'));
    if (k === 'box') { const t = paint(128, 128, c => { c.fillStyle = '#ff9f1c'; c.fillRect(0, 0, 128, 128); Art.text(c, '?', 64, 70, 92, { lw: 14 }); }); g.add(mesh(new T.BoxGeometry(52, 52, 52), toon('#ffffff', t))); }
    return g;
  };

  const makeHalberd = () => { // 方天畫戟，刃在上方
    const g = new T.Group(), steel = '#eef4fb', gold = '#ffc51f', moon = new T.Shape(); moon.moveTo(20, 60); moon.quadraticCurveTo(104, 44, 96, -52); moon.quadraticCurveTo(74, 8, 20, 6); moon.lineTo(20, 60);
    const a = slab(moon, 8, steel), b = slab(moon, 8, steel); a.position.y = b.position.y = 226; b.rotation.y = Math.PI; g.add(cyl(9, 520, '#8c1d2f', 0, 0, 0), a, b, plate([[-17, 262], [0, 352], [17, 262], [0, 246]], 10, steel), box(46, 16, 16, gold, 0, 226, 0), box(46, 16, 16, gold, 0, 262, 0), cyl(14, 24, gold, 0, 196, 0), cyl(14, 24, gold, 0, -252, 0), spike(20, 60, '#e8392f', V(0, 160, 0), V(0, -1, 0))); return g;
  };

  const makeAxe = () => { // 徐晃的開山大斧
    const g = new T.Group(), steel = '#eef4fb', gold = '#ffc51f', s = new T.Shape(); s.moveTo(6, 276); s.lineTo(40, 284); s.quadraticCurveTo(92, 322, 132, 334); s.quadraticCurveTo(168, 236, 132, 132); s.quadraticCurveTo(92, 146, 40, 184); s.lineTo(6, 192); s.closePath();
    const e = new T.Shape(); e.moveTo(132, 334); e.quadraticCurveTo(168, 236, 132, 132); e.quadraticCurveTo(140, 236, 132, 334);
    g.add(cyl(11, 540, '#6b3a1e', 0, 10, 0), slab(s, 16, '#8fa3b8'), slab(e, 22, steel), box(44, 108, 26, gold, 0, 234, 0), spike(24, 62, steel, V(-22, 234, 0), V(-1, 0, 0)), spike(15, 46, steel, V(0, 286, 0), V(0, 1, 0)), cyl(16, 24, gold, 0, 164, 0), cyl(16, 24, gold, 0, -252, 0)); return g;
  };

  /* ---------- 理髮店場景 ---------- */
  const makeShop = () => {
    const S = new T.Group(), fy = -390; S.wall = new T.MeshBasicMaterial({ map: paint(1024, 1024, c => { c.fillStyle = "#fff"; c.fillRect(0, 0, 1024, 1024); Art.rays(c, 512, 512, 900, 18, "#e6e6e6", .08); }) }); S.cloth = new T.MeshToonMaterial({ gradientMap: ramp, side: T.DoubleSide }); S.sun = new T.MeshBasicMaterial();
    const tat = paint(512, 512, c => { c.fillStyle = '#b9c25c'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#a3ad4c'; c.lineWidth = 2; for (let i = 0; i < 512; i += 9) { c.beginPath(); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } c.strokeStyle = '#4f6a2b'; c.lineWidth = 18; c.strokeRect(0, 0, 512, 512); c.beginPath(); c.moveTo(256, 0); c.lineTo(256, 512); c.stroke(); }); tat.wrapS = tat.wrapT = T.RepeatWrapping; tat.repeat.set(2, 7);
    const fl = mesh(new T.PlaneGeometry(900, 3033), toon('#ffffff', tat), 0, fy, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl, mesh(new T.PlaneGeometry(1500, 1500), S.wall, 0, 190, -430, 0));
    const sun = new T.Mesh(new T.CircleGeometry(200, 48), S.sun); sun.position.set(0, 190, -424); S.add(sun);
    const wood = '#7a4632', paper = '#fff6df'; // 左右紙門牆
    [-1, 1].forEach(s => { S.add(box(10, 1100, 860, paper, s * 292, 200, 0, 0)); for (let z = -400; z <= 200; z += 120) S.add(box(16, 1100, 12, wood, s * 286, 200, z, 2)); for (let y = -120; y < 640; y += 130) S.add(box(16, 10, 860, wood, s * 286, y, 0, 2)); S.add(box(18, 190, 860, '#a5673f', s * 284, fy + 95, 0, 3)); S.add(box(38, 1100, 38, wood, s * 262, 200, -404)); });
    S.add(box(640, 74, 50, wood, 0, 470, -330), box(640, 500, 40, "#6b3a2a", 0, 750, -300));
    // 三色燈
    const st = paint(64, 128, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 128); [['#e8392f', 0], ['#2f6fe0', 64]].forEach(([k, y]) => { c.fillStyle = k; [-64, 0, 64, 128].forEach(o => { if ((o / 64 + (y ? 1 : 0)) % 2) return; c.beginPath(); c.moveTo(0, o + 40); c.lineTo(64, o); c.lineTo(64, o + 26); c.lineTo(0, o + 66); c.fill(); }); }); }); st.wrapS = st.wrapT = T.RepeatWrapping; st.repeat.set(2, 2); S.stripe = st;
    [-1, 1].forEach(s => { const x = s * 214, z = -250; S.add(mesh(new T.CylinderGeometry(24, 24, 210, 24), toon('#ffffff', st), x, 90, z), cyl(32, 22, '#ffc51f', x, 200, z), cyl(32, 22, '#ffc51f', x, -20, z), ball(24, '#ffe28a', x, 224, z), cyl(9, 370, '#cfdbe8', x, -210, z)); });
    // 武將的站台：紅毯、金邊、兩側木階
    const sg = S.stage = new T.Group(), top = -315, dz = -200, rug = paint(256, 128, c => { c.fillStyle = '#c5283d'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#ffc51f'; c.lineWidth = 7; c.strokeRect(12, 12, 232, 104); c.lineWidth = 3; c.strokeRect(24, 24, 208, 80); });
    const rg = mesh(new T.PlaneGeometry(330, 160), toon('#ffffff', rug), 0, top + 1.5, dz + 6, 0); rg.rotation.x = -Math.PI / 2; sg.add(box(420, fy * -1 + top - 12, 178, '#8a4f33', 0, (fy + top - 12) / 2, dz), box(440, 14, 192, '#b9774a', 0, top - 7, dz), rg);
    for (let i = -3; i <= 3; i++) sg.add(box(6, 48, 6, '#5f3322', i * 64, (fy + top - 14) / 2, dz + 90, 2)); [-1, 1].forEach(s => sg.add(ball(9, '#ffc51f', s * 206, top - 7, dz + 97, 3), box(54, 34, 150, '#a5673f', s * 236, fy + 17, dz)));
    S.add(sg);
    // 暖簾、燈籠
    S.noren = [...'亂剪斬無雙'].map((ch, i) => { const g = new T.Group(); g.position.set((i - 2) * 112, 436, -290); const p = mesh(new T.PlaneGeometry(104, 104, 1, 4), S.cloth, 0, -52, 0, 0); const l = new T.Mesh(new T.PlaneGeometry(72, 72), new T.MeshBasicMaterial({ transparent: true, map: paint(128, 128, c => Art.text(c, Lang.i === 1 ? '散髪斬無双'[i] : ch, 64, 68, 92, { lw: 0, fill: '#fff6df' })) })); l.position.set(0, -54, 1.5); g.add(p, l); S.add(g); return g; });
    S.lamps = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * 236, 420, -80); g.add(cyl(2, 90, INK, 0, -30, 0, 0), oval(38, 48, 38, new T.MeshToonMaterial({ color: '#e8392f', emissive: '#7a1410', gradientMap: ramp }), 0, -112, 0), cyl(20, 12, INK, 0, -66, 0), cyl(20, 12, INK, 0, -158, 0)); S.add(g); return g; });
    S.traverse(o => { if (o.isMesh) o.castShadow = false; }); rg.receiveShadow = true; return bake(S, [...S.noren, ...S.lamps, sg]);
  };

  /* ---------- 主控 ---------- */
  const G3 = window.G3 = {
    kit,
    init(cv) {
      const el = document.createElement('canvas'); el.id = 'gl'; el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; cv.before(el);
      const R = this.r = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = TOUCH ? T.PCFShadowMap : T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0);
      el.addEventListener('webglcontextlost', () => { this.lost = true; this.low = Math.max(this.low, Math.min(2, this.low + 1)); /* 顯示記憶體不夠：恢復後降一級畫質，才不會馬上又斷 */ if (Game.run && !Game.run.over) UI.pause(); clearTimeout(this.lostT); this.lostT = setTimeout(() => { if (this.lost && !document.hidden) { if ($('#menu').hidden) { UI.show('', 'veil'); this.cover = true; } UI.modal('<h2>畫面中斷了</h2><p>手機的顯示記憶體不足。重新載入就能繼續，已存檔的進度都會保留。</p><button class="btn" data-go="reload">重新載入</button>'); } }, 6000); }); // 手機把顯示記憶體收走時先暫停，three.js 會自己接回來
      el.addEventListener('webglcontextrestored', () => { this.lost = false; clearTimeout(this.lostT); this.resize(); const m = $('#menu'); m.querySelectorAll('.modal [data-go=reload]').forEach(b => b.closest('.modal').remove()); if (this.cover) { this.cover = false; UI.hide(); } if (m.querySelector('.hero')) UI.hero(0); else UI.paint(m); m.querySelectorAll('canvas[data-style]').forEach(v => v.removeAttribute('width')); UI.paintStyles(); });
      this.scene = new T.Scene(); this.scene.autoUpdate = false; this.cam = new T.PerspectiveCamera(FOV, W / H, 60, 5000); this.lights(this.scene, true); this.shop = makeShop(); this.scene.add(this.shop);
      this.guests = new Map(); this.debris = []; this.items = new Map(); this.spare = []; this.low = 0; this.gens = {}; this.snaps = {}; this.kick = 0; this.orbit = 0; this.look = V(0, 0, 0); this.eye = V(0, 170, 1400); this.ray = new T.Raycaster(); this.pal(0); this.repaint();
    },
    lights(s, main) { const h = new T.AmbientLight("#ffffff", .6), d = new T.DirectionalLight("#fff6e8", .43); d.position.set(-300, 760, 1100); s.add(h, d); if (main) { this.amb = h; d.castShadow = true; d.shadow.mapSize.setScalar(TOUCH ? 1024 : 2048); Object.assign(d.shadow.camera, { left: -620, right: 620, top: 720, bottom: -620, near: 100, far: 2600 }); d.shadow.bias = -.0008; d.shadow.normalBias = 3; } },
    pal(i) { const p = PALS[i % PALS.length]; this.shop.wall.color.set(p[1]); this.shop.sun.color.set(p[2]); this.shop.cloth.color.set(p[3]); },
    repaint() { document.fonts.load("40px \"Dela Gothic One\"", "亂剪散髪斬無雙双蜀魏吳呉").then(() => { texts.forEach(f => f()); if (inked) this.shop.noren.forEach(n => n.children.forEach(m => { const t = m.material && m.material.map; if (t && t.redraw) t.redraw(); })); }).catch(() => {}).then(() => { inked = true; texts.length = 0; }); }, // 之後切換語言只重寫布簾
    tidy(now) { const go = () => { this.tidyT = 0; return trim((TOUCH ? 48 : 128) * 1048576, [this.scene, this.hero.s, ...this.spare]); }; if (now) return go(); if (!this.tidyT) this.tidyT = setTimeout(go, 500); }, // 換頁、換武將後清掉太久沒用的貼圖
    grab(s, c, N, sharp) { // 借主畫面的左下角算一張 N×N 的圖，不改緩衝區大小 (反覆改大小會閃、也很慢)
      const R = this.r, gl = R.domElement; let n = Math.min(N, gl.width, gl.height); const big = n < (sharp ? N : Math.min(N, 400)); if (big) { R.setPixelRatio(1); R.setSize(N, N, false); n = N; } const pr = R.getPixelRatio(), v = (n + .01) / pr;
      R.setViewport(0, 0, v, v); R.render(s, c); const o = document.createElement('canvas'); o.width = o.height = N; o.getContext('2d').drawImage(gl, 0, gl.height - n, n, n, 0, 0, N, N); R.setViewport(0, 0, W, H); if (big) this.resize();
      const m = $('#menu'); if (m.hidden || /title|veil/.test(m.className)) R.render(this.scene, this.cam); return o; // 後面看得到店面時補畫回來
    },
    resize() { this.r.setPixelRatio(lite() ? Math.min(1, Game.k) * (eco() ? 1 : [1, .86, .74, .62][this.low]) : Math.min(Game.k, TOUCH ? 1.5 : 2) * [1, .82, .67, .67][this.low]); this.scene.traverse(o => { if (o.isDirectionalLight) o.castShadow = !lite() && !(this.low > 1); }); this.r.setSize(W, H, false); this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); this.D = H / 2 / Math.tan(FOV * Math.PI / 360); },
    general(g) { for (const k in this.gens) this.gens[k].visible = k === g.id; let m = this.gens[g.id]; const wr = Decor.wearFor(g); if (m && m.wk !== wr.key && !(typeof Movie !== 'undefined' && Movie.scene)) { this.scene.remove(m); this.free(m); delete this.gens[g.id]; m = null; } if (!m) { m = this.gens[g.id] = makeGeneral(g, Decor.toolFor(g), wr).tune(); m.scale.setScalar(.84); this.scene.add(m); } m.equip(Decor.toolFor(g)); m.used = performance.now(); const L = Object.keys(this.gens); if (L.length > 2 && !(typeof Movie !== 'undefined' && Movie.scene)) L.filter(k => k !== g.id).sort((a, b) => (this.gens[a].used || 0) - (this.gens[b].used || 0)).slice(0, L.length - 2).forEach(k => { const o = this.gens[k]; if (o.dbg) this.scene.remove(o.dbg[0]); this.scene.remove(o); this.free(o); delete this.gens[k]; }); return m; }, // 只留最近用過的 2 位，手機記憶體才夠
    guest(q) {
      let m = this.guests.get(q); if (!m) { m = makeGuest(q); this.guests.set(q, m); this.scene.add(m); } m.seen = true;
      if (m.src !== q.tufts) { m.tufts.forEach(x => m.head.remove(x)); m.tufts.clear(); m.src = q.tufts; q.tufts.forEach(t => { const x = makeTuft(t, q.color); m.head.add(x); m.tufts.set(t, x); }); m.stubble.material.color.set(q.color); }
      if (q.regrown) { q.regrown.forEach(t => { const x = makeTuft(t, q.color); m.head.add(x); m.tufts.set(t, x); }); q.regrown = null; } // 回春術：長回來的頭髮
      return m;
    },
    screen(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) * W / 2, y: (1 - p.y) * H / 2, k: this.D / Math.max(200, this.eye.distanceTo(v)) }; },
    aim(x, y) { this.ray.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, this.cam); return this.ray; },
    onSkin(m, x, y) { // 螢幕上的點落在頭的哪裡 (頭部座標)：用橢球算，不必逐面檢查
      const r = this.aim(x, y).ray, o = m.head.worldToLocal(r.origin.clone()), d = m.head.worldToLocal(r.origin.clone().add(r.direction)).sub(o), R = V(97, 104, 95), a = o.clone().divide(R), b = d.clone().divide(R), A = b.dot(b), B = a.dot(b), q = B * B - A * (a.dot(a) - 1); return q < 0 ? null : o.addScaledVector(d, (-B - Math.sqrt(q)) / A);
    },
    at(x, y, z) { const r = this.aim(x, y).ray; return r.origin.clone().addScaledVector(r.direction, (z - r.origin.z) / r.direction.z); },

    pose(q, m, dt, t, o = {}) { // 把玩法狀態套到 3D 客人
      const e = o.expr || 'normal', k = 1 - Math.exp(-dt * 11), sleep = q.act === 'sleep' && q.actT > .55; m.position.set((1 - (q.slide ?? 1)) * 560 + (q.ox || 0), 410 * SEAT.s * (q.boss ? 1.1 : 1) * (q.sc || 1) - 390, q.oz || 0); m.scale.setScalar(SEAT.s * (q.boss ? 1.1 : 1) * (q.sc || 1)); m.rotation.set(0, (1 - (q.slide ?? 1)) * -3, 0);
      if (q.out) { const u = q.outT / .7; m.position.x += q.out * (u * 160 + u * u * 700); m.position.y += Math.sin(Math.min(u, 1) * Math.PI) * 70; m.position.z += u * 120; m.rotation.set(0, q.out * u * 13, -q.out * u * .5); }
      m.rx = lerp(m.rx || 0, sleep ? -.42 : q.nod || 0, k); m.head.position.set((q.x || 0) * .8, -(q.y || 0), 0); m.head.rotation.set(m.rx, (q.x || 0) * .0105, -(q.rot || 0));
      m.tufts.forEach((x, f) => { x.visible = !f.alive || !q.veil; if (f.alive) x.scale.setScalar(Math.max(.001, f.r / f.r0 * f.pop)); else { m.tufts.delete(f); this.scene.attach(x); Decor.tint(x); this.debris.push({ m: x, v: V((x.position.x > 0 ? 1 : -1) * rnd(90, 380), rnd(220, 560), rnd(150, 620)), w: V(rnd(-7, 7), rnd(-7, 7), rnd(-7, 7)), life: 1.4 }); } });
      const hd = q.hand || q.grip; m.scratch(hd, q.side, hd && hd.x, hd && -hd.y, q.wob); m.act({ shock: 'scared', cry: 'scared', shout: 'hurt' }[e] || e, t);
      if (m.groom) m.groom(q.fin || 0); else if (q.fin && !m.fin) { m.fin = makeFinal(q.final, q.color); m.head.add(m.fin); } if (m.fin) { m.fin.scale.setScalar(q.fin < 1 ? Math.max(.01, q.fin * 1.35) : 1 + Math.sin(t * 5) * .04); m.fin.rotation.y = Math.sin(t * 2) * .35; }
      m.head.userData.eyes.forEach((y, i) => { y.visible = e === 'hurt'; const p = 1 + Math.sin(Math.min(1, (1.1 - q.hurtT) * 5) * 2.2) * .5; y.position.z = 62 + p * 28; y.scale.setScalar(p * (i ? 1.1 : .9)); });
      m.head.userData.face({ expr: e, open: o.open, t, brow: q.brow, thick: q.thick, stache: q.stache, scar: q.scar, done: !!q.fin, lookX: o.lx, lookY: o.ly });
    },
    sync(dt) {
      const r = Game.run, t = Game.t, S = this.shop; this.guests.forEach(m => m.seen = false); S.stripe.offset.y = -t * .35; S.noren.forEach((n, i) => n.rotation.x = Math.sin(t * 1.6 + i * .7) * .13); S.lamps.forEach((l, i) => l.rotation.z = Math.sin(t * 1.3 + i) * .05);
      let g, eye = V(0, 170, this.D), look = V(0, 0, 0);
      const vw = this.viewer; S.stage.visible = !vw;
      if (typeof Drama !== "undefined" && Drama.on) { g = this.general(Drama.g); Drama.stage(this, g, dt, t, eye, look); }
      else if (!r && vw) {
        vw.t += dt; vw.idle = vw.drag ? 0 : vw.idle + dt; if (vw.idle > 10) vw.yaw += dt * .35 * Math.min(1, vw.idle - 10); /* 10 秒沒操作才開始轉 */ g = this.general(gen(vw.id)); this.pal(["shu", "wei", "wu"].indexOf(gen(vw.id).nation)); this.amb.color.set("#ffffff"); g.position.set(0, 177, 0); g.rotation.set(0, vw.yaw, 0); const c = vw.t % 1.5; const cy = Math.floor(vw.t / 1.5); if (vw.act !== "slash") vw.n = -1; else if (vw.n !== cy) { vw.n = cy; Voice.say(gen(vw.id), cy % 3 === 2 ? "heavy" : "attack"); }
        g.pose(t, { swing: vw.act === "slash" ? Math.min(1, c / .62) : 1, dir: Math.floor(vw.t / 1.5) % 2 ? -1 : 1, full: !calm, act: vw.act, expr: "cool", face: vw.act === "slash" ? "angry" : vw.act === "idle" ? "cool" : MOOD[vw.id][vw.act === "happy" ? 0 : 1] }); eye.set(0, 42, this.D * 1.2); look.y = -24; /* 上下置中：頭飾不碰頁首、鞋子不碰按鈕 */
      } else if (!r) {
        g = this.general(GENERALS.find(x => x.id === Save.d.general) || GENERALS[0]); this.pal(0); this.amb.color.set('#ffffff'); g.position.set(0, H / 2 - (HERO.y + OY), HERO.z); g.rotation.set(0, 0, 0); g.pose(t, { swing: calm || this.tour ? 1 : Math.min(1, (t % 2.4) / .5), dir: Math.floor(t / 2.4) % 2 ? -1 : 1, expr: this.tour ? 'happy' : 'angry' });
        const q = this.tour ? this.tourQ || (this.tourQ = { tufts: [], color: '#2b2440', skin: '#ffd9b8', cape: '#74c0fc' }) : this.demo || (this.demo = this.newDemo()); this.pose(q, this.guest(q), dt, t, { expr: this.tour ? 'happy' : 'scared', lx: .7, ly: -.7 }); if (!this.tour && !(Decor.tryon && Decor.solo())) this.demoCut(q, t); const a = calm ? .15 : Math.sin(t * .6) * .1; eye.set(Math.sin(a) * this.D, 230, Math.cos(a) * this.D); look.y = this.tour ? 84 : 166; eye.y += look.y; if (this.tour) this.tourCam(t, eye, look); else if (Decor.tryon) Decor.cam(t, eye, look);
      } else {
        this.pal(r.idx < 0 ? 2 : r.idx); this.amb.color.set(r.boss && !r.over ? '#d9b0ff' : '#ffffff'); g = this.general(r.g); g.position.set(-r.dir * 16, H / 2 - (HERO.y + OY), HERO.z); g.rotation.set(0, 0, 0); g.pose(t, { swing: r.swing, dir: r.dir, expr: r.over ? (r.win ? 'happy' : 'scared') : r.musouT || r.cut ? 'angry' : r.invul ? "scared" : "cool", look: Game.stroke ? [clamp((Game.stroke.x - W / 2) / 200, -1, 1), clamp((Game.stroke.y - H / 2) / 260, 0, 1)] : [0, .35] });
        [r.q, ...(r.q && r.q.fakes || []), ...r.leaving].forEach(q => {
          if (!q) return; const m = this.guest(q), s = Game.stroke; let e = q.boss ? 'angry' : 'normal', lx = 0, ly = 0; if (q.act === 'sleep' && q.actT > .55) e = 'sleep'; else if (q.expr) e = q.expr; else if (s && r.state === 'cut' && !q.fake && !(q.sk && q.sk.block)) { const h = Game.headAt(q), dx = s.x - h.x, dy = s.y - h.y; if (Math.hypot(dx, dy) < 165) { e = 'scared'; lx = clamp(dx / 80, -1, 1); ly = clamp(dy / 80, -1, 1); } } if (q.fin) e = q.angry ? 'angry' : q.boss && !BOSS_LOOK[q.boss.look].smile && (r.state !== 'done' || r.st > 1) ? 'cool' : 'happy'; if (q.stun > 0 || q.tell) e = 'scared'; if (q.hurtT > 0) e = 'hurt'; this.pose(q, m, dt, t, { expr: e, lx, ly }); m.visible = !r.cut;
        });
        if (r.cut && !calm) { const k = 1 - r.cut / 1.35; eye.set(lerp(-330, 210, k), 244, 505); look.copy(g.position).add(V(30, -30, 0)); } else if (r.musouT && !calm) { const a = Math.sin(r.musouT * 1.9) * .15; eye.set(Math.sin(a) * this.D, 210, Math.cos(a) * this.D); }
        if (r.shake) { eye.x += rnd(-70, 70) * r.shake; eye.y += rnd(-70, 70) * r.shake; }
      }
      const f = r && r.cut ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 9); if (!this.ready) { this.ready = 1; this.eye.copy(eye); this.look.copy(look); } this.eye.lerp(eye, f); this.look.lerp(look, f); this.cam.position.copy(this.eye); this.cam.lookAt(this.look); this.cam.updateMatrixWorld();
      this.swingHalberd(r && !r.cut && !r.over && r.q && r.q.sk && r.q.sk.k === 'halberd' ? r.q.sk : null, t);
      // 道具
      const live = new Set(r ? r.items : []); live.forEach(i => { let m = this.items.get(i); if (!m) { const n = this.spare.findIndex(x => x.k === i.k); m = n < 0 ? bake(makeItem(i.k)) : this.spare.splice(n, 1)[0]; m.k = i.k; m.scale.setScalar(1.15); this.items.set(i, m); this.scene.add(m); } m.position.copy(this.at(i.x, i.y || i.y0, 190)); m.rotation.y = i.k === 'bomb' || i.k === 'box' ? i.a * 1.6 : Math.sin(i.a * 2) * .8; }); this.items.forEach((m, i) => { if (!live.has(i)) { this.scene.remove(m); this.items.delete(i); this.spare.push(m); } });
      if (perf()) this.debris.slice(0, -12).forEach(d => d.life = Math.min(d.life, .3)); this.debris = this.debris.filter(d => { d.life -= dt; d.v.y -= 1500 * dt; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += d.w.x * dt; d.m.rotation.y += d.w.y * dt; if (d.m.position.y < -368 && d.v.y < 0) { d.m.position.y = -368; d.v.multiplyScalar(.45); d.v.y *= -1; } if (d.life < .3) d.m.scale.multiplyScalar(.86); if (d.life <= 0) this.scene.remove(d.m); return d.life > 0; });
      this.guests.forEach((m, q) => { if (!m.seen) { this.scene.remove(m); this.free(m); this.guests.delete(q); } });
      this.scene.updateMatrixWorld(); const v = V(0, 0, 0); const gm = r && r.q && this.guests.get(r.q); if (gm) { const m = gm; m.tufts.forEach((x, f) => { const p = this.screen(x.getWorldPosition(v)); f.sx = p.x; f.sy = p.y; f.sr = f.r * p.k * m.scale.x; }); if (m.hand.visible) { const p = this.screen(m.hand.getWorldPosition(v)); const e = this.screen(m.armB.el.getWorldPosition(v)); r.q.handS = { x: p.x, y: p.y, r: 48 * p.k, ex: e.x, ey: e.y, er: 27 * p.k }; } }
    },
    /* ---------- 標題畫面的剪髮表演：每刀噴出碎髮，但客人的頭髮不會變少 ---------- */
    newDemo() { // 每次進標題都換一位客人；太高的髮型會擋住武將的臉，不用
      const L = DEMO_HAIR.filter(h => h !== this.lastDemo), h = this.lastDemo = pick(L), soft = !h.startsWith('boss_') && Math.random() < .25; const T0 = Art.makeHair(h); if (soft && T0.every(t => t.kind === 'puff')) T0.forEach(t => t.tex = 'curl');
      this.demoN = null; return { tufts: T0, color: h.startsWith('boss_') ? pick(BOSS_LOOK[h.slice(5)].colors) : pick(HAIR_COLORS), skin: pick(SKINS), cape: pick(CAPES), face: Math.random() * 5 | 0, stache: Math.random() < .3 ? INK : null, thick: pick([7, 10, 15]), brow: rnd(-6, 8) };
    },
    demoCut(q, t) {
      const n = Math.floor(t / 2.4), u = t % 2.4 - .17; if (calm) return; q.rot = u > 0 ? Math.sin(u * 26) * .07 * Math.exp(-u * 5) * (n % 2 ? 1 : -1) : 0; if (u < 0 || u > .5 || this.demoN === n) return; this.demoN = n;
      const m = this.guest(q), d = n % 2 ? -1 : 1, low = lite() || this.low > 1, L = q.tufts.filter(f => !f.front).sort(() => Math.random() - .5).slice(0, low ? 4 : 8); m.updateMatrixWorld(true);
      L.forEach(f => { const x = makeTuft({ ...f, r: f.r * rnd(.42, .68) }, q.color); x.position.copy(m.head.localToWorld(V(f.x * 1.08, -f.y * 1.05, f.z + 34))); x.scale.setScalar(m.scale.x); this.scene.add(x); Decor.tint(x); this.debris.push({ m: x, v: V(d * rnd(60, 330) + f.x * 1.6, rnd(240, 620), rnd(120, 480)), w: V(rnd(-8, 8), rnd(-8, 8), rnd(-8, 8)), life: rnd(1.1, 1.5) }); });
      this.demoBits = { t, d, col: q.color, L: [...Array(low ? 10 : 22)].map(() => [rnd(-120, 120), rnd(-150, -30), d * rnd(-60, 340), rnd(-420, 20), rnd(0, 6), rnd(-9, 9)]) }; this.demoBits.fx = this.demoBits.L.map(() => Decor.dress({ vr: 0 }));
    },
    demoFx(c) { // 斬擊弧光與細碎髮絲 (2D)
      const b = this.demoBits; if (!b || !this.demo) return; const u = Game.t - b.t; if (u < 0 || u > .9) return; const m = this.guests.get(this.demo); if (!m) return; const p = this.screen(m.head.getWorldPosition(V(0, 0, 0)));
      if (u < .24) { const P = [], k = Math.min(1, u / .09); for (let i = 0; i <= 14; i++) { const a = i / 14 * k; P.push({ x: p.x + b.d * (a - .5) * 400, y: p.y - 62 - Math.sin(a * Math.PI) * 84 + a * 66 }); } Game.crescent(c, P, Math.min(1, (.24 - u) / .12), '#ff2f7d'); }
      c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = b.col; c.globalAlpha = Math.min(1, (.9 - u) * 3); b.L.forEach(([x, y, vx, vy, r, w], i) => { c.save(); c.translate(p.x + x + vx * u, p.y + y + vy * u + 620 * u * u); c.rotate(r + w * u); if (b.fx[i].fx) { b.fx[i].rot = r + w * u; b.fx[i].life = .9 - u; Decor.bit(c, b.fx[i]); return c.restore(); } c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -8, 10, 2); c.stroke(); c.restore(); }); c.globalAlpha = 1;
    },
    swingHalberd(s, t) { // 呂布的畫戟：舉起蓄力 → 橫掃；被彈開就旋轉飛走
      const A = this.arms || (this.arms = {}), id = s && s.axe ? 'axe' : 'ji'; for (const k in A) A[k].visible = false; if (!s) return; let m = A[id]; if (!m) { m = A[id] = bake(s.axe ? makeAxe() : makeHalberd()); this.scene.add(m); } m.visible = true;
      const d = s.d, k = clamp((s.t - s.warn + .16) / .3, 0, 1), w = Math.min(1, s.t / .3); if (s.parry) { const u = s.t - s.parry; m.position.set(-d * (120 + u * 900), 40 + u * 700, 230); m.rotation.set(0, 0, d * (.5 + u * 16)); return; }
      m.position.set(-d * lerp(330, 150, w) + d * k * 560 + (k ? 0 : Math.sin(t * 60) * 3), -95, 200); m.rotation.set(-.1, 0, d * lerp(lerp(0, .2, w), -1.1, k)); m.scale.x = d;
    },
    portrait(s) { // 圖鑑用的頭像
      const key = 's' + s.id; if (this.snaps[key]) return this.snaps[key]; const angry = s.id === 'angry', i = STYLES.indexOf(s);
      const big = this.snap(key, () => {
        const m = makeGuest({ plain: 1, skin: SKINS[i % 4], color: s.color, cape: CAPES[i % 4], face: i % 5, stache: i % 3 === 1 ? INK : null }); m.scratch(false); m.head.userData.eyes.forEach(e => e.visible = false); m.stubble.material.color.set(s.color);
        const T0 = s.order || angry ? Art.makeHair(s.order === 'beard' ? 'beard' : 'afro').filter((t, j) => s.order ? ORDERS[s.order].keep(t) : [1, 4, 5, 8, 10].includes(j)) : []; T0.forEach(t => m.head.add(makeTuft(t, s.color))); if (s.fin != null) m.head.add(makeFinal(s.fin, s.color));
        m.head.userData.face({ expr: angry ? 'angry' : 'happy', t: 1, brow: 0, thick: 10, stache: i % 3 === 1 ? INK : null, scar: angry ? 2 : 0 }); m.rotation.y = -.22; return m;
      }, [-186, 186, 244, -128]);
      const o = document.createElement('canvas'); o.width = o.height = 480; o.getContext('2d').drawImage(big, 0, 0, 480, 480); big.width = big.height = 1; if (this.lost) return o; return this.snaps[key] = o;
    },
    draw() { this.r.shadowMap.needsUpdate = this.odd = !this.odd; this.r.render(this.scene, this.cam); }, // 影子隔一幀算一次，看不出差別
    toss(o) { o.traverse(x => { if (x.geometry && ![SPH, SPS, CONE, CYL].includes(x.geometry) && !shared(x.geometry)) x.geometry.dispose(); }); }, // 用完就丟的小道具 (頭盔、蜜蜂)
    free(m) { const tx = m.head.userData.tex; tx.dispose(); tx.image.width = tx.image.height = 1; m.head.userData.own.forEach(x => x.dispose()); m.traverse(o => { [].concat(o.material || []).forEach(x => { if (x.map && !x.map.kept) x.map.dispose(); }); if (o.geometry && ![SPH, SPS, CONE, CYL].includes(o.geometry) && !shared(o.geometry)) o.geometry.dispose(); if (o.skeleton) o.skeleton.dispose(); }); },
    shoot(p) { // 照片用：同一位客人剪髮前、後各拍一張，取景相同才好對比 (資料見 photo.js)
      const N = 720, top = Math.max(235, ...p.before.map(t => t.r * (t.kind === 'spike' ? 1.6 : 1.1) - t.y + 16)), wide = Math.max(...p.before.map(t => Math.abs(t.x) + t.r * (t.kind === 'flame' || t.kind === 'feather' ? 1.75 : 1.2))), S = Math.max(370, top + 135, wide * 2.05), c = new T.OrthographicCamera(-S / 2, S / 2, top, top - S, 1, 3000); c.position.set(0, 60, 1200); c.lookAt(0, 0, 0);
      const out = [0, 1].map(after => {
        const s = new T.Scene(), m = makeGuest({ ...p.look, color: after ? p.color : p.color0 }), col = after ? p.color : p.color0; this.lights(s); m.scratch(false); m.stubble.material.color.set(col); m.head.userData.eyes.forEach(e => e.visible = false);
        (after ? p.after : p.before).forEach(t => m.head.add(makeTuft(t, col))); if (m.groom) m.groom(after); else if (after) m.head.add(makeFinal(p.final, col));
        m.head.userData.face({ expr: after ? (p.angry ? 'angry' : p.look.boss && !BOSS_LOOK[p.look.boss.look].smile ? 'cool' : 'happy') : p.look.boss ? 'angry' : 'normal', t: 1, still: 1, brow: p.look.brow, thick: p.look.thick, stache: p.look.stache, scar: after ? p.scar : 0, done: !!after }); m.rotation.y = after ? -.2 : .2;
        s.add(m); const o = this.grab(s, c, N, true); this.free(m); return o;
      }); return out;
    },
    pace(dt) { // 連續 50 幀跟不上就降一級畫質：解析度 → 解析度＋關陰影 → 每秒 30 幀
      if (this.low > 2 || Game.lazy) return; this.pn = (this.pn || 0) + 1; this.ps = (this.ps || 0) + dt; if (this.pn < 50) return; const slow = this.ps / this.pn > (perf() ? .0185 : .0215); this.pn = this.ps = 0; if (slow) { this.low++; this.resize(); }
    },
    snap(key, build, box, keep) { // 選單用的立繪：由同一個 3D 模型算圖。keep = 模型還要用，先不釋放
      if (this.snaps[key]) return this.snaps[key]; const old = Object.keys(this.snaps); if (old.length > (TOUCH ? 12 : 40)) { const v = this.snaps[old[0]]; v.width = v.height = 1; delete this.snaps[old[0]]; } const N = TOUCH ? 512 : 640, s = new T.Scene(), c = new T.OrthographicCamera(box[0], box[1], box[2], box[3], 1, 3000), m = build(), home = m.parent; this.lights(s); s.add(m); c.position.set(0, 60, 1200); c.lookAt(0, 0, 0);
      const o = this.grab(s, c, N); if (keep) { if (home) home.add(m); } else if (m.head) this.free(m); this.tidy(); return this.lost ? o : this.snaps[key] = o;
    }
  };

  /* ---------- 接到玩法 ---------- */
  /* 軍寮的武將：按住左右滑動即時旋轉。模型在開頁後先建好，離開軍寮或換人就釋放 */
  G3.hero = {
    m: null, id: '',
    open(g) { const wr = Decor.wearFor(g), k = Decor.toolFor(g), id = g.id + k + wr.key; if (this.id === id) return; this.close(); const m = this.m = makeGeneral(g, k, wr); m.pose(1.1, { swing: 1, dir: 1, expr: 'cool', now: 1 }); if (!plain(g)) { m.rotation.y = -.32; G3.snap(picKey(g), () => m, PIC, true); } const f = this.f = Art.fitGeneral(g), s = this.s = new T.Scene(), c = this.c = new T.OrthographicCamera(-160 / f.z, 160 / f.z, f.y / f.z, (f.y - 320) / f.z, 1, 3000); this.id = id; m.pose(1.1, { swing: 1, dir: 1, expr: 'cool', now: 1 }); G3.lights(s); s.add(m); c.position.set(0, 60, 1200); c.lookAt(0, 0, 0); },
    draw(v, yaw) { if (G3.lost) return; this.m.rotation.y = yaw; const o = G3.grab(this.s, this.c, 640), x = v.getContext('2d'); if (v.width !== 640) v.width = v.height = 640; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 640, 640); x.drawImage(o, 0, 0); o.width = o.height = 1; },
    /* 眨眼：閉眼、張眼各補畫一次，不必每格都畫，手機不會因此變熱 */
    wink(v, yaw) { const face = b => { if (!this.m || !v.isConnected) return; this.m.head.userData.face({ expr: 'cool', t: 1.1, still: 1, blink: b }); this.draw(v, yaw()); }; face(true); setTimeout(() => face(false), 130); },
    /* 先貼上現成的頭像；有穿裝飾、還沒算過圖的武將先用原本的樣子頂著，回傳 false 請呼叫端接著 open + draw */
    paint(v, g) { const ok = plain(g) || !!G3.snaps[picKey(g)], raw = !ok && faceOf(g), pic = raw || generalPic(g), f = raw ? fitOf(g.id, raw) : Art.fitGeneral(g), x = v.getContext('2d'); v.width = v.height = 640; x.translate(320, f.y * 2); x.scale(f.z * 2, f.z * 2); x.drawImage(pic, -280, -250, 560, 560); return !raw; },
    close() { if (!this.m) return; G3.free(this.m); this.m = this.s = null; this.id = ''; G3.tidy(); }
  };
  const drop = () => { G3.hero.close(); $('#menu').querySelectorAll('canvas').forEach(v => v.width = v.height = 1); G3.tidy(); }; // 舊頁面的畫布立刻還給系統，不等瀏覽器回收 (iPhone 的畫布總量有上限，超過就變空白)
  { const { show, hide } = UI; UI.show = function (h, c) { drop(); show.call(this, h, c); }; UI.hide = function () { drop(); hide.call(this); }; }

  const boot = Game.boot, resize = Game.resize;
  Game.boot = function (cv) { G3.init(cv); boot.call(this, cv); };
  Game.resize = function () { resize.call(this); G3.resize(); };
  /* 15 位武將原本造型的頭像已先算好存成圖檔 (tools/face-studio.js 產生)，切換時不必當場建模 */
  const PIC = [-280, 280, 250, -310], faces = {}, plain = g => !Decor.toolFor(g) && !Decor.wearFor(g).key, picKey = (g, e = 'cool') => 'g' + g.id + e + Decor.toolFor(g) + Decor.wearFor(g).key;
  const faceOf = g => { let m = faces[g.id]; if (!m) { m = faces[g.id] = new Image(); m.src = `assets/face-${g.id}.webp`; } return m.complete && m.naturalWidth ? m : null; }; G3.faces = () => GENERALS.forEach(faceOf);
  const generalPic = (g, e = 'cool') => { const k = Decor.toolFor(g), wr = Decor.wearFor(g), f = e === 'cool' && plain(g) && !G3.live && faceOf(g); return f || G3.snap(picKey(g, e), () => { const m = makeGeneral(g, k, wr); m.pose(1.1, { swing: 1, dir: 1, expr: e, now: 1 }); m.rotation.y = -.32; return m; }, PIC); };
  Art.drawGeneral = (c, g, o = {}) => c.drawImage(generalPic(g, o.expr), -280, -250, 560, 560);
  /* 軍寮古鏡的取景：量出頭頂 (含帽子、髮髻、頭飾) 的高度，讓頭部盡量填滿圓框又不被切到。z 是縮放、y 是臉的位置 (320 為圓框直徑) */
  const FITS = {}; Art.fitGeneral = g => fitOf(plain(g) ? g.id : picKey(g), generalPic(g));
  const fitOf = (key, pic) => {
    if (FITS[key]) return FITS[key]; const o = document.createElement('canvas'); o.width = o.height = 112; const c = o.getContext('2d', { willReadFrequently: true }); c.drawImage(pic, 0, 0, 112, 112);
    const d = c.getImageData(42, 0, 28, 112).data; let i = 3; while (i < d.length && d[i] < 90) i += 4; const top = 250 - Math.floor((i >> 2) / 28) * 5, z = clamp(134 / top, .74, .84); if (G3.lost) return { z, y: Math.max(142, 16 + top * z) }; return FITS[key] = { z, y: Math.max(142, 16 + top * z) };
  };
  Art.drawItem = (c, k) => c.drawImage(G3.snap('i' + k, () => { const m = makeItem(k); m.rotation.set(.15, -.5, 0); return m; }, [-50, 50, 55, -45]), -46, -50, 92, 92);

  /* ---------- 模型鑑賞 ---------- */
  UI.viewer = id => {
    const v = G3.viewer = G3.viewer || { yaw: 0, act: "idle", t: 0 }; v.idle = 0; if (id && v.id && id !== v.id) v.yaw = 0; v.id = id && gen(id) ? id : v.id || Save.d.general; const g = gen(v.id);
    UI.show(`${UI.head(g.name + "・" + g.tool, "leave")}<section id="spin" aria-label="左右拖曳旋轉模型" style="flex:1;touch-action:none;cursor:grab"></section><p class="kv mutip"><b class="m">無雙</b><span>${g.mu.name}</span><small>${g.mu.desc}</small></p><div class="acts">${[["idle", "待機"], ["slash", "揮剪"], ["happy", "歡呼"], ["scared", "驚嚇"]].map(([k, n]) => `<button class="btn ${v.act === k ? "" : "blue"}" aria-pressed="${v.act === k}" data-go="act:${k}">${n}</button>`).join("")}</div>`, "veil");
    const s = document.getElementById("spin"); s.onpointerdown = e => { v.drag = { x: e.clientX, y: v.yaw }; s.setPointerCapture(e.pointerId); }; s.onpointermove = e => { if (v.drag) v.yaw = v.drag.y + (e.clientX - v.drag.x) * .012; }; s.onpointerup = s.onpointercancel = () => v.drag = null;
  };
  { const { title } = UI; UI.title = function () { G3.demo = G3.demoBits = null; (G3.debris || []).forEach(d => d.life = 0); title.call(this); }; } // 每次進標題都換髮型
  ['pointerdown', 'pointerup', 'keydown', 'wheel'].forEach(n => addEventListener(n, () => { if (G3.viewer) G3.viewer.idle = 0; }, { capture: true, passive: true }));
  UI.act = k => { G3.viewer.act = k; G3.viewer.t = 0; UI.viewer(); };
  UI.reload = () => location.reload();
  UI.leave = () => { const back = G3.viewer && G3.viewer.from; G3.viewer = null; back ? UI[back]() : UI.hub(); };

  Game.onHand = (h, x, y) => { // 整隻手掌加前臂都算
    if (Math.hypot(x - h.x, y - h.y) < h.r) return true; const dx = h.ex - h.x, dy = h.ey - h.y, u = clamp(((x - h.x) * dx + (y - h.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - h.x - dx * u, y - h.y - dy * u) < h.er;
  };
  Game.probe = function (x, y, rad, s) { // 命中判定：髮束投影到螢幕，臉用射線打在頭模上
    const r = this.run, q = r.q; for (const it of r.items) if (!it.gone && Math.hypot(x - it.x, y - it.y) < 38 + rad * .4) { s.touch = true; this.useItem(it); }
    if (!q || r.state !== 'cut' || s.dead) return; const m = G3.guests.get(q); if (!m) return; const R = r.musouT > 0 ? 60 : rad;
    if (q.hand && q.handS && !this.safe() && this.onHand(q.handS, x, y)) return this.hurt(x, y, s);
    let on = false;
    for (const t of q.tufts) { if (t.sx == null) continue; const d = Math.hypot(x - t.sx, y - t.sy); if (d < t.sr + rad) s.touch = true;
      if (t.keep && t.alive) { if (d < t.sr * .85 + R) on = true; if (d < t.sr * .45 + 4 && !r.bolt && !r.musouT) { s.hair.add(t); this.wrong(q, t, s); if (r.state !== 'cut') return; } continue; } // 要留的頭髮：劃到中心才算剪錯
      if (t.alive) { if (d < t.sr * .85 + R) { if (!s.hair.has(t) && !this.resist(q, t, s)) { s.hair.add(t); t.hp = (t.hp || 1) - (r.musouT ? 2 : 1); if (t.hp > 0) this.nick(q, t); else this.cutTuft(q, t, s); } on = true; if (r.state !== 'cut') return; } } else if (s.hair.has(t) && d < t.sr + R) on = true; }
    if (on || this.safe()) return; const p = G3.onSkin(m, x, y); if (!p) return;
    if (p.z > 0 && ((p.x - FACE.x) / FACE.rx) ** 2 + ((-p.y - FACE.y) / FACE.ry) ** 2 < 1) this.hurt(x, y, s);
  };
  Game.frame = function (dt) {
    const c = this.c, r = this.run; if (!(r && r.paused)) this.t += dt; if (r && !r.paused) this.update(dt);
    const menu = document.getElementById('menu'); if (menu.hidden || /title|veil/.test(menu.className)) { G3.sync(r && r.paused ? 0 : dt); G3.draw(); if (!eco()) G3.pace(dt); }
    c.setTransform(this.k, 0, 0, this.k, 0, 0); c.clearRect(0, 0, W, H); c.save(); if (r) this.overlay(c, r); else if (!G3.viewer && !G3.tour) { G3.demoFx(c); if (!Decor.tryon) this.logo(c); } c.restore();
  };
  // 標題 LOGO「黃金斬」(tools/logo-studio 產生)：日文「散髪無双」、英文「BARBER WARLORDS」由 tools/logo-names 產生，圖還沒載入時先畫簡單的字
  const logos = {}, logoOf = k => { let m = logos[k]; if (!m) { m = logos[k] = new Image(); m.src = `assets/logo-${k}.webp`; } return m.complete && m.naturalWidth ? m : null; }; addEventListener('langchange', () => logoOf(LOGOS[Lang.i])); const LOGOS = ['zh', 'ja', 'en'];
  Game.logo = function (c) {
    const m = logoOf(LOGOS[Lang.i]); if (m) { const w = Lang.i === 2 ? 500 : 444; c.drawImage(m, (W - w) / 2, OY * .4 - 6, w, w * m.naturalHeight / m.naturalWidth); return; }
    c.translate(W / 2, OY + 150); c.rotate(-.06); c.beginPath(); c.moveTo(-262, -70); c.lineTo(230, -104); c.lineTo(262, 74); c.lineTo(-222, 100); c.closePath(); Art.ink(c, '#e8392f', 9);
    if (Lang.i === 2) return Art.text(c, 'BARBER', 0, -44, 84, { lw: 16 }), Art.text(c, 'WARLORDS', 0, 40, 84, { fill: '#ffd91f', lw: 16 });
    const N = Lang.i ? '散髪無双' : '亂剪無雙'; [[N[0], -178, 4, 118], [N[1], -60, -10, 124], [N[2], 62, 2, 118], [N[3], 180, -10, 126]].forEach(([s, x, y, z], i) => { for (let d = 12; d > 0; d -= 3) Art.text(c, s, x + d * .5, y + d, z, { fill: INK, lw: 18 }); Art.text(c, s, x, y, z, { fill: i < 2 ? '#fff' : '#ffd91f', lw: 18 }); });
  };
  Game.overlay = function (c, r) {
    const t = this.t, q = r.q;
    r.bits.forEach(b => { c.save(); c.globalAlpha = Math.min(1, b.life * 3); c.translate(b.x, b.y); c.rotate(b.rot); if (b.fx) { Decor.bit(c, b); return c.restore(); } c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -8, 10, 2); c.strokeStyle = b.color; c.lineWidth = b.big ? 14 : 5; c.lineCap = 'round'; c.stroke(); c.restore(); });
    (r.slashes || []).forEach(s => this.crescent(c, [s.A, { x: (s.A.x + s.B.x) / 2 + 26, y: (s.A.y + s.B.y) / 2 - 26 }, s.B], s.life / .22, '#ff2f7d'));
    this.trail = this.trail.filter(p => t - p.t < .17); if (this.trail.length > 1) this.crescent(c, this.trail, 1, r.bolt || r.musouT ? '#ffd91f' : '#ff2f7d');
    if (q && !r.cut) {
      if (q.goal && q.goal.length && !q.fin) this.keepClips(c, q);
      const h = this.headAt(q); if (q.act && q.actT < .55 && r.state === 'cut') Art.text(c, '!', h.x + 128, h.y - 104, 74, { fill: '#ff3b30', scale: 1 + Math.sin(t * 26) * .12, lw: 14, stroke: '#fff', out: INK });
      if (q.act === 'sleep' && q.actT > .55) for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; c.globalAlpha = 1 - k; Art.text(c, 'Z', h.x + 96 + k * 60, h.y - 100 - k * 110, 24 + k * 24, { fill: '#9ad0ff' }); c.globalAlpha = 1; }
      if (q.sayT > 0 && q.say) Art.bubble(c, q.say, 408, 640 + OY, { burst: q.hurtT > 0, color: q.hurtT > 0 ? '#c5183d' : INK }); this.hairBar(c, r);
    }
    if (r.state === 'done' && q && !r.musouT) this.pushCue(c, r, q);
    r.pops.forEach(p => { const k = 1 - p.life / p.L, z = k < .16 ? 1.7 - k / .16 * .7 : 1; c.globalAlpha = Math.min(1, p.life * 4); if (p.burst) Art.bubble(c, p.s, p.x, p.y, { burst: 1, size: p.size * .7, scale: z, color: '#c5183d' }); else Art.text(c, p.s, p.x, p.y - k * 26, p.size, { fill: p.fill, rot: p.rot, scale: z }); c.globalAlpha = 1; });
    this.drawHud(c, r); if (r.hint) this.drawHint(c, r); else if (r.teach && r.state === 'cut') this.drawTeach(c);
    const k0 = this.stroke; if (k0 && !k0.dead && k0.n >= 3) Art.text(c, k0.n + ' ×' + this.multOf(k0.n), clamp(k0.x, 70, W - 70), Math.max(150, k0.y - 74), 38, { fill: '#5ce1ff' });
    if (r.state === 'intro') this.banner(c, r.mode === 'tut' ? '新手教學' : r.idx < 0 ? '挑戰任務' : '第 ' + (r.idx % 10 + 1) + ' 關', r.stage.name, 'dark', r.st / 1.5); if (r.state === 'bossin') this.drawEntrance(c, r, q);
    if (r.cut) { const k = 1 - r.cut / 1.35, h = 150 + OY; c.fillStyle = INK; c.fillRect(0, 0, W, h * Math.min(1, k * 8)); c.fillRect(0, H - h * Math.min(1, k * 8), W, h); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd(-.08, .08); Art.poly(c, [[W / 2 + Math.cos(a) * 330, H / 2 + Math.sin(a) * 330], [W / 2 + Math.cos(a - .03) * 900, H / 2 + Math.sin(a - .03) * 900], [W / 2 + Math.cos(a + .03) * 900, H / 2 + Math.sin(a + .03) * 900]]); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); } if (Lang.i === 2) Art.text(c, r.g.mu.name, W / 2, H - 120 - OY * .7, 40, { fill: '#5ce1ff' }); [...r.g.mu.name].forEach((s, i) => { if (k > .12 + i * .09) Art.text(c, s, 90 + i * 120, H - 206 - OY * .7, 112, { fill: i < 2 ? '#ffd91f' : '#fff', lw: 20, rot: i % 2 ? .08 : -.08 }); }); Art.bubble(c, r.g.cry, 270, 200 + OY, { size: 30 }); }
  };
})();
