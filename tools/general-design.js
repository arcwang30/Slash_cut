/* 武將造型圖產生器 (不會載入遊戲)。用本機伺服器開 tools/general-design.html，造型本身在 js/chars-more.js 與 js/chars3d.js。
   主控台：await Design.load(); document.body.append(Design.sheet('shu'))  // 'shu' | 'wei' | 'wu' */
const NOTE = {
  zhaoyun: { expr: 'cool', note: ['銀白鎧甲、長白髮帶', '清爽帥氣的正義派'], key: { r: [172, -150, 80], e: [.05, 0, -.2], l: [-150, -232, 70], b: [0, .15, 0] } },
  zhuge: { expr: 'cool', dx: -52, note: ['高綸巾、羽扇、細長鬍', '永遠一臉「早就料到」'], key: { r: [176, -176, 90], e: [.05, 0, -.42], l: [-120, -240, 80], b: [0, -.12, 0] } },
  yueying: { expr: 'happy', dx: -20, note: ['護目鏡、麻花辮、及膝工作裙', '什麼都想拆開來改造'], key: { r: [172, -160, 86], e: [0, 0, -.3], l: [-140, -220, 80], b: [0, .15, .05] } },
  zhangliao: { expr: 'cool', dx: -28, note: ['灰鬢油頭、鋼額當、尖翹鬍', '話很少，客人看到就乖'], key: { r: [184, -176, 76], e: [.05, 0, -.3], l: [-172, -226, 40], b: [0, .2, 0] } },
  xuchu: { expr: 'happy', note: ['光頭一撮毛、虎皮披肩、圓滾滾', '自己沒頭髮，最愛剪別人的'], key: { r: [168, -140, 80], e: [0, 0, -.18], l: [-176, -210, 70], b: [-.05, 0, 0] } },
  zhenji: { expr: 'cool', dx: -14, note: ['金鳳釵、曳地長裙、粉色披帛', '高貴優雅，對髮型零容忍'], key: { r: [158, -140, 96], e: [.1, 0, -.35], l: [-150, -220, 70], b: [0, -.15, -.05] } },
  sunce: { expr: 'happy', note: ['往上衝的短髮、長紅頭巾', '笑聲比剪刀聲還大'], key: { r: [160, -100, 80], e: [0, 0, -.2], l: [-176, -130, 70], b: [-.05, .1, 0] } },
  ganning: { expr: 'angry', note: ['錦緞海賊巾、白羽、臉上浪紋刺青', '腰間大鈴鐺，人未到聲先到'], key: { r: [158, -110, 86], e: [0, 0, -.18], l: [-172, -200, 50], b: [.02, .2, .06] } },
  xiaoqiao: { expr: 'happy', dx: -38, note: ['超長雙馬尾、蓬蓬裙、大蝴蝶結', '活潑可愛，邊跳舞邊剪髮'], key: { r: [176, -160, 80], e: [0, 0, -.5], l: [-150, -150, 80], b: [0, .1, .1] } }
};
const Design = {
  async load() {
    const add = s => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.append(e); }); await add('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
    for (const f of ['config', 'art', 'audio', 'voice', 'game', 'ui', 'lang', 'options', 'chars-more', 'chars3d']) await add('../js/' + f + '.js');
    const C = Chars3D; window.Chars3D = k => window.CH = C(k); await add('../js/scene3d.js'); this.L = GENERALS.filter(g => NOTE[g.id]);
    this.R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); this.R.setClearColor(0, 0); await document.fonts.load('60px "Dela Gothic One"', this.L.map(g => g.name + g.tool).join('')); await document.fonts.load('900 24px "Noto Sans TC"', this.L.map(g => g.tool + NOTE[g.id].note.join('')).join(''));
  },
  shot(obj, w, h, box, k = 1.5) { const s = new THREE.Scene(), c = new THREE.OrthographicCamera(box[0], box[1], box[2], box[3], 1, 4000); G3.lights(s); s.add(obj); c.position.set(0, 60, 1600); c.lookAt(0, 0, 0); this.R.setPixelRatio(1); this.R.setSize(w * k, h * k, false); this.R.render(s, c); const o = document.createElement('canvas'); o.width = w * k; o.height = h * k; o.getContext('2d').drawImage(this.R.domElement, 0, 0); return o; },
  person(g, yaw, expr) { const m = this[g.id] || (this[g.id] = CH.makeGeneral(g)); for (let i = 0; i < 30; i++) m.pose(.8 + i * .03, { swing: 1, dir: 1, expr, key: NOTE[g.id].key }); m.rotation.y = yaw; m.position.set(0, 0, 0); return m; },
  sheet(nation) { // 一國一張：正面全身、背面、表情、工具
    const L = this.L.filter(g => g.nation === nation), CW = 640, HH = 1180, v = document.createElement('canvas'); v.width = CW * L.length; v.height = HH; const c = v.getContext('2d'), N = NATIONS[nation]; c.fillStyle = '#fff7df'; c.fillRect(0, 0, v.width, HH);
    L.forEach((g, i) => {
      const X = i * CW, I = NOTE[g.id], dx = I.dx || 0; c.save(); c.beginPath(); c.rect(X + 8, 8, CW - 16, HH - 16); c.clip(); const q = c.createLinearGradient(0, 0, 0, HH); q.addColorStop(0, Art.shadeHex(N.color, .55)); q.addColorStop(1, Art.shadeHex(N.color, .82)); c.fillStyle = q; c.fillRect(X, 0, CW, HH); Art.rays(c, X + CW * .42, 460, 900, 22, 'rgba(255,255,255,.28)');
      c.fillStyle = 'rgba(29,20,51,.16)'; Art.ell(c, X + 246 + dx, 940, 190, 30); c.fill(); c.drawImage(this.shot(this.person(g, -.28, I.expr), 520, 860, [-300, 300, 246, -746]), X - 14 + dx, 96, 520, 860);
      const fr = (x, y, w, h, im, lab) => { c.beginPath(); c.roundRect(x, y, w, h, 18); c.fillStyle = 'rgba(255,253,244,.92)'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.save(); c.clip(); c.drawImage(im, x, y, w, h); c.restore(); Art.text(c, lab, x + w / 2, y + h - 4, 21, { lw: 7 }); };
      const e2 = { angry: 'cool', happy: 'cool', cool: 'happy' }[I.expr]; fr(X + 456, 130, 166, 200, this.shot(this.person(g, .3, e2), 166, 200, [-166, 166, 230, -170]), '表情'); fr(X + 456, 366, 166, 270, this.shot(this.person(g, Math.PI + .3, I.expr), 166, 270, [-290, 290, 240, -703]), '背面');
      const w = new THREE.Group(); w.add(CH.makeTool(g.weapon, g.cloth.dark)); w.rotation.set(.1, -.35, -.12); const b = new THREE.Box3().setFromObject(w), z = b.getSize(new THREE.Vector3()), m = b.getCenter(new THREE.Vector3()), S = Math.max(z.y, z.x * 270 / 166) * .58; w.position.set(-m.x, -m.y, 0); fr(X + 456, 672, 166, 270, this.shot(w, 166, 270, [-S * 166 / 270, S * 166 / 270, S, -S]), '工具');
      c.restore(); c.lineWidth = 8; c.strokeStyle = INK; c.strokeRect(X + 8, 8, CW - 16, HH - 16); Art.text(c, String(Object.keys(NOTE).indexOf(g.id) + 1), X + 62, 66, 54, { lw: 14, fill: '#ffd91f' }); Art.text(c, g.name, X + 110, 66, 66, { align: 'left', lw: 16 }); c.fillStyle = INK; c.fillRect(X + 8, 988, CW - 16, HH - 996); Art.text(c, g.tool, X + CW / 2, 1024, 36, { fill: '#ffd91f', lw: 0 }); I.note.forEach((s, j) => Art.text(c, s, X + CW / 2, 1080 + j * 46, 29, { lw: 0 }));
    }); return v;
  }
};
