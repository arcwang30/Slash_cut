/* 亂剪無雙 — 企劃數值表。調整手感、關卡、武將、道具只需要改這個檔案。 */
const CFG = {
  demoUnlock: false,     // true：關卡頁最下方顯示「試玩用：解鎖全部關卡」
  hp: 3,                 // 初始生命剪刀
  hpMax: 6,              // 吃愛心的上限；要高於 初始 3 + 武將加成 + 道具
  bladeRadius: 11,       // 刀刃判定半徑
  bossHairHp: 2,         // BOSS 每撮頭髮要剪幾刀
  thickFrom: 6,          // 第幾關起士兵出現要剪兩刀的粗髮
  thickRate: 0.3,        // 粗髮比例
  comboWindow: 2.2,      // 幾秒內沒剪到頭髮就斷 COMBO
  gaugePerCut: 1.5,      // 每撮頭髮累積的無雙值 (滿 100)
  boltTime: 6,           // 閃電無敵秒數
  hurtInvul: 0.9,        // 受傷後短暫無敵
  scorePerTuft: 100,
  pushBonus: 500,        // 推走客人的基本分
  perfectBonus: 500,     // 沒劃到臉的加分
  hurtPenalty: 300,
  mood: 3,               // 客人滿意度：剪錯一撮扣 1，扣光就客訴 (少一條命)
  orderBonus: 800,       // 照訂單剪、一撮都沒剪錯的加分
  // 一刀多撮：[至少幾撮, 倍率]，由大到小。倍率乘在這一刀的頭髮分數上
  strokeMult: [[10, 5], [7, 3], [5, 2], [3, 1.5]],
  strokeTime: 0.8,       // 一刀最長幾秒；急轉彎也算新的一刀
  strokeMiss: 130,       // 一刀劃過這麼長 (px) 卻沒碰到頭髮，就中斷 COMBO
  firstAct: [.5, 2.2],   // 客人坐下後幾秒第一次搗亂 (越小，搗亂越常見)
  itemEvery: [6, 10],    // 外來道具出現間隔 (秒)
  unlockCost: 800,
  scorePerCoin: 600      // 幾分換 1 金 (人數增加後由 400 調高，避免金幣太多)
};

const NATIONS = {
  shu: { name: '蜀', color: '#1f9e5a', dark: '#0f6b3b', motto: '仁義剃頭，童叟無欺' },
  wei: { name: '魏', color: '#2f6fe0', dark: '#1a4299', motto: '寧可我剃天下人' },
  wu:  { name: '吳', color: '#e8392f', dark: '#a01d1a', motto: '江東美髮，火速完工' }
};

/* perk 會覆寫或加成 CFG 的數值 */
const GENERALS = [
  { id: 'guanyu',   nation: 'shu', name: '關羽',   weapon: 'razor',    tool: '青龍偃月剃刀', perk: { blade: 6 },   perkText: '刀刃判定更寬',
    skin: '#e88a6a', hair: '#1f1a2b', look: { hat: 'scarf', beard: 'long', eyes: 'slim' }, cry: '一刀，落髮。',
    mu: { k: 'sweep', time: 5, name: '青龍一閃', desc: '橫掃整排頭髮，還能拿一刀倍率' } },
  { id: 'zhangfei', nation: 'shu', name: '張飛',   weapon: 'scissors', tool: '丈八蛇矛剪',   perk: { gauge: 1.35 }, perkText: '無雙值累積 +35%',
    skin: '#c98a5e', hair: '#231a1a', look: { hat: 'band', beard: 'wild', eyes: 'round' }, cry: '誰敢來剪頭！',
    mu: { k: 'roar', time: 5, name: '當陽怒吼', desc: '震飛頭髮和炸彈，時間 +3 秒' } },
  { id: 'zhaoyun',  nation: 'shu', name: '趙雲',   weapon: 'dual',     tool: '龍膽雙頭剪',   perk: { guard: 1.1 }, perkText: '受傷後的無敵時間 +1.1 秒',
    skin: '#f8d6b8', hair: '#2c3658', cloth: { color: '#dde9ee', dark: '#2f8f6c' }, look: { hat: 'zhao', beard: '', eyes: 'pretty' }, cry: '再亂的頭髮，我也殺得出來！',
    mu: { k: 'dash', time: 5, name: '七進七出', desc: '左右來回衝刺，第七趟一次清光' } },
  { id: 'zhuge',    nation: 'shu', name: '諸葛亮', weapon: 'fan',      tool: '羽扇吹風機',   perk: { foresee: .7 }, perkText: '客人搗亂提早 0.7 秒預告',
    skin: '#f6dcc0', hair: '#3a3444', cloth: { color: '#c9e4d8', dark: '#2a7565' }, look: { hat: 'guan', beard: 'wise', eyes: 'slim' }, cry: '你的髮型，早在預料之中。',
    mu: { k: 'wind', time: 5, name: '孔明借風', desc: '手指往哪邊滑，風就把頭髮往哪邊吹走', tip: '左右滑動，借東風！' } },
  { id: 'yueying',  nation: 'shu', name: '黃月英', weapon: 'ox',       tool: '木牛流馬電推', perk: { items: .6 },  perkText: '道具更常出現',
    skin: '#ffdcc0', hair: '#a5502a', cloth: { color: '#46b36e', dark: '#7a4c2a' }, look: { hat: 'goggle', beard: '', eyes: 'pretty' }, cry: '新發明，拿你試一下！',
    mu: { k: 'robots', time: 5, name: '機關剃頭', desc: '三台小牛自動剪髮，還會拆炸彈' } },
  { id: 'caocao',   nation: 'wei', name: '曹操',   weapon: 'clipper',  tool: '倚天電推剪',   perk: { coin: 1.3 },  perkText: '關卡金幣 +30%',
    skin: '#f3c9a0', hair: '#2a2440', look: { hat: 'crown', beard: 'goatee', eyes: 'slim' }, cry: '天下頭髮，盡歸於孤。',
    mu: { k: 'vacuum', time: 5, name: '天下歸心', desc: '把頭髮吸光，每撮多 1 金' } },
  { id: 'xiahou',   nation: 'wei', name: '夏侯惇', weapon: 'razor',    tool: '麒麟牙剃刀',   perk: { hp: 1 },      perkText: '生命剪刀 +1',
    skin: '#e9b48a', hair: '#3a2f5c', look: { hat: 'wolf', beard: 'stache', eyes: 'patch' }, cry: '一隻眼，也剪得齊！',
    mu: { k: 'frenzy', time: 5, name: '獨眼狂斬', desc: '四面亂斬，並補回 1 點生命' } },
  { id: 'zhangliao', nation: 'wei', name: '張遼',  weapon: 'hook',     tool: '雙鉤剃刀',     perk: { hush: .7 },   perkText: '客人搗亂時間 -30%',
    skin: '#e2b48e', hair: '#39404f', cloth: { color: '#46599c', dark: '#202a52' }, look: { hat: 'slick', beard: 'sharp', eyes: 'slim' }, cry: '別動。',
    mu: { k: 'freeze', time: 5.5, name: '威震逍遙', desc: '時間暫停，放心自己剪', tip: '時間暫停了，快剪！' } },
  { id: 'xuchu',    nation: 'wei', name: '許褚',   weapon: 'hammer',   tool: '巨錘推剪',     perk: { heavy: 1 },   perkText: '士兵粗髮一刀斷，BOSS 粗髮減半',
    skin: '#eab088', hair: '#33262a', cloth: { color: '#3f86dc', dark: '#24407e' }, look: { hat: 'bald', beard: '', eyes: 'round' }, cry: '俺沒頭髮，你也別想有！',
    mu: { k: 'quake', time: 5.5, name: '虎痴重擊', desc: '點一下槌一下，震落整片頭髮', tip: '點頭髮，用力槌！' } },
  { id: 'zhenji',   nation: 'wei', name: '甄姬',   weapon: 'flute',    tool: '玉笛燙髮棒',   perk: { order: 2 },   perkText: '照訂單剪全對，加分 ×2',
    skin: '#ffe6d6', hair: '#2b2140', cloth: { color: '#8b97f2', dark: '#3d3f9c' }, look: { hat: 'phoenix', beard: '', eyes: 'pretty' }, cry: '這種髮型，也敢來見我？',
    mu: { k: 'notes', time: 6, name: '洛神之曲', desc: '手指滑過音符，連得越長剪越多', tip: '滑過音符，不要斷！' } },
  { id: 'zhouyu',   nation: 'wu',  name: '周瑜',   weapon: 'scissors', tool: '古錠雙刃剪',   perk: { combo: 1.2 }, perkText: 'COMBO 維持時間 +1.2 秒',
    skin: '#fbdcc0', hair: '#7a3b22', look: { hat: 'pony', beard: '', eyes: 'pretty' }, cry: '髮型，也要有旋律。',
    mu: { k: 'beat', time: 5.6, name: '赤壁琴音', desc: '跟著圓圈點擊，越準剪越多', tip: '圓圈重疊時點擊！' } },
  { id: 'sunshang', nation: 'wu',  name: '孫尚香', weapon: 'clipper',  tool: '日月乾坤推',   perk: { time: 10 },   perkText: '關卡時間 +10 秒',
    skin: '#ffe0c8', hair: '#c4552d', look: { hat: 'buns', beard: '', eyes: 'pretty' }, cry: '坐好，本小姐要剪了！',
    mu: { k: 'shots', time: 6.5, name: '弓腰連射', desc: '剪刀連射，點哪裡就射哪裡', tip: '點頭髮，多射幾把剪刀！' } },
  { id: 'sunce',    nation: 'wu',  name: '孫策',   weapon: 'tonfa',    tool: '霸王雙拐剪',   perk: { flow: 1 },    perkText: '一刀倍率少 1 撮就能達成',
    skin: '#f0bd92', hair: '#74401f', cloth: { color: '#ee5a2a', dark: '#7c2616' }, look: { hat: 'sunny', beard: '', eyes: 'normal' }, cry: '哈哈！來比誰剪得快！',
    mu: { k: 'rush', time: 5.5, name: '霸王連打', desc: '連點越快剪越快，每 10 下大爆發', tip: '用力連點！' } },
  { id: 'ganning',  nation: 'wu',  name: '甘寧',   weapon: 'chain',    tool: '錦帆鎖鏈剪',   perk: { outwit: 2 },  perkText: '破解搗亂的加分 ×2',
    skin: '#c98b60', hair: '#1f6470', cloth: { color: '#c9372e', dark: '#1d4a57' }, look: { hat: 'pirate', beard: '', eyes: 'slim' }, cry: '聽到鈴聲，頭髮就沒了！',
    mu: { k: 'night', time: 5.5, name: '百騎劫營', desc: '黑夜裡頭髮發光，自己劃中分數加倍', tip: '劃發光的頭髮，分數加倍！' } },
  { id: 'xiaoqiao', nation: 'wu',  name: '小喬',   weapon: 'fans',     tool: '雙扇剪',       perk: { mood: 1 },    perkText: '客人滿意度 +1 格',
    skin: '#ffe4d0', hair: '#dd9a48', cloth: { color: '#ff8fae', dark: '#cf3f66' }, look: { hat: 'twin', beard: '', eyes: 'pretty' }, cry: '轉一圈，就變可愛囉！',
    mu: { k: 'petal', time: 5, name: '花舞旋風', desc: '花瓣捲走頭髮，剪完的客人多給好評' } }
];

