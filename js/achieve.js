/* 成就 (145 個)。取代軍寮的「挑戰任務」按鈕；挑戰任務的程式還留在 ui.js，要恢復時把按鈕加回去即可。
   ACH_SRC：[分類, 代號, 目前進度的函式, [條件 中, 日, 英], [[目標, 獎金, 名稱 中, 日, 英], …]]，條件裡的 {0} 會換成目標。
   累計數字存在 Save.d.stat；達成過的存在 Save.d.ach.done (之後數字變少也算數)，領過獎的存在 Save.d.ach.got。 */
const ACH_CATS = ['剪髮', '技巧', '關卡', 'BOSS・搗亂', '武將', '收藏・其他'];
const WOMEN = ['yueying', 'zhenji', 'sunshang', 'xiaoqiao'];
const ST = k => Stat.d[k] || 0, winsOf = () => Object.values(Stat.d.gens || {}), ownOf = n => GENERALS.filter(g => (!n || g.nation === n) && Save.d.owned.includes(g.id)).length, decoOf = s => Save.d.deco.own.filter(k => DECOR[k] && (!s || DECOR[k].slot === s)).length;
const one = (cat, id, now, how, gold, ...name) => [cat, id, now, how, [[1, gold, ...name]]];
const prank = (k, name, ...how) => [3, 'p_' + k, () => ST('p_' + k), how, [[5, 150, ...name]]];
const ACH_SRC = [
  [0, 'guests', () => ST('guests'), ['累計剪好 {0} 位客人', '合計{0}人をカット', 'Finish {0} customers in total'], [[1, 50, '開門大吉', '本日開店', 'Open for Business'], [30, 100, '街坊好評', 'ご近所で評判', 'Local Favorite'], [100, 200, '大排長龍', '行列のできる店', 'Line Out the Door'], [300, 300, '一軍之髮', '全軍カット', 'Army Barber'], [1000, 600, '千客萬來', '千客万来', 'A Thousand Heads'], [2000, 1000, '剃遍天下', '天下を剃る', 'Shaved the Realm']]],
  [0, 'cuts', () => ST('cuts'), ['累計剪下 {0} 撮頭髮', '合計{0}束を切る', 'Cut {0} tufts in total'], [[200, 100, '滿地頭髮', '床が毛だらけ', 'Hairy Floor'], [2000, 200, '掃把不夠用', 'ほうきが足りない', 'Need a Bigger Broom'], [10000, 400, '頭髮堆成山', '髪の山', 'Hair Mountain'], [30000, 1000, '斷髮如流水', '断髪の大河', 'River of Hair']]],
  [0, 'orders', () => ST('orders'), ['零失誤完成 {0} 次指定髮型', '指定の髪型をノーミスで{0}回', 'Finish {0} style orders without a mistake'], [[5, 100, '聽懂人話', '話のわかる店', 'Good Listener'], [50, 300, '客製專家', 'オーダー名人', 'Custom Cutter'], [200, 600, '讀心理髮師', '心を読む床屋', 'Mind-Reading Barber']]],

  [1, 'combo', () => ST('combo'), ['COMBO 達到 {0} 斬', '{0} COMBOを達成', 'Reach a {0} combo'], [[30, 50, '停不下來', '止まらない', "Can't Stop"], [60, 100, '剪刀殘影', 'ハサミの残像', 'Scissor Blur'], [100, 200, '百斬不停', '百斬', 'Hundred Hits'], [200, 400, '旋風剃頭手', '旋風の床屋', 'Whirlwind Barber'], [300, 800, 'COMBO 之神', 'コンボの神', 'Combo God']]],
  [1, 'slash', () => ST('slash'), ['一刀剪 {0} 撮頭髮', '一太刀で{0}束を切る', 'Cut {0} tufts in one stroke'], [[3, 50, '一石三鳥', '一石三鳥', 'Three in One'], [5, 100, '五撮落地', '五束落とし', 'Five at Once'], [7, 200, '一刀七斬', '一太刀七斬', 'Lucky Seven'], [10, 400, '十全十美', '十全十美', 'Perfect Ten']]],
  [1, 'crits', () => ST('crits'), ['累計 {0} 次會心一擊', '会心の一撃を合計{0}回', 'Land {0} perfect cuts in total'], [[1, 50, '靈光一閃', 'ひらめき', 'Flash of Genius'], [20, 150, '抓準時機', '絶妙の間', 'Right on Time'], [100, 400, '會心連發', '会心連発', 'Critical Streak'], [300, 800, '時間的主人', '時の主', 'Master of Timing']]],
  [1, 'perfect', () => ST('perfect'), ['零失誤剪好 {0} 位客人', 'ノーミスで{0}人をカット', 'Finish {0} customers without a mistake'], [[10, 100, '零瑕疵', '傷ひとつなし', 'Flawless'], [100, 300, '完美主義', '完璧主義', 'Perfectionist'], [500, 800, '神之手', '神の手', 'Hand of God']]],
  [1, 'score', () => Math.max(ST('score'), 0, ...Object.values(Save.d.best)), ['單場拿到 {0} 分', '1回で{0}点を獲得', 'Score {0} in one run'], [[50000, 100, '高分店家', '高得点の店', 'High Score Shop'], [150000, 500, '破表業績', '記録破りの売上', 'Off the Charts']]],

  ...[[100, '黃巾退散', '黄巾退散', 'Turbans Off'], [100, '酒還是溫的', '酒はまだ温かい', 'Still-Warm Wine'], [100, '虎牢關理髮', '虎牢関の散髪', 'Haircut at Hulao'], [100, '皇帝夢醒', '皇帝の夢、覚める', 'Emperor No More'], [150, '軍師換造型', '軍師のイメチェン', 'Strategist Makeover'], [150, '貴公子駕到', '貴公子参上', 'Noble New Look'], [150, '攻破鐵頭', '鉄頭やぶり', 'Hard Head Cracked'], [150, '寶劍出鞘', '宝剣抜刀', 'Sword Unsheathed'], [200, '赤壁燒髮', '赤壁炎上', 'Red Cliffs Burnout'], [200, '錦上添花', '錦馬超、さらに錦', 'Splendid Ma Chao'], [200, '神速理髮', '神速カット', 'Lightning Trim'], [500, '天下太平', '天下泰平', 'Peace at Last'],
    [200, '暴君變型男', '暴君イケメン化', 'Tyrant Glow-Up'], [200, '椅子還活著', '椅子は無事', 'The Chair Survived'], [200, '棺材退貨', '棺桶返品', 'Coffin Returned'], [250, '火氣降下來了', '火の気が引いた', 'Cooled Down'], [250, '七擒七剪', '七縦七剃', 'Seven Times Shorn'], [250, '鏡子還我', '鏡を返して', 'Give Back the Mirror'], [300, '筆記第一名', 'ノート一等賞', 'Best Note-Taker'], [800, '剪遍仙凡', '仙人も散髪', 'Barber of Immortals'],
    [200, '油頭先鋒', '油頭の先鋒', 'Greased Vanguard'], [200, '美名其醜', '名前負け返上', 'Not So Ugly'], [200, '白馬不過隙', '白馬は急に止まれない', 'Hold Your Horses'], [200, '虎口剪毛', '虎口で散髪', "Tiger's Trim"], [300, '髮傾天下', '髪で国傾く', 'Hair to Topple Nations'],
    [200, '箭下留髮', '矢の下の散髪', 'Arrow-Proof'], [200, '斧下理平', '斧よりハサミ', 'Scissors Beat Axe'], [200, '斷橋剪髮', '断橋の散髪', 'Broken Bridge Trim'], [250, '十二刀都剪', '傷も勲章', 'Scars and Scissors'], [350, '刮目相看', '刮目して見よ', 'Look Again'],
    [250, '老當益帥', '老いてますます男前', 'Silver and Sharp'], [250, '鳳雛展翅', '鳳雛はばたく', 'Phoenix Takes Off'], [250, '守城不守髮', '城は守れど髪は無理', 'Hair Undefended'], [250, '五斗米換一剪', '米五斗で一剃り', 'Five Pecks a Cut'], [400, '不哭不哭', '泣かない泣かない', 'There, There'],
    [300, '以毒攻髮', '毒をもって髪を制す', 'Poison Proof'], [300, '好人好頭', '好い人は好い頭', 'Good Guy Good Hair'], [300, '願打願剪', '苦肉のカット', 'Willing Victim'], [300, '恩怨兩清', '恩讐の彼方', 'Score Settled'], [450, '火神熄火', '火神しずまる', 'Fire Put Out'],
    [300, '滴油不沾', '油断大敵', 'Oil Resistant'], [300, '編到天亮', '編み込み徹夜', 'Braided All Night'], [300, '符到剪除', '護符もさっぱり', 'Charm Remover'], [300, '醫者自剪', '医者の不養生', 'Healer, Groom Thyself'], [500, '反骨剃平', '反骨を整える', 'Rebel Tamed'],
    [350, '翻山越髮', '山越え髪越え', 'Over the Mountain'], [350, '野心理平', '野心もカット', 'Ambition Trimmed'], [350, '七步成髮', '七歩の髪', 'Seven-Step Style'], [350, '生子當如此頭', '息子にしたい髪型', 'Hair Apparent'], [1500, '天下一桃園', '天下みな桃園', 'One Big Peach Garden']].map(([g, ...n], i) => one(2, 's' + (i + 1), () => +!!Save.d.stars[i], [`通過第${'一二三四五'[i / 10 | 0]}章第 ${i % 10 + 1} 關`, `第${'一二三四五'[i / 10 | 0]}幕・第${i % 10 + 1}章をクリア`, `Clear Chapter ${(i / 10 | 0) + 1}, Stage ${i % 10 + 1}`], g, ...n)),
  [2, 'stars', () => starsAll(), ['劇情模式拿到 {0} 顆星', 'ストーリーで星を{0}個集める', 'Earn {0} stars in Story'], [[20, 200, '星光初現', '星の輝き', 'First Stars'], [40, 400, '滿天星斗', '満天の星', 'Starry Sky'], [60, 1000, '六十顆星', '六十の星', '60 Stars'], [80, 1000, '星河滿店', '星の川', 'River of Stars'], [100, 1500, '一百顆星', '百の星', '100 Stars'], [150, 1500, '星光大道', 'スターロード', 'Walk of Stars'], [200, 2000, '摘星理髮師', '星をつかむ床屋', 'Star Catcher'], [250, 3000, '滿天全星', '全天の星', 'Every Star in the Sky']]],
  [2, 'clean', () => ST('clean'), ['零失誤過關 {0} 次', 'ノーミスで{0}回クリア', 'Clear {0} stages without a mistake'], [[1, 100, '毫髮無傷', 'かすり傷なし', 'Not a Scratch'], [10, 400, '安全第一', '安全第一', 'Safety First'], [30, 800, '金鐘罩', '鉄壁の職人', 'Untouchable']]],
  [2, 'wins', () => ST('wins'), ['累計過關 {0} 次', '合計{0}回クリア', 'Clear {0} stages in total'], [[20, 200, '生意興隆', '商売繁盛', 'Booming Business'], [100, 800, '百年老店', '百年の老舗', 'Century-Old Shop']]],

  [3, 'boss', () => ST('boss'), ['累計剪好 {0} 位 BOSS', 'BOSSを合計{0}人カット', 'Finish {0} bosses in total'], [[10, 150, '魔王剋星', '魔王キラー', 'Boss Buster'], [30, 300, '魔王指定店', '魔王の行きつけ', "The Bosses' Choice"], [100, 800, '群雄御用', '群雄御用達', "Warlords' Barber"]]],
  [3, 'outwit', () => ST('outwit'), ['累計破解 {0} 次搗亂', 'いたずらを合計{0}回止める', 'Stop {0} pranks in total'], [[20, 100, '見招拆招', '手の内お見通し', 'Nice Try'], [100, 250, '店內糾察隊', '店の風紀委員', 'Order in the Shop'], [300, 600, '沒人敢鬧', '誰も騒げない', 'Nobody Acts Up']]],
  prank('phone', ['沒收大隊', '没収係', 'Phone Police'], '沒收 {0} 次手機', 'スマホを{0}回没収', 'Confiscate {0} phones'),
  prank('stand', ['請坐好', '座ってください', 'Please Be Seated'], '把站起來的客人按回座位 {0} 次', '立った客を{0}回座らせる', 'Sit {0} standing customers back down'),
  prank('bee', ['捕蜂達人', 'ハチ取り名人', 'Bee Catcher'], '打中 {0} 隻蜜蜂', 'ハチを{0}匹たたく', 'Swat {0} bees'),
  prank('helmet', ['掀頭盔的人', '兜めくり', 'Helmet Lifter'], '掀掉 {0} 頂頭盔', '兜を{0}個めくる', 'Knock off {0} helmets'),
  prank('guard', ['手拿開', '手をどけて', 'Hands Off'], '拍開護頭的手 {0} 次', '頭を守る手を{0}回どける', 'Slap away guarding hands {0} times'),
  prank('spin', ['轉椅剎車', '椅子ブレーキ', 'Chair Brake'], '把轉椅子的客人轉回來 {0} 次', '回った椅子を{0}回戻す', 'Turn {0} spinning chairs back'),
  [3, 'parry', () => ST('parry'), ['彈開 BOSS 的畫戟 {0} 次', 'BOSSの戟を{0}回はじく', 'Parry boss halberds {0} times'], [[3, 300, '戟下留人', '戟はじき', 'Halberd Parry']]],
  [3, 'seen', () => ST('seen'), ['看穿 BOSS 的分身 {0} 次', 'BOSSの分身を{0}回見破る', 'See through boss clones {0} times'], [[3, 300, '火眼金睛', '真実の目', 'Eagle Eye']]],
  [3, 'items', () => ST('items'), ['在場上拿到 {0} 個道具', '出てきたアイテムを{0}個取る', 'Grab {0} items during play'], [[10, 100, '撿到寶', '拾い物', 'Finders Keepers'], [100, 300, '道具大戶', '道具長者', 'Item Hoarder']]],

  [4, 'owned', () => ownOf(), ['招募 {0} 位武將', '武将を{0}人仲間にする', 'Recruit {0} generals'], [[5, 200, '人手充足', '人手十分', 'Fully Staffed'], [10, 400, '名將雲集', '名将集結', 'Gathering of Heroes'], [15, 800, '十五虎將', '十五人衆', 'The Fifteen']]],
  ...[['shu', '蜀漢全員到齊', '蜀、全員集合', 'All of Shu', '蜀', '蜀', 'Shu'], ['wei', '曹魏全員到齊', '魏、全員集合', 'All of Wei', '魏', '魏', 'Wei'], ['wu', '東吳全員到齊', '呉、全員集合', 'All of Wu', '吳', '呉', 'Wu']].map(([k, a, b, c, x, y, z]) => [4, k, () => ownOf(k), [`招募${x}國全部 {0} 位武將`, `${y}の武将{0}人を全員仲間にする`, `Recruit all {0} ${z} generals`], [[GENERALS.filter(g => g.nation === k).length, 300, a, b, c]]]),
  [4, 'musou', () => ST('musou'), ['發動 {0} 次無雙', '無双を{0}回発動', 'Use Musou {0} times'], [[1, 50, '無雙初體驗', 'はじめての無双', 'First Musou'], [50, 250, '無雙上癮', '無双中毒', 'Musou Addict'], [200, 700, '真正的無雙', '真の無双', 'True Musou']]],
  [4, 'mcuts', () => ST('mcuts'), ['用無雙剪下 {0} 撮頭髮', '無双で{0}束を切る', 'Cut {0} tufts with Musou'], [[1000, 300, '頭髮暴風雨', '髪の嵐', 'Hair Storm']]],
  [4, 'gens', () => winsOf().length, ['用 {0} 位不同的武將過關', '{0}人の武将でクリア', 'Clear stages with {0} different generals'], [[5, 300, '輪班制', 'シフト制', 'Shift Work'], [15, 1000, '全員上場', '全員出場', "Everyone's Turn"]]],
  [4, 'women', () => WOMEN.filter(k => (Stat.d.gens || {})[k]).length, ['用 {0} 位女武將各過關一次', '女性武将{0}人でそれぞれクリア', 'Clear a stage with each of the {0} female generals'], [[4, 300, '女力理髮廳', '女子力サロン', "Ladies' Salon"]]],
  [4, 'main', () => Math.max(0, ...winsOf()), ['用同一位武將過關 {0} 次', '同じ武将で{0}回クリア', 'Clear {0} stages with the same general'], [[20, 400, '本店招牌', '看板武将', 'Star Stylist']]],

  [5, 'album', () => Object.keys(Save.d.album).length, ['收集 {0} 款髮型', '髪型を{0}種類集める', 'Collect {0} hairstyles'], [[5, 100, '髮型新手', '髪型入門', 'Style Starter'], [15, 200, '造型收藏家', '髪型コレクター', 'Style Collector'], [30, 500, '流行教主', '流行の教祖', 'Trendsetter'], [50, 1000, '髮型百科', '髪型大百科', 'Style Encyclopedia'], [75, 1200, '造型字典', '髪型大辞典', 'Style Dictionary'], [100, 2000, '百變宗師', '百変の宗師', 'Master of 100 Looks']]],
  [5, 'sr', () => STYLES.filter(s => s.rar === 3 && Save.d.album[s.id]).length, ['收集 {0} 款 SR 髮型', 'SRの髪型を{0}種類集める', 'Collect {0} SR hairstyles'], [[1, 200, '稀世髮型', '世にも珍しい髪型', 'Rare Hair'], [5, 600, '奇蹟造型師', '奇跡のスタイリスト', 'Miracle Stylist']]],
  [5, 'deco', () => decoOf(), ['擁有 {0} 款裝飾道具', '装飾アイテムを{0}個持つ', 'Own {0} cosmetics'], [[1, 50, '打扮一下', 'ちょっとおしゃれ', 'Dress Up'], [5, 200, '愛漂亮', 'おしゃれ好き', 'Fashionable'], [15, 500, '時尚大亨', 'ファッション王', 'Fashion Mogul'], [Object.keys(DECOR).length, 1000, '衣櫃爆滿', '満杯のクローゼット', 'Full Wardrobe']]],
  [5, 'suit', () => decoOf('suit'), ['擁有全部 {0} 套武將服裝', '武将の衣装{0}着をすべて持つ', 'Own all {0} outfits'], [[Object.values(DECOR).filter(d => d.slot === 'suit').length, 500, '三套換著穿', '三着コーデ', 'Three Outfits']]],
  [5, 'fac', () => Fac.count(), ['收集店面裝飾 {0} 款', 'お店の飾りを{0}種集める', 'Collect {0} shop looks'], [[1, 100, '小小裝潢', 'ちょっと改装', 'First Renovation'], [5, 300, '越來越氣派', '立派なお店', 'Looking Grand'], [9, 800, '天下第一店', '天下一の店', 'Best Shop in the Realm']]],
  [5, 'angry', () => ST('angry'), ['累計被客訴 {0} 次', 'クレームを合計{0}回受ける', 'Get {0} complaints in total'], [[1, 50, '第一次被客訴', 'はじめてのクレーム', 'First Complaint'], [20, 200, '臉皮很厚', '面の皮が厚い', 'Thick Skin']]],
  [5, 'photo', () => ST('photo'), ['分享或儲存 {0} 張照片', '写真を{0}枚シェアまたは保存', 'Share or save {0} photo'], [[1, 50, '留下黑歷史', '黒歴史を保存', 'Evidence Saved']]],
  [5, 'streak', () => Save.d.streak, ['連續登入 {0} 天', '{0}日連続でログイン', 'Log in {0} days in a row'], [[7, 300, '天天開店', '年中無休', 'Open Every Day']]],
  [5, 'coins', () => Save.d.coins, ['身上存到 {0} 金', '所持金{0}に到達', 'Hold {0} gold at once'], [[10000, 300, '小有積蓄', '小金持ち', 'Nest Egg']]]
];
const ACHS = ACH_SRC.flatMap(([cat, id, now, how, L]) => { STR.push(how); return L.map(([need, gold, ...name]) => { STR.push(name); return { id: id + need, cat, now, need, gold, name: name[0], how: how[0].replace('{0}', need) }; }); });
STR.push(['成就', '実績', 'Achievements'], ['武將', '武将', 'Generals'], ['剪髮', 'カット', 'Cutting'], ['技巧', '技', 'Skill'], ['關卡', 'ステージ', 'Stages'], ['BOSS・搗亂', 'BOSS・妨害', 'Bosses'], ['收藏・其他', '収集・他', 'Other'],
  ['已達成 {0}/{1}', '達成 {0}/{1}', 'Done {0}/{1}'], ['全部領取 +{0} 金', 'すべて受け取る +{0}金', 'Claim all +{0} G'], ['領取 {0} 金', '受取 {0}金', 'Claim {0} G'], ['已領取', '受取済み', 'Claimed'], ['獎勵 {0} 金', '報酬 {0}金', '{0} G'], ['達成成就', '実績達成', 'Achievements'], ['{0} 個（到「成就」領獎）', '{0}件（「実績」で受け取り）', '{0} (claim in Achievements)']);

