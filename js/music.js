/* 配樂播放。曲子是原創的戰國搖滾，檔案在 assets/music/，曲譜與合成程式在 tools/music-studio.js。
   標題 title、主選單 hub、遊戲中 battle 會循環；過關 win、失敗 lose、開場動畫 opening、開場跑字 crawl 只播一次。loop = [循環起點, 循環終點] 秒。 */
const TRACKS = Object.fromEntries([['title', 138, 4, 20], ['hub', 112, 0, 16], ['battle', 172, 2, 34], ['win'], ['lose'], ['opening'], ['crawl']].map(([id, bpm, a, b]) => [id, { url: `assets/music/${id}.aac`, loop: bpm && [a * 240 / bpm + .3, b * 240 / bpm + .3] }]));
const TRACK_VOL = { title: .85, hub: .7, battle: .62, win: .9, lose: .9, opening: .9, crawl: .9 };   // 遊戲中要讓剪髮音效和喊聲聽得清楚   // +0.3：避開解碼誤差造成的接縫

const Music = {
  raw: {}, buf: {}, id: '', src: null, at: 0, off: 0, want: true,
  load(id) { return this.raw[id] || (this.raw[id] = fetch(TRACKS[id].url).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(e => { console.warn('music', id, e); this.raw[id] = null; })); },
  async decode(id) {
    if (this.buf[id]) return this.buf[id]; const d = await this.load(id); if (!d || !Sound.ac) return; for (const k in this.buf) if (k !== this.id && k !== id) delete this.buf[k]; const b = await new Promise(ok => Sound.ac.decodeAudioData(d.slice(0), ok, () => ok(null))); if (!b) return;
    return this.buf[id] = b; // 解開的音樂一首約 10～18 MB：解下一首前先丟掉舊的，過關那一刻記憶體才不會衝高
  },
  start(id, resume) { this.want = true; return this.play(id, resume); },
  async play(id, resume) { // 同一首已在播就不重來；resume = 從暫停的地方接下去
    if (this.id === id && this.src) return; const from = resume && this.id === id ? this.off : 0, job = this.job = {}; this.halt(); this.id = id; this.off = from; this.load(id); if (!Sound.ac) return;
    const b = await this.decode(id); if (!b || this.job !== job || !this.want) return;
    const ac = Sound.ac, s = this.src = ac.createBufferSource(), g = this.gain = ac.createGain(), L = TRACKS[id].loop; s.buffer = b; if (L) { s.loop = true; s.loopStart = L[0]; s.loopEnd = L[1]; }
    g.gain.value = TRACK_VOL[id]; s.connect(g).connect(Sound.music); s.start(0, from); this.at = ac.currentTime - from; s.onended = () => { if (this.src === s) this.src = null; };
  },
  /* BOSS 登場的短曲：疊在戰鬥曲上播，期間把戰鬥曲壓低 */
  async ready() { if (this.boss || !Sound.ac) return; const d = await (this.raw.boss || (this.raw.boss = fetch('assets/music/boss.aac').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { this.raw.boss = null; }))); if (d && !this.boss) Sound.ac.decodeAudioData(d.slice(0), b => { this.boss = b; }, () => {}); },
  duck(v, sec) { if (!this.src) return; const t = Sound.ac.currentTime, g = this.gain.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(TRACK_VOL[this.id] * v, t + sec); },
  sting(wait = 0) { if (!this.boss || !this.want) return false; this.stingOff(.05); const ac = Sound.ac, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = this.boss; g.gain.value = .95; s.connect(g).connect(Sound.music); s.start(ac.currentTime + wait); this.sg = [s, g]; s.onended = () => { if (this.sg && this.sg[0] === s) this.sg = null; }; this.duck(.08, .12); return true; },
  stingOff(fade = .8) { if (this.sg) { const [s, g] = this.sg, t = Sound.ac.currentTime; this.sg = null; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); s.stop(t + fade + .02); } },
  halt(fade = .15) {
    this.stingOff(fade);
    const s = this.src; if (!s) return; const t = Sound.ac.currentTime; this.off = t - this.at; if (s.loop && this.off > s.loopEnd) this.off = s.loopStart + (this.off - s.loopStart) % (s.loopEnd - s.loopStart); this.src = null;
    this.gain.gain.setValueAtTime(this.gain.gain.value, t); this.gain.gain.linearRampToValueAtTime(0, t + fade); s.stop(t + fade + .02);
  },
  pause() { this.halt(); this.want = false; }
};

/* ---------- 接到選單與玩法 ---------- */
Object.assign(Sound, { startBgm() { Music.start('battle', this.resumeBgm); this.resumeBgm = false; }, stopBgm() { Music.pause(); } });
{ const { init, sample } = Sound;
  Sound.init = function () { const first = !this.ac; init.call(this); if (first && this.ac && Music.id && Music.want) Music.play(Music.id); };
  Sound.sample = function () { if (!Music.src) sample.call(this); };   // 音樂正在播時，調音量直接聽得到
  const { start, finish } = Game;
  Game.start = function (...a) { Music.id = ''; Sound.resumeBgm = false; start.apply(this, a); Music.ready(); };
  Game.finish = function (win, why) { const was = this.run.over, W0 = Sound.win, L0 = Sound.lose; Sound.win = Sound.lose = () => {}; finish.call(this, win, why); Sound.win = W0; Sound.lose = L0; if (!was) Music.start(win ? 'win' : 'lose'); };
  const { title, hub, resume } = UI;
  UI.title = function () { const m = Music.id === 'title' && Music.src; const stop = Sound.stopBgm; if (m) Sound.stopBgm = () => {}; title.call(this); Sound.stopBgm = stop; Music.start('title'); ["title", "hub", "battle", "win", "lose"].forEach(k => Music.load(k)); };
  UI.hub = function () { const m = Music.id === 'hub' && Music.src; const stop = Sound.stopBgm; if (m) Sound.stopBgm = () => {}; hub.call(this); Sound.stopBgm = stop; Music.start('hub'); };
  const nation = UI.nation; UI.nation = function () { nation.call(this); Music.start('hub'); }; const brief = UI.brief; UI.brief = function (k) { brief.call(this, k); Music.start("hub"); };
  UI.resume = function () { Sound.resumeBgm = true; resume.call(this); };
  document.addEventListener('visibilitychange', () => { const ac = Sound.ac; if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); }); // 切到背景時安靜
}
