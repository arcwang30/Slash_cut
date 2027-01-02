/* 過關流程壓力測試 (不隨遊戲載入)：直接跳到 BOSS，在絕招進行到一半或無雙中把最後一撮剪掉，再跑到結算頁。需要先載入 gpu-probe.js (用它的錯誤清單)。
   Fin.one(關卡, 絕招代號或 'musou'|''，出招後幾秒剪完) → 結果；錯誤在 Gpu.RES。 */
window.Fin = {
  kinds(i) { const b = STAGES[i].boss, k = b.skill; return [...new Set(['', 'musou', ...(!k ? [] : k === 'mix' ? b.mix : k === 'magic' ? ['thunder', 'halberd', 'clone'] : [k])])]; },
  one(i, kind, wait = .8, lose) {
    const D = 1 / 30, c = Game.c, loop = Game.frame, err = (f, t) => { try { return f(); } catch (e) { const s = `${i + 1}/${kind}/${t} ${e.message} @${(e.stack || '').split('\n').slice(1, 4).map(x => x.trim().replace(/http.*\//, '')).join(' < ')}`; if (!Gpu.RES.includes(s)) Gpu.RES.push(s); } };
    let n = 0; const step = t => { err(() => loop.call(Game, D), t); n++; }; Game.frame = () => {}; Drama.on && Drama.close(); Game.run = null; UI.hide(); Game.start(STAGES[i], i, gen(pick(GENERALS).id), {}); const r = Game.run; r.hint = null; r.hp = 99; r.done = r.stage.n; r.state = 'done'; Game.next(); r.st = .5; r.skipIn = true;
    while (r.state === 'bossin' && n < 200) step('in'); const q = r.q; q.phase = q.boss.phases; q.skillT = 99; q.nextAct = 99;
    if (kind === 'musou') { r.gauge = 100; err(() => Game.musou(), 'musou'); while (r.cut && n < 300) step('cutin'); } else if (kind) { const s0 = q.boss.skill; err(() => { if (s0 === 'mix' || s0 === 'magic') { const P = pick; } Game.startSkill(q); }, 'skill'); }
    for (let k = 0; k < wait / D; k++) step('wait'); const was = q.sk ? q.sk.k : ''; const s = () => ({ pts: [], hair: new Set(), n: 0, sx: 0, sy: 0, x: 270, y: 400, t0: Game.t });
    for (let g = 0; g < 400 && !r.over; g++) { if (r.state === 'cut') { q.nextAct = 99; const t = q.tufts.find(t => t.alive && !t.keep); if (t) { t.hp = 1; err(() => Game.cutTuft(q, t, s()), 'cut'); } } if (g % 3 === 0 || r.state !== 'cut') step('kill'); }
    if (lose) { const x = G3.r.getContext().getExtension('WEBGL_lose_context'); this.x = x || this.x; x.loseContext(); }
    for (let g = 0; g < 700 && !(r.shown && !Drama.on && document.querySelector('#menu .modal')); g++) { step(Drama.on ? 'drama' : 'over'); if (Drama.on && Drama.t > 1) err(() => Drama.tap(), 'tap'); }
    const end = (document.querySelector('#menu .modal h2') || {}).textContent || ''; Game.frame = loop; return { i: i + 1, kind, was, end, over: r.over, win: r.win };
  }
};