/* BOSS 招式 (boss.js)。在 BOSS 資料加 skill: 'thunder' | 'halberd' | 'clone'，或 boss2.js 的 'twin' | 'flood' | 'fire' | 'dodge' | 'read' | 'magic' 就會使用 */
const ADS = { reviveHp: 2, reviveTime: 20, testSec: 5 };   // 看廣告復活後至少有幾條命、幾秒；testSec = 測試廣告的長度 (ads.js)
const TUTORIAL = { gold: 500 };   // 第一次完成新手教學的獎勵；課程內容在 tutorial.js
const SKILL = {
  first: 1.8, every: [6.5, 9],   // 登場或換層後幾秒出第一招、之後每幾秒一次
  debut: .6,                     // 新招式登場的那一關，第一次出手的速度倍率
  stun: 2.4, bonus: 1500,        // 破解後的暈眩秒數與加分
  thunder: { name: '落雷之術!', tip: '快離開發光的地方！', warn: 1.35, min: .95, half: 52, burn: 2 },                // warn 預告秒數 (每層縮短)、half 落雷半寬、burn 燒掉自己幾撮
  halberd: { name: '方天畫戟!', tip: '往箭頭方向劃，彈開畫戟！', warn: 1.75, min: 1.15, swipe: 120 },               // swipe 要劃多長 (px)
  clone:   { name: '分身之術!', tip: '盯緊真正的本尊！', scale: .52, swapMax: 6, tell: 1.6, limit: 4.5, cost: 5 },  // tell 幾秒後真身冒汗、limit 選擇時限、cost 選錯扣秒
  twin:    { name: '雙戟連揮!', warn: 1.65, min: 1.2, second: 1.25, stop: 1 },                                          // second 第二下的反應時間
  flood:   { name: '水淹樊城!', tip: '先剪露出水面的頭髮！', limit: 6.5, need: 4, cost: 3 },                            // need 剪幾撮就退潮、cost 逾時扣秒
  fire:    { name: '火燒連營!', tip: '火會照號碼燒過去，跟在後面！', warn: 1.35, min: 1, gap: .34, burnT: .42, half: 48 }, // gap 每道火相隔秒數
  dodge:   { name: '華麗閃身!', tip: '等他停下來再劃！', go: .32, stay: 1.15, min: .8, times: 5, dx: 118, need: 4, stop: 1 }, // need 停一次剪幾撮算逮到
  read:    { name: '看破!',     tip: '紅箭頭的方向會被擋，換方向劃！', limit: 7, need: 4 },                              // need 換幾次方向算破解
  // 第 21 關以後 (boss3.js)。cost = 逾時扣秒、need = 幾次算破解、half / r = 判定半寬
  charge:  { name: '白馬衝陣!', tip: '白馬衝過來時，離開那一排！', warn: 1.15, min: .85, run: .62, gap: .35, times: 3, half: 62 },
  tiger:   { name: '猛虎撲擊!', tip: '虎爪落下前，用力劃過去！', warn: 1.6, min: 1.15, swipe: 110, stop: 1 },
  dance:   { name: '傾國之舞!', tip: '圓圈重疊的瞬間再下刀！', beat: 1.05, win: .24, need: 4, limit: 11, cost: 3 },
  arrows:  { name: '連珠箭!',   tip: '把飛來的箭通通劃掉！', fly: 1.75, gap: .62, n: 4, r: 54, stop: 1 },
  stealth: { name: '白衣渡江!', tip: '頭髮隱形了！記住位置剪下去！', limit: 8, need: 5, cost: 3, every: 1.7, flash: .28 },
  chain:   { name: '連環計!',   tip: '鎖在一起的頭髮要一刀連完！', n: 4, limit: 8, cost: 3 },
  talisman:{ name: '五斗米符咒!', tip: '往下劃，撕掉符咒！', n: 3, limit: 7, cost: 3, pull: 42, stop: 1 },
  poison:  { name: '毒霧!',     tip: '滑動手指，把毒霧撥開！', limit: 8, cost: 3, r: 74, left: .22, stop: 1 },
  dagger:  { name: '火神飛刀!', tip: '飛刀會飛回來，離它遠一點！', warn: 1.1, min: .85, fly: 1.05, trips: 2, r: 62 },
  rattan:  { name: '藤甲護身!', tip: '先劃開藤甲，再剪一次！', n: 7, limit: 9 },
  heal:    { name: '回春術!',   tip: '頭髮會長回來！剪得比它快！', limit: 8, every: .8, need: 6, cost: 2 },
  rocks:   { name: '落石!',     tip: '石頭要掉下來了，快躲開！', warn: 1.05, min: .8, fall: .7, gap: .5, n: 5, r: 62 },
  ice:     { name: '寒冰封髮!', tip: '連續敲，把冰塊敲碎！', need: 7, limit: 6, cost: 3, stop: 1 },
  mix:     { name: '' }, oath: { name: '' }                      // mix 依 boss.mix 輪流出招；oath 關羽、張飛與淚水輪流
};

