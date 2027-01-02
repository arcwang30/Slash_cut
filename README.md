# 亂剪無雙 — 可玩樣板

用瀏覽器開啟 `index.html` 即可遊玩（3D，需連網載入 three.js r128）。放上 https 網站後可安裝成手機 App（PWA），並支援離線遊玩。

## 操作
- 劃過頭髮：剪髮。劃到臉、下巴或抓癢的手會扣生命。
- 看右上角的訂單剪：夾著黃色髮夾的頭髮要留下。剪錯扣滿意度，扣光會客訴並少一條命（無雙、閃電期間不會剪錯）。
- 一刀剪越多撮倍率越高（3 撮起 ×1.5，最高 ×5）；急轉彎或超過 0.8 秒算新的一刀，劃空會中斷 COMBO。
- 剪完後左右橫劃：把客人推走（鍵盤 ← →）。BOSS 剪完會直接過關，不用推。
- 無雙值滿：按左下「無雙」（鍵盤空白鍵）。Esc 暫停。

## 檔案
| 檔案 | 內容 |
|---|---|
| `js/config.js` | 關卡、髮型訂單、武將、道具、商店、台詞、所有手感數值。調整企劃只改這裡 |
| `css/bronze.css` | 介面風格「青銅玉璽」：顏色、青銅框與軍寮、武將卡的排法，蓋在 `css/style.css` 的版面上。遊戲中的框在 `js/art.js` 的 `tile`、`ring`、`fret` |
| `js/art.js` | 2D 繪圖工具：文字、對話框、介面圖示、髮型的髮束配置 |
| `js/chars3d.js` | 3D 角色：骨架、IK、動作、貼圖。體格看 `BUILD`，動作看 `moves.js`，表情看 `FEEL` |
| `js/moves.js` | 15 位武將的待機、揮剪、歡呼、驚嚇，以及對話手勢；總覽圖用 `tools/moves-sheet.js` 畫，有沒有擋住臉用 `tools/face-check.js` 檢查 |
| `js/bake.js` | 把不會各自活動的零件合併成少數網格，降低手機的繪製負擔與發熱 |
| `js/chars-more.js` | 九位新武將的髮型、工具、裙裝與配件。新增武將先看這裡 |
| `js/ads.js` | 看廣告復活、看廣告多拿金幣。目前是測試廣告，正式廣告接在 `Ads.provider` |
| `js/finals2.js` | 爆笑造型第二批 (fin 45～94)，總覽圖用 `tools/style-sheet.js` 畫 |
| `js/finals.js` | 剪完後的爆笑造型 (3D)。新增圖鑑髮型看這裡和 `config.js` 的 `STYLES` |
| `js/scene3d.js` | 3D 場景、鏡頭、命中判定、模型鑑賞、畫面更新 |
| `js/game.js` | 核心玩法、輸入、士兵搗亂、BOSS、HUD |
| `js/boss.js` | BOSS 專屬招式：張角落雷、呂布揮戟、司馬懿分身。數值看 `config.js` 的 `SKILL` |
| `js/boss2.js` | 第 14～20 關 BOSS 招式：雙戟連揮、水淹、火燒連營、七擒七剪、華麗閃身、看破、幻術。數值同樣在 `SKILL` |
| `js/boss3.js` | 第 21～50 關 BOSS 招式：白馬、虎爪、共舞、箭、隱形、連環、符咒、毒霧、飛刀、藤甲、回春、落石、寒冰、桃園結義，以及組合招式 (`boss.mix`) |
| `js/bosses2.js` | 第 21～50 關 30 位 BOSS 的剪前剪後造型 |
| `js/story2.js`、`story2-ja.js`、`story2-en.js` | 第 21～50 關劇情 (中日英，三份順序相同) |
| `js/musou.js` | 十五位武將的專屬無雙。招式看武將的 `mu`，數值看 `MUSOU` |
| `js/texture.js` | 髮質（捲髮、油頭、鋼絲頭「敲 3 下變軟再剪」）與「最後一刀」。數值看 `TEXTURES`、`LAST` |
| `js/album.js` | 爆笑髮型圖鑑與抽選。髮型看 `STYLES`，機率、獎勵、每關上限看 `STYLE_RULE`，分五章開放 |
| `js/pranks.js` | 客人搗亂的動作與判定。登場關卡、秒數看 `PRANKS`，每關的組合看 `STAGE_MIX`；時限用 `tools/stage-bot.js` 估算 |
| `js/navbar.js` | 底部導覽列（商店、武將、軍寮、圖鑑、成就），下一層頁面的中間那格改成「返回」 |
| `js/facility.js` | 店面佈置（房間、理髮椅、燈籠、招牌），只改外觀、單獨購買。款式與價格看 `FACILITY` |
| `js/rooms.js` | 五種房間的 3D 造型。總覽圖用 `tools/room-studio.js` 產生 |
| `js/decor.js` | 裝飾道具（工具外觀、刀光飛髮、圍布椅子）。清單與價格看 `DECOR`，只改外觀 |
| `js/wardrobe.js` | 武將配件與服裝（只改外觀，15 位都能穿） |
| `js/honor.js` | 稱號（成就條件看 `TITLES`）與照片相框（`FRAMES`） |
| `js/achieve.js` | 145 個成就（條件、獎金與三語名稱在 `ACH_SRC`）、計數與領獎頁 |
| `js/photo.js` | 剪完拍照分享：記錄剪髮前後、產生對比圖、分享與儲存 |
| `js/music.js`、`tools/music-studio.*` | 配樂播放；曲譜、合成與輸出工具（音檔在 `assets/music/`） |
| `js/opening.js` | 開場流程：團隊 LOGO、點擊開始、青銅大門、標題圍布轉場 |
| `js/crawl.js` | 開場星空跑字「髮油之亂」：三語故事、捲動速度、最後一句的時間點 |
| `js/movie.js` | 10 秒開場動畫「六將集結」：鏡頭、招牌動作、姓名大字、音效時間點 |
| `tools/gpu-probe.js`、`tools/finish-probe.js` | 顯示記憶體量測、過關流程壓力測試（絕招中或無雙中打倒 BOSS、顯示記憶體被收走） |
| `tools/stage-studio.js` | 關卡選擇的底紋與戰役縮圖（設計用，不隨遊戲載入）。第 1～20 關輸出成 `assets/stages.webp`，第 21～50 關用 `Stg.scenes2()` 輸出成 `assets/stages2.webp` |
| `tools/boss-30.js`、`boss-30-looks.js` | 第 21～50 關 BOSS 的剪前剪後樣板（不隨遊戲載入） |
| `tools/chapter-studio.js` | 章節選擇的三組設計樣板（不隨遊戲載入） |
| `tools/face-studio.js` | 產生 15 位武將的預設頭像 `assets/face-*.webp`（改了武將造型後要重新產生） |
| `tools/logo-names.html` | 日文「散髪無双」與英文名稱的 LOGO 樣板；`Logo.game()` 產生三種語言的 `assets/logo-*.webp` |
| `tools/mem-probe.js` | 量測貼圖、畫布與模型佔用的記憶體，並自動連續遊玩（開發用） |
| `tools/title-studio.js` | 標題轉場的分鏡樣板（不隨遊戲載入） |
| `tools/boss-more.js` | 第 13～20 關新 BOSS 的造型樣板（不隨遊戲載入） |
| `tools/transition-studio.js` | 開始畫面銜接演出的分鏡工具（設計用，不隨遊戲載入） |
| `tools/logo-studio.*`、`design/` | 標題 LOGO 設計工具與三款提案圖 |
| `js/story.js` | 劇情台詞：每位武將的對話、特別對話、過關感想（中文，第 1～20 關；表情與說話順序也看這裡） |
| `js/story-ja.js`、`js/story-en.js` | 劇情的日文與英文，結構同 `story.js`，改台詞時三份要一起改 |
| `js/drama.js` | 店內 3D 小劇場：鏡頭、對話框、略過與重看 |
| `js/feel.js` | 依台詞內容決定對話表情；總覽圖用 `tools/talk-sheet.js` 畫 |
| `js/taunt.js` | 輸給 BOSS 時的調侃與武將回嘴（中日英） |
| `js/chapter.js` | 五個章節：章節選擇、章節內 10 關、新章開放與章節故事（中日英）。圖檔由 `tools/chapter-studio.js` 的 `Chap.sheets()` 輸出成 `assets/chap-*.webp` |
| `js/tutorial.js` | 新手教學：六課內容、過關條件與說明頁。獎勵在 `config.js` 的 `TUTORIAL` |
| `js/bosses.js` | 第 1～20 關 BOSS 的專屬造型：五官、臉型、剪前亂髮與剪後髮型。改造型看 `BOSS_LOOK` |
| `js/entrance.js` | BOSS 登場「三聲戰鼓」：熄燈鼓聲、黑影紅眼、落雷現身、絕招預告、「開剪！」宣告 |
| `js/glint.js` | 停手 3 秒沒剪到時，剩下的頭髮輕閃一次白光（剩最後一撮也會閃） |
| `js/pushcue.js` | 剪完後的提示「客人殘影」：合格印章、星星，客人左右晃、殘影與推的手勢 |
| `js/blaze.js` | 無雙滿值「烈火燎原」：按鈕與無雙條燒起來。樣式樣板在 `tools/cue-studio.js`，提示手勢樣板在 `tools/hand-studio.js`，暫停圖示樣板在 `tools/pause-studio.js` |
| `js/ui.js` | 選單流程與本機存檔 |
| `js/audio.js` | 合成音效與配樂 |
| `js/voice.js` | 武將喊聲（男／女）。音色看 `VOICES`，台詞看 `SHOUTS`，換真人配音填 `VOICE_FILES` |
| `js/lang.js` | 中、日、英文字表。新增文字時加一列 [中文, 日文, 英文] |
| `js/options.js` | 設定（語言、音量、畫質／效能、省電）與 CREDIT 名單 |
| `js/wound.js` | 失誤紅光：扣生命時畫面泛紅，砍傷客人時多一道紅色刀痕 |
| `js/shears.js` | 開場的「雙龍金剪」 |
| `js/confirm.js` | 購買確認視窗：招募、道具、裝飾、店面佈置都先確認再扣金幣 |
| `js/portrait.js` | 手機固定直式：鎖定方向，橫放時暫停並提示轉直 |
| `js/pwa.js`、`sw.js`、`manifest.webmanifest` | 安裝按鈕、離線快取、App 名稱與圖示設定 |

## 簡報項目對照
- 已做：剪／推操作、10 項 UI、COMBO 與無雙、十種搗亂行為、三種髮質、最後一刀、五種外來道具、BOSS、三國十五武將、50 關劇情、2 種挑戰（暫時隱藏入口）、110 個成就、商店、道具攜帶、每日回饋、本機排行、結算。
- 未做：IAP 儲值、線上排行、理髮券、好友社群、玩家對戰、國家勢力版圖（皆需伺服器或平台串接）；關卡以清單代替三國地圖。

## 上線與安裝（GitHub Pages）
1. GitHub 儲存庫 → Settings → Pages → Source 選「Deploy from a branch」→ `main`、`/ (root)` → Save。
2. 幾分鐘後開啟 https://arcwang30.github.io/Slash_cut/ 。
3. Android／電腦 Chrome、Edge：到主選單 → 設定，按「安裝 App」。iPhone：用 Safari 開啟 → 分享 → 加入主畫面。

更新時照常 push 即可，玩家下次連網開啟就是新版。新增程式檔時，要加進 `sw.js` 的 `FILES`，離線才讀得到。

`index3d.html` 只是舊網址的轉址頁。2D 版已移除，最後一版在 git 的 `20367cd`。
