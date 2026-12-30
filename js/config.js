/* 亂剪無雙 — 企劃數值表。調整手感、關卡、武將、道具只需要改這個檔案。 */
const CFG = {
  hp: 3,                 // 初始生命剪刀
  hpMax: 6,
  bladeRadius: 11,       // 刀刃判定半徑
  bossHairHp: 2,         // BOSS 每撮頭髮要剪幾刀
  thickFrom: 4,          // 第幾關起士兵出現要剪兩刀的粗髮
  thickRate: 0.3,        // 粗髮比例
  comboWindow: 2.2,      // 幾秒內沒剪到頭髮就斷 COMBO
  gaugePerCut: 1.5,      // 每撮頭髮累積的無雙值 (滿 100)
  musouTime: 5,          // 無雙持續秒數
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
  itemEvery: [6, 10],    // 外來道具出現間隔 (秒)
  unlockCost: 800
};

const NATIONS = {
  shu: { name: '蜀', color: '#1f9e5a', dark: '#0f6b3b', motto: '仁義剃頭，童叟無欺' },
  wei: { name: '魏', color: '#2f6fe0', dark: '#1a4299', motto: '寧可我剃天下人' },
  wu:  { name: '吳', color: '#e8392f', dark: '#a01d1a', motto: '江東美髮，火速完工' }
};

/* perk 會覆寫或加成 CFG 的數值 */
const GENERALS = [
  { id: 'guanyu',   nation: 'shu', name: '關羽',   weapon: 'razor',    tool: '青龍偃月剃刀', perk: { blade: 6 },   perkText: '刀刃判定更寬',
    skin: '#e88a6a', hair: '#1f1a2b', look: { hat: 'scarf', beard: 'long', eyes: 'slim' }, cry: '一刀，落髮。' },
  { id: 'zhangfei', nation: 'shu', name: '張飛',   weapon: 'scissors', tool: '丈八蛇矛剪',   perk: { gauge: 1.35 }, perkText: '無雙值累積 +35%',
    skin: '#c98a5e', hair: '#231a1a', look: { hat: 'band', beard: 'wild', eyes: 'round' }, cry: '誰敢來剪頭！' },
  { id: 'caocao',   nation: 'wei', name: '曹操',   weapon: 'clipper',  tool: '倚天電推剪',   perk: { coin: 1.3 },  perkText: '關卡金幣 +30%',
    skin: '#f3c9a0', hair: '#2a2440', look: { hat: 'crown', beard: 'goatee', eyes: 'slim' }, cry: '天下頭髮，盡歸於孤。' },
  { id: 'xiahou',   nation: 'wei', name: '夏侯惇', weapon: 'razor',    tool: '麒麟牙剃刀',   perk: { hp: 1 },      perkText: '生命剪刀 +1',
    skin: '#e9b48a', hair: '#3a2f5c', look: { hat: 'spikes', beard: 'stache', eyes: 'patch' }, cry: '一隻眼，也剪得齊！' },
  { id: 'zhouyu',   nation: 'wu',  name: '周瑜',   weapon: 'scissors', tool: '古錠雙刃剪',   perk: { combo: 1.2 }, perkText: 'COMBO 維持時間 +1.2 秒',
    skin: '#fbdcc0', hair: '#7a3b22', look: { hat: 'pony', beard: '', eyes: 'pretty' }, cry: '髮型，也要有旋律。' },
  { id: 'sunshang', nation: 'wu',  name: '孫尚香', weapon: 'clipper',  tool: '日月乾坤推',   perk: { time: 10 },   perkText: '關卡時間 +10 秒',
    skin: '#ffe0c8', hair: '#c4552d', look: { hat: 'buns', beard: '', eyes: 'pretty' }, cry: '坐好，本小姐要剪了！' }
];

/* BOSS 招式 (boss.js)。在 BOSS 資料加 skill: 'thunder' | 'halberd' | 'clone' 就會使用 */
const SKILL = {
  first: 1.8, every: [6.5, 9],   // 登場或換層後幾秒出第一招、之後每幾秒一次
  stun: 2.4, bonus: 1500,        // 破解後的暈眩秒數與加分
  thunder: { name: '落雷之術!', tip: '快離開發光的地方！', warn: 1.35, min: .95, half: 52, burn: 2 },                // warn 預告秒數 (每層縮短)、half 落雷半寬、burn 燒掉自己幾撮
  halberd: { name: '方天畫戟!', tip: '往箭頭方向劃，彈開畫戟！', warn: 1.75, min: 1.15, swipe: 120 },               // swipe 要劃多長 (px)
  clone:   { name: '分身之術!', tip: '盯緊真正的司馬懿！', scale: .52, swapMax: 6, tell: 1.6, limit: 4.5, cost: 5 }  // tell 幾秒後真身冒汗、limit 選擇時限、cost 選錯扣秒
};

/* 髮型訂單：keep 決定哪些髮束要留下 (x 左負右正、y 上負下正，front = 瀏海)。
   關卡的 orders 是會出現的訂單，沒寫就用 ORDER_MIX；重複寫的比較常出現。該髮型做不到的訂單不會抽到。 */