/* 髮型訂單：keep 決定哪些髮束要留下 (x 左負右正、y 上負下正，front = 瀏海)。
   關卡的 orders 是會出現的訂單，沒寫就用 ORDER_MIX；重複寫的比較常出現。該髮型做不到的訂單不會抽到。 */
const ORDERS = {
  all:    { name: '全部剃光', say: '全部剃光！',       keep: () => false },
  left:   { name: '只剪左邊', say: '只剪左邊就好！',   keep: t => t.x > 0 },
  right:  { name: '只剪右邊', say: '只剪右邊就好！',   keep: t => t.x < 0 },
  fringe: { name: '留瀏海',   say: '瀏海要留著喔！',   keep: t => t.front && t.y < 0 },
  top:    { name: '留頭頂',   say: '頭頂別動！',       keep: t => Math.abs(t.x) < 45 && t.y < -50 },
  beard:  { from: 10, name: '留鬍子',   say: '鬍子是我的命！',   keep: t => t.y > 40 && t.kind === 'spike' }
};
const ORDER_MIX = ['all', 'all', 'left', 'right', 'fringe', 'top', 'beard', 'beard'];

/* 各招無雙的數值 (musou.js)。every = 幾秒出手一次；持續秒數在武將的 mu.time */
const MUSOU = {
  sweep:  { every: .5, band: 62, mult: 2 },             // band 一刀涵蓋的上下範圍 (px)、mult 倍率上限
  roar:   { every: .45, part: .5, min: 5, time: 3 },    // part 每吼震掉剩餘頭髮的比例
  vacuum: { every: .055, gold: 1 },
  frenzy: { every: .13 },
  beat:   { first: .6, every: .5, perfect: .1, good: .21, cut: [3, 6, 10], bonus: 300 },   // cut = [沒點, 普通, 完美] 剪幾撮
  shots:  { every: .1, fly: .16, tap: 4 },
  dash:   { every: .6, band: 56, bonus: 1000 },                    // 七趟，每趟砍掉寬 band 的一條
  wind:   { every: .1, gust: 3 },                                  // gust 滑動時每次吹掉幾撮
  robots: { speed: 900 },
  freeze: { every: .3 },
  quake:  { cool: .26, cut: 7, auto: .8, weak: 4 },
  notes:  { r: 62, wait: 1.1, max: 5, miss: 1 },                   // r 碰到音符的距離、max 一次最多剪幾撮
  rush:   { auto: .3, cut: 2, burst: 8 },
  night:  { every: .15, mult: 2 },
  petal:  { every: .07, spin: 5, bonus: 500 }
};

/* 客人搗亂 (pranks.js)。from = 第幾關起登場、dur = 秒數；desc / tip 顯示在關卡說明與遊戲中 */
const PRANKS = {
  sway:    { from: 1,  dur: 3,   name: '晃頭',       desc: '頭會左右晃，看準再劃' },
  scratch: { from: 2,  dur: 2.2, name: '抓癢',       tip: '別劃到他的手！' },
  sleep:   { from: 5,  dur: 2.6, name: '打瞌睡',     desc: '頭會往旁邊倒，跟著調整角度' },
  helmet:  { from: 11, dur: 4,   name: '戴頭盔偷躲', tip: '往上劃，掀掉頭盔！', swipe: 110 },
  guard:   { from: 13, dur: 4,   name: '雙手護頭',   tip: '點兩下，把手拍開！', taps: 2 },
  spin:    { from: 27, dur: 3.6, name: '轉椅子',     tip: '往箭頭方向劃，轉回來！', swipe: 130 },
  sneeze:  { from: 7,  dur: 1.75, name: '打噴嚏',    tip: '「哈…」的時候快放手！', at: 1.2, near: 190, blow: 3 },   // at 幾秒後噴、near 手指多近算手滑、blow 噴掉幾撮
  phone:   { from: 9,  dur: 3.6, name: '偷看手機',   tip: '點一下手機，沒收！', r: 46, cost: 500 },
  stand:   { from: 21, dur: 2.8, name: '突然站起來', tip: '往下劃，叫他坐好！', up: 150, swipe: 110, say: ['我去上個廁所！', '我想起有急事！', '敵軍來了？！'] },
  bee:     { from: 31, dur: 5.2, name: '頭上有蜜蜂', tip: '蜜蜂停下來再劃！', fly: 1.5, rest: 1.1, hit: 44, sting: 26 }
};
/* 髮質 (texture.js)。from = 第幾關起出現 */
const TEXTURES = {
  curl: { from: 4, name: '捲髮',   tip: '在頭髮上畫圈，一次剪一片！', color: '#ffb3e0', hp: 3, turn: 5.2, cut: 7, reach: 60 },   // hp 直劃要幾刀、turn 轉多少弧度算一圈、cut 一圈剪幾撮、reach 圈外多遠也算
  oil:  { from: 8, name: '油頭',   tip: '慢慢劃才不會滑刀！',         color: '#9ff0ff', fast: 900, colors: ['#1d1a2b', '#3b1f14', '#14263f'] },   // fast 每秒超過幾 px 就滑刀
  wire: { from: 17,name: '鋼絲頭', tip: '敲 3 下，變軟再剪！',        color: '#ffd91f', knock: 3, soft: 5, near: 200, colors: ['#8fa3b8', '#b08d57', '#7d8794'] }   // knock 敲幾下變軟、soft 軟幾秒、near 離頭多近算敲到
};
const TEX_RATE = .45;      // 特殊髮質的比例
/* 最後一刀：hit 幾秒後圓圈重疊、win 前後容許秒數、time 幾秒後恢復正常、slow 慢動作速度 */
const LAST = { hit: .9, win: .15, time: 1.35, slow: .3, bonus: 1500, gauge: 10 };

const PRANK_BONUS = 800;   // 破解搗亂的加分

