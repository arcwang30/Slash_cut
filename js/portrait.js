/* 手機固定直式。
   安裝成 App：manifest 的 orientation 會鎖定 (Android)。
   Android 瀏覽器：點「點擊畫面開始」時進入全螢幕並鎖定直式。
   iPhone 等不開放鎖定的裝置：橫放時蓋上提示並暫停，轉回直式才能繼續。平板與電腦不受影響。 */
const Portrait = {
  phone: matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600, blocked: false, el: null,
  async lock() {
    const o = screen.orientation, d = document.documentElement; if (!this.phone || !o || !o.lock) return;
    try { if (!document.fullscreenElement && !matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches && d.requestFullscreen) await d.requestFullscreen({ navigationUI: 'hide' }); await o.lock('portrait'); } catch (e) {} // 不支援就靠橫放提示
  },
  check() {
    const b = this.phone && innerWidth > innerHeight, ac = Sound.ac; if (b === this.blocked) return; this.blocked = b;
    if (b) {
      UI.pause(); Game.stroke = null; if (ac) ac.suspend();
      const el = this.el = document.createElement('div'); el.id = 'rotate'; el.setAttribute('role', 'alert'); el.innerHTML = '<i aria-hidden="true"></i><div><b>請把手機轉直</b><p>這款遊戲只能用直式遊玩</p></div>'; document.body.append(el); Lang.dom(el);
    } else { this.el.remove(); this.el = null; if (ac && !document.hidden) ac.resume(); }
  }
};
['resize', 'orientationchange'].forEach(n => addEventListener(n, () => Portrait.check()));
document.addEventListener('visibilitychange', () => { if (!document.hidden && Portrait.blocked && Sound.ac) Sound.ac.suspend(); });
{ const { begin } = UI; UI.begin = function () { Portrait.lock(); return begin.call(this); }; }
addEventListener('load', () => Portrait.check());
