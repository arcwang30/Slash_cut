/* 顯示的關數一律是每章 1～10 (程式裡的關卡編號仍是 0～49)。
   章節：50 關分成 5 章，每章 10 關，打完第 10 關開放下一章。UI.map = 章節選擇 (五色戰旗)、UI.chap(c) = 章節內 10 關、UI.chapNew(c) = 章節故事 (新章開放與重看共用)。
   圖檔由 tools/chapter-studio.js 的 Chap.sheets() 輸出：chap-bg (左欄封面、右欄章末戰場)、chap-face (左欄剪前、右欄剪後)、chap-icon。
   Save.d.chap = 看過故事的章節數。文字寫成 [中, 日, 英]；日文的關卡叫「章」，所以章節叫「幕」。 */
const CHAP_LEN = 10, CHAPTERS = [
  { col: '#d99a1e', dk: '#6b3d0c', no: ['第一章', '第一幕', 'Chapter 1'], name: ['黃髮當立', '黄髪、立つ！', 'Yellow Hair Rises'], sub: ['一瓶髮油，全天下爆毛', 'オイル一瓶で、天下が爆発ヘアに', 'One bottle of oil, one giant bad hair day'], story: [
    ['一瓶「黃天神髮油」，讓全天下的人一夜爆毛。', '一瓶の「黄天神ヘアオイル」で、天下の髪が一夜にして爆発した。', 'One bottle of Heavenly Hair Oil, and the whole land woke up with exploding hair.'],
    ['士兵看不見路，將軍戴不上頭盔，仗都打不下去了。', '兵は前が見えず、将軍は兜が入らず、もう戦どころではない。', "Soldiers can't see. Generals can't fit their helmets. The war is on hold."],
    ['武將們只好放下刀槍，開起理髮店。', '武将たちは刀を置き、床屋を開くことにした。', 'So the warlords put down their swords and opened a barbershop.'],
    ['可是……這油，到底是誰賣的？', 'だが……この油を売ったのは、いったい誰だ？', 'But who sold the oil in the first place?']] },
  { col: '#7a55b0', dk: '#2e1c50', no: ['第二章', '第二幕', 'Chapter 2'], name: ['後腦的秘密', '後頭部の秘密', 'The Secret Cowlick'], sub: ['愛回頭的男人，與變戲法的老人', '振り返る男と、手品使いの老人', 'A man who looks back, and an old magician'], story: [
    ['賣油的人老是回頭看，好像怕誰看見他的後腦。', '油売りの男は、やたらと後ろを振り返る。後頭部を見られたくないらしい。', 'The oil seller keeps looking back, as if hiding the back of his head.'],
    ['聽說，他正在五丈原等著看好戲。', '聞けば、五丈原で高みの見物をしているという。', "They say he's at Wuzhang Plains, waiting to enjoy the show."],
    ['奇怪的是，髮油還在一桶一桶地冒出來。', '不思議なことに、オイルは次から次へと湧いてくる。', 'Strangely, barrel after barrel of oil keeps turning up.'],
    ['他在藏什麼？配方，又是誰給他的？', '何を隠している？そして、配合は誰に教わった？', "What's he hiding? And who gave him the recipe?"]] },
  { col: '#c8452f', dk: '#561509', no: ['第三章', '第三幕', 'Chapter 3'], name: ['免費剪髮券', '無料散髪券', 'Free Haircut Coupons'], sub: ['髮油停產，頭髮大反彈', 'オイル製造中止、髪は大リバウンド', 'No more oil, and the hair fights back'], story: [
    ['髮油停產了！大家正要慶祝……', 'オイルが製造中止になった！みんなで祝おうとした、その時……', 'The oil is gone for good! Everyone was ready to celebrate...'],
    ['頭髮卻發了最後一次脾氣，一夜反彈三尺！', '髪が最後のかんしゃくを起こし、一夜で三尺もリバウンド！', 'when the hair threw one last tantrum and grew three feet overnight!'],
    ['這時，街上出現了三十張「免費剪髮券」。', 'その頃、町に三十枚の「無料散髪券」が現れた。', 'Then thirty free haircut coupons appeared around town.'],
    ['券上有淚痕，還有桃花香。發券的人，是誰？', '券には涙の跡と、桃の花の香り。配っているのは誰だ？', 'They have tear stains and smell of peach blossoms. Who is handing them out?']] },
  { col: '#2b7fa8', dk: '#0c3247', no: ['第四章', '第四幕', 'Chapter 4'], name: ['濕掉的手帕', '濡れたハンカチ', 'The Wet Handkerchief'], sub: ['大耳朵的人，到底在哭什麼', '大きな耳の男は、なぜ泣くのか', 'Why does the man with big ears cry?'], story: [
    ['發券的，是個耳朵很大的男人。', '券を配っていたのは、やけに耳の大きな男だった。', 'The coupons came from a man with very big ears.'],
    ['他見人就哭，哭完就借東西，借完就不還。', '会えば泣き、泣いては物を借り、借りたら返さない。', 'He cries at everyone, borrows their things, and never returns them.'],
    ['他請了全天下剪頭髮，自己卻一次都沒剪過。', '天下の人に散髪をおごりながら、自分は一度も切ったことがない。', "He's treating the whole land to haircuts, but has never had one himself."],
    ['他到底在怕什麼？', '彼はいったい、何を怖がっているのだろう？', 'What is he so afraid of?']] },
  { col: '#d8638c', dk: '#5c1836', no: ['第五章', '第五幕', 'Chapter 5'], name: ['桃花宴', '桃の花の宴', 'The Peach Banquet'], sub: ['最後一張券，最後一顆頭', '最後の一枚、最後のひと頭', 'The last coupon, the last haircut'], story: [
    ['三十張券就快集滿，桃花宴要開始了。', '三十枚の券も、あと少し。まもなく桃の花の宴が始まる。', 'Almost all thirty coupons are in. The Peach Banquet is about to begin.'],
    ['可是，主人躲在桃園裡不敢出來。', 'ところが、主催者は桃園に隠れて出てこない。', "But the host is hiding in the peach garden and won't come out."],
    ['他怕的不是剪刀，是剪完以後的事。', '怖いのはハサミではない。切った後のことだ。', "It isn't the scissors he fears. It's what comes after."],
    ['最後一顆頭。剪刀，準備好了嗎？', '最後のひと頭。ハサミの準備はいいか？', 'One last head to go. Are your scissors ready?']] }
];
CHAPTERS.forEach(c => STR.push(c.no, c.name, c.sub, ...c.story)); // 交給 lang.js 翻譯
STR.push(...CHAPTERS.map(c => [`${c.no[0]}起的關卡會出現`, `${c.no[1]}以降のステージで出現`, `Appears from ${c.no[2]} onward`])); // 髮型圖鑑：這款從第幾章起出現
STR.push(['粗髮', '太い髪', 'Thick Hair'], ['同一撮要剪兩刀', '同じ房を2回斬る', 'Cut each tuft twice'], ['新訂單', '新しい注文', 'New order'], ['鬍子一撮都別剪到', 'ヒゲは一房も切らないこと', "Don't touch a single whisker"]);
STR.push(['通過{0}第 {1} 關開放', '{0}・第{1}章クリアで解放', 'Clear {0}, Stage {1} to unlock'], ['通過{0}第 {1} 關', '{0}・第{1}章をクリア', 'Clear {0}, Stage {1}'], ['{0}開放！', '{0} 開幕！', '{0} Unlocked!'], ['前往{0}', '{0}へ進む', 'Go to {0}'], ['章末決戰', '幕の決戦', 'Chapter Boss'], ['出戰！', '出陣！', 'FIGHT!'], ['看章節故事', '幕のあらすじを見る', 'Chapter story'], ['章節故事', '幕のあらすじ', 'Chapter Story'], ['全章過關！', '全ステージクリア！', 'Chapter cleared!']);