/* 店面裝飾 (facility.js)，只改外觀。looks = 各款名稱；cost = 各款價格，第一款是初始外觀 */
const FACILITY = {
  room:  { name: '房間',   cost: [0, 1500, 2000, 3000, 4000, 5000], looks: ['老店鋪', '桃園花庭', '竹林溫泉', '洛陽夜市', '赤壁戰船', '皇宮金殿'] }, // 造型在 rooms.js，用名稱對應
  chair: { name: '理髮椅', cost: [0, 300, 800, 1800], looks: ['紅皮椅', '藍緞椅', '翡翠椅', '黃金龍椅'] },
  lamp:  { name: '燈籠',   cost: [0, 300, 800, 1800], looks: ['紙燈籠', '金邊燈籠', '四連燈籠', '不夜城燈籠'] },
  sign:  { name: '招牌',   cost: [0, 300, 800, 1800], looks: ['素面暖簾', '木製招牌', '黑漆金字招牌', '天下第一招牌'] }
};

/* n = 士兵人數, sec = 秒數, act = 搗亂頻率 (每幾秒一次), spd = 晃動速度 */
const STAGES = [
  { name: '黃巾之亂', n: 8,  sec: 60,  act: 6.0, spd: 1.0, hair: ['afro', 'ronin'], orders: ['all', 'all', 'top', 'fringe'],                     boss: { name: '張角', look: 'zhangjiao', phases: 2, skill: 'thunder' } },
  { name: '汜水關',   n: 9,  sec: 60,  act: 5.0, spd: 1.1, hair: ['afro', 'spiky', 'ronin'], orders: ['all', 'fringe', 'top', 'left'],             boss: { name: '華雄', look: 'huaxiong', phases: 2 } },
  { name: '虎牢關',   n: 11,  sec: 88,  act: 4.6, spd: 1.2, hair: ['spiky', 'pomp', 'afro'], orders: ['all', 'fringe', 'left', 'right'],              boss: { name: '呂布', look: 'lubu', phases: 3, skill: 'halberd' } },
  { name: '徐州',     n: 12,  sec: 98, act: 4.4, spd: 1.2, hair: ['long', 'pomp', 'ronin'],              boss: { name: '袁術', look: 'yuanshu', phases: 3 } },
  { name: '下邳',     n: 13,  sec: 88, act: 4.2, spd: 1.3, hair: ['long', 'beard', 'spiky'],             boss: { name: '陳宮', look: 'chengong', phases: 3 } },
  { name: '官渡',     n: 15,  sec: 122, act: 4.0, spd: 1.3, hair: ['tower', 'beard', 'afro'],             boss: { name: '袁紹', look: 'yuanshao', phases: 3 } },
  { name: '新野',     n: 16,  sec: 118, act: 3.8, spd: 1.4, hair: ['pomp', 'long', 'beard'],              boss: { name: '曹仁', look: 'caoren', phases: 3 } },
  { name: '長坂坡',   n: 17, sec: 124, act: 3.6, spd: 1.5, hair: ['spiky', 'tower', 'long'],             boss: { name: '夏侯恩', look: 'xiahouen', phases: 3 } },
  { name: '赤壁',     n: 18, sec: 112, act: 3.4, spd: 1.6, hair: ['afro', 'beard', 'pomp', 'long'],      boss: { name: '蔡瑁', look: 'caimao', phases: 4 } },
  { name: '潼關',     n: 20, sec: 158, act: 3.2, spd: 1.7, hair: ['spiky', 'beard', 'tower'],            boss: { name: '馬超', look: 'machao', phases: 4 } },
  { name: '定軍山',   n: 21, sec: 162, act: 3.0, spd: 1.8, hair: ['long', 'beard', 'spiky', 'tower'],    boss: { name: '夏侯淵', look: 'xiahouyuan', phases: 4 } },
  { name: '五丈原',   n: 22, sec: 176, act: 2.7, spd: 2.0, hair: ['tower', 'beard', 'pomp', 'long'],     boss: { name: '司馬懿', look: 'simayi', phases: 5, skill: 'clone' } },
  // thin = 第二層起只長回多少頭髮
  { name: '長安',     n: 18, sec: 138, act: 2.9, spd: 1.9, hair: ['afro', 'pomp', 'beard'],              boss: { name: '董卓', look: 'dongzhuo', phases: 5 } },
  { name: '宛城',     n: 19, sec: 142, act: 2.8, spd: 2.0, hair: ['spiky', 'ronin', 'beard'],            boss: { name: '典韋', look: 'dianwei', phases: 4, skill: 'twin' } },
  { name: '樊城',     n: 20, sec: 156, act: 2.7, spd: 2.0, hair: ['long', 'tower', 'afro'],              boss: { name: '龐德', look: 'pangde', phases: 4, skill: 'flood' } },
  { name: '夷陵',     n: 20, sec: 194, act: 2.6, spd: 2.1, hair: ['spiky', 'pomp', 'long', 'beard'],     boss: { name: '陸遜', look: 'luxun', phases: 5, skill: 'fire' } },
  { name: '南中',     n: 18, sec: 176, act: 2.6, spd: 2.1, hair: ['afro', 'tower', 'beard'],             boss: { name: '孟獲', look: 'menghuo', phases: 7, thin: .5 } },
  { name: '街亭',     n: 21, sec: 162, act: 2.5, spd: 2.2, hair: ['long', 'pomp', 'spiky', 'afro'],      boss: { name: '張郃', look: 'zhanghe', phases: 5, skill: 'dodge' } },
  { name: '劍閣',     n: 22, sec: 178, act: 2.4, spd: 2.3, hair: ['tower', 'spiky', 'beard', 'long'],    boss: { name: '姜維', look: 'jiangwei', phases: 5, skill: 'read' } },
  { name: '銅雀臺',   n: 22, sec: 202, act: 2.3, spd: 2.4, hair: ['tower', 'afro', 'pomp', 'beard', 'long'], boss: { name: '左慈', look: 'zuoci', phases: 6, skill: 'magic' } },
  /* 第 21～50 關：每 5 關一章，每章第 1 關放鬆、最後一關最難。boss 可加：quick 招式加速倍率、call 招式改名、mix 輪流的招式、fuss 搗亂間隔倍率、hp 每撮要剪幾刀 */
  { name: '白馬',     n: 18, sec: 130, act: 2.9, spd: 2.0, hair: ['spiky', 'pomp', 'afro'],             boss: { name: '顏良', look: 'yanliang', phases: 4 } },
  { name: '延津',     n: 19, sec: 172, act: 2.8, spd: 2.1, hair: ['ronin', 'beard', 'spiky'],           boss: { name: '文醜', look: 'wenchou', phases: 4, skill: 'twin' } },
  { name: '界橋',     n: 20, sec: 180, act: 2.7, spd: 2.1, hair: ['long', 'pomp', 'ronin'],             boss: { name: '公孫瓚', look: 'gongsun', phases: 5, skill: 'charge' } },
  { name: '襄陽',     n: 20, sec: 178, act: 2.6, spd: 2.2, hair: ['tower', 'spiky', 'beard'],           boss: { name: '孫堅', look: 'sunjian', phases: 5, skill: 'tiger' } },
  { name: '鳳儀亭',   n: 21, sec: 210, act: 2.5, spd: 2.3, hair: ['long', 'afro', 'pomp', 'tower'],     boss: { name: '貂蟬', look: 'diaochan', phases: 5, skill: 'dance' } },
  { name: '神亭嶺',   n: 19, sec: 160, act: 2.8, spd: 2.1, hair: ['spiky', 'ronin', 'afro'],            boss: { name: '太史慈', look: 'taishici', phases: 4, skill: 'arrows' } },
  { name: '漢水',     n: 20, sec: 168, act: 2.7, spd: 2.2, hair: ['beard', 'pomp', 'long'],             boss: { name: '徐晃', look: 'xuhuang', phases: 5, skill: 'halberd', quick: 1.1, call: '開山大斧!', axe: true } },
  { name: '逍遙津',   n: 21, sec: 202, act: 2.6, spd: 2.2, hair: ['long', 'spiky', 'tower'],            boss: { name: '凌統', look: 'lingtong', phases: 5, skill: 'dodge' } },
  { name: '濡須口',   n: 21, sec: 178, act: 2.5, spd: 2.3, hair: ['ronin', 'beard', 'afro'],            boss: { name: '周泰', look: 'zhoutai', phases: 7, thin: .6, hp: 3 } },
  { name: '江陵',     n: 22, sec: 176, act: 2.4, spd: 2.4, hair: ['pomp', 'long', 'tower', 'beard'],    boss: { name: '呂蒙', look: 'lvmeng', phases: 6, skill: 'stealth' } },
  { name: '長沙',     n: 20, sec: 214, act: 2.7, spd: 2.2, hair: ['beard', 'spiky', 'long'],            boss: { name: '黃忠', look: 'huangzhong', phases: 5, skill: 'arrows', quick: 1.22 } },
  { name: '落鳳坡',   n: 21, sec: 148, act: 2.6, spd: 2.3, hair: ['afro', 'ronin', 'long'],             boss: { name: '龐統', look: 'pangtong', phases: 5, skill: 'chain' } },
  { name: '雒城',     n: 22, sec: 168, act: 2.5, spd: 2.3, hair: ['tower', 'pomp', 'spiky'],            boss: { name: '張任', look: 'zhangren', phases: 5, skill: 'read' } },
  { name: '漢中',     n: 22, sec: 204, act: 2.4, spd: 2.4, hair: ['tower', 'afro', 'beard'],            boss: { name: '張魯', look: 'zhanglu', phases: 6, skill: 'talisman' } },
  { name: '成都',     n: 23, sec: 212, act: 2.3, spd: 2.4, hair: ['pomp', 'afro', 'long', 'beard'],     boss: { name: '劉璋', look: 'liuzhang', phases: 6, fuss: .4 } },
  { name: '穰城',     n: 21, sec: 170, act: 2.6, spd: 2.3, hair: ['long', 'ronin', 'pomp'],             boss: { name: '賈詡', look: 'jiaxu', phases: 5, skill: 'poison' } },
  { name: '柴桑',     n: 22, sec: 202, act: 2.5, spd: 2.4, hair: ['pomp', 'beard', 'tower'],            boss: { name: '魯肅', look: 'lusu', phases: 5, skill: 'clone' } },
  { name: '三江口',   n: 23, sec: 192, act: 2.4, spd: 2.4, hair: ['beard', 'spiky', 'afro'],            boss: { name: '黃蓋', look: 'huanggai', phases: 6, skill: 'fire' } },
  { name: '冀城',     n: 23, sec: 246, act: 2.3, spd: 2.5, hair: ['long', 'tower', 'ronin'],            boss: { name: '王異', look: 'wangyi', phases: 6, skill: 'twin', quick: 1.18 } },
  { name: '銀坑洞',   n: 24, sec: 212, act: 2.2, spd: 2.6, hair: ['afro', 'spiky', 'tower', 'beard'],   boss: { name: '祝融夫人', look: 'zhurong', phases: 6, skill: 'dagger' } },
  { name: '藤甲谷',   n: 22, sec: 192, act: 2.5, spd: 2.4, hair: ['afro', 'beard', 'ronin'],            boss: { name: '兀突骨', look: 'wutugu', phases: 6, skill: 'rattan' } },
  { name: '五溪',     n: 23, sec: 214, act: 2.4, spd: 2.5, hair: ['spiky', 'afro', 'long'],             boss: { name: '沙摩柯', look: 'shamoke', phases: 6, skill: 'tiger', quick: 1.18 } },
  { name: '會稽',     n: 23, sec: 194, act: 2.3, spd: 2.5, hair: ['tower', 'long', 'pomp'],             boss: { name: '于吉', look: 'yuji', phases: 6, skill: 'mix', mix: ['thunder', 'talisman'] } },
  { name: '青囊谷',   n: 24, sec: 206, act: 2.2, spd: 2.6, hair: ['beard', 'afro', 'tower'],            boss: { name: '華佗', look: 'huatuo', phases: 6, skill: 'heal' } },
  { name: '斜谷',     n: 24, sec: 220, act: 2.1, spd: 2.7, hair: ['ronin', 'spiky', 'beard', 'pomp'],   boss: { name: '魏延', look: 'weiyan', phases: 7, skill: 'mix', mix: ['halberd', 'read'] } },
  { name: '陰平',     n: 23, sec: 198, act: 2.4, spd: 2.5, hair: ['beard', 'long', 'afro'],             boss: { name: '鄧艾', look: 'dengai', phases: 6, skill: 'rocks' } },
  { name: '成都兵變', n: 24, sec: 242, act: 2.3, spd: 2.6, hair: ['pomp', 'tower', 'long'],             boss: { name: '鍾會', look: 'zhonghui', phases: 7, skill: 'mix', mix: ['clone', 'chain'] } },
  { name: '洛陽',     n: 25, sec: 256, act: 2.2, spd: 2.6, hair: ['long', 'spiky', 'tower', 'ronin'],   boss: { name: '曹丕', look: 'caopi', phases: 7, skill: 'ice' } },
  { name: '建業',     n: 25, sec: 242, act: 2.1, spd: 2.7, hair: ['beard', 'pomp', 'afro', 'tower'],    boss: { name: '孫權', look: 'sunquan', phases: 7, skill: 'mix', mix: ['fire', 'tiger'] } },
  { name: '桃園',     n: 26, sec: 234, act: 2.0, spd: 2.8, hair: ['tower', 'afro', 'pomp', 'beard', 'long', 'spiky'], boss: { name: '劉備', look: 'liubei', phases: 8, skill: 'oath' } }
];