const Ach = {
  tab: 0,
  get d() { return Save.d.ach = Save.d.ach || { done: [], got: [] }; },
  check() { const D = this.d.done, L = ACHS.filter(a => !D.includes(a.id) && a.now() >= a.need); if (L.length) { D.push(...L.map(a => a.id)); Save.write(); } return L; },
  ready(cat) { const { done, got } = this.d; return ACHS.filter(a => (cat == null || a.cat === cat) && done.includes(a.id) && !got.includes(a.id)); },
  add(k, n = 1) { const r = Game.run; if (r && r.mode !== 'tut') { const s = Stat.d; s[k] = (s[k] || 0) + n; } } // 教學不列入
};

/* 遊戲中的計數 */
{ const { cutTuft, shorn, outwit, beaten, musou, useItem } = Game;
  Game.cutTuft = function (q, t, s) { Ach.add('cuts'); if (this.run.musouT) Ach.add('mcuts'); cutTuft.call(this, q, t, s); };
  Game.shorn = function (q) { const had = q.fin; shorn.call(this, q); if (!had && q.fin && this.run.gain) { Ach.add('perfect'); if (q.order && q.order !== 'all') Ach.add('orders'); } };
  Game.outwit = function (q, ...a) { const k = q.act; outwit.call(this, q, ...a); Ach.add('outwit'); if (k) Ach.add('p_' + k); };
  Game.beaten = function (q, text) { beaten.call(this, q, text); if (text === '看穿了!') Ach.add('seen'); if (text === '彈開!' && !(q.sk && q.sk.again)) Ach.add('parry'); };
  Game.musou = function () { const r = this.run, had = r && r.cut; musou.call(this); if (r && r.cut && !had) Ach.add('musou'); };
  Game.useItem = function (it) { if (it.k !== 'bomb') Ach.add('items'); useItem.call(this, it); };
}

