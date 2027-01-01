/* 購買確認：所有花金幣的按鈕 (招募、關卡道具、裝飾道具、店面佈置) 先跳出確認視窗，按「確定」才扣款。
   新增付費項目時，在 BUYS 加一行：UI 函式名稱 → { t: 動詞, name, sub, cost, art }，買不了時回傳 null */
{
  const BUYS = {
    hire: id => { const g = gen(id); return Save.d.owned.includes(id) ? null : { t: '招募', name: g.name, sub: g.tool, cost: CFG.unlockCost, art: `<canvas data-gen="${id}" data-expr="happy" aria-hidden="true"></canvas>` }; },
    buy: id => { const i = SHOP.find(s => s.id === id); return { t: '購買', name: i.name, sub: `持有 ${Save.d.inv[id]}`, cost: i.cost, art: `<canvas data-item="${i.icon}" aria-hidden="true"></canvas>` }; },
    decorBuy: id => { const x = DECOR[id]; return Decor.d.own.includes(id) ? null : { t: '購買', name: x.name, sub: '只改變外觀，不影響能力', cost: x.cost }; },
    upgrade: k => { const [id, n] = k.split('-'), F = FACILITY[id]; return Fac.own(id).includes(+n) ? null : { t: '購買', name: F.looks[n], sub: '只改變外觀，不影響能力', cost: F.cost[n] }; }
  };
  for (const k in BUYS) {
    const pay = UI[k];
    UI[k] = function (id) {
      const b = BUYS[k](id), have = Save.d.coins; if (!b || have < b.cost) return pay.call(this, id); if ($('#menu .modal')) return;
      this.deal = () => pay.call(this, id); const n = v => `<dd data-raw>${v.toLocaleString('en-US')}</dd>`;
      this.modal(`<h2>確認${b.t}</h2>${b.art || ''}<p class="what"><b>${b.name}</b><small>${b.sub}</small></p><dl class="sum"><dt>價格</dt>${n(b.cost)}<dt>目前金幣</dt>${n(have)}<dt>${b.t}後剩餘</dt>${n(have - b.cost)}</dl><div class="two"><button class="btn blue" data-go="shut">取消</button><button class="btn" data-go="dealYes">確定${b.t}</button></div>`);
      const m = $('#menu .modal'); m.classList.add('deal'); this.paint(m);
    };
  }
  UI.dealYes = function () { const f = this.deal; this.deal = null; this.shut(); if (f) f(); };
}
