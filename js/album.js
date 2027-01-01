/* 爆笑髮型圖鑑。髮型資料在 config.js 的 STYLES；3D 造型在 scene3d.js 的 makeFinal (依 fin 編號)。
   存檔：Save.d.album = { 髮型 id: 次數 }，Save.d.albumNew = 還沒看過的 id。 */
const styleOf = id => STYLES.find(s => s.id === id);
{ const n = {}; STYLES.forEach(s => { if (s.fin != null) s.ch = (n[s.rar] = (n[s.rar] ?? -1) + 1) % 5; }); } // s.ch = 從第幾章起出現 (0 起算)
Object.assign(Game, {
  rollStyle(q, ok) { // 全部剃光：依稀有度抽；沒失誤才抽得到稀有，這位客人被一刀剪 7 撮以上機率更高
    const big = Math.max(q.bestN || 0, this.stroke ? this.stroke.n : 0) >= STYLE_RULE.bigCut, w = STYLE_RULE[!ok ? 'poor' : big ? 'great' : 'good']; let n = Math.random() * (w[0] + w[1] + w[2]), k = 1, a = Save.d.album, c = this.run.idx < 0 ? 4 : this.run.idx / 10 | 0; while (k < 3 && (n -= w[k - 1]) >= 0) k++;
    const F = STYLES.filter(s => s.fin != null && (a[s.id] || s.ch <= c && !this.fullStyles())), L = F.filter(s => s.rar === k), N = L.filter(s => !a[s.id]); // 這一關的新髮型拿滿後，只會出現收集過的
    return pick(N.length && Math.random() < STYLE_RULE.fresh ? N : L.length ? L : F);
  },
  fullStyles() { return (this.run.newN || 0) >= STYLE_RULE.perStage; },
  award(q) {
    if (this.run.mode === 'tut') return; // 教學的造型不進圖鑑
    if (q.boss) return this.pop(BOSS_LOOK[q.boss.look].title, W / 2, 250 + OY, 44, '#ffd91f', false, 1.6); // BOSS 是專屬髮型，不從圖鑑抽
    const r = this.run, ok = !q.scar && q.mood === this.moodMax(); let s;
    if (q.angry) s = styleOf('angry'); else if (q.order && q.order !== 'all') s = q.mood === this.moodMax() ? STYLES.find(s => s.order === q.order) : null; else { s = this.rollStyle(q, ok); q.final = s ? s.fin : 0; }
    if (s && !q.angry && !Save.d.album[s.id]) { if (this.fullStyles()) return; r.newN = (r.newN || 0) + 1; }
    if (!s) return; q.styleId = s.id; const d = Save.d, first = !d.album[s.id]; d.album[s.id] = (d.album[s.id] || 0) + 1; if (!q.angry) q.say = s.say;
    if (first) { const g = STYLE_RULE.gold[s.rar - 1]; d.albumNew.push(s.id); d.coins += g; (r.newStyles = r.newStyles || []).push(s.id); r.styleGold = (r.styleGold || 0) + g; this.pop('新髮型! ' + s.name, W / 2, 250 + OY, 40, ['#fff', '#5ce1ff', '#ffd91f'][s.rar - 1], false, 1.6); Sound.item(); if (s.rar === 3) Sound.win(); }
    Save.write();
  }
});
{ const { shorn, wrong, endSlice } = Game;
  Game.shorn = function (q) { shorn.call(this, q); if (q.fin && !q.styled) { q.styled = true; this.award(q); } };
  Game.wrong = function (q, t, s) { wrong.call(this, q, t, s); if (q.angry && !q.styled) { q.styled = true; this.award(q); } };
  Game.endSlice = function (s, p) { const q = this.run.q; if (q && s.who === q) q.bestN = Math.max(q.bestN || 0, s.n); endSlice.call(this, s, p); };
}

Object.assign(UI, {
  rar(n) { return `<i class="rar r${n}" data-raw>${['N', 'R', 'SR'][n - 1]}</i>`; },
  album() {
    const a = Save.d.album, n = STYLES.filter(s => a[s.id]).length;
    this.show(`${this.head('髮型圖鑑', 'hub')}<div class="prog"><b>已收集 ${n}/${STYLES.length}</b><span><i style="width:${n / STYLES.length * 100}%"></i></span></div>
    <div class="album">${[...STYLES].sort((x, y) => x.rar - y.rar).map(s => `<button class="style ${a[s.id] ? 'r' + s.rar : 'lock'}" data-go="style:${s.id}">${a[s.id] ? `<canvas data-style="${s.id}" aria-hidden="true"></canvas>` : '<span class="q" data-raw>?</span>'}${this.rar(s.rar)}<b>${a[s.id] ? s.name : '未收集'}</b>${Save.d.albumNew.includes(s.id) ? '<em data-raw>NEW</em>' : ''}</button>`).join('')}</div>`, 'albumpage');
  },
  style(id) {
    const s = styleOf(id), n = Save.d.album[id], k = Save.d.albumNew.indexOf(id); if (k >= 0) { Save.d.albumNew.splice(k, 1); Save.write(); const e = $(`[data-go="style:${id}"] em`); if (e) e.remove(); }
    const how = s.order ? `照「${ORDERS[s.order].name}」訂單剪，一撮都不剪錯` : s.id === 'angry' ? '剪錯太多，被客人客訴' : s.rar === 1 ? '全部剃光時隨機出現' : '全部剃光、沒有失誤時隨機出現。一刀剪 7 撮以上機率更高';
    this.modal(n ? `${this.rar(s.rar)}<canvas class="bigstyle" data-style="${id}" aria-hidden="true"></canvas><h2>${s.name}</h2><p class="quote">${s.say}</p><p>剪出 ${n} 次</p><button class="btn" data-go="shut">返回</button>` : `${this.rar(s.rar)}<div class="q big" data-raw>?</div><h2>未收集</h2><p>${how}</p>${s.ch != null ? `<p>${CHAPTERS[s.ch].no[0]}起的關卡會出現</p>` : ''}<p>首次獎勵 ${STYLE_RULE.gold[s.rar - 1]} 金</p><button class="btn" data-go="shut">返回</button>`); this.paintStyles();
  },
  shut() { const m = $('#menu .modal'); if (m) m.remove(); },
  paintStyles() { // 一張一張畫，100 款一次畫完手機會卡住；離開圖鑑就停
    const draw = v => { v.width = v.height = v.className ? 480 : 240; v.getContext('2d').drawImage(G3.portrait(styleOf(v.dataset.style)), 0, 0, v.width, v.height); }, L = [...document.querySelectorAll('#menu canvas[data-style]:not([width])')]; L.filter(v => v.className).forEach(draw); clearTimeout(this.styleT);
    const next = () => { const v = L.find(v => !v.hasAttribute('width') && v.isConnected); if (!v) return; draw(v); this.styleT = setTimeout(next, 16); }; next();
  }
});
{ const { show, result } = UI;
  UI.show = function (h, c) { show.call(this, h, c); this.paintStyles(); };
  UI.result = function (r) { result.call(this, r); if (r.newStyles) $('#menu .sum').insertAdjacentHTML('beforeend', `<dt>新髮型</dt><dd>${r.newStyles.length} 款（+${r.styleGold} 金）</dd>`); };
}
