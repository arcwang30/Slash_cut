/* 依台詞內容決定對話表情：一句台詞切成幾個短句，每個短句各有自己的表情 (drama.js 播放)。
   底色看句首符號 (! 生氣、^ 開心、? 害怕)，再用關鍵字細分；都對不上就用那個人的個性。表情的畫法在 chars3d.js 的 FEEL。 */
const Feel = {
  RULES: [ // [表情, 關鍵字, 句首符號 (可省略；- 表示沒有符號)]
    ['smile', /(不|別|不要)(哭|難過|灰心|緊張|怕|痛)|沒關係/, '-^'], ['laugh', /哈哈|嘿嘿|嘻嘻|好笑|笑死|哈！/], ['cry', /嗚|哇～|哭/, '?'], ['scared', /饒|不要|發誓|救命|好燙|打雷|慢著/, '?'],
    ['shock', /什麼[！？]|^咦|不會吧|天啊|糟了|！？|？！|居然|竟敢|怎麼變|不見了|撿到/], ['shock', /^(哇|啊|唉呀)[，！]/], ['shock', /^等|三尺[！？]|真的/, '?'],
    ['cry', /嗚|嗷|哇～/], ['shy', /不好意思|害羞|拜託|不准說|不准笑|有點|可以嗎|能用嗎|其實|借我|別看|秘密|噓/], ['sad', /唉|可惜|孤單|寂寞|沒人|沒有人|遲到|撞到|痛(?!快)|累|難過|抱歉|對不起|不敢|昏倒|拔不下|愛哭|哭/],
    ['annoyed', /吵|囉嗦|麻煩|沒空|^哼|退錢|賠|誰付|免費|不准|老是|又來|浪費|才不|不像話|算你的|帳/], ['think', /奇怪|難道|莫非|原來如此|合理|聽說|似乎|記下|觀天|好像|看來|據說|怎麼辦|研究|^嗯|是誰|數據|為什麼|怎麼/],
    ['smug', /^呵|當然|果然|天才|預料|早就|第一名|天下第一|最帥|最強|名門|高貴|看穿|無雙|厲害|本大爺|本小姐|朕|孤|配得上|高手/], ['smile', /謝謝|放心|請坐|坐好|好頭|沒關係|辛苦|交給我|包在|歡迎|請進|送給|祝|慢慢/, '-^'], ['smile', /風|舒服|輕|看得/, '^']
  ],
  BASE: { zhangfei: 'angry', xiahou: 'annoyed', sunshang: 'angry', caocao: 'smug', zhenji: 'smug', ganning: 'smug', zhuge: 'smile', zhouyu: 'smile', zhaoyun: 'smile', sunce: 'happy', xiaoqiao: 'happy', yueying: 'smile', xuchu: 'think', guanyu: 'cool', zhangliao: 'cool' },
  SIZE: { zhangfei: 1.6, xuchu: 1.3, sunce: 1.5, sunshang: 1.5, ganning: 1.3, xiaoqiao: 1.5, yueying: 1.3, caocao: 1.1, guanyu: .5, zhangliao: .3, zhaoyun: .7, zhuge: .6, zhenji: .6, zhouyu: .9, xiahou: 1.2 }, // 手勢大小
  COOL: { guanyu: { laugh: 'smile', shout: 'angry', shock: 'think', cry: 'sad', shy: 'think' }, zhangliao: { laugh: 'smug', happy: 'smug', shout: 'angry', shock: 'think', cry: 'sad', shy: 'annoyed', smile: 'cool' }, zhenji: { laugh: 'smug', shout: 'annoyed', cry: 'sad' } }, // 冷靜的人不會大哭大笑
  HEAR: { angry: 'annoyed', shout: 'shock', cry: 'think', sad: 'think', laugh: 'smile', happy: 'smile', smug: 'annoyed', shock: 'think', scared: 'smug', annoyed: 'normal', shy: 'smile', think: 'think', smile: 'normal', cool: 'normal' }, // 聽的人怎麼反應
  split(s) { return s.match(/[^。！？…～]+[。！？…～」』）]*|[。！？…～」』）]+/g) || [s]; },
  splitAny(s) { return s.match(/[^。！？…～.!?]+(?:[。！？…～」』）]+|[.!?]+["')]*(?=\s|$)\s*|[.!?]+)*|[。！？…～.!?」』）]+\s*/g) || [s]; },
  one(s, mark, who, i) {
    let f; for (const [k, re, on] of this.RULES) if (re.test(s) && (!on || on.includes(mark || '-'))) { f = k; break; }
    if (mark === '!' && (!f || ['smile', 'think', 'shy'].includes(f))) f = /！/.test(s) && (s.length < 9 || i % 2) ? 'shout' : 'angry';
    if (mark === '^' && (!f || ['annoyed', 'sad', 'cry'].includes(f) && !/痛|哭/.test(s))) f = /！/.test(s) ? 'happy' : 'smile';
    if (mark === '?' && !f) f = /？|！/.test(s) ? 'scared' : 'sad';
    if (!f) f = /^…/.test(s) ? 'think' : /？/.test(s) ? 'think' : who === 'xuchu' && /！/.test(s) ? 'happy' : this.BASE[who] || (/！/.test(s) ? 'smug' : ['cool', 'smug'][i % 2]);
    return this.COOL[who] && this.COOL[who][f] || f;
  },
  /* zh 中文原句、mark 句首符號、text 畫面上的文字 (翻譯) → [[從第幾個字開始, 表情], …] */
  track(zh, mark, text, who) {
    const Z = this.split(zh), out = [], F = Z.map((s, i) => this.one(s, mark, who, i)); if (text === zh) { let n = 0; Z.forEach((s, i) => { out.push([n, F[i]]); n += s.length; }); }
    else { const T = this.splitAny(text); let n = 0; T.forEach((s, i) => { out.push([n, F[Math.min(F.length - 1, T.length > 1 ? Math.round(i * (F.length - 1) / (T.length - 1)) : 0)]]); n += s.length; }); }
    return out.filter((x, i) => !i || x[1] !== out[i - 1][1]);
  }
};
