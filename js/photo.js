/* 剪完拍照分享。遊戲中只記下每位客人剪髮前後的資料 (run.photos)，打開照片頁時才算圖，所以不影響遊玩順暢度。
   3D 算圖在 scene3d.js 的 G3.shoot；圖片在玩家的裝置上產生，不會上傳。 */
const PHOTO = { w: 540, h: 675, scale: 2 };   // 輸出 1080×1350 (4:5，適合社群)
const lookName = p => p.style ? p.style.name : p.look.boss ? BOSS_LOOK[p.look.boss.look].title : '失手之作';
const copyHair = T => T.map(t => ({ ...t, alive: true, pop: 1 }));
{ const { next, shorn, wrong, award } = Game;
  Game.next = function () { next.call(this); const q = this.run.q; if (q && !q.before) { q.before = copyHair(q.tufts); q.color0 = q.color; } };
  Game.award = function (q) { award.call(this, q); this.shotOf(q); };
  Game.shorn = function (q) { shorn.call(this, q); if (q.shot) q.shot.bestN = Math.max(q.bestN || 0, this.stroke ? this.stroke.n : 0); };
  Game.wrong = function (q, t, s) { wrong.call(this, q, t, s); if (q.shot) q.shot.bestN = q.bestN || 0; };
  Game.shotOf = function (q) {
    const r = this.run, { skin, cape, stache, brow, thick, face, boss, scar, angry, final } = q, st = styleOf(q.styleId);
    q.shot = { look: { skin, cape, stache, brow, thick, face, boss }, scar, angry: !!angry, final, before: q.before, color0: q.color0, after: copyHair(q.tufts.filter(t => t.alive)), color: q.color, style: st, say: st ? st.say : q.say };
    (r.photos = r.photos || []).push(q.shot);
  };
}

const Photo = {
  i: 0, job: 0, url: '', file: null,
  best(L) { const v = p => (p.style ? p.style.rar * 10 : 0) + (p.angry ? 8 : 0) + (p.look.boss ? 5 : 0); return L.reduce((b, p, i) => v(p) >= v(L[b]) ? i : b, 0); }, // 先秀最值得分享的一張
  fit(c, s, x, y, size, max, o) { const v = Lang.tr(s); c.save(); c.font = fontOf(size); const w = c.measureText(v).width; c.restore(); Art.text(c, v, x, y, w > max ? size * max / w : size, o); },
  async fonts(L) { const s = L.map(x => Lang.tr(x)).join(''); await Promise.race([Promise.all([`40px "Dela Gothic One"`, `900 24px ${UIFONT}`].map(f => document.fonts.load(f, s))).catch(() => {}), new Promise(k => setTimeout(k, 1500))]); },
  frame(c, pic, x, y, w, h, bg, label, col) { // 一格照片：放射底、人物、標籤
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 20); c.clip(); c.fillStyle = bg[0]; c.fillRect(x, y, w, h); c.fillStyle = bg[1];
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; Art.poly(c, [[x + w / 2, y + h * .5], [x + w / 2 + Math.cos(a) * 400, y + h * .5 + Math.sin(a) * 400], [x + w / 2 + Math.cos(a + .26) * 400, y + h * .5 + Math.sin(a + .26) * 400]]); c.fill(); }
    const s = Math.max(w, h); c.drawImage(pic, x + (w - s) / 2, y + h - s, s, s); c.restore();
    c.beginPath(); c.roundRect(x, y, w, h, 20); Art.ink(c, null, 7);
    c.save(); c.translate(x + 62, y + 6); c.rotate(-.05); c.beginPath(); c.roundRect(-56, -19, 112, 38, 10); Art.ink(c, col, 5); this.fit(c, label, 0, 1, 23, 98, { lw: 0 }); c.restore();
  },
  async draw(p, r, frame = Decor.on('frame')) {
    const M = FRAMES[frame] || FRAMES[''], title = Honor.worn() || '理髮師', head = M.head || '亂剪無雙', fit = this.fit;
    const name = lookName(p), boss = p.look.boss;
    await this.fonts(['亂剪無雙', name, p.say, r.g.name, r.stage.name, title, head, '已剪髮號外龍', '剪髮前', '剪髮後', '理髮師', '最強一刀', '斬', '積分', '魔王']);
    const [A, B] = p.pics || G3.shoot(p), v = document.createElement('canvas'), k = PHOTO.scale, c = v.getContext('2d'); v.width = PHOTO.w * k; v.height = PHOTO.h * k; c.scale(k, k);
    M.back(c);
    c.save(); c.translate(270, 48); c.rotate(-.025); Art.poly(c, [[-300, -36], [300, -40], [300, 32], [-300, 36]]); Art.ink(c, M.band, 7); this.fit(c, head, 0, 0, 54, 470, { lw: 13 }); c.restore(); if (M.head) this.fit(c, '亂剪無雙', 112, 122, 34, 180, { lw: 10, fill: '#ffd91f' });
    this.frame(c, A, 16, 150, 200, 270, ['#c9d3ea', '#b4c0dd'], '剪髮前', '#6f6686');
    this.frame(c, B, 232, 108, 292, 330, p.angry ? ['#ff9b8f', '#ff7a6b'] : M.paper || ['#fff6c9', '#ffe27a'], '剪髮後', '#ff2f7d');
    c.save(); c.translate(222, 292); Art.poly(c, [[-26, -14], [4, -14], [4, -32], [36, 0], [4, 32], [4, 14], [-26, 14]]); Art.ink(c, '#ff2f7d', 6); c.restore();
    this.fit(c, name, 270, 476, 49, 380, { fill: ['#fff', '#fff', '#7fe3ff', '#ffe14d'][p.style ? p.style.rar : 0], lw: 14 });
    if (p.style) { c.beginPath(); c.roundRect(462, 456, 58, 34, 9); Art.ink(c, ['', '#6f6686', '#1f7fd1', '#e8392f'][p.style.rar], 5); Art.text(c, ['', 'N', 'R', 'SR'][p.style.rar], 491, 474, 23, { lw: 0 }); }
    Art.bubble(c, p.say, 340, 552, { size: 25, color: p.angry ? '#c5183d' : INK, tail: 30 });
    c.fillStyle = M.bar; c.fillRect(0, 588, 540, 87); c.save(); c.beginPath(); c.rect(0, 480, 172, 195); c.clip(); c.translate(82, 604); c.scale(.42, .42); Art.drawGeneral(c, r.g, { expr: 'happy' }); c.restore();
    const L = { lw: 0, align: 'left' }; this.fit(c, title, 180, 611, 21, 158, { ...L, fill: M.key }); this.fit(c, r.g.name, 180, 645, 32, 135, L);
    const R = { lw: 0, align: 'right' }; this.fit(c, boss ? boss.name : r.stage.name, 522, 610, 20, 170, { ...R, fill: M.key });
    this.fit(c, p.bestN > 1 ? `最強一刀 ${p.bestN} 斬` : `積分 ${r.score.toLocaleString('en-US')}`, 522, 645, 26, 200, R);
    if (M.over) { c.save(); M.over(c, r, (...a) => fit.call(Photo, ...a)); c.restore(); }
    return v;
  }
};

