/* 挑戰 BOSS 失敗時的調侃對話：BOSS → 武將回嘴 → BOSS 收尾 (播放在 drama.js 的 Drama.taunt)。
   每位 BOSS 三行 = 中、日、英；每行三句 = 時間到時說的 | 失誤太多時說的 | 最後一句。順序就是關卡順序。開頭的表情符號見 story.js，翻譯不必寫。
   RETORT 是武將的回嘴，每人兩句，隨機挑一句。 */
const TAUNT = `
^時間到！照這個速度，蒼天都剪完了，你還沒剪完！|!你是剪頭髮，還是在替我開光？我的頭又不是木魚！|^要不要來一瓶髮油壓壓驚？算你八折！
時間切れ！蒼天が先に散髪を終えちまうぞ！|髪を切ってるのか？わしの頭は木魚じゃないぞ！|ヘアオイルで落ち着くか？二割引きにしてやろう！
Time's up! The Blue Sky got its haircut before I did!|Are you cutting hair or knocking? My head is not a drum!|Need some hair oil to calm down? 20% off!
^我等到刺都軟了！你是來剪頭髮，還是來守關的？|^哈哈！手被刺到了吧？上一個師傅也是這樣哭著回家的！|^汜水關不好過，我的瀏海更不好過！
待ちすぎてトゲが柔らかくなったぞ！お前も関所の番人か？|ハハハ！刺さっただろ？前の床屋も泣いて帰ったぞ！|汜水関も手強いが、俺の前髪はもっと手強い！
I waited so long my spikes went soft! Are you guarding the gate too?|Haha! Got pricked? The last barber went home crying too!|Sishui Gate is tough. My bangs are tougher!
^天下無雙的是我，天下無「速」的是你！|!你這一刀一刀，剪得比我義父還多！咦，這句怪怪的？|^回去練練吧！赤兔馬都看得打呵欠了！
天下無双は俺だ！お前は天下無「速」だな！|お前の刃は、俺の義父より手数が多いぞ！……ん？何か変だな。|出直してこい！赤兎馬があくびしてるぞ！
I am peerless. You are speedless!|You've stabbed me more than I've stabbed my stepdads! Wait, that sounds bad.|Go practice! Even Red Hare is yawning!
!朕等了這麼久，蜂蜜水都喝完三壺了！|!大膽！你剪到龍耳了！朕要扣你三年的薪水！|朕寬宏大量，准你回去哭。記得關門，有風。
朕は待ちくたびれて、蜂蜜水を三壺も飲んだぞ！|無礼者！龍の耳を切りおって！給料三年分カットじゃ！|朕は心が広い。帰って泣くことを許す。戸は閉めて行け、寒い。
We waited so long we drank three jars of honey water!|How dare you! That was the dragon ear! Three years' pay, gone!|We are merciful. You may go home and cry. Shut the door, it's drafty.
^我早就算到了。你還差一百零八刀，和一點點腦袋。|你每一刀都在我的預料中。除了戳到鼻孔那一刀。|^想贏我？先寫一份三千字的檢討報告來。
計算済みだ。あと百八回と、少しばかりの頭が足りん。|全て読み通りだ。鼻の穴に刺さった一回を除いてな。|勝ちたければ、反省文三千字を提出しろ。
As I calculated. You were 108 cuts and one brain short.|I predicted every cut. Except the one up my nostril.|Want to beat me? Submit a 3,000-word reflection first.
^我袁家四世三公，等人剪頭髮，倒是第一次等這麼久！|!你砍的是我的頭，不是烏巢的糧倉！|^沒關係，我家還有一萬種髮型，你一種都剪不出來！
四代続く名門袁家でも、こんなに待たされたのは初めてだ！|わしの頭だぞ！烏巣の兵糧庫じゃない！|髪型なら一万種類ある。お前にはどれも無理だがな！
Four generations of nobles, and none ever waited this long for a haircut!|That's my head, not the Wuchao granary!|Our family owns ten thousand hairstyles. You can't do any of them!
^八門金鎖陣，你在第一道門就迷路了！|^嘿嘿，我的頭髮是銅牆鐵壁！你的剪刀，是豆腐做的吧？|^出口在那邊。不對，那是廁所。
八門金鎖の陣、一つ目の門で迷子か！|へへ、俺の髪は鉄壁だ！お前のハサミは豆腐製か？|出口はあっちだ。違う、それは便所だ。
My Eight Gates Formation, and you got lost at gate one!|Hehe! My hair is a fortress! Are your scissors made of tofu?|The exit's that way. No, that's the toilet.
^青釭劍借你好了！雖然……我好像把它弄丟了。|?好痛！我才剛到職第一天耶！這算職災嗎？|^沒關係啦，我也常常失敗！我們可以當朋友！
青釭の剣、貸そうか？……あれ、失くしたかも。|痛っ！まだ初日なのに！これって労災ですか？|大丈夫、僕もよく失敗します！友達になりましょう！
Want to borrow the Qinggang Sword? Oh. I think I lost it.|Ow! It's my first day! Is this a workplace injury?|It's okay, I fail a lot too! Let's be friends!
^退潮了都沒剪完！下次，請先看潮汐表！|^旱鴨子拿剪刀，戳來戳去像在釣魚！|^要救生圈嗎？租金，一個時辰五十金。
潮が引いても終わらんとは！次は潮見表を見て来い！|カナヅチがハサミを持つと、まるで魚釣りだな！|浮き輪はいるか？一時間五十金だ。
The tide went out and you still weren't done! Check the tide table next time!|A landlubber with scissors! Looks more like fishing!|Need a life ring? Fifty gold an hour.
!太慢了！我的馬都自己跑完一圈，還洗了澡！|!你！戳到我的帥臉了！這張臉，是要上封面的！|^輸給錦馬超不丟臉。丟臉的是，你剛才還喊了一聲「看我的」！
遅い！俺の馬は一周走って、風呂まで入ったぞ！|おい！この顔は表紙を飾る顔だぞ！|錦馬超に負けるのは恥じゃない。「見てろ！」と叫んだのが恥だ！
Too slow! My horse ran a lap and took a bath!|Hey! Watch the face! It goes on magazine covers!|Losing to Ma Chao is no shame. Yelling "watch this!" first was.
^我射十箭的時間，你才剪一撮！真是「慢」步雲端啊！|^我瞇著眼，都比你看得準！|^下次來之前，先去看眼科。報我的名字，打九折！
俺が矢を十本射る間に、ひと房か！のんびり屋だな！|目を細めた俺の方が、よっぽど狙いが正確だぞ！|次は眼科に寄ってから来い。俺の名前で一割引きだ！
I shot ten arrows while you cut one tuft!|I'm squinting, and my aim is still better than yours!|See an eye doctor first. Say my name for 10% off!
^呵呵。論拖延，我可是專家。你居然比我還會拖！|呵呵呵……你每失誤一次，我就忍住不笑一次。忍得好辛苦啊。|^別灰心。等我死了，你就贏了。再等個幾十年吧。
ふふ。引き延ばしは我が十八番。お前はその上を行くとはな！|ふふふ……失敗のたびに笑いをこらえた。実につらい。|気を落とすな。わしが死ねばお前の勝ちだ。あと数十年待て。
Heh. Stalling is my specialty. You out-stalled me!|Heheheh... I held back a laugh at every slip. It was exhausting.|Cheer up. You win when I die. Just a few more decades.
!咱家等到肚子餓，已經吃掉三隻豬了！|!痛！咱家這身肉，可是花大錢養的！|^留下來吃飯吧！你這手藝，切菜應該還行！
待ってる間に腹が減って、豚を三頭も食ったぞ！|痛い！この肉は大金をかけて育てたんだぞ！|飯でも食っていけ！その腕でも野菜なら切れるだろ！
I got so hungry waiting, I ate three pigs!|Ouch! Do you know how expensive this belly was?|Stay for dinner! You can probably chop vegetables!
!俺舉著雙戟等你，手都酸了！|^你打架不行，剪頭髮也不行。你到底會什麼？|^要不要俺教你？先從拿剪刀開始！另一頭啦！
双戟を構えて待ってたら、腕がつったぞ！|戦いもダメ、散髪もダメ。一体何ができるんだ？|俺が教えてやる！まずはハサミの持ち方からだ！逆だ、逆！
I held my halberds up waiting. My arms are killing me!|Can't fight, can't cut hair. What can you do?|Let me teach you! Start by holding the scissors! Other end!
我連棺材都準備好了。結果，你比棺材還安靜。|你剪得我差點用上那口棺材。|棺材借你躺一下吧。很舒服，還有枕頭。
棺桶まで用意したのに、お前は棺桶より静かだったな。|危うく、あの棺桶を使うところだった。|少し横になっていくか？寝心地はいい。枕付きだ。
I even brought my coffin. You were quieter than it was.|I nearly needed that coffin.|Want to lie down in it? It's cozy. Comes with a pillow.
?對、對不起！是我的頭髮太難剪了！……可是你也真的好慢。|?好燙！啊，是我自己放的火。但剛才那一刀，是你的錯！|^別難過！書上說，失敗是成功之母。你的媽媽好多喔！
す、すみません！僕の髪が難しくて！……でも本当に遅いです。|熱っ！あ、これは自分の火でした。でもさっきのは、あなたのせいです！|元気出して！「失敗は成功の母」って本に。お母さん、たくさんいますね！
S-sorry! My hair is hard to cut! ...But you really are slow.|Hot! Oh, that fire was mine. But that last poke was all you!|Cheer up! Failure is the mother of success. You have so many moms!
^一次！你還有六次機會！俺可是被放過七次的！|^哈哈哈！戳得好！俺家大象踩得都比你準！|!不服吧？不服就再來！這個感覺，俺最懂！
一回目！まだ六回あるぞ！俺様は七回も逃がしてもらった！|ガハハ！うちの象の方が、まだ狙いが正確だ！|悔しいだろ？悔しいなら、また来い！その気持ち、よーく分かる！
That's one! You get six more! I got let go seven times!|Hahaha! My elephant steps more accurately than that!|Not satisfied? Then come back! Trust me, I know the feeling!
^啊……連失敗的姿勢，都不夠優美。零分。|!我的臉！我完美的臉！你知道它有多少粉絲嗎！|^看著我，學著點。輸，也要輸得像一隻天鵝。
ああ……負ける姿まで美しくない。零点です。|私の顔が！この完璧な顔に、何人のファンがいると思うのです！|私を見て学びなさい。負ける時も、白鳥のように。
Ah... even your losing pose lacks grace. Zero points.|My face! My perfect face! Do you know how many fans it has?|Watch and learn. Even in defeat, be a swan.
時間到了。丞相教過我：準時，是美德。你沒有。|這一題你錯了很多次。我幫你記在筆記本裡了。第八十七頁。|^回家功課：剪一百顆西瓜。明天早上交。
時間です。丞相の教えでは、時間厳守は美徳。あなたにはない。|間違いが多いですね。ノートに書きました。八十七ページです。|宿題です。スイカを百個切って、明日の朝までに提出。
Time. The Chancellor taught me punctuality is a virtue. You lack it.|So many mistakes. I wrote them down. Page eighty-seven.|Homework: give one hundred melons a haircut. Due tomorrow.
^我活了三百年，這是最長的一次剪髮。|^你砍中的是我。真的我。……沒騙你，這次真的很痛。|^要看魔術嗎？我能把你的自信變不見。啊，已經不見了。
三百年生きてきたが、一番長い散髪だったのう。|今のは本物のわしじゃ。……嘘じゃない、本当に痛い。|手品を見るか？お前の自信を消してやろう。おや、もう無いな。
In three hundred years, that was my longest haircut.|You hit me. The real me. ...No trick, that truly hurt.|Want to see magic? I'll make your confidence vanish. Oh, it's already gone.
!慢吞吞的！我顏良衝鋒，從來不用熱身！你光熱身就超時了！|!喂！我可是第一猛將，不是第一箭靶！|^免費券我先收回來。等你練好了，我再考慮「免費」讓你剪！
のろい！お前は準備運動だけで時間切れだぞ！|おい！俺は一番の猛将だ、一番の的じゃない！|無料券は返してもらう。腕を上げたら「無料」で切らせてやる！
So slow! You ran out of time just warming up!|Hey! I'm the number one warrior, not the number one target!|I'm taking my free coupon back. Practice, and I may let you cut me "free"!
!你看！就是因為你太慢，大家才會叫我「很醜」！|!痛死了！我本來就叫文醜，你還真的想讓我醜？|^不過看你這表情……今天，你比我醜！太好了！
ほら！お前が遅いから「ブ醜」なんて呼ばれるんだ！|痛い！名前が文醜だからって、本当に醜くする気か！|でもその顔……今日はお前の方がひどい！やった！
See? You're so slow, they'll keep calling me ugly!|Ow! My name is Ugly, that wasn't a request!|But look at your face... Today, you're uglier! Yes!
^我的白馬已經回家了。牠說，等不下去了。|!我的白袍！上面有紅點了！這很難洗，你知道嗎！|^下次預約請早。我的馬，排在你前面。
白馬は先に帰った。もう待てないそうだ。|私の白い衣に赤い点が！洗うのが大変なんだぞ！|次は早めに予約しろ。私の馬が、お前より先だ。
My white horse went home. It said it couldn't wait.|My white robe! Red spots! Do you know how hard that is to wash?|Book early next time. My horse is ahead of you in line.
!吼！老虎都睡了三覺了，你還在剪同一撮！|!你敢拔虎鬚？好大的膽子！……可惜技術很小。|^江東規矩：輸的人，要學貓叫。來，喵一聲！
ガオー！虎が三回寝ても、まだ同じ房か！|虎のひげを抜くとは、度胸は大きい！……腕は小さいがな。|江東の掟だ。負けた者は猫の真似をする。ほら、ニャーと言え！
Roar! A tiger could nap three times and you'd still be on that tuft!|Pulling a tiger's whiskers? Huge courage! ...Tiny skill.|House rule: losers must meow. Go on, one meow!
音樂都停了，師傅還在找拍子呢。|^好特別的舞步。一步、一步，都踩在我頭上。|^別難過。董卓跳得比你還糟，只是沒人敢告訴他。
曲が終わりましたのに、まだ拍子をお探しですの？|変わったステップですこと。一歩一歩、私の頭の上で。|お気になさらず。董卓様はもっと下手でした。誰も言えなかっただけ。
The music stopped, and you're still looking for the beat.|What unusual dance steps. All of them on my head.|Don't be sad. Dong Zhuo danced worse. Nobody dared tell him.
!大丈夫做事要快！我送信都能來回三趟了！|!好痛！就算我信用好，也不能拿我的頭當信封拆啊！|^這封信給你。裡面寫著：「下次加油」。郵資到付！
男なら速くやれ！手紙を三往復届けられるぞ！|痛い！俺の頭は封筒じゃない、開けるな！|お前に手紙だ。「次は頑張れ」。着払いな！
A real man works fast! I could've delivered three letters!|Ouch! My head is not an envelope! Stop opening it!|A letter for you. It says "Better luck next time." Cash on delivery!
時間到。遲到一秒，罰站一天。你，要站到明年。|軍規第七條：不得砍傷客人。你一個人，違反了一整本。|^念你初犯，抄軍規一百遍。字要工整。
時間だ。一秒の遅れは一日立たされる。お前は来年までだ。|軍規第七条、客を斬るな。お前一人で一冊分違反した。|初犯につき、軍規の書き取り百回で許す。字は丁寧に。
Time. One second late is one day standing. You'll stand till next year.|Rule seven: do not stab customers. You broke the whole book.|First offense. Copy the rules one hundred times. Neatly.
^抓不到吧！我還中途停下來，喝了一杯茶呢！|^唉呀！好不容易打到我，居然是打到臉！|^要簽名嗎？寫「給手很慢的你」，可以吧？
捕まらないだろ！途中でお茶まで飲んだぞ！|あーあ！やっと当たったと思ったら、顔かよ！|サインいる？「手の遅い君へ」でいい？
Can't catch me! I even stopped for tea!|Oh no! You finally hit me, and it's the face!|Want an autograph? "To someone with slow hands," okay?
……等很久。坐到，腳麻了。|……第十三道疤。這道，不是為了主公。是為了你。|……沒關係。再練。我，坐著等。反正腳麻，站不起來。
……長かった。足が、しびれた。|……十三本目の傷。これは殿のためではない。お前のせいだ。|……いい。練習しろ。待ってる。しびれて、立てんしな。
...Long wait. My legs are asleep.|...Scar number thirteen. Not for my lord. Because of you.|...It's fine. Practice. I'll wait. Can't stand up anyway.
噓……你不用躲。你的技術，早就隱形了。|你剪的是空氣。空氣說，它也很痛。|^士別三日，刮目相看。你三日後再來，我先把眼睛閉起來。
しっ……隠れなくていい。君の腕は、もう透明だ。|君が切ったのは空気だよ。空気も痛いってさ。|三日会わざれば刮目して見よ。三日後においで。目は閉じておく。
Shh... No need to hide. Your skill is already invisible.|You were cutting air. The air says it hurts too.|Come back in three days and I'll see you in a new light. Eyes closed.
!年輕人！老夫七十歲，手都比你快！|!你是剪鬍子，還是拔鬍子？老夫的眼淚都飆出來了！|^回去吃飽一點！老夫一餐十碗飯，你幾碗？
若いの！七十のわしの方が、手が速いぞ！|ひげを切るのか抜くのか！涙が飛び出たわ！|もっと飯を食え！わしは一食十杯だ。お前は何杯だ？
Youngster! I'm seventy and my hands are faster!|Are you trimming or plucking? I'm in tears!|Go eat more! I have ten bowls a meal. How many do you have?
呵，我還沒解釋完我的計謀，時間就到了。算你幸運。|你剪成這樣……我忽然覺得，我其實長得不錯。|^連環計第三十六環：把客人笑死。你，學會了。
ふっ、策の説明が終わる前に時間切れか。運がいいな。|その出来栄えを見ると……私の顔も悪くない気がしてきた。|連環の計、三十六番目「客を笑い死にさせる」。お前はもう会得した。
Heh. Time ran out before I finished explaining my scheme. Lucky you.|Seeing your work... I suddenly feel rather handsome.|Link thirty-six of my chain: make the customer die laughing. Mastered.
到此為止。本關，不放行遲到的人。|破綻。破綻。又一個破綻。你是用破綻做的嗎？|我發過誓不低頭。但剛才，差點笑到低頭。
そこまでだ。遅刻者は、この関を通さん。|隙だ。隙。また隙だ。お前は隙でできているのか？|頭は下げぬと誓った。だが今、笑って下げかけた。
Stop there. This gate does not admit latecomers.|An opening. Another. And another. Are you made of openings?|I swore never to bow my head. I almost did just now, laughing.
時辰已到！本教有「加速符」，一張五斗米，要嗎？|!你沖煞到了！剪得這麼歪，一定要貼符！|^來，這張符貼額頭。上面寫：「請勿模仿」。
時間じゃ！「加速の札」一枚、米五斗でどうじゃ？|これは祟りじゃ！こんなに曲がるとは、札を貼らねば！|ほれ、額に貼れ。「真似しないでください」と書いてある。
Time's up! Our speed charm is only five pecks of rice. Want one?|You must be cursed! Nobody cuts this crooked without a demon!|Here, wear this charm on your forehead. It says "Do not try this at home."
?嗚嗚……好久喔……我哭到手帕都用完了！|?嗚哇～！好痛！我要跟我爸爸說！|?不過……你也想哭對不對？來，手帕借你。……有點濕。
うう……長いよ……ハンカチが全部なくなった！|うわーん！痛い！パパに言いつける！|でも……君も泣きたいでしょ？はい、ハンカチ。……ちょっと湿ってる。
Waah... It took forever... I'm out of handkerchiefs!|Waaah! It hurts! I'm telling my dad!|But... you want to cry too, right? Here, use mine. ...It's a bit wet.
呵。你以為時間還很多？那個時鐘，是我撥慢的。|你猜，剛才是你失手，還是我讓你失手？……是你失手。|^輸給我的人很多。你不是第一個，但你是最好笑的。
ふっ。時間があると思ったか？時計は私が遅らせておいた。|今のは失敗か、それとも私の罠か？……お前の失敗だ。|私に負けた者は多い。お前は最初ではないが、一番面白い。
Heh. You thought you had time? I set that clock back.|Was that your mistake, or my trap? ...It was your mistake.|Many have lost to me. You're not the first. You are the funniest.
^沒關係沒關係！慢慢來！……其實，我下午還有會要開。|^不痛不痛！你別在意！……那個，可以借我一塊布擋一下嗎？|^我不會笑你的！我的分身們會。你聽，他們在後面笑。
いいんですよ、ごゆっくり！……実は午後、会議がありまして。|痛くない、痛くない！……あの、布を一枚貸していただけます？|私は笑いませんよ！分身たちは笑いますが。ほら、後ろで。
No problem, take your time! ...Actually, I have a meeting this afternoon.|Doesn't hurt! Don't worry! ...Um, could I borrow a bandage?|I won't laugh at you! My clones will. Listen, they're behind you.
!太慢了！老夫的苦肉計，不是「苦等計」！|^好！打得好！再用力一點！……咦，你不是故意的？|^不要哭！老夫被打了五十軍棍，才學會微笑！
遅い！苦肉の計であって「苦待ちの計」ではないわ！|いいぞ！もっと強く！……ん？わざとじゃないのか？|泣くな！わしは五十回打たれて、笑うことを覚えたぞ！
Too slow! My ruse is to suffer a beating, not to suffer waiting!|Good hit! Harder! ...Wait, you didn't mean to?|Don't cry! It took me fifty lashes to learn to smile!
!八年我都等了，結果你比仇人還難等！|!很好！我的仇人名單，現在多一個你！|^寫好了。馬超第一名，你第二名。……恭喜喔。
八年待った私でも、お前は仇より待たせる！|結構！仇の名簿に、お前を追加した！|書いたわ。一位が馬超、二位がお前。……おめでとう。
I waited eight years for revenge, and you still took longer!|Very well! You're on my revenge list now!|Written down. Ma Chao is first. You're second. ...Congratulations.
^哈哈！火都燒完了，你連一撮都沒剪好！|!你砍到我了！飛刀還知道要飛回來道歉呢！|^來我家吃燒烤吧！我老公輸七次，很會安慰人！
ハハハ！火が燃え尽きても、まだ終わらないのかい！|当たったよ！飛刀だって、戻ってきて謝るのにさ！|うちで焼肉食べな！旦那は七回負けてるから、慰めるのが上手だよ！
Haha! The fire burned out before you finished!|You hit me! Even my knives come back to apologize!|Come for barbecue! My husband lost seven times. He gives great hugs!
^俺的藤甲都長出新葉子了，你還沒剪開！|^咦，有蚊子？喔，是你在剪啊！|^別怕，俺不生氣！椅子倒是……啊，壞了。算你的！
藤の鎧から新芽が出たぞ！まだ切れてないのか！|ん？蚊か？ああ、お前が切ってたのか！|気にするな、怒ってないぞ！椅子が……あ、壊れた。お前持ちな！
My rattan armor sprouted new leaves, and you're still not through!|Huh? A mosquito? Oh, that was you cutting!|Don't worry, I'm not mad! The chair though... Oops, it broke. That's on you!
!連魚都等到臭了！……好吧，牠本來就臭了。|^好痛！好啊，你這把剪刀，俺要掛在頭上當戰利品！|^來，吃桃子！輸的人吃甜的，比較不會哭！
魚まで臭くなった！……まあ、元から臭かったけどな。|痛え！そのハサミ、戦利品として頭に飾ってやる！|ほら、桃を食え！負けた時は甘い物だ。泣かずに済む！
Even the fish went bad waiting! ...Okay, it was already bad.|Ow! That's it, your scissors are going on my head as a trophy!|Here, have a peach! Sweets help losers not cry!
天時已到。老道掐指一算……你會輸。啊，已經輸了。|不是雷劈你，是你的手在劈我。|^喝碗符水吧。沒有用，但是很燙，你會忘記難過。
天の時じゃ。占いでは……お前は負ける。あ、もう負けとる。|雷がお前を打つのではない。お前の手がわしを打っとる。|札の水を飲むがよい。効かんが、熱いので悲しみは忘れる。
Heaven's hour has come. I foresee... you will lose. Oh, you already did.|Lightning isn't striking you. Your hands are striking me.|Drink this charm water. Useless, but so hot you'll forget your sorrow.
時間到了。診斷結果：手部反應遲緩。多喝水。|你的手在抖。來，我幫你把脈……嗯，是緊張，還有沒天分。|^處方：早睡、早起，明天再輸一次。會好的。
時間じゃ。診断、手の反応が鈍い。水をよく飲みなさい。|手が震えとる。脈を……ふむ、緊張と、才能不足じゃな。|処方箋。早寝、早起き、明日もう一度負ける。そのうち治る。
Time's up. Diagnosis: slow hands. Drink more water.|Your hand is shaking. Let me feel your pulse... Nerves. And no talent.|Prescription: sleep early, rise early, lose again tomorrow. You'll recover.
!誰敢輸給我！……誰敢輸給我！……喔，你敢啊。|!你砍到我的反骨了！這下，它更反了！|^以後別人說我會造反，我就說：「還有人比我更反，他剪髮反著剪！」
俺に負ける奴は誰だ！……誰だ！……あ、お前か。|反骨に当たったぞ！余計に反り返ったじゃないか！|これからは言ってやる。「俺より反った奴がいる。逆向きに切る奴だ！」
Who dares lose to me?! ...Who dares?! ...Oh. You do.|You hit my rebel bone! Now it's even more rebellious!|Next time they call me a rebel, I'll say, "I know a barber who cuts backwards!"
時、時間，到了。連我，說話，都比你，快。|痛。松鼠，也說痛。牠們，要搬家了。|沒、沒關係。我走七百里，也、迷路過，六百里。
じ、時間だ。俺の話の方が、お前より、速い。|痛い。リスも、痛いと。引っ越す、そうだ。|だ、大丈夫。俺も七百里のうち、六百里は、迷った。
T-time's up. Even my talking is f-faster than you.|Ow. The squirrels say ow too. They're m-moving out.|It's o-okay. I walked seven hundred miles. I was l-lost for six hundred.
^天才的時間很寶貴。你剛才浪費了三首詩、兩個計謀。|^你居然每次都剪到真的我？用臉找的嗎？|^五歲的我，用腳都剪得比你好。這不是比喻，我真的剪過。
天才の時間は貴重だ。詩三編と策二つを無駄にした。|毎回本物の私を刺すとは。顔で探しているのか？|五歳の私は、足でお前より上手に切った。例えじゃない、実話だ。
A genius's time is precious. You just wasted three poems and two schemes.|You stabbed the real me every time? Impressive, in a way.|At age five I cut better with my feet. Not a metaphor. I really did.
……朕走了七步，詩寫好了。又走了七百步，你還沒剪好。|……好冷。不是因為冰，是你的技術。|……詩送你。題目：《慢》。內容也是：慢。
……七歩で詩はできた。さらに七百歩歩いても、まだか。|……寒い。氷のせいではない。お前の腕だ。|……詩をやろう。題は『遅』。中身も『遅』だ。
...Seven steps, and my poem was done. Seven hundred more, and you weren't.|...So cold. Not the ice. Your skill.|...A poem for you. Title: "Slow." The content is also "Slow."
!朕批完了三百份奏摺，你還在剪瀏海！|!刺客！有刺客！……喔，是理髮師。朕分不出來！|^別哭。朕打合肥也輸了好多次。……你不准說出去！
奏上文を三百通片付けても、まだ前髪か！|刺客だ！刺客が出たぞ！……床屋か。見分けがつかん！|泣くな。朕も合肥で何度も負けた。……誰にも言うなよ！
We approved three hundred petitions, and you're still on the bangs!|Assassin! Assassin! ...Oh, the barber. We couldn't tell!|Don't cry. We lost at Hefei many times too. ...Tell no one!
?嗚……等了好久。我還以為，你也不要我了……|?嗚嗚……好痛……但是我不怪你。我只是，會一直哭。|^沒關係，我也輸過很多次。輸到後來，還當了皇帝呢！
うう……長かった。君にも見捨てられたかと……|うう、痛い……でも責めないよ。ただ、ずっと泣くだけ。|大丈夫、私も何度も負けた。負け続けて、皇帝になったよ！
Sniff... I waited so long. I thought you left me too...|Sniff... It hurts... I don't blame you. I'll just keep crying.|It's okay, I lost many times too. I lost my way up to emperor!
`.trim().split('\n');
const RETORT = {
  guanyu: [['……方才是關某的鬍子，擋住了視線。', '關某讓你一局。下一局，不讓。'], ['……今のは、関某のひげが視界を塞いだのだ。', '一局譲ったまで。次は譲らぬ。'], ['...My beard was blocking my view.', 'I let you have that round. Not the next.']],
  zhangfei: [['!是剪刀太鈍！跟俺沒關係！', '!再來！俺剛才是還沒喝酒！'], ['ハサミがなまくらなんだ！俺のせいじゃねえ！', 'もう一回だ！まだ酒を飲んでなかっただけだ！'], ['The scissors are dull! Not my fault!', "Again! I just hadn't had my wine yet!"]],
  zhaoyun: [['失禮了。七進七出，我現在只到第一進。', '^撤退，也是一種進攻。我馬上回來。'], ['失礼しました。七度の突撃、まだ一度目です。', '退くのも攻めのうち。すぐ戻ります。'], ['My apologies. Seven charges, and that was only the first.', 'Retreat is also an attack. I will be right back.']],
  zhuge: [['此乃空城計。我假裝輸了，你果然信了。', '這一步，也在亮的預料……好吧，沒有。'], ['これぞ空城の計。負けたふりです。', 'これも私の計算の……いや、外れました。'], ['This is the Empty Fort ploy. I was only pretending to lose.', 'I foresaw this as well... Fine. I did not.']],
  yueying: [['^沒有失敗，只有「測試數據」！', '^我懂了！剪刀要加一個引擎！'], ['失敗じゃなくて「実験データ」です！', '分かった！ハサミにエンジンを付けよう！'], ["It's not failure. It's test data!", 'I get it! The scissors need an engine!']],
  caocao: [['!孤沒有輸！孤只是……先讓你得意一下！', '^哈哈哈！孤在赤壁也是這樣笑的。……然後就燒起來了。'], ['孤は負けておらん！少し得意にさせてやっただけだ！', 'ハハハ！赤壁でもこう笑った。……その後、燃えた。'], ['We did not lose! We let you feel proud for a moment!', 'Hahaha! We laughed like this at Red Cliffs. ...Then it caught fire.']],
  xiahou: [['!我只有一隻眼，算半場！下半場再來！', '!閉嘴！再笑，我連你的眉毛一起剃！'], ['片目だから前半戦だ！後半戦をやるぞ！', '黙れ！笑うなら眉毛も剃るぞ！'], ['I have one eye, so that was half a match! Second half, now!', "Shut up! Keep laughing and I'll shave your eyebrows too!"]],
  zhangliao: [['……下次，三刀。', '剛才是偵查。'], ['……次は、三太刀だ。', '今のは偵察だ。'], ['...Next time. Three cuts.', 'That was reconnaissance.']],
  xuchu: [['俺肚子餓了，手沒力氣……', '?俺沒有頭髮，不懂頭髮的心情……'], ['腹が減って、力が出ねえ……', '俺には髪がねえから、髪の気持ちが分からねえ……'], ["I'm hungry. No strength in my hands...", "I have no hair. I don't understand hair's feelings..."]],
  zhenji: [['是你的頭髮，配不上我的剪刀。', '哼。我只是不想弄髒袖子。'], ['あなたの髪が、私のハサミに釣り合わないだけよ。', 'ふん。袖を汚したくなかっただけ。'], ['Your hair was simply unworthy of my scissors.', 'Hmph. I merely kept my sleeves clean.']],
  zhouyu: [['剛才那段是前奏。正曲，還沒開始。', '?咳咳……既生瑜，何生你這種髮質……'], ['今のは前奏だ。本編はこれからだよ。', 'ゴホッ……天はなぜ、こんな髪質を生んだのか……'], ['That was the prelude. The song has not begun.', 'Cough... Why did heaven create me, and then hair like yours...']],
  sunshang: [['!不算！這局不算！重來！', '!是你的頭亂動！下次我用繩子綁起來！'], ['ノーカン！今のはノーカン！やり直し！', 'あんたの頭が動くからよ！次は縛ってやる！'], ["Doesn't count! That one doesn't count! Again!", "Your head kept moving! I'm bringing rope next time!"]],
  sunce: [['^哈哈！輸得真痛快！再來一場！', '^沒事！我摔倒都是往前摔的！'], ['ハハハ！気持ちよく負けた！もう一戦だ！', '平気さ！俺は転ぶ時も前のめりだ！'], ['Haha! What a glorious loss! One more round!', 'No problem! When I fall, I fall forward!']],
  ganning: [['!鈴鐺纏到剪刀了！這局，不算錢！', '^本大爺只是先踩點。下次，整顆頭都搬走！'], ['鈴がハサミに絡まった！今のは金を取らねえ！', '今日は下見だ。次は頭ごと頂くぜ！'], ['My bells got tangled in the scissors! This one is free!', "Just scouting the place. Next time I'm taking the whole head!"]],
  xiaoqiao: [['?嗚……人家只是眨了一下眼睛嘛！', '^不算不算！剛剛是在跳舞，不是在剪頭髮！'], ['うう……ちょっと瞬きしただけだもん！', 'なしなし！今のは踊ってただけだもん！'], ['Aww... I only blinked once!', "Doesn't count! I was dancing, not cutting!"]]
};
