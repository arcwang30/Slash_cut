/* 武將喊聲：以聲帶氣流模型 (LF) + 口腔共振 + 氣息噪音即時合成，男女各一套，並依武將微調音高與沙啞度。
   想換成真人配音：把檔案放進專案，填到 VOICE_FILES 即可 (需經由網站開啟，直接開檔案時瀏覽器不允許讀取)。 */
const VOICE_FILES = {
  male:   { attack: [], heavy: [], musou: [] },   // 例: attack: ['voice/m_attack1.mp3', 'voice/m_attack2.mp3']
  female: { attack: [], heavy: [], musou: [] }
};
/* sex 性別, pitch 音高倍率, rough 沙啞 0~1, size 聲道長短 (越小聲音越厚) */
const VOICES = {
  guanyu:   { sex: 'male',   pitch: .88, rough: .22, size: .96 },
  zhangfei: { sex: 'male',   pitch: .96, rough: .55, size: .93 },
  caocao:   { sex: 'male',   pitch: 1.0, rough: .16, size: 1.0 },
  xiahou:   { sex: 'male',   pitch: .93, rough: .38, size: .97 },
  zhouyu:   { sex: 'male',   pitch: 1.2, rough: .06, size: 1.05 },
  sunshang: { sex: 'female', pitch: 1.0, rough: .05, size: 1.0 },
  zhaoyun:  { sex: 'male',   pitch: 1.12, rough: .08, size: 1.02 },
  zhuge:    { sex: 'male',   pitch: 1.04, rough: .05, size: 1.02 },
  yueying:  { sex: 'female', pitch: .94, rough: .08, size: .98 },
  zhangliao: { sex: 'male',  pitch: .9, rough: .28, size: .96 },
  xuchu:    { sex: 'male',   pitch: .82, rough: .45, size: .91 },
  zhenji:   { sex: 'female', pitch: .9, rough: .03, size: .97 },
  sunce:    { sex: 'male',   pitch: 1.08, rough: .3, size: .99 },
  ganning:  { sex: 'male',   pitch: 1.0, rough: .42, size: .97 },
  xiaoqiao: { sex: 'female', pitch: 1.14, rough: .04, size: 1.05 }
};
/* 台詞：音素 + 秒數。大寫 A 為拉長的喊聲 */
const SHOUTS = {
  male: {
    attack: [['哈！', 'h.06 a.26'], ['喝啊！', 'h.05 o.05 a.25'], ['せい！', 's.09 e.13 i.12'], ['とう！', 't.05 o.27'], ['殺！', 'S.10 a.27']],
    heavy:  [['おりゃあ！', 'o.12 r.03 y.05 a.42'], ['とりゃあ！', 't.05 o.08 r.03 y.05 a.44']],
    musou:  [['うおおおらぁ！', 'u.12 o.62 r.04 a.62']]
  },
  female: {
    attack: [['哈！', 'h.06 a.23'], ['やあ！', 'y.07 a.25'], ['せい！', 's.09 e.12 i.12'], ['えい！', 'e.12 i.16'], ['殺！', 'S.10 a.24']],
    heavy:  [['てやあ！', 't.05 e.08 y.06 a.42'], ['はああっ！', 'h.08 a.48']],
    musou:  [['はああああ…やあ！', 'h.10 a.70 y.08 a.50']]
  }
};

