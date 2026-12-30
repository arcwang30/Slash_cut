/* 獎勵廣告：失敗時看廣告復活 (每場一次)、結算時看廣告多拿一份金幣 (每場一次)。
   目前播的是測試畫面，不會有廣告收入。要接正式廣告，把 Ads.provider 設成「播一支廣告」的函式：
     Ads.provider = kind => Promise<'done' | 'skip' | 'none'>   // 看完 / 中途關掉 / 沒有廣告可播；kind = 'revive' | 'coins'
   只有 'done' 會給獎勵。數值在 config.js 的 ADS。 */
const Ads = {
  provider: null, busy: false,
  async watch(kind) {
    if (this.busy) return 'skip'; this.busy = true; Sound.stopBgm(); let v = 'none';
    try { v = await (this.provider || this.test)(kind); } catch (e) { console.warn('ad', e); } this.busy = false; return v;
  },
  test() { // 測試畫面：倒數完才能領獎勵，提早關掉就沒有
    return new Promise(ok => {
      const el = document.createElement('div'); el.className = 'modal ad'; el.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><small>測試廣告</small><h2>廣告播放中</h2><p>正式版會在這裡播放廣告影片。</p><div class="adbar"><i></i></div><p class="adleft" role="status"></p><button class="btn blue">關閉（沒有獎勵）</button></div>`;
      $('#menu').append(el); const b = el.querySelector('button'), T = ADS.testSec; let left = T, last = performance.now();
      const show = () => { el.querySelector('i').style.width = (1 - left / T) * 100 + '%'; el.querySelector('.adleft').textContent = left > 0 ? `剩餘 ${Math.ceil(left)} 秒` : '播放完畢！'; };
      const id = setInterval(() => { const n = performance.now(); if (!document.hidden && !Portrait.blocked) left = Math.max(0, left - Math.min(.5, (n - last) / 1000)); last = n; show(); if (!left) { clearInterval(id); b.textContent = '領取獎勵'; b.className = 'btn'; } }, 100);
      b.onclick = () => { clearInterval(id); el.remove(); ok(left > 0 ? 'skip' : 'done'); }; show(); b.focus({ preventScroll: true });
    });
  }
};
const AD_MISS = { skip: '廣告沒有看完，所以沒有獎勵。', none: '現在沒有廣告可以播放，請稍後再試。' };

Game.revive = function () { // 從失敗的那一刻接著玩
  const r = this.run, q = r.q; r.over = r.shown = r.win = false; r.endT = 0; r.revived = true; r.hp = Math.max(r.hp, ADS.reviveHp); r.time = Math.max(r.time, ADS.reviveTime); r.invul = 2.5; r.combo = 0; r.items = r.items.filter(i => i.k !== 'bomb'); r.pops = [];
  if (q && !q.fin) { q.act = null; q.nextAct = 2.5; q.hurtT = 0; } this.stroke = null; this.trail = []; this.pop('復活！', W / 2, 420 + OY, 72, '#8dff9a', false, 1.3); Sound.win(); Sound.startBgm();
};

{ const { result } = UI;
  Object.assign(UI, {
    result(r) {
      if (!r.win && !r.revived && !r.gaveUp) return this.reviveAsk(r);
      result.call(this, r); if (!r.coin) return; const p = $('#menu .panel [data-go=photo]'), b = `<button class="btn adbtn" data-go="adCoins">看廣告 +${r.coin} 金</button>`;
      if (p) { const d = document.createElement('div'); d.className = 'two'; p.replaceWith(d); d.innerHTML = b; d.append(p); } else $('#menu .sum').insertAdjacentHTML('afterend', b);
    },
    reviveAsk(r) {
      this.show('', 'veil'); this.modal(`<h2 class="lose">${r.why === 'time' ? '時間到！' : '信譽掃地…'}</h2><p>看一段廣告，就能從這裡繼續剪。</p><p><b>生命至少恢復到 ${ADS.reviveHp}</b><br><b>時間至少恢復到 ${ADS.reviveTime} 秒</b></p><p class="adtell" role="status"></p><button class="btn adbtn" data-go="adRevive">看廣告復活</button><button class="btn blue" data-go="giveUp">放棄，看結算</button><small>每場只能復活一次</small>`);
    },
    async adRevive() { const r = Game.run; if (!r || !r.over || r.revived || Ads.busy) return; const v = await Ads.watch('revive'); if (Game.run !== r || !r.over) return; if (v !== 'done') return void ($('#menu .adtell').textContent = AD_MISS[v] || AD_MISS.none); this.hide(); Game.revive(); },
    giveUp() { const r = Game.run; if (!r || Ads.busy) return; r.gaveUp = true; this.result(r); },
    async adCoins() {
      const r = Game.run, b = $('#menu [data-go=adCoins]'); if (!r || !r.coin || r.coinAd || Ads.busy || !b) return; const v = await Ads.watch('coins'); if (Game.run !== r || r.coinAd) return;
      if (v !== 'done') { b.textContent = v === 'skip' ? '沒看完，再試一次' : '現在沒有廣告'; return; }
      r.coinAd = true; Save.d.coins += r.coin; Save.write(); Sound.win(); b.disabled = true; b.textContent = '已領取！'; $('#menu .coinrow').textContent = '+' + r.coin * 2;
    }
  });
}
