/* 開場流程：開發團隊 LOGO → 點擊畫面開始 → 開場動畫 (Opening.movie) → 標題 → 點擊後斬開畫面進主選單 */
const Opening = {
  movie: null,   // 開場動畫 (movie.js 設定)；沒有就直接到標題
  async boot() { // LOGO 至少顯示 2.7 秒，並等圖片、字型載入 (最多 12 秒)
    const b = document.getElementById('boot'), t0 = performance.now(), wait = ms => new Promise(k => setTimeout(k, ms));
    this.gate(); await wait(650); const pre = Movie.ready = Movie.prepare().catch(e => { console.error(e); this.movie = null; }); await Promise.all([wait(2050), Promise.race([pre, wait(9000)])]); while (performance.now() - t0 < 12000 && !(document.readyState === 'complete' && (!document.fonts || document.fonts.status === 'loaded'))) await wait(100);
    if (!b) return; b.classList.add('off'); setTimeout(() => b.remove(), 600);
  },
  gate() { $('#stage').insertAdjacentHTML('beforeend', '<button id="gate" data-go="begin"><i aria-hidden="true"></i><b>點擊畫面開始</b></button>'); },
  /* 收成一道光：開始畫面合攏成一條光線，再縮成一點火花 (fold)；配樂備妥後火花爆開，露出開場的剪刀 (burst) */
  fold(g) {
    const st = $('#stage'), wait = ms => new Promise(k => setTimeout(k, ms)); g.insertAdjacentHTML('beforebegin', '<div id="dark" aria-hidden="true"></div>'); st.insertAdjacentHTML('beforeend', '<i id="spark" aria-hidden="true"></i>'); Sound.hiss(6400, .34, .4, 900);
    g.animate([{ clipPath: 'inset(0)', transform: 'none', filter: 'none' }, { clipPath: 'inset(50.2% 0)', transform: 'scaleY(.3)', filter: 'brightness(4)' }], { duration: 270, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' });
    const B = 'translate(-50%,-50%) '; $('#spark').animate([{ transform: B + 'scale(5,.1)', opacity: 0 }, { transform: B + 'scale(5,.34)', opacity: 1, offset: .45 }, { transform: B + 'scale(1,.8)', opacity: 1 }], { duration: 330, delay: 170, easing: 'ease-out', fill: 'backwards' });
    return this.folded = wait(500).then(() => g.remove());
  },
  burst() {
    const d = $('#dark'), s = $('#spark'); if (!d) return; Sound.swish(); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(5)', opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => { d.remove(); s.remove(); }, 390);
  },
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
  async begin() { const g = $('#gate'); if (!g || g.disabled) return; g.disabled = true; if (Opening.movie && !calm) Opening.fold(g); else { g.classList.add('off'); setTimeout(() => g.remove(), 450); } if (Opening.movie) { Music.pause(); try { await Opening.movie(); } catch (e) { console.error(e); Movie.on = false; const s = $('#skip'); if (s) s.remove(); } Opening.burst(); this.title(); } },
  enter() { if (Opening.busy) return; Opening.slash(() => this[Save.d.general ? 'hub' : 'nation']()); }
});
{ const { title } = UI; UI.title = function () { title.call(this); const b = $('.titlebtns .btn.big'); if (b) b.outerHTML = '<b class="tapstart">點擊畫面開始</b>'; $('#menu').insertAdjacentHTML('afterbegin', '<button class="taparea" data-go="enter" aria-label="點擊畫面開始"></button>'); }; }
addEventListener('DOMContentLoaded', () => { if (window.G3) Opening.boot(); });
