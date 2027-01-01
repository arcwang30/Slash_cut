/* 版面樣板 (不會放進遊戲)：武將整備 3 種版面、返回鈕 3 種做法。載入後執行 Layout.roster('a'|'b'|'c')、Layout.back('a'|'b'|'c', 頁面)，再截圖。 */
const Layout = {
  css: `
  .lx .natabs{position:relative;top:0;margin:-20px -24px -14px}.lx .natabs .btn{padding:4px 2px}
  /* A 名冊＋詳情 */
  .ra{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 10px}.ra button{position:relative;border:5px solid transparent;border-radius:16px;background:var(--slate) padding-box,var(--bz) border-box;color:var(--cream);padding:6px 0 8px;font:900 25px/1.2 var(--display);box-shadow:0 4px 8px rgba(0,0,0,.45)}
  .ra canvas{display:block;width:118px;height:118px;margin:0 auto 8px;border-radius:50%;padding:9px;background:var(--ring) center/100% no-repeat,radial-gradient(circle,color-mix(in srgb,var(--n) 45%,#fff),var(--n) 70%)}
  .ra .sel{box-shadow:0 0 0 4px #ffe08a,0 0 18px rgba(255,214,110,.6)}.ra .no canvas{filter:grayscale(.85) brightness(.62)}.ra .no{color:#a9b5ae}
  .ra i{position:absolute;left:50%;top:94px;transform:translateX(-50%);white-space:nowrap;font:900 16px/1 var(--display);padding:5px 10px;border-radius:9px;background:#a33413;color:#fff4dc;border:2px solid #f0d9a0}.ra .no i{background:#2c1e0d;color:#f0d9a0}
  .dock{position:absolute;left:0;right:0;bottom:var(--up,0px);z-index:4;padding:20px 22px 24px;border-top:8px solid #c99a55;background:var(--key),linear-gradient(#135444,#06211e);box-shadow:0 -12px 26px rgba(0,0,0,.6);display:grid;grid-template-columns:132px 1fr;gap:4px 16px;align-items:center}
  .dock .pic{position:relative;border:0;background:none;padding:0}.dock canvas{width:132px;height:132px;border-radius:50%;padding:10px;background:var(--ring) center/100% no-repeat,radial-gradient(circle,color-mix(in srgb,var(--n) 45%,#fff),var(--n) 70%)}.pic i{position:absolute;right:-4px;bottom:2px;font:900 19px/1 var(--body);padding:7px 9px;border-radius:9px;background:#2c1e0d;color:#f0d9a0;border:3px solid #a8783a}
  .dock h2{font:900 34px/1.1 var(--display);color:var(--gold)}.dock h2 small{font:700 20px/1 var(--body);color:var(--mint);margin-left:10px}
  .kv{display:flex;gap:9px;align-items:center;font-size:21px;line-height:1.35;margin-top:7px}.kv b{flex:none;font:900 17px/1 var(--display);padding:5px 9px;border-radius:8px;background:#176a50;color:#eafff5}.kv b.m{background:#a33413;color:#fff4dc}
  .dock .btn{grid-column:1/-1;margin-top:12px;font-size:30px;padding:10px}
  /* B 橫列 */
  .rb{display:flex;flex-direction:column;gap:12px}.rb article{display:grid;grid-template-columns:96px 1fr auto;gap:0 14px;align-items:center;border:5px solid transparent;border-radius:16px;background:var(--slate) padding-box,var(--bz) border-box;padding:8px 12px 8px 8px;color:var(--cream);box-shadow:0 4px 8px rgba(0,0,0,.45)}
  .rb canvas{width:96px;height:96px;border-radius:50%;padding:7px;background:var(--ring) center/100% no-repeat,radial-gradient(circle,color-mix(in srgb,var(--n) 45%,#fff),var(--n) 70%)}.rb h2{font:900 28px/1.15 var(--display);color:var(--gold)}.rb h2 em{font:900 17px/1 var(--display);padding:3px 7px;border-radius:7px;background:var(--n);color:#fff;margin-left:8px;vertical-align:4px}
  .rb p{font-size:19px;line-height:1.35}.rb .btn,.rb .tag{margin:0;font-size:20px;padding:9px 6px;min-width:112px;text-align:center}.rb .more{grid-column:1/-1;border-top:2px solid rgba(240,217,160,.35);margin-top:8px;padding:2px 6px 6px}.rb .on{box-shadow:0 0 0 4px #ffe08a}.rb h2:after{content:"▾";font-size:20px;color:var(--mint);margin-left:8px}.rb .on h2:after{content:"▴"}
  /* C 大卡滑動 */
  .rc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;position:relative;min-height:0}.rc>canvas{width:390px;height:390px;padding:32px;border-radius:50%;background:var(--ring) center/100% no-repeat,radial-gradient(circle,color-mix(in srgb,var(--n) 45%,#fff),var(--n) 70%)}
  .rc .ar{position:absolute;top:180px;width:64px;height:84px;border:5px solid transparent;border-radius:18px;background:var(--jade) padding-box,var(--bz) border-box;color:#fff;font-size:30px}.rc .ar.l{left:-12px}.rc .ar.r{right:-12px}
  .rc h2{font:900 50px/1.1 var(--display);color:var(--gold);text-align:center}.rc h2 small{display:block;font:700 24px/1.5 var(--body);color:var(--mint)}.rc .kv{font-size:24px;margin-top:10px}.rc .kv b{font-size:20px}.rc .btn{width:100%;font-size:34px}
  .strip{display:flex;gap:8px;margin:0 -24px;padding:0 14px;overflow:hidden;flex:none}.strip canvas{flex:none;width:84px;height:84px;border-radius:50%;padding:7px;background:var(--ring) center/100% no-repeat,radial-gradient(circle,color-mix(in srgb,var(--n) 45%,#fff),var(--n) 70%)}.strip .no{filter:grayscale(.85) brightness(.62)}.strip .sel{box-shadow:0 0 0 5px #ffe08a}
  /* 返回鈕 */
  .nb .bar .back{display:none}.nb .bar h1{padding-left:8px}.nb{padding-bottom:0}
  .ba{position:absolute;left:0;right:0;bottom:0;z-index:5;height:104px;background:var(--bz);display:grid;place-items:center;padding-top:10px;box-shadow:0 -8px 18px rgba(0,0,0,.55)}.ba:before{content:"";position:absolute;inset:0 0 auto;height:14px;background:var(--fret) 0 0/auto 14px,#b98a47;border-bottom:3px solid #2c1e0d}
  .ba .btn{width:330px;padding:9px;font-size:30px}
  .bb{position:absolute;right:20px;bottom:30px;z-index:5;width:112px;height:112px;border:8px solid transparent;border-radius:50%;background:var(--jade) padding-box,var(--bz) border-box;color:#fffbe8;font:900 24px/1.15 var(--display);box-shadow:0 8px 18px rgba(0,0,0,.65);text-shadow:0 2px 3px #06352a}.bb span{display:block;font-size:34px;line-height:1}
  .bc{position:absolute;left:0;right:0;bottom:0;z-index:5;height:118px;background:var(--bz);display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:20px 8px 8px;box-shadow:0 -8px 18px rgba(0,0,0,.55)}.bc:before{content:"";position:absolute;inset:0 0 auto;height:14px;background:var(--fret) 0 0/auto 14px,#b98a47;border-bottom:3px solid #2c1e0d}
  .bc button{border:3px solid #2c1e0d;border-radius:14px;background:linear-gradient(#124b3d,#06211e);color:#cfe6da;font:900 20px/1.1 var(--display);padding:0}.bc svg{display:block;width:40px;height:40px;margin:0 auto 3px}.bc .on{background:var(--lac);color:#fff4dc;box-shadow:0 0 0 3px #ffe08a}`,
  kv: g => `<p class="kv"><b>能力</b>${g.perkText}</p><p class="kv"><b class="m">無雙</b>${g.mu.name}</p>`,
  cv: (g, c = '') => `<canvas class="${c}" style="--n:${NATIONS[g.nation].color}" data-gen="${g.id}"></canvas>`,
  prep() { if (!document.getElementById('lxcss')) { const s = document.createElement('style'); s.id = 'lxcss'; s.textContent = this.css; document.head.append(s); } },
  roster(k, sel = 'zhaoyun') {
    this.prep(); UI.roster('all'); const d = Save.d, own = g => d.owned.includes(g.id), S = gen(sel), tabs = document.querySelector('#menu .natabs').outerHTML, go = g => d.general === g.id ? '<span class="tag">出戰中</span>' : own(g) ? '<button class="btn">出戰</button>' : '<button class="btn yellow">800 金</button>';
    const body = { a: () => `<div class="ra">${GENERALS.map(g => `<button class="${g.id === sel ? 'sel' : ''} ${own(g) ? '' : 'no'}">${this.cv(g)}${g.name}${d.general === g.id ? '<i>出戰中</i>' : own(g) ? '' : '<i>800 金</i>'}</button>`).join('')}</div>`,
      b: () => `<div class="rb">${GENERALS.map(g => `<article class="${g.id === sel ? 'on' : ''}">${this.cv(g)}<div><h2>${g.name}<em style="--n:${NATIONS[g.nation].color}">${NATIONS[g.nation].name}</em></h2><p>${g.perkText}</p></div>${go(g)}${g.id === sel ? `<div class="more"><p class="kv"><b>工具</b>${g.tool}</p><p class="kv"><b class="m">無雙</b>${g.mu.name}：${g.mu.desc}</p></div>` : ''}</article>`).join('')}</div>`,
      c: () => `<div class="rc">${this.cv(S)}<button class="ar l">◀</button><button class="ar r">▶</button><h2>${S.name}<small>${S.tool}</small></h2><div>${this.kv(S)}</div><button class="btn">出戰</button></div><div class="strip">${GENERALS.map(g => this.cv(g, (own(g) ? '' : 'no') + (g === S ? ' sel' : ''))).join('')}</div>` }[k]();
    UI.show(UI.head('武將整備', 'hub') + tabs + body, 'lx');
    const m = document.getElementById('menu'); if (k === 'a') m.insertAdjacentHTML('beforeend', `<section class="dock"><button class="pic">${this.cv(S)}<i>3D</i></button><div><h2>${S.name}<small>${S.tool}</small></h2>${this.kv(S)}</div><button class="btn">出戰</button></section>`);
    UI.paint(m);
  },
  ICON: { ret: 'M4 18 20 4V12H27a9 9 0 0 1 0 22H12V27H26a3 3 0 0 0 0-7H20V32Z', hub: 'M4 20 20 6 36 20V36H25V25H15V36H4Z', roster: 'M20 4a8 8 0 1 1 0 16a8 8 0 1 1 0-16ZM5 37c0-10 6-15 15-15s15 5 15 15Z', shop: 'M5 6H35L38 17H2ZM5 20H35V36H24V26H15V36H5Z', album: 'M4 7C11 4 16 5 19 8V35C15 32 10 32 4 34ZM36 7C29 4 24 5 21 8V35C25 32 30 32 36 34Z', rank: 'M4 22H14V36H4ZM15 8H25V36H15ZM26 16H36V36H26Z' },
  back(k, page) { // page：開啟頁面的函式
    this.prep(); page(); UI.fold(); const m = document.getElementById('menu'), at = m.dataset.at || 'album'; m.classList.add('nb'); const p = UI.scroller(), pad = { a: 130, b: 160, c: 142 }[k]; p.style.paddingBottom = pad + 'px';
    m.insertAdjacentHTML('beforeend', { a: '<div class="ba"><button class="btn blue">◀ 返回</button></div>', b: '<button class="bb"><span>↩</span>返回</button>', c: `<nav class="bc">${[at === 'sub' ? ['ret', '返回'] : ['hub', '軍寮'], ['roster', '武將'], ['shop', '商店'], ['album', '圖鑑'], ['rank', '排行']].map(([i, n]) => `<button class="${i === at ? 'on' : ''}"><svg viewBox="0 0 40 40" fill="currentColor"><path d="${this.ICON[i]}"/></svg>${n}</button>`).join('')}</nav>` }[k]);
  },
  async sheet(files, heads, out) { // 把截圖排成一張對照圖
    await document.fonts.load('900 34px "Noto Serif TC"', heads.flat().join('')); const I = await Promise.all(files.map(f => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = f + '?' + Math.random(); }))), w = 500, h = w * I[0].height / I[0].width, rows = I.length / heads.length, v = document.createElement('canvas'); v.width = heads.length * (w + 24) + 24; v.height = 122 + rows * (h + 20); const c = v.getContext('2d'); c.fillStyle = '#f3ead0'; c.fillRect(0, 0, v.width, v.height); c.textBaseline = 'middle';
    heads.forEach(([n, d], i) => { const x = 24 + i * (w + 24); c.fillStyle = i ? '#5b1605' : '#666'; c.font = '900 38px "Noto Serif TC",serif'; c.fillText(n, x, 38); c.fillStyle = '#2c1e0d'; c.font = '700 23px "Noto Sans TC",sans-serif'; c.fillText(d, x, 86, w); for (let r = 0; r < rows; r++) c.drawImage(I[i + r * heads.length], x, 116 + r * (h + 20), w, h); });
    return (await fetch('/design/' + out, { method: 'POST', body: v.toDataURL('image/png').split(',')[1] })).status;
  }
};
window.Layout = Layout;
