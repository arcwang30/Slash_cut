/* PWA：安裝按鈕、2D/3D 切換、離線快取註冊。在不支援的環境 (直接開檔案、內嵌頁面) 會安靜略過。 */
(() => {
  const is3d = /index3d/.test(location.pathname), standalone = () => ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
  const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  // 從桌面圖示開啟：回到上次玩的版本。3D 引擎沒載到 (第一次就離線)：改開 2D
  if (is3d && !window.THREE) return location.replace('index.html');
  if (!is3d && location.search === '?app' && store('slashcut-ver') === '3d') return location.replace('index3d.html');
  store('slashcut-ver', is3d ? '3d' : '2d');

  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), web = /^https?:$/.test(location.protocol) && self === top;
  let ask = null;
  const title = UI.title;
  UI.title = function () {
    title.call(this); const box = $('.titlebtns'); if (!box || !web) return; const can = !standalone() && (ask || ios);
    $('.approw').insertAdjacentHTML('afterbegin', `${can ? '<button class="btn yellow" data-go="install">安裝 App</button>' : ''}<button class="btn blue" data-go="version">玩 ${is3d ? '2D' : '3D'} 版</button>`);
  };
  UI.version = () => { location.href = is3d ? 'index.html' : 'index3d.html'; };
  UI.install = async () => {
    if (ask) { const p = ask; ask = null; p.prompt(); await p.userChoice; return UI.title(); }
    UI.title(); UI.modal('<h2>安裝到主畫面</h2><p>1. 點瀏覽器的「分享」按鈕<br>2. 選「加入主畫面」<br>3. 點「加入」</p><button class="btn" data-go="title">知道了</button>'); $('#menu .panel').parentNode.style.pointerEvents = 'auto';
  };
  const refresh = () => { if ($('#menu.title') && !$('#menu .modal')) UI.title(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; refresh(); });
  addEventListener('appinstalled', () => { ask = null; refresh(); allFonts(); });

  // 安裝後把遊戲會用到的字一次載齊，沒開過的畫面離線時也有正確字型
  async function allFonts() {
    try {
      const files = ['config', 'art', 'game', 'ui', 'lang', 'options', 'scene3d', 'pwa'], src = (await Promise.all(files.map(f => fetch(`js/${f}.js`).then(r => r.text())))).join(''), text = [...new Set(src)].filter(c => c > '\u2000').join('') + '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      await Promise.all([...(Lang.i === 1 ? ['900 20px "Noto Sans JP"'] : []), '900 20px "Noto Sans TC"', '700 20px "Noto Sans TC"', '500 20px "Noto Sans TC"', '40px "Dela Gothic One"'].map(f => document.fonts.load(f, text)));
    } catch (e) {} report();
  }
  const report = async () => { const r = await navigator.serviceWorker.ready; r.active.postMessage({ keep: performance.getEntriesByType('resource').map(e => e.name).filter(n => /^https:\/\/fonts\./.test(n)) }); };
  addEventListener('langchange', () => { if (web && 'serviceWorker' in navigator) setTimeout(standalone() ? allFonts : report, 3000); });
  if (web && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => { setTimeout(standalone() ? allFonts : report, 2500); if (standalone() && navigator.storage && navigator.storage.persist) navigator.storage.persist(); }).catch(() => {}));
})();
