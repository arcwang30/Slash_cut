/* 多語系。遊戲程式與 config.js 一律寫中文，顯示前才在這裡換成日文／英文。
   新增文字：在 STR 加一列 [中文, 日文, 英文]。{0} {1} 代表會變動的部分 (其內容也會再翻譯)。沒列到的字會直接顯示中文。 */
const LANGS = [{ id: 'zh', name: '中文', html: 'zh-Hant' }, { id: 'ja', name: '日本語', html: 'ja' }, { id: 'en', name: 'English', html: 'en' }];
const STR = [
  // 標題與主選單
  ['亂剪無雙', '散髪無双', 'Barber Warlords'], ['開始理髮', '散髪スタート', 'START'], ['戰國搞笑斬擊理髮遊戲', '三国爆笑・斬撃散髪ゲーム', 'A comedy barber-slashing game'],
  ['安裝 App', 'インストール', 'Install'], ['設定', '設定', 'Settings'], ['返回', '戻る', 'Back'],
  ['畫面中斷了', '画面が中断されました', 'Display Interrupted'], ['手機的顯示記憶體不足。重新載入就能繼續，已存檔的進度都會保留。', '画面用メモリが不足しました。再読み込みすると続けられます。保存済みの進行は消えません。', 'Your phone ran low on graphics memory. Reload to continue. Saved progress is kept.'], ['重新載入', '再読み込み', 'Reload'],
  ['安裝到主畫面', 'ホーム画面に追加', 'Add to Home Screen'], ['1. 點瀏覽器的「分享」按鈕', '1.「共有」ボタンをタップ', '1. Tap the Share button'], ['2. 選「加入主畫面」', '2.「ホーム画面に追加」を選ぶ', '2. Choose "Add to Home Screen"'], ['3. 點「加入」', '3.「追加」をタップ', '3. Tap "Add"'], ['知道了', 'わかった', 'Got it'],
  ['武將軍寮', '武将の陣屋', 'Headquarters'], ['劇情模式', 'ストーリー', 'Story'], ['挑戰任務', 'チャレンジ', 'Challenges'], ['武將整備', '武将', 'Generals'], ['冒險商店', 'ショップ', 'Item Shop'], ['排行榜', 'ランキング', 'Ranking'], ['3D 模型鑑賞', '3Dモデル鑑賞', '3D Model Viewer'],
  // 設定
  ['語言', '言語', 'Language'], ['聲音', 'サウンド', 'Sound'], ['音樂', '音楽', 'Music'], ['音效', '効果音', 'Effects'], ['含武將喊聲', '武将の掛け声を含む', 'Includes battle cries'], ['靜音', '消音', 'Mute'], ['{0}：第 {1} 段', '{0}：レベル{1}', '{0}: level {1}'], ['調小{0}', '{0}を下げる', '{0} down'], ['調大{0}', '{0}を上げる', '{0} up'],
  ['畫面', '画面', 'Graphics'], ['畫質', '画質優先', 'Quality'], ['效能', '速度優先', 'Performance'], ['畫面最細緻，手機跑不順時會自動調降。', '最も細かい画質です。動作が重いときは自動で下げます。', 'Sharpest graphics. Lowers automatically if your phone struggles.'], ['降低畫質，優先維持每秒 60 幀。', '画質を下げ、60fpsの維持を優先します。', 'Lower graphics to keep the game at 60 fps.'], ['省電模式開啟中，以每秒 30 幀為準。', '省電力モード中は30fpsで動作します。', 'Battery Saver is on, so the game runs at 30 fps.'],
  ['省電模式', '省電力モード', 'Battery Saver'], ['開', 'オン', 'ON'], ['關', 'オフ', 'OFF'], ['降為每秒 30 幀並簡化畫質，手機較省電、不易發燙。', '30fpsに抑えて画質を軽くし、電池の消費と発熱を減らします。', 'Runs at 30 fps with lighter graphics to save battery and reduce heat.'],
  // CREDIT
  ['製作名單', 'クレジット', 'Credits'], ['企劃・製作', '企画・制作', 'Planning & Production'], ['樂曲・音效', '楽曲・効果音', 'Music & Sound'], ['全曲原創（AI 協助製作）', '全曲オリジナル（AI 協力）', 'All original (AI-assisted)'], ['特別感謝', 'スペシャルサンクス', 'Special Thanks'], ['※ 美術使用 AI 工具輔助製作', '※ アートは AI ツールの補助で制作', '※ Art created with the help of AI tools'], ['使用的開放原始碼', '使用オープンソース', 'Open-source components'], ['Facebook 粉絲團', 'Facebookページ', 'Facebook Page'],
  // 每日、關卡、任務
  ['每日回饋', 'デイリーボーナス', 'Daily Bonus'], ['連續登入 {0} 天，獲得', '{0}日連続ログイン！', 'Day {0} in a row! You got'], ['金幣。', '金を獲得。', 'gold.'], ['金幣與「{0}」。', '金と「{0}」を獲得。', 'gold and a {0}.'], ['收下', '受け取る', 'Collect'], ['金幣 {0}', '所持金 {0}', 'Gold {0}'], ['金', '金', 'G'],
  ['選擇所屬國', '国を選ぶ', 'Choose a Kingdom'], ['選擇武將', '武将を選ぶ', 'Choose a General'], ['就決定是你', '君に決めた', 'Pick me!'], ['出戰中', '出陣中', 'Active'], ['出戰', '出陣', 'Deploy'], ['招募 {0} 金', '登用 {0}金', 'Hire {0} G'], ['{0} 金', '{0}金', '{0} G'], ['持有 {0}', '所持 {0}', 'Own {0}'],
  ['三國剃頭戰記', '三国散髪戦記', 'Three Kingdoms'], ['未解鎖', '未解放', 'Locked'], ['試玩用：解鎖全部關卡', 'お試し用：全ステージ解放', 'Demo: unlock all stages'], ['第 {0} 關', '第{0}章', 'Stage {0}'], ['{0} 顆星', '星{0}つ', '{0} stars'],
  ['任務目標', '目標', 'Goal'], ['限制時間', '制限時間', 'Time limit'], ['失敗條件', '失敗条件', 'You lose if'], ['接下任務', '挑戦する', 'Accept'], ['剪完 {0} 位士兵，再剪好 BOSS「{1}」', '兵士{0}人を散髪し、BOSS「{1}」も仕上げる', 'Cut {0} soldiers, then groom the boss, {1}'], ['{0}，或生命歸零', '{0}、またはライフが0', '{0}, or life reaches zero'], ['時間到', '時間切れ', 'Time runs out'], ['攜帶道具', '持ち物', 'Bring items'], ['開剪！', 'いざ散髪！', 'CUT!'],
  ['千人斬快剪', '千人斬りカット', 'Thousand Cuts'], ['1 分鐘內完成 {0} 位士兵理髮', '1分以内に兵士{0}人を散髪', 'Cut {0} soldiers in one minute'], ['時間內未達 {0} 位', '時間内に{0}人未満', 'You cut fewer than {0} in time'], ['限時魔王賽', '魔王タイムアタック', 'Boss Time Attack'], ['{0} 秒內剪完呂布的 {1} 層鬥氣髮', '{0}秒以内に呂布の闘気髪{1}層を切り終える', "Cut Lü Bu's {1} layers of hair in {0} seconds"], ['時間到仍未剪完', '時間内に切り終わらない', 'You run out of time before the last layer'],
  ['現金儲值 (IAP) 尚未接上。金幣可從關卡與每日回饋取得。', '課金（IAP）は未実装です。金はステージとデイリーボーナスで手に入ります。', 'In-app purchases are not available yet. Earn gold from stages and daily bonuses.'], ['目前只記錄這台裝置的前 10 名，線上排行需要伺服器。', 'この端末の上位10件のみ記録します。', 'Shows the top 10 scores on this device only.'], ['還沒有紀錄。剪完一關就會上榜。', 'まだ記録がありません。1ステージ終えると載ります。', 'No scores yet. Finish a stage to appear here.'],
  // 暫停、結算
  ['暫停', 'ポーズ', 'Paused'], ['繼續剪', '続ける', 'Resume'], ['重新開始', 'やり直す', 'Restart'], ['回軍寮', '陣屋へ戻る', 'Headquarters'], ['理髮成功', '散髪成功', 'Nice Cut!'], ['理髮失敗', '散髪失敗', 'Bad Cut...'], ['積分', 'スコア', 'Score'], ['新紀錄', '新記録', 'New best'], ['最高 COMBO', '最大COMBO', 'Best combo'], ['{0} 斬', '{0}斬', '{0}'], ['完成客人', '散髪した客', 'Customers'], ['{0} 人', '{0}人', '{0}'], ['失誤', 'ミス', 'Mistakes'], ['{0} 次', '{0}回', '{0}'], ['獲得金幣', '獲得した金', 'Gold earned'], ['下一關', '次の章へ', 'Next stage'], ['再剪一次', 'もう一度', 'Try again'],
  // 遊戲畫面
  ['音', '音', '♪'], ['靜', '消', '×'], ['無雙', '無双', 'MUSOU'], ['發動無雙', '無双発動', 'Unleash Musou'], ['亂剪無雙遊戲畫面：劃掉頭髮，別碰到臉', 'ゲーム画面：髪を斬り、顔には触れない', 'Game screen: slash the hair, avoid the face'],
  ['無雙 OK!', '無双 OK!', 'MUSOU OK!'], ['{0}斬!', '{0}斬り!', '{0} CUTS!'], ['{0}斬! ×{1}', '{0}斬り! ×{1}', '{0} CUTS! ×{1}'], ['剪錯了!', '切りすぎ!', 'WRONG HAIR!'], ['客訴!', 'クレーム!', 'COMPLAINT!'], ['一層剪完!', '一層カット!', 'LAYER DOWN!'], ['推!', '押せ!', 'PUSH!'], ['髮量', '髪', 'Hair'], ['來客', '来客', 'Next'], ['剩餘 {0} 人', '残り{0}人', '{0} left'], ['完成 {0}/{1}', '完了 {0}/{1}', 'Done {0}/{1}'], ['限時魔王', '魔王戦', 'Time Attack'], ['無敵 {0}', '無敵 {0}', 'Invincible {0}'], ['點左邊發動無雙!', '左のボタンで無双発動!', 'Tap left for MUSOU!'], ['BOSS 上門', 'BOSS 来店', 'BOSS VISIT'], ['BOSS {0}', 'BOSS {0}', 'BOSS {0}'], ['劃掉頭髮，別碰到臉！', '髪を斬れ！顔には触れるな！', 'Slash the hair, not the face!'], ['往左或往右劃，把客人推走！', '左右にスワイプして客を押し出せ！', 'Swipe sideways to push them out!'],
  ['天下一剃!', '天下一剃り!', 'CLEAN SHAVE!'], ['信譽掃地…', '評判ガタ落ち…', 'RUINED...'], ['時間到!', '時間切れ!', "TIME'S UP!"], ['轟!!', 'ドゴォ!', 'BOOM!!'], ['嚓嚓!', 'ザクッ', 'SNIP!'], ['鏘!', 'シャキン', 'SLICE!'], ['喀嚓!', 'チョキン!', 'CHOP!'], ['唰!', 'シュッ!', 'SWISH!'], ['轟隆!!', 'ドカーン!!', 'KABOOM!!'], ['+{0} 秒', '+{0}秒', '+{0} SEC'], ['無敵!!', '無敵!!', 'INVINCIBLE!!'], ['生命 +1', 'ライフ +1', 'LIFE +1'], ['{0} 秒', '{0}秒', '{0} sec'],
  // 道具
  ['生命剪刀', 'ライフ鋏', 'Life Scissors'], ['開場生命 +1', '開始時ライフ+1', 'Start with +1 life'], ['延時沙漏', '延長の砂時計', 'Hourglass'], ['關卡時間 +{0} 秒', '制限時間 +{0}秒', 'Stage time +{0} sec'], ['雷神髮油', '雷神ヘアオイル', 'Thunder Oil'], ['開場 {0} 秒無敵', '開始から{0}秒無敵', 'Invincible for the first {0} sec'], ['無雙丸', '無双丸', 'Musou Pill'], ['開場無雙值全滿', '無双ゲージ満タンで開始', 'Start with a full Musou gauge'],
  // 國家、武將
  ['全部', 'すべて', 'All'], ['看 3D 模型', '3Dモデルを見る', 'View 3D model'], ['蜀', '蜀', 'Shu'], ['魏', '魏', 'Wei'], ['吳', '呉', 'Wu'], ['仁義剃頭，童叟無欺', '仁義の散髪、老若問わず', 'Honest cuts for young and old'], ['寧可我剃天下人', '我、天下の人を剃らん', 'I shall shave the whole world'], ['江東美髮，火速完工', '江東の美髪、即仕上げ', 'Fine Jiangdong style, done fast'],
  ['關羽', '関羽', 'Guan Yu'], ['張飛', '張飛', 'Zhang Fei'], ['曹操', '曹操', 'Cao Cao'], ['夏侯惇', '夏侯惇', 'Xiahou Dun'], ['周瑜', '周瑜', 'Zhou Yu'], ['孫尚香', '孫尚香', 'Sun Shangxiang'],
  ['青龍偃月剃刀', '青龍偃月剃刀', 'Green Dragon Razor'], ['丈八蛇矛剪', '丈八蛇矛鋏', 'Serpent Shears'], ['倚天電推剪', '倚天バリカン', 'Heaven Clipper'], ['麒麟牙剃刀', '麒麟牙剃刀', 'Kirin Fang Razor'], ['古錠雙刃剪', '古錠双刃鋏', 'Twin-Blade Shears'], ['日月乾坤推', '日月乾坤バリカン', 'Sun-Moon Clipper'],
  ['刀刃判定更寬', '刃の当たり判定が広い', 'Wider blade'], ['無雙值累積 +{0}', '無双ゲージ蓄積 +{0}', 'Musou gain +{0}'], ['關卡金幣 +{0}', 'ステージの金 +{0}', 'Stage gold +{0}'], ['生命剪刀 +1', 'ライフ +1', 'Life +1'], ['COMBO 維持時間 +{0} 秒', 'COMBO維持時間 +{0}秒', 'Combo lasts +{0} sec'],
  ['一刀，落髮。', '一刀、落髪。', 'One slash. No hair.'], ['誰敢來剪頭！', '髪を切られたい奴は来い！', 'Who dares get a haircut?!'], ['天下頭髮，盡歸於孤。', '天下の髪は、すべて我がもの。', 'All hair belongs to me.'], ['一隻眼，也剪得齊！', '片目でも、きっちり揃える！', 'One eye, perfect lines!'], ['髮型，也要有旋律。', '髪型にも、旋律を。', 'A hairstyle needs melody.'], ['坐好，本小姐要剪了！', '座りなさい、切るわよ！', "Sit still! I'm cutting!"],
  // 九位新武將
  ['趙雲', '趙雲', 'Zhao Yun'], ['諸葛亮', '諸葛亮', 'Zhuge Liang'], ['黃月英', '黄月英', 'Huang Yueying'], ['張遼', '張遼', 'Zhang Liao'], ['許褚', '許褚', 'Xu Chu'], ['甄姬', '甄姫', 'Lady Zhen'], ['孫策', '孫策', 'Sun Ce'], ['甘寧', '甘寧', 'Gan Ning'], ['小喬', '小喬', 'Xiao Qiao'],
  ['龍膽雙頭剪', '龍胆双頭鋏', 'Dragon Twin Shears'], ['羽扇吹風機', '羽扇ドライヤー', 'Feather Fan Dryer'], ['木牛流馬電推', '木牛流馬バリカン', 'Wooden Ox Clipper'], ['雙鉤剃刀', '双鉤剃刀', 'Twin Hook Razor'], ['巨錘推剪', '巨槌バリカン', 'Hammer Clipper'], ['玉笛燙髮棒', '玉笛ヘアアイロン', 'Jade Flute Curler'], ['霸王雙拐剪', '覇王双拐鋏', 'Conqueror Shears'], ['錦帆鎖鏈剪', '錦帆鎖鋏', 'Anchor Chain Shears'], ['雙扇剪', '双扇鋏', 'Twin Fan Shears'],
  ['受傷後的無敵時間 +1.1 秒', '被弾後の無敵時間 +1.1秒', 'Invincible 1.1 sec longer after a hit'], ['客人搗亂提早 0.7 秒預告', 'イタズラの予告が0.7秒早い', 'Trouble is announced 0.7 sec earlier'], ['道具更常出現', 'アイテムが出やすい', 'Items appear more often'], ['客人搗亂時間 -30%', 'イタズラの時間 -30%', 'Trouble ends 30% sooner'], ['士兵粗髮一刀斷，BOSS 粗髮減半', '兵士の太い髪も一太刀。BOSSの太い髪は半分', 'Cuts thick hair in one slash. Bosses have half as much'], ['照訂單剪全對，加分 ×2', '注文どおりならボーナス ×2', 'Perfect order bonus ×2'], ['一刀倍率少 1 撮就能達成', '一太刀倍率に必要な髪が1房少ない', 'Slash multipliers need 1 less tuft'], ['破解搗亂的加分 ×2', 'イタズラ撃退ボーナス ×2', 'Outsmart bonus ×2'], ['客人滿意度 +1 格', '客の満足度 +1', 'Customer patience +1'],
  ['再亂的頭髮，我也殺得出來！', 'どんな乱れ髪も、突破してみせる！', 'I can break through any mess of hair!'], ['你的髮型，早在預料之中。', 'その髪型、すでに読んでおりました。', 'Your hairstyle is just as I foresaw.'], ['新發明，拿你試一下！', '新発明、あなたで試すわね！', 'Let me test my new invention on you!'], ['別動。', '動くな。', "Don't move."], ['俺沒頭髮，你也別想有！', '俺に髪がねえなら、お前もだ！', "I've got no hair, so neither will you!"], ['這種髮型，也敢來見我？', 'その髪で、わたくしの前に？', 'You dare face me with that hair?'], ['哈哈！來比誰剪得快！', 'ははっ！どっちが速いか勝負だ！', "Haha! Let's see who's faster!"], ['聽到鈴聲，頭髮就沒了！', '鈴の音が聞こえたら、髪はもうねえ！', 'Hear the bell? Your hair is gone!'], ['轉一圈，就變可愛囉！', 'くるっと回れば、可愛くなるよ！', "One twirl and you'll be cute!"],
  ['七進七出', '七進七出', 'Seven Charges'], ['孔明借風', '孔明借風', 'Borrowed Wind'], ['機關剃頭', '絡繰剃頭', 'Clockwork Oxen'], ['威震逍遙', '威震逍遥', 'Time Stands Still'], ['虎痴重擊', '虎痴重撃', 'Tiger Slam'], ['洛神之曲', '洛神之曲', 'Song of the Luo'], ['霸王連打', '覇王連打', 'Conqueror Rush'], ['百騎劫營', '百騎劫営', 'Night Raid'], ['花舞旋風', '花舞旋風', 'Petal Whirl'],
  ['左右來回衝刺，第七趟一次清光', '左右に突撃し、七度目で一掃', 'Charges back and forth. The seventh clears everything'], ['手指往哪邊滑，風就把頭髮往哪邊吹走', '指を滑らせた方へ、風が髪を吹き飛ばす', 'Swipe to blow the hair away in that direction'], ['三台小牛自動剪髮，還會拆炸彈', '3台の木牛が自動で散髪、爆弾も処理', 'Three oxen cut hair on their own and defuse bombs'], ['時間暫停，放心自己剪', '時間停止。安心して斬れる', 'Stops time so you can cut freely'], ['點一下槌一下，震落整片頭髮', 'タップで槌を振り、髪をまとめて落とす', 'Tap to slam and shake off patches of hair'], ['手指滑過音符，連得越長剪越多', '音符をなぞる。続くほど多く斬る', 'Glide through the notes. Longer chains cut more'], ['連點越快剪越快，每 10 下大爆發', '連打で加速。10回ごとに大爆発', 'Tap fast to cut fast. Every 10th tap erupts'], ['黑夜裡頭髮發光，自己劃中分數加倍', '闇で髪が光る。自分で斬ると得点2倍', 'Hair glows in the dark. Your own slashes score double'], ['花瓣捲走頭髮，剪完的客人多給好評', '花びらが髪をさらい、客の評価もアップ', 'Petals sweep hair away and customers tip extra points'],
  ['左右滑動，借東風！', '左右に滑らせて風を呼べ！', 'Swipe left and right for wind!'], ['時間暫停了，快剪！', '時間停止中、今のうち！', 'Time has stopped. Cut now!'], ['點頭髮，用力槌！', '髪をタップして叩け！', 'Tap the hair to slam!'], ['滑過音符，不要斷！', '音符を途切れずなぞれ！', 'Glide through the notes!'], ['用力連點！', '連打しろ！', 'Tap like crazy!'], ['劃發光的頭髮，分數加倍！', '光る髪を斬れば得点2倍！', 'Slash glowing hair for double!'],
  ['七進七出!', '七進七出!', 'SEVEN CHARGES!'], ['{0} 連打!', '{0} 連打!', '{0} HITS!'], ['停', '停', 'STOP'], ['好評! +{0}', '好評! +{0}', 'LOVED IT! +{0}'], ['上一位武將', '前の武将', 'Previous general'], ['下一位武將', '次の武将', 'Next general'], ['按住左右滑動可旋轉武將', '左右にスワイプで武将を回転', 'Hold and swipe to rotate the general'],
  // 新干擾、髮質、最後一刀
  ['戴頭盔偷躲', '兜にかくれる', 'Helmet Hideout'], ['往上劃，掀掉頭盔！', '上に斬って兜を飛ばせ！', 'Swipe up to flip the helmet off!'], ['雙手護頭', '頭をガード', 'Hands on Head'], ['點兩下，把手拍開！', '2回タップで手を払え！', 'Tap twice to slap the hands away!'], ['轉椅子', '椅子くるり', 'Chair Spin'], ['往箭頭方向劃，轉回來！', '矢印の方へ斬って戻せ！', 'Swipe along the arrow to turn it back!'],
  ['掀掉!', '兜飛ばし!', 'FLIPPED!'], ['拍開!', '払いのけた!', 'SLAPPED AWAY!'], ['啪!', 'ペシッ!', 'SLAP!'], ['轉回來!', '元どおり!', 'TURNED BACK!'], ['鏗!', 'キンッ!', 'CLANG!'],
  ['看不到我～', '見えないでしょ～', "You can't see me!"], ['這樣就安全了！', 'これで安全！', 'Safe at last!'], ['我在戰場！', 'ここは戦場だ！', "I'm in battle!"], ['不准剪！', '切らせない！', 'No cutting!'], ['救命啊！', '助けて！', 'Help!'], ['我的頭髮！', 'わしの髪！', 'My hair!'], ['我不想看！', '見たくない！', "I can't look!"], ['咻～轉一圈！', 'くるっと一回転！', 'Wheee!'], ['椅子好好玩！', '椅子たのしい！', 'Fun chair!'],
  ['新髮質', '新しい髪質', 'New hair type'], ['捲髮', '巻き毛', 'Curly'], ['油頭', '油髪', 'Greasy'], ['鋼絲頭', '針金髪', 'Wiry'], ['在頭髮上畫圈，一次剪一片！', '髪の上で円を描いて一気に！', 'Draw circles on the hair!'], ['慢慢劃才不會滑刀！', 'ゆっくり斬れば滑らない！', 'Slash slowly so you don’t slip!'], ['敲 3 下，變軟再剪！', '3回たたいて柔らかく！', 'Tap 3 times to soften it!'], ['變軟了！快剪！', '柔らかい！今だ！', 'SOFT! CUT NOW!'], ['又變硬了!', 'また硬くなった!', 'HARD AGAIN!'],
  ['滑~', 'ツルッ', 'SLIP~'], ['彈~', 'ボヨン', 'BOING'], ['捲捲斬!', 'くるくる斬!', 'CURL CUT!'], ['最後一刀', '最後の一太刀', 'FINAL CUT'], ['斬!!', '斬!!', 'NOW!!'], ['圓圈重疊時劃下去！', '円が重なったら斬れ！', 'Slash when the rings meet!'], ['會心一擊!!', '会心の一撃!!', 'CRITICAL!!'], ['會心一擊', '会心の一撃', 'Criticals'], ['太早!', '早い!', 'EARLY!'], ['太晚!', '遅い!', 'LATE!'],
  ['推他一把！', '押して送り出そう！', 'Give them a push!'], ['◀ 點燃無雙！', '◀ 無双に点火！', '◀ Ignite Musou!'],
  ['剪好了！推走客人', '完成！横に払って送り出そう', 'DONE! Swipe them out'], ['左右劃，換下一位', '左右にスワイプで次の客へ', 'Swipe left or right'], ['合格', '合格', 'PASS'], ['完成', '完成', 'DONE'], ['客訴！先推走客人', 'クレーム！まず送り出そう', 'Complaint! Swipe out'],
  ['重看劇情', 'ストーリーを見る', 'Replay Story'], ['略過', 'スキップ', 'Skip'], ['下一句', '次へ', 'Next line'],
  // 新手教學
  ['新手教學', 'チュートリアル', 'Tutorial'],
  ['教學', '練習', 'Tutorial'],
  ['理髮入門', '散髪入門', 'Barber Basics'],
  ['開始教學', 'はじめる', 'Start Tutorial'],
  ['教學完成！', '練習完了！', 'Tutorial Complete!'],
  ['第一次完成獎勵：{0} 金', '初回クリア報酬：{0} 金', 'First-clear reward: {0} gold'],
  ['重玩不會再獲得獎勵', '2回目以降は報酬なし', 'No reward for replays'],
  ['想複習時，點軍寮右上角的「教學」', '復習は本陣の右上「練習」から', 'Replay anytime from the HQ icon, top right'],
  ['挑戰第 1 關', '第1ステージへ', 'Go to Stage 1'],
  ['剪頭髮', '髪を切る', 'Cut hair'],
  ['手指劃過頭髮就能剪掉', '髪をなぞって切ろう', 'Swipe through hair to cut it'],
  ['紅圈是臉，碰到會扣生命剪刀', '赤い輪は顔。触れるとライフが減る', 'Red ring = face. Touch it, lose a life'],
  ['一刀多撮', '一太刀で複数', 'Big strokes'],
  ['一筆劃過去，一次剪 3 撮以上', '一筆で3房以上まとめて切ろう', 'Cut 3 or more tufts in one swipe'],
  ['一刀剪越多，分數倍率越高', '多く切るほど倍率アップ', 'More tufts, bigger multiplier'],
  ['再來！一筆剪 3 撮', 'もう一度！一筆で3房', 'Again! 3 in one swipe'],
  ['看訂單', '注文を見る', 'Read the order'],
  ['右上角是客人想要的髮型', '右上が客の希望の髪型', 'Top right shows the style they want'],
  ['夾著黃色髮夾的頭髮要留下', '黄色いクリップの髪は残す', 'Leave the hair with yellow clips'],
  ['拿道具', 'アイテム', 'Items'],
  ['劃到左邊的時鐘，時間 +8 秒', '左の時計を斬ると +8秒', 'Swipe the clock on the left: +8 sec'],
  ['黑色炸彈千萬別碰', '黒い爆弾には触らない', 'Never touch the black bombs'],
  ['先劃一下時鐘！', '先に時計を斬ろう！', 'Swipe the clock first!'],
  ['客人搗亂', '客のいたずら', 'Fidgety guests'],
  ['出現「!」就先停手', '「!」が出たら手を止める', 'See a "!"? Stop cutting'],
  ['等客人停下來再剪', '止まってから切ろう', 'Wait until they hold still'],
  ['再練一次！', 'もう一度！', 'One more time!'],
  ['發動無雙', '無双発動', 'Musou attack'],
  ['無雙滿了！點左下角的「無雙」', '無双ゲージ満タン！左下の「無雙」をタップ', 'Musou is full! Tap the button, bottom left'],
  ['一口氣把頭髮剪光', '一気に全部切ろう', 'Clear all the hair at once'],
  ['要用無雙喔！', '無双を使おう！', 'Use your Musou!'],
  ['剪錯了，再來！', '切り間違い、もう一度！', 'Wrong tuft. Try again!'],

  // 配件、服裝、相框、稱號
  ['武將配件', 'アクセサリー', 'Extras'], ['武將服裝', '武将の衣装', 'Outfits'], ['照片相框', '写真フレーム', 'Frames'], ['稱號', '称号', 'Titles'], ['理髮', '散髪', 'Cutting'], ['造型', '装い', 'Looks'], ['店面', '店内', 'Shop'], ['紀念', '記念', 'Extras'], ['工具', '道具', 'Tools'], ['刀光', '斬撃', 'Slashes'], ['配件', '小物', 'Accessories'], ['服裝', '衣装', 'Outfits'], ['圍布', 'クロス', 'Capes'], ['椅子', '椅子', 'Chairs'], ['相框', 'フレーム', 'Frames'], ['獲得稱號', '称号を獲得', 'New title'],
  ['達成條件就能使用，會顯示在軍寮和分享照片上。', '条件を達成すると使えます。本陣と写真に表示されます。', 'Meet the goal to use a title. It shows in the hub and on photos.'],
  ['墨鏡', 'サングラス', 'Sunglasses'], ['貓耳', 'ネコ耳', 'Cat Ears'], ['頭頂小雞', '頭にヒヨコ', 'Chick on Top'], ['背後軍旗', '背中の軍旗', 'War Banners'], ['背後巨剪', '背中の巨大バサミ', 'Giant Shears'], ['天使翅膀', '天使の翼', 'Angel Wings'],
  ['現代理髮師', '現代の理髪師', 'Modern Barber'], ['夏日祭浴衣', '夏祭りの浴衣', 'Festival Yukata'], ['黑金鎧甲', '黒金の鎧', 'Black & Gold Armor'],
  ['通緝令', '手配書', 'WANTED'], ['櫻花', '桜', 'Sakura'], ['報紙頭條', '新聞の一面', 'Front Page'], ['電影膠卷', '映画フィルム', 'Film Strip'], ['金龍', '金龍', 'Golden Dragon'], ['已剪髮', '散髪済み', 'TRIMMED'], ['理髮日報', '散髪新聞', 'Barber Times'], ['號外', '号外', 'EXTRA'],
  ['店裡很暗，但是很帥', '店内は暗いが、カッコいい', "Can't see a thing. Looks great."], ['再兇的武將也變可愛', 'どんな猛将もかわいくなる', 'Makes any warlord adorable'], ['牠以為這裡是鳥窩', 'ここを巣だと思っている', 'It thinks this is a nest'], ['全軍聽令，開始剪髮', '全軍、散髪はじめ！', 'All troops, start cutting!'], ['太大把了，只能背著', '大きすぎて、背負うしかない', 'Too big to do anything but carry'], ['下手很重，長得像天使', '腕は荒いが、見た目は天使', 'Looks like an angel, cuts like a storm'],
  ['白襯衫配三色臂章，專業感滿分', '白シャツに三色の腕章、プロの風格', 'White shirt, barber-pole armbands, full pro'], ['剪完這位，就去看煙火', 'この人を切ったら、花火を見に行こう', 'One more haircut, then fireworks'], ['獅頭肩甲，店長中的店長', '獅子の肩当て、店長の中の店長', 'Lion pauldrons for the boss of bosses'],
  ['罪名是頭髮太亂', '罪状：髪が乱れすぎ', 'Crime: extremely messy hair'], ['剪完就是春天', '切ったら、春が来た', 'One haircut and it is spring'], ['今天最大的新聞就是你的頭', '本日の一大ニュースは、あなたの頭', "Today's top story is your head"], ['人生如戲，全靠髮型', '人生は映画、主役は髪型', 'Life is a movie and hair is the star'], ['皇帝也想裱起來的一張', '皇帝も飾りたくなる一枚', 'A portrait fit for an emperor'],
  ['見習剃頭匠', '見習い理髪師', 'Apprentice Barber'], ['百人斬理髮師', '百人斬りの理髪師', 'Barber of 100'], ['千人斬理髮師', '千人斬りの理髪師', 'Barber of 1,000'], ['連斬狂魔', '連斬の鬼', 'Combo Fiend'], ['一刀流宗師', '一刀流の達人', 'One-Stroke Master'], ['會心之手', '会心の手', 'Perfect Hand'], ['零失誤名匠', 'ノーミスの名匠', 'Flawless Artisan'], ['客訴之王', 'クレーム王', 'King of Complaints'], ['呂布御用理髮師', '呂布専属理髪師', "Lu Bu's Own Barber"], ['天下第一剪', '天下一のハサミ', 'Best Shears in the Land'], ['五星店長', '五つ星店長', 'Five-Star Manager'], ['黃金店長', '黄金の店長', 'Golden Manager'], ['招賢納士', '人材コレクター', 'Talent Scout'], ['髮型博士', '髪型博士', 'Doctor of Hair'],
  ['剪好 1 位客人', '客を1人仕上げる', 'Finish 1 customer'], ['累計剪好 {0} 位客人', '客を累計{0}人仕上げる', 'Finish {0} customers in total'], ['COMBO 達到 150 斬', '150 COMBOを達成', 'Reach a 150 combo'], ['一刀剪 10 撮頭髮', '一振りで10房切る', 'Cut 10 tufts in one stroke'], ['累計 50 次會心一擊', '会心の一撃を累計50回', 'Land 50 perfect cuts in total'], ['零失誤通過一關', 'ノーミスでステージクリア', 'Clear a stage with no mistakes'], ['累計被客訴 10 次', 'クレームを累計10回受ける', 'Get 10 complaints in total'], ['通過第 {0} 關', 'ステージ{0}をクリア', 'Clear Stage {0}'], ['劇情模式拿到 60 顆星', 'ストーリーで星を60個集める', 'Earn 60 stars in Story Mode'], ['店面設施全部升滿', '店の設備をすべて最大にする', 'Max out every shop upgrade'], ['招募全部 15 位武將', '武将15人を全員集める', 'Recruit all 15 generals'], ['集滿 50 款髮型', '髪型を50種類集める', 'Collect all 50 hairstyles'],
  // 裝飾道具
  ['關卡道具', '消費アイテム', 'Stage Items'], ['裝飾道具', '着せ替え', 'Cosmetics'], ['理髮工具', '散髪道具', 'Tools'], ['刀光飛髮', '斬撃エフェクト', 'Slash FX'], ['圍布椅子', 'ケープ・椅子', 'Cape & Chair'],
  ['使用中', '使用中', 'In use'], ['已擁有', '所持', 'Owned'], ['使用', '使う', 'Use'], ['換回原本的', '元に戻す', 'Use default'], ['購買 {0} 金', '{0}金で買う', 'Buy: {0} gold'], ['只改變外觀，不影響能力', '見た目だけが変わります', 'Looks only. No effect on power.'],
  ['雞毛撢子', '羽根はたき', 'Feather Duster'], ['大蔥', '長ネギ', 'Leek'], ['鹹魚', '塩漬け魚', 'Salted Fish'], ['黃金剪', '黄金バサミ', 'Gold Shears'], ['青龍剪', '青龍バサミ', 'Dragon Shears'],
  ['水墨刀法', '水墨斬り', 'Ink Wash'], ['櫻花亂舞', '桜吹雪', 'Sakura Storm'], ['火焰刀', '炎の刃', 'Flame Blade'], ['彩虹斬', '虹色斬り', 'Rainbow Cut'], ['金元寶', '金元宝', 'Gold Ingots'],
  ['西瓜圍布', 'スイカ柄', 'Melon Cape'], ['虎皮圍布', 'トラ柄', 'Tiger Cape'], ['龍紋圍布', '龍の錦', 'Dragon Silk'], ['馬桶椅', 'トイレ椅子', 'Toilet Throne'], ['熊貓椅', 'パンダ椅子', 'Panda Chair'],
  ['媽媽看到都會害怕的神兵', '母ちゃん愛用、最強の武器', "Every mother's ultimate weapon"], ['剪完頭髮還能煮湯', '散髪のあとは、鍋の具に', 'Cut hair first, make soup later'], ['翻身的那一天，就是剪髮的那一天', '切れ味よりも、塩味が自慢', 'Not very sharp, but very salty'], ['每一刀都閃到睜不開眼', 'ひと振りごとに、まぶしすぎる', 'Every cut is blinding'], ['兩把偃月刀合成的傳說之剪', '二振りの偃月刀から生まれた伝説のハサミ', 'Legendary shears forged from two glaives'],
  ['刀光如潑墨，飛髮成墨點', '斬撃は筆のごとく、髪は墨のしずくに', 'Brushstroke slashes and drops of ink'], ['頭髮化成花瓣飄落', '髪が花びらになって舞い散る', 'Hair falls as cherry petals'], ['剪得太快，頭髮都著火了', '速すぎて、髪に火がついた', 'So fast the hair catches fire'], ['七彩刀光配上滿天星星', '七色の斬撃と満天の星', 'Seven colors and a sky full of stars'], ['飛髮變成元寶，可惜不能花', '髪が元宝に。残念ながら使えません', 'Hair turns into ingots. Sadly, not real ones.'],
  ['看起來好涼快', '見た目がとっても涼しい', 'Looks so refreshing'], ['坐下的都是老大', '座れば誰でも親分', 'Everyone looks like a boss'], ['皇帝級的理髮體驗', '皇帝気分で散髪を', 'A haircut fit for an emperor'], ['坐久了腳會麻', '長く座ると足がしびれる', 'Your legs may go numb'], ['被大熊貓抱著剪頭髮', '大きなパンダに抱かれて散髪', 'A haircut in a big panda hug'],
  // 直式鎖定
  ['請把手機轉直', 'スマホを縦にしてください', 'Please rotate your phone'], ['這款遊戲只能用直式遊玩', 'このゲームは縦画面専用です', 'This game is played upright only'],
  // 獎勵廣告
  ['測試廣告', 'テスト広告', 'TEST AD'], ['廣告播放中', '広告を再生中', 'Ad playing'], ['正式版會在這裡播放廣告影片。', '正式版ではここに広告動画が流れます。', 'A real video ad will play here in the final version.'], ['剩餘 {0} 秒', '残り {0} 秒', '{0} sec left'], ['播放完畢！', '再生完了！', 'Finished!'], ['領取獎勵', '報酬を受け取る', 'Claim reward'], ['關閉（沒有獎勵）', '閉じる（報酬なし）', 'Close (no reward)'],
  ['廣告沒有看完，所以沒有獎勵。', '最後まで見ていないため、報酬はありません。', 'You closed the ad early, so there is no reward.'], ['現在沒有廣告可以播放，請稍後再試。', '再生できる広告がありません。後でもう一度お試しください。', 'No ad is available right now. Please try again later.'], ['沒看完，再試一次', '途中終了、もう一度', 'Not finished, retry'], ['現在沒有廣告', '広告がありません', 'No ad available'], ['已領取！', '受取済み！', 'Claimed!'],
  ['看廣告 +{0} 金', '広告で +{0} 金', 'Watch ad: +{0} gold'], ['看廣告復活', '広告を見て復活', 'Watch ad to revive'], ['放棄，看結算', 'あきらめて結果へ', 'Give up, see results'], ['每場只能復活一次', '復活は1プレイ1回まで', 'One revive per game'], ['看一段廣告，就能從這裡繼續剪。', '広告を見ると、ここから続けられます。', 'Watch an ad to keep cutting from here.'], ['生命至少恢復到 {0}', 'ライフを最低 {0} まで回復', 'Lives restored to at least {0}'], ['時間至少恢復到 {0} 秒', '時間を最低 {0} 秒まで回復', 'Time restored to at least {0} sec'], ['時間到！', 'タイムアップ！', "Time's up!"], ['復活！', '復活！', 'REVIVED!'],
  // 關卡、BOSS
  ['黃巾之亂', '黄巾の乱', 'Yellow Turbans'], ['汜水關', '汜水関', 'Sishui Gate'], ['虎牢關', '虎牢関', 'Hulao Gate'], ['徐州', '徐州', 'Xuzhou'], ['下邳', '下邳', 'Xiapi'], ['官渡', '官渡', 'Guandu'], ['新野', '新野', 'Xinye'], ['長坂坡', '長坂の戦い', 'Changban'], ['赤壁', '赤壁', 'Red Cliffs'], ['潼關', '潼関', 'Tong Gate'], ['定軍山', '定軍山', 'Mt. Dingjun'], ['五丈原', '五丈原', 'Wuzhang Plains'],
  ['張角', '張角', 'Zhang Jiao'], ['華雄', '華雄', 'Hua Xiong'], ['呂布', '呂布', 'Lü Bu'], ['袁術', '袁術', 'Yuan Shu'], ['陳宮', '陳宮', 'Chen Gong'], ['袁紹', '袁紹', 'Yuan Shao'], ['曹仁', '曹仁', 'Cao Ren'], ['夏侯恩', '夏侯恩', 'Xiahou En'], ['蔡瑁', '蔡瑁', 'Cai Mao'], ['馬超', '馬超', 'Ma Chao'], ['夏侯淵', '夏侯淵', 'Xiahou Yuan'], ['司馬懿', '司馬懿', 'Sima Yi'],
  // BOSS 招式
  ['落雷之術!', '落雷の術!', 'THUNDER!'], ['方天畫戟!', '方天画戟!', 'HALBERD!'], ['分身之術!', '分身の術!', 'CLONES!'], ['快離開發光的地方！', '光る場所から離れろ！', 'Get out of the glowing area!'], ['往箭頭方向劃，彈開大斧！', '矢印の方向に斬って弾け！', 'Swipe with the arrows to parry!'], ['往箭頭方向劃，彈開畫戟！', '矢印の方向に斬って弾け！', 'Swipe with the arrows to parry!'], ['盯緊真正的本尊！', '本物を見失うな！', 'Keep your eyes on the real one!'], ['劃真的那個！', '本物を斬れ！', 'Slash the real one!'],
  ['長安', '長安', "Chang'an"], ['宛城', '宛城', 'Wancheng'], ['樊城', '樊城', 'Fancheng'], ['夷陵', '夷陵', 'Yiling'], ['南中', '南中', 'Nanzhong'], ['街亭', '街亭', 'Jieting'], ['劍閣', '剣閣', 'Jiange'], ['銅雀臺', '銅雀台', 'Bronze Bird Tower'],
  ['董卓', '董卓', 'Dong Zhuo'], ['典韋', '典韋', 'Dian Wei'], ['龐德', '龐徳', 'Pang De'], ['陸遜', '陸遜', 'Lu Xun'], ['孟獲', '孟獲', 'Meng Huo'], ['張郃', '張郃', 'Zhang He'], ['姜維', '姜維', 'Jiang Wei'], ['左慈', '左慈', 'Zuo Ci'],
  ['霸氣油背頭', '覇気のオールバック', 'Tyrant Slick-Back'], ['狂野刺蝟短髮', 'ワイルドスパイキー', 'Wild Spiky Cut'], ['俐落兩分區', 'ツーブロック', 'Sharp Undercut'], ['書生微捲髮', '書生のゆるウェーブ', "Scholar's Waves"], ['南蠻編髮', '南蛮編み込み', 'Nanman Braids'], ['優雅側捲髮', '優雅なサイドカール', 'Elegant Side Curl'], ['清爽高束髮', '爽やか高結い', 'Fresh High Ponytail'], ['仙風銀長髮', '仙人の銀髪ロング', 'Immortal Silver Hair'],
  ['雙戟連揮!', '双戟連撃!', 'TWIN HALBERDS!'], ['還有一把!', 'もう一本!', 'ONE MORE!'], ['水淹樊城!', '樊城水攻め!', 'FLOOD!'], ['先剪露出水面的頭髮！', '水面から出た髪を先に斬れ！', 'Cut the hair above the water first!'], ['噗通!', 'ドボン!', 'SPLASH!'], ['嗆到水!', 'むせた!', 'GLUG!'], ['退潮!', '水が引いた!', 'DRAINED!'],
  ['火燒連營!', '火計・連営焼き!', 'WILDFIRE!'], ['火會照號碼燒過去，跟在後面！', '番号順に燃える！後ろについて行け！', 'Fire follows the numbers. Stay behind it!'], ['燙到!', '熱っ!', 'BURNED!'], ['華麗閃身!', '華麗なステップ!', 'FANCY STEPS!'], ['等他停下來再劃！', '止まった瞬間に斬れ！', 'Cut when he stops!'], ['剪!', '斬れ!', 'CUT!'], ['逮到了!', '捕まえた!', 'CAUGHT!'],
  ['看破!', '見切った!', 'FORESEEN!'], ['紅箭頭的方向會被擋，換方向劃！', '赤い矢印の向きは防がれる！向きを変えろ！', 'Red arrow is blocked. Change direction!'], ['出其不意!', '意表を突いた!', 'SURPRISE!'],
  ['第 {0} 擒!', '第{0}回捕獲!', 'CAPTURE {0}!'], ['這次不算！', '今のは無しだ！', "That one didn't count!"], ['不服！再來！', '認めん！もう一回！', 'Not convinced! Again!'], ['剛剛是手滑！', '今のは油断だ！', 'I just slipped!'], ['我還沒準備好！', 'まだ準備してない！', "I wasn't ready!"],
  // 第 21～50 關
  ['白馬', '白馬', 'Baima'], ['延津', '延津', 'Yanjin'], ['界橋', '界橋', 'Jieqiao'], ['襄陽', '襄陽', 'Xiangyang'], ['鳳儀亭', '鳳儀亭', 'Fengyi Pavilion'], ['神亭嶺', '神亭嶺', 'Shenting Ridge'], ['漢水', '漢水', 'Han River'], ['逍遙津', '逍遙津', 'Xiaoyao Ford'], ['濡須口', '濡須口', 'Ruxukou'], ['江陵', '江陵', 'Jiangling'],
  ['長沙', '長沙', 'Changsha'], ['落鳳坡', '落鳳坡', 'Fallen Phoenix Slope'], ['雒城', '雒城', 'Luocheng'], ['漢中', '漢中', 'Hanzhong'], ['成都', '成都', 'Chengdu'], ['穰城', '穣城', 'Rangcheng'], ['柴桑', '柴桑', 'Chaisang'], ['三江口', '三江口', 'Sanjiangkou'], ['冀城', '冀城', 'Jicheng'], ['銀坑洞', '銀坑洞', 'Silver Pit Cave'],
  ['藤甲谷', '藤甲谷', 'Rattan Valley'], ['五溪', '五渓', 'Wuxi'], ['會稽', '会稽', 'Kuaiji'], ['青囊谷', '青嚢谷', 'Healer Valley'], ['斜谷', '斜谷', 'Xie Valley'], ['陰平', '陰平', 'Yinping'], ['成都兵變', '成都の乱', 'Chengdu Revolt'], ['洛陽', '洛陽', 'Luoyang'], ['建業', '建業', 'Jianye'], ['桃園', '桃園', 'Peach Garden'],
  ['顏良', '顔良', 'Yan Liang'], ['文醜', '文醜', 'Wen Chou'], ['公孫瓚', '公孫瓚', 'Gongsun Zan'], ['孫堅', '孫堅', 'Sun Jian'], ['貂蟬', '貂蝉', 'Diaochan'], ['太史慈', '太史慈', 'Taishi Ci'], ['徐晃', '徐晃', 'Xu Huang'], ['凌統', '凌統', 'Ling Tong'], ['周泰', '周泰', 'Zhou Tai'], ['呂蒙', '呂蒙', 'Lü Meng'],
  ['黃忠', '黄忠', 'Huang Zhong'], ['龐統', '龐統', 'Pang Tong'], ['張任', '張任', 'Zhang Ren'], ['張魯', '張魯', 'Zhang Lu'], ['劉璋', '劉璋', 'Liu Zhang'], ['賈詡', '賈詡', 'Jia Xu'], ['魯肅', '魯粛', 'Lu Su'], ['黃蓋', '黄蓋', 'Huang Gai'], ['王異', '王異', 'Wang Yi'], ['祝融夫人', '祝融夫人', 'Lady Zhurong'],
  ['兀突骨', '兀突骨', 'Wutugu'], ['沙摩柯', '沙摩柯', 'Shamoke'], ['于吉', '于吉', 'Yu Ji'], ['華佗', '華佗', 'Hua Tuo'], ['魏延', '魏延', 'Wei Yan'], ['鄧艾', '鄧艾', 'Deng Ai'], ['鍾會', '鍾会', 'Zhong Hui'], ['曹丕', '曹丕', 'Cao Pi'], ['孫權', '孫権', 'Sun Quan'], ['劉備', '劉備', 'Liu Bei'],
  ['側推龐克油頭', '刈り上げパンク', 'Punk Undercut'], ['豪邁半束長髮', '豪快ハーフアップ', 'Bold Half-Up'], ['白馬飄逸後梳', '白馬なびきバック', 'White Horse Sweep'], ['江東虎紋短髮', '江東タイガーショート', 'Tiger Stripe Crop'], ['雙環仙女髻', '仙女の双環結い', 'Fairy Twin Loops'], ['陽光刺蝟頭', 'さわやかツンツン頭', 'Sunny Spikes'], ['軍規寸頭', '軍規ベリーショート', 'Regulation Buzz Cut'], ['瀟灑側馬尾', '粋なサイドポニー', 'Dashing Side Tail'], ['孤狼低束髮', '孤狼の低め結び', 'Lone Wolf Tie'], ['文青微捲中分', '文学青年ゆるセンター', 'Scholar Waves'],
  ['銀狐紳士背頭', '銀狐ジェントルバック', 'Silver Fox Slick'], ['鳳雛藝術亂髮', '鳳雛アートヘア', 'Artsy Phoenix Mess'], ['精英三七分', 'エリート七三分け', 'Elite Side Part'], ['五斗米道長髻', '五斗米道の結い上げ', 'Daoist Topknot'], ['圓滾滾蘑菇頭', 'まんまるマッシュ', 'Round Mushroom Cut'], ['毒士遮眼長瀏海', '毒士の片目隠し', 'One-Eye Fringe'], ['敦厚紳士圓頭', 'おだやか紳士カット', 'Gentle Gentleman'], ['鐵血灰白平頭', '鉄血グレー角刈り', 'Iron Gray Flattop'], ['復仇俐落鮑伯', '復讐のシャープボブ', 'Vengeance Bob'], ['火神高馬尾', '火神ハイポニー', 'Fire Goddess Pony'],
  ['藤甲莫霍克', '藤甲モヒカン', 'Rattan Mohawk'], ['部落辮子頭', '部族ブレイズ', 'Tribal Braids'], ['雪白仙童雙髻', '純白の仙童ふたつ結び', 'Snowy Twin Buns'], ['神醫清爽小髻', '神医のすっきり小髷', "Healer's Neat Bun"], ['反骨前刺戰尾', '反骨スパイクテール', 'Rebel Spike Tail'], ['樸實清爽短髮', '素朴なさっぱり短髪', 'Honest Short Cut'], ['貴族捲翹短髮', '貴族の外ハネショート', 'Noble Flicked Bob'], ['冰冷貴公子長髮', '氷の貴公子ロング', 'Ice Prince Long Hair'], ['碧眼帝王金冠頭', '碧眼帝王の金冠', 'Golden Crown King'], ['仁德之君束髮冠', '仁徳の君の束髪冠', 'Benevolent Topknot'],
  ['開山大斧!', '山割り大斧!', 'GREAT AXE!'], ['白馬衝陣!', '白馬突撃!', 'WHITE HORSE CHARGE!'], ['白馬衝過來時，離開那一排！', '白馬が来る列から離れろ！', 'A horse is coming! Leave that row!'], ['撞到馬!', '馬に激突!', 'TRAMPLED!'], ['猛虎撲擊!', '猛虎の一撃!', 'TIGER CLAW!'], ['虎爪落下前，用力劃過去！', '爪が落ちる前に斬り払え！', 'Slash the paw before it lands!'], ['被抓到了!', 'ひっかかれた!', 'CLAWED!'], ['還有一隻!', 'もう一頭!', 'ANOTHER ONE!'], ['打退老虎!', '虎を撃退!', 'TIGER TAMED!'],
  ['傾國之舞!', '傾国の舞!', 'DANCE OF BEAUTY!'], ['圓圈重疊的瞬間再下刀！', '輪が重なる瞬間に斬れ！', 'Cut when the rings meet!'], ['跟不上拍子!', 'リズムに乗れない!', 'OFF THE BEAT!'], ['沒踩到拍子!', 'ズレてる!', 'OFF BEAT!'], ['好拍子!', 'ナイスリズム!', 'ON BEAT!'], ['完美共舞!', '完璧な舞!', 'PERFECT DANCE!'],
  ['連珠箭!', '連射!', 'RAPID ARROWS!'], ['把飛來的箭通通劃掉！', '飛んでくる矢を全部斬れ！', 'Slash every flying arrow!'], ['中箭!', '矢が命中!', 'SHOT!'], ['擋!', '弾き!', 'BLOCK!'], ['箭無虛發!', '全弾はじいた!', 'ALL BLOCKED!'], ['白衣渡江!', '白衣渡江!', 'INVISIBLE HAIR!'], ['頭髮隱形了！記住位置剪下去！', '髪が消えた！場所を覚えて斬れ！', 'Hair is hidden! Cut from memory!'], ['找不到頭髮!', '髪が見つからない!', "CAN'T FIND IT!"], ['記性真好!', '記憶力抜群!', 'GREAT MEMORY!'],
  ['連環計!', '連環の計!', 'CHAIN LINKS!'], ['鎖在一起的頭髮要一刀連完！', '鎖の髪を一太刀でつなげ！', 'Link all chained hair in one stroke!'], ['解不開!', '解けない!', 'STILL LOCKED!'], ['連環破解!', '連環やぶり!', 'UNCHAINED!'], ['五斗米符咒!', '五斗米の護符!', 'PAPER CHARMS!'], ['往下劃，撕掉符咒！', '下になぞって札をはがせ！', 'Swipe down to rip the charms!'], ['被咒語定住!', '金縛り!', 'SPELLBOUND!'], ['嘶啦!', 'ビリッ!', 'RIP!'], ['符咒破解!', '護符やぶり!', 'CHARMS BROKEN!'], ['不', '斬', 'N'], ['准', '髪', 'O'], ['剪', '禁', '!'],
  ['毒霧!', '毒霧!', 'POISON FOG!'], ['滑動手指，把毒霧撥開！', '指でなぞって毒霧を払え！', 'Swipe the fog away!'], ['頭昏眼花!', 'めまい!', 'DIZZY!'], ['毒霧散了!', '霧が晴れた!', 'FOG CLEARED!'], ['火神飛刀!', '火神の飛刀!', 'FLYING DAGGER!'], ['飛刀會飛回來，離它遠一點！', '飛刀は戻ってくる！離れろ！', 'It comes back! Stay away!'], ['被飛刀削到!', '飛刀がかすった!', 'SLICED!'],
  ['藤甲護身!', '藤甲の守り!', 'RATTAN ARMOR!'], ['先劃開藤甲，再剪一次！', '藤甲を割ってもう一度斬れ！', 'Break the rattan, then cut again!'], ['啪!', 'バキッ!', 'CRACK!'], ['藤甲太硬了!', '藤甲が硬すぎる!', 'TOO TOUGH!'], ['藤甲破了!', '藤甲やぶり!', 'ARMOR BROKEN!'], ['回春術!', '回春の術!', 'REGROWTH!'], ['頭髮會長回來！剪得比它快！', '髪が生え戻る！もっと速く斬れ！', 'Hair grows back! Cut faster!'], ['又長回來了!', 'また生えた!', 'IT GREW BACK!'], ['妙手回春失敗!', '回春しっぱい!', 'REGROWTH FAILED!'],
  ['落石!', '落石!', 'ROCKFALL!'], ['石頭要掉下來了，快躲開！', '岩が落ちてくる！避けろ！', 'Falling rocks! Get clear!'], ['被石頭砸到!', '岩が直撃!', 'BONKED!'], ['寒冰封髮!', '氷結の髪!', 'FROZEN HAIR!'], ['連續敲，把冰塊敲碎！', '連打して氷を砕け！', 'Tap fast to smash the ice!'], ['敲!', '連打!', 'TAP!'], ['凍僵了!', '凍えた!', 'FROZEN!'], ['冰塊碎了!', '氷を砕いた!', 'SHATTERED!'],
  ['關羽助陣!', '関羽の加勢!', 'GUAN YU HELPS!'], ['張飛大吼!', '張飛の一喝!', 'ZHANG FEI ROARS!'], ['趙雲助陣!', '趙雲の加勢!', 'ZHAO YUN HELPS!'], ['淚流成河!', '涙が大河に!', 'RIVER OF TEARS!'],
  ['嗚哇～我要回家！', 'うわーん、帰る！', 'Waaah! I wanna go home!'], ['我不要剪啦！', '切りたくないよ！', "I don't wanna!"], ['你們都欺負我！', 'みんなでいじめる！', "You're all so mean!"], ['嗚嗚…我的頭髮…', 'うう…ぼくの髪…', 'Sniff... my hair...'],
  ['桃園理髮師', '桃園の床屋', 'Peach Garden Barber'], ['通過第 50 關', '第50章をクリア', 'Clear Stage 50'], ['造型宗師', 'スタイルの宗師', 'Grand Stylist'], ['集滿 100 款髮型', '髪型を100種類集める', 'Collect 100 styles'],
  ['仙人指名', '仙人のご指名', "Immortal's Choice"], ['通過第 20 關', '第20章をクリア', 'Clear Stage 20'],
  ['觸電!', '感電!', 'ZAPPED!'], ['燒到自己!', '自爆!', 'SELF-BURN!'], ['命中!', '直撃!', 'HIT!'], ['彈開!', '弾いた!', 'PARRY!'], ['看穿了!', '見破った!', 'GOT YOU!'], ['假的!', '偽物!', 'FAKE!'], ['-{0} 秒', '-{0}秒', '-{0} SEC'],
  // 搗亂
  ['新搗亂', '新イタズラ', 'New trouble'], ['晃頭', '首ふり', 'Head Sway'], ['抓癢', 'かゆい', 'Scratching'], ['打瞌睡', 'いねむり', 'Dozing Off'], ['打噴嚏', 'くしゃみ', 'Sneeze'], ['偷看手機', 'スマホいじり', 'Phone Peek'], ['突然站起來', '急に立つ', 'Sudden Stand'], ['頭上有蜜蜂', '頭にハチ', 'Bee Alert'],
  ['頭會左右晃，看準再劃', '頭が左右に揺れる。よく狙って斬れ', 'The head sways. Aim before you slash'], ['頭會往旁邊倒，跟著調整角度', '頭が横に倒れる。角度を合わせよう', 'The head tips over. Adjust your angle'], ['別劃到他的手！', '手を斬らないで！', "Don't hit the hand!"], ['「哈…」的時候快放手！', '「ハ…」で指を離せ！', 'Let go before the sneeze!'], ['點一下手機，沒收！', 'スマホをタップで没収！', 'Tap the phone to take it!'], ['往下劃，叫他坐好！', '下に払って座らせろ！', 'Swipe down to seat them!'], ['蜜蜂停下來再劃！', 'ハチが止まったら斬れ！', 'Slash the bee when it lands!'],
  ['哈…', 'ハ…', 'Ah...'], ['哈啾!!', 'ハックション!!', 'ACHOO!!'], ['手滑了!', '手がすべった!', 'SLIPPED!'], ['點!', 'タップ!', 'TAP!'], ['劃!', '斬れ!', 'CUT!'], ['沒收!', '没収!', 'GOT IT!'], ['摔壞了! -{0}', '壊した! -{0}', 'BROKEN! -{0}'], ['我的手機！', '俺のスマホ！', 'My phone!'], ['打中了!', '命中!', 'SWATTED!'], ['被叮!', '刺された!', 'STUNG!'], ['坐好!', '座れ!', 'SIT DOWN!'], ['我去上個廁所！', 'ちょっとトイレ！', 'Bathroom break!'], ['我想起有急事！', '急用を思い出した！', 'I just remembered something!'], ['敵軍來了？！', '敵襲か？！', 'Enemy attack?!'],
  ['點擊略過', 'タップでスキップ', 'TAP TO SKIP'],
  ['點擊畫面開始', '画面をタップしてスタート', 'TAP TO START'],
  // 拍照分享
  ['拍照分享', '写真をシェア', 'Share a Photo'], ['分享', 'シェア', 'Share'], ['儲存圖片', '画像を保存', 'Save Image'], ['沖洗中…', '現像中…', 'Developing…'], ['剪髮前後對比照', '散髪前後の比較写真', 'Before and after photo'], ['上一張', '前の写真', 'Previous photo'], ['下一張', '次の写真', 'Next photo'],
  ['剪髮前', '散髪前', 'BEFORE'], ['剪髮後', '散髪後', 'AFTER'], ['理髮師', '理髪師', 'Barber'], ['失手之作', '失敗作', 'Oops Cut'], ['最強一刀 {0} 斬', '最強の一太刀 {0}斬り', 'Best stroke: {0} cuts'], ['積分 {0}', 'スコア {0}', 'Score {0}'],
  ['我在《亂剪無雙》剪出了「{0}」！', '『散髪無双』で「{0}」が完成！', 'I made a "{0}" in Barber Warlords!'], ['照片沖洗失敗，請再試一次', '現像に失敗しました。もう一度お試しください', 'Could not make the photo. Please try again.'], ['無法開啟分享，請改用「儲存圖片」', 'シェアを開けません。「画像を保存」をお使いください', 'Sharing is unavailable. Use "Save Image" instead.'], ['沒有存到的話，請長按照片儲存', '保存できないときは写真を長押し', 'Not saved? Press and hold the photo.'],
  // 店面升級
  ['店面升級', '店の改装', 'Shop Upgrade'], ['理髮椅', '理髪椅子', 'Chair'], ['燈籠', '提灯', 'Lanterns'], ['招牌', '看板', 'Sign'], ['尚無加成', 'ボーナスなし', 'No bonus yet'], ['下一級', '次のレベル', 'Next'], ['已滿級', '最大レベル', 'Max level'], ['升級 {0} 金', '改装 {0}金', 'Upgrade {0} G'], ['客人搗亂間隔 +{0}%', 'イタズラの間隔 +{0}%', 'Trouble interval +{0}%'], ['關卡時間 +{0} 秒', 'ステージ時間 +{0}秒', 'Stage time +{0} sec'], ['關卡金幣 +{0}%', 'ステージ報酬 +{0}%', 'Stage gold +{0}%'],
  ['紅皮椅', '赤革の椅子', 'Red Leather'], ['藍緞椅', '青緞子の椅子', 'Blue Satin'], ['翡翠椅', '翡翠の椅子', 'Jade Chair'], ['黃金龍椅', '黄金の龍椅子', 'Golden Dragon Throne'], ['紙燈籠', '紙提灯', 'Paper Lanterns'], ['金邊燈籠', '金縁の提灯', 'Gold-Trim Lanterns'], ['四連燈籠', '四連提灯', 'Four Lanterns'], ['不夜城燈籠', '不夜城の提灯', 'Sleepless City'], ['素面暖簾', '無地の暖簾', 'Plain Curtain'], ['木製招牌', '木の看板', 'Wooden Sign'], ['黑漆金字招牌', '黒漆金文字の看板', 'Black & Gold Sign'], ['天下第一招牌', '天下一の看板', 'Best Under Heaven'],
  // 武將無雙
  ['青龍一閃', '青龍一閃', 'Dragon Sweep'], ['當陽怒吼', '当陽の怒号', 'Thunder Roar'], ['天下歸心', '天下帰心', 'All to Me'], ['獨眼狂斬', '独眼狂斬', 'One-Eyed Frenzy'], ['赤壁琴音', '赤壁の琴', 'Red Cliff Rhythm'], ['弓腰連射', '弓腰連射', 'Scissor Volley'],
  ['橫掃整排頭髮，還能拿一刀倍率', '髪を一列まとめて薙ぎ払う。一太刀倍率も付く', 'Sweeps whole rows of hair and earns slash multipliers'], ['震飛頭髮和炸彈，時間 +3 秒', '髪も爆弾も吹き飛ばす。時間 +3秒', 'Blows away hair and bombs. Time +3 sec'], ['把頭髮吸光，每撮多 1 金', '髪を吸い尽くし、1房ごとに +1金', 'Sucks up the hair, +1 G per tuft'], ['四面亂斬，並補回 1 點生命', '四方八方に乱れ斬り。ライフ1回復', 'Slashes everywhere and restores 1 life'], ['跟著圓圈點擊，越準剪越多', '輪に合わせてタップ。正確なほど多く斬る', 'Tap to the rhythm. Better timing cuts more'], ['剪刀連射，點哪裡就射哪裡', '鋏を連射。タップした所へ飛ぶ', 'Fires scissors. Tap to aim extra shots'],
  ['圓圈重疊時點擊！', '輪が重なったらタップ！', 'Tap when the circles meet!'], ['點頭髮，多射幾把剪刀！', '髪をタップして鋏を追加！', 'Tap the hair to fire more!'], ['喝啊!!', 'ガオオ!!', 'ROAR!!'], ['當', '当'], ['獨', '独'], ['歸', '帰'],
  // 髮型圖鑑
  ['髮型圖鑑', '髪型図鑑', 'Style Album'], ['已收集 {0}/{1}', '収集 {0}/{1}', 'Collected {0}/{1}'], ['未收集', '未収集', 'Not found'], ['剪出 {0} 次', '{0}回つくった', 'Made {0} times'], ['首次獎勵 {0} 金', '初回ボーナス {0}金', 'First-time bonus: {0} G'], ['新髮型! {0}', '新髪型! {0}', 'NEW STYLE! {0}'], ['新髮型', '新しい髪型', 'New styles'], ['{0} 款（+{1} 金）', '{0}種（+{1}金）', '{0} (+{1} G)'],
  ['照「{0}」訂單剪，一撮都不剪錯', '「{0}」の注文をミスなしで仕上げる', 'Finish a "{0}" order with no wrong cuts'], ['剪錯太多，被客人客訴', '切り間違えてクレームを受ける', 'Get a complaint for too many wrong cuts'], ['全部剃光時隨機出現', '「丸刈り」でランダムに出現', 'Random on "Shave all" orders'], ['全部剃光、沒有失誤時隨機出現。一刀剪 7 撮以上機率更高', '「丸刈り」をミスなしで仕上げるとランダムに出現。一太刀で7房以上斬ると確率アップ', 'Random on a flawless "Shave all". Cutting 7+ tufts in one slash raises the odds'],
  ['閃亮光頭', 'ピカピカ頭', 'Shiny Dome'], ['武士髮髻', 'ちょんまげ', 'Samurai Topknot'], ['愛心頭', 'ハート頭', 'Heart Head'], ['飯糰頭', 'おにぎり頭', 'Rice Ball'], ['右半邊頭', '右半分ヘア', 'Right Half'], ['左半邊頭', '左半分ヘア', 'Left Half'], ['只剩瀏海', '前髪だけ', 'Bangs Only'], ['頭頂一撮', 'てっぺんだけ', 'Top Tuft'], ['只剩鬍子', 'ヒゲだけ', 'Beard Only'], ['盆栽頭', '盆栽頭', 'Bonsai'], ['富士山頭', '富士山頭', 'Mt. Fuji'], ['鳥巢頭', '鳥の巣頭', "Bird's Nest"], ['章魚頭', 'タコ頭', 'Octopus'], ['蛋糕頭', 'ケーキ頭', 'Birthday Cake'], ['黃金螺旋', '黄金うずまき', 'Golden Swirl'], ['客訴頭', 'クレーム頭', 'Complaint Cut'],
  ['蘋果頭', 'リンゴ頭', 'Apple'], ['鳳梨頭', 'パイナップル頭', 'Pineapple'], ['仙人掌頭', 'サボテン頭', 'Cactus'], ['香菇頭', 'キノコ頭', 'Mushroom'], ['丸子串頭', '三色だんご頭', 'Dango Stick'], ['荷包蛋頭', '目玉焼き頭', 'Fried Egg'], ['西瓜皮', 'スイカ頭', 'Watermelon'], ['竹筍頭', 'タケノコ頭', 'Bamboo Shoot'], ['蠟燭頭', 'ロウソク頭', 'Candle'], ['路障頭', '三角コーン頭', 'Traffic Cone'], ['通樂吸盤頭', 'スッポン頭', 'Plunger'], ['燈泡頭', '電球頭', 'Light Bulb'],
  ['壽司頭', '寿司頭', 'Sushi'], ['拉麵頭', 'ラーメン頭', 'Ramen Bowl'], ['漢堡頭', 'ハンバーガー頭', 'Burger'], ['冰淇淋頭', 'アイス頭', 'Ice Cream'], ['火山頭', '火山頭', 'Volcano'], ['鯨魚頭', 'クジラ頭', 'Whale'], ['貓咪頭', 'ねこ頭', 'Sleepy Cat'], ['烏龜頭', 'カメ頭', 'Turtle'], ['雪人頭', '雪だるま頭', 'Snowman'], ['風車頭', '風車頭', 'Pinwheel'], ['聖誕樹頭', 'ツリー頭', 'Xmas Tree'], ['蝸牛頭', 'カタツムリ頭', 'Snail'], ['寶箱頭', '宝箱頭', 'Treasure Chest'],
  ['天守閣頭', '天守閣頭', 'Castle'], ['火箭頭', 'ロケット頭', 'Rocket'], ['飛碟頭', 'UFO頭', 'UFO'], ['王冠頭', '王冠頭', 'Royal Crown'], ['神龍頭', '神龍頭', 'Dragon'], ['赤兔馬頭', '赤兎馬頭', 'Red Hare'], ['彩虹頭', '虹頭', 'Rainbow'], ['孔雀頭', 'クジャク頭', 'Peacock'], ['赤壁戰船頭', '赤壁戦船頭', 'Red Cliffs Warship'],
  // 圖鑑第二批
  ['胡蘿蔔頭', 'ニンジン頭', 'Carrot Top'], ['香蕉頭', 'バナナ頭', 'Banana'], ['辣椒頭', 'トウガラシ頭', 'Chili Pepper'], ['玉米頭', 'トウモロコシ頭', 'Corn Cob'], ['布丁頭', 'プリン頭', 'Pudding'],
  ['甜甜圈頭', 'ドーナツ頭', 'Donut'], ['包子頭', '肉まん頭', 'Steamed Bun'], ['雲朵頭', '雲頭', 'Cloudy'], ['棒棒糖頭', 'ペロペロキャンディ頭', 'Lollipop'], ['刷子頭', 'たわし頭', 'Scrub Brush'],
  ['小鴨頭', 'アヒル頭', 'Rubber Duck'], ['向日葵頭', 'ヒマワリ頭', 'Sunflower'], ['衛生紙頭', 'トイレットペーパー頭', 'Toilet Roll'], ['書堆頭', '本の山頭', 'Book Stack'], ['鈴鐺頭', '鈴頭', 'Jingle Bell'],
  ['雨傘頭', '傘頭', 'Umbrella'], ['幸運草頭', '四つ葉頭', 'Lucky Clover'], ['戰鼓頭', '陣太鼓頭', 'War Drum'], ['火鍋頭', '火鍋頭', 'Hot Pot'], ['珍珠奶茶頭', 'タピオカ頭', 'Bubble Tea'],
  ['企鵝頭', 'ペンギン頭', 'Penguin'], ['兔子頭', 'ウサギ頭', 'Bunny'], ['小豬撲滿頭', 'ブタ貯金箱頭', 'Piggy Bank'], ['青蛙王子頭', 'カエル王子頭', 'Frog Prince'], ['刺蝟頭', 'ハリネズミ頭', 'Hedgehog'],
  ['貓頭鷹博士頭', 'フクロウ博士頭', 'Professor Owl'], ['螃蟹頭', 'カニ頭', 'Crab'], ['茶壺頭', '急須頭', 'Teapot'], ['大紅燈籠頭', '赤ちょうちん頭', 'Red Lantern'], ['燈塔頭', '灯台頭', 'Lighthouse'],
  ['火車頭', '機関車頭', 'Steam Train'], ['直升機頭', 'ヘリコプター頭', 'Helicopter'], ['機器人頭', 'ロボット頭', 'Robot'], ['禮物頭', 'プレゼント頭', 'Gift Box'], ['鬧鐘頭', '目覚まし時計頭', 'Alarm Clock'],
  ['草船借箭頭', '草船借箭頭', 'Borrowed Arrows'], ['蜂窩頭', 'ハチの巣頭', 'Beehive'], ['鋼琴頭', 'ピアノ頭', 'Grand Piano'], ['鳳凰頭', '鳳凰頭', 'Phoenix'], ['舞獅頭', '獅子舞頭', 'Lion Dance'],
  ['招財貓頭', '招き猫頭', 'Fortune Cat'], ['旋轉木馬頭', 'メリーゴーランド頭', 'Carousel'], ['摩天輪頭', '観覧車頭', 'Ferris Wheel'], ['土星頭', '土星頭', 'Saturn'], ['投石車頭', '投石機頭', 'Catapult'],
  ['蟠桃頭', '仙桃頭', 'Immortal Peach'], ['煙火頭', '花火頭', 'Fireworks'], ['獨角獸頭', 'ユニコーン頭', 'Unicorn'], ['傳國玉璽頭', '伝国の玉璽頭', 'Imperial Seal'], ['黃金剪刀頭', '黄金バサミ頭', 'Golden Scissors'],
  ['小心兔子！', 'ウサギに注意！', 'Watch out for rabbits!'], ['走路別滑倒！', 'すべらないでね！', "Careful, don't slip!"], ['我可是很辣的！', 'オレは辛口だぜ！', "I'm way too hot!"], ['加奶油還是烤醬？', 'バターにする？しょうゆ？', 'Butter or barbecue?'], ['別搖，會晃！', '揺らすとプルプル！', "Don't shake me, I wobble!"],
  ['中間是空的，跟我一樣！', '真ん中は空っぽ！', 'Empty in the middle, like me!'], ['剛出爐，小心燙！', 'できたて、熱いよ！', 'Fresh and hot!'], ['今天多雲，偶陣雨！', '今日はくもり時々雨！', 'Cloudy with a chance of rain!'], ['只能看，不能舔！', 'なめちゃダメ！', "Look, but don't lick!"], ['順便幫你刷地板！', 'ついでに床も磨くよ！', "I'll scrub the floor too!"],
  ['呱！該洗澡了！', 'クワッ！お風呂の時間！', 'Quack! Bath time!'], ['太陽在哪邊？', '太陽はどっち？', "Where's the sun?"], ['缺紙的時候找我！', '紙がない時は呼んで！', 'Out of paper? Call me!'], ['我滿腦子都是學問！', '頭の中は知識だらけ！', 'My head is full of wisdom!'], ['一點頭就叮噹響！', 'うなずくとチリン！', 'I jingle when I nod!'],
  ['下雨也不怕！', '雨でも平気！', "Rain can't touch me!"], ['今天會中大獎！', '今日は大当たり！', 'I feel lucky today!'], ['咚咚咚！全軍出擊！', 'ドンドン！全軍突撃！', 'Boom boom! Charge!'], ['肉可以下了！', 'お肉、入れていいよ！', 'Time to drop in the meat!'], ['半糖少冰，謝謝！', '甘さ半分、氷少なめで！', 'Half sugar, less ice!'],
  ['冷氣再開強一點！', '冷房もっと強くして！', 'Turn up the AC!'], ['蘿蔔是我的！', 'ニンジンはボクの！', 'That carrot is mine!'], ['投幣請從上面！', 'お金は上から入れて！', 'Coins go in the top!'], ['親一下就變王子！', 'キスで王子になるよ！', "One kiss and I'm a prince!"], ['抱我要小心！', '抱っこは慎重に！', 'Hug me carefully!'],
  ['熬夜讀書的成果！', '徹夜勉強の成果！', 'I studied all night!'], ['我只會橫著走！', '横にしか歩けない！', 'I only walk sideways!'], ['來，喝杯茶再走！', 'まあ、お茶でも一杯！', 'Stay for a cup of tea!'], ['半夜走路不怕黑！', '夜道もこわくない！', 'Never afraid of the dark!'], ['迷路的船往這邊！', '迷った船はこっち！', 'Lost ships, this way!'],
  ['嗚嗚～下一站，理髮店！', 'ポッポー！次は床屋！', 'Choo-choo! Next stop, the barber!'], ['風好大，抓緊了！', '風が強いぞ、つかまれ！', 'Windy! Hold on tight!'], ['髮型更新完成！', 'ヘアスタイル更新完了！', 'Hairstyle update complete!'], ['打開來看看啊！', '開けてみて！', 'Go on, open it!'], ['起床了！要遲到了！', '起きろ！遅刻だぞ！', "Wake up! You're late!"],
  ['多謝丞相送箭！', '丞相、矢をありがとう！', 'Thanks for the free arrows!'], ['別動，牠們會生氣！', '動かないで、怒るから！', "Don't move, they'll get mad!"], ['為您彈奏一曲！', '一曲いかが？', 'May I play you a tune?'], ['剪了還會再重生！', '切っても何度でも蘇る！', 'Cut me, and I rise again!'], ['恭喜發財，紅包拿來！', 'めでたい！お年玉ちょうだい！', 'Good fortune to all!'],
  ['客人快進來喵！', 'いらっしゃいませニャ！', 'Come on in, meow!'], ['轉得我頭好暈…', '目が回る～…', "I'm getting dizzy..."], ['從上面看得到長安！', 'てっぺんから長安が見える！', "You can see Chang'an from the top!"], ['我的腦袋大得像行星！', '頭のデカさは惑星級！', 'My head has its own rings!'], ['準備，發射！', '用意、発射！', 'Ready... launch!'],
  ['吃一口，多活三千年！', '一口で寿命が三千年！', 'One bite, 3,000 more years!'], ['砰！新年快樂！', 'ドーン！たまや～！', 'Boom! Happy New Year!'], ['你看得到我？運氣真好！', '見えるの？ラッキーだね！', 'You can see me? Lucky you!'], ['得到我，就得到天下！', 'これを持つ者が天下を取る！', 'Whoever holds me rules the land!'], ['天下第一的手藝！', '天下一の腕前！', 'The finest cut under heaven!'],
  ['一天一蘋果！', '一日一個で医者いらず！', 'An apple a day!'], ['旺來！生意興旺！', '商売繁盛！', 'Business is booming!'], ['別摸，會刺人！', '触るな、刺さるぞ！', "Don't touch, it's prickly!"], ['下雨天長出來的！', '雨の日に生えた！', 'It grew in the rain!'], ['三顆一串，不拆賣！', '三つで一串、バラ売り不可！', 'Three to a stick, no singles!'], ['太陽蛋，半熟！', '半熟でお願い！', 'Sunny side up!'], ['拍拍看，熟了嗎？', '叩いてみて、食べ頃？', 'Tap it. Is it ripe?'], ['明天又會長高！', '明日また伸びる！', "I'll be taller tomorrow!"], ['停電找我就對了！', '停電ならお任せ！', 'Power cut? Call me!'], ['頭頂施工中！', '頭上工事中！', 'Head under construction!'], ['拔不下來了…', '抜けなくなった…', "It's stuck..."], ['我想到好點子了！', 'ひらめいた！', "I've got an idea!"],
  ['鮭魚，今天很新鮮！', 'サーモン、今日は新鮮！', 'Fresh salmon today!'], ['別動，湯會灑出來！', '動くな、汁がこぼれる！', "Don't move, the soup!"], ['加大，不要酸黃瓜！', '大盛り、ピクルス抜き！', 'Large, no pickles!'], ['啊，掉下來了…', 'あっ、落ちた…', 'Oops, I dropped it...'], ['我快要爆發了！', 'もう噴火寸前！', "I'm about to blow!"], ['噴水！自備淋浴！', '潮吹き！シャワー付き！', 'Comes with a shower!'], ['噓，牠睡著了…', 'しーっ、寝てる…', "Shh, it's asleep..."], ['慢慢來，不要急！', 'ゆっくり行こう！', 'Slow and steady!'], ['拜託別開暖氣！', '暖房つけないで！', 'No heating, please!'], ['跑起來就會轉！', '走ると回るよ！', 'It spins when I run!'], ['禮物放我腳邊！', 'プレゼントは足元に！', 'Presents go at my feet!'], ['房子都帶來了！', '家ごと来ました！', 'I brought my house!'], ['不准偷看！', 'のぞくな！', 'No peeking!'],
  ['我就是一座城！', '俺が城だ！', 'I am the castle!'], ['三、二、一，發射！', '三、二、一、発射！', '3, 2, 1, liftoff!'], ['我們為和平而來！', '我々は平和のために来た！', 'We come in peace!'], ['還不快跪下！', '頭が高い！', 'Kneel before me!'], ['說出你的願望！', '願いを言え！', 'Make a wish!'], ['日行千里，駕！', '一日千里、ハイヤー！', 'A thousand miles a day!'], ['雨過天晴囉！', '雨のち晴れ！', 'Sunshine after rain!'], ['開屏給你看！', '羽を広げるよ！', 'Behold my feathers!'], ['東風來了，開船！', '東風だ、出航！', 'East wind! Set sail!'],
  ['亮到能當鏡子！', '鏡になるぜ！', 'You could use it as a mirror!'], ['在下，準備好了！', '拙者、準備万端！', 'I am ready for battle!'], ['戀愛的感覺～', '恋の予感～', "I'm in love~"], ['肚子餓了…', '腹減った…', 'Now I am hungry...'], ['左邊好涼快！', '左が涼しい！', 'My left side is breezy!'], ['右邊好涼快！', '右が涼しい！', 'My right side is breezy!'], ['正面看很完美！', '正面は完璧！', 'Perfect from the front!'], ['像不像鳳梨？', 'パイナップル？', 'Do I look like a pineapple?'], ['頭髮搬到下巴了！', '髪がアゴに引っ越した！', 'My hair moved to my chin!'], ['記得幫我澆水！', '水やり忘れずに！', "Don't forget to water me!"], ['山頂有積雪喔！', '山頂に雪あり！', 'Snow at the summit!'], ['有鳥住進來了！', '鳥が住み着いた！', 'A bird moved in!'], ['牠不肯下來…', '降りてくれない…', "It won't let go..."], ['今天我生日！', '今日は誕生日！', "It's my birthday!"], ['摸了會發財！', '触ると金運アップ！', 'Touch it for good luck!'], ['還我頭髮！', '髪を返せ！', 'Give my hair back!'],
  // 訂單
  ['全部剃光', '丸刈り', 'Shave all'], ['只剪左邊', '左だけ', 'Left only'], ['只剪右邊', '右だけ', 'Right only'], ['留瀏海', '前髪残し', 'Keep bangs'], ['留頭頂', '頭頂残し', 'Keep top'], ['留鬍子', 'ヒゲ残し', 'Keep beard'],
  ['全部剃光！', '全部剃って！', 'Shave it all!'], ['只剪左邊就好！', '左だけ切って！', 'Only the left side!'], ['只剪右邊就好！', '右だけ切って！', 'Only the right side!'], ['瀏海要留著喔！', '前髪は残して！', 'Keep my bangs!'], ['頭頂別動！', 'てっぺんは触るな！', 'Not the top!'], ['鬍子是我的命！', 'ヒゲは命！', 'My beard is my life!'],
  ['那撮要留啊！', 'そこは残して！', 'Not that bit!'], ['剪錯了啦！', '切るとこ違う！', 'Wrong hair!'], ['我的造型！', '俺の髪型が！', 'My style!'], ['夾著黃色髮夾的頭髮要留下！', '黄色いピンの髪は残そう！', 'Leave the hair with yellow clips!'], ['最強一刀', '最強の一太刀', 'Best slash'],
  // 客人台詞
  ['剪短一點就好…', '少しだけ短く…', 'Just a trim, please...'], ['拜託別剃光', '丸刈りは勘弁！', "Please don't shave it all"], ['第一次來這裡', '初めて来ました', 'First time here'], ['聽說你很快？', '仕事が速いって？', 'I hear you are fast?'], ['我媽叫我來的', '母ちゃんに言われて', 'My mom sent me'], ['打完仗順便剪', '戦の帰りに一丁', 'Quick cut after battle'],
  ['好髮型！', 'いい髪型！', 'Great hair!'], ['好舒服～', '気持ちいい～', 'Feels so good~'], ['神乎其技！', '神業だぜ！', 'Godlike skill!'], ['帥到想投降', 'イケてて降参！', 'So cool, I surrender'], ['謝謝大俠！', 'かたじけない！', 'Thank you, hero!'],
  ['那是我的臉！', 'それは顔だ！', "That's my face!"], ['痛痛痛痛！', '痛たたた！', 'Ow ow ow!'], ['你剪哪裡啊！', 'どこ切ってんだ！', 'Watch where you cut!'], ['我要客訴！', 'クレーム入れるぞ！', 'I want a refund!'], ['氣力再生！！', '気力再生！！', 'REGROW!!'], ['頭髮多得是！', '髪ならいくらでも！', 'Plenty more hair!'], ['就這點本事？', 'その程度か？', 'Is that all?'], ['還有一層！', 'まだ一層ある！', 'One more layer!'],
  // 模型鑑賞
  ['左右拖曳旋轉模型', '左右にドラッグして回転', 'Drag sideways to rotate'], ['待機', '待機', 'Idle'], ['揮剪', '斬撃', 'Slash'], ['歡呼', '歓喜', 'Cheer'], ['驚嚇', '驚き', 'Scared'],
  // 招牌單字 (英文版保留漢字)
  ['亂', '乱'], ['剪', '剪'], ['斬', '斬'], ['無', '無'], ['雙', '双'],
  // BOSS 剪後髮型 (bosses.js 的 title)
  ['黃巾半束髮', '黄巾ハーフアップ', 'Turban Half-Up'], ['俐落背頭', 'オールバック', 'Sharp Slick-Back'], ['金冠高馬尾', '金冠ポニーテール', 'Crowned Ponytail'], ['紳士油頭', '紳士の七三分け', 'Gentleman Part'], ['知性中分', '知的センター分け', 'Smart Center Part'], ['貴公子短髮', '貴公子ショート', 'Noble Short Cut'], ['清爽平頭', 'さっぱり短髪', 'Fresh Crew Cut'], ['蓬鬆韓系短髮', 'ふんわり韓国ヘア', 'Fluffy K-Style'], ['帥氣狼尾', 'イケてるウルフ', 'Cool Wolf Cut'], ['銀白層次短髮', '銀のレイヤー', 'Silver Layers'], ['帥氣飛機頭', 'イケてるリーゼント', 'Sharp Pompadour'], ['冷酷長直髮', 'クールな長髪', 'Cool Long Hair'],
  ['確認招募', '武将を招く', 'Confirm Recruit'], ['確認購買', '購入の確認', 'Confirm Purchase'], ['確認升級', '改装の確認', 'Confirm Upgrade'], ['價格', '価格', 'Price'], ['目前金幣', '所持金', 'Your gold'], ['招募後剩餘', '招いた後の残り', 'Gold left'], ['購買後剩餘', '購入後の残り', 'Gold left'], ['升級後剩餘', '改装後の残り', 'Gold left'], ['取消', 'やめる', 'Cancel'], ['確定招募', '招く', 'Recruit'], ['確定購買', '購入する', 'Buy'], ['確定升級', '改装する', 'Upgrade'],
];