const Chapter = {
  open: i => { const d = Save.d; return d.unlocked || !i || !!d.stars[i - 1] || !!d.stars[i]; }, // 第 i 關能不能玩
  of: i => Math.floor(i / CHAP_LEN), ids: c => Array.from({ length: CHAP_LEN }, (_, j) => c * CHAP_LEN + j),
  done: c => Chapter.ids(c).filter(i => Save.d.stars[i]).length, stars: c => Chapter.ids(c).reduce((n, i) => n + (Save.d.stars[i] || 0), 0),
  seen: c => (Save.d.chap || 0) > c || Chapter.ids(c).some(i => Save.d.stars[i]), // 已經玩過的章節不再強制播故事
  see(c) { if ((Save.d.chap || 0) <= c) { Save.d.chap = c + 1; Save.write(); } },
  now: () => { const i = STAGES.findIndex((s, k) => !Save.d.stars[k]); return i < 0 ? -1 : i; }, // 第一個還沒過的關卡
  icon: (c, cls = '') => `<i class="cicon ${cls}" style="--x:${c * 25}%"></i>`, face: (c, after) => `<i class="cface" style="--x:${after ? 100 : 0}%;--y:${c * 25}%"></i>`
};
Object.assign(UI, {
  map() {
    const now = Chapter.of(Math.max(0, Chapter.now())), d = Save.d;
    this.show(`${this.head('三國剃頭戰記', 'hub')}<div class="chaps">${CHAPTERS.map((C, c) => { const open = Chapter.open(c * CHAP_LEN), n = Chapter.done(c), full = n === CHAP_LEN; return `<button class="chap ${open ? '' : 'lock'} ${open && c === now && !full ? 'now' : ''}" style="--c:${C.col};--d:${C.dk};--y:${c * 25}%" ${open ? `data-go="chap:${c}"` : 'disabled'}><i class="cbg"></i>${Chapter.face(c, full)}${Chapter.icon(c)}<span class="ctext"><small>${C.no[0]}</small><b>${C.name[0]}</b>${open ? `<em class="cbar ${full ? 'full' : ''}"><i style="width:${n * 10}%"></i></em><span class="cnum" data-raw>${n}/${CHAP_LEN}　★${Chapter.stars(c)}/50</span>` : `<span class="cnum">通過${CHAPTERS[c - 1].no[0]}第 ${CHAP_LEN} 關開放</span>`}</span></button>`; }).join('')}</div>${d.unlocked || !CFG.demoUnlock ? '' : '<button class="link" data-go="unlock">試玩用：解鎖全部關卡</button>'}`, 'chappage');
  },
  chap(c) {
    c = +c; if (!Chapter.open(c * CHAP_LEN)) return this.map(); if (!Chapter.seen(c)) return this.chapNew(c);
    const d = Save.d, now = Chapter.now(), C = CHAPTERS[c], level = (i, last) => { const s = STAGES[i], open = Chapter.open(i), z = i > 19, pos = last ? `--y:${c * 25}%` : z ? `--x:${i % 5 * 25}%;--y:${((i - 20) / 5 | 0) * 20}%` : `--x:${i % 4 / 3 * 100}%;--y:${(i / 4 | 0) * 25}%`; return `<button class="level ${open ? 'open' : 'lock'}${z ? ' s2' : ''}${last ? ' final' : ''}${i === now && open ? ' now' : ''}" style="${pos}" ${open ? `data-go="brief:${i}"` : 'disabled'}>${last ? Chapter.face(c, d.stars[i]) : ''}<small data-raw>${i % CHAP_LEN + 1}</small>${last ? '<span class="duel">章末決戰</span>' : ''}<b>${s.name}</b>${!open ? '<span class="locked">未解鎖</span>' : i === now ? '<span class="go">出戰！</span>' : starRow(d.stars[i] || 0)}</button>`; };
    this.show(`${this.head(C.name[0], 'map')}<nav class="ctabs">${CHAPTERS.map((k, j) => { const ok = Chapter.open(j * CHAP_LEN); return `<button ${j === c ? 'aria-current="page"' : ''} aria-label="${k.no[0]}" ${ok ? `data-go="chap:${j}"` : 'disabled'}>${Chapter.icon(j)}</button>`; }).join('')}</nav><button class="csub" data-go="chapNew:${c}"><span>${C.sub[0]}</span><small>看章節故事</small></button><div class="levels">${Chapter.ids(c).map((i, j) => level(i, j === CHAP_LEN - 1)).join('')}</div>`, 'chapin');
  },
  chapNew(c) { // 第一次進入 = 開放演出；之後 = 重看故事
    c = +c; const C = CHAPTERS[c], first = !Chapter.seen(c); Chapter.see(c); Game.run = null; $('#hud').hidden = true;
    this.show(`<h1>${first ? `${C.no[0]}開放！` : '章節故事'}</h1><div class="flagpole"></div><article class="cflag" style="--c:${C.col};--d:${C.dk}">${Chapter.icon(c, 'big')}<small>${C.no[0]}</small><h2>${C.name[0]}</h2><div class="cstory">${C.story.map((s, i) => `<p style="--i:${i}">${s[0]}</p>`).join('')}</div></article><button class="btn big" data-go="chap:${c}">${first ? `前往${C.no[0]}` : '返回'}</button>`, 'chapnew');
    if (first) { Sound.taiko(.7); Sound.taiko(.7, .18); Sound.win(); }
  }
});
{ const { result } = UI; UI.result = function (r) { // 打完第 10 關：「下一關」改成先看新章
  result.call(this, r); const n = r.idx + 1; if (!r.win || r.idx < 0 || n % CHAP_LEN || n >= STAGES.length) return; const b = $(`#menu .modal [data-go="brief:${n}"]`), c = Chapter.of(n); if (b) { b.dataset.go = 'chap:' + c; b.textContent = `前往${CHAPTERS[c].no[0]}`; }
}; }
