/* 顯示記憶體量測 (不隨遊戲載入)：攔截 WebGL 呼叫，估算貼圖與緩衝區用量。Gpu.now() → MB；Gpu.peak 最高值。
   Gpu.stage(i, seed, who) 用自動試玩打完一關 (每格都真的畫)，一路跑到結算頁，回報各階段用量與錯誤。需要先載入 stage-bot.js。 */
window.Gpu = (() => {
  const P = [window.WebGL2RenderingContext, window.WebGLRenderingContext].filter(Boolean).map(x => x.prototype), T = new Map(), B = new Map(), R = new Map(), U = new WeakMap(); let peak = 0, up = 0; const api = { RES: [] };
  const sum = m => { let s = 0; m.forEach(v => { s += typeof v === 'number' ? v : Object.values(v).reduce((a, b) => a + b, 0); }); return s; }, bound = (gl, k) => gl.getParameter(k), note = () => { const n = sum(T) + sum(B) + sum(R); if (n > peak) peak = n; };
  P.forEach(p => {
    const wrap = (n, f) => { const o = p[n]; if (o) p[n] = function (...a) { const r = o.apply(this, a); try { f(this, a); } catch (e) {} return r; }; };
    wrap('bufferData', (gl, a) => { const b = bound(gl, a[0] === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING), n = typeof a[1] === 'number' ? a[1] : a[1].byteLength; B.set(b, n); up += n; note(); }); wrap('deleteBuffer', (gl, a) => B.delete(a[0]));
    wrap('texImage2D', (gl, a) => { const t = bound(gl, gl.TEXTURE_BINDING_2D); if (!t) return; const s = a.length > 6 ? [a[3], a[4]] : [a[5].width, a[5].height], n = s[0] * s[1] * 4, o = T.get(t) || {}; o[a[1]] = n; T.set(t, o); up += n; note(); });
    wrap('texStorage2D', (gl, a) => { const t = bound(gl, gl.TEXTURE_BINDING_2D); if (t) { T.set(t, { 0: a[3] * a[4] * 4 * (a[1] > 1 ? 1.33 : 1) }); note(); } });
    wrap('generateMipmap', gl => { const t = bound(gl, gl.TEXTURE_BINDING_2D), o = T.get(t); if (o && !o.m) { o.m = (o[0] || 0) / 3; note(); } }); wrap('deleteTexture', (gl, a) => T.delete(a[0]));
  });
  const mb = x => +(x / 1e6).toFixed(1); Object.assign(api, { now: () => ({ tex: mb(sum(T)), buf: mb(sum(B)), n: [T.size, B.size] }), get peak() { return mb(peak); }, reset() { peak = 0; up = 0; }, up: () => mb(up) });
  const guard = (f, tag) => { try { return f(); } catch (e) { const s = tag + ' ' + e.message + ' @' + (e.stack || '').split('\n').slice(1, 4).map(x => x.trim().replace(/http.*\//, '')).join(' < '); if (!api.RES.includes(s)) api.RES.push(s); } };
  api.stage = (i, seed = 1, who = 'good', every = 4) => {
    const loop = Game.frame, sync = G3.sync, c = Game.c, log = {}; Game.frame = () => {}; let n = 0, x; api.reset();
    const mark = k => { const g = api.now(), o = log[k] || (log[k] = [0, 0]); o[0] = Math.max(o[0], g.tex); o[1] = Math.max(o[1], g.buf); };
    G3.sync = function (d) { sync.call(this, d); const r = Game.run; if (r && n++ % (r.boss ? every : every * 4) === 0) guard(() => { G3.draw(); c.setTransform(Game.k, 0, 0, Game.k, 0, 0); c.clearRect(0, 0, W, H); Game.overlay(c, r); mark(r.boss ? r.state + (r.q.fakes ? '+fakes' : '') : 'soldier'); }, 'draw ' + (i + 1)); };
    guard(() => { x = StageBot.play(i, seed, who); }, 'play ' + (i + 1)); G3.sync = sync; const r = Game.run; let k = 0;
    if (x && x.won) while (k++ < 900 && !(r.shown && !Drama.on && document.querySelector('#menu .modal'))) { guard(() => loop.call(Game, 1 / 30), 'after ' + (i + 1)); mark(Drama.on ? 'drama' : 'over'); if (Drama.on && Drama.t > 1) guard(() => Drama.tap(), 'tap ' + (i + 1)); }
    Game.frame = loop; return { i: i + 1, won: !!(x && x.won), end: ((document.querySelector('#menu .modal h2') || {}).textContent || '') + k, peak: api.peak, log, guests: G3.guests.size };
  };
  return api;
})();