const Lang = {
  i: 0, memo: new Map(), exact: new Map(), pats: [],
  tr(s) {
    if (!this.i || typeof s !== 'string' || !/[぀-ヿ一-鿿]/.test(s)) return s; const hit = this.memo.get(s); if (hit !== undefined) return hit;
    let r = s; const row = this.exact.get(s);
    if (row) r = row[this.i] ?? s; else {
      const p = this.pats.find(p => p.re.test(s));
      if (p) { const m = s.match(p.re), v = {}; p.keys.forEach((k, i) => v[k] = this.tr(m[i + 1])); r = p.row[this.i].replace(/\{(\d)\}/g, (_, k) => v[k]); }
      else if (s.includes('・')) r = s.split('・').map(x => this.tr(x)).join(this.i === 2 ? ' / ' : '・');
    }
    if (this.memo.size > 1500) this.memo.clear(); this.memo.set(s, r); return r;
  },
  /* 翻譯畫面上的 HTML 文字；記住中文原文，切換語言時才換得回來 */
  dom(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n = root;
    do {
      if (n.nodeType === 3) { if (n.parentElement && n.parentElement.closest('[data-raw]')) continue; const s = n._src ?? (n._src = n.nodeValue), t = s.trim(); if (t) { const v = s.replace(t, () => this.tr(t)); if (v !== n.nodeValue) n.nodeValue = v; } }
      else if (n.getAttribute && n.getAttribute('aria-label')) { const s = n._aria ?? (n._aria = n.getAttribute('aria-label')); n.setAttribute('aria-label', this.tr(s)); }
    } while ((n = w.nextNode()));
  },
  init() {
    STR.forEach(r => { if (!r[0].includes('{')) return this.exact.set(r[0], r); const keys = [], re = r[0].replace(/[.*+?^$()|[\]\\/]/g, '\\$&').replace(/\{(\d)\}/g, (_, k) => { keys.push(k); return '(.+?)'; }); this.pats.push({ re: new RegExp('^' + re + '$'), keys, row: r }); }); this.pats.sort((a, b) => b.row[0].length - a.row[0].length); // 較長、較明確的句型優先
    new MutationObserver(L => L.forEach(m => m.addedNodes.forEach(n => { if (n.isConnected) this.dom(n); }))).observe(document.getElementById('stage'), { childList: true, subtree: true });
    const o = Save.d.opt; if (!LANGS.some(l => l.id === o.lang)) { const u = (navigator.language || 'zh').toLowerCase(); o.lang = u.startsWith('zh') ? 'zh' : u.startsWith('ja') ? 'ja' : 'en'; } this.set(o.lang);
  },
  set(id) {
    this.i = Math.max(0, LANGS.findIndex(l => l.id === id)); this.memo.clear(); document.documentElement.lang = LANGS[this.i].html;
    if (this.i === 1 && !document.getElementById('jpfont')) { const l = document.createElement('link'); l.id = 'jpfont'; l.rel = 'stylesheet'; l.crossOrigin = 'anonymous'; l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;900&family=Noto+Serif+JP:wght@900&display=swap'; document.head.append(l); }
    UIFONT = (this.i === 1 ? '"Noto Serif JP",' : '') + '"Noto Serif TC","Noto Sans TC","Microsoft JhengHei",serif';
    document.title = this.tr(this.title || (this.title = document.title)); this.dom(document.getElementById('stage')); if (window.G3 && G3.r) G3.repaint(); dispatchEvent(new Event('langchange'));
  }
};

/* 畫布文字：換語言後若比原文長太多就縮小，避免超出版面 */
{ const text = Art.text, bubble = Art.bubble;
  Art.text = function (c, s, x, y, size, o = {}) {
    const v = Lang.i === 2 && s.length === 1 ? s : Lang.tr(s); if (v === s) return text.call(this, c, s, x, y, size, o);
    c.save(); c.font = fontOf(size); const a = c.measureText(s).width, b = c.measureText(v).width; c.restore(); const max = Math.min(a * 1.4, Math.max(a * 1.05, 390)); text.call(this, c, v, x, y, b > max ? size * max / b : size, o);
  };
  Art.bubble = function (c, s, x, y, o) { bubble.call(this, c, Lang.tr(s), x, y, o); };
}
