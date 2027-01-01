/* 自動試玩：用真的點、劃打完一關的士兵，回傳花掉的秒數，用來估時限。不會受傷、不出道具，遇到 BOSS 就停。
   用法：載入後 StageBot.run(關卡編號 0 起算, 種子)。StageBot.old(true) 換成 v50 以前的登場順序來比較。 */
const StageBot = {
  OLD: { p: { sway: 1, scratch: 2, sleep: 3, sneeze: 4, helmet: 5, phone: 6, guard: 7, stand: 8, spin: 9, bee: 10 }, t: { curl: 2, oil: 5, wire: 8 }, r: [...Array(13).fill(.45), .5, .5, .55, .55, .6, .65, .7, .5, .5, .55, .55, .6, .55, .55, .6, .6, .65, .6, .6, .65, .65, .7, .6, .65, .65, .7, .7, .65, .65, .7, .7, .75, .7, .7, .75, .75, .8] },
  old(on) {
    const S = this.keep || (this.keep = { st: STAGES.map(s => [s.pranks, s.texs, s.tex]), p: Object.keys(PRANKS).map(k => [k, PRANKS[k].from]), t: Object.keys(TEXTURES).map(k => [k, TEXTURES[k].from]), th: CFG.thickFrom });
    S.p.forEach(([k, v]) => PRANKS[k].from = on ? this.OLD.p[k] : v); S.t.forEach(([k, v]) => TEXTURES[k].from = on ? this.OLD.t[k] : v); CFG.thickFrom = on ? 4 : S.th; ORDERS.beard.from = on ? 4 : 10;
    STAGES.forEach((s, i) => { [s.pranks, s.texs, s.tex] = on ? [undefined, undefined, this.OLD.r[i]] : S.st[i]; });
  },
  run(i, seed = 1) {
    const R = Math.random, D = 1 / 30; let a = seed * 7919 + i; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const seen = { p: {}, t: {}, o: {} }; let n = 0, Q = [];
    try {
      Game.run = null; UI.hide(); Game.start(STAGES[i], i, gen('zhaoyun'), {}); const r = Game.run; r.hint = null; r.time = 900; let last = null;
      const line = (x, y, X, Y, k = 4) => { Q.push(() => Game.down({ x, y })); for (let j = 1; j <= k; j++) Q.push(() => Game.move({ x: x + (X - x) * j / k, y: y + (Y - y) * j / k })); Q.push(() => Game.up()); }, wait = k => { while (k--) Q.push(() => {}); };
      while (!r.boss && r.state !== 'bossin' && !r.over && n++ < 15000) {
        const q = r.q; r.invul = 9; r.itemT = 99; r.gauge = 0;
        if (q !== last) { last = q; Q = []; if (Game.stroke) Game.up(); if (q) { if (q.tex) seen.t[q.tex] = (seen.t[q.tex] || 0) + 1; seen.o[q.order] = 1; } }
        if (q && r.state === 'done') { if (!q.bye) { q.bye = 1; Q = []; if (Game.stroke) Game.up(); wait(10); line(180, 430, 400, 430); } }
        else if (q && r.state === 'cut') {
          if (q.act && q.act !== q.was) { seen.p[q.act] = (seen.p[q.act] || 0) + 1; Q = []; if (Game.stroke) Game.up(); wait(26); } q.was = q.act;
          if (!Q.length) {
            const h = Game.headAt(q), k = q.act;
            if (k === 'helmet') line(270, h.y, 270, h.y - 170); else if (k === 'spin') line(270 + q.side * 100, h.y, 270 - q.side * 100, h.y); else if (k === 'stand') line(270, h.y - 60, 270, h.y + 110);
            else if (k === 'phone' && q.phoneS) line(q.phoneS.x, q.phoneS.y, q.phoneS.x, q.phoneS.y, 1); else if (k === 'guard' && q.handS) { line(q.handS.x, q.handS.y, q.handS.x, q.handS.y, 1); wait(4); }
            else if (k === 'bee') { if (q.pk.rest && q.beeS) line(q.beeS.x - 8, q.beeS.y, q.beeS.x + 8, q.beeS.y, 2); else wait(2); } else if (k && k !== 'sway' && k !== 'sleep') wait(2);
            else if (q.tex === 'wire' && !(q.soft > 0)) { line(h.x, h.y - 70, h.x, h.y - 70, 1); wait(4); }
            else {
              const L = q.tufts.filter(t => t.alive && !t.keep && t.sx != null);
              if (!L.length) wait(1); else if (q.tex === 'curl' && q.order === 'all' && L.length > 2) { const t = pick(L), X = t.sx, Y = t.sy; Q.push(() => Game.down({ x: X + 45, y: Y })); for (let j = 1; j <= 20; j++) Q.push(() => Game.move({ x: X + Math.cos(j * .34) * 45, y: Y + Math.sin(j * .34) * 45 })); Q.push(() => Game.up()); wait(5); }
              else { L.sort(() => Math.random() - .5).slice(0, 3).forEach(t => line(t.sx - 9, t.sy, t.sx + 9, t.sy, 2)); wait(7); }
            }
          }
        }
        if (Q.length) Q.shift()(); if (r.over) break; Game.update(D); Game.t += D; G3.sync(D);
      }
      return { i: i + 1, T: +(900 - r.time).toFixed(1), done: r.done, n: r.stage.n, hits: r.hits, over: r.over, ...seen };
    } finally { Math.random = R; if (Game.stroke) Game.stroke = null; }
  },
  /* 整場試玩 (含 BOSS 與失誤)：who = WHO 的玩家類型。p = 看懂招式並應對的機率、slip = 每下手一次劃到臉的機率、gap = 兩下之間停幾格 (1/30 秒)。
     生命用完不會停，會記下來再補滿，所以一次就能看出「要花幾秒」和「會不會先死」。
     回傳 T 全部花的秒數 (已扣掉時鐘加的)、B 其中 BOSS 花的、dead 第一次用完生命的秒數、hits 士兵 / BOSS 階段扣的生命 */
  WHO: { good: { p: .88, slip: .006, gap: 6 }, mid: { p: .7, slip: .014, gap: 9 } },
  play(i, seed = 1, who = 'mid') {
    const R = Math.random, D = 1 / 30, V = this.WHO[who], fin0 = Game.finish; let a = seed * 7919 + i * 31; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const ok = (p = V.p) => Math.random() < p, hits = [0, 0], why = {}; let n = 0, slipN = -99, Q = [], dead = 0, T1 = 0, won = false, last = null, lastSk = null, was = null, full = 0;
    try {
      Game.run = null; UI.hide(); Game.start(STAGES[i], i, gen('zhaoyun'), {}); const r = Game.run; r.hint = null; r.time = 900; let h0 = 0;
      Game.finish = function (w, y) { if (w) { won = true; return fin0.call(this, w, y); } if (y === 'hp') { dead = dead || 900 - r.time; r.hp = CFG.hp; } };
      const lift = () => { Q = []; if (Game.stroke) Game.up(); }, wait = k => { while (k-- > 0) Q.push(() => {}); };
      const line = (x, y, X, Y, k = 4) => { Q.push(() => Game.down({ x, y })); for (let j = 1; j <= k; j++) Q.push(() => Game.move({ x: x + (X - x) * j / k, y: y + (Y - y) * j / k })); Q.push(() => Game.up()); };
      const bombs = t => r.items.some(b => b.k === 'bomb' && Math.hypot(b.x - t.sx, b.y - t.sy) < 85);
      const live = q => q.tufts.filter(t => t.alive && !t.keep && t.sx != null && !bombs(t)), slip = h => { Q.push(() => { slipN = n; }); line(h.x - 30, h.y + 20, h.x + 30, h.y + 20, 2); wait(12); };
      const cut = (q, L, m = 3, d = [1, 0]) => { const h = Game.headAt(q); if (ok(V.slip)) return slip(h); L.sort(() => Math.random() - .5).slice(0, m).forEach(t => line(t.sx - 9 * d[0], t.sy - 9 * d[1], t.sx + 9 * d[0], t.sy + 9 * d[1], 2)); wait(L.length ? V.gap : 1); };
      const skill = (q, s, h) => { // BOSS 招式
        const S = SKILL[s.k], k = s.k;
        if (['thunder', 'fire', 'charge', 'dagger', 'rocks'].includes(k)) return s.ok ? wait(1) : cut(q, live(q));
        if (k === 'halberd') { if (s.parry || s.hit) return wait(1); if (s.n && !s.re) { s.re = 1; s.ok = ok(); wait(8); } if (s.ok) line(270 + s.d * 110, 300, 270 - s.d * 110, 300); return wait(3); }
        if (k === 'clone') { if (!s.pick) return wait(1); if (!s.aim) { s.aim = 1; return wait(10); } const W0 = s.who.filter(Boolean), m = ok() ? q : pick(W0), p = Game.guestAt(m); line(p.x - 12, p.y, p.x + 12, p.y, 2); return wait(12); }
        if (k === 'tiger') { if (s.ok && s.x != null && s.u > .3) line(s.x - 120, s.y, s.x + 120, s.y, 3); else wait(1); return; }
        if (k === 'arrows') { const l = s.L.find(l => l.go && !l.off && !l.miss && l.x > 20 && l.x < 520); if (!l) return wait(1); if (l.ok == null && !(l.ok = ok(.5 + V.p / 2))) l.miss = 1; if (l.ok) { const u = .1 * 30 / 30, vx = (l.x1 - l.x0) / S.fly * u, vy = (l.y1 - l.y0) / S.fly * u; line(l.x + vx, l.y + vy - 55, l.x + vx, l.y + vy + 55, 3); } return; }
        if (k === 'talisman') { const l = s.L.find(l => !l.off); if (l) line(l.sx, l.sy - 35, l.sx, l.sy + 55, 3); return wait(V.gap); }
        if (k === 'ice') { line(h.x, h.y - 60, h.x, h.y - 60, 1); return wait(4); }
        if (k === 'poison') { const f = s.P.find(f => f.on === 1); if (f) line(f.x - 110, f.y, f.x + 110, f.y, 5); return wait(3); }
        if (k === 'dance') { const o = BOSS_SK.dance.off(s, S), t = live(q)[0]; if (o < .09 && t && s.b !== s.try) { s.try = s.b; if (ok()) { Q.push(() => { Game.down({ x: t.sx - 5, y: t.sy }); Game.move({ x: t.sx + 5, y: t.sy }); Game.up(); }); } } return wait(1); }
        if (k === 'chain') { const P = s.L.filter(t => t.sx != null).map(t => [t.sx, t.sy]); Q.push(() => Game.down({ x: P[0][0], y: P[0][1] })); const good = ok(); P.forEach(([x, y], j) => { if (!good && j === 2) return; const [X, Y] = P[Math.max(0, j - 1)]; for (let m = 1; m <= 3; m++) Q.push(() => Game.move({ x: X + (x - X) * m / 3, y: Y + (y - Y) * m / 3 })); }); const e = P[P.length - 1]; Q.push(() => Game.move({ x: e[0] + 6, y: e[1] + 6 })); Q.push(() => Game.up()); return wait(14); }
        if (k === 'flood') { const L = live(q).filter(t => t.sy < s.y - 4); return cut(q, L, 2); }
        if (k === 'dodge') { if (s.block) return wait(1); if (s.seen !== s.i) { s.seen = s.i; return wait(5); } return cut(q, live(q), 2); }
        if (k === 'read') return cut(q, live(q), 2, ok() ? (s.bad[0] ? [0, pick([1, -1])] : [pick([1, -1]), 0]) : s.bad);
        if (k === 'stealth') { cut(q, live(q), 1); return wait(8); }
        cut(q, live(q)); // heal、rattan：照常剪
      };
      while (!r.over && n++ < 24000) {
        const q = r.q; if (r.hits !== h0) { const b = q && q.boss ? 1 : 0, w = b && q.sk ? q.sk.k : q && q.act || (n - slipN < 12 ? "slip" : "臉"); hits[b] += r.hits - h0; why[(b ? 'B' : '') + w] = (why[(b ? 'B' : '') + w] || 0) + 1; h0 = r.hits; }
        if (q !== last) { last = q; lastSk = null; lift(); if (q && q.boss && !T1) T1 = 900 - r.time; }
        if (r.musouT || r.cut) lift();
        else if (q && r.state === 'done') { if (!q.boss && !q.bye) { q.bye = 1; lift(); wait(V.gap + 4); line(180, 430, 400, 430); } }
        else if (q && r.state === 'cut') {
          full = r.gauge >= 100 ? full + 1 : 0; if (full > 24) { full = 0; lift(); Game.musou(); }
          const s = q.sk; if (s && s !== lastSk) { lastSk = s; s.ok = ok(); lift(); wait(s.ok || !SKILL[s.k].cost ? 14 : 50); }
          if (q.act !== was && q.act) { lift(); const h = Game.headAt(q); if (ok((1 - V.p) * .08)) { wait(20); slip(h); } else wait(26); } was = q.act;
          const it = r.items.find(b => b.k !== 'bomb' && !b.gone && b.x > 60 && b.x < 480 && b.want !== 0); if (it && it.want == null) it.want = ok(V.p * .6) ? 1 : 0;
          if (!Q.length && it && it.want && !s && !q.act) { it.want = 0; const vx = it.vx * .1; line(it.x + vx - 12, it.y, it.x + vx + 12, it.y, 2); wait(4); }
          if (!Q.length) {
            const h = Game.headAt(q), k = q.act;
            if (s) skill(q, s, h);
            else if (k === 'helmet') line(270, h.y, 270, h.y - 170); else if (k === 'spin') line(270 + q.side * 100, h.y, 270 - q.side * 100, h.y); else if (k === 'stand') line(270, h.y - 60, 270, h.y + 110);
            else if (k === 'phone' && q.phoneS) line(q.phoneS.x, q.phoneS.y, q.phoneS.x, q.phoneS.y, 1); else if (k === 'guard' && q.handS) { line(q.handS.x, q.handS.y, q.handS.x, q.handS.y, 1); wait(4); }
            else if (k === 'bee') { if (q.pk.rest && q.beeS) line(q.beeS.x - 8, q.beeS.y, q.beeS.x + 8, q.beeS.y, 2); else wait(2); } else if (k && k !== 'sway' && k !== 'sleep') wait(2);
            else if (q.tex === 'wire' && !(q.soft > 0)) { line(h.x, h.y - 70, h.x, h.y - 70, 1); wait(4); }
            else {
              const L = live(q); if (q.tex === 'curl' && q.order === 'all' && L.length > 2) { const t = pick(L), X = t.sx, Y = t.sy; Q.push(() => Game.down({ x: X + 45, y: Y })); for (let j = 1; j <= 20; j++) Q.push(() => Game.move({ x: X + Math.cos(j * .34) * 45, y: Y + Math.sin(j * .34) * 45 })); Q.push(() => Game.up()); wait(5); }
              else cut(q, L);
            }
          }
        }
        if (Q.length) Q.shift()(); if (r.over) break; Game.update(D); Game.t += D; G3.sync(D);
      }
      const T = 900 - r.time; return { i: i + 1, who, won, T: +T.toFixed(1), B: +(T - T1).toFixed(1), dead: +dead.toFixed(1), hits, why };
    } finally { Math.random = R; Game.finish = fin0; Game.stroke = null; }
  }
};
