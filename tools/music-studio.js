/* 配樂製作工具 (不會載入遊戲)。戰國搖滾：失真吉他 + 鼓組 + 太鼓 + 古箏、嗩吶、二胡風主奏，全部原創。
   用法：本機伺服器開 tools/music-studio.html，改完曲譜按「輸出」，把檔案放到 assets/music/。
   記譜：旋律寫「音名 長度」，長度單位是十六分音符，- 是休止；每小節 16。
   吉他 riff 每小節 16 格：m = 悶音，數字/字母 = 彈開的強力和弦 (0 根音，3、5、7… 往上幾個半音，z = 低 2 半音)，. = 延續。 */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), SR = 44100, KS = {}, EXTRA = .6; // EXTRA：循環曲在結尾多接一小段開頭，遊戲把循環點往後挪，解碼誤差也不會有接縫
const SONGS = {
  title: {
    bpm: 138, intro: 4, level: .15,
    chords: 'E2 E2 E2 B1  E2 C2 D2 E2  E2 C2 D2 B1  C2 D2 E2 G2  A1 C2 B1 B1',
    minor: 'E A B',
    riff: { 4: '0..m0..m0...mmmm', 6: '0..m0..m0.m.mm3.', 7: '0...m.0...m.0.3.', 8: '0..m0..m0...mmmm', 11: '0...0...0.0.0000', 12: '0.......0.......', 15: '0.......0..m0.3.', 16: '0..m0..m0..m0..m', 19: '0...0...0.0.0000' },
    drums: { 0: 'taiko', 3: 'roll', 4: 'rock', 11: 'fill', 12: 'half', 16: 'rock', 19: 'fill' },
    lead: { from: 4, voice: 'suona', double: 12, notes: `B4 4 E5 8 F#5 2 G5 2 | G5 6 E5 2 C5 4 E5 4 | A5 6 G5 2 F#5 4 D5 4 | E5 14 - 2 | B4 4 E5 6 G5 2 B5 4 | C6 6 B5 2 A5 4 G5 4 | F#5 4 A5 4 D6 6 C6 2 | B5 14 - 2 |
      E6 6 D6 2 C6 4 G5 4 | D6 6 C6 2 A5 4 F#5 4 | B5 6 A5 2 G5 4 E5 4 | D5 4 G5 4 B5 8 | C6 4 B5 2 A5 2 E5 4 A5 4 | G5 4 E5 4 C5 4 G5 4 | F#5 4 B5 4 D#6 6 E6 2 | F#6 8 D#6 4 B5 4` },
    zheng: { from: 0, notes: `E4 4 B4 2 E5 2 G5 8 | A5 2 G5 2 E5 4 D5 2 B4 2 E5 4 | E4 1 G4 1 A4 1 B4 1 D5 1 E5 1 G5 1 A5 1 B5 8 | B5 1 A5 1 F#5 1 E5 1 D#5 1 B4 1 A4 1 F#4 1 B4 1 D#5 1 F#5 1 A5 1 B5 1 D#6 1 F#6 1 B6 1` },
    pad: [0, 20], gong: [0, 4, 12]
  },
  hub: {
    bpm: 112, intro: 0, level: .11,
    chords: 'A1 F2 G2 A1  A1 F2 G2 E2  F2 G2 A1 C2  D2 F2 E2 E2',
    minor: 'A D E',
    riff: { 0: '0.....m.0..m..m.', 3: '0.....m.0..m0.3.', 4: '0.....m.0..m..m.', 7: '0...0...0.m.0000', 8: '0..m..0.m..m0...', 14: '0.......0.m.m.m.', 15: '0...0...0.0.0000' }, soft: .55,
    drums: { 0: 'groove', 7: 'fill', 8: 'groove', 15: 'fill' },
    zheng: { from: 0, notes: `A4 2 C5 2 E5 3 D5 1 C5 2 A4 2 G4 2 A4 2 | C5 2 A4 2 F4 2 A4 2 C5 3 D5 1 E5 4 | D5 2 B4 2 G4 2 B4 2 D5 2 E5 2 G5 4 | E5 3 D5 1 C5 2 D5 2 A4 6 - 2 | A5 2 G5 2 E5 3 D5 1 E5 2 G5 2 E5 2 D5 2 | C5 2 D5 2 F5 2 E5 2 D5 2 C5 2 A4 4 | B4 2 D5 2 G5 3 E5 1 D5 2 B4 2 D5 4 | E5 2 D5 1 B4 1 G#4 2 B4 2 E5 8 |
      F4 1 A4 1 C5 1 A4 1 F5 1 C5 1 A4 1 C5 1 F4 1 A4 1 C5 1 A4 1 F5 1 C5 1 A4 1 C5 1 | G4 1 B4 1 D5 1 B4 1 G5 1 D5 1 B4 1 D5 1 G4 1 B4 1 D5 1 B4 1 G5 1 D5 1 B4 1 D5 1 | A4 1 C5 1 E5 1 C5 1 A5 1 E5 1 C5 1 E5 1 A4 1 C5 1 E5 1 C5 1 A5 1 E5 1 C5 1 E5 1 | G4 1 C5 1 E5 1 C5 1 G5 1 E5 1 C5 1 E5 1 G4 1 C5 1 E5 1 C5 1 G5 1 E5 1 C5 1 E5 1 |
      A4 1 D5 1 F5 1 D5 1 A5 1 F5 1 D5 1 F5 1 A4 1 D5 1 F5 1 D5 1 A5 1 F5 1 D5 1 F5 1 | A4 1 C5 1 F5 1 C5 1 A5 1 F5 1 C5 1 F5 1 A4 1 C5 1 F5 1 C5 1 A5 1 F5 1 C5 1 F5 1 | B4 2 E5 2 G#5 4 E5 2 B4 2 G#4 4 | E4 1 G#4 1 B4 1 D5 1 E5 1 G#5 1 B5 1 D6 1 E6 8` },
    lead: { from: 8, voice: 'erhu', notes: `A5 6 G5 2 F5 4 C5 4 | B5 6 A5 2 G5 4 D5 4 | C6 4 B5 2 A5 2 E5 8 | G5 4 E5 4 C6 6 B5 2 | A5 6 F5 2 D5 4 F5 4 | A5 4 C6 4 F6 6 E6 2 | E6 6 D6 2 B5 4 G#5 4 | E5 14 - 2` },
    pad: [8, 16], gong: []
  },
  battle: {
    bpm: 172, intro: 2, level: .13,
    chords: 'E2 E2  E2 E2 C2 D2  E2 G2 A1 E2  E2 E2 C2 D2  E2 G2 B1 E2  C2 D2 E2 E2  C2 D2 G2 B1  E2 E2 C2 D2  E2 E2 A1 B1',
    minor: 'E A B',
    riff: { 0: '0.mm3.mm5.mm3.z.', 1: '0.0.0.0.00003.5.', 2: '0.mm3.mm5.mm3.z.', 4: '0.mm0.mm0.mm0.m.', 6: '0.mm3.mm5.mm3.z.', 7: '0.mm0.mm0.mm0.m.', 8: '0.mm3.mm5.mm3.m.', 9: '0.mm0.0.0...3.z.', 10: '0.mm3.mm5.mm3.z.', 12: '0.mm0.mm0.mm0.m.', 14: '0.mm3.mm5.mm3.z.', 15: '0.mm0.mm0.mm0.m.', 17: '0.mm0.0.0...0000', 18: '0.....0.0.....0.', 25: '0...0...0.0.0000', 26: '0...............', 29: '0...........3.5.', 30: '0.mm3.mm5.mm3.z.', 32: '0.mm0.mm0.mm0.m.', 33: '0.0.0.0.00000000' },
    drums: { 0: 'roll', 2: 'fast', 9: 'fill', 10: 'fast', 17: 'fill', 18: 'drive', 25: 'fill', 26: 'taiko', 29: 'roll', 30: 'fast', 33: 'fill' },
    lead: { from: 2, voice: 'suona', double: 18, notes: `E5 3 G5 3 A5 2 B5 6 A5 2 | G5 3 A5 3 G5 2 E5 8 | E5 3 G5 3 C6 2 B5 4 G5 4 | A5 3 F#5 3 D5 2 F#5 4 A5 4 | E5 3 G5 3 A5 2 B5 4 D6 4 | D6 6 B5 2 G5 4 B5 4 | A5 3 C6 3 A5 2 G5 2 E5 2 D5 2 G5 2 | E5 12 - 4 |
      E5 1 E5 1 - 1 G5 1 A5 2 G5 2 B5 4 A5 2 G5 2 | E5 1 E5 1 - 1 G5 1 A5 2 B5 2 D6 4 B5 4 | C6 3 B5 3 G5 2 E5 4 G5 4 | A5 3 B5 3 D6 2 A5 4 F#5 4 | B5 3 D6 3 E6 2 G6 4 E6 4 | D6 6 B5 2 G5 4 D6 4 | D#6 3 F#6 3 D#6 2 B5 4 F#5 4 | E5 12 - 4 |
      G5 4 C6 4 E6 6 D6 2 | D6 6 B5 2 A5 4 F#5 4 | G5 4 B5 4 E6 8 | E6 2 F#6 2 G6 4 F#6 2 E6 2 D6 2 B5 2 | C6 4 E6 4 G6 6 F#6 2 | F#6 4 D6 4 A5 4 D6 4 | B5 4 D6 4 G6 4 F#6 4 | D#6 8 B5 8 |
      - 16 | - 16 | - 16 | - 16` },
    solo: { from: 30, notes: `E5 1 G5 1 A5 1 B5 1 D6 1 B5 1 A5 1 G5 1 A5 1 B5 1 D6 1 E6 1 G6 1 E6 1 D6 1 B5 1 | E6 3 D6 1 B5 2 D6 2 E6 1 G6 1 E6 1 D6 1 B5 1 A5 1 G5 1 E5 1 | A5 1 C6 1 E6 1 A6 1 E6 1 C6 1 A5 1 C6 1 E6 1 A6 1 G6 1 E6 1 D6 1 C6 1 A5 1 G5 1 | B5 1 D#6 1 F#6 1 D#6 1 B5 1 D#6 1 F#6 1 A6 1 B6 8` },
    zheng: { from: 26, notes: `E5 1 G5 1 B5 1 G5 1 E6 1 B5 1 G5 1 B5 1 E5 1 G5 1 B5 1 G5 1 E6 1 B5 1 G5 1 B5 1 | D5 1 G5 1 A5 1 G5 1 D6 1 A5 1 G5 1 A5 1 E5 1 A5 1 B5 1 A5 1 E6 1 B5 1 A5 1 B5 1 | C5 1 E5 1 G5 1 E5 1 C6 1 G5 1 E5 1 G5 1 C5 1 E5 1 G5 1 E5 1 C6 1 G5 1 E5 1 G5 1 | D5 1 F#5 1 A5 1 F#5 1 D6 1 A5 1 F#5 1 A5 1 D6 1 F#6 1 A6 1 F#6 1 D6 1 F#6 1 A6 1 D7 1` },
    pad: [18, 30], gong: [2, 18]
  },
  crawl: { // 星空跑字：前 6 小節史詩行進，第 7 小節 (13.85 秒) 一聲鑼，留白給最後一句
    bpm: 104, intro: 0, level: .13, once: 3,
    chords: 'E2 C2 G2 D2 A1 B1 E2', minor: 'E A B',
    riff: { 0: '0.......0.......', 2: '0.......0...0...', 4: '0...0.0.0...0.0.', 5: '0...0...0.0.0000', 6: '0...............' },
    drums: { 0: 'taiko', 4: 'half', 5: 'roll', 6: 'end' },
    lead: { from: 0, voice: 'suona', notes: `- 4 E5 2 F#5 2 G5 6 F#5 2 | E5 4 G5 4 C6 6 B5 2 | B5 6 A5 2 G5 4 D5 4 | F#5 6 G5 2 A5 8 | C6 6 B5 2 A5 4 E5 4 | F#5 4 A5 4 B5 4 D#6 4 | E6 6 - 10` },
    zheng: { from: 0, notes: `E4 1 B4 1 E5 1 G5 1 B5 4 E4 1 B4 1 E5 1 G5 1 B5 4 | C4 1 G4 1 C5 1 E5 1 G5 4 C4 1 G4 1 C5 1 E5 1 G5 4 | G4 1 B4 1 D5 1 G5 1 B5 4 G4 1 B4 1 D5 1 G5 1 B5 4 | D4 1 A4 1 D5 1 F#5 1 A5 4 D4 1 A4 1 D5 1 F#5 1 A5 4 | A4 1 C5 1 E5 1 A5 1 C6 1 A5 1 E5 1 C5 1 A4 1 C5 1 E5 1 A5 1 C6 1 A5 1 E5 1 C5 1 | B4 1 D#5 1 F#5 1 B5 1 D#6 1 B5 1 F#5 1 D#5 1 B4 1 D#5 1 F#5 1 A5 1 B5 1 D#6 1 F#6 1 B6 1` },
    pad: [0, 7], gong: [0, 6]
  },
  boss: { // BOSS 登場 (js/entrance.js)：第 1 小節兩聲太鼓後漸強，第 2 小節 (1.33 秒) 對準落雷，第 3 小節 (2.67 秒) 收尾重擊
    bpm: 180, intro: 0, level: .17, once: 3,
    chords: 'E2 E2 E2', minor: 'E',
    riff: { 1: '0..0..0.8...7.6.', 2: '0...............' },
    drums: { 0: 'omen', 1: 'rage', 2: 'end' },
    lead: { from: 0, voice: 'suona', double: 1, notes: `- 8 B4 2 C5 2 D#5 2 F#5 2 | E6 6 G6 2 F6 4 D#6 4 | E6 16` },
    zheng: { from: 0, notes: `E4 1 - 3 E4 1 - 3 E4 1 F4 1 G4 1 B4 1 C5 1 D#5 1 F#5 1 B5 1 | E6 1 B5 1 G5 1 E5 1 E6 1 B5 1 G6 2 C6 2 F6 2 B5 2 D#6 2 | E6 16` },
    pad: [0, 3], gong: [1]
  },
  opening: { // 開場動畫 10 秒：每 1 秒換一位武將，9 秒 LOGO 重擊
    bpm: 120, intro: 0, level: .16, once: 3,
    chords: 'E2 E2 G2 A1 B1', minor: 'E A B',
    riff: { 0: '........0.mm0.mm', 1: '0.mm3.mm5.mm3.z.', 2: '0.mm0.mm0.mm3.5.', 3: '0.mm3.mm0.0.0.0.', 4: '0.0.0...5.......' },
    drums: { 0: 'roll', 1: 'fast', 3: 'drive', 4: 'opend' },
    lead: { from: 0, voice: 'suona', notes: `- 8 B4 2 E5 2 G5 2 A5 2 | B5 6 A5 2 G5 4 E5 4 | D6 6 B5 2 G5 4 B5 4 | C6 4 A5 4 E6 6 C6 2 | D#6 4 F#6 4 E6 8` },
    zheng: { from: 0, notes: `E5 1 B5 1 E6 2 - 4 E4 1 G4 1 A4 1 B4 1 D5 1 E5 1 G5 1 A5 1 | E5 1 G5 1 B5 1 G5 1 E6 1 B5 1 G5 1 B5 1 E5 1 G5 1 B5 1 G5 1 E6 1 B5 1 G5 1 B5 1 | D5 1 G5 1 B5 1 G5 1 D6 1 B5 1 G5 1 B5 1 D5 1 G5 1 B5 1 G5 1 D6 1 B5 1 G5 1 B5 1 | E5 1 A5 1 C6 1 A5 1 E6 1 C6 1 A5 1 C6 1 E5 1 A5 1 C6 1 A5 1 E6 1 C6 1 A5 1 C6 1 | B4 1 D#5 1 F#5 1 A5 1 B5 1 D#6 1 F#6 1 B6 1 E6 8` },
    pad: [0, 5], gong: [0, 4]
  },
  win: {
    bpm: 160, intro: 0, level: .16, once: 3,
    chords: 'G2 D2 C2 D2 E2 E2', minor: '',
    riff: { 0: '0..00.0.0..00.0.', 2: '0..00.0.0.0.0000', 4: '0...0...0...0.0.', 5: '0...............' },
    drums: { 0: 'rock', 3: 'fill', 4: 'fill', 5: 'end' },
    lead: { from: 0, voice: 'suona', double: 0, notes: `B5 2 B5 1 B5 1 B5 4 D6 4 G6 4 | F#6 6 D6 2 A5 8 | G5 2 G5 1 G5 1 C6 4 E6 4 G6 4 | F#6 3 G6 3 A6 2 F#6 8 | G#6 4 E6 4 G#6 4 B6 4 | E6 16` },
    zheng: { from: 4, notes: `E5 1 G#5 1 B5 1 E6 1 G#5 1 B5 1 E6 1 G#6 1 B5 1 E6 1 G#6 1 B6 1 E6 1 G#6 1 B6 1 E7 1 | E6 16` },
    pad: [0, 6], gong: [0, 5]
  },
  lose: {
    bpm: 84, intro: 0, level: .13, once: 3,
    chords: 'E2 A1 B1 E2', minor: 'E A',
    riff: { 0: '0...............', 2: '0.......0.......', 3: '0...............' },
    drums: { 0: 'toll', 3: 'end' },
    lead: { from: 0, voice: 'erhu', notes: `B5 6 A5 2 G5 4 E5 4 | A5 5 G5 1 E5 2 D5 2 C5 6 | B4 4 D#5 4 F#5 6 E5 2 | E5 16` },
    zheng: { from: 3, notes: 'E4 2 B4 2 E5 2 G5 2 B5 8' },
    pad: [0, 4], gong: [0]
  }
};
const Studio = {
  only: null,   // 單聽一軌：gtr、lead、zheng、bass、pad、drums
  midi(n) { const m = /^([A-G])(#?)(\d)$/.exec(n); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12; },
  async part(id, b0, b1) { // 一次算幾小節，太長會很慢
    const S = SONGS[id], Q = 60 / S.bpm / 4, bar = Q * 16, chords = S.chords.split(/\s+/), n = chords.length, end = n * bar, tail = 3;
    const ac = new OfflineAudioContext(2, Math.ceil(((b1 - b0) * bar + tail) * SR), SR), off = b0 * bar;
    const rate = ac.sampleRate, noise = ac.createBuffer(1, rate * 2, rate), nd = noise.getChannelData(0); let seed = 7 + b0 * 131; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
    const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, F = (type, f, q, to, gain) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (gain) b.gain.value = gain; if (to) b.connect(to); return b; }, P = (x, to) => { if (!ac.createStereoPanner) return G(1, to); const p = ac.createStereoPanner(); p.pan.value = x; p.connect(to); return p; };
    const hz = m => 440 * 2 ** ((m - 69) / 12), drive = (k, to) => { const w = ac.createWaveShaper(), c = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * k + .12) - Math.tanh(.12); } w.curve = c; w.oversample = '2x'; w.connect(to); return w; };
    const mix = G(.8, ac.destination);
    // 殘響
    const irn = Math.floor(rate * 1.5), ir = ac.createBuffer(2, irn, rate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irn; i++) d[i] = (R() * 2 - 1) * Math.exp(-i / rate * 4.6) * Math.min(1, i / 200); } const conv = ac.createConvolver(); conv.buffer = ir; conv.connect(G(.55, mix)); const rev = v => G(v, conv);
    const osc = (type, f, t, dur, to, det) => { const o = ac.createOscillator(); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type); o.frequency.value = f; if (det) o.detune.value = det; o.connect(to); o.start(t); o.stop(t + dur); return o; };
    const nz = (t, dur, to) => { const s = ac.createBufferSource(); s.buffer = noise; s.connect(to); s.start(t, R() * 1.2, dur + .02); return s; }, env = (t, v, dur, to, a = .002) => { const g = G(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); return g; };

    /* 吉他：根音、五度、八度合成一個波形，左右各彈一次；先失真再過音箱濾波 */
    const re = new Float32Array(64), im = new Float32Array(64); for (let k = 1; k < 30; k++) [[2, 1], [3, .85], [4, .6]].forEach(([m, a]) => { if (m * k < 64) im[m * k] += a / k; }); const power = ac.createPeriodicWave(re, im);
    const amp = [-.72, .72].map(p => { const pan = P(p, G(.25 * (S.soft || 1), mix)); pan.connect(rev(.1)); const lp = F('lowpass', 4600, .8, pan), pk = F('peaking', 2300, 1, lp, 5), md = F('peaking', 480, .9, pk, -4), hp = F('highpass', 95, .7, md); return drive(7, hp); });
    const on = k => !Studio.only || Studio.only === k; const chord = (t, m, dur, mute, acc) => on("gtr") && amp.forEach((a, i) => { const lp = F('lowpass', mute ? 850 : 5200, .9, a), g = G(0, lp), j = t + (i ? .006 : 0) + R() * .003, v = (mute ? .5 : .62) * acc; g.gain.setValueAtTime(0, j); g.gain.linearRampToValueAtTime(v, j + .003); if (mute) g.gain.exponentialRampToValueAtTime(.004, j + Math.min(.13, dur * 1.3)); else { g.gain.setTargetAtTime(v * .45, j + .03, .5); g.gain.setTargetAtTime(0, j + dur - .012, .008); } osc(power, hz(m) / 2, j, dur + .06, g, i ? 7 : -7); });
    /* 主奏 */
    const echo = ac.createDelay(1); echo.delayTime.value = Q * 3; const fb = G(.3, echo); echo.connect(fb); echo.connect(G(.32, mix)); const bus = { suona: G(.29, mix), erhu: G(.36, mix), gtr: G(.15, mix) }; Object.values(bus).forEach(b => { b.connect(G(.55, echo)); b.connect(rev(.4)); });
    const suIn = F('highpass', 380, .7, F('peaking', 1150, 1.6, F('peaking', 2900, 2, F('lowpass', 6200, .7, bus.suona), 7), 8)), erIn = F('highpass', 240, .7, F('peaking', 900, 2.2, F('peaking', 2500, 1.4, F('lowpass', 4300, .7, bus.erhu), 4), 6)), gtIn = drive(5, F('highpass', 220, .7, F('peaking', 1500, 1, F('lowpass', 4400, .8, bus.gtr), 5)));
    const sing = (kind, t, m, dur, prev) => { if (!on("lead")) return; // 滑音進入、長音才加顫音
      const f = hz(m), inn = { suona: suIn, erhu: erIn, gtr: gtIn }[kind], g = G(0, inn), a = { suona: .02, erhu: .05, gtr: .006 }[kind], v = { suona: .34, erhu: .4, gtr: .5 }[kind], L = dur * .96; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(v * .78, t + a, .16); g.gain.setTargetAtTime(0, t + L - .02, .018);
      const O = [osc('sawtooth', f, t, dur + .1, g, -5), osc(kind === 'suona' ? 'square' : 'sawtooth', f, t, dur + .1, g, 6)], from = prev && Math.abs(prev - m) < 6 && kind === 'erhu' ? hz(prev) : f * (kind === 'gtr' ? .944 : .97); O.forEach(o => { o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + (kind === 'erhu' ? .07 : .045)); });
      if (dur > .26) { const l = ac.createOscillator(), d = G(0); l.frequency.value = kind === 'erhu' ? 5.6 : 6.3; d.gain.setValueAtTime(0, t + .14); d.gain.linearRampToValueAtTime(kind === 'erhu' ? 34 : 24, t + Math.min(dur, .5)); l.connect(d); O.forEach(o => d.connect(o.detune)); l.start(t); l.stop(t + dur + .1); }
    };
    /* 古箏：撥弦模型 */
    const zbus = G(1.25, mix); zbus.connect(rev(.45)); zbus.connect(G(.35, echo)); const ks = {}, pluck = (t, m, v) => { if (!on("zheng")) return;
      const b = ks[m] || (ks[m] = (() => { const N = rate / hz(m), L = Math.floor(rate * 1.3), B = ac.createBuffer(1, L, rate), d = B.getChannelData(0), n0 = Math.floor(N - .5), fr = N - .5 - n0, line = new Float32Array(n0 + 2); let p = 0; for (let i = 0; i < n0 + 1; i++) line[i] = (R() * 2 - 1) * (i % 7 ? .7 : 1); const Z = n0 + 1; let x1 = 0; for (let i = 0; i < L; i++) { const a = line[p], c = line[(p + 1) % Z], y = a * fr + c * (1 - fr); d[i] = a * Math.min(1, (L - i) / 900); const w = .996 * (.5 * y + .5 * x1); x1 = y; line[p] = w; p = (p + 1) % Z; } return B; })());
      const s = ac.createBufferSource(); s.buffer = b; const g = G(v, P(clamp((m - 74) / 26, -.5, .5), zbus)); s.connect(g); s.start(t);
    };
    /* 貝斯、弦樂、打擊 */
    const bassOut = drive(2, F('lowpass', 1100, .8, G(.42, mix))), bass = (t, m, dur, v) => { if (!on("bass")) return; const g = env(t, v, dur + .05, bassOut, .004), f = hz(m); osc('sawtooth', f, t, dur + .06, F('lowpass', 620, 2, g)); osc('sine', f, t, dur + .06, g); };
    const strOut = F('lowpass', 2100, .6, G(.09, mix)); strOut.connect(rev(.13)); const strings = (t, m, dur) => { if (!on("pad")) return; const g = G(0, strOut); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .12); g.gain.setValueAtTime(.5, t + dur - .06); g.gain.linearRampToValueAtTime(0, t + dur + .08); [-9, 8].forEach(d => osc('sawtooth', hz(m), t, dur + .1, g, d)); };
    const dr = G(on("drums") ? .9 : 0, mix), room = rev(.22); dr.connect(room);
    const K = { // 鼓組與太鼓
      kick(t, v = 1) { const g = env(t, .95 * v, .24, dr), o = osc('sine', 160, t, .26, g); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(46, t + .09); nz(t, .012, env(t, .5 * v, .014, F('highpass', 1800, .7, dr))); },
      snare(t, v = 1) { nz(t, .2, env(t, .62 * v, .19, F('bandpass', 2600, .5, dr))); nz(t, .07, env(t, .4 * v, .07, F('highpass', 5200, .7, dr))); const o = osc('triangle', 210, t, .12, env(t, .55 * v, .11, dr)); o.frequency.exponentialRampToValueAtTime(150, t + .08); },
      hat(t, v = 1, open) { nz(t, open ? .2 : .05, env(t, .17 * v, open ? .2 : .045, F('highpass', 8200, .8, dr))); },
      crash(t, v = 1) { nz(t, 1.3, env(t, .34 * v, 1.3, F('highpass', 4300, .5, dr))); nz(t, .8, env(t, .2 * v, .8, F('bandpass', 6200, 2, dr))); },
      tom(t, f, v = 1) { const o = osc('sine', f * 1.5, t, .28, env(t, .8 * v, .26, dr)); o.frequency.exponentialRampToValueAtTime(f, t + .08); nz(t, .03, env(t, .25 * v, .03, F('bandpass', 1500, 1, dr))); },
      taiko(t, v = 1) { const g = env(t, 1 * v, .6, dr), o = osc('sine', 120, t, .62, g); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(58, t + .12); nz(t, .06, env(t, .5 * v, .06, F('lowpass', 900, 1, dr))); g.connect(room); },
      rim(t, v = 1) { osc('triangle', 860, t, .05, env(t, .3 * v, .045, dr)); nz(t, .02, env(t, .2 * v, .02, F('bandpass', 3200, 2, dr))); },
      gong(t) { [[98, .3], [147, .2], [231, .16], [318, .12], [422, .09], [587, .05]].forEach(([f, v], i) => osc('sine', f, t, 2.6, env(t, v * .7, 2.5 - i * .25, mix, .012 + i * .02), i * 3)); nz(t, 1.6, env(t, .1, 1.6, F('bandpass', 900, .7, mix), .06)); }
    };
    const BEAT = { // 每格一個十六分音符
      rock: ['K..kS..k.kK.S...', 'h.h.h.h.h.h.h.o.'], half: ['K.....k.S.....k.', 'h.h.h.h.h.h.h.h.'], groove: ['K..k..k.S..k..k.', 'h.hhh.h.h.hhh.o.'], fast: ['K.k.S.kkK.k.S.k.', 'h.h.h.h.h.h.h.h.'], drive: ['K.K.S.K.K.K.S.K.', 'o...o...o...o...'],
      fill: ['K..kS..kSsS1223S', 'h.h.h.h.........'], taiko: ['T..t..T.T..tT.tt', '....r.......r...'], roll: ['T.t.T.t.TtTtSSSS', '................'], omen: ['T...T...t.t.TTSS', '................'], rage: ['K..KT.K.K.T.S1S3', 'o...o...o...o...'], toll: ['T...............', '................'], opend: ['S.S.12S3K.......', 'o...............'], end: ['K...............', '................']
    };
    const hit = (ch, t) => { if (ch === 'K') K.kick(t); if (ch === 'k') K.kick(t, .72); if (ch === 'S') K.snare(t); if (ch === 's') K.snare(t, .5); if (ch === 'T') K.taiko(t); if (ch === 't') K.taiko(t, .5); if (ch === 'r') K.rim(t); if (ch === 'h') K.hat(t, .8 + R() * .3); if (ch === 'o') K.hat(t, 1.2, 1); if ('123'.includes(ch)) K.tom(t, [0, 190, 140, 100][ch]); };
    const latest = (o, i) => { let v = null; for (const k in o) if (+k <= i) v = o[k]; return v; }, minor = (S.minor || '').split(' ');
    for (let i = b0; i < b1; i++) {
      const t0 = i * bar - off, root = this.midi(chords[i]), beat = latest(S.drums, i), B = BEAT[beat]; [...B[0]].forEach((c, k) => hit(c, t0 + k * Q)); [...B[1]].forEach((c, k) => hit(c, t0 + k * Q)); if (beat === 'fast' && i % 2 === 0) { K.taiko(t0, .5); K.taiko(t0 + Q * 6, .3); }
      const sect = S.drums[i] && !/taiko|roll|fill|toll|omen/.test(S.drums[i]); if (sect || S.drums[i - 1] === 'fill') K.crash(t0); if (beat === 'end') K.crash(t0, 1.2); if (S.gong.includes(i)) K.gong(t0);
      // 吉他與貝斯
      const rf = latest(S.riff, i); if (rf) for (let k = 0; k < 16; k++) { const c = rf[k]; if (c === '.') continue; let e = k + 1; while (e < 16 && rf[e] === '.') e++; const mute = c === 'm', add = mute ? 0 : c === 'z' ? -2 : parseInt(c, 13), long = S.once && i === n - 1, d = (e - k) * Q + (long ? 1.6 : 0); chord(t0 + k * Q, root + add + (root < 40 ? 12 : 0), d, mute, k % 4 ? .9 : 1); bass(t0 + k * Q, root + add - (root > 43 ? 12 : 0), Math.min(d, .5), k % 4 ? .5 : .62); }
      else bass(t0, root, bar * .5, .5);
      // 弦樂和弦
      if (i >= S.pad[0] && i < S.pad[1]) { const nm = chords[i].replace(/\d/, ''), m3 = S.minor && minor.includes(nm) && !(nm === 'B' || nm === 'E' && S.minor[0] === 'A') ? 3 : 4; [24, 24 + m3, 31, 36].forEach(x => strings(t0, root + x, bar + (S.once && i === n - 1 ? 1.4 : 0))); }
    }
    const line = (T, fn) => { if (!T) return; const tk = T.notes.replace(/\|/g, ' ').trim().split(/\s+/); let k = T.from * 16, prev = 0; for (let j = 0; j < tk.length; j += 2) { const d = +tk[j + 1]; if (tk[j] !== '-') { const m = this.midi(tk[j]); if (k / 16 >= b0 && k / 16 < b1) fn(k * Q - off, m, d * Q + (S.once && k + d >= n * 16 ? 1.2 : 0), prev, k / 16); prev = m; } else prev = 0; k += d; } };
    line(S.lead, (t, m, d, p, b) => { sing(S.lead.voice, t, m, d, p); if (S.lead.double != null && b >= S.lead.double) sing('gtr', t, m - 12, d, p); }); line(S.solo, (t, m, d, p) => sing('gtr', t, m, d, p)); line(S.zheng, (t, m) => pluck(t, m, .5));

    return ac.startRendering();
  },
  async render(id) {
    const S = SONGS[id], bar = 240 / S.bpm, n = S.chords.split(/\s+/).length, E = Math.round(n * bar * SR), I = Math.round(S.intro * bar * SR), tail = Math.round((S.once ? 3 : EXTRA) * SR), len = E + tail, L = [0, 1].map(() => new Float32Array(E + 4 * SR));
    for (let b = 0; b < n; b += 2) { const a = await this.part(id, b, Math.min(n, b + 2)), o = Math.round(b * bar * SR); L.forEach((d, c) => { const s = a.getChannelData(c); for (let i = 0; i < s.length && o + i < d.length; i++) d[o + i] += s[i]; }); }
    if (!S.once) L.forEach(d => { const t = d.slice(E); for (let i = 0; i < t.length && I + i < E; i++) d[I + i] += t[i]; for (let i = 0; i < d.length - E; i++) d[E + i] = d[I + i]; }); // 尾音疊回循環起點
    const oc = new OfflineAudioContext(2, len, SR), b = oc.createBuffer(2, len, SR); L.forEach((d, c) => b.copyToChannel(d.subarray(0, len), c)); const s = oc.createBufferSource(), c = oc.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 3; c.attack.value = .004; c.release.value = .16; s.buffer = b; s.connect(c).connect(oc.destination); s.start();
    const a = await oc.startRendering(), ch = [0, 1].map(i => a.getChannelData(i)); let sum = 0; ch.forEach(d => { for (const v of d) sum += v * v; }); const k = S.level * 1.35 / Math.sqrt(sum / len / 2); ch.forEach(d => { for (let i = 0; i < len; i++) { const x = d[i] * k; d[i] = Math.abs(x) < .6 ? x : Math.sign(x) * (.6 + .36 * Math.tanh((Math.abs(x) - .6) / .36)); } if (S.once) for (let i = 0, f = SR * 4; i < f; i++) d[len - 1 - i] *= (i / f) ** 1.6; }); // 軟性限幅，不破音
    return a;
  },
  async encode(a, rate = 128000) { // AAC (ADTS)：手機、電腦瀏覽器都能解
    const out = [], e = new AudioEncoder({ output: c => { const u = new Uint8Array(c.byteLength); c.copyTo(u); out.push(u); }, error: x => { throw x; } }); e.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: rate, aac: { format: 'adts' } });
    const N = 4096, L = a.getChannelData(0), R = a.getChannelData(1); for (let i = 0; i < a.length; i += N) { const n = Math.min(N, a.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n)); d.set(R.subarray(i, i + n), n); const x = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / SR * 1e6), data: d }); e.encode(x); x.close(); }
    await e.flush(); return new Blob(out, { type: 'audio/aac' });
  }
};
