/* 記憶體量測 (開發用，不會載入遊戲)。要在 index.html 的其他程式之前載入。
   Probe.now() 回傳目前顯示記憶體：tex 貼圖、buf 模型、rb 畫布緩衝 (MB)，以及網頁內還活著的 2D 畫布 cv。 */
{
  const S = { tex: new Map(), buf: new Map(), peak: 0, cv: [], sizes: 0 }, P = HTMLCanvasElement.prototype, get = P.getContext; window.Probe = S;
  const MB = 1048576, sum = m => [...m.values()].reduce((a, b) => a + b, 0), bpp = f => ({ 6408: 4, 6407: 3, 6409: 1, 6410: 2, 6406: 1 }[f] || 4);
  P.getContext = function (k, o) {
    const g = get.call(this, k, o); if (!g || this.__p) return g; this.__p = 1; if (k === '2d') { S.cv.push(new WeakRef(this)); return g; }
    if (!/webgl/.test(k)) return g; S.gl = g; S.main = this; const cur = {}, w = (n, f) => { const old = g[n]; if (old) g[n] = function (...a) { const r = old.apply(g, a); f(a, r); return r; }; }; let unit = 0;
    w('activeTexture', a => unit = a[0]); w('bindTexture', a => cur[unit + ',' + a[0]] = a[1]);
    const put = (t, l, b) => { const x = cur[unit + ',' + (t >= 34069 && t <= 34074 ? 34067 : t)]; if (x && !l) { S.tex.set(x, b); S.peak = Math.max(S.peak, sum(S.tex)); } };
    w('texImage2D', a => { const el = a.length < 7 ? a[5] : null, W = el ? el.width : a[3], H = el ? el.height : a[4]; put(a[0], a[1], W * H * bpp(el ? a[3] : a[6])); });
    w('texStorage2D', a => put(a[0], 0, a[3] * a[4] * 4 * (a[1] > 1 ? 1.33 : 1))); w('generateMipmap', a => { const x = cur[unit + ',' + a[0]]; if (S.tex.has(x)) S.tex.set(x, S.tex.get(x) * 1.33); }); w('deleteTexture', a => S.tex.delete(a[0]));
    let vb = {}; w('bindBuffer', a => vb[a[0]] = a[1]); w('bufferData', a => { if (vb[a[0]]) S.buf.set(vb[a[0]], typeof a[1] === 'number' ? a[1] : a[1].byteLength); }); w('deleteBuffer', a => S.buf.delete(a[0])); return g;
  };
  ['width', 'height'].forEach(n => { const d = Object.getOwnPropertyDescriptor(P, n); Object.defineProperty(P, n, { ...d, set(v) { if (this === S.main && v !== d.get.call(this)) S.sizes++; d.set.call(this, v); } }); });
  S.now = () => { const L = S.cv.map(r => r.deref()).filter(Boolean); return { tex: +(sum(S.tex) / MB).toFixed(1), n: S.tex.size, buf: +(sum(S.buf) / MB).toFixed(1), cv: +(L.reduce((a, c) => a + c.width * c.height * 4, 0) / MB).toFixed(1), cn: L.length, resizes: S.sizes, js: performance.memory ? Math.round(performance.memory.usedJSHeapSize / MB) : 0 }; };
}
/* 連續遊玩量測：await Soak.stages(從, 到)、Soak.heroes()、Soak.decor()。會關掉存檔寫入。 */
window.Soak = {
  log: [], wait: ms => new Promise(k => setTimeout(k, ms)), note(n) { const v = { at: n, ...Probe.now() }; this.log.push(v); return v; },
  prep() { document.getElementById('gate')?.remove(); document.getElementById('boot')?.remove(); eval('Movie').scene = null; Save.write = () => {}; Drama.seen = () => true; Save.d.owned = GENERALS.map(g => g.id); Save.d.general = Save.d.general || 'guanyu'; Save.d.nation = 'shu'; Save.d.tutorial = true; Save.d.orderSeen = true; Save.d.coins = 99999; Decor.d.own = Object.keys(DECOR); Lang.set('zh'); },
  async stages(a, b, win = true) {
    for (let i = a; i < b; i++) {
      const g = GENERALS[i % GENERALS.length]; UI.hide(); Save.d.general = g.id; Game.start(STAGES[i], i, g, {}); const r = Game.run, f = n => { for (let k = 0; k < n; k++) { r.time = 90; r.hp = r.hp0; r.invul = 1; Game.frame(.05); } };
      for (let n = 0; n < 60 && !r.over; n++) {
        let k = 0; while (r.state !== 'cut' && !r.over && k++ < 80) f(1); if (r.over) break; const q = r.q; q.tufts.forEach(t => { if (!t.keep) t.alive = false; }); if (q.boss) q.phase = q.boss.phases; Game.shorn(q); f(6); if (!q.boss) { Game.push(1); f(4); } await this.wait(0);
        if (!win && n > 3) Game.finish(false, 'hp');
      }
      let k = 0; while (!r.shown && k++ < 200) f(1); await this.wait(250); G3.tidy(1); this.note('關' + (i + 1));
    }
    return this.log.slice(-(b - a));
  },
  async heroes() { UI.hub(); for (let i = 0; i < 15; i++) { UI.turn(1); await this.wait(60); if (!(i % 5)) { G3.hero.open(gen(UI.peek)); G3.hero.draw(document.querySelector('.hero canvas'), 1); } } await this.wait(900); this.note('換 15 位武將'); UI.roster('all'); await this.wait(1500); return this.note('整備頁'); },
  async decor() { for (const k in DECOR) { UI.decor(k); await this.wait(40); for (let i = 0; i < 3; i++) Game.frame(.03); } return this.note('試看 29 款'); }
};