{ const { result, hub, photoSave, photoShare } = UI, snap = () => { Ach.add('photo'); Ach.check(); Save.write(); };
  Object.assign(UI, {
    result(r) {
      if (r.mode !== 'tut' && !r.counted) { r.counted = true; const s = Stat.d; s.score = Math.max(s.score || 0, r.score); if (r.bossDown) Ach.add('boss'); if (r.win) { Ach.add('wins'); s.gens = s.gens || {}; s.gens[r.g.id] = (s.gens[r.g.id] || 0) + 1; } }
      result.call(this, r); if (r.mode === 'tut') return; const L = Ach.check(), m = $('#menu .sum'); if (L.length && m) m.insertAdjacentHTML('beforeend', `<dt>達成成就</dt><dd>${L.length} 個（到「成就」領獎）</dd>`);
    },
    hub() { hub.call(this); if (Ach.check().length) { const n = $('#menu .navbar'); if (n) n.outerHTML = NavBar.html(this.at); } }, // 剛達成的成就要亮提示點
    photoSave() { if (Photo.file) snap(); photoSave.call(this); },
    photoShare() { if (Photo.file) snap(); return photoShare.call(this); },
    achieve(t) {
      if (t != null) Ach.tab = +t; Ach.check(); const { done, got } = Ach.d, all = Ach.ready(), sum = all.reduce((a, b) => a + b.gold, 0), rank = a => got.includes(a.id) ? 2 : done.includes(a.id) ? 0 : 1;
      this.show(`${this.head('成就', 'hub')}<div class="prog"><b>已達成 ${done.length}/${ACHS.length}</b><span><i style="width:${done.length / ACHS.length * 100}%"></i></span></div>
      <nav class="achtabs">${ACH_CATS.map((n, i) => `<button class="btn ${i === Ach.tab ? '' : 'yellow'}" aria-pressed="${i === Ach.tab}" data-go="achieve:${i}">${n}${Ach.ready(i).length ? '<em class="dot" data-raw></em>' : ''}</button>`).join('')}</nav>
      ${sum ? `<button class="btn" data-go="claimAll">全部領取 +${sum} 金</button>` : ''}<div class="titles ach">${ACHS.filter(a => a.cat === Ach.tab).sort((a, b) => rank(a) - rank(b)).map(a => { const k = rank(a), n = k === 1 ? Math.min(a.now(), a.need) : a.need; return `<article class="${['on', 'todo', 'lock'][k]}"><b>${a.name}</b><span>${a.how}</span>${k ? `<small>${k === 2 ? '已領取' : `獎勵 ${a.gold} 金`}</small>` : `<button class="btn" data-go="claim:${a.id}">領取 ${a.gold} 金</button>`}${k === 1 ? `<div class="bar2"><i style="width:${n / a.need * 100}%"></i><u data-raw>${n} / ${a.need}</u></div>` : ''}</article>`; }).join('')}</div>`, 'achpage');
    },
    claim(id) { this.pay(Ach.ready().filter(a => a.id === id)); },
    claimAll() { this.pay(Ach.ready()); },
    pay(L) { if (!L.length) return; const y = ($('#menu .ach') || {}).scrollTop || 0; Ach.d.got.push(...L.map(a => a.id)); Save.d.coins += L.reduce((a, b) => a + b.gold, 0); Save.write(); Sound.item(); this.achieve(); const e = $('#menu .ach'); if (e) e.scrollTop = y; }
  });
}
