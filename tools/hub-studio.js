/* 軍寮按鈕編排樣板 (design/hub-layout.png)：在遊戲頁載入後呼叫 HubStudio.show('a'|'b'|'c')。遊戲本身不會載入這個檔案 */
window.HubStudio = {
  css: `
  .hs .grid{display:block}.hs button{font-family:var(--display);font-weight:900}
  .hsic{width:44px;height:44px;display:block;margin:0 auto}
  .next{position:relative;display:block;width:100%;height:170px;border:8px solid transparent;border-radius:20px;text-align:left;padding:18px 24px;color:#fff4dc;box-shadow:0 6px 12px rgba(0,0,0,.55);background:linear-gradient(90deg,rgba(91,22,5,.96) 30%,rgba(91,22,5,.55) 62%,rgba(91,22,5,0)) padding-box,url(assets/stages.webp) var(--x) var(--y)/400% 500% padding-box,var(--bz) border-box}
  .next b{display:block;font-size:46px;line-height:1.1;letter-spacing:.06em;text-shadow:0 3px 0 #3a0d03}.next span{display:block;font-size:23px;margin-top:10px;color:#ffe08a;text-shadow:0 2px 3px #3a0d03}
  .next i{position:absolute;right:16px;bottom:14px;font-style:normal;font-size:25px;padding:8px 18px;border-radius:12px;background:#ffd23c;color:#3a0d03;box-shadow:0 3px 0 #8a5a10}
  .two2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}.two2 button{height:66px;border:5px solid transparent;border-radius:14px;background:var(--jade) padding-box,var(--bz) border-box;color:#fffbe8;font-size:25px;display:flex;align-items:center;justify-content:center;gap:10px}.two2 .hsic{width:34px;height:34px;margin:0}
  .solo1{display:block;width:100%;height:136px;padding:0;line-height:1.1;border:9px solid transparent;border-radius:24px;background:var(--lac) padding-box,var(--bz) border-box;color:#fff4dc;font-size:58px!important;letter-spacing:.1em;text-shadow:0 4px 0 #5b1605;box-shadow:0 7px 14px rgba(0,0,0,.55)}.solo1 small{display:block;font-size:22px;letter-spacing:.02em;color:#ffe08a;text-shadow:0 2px 2px #5b1605}
  .sq{position:absolute;left:14px;width:86px;height:86px;z-index:2;border:5px solid transparent;border-radius:18px;background:linear-gradient(#f7e6bd,#e0bd77) padding-box,var(--bz) border-box;color:#2c1e0d;font-size:18px;padding:4px 0 0;box-shadow:0 5px 9px rgba(0,0,0,.5)}.sq .hsic{width:42px;height:42px;margin-bottom:2px}
  .coins{display:grid;grid-template-columns:1fr 210px 1fr;align-items:center;justify-items:center}.coins button{border-radius:50%;border:9px solid transparent;color:#fffbe8;box-shadow:0 7px 14px rgba(0,0,0,.55)}
  .coins .mid{width:206px;height:206px;border-width:14px;background:radial-gradient(circle at 50% 32%,#f0683a,#b53512 62%,#7d1f08) padding-box,var(--bz) border-box;font-size:46px;line-height:1.08;text-shadow:0 4px 0 #5b1605;outline:3px solid #2c1e0d}.coins .mid small{display:block;font-size:20px;color:#ffe08a;margin-top:6px}
  .coins .side{width:122px;height:122px;background:var(--jade) padding-box,var(--bz) border-box;font-size:20px;outline:3px solid #2c1e0d}`,
  gear: '<svg class="hsic" viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="20" cy="20" r="14.5" stroke-width="6" stroke-dasharray="6.6 4.79"/><circle cx="20" cy="20" r="9" stroke-width="7"/></svg>',
  roll: '<svg class="hsic" viewBox="0 0 40 40" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M5 4H35V11H32V29H35V36H5V29H8V11H5ZM13 14H27V17H13ZM13 20H27V23H13ZM15 26H25V28.5H15Z"/></svg>',
  show(k) {
    if (!document.getElementById('hscss')) { const s = document.createElement('style'); s.id = 'hscss'; s.textContent = this.css; document.head.append(s); } UI.hub();
    const m = document.getElementById('menu'), g = m.querySelector('.grid'), h = m.querySelector('.hero'), i = Math.max(0, Chapter.now()), S = STAGES[i], c = CHAPTERS[Chapter.of(i)], pos = `--x:${i % 4 / 3 * 100}%;--y:${(i / 4 | 0) * 25}%`; m.classList.add('hs');
    g.innerHTML = {
      a: `<button class="next" style="${pos}"><b>劇情模式</b><span>${c.no[0]}・第 ${i + 1} 關 ${S.name}</span><i>出戰</i></button><div class="two2"><button>${this.gear}設定</button><button>${this.roll}CREDIT</button></div>`,
      b: `<button class="solo1">劇情模式<small>${c.no[0]}・第 ${i + 1} 關 ${S.name}</small></button>`,
      c: `<div class="coins"><button class="side">${this.gear}設定</button><button class="mid">劇情<br>模式<small>第 ${i + 1} 關</small></button><button class="side">${this.roll}CREDIT</button></div>`
    }[k];
    UI.hero(0); if (k === 'b') h.insertAdjacentHTML('beforeend', `<button class="sq" style="top:6px">${this.gear}設定</button><button class="sq" style="top:104px;font-size:15px">${this.roll}CREDIT</button>`);
  }
};
