/* BOSS 的專屬造型 (第 1～20 關；第 21 關以後在 bosses2.js)：剪前 = 太久沒剪的亂髮，剪後 = 正常帥氣的髮型。設計圖在 design/bosses-before-after.png。
   config.js 的 boss.look 對應這裡的 id。臉部平面圖座標：中心 (0,0)、y 向下、寬約 ±97；3D 零件座標：頭中心為原點、y 向上、臉朝 +z。
   title 剪後髮型的名稱 (要加進 lang.js)；eye = [寬, 上高, 下高, 眼尾上揚]、ir 瞳孔大小；head = 臉型 (jaw 越大下巴越尖，wx 臉寬)
   before(a) 可以剪的髮束：a(x, y, 半徑, 形狀, 前排?, 角度)；after(S, g, h) 剪好的髮型；beard、hat、paint 的最後一個參數 = 剪好了沒；trim 剪後短鬍的深淺；smile 剪後開懷大笑 */
const BOSS_LOOK = (() => {
  const LR = [-1, 1], RAD = Math.PI / 180;
  let C;                                                          // 3D 工具 (chars3d.js 傳進 BossKit)
  const poly = pts => (c, e, tl) => { c.beginPath(); pts(tl).forEach((p, i) => i ? c.quadraticCurveTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
  const BROW = {
    sword: poly(t => [[-23, t * .7 + 1], [2, -13, 33, -9 - t * .5], [6, -3, -22, t * .7 + 9]]),
    thick: poly(t => [[-25, t * .7 - 3], [2, -17, 33, -8 - t * .5], [28, 4, 6, 1], [-8, 4, -24, t * .7 + 12]]),
    soft: poly(t => [[-22, t * .5 + 1], [2, -12, 28, -2], [4, -5, -21, t * .5 + 7]])
  };
  /* ---- 剪前：自然的長髮與亂髮，只是太久沒剪 ---- */
  const D0 = (s, d) => s > 0 ? -d * RAD : Math.PI + d * RAD;       // 往外 d 度 (0 = 水平、負 = 往下)
  const crown = (a, n, R, r, kind, a0 = -165, a1 = -15, lean = .4) => { for (let i = 0; i < n; i++) { const t = (a0 + (a1 - a0) * i / (n - 1)) * RAD; a(Math.cos(t) * R, Math.sin(t) * R * 1.02 - 4, r, kind, 0, t + lean * Math.sign(Math.cos(t) || 1)); } };
  const sides = (a, L, kind) => L.forEach(([x, y, r, d]) => LR.forEach(s => a(s * x, y, r, kind, 0, D0(s, d))));
  const fringe = (a, L, kind) => { L.forEach(([x, y, r, deg]) => a(x * 1.08, y - 12, r + 8, kind, 1, deg * RAD)); };
  /* ---- 剪後：用武將同款的髮束 ---- */
  const row = (S, a0, a1, n, e0, e1, w, o) => { for (let i = 0; i < n; i++) C.flow(S, a0 + (a1 - a0) * i / (n - 1), e0, typeof e1 === 'function' ? e1(i) : e1, w, typeof o === 'function' ? o(i) : o || {}); };
  const v3 = (...p) => C.V(...p);
  const backNeat = (S, y = -.5, w = 25) => row(S, 1.75, 4.53, 10, .85, y, w, { tip: v3(0, -10, 4), lift: 8 });
  const burns = (S, e = -.2, w = 13) => LR.forEach(s => { C.flow(S, s * 1.27, .55, e, w, { lift: 5, tip: v3(s, -10, 2) }); C.flow(S, s * 1.52, .6, e - .1, w + 3, { lift: 6, tip: v3(s * 2, -8, 0) }); });
  const part = (S, side, L, w = 21, lift = 14) => L.forEach(([a, b, e]) => C.flow(S, side * a, 1.22, e, w, { sweep: side * (b - a), lift, tip: v3(side * b * 13, -14, 3) }));
  /* 往後梳：髮際線中間高、鬢角低，髮束往頭頂後方收 */
  const slick = (S, w = 20, lift = 12, n = 15) => { for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, a = k * 1.62; C.flow(S, a, .74 - .5 * k * k, 1.36 - .62 * k * k, w, { sweep: k * .75, lift: lift * (1 - .45 * k * k), root: .55, tip: v3(k * 6, 0, -30) }); } LR.forEach(s => C.flow(S, s * 1.38, .3, -.22, 11, { lift: 4, tip: v3(0, -8, 3) })); };
  /* 修得很短的鬍子：直接畫在臉上，邊緣乾淨 */
  const trim = (c, col, k) => { c.save(); c.globalAlpha = k; c.fillStyle = col; c.beginPath(); c.moveTo(-94, 18); c.quadraticCurveTo(-74, 54, -44, 58); c.quadraticCurveTo(-34, 44, -14, 44); c.quadraticCurveTo(0, 50, 14, 44); c.quadraticCurveTo(34, 44, 44, 58); c.quadraticCurveTo(74, 54, 94, 18); c.lineTo(96, 118); c.lineTo(-96, 118); c.closePath(); c.moveTo(-23, 62); c.quadraticCurveTo(0, 88, 30, 60); c.quadraticCurveTo(4, 48, -23, 62); c.closePath(); c.fill('evenodd'); c.restore(); };
  const upLocks = (S, n, a0, a1, el, H, w, fx = 0, fz = 0) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), a = a0 + (a1 - a0) * u, p = C.onHead(a, el, 99), h = H * (.86 + .14 * Math.sin(i * 2.4)), o = v3(p.x * .22 + fx, h, p.z * .12 + fz); S.lock([p, p.clone().addScaledVector(o, .45).add(v3(0, 4, 5)), p.clone().addScaledVector(o, .85), p.clone().add(o).add(v3(fx * .8, -4, fz * .6))], w, 9, v3(0, 20, 0), { root: .85 }); } };
  const band = (g, col, y = 34, r = 103, k = 1.7) => { const t = C.torus(r, 6.5, typeof col === 'string' ? C.cm(col, { rim: .2 }) : col, 0, y, 0, 3); t.scale.z = k; t.rotation.x = Math.PI / 2 - .3; g.add(t); };
  const goatee = (g, z, col, len, w = 7, wild = 0) => { const n = wild ? 7 : 5; for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; g.add(z.lock([[k * 6, -92, 77 - Math.abs(k) * 2], [k * (7 + wild * 3), -92 - len * .5, 82], [k * (3 + wild * 5), -92 - len + Math.abs(k) * (wild ? 9 : 8), 74]], w, 5, z.hair(col), { root: .9, ink: 2.6 })); } };
  const stache = (g, z, col, L, w = 6) => LR.forEach(s => g.add(z.lock([[s * 2, -43, 98], [s * L * .45, -44, 97], [s * L * .85, -56, 88], [s * L, -70, 80]], w, 5, z.hair(col), { n: 14, root: .9, ink: 2.4 })));
  const jawBeard = (g, z, col, len, w) => { for (let i = -4; i <= 4; i++) { const a = i / 4 * 1.25, x = Math.sin(a) * 86, Zz = Math.cos(a) * 80, y = -82 + Math.abs(i) * 13; g.add(z.lock([[x * .96, y, Zz - 5], [x * 1.04, y - len * .5, Zz + 5], [x * 1.0, y - len + Math.abs(i) * len * .1, Zz + 1]], w, 7, z.hair(col), { root: .9, ink: 2.6 })); } };

  const L = {
    // 張角：披頭散髮＋大鬍子 → 黃巾半束髮＋短山羊鬍
    zhangjiao: { title: '黃巾半束髮', cape: '#ffd166', color: '#4b3a34', skin: '#eac49a', iris: '#b8781c', head: { jaw: .42, cheek: .6, chin: 1 }, eye: [23, 14, 11, 4], ir: 10,
      before(a) { crown(a, 7, 112, 38, 'feather', -160, -20, .35); sides(a, [[116, -22, 34, -48], [128, 34, 34, -62], [132, 90, 32, -72], [122, 142, 28, -80]], 'feather'); fringe(a, [[-50, -74, 28, 112], [0, -84, 28, 98], [48, -74, 28, 66]], 'feather'); a(0, -160, 32, 'feather', 0, -1.2); },
      after(S, g, h) { g.add(C.cap(h, 1.34, -.45)); slick(S, 20, 9); backNeat(S, -.55, 26); LR.forEach(s => { C.flow(S, s * 1.22, .66, -.42, 12, { tip: v3(s * 2, -30, 10), lift: 7 }); C.flow(S, s * 1.5, .6, -.5, 16, { tip: v3(s * 4, -28, 0) }); }); const t = new C.T.Group(); t.position.set(0, 106, -18); const Q = new C.Sweep(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; Q.lock([v3(0, 0, 0), v3(Math.cos(q) * 22, 18, Math.sin(q) * 20), v3(Math.cos(q) * 24, 38, Math.sin(q) * 22), v3(0, 52, 0)], 15, 9, v3(0, 24, 0)); } t.add(C.mesh(Q.geo(), h), C.mesh(new C.T.CylinderGeometry(19, 23, 18, 22), C.cm('#ffc51f'), 0, 2, 0)); g.add(t); },
      beard(g, z, n) { stache(g, z, '#4b3a34', n ? 34 : 46, n ? 5 : 8); goatee(g, z, '#4b3a34', n ? 36 : 88, n ? 6 : 10, n ? 0 : 1); }, hat(g) { band(g, '#ffc51f', 38, 106); } },
    // 華雄：往後炸開的長鬃髮 → 俐落背頭＋修齊的短鬍
    huaxiong: { title: '俐落背頭', cape: '#ff8787', color: '#5b2a20', skin: '#d99a68', iris: '#7a3b1e', head: { jaw: .02, cheek: 1, chin: 1, wx: 1.03 }, eye: [22, 13, 10, 5], ir: 9, brows: BROW.thick, nw: 11,
      paint(c, H) { H.line([-60, -34, -47, 2, -45, 34], 4.5, '#a8503a'); },
      before(a) { crown(a, 9, 114, 38, 'flame', -190, 10); crown(a, 6, 160, 34, 'flame', -160, -20); sides(a, [[124, 62, 32, -40], [112, 112, 28, -62]], 'flame'); fringe(a, [[-44, -80, 27, 232], [0, -88, 27, 270], [44, -80, 27, -52]], 'flame'); },
      after(S, g, h) { g.add(C.cap(h, 1.26, -.48)); slick(S, 22, 20); backNeat(S); },
      trim: .8, beard(g, z, n) { if (!n) jawBeard(g, z, '#5b2a20', 54, 16); } },
    // 呂布：狂亂長髮＋雉雞翎 → 瀏海高馬尾＋金冠
    lubu: { title: '金冠高馬尾', cape: '#495057', color: '#33264f', skin: '#f3c9a6', iris: '#c5283d', head: { jaw: .5, cheek: .3, chin: 1.3 }, eye: [26, 16, 11, 9], ir: 11, brows: BROW.sword,
      paint(c, H) { LR.forEach(s => H.rg(s * 42, 0, 28, 'rgba(150,20,50,1)', .35, .6)); },
      before(a) { crown(a, 7, 116, 40, 'flame', -165, -15); crown(a, 4, 166, 36, 'flame', -130, -50); sides(a, [[128, -2, 36, -12], [140, 54, 36, -34], [140, 112, 32, -56]], 'flame'); fringe(a, [[-52, -72, 28, 128], [-8, -84, 28, 112], [44, -78, 28, 44]], 'flame'); },
      after(S, g, h) { g.add(C.cap(h, 1.36, -.46)); part(S, 1, [[-.1, -.62, .12], [-.12, -.92, -.04], [-.14, -1.18, -.2]], 20, 14); part(S, 1, [[-.06, -.22, .3], [.0, .28, .24], [.06, .62, .08], [.1, .95, -.06], [.12, 1.2, -.24]], 20, 14); LR.forEach(s => C.flow(S, s * 1.46, .7, -.45, 16, { tip: v3(s * 5, -40, 2), lift: 7 })); backNeat(S, -.55, 27); const t = new C.T.Group(); t.position.set(0, 106, -40); const Q = new C.Sweep(); for (let i = 0; i < 9; i++) { const q = (i - 4) * .16; Q.lock([v3(0, 0, 0), v3(30 + q * 24, 38, -10 + q * 30), v3(88 + q * 22, 26, -14 + q * 40), v3(126 + q * 26, -50, -8 + q * 40), v3(118 + q * 44, -150 - i % 3 * 14, q * 40)], 19, 11, v3(40, -40, -10)); } t.add(C.mesh(Q.geo(), h)); g.add(t); },
      hat(g, z, n) { const G = z.GOLD(); LR.forEach(s => g.add(z.lock([[s * 26, 118, -34], [s * 58, 196, -48], [s * 112, 236, -44], [s * 158, 214, -30]], 10, 4, z.stripe('#c5183d', '#ffd35a'), { n: 18, root: .5, ink: 3 }))); if (n) { const c = new C.T.Group(); c.position.set(0, 104, -26); c.add(z.mesh(new C.T.CylinderGeometry(26, 30, 24, 26), G, 0, 6, 0), z.plate([[-26, -8], [-30, 20], [-12, 14], [0, 40], [12, 14], [30, 20], [26, -8]], 7, G, 3), z.oval(6, 8, 5, z.cm('#e8392f', { spec: .8 }), 0, 8, 34, 2)); c.children[1].position.set(0, 0, 28); g.add(c); } } },
    // 袁術：蓬到不行的大捲髮 → 紳士旁分油頭＋小鬍子
    yuanshu: { title: '紳士油頭', cape: '#ffa94d', color: '#8a4f1e', skin: '#f3cda4', iris: '#6b3a12', head: { jaw: .08, cheek: 2, chin: .5, wx: 1.05 }, eye: [21, 14, 11, 1], ir: 10, brows: BROW.soft,
      before(a) { crown(a, 9, 114, 40, 'wave', -185, 5); crown(a, 7, 168, 38, 'wave', -160, -20); sides(a, [[122, 62, 32, -20]], 'wave'); fringe(a, [[-52, -72, 28, 200], [0, -84, 28, 250], [50, -72, 28, -20]], 'wave'); },
      after(S, g, h) { g.add(C.cap(h, 1.3, -.46)); slick(S, 20, 9); for (let i = 0; i < 7; i++) C.flow(S, -.5 + i * .16, .78 - i * .02, 1.12 - i * .07, 21, { sweep: .75, lift: 24 - i * 1.6, root: .5, tip: v3(16, -12, -16) }); backNeat(S); },
      beard(g, z, n) { LR.forEach(s => g.add(z.lock(n ? [[s * 3, -45, 99], [s * 22, -50, 99], [s * 38, -46, 92], [s * 42, -36, 90]] : [[s * 3, -45, 99], [s * 28, -56, 98], [s * 54, -62, 86], [s * 70, -84, 74]], n ? 5 : 8, 5, z.hair('#6b3a14'), { n: 14, root: .9, ink: 2.4 }))); if (!n) goatee(g, z, '#6b3a14', 40, 8, 1); } },
    // 陳宮：沒整理的長直髮 → 知性中分短髮＋眼鏡
    chengong: { title: '知性中分', cape: '#a5b4d0', color: '#2c3f5c', skin: '#e9d3bc', iris: '#5d7391', head: { jaw: .54, cheek: 0, chin: 1.1, wx: .97 }, eye: [21, 13, 11, 1], ir: 10, brows: BROW.soft,
      before(a) { crown(a, 6, 106, 38, 'feather', -155, -25, .5); sides(a, [[106, -30, 34, -66], [114, 24, 34, -78], [118, 78, 32, -82], [116, 130, 30, -86]], 'feather'); fringe(a, [[-62, -56, 29, 100], [-30, -72, 28, 96], [4, -78, 28, 88], [40, -68, 28, 80]], 'feather'); },
      after(S, g, h) { g.add(C.cap(h, 1.36, -.46)); LR.forEach(s => part(S, s, [[.02, .42, .42], [.03, .72, .26], [.04, .98, .06], [.05, 1.2, -.14]], 21, 15)); LR.forEach(s => C.flow(S, s * 1.46, .7, -.36, 17, { tip: v3(s * 3, -10, 3), lift: 8 })); backNeat(S, -.55, 26); },
      hat(g, z) { LR.forEach(s => { const r = z.torus(26, 3, '#20283a', s * 37, -8, 107, 2); r.scale.y = .86; g.add(r, z.limb(z.V(s * 63, -4, 104), z.V(s * 92, 0, 20), 2.6, '#20283a')); }); g.add(z.limb(z.V(-11, -4, 110), z.V(11, -4, 110), 3, '#20283a')); } },
    // 袁紹：過長的金色大波浪 → 貴公子側分短髮
    yuanshao: { title: '貴公子短髮', cape: '#ffd43b', color: '#d9a520', skin: '#ffe0c4', iris: '#2a8fd8', brow: '#8a6410', head: { jaw: .42, cheek: .4, chin: 1 }, eye: [22, 20, 14, 5], ir: 13, lashes: 1, brows: BROW.soft,
      before(a) { crown(a, 7, 112, 40, 'wave', -165, -15); a(-30, -168, 36, 'wave', 0, -2); a(34, -170, 36, 'wave', 0, -1.1); sides(a, [[122, 0, 36, -40], [132, 54, 36, -55], [132, 108, 34, -65], [122, 156, 28, -75]], 'wave'); fringe(a, [[-54, -72, 28, 160], [-4, -86, 28, 220], [48, -74, 28, 10]], 'wave'); },
      after(S, g, h) { g.add(C.cap(h, 1.34, -.45)); part(S, 1, [[-.42, -.78, .34], [-.44, -1.02, .12], [-.46, -1.24, -.1]], 20, 13); part(S, 1, [[-.4, .02, .46], [-.38, .36, .36], [-.36, .7, .22], [-.34, 1, .04], [-.32, 1.24, -.14]], 23, 20); LR.forEach(s => C.flow(S, s * 1.5, .7, -.38, 17, { tip: v3(s * 12, -10, 2), lift: 9 })); backNeat(S, -.6, 27); },
      hat(g, z) { LR.forEach(s => g.add(z.ball(6, z.GOLD(), s * 100, -44, 4, 2), z.oval(5, 8, 4, '#2a6fe8', s * 100, -58, 4, 2))); } },
    // 曹仁：又厚又重的安全帽頭 → 清爽平頭
    caoren: { title: '清爽平頭', cape: '#74c0fc', color: '#2b3a44', skin: '#cf9a70', iris: '#3a6f8f', head: { jaw: -.02, cheek: .8, chin: .9, wx: 1.04 }, eye: [21, 12, 9, 2], ir: 9, brows: BROW.thick, nw: 11,
      paint(c, H) { H.line([50, 22, 60, 36, 74, 46], 4, '#a8604a'); },
      before(a) { crown(a, 9, 112, 40, 'puff', -190, 10); crown(a, 5, 150, 36, 'puff', -145, -35); sides(a, [[118, 60, 32, -50]], 'puff'); fringe(a, [[-64, -62, 28, 100], [-22, -74, 28, 95], [22, -74, 28, 85], [64, -62, 28, 80]], 'puff'); },
      after(S, g, h) { g.add(C.cap(h, 1.3, -.44, 101)); slick(S, 18, 4); upLocks(S, 9, -.72, .72, .74, 32, 17, 0, -4); upLocks(S, 9, -.95, .95, .95, 22, 18, 0, -8); upLocks(S, 7, -1.2, 1.2, 1.2, 12, 20, 0, -8); backNeat(S, -.42, 24); },
      trim: .3, beard(g, z, n) { if (!n) jawBeard(g, z, '#2b3a44', 30, 17); } },
    // 夏侯恩：睡醒沒整理的鳥窩頭 → 蓬鬆韓系短髮
    xiahouen: { title: '蓬鬆韓系短髮', cape: '#8ce99a', color: '#6b4a2e', skin: '#ffd8b0', iris: '#3f8f5a', head: { jaw: .4, cheek: .7, chin: .6 }, eye: [21, 22, 15, 1], ir: 13, brows: BROW.soft, smile: 1,
      before(a) { [[-118, -26, 200], [-104, -84, 235], [-52, -120, 220], [0, -128, 290], [56, -118, 320], [104, -80, 290], [118, -22, -10], [-116, 34, 150], [118, 36, 40]].forEach(([x, y, d], i) => a(x, y, 38, i % 2 ? 'flame' : 'feather', 0, d * RAD)); a(-36, -176, 32, 'feather', 0, 240 * RAD); a(40, -172, 34, 'flame', 0, 300 * RAD); fringe(a, [[-52, -70, 28, 130], [-4, -82, 28, 60], [46, -72, 28, 100]], 'feather'); },
      after(S, g, h) { g.add(C.cap(h, 1.38, -.46)); part(S, -1, [[-.5, -.86, .3], [-.5, -1.1, .02], [-.5, -1.3, -.2]], 20, 15); part(S, -1, [[-.45, -.3, .42], [-.4, -.02, .32], [-.36, .3, .38], [-.3, .62, .24], [-.26, .95, .1], [-.2, 1.24, -.16]], 23, 22); burns(S, -.25, 15); backNeat(S, -.55, 27); } },
    // 蔡瑁：被海風吹亂的長捲髮 → 帥氣狼尾＋細鬍
    caimao: { title: '帥氣狼尾', cape: '#66d9e8', color: '#1f4a66', skin: '#e8b98c', iris: '#2f7f9e', head: { jaw: .44, cheek: .3, chin: 1.1, wx: .98 }, eye: [23, 12, 11, 4], ir: 10, brows: BROW.sword,
      before(a) { for (let i = 0; i < 9; i++) { const t = (-195 + i * 26) * RAD; a(Math.cos(t) * 116, Math.sin(t) * 114 - 4, 38, 'wave', 0, t + .7); } for (let i = 0; i < 5; i++) { const t = (-120 + i * 27) * RAD; a(Math.cos(t) * 166, Math.sin(t) * 158, 36, 'wave', 0, t + .8); } sides(a, [[126, 66, 32, -35], [120, 118, 28, -60]], 'wave'); fringe(a, [[-50, -72, 28, 170], [0, -84, 28, 330], [48, -74, 28, 10]], 'wave'); },
      after(S, g, h) { g.add(C.cap(h, 1.34, -.46)); part(S, -1, [[-.36, -.7, .36], [-.38, -.98, .12], [-.4, -1.22, -.12]], 20, 14); part(S, -1, [[-.32, .1, .5], [-.3, .46, .36], [-.28, .8, .14], [-.26, 1.1, -.08]], 22, 19); LR.forEach(s => { C.flow(S, s * 1.5, .7, -.44, 17, { tip: v3(s * 16, -34, 2), lift: 8 }); C.flow(S, s * 1.75, .6, -.55, 20, { tip: v3(s * 30, -46, -6), lift: 8 }); }); row(S, 1.95, 4.33, 9, .85, -.6, 25, { tip: v3(0, -50, -6), lift: 9 }); },
      beard(g, z, n) { stache(g, z, '#1f4a66', n ? 34 : 56, n ? 4.5 : 7); goatee(g, z, '#1f4a66', n ? 26 : 66, n ? 5 : 8, n ? 0 : 1); } },
    // 馬超：銀色長髮獅子頭 → 銀白層次短髮＋額飾
    machao: { title: '銀白層次短髮', cape: '#dee2e6', color: '#cfd8e4', skin: '#f6cfaa', iris: '#2f7fc4', brow: '#6b7a8c', head: { jaw: .5, cheek: .3, chin: 1.1 }, eye: [24, 19, 13, 6], ir: 12.5, brows: BROW.sword,
      paint(c, H) { H.line([44, 38, 56, 45, 70, 46], 3.6, '#c9785a'); },
      before(a) { crown(a, 11, 118, 40, 'feather', -205, 25); crown(a, 4, 160, 36, 'feather', -130, -50); sides(a, [[128, 92, 32, -55], [116, 138, 28, -72]], 'feather'); fringe(a, [[-50, -72, 28, 120], [0, -86, 28, 100], [48, -74, 28, 60]], 'feather'); },
      after(S, g, h) { g.add(C.cap(h, 1.36, -.46)); [[-.75, -.98, .0], [-.5, -.66, .18], [-.26, -.34, .3], [0, .1, .34], [.28, .46, .22], [.55, .82, .06]].forEach(([p, q, e], i) => C.flow(S, p, 1.2, e, 20, { sweep: q - p, lift: 15, tip: v3(q * 18, -14, 6) })); LR.forEach(s => { C.flow(S, s * 1.22, .7, -.3, 15, { tip: v3(s * 12, -20, 8), lift: 9 }); C.flow(S, s * 1.52, .7, -.4, 18, { tip: v3(s * 26, -14, 0), lift: 10 }); }); row(S, 1.8, 4.48, 10, .85, -.55, 25, i => ({ tip: v3(Math.sin(1.8 + i * .3) * 20, -16 - i % 2 * 12, -6), lift: 11 })); },
      hat(g, z) { const st = z.STEEL(); LR.forEach(s => g.add(z.lock([[s * 90, 34, 46], [s * 52, 46, 86], [0, 42, 101]], 7, 5, st, { root: 1, ink: 2.6 }))); const p = z.plate([[-13, 0], [0, 22], [13, 0], [0, -15]], 6, st, 3); p.position.set(0, 42, 104); g.add(p, z.oval(5, 7, 5, '#2f7fe8', 0, 44, 110, 2)); } },
    // 夏侯淵：往後飛的長髮 → 側邊剃短的飛機頭
    xiahouyuan: { title: '帥氣飛機頭', cape: '#91a7ff', color: '#4a3324', skin: '#dda26c', iris: '#c98a1c', head: { jaw: .28, cheek: .5, chin: 1 }, eye: [23, 15, 11, 7], ir: 10.5, brows: BROW.sword,
      before(a) { [[-58, -112, 232], [0, -122, 262], [58, -112, 308]].forEach(([x, y, d]) => a(x, y, 40, 'feather', 0, d * RAD)); sides(a, [[106, -68, 36, 34], [120, -14, 34, 14], [126, 42, 32, -8], [122, 94, 28, -32]], 'feather'); a(-30, -176, 34, 'feather', 0, 240 * RAD); a(36, -174, 34, 'feather', 0, 300 * RAD); fringe(a, [[-46, -76, 28, 215], [0, -86, 28, 270], [46, -76, 28, -35]], 'feather'); },
      after(S, g, h) { g.add(C.cap(h, 1.22, -.5, 101)); upLocks(S, 7, -.62, .62, .72, 52, 21, 0, -16); upLocks(S, 7, -.75, .75, 1.0, 40, 21, 0, -26); upLocks(S, 6, -.9, .9, 1.25, 24, 20, 0, -30); slick(S, 17, 3); backNeat(S, -.45, 22); },
      beard(g, z, n) { if (!n) { stache(g, z, '#4a3324', 48, 8); jawBeard(g, z, '#4a3324', 30, 13); } else goatee(g, z, '#4a3324', 18, 5); }, hat(g, z) { const e = new C.T.Group(); e.add(z.torus(9, 2.6, z.GOLD(), 0, 0, 0, 2)); e.position.set(-101, -44, 4); g.add(e); } },
    // 司馬懿：陰沉的雜亂長髮 → 冷酷側分長直髮
    simayi: { title: '冷酷長直髮', cape: '#5f4b8b', color: '#3b2a63', skin: '#ead9dc', iris: '#8a4fd0', brow: '#2a1d48', head: { jaw: .6, cheek: .2, chin: 1.3, wx: .96 }, eye: [26, 12, 9, 8], ir: 10, brows: BROW.sword,
      before(a) { crown(a, 6, 108, 38, 'feather', -158, -22, .4); sides(a, [[112, -22, 34, -56], [126, 32, 35, -66], [134, 88, 34, -74], [132, 142, 30, -80]], 'flame'); fringe(a, [[-66, -48, 30, 104], [-38, -66, 30, 98], [-4, -80, 28, 70], [42, -72, 28, 50]], 'feather'); a(-20, -160, 32, 'flame', 0, -1.9); a(34, -156, 32, 'flame', 0, -1.1); },
      after(S, g, h) { g.add(C.cap(h, 1.36, -.46)); part(S, 1, [[.34, -.1, .34], [.32, -.4, .14], [.3, -.7, -.06], [.28, -1.0, -.24]], 22, 18); part(S, 1, [[.34, .62, .3], [.36, .9, .08], [.38, 1.16, -.14]], 19, 13); LR.forEach(s => { C.flow(S, s * 1.3, .7, -.5, 13, { tip: v3(s * 2, -74, 14), lift: 7 }); C.flow(S, s * 1.52, .7, -.5, 18, { tip: v3(s * 5, -84, 2), lift: 7 }); }); for (let i = 0; i < 11; i++) { const q = 1.75 + i * .278, e = C.onHead(q, -.4, 102); S.lock([C.onHead(q, .85), C.onHead(q, .2, 107), e, e.clone().add(v3(e.x * .1, -70, e.z * .1)), e.clone().add(v3(e.x * .12, -128 - i % 3 * 8, -4))], 27, 10); } },
      beard(g, z, n) { goatee(g, z, '#2a1d48', n ? 24 : 70, n ? 4.5 : 7, n ? 0 : 1); if (!n) stache(g, z, '#2a1d48', 58, 5); } },
    /* ---- 第 13～20 關。設計圖在 design/bosses-new.png ---- */
    dongzhuo: { title: '霸氣油背頭', cape: '#c0392b', color: '#4a1f1c', skin: '#e3a878', iris: '#a8321e', head: { jaw: -.12, cheek: 2.4, chin: .4, wx: 1.1 }, eye: [21, 11, 9, 4], ir: 9, brows: BROW.thick, nw: 13,
      before(a) { crown(a, 9, 118, 42, 'wave', -190, 10); crown(a, 5, 168, 38, 'puff', -145, -35); sides(a, [[126, 62, 34, -40]], 'wave'); fringe(a, [[-50, -74, 28, 200], [0, -84, 28, 250], [50, -74, 28, -20]], 'wave'); },
      after(S, g, h) { g.add(C.cap(h, 1.16, -.46)); slick(S, 18, 12); for (let i = 0; i < 9; i++) { const k = (i - 4) / 4; C.flow(S, k * .72, .86 - .16 * k * k, 1.2, 21, { sweep: k * .5, lift: 40 - 20 * k * k, root: .5, tip: v3(k * 14, -8, -34) }); } backNeat(S); }, trim: .85,
      beard(g, z, n) { if (!n) { jawBeard(g, z, '#4a1f1c', 66, 19); stache(g, z, '#4a1f1c', 58, 9); } else stache(g, z, '#4a1f1c', 40, 7); }, hat(g, z) { LR.forEach(s => { const e = z.torus(12, 3.4, z.GOLD(), s * 108, -52, 2, 2); g.add(e); }); } },
    dianwei: { title: '狂野刺蝟短髮', cape: '#6c757d', color: '#7a2f1f', skin: '#b97a4e', iris: '#d08a1c', head: { jaw: .02, cheek: .9, chin: 1.1, wx: 1.05 }, eye: [22, 13, 9, 7], ir: 9, brows: BROW.thick, nw: 12,
      paint(c, H) { H.line([-70, 6, -56, 20, -40, 26], 4.5, '#8a4632'); H.line([48, -40, 40, -14], 4, '#8a4632'); },
      before(a) { crown(a, 9, 116, 40, 'flame', -190, 10, .15); crown(a, 6, 166, 38, 'flame', -150, -30, .1); sides(a, [[122, 64, 30, -30]], 'flame'); fringe(a, [[-46, -80, 27, 235], [0, -88, 27, 270], [46, -80, 27, -55]], 'flame'); },
      after(S, g, h) { g.add(C.cap(h, 1.18, -.46, 100)); [[.62, 1.25, 9, 40], [.85, 1.2, 8, 58], [1.1, 1.3, 6, 70], [1.32, 2.4, 5, 74]].forEach(([el, A, n, H], j) => { for (let i = 0; i < n; i++) { const a = -A + 2 * A * i / (n - 1) + (j % 2 ? .1 : 0), p = C.onHead(a, el, 97), h = H * (i % 2 ? .82 : 1.08), d = v3(p.x * .75, h, p.z * .3); S.lock([p, p.clone().addScaledVector(d, .4), p.clone().addScaledVector(d, .75).add(v3(p.x * .06, 0, 0)), p.clone().add(d).add(v3(p.x * .22, 4, 0))], 24, 14, v3(0, -40, 0), { root: .9 }); } }); slick(S, 15, 2); backNeat(S, -.45, 21); }, trim: .5,
      beard(g, z, n) { if (!n) jawBeard(g, z, '#7a2f1f', 46, 16); }, hat(g) { band(g, "#343a40", 38, 106); } },
    pangde: { title: '俐落兩分區', cape: '#f1f3f5', color: '#50606e', skin: '#e6b88c', iris: '#4a7a96', head: { jaw: .34, cheek: .4, chin: 1.2 }, eye: [22, 13, 10, 5], ir: 10, brows: BROW.sword,
      before(a) { crown(a, 7, 108, 38, 'feather', -160, -20, .5); sides(a, [[112, -26, 35, -64], [120, 32, 35, -76], [122, 90, 33, -82], [118, 146, 28, -86]], 'feather'); fringe(a, [[-60, -58, 29, 100], [-22, -74, 28, 94], [18, -76, 28, 86], [56, -60, 28, 80]], 'feather'); },
      after(S, g, h) { g.add(C.cap(h, 1.24, -.48, 100)); part(S, -1, [[-.44, -.8, .5], [-.44, -1.08, .34]], 22, 17); part(S, -1, [[-.4, -.04, .5], [-.36, .34, .46], [-.32, .7, .4], [-.28, 1.04, .32]], 24, 25); slick(S, 14, 2); backNeat(S, -.45, 22); }, trim: .35,
      beard(g, z, n) { if (!n) { jawBeard(g, z, '#50606e', 40, 14); stache(g, z, '#50606e', 46, 7); } }, hat(g, z, n) { if (!n) band(g, '#ffffff', 36, 106); } },
    luxun: { title: '書生微捲髮', cape: '#ff922b', color: '#c2542e', skin: '#ffdfc2', iris: '#3a9a6a', brow: '#8a3a1e', head: { jaw: .48, cheek: .3, chin: .8 }, eye: [23, 20, 14, 3], ir: 13, brows: BROW.soft, smile: 1,
      before(a) { crown(a, 9, 114, 40, 'flame', -185, 5, .25); crown(a, 5, 164, 40, 'flame', -140, -40, .1); a(0, -214, 36, 'flame', 0, -1.57); sides(a, [[122, 66, 31, -48]], 'flame'); fringe(a, [[-52, -72, 28, 128], [-4, -84, 28, 70], [46, -74, 28, 54]], 'flame'); },
      after(S, g, h) { g.add(C.cap(h, 1.38, -.46)); part(S, 1, [[-.3, -.66, .3], [-.32, -.96, .1], [-.34, -1.22, -.12]], 21, 20); [[-.24, -.02, .3], [-.18, .3, .22], [-.1, .62, .26], [0, .94, .08], [.06, 1.22, -.14]].forEach(([p, q, e], i) => C.flow(S, p, 1.22, e, 22, { sweep: q - p, lift: 24, tip: v3(i % 2 ? -14 : 16, -6, 12) })); LR.forEach(s => C.flow(S, s * 1.5, .7, -.36, 17, { tip: v3(s * 18, -8, 4), lift: 11 })); row(S, 1.8, 4.48, 10, .85, -.5, 25, i => ({ tip: v3(i % 2 ? 14 : -14, -8, -6), lift: 12 })); } },
    menghuo: { title: '南蠻編髮', cape: '#51cf66', color: '#5a2f16', skin: '#a9683e', iris: '#d8a01c', head: { jaw: -.02, cheek: 1.4, chin: .8, wx: 1.07 }, eye: [23, 15, 11, 3], ir: 10.5, brows: BROW.thick, nw: 13, smile: 1,
      paint(c, H) { LR.forEach(s => { H.line([s * 44, 34, s * 60, 32, s * 78, 24], 6, '#ffd43b'); H.line([s * 46, 48, s * 60, 47, s * 74, 40], 6, '#e8392f'); }); },
      before(a) { crown(a, 11, 122, 42, 'puff', -205, 25); crown(a, 8, 178, 44, 'puff', -165, -15); sides(a, [[118, 96, 32, -50]], 'puff'); fringe(a, [[-60, -68, 29, 100], [-20, -80, 29, 95], [20, -80, 29, 85], [60, -68, 29, 80]], 'puff'); },
      after(S, g, h) { g.add(C.cap(h, 1.24, -.46, 100)); for (let i = 0; i < 11; i++) { const k = i / 10 * 2 - 1; C.flow(S, k * 1.5, .72 - .46 * k * k, 1.4 - .5 * k * k, 13, { sweep: k * .5, lift: 13, root: .8, tip: v3(0, 0, -24) }); } backNeat(S, -.4, 18); LR.forEach(s => { for (let j = 0; j < 5; j++) g.add(C.mesh(new C.T.SphereGeometry(11 - j * .8, 16, 12), j === 3 ? C.cm('#ffc51f') : h, s * (99 + j * 2), -34 - j * 17, 22)); }); }, trim: .4,
      beard(g, z, n) { if (!n) jawBeard(g, z, '#5a2f16', 48, 18); }, hat(g, z, n) { band(g, '#c5283d', 38, 107); [-2, -1, 0, 1, 2].forEach(i => g.add(z.lock([[i * 17, 62 - Math.abs(i) * 3, 88], [i * 26, 104, 92], [i * 36, 148 - Math.abs(i) * 12, 74]], 13, 4, z.hair(['#e8392f', '#ffc51f', '#2f9e6a', '#ffc51f', '#e8392f'][i + 2]), { n: 12, root: .4, ink: 3 }))); } },
    zhanghe: { title: '優雅側捲髮', cape: '#e599f7', color: '#7d3a68', skin: '#fbdcc8', iris: '#8a5ad0', brow: '#5a2a4c', head: { jaw: .56, cheek: 0, chin: 1.1, wx: .96 }, eye: [25, 16, 12, 8], ir: 11.5, lashes: 1, brows: BROW.sword,
      before(a) { crown(a, 7, 114, 40, 'wave', -165, -15); crown(a, 4, 168, 37, 'wave', -130, -50); sides(a, [[124, 2, 36, -40], [134, 58, 36, -55], [136, 114, 34, -65], [126, 166, 28, -78]], 'wave'); fringe(a, [[-56, -70, 28, 160], [-6, -86, 28, 210], [46, -76, 28, 20]], 'wave'); },
      after(S, g, h) { g.add(C.cap(h, 1.36, -.46)); part(S, -1, [[-.4, -.72, .3], [-.42, -1.0, .06], [-.44, -1.24, -.16]], 20, 13); part(S, -1, [[-.38, .06, .36], [-.34, .42, .2], [-.3, .78, -.02], [-.26, 1.1, -.22]], 23, 20); C.flow(S, 1.46, .7, -.4, 14, { tip: v3(4, -20, 2), lift: 7 }); backNeat(S, -.55, 26); for (let i = 0; i < 5; i++) { const x = -88 - i * 5, z = 34 - i * 17; S.lock([v3(x + 4, 10, z), v3(x - 14, -40, z + 6), v3(x + 2, -88, z + 16), v3(x - 14, -128, z + 12), v3(x + 8, -156, z + 18)], 22, 11, v3(40, -40, -30)); } },
      hat(g, z, n) { if (n) { const r = z.oval(8, 10, 6, '#b04ad0', 98, 16, 26, 2); g.add(r, z.torus(11, 2.6, z.GOLD(), 98, 16, 24, 2)); } } },
    jiangwei: { title: '清爽高束髮', cape: '#38d9a9', color: '#24564c', skin: '#f6cfa8', iris: '#2f9a7a', head: { jaw: .46, cheek: .4, chin: .9 }, eye: [23, 18, 13, 5], ir: 12, brows: BROW.sword,
      before(a) { crown(a, 9, 114, 39, 'feather', -190, 10); [[-60, -166, 236], [0, -178, 275], [60, -166, 305]].forEach(([x, y, d]) => a(x, y, 37, 'feather', 0, d * RAD)); sides(a, [[124, 60, 33, -50], [122, 114, 29, -68]], 'feather'); fringe(a, [[-52, -72, 28, 122], [-4, -84, 28, 100], [46, -74, 28, 58]], 'feather'); },
      after(S, g, h) { g.add(C.cap(h, 1.34, -.45)); slick(S, 19, 9); C.flow(S, -.12, 1.0, .3, 13, { sweep: -.3, lift: 16, tip: v3(-14, -10, 8) }); C.flow(S, .06, 1.0, .22, 13, { sweep: .34, lift: 16, tip: v3(14, -12, 8) }); LR.forEach(s => C.flow(S, s * 1.24, .7, -.36, 11, { tip: v3(s * 4, -26, 10), lift: 8 })); backNeat(S, -.55, 24); const t = new C.T.Group(); t.position.set(0, 108, -22); const Q = new C.Sweep(); for (let i = 0; i < 9; i++) { const q = (i - 4) * .2; Q.lock([v3(0, 0, 0), v3(q * 22, 44, -6), v3(q * 62, 74 - Math.abs(q) * 14, -30), v3(q * 92, 46 - i % 2 * 12, -62)], 17, 10, v3(0, 20, 20)); } t.add(C.mesh(Q.geo(), h), C.mesh(new C.T.CylinderGeometry(17, 21, 20, 22), C.cm('#7fe0c0', { spec: .6 }), 0, 6, 0)); g.add(t); } },
    zuoci: { title: '仙風銀長髮', cape: '#ced4da', color: '#e4e6ee', skin: '#f0d6c0', iris: '#3fb8a0', brow: '#c3c8d6', head: { jaw: .5, cheek: 0, chin: 1.3, wx: .96 }, eye: [24, 12, 10, 7], ir: 10, brows: BROW.sword,
      paint(c, H) { c.save(); c.fillStyle = '#2fa88a'; c.beginPath(); c.ellipse(0, -52, 5, 10, 0, 0, 7); c.fill(); c.restore(); },
      before(a) { crown(a, 9, 116, 40, 'feather', -190, 10); crown(a, 5, 168, 38, 'flame', -140, -40, .3); sides(a, [[130, 62, 36, -55], [140, 120, 34, -66], [132, 172, 29, -78]], 'flame'); fringe(a, [[-54, -72, 28, 118], [-6, -86, 28, 95], [46, -76, 28, 62]], 'feather'); },
      after(S, g, h) { g.add(C.cap(h, 1.36, -.46)); LR.forEach(s => part(S, s, [[.03, .5, .4], [.04, .82, .2], [.05, 1.1, -.04]], 21, 14)); LR.forEach(s => { C.flow(S, s * 1.3, .7, -.5, 12, { tip: v3(s * 3, -80, 14), lift: 7 }); C.flow(S, s * 1.52, .7, -.5, 18, { tip: v3(s * 6, -92, 2), lift: 7 }); }); for (let i = 0; i < 11; i++) { const q = 1.75 + i * .278, e = C.onHead(q, -.4, 102); S.lock([C.onHead(q, .85), C.onHead(q, .2, 107), e, e.clone().add(v3(e.x * .1, -76, e.z * .1)), e.clone().add(v3(e.x * .12, -140 - i % 3 * 8, -4))], 27, 10); } const t = new C.T.Group(); t.position.set(0, 112, -16); t.add(C.mesh(new C.T.SphereGeometry(25, 22, 16), h)); g.add(t); },
      beard(g, z, n) { stache(g, z, '#e4e6ee', n ? 40 : 76, n ? 5 : 8); goatee(g, z, '#e4e6ee', n ? 40 : 122, n ? 6 : 11, n ? 0 : 1); }, hat(g, z, n) { if (n) g.add(z.limb(z.V(-52, 122, -10), z.V(52, 112, -10), 4, '#3fb8a0'), z.ball(8, '#3fb8a0', 54, 112, -10, 2)); } }
  };
  Object.assign(L, BOSS_MORE({ LR, BROW, v3, crown, sides, fringe, row, backNeat, burns, part, slick, trim, upLocks, band, goatee, stache, jawBeard })); // 第 21～50 關 (bosses2.js)
  for (const k in L) { // 共用的五官設定
    const p = L[k]; p.head.jaw += .1; Object.assign(p, { colors: [p.color], brow: p.brow || p.color, brows: p.brows || BROW.sword, sclera: '#fffdf8', noBlush: 1, mouth: () => false }); const own = p.paint;
    p.paint = (c, H, e, done) => {
      H.line([-8, 35, -4, 41, 2, 38], 2.6, H.dk); H.line([5, -6, 11, 14, 8, 33], 2, H.dk); if (done && p.trim) trim(c, p.color, p.trim); if (own) own(c, H, done);
      if (!done) { LR.forEach(s => H.rg(s * 37, 27, 22, 'rgba(70,45,80,1)', .38, .45)); if (!p.lady) H.rg(0, 78, 58, 'rgba(60,45,60,1)', .3, .5); }   // 剪前：黑眼圈、鬍渣
    };
  }
  const make = Art.makeHair; Art.makeHair = function (style) {
    if (!style.startsWith('boss_') || !L[style.slice(5)]) return make.call(this, style); const H = [];
    L[style.slice(5)].before((x, y, r, kind, front = 0, a = null) => H.push({ x, y, r, kind, front: !!front, a: a ?? Math.atan2(y, x), alive: true, pop: 1 })); return H;
  };
  STAGES.concat(CHALLENGES).forEach(s => { const b = s.boss; if (!b) return; b.hair = 'boss_' + b.look; b.color = L[b.look].colors[0]; });
  const mk = Game.makeBoss; Game.makeBoss = function () { const q = mk.call(this), K = L[q.boss.look]; return Object.assign(q, { skin: K.skin, cape: K.cape, stache: null, face: 0, brow: 0, thick: 9 }); };

  /* 3D 零件。由 chars3d.js 傳入它的工具 */
  window.BossKit = Z0 => {
    const { K, T, V, UP, PI, mesh, Sweep, mat, cm, memo, tex, hairMat, hairTex } = Z0;
    const M = m => typeof m === 'string' ? cm(m) : m, pts = P => P.map(p => V(...p));
    const lock = (P, w, th, m, o = {}) => mesh(new Sweep().lock(pts(P), w, th, V(0, o.hy ?? P[0][1] - 10, o.hz ?? -40), { n: 12, seg: 12, ...o }).geo(), M(m), 0, 0, 0, o.ink ?? 3);
    const Z = { ...K, ...Z0, V, T, lock, hair: hairMat,
      stripe: (a, b) => memo('bstripe' + a, () => mat({ map: tex(64, 512, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; for (let i = 0; i < 9; i++) c.fillRect(0, i * 58 + 14, w, 15); c.fillStyle = INK; for (let i = 0; i < 9; i++) c.fillRect(0, i * 58 + 29, w, 5); }), rim: .2 }))
    };
    const G = { // 單位大小的髮束，+y 為生長方向
      wave: () => new Sweep().lock(pts([[0, -.95, 0], [.32, -.3, .05], [.36, .45, .1], [-.1, .98, .12], [-.72, .78, .14], [-.82, .22, .16], [-.42, .02, .18], [-.2, .34, .2]]), .5, .5, V(0, 0, -5), { n: 26, seg: 12, root: .95, min: .01 }),
      flame: () => new Sweep().lock(pts([[0, -.85, 0], [.2, -.2, .12], [-.06, .5, .12], [.12, 1.0, .06], [.46, 1.55, 0]]), .66, .5, V(0, 0, -5), { n: 14, seg: 12, root: .85, min: .01 }),
      feather: () => { const S = new Sweep(); S.lock(pts([[0, -1, 0], [.1, 0, .16], [.02, .9, .12], [-.12, 1.6, 0]]), .56, .26, V(0, 0, -5), { n: 14, seg: 12, root: .5, min: .01 }); S.lock(pts([[-.2, -.8, -.1], [-.42, -.1, .02], [-.46, .5, .02], [-.7, 1.0, -.05]]), .36, .2, V(0, 0, -5), { n: 10, seg: 10, root: .6, min: .01 }); return S; }
    };
    return {
      tuft(t, color) { // 回傳 null = 用一般髮束
        const k = t.kind; if (!G[k]) return null; const g = new T.Group(), r = t.r0, dir = V(Math.cos(t.a), -Math.sin(t.a), t.front ? .22 : 0).normalize(), m = hairMat(color);
        const one = (x, y, z, s, d = dir) => { const o = mesh(memo('b_' + k, () => G[k]().geo()), m, x, y, z); const f = r * s * (k === 'wave' ? 1.02 : .92); o.scale.set(f * (k === 'wave' && t.x > 0 ? -1 : 1), f, f); if (k === 'flame' && t.x < 0) o.scale.x *= -1; o.quaternion.setFromUnitVectors(UP, d); if (Math.abs(d.y + 1) < .02) o.quaternion.setFromAxisAngle(V(0, 0, 1), PI); return o; };
        g.add(one(0, 0, 0, 1)); if (!t.front) g.add(one(-t.x * .2, t.y * .16, -56, 1.02, V(dir.x, dir.y, -.35).normalize())); return g;
      },
      build(q, G0, head) { // 剪前 (cutB) 與剪後 (cutA) 的鬍子、配件、髮型都先做好，剪完時切換，才不會卡頓
        const L = q.boss && BOSS_LOOK[q.boss.look]; if (!L) return; C = Z0;
        G0.cuts = [0, 1].map(n => { const g = new T.Group(); if (n && q.fake) return g; if (L.beard) L.beard(g, Z, n); if (L.hat) L.hat(g, Z, n); if (n) { const h = hairMat(L.color), S = new Sweep(); L.after(S, g, h); g.add(mesh(S.geo(), h)); } g.traverse(o => o.raycast = () => {}); g.visible = !n; head.add(g); return g; });
        G0.groom = k => { const [b, a] = G0.cuts; b.visible = !k; a.visible = !!k; G0.stubble.visible = !k; if (k) a.scale.setScalar(k < 1 ? .8 + .26 * Math.min(1, k * 1.35) : 1); }; // k = 0 還沒剪完；0～1 新髮型彈出來；1 = 完成
      }
    };
  };
  return L;
})();
