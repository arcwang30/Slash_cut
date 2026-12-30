/* 店內 3D 小劇場：關卡開始前的對話，以及過關後 BOSS 的一句感想。台詞在 story.js (中)、story-ja.js (日)、story-en.js (英)。
   每位武將每段只自動播一次 (Save.d.drama)，關卡說明頁可以重看。 */
const Drama = {
  on: false, L: [], i: 0, n: 0, t: 0,
  FACE: { '!': 'angry', '^': 'happy', '?': 'scared' },
  has(k) { return !!STORY[k] && !!STAGES[k] && !!gen(Save.d.general); },
  key(k, end) { return `${Save.d.general}:${k}${end ? ':end' : ''}`; },
  seen(k, end) { return !!(Save.d.drama || {})[this.key(k, end)]; },
  script(k, id, end) { // → [{ who: 'b' | 'g', face, text }]
    const S = STORY[k], L = end ? ['b' + S.after] : S.duo[id] || [0, 1, 2, 3, 4].map(i => i % 2 ? 'g' + S.lines[id][i >> 1] : 'b' + S.boss[i / 2]);
    const X = [null, STORY_JA, STORY_EN][Lang.i], x = X && X[k], T = !x ? null : end ? [x.after] : S.duo[id] ? x.duo[id] : [0, 1, 2, 3, 4].map(i => i % 2 ? x.lines[id][i >> 1] : x.boss[i / 2]); // 翻譯只取文字，表情看中文
    return L.map((s, i) => { const f = this.FACE[s[1]]; return { who: s[0], face: f || '', text: T ? T[i] : s.slice(f ? 2 : 1) }; });
  },
  run(k, next, q) { // q = 過關後剃好的 BOSS
    this.k = k; this.end = !!q; this.next = next; this.g = gen(Save.d.general); this.L = this.script(k, this.g.id, this.end); this.i = -1; this.t = 0;
    const stage = STAGES[k]; this.boss = stage.boss.name; this.hud = $('#hud').hidden; $('#hud').hidden = true;
    this.q = q ? { ...q, tufts: [], ...Game.pose0(), fin: 1, slide: 1, out: 0, angry: false } : Object.assign(Object.create(Game), { run: { stage, idx: k, P: {} } }).makeBoss(); if (!q) this.q.slide = 0;
    G3.tour = G3.viewer = null; G3.ready = 0; this.on = true; if (!q) { Sound.taiko(.6); Sound.push(); }
    UI.show(`<button class="taparea" data-go="talk" aria-label="下一句"></button><section class="talk"><b></b><p></p><i aria-hidden="true">▼</i></section><button class="btn yellow skiptalk" data-go="hush">略過</button>`, 'veil drama'); this.step(); $('.drama .taparea').focus({ preventScroll: true });
  },
  write(n) { const s = this.L[this.i].text, p = $('.talk p'), r = document.createElement('span'); r.style.visibility = 'hidden'; r.textContent = s.slice(n); p.replaceChildren(s.slice(0, n), r); this.shown = n; }, // 還沒出現的字先佔位，換行才不會跳動
  step() {
    const s = this.L[++this.i]; if (!s) return this.close(); this.n = 0; this.nt = 0; const box = $('.talk'), n = $('.talk b');
    n.textContent = Lang.tr(s.who === 'b' ? this.boss : this.g.name); box.className = 'talk ' + s.who + (s.face === 'angry' ? ' loud' : '') + (Lang.i === 2 ? ' en' : ''); box.style.setProperty('--n', s.who === 'b' ? '#5b2a86' : NATIONS[this.g.nation].color); this.write(0); $('.drama .taparea').setAttribute('aria-label', `${n.textContent}：${s.text}`);
    if (s.face === 'angry') Sound.taiko(.35); if (calm) this.n = s.text.length;
  },
  tap() { if (!this.on || this.t < .25) return; const s = this.L[this.i]; if (this.n < s.text.length) this.n = s.text.length; else this.step(); },
  close() {
    if (!this.on) return; this.on = false; const d = Save.d.drama || (Save.d.drama = {}); d[this.key(this.k, this.end)] = 1; Save.write(); $('#hud').hidden = this.hud; G3.ready = 0; const f = this.next; this.next = this.q = null; UI.hide(); f();
  },
  /* 擺角色與鏡頭 (由 G3.sync 呼叫)：說話的人拉近，對話框在畫面下方，所以臉要落在上半部 */
  stage(G, g, dt, t, eye, look) {
    const s = this.L[this.i], q = this.q, b = s.who === 'b', talk = this.n < s.text.length, V = G3.kit.V, nod = talk && !calm ? Math.sin(t * 15) : 0, gy = H / 2 - (HERO.y + OY), prev = this.L.slice(0, this.i).reverse().find(x => x.who !== s.who);
    G.pal(this.k); G.amb.color.set('#ffffff'); if (q.slide < 1) q.slide = Math.min(1, q.slide + dt * (calm ? 99 : 1.9));
    g.position.set(0, gy, HERO.z); g.rotation.set(0, 0, 0); const gf = b ? 'cool' : s.face || 'cool'; g.pose(t, { swing: 1, expr: gf, look: [0, b ? .5 : .12 + (nod * .16)] });
    q.nod = b ? nod * .045 : -.1; q.y = b && s.face === 'angry' && !calm ? -Math.abs(Math.sin(this.t * 9)) * 7 * Math.max(0, 1 - this.nt) : 0;
    G.pose(q, G.guest(q), dt, t, { expr: b ? s.face || 'normal' : prev && prev.face === 'scared' ? 'scared' : 'normal', lx: b ? 0 : .3, ly: b ? 0 : -.9 });
    const to = b ? 0 : 1; this.side = calm || this.t < .1 ? (this.t < .1 ? 0 : to) : (this.side || 0) + (to - (this.side || 0)) * Math.min(1, dt * 9); G.guest(q).position.x -= 215 * this.side; // 武將說話時 BOSS 連人帶椅滑到旁邊，髮型才不會擋住武將的臉
    const h = Game.headAt(q), by = H / 2 - h.y; if (this.t < (calm ? 0 : .75)) { eye.set(0, 170, G.D); return; } // 先看全景：BOSS 連人帶椅滑進來
    const dr = calm ? 0 : Math.min(this.nt, 4) * 9;
    if (b) { eye.set(-150, by + 40, 1010 - dr); look.set(0, by - 62, 0); } else { eye.set(210, gy + 185, 700 - dr); look.set(0, gy - 95, HERO.z); }
  },
  frame(dt) {
    this.t += dt; this.nt += dt; const s = this.L[this.i], was = Math.floor(this.n); if (this.t > (calm ? 0 : .7)) this.n = Math.min(s.text.length, this.n + dt * (Lang.i === 2 ? 60 : 30)); const n = Math.floor(this.n);
    if (n > was) { this.write(n); if (n % 3 === 1 && n < s.text.length) Sound.tone((s.who === 'b' ? 150 : VOICES[this.g.id] && this.g.id.match(/yueying|zhenji|sunshang|xiaoqiao/) ? 430 : 230) + n % 5 * 12, .05, 'triangle', .07); } else if (this.shown < n) this.write(n);
    $('.talk').classList.toggle('full', n >= s.text.length); $('.talk').classList.toggle('wait', this.t < (calm ? 0 : .7));
    Game.t += dt; G3.sync(dt); G3.r.render(G3.scene, G3.cam); if (!eco()) G3.pace(dt); const c = Game.c; c.setTransform(Game.k, 0, 0, Game.k, 0, 0); c.clearRect(0, 0, W, H);
  }
};
{ const frame = Game.frame; Game.frame = function (dt) { if (Drama.on) return Drama.frame(dt); frame.call(this, dt); };
  const push = Game.push; Game.push = function (d) { const r = this.run, q = r && r.q; push.call(this, d); if (r && r.bossDown && q && q.boss) r.bossQ = q; };
  const { play, result, brief } = UI;
  Object.assign(UI, {
    talk() { Drama.tap(); }, hush() { Drama.close(); },
    play() { const k = this.cur; if (Drama.has(k) && !Drama.seen(k)) Drama.run(+k, () => play.call(this)); else play.call(this); },
    drama(k) { if (Drama.has(k)) Drama.run(+k, () => this.brief(k)); },
    result(r) { if (r.win && r.bossQ && r.mode === 'story' && Drama.has(r.idx) && !Drama.seen(r.idx, true)) Drama.run(r.idx, () => result.call(this, r), r.bossQ); else result.call(this, r); },
    brief(k) { brief.call(this, k); if (Drama.has(k) && Drama.seen(k)) $('#menu .scroll').insertAdjacentHTML('beforeend', `<button class="btn yellow replay" data-go="drama:${k}">${Lang.tr("重看劇情")}</button>`); }
  });
}
