/* 3D 效能工具：把不會各自移動的零件合併成少數幾個網格，手機每幀要下的繪圖指令就少很多。
   bake(root, keep)：root 底下的零件依「錨點」合併；錨點 = 骨頭、keep 裡會自己動或會切換顯示的物件。
   隱藏的零件、半透明材質與蒙皮網格不合併。mergeSkins(root) 則合併同一副骨架上同材質的蒙皮與墨線。 */
const TOUCH = matchMedia('(pointer: coarse)').matches;
window.Bake3D = (T, ramp, tint) => { // tint(rim, spec) → 使用頂點色的賽璐珞材質
  const inkVS = skin => `attribute vec3 sn; attribute float iw; ${skin ? '\n#include <skinning_pars_vertex>' : ''}
    void main(){ ${skin ? `
      #include <skinbase_vertex>
      mat4 k = bindMatrixInverse * (boneMatX*skinWeight.x + boneMatY*skinWeight.y + boneMatZ*skinWeight.z + boneMatW*skinWeight.w) * bindMatrix;
      vec4 p = modelViewMatrix * k * vec4(position, 1.); p.xyz += normalize(normalMatrix * (k * vec4(sn, 0.)).xyz) * iw;` : 'vec4 p = modelViewMatrix * vec4(position, 1.); p.xyz += normalize(normalMatrix * sn) * iw;'} gl_Position = projectionMatrix * p; }`;
  const inkOf = skin => new T.ShaderMaterial({ side: T.BackSide, skinning: skin, uniforms: { c: { value: new T.Color(INK) } }, vertexShader: inkVS(skin), fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.); }' });
  const INKS = [inkOf(false), inkOf(true)], tints = {}, isInk = m => m.isShaderMaterial && m.uniforms.w && m.side === T.BackSide;
  const plain = m => m.isMeshToonMaterial && !m.map && !m.transparent && m.side === T.FrontSide && !m.emissive.getHex();
  const merge = (list, o) => { // list: {g, M, col, w}；o: {ink, col, skin, uv}
    let nv = 0, ni = 0; list.forEach(({ g }) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = o.uv && new Float32Array(nv * 2), C = o.col && new Float32Array(nv * 3), W = o.ink && new Float32Array(nv), SI = o.skin && new Uint16Array(nv * 4), SW = o.skin && new Float32Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new T.Matrix3(); let v = 0, k = 0;
    list.forEach(({ g, M, col, w }) => {
      const p = g.attributes.position.array, n = (o.ink ? g.attributes.sn : g.attributes.normal).array, u = g.attributes.uv, c = g.attributes.position.count, e = M.elements, flip = M.determinant() < 0; nm.getNormalMatrix(M); const q = nm.elements;
      for (let i = 0; i < c; i++) {
        const a = i * 3, d = (v + i) * 3, x = p[a], y = p[a + 1], z = p[a + 2], X = n[a], Y = n[a + 1], Z = n[a + 2]; P[d] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[d + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[d + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const s = q[0] * X + q[3] * Y + q[6] * Z, t = q[1] * X + q[4] * Y + q[7] * Z, r = q[2] * X + q[5] * Y + q[8] * Z, l = Math.hypot(s, t, r) || 1; N[d] = s / l; N[d + 1] = t / l; N[d + 2] = r / l; if (C) { C[d] = col.r; C[d + 1] = col.g; C[d + 2] = col.b; } if (W) W[v + i] = w;
      }
      if (U && u) U.set(u.array, v * 2); if (SI) { SI.set(g.attributes.skinIndex.array, v * 4); SW.set(g.attributes.skinWeight.array, v * 4); }
      const m = g.index ? g.index.count : c, id = g.index && g.index.array; for (let i = 0; i < m; i += 3) { const a = id ? id[i] : i, b = id ? id[i + 1] : i + 1, d = id ? id[i + 2] : i + 2; I[k++] = v + a; I[k++] = v + (flip ? d : b); I[k++] = v + (flip ? b : d); } v += c;
    });
    const G = new T.BufferGeometry(), A = (n, a, s) => G.setAttribute(n, new T.BufferAttribute(a, s)); A('position', P, 3); A(o.ink ? 'sn' : 'normal', N, 3); if (U) A('uv', U, 2); if (C) A('color', C, 3); if (W) A('iw', W, 1); if (SI) { A('skinIndex', SI, 4); A('skinWeight', SW, 4); } G.setIndex(new T.BufferAttribute(I, 1)); return G;
  };
  const bake = (root, keep = [], shared) => {
    const stop = new Set(keep), B = new Map(), dead = [];
    const put = (anchor, key, item, mat, cast) => { let b = B.get(anchor); if (!b) B.set(anchor, b = new Map()); let L = b.get(key); if (!L) b.set(key, L = { list: [], mat, cast }); L.list.push(item); };
    const walk = (o, anchor, M, under) => { for (const c of [...o.children]) {
      if (c.isBone || stop.has(c)) { walk(c, c, new T.Matrix4(), false); continue; } if (!c.visible || c.isSkinnedMesh || c.userData.live) continue;
      c.updateMatrix(); const L = M.clone().multiply(c.matrix), m = c.material; let gone = false;
      if (c.isMesh && !m.transparent) { gone = true; dead.push(c);
        if (isInk(m)) put(anchor, 'ink', { g: c.geometry, M: L, w: m.uniforms.w.value }, null);
        else if (plain(m)) { const u = m.userData.u, r = u ? u.uRim.value : -1, s = u ? u.uSpec.value : 0; put(anchor, 'c' + r + ',' + s + c.castShadow + (c.userData.dim || ''), { g: c.geometry, M: L, col: m.color }, { r, s }, c.castShadow); }
        else put(anchor, m.uuid + c.castShadow + (c.userData.dim || ''), { g: c.geometry, M: L }, m, c.castShadow);
      } else if (c.isMesh && under) { L.decompose(c.position, c.quaternion, c.scale); anchor.add(c); }
      walk(c, anchor, L, under || gone);
    } };
    walk(root, root, new T.Matrix4(), false); dead.forEach(c => c.parent && c.parent.remove(c));
    B.forEach((b, anchor) => b.forEach(({ list, mat, cast }, key) => {
      const ink = key === 'ink', col = !ink && !mat.isMaterial, g = merge(list, { ink, col, uv: !ink && !col }); if (shared) g.userData.shared = true;
      const m = new T.Mesh(g, ink ? INKS[0] : col ? tints[mat.r + ',' + mat.s] || (tints[mat.r + ',' + mat.s] = tint(mat.r, mat.s)) : mat); m.castShadow = !ink && cast; m.receiveShadow = !ink && !key.endsWith('dim'); m.matrixAutoUpdate = false; m.userData.live = true; m.raycast = () => {}; anchor.add(m);
    }));
    const prune = o => { for (const c of [...o.children]) { if (c.isBone || stop.has(c) || c.isMesh || !c.visible) { if (!c.isMesh) prune(c); continue; } prune(c); if (c.type === 'Group' && !c.children.length) o.remove(c); } }; prune(root); return root;
  };
  const mergeSkins = root => {
    const L = root.children.filter(c => c.isSkinnedMesh); if (!L.length) return root; const sk = L[0].skeleton, by = new Map(), ink = [], I = new T.Matrix4();
    L.forEach(m => { m.children.forEach(k => { if (k.isSkinnedMesh) ink.push({ g: k.geometry, M: I, w: k.material.uniforms.w.value }); }); if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push({ g: m.geometry, M: I }); root.remove(m); });
    const add = (g, mat, cast) => { const m = new T.SkinnedMesh(g, mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = cast; root.add(m); m.bind(sk, new T.Matrix4()); };
    by.forEach((list, mat) => add(merge(list, { uv: 1, skin: 1 }), mat, true)); if (ink.length) add(merge(ink, { ink: 1, skin: 1 }), INKS[1], false); return root;
  };
  return { bake, mergeSkins };
};