/* 每關會出現的搗亂與髮質。原則：一關最多一種新東西，有新 BOSS 招式的關卡小兵不出新花樣；每關挑 3～5 種搗亂、1～2 種髮質。
   第一次登場的關卡看 PRANKS、TEXTURES、ORDERS 的 from 與 CFG.thickFrom，要和這張表一致 */
const STAGE_MIX = `
sway
sway scratch
sway scratch
sway scratch | curl
sway scratch sleep | curl
scratch sleep sway | curl
sway sleep sneeze | curl
scratch sleep sneeze | oil curl
sway sneeze phone | oil
scratch sleep sneeze phone | curl oil
sway phone helmet | curl
scratch sleep helmet | oil
sneeze helmet guard | curl oil
sway phone guard | oil
sleep sneeze helmet guard | curl
scratch phone helmet | curl oil
sway sneeze guard | wire
sleep phone helmet guard | wire curl
scratch sneeze helmet guard | oil wire
sway sneeze phone helmet guard | curl wire
sleep helmet stand | oil
scratch phone guard stand | wire
sway sneeze stand | curl oil
sleep phone helmet stand | curl wire
scratch sneeze guard stand | oil wire
sway phone helmet stand | curl
sneeze guard spin | oil wire
scratch phone stand spin | curl wire
sleep helmet guard spin | curl oil
sway sneeze phone stand spin | oil wire
scratch helmet bee | curl oil
sneeze phone spin bee | oil
sway guard stand bee | wire
sleep phone helmet bee | curl wire
scratch stand spin bee | curl oil
sway sneeze guard bee | wire oil
phone helmet stand spin | curl
sleep sneeze guard bee | oil wire
scratch phone stand bee | curl wire
sneeze helmet guard spin bee | oil wire
sway phone spin bee | curl oil
scratch sneeze helmet stand | wire
sleep guard spin bee | oil wire
sneeze phone helmet bee | curl oil
scratch guard stand spin bee | curl wire
sway phone helmet spin | oil
sleep sneeze guard stand bee | curl oil
scratch phone helmet spin bee | oil wire
sway sneeze guard stand bee | curl wire
helmet guard stand spin bee | oil wire`.trim().split('\n');
const TEX_CH = [.2, .3, .4, .5, .6];   // 各章特殊髮質的比例
STAGES.forEach((s, i) => { const [p, t] = STAGE_MIX[i].split(' | '); s.pranks = p.split(' '); s.texs = t ? t.split(' ') : []; s.tex = TEX_CH[i / 10 | 0]; });

