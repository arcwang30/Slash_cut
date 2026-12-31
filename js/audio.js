/* 全部以 WebAudio 合成，不需要音檔。第一次點擊後才會啟動 (瀏覽器規定)。 */
const Sound = {
  ac: null, on: true, bgm: null, step: 0,
  init() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = this.on ? .5 : 0; this.master.connect(this.ac.destination); this.out = this.ac.createGain(); this.music = this.ac.createGain(); this.out.connect(this.master); this.music.connect(this.master); this.apply();
      const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
    } catch (e) { this.ac = null; }
  },
  toggle() { this.on = !this.on; if (this.master) this.master.gain.value = this.on ? .5 : 0; return this.on; },
  /* out = 音效與喊聲, music = 配樂。五段音量，第 4 段是原始音量，0 為靜音 */
  STEPS: [0, .2, .42, .68, 1, 1.35],
  apply() { if (!this.ac) return; const o = Save.d.opt; this.out.gain.value = this.STEPS[o.sfx]; this.music.gain.value = this.STEPS[o.bgm]; },
  sample() { this.dst = this.music; [0, 3, 5, 7].forEach((n, i) => this.tone(293.7 * 2 ** (n / 12), .2, "triangle", .07, undefined, i * .135)); this.taiko(.3); this.dst = null; },
  tone(f, dur, type = 'square', vol = .15, to = f, at = 0) {
    if (!this.ac) return; const t = this.ac.currentTime + at, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(this.dst || this.out); o.start(t); o.stop(t + dur);
  },
  hiss(f, dur, vol = .3, to = f, at = 0) {
    if (!this.ac) return; const t = this.ac.currentTime + at, s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), g = this.ac.createGain();
    s.buffer = this.noise; b.type = 'bandpass'; b.Q.value = 1.2; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(b).connect(g).connect(this.dst || this.out); s.start(t, Math.random() * .5, dur);
  },
  cut(n) { this.hiss(5200, .07, .35, 2600); this.tone(520 + Math.min(n, 40) * 22, .06, 'triangle', .16); },
  swish() { this.hiss(900, .16, .18, 3600); },
  hurt() { this.tone(300, .3, 'sawtooth', .22, 70); this.hiss(700, .2, .4, 200); },
  wound() { // 砍傷客人：刀刃「唰」→ 重擊「咚」→ 客人的滑稽慘叫
    this.hiss(7600, .13, .75, 1500); this.tone(2300, .1, 'sawtooth', .1, 500);
    this.tone(170, .3, 'sine', .75, 42, .05); this.hiss(420, .16, .7, 120, .05);
    this.tone(620, .09, 'triangle', .26, 1050, .13); this.tone(1050, .34, 'triangle', .26, 330, .22);
  },
  boom() { this.hiss(400, .6, .9, 60); this.tone(120, .5, 'sine', .5, 30); },
  ok() { [660, 880, 1320].forEach((f, i) => this.tone(f, .16, 'square', .1, f, i * .06)); },
  item() { [880, 1175].forEach((f, i) => this.tone(f, .12, 'triangle', .2, f, i * .07)); },
  push() { this.hiss(500, .3, .4, 2400); this.tone(180, .2, 'square', .1, 500); },
  taiko(v = .5, at = 0) { this.tone(130, .28, 'sine', v, 45, at); this.hiss(300, .05, v * .4, 150, at); },
  musou() { [0, .12, .24].forEach(t => this.taiko(.7, t)); this.tone(220, .9, 'sawtooth', .16, 880, .3); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, .2, 'square', .1, f, i * .12)); this.taiko(.6, .72); },
  lose() { [440, 392, 330, 220].forEach((f, i) => this.tone(f, .3, 'triangle', .2, f * .94, i * .2)); },
  click() { this.tone(420, .06, 'square', .1, 640); },
  startBgm() {
    this.stopBgm(); if (!this.ac) return;
    const m = [0, 3, 5, 0, 7, 5, 3, 5, 10, 7, 5, 7, 3, 0, -2, 0];
    this.bgm = setInterval(() => {
      this.dst = this.music; const i = this.step++ % 32; if (i % 4 === 0) this.taiko(i % 8 === 0 ? .3 : .16);
      if (i % 2 === 0) this.tone(293.7 * Math.pow(2, m[(i / 2 + (this.step > 64 ? 5 : 0)) % 16] / 12), .2, 'triangle', .07);
      if (this.step > 128) this.step = 0; this.dst = null;
    }, 135);
  },
  stopBgm() { clearInterval(this.bgm); this.bgm = null; }
};