const ORDERS = {
  all:    { name: '全部剃光', say: '全部剃光！',       keep: () => false },
  left:   { name: '只剪左邊', say: '只剪左邊就好！',   keep: t => t.x > 0 },
  right:  { name: '只剪右邊', say: '只剪右邊就好！',   keep: t => t.x < 0 },
  fringe: { name: '留瀏海',   say: '瀏海要留著喔！',   keep: t => t.front && t.y < 0 },
  top:    { name: '留頭頂',   say: '頭頂別動！',       keep: t => Math.abs(t.x) < 45 && t.y < -50 },
  beard:  { name: '留鬍子',   say: '鬍子是我的命！',   keep: t => t.y > 40 && t.kind === 'spike' }
};
const ORDER_MIX = ['all', 'all', 'left', 'right', 'fringe', 'top', 'beard', 'beard'];

/* n = 士兵人數, sec = 秒數, act = 搗亂頻率 (每幾秒一次), spd = 晃動速度 */
const STAGES = [
  { name: '黃巾之亂', n: 4,  sec: 50,  act: 6.0, spd: 1.0, hair: ['afro', 'ronin'], orders: ['all', 'all', 'top', 'fringe'],                     boss: { name: '張角', hair: 'bigafro', color: '#f2b51d', phases: 2, skill: 'thunder' } },
  { name: '汜水關',   n: 5,  sec: 54,  act: 5.0, spd: 1.1, hair: ['afro', 'spiky', 'ronin'], orders: ['all', 'fringe', 'top', 'left'],             boss: { name: '華雄', hair: 'spiky',   color: '#a8322a', phases: 2 } },
  { name: '虎牢關',   n: 6,  sec: 68,  act: 4.6, spd: 1.2, hair: ['spiky', 'pomp', 'afro'], orders: ['all', 'fringe', 'left', 'right'],              boss: { name: '呂布', hair: 'lubu',    color: '#7b2cbf', phases: 3, skill: 'halberd' } },
  { name: '徐州',     n: 7,  sec: 72, act: 4.4, spd: 1.2, hair: ['long', 'pomp', 'ronin'],              boss: { name: '袁術', hair: 'tower',   color: '#d9822b', phases: 3 } },
  { name: '下邳',     n: 7,  sec: 72, act: 4.2, spd: 1.3, hair: ['long', 'beard', 'spiky'],             boss: { name: '陳宮', hair: 'long',    color: '#3d5a80', phases: 3 } },
  { name: '官渡',     n: 8,  sec: 77, act: 4.0, spd: 1.3, hair: ['tower', 'beard', 'afro'],             boss: { name: '袁紹', hair: 'bigafro', color: '#c9a227', phases: 3 } },
  { name: '新野',     n: 9,  sec: 81, act: 3.8, spd: 1.4, hair: ['pomp', 'long', 'beard'],              boss: { name: '曹仁', hair: 'spiky',   color: '#31708e', phases: 3 } },
  { name: '長坂坡',   n: 10, sec: 86, act: 3.6, spd: 1.5, hair: ['spiky', 'tower', 'long'],             boss: { name: '夏侯恩', hair: 'tower', color: '#5b8e7d', phases: 3 } },
  { name: '赤壁',     n: 10, sec: 95, act: 3.4, spd: 1.6, hair: ['afro', 'beard', 'pomp', 'long'],      boss: { name: '蔡瑁', hair: 'bigafro', color: '#d1495b', phases: 4 } },
  { name: '潼關',     n: 11, sec: 99, act: 3.2, spd: 1.7, hair: ['spiky', 'beard', 'tower'],            boss: { name: '馬超', hair: 'lubu',    color: '#8fa3b8', phases: 4 } },
  { name: '定軍山',   n: 12, sec: 104, act: 3.0, spd: 1.8, hair: ['long', 'beard', 'spiky', 'tower'],    boss: { name: '夏侯淵', hair: 'spiky', color: '#4a4e8f', phases: 4 } },
  { name: '五丈原',   n: 12, sec: 121, act: 2.7, spd: 2.0, hair: ['tower', 'beard', 'pomp', 'long'],     boss: { name: '司馬懿', hair: 'lubu',  color: '#5f3dc4', phases: 5, skill: 'clone' } }
];

const CHALLENGES = [
  { id: 'rush',  name: '千人斬快剪', goal: '1 分鐘內完成 20 位士兵理髮', lose: '時間內未達 20 位',
    mode: 'count', n: 20, sec: 60, act: 5, spd: 1.2, hair: ['ronin', 'pomp', 'afro'], orders: ['all'] },
  { id: 'demon', name: '限時魔王賽', goal: '70 秒內剃光呂布的 5 層鬥氣髮', lose: '時間到仍未剃光',
    mode: 'boss', n: 0, sec: 70, act: 3, spd: 1.8, hair: ['spiky'], boss: { name: '呂布', hair: 'lubu', color: '#7b2cbf', phases: 5, skill: 'halberd' } }
];

const ITEMS = {
  bomb:  { w: 30, name: '炸彈',   text: 'ドカーン!!' },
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
  happy: ['好髮型！', '気持ちいい～', '神業だぜ！', '帥到想投降', '謝謝大俠！', 'COOL！'],
  hurt:  ['OH~NO!!', '那是我的臉！', '痛痛痛痛！', '你剪哪裡啊！', '我要客訴！'],
  wrong: ['那撮要留啊！', '剪錯了啦！', '我的造型！'],
  boss:  ['氣力再生！！', '頭髮多得是！', '就這點本事？', '還有一層！']
};