const CHALLENGES = [
  { id: 'rush',  name: '千人斬快剪', goal: '1 分鐘內完成 20 位士兵理髮', lose: '時間內未達 20 位',
    mode: 'count', n: 20, sec: 60, act: 5, spd: 1.2, hair: ['ronin', 'pomp', 'afro'], orders: ['all'], pranks: ['sway', 'scratch', 'sleep'] },
  { id: 'demon', name: '限時魔王賽', goal: '70 秒內剪完呂布的 5 層鬥氣髮', lose: '時間到仍未剪完',
    mode: 'boss', n: 0, sec: 70, act: 3, spd: 1.8, hair: ['spiky'], pranks: ['sway', 'scratch', 'sleep'], boss: { name: '呂布', look: 'lubu', phases: 5, skill: 'halberd' } }
];

/* 爆笑髮型圖鑑 (album.js)。rar 稀有度 1 N / 2 R / 3 SR；fin = 全部剃光後的造型編號；order = 對應訂單 */
const STYLES = [
  { id: 'shine',   rar: 1, fin: 0, name: '閃亮光頭',   say: '亮到能當鏡子！',     color: '#2b2440' },
  { id: 'mage',    rar: 1, fin: 1, name: '武士髮髻',   say: '在下，準備好了！',   color: '#2b2440' },
  { id: 'heart',   rar: 1, fin: 2, name: '愛心頭',     say: '戀愛的感覺～',       color: '#d6336c' },
  { id: 'onigiri', rar: 1, fin: 6, name: '飯糰頭',     say: '肚子餓了…',          color: '#6b3a2a' },
  { id: 'right',   rar: 1, order: 'left',   name: '右半邊頭', say: '左邊好涼快！',     color: '#2f6fe0' },
  { id: 'left',    rar: 1, order: 'right',  name: '左半邊頭', say: '右邊好涼快！',     color: '#e0572f' },
  { id: 'fringe',  rar: 1, order: 'fringe', name: '只剩瀏海', say: '正面看很完美！',   color: '#1f8a70' },
  { id: 'top',     rar: 1, order: 'top',    name: '頭頂一撮', say: '像不像鳳梨？',     color: '#7b2cbf' },
  { id: 'beard',   rar: 2, order: 'beard',  name: '只剩鬍子', say: '頭髮搬到下巴了！', color: '#6b3a2a' },
  { id: 'bonsai',  rar: 2, fin: 3, name: '盆栽頭',     say: '記得幫我澆水！',     color: '#1f8a70' },
  { id: 'fuji',    rar: 2, fin: 4, name: '富士山頭',   say: '山頂有積雪喔！',     color: '#2f6fe0' },
  { id: 'nest',    rar: 2, fin: 5, name: '鳥巢頭',     say: '有鳥住進來了！',     color: '#6b3a2a' },
  { id: 'tako',    rar: 2, fin: 7, name: '章魚頭',     say: '牠不肯下來…',        color: '#e0572f' },
  { id: 'cake',    rar: 3, fin: 8, name: '蛋糕頭',     say: '今天我生日！',       color: '#d6336c' },
  { id: 'gold',    rar: 3, fin: 9, name: '黃金螺旋',   say: '摸了會發財！',       color: '#f2b51d' },
  // 以下 fin 10 起的造型在 finals.js
  { id: 'apple',     rar: 1, fin: 10, name: '蘋果頭',     say: '一天一蘋果！',       color: '#6b3a2a' },
  { id: 'pine',      rar: 1, fin: 11, name: '鳳梨頭',     say: '旺來！生意興旺！',   color: '#2b2440' },
  { id: 'cactus',    rar: 1, fin: 12, name: '仙人掌頭',   say: '別摸，會刺人！',     color: '#1f8a70' },
  { id: 'shroom',    rar: 1, fin: 13, name: '香菇頭',     say: '下雨天長出來的！',   color: '#e0572f' },
  { id: 'dango',     rar: 1, fin: 14, name: '丸子串頭',   say: '三顆一串，不拆賣！', color: '#d6336c' },
  { id: 'egg',       rar: 1, fin: 15, name: '荷包蛋頭',   say: '太陽蛋，半熟！',     color: '#2b2440' },
  { id: 'melon',     rar: 1, fin: 16, name: '西瓜皮',     say: '拍拍看，熟了嗎？',   color: '#1f8a70' },
  { id: 'bamboo',    rar: 1, fin: 17, name: '竹筍頭',     say: '明天又會長高！',     color: '#6b3a2a' },
  { id: 'candle',    rar: 1, fin: 18, name: '蠟燭頭',     say: '停電找我就對了！',   color: '#2f6fe0' },
  { id: 'cone',      rar: 1, fin: 19, name: '路障頭',     say: '頭頂施工中！',       color: '#e0572f' },
  { id: 'plunger',   rar: 1, fin: 20, name: '通樂吸盤頭', say: '拔不下來了…',       color: '#7b2cbf' },
  { id: 'bulb',      rar: 1, fin: 21, name: '燈泡頭',     say: '我想到好點子了！',   color: '#2b2440' },
  { id: 'sushi',     rar: 2, fin: 22, name: '壽司頭',     say: '鮭魚，今天很新鮮！', color: '#2b2440' },
  { id: 'ramen',     rar: 2, fin: 23, name: '拉麵頭',     say: '別動，湯會灑出來！', color: '#e0572f' },
  { id: 'burger',    rar: 2, fin: 24, name: '漢堡頭',     say: '加大，不要酸黃瓜！', color: '#6b3a2a' },
  { id: 'ice',       rar: 2, fin: 25, name: '冰淇淋頭',   say: '啊，掉下來了…',     color: '#d6336c' },
  { id: 'volcano',   rar: 2, fin: 26, name: '火山頭',     say: '我快要爆發了！',     color: '#e0572f' },
  { id: 'whale',     rar: 2, fin: 27, name: '鯨魚頭',     say: '噴水！自備淋浴！',   color: '#2f6fe0' },
  { id: 'cat',       rar: 2, fin: 28, name: '貓咪頭',     say: '噓，牠睡著了…',     color: '#6b3a2a' },
  { id: 'turtle',    rar: 2, fin: 29, name: '烏龜頭',     say: '慢慢來，不要急！',   color: '#1f8a70' },
  { id: 'snowman',   rar: 2, fin: 30, name: '雪人頭',     say: '拜託別開暖氣！',     color: '#2f6fe0' },
  { id: 'pinwheel',  rar: 2, fin: 31, name: '風車頭',     say: '跑起來就會轉！',     color: '#7b2cbf' },
  { id: 'xmas',      rar: 2, fin: 32, name: '聖誕樹頭',   say: '禮物放我腳邊！',     color: '#1f8a70' },
  { id: 'snail',     rar: 2, fin: 33, name: '蝸牛頭',     say: '房子都帶來了！',     color: '#6b3a2a' },
  { id: 'chest',     rar: 2, fin: 34, name: '寶箱頭',     say: '不准偷看！',         color: '#2b2440' },
  { id: 'castle',    rar: 3, fin: 35, name: '天守閣頭',   say: '我就是一座城！',     color: '#2f6fe0' },
  { id: 'rocket',    rar: 3, fin: 36, name: '火箭頭',     say: '三、二、一，發射！', color: '#e0572f' },
  { id: 'ufo',       rar: 3, fin: 37, name: '飛碟頭',     say: '我們為和平而來！',   color: '#7b2cbf' },
  { id: 'crown',     rar: 3, fin: 38, name: '王冠頭',     say: '還不快跪下！',       color: '#d6336c' },
  { id: 'dragon',    rar: 3, fin: 39, name: '神龍頭',     say: '說出你的願望！',     color: '#1f8a70' },
  { id: 'redhare',   rar: 3, fin: 40, name: '赤兔馬頭',   say: '日行千里，駕！',     color: '#c5183d' },
  { id: 'rainbow',   rar: 3, fin: 41, name: '彩虹頭',     say: '雨過天晴囉！',       color: '#2f6fe0' },
  { id: 'peacock',   rar: 3, fin: 42, name: '孔雀頭',     say: '開屏給你看！',       color: '#1f8a70' },
  { id: 'warship',   rar: 3, fin: 43, name: '赤壁戰船頭', say: '東風來了，開船！',   color: '#6b3a2a' },
  // 以下 fin 45 起的造型在 finals2.js
  { id: 'carrot', rar: 1, fin: 45, name: '胡蘿蔔頭', say: '小心兔子！', color: '#e0572f' },
  { id: 'banana', rar: 1, fin: 46, name: '香蕉頭', say: '走路別滑倒！', color: '#6b3a2a' },
  { id: 'chili', rar: 1, fin: 47, name: '辣椒頭', say: '我可是很辣的！', color: '#2b2440' },
  { id: 'corn', rar: 1, fin: 48, name: '玉米頭', say: '加奶油還是烤醬？', color: '#1f8a70' },
  { id: 'pudding', rar: 1, fin: 49, name: '布丁頭', say: '別搖，會晃！', color: '#6b3a2a' },
  { id: 'donut', rar: 1, fin: 50, name: '甜甜圈頭', say: '中間是空的，跟我一樣！', color: '#d6336c' },
  { id: 'bao', rar: 1, fin: 51, name: '包子頭', say: '剛出爐，小心燙！', color: '#2b2440' },
  { id: 'cloud', rar: 1, fin: 52, name: '雲朵頭', say: '今天多雲，偶陣雨！', color: '#2f6fe0' },
  { id: 'lolly', rar: 1, fin: 53, name: '棒棒糖頭', say: '只能看，不能舔！', color: '#d6336c' },
  { id: 'brush', rar: 1, fin: 54, name: '刷子頭', say: '順便幫你刷地板！', color: '#6b3a2a' },
  { id: 'duck', rar: 1, fin: 55, name: '小鴨頭', say: '呱！該洗澡了！', color: '#2f6fe0' },
  { id: 'sunflower', rar: 1, fin: 56, name: '向日葵頭', say: '太陽在哪邊？', color: '#1f8a70' },
  { id: 'tissue', rar: 1, fin: 57, name: '衛生紙頭', say: '缺紙的時候找我！', color: '#7b2cbf' },
  { id: 'books', rar: 1, fin: 58, name: '書堆頭', say: '我滿腦子都是學問！', color: '#2b2440' },
  { id: 'bell', rar: 1, fin: 59, name: '鈴鐺頭', say: '一點頭就叮噹響！', color: '#c5183d' },
  { id: 'umbrella', rar: 1, fin: 60, name: '雨傘頭', say: '下雨也不怕！', color: '#2f6fe0' },
  { id: 'clover', rar: 1, fin: 61, name: '幸運草頭', say: '今天會中大獎！', color: '#1f8a70' },
  { id: 'drum', rar: 1, fin: 62, name: '戰鼓頭', say: '咚咚咚！全軍出擊！', color: '#2b2440' },
  { id: 'hotpot', rar: 2, fin: 63, name: '火鍋頭', say: '肉可以下了！', color: '#e0572f' },
  { id: 'boba', rar: 2, fin: 64, name: '珍珠奶茶頭', say: '半糖少冰，謝謝！', color: '#6b3a2a' },
  { id: 'penguin', rar: 2, fin: 65, name: '企鵝頭', say: '冷氣再開強一點！', color: '#2b2440' },
  { id: 'rabbit', rar: 2, fin: 66, name: '兔子頭', say: '蘿蔔是我的！', color: '#d6336c' },
  { id: 'pig', rar: 2, fin: 67, name: '小豬撲滿頭', say: '投幣請從上面！', color: '#d6336c' },
  { id: 'frog', rar: 2, fin: 68, name: '青蛙王子頭', say: '親一下就變王子！', color: '#1f8a70' },
  { id: 'hedgehog', rar: 2, fin: 69, name: '刺蝟頭', say: '抱我要小心！', color: '#6b3a2a' },
  { id: 'owl', rar: 2, fin: 70, name: '貓頭鷹博士頭', say: '熬夜讀書的成果！', color: '#6b3a2a' },
  { id: 'crab', rar: 2, fin: 71, name: '螃蟹頭', say: '我只會橫著走！', color: '#e0572f' },
  { id: 'teapot', rar: 2, fin: 72, name: '茶壺頭', say: '來，喝杯茶再走！', color: '#1f8a70' },
  { id: 'lantern', rar: 2, fin: 73, name: '大紅燈籠頭', say: '半夜走路不怕黑！', color: '#c5183d' },
  { id: 'lighthouse', rar: 2, fin: 74, name: '燈塔頭', say: '迷路的船往這邊！', color: '#2f6fe0' },
  { id: 'train', rar: 2, fin: 75, name: '火車頭', say: '嗚嗚～下一站，理髮店！', color: '#2b2440' },
  { id: 'heli', rar: 2, fin: 76, name: '直升機頭', say: '風好大，抓緊了！', color: '#1f8a70' },
  { id: 'robot', rar: 2, fin: 77, name: '機器人頭', say: '髮型更新完成！', color: '#2f6fe0' },
  { id: 'gift', rar: 2, fin: 78, name: '禮物頭', say: '打開來看看啊！', color: '#7b2cbf' },
  { id: 'clock', rar: 2, fin: 79, name: '鬧鐘頭', say: '起床了！要遲到了！', color: '#c5183d' },
  { id: 'arrows', rar: 2, fin: 80, name: '草船借箭頭', say: '多謝丞相送箭！', color: '#6b3a2a' },
  { id: 'hive', rar: 2, fin: 81, name: '蜂窩頭', say: '別動，牠們會生氣！', color: '#6b3a2a' },
  { id: 'piano', rar: 2, fin: 82, name: '鋼琴頭', say: '為您彈奏一曲！', color: '#2b2440' },
  { id: 'phoenix', rar: 3, fin: 83, name: '鳳凰頭', say: '剪了還會再重生！', color: '#c5183d' },
  { id: 'lion', rar: 3, fin: 84, name: '舞獅頭', say: '恭喜發財，紅包拿來！', color: '#c5183d' },
  { id: 'lucky', rar: 3, fin: 85, name: '招財貓頭', say: '客人快進來喵！', color: '#d6336c' },
  { id: 'carousel', rar: 3, fin: 86, name: '旋轉木馬頭', say: '轉得我頭好暈…', color: '#7b2cbf' },
  { id: 'ferris', rar: 3, fin: 87, name: '摩天輪頭', say: '從上面看得到長安！', color: '#2f6fe0' },
  { id: 'saturn', rar: 3, fin: 88, name: '土星頭', say: '我的腦袋大得像行星！', color: '#7b2cbf' },
  { id: 'catapult', rar: 3, fin: 89, name: '投石車頭', say: '準備，發射！', color: '#6b3a2a' },
  { id: 'peach', rar: 3, fin: 90, name: '蟠桃頭', say: '吃一口，多活三千年！', color: '#d6336c' },
  { id: 'firework', rar: 3, fin: 91, name: '煙火頭', say: '砰！新年快樂！', color: '#2b2440' },
  { id: 'unicorn', rar: 3, fin: 92, name: '獨角獸頭', say: '你看得到我？運氣真好！', color: '#7b2cbf' },
  { id: 'seal', rar: 3, fin: 93, name: '傳國玉璽頭', say: '得到我，就得到天下！', color: '#1f8a70' },
  { id: 'trophy', rar: 3, fin: 94, name: '黃金剪刀頭', say: '天下第一的手藝！', color: '#2b2440' },
  { id: 'angry',   rar: 1, name: '客訴頭', say: '還我頭髮！', color: '#2b2440' }
];
/* gold 首次獎勵；perStage 每關最多拿到幾款新髮型；fresh 優先給沒收集過的機率；poor / good / great = N / R / SR 的機率比重。
   剃光的造型分五章開放：同稀有度依 STYLES 的順序輪流分到第 1～5 章 (album.js 的 styleCh) */
