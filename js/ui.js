/* 選單流程：標題 → 所屬國 → 武將 → 軍寮(主選單) → 關卡 → 任務 → 遊戲 → 結算。存檔在本機瀏覽器。 */
const Save = {
  key: 'ranjian-save-v1',
  d: { nation: '', general: '', owned: [], coins: 300, stars: {}, best: {}, inv: { life: 1, sand: 0, oil: 1, pill: 0 }, rank: [], day: '', streak: 0, tutorial: false, unlocked: false, album: {}, albumNew: [], pranks: {}, fac: { chair: 0, lamp: 0, sign: 0 }, deco: { own: [], tool: "", fx: "", cape: "", chair: "", head: "", back: "", suit: "", frame: "", title: "" }, opt: { lang: "", bgm: 4, sfx: 4, eco: false, gfx: "quality" } },
  load() { const o = this.d.opt; try { Object.assign(this.d, JSON.parse(localStorage.getItem(this.key) || '{}')); } catch (e) {} this.d.opt = { ...o, ...this.d.opt }; },
  write() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) {} }
};
const $ = s => document.querySelector(s);
const gen = id => GENERALS.find(g => g.id === id);
const starRow = n => '<span class="stars" role="img" aria-label="' + n + ' 顆星">' + [0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}">★</i>`).join('') + '</span>';

