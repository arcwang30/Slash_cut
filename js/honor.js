/* 稱號與照片相框。
   稱號靠成就取得，條件在 TITLES (now = 目前進度，need = 目標)；累計數字存在 Save.d.stat，已通知過的存在 Save.d.titles。
   相框在商店用金幣買 (config.js 的 DECOR，slot = frame)，版面在 FRAMES，由 photo.js 呼叫。 */
const Stat = {
  get d() { return Object.assign(Save.d.stat = Save.d.stat || {}, { guests: 0, crits: 0, angry: 0, combo: 0, slash: 0, clean: 0, ...Save.d.stat }); },
  add(r) { // 同一場可能結算兩次 (看廣告復活)，所以只加上次之後的差額
    const s = this.d, o = r.tally || {}, n = { guests: r.done + (r.bossDown ? 1 : 0), crits: r.crits || 0, angry: (r.photos || []).filter(p => p.angry).length }; for (const k in n) s[k] += Math.max(0, n[k] - (o[k] || 0)); r.tally = n;
    s.combo = Math.max(s.combo, r.best); s.slash = Math.max(s.slash, r.bestN || 0); if (r.win && !r.hits && !o.win && r.idx >= 0) { s.clean++; n.win = 1; }
  }
};
const starsAll = () => Object.values(Save.d.stars).reduce((a, b) => a + b, 0);
const TITLES = [
  { id: 'rookie',   name: '見習剃頭匠',   how: '剪好 1 位客人',         need: 1,    now: () => Stat.d.guests },
  { id: 'hundred',  name: '百人斬理髮師', how: '累計剪好 100 位客人',   need: 100,  now: () => Stat.d.guests },
  { id: 'thousand', name: '千人斬理髮師', how: '累計剪好 1000 位客人',  need: 1000, now: () => Stat.d.guests },
  { id: 'combo',    name: '連斬狂魔',     how: 'COMBO 達到 150 斬', need: 150,   now: () => Stat.d.combo },
  { id: 'slash',    name: '一刀流宗師',   how: '一刀剪 10 撮頭髮',      need: 10,   now: () => Stat.d.slash },
  { id: 'crit',     name: '會心之手',     how: '累計 50 次會心一擊',    need: 50,   now: () => Stat.d.crits },
  { id: 'clean',    name: '零失誤名匠',   how: '零失誤通過一關',        need: 1,    now: () => Stat.d.clean },
  { id: 'angry',    name: '客訴之王',     how: '累計被客訴 10 次',      need: 10,   now: () => Stat.d.angry },
  { id: 'lubu',     name: '呂布御用理髮師', how: '通過第 3 關',         need: 1,    now: () => +!!Save.d.stars[2] },
  { id: 'peace',    name: '天下第一剪',   how: '通過第 12 關',          need: 1,    now: () => +!!Save.d.stars[11] },
  { id: 'immortal', name: '仙人指名',     how: '通過第 20 關',          need: 1,    now: () => +!!Save.d.stars[19] },
  { id: 'star',     name: '五星店長',     how: '劇情模式拿到 60 顆星',  need: 60,   now: starsAll },
  { id: 'rich',     name: '黃金店長',     how: '店面設施全部升滿',      need: 9,    now: () => Object.values(Save.d.fac).reduce((a, b) => a + b, 0) },
  { id: 'crew',     name: '招賢納士',     how: '招募全部 15 位武將',    need: 15,   now: () => Save.d.owned.length },
  { id: 'album',    name: '髮型博士',     how: '集滿 50 款髮型',        need: 50,   now: () => Object.keys(Save.d.album).length },
  { id: 'peach',    name: '桃園理髮師',   how: '通過第 50 關',          need: 1,    now: () => +!!Save.d.stars[49] },
  { id: 'style100', name: '造型宗師',     how: '集滿 100 款髮型',       need: 100,  now: () => Object.keys(Save.d.album).length }
];
const Honor = {
  got: t => t.now() >= t.need,
  worn() { const t = TITLES.find(t => t.id === Decor.d.title); return t ? t.name : ''; },
  fresh() { const S = Save.d.titles = Save.d.titles || [], L = TITLES.filter(t => !S.includes(t.id) && this.got(t)); S.push(...L.map(t => t.id)); return L; }
};
{ const { result, hero } = UI;
  UI.result = function (r) {
    const plain = r.mode !== 'tut'; if (plain) Stat.add(r); result.call(this, r); if (!plain) return; const L = Honor.fresh(), m = $('#menu .sum'); Save.write();
    if (L.length && m) m.insertAdjacentHTML('beforeend', `<dt>獲得稱號</dt><dd>${L.map(t => `<i class="tt">${t.name}</i>`).join('')}</dd>`);
  };
  UI.hero = function (d) { hero.call(this, d); const n = Honor.worn(), p = $('#menu .hero .plate'); if (n && p) p.insertAdjacentHTML('beforebegin', `<button class="ttl" data-go="decor:title">${n}</button>`); };
  UI.wear = id => { const D = Decor.d; if (id && !Honor.got(TITLES.find(t => t.id === id))) return; D.title = D.title === id ? '' : id; Save.write(); Sound.item(); const m = $('#menu .titles'), y = m ? m.scrollTop : 0; UI.decor('title'); const e = $('#menu .titles'); if (e) e.scrollTop = y; };
}