const STYLE_RULE = { gold: [20, 60, 150], bigCut: 7, perStage: 2, fresh: .25, poor: [1, 0, 0], good: [72, 24, 4], great: [55, 35, 10] };

const ITEMS = {
  bomb:  { w: 30, name: '炸彈',   text: '轟隆!!' },
  clock: { w: 22, name: '時鐘',   text: '+8 秒' },
  bolt:  { w: 16, name: '閃電',   text: '無敵!!' },
  heart: { w: 14, name: '愛心',   text: '生命 +1' },
  box:   { w: 18, name: '問號箱', text: '?' }
};

const SHOP = [
  { id: 'life',  icon: 'heart', name: '生命剪刀', desc: '開場生命 +1',        cost: 150 },
  { id: 'sand',  icon: 'clock', name: '延時沙漏', desc: '關卡時間 +15 秒',    cost: 120 },
  { id: 'oil',   icon: 'bolt',  name: '雷神髮油', desc: '開場 6 秒無敵',      cost: 200 },
  { id: 'pill',  icon: 'box',   name: '無雙丸',   desc: '開場無雙值全滿',     cost: 250 }
];

const LINES = {
  enter: ['剪短一點就好…', '拜託別剃光', '第一次來這裡', '聽說你很快？', '我媽叫我來的', '打完仗順便剪'],
  happy: ['好髮型！', '好舒服～', '神乎其技！', '帥到想投降', '謝謝大俠！', 'COOL！'],
  hurt:  ['OH~NO!!', '那是我的臉！', '痛痛痛痛！', '你剪哪裡啊！', '我要客訴！'],
  wrong: ['那撮要留啊！', '剪錯了啦！', '我的造型！'],
  boss:  ['氣力再生！！', '頭髮多得是！', '就這點本事？', '還有一層！']
};

