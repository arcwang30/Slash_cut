/* 底部導覽列：有頁首 (.bar) 的頁面都會加上。正中間是「軍寮」，再下一層的頁面改成「返回」；其他四格直接換頁。
   UI.head(標題, 返回目的地) 會記下目前頁面，這裡依它決定中間那格與亮哪一格。還沒選武將、或遊戲中途開設定時，只顯示「返回」 */
const NavBar = {
  TABS: [['shop', '商店', '冒險商店'], ['roster', '武將', '武將整備'], ['album', '圖鑑', '髮型圖鑑'], ['achieve', '成就', '成就']], // 前兩格在左、後兩格在右
  ICON: { hub: 'M4 20 20 6 36 20V36H25V25H15V36H4Z', back: 'M4 18 20 4V12H27a9 9 0 0 1 0 22H12V27H26a3 3 0 0 0 0-7H20V32Z', roster: 'M20 4a8 8 0 1 1 0 16a8 8 0 1 1 0-16ZM5 37c0-10 6-15 15-15s15 5 15 15Z', shop: 'M5 6H35L38 17H2ZM5 20H35V36H24V26H15V36H5Z', album: 'M4 7C11 4 16 5 19 8V35C15 32 10 32 4 34ZM36 7C29 4 24 5 21 8V35C25 32 30 32 36 34Z', achieve: 'M10 3H30V7H37C37 16 33 21 27.5 22C26 24.6 24.4 26 22.5 26.7V31H29V37H11V31H17.5V26.7C15.6 26 14 24.6 12.5 22C7 21 3 16 3 7H10ZM10 11H7.3C7.8 14.3 9 16.4 11 17.4ZM30 11V17.4L29 17.4C31 16.4 32.2 14.3 32.7 11ZM20 6.5L22 11L26.8 11.5L23.2 14.7L24.3 19.5L20 17L15.7 19.5L16.8 14.7L13.2 11.5L18 11Z' }, // 成就：中間鏤空一顆星的獎盃
  html([title, back]) {
    const d = Save.d, one = (go, ic, n, on, dot) => `<button data-go="${go}" ${on ? 'class="on" aria-current="page"' : ''}><svg viewBox="0 0 40 40" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${this.ICON[ic]}"/></svg><span>${n}</span>${dot ? '<em class="dot" data-raw></em>' : ''}</button>`;
    if (!back) return ''; const home = title === '武將軍寮', mid = back === 'optback' && Game.run;
    if (mid || !d.general) return `<nav class="navbar solo">${one(back, 'back', '返回')}</nav>`;
    const up = back === 'optback' ? UI.from : back, dots = { shop: !d.decoSeen, album: d.albumNew.length, achieve: Ach.ready().length }, tabs = this.TABS.map(([go, n, t]) => one('nav:' + go, go, n, t === title, dots[go]));
    tabs.splice(2, 0, home || up === 'hub' ? one('nav:hub', 'hub', '軍寮', home) : one(back, 'back', '返回')); return `<nav class="navbar">${tabs.join('')}</nav>`;
  }
};
{ const { show } = UI;
  UI.show = function (h, c) { show.call(this, /^\s*<header class="bar"/.test(h) ? h + NavBar.html(this.at) : h, c); };
  UI.nav = function (to) { G3.viewer = null; this.hub(); if (to === 'hub' || $('#menu .modal') || !$('#menu .hero')) return; this[to](to === 'roster' ? 'all' : undefined); }; // 先回軍寮一趟，試看與模型鑑賞才會收乾淨
  /* 導覽列佔掉畫面下緣，看 3D 的頁面把畫面整個往上移一點；店面佈置上方還有商店頁籤，各分類另外調 */
  const { sync } = G3; let on = false;
  G3.sync = function (dt) { const up = !!(this.viewer || this.tour || Decor.tryon); if (up) this.cam.setViewOffset(W, H, 0, this.tour ? { room: 10, chair: -12, lamp: -44, sign: -56 }[this.tour] : 56, W, H); else if (on) this.cam.clearViewOffset(); on = up; sync.call(this, dt); };
}