/* ---------- 相框：back 畫底，over 蓋在照片上面，其他欄位是顏色與文字 ---------- */
const petal = (c, x, y, s, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-15, 2, -9, -13, -3, -11); c.lineTo(0, -7); c.lineTo(3, -11); c.bezierCurveTo(9, -13, 15, 2, 0, 12); c.fillStyle = col; c.fill(); c.restore(); };
const blossom = (c, x, y, s, col = '#ff9cc4') => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; petal(c, x + Math.sin(a) * 10 * s, y - Math.cos(a) * 10 * s, s, a + Math.PI, col); } Art.ell(c, x, y, 4.5 * s, 4.5 * s); c.fillStyle = '#ffd34a'; c.fill(); };
const FRAMES = {
  '': { band: '#e8392f', bar: INK, key: '#ffd91f', back(c) { c.fillStyle = '#ffc51f'; c.fillRect(0, 0, 540, 675); c.fillStyle = '#ffb400'; for (let y = 0; y < 27; y++) for (let x = 0; x < 22; x++) { Art.ell(c, x * 26 + (y % 2) * 13, y * 26, 5, 5); c.fill(); } } },
  wanted: { head: '通緝令', band: '#6b3f1f', bar: '#4a2a16', key: '#ffd98a', paper: ['#efd9a4', '#e2c582'], back(c) {
    const g = c.createRadialGradient(270, 330, 120, 270, 330, 470); g.addColorStop(0, '#f3dfb0'); g.addColorStop(1, '#c19350'); c.fillStyle = g; c.fillRect(0, 0, 540, 675); c.strokeStyle = 'rgba(107,63,31,.28)'; c.lineWidth = 2; for (let i = 0; i < 46; i++) { const x = (i * 97) % 540, y = (i * 173) % 600; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + i % 5 * 9, y + (i % 3 - 1) * 4); c.stroke(); } c.strokeStyle = '#6b3f1f'; c.lineWidth = 5; c.strokeRect(9, 9, 522, 572);
  }, over(c, r, fit) { c.save(); c.translate(452, 404); c.rotate(-.16); c.beginPath(); c.roundRect(-76, -28, 152, 56, 8); c.lineWidth = 6; c.strokeStyle = '#c9201c'; c.fillStyle = 'rgba(243,223,176,.88)'; c.fill(); c.stroke(); fit(c, '已剪髮', 0, 2, 36, 130, { lw: 0, fill: '#c9201c' }); c.restore(); [[24, 24], [516, 24]].forEach(([x, y]) => { Art.ell(c, x, y, 8, 8); Art.ink(c, '#b9bfcc', 4); }); } },
  news: { head: '理髮日報', band: '#17131f', bar: '#17131f', key: '#ffffff', paper: ['#e9e6dc', '#d8d4c6'], back(c) { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, 540, 675); c.fillStyle = '#b9b4a4'; for (let y = 100; y < 580; y += 11) for (let k = 0; k < 4; k++) c.fillRect(14 + k * 130, y, 104 + (y * (k + 3)) % 19, 4); c.fillStyle = '#17131f'; c.fillRect(0, 88, 540, 3); c.fillRect(0, 580, 540, 4); },
    over(c, r, fit) { c.save(); c.translate(468, 126); c.rotate(.14); Art.poly(c, [...Array(20)].map((_, i) => { const a = i / 20 * TAU, q = i % 2 ? 40 : 54; return [Math.cos(a) * q, Math.sin(a) * q]; })); Art.ink(c, '#e8392f', 5); fit(c, '號外', 0, 2, 32, 74, { lw: 0 }); c.restore(); } },
  petal: { band: '#e0558f', bar: '#7a2452', key: '#ffc4de', paper: ['#fff0f6', '#ffdcea'], back(c) { const g = c.createLinearGradient(0, 0, 0, 675); g.addColorStop(0, '#bfe6ff'); g.addColorStop(.7, '#ffe1ee'); g.addColorStop(1, '#ffc4dc'); c.fillStyle = g; c.fillRect(0, 0, 540, 675); for (let i = 0; i < 34; i++) petal(c, (i * 131) % 540, 90 + (i * 89) % 490, .7 + i % 3 * .25, i, i % 2 ? '#ffb3d1' : '#ffffff'); },
    over(c) { c.lineCap = 'round'; c.strokeStyle = '#6b3a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(-6, 96); c.quadraticCurveTo(70, 104, 128, 136); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(546, 434); c.quadraticCurveTo(500, 422, 440, 428); c.stroke(); [[18, 98, 1.1], [58, 108, 1.4], [98, 118, 1.1], [130, 136, .9], [522, 428, 1.3], [482, 418, 1.05], [444, 426, .9]].forEach(a => blossom(c, ...a)); } },
  film: { band: '#241d30', bar: '#0e0b16', key: '#5ce1ff', paper: ['#ffe9b8', '#ffd98a'], back(c) { c.fillStyle = '#14101e'; c.fillRect(0, 0, 540, 675); c.fillStyle = '#ff2f7d'; c.globalAlpha = .28; Art.rays(c, 270, 330, 620, 16, '#ff2f7d', .1); c.globalAlpha = 1; },
    over(c) { c.fillStyle = '#0e0b16'; c.fillRect(0, 0, 540, 15); c.fillRect(170, 573, 370, 15); c.fillStyle = '#fff6df'; for (let i = 0; i < 20; i++) { c.beginPath(); c.roundRect(8 + i * 27, 3, 14, 9, 2); if (i > 5) c.roundRect(8 + i * 27, 576, 14, 9, 2); c.fill(); } } },
  dragon9: { band: '#a3121c', bar: '#5e0c14', key: '#ffd34a', paper: ['#fff0c0', '#ffe08a'], back(c) { c.fillStyle = '#c5221c'; c.fillRect(0, 0, 540, 675); c.strokeStyle = 'rgba(255,197,31,.42)'; c.lineWidth = 4; for (let y = 0; y < 16; y++) for (let x = 0; x < 12; x++) [21, 12].forEach(q => { c.beginPath(); c.arc(x * 48 + y % 2 * 24, y * 38 + 90, q, Math.PI, 0); c.stroke(); }); },
    over(c) { [['#7a4300', 14], ['#ffc51f', 8]].forEach(([k, w]) => { c.strokeStyle = k; c.lineWidth = w; c.strokeRect(6, 6, 528, 576); }); [[34, 118], [34, 456]].forEach(([x, y]) => { Art.ell(c, x, y, 25, 25); Art.ink(c, '#ffc51f', 5); Art.text(c, '龍', x, y + 1, 30, { lw: 0, fill: '#a3121c' }); }); } }
};
Photo.sample = async function (id) { // 商店試看：固定用同一位客人，換相框時不必重算 3D
  const s = styleOf('cake'), run = { g: gen(Save.d.general) || GENERALS[0], stage: STAGES[0], score: 12800 };
  if (!this.demo) { const b = Game.grow(STAGES[0].hair[0], 0); this.demo = { look: { skin: '#ffd9b8', cape: '#74c0fc', stache: null, brow: 0, thick: 10, face: 1 }, scar: 0, angry: false, final: s.fin, before: b, after: [], color0: '#2f6fe0', color: '#2f6fe0', style: s, say: s.say, bestN: 7 }; this.demo.pics = G3.shoot(this.demo); }
  return this.draw(this.demo, run, id);
};