/* 裝飾道具：只改外觀。slot = tool 理髮工具 / fx 刀光飛髮 / cape 圍布 / chair 椅子 (decor.js)、head 頭部 / back 背後 / suit 服裝 (wardrobe.js)、frame 照片相框 (honor.js) */
const DECOR = {
  duster:  { slot: 'tool',  name: '雞毛撢子',   cost: 500,  desc: '媽媽看到都會害怕的神兵' },
  onion:   { slot: 'tool',  name: '大蔥',       cost: 800,  desc: '剪完頭髮還能煮湯' },
  fish:    { slot: 'tool',  name: '鹹魚',       cost: 1200, desc: '翻身的那一天，就是剪髮的那一天' },
  gold:    { slot: 'tool',  name: '黃金剪',     cost: 2000, desc: '每一刀都閃到睜不開眼' },
  dragon:  { slot: 'tool',  name: '青龍剪',     cost: 3000, desc: '兩把偃月刀合成的傳說之剪' },
  ink:     { slot: 'fx',    name: '水墨刀法',   cost: 600,  desc: '刀光如潑墨，飛髮成墨點' },
  sakura:  { slot: 'fx',    name: '櫻花亂舞',   cost: 800,  desc: '頭髮化成花瓣飄落' },
  fire:    { slot: 'fx',    name: '火焰刀',     cost: 1000, desc: '剪得太快，頭髮都著火了' },
  rainbow: { slot: 'fx',    name: '彩虹斬',     cost: 1500, desc: '七彩刀光配上滿天星星' },
  ingot:   { slot: 'fx',    name: '金元寶',     cost: 2500, desc: '飛髮變成元寶，可惜不能花' },
  melon:   { slot: 'cape',  name: '西瓜圍布',   cost: 300,  desc: '看起來好涼快' },
  tiger:   { slot: 'cape',  name: '虎皮圍布',   cost: 500,  desc: '坐下的都是老大' },
  brocade: { slot: 'cape',  name: '龍紋圍布',   cost: 900,  desc: '皇帝級的理髮體驗' },
  toilet:  { slot: 'chair', name: '馬桶椅',     cost: 1200, desc: '坐久了腳會麻' },
  panda:   { slot: 'chair', name: '熊貓椅',     cost: 1500, desc: '被大熊貓抱著剪頭髮' },
  shades:  { slot: 'head',  name: '墨鏡',       cost: 300,  desc: '店裡很暗，但是很帥' },
  cat:     { slot: 'head',  name: '貓耳',       cost: 500,  desc: '再兇的武將也變可愛' },
  chick:   { slot: 'head',  name: '頭頂小雞',   cost: 800,  desc: '牠以為這裡是鳥窩' },
  flags:   { slot: 'back',  name: '背後軍旗',   cost: 600,  desc: '全軍聽令，開始剪髮' },
  scissors:{ slot: 'back',  name: '背後巨剪',   cost: 1000, desc: '太大把了，只能背著' },
  wings:   { slot: 'back',  name: '天使翅膀',   cost: 1500, desc: '下手很重，長得像天使' },
  barber:  { slot: 'suit',  name: '現代理髮師', cost: 3000, desc: '白襯衫配三色臂章，專業感滿分' },
  yukata:  { slot: 'suit',  name: '夏日祭浴衣', cost: 3500, desc: '剪完這位，就去看煙火' },
  noir:    { slot: 'suit',  name: '黑金鎧甲',   cost: 5000, desc: '獅頭肩甲，店長中的店長' },
  wanted:  { slot: 'frame', name: '通緝令',     cost: 400,  desc: '罪名是頭髮太亂' },
  petal:   { slot: 'frame', name: '櫻花',       cost: 500,  desc: '剪完就是春天' },
  news:    { slot: 'frame', name: '報紙頭條',   cost: 600,  desc: '今天最大的新聞就是你的頭' },
  film:    { slot: 'frame', name: '電影膠卷',   cost: 800,  desc: '人生如戲，全靠髮型' },
  dragon9: { slot: 'frame', name: '金龍',       cost: 1200, desc: '皇帝也想裱起來的一張' }
};
