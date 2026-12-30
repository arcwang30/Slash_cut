/* 劇情台詞 (英文)。結構與順序同 story.js；表情與說話的人由 story.js 決定，這裡只放文字 */
const STORY_EN = [
  { // 1 Zhang Jiao
    boss: ["The old sky is dead! Yellow hair shall rise! Care for some Heavenly Hair Oil?", "One drop, three feet in three days! Side effects? Just a teeny bit of rage.", "W-wait! Just the split ends, okay?!"],
    after: "So light... Oh, the oil recipe? A weird guy who keeps looking over his shoulder gave it to me.",
    lines: {
      guanyu: ["My beard relies on a comb, not on oil.", "So that is why the world is raging. Sit. I shall cool you down."],
      zhangfei: ["My beard explodes all by itself! Keep your oil!", "I never used it and I'm STILL angry! Explain that!"],
      zhaoyun: ["Sorry, I'm in a hurry. Seven bookings today.", "Three feet? Lovely. Very satisfying to cut."],
      zhuge: ["The stars say: bad day for oil, good day for a haircut.", "Rage brings war, and war leaves no time to shampoo. I see."],
      yueying: ["Where's the ingredients label? None? Then you can't sell it.", "Three feet in three days? Great, I need a test subject!"],
      xiahou: ["I've got one eye and even I can see you're a fraud!", "Rage? I was born with it! For free!"],
      zhangliao: ["Sales pitch over. Your next move is to sit.", "Teeny? There's a full brawl outside."],
      xuchu: ["I got no hair. Where do I put the oil?", "Three years of that oil and I got ONE tuft! Refund!"],
      zhenji: ["That smell... and you dare call it a beauty product?", "Three feet of hair needs three feet of class. You have none."],
      zhouyu: ["Your sales pitch is off-key.", "Three feet in three days? Too fast. Let me slow the tempo."],
      sunshang: ["Hey! My brother used your oil and kicked our door down!", "Teeny?! That's three doors! Pay up!"],
      sunce: ["Hey mister, will that oil make me taller?", "Then no thanks. I'm fired up enough already!"],
      ganning: ["Hear the bells? It's time to pay up... I mean, to shave up!", "Three feet? Braid it and it's rope for my ship!"],
      xiaoqiao: ["Wow, so yellow! Is it banana flavor?", "If you're grumpy, have candy! You get one after."]
    },
    duo: { caocao: ["The old sky is dead! Yellow hair shall rise!", "Those 300,000 men of yours? I took them all in.", "T-took them in... as soldiers?", "As customers. One shave each and I'm rich.", "So... is there a group discount?"] }
  },
  { // 2 Hua Xiong
    boss: ["None shall pass Sishui Gate! Not until you beat my hedgehog hair!", "Three bottles of oil a day! My last barber is still pulling out the spines!", "Hold on... that thing in your hand. You're really going to cut?"],
    after: "Huh? A breeze... How nice. The gate's open. Go on through.",
    lines: {
      zhangfei: ["Hedgehog? Perfect, I need a pot scrubber!", "My skin's thick! You're the one who'll be crying!"],
      zhaoyun: ["I'm not here to duel. I'm here for your bangs.", "Don't worry. Seven charges, and never once pricked."],
      zhuge: ["Your hair leans southeast. The wind is coming.", "Then I won't use my hands. Full blast, please."],
      yueying: ["Ooh, so stiff! Can I scrub my gears with it?", "It's fine, machines feel no pain. Ox-bot, go!"],
      caocao: ["I may leave no head uncut, but no head shall dodge my cut.", "Three a day? So you drove the price up. That's on your bill."],
      xiahou: ["Spines? I've taken arrows! You think hair scares me?", "Quiet! I pulled out my own eye! What's a few spines?"],
      zhangliao: ["A hedgehog raises its spines when it's scared. Are you?", "I'm quick. It's over before you say ouch."],
      xuchu: ["A cactus! ...Can I eat it?", "My hands are fine. I peeled chestnuts with them yesterday."],
      zhenji: ["Frizz, split ends, no shine. You fail.", "Three bottles for this? I weep for your hair."],
      zhouyu: ["All standing up straight, like snapped zither strings.", "He lost the beat, that's all. And one, two, three, snip."],
      sunshang: ["Blocking my way? I'll mow those spines flat!", "He was just slow! One push and I'm through!"],
      ganning: ["That's not hair, that's a reef!", "I hit reefs all the time! Hold tight, boys, ramming speed!"],
      xiaoqiao: ["Mr. Hedgehog, you're so cute!", "Don't be scared! I'll be super-duper gentle!"]
    },
    duo: {
      guanyu: ["Shopkeeper, a cup of hot wine first.", "Wine before a shave? Are you mocking me?!", "Leave it there. I will drink it after I shave you.", "Ha! It'll be stone cold by then!", "Sit. The wine is still hot."],
      sunce: ["The Jiangdong brat? I nearly took your dad's red headscarf!", "That red headscarf? I'm wearing it right now.", "Hmph! Then leave it here with you!", "The scarf stays. Your hair is mine!"]
    }
  },
  { // 3 Lü Bu
    boss: ["Best of men, best of steeds, and the longest hair of all! Who dares touch it?", "It grew three more feet yesterday! I had to squat to get through your door!", "...Not the middle one! That one is my soul!"],
    after: "...That's me? Handsome. And at last, I can walk out standing up.",
    lines: {
      guanyu: ["Your hair is so long, Red Hare cannot see the road.", "I never bow to a doorway. Cut it, and neither will you."],
      zhaoyun: ["General Lü, your hair arrived first. You came a bit later.", "That must be hard. After this, you'll walk out standing tall."],
      zhuge: ["I foresaw this. I had the door raised three feet.", "That too was planned. The chair is on its lowest setting."],
      yueying: ["Measured! Your hair is taller than you are.", "I'll make the door bigger. First, let's make you smaller."],
      caocao: ["Fine hair! If I can't have it, I'll cut it.", "The door stays. It's the customer I change."],
      xiahou: ["I dare! I could see that hair with my eye shut!", "Then stay squatting! That's the perfect height!"],
      xuchu: ["I do. I shaved my own head, so what's one more?", "I'll cut it short and you won't need to squat."],
      zhenji: ["Long is not the same as beautiful. I'll say it only once.", "Bowing as you enter? How polite. Extra points."],
      zhouyu: ["They call me the handsome one, yet this hair defeats me.", "Our door is low but our standards are high. Please sit."],
      sunshang: ["I dare! Best in the world? Messiest in the world!", "Then don't stand up! I can reach just right!"],
      sunce: ["You're the strongest? Then that head is mine!", "Haha, the strongest squatter! You'll leave on your feet!"],
      ganning: ["That thick one on top would make a great mast!", "Getting in is easy! Getting out depends on your manners!"],
      xiaoqiao: ["Mr. Lü Bu, your head looks like a giant purple yam!", "Poor thing! I'll cut it so you won't bump your head!"]
    },
    duo: {
      zhangfei: ["Three-named traitor! Today you get three haircuts!", "I'm only paying for one!", "Then I'll put all three on the same head!", "...Wh-which three?", "Handsome, handsomer, and 'who is THAT?!'"],
      zhangliao: ["Zhang Liao? Didn't you use to work for me?", "Yes. Three years of your hair slapping me in the face.", "Why didn't you say so?!", "I did. You said it was \"the wind of the war god\".", "...Just cut it."]
    }
  },
  { // 4 Yuan Shu
    boss: ["I am the Emperor! Behold, this hair is my crown!", "One tier of honey, one tier of oil. Five tiers, all full of dragon spirit!", "Insolence! Fine, cut it... but first, bring me honey water!"],
    after: "I stole my hair oil from my brother Yuan Shao. He still has ten thousand barrels.",
    lines: {
      zhangfei: ["Emperor? Even my big brother Liu Bei doesn't say that!", "Dragon spirit? I smell honey. And there's three flies."],
      zhaoyun: ["Should I bow first, or shampoo first?", "Five tiers? I've charged through armies. I'll manage."],
      zhuge: ["By my math, that crown won't last the afternoon.", "That's sugar. Any longer and the ants will take the throne."],
      yueying: ["Should a crown drip honey? This structure fails inspection.", "Five floors, no pillars! Leave the demolition to me!"],
      caocao: ["Even I don't claim the throne. Your hair is bolder than me.", "I tax all five tiers. Don't like it? Cut it."],
      xiahou: ["Emperor? Looks like a beehive to me!", "Who cares how many! One slash each, five and done!"],
      zhangliao: ["Self-appointed doesn't count.", "Five tiers. Give me five breaths."],
      xuchu: ["I just see a big beehive. Any honey in there?", "Honey! ...Can I have one lick before we cut?"],
      zhenji: ["A crown? I took it for an unfolded quilt.", "One rinses honey out afterward. Did nobody tell you?"],
      zhouyu: ["A fine coronation song. Pity you're the only one singing.", "Five-part harmony, and not one part in tune."],
      sunshang: ["You still owe my brother! And you call yourself emperor?", "No wonder it's so sticky! It'll jam my clippers!"],
      ganning: ["A crown? Stealing crowns is my day job!", "A five-deck treasure ship! Boys, grab the honey!"],
      xiaoqiao: ["It's like a giant cake! Can I put candles on it?", "Can I have the top layer? It'll go great with tea!"]
    },
    duo: {
      guanyu: ["Who are you? A mere archer dares touch the imperial head?", "These days, I am a barber.", "Only men of noble blood may cut my hair!", "I have shaved more heads than your family has ancestors.", "...Th-then make me look handsome."],
      sunce: ["Little Ce! Have you come to admire my imperial seal?", "I left that seal as a pledge for 3,000 men. I want it back.", "Never! I hid the seal inside my hair!", "Then I'll start looking from the first tier!", "D-don't cut it ALL off!"]
    }
  },
  { // 5 Chen Gong
    boss: ["Good timing. I haven't slept in three months. My hair hasn't stopped either.", "I gave my lord a hundred plans. He heard none. Each one grew me an inch.", "Go ahead. Mind my glasses. I have overtime later."],
    after: "What a relief... I checked the books. All the oil money goes to a man who keeps looking back.",
    lines: {
      guanyu: ["Late nights ruin hair. Even I stop reading at midnight.", "Good advice grates on the ear. Long hair, on the wind. Allow me."],
      zhangfei: ["Three months? I yell if I miss three hours!", "I'd tie him to a chair and MAKE him listen!"],
      zhaoyun: ["You've worked hard. Feel free to nap while I cut.", "Are all hundred stored in your hair? Then I'll go slowly."],
      zhuge: ["Rivals see red, they say. Your eyes truly are red.", "I understand. My young lord never hears a word either."],
      yueying: ["Those dark circles beat my gear grease. Want some tea?", "Planning grows hair? Could we generate power with that?"],
      xiahou: ["I've got one eye and I still look livelier than you!", "Plan one hundred and one: shut up and sit down!"],
      xuchu: ["I fall asleep as soon as I sit. I'll teach you.", "A hundred? I only know one: if hungry, eat."],
      zhenji: ["Sleepless nights are beauty's enemy. You've lost the war.", "Never lose hair over a man who won't listen. Cut it."],
      zhouyu: ["Even your sighs are in a minor key. You are tired.", "True friends are rare. Today, someone understands your hair."],
      sunshang: ["Mister, you've got panda eyes.", "Get a new lord! And start with new hair!"],
      sunce: ["Three months? Zhou Yu would scold you! He's always on at me!", "I always listen! Then I do what I want!"],
      ganning: ["You look worse than the weeds under my ship.", "Next time, charge first. Then he'll listen!"],
      xiaoqiao: ["Poor mister. Do you want to hug my doll?", "Then tell me! I'll nod the whole time!"]
    },
    duo: {
      caocao: ["Cao Cao. Long ago, I let you go free.", "I remember. So today, no charge.", "...That's all?", "I'll add a scalp massage.", "Hmph. ...A little harder, please."],
      zhangliao: ["Wenyuan. So you changed jobs too.", "We leave on time here.", "...On time? ...Leave?", "There's a nap, too.", "When you're done... are you still hiring?"]
    }
  },
  { // 6 Yuan Shao
    boss: ["Four generations of nobles, five of noble hair! No curls beat mine!", "I keep ten thousand barrels of oil at Wuchao. Curls until the next dynasty!", "Cut if you must! But the curve of my bangs stays exactly as it is!"],
    after: "The oil at Wuchao... it's long gone. They say it was all loaded on big ships heading south.",
    lines: {
      zhangfei: ["Famous hair? I haven't washed in five days. I'm famous too!", "Ten thousand?! So THAT'S why I can't buy cooking oil!"],
      zhaoyun: ["I once served you. You only ever looked at the mirror.", "Before the next dynasty, please look at today's mirror."],
      zhuge: ["Curl it as high as you like. Heaven is still higher.", "All in one place? You must have skipped Strategy 101."],
      yueying: ["What pretty springs! Can I pull one?", "Ten thousand barrels together? That fails fire inspection."],
      xiahou: ["Curls, curls, curls! You're making my one eye spin!", "Forget the next dynasty! You're going straight today!"],
      zhangliao: ["Noble hair is just hair once it's on the floor.", "Wuchao, is it? Thanks for telling me."],
      xuchu: ["I'm hungry. Your head looks like fried dough twists.", "Ten thousand? That's a lot of fried chicken!"],
      zhouyu: ["Dazzling technique. Sadly, no substance.", "Oil goes bad when it sits too long. So do people."],
      sunshang: ["It's so tall, nobody behind you can see a thing!", "All for yourself? How stingy can you get!"],
      sunce: ["Who cares about generations! One of me is plenty!", "With that much oil, you can't even light a lamp at night!"],
      ganning: ["A rich kid! The ransom on this head must be huge!", "Wuchao, huh? Boys, we're working late tonight!"],
      xiaoqiao: ["Your curls are so pretty! Like a princess!", "Ten thousand? You'd have to shampoo ten thousand times!"]
    },
    duo: {
      guanyu: ["Halt! My general Yan Liang entered your shop and never came back!", "He did go back. You did not recognize him.", "Nonsense! Only some handsome man came by yesterday...", "That was him.", "...No wonder he said hello."],
      caocao: ["A-Man! You're the one who cut my bangs when we were kids!", "Benchu, I cut them crooked. It has haunted me ever since.", "Do you know how long they laughed at me?!", "That's why I'm here today. To cut them straight.", "...Really straight this time?"],
      zhenji: ["My former daughter-in-law! Quick, praise my curls!", "Father, you hogged the mirror for six hours a day.", "Beauty takes time!", "So in all that house, only you ever saw your own face.", "...You've all been holding a grudge?"]
    }
  },
  { // 7 Cao Ren
    boss: ["My hair is a fortress! Front, sides, top, all defended!", "Oil-hardened brick hair! No water gets in! Not even a comb!", "Attack if you can! ...The back is itchy. Start there."],
    after: "A draft... By the way, those ships going south carry nothing but hair oil. I was told it's salad oil.",
    lines: {
      guanyu: ["However high the wall, I enter by the front gate.", "A comb cannot get in. My blade can."],
      zhangfei: ["Defend this! One roar and your wall comes down!", "So how do you wash it? ...Oh. That explains the smell!"],
      zhaoyun: ["This wall has eight gates. In by southeast, out by west.", "No problem. I'm used to charging in alone."],
      yueying: ["A helmet! Is that hair crash-proof?", "The bricks don't line up. Quicker to knock it down."],
      caocao: ["Zixiao, I told you to guard the castle, not become one.", "Do my orders not get in either? Sit."],
      xiahou: ["Family or not, I'm tearing this wall down!", "Can't get in? Then we ram it!"],
      zhangliao: ["Good defense. But I broke a bigger one with 800 men.", "No head is unbeatable. Some just haven't had their turn."],
      xuchu: ["Run into a wall? I'm the best at that!", "My hammer says it can get in."],
      zhenji: ["It's so thick... I need to sit down.", "No water? So you've never washed it. Three steps back, please."],
      sunshang: ["So round and hard, I just want to hit it!", "Our doors can't stop me! You think your head will?"],
      sunce: ["A siege! My favorite!", "The Little Conqueror never needs a ladder!"],
      ganning: ["First man up the wall? That's always me!", "The harder the wall, the better the loot! Right?"],
      xiaoqiao: ["Can I build a little house on your head?", "Knock, knock! Anybody home?"]
    },
    duo: {
      zhuge: ["Zhuge Liang! You set me on fire at Xinye!", "That was a free hot perm.", "I was burnt to a crisp!", "Which is why, today, I brought water.", "Wait... isn't the flood one of your tricks too?"],
      zhouyu: ["Zhou Yu! Has that arrow wound I gave you healed?", "It has. But on rainy days, I long to cut your hair.", "...Is it raining outside?", "Since this morning.", "I-I'll come back another day!"]
    }
  },
  { // 8 Xiahou En
    boss: ["I carry the Chancellor's sword! See? Even my hair is all swords!", "I just had tiny bangs. Then I put on the oil and whoosh, swords! Cool, huh?", "Make me look cool! We're taking a photo for the campaign!"],
    after: "So cool! Oh, there's a new guy at work. He always looks back, like he's hiding something.",
    lines: {
      guanyu: ["A sword belongs at the hip, not on the head.", "Wash your face first. Then we may speak of cool."],
      zhuge: ["Others hold their swords. You wear yours. Clever, but unwise.", "What comes with a whoosh often goes with a whoosh."],
      yueying: ["The tip is off by three degrees. Want me to fix it?", "Whoosh! I love that sound! It's going in my clippers!"],
      xiahou: ["You're a Xiahou! Stand up straight! Go wash your face!", "Cool, my foot! You're a disgrace to the family!"],
      zhangliao: ["Where's the real sword?", "Cool. But you still forgot the real one."],
      xuchu: ["You carry the sword. I carry lunch.", "Cool! But your hair pokes worse than your sword."],
      zhenji: ["Wash your face. Then we'll discuss hair.", "A fine sword has an edge. Yours only has split ends."],
      zhouyu: ["You yawned half a beat late.", "A drawn sword should ring out. Yours just goes whoosh."],
      sunshang: ["My maids carry two swords each, you know.", "All that bragging over ONE sword? Give me a break!"],
      sunce: ["Sword hair! Come on, let's duel, your hair and mine!", "Cool! But it'll be even cooler when I'm done!"],
      ganning: ["A treasure sword? What's it worth? Let me see!", "Swords that grow for free? Now that's a business!"],
      xiaoqiao: ["Wow! But you just woke up, right? Here's a towel.", "Whoosh! Again! Do the whoosh again!"]
    },
    duo: {
      zhaoyun: ["You're Zhao Zilong! Are you really charging seven times today?", "This is my sixth. I dropped in to cut your hair on the way.", "I'm just a stop on the way?!", "Oh, and I'll be borrowing the Qinggang Sword too.", "That's the Chancellor's! He'll kill me!"],
      zhangfei: ["I AM ZHANG FEI OF YAN! WHO DARES GET A SHAVE?!", "Y-you scared me! I'm wide awake now!", "Ha! One roar on the bridge beats any hair dryer!", "All my hair is standing up...", "Perfect for cutting! Hold still!"],
      caocao: ["Xiahou En. Where is my sword?", "Reporting, Chancellor! It's on my head!", "I mean the real one.", "...I think I hung the laundry on it.", "Fetch it when we're done. And bring in the laundry."]
    }
  },
  { // 9 Cai Mao
    boss: ["My hair is the ocean! 800,000 sailors practiced rowing on it!", "The ships are chained together and packed with oil! No rocking at all!", "Hold on, who's lighting a fire over there? This place is full of oil!"],
    after: "All the ships burned... But one man had already got off. He looked back at me as he left.",
    lines: {
      guanyu: ["However rough the waves, I came with a single blade.", "Full of oil, and chained together? I sweat on your behalf."],
      zhangfei: ["I can't swim! Keep those waves away from me!", "A boatload of oil! Who's up for fried fish? ...Can you cook?"],
      zhaoyun: ["I'm on pickup duty at the shore. I'll take a customer too.", "No rocking also means no running."],
      caocao: ["Cai Mao, I misjudged you once. I won't misjudge your hair.", "I approved those chains. ...I'm starting to regret it."],
      xiahou: ["I'm seasick! Hurry up so I can get ashore!", "WHO put oil on the ships?!"],
      zhangliao: ["I'm better on land. I'll count this head as land.", "One spark and it's over. Let's unchain your hair first."],
      xuchu: ["A boat! Got any fish to eat? ...No? Too bad.", "No rocking is good. I threw up three times yesterday."],
      zhenji: ["Sea wind, salt, hair oil. All enemies of good hair.", "Your whiskers are dripping oil. Keep away from my skirt."],
      sunshang: ["Playing in the water in front of Wu? Don't make me laugh!", "Thanks for tying them up for us! Saves so much work!"],
      sunce: ["Jiangdong waves are a hundred times bigger than your hair!", "Full of oil? Zhou Yu will laugh himself sleepless!"],
      ganning: ["You call this a wave? I've napped on real ones!", "I love ships that come pre-tied! I'll take them all!"],
      xiaoqiao: ["Wow, Mr. Wave! Does your hair have tides?", "My husband says there'll be fireworks, so stand back!"]
    },
    duo: {
      zhuge: ["Zhuge Liang! When will you return those 100,000 arrows?", "Today. Although I traded them for scissors.", "That fan in your hand... don't you wave it!", "Relax. The southeast wind comes a little later.", "How MUCH later?!"],
      yueying: ["Is that little Yueying? Say hello to your uncle!", "Hello, Uncle. Who designed the chains on the ships?", "I did! Sturdy, aren't they?", "Very. In a fire, not one ship could get away.", "...Why are you only telling me now?!"],
      zhouyu: ["Zhou Yu! You wrote that letter calling me a traitor!", "It was for Jiang Gan. I practiced your handwriting for three days.", "The Chancellor nearly had my head!", "That's why I'm here. You keep the head, I take the hair.", "...Is that supposed to be an apology?"]
    }
  },
  { // 10 Ma Chao
    boss: ["I want revenge! Until then, not one hair of this mane gets cut!", "Anger makes it grow, growth makes it hot, heat makes me angry! Get it?!", "ROAR! ...Gently. I'm sensitive around the ears."],
    after: "Odd, my anger's gone. The oil seller said he'd be watching from Wuzhang Plains.",
    lines: {
      guanyu: ["Hair on end with rage? First settle the hair, then the rage.", "I do. That is why I comb my beard a hundred times a day."],
      zhaoyun: ["We both wear silver, so I understand. But yours is all fur.", "Deep breath first. In, out... snip."],
      zhuge: ["Calm yourself. My fan has a low and a high setting.", "A vicious circle. We need only cut it in one place."],
      yueying: ["So fluffy! Can I measure the static?", "Poor heat flow. I'll put in an air vent."],
      xiahou: ["A temper contest? You're on!", "I get it! That's me every day!"],
      zhangliao: ["Revenge needs a cool head. Let's start with the head.", "I do. That's why I keep mine short."],
      zhenji: ["Even lions groom themselves. You're worse than a lion.", "Anger gives you wrinkles. That's graver than your revenge."],
      zhouyu: ["Your voice cracked on that roar. Some water?", "Louder, louder, louder still. Time for a rest note."],
      sunshang: ["What are YOU mad about? I'm madder than you!", "I get it! Long hair in summer is the worst!"],
      sunce: ["Little Conqueror versus Ma the Splendid! Whose hair falls first?", "I get it! I've been fired up my whole life!"],
      ganning: ["Shear all that and I could make ten coats!", "So jump in the river! That's how I cool off!"],
      xiaoqiao: ["Big kitty! Can I pet you?", "Whoo, whoo! I'll fan you till you're cool!"]
    },
    duo: {
      caocao: ["Cao Cao! Last time you cut your beard and dropped your robe to flee!", "One runs faster with it short. I tested it myself.", "I came here for revenge!", "You can take it sitting down.", "...This chair is pretty comfy."],
      xuchu: ["Xu Chu! Last time you fought me shirtless for 200 rounds!", "I was hot.", "And you shaved your head because you're hot too?!", "Yep! Now I'm nice and cool. Want some?", "...How cool, exactly?"],
      zhangfei: ["Ma Chao! We fought till midnight and nobody won!", "Light the torches! Let's finish this!", "No need! My shop has lamps!", "Fine! First one to say ouch loses!", "It starts when you sit!"]
    }
  },
  { // 11 Xiahou Yuan
    boss: ["500 li in three days, 1,000 in six! I run fast, but my hair grows faster!", "I never miss at a hundred paces! But lately my bangs block my aim.", "I'll sit still, you cut. Cut it crooked and I'll shoot your sign!"],
    after: "I can see! I'm guarding those oil barrels for Zhongda. He said it's... soy sauce.",
    lines: {
      guanyu: ["Run as fast as you like. Your hair will follow.", "A clear aim needs a clear mind. I shall clear both."],
      zhaoyun: ["I hurry a lot too. Short hair has less drag.", "Then I'll start with the bangs. They won't bother you again."],
      zhuge: ["I've studied this mountain. The highest peak is your head.", "Old Huang Zhong sends word: he hopes you'll see clearly."],
      yueying: ["Your wing angle is off. You'll never fly like that.", "I'll fit you with a scope! But first, bye-bye bangs!"],
      caocao: ["Miaocai, courage alone won't make a general. Use a comb.", "My best archer, beaten by bangs. This must not get out."],
      zhangliao: ["I'm fast too. Let's see who finishes first.", "You can't see and you still shoot? Never stand behind me."],
      xuchu: ["You run so fast. Is it lunchtime?", "I got no bangs. I can see everything."],
      zhenji: ["So quick on your feet, yet you forgot your comb.", "Bangs that cover the eyes are called curtains."],
      zhouyu: ["Enough fast pieces. Time for something slower.", "Bowstrings need tuning. So does hair. Shall we?"],
      sunshang: ["Fast? My arrows are faster than your legs!", "Just tie it up, silly! ...Never mind, I'll cut it!"],
      sunce: ["Race me! Loser gets a haircut!", "If it's in the way, cut it! That's how I live!"],
      ganning: ["With the wind behind me, my ship beats you!", "A hundred paces? I can smell money across a river!"],
      xiaoqiao: ["Mr. Hawk, can you fly?", "A hundred paces? Amazing! Teach me, teach me!"]
    },
    duo: {
      xiahou: ["Brother Dun! You came to see me!", "Miaocai! That mop hurts my eye, and I've only got one!", "Between the two of us, we've got three good eyes!", "Both of yours are behind your bangs!", "No wonder I keep hitting our own side!"],
      zhangfei: ["Zhang Fei! You married my niece, so call me Uncle!", "...Uncle.", "Good boy! So, do I get a discount today?", "Family pays nothing! I only take hair!", "Wait, how MUCH hair?"]
    }
  },
  { // 12 Sima Yi
    boss: ["Heh heh... I gave Zhang Jiao the recipe. All the world's hair is in my palm.", "While they fuss over their own hair, nobody will notice... the back of my head.", "Who's there? Who's behind me? Don't look! There's... a cowlick that won't lie flat!"],
    after: "My cowlick... lies flat? And the world is at peace. So all I ever needed was a good barber.",
    lines: {
      guanyu: ["For the sake of one head, you threw all heads into chaos.", "Stand straight and sit tall, and you need not fear for your back."],
      zhangfei: ["So it was YOU! My arms are killing me from all this shaving!", "Your head? What about it? Turn around, let me see!"],
      zhaoyun: ["Eleven stages, and I've found you at last. Please, sit.", "So all that looking back was never about enemies."],
      xiahou: ["So you're behind this! Sit down!", "So you've got a cowlick! I'm missing an eye and I look great!"],
      zhangliao: ["Found you. My last customer.", "I saw the back of your head long ago. I just never said."],
      xuchu: ["I bought your oil for three years! Refund!", "I only got one tuft, and it sticks up too. I'm real happy."],
      zhenji: ["With a heart that dark, no wonder your hair is a wreck.", "Hiding it is the ugliest style of all."],
      zhouyu: ["So you composed this song of chaos.", "Time for the finale. I'll write you a clean ending."],
      sunshang: ["Three broken doors! You're the one who's paying!", "All this over THAT? You should've just said so!"],
      sunce: ["The final boss! I've waited so long for this!", "The back? I only charge forward! Never look back!"],
      ganning: ["The mastermind! Then the treasure must be here!", "I know all about hiding things! But you can't hide that!"],
      xiaoqiao: ["Bad man! You made everybody fight! Say sorry!", "What's wrong with your head? Want me to kiss it better?"]
    },
    duo: {
      zhuge: ["Kongming. Did you foresee my visit?", "I also foresaw that you have no appointment.", "...Then I'll come another day.", "I have already locked the door.", "You... foresaw my cowlick too?"],
      caocao: ["Chancellor! I was only researching... hair care.", "Zhongda, I dreamed of three horses at one trough.", "...A perfectly normal dream, surely?", "All three had a cowlick at the back.", "Y-you knew all along?"],
      yueying: ["Huang Yueying, I built a copy of your mechanical ox!", "I know. You put its tongue in backward.", "...No wonder it only walks in reverse.", "That's how it got a photo of the back of your head.", "Delete it! Delete it now!"]
    }
  },
  { // 13 Dong Zhuo
    boss: ["Peace at last? Perfect! All the gold and all the hair are mine!", "Don't sweep up one strand! Bag it all, I'm taking it home!", "Nice scissors! Nice chair! Load them all up!"],
    after: "Handsome! It was leftover oil that did it. Someone's selling it on the sly!",
    lines: {
      guanyu: ["Greed makes a heavy head. A heavy head stumbles.", "Take it, then. But hair cannot buy hearts."],
      zhaoyun: ["We only just closed. Very well, this way please.", "I can wrap that. Bags are one coin each."],
      zhuge: ["Three days of peace. My tea is not even cold.", "You may take the hair. You will also take the bill."],
      yueying: ["Your hair density is off the charts. The chair is crying.", "Hair makes great insulation. Want to be partners?"],
      xiahou: ["Another victim of that oil? Sit!", "Stingy about hair? I gave up a whole eye!"],
      zhangliao: ["It's been a while, Grand Tutor. Sit first, money later.", "Three cuts, two bags. You'll be out in no time."],
      xuchu: ["Your belly's as big as mine! I like you!", "You can't eat hair. Why take it home?"],
      zhenji: ["Gold from neck to toe, and a haystack on top.", "Please do. I'd hate to keep hair in that condition."],
      zhouyu: ["The smell of money is drowning out my shampoo.", "Collecting hair? Even I can't write a song about that."],
      sunshang: ["Sure, but you pay first! No IOUs!", "Sweeping is MY job! Hands off!"],
      sunce: ["My dad chased you with a sword! I'll do it with scissors!", "You want it all? I'll cut more than you can carry!"],
      ganning: ["A robber? We're colleagues! But this shop's under my watch!", "I was a pirate, and even I never stole hair!"],
      xiaoqiao: ["Mister, your head looks like cotton candy!", "If you grab everything, you won't have any friends!"]
    },
    duo: {
      caocao: ["Mengde? Last time you offered me a blade. Where is it?", "Today I offer scissors. Turn your back, Grand Tutor.", "That's what you said last time!", "You saw me in the mirror last time. Today I put it away.", "The mirror! Give me back the mirror!"],
      zhangfei: ["Who are you? What rank do you hold?", "I saved your life once and you asked the SAME thing!", "Oh? And what are you now?", "A barber! And your head is in my jurisdiction!", "...Sir, please be gentle!"]
    }
  },
  { // 14 Dian Wei
    boss: ["I'm Dian Wei! Big voice, big muscles, big hair!", "Uh... the chair broke. That's three today. Sorry!", "I never let go of my twin halberds! Not asleep, not here!"],
    after: "So light! I bought the oil from a peddler. He said it comes by ship from Fancheng!",
    lines: {
      guanyu: ["A voice like a bell. A true man. Sit. Gently.", "No matter. I can cut your hair standing."],
      zhangfei: ["Haha! Finally, someone as loud as me!", "I broke two this morning! We're even!"],
      zhaoyun: ["Welcome. Quietly, please. The neighbors are napping.", "It's all right. I have seven spares in the back."],
      zhuge: ["Hair that explosive suggests a heroic sleeper.", "The third. Exactly as I calculated."],
      yueying: ["So strong! Want to be my product tester?", "The next one will be iron. With springs."],
      xiahou: ["Dian Wei! You used that cursed oil too?", "The chair's coming out of your lunch money!"],
      zhangliao: ["Good strength. Bad hair. Sit.", "Squat, then. My blade will adjust."],
      zhenji: ["Quiet, please. You shook my bangs loose.", "Three chairs for one haircut. What a costly guest."],
      zhouyu: ["Loud, yet surprisingly in tune.", "The chair snapped in B flat. I'll note that."],
      sunshang: ["You're huge! Want to arm-wrestle?", "My brother bought that chair! Pay up!"],
      sunce: ["I love a guy built like that! Let's spar!", "Bring another! Let's see how many you can break!"],
      ganning: ["What a voice! You could launch a whole fleet!", "Wood's too weak. I'll build one from ship planks!"],
      xiaoqiao: ["Mr. Bear! Your hair looks like fire!", "Don't cry! The chair isn't mad at you!"]
    },
    duo: {
      caocao: ["My lord! Dian Wei is here! No one shall come near you!", "Dian Wei... I've so longed to see you again.", "Don't cry, my lord! Look at all this hair! I'm fine!", "I'm not crying. Your hair poked me in the eye.", "Then please, my lord, cut it with your own hands!"],
      xuchu: ["Xu Chu! We never settled that fight over the oxen!", "The ox just walked off. I chased it three days.", "So what do we compete in today? Hair?", "I only got one tuft! That's bullying!", "All right! I'll go short too, to keep you company!"]
    }
  },
  { // 15 Pang De
    boss: ["I brought my coffin. If you botch this, I'm getting in.", "Don't worry, the coffin is new. It has a pillow.", "Rain's coming. When the water rises, it gets harder!"],
    after: "Looks good. The coffin can be a flower box. As for that oil, it went downriver to Yiling.",
    lines: {
      zhangfei: ["A coffin for a haircut? I like your kind of crazy!", "It's got a pillow? I'll take a nap first!"],
      zhaoyun: ["Rest easy. No customer has ever needed one here.", "Please put it against the wall. It's blocking the door."],
      zhuge: ["I checked the stars. You won't need that today.", "Perfectly measured. You are a careful man."],
      yueying: ["Lovely joinery on that coffin! Where'd you buy it?", "Add wheels and it'd be much easier to move."],
      caocao: ["I admire your resolve. But you needn't bring furniture.", "Put it away. Only hair may fall in my shop."],
      xiahou: ["Don't jinx it! Nobody dies from a haircut!", "Leave the pillow! Take the box away!"],
      zhangliao: ["Good resolve. But you won't get to use it.", "Three cuts from now, you'll regret the expense."],
      xuchu: ["Big box! Any food in there?", "No food... Can I borrow the pillow?"],
      zhenji: ["Ebony suits your skin. Not bad taste.", "Lying down flattens the style. I advise against it."],
      zhouyu: ["You're alive, so why the dirge? Let me play something lively.", "Even a pillow? I think you're just tired."],
      sunshang: ["You scared me! Don't leave it by the door!", "Cute pillow, though. Did you embroider it yourself?"],
      sunce: ["Hardcore! I love a man with no way back!", "Then I'll bet too! If I mess up, I'll lie down with you!"],
      xiaoqiao: ["Mister, is that box... for hide-and-seek?", "The pillow's so soft! Can my doll sleep there?"]
    },
    duo: {
      guanyu: ["Guan Yu! I've waited for this since Fancheng!", "My arm still remembers your arrow.", "And my hair still hasn't dried from your flood!", "Then I shall cut it short. It will dry faster.", "...Good! This time I won't dodge!"],
      ganning: ["I don't fear death. Only water.", "You came to the right man! I grew up in the water!", "Then... when you wash my hair, can you go easy?", "Sure! Close your eyes, I'll count to three!", "Wait, let me hug my coffin first!"]
    }
  },
  { // 16 Lu Xun
    boss: ["Hello, I'm Lu Xun, a humble scholar. A pleasure.", "Oh, I'm so sorry! When I'm nervous, I light fires!", "Don't bring those scissors closer! I-I'm getting nervous!"],
    after: "I'm calm now. I burned the oil. The seller was an old man who vanished, like magic!",
    lines: {
      zhangfei: ["A scholar? Speak up, I can't hear you!", "Burn my beard and we've got a problem!"],
      zhaoyun: ["Hello. I've prepared seven buckets of water.", "Breathe slowly. You'll be cooler once it's cut."],
      zhuge: ["The humble ones are the hardest. Please, sit.", "I could summon the wind... No. Not today."],
      yueying: ["Self-igniting? I've been researching that for years!", "Sprinklers on. Don't worry, the water's warm."],
      caocao: ["Wu again, and fire again. I have bad memories.", "Hand over the matches first. House rules!"],
      xiahou: ["A scholar? Your hair's meaner than I am!", "Water! Quick! My eye patch is smoking!"],
      zhangliao: ["Polite. Then I'll be gentle.", "I'll be done before the fire gets here."],
      xuchu: ["Smells good! Is that barbecue?", "Light it again! I'll go get the meat!"],
      zhenji: ["Such manners, and hair like a house fire.", "Every singed end has to go."],
      sunshang: ["Boyan! You're one of us, so you get a discount!", "Stop! That's the fourth door I've lost!"],
      sunce: ["Boyan! Still so formal! Loosen up!", "Burn away! It's better light for cutting!"],
      ganning: ["Little Lu! I can see your fires from my ship!", "Relax! Just picture the sea!"],
      xiaoqiao: ["Lu Xun! Your hair looks like a campfire!", "Hold my hand and you won't be nervous!"]
    },
    duo: {
      zhouyu: ["Commander! You came in person?", "Boyan, I hear you burned seven hundred li of camps.", "Y-yes... I learned from you, sir.", "Well done. But at Red Cliffs, I didn't set fire to my own hair.", "P-please teach me, sir!"],
      guanyu: ["General Guan, an honor. I once wrote you a letter.", "I recall. So humble that I let my guard down and lost Jingzhou.", "Th-this time I truly mean it!", "This time I will not be careless. Not one hair escapes.", "I-I'm about to light up again!"]
    }
  },
  { // 17 Meng Huo
    boss: ["I am Meng Huo, King of Nanman! No haircut can tame me!", "Once doesn't count! Twice doesn't either! You must convince me!", "Hah, my hair grows back fast! Seven times is nothing!"],
    after: "I give up! Truly! The oil came from an old magician. He pulled an elephant out of his sleeve!",
    lines: {
      guanyu: ["If you will not yield, I will keep cutting. I have time.", "A true king keeps his word."],
      zhangfei: ["Good! I like a stubborn one!", "Seven? I'll cut till your scalp shines!"],
      zhaoyun: ["Seven times? I did seven charges at Changban.", "Then here is number one. Head down, please."],
      caocao: ["King of Nanman? My map doesn't go that far.", "I'll collect payment for all seven at once."],
      xiahou: ["You talk too much! Sit!", "Seven? I'll shut you up in one!"],
      zhangliao: ["Convinced or not, I only need to finish.", "Seven times. That makes twenty-one cuts."],
      xuchu: ["You got elephants? Can I ride one?", "Seven's a lot. Can we stop for lunch?"],
      zhenji: ["The feathers are lovely. The mess beneath is not.", "You protest, but your hair is ready to surrender."],
      zhouyu: ["A rhythm like drums. I do like southern music.", "Seven variations? Just what I like."],
      sunshang: ["Elephants! I want to see them! Take me after this!", "It never counts? What are you, five?"],
      sunce: ["You're a king? I'm the Conqueror! Let's go!", "Seven it is! I get stronger with every cut!"],
      ganning: ["You wear feathers too! We've got the same taste!", "One treasure chest per cut! Seven, please!"],
      xiaoqiao: ["A lion king! Your head's so big!", "When you lose, you have to say you lost!"]
    },
    duo: {
      zhuge: ["Zhuge Liang! Those first seven didn't count!", "The first seven were a free trial.", "And the eighth?", "The eighth, I'm afraid, you pay for.", "...What if I just surrender now?"],
      yueying: ["My tigers and elephants will be here any minute!", "They saw my wooden beasts and ran home.", "Those fire-breathing ones again?", "The new model blows warm air. Great for styling.", "...That sounds nice. I'll take one!"]
    }
  },
  { // 18 Zhang He
    boss: ["Ahh, what a gorgeous mirror! And who's that gorgeous man in it?", "Do step aside. You're blocking my reflection.", "You wish to cut me? Then keep up with my graceful steps!"],
    after: "Beautiful! I'll buy the mirror! The old man went to Jiange. Even his vanishing was elegant.",
    lines: {
      guanyu: ["A man's beauty lies in honor, not in mirrors.", "You watch the mirror. I will watch the hair."],
      zhaoyun: ["You may borrow the mirror. Please don't take it.", "I'll cut from the side. Please carry on."],
      zhuge: ["Jieting. I should have sent a barber to guard it.", "I have already allowed for your mirror time."],
      yueying: ["I polished that mirror myself. Nice optics, right?", "Try this one. It shows all four sides."],
      caocao: ["Zhang He, it was you who took the army's mirrors.", "I want a look too. We take turns."],
      xiahou: ["Enough staring! With one eye it takes half the time!", "No dancing! Stand still!"],
      zhangliao: ["That mirror throws glare. Careful.", "You're fast. I'm faster."],
      xuchu: ["There's a fat guy in the mirror! Oh, it's me.", "I'm in the way? I'm only standing here."],
      zhouyu: ["When it comes to beauty, get in line behind me.", "Nice steps. I'll play, and don't miss the beat."],
      sunshang: ["That's MY mirror! Put it down!", "You're better dressed than I am. No fair!"],
      sunce: ["Zhou Yu loves mirrors too, but you win!", "Dancing? Great! I'll keep up by charging!"],
      ganning: ["Brother, lend me those sparkles for my ship!", "I can stand on waves. I can catch you!"],
      xiaoqiao: ["Wow! You're like a butterfly!", "I want to dance too! One, two, twirl!"]
    },
    duo: {
      zhangfei: ["Zhang Fei! Your beard is as unrefined as ever!", "I chased you over a mountain once! You ditched your horse!", "That was... an elegant stroll!", "Then take another stroll! My scissors are right behind you!", "No! My bangs will get messy!"],
      zhenji: ["Lady Zhen, your hair today is a perfect ten!", "Yours is... ninety. Split ends.", "S-split ends? The greatest shame of my life!", "Sit. I'll have you at a hundred in no time.", "Even your scissors are gorgeous!"]
    }
  },
  { // 19 Jiang Wei
    boss: ["I'm Jiang Wei. I've filled three notebooks on your technique.", "Slower, please. I'm still writing. 'Right hand... slightly raised.'", "The same move won't work on me twice! I see through it!"],
    after: "So much to learn! Even Sima Yi's recipe came from Zuo Ci. He's at Bronze Bird Tower.",
    lines: {
      guanyu: ["Study is good. But clear your hair, or you cannot see the page.", "The blade is learned in the heart, not on paper."],
      zhangfei: ["Three? I haven't written three in my life!", "Even I don't know where I'll cut next!"],
      yueying: ["Your diagrams are so detailed! Let me copy them!", "'Raised three degrees.' If you write it, be precise."],
      caocao: ["You have talent. Care to work for me?", "I improvise every time. Notes won't help."],
      xiahou: ["Stop scribbling! Head up!", "I've only got one move: cut till you quit!"],
      zhangliao: ["Notes won't help. Your brush is too slow.", "Then the second move. I have plenty."],
      xuchu: ["You drawing? Did you draw me?", "I'm hungry. Write down 'buns for lunch.'"],
      zhenji: ["Diligence is lovely. Those dark circles are not.", "Write this down: 'Brush before bed.'"],
      zhouyu: ["Hard work is fine. But you can't write down rhythm.", "You see through it? Then I'll change key."],
      sunshang: ["So studious! I spent every class shooting arrows!", "Then I'll go left-handed! Bet that's not in there!"],
      sunce: ["Notes? My whole style is one word: CHARGE!", "Doesn't matter! I move faster than I think!"],
      ganning: ["Let me see! Hey, you made me look good!", "A pirate changes his tricks every other day!"],
      xiaoqiao: ["Jiang Wei, draw me a bunny!", "This one's called the Twirly Cut! Write it down!"]
    },
    duo: {
      zhuge: ["Prime Minister! Have you read my notes?", "I did. Excellent, with one mistake.", "Which word? I'll fix it at once!", "You wrote 'hair' too long. Allow me to trim it.", "...Please, sir, cut boldly!"],
      zhaoyun: ["General Zhao! I've never forgotten our duel at Tianshui!", "Nor have I. Few men have ever made me look back.", "I'm writing that down! With a box around it!", "Finished? Then, round two. Have a seat.", "Yes! I won't lose this time!"]
    }
  },
  { // 20 Zuo Ci
    boss: ["Ho ho... Am I the real Zuo Ci, or a fake one? Guess.", "The oil recipe? Mine. Three hundred years gets so dull.", "I wanted to see who could cut all the hair in the world. Here's the last head!"],
    after: "In three hundred years, you're the first to ask what style I'd like. ...Thank you. No more oil.",
    lines: {
      guanyu: ["Real or not, whoever sits here is a customer.", "Three centuries alone. I cannot blame you. What style would you like?"],
      zhangfei: ["I hate riddles! I'll just cut both!", "Bored? Come drink with me! So, what'll it be?"],
      zhaoyun: ["Everyone, please sit. Real or fake, there's room.", "Twenty stages, and here we are. What would our last guest like?"],
      zhuge: ["You are the fake. The real one is behind me.", "I see. Then only one question: what style would you like?"],
      yueying: ["The real one has a shadow. You don't. So, fake!", "If you're bored, come visit my workshop! What style?"],
      xiahou: ["Whatever my one eye sees is real! Sit!", "You went to all this trouble? Just tell me what style you want!"],
      zhangliao: ["The left one is real. The sleeve moved.", "Three hundred years. That's a long shift. Name your style."],
      xuchu: ["I know both of you! You look the same!", "You ate alone for 300 years? Let's have lunch after!"],
      zhenji: ["You both have dreadful hair. The same man, clearly.", "White hair is beautiful. It only needs care. What would you like?"],
      zhouyu: ["I hear an echo. Would the real one speak again?", "A 300-year solo is too lonely. What style? I'll accompany you."],
      sunshang: ["Real or fake, you pay first!", "You could've just said you were bored! So, what style?"],
      sunce: ["Why guess? Bring them all on!", "The ultimate customer! So, how handsome are we going?"],
      ganning: ["I say both are real! Then both have to pay!", "300 years! You must have loads of treasure! What style?"]
    },
    duo: {
      caocao: ["Chancellor, how have you been? Did you enjoy that fish?", "Zuo Ci! I sent men to catch you, and the whole street was you!", "Wasn't it fun? Did you laugh that day?", "...Later, when no one was looking. Now, what style would you like?", "Eh? You're... asking me?"],
      xiaoqiao: ["Little miss, which hand has the flower?", "It's in your hair! I can see it!", "Oh? No one has got that right in three hundred years...", "You're amazing, Grandpa! What style do you want? I'll do it!", "...Ho ho. Then give me one that you like."]
    }
  }
];