const Voice = {
  cache: {}, last: -9, hold: 0, lastText: '', lastBuf: null, src: null, volume: 1.05, SR: 44100, TAKES: { attack: 3, heavy: 2, musou: 2 },
  // 男聲共振峰 (Hz)；女聲整體上移。第 6 個以後是固定的高頻共振，少了它聲音會悶、像機器
  F: { a: [860, 1300, 2650, 3450, 4300], e: [570, 1850, 2600, 3500, 4350], i: [360, 2200, 2900, 3600, 4450], o: [570, 930, 2550, 3350, 4250], u: [400, 1150, 2400, 3300, 4250], r: [440, 1350, 1850, 3250, 4250], y: [340, 2120, 2850, 3550, 4450] }, HI: [5350, 6400, 7500],

  /* LF 聲門波形表：0 = 鬆、帶氣音，6 = 用力緊壓 */
  pulses() {
    if (this.tab) return this.tab; const M = 2048;
    return this.tab = [2.3, 1.9, 1.55, 1.2, .92, .7, .5].map(rd => {
      const ra = (4.8 * rd - 1) / 100, rk = (22.4 + 11.8 * rd) / 100, rg = rk / (4 * (.11 * rd / (.5 + 1.2 * rk) - ra)), tp = 1 / (2 * rg), te = tp * (1 + rk), wg = Math.PI / tp; let ep = 1 / ra; for (let i = 0; i < 30; i++) ep = (1 - Math.exp(-ep * (1 - te))) / ra;
      const wave = al => { const o = new Float32Array(M + 1), k = -1 / (Math.exp(al * te) * Math.sin(wg * te)); let sum = 0; for (let i = 0; i <= M; i++) { const t = i / M; o[i] = t < te ? k * Math.exp(al * t) * Math.sin(wg * t) : -(Math.exp(-ep * (t - te)) - Math.exp(-ep * (1 - te))) / (ep * ra); if (i < M) sum += o[i]; } return { o, sum }; };
      let lo = -20, hi = 60; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; wave(m).sum > 0 ? lo = m : hi = m; } return { w: wave((lo + hi) / 2).o, te };
    });
  },

  synth(g, type, script) {
    const sr = this.SR, v = VOICES[g] || VOICES.guanyu, fem = v.sex === 'female', F = this.F, tab = this.pulses(), scale = (fem ? 1.17 : 1) * v.size * rnd(.985, 1.015), gs = () => Math.random() + Math.random() + Math.random() - 1.5;
    const seg = script.split(' ').map(s => ({ p: s[0], d: parseFloat(s.slice(1)) * rnd(.88, 1.14) })), tail = type === 'attack' ? .13 : .22, total = seg.reduce((a, s) => a + s.d, 0) + tail, N = Math.ceil(total * sr), out = new Float32Array(N);
    let t0 = 0; seg.forEach((s, i) => { const nx = seg.slice(i).find(k => F[k.p]) || seg[i - 1]; s.f = [...(F[s.p] || F[nx.p]), ...this.HI].map((f, j) => f * scale * (1 + gs() * (j < 2 ? .04 : .025))); s.t = t0; t0 += s.d; s.v = 'hsSt'.includes(s.p) ? 0 : s.p === 'r' ? .35 : 1; s.h = { h: 1, s: .05, S: .1, t: .55 }[s.p] || 0; });
    const end = t0, vs = seg.find(s => s.v).t, len = end - vs, base = (fem ? 318 : 165) * v.pitch * rnd(.94, 1.08), peak = { attack: 1.6, heavy: 1.75, musou: 1.95 }[type] * rnd(.94, 1.06), up = (type === 'musou' ? .55 : .2) * rnd(.8, 1.25), fall = (type === 'attack' ? .74 : .86) * rnd(.92, 1.08), brk = v.rough > .3 || type !== 'attack' ? rnd(.45, .7) : 2;
    // 音高：由下往上衝，再隨氣用完而掉落
    const pitch = u => base * (u < up ? lerp(.86, peak, 1 - (1 - u / up) ** 2.2) : lerp(peak, fall, ((u - up) / (1 - up)) ** 1.8));
    // 用力程度：決定音量、音色亮度、沙啞度一起變化 (真人是連動的)
    const effort = u => u < 0 ? 0 : u < up ? lerp(.45, 1, Math.sqrt(u / up)) : lerp(1, type === 'musou' ? .62 : .35, ((u - up) / (1 - up)) ** 1.6);
    const NF = 8, R = Array.from({ length: NF }, () => ({ y1: 0, y2: 0, a: 0, b: 0, c: 0 })), BW = [95, 110, 150, 200, 260, 420, 560, 720], c1 = seg[0].f.slice(), cur = seg[0].f.slice();
    let ph = 0, amp = 0, asp = 0, per = 1, shim = 1, drift = 0, cyc = 0, sub = 0, subN = 2, flut = 0, nl = 0, ns = 0, s1 = 0, s2 = 0, hp = 0, hx = 0, pr = 0, E = 0, op = 0;
    for (let i = 0; i < N; i++) {
      const t = i / sr, u = (t - vs) / len; let k = seg.length - 1; while (k > 0 && seg[k].t > t) k--; const s = seg[k], done = t > end;
      if (i % 8 === 0) {
        E = done ? .2 : effort(u); const c = 1 - Math.exp(-8 / sr / (s.p === 'r' ? .005 : .012)), f0 = pitch(clamp(u, 0, 1));
        for (let j = 0; j < NF; j++) { c1[j] += (s.f[j] - c1[j]) * c; cur[j] += (c1[j] - cur[j]) * c; let f = cur[j], b = BW[j] * (fem ? 1.12 : 1) * (1 + (1 - E) * .5); if (j === 0) { f = Math.max(f * (1 + .1 * E), f0 * 1.04) * (1 + .05 * op); b *= 1 + 1.3 * op; } // 聲門打開時第一共振峰會變寬
          const r = Math.exp(-Math.PI * b / sr), q = R[j]; q.c = -r * r; q.b = 2 * r * Math.cos(TAU * Math.min(f, sr * .45) / sr); q.a = 1 - q.b - q.c; }
        flut += gs() * .012 - flut * .012;
      }
      amp += ((done ? 0 : s.v * (.25 + .75 * E)) - amp) / (sr * (done ? .022 : u < .1 ? .009 : .006)); asp += ((done ? .3 * Math.exp(-(t - end) / (tail * .35)) : s.h + .06 + (1 - E) * .12) - asp) / (sr * .009);
      // 每一次聲帶開合都略有不同：慢漂移 + 快抖動 + 用力時的次諧波 (破音)
      let y = 0, pre = 0; const inc = pitch(clamp(u, 0, 1)) * per * (1 + flut) / sr, T = clamp(E * 5.6 + v.rough * .4, 0, 5.99), a = T | 0, m = T - a;
      for (let h = 0; h < 2; h++) { ph += inc / 2; if (ph >= 1) { ph -= 1; cyc++; drift = drift * .86 + gs() * .006; per = 1 + drift + gs() * (.007 + v.rough * .035 * E); if (Math.random() < .05) subN = Math.random() < .7 ? 2 : 3; const w = (u > brk ? .22 : .05) + v.rough * .55; sub += (E * w * rnd(.4, 1.3) - sub) * .3; shim = (1 + gs() * (.07 + v.rough * .16)) * (cyc % subN ? 1 : 1 - Math.min(.7, sub)); } const x = ph * 2048, n = x | 0, z = x - n, A = tab[a].w, B = tab[a + 1].w; pre += (A[n] + (A[n + 1] - A[n]) * z) * (1 - m) + (B[n] + (B[n + 1] - B[n]) * z) * m; }
      op = ph < tab[a].te ? Math.sin(Math.PI * ph / tab[a].te) : 0; const w = Math.random() * 2 - 1; nl += (w - nl) * .7; ns = w - nl * .45;
      y = pre * .5 * amp * shim + ns * (asp * .55 * (amp > .08 ? .3 + .9 * op : 1) + amp * (.035 + v.rough * .1) * (.25 + op));
      for (let j = 0; j < NF; j++) { const q = R[j], z = q.a * y + q.b * q.y1 + q.c * q.y2; q.y2 = q.y1; q.y1 = z; y = z; }
      if ('sSt'.includes(s.p)) { const q = (t - s.t) / s.d, e = s.p === 't' ? Math.exp(-q * 9) : Math.sin(Math.PI * clamp(q, 0, 1)) ** .7, fc = (s.p === 'S' ? 3000 : s.p === 's' ? 6800 : 4200) * (fem ? 1.12 : 1), r = .86, z = w * .2 + 2 * r * Math.cos(TAU * fc / sr) * s1 - r * r * s2; s2 = s1; s1 = z; y += z * e * (s.p === 't' ? .3 : .12); }
      const br = y - (.8 + .12 * E) * pr; pr = y; hp = .988 * (hp + br - hx); hx = br; out[i] = hp; // 越用力，中高頻越亮
    }
    let pk = 0; for (const x of out) pk = Math.max(pk, Math.abs(x)); pk = pk || 1; let q = 0; for (let i = 0; i < N; i++) { out[i] = Math.tanh(out[i] / pk * 1.7); q = Math.max(q, Math.abs(out[i])); }
    const fo = Math.round(sr * .03); for (let i = 0; i < N; i++) out[i] *= .92 / q * Math.min(1, (N - i) / fo, i / 60); return out;
  },
  take(g, type, n) { const ac = Sound.ac, [text, script] = SHOUTS[VOICES[g].sex][type][n], d = this.synth(g, type, script), b = ac.createBuffer(1, d.length, this.SR); b.copyToChannel(d, 0); return { text, b }; },
  /* 每句台詞錄多個版本，輪流播放，聽起來才不會像同一段音檔重播 */
  buffers(g, type) {
    if (!VOICES[g]) g = 'guanyu'; const k = g + type; if (this.cache[k]) return this.cache[k]; const S = SHOUTS[VOICES[g].sex][type], L = this.cache[k] = [this.take(g, type, Math.floor(Math.random() * S.length))]; let real = false;
    const files = VOICE_FILES[VOICES[g].sex][type]; if (files.length) Promise.all(files.map(f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); }).then(a => Sound.ac.decodeAudioData(a)).then(b => ({ text: '♪' + f, b })))).then(r => { real = true; this.cache[k] = r; }).catch(e => console.warn('配音檔載入失敗，改用合成喊聲', e));
    for (let i = 0; i < S.length * this.TAKES[type]; i++) setTimeout(() => { if (!real) L.push(this.take(g, type, i % S.length)); }, 90 + i * 70); return L;
  },
  prepare(g) { this.last = -9; this.hold = 0; for (const k in this.cache) if (!k.startsWith(g.id)) delete this.cache[k]; ['attack', 'heavy', 'musou'].forEach((t, i) => setTimeout(() => { if (Sound.ac) this.buffers(g.id, t); }, 60 + i * 60)); },
  /* 木造店面的空間感：讓人聲「站在場景裡」而不是貼在喇叭上 */
  room() {
    if (this.bus) return this.bus; const ac = Sound.ac, sr = ac.sampleRate, n = Math.round(sr * .38), ir = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += ((Math.random() * 2 - 1) - l) * (.55 * Math.exp(-t * 6) + .08); d[i] = t < .006 ? 0 : l * Math.exp(-t / .07); } for (let j = 0; j < 7; j++) d[Math.round(sr * rnd(.007, .045))] += rnd(.25, .6) * (Math.random() < .5 ? -1 : 1); }
    const bus = this.bus = ac.createGain(), cv = ac.createConvolver(), wet = ac.createGain(); cv.buffer = ir; wet.gain.value = .3; bus.connect(Sound.out); bus.connect(cv).connect(wet).connect(Sound.out); return bus;
  },
  /* gap: 與上一聲的最短間隔；大招與連斬可以打斷前一聲 */
  say(g, type, gap = .42) {
    const ac = Sound.ac; if (!ac || !Sound.on || !g) return false; const now = ac.currentTime; if (type === 'attack' && now < this.last + gap) return false; if (type === 'heavy' && now < this.hold) return false;
    const L = this.buffers(g.id, type), Q = L.filter(x => x.b !== this.lastBuf), P = Q.filter(x => x.text !== this.lastText), c = pick(P.length ? P : Q.length ? Q : L); if (this.src) { this.src.g.gain.setTargetAtTime(0, now, .015); try { this.src.s.stop(now + .08); } catch (e) {} }
    const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = c.b; s.playbackRate.value = rnd(.985, 1.015); a.gain.value = this.volume * (type === 'attack' ? rnd(.75, .9) : 1); s.connect(a).connect(this.room()); s.start(now); this.src = { s, g: a }; this.lastText = c.text; this.lastBuf = c.b;
    this.last = now + (type === 'attack' ? 0 : c.b.duration * .75); this.hold = type === 'musou' ? now + c.b.duration * .8 : now + (type === 'heavy' ? .3 : .07); return c.text;
  }
};
