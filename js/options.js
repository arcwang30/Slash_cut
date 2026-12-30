/* 設定 (語言、音量、省電) 與 CREDIT */
const eco = () => !!Save.d.opt.eco;   // 省電模式：30fps、降解析度、關陰影、碎髮減半
const perf = () => !eco() && Save.d.opt.gfx === 'perf';   // 效能：維持 60fps，不夠快就再降解析度，不降 fps
const lite = () => eco() || perf();
Object.assign(UI, {
  from: 'hub', crFrom: 'hub',
  settings(from) {
    if (from) this.from = from; const o = Save.d.opt;
    const bars = (k, n) => `<div class="vol"><b>${n}</b><button class="step" data-go="vol:${k}-" aria-label="調小${n}">−</button><div class="bars">${[1, 2, 3, 4, 5].map(i => `<button class="${i <= o[k] ? 'on' : ''}" style="--h:${i}" data-go="vol:${k}${i}" aria-label="${n}：第 ${i} 段" aria-pressed="${i === o[k]}"></button>`).join('')}</div><button class="step" data-go="vol:${k}+" aria-label="調大${n}">＋</button><em>${o[k] || '靜音'}</em></div>`;
    this.show(`${this.head('設定', 'optback')}<article class="opt"><h2>語言</h2><div class="langs" data-raw>${LANGS.map(l => `<button class="btn ${l.id === o.lang ? '' : 'yellow'}" lang="${l.html}" aria-pressed="${l.id === o.lang}" data-go="lang:${l.id}">${l.name}</button>`).join('')}</div></article>
    <article class="opt"><h2>聲音</h2>${bars('bgm', '音樂')}${bars('sfx', '音效')}<small>含武將喊聲</small></article>
    <article class="opt"><h2>畫面</h2><div class="langs two">${[['quality', '畫質'], ['perf', '效能']].map(([k, n]) => `<button class="btn ${k === (o.gfx || 'quality') ? '' : 'yellow'}" aria-pressed="${k === (o.gfx || 'quality')}" data-go="gfx:${k}">${n}</button>`).join('')}</div><p>${o.eco ? '省電模式開啟中，以每秒 30 幀為準。' : o.gfx === 'perf' ? '降低畫質，優先維持每秒 60 幀。' : '畫面最細緻，手機跑不順時會自動調降。'}</p></article>
    <article class="opt row"><div><h2>省電模式</h2><p>降為每秒 30 幀並簡化畫質，手機較省電、不易發燙。</p></div><button class="switch ${o.eco ? 'on' : ''}" role="switch" aria-checked="${!!o.eco}" aria-label="省電模式" data-go="eco"><i></i><span>${o.eco ? '開' : '關'}</span></button></article>
    ${Game.run ? '' : '<button class="btn blue" data-go="credit:settings">CREDIT</button>'}`, 'opts');
  },
  redo(go) { const y = $('#menu').scrollTop; this.settings(); $('#menu').scrollTop = y; const b = $(`#menu [data-go="${go}"]`); if (b) b.focus({ preventScroll: true }); },
  lang(id) { Save.d.opt.lang = id; Save.write(); Lang.set(id); this.redo('lang:' + id); },
  vol(a) { const o = Save.d.opt, k = a.slice(0, 3), x = a[3]; o[k] = clamp(x === '-' ? o[k] - 1 : x === '+' ? o[k] + 1 : +x, 0, 5); Save.write(); Sound.apply(); if (k === 'bgm') Sound.sample(); else Sound.ok(); this.redo('vol:' + a); },
  gfx(k) { const o = Save.d.opt; o.gfx = k; if (k === 'perf') o.eco = false; Save.write(); G3.low = G3.pn = G3.ps = 0; Game.resize(); this.redo('gfx:' + k); }, // 效能要 60fps，和省電的 30fps 不能同時用
  eco() { Save.d.opt.eco = !Save.d.opt.eco; Save.write(); G3.low = G3.pn = G3.ps = 0; Game.resize(); this.redo('eco'); },
  optback() { if (Game.run) { Game.run.paused = false; this.pause(); } else this[this.from](); },

  credit(from) {
    if (from) this.crFrom = from; const L = [], add = (cls, h) => L.push(`<div class="cr ${cls}" style="--d:${L.length}">${h}</div>`);
    add('art', `<canvas data-gen="${Save.d.general || 'guanyu'}" data-expr="happy" aria-hidden="true"></canvas><b>亂剪無雙</b><span data-raw>SLASH CUT</span>`);
    add('box', '<h3>企劃・製作</h3><b class="big" data-raw>Arc Wang</b>');
    add('box', '<h3>樂曲・音效</h3><b>全曲原創（AI 協助製作）</b>');
    add('box', '<h3>特別感謝</h3><p class="names" data-raw><b>大王KUNI</b><b>Kelvin Lo</b><b>Bubu Lin</b><b>KT Lee</b><b>國見比呂</b></p>');
    add('box small', '<h3>使用的開放原始碼</h3><p data-raw>three.js © three.js authors (MIT)<br>Noto Sans / Serif TC / JP, Dela Gothic One (SIL OFL 1.1)</p>');
    add('', '<p>※ 美術使用 AI 工具輔助製作</p><p class="copy" data-raw>© 2026 Arc Concept Games</p>');
    this.show(`${this.head('製作名單', this.crFrom)}${L.join('')}<a class="btn blue fb" href="https://www.facebook.com/profile.php?id=61594197187795" target="_blank" rel="noopener noreferrer">Facebook 粉絲團</a>`, 'credits');
  }
});

/* 軍寮、暫停畫面加上入口 */
{ const hub = UI.hub, pause = UI.pause;
  UI.hub = function () { hub.call(this); const n = $('#menu .grid'); if (n) n.insertAdjacentHTML('beforeend', '<button class="btn yellow" data-go="settings:hub">設定</button><button class="btn yellow" data-go="credit:hub">CREDIT</button>'); };
  UI.pause = function () { pause.call(this); const b = $('#menu .modal [data-go=hub]'); if (b && !$('#menu .modal [data-go=settings]')) b.insertAdjacentHTML('beforebegin', '<button class="btn blue" data-go="settings">設定</button>'); };
}