Object.assign(UI, {
  photo(i) { // 疊在結算畫面上，關掉就回到結算
    const r = Game.run, L = r && r.photos; if (!L || !L.length) return; const n = L.length, first = i == null; Photo.i = first ? Photo.best(L) : (+i + n) % n;
    let m = $('#menu .photo'); if (first || !m) {
      if (m) m.remove(); m = document.createElement('div'); m.className = 'modal photo'; const can = Photo.canShare();
      m.innerHTML = `<div class="panel"><div class="shot"><b>沖洗中…</b><img alt="剪髮前後對比照" hidden></div>${n > 1 ? '<div class="pager"><button class="step" data-go="photoBy:-1" aria-label="上一張">◀</button><b data-raw></b><button class="step" data-go="photoBy:1" aria-label="下一張">▶</button></div>' : ''}<p class="tell" role="status"></p><div class="two">${can ? '<button class="btn" data-go="photoShare" disabled>分享</button>' : ''}<button class="btn ${can ? 'yellow' : ''}" data-go="photoSave" disabled>儲存圖片</button></div><button class="btn blue" data-go="photoShut">返回</button></div>`; $('#menu').append(m);
    }
    const no = m.querySelector('.pager b'); if (no) no.textContent = `${Photo.i + 1} / ${n}`; this.photoMake(m, L[Photo.i], r);
  },
  photoBy(d) { this.photo(Photo.i + +d); },
  async photoMake(m, p, r) {
    const job = ++Photo.job, img = m.querySelector('img'), wait = m.querySelector('.shot b'), B = m.querySelectorAll('[data-go=photoShare],[data-go=photoSave]'); Photo.file = null; B.forEach(b => b.disabled = true); this.photoTell('');
    await new Promise(k => setTimeout(k, 30)); // 先讓「沖洗中」畫出來
    try {
      if (job !== Photo.job) return; const v = await Photo.draw(p, r); if (job !== Photo.job) return; const blob = await new Promise(k => v.toBlob(k, 'image/png')); v.width = v.height = 1; if (job !== Photo.job || !m.isConnected) return; if (!blob) throw 0;
      Photo.file = new File([blob], 'barber-warlords.png', { type: 'image/png' }); Photo.name = lookName(p); if (Photo.url) URL.revokeObjectURL(Photo.url); img.src = Photo.url = URL.createObjectURL(blob); img.hidden = false; wait.hidden = true; B.forEach(b => b.disabled = false);
    } catch (e) { console.error(e); if (job === Photo.job) { img.hidden = true; wait.hidden = false; this.photoTell('照片沖洗失敗，請再試一次'); } }
  },
  photoTell(s) { const e = $('#menu .photo .tell'); if (e) e.textContent = s; },
  async photoShare() {
    if (!Photo.file) return; const url = /^https:$/.test(location.protocol) ? '\n' + location.origin + location.pathname.replace(/index\.html$/, '') : '';
    try { await navigator.share({ files: [Photo.file], title: Lang.tr('亂剪無雙'), text: Lang.tr(`我在《亂剪無雙》剪出了「${Photo.name}」！`) + url }); }
    catch (e) { if (e.name !== 'AbortError') this.photoTell('無法開啟分享，請改用「儲存圖片」'); } // AbortError = 玩家自己取消
  },
  photoSave() { if (!Photo.file) return; const a = document.createElement('a'); a.href = Photo.url; a.download = 'barber-warlords.png'; document.body.append(a); a.click(); a.remove(); this.photoTell('沒有存到的話，請長按照片儲存'); },
  photoShut() { Photo.job++; Photo.file = null; const m = $('#menu .photo'); if (m) m.remove(); if (Photo.url) { URL.revokeObjectURL(Photo.url); Photo.url = ''; } }
});
Photo.canShare = () => { try { return !!navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch (e) { return false; } };
{ const { result } = UI; UI.result = function (r) { result.call(this, r); if (r.photos) $('#menu .sum').insertAdjacentHTML('afterend', '<button class="btn yellow" data-go="photo">拍照分享</button>'); }; }
