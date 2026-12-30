/* 開場流程：開發團隊 LOGO → 點擊畫面開始 → 開場動畫 (Opening.movie) → 標題 → 點擊後斬開畫面進主選單 */
const Opening = {
  movie: null,   // 開場動畫 (movie.js 設定)；沒有就直接到標題
  async boot() { // LOGO 至少顯示 2.7 秒，並等圖片、字型載入 (最多 12 秒)
    const b = document.getElementById('boot'), t0 = performance.now(), wait = ms => new Promise(k => setTimeout(k, ms));
    this.gate(); await wait(650); const pre = Movie.ready = Movie.prepare().catch(e => { console.error(e); this.movie = null; }); await Promise.all([wait(2050), Promise.race([pre, wait(9000)])]); while (performance.now() - t0 < 12000 && !(document.readyState === 'complete' && (!document.fonts || document.fonts.status === 'loaded'))) await wait(100);
    if (!b) return; b.classList.add('off'); setTimeout(() => b.remove(), 600);
  },
  gate() { $('#stage').insertAdjacentHTML('beforeend', '<button id="gate" data-go="begin"><i aria-hidden="true"></i><b>點擊畫面開始</b></button>'); },
  /* 斬開畫面：把目前畫面拍下來，沿斬線切成兩半滑開，下面就是主選單 */
  slash(next) {
    const st = $('#stage'), g = gen(Save.d.general) || GENERALS[0], line = document.createElement('i'); line.className = 'cutline'; st.append(line); this.busy = true;
    Sound.swish(); Sound.hiss(6200, .22, .5, 1500); Voice.say(g, 'heavy');
    setTimeout(() => {
      const k = Game.k, v = document.createElement('canvas'); v.width = Math.round(W * k); v.height = Math.round(H * k); const c = v.getContext('2d'); G3.r.render(G3.scene, G3.cam); c.drawImage(G3.r.domElement, 0, 0, v.width, v.height); c.drawImage(Game.cv, 0, 0, v.width, v.height);
      const v2 = document.createElement('canvas'); v2.width = v.width; v2.height = v.height; v2.getContext('2d').drawImage(v, 0, 0); v.className = 'half top'; v2.className = 'half bottom'; line.remove(); next(); st.append(v, v2); Sound.boom(); Sound.cut(20);
      setTimeout(() => { v.remove(); v2.remove(); this.busy = false; }, 760);
    }, calm ? 0 : 210);
  }
};
Object.assign(UI, {
  async begin() { const g = $('#gate'); if (!g || g.disabled) return; g.disabled = true; g.classList.add('off'); setTimeout(() => g.remove(), 450); if (Opening.movie) { Music.pause(); try { await Opening.movie(); } catch (e) { console.error(e); Movie.on = false; const s = $('#skip'); if (s) s.remove(); } this.title(); } },
  enter() { if (Opening.busy) return; Opening.slash(() => this[Save.d.general ? 'hub' : 'nation']()); }
});
{ const { title } = UI; UI.title = function () { title.call(this); const b = $('.titlebtns .btn.big'); if (b) b.outerHTML = '<b class="tapstart">點擊畫面開始</b>'; $('#menu').insertAdjacentHTML('afterbegin', '<button class="taparea" data-go="enter" aria-label="點擊畫面開始"></button>'); }; }
addEventListener('DOMContentLoaded', () => { if (window.G3) Opening.boot(); });
