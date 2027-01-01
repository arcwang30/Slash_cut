/* 檢查武將動作會不會擋臉 (不隨遊戲載入)。在遊戲頁面：FaceCheck(['guanyu', …]) → 每個動作最多擋住臉部幾 %。
   臉 = 頭中心往下到嘴巴的橢圓；把手臂、手與工具的三角形從正面投影到 36×36 的格子上計算。 */
window.FaceCheck = (ids, opt = {}) => {
  const T = THREE, N = 36, RX = 74, UP = 42, DN = 84, out = {}, v = new T.Vector3(), grid = new Uint8Array(N * N), inFace = new Uint8Array(N * N); let area = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) / N * 2 - 1, y = (j + .5) / N * 2 - 1; if (x * x + y * y < 1) { inFace[j * N + i] = 1; area++; } }
  for (const id of ids) {
    const m = opt.model ? opt.model(gen(id)) : G3.general(gen(id)), sc = m.scale.x, res = {}; m.scale.setScalar(1); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0);
    const arm = new Set(); m.skeleton.bones.forEach((b, i) => { for (let p = b; p && p !== m; p = p.parent) if (p.userData.arm || /^(arm|fore|hand)[LR]$/.test(p.name)) { arm.add(i); break; } });
    const parts = []; m.traverse(o => {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; let h = o, hand = false; for (; h && h !== m; h = h.parent) if (h === m.tool || h.isBone && /^hand[LR]$|^fore[LR]$|^arm[LR]$/.test(h.name)) { hand = true; break; }
      const g = o.geometry, ix = g.index ? g.index.array : [...Array(g.attributes.position.count).keys()], tri = []; if (!hand && !o.isSkinnedMesh) return;
      const sj = g.attributes.skinIndex, sw = g.attributes.skinWeight, skin = !hand && o.isSkinnedMesh, mine = k => { let a = 0; for (let q = 0; q < 4; q++) if (arm.has(sj.array[k * 4 + q])) a += sw.array[k * 4 + q]; return a > .5; };
      for (let k = 0; k < ix.length; k += 3) if (!skin || mine(ix[k])) tri.push(ix[k], ix[k + 1], ix[k + 2]); if (tri.length) parts.push({ o, tri, skin });
    });
    const cover = () => {
      m.updateMatrixWorld(true); m.skeleton.update(); grid.fill(0); m.head.getWorldPosition(v); const hx = v.x, hy = v.y, hz = v.z;
      for (const p of parts) {
        let vis = true; for (let q = p.o; q && q !== m; q = q.parent) if (!q.visible) vis = false; if (!vis) continue; const P = p.o.geometry.attributes.position, C = new Map(), at = k => { let a = C.get(k); if (!a) { v.fromBufferAttribute(P, k); if (p.skin) p.o.boneTransform(k, v); v.applyMatrix4(p.o.matrixWorld); a = [(v.x - hx + RX) / (2 * RX) * N, (hy + UP - v.y) / (UP + DN) * N, v.z - hz]; C.set(k, a); } return a; };
        for (let k = 0; k < p.tri.length; k += 3) {
          const a = at(p.tri[k]), b = at(p.tri[k + 1]), c = at(p.tri[k + 2]); if (a[2] + b[2] + c[2] < 90) continue; const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(N - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(N - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
          if (x0 > x1 || y0 > y1) continue; const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-6) continue;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5 - a[0], py = y + .5 - a[1], s = (px * (c[1] - a[1]) - (c[0] - a[0]) * py) / d, t = ((b[0] - a[0]) * py - px * (b[1] - a[1])) / d; if (s >= -.02 && t >= -.02 && s + t <= 1.02) grid[y * N + x] = 1; }
        }
      } let n = 0; for (let i = 0; i < grid.length; i++) n += grid[i] & inFace[i]; return Math.round(n / area * 100);
    };
    const run = (name, T0, dt, f) => { let w = 0, at = 0, sum = 0, n = 0; for (let t = 0; t < T0; t += dt) { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.pose(50 + t, f(t)); if (t < .35 && name !== 'cut1' && name !== 'cut2') continue; const k = cover(); n++; sum += k; if (k > w) { w = k; at = t; } } res[name] = w ? `${w}%@${at.toFixed(2)} 平均${Math.round(sum / n)}` : 0; };
    const acts = opt.acts || ['idle', 'cut1', 'cut2', 'happy', 'scared'];
    acts.forEach(a => a.startsWith('cut') ? run(a, .72, .03, t => ({ swing: Math.min(1, t / .62), dir: a === 'cut1' ? 1 : -1, act: t < .62 ? 'slash' : 'idle', expr: 'cool' })) : run(a, a === 'idle' ? 6 : 3.4, .09, t => ({ swing: 1, act: a, expr: 'cool' }))); (opt.talk || []).forEach(a => run('talk:' + a, 2.5, .09, t => ({ swing: 1, expr: 'cool', talk: a }))); m.scale.setScalar(sc); out[id] = res;
  } return out;
};