const UI = {
  gear: {},
  show(html, cls = '') {
    const m = $('#menu'); m.className = 'menu ' + cls; m.innerHTML = html; m.hidden = false; m.scrollTop = this.foldY = 0;
    this.fold(); clearTimeout(this.foldT); this.foldT = setTimeout(() => this.fold(), 50); this.paint(m); // 翻譯或後補的內容會讓頁面變長，稍後再檢查一次
  },
  /* 內容放不下時，只讓頁首與頁籤以外的部分捲動；iPhone 拉過頭時頁首才不會跟著跑 */
  fold() {
    const m = $('#menu'), bar = m.firstElementChild; if (!bar || !bar.matches('.bar') || m.querySelector(':scope>.pane') || m.scrollHeight <= m.clientHeight + 1) return;
    const L = [...m.children].filter(e => !e.matches('.bar,.natabs,.achtabs,.shoptabs,.prog,.modal,.dock,.navbar,[data-go=play],[data-go=teach]')), p = document.createElement('div'); p.className = 'pane'; L[0].before(p); p.append(...L); p.scrollTop = this.foldY;
  },
  scroller() { return $('#menu>.pane') || $('#menu'); },
  paint(m) {
    const L = [...m.querySelectorAll('canvas[data-gen]')], one = v => { if (v.dataset.fit) return v.dataset.wait = G3.hero.paint(v, gen(v.dataset.gen)) ? '' : '1'; v.width = v.height = 320; const c = v.getContext('2d'); c.translate(160, 172); c.scale(.82, .82); Art.drawGeneral(c, gen(v.dataset.gen), { t: .8, swing: 1, dir: 1, expr: v.dataset.expr || 'cool' }); }; L.splice(0, 3).forEach(one);
    const next = () => { const v = L.shift(); if (v && v.isConnected) { one(v); setTimeout(next, 16); } }; setTimeout(next, 60); // 頭像多時一張一張畫，畫面才不會卡住
    m.querySelectorAll('canvas[data-item]').forEach(v => { v.width = v.height = 112; const c = v.getContext('2d'); c.translate(54, 58); c.scale(1.25, 1.25); Art.drawItem(c, v.dataset.item); });
  },
  hide() { $('#menu').hidden = true; $('#menu').innerHTML = ''; },
  head(t, back) { this.at = [t, back]; return `<header class="bar"><h1>${t}</h1><span class="coin" aria-label="金幣 ${Save.d.coins}"><b>金</b>${Save.d.coins}</span></header>`; },

  title() { Game.run = null; $('#hud').hidden = true; Sound.stopBgm(); this.show(`<div class="titlebtns"><button class="btn big" data-go="${Save.d.general ? 'hub' : 'nation'}">開始理髮</button><p>戰國搞笑斬擊理髮遊戲</p></div>`, 'title'); },
  nation() {
    this.show(`${this.head('選擇所屬國', 'title')}<div class="nations">${Object.entries(NATIONS).map(([k, n]) => `<button class="nation" style="--n:${n.color};--nd:${n.dark}" data-go="general:${k}"><span class="kanji" data-raw>${n.name}</span><span class="motto">${n.motto}<small>${GENERALS.filter(g => g.nation === k).map(g => g.name).join('・')}</small></span></button>`).join('')}</div>`);
  },
  card(g, btn) { const n = NATIONS[g.nation]; return `<article class="card" style="--n:${n.color}"><canvas data-gen="${g.id}" aria-hidden="true"></canvas><div><h2>${g.name}<em>${n.name}</em></h2><p class="tool">${g.tool}</p><p>${g.perkText}</p><p class="mu"><b>${g.mu.name}</b><span>${g.mu.desc}</span></p>${btn}</div></article>`; },
  general(k) { this.show(`${this.head('選擇武將', 'nation')}<div class="list">${GENERALS.filter(g => g.nation === k).map(g => this.card(g, `<button class="btn" data-go="pick:${g.id}">就決定是你</button>`)).join('')}</div>`); },
  pick(id) { const d = Save.d; d.general = id; d.nation = gen(id).nation; if (!d.owned.includes(id)) d.owned.push(id); Save.write(); this.hub(); },

  hub() {
    Game.run = null; $('#hud').hidden = true; Sound.stopBgm(); const d = Save.d, g = gen(d.general); if (!g) return this.nation(); this.peek = g.id;
    this.show(`${this.head('武將軍寮', 'title')}<section class="hero" aria-label="按住左右滑動可旋轉武將"></section>
    <nav class="grid"><button class="btn big wide" data-go="map">劇情模式</button><button class="btn blue" data-go="achieve">成就</button><button class="btn blue" data-go="facility">店面佈置</button><div class="minor"><button data-go="settings:hub">設定</button><button data-go="credit:hub">CREDIT</button><button data-go="title">標題</button></div></nav>`); this.hero(0);
    const day = new Date().toLocaleDateString('sv'); if (d.day !== day) this.daily(day);
  },
  /* 軍寮的武將：按住左右滑動旋轉 3D 角色，點箭頭換人並立刻出戰。只列出已擁有的武將，只有一位時不顯示箭頭；招募在「武將整備」 */
  mine() { return GENERALS.filter(g => g.id === Save.d.general || Save.d.owned.includes(g.id)); },
  hero(d) {
    const h = $('#menu .hero'), g = gen(this.peek), n = NATIONS[g.nation], L = this.mine(); if (!h) return; h.style.setProperty('--n', n.color); h.className = 'hero';
    h.querySelectorAll('canvas').forEach(v => v.width = v.height = 1); h.innerHTML = `<canvas data-gen="${g.id}" data-fit="1" aria-hidden="true"></canvas><div class="say">${g.cry}</div>${L.length > 1 ? `<button class="turn l" data-go="turn:-1" aria-label="上一位武將">◀</button><button class="turn r" data-go="turn:1" aria-label="下一位武將">▶</button><span class="count" data-raw>${L.indexOf(g) + 1} / ${L.length}</span>` : ''}<div class="plate"><b>${g.name}</b><span>${g.tool}</span></div>`;
    this.paint(h); const v = h.querySelector('canvas'); if (d && !calm) v.animate([{ transform: `translateX(calc(-50% + ${d * 320}px))`, opacity: 0 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 200, easing: 'ease-out' });
    G3.faces(); // 先載好 15 位的頭像，切換才不會等
    const blink = ms => { clearTimeout(this.winkT); this.winkT = setTimeout(() => { if (!v.isConnected || Game.run) return; if (!document.hidden && !job) G3.hero.wink(v, () => yaw); blink(Math.random() < .2 ? 330 : rnd(2400, 4600)); }, ms); }; // 每 2～5 秒眨一次，偶爾連眨兩下
    let s = null, yaw = -.32, job = 0; const w = () => 540 / $('#stage').getBoundingClientRect().width; clearTimeout(this.heroT); this.heroT = setTimeout(() => { if (h.isConnected && v.isConnected && !Game.run) { G3.hero.open(g); G3.hero.draw(v, yaw); blink(rnd(900, 2200)); } }, v.dataset.wait ? 230 : 700); // 停下來後先建好模型，一滑就能轉，畫面也換成更清楚的版本
    const spin = () => { job = 0; if (!v.isConnected) return; G3.hero.open(g); G3.hero.draw(v, yaw); };
    h.onpointerdown = e => { if (s || e.target.closest('button')) return; s = { x: e.clientX, y: yaw, id: e.pointerId, on: false }; };
    h.onpointermove = e => { if (!s || s.id !== e.pointerId) return; const x = (e.clientX - s.x) * w(); if (!s.on && Math.abs(x) > 6) { s.on = true; h.setPointerCapture(e.pointerId); } if (s.on) { yaw = s.y + x * .012; if (!job) job = requestAnimationFrame(spin); } };
    h.onpointerup = h.onpointercancel = e => { if (s && s.id === e.pointerId) s = null; };
  },
  turn(d) { d = +d; const L = this.mine(); if (L.length < 2) return; const g = L[(L.findIndex(x => x.id === this.peek) + d + L.length) % L.length]; this.peek = Save.d.general = g.id; Save.d.nation = g.nation; Save.write(); this.hero(d); },
  daily(day) {
    const d = Save.d, y = new Date(); y.setDate(y.getDate() - 1); d.streak = d.day === y.toLocaleDateString('sv') ? d.streak + 1 : 1; d.day = day;
    const s = Math.min(7, d.streak), coin = 80 + s * 40, it = s % 3 === 0 ? pick(SHOP) : null; d.coins += coin; if (it) d.inv[it.id]++; Save.write();
    this.modal(`<h2>每日回饋</h2><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${i <= s ? 'on' : ''}">${i}</span>`).join('')}</div><p>連續登入 ${d.streak} 天，獲得 <b>${coin}</b> 金幣${it ? `與「${it.name}」` : ''}。</p><button class="btn" data-go="hub">收下</button>`);
  },
  modal(h) { const x = document.createElement('div'); x.className = 'modal'; x.innerHTML = `<div class="panel" role="dialog" aria-modal="true">${h}</div>`; const m = $('#menu'); x.style.cssText = `top:${m.scrollTop}px;height:${m.clientHeight}px;bottom:auto`; m.append(x); /* 清單捲動後也要蓋在目前看到的畫面上；背後的清單由 css 鎖住不捲 */ x.querySelector('button')?.focus({ preventScroll: true }); },

  // map (章節選擇)、chap (章節內 10 關) 在 chapter.js
  unlock() { Save.d.unlocked = true; Save.write(); this.map(); },
  /* 挑戰任務暫時沒有入口 (軍寮按鈕改成「成就」，見 achieve.js)，頁面先留著 */
  challenge() { this.show(`${this.head('挑戰任務', 'hub')}<div class="list">${CHALLENGES.map(c => `<article class="scroll"><h2>${c.name}</h2><dl><dt>任務目標</dt><dd>${c.goal}</dd><dt>失敗條件</dt><dd>${c.lose}，或生命歸零</dd></dl><button class="btn" data-go="brief:${c.id}">接下任務</button></article>`).join('')}</div>`); },
  stage(k) { return CHALLENGES.find(c => c.id === k) || STAGES[+k]; },
  brief(k) {
    const s = this.stage(k), ch = !!s.mode; this.gear = {}; this.cur = k;
    this.show(`${this.head(ch ? '挑戰任務' : '第 ' + (+k + 1) + ' 關', ch ? 'challenge' : 'chap:' + Chapter.of(+k))}<article class="scroll"><h2>${s.name}</h2>${ch ? '' : starRow(Save.d.stars[k] || 0)}<dl><dt>任務目標</dt><dd>${ch ? s.goal : `剪完 ${s.n} 位士兵，再剪好 BOSS「${s.boss.name}」`}</dd><dt>限制時間</dt><dd>${s.sec} 秒</dd><dt>失敗條件</dt><dd>${ch ? s.lose : '時間到'}，或生命歸零</dd></dl></article>
    <h2 class="sub">攜帶道具</h2><div class="gear">${SHOP.map(i => `<button aria-pressed="false" data-gear="${i.id}" ${Save.d.inv[i.id] ? '' : 'disabled'}><canvas data-item="${i.icon}" aria-hidden="true"></canvas><b>${i.name}</b><small>持有 ${Save.d.inv[i.id]}</small></button>`).join('')}</div><button class="btn big wide" data-go="play">開剪！</button>`);
  },
  play() { const k = this.cur, s = this.stage(k); for (const i in this.gear) if (this.gear[i]) Save.d.inv[i]--; Save.write(); this.hide(); Game.start(s, s.mode ? -1 : +k, gen(Save.d.general), this.gear); this.gear = {}; },

  /* 武將整備：上面是名冊 (依國籍分頁)，點頭像後下方顯示能力、無雙與出戰；3D 鈕看模型。出戰、招募或看完模型回來時，留在原本的分頁、武將與捲動位置 */
  roster(tab) {
    const d = Save.d, T = [['all', '全部'], ...Object.entries(NATIONS).map(([k, n]) => [k, n.name])], old = $('#menu .natabs') ? this.scroller().scrollTop : this.rosterY || 0, keep = tab == null; if (tab) this.rosterTab = tab; const cur = this.rosterTab || 'all', of = k => GENERALS.filter(g => k === 'all' || g.nation === k); this.rosterY = 0; if (tab === 'all' || !this.rosterSel) this.rosterSel = d.general; if (!of(cur).some(g => g.id === this.rosterSel)) this.rosterSel = (of(cur).find(g => g.id === d.general) || of(cur)[0]).id;
    this.show(`${this.head('武將整備', 'hub')}<div class="natabs">${T.map(([k, n]) => `<button class="btn" style="--t:${k === 'all' ? '#7b4bb3' : NATIONS[k].color}" aria-pressed="${k === cur}" data-go="roster:${k}"><span>${n}</span><small data-raw>${of(k).filter(g => d.owned.includes(g.id)).length}/${of(k).length}</small></button>`).join('')}</div><div class="book">${of(cur).map(g => `<button class="${d.owned.includes(g.id) ? '' : 'no'}" style="--n:${NATIONS[g.nation].color}" aria-pressed="${g.id === this.rosterSel}" data-go="face:${g.id}"><canvas data-gen="${g.id}" aria-hidden="true"></canvas>${d.general === g.id ? '<i class="now">出戰中</i>' : d.owned.includes(g.id) ? '' : `<i>${CFG.unlockCost} 金</i>`}<b>${g.name}</b></button>`).join('')}</div><section class="dock" aria-live="polite"></section>`); this.dock(); if (keep) this.scroller().scrollTop = old;
  },
  face(id) { this.rosterSel = id; document.querySelectorAll('#menu .book button').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === 'face:' + id)); this.dock(); },
  dock() { // 選到的武將
    const d = Save.d, g = gen(this.rosterSel), x = $('#menu .dock'); x.style.setProperty('--n', NATIONS[g.nation].color);
    x.innerHTML = `<button class="look" data-go="look:${g.id}" aria-label="看 3D 模型"><canvas data-gen="${g.id}" aria-hidden="true"></canvas><i aria-hidden="true">3D</i></button><div><h2><span>${g.name}</span><small>${g.tool}</small></h2><p class="kv"><b>能力</b><span>${g.perkText}</span></p><p class="kv"><b class="m">無雙</b><span>${g.mu.name}</span></p></div>${d.general === g.id ? '<button class="btn blue" disabled>出戰中</button>' : d.owned.includes(g.id) ? `<button class="btn" data-go="use:${g.id}">出戰</button>` : `<button class="btn blue" data-go="hire:${g.id}" ${d.coins < CFG.unlockCost ? 'disabled' : ''}>招募 ${CFG.unlockCost} 金</button>`}`; this.paint(x);
  },
  look(id) { this.rosterY = this.scroller().scrollTop; G3.viewer = null; this.viewer(id); G3.viewer.from = 'roster'; },
  use(id) { Save.d.general = id; Save.write(); this.roster(); },
  hire(id) { const d = Save.d; if (d.coins >= CFG.unlockCost && !d.owned.includes(id)) { d.coins -= CFG.unlockCost; d.owned.push(id); Save.write(); Sound.item(); } this.roster(); },
  shop() { const d = Save.d; this.show(`${this.head('冒險商店', 'hub')}<div class="list">${SHOP.map(i => `<article class="ware"><canvas data-item="${i.icon}" aria-hidden="true"></canvas><div><h2>${i.name}</h2><p>${i.desc}</p><small>持有 ${d.inv[i.id]}</small></div><button class="btn yellow" data-go="buy:${i.id}" ${d.coins < i.cost ? 'disabled' : ''}>${i.cost} 金</button></article>`).join('')}</div><p class="note">現金儲值 (IAP) 尚未接上。金幣可從關卡與每日回饋取得。</p>`); },
  buy(id) { const i = SHOP.find(s => s.id === id), d = Save.d; if (d.coins >= i.cost) { d.coins -= i.cost; d.inv[id]++; Save.write(); Sound.item(); } this.shop(); },
  rank() { const L = Save.d.rank; this.show(`${this.head('排行榜', 'hub')}<p class="note">目前只記錄這台裝置的前 10 名，線上排行需要伺服器。</p>${L.length ? `<ol class="rank">${L.map(r => `<li><b>${r.score.toLocaleString('en-US')}</b><span>${r.g}・${r.s}</span><em>${r.c} COMBO</em></li>`).join('')}</ol>` : '<p class="empty">還沒有紀錄。剪完一關就會上榜。</p>'}`); },

  pause() { const r = Game.run; if (!r || r.over || r.paused) return; r.paused = true; Game.stroke = null; Sound.stopBgm(); this.show('', 'veil'); this.modal(`<h2>暫停</h2><button class="btn" data-go="resume">繼續剪</button><button class="btn blue" data-go="brief:${this.cur}">重新開始</button><button class="btn blue" data-go="hub">回軍寮</button>`); },
  resume() { this.hide(); if (Game.run) Game.run.paused = false; Sound.startBgm(); },
  result(r) {
    const d = Save.d, key = r.idx < 0 ? r.stage.id : r.idx, left = r.time / r.time0, stars = r.win ? 1 + (r.hits <= 1) + (r.hits === 0) + (left > .25) + (left > .4) : 0; // 滿分 5 星：過關、失誤 1 次內、零失誤、剩餘時間 25%、40%
    const coin = Math.round((r.score / CFG.scorePerCoin + stars * 36) * (r.P.coin || 1)) + (r.loot || 0), first = r.score > (d.best[key] || 0); d.coins += coin; r.coin = coin; if (first) d.best[key] = r.score; if (r.idx >= 0) d.stars[r.idx] = Math.max(d.stars[r.idx] || 0, stars);
    d.rank.push({ score: r.score, g: r.g.name, s: r.stage.name, c: r.best }); d.rank.sort((a, b) => b.score - a.score); d.rank.length = Math.min(10, d.rank.length); Save.write();
    const nx = r.idx >= 0 && r.win && STAGES[r.idx + 1]; this.show('', 'veil');
    this.modal(`<h2 class="${r.win ? 'win' : 'lose'}">${r.win ? '理髮成功' : '理髮失敗'}</h2>${starRow(stars)}<dl class="sum"><dt>積分</dt><dd>${r.score.toLocaleString('en-US')}${first ? ' <i>新紀錄</i>' : ''}</dd><dt>最高 COMBO</dt><dd>${r.best} 斬</dd><dt>最強一刀</dt><dd>${r.bestN || 0} 斬</dd>${r.mode === 'story' ? `<dt>會心一擊</dt><dd>${r.crits || 0} 次</dd>` : ''}<dt>完成客人</dt><dd>${r.done + (r.bossDown ? 1 : 0)} 人</dd><dt>失誤</dt><dd>${r.hits} 次</dd><dt>獲得金幣</dt><dd class="coinrow">+${coin}</dd></dl>${nx ? `<button class="btn" data-go="brief:${r.idx + 1}">下一關</button>` : ''}<button class="btn ${nx ? 'blue' : ''}" data-go="brief:${key}">再剪一次</button><button class="btn blue" data-go="hub">回軍寮</button>`);
  }
};

addEventListener('DOMContentLoaded', () => {
  if (!window.G3) return;   // 3D 引擎沒載到，scene3d.js 會顯示提示
  Save.load(); Lang.init(); Game.boot($('#game'));
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; Sound.init(); Sound.click();
    if (b.dataset.gear) { const k = b.dataset.gear, on = UI.gear[k] = !UI.gear[k]; b.setAttribute('aria-pressed', on); return; }
    if (b.dataset.go) { const [f, a] = b.dataset.go.split(':'); UI[f](a); }
  });
  $('#musou').addEventListener('click', () => { Game.musou(); $('#musou').blur(); });
  $('#pause').addEventListener('click', () => UI.pause());
  document.addEventListener('visibilitychange', () => { if (document.hidden) UI.pause(); });
  UI.title();
});
