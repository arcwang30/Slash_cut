/* PWA：安裝按鈕、離線快取註冊。在不支援的環境 (直接開檔案、內嵌頁面) 會安靜略過。 */
(() => {
  const standalone = () => ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), web = /^https?:$/.test(location.protocol) && self === top;
  let ask = null;
  const settings = UI.settings;   // 安裝按鈕放在設定頁最下面
  UI.settings = function (from) {
    settings.call(this, from); if (web && !Game.run && !standalone() && (ask || ios)) $('#menu').insertAdjacentHTML('beforeend', '<button class="btn" data-go="install">安裝 App</button>');
  };
  UI.install = async () => {
    if (ask) { const p = ask; ask = null; p.prompt(); await p.userChoice; return refresh(); }
    UI.modal('<h2>安裝到主畫面</h2><p>1. 點瀏覽器的「分享」按鈕<br>2. 選「加入主畫面」<br>3. 點「加入」</p><button class="btn" data-go="settings">知道了</button>');
  };
  const refresh = () => { if ($('#menu.opts') && !$('#menu .modal')) UI.settings(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; refresh(); });
  addEventListener('appinstalled', () => { ask = null; refresh(); allFonts(); });

  // 安裝後把遊戲會用到的字一次載齊，沒開過的畫面離線時也有正確字型
  async function allFonts() {
    try {
      const files = ['config', 'art', 'game', 'ui', 'lang', 'options', 'decor', 'bosses', 'chars-more', 'wardrobe', 'chars3d', 'scene3d', 'boss', 'musou', 'album', 'pranks', 'texture', 'facility', 'pushcue', 'photo', 'honor', 'achieve', 'ads', 'opening', 'movie', 'story', 'story-ja', 'story-en', 'drama', 'tutorial', 'portrait', 'pwa'], src = (await Promise.all(files.map(f => fetch(`js/${f}.js`).then(r => r.text())))).join(''), text = [...new Set(src)].filter(c => c > '\u2000').join('') + '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      await Promise.all([...(Lang.i === 1 ? ['900 20px "Noto Sans JP"', '900 20px "Noto Serif JP"'] : []), '900 20px "Noto Serif TC"', '900 20px "Noto Sans TC"', '700 20px "Noto Sans TC"', '500 20px "Noto Sans TC"', '40px "Dela Gothic One"'].map(f => document.fonts.load(f, text)));
    } catch (e) {} report();
  }
  const report = async () => { const r = await navigator.serviceWorker.ready; r.active.postMessage({ keep: performance.getEntriesByType('resource').map(e => e.name).filter(n => /^https:\/\/fonts\./.test(n)) }); };
  addEventListener('langchange', () => { if (web && 'serviceWorker' in navigator) setTimeout(standalone() ? allFonts : report, 3000); });
  if (web && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => { setTimeout(standalone() ? allFonts : report, 2500); if (standalone() && navigator.storage && navigator.storage.persist) navigator.storage.persist(); }).catch(() => {}));
})();
