/* 開場星空跑字「髮油之亂」：每次開啟都播，點一下略過。接在「收成一道光」和開場動畫之間。
   故事往遠方捲去，最後一句 (PUNCH) 配合配樂 crawl.aac 的鑼聲，在 HIT 秒蓋上。空行 = 分段。 */
{
  const STORY = [
    { title: '髮油之亂', text: `很久很久以前，
在一個還沒有吹風機的年代……

天下大亂。
不是因為戰爭，
是因為頭髮。

一瓶來路不明的髮油，
讓全天下的人一夜爆毛。
士兵看不見路，
將軍戴不上頭盔。

於是，十五位武將放下刀槍，
拿起了剪刀。`, punch: '他們沒有執照。' },
    { title: '髪油の乱', text: `むかしむかし、
まだドライヤーのない時代……

天下は大いに乱れた。
戦のせいではない。
髪のせいである。

出どころ不明の髪油が、
天下の民を一夜で爆発頭に。
兵は前が見えず、
将は兜がかぶれない。

そこで十五人の武将は武器を置き、
ハサミを手に取った。`, punch: '全員、無免許である。' },
    { title: 'The Hair Oil Uprising', text: `Long, long ago,
before the age of hair dryers...

the land fell into chaos.
Not because of war.
Because of hair.

One bottle of dubious hair oil
made every head explode overnight.
Soldiers couldn't see the road.
Generals couldn't wear helmets.

So fifteen heroes put down
their weapons and took up scissors.`, punch: 'None of them had a license.' }
  ];
  const HIT = 13.85, END = 17.2, GONE = 430;   // 最後一句出現、結束的秒數；GONE = 那時故事最後一行已捲到多遠
  Opening.crawl = async function () {
    const S = STORY[Lang.i] || STORY[0], st = $('#stage'), wait = ms => new Promise(k => setTimeout(k, ms)); await this.folded; const spark = $('#spark');
    st.insertAdjacentHTML('beforeend', `<button id="crawl" data-go="endcrawl" class="${calm ? 'flat' : ''}"><canvas width="${W}" height="${H}"></canvas><span class="sky"><span class="roll"><b>${S.title}</b>${S.text.split('\n').map(l => `<i>${l || '&nbsp;'}</i>`).join('')}</span></span><strong>${S.punch}</strong><span class="sk">點擊略過</span></button>`);
    const el = $('#crawl'), roll = $('#crawl .roll'), strong = $('#crawl strong'), c = $('#crawl canvas').getContext('2d'), F = 42;
    try { await Promise.race([document.fonts.load(`900 ${F}px ${getComputedStyle(roll).fontFamily}`, S.title + S.text + S.punch), wait(900)]); } catch (e) {}
    const fit = (n, max, top) => { n.style.fontSize = top + 'px'; const w = Math.max(...[...(n.children.length ? n.children : [n])].map(x => { const r = document.createRange(); r.selectNodeContents(x); const s = r.cloneContents(); const m = document.createElement('span'); m.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:900 ${x.tagName === 'B' ? top * 1.35 : top}px ${getComputedStyle(n).fontFamily}`; m.append(s); st.append(m); const v = m.offsetWidth; m.remove(); return v; })); n.style.fontSize = Math.min(top, top * max / w) + 'px'; };
    fit(roll, calm ? 440 : 500, calm ? 28 : F); fit(strong, 480, 58);
    this.crawling = !calm; let over; const done = new Promise(k => over = k); this.endcrawl = over; el.classList.add('on');
    if (spark) spark.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(4)', opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => { spark.style.visibility = 'hidden'; };
    Music.id = ''; await Promise.race([Music.start('crawl'), wait(1200)]);
    const stars = Array.from({ length: 110 }, () => [rnd(0, W), rnd(0, H), rnd(.8, 2.6), rnd(0, 6)]), hair = Array.from({ length: 7 }, (_, i) => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-16, 16), vy: rnd(-26, -10), a: rnd(0, 6), w: rnd(-.7, .7), s: rnd(.35, .8), c: HAIR_COLORS[i % HAIR_COLORS.length] }));
    const len = roll.offsetHeight + GONE; let t = 0, last = 0, live = true, hit = false;
    const tick = now => { // 橫放或切到背景時停住；時間跟著配樂走，配樂沒播就自己數
      if (!live) return; requestAnimationFrame(tick); const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (Portrait.blocked) return;
      const a = Music.src && Music.id === 'crawl' ? Sound.ac.currentTime - Music.at : 0; t = Math.max(t + (a ? 0 : dt), Math.min(a, t + .1));
      c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; stars.forEach(([x, y, r, p]) => { c.globalAlpha = calm ? .7 : .5 + .4 * Math.sin(t * 2 + p); c.fillRect(x, y, r, r); }); c.globalAlpha = 1;
      if (!calm) { hair.forEach(h => { h.x += h.vx * dt; h.y += h.vy * dt; h.a += h.w * dt; if (h.y < -50) { h.y = H + 40; h.x = rnd(0, W); } c.save(); c.translate(h.x, h.y); c.rotate(h.a); c.scale(h.s, h.s); c.beginPath(); c.moveTo(-30, 8); c.quadraticCurveTo(0, -30, 32, 4); c.quadraticCurveTo(2, -10, -30, 8); c.closePath(); c.fillStyle = h.c; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,240,200,.55)'; c.stroke(); c.restore(); }); roll.style.transform = `rotateX(35deg) translate3d(0,${(roll.offsetHeight - len * t / HIT).toFixed(1)}px,0)`; }
      if (!hit && (calm || t >= HIT)) { hit = true; strong.classList.add('hit'); if (!calm) Sound.taiko(.8); }
      if (t >= END) over();
    }; requestAnimationFrame(tick);
    await done; live = false; this.endcrawl = null; Music.halt(.3); if (spark) { spark.style.visibility = ''; } // 火花重新亮起，接著爆開露出剪刀
    await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' }).finished; el.remove(); this.crawling = false;
  };
  { const { crawl } = Opening; Opening.crawl = async function () { try { await crawl.call(this); } catch (e) { console.error(e); const el = $('#crawl'), s = $('#spark'); if (el) el.remove(); if (s) s.style.visibility = ''; this.crawling = false; } }; }   // 出錯就直接接開場動畫
  UI.endcrawl = () => { if (Opening.endcrawl) Opening.endcrawl(); };
}
