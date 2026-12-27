// BORDERLINE — THE FLAT MAP, DRAWN (docs/borderline.md "THE AMERICA MAP"): usa.bin → the GPU's things, four sheets with the same shaders. It decides nothing: how high, how full, how lit
// each state is stands in `st` (stage.js fills it), where the sheets lie comes from table.js.
import * as THREE from 'three';
import { LAND_V, LAND_F, RIB_V, RIB_F, TABLE_V, TABLE_F, PANE_F } from './glsl-flat.js';
import { WIDTH } from './look.js';
import { T, E, N, HIGH, SLAB, LOWER } from './table.js';

const v3 = a => new THREE.Vector3(...a), U = v => ({ value: v }), still = m => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };
/** the borders → one instance a segment: A + the next point: x y, on?, how far along · the same on the globe · the two states */
function rows(P, X, n, runs) {
  const A = new Float32Array((n + 1) * 4), B = new Int16Array((n + 1) * 4), I = new Uint8Array((n + 1) * 4); let i = 0;
  for (const [m, a, b, close, off] of runs) { let far = 0; const from = i; for (let k = 0; k < m + (close ? 1 : 0); k++, i++) { const s = (off + (close ? k % m : k)); A[i * 4] = P[s * 2]; A[i * 4 + 1] = P[s * 2 + 1]; if (k) far += Math.hypot(A[i * 4] - A[i * 4 - 4], A[i * 4 + 1] - A[i * 4 - 3]); A[i * 4 + 3] = far; for (let j = 0; j < 3; j++) B[i * 4 + j] = X[s * 3 + j]; I[i * 4] = a; I[i * 4 + 1] = b; A[i * 4 + 2] = k < m + (close ? 0 : -1) ? 1 : 0; } if (i === from) i++; }
  return { A, B, I, n: i };
}
/** createFlat(G (the uniforms everything shares), mat, usa (maps.js#loadUsa), { ADD, OVER, tex, renderer, rest }) — a sheet at a time: `rest()` lets a frame or more go by between two */
export async function createFlat(G, mat, usa, { ADD, OVER, tex, renderer, rest }) {
  const st = new Float32Array(64 * 3 * 4), stT = new THREE.DataTexture(st, 64, 3, THREE.RGBAFormat, THREE.FloatType); stT.magFilter = stT.minFilter = THREE.NearestFilter;
  for (const s of Object.values(usa.info.states)) { st.set([s.c[0], s.c[1], s.e, s.deep], (64 + s.id) * 4); st[(128 + s.id) * 4 + 2] = s.ne ? 1 : 0; } stT.needsUpdate = true;
  const sq = tex(usa.sdf), city = tex(usa.lights, { mips: true }); renderer.initTexture(sq); renderer.initTexture(city);
  const F = { uFT: U(v3(T)), uFE: U(v3(E)), uFN: U(v3(N)), uFlat: U(0), uHigh: U(HIGH), uSlab: U(SLAB), uSt: U(stT), uSq: U(sq), uCity: U(city), uCityAt: U(new THREE.Vector4(...usa.info.lights)), uCur: U(new THREE.Vector4(0, 0, 0, 0)), uCap: U(new THREE.Vector2()), uAct: U([0, 0, 0, 0, 0, 0]), uPitch: U(0.0088), uKick: U(0), uFrom: U(new THREE.Vector2()), uHeart: U(new THREE.Vector2()), uStep: U(0.034), uSoft: U(1), uDeepAt: U(0.965),
    uLamp: U(v3([0, 1, 2].map(i => -0.62 * E[i] - 0.70 * N[i] + 0.35 * T[i])).normalize()) };
  const strip = new THREE.BufferGeometry(); strip.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); strip.setIndex([0, 1, 2, 0, 2, 3]);
  const gone = [strip, stT, sq, city], day = [], night = [], sheets = {}; let dashNe = [0.001, 1]; const W = { ground: U(2), rim: U(2), pick: U(3), small: U(2) };
  const table = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(TABLE_V, TABLE_F, { ...F, uShow: U(0), uWin: U(new THREE.Vector4()), uPane: U(new THREE.Vector4()) }, { ...OVER, side: THREE.DoubleSide }))); gone.push(table.geometry); day.push([0, table]);
  let pane = null;
  const ribbon = r => { const g = new THREE.InstancedBufferGeometry(); g.index = strip.index; g.setAttribute('position', strip.attributes.position); const a = new THREE.InstancedInterleavedBuffer(r.A, 4), b = new THREE.InstancedInterleavedBuffer(r.B, 4), i = new THREE.InstancedInterleavedBuffer(r.I, 4); g.setAttribute('aA', new THREE.InterleavedBufferAttribute(a, 4, 0)); g.setAttribute('aB', new THREE.InterleavedBufferAttribute(a, 4, 4)); g.setAttribute('aXA', new THREE.InterleavedBufferAttribute(b, 4, 0, true)); g.setAttribute('aXB', new THREE.InterleavedBufferAttribute(b, 4, 4, true)); g.setAttribute('aIds', new THREE.InterleavedBufferAttribute(i, 4, 0)); g.instanceCount = r.n - 1; gone.push(g); return g; };
  for (const [name, D] of Object.entries(usa.sheets)) {
    await rest();
    const info = usa.info.sheets[name], own = { uPut: U(new THREE.Vector4(1, 0, 0, 0)), uMid: U(new THREE.Vector4(info.mid[0], info.mid[1], info.half, name === 'ne' ? 1 : 0)), uWin: U(new THREE.Vector4()), uPane: U(new THREE.Vector4()), uShow: U(0), uEight: U(0), uStrong: W.small, uSheet: U(name === 'ak' ? 1 : name === 'hi' ? 2 : 0), uThin: U(name === 'ak' || name === 'hi' ? 0.72 : 1) }, n = D.v.length / 2, R = info.rings;
    const top = new THREE.BufferGeometry(); top.setAttribute('aP', new THREE.BufferAttribute(D.v, 2, true)); top.setAttribute('aX', new THREE.BufferAttribute(D.x, 3, true)); top.setAttribute('aId', new THREE.BufferAttribute(D.i, 1)); top.setAttribute('aW', new THREE.BufferAttribute(new Int8Array(n * 4).fill(1), 4)); top.setIndex(new THREE.BufferAttribute(D.f, 1));
    // the walls: every ring's points twice (low, high). An edge that two rings of ONE state share (Washington, D.C. in Maryland) is no edge
    const edge = new Map(), at = (o, m, k) => o + (k % m + m) % m, key = (a, b) => { const p = `${D.v[a * 2]},${D.v[a * 2 + 1]}`, q = `${D.v[b * 2]},${D.v[b * 2 + 1]}`; return p < q ? `${p}|${q}` : `${q}|${p}`; }; let o = 0;
    for (let r = 0; r < R.length; r += 2) { const m = R[r]; for (let k = 0; k < m; k++) { const e = `${R[r + 1]}:${key(o + k, at(o, m, k + 1))}`; edge.set(e, (edge.get(e) || 0) + 1); } o += m; }
    const wp = new Int16Array(n * 4), wx = new Int16Array(n * 6), wi = new Uint8Array(n * 2), ww = new Float32Array(n * 8), wf = [], runs = []; o = 0;
    for (let r = 0; r < R.length; r += 2) {
      const m = R[r], id = R[r + 1]; let twin = false;
      for (let k = 0; k < m; k++) {
        const a = o + k, p = at(o, m, k - 1), q = at(o, m, k + 1), n1 = [D.v[a * 2 + 1] - D.v[p * 2 + 1], D.v[p * 2] - D.v[a * 2]], n2 = [D.v[q * 2 + 1] - D.v[a * 2 + 1], D.v[a * 2] - D.v[q * 2]], l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1, nx = n1[0] / l1 + n2[0] / l2, ny = n1[1] / l1 + n2[1] / l2, l = Math.hypot(nx, ny) || 1;
        for (let h = 0; h < 2; h++) { const i = a * 2 + h; wp[i * 2] = D.v[a * 2]; wp[i * 2 + 1] = D.v[a * 2 + 1]; for (let j = 0; j < 3; j++) wx[i * 3 + j] = D.x[a * 3 + j]; wi[i] = id; ww.set([nx / l, ny / l, h, 0], i * 4); }
        if (edge.get(`${id}:${key(a, q)}`) > 1) { twin = true; continue; } wf.push(a * 2, q * 2, a * 2 + 1, a * 2 + 1, q * 2, q * 2 + 1);
      }
      runs.push([m, id, 0, true, o, twin]); o += m;
    }
    const wall = new THREE.BufferGeometry(); wall.setAttribute('aP', new THREE.BufferAttribute(wp, 2, true)); wall.setAttribute('aX', new THREE.BufferAttribute(wx, 3, true)); wall.setAttribute('aId', new THREE.BufferAttribute(wi, 1)); wall.setAttribute('aW', new THREE.BufferAttribute(ww, 4)); wall.setIndex(new THREE.BufferAttribute(new Uint16Array(wf), 1));
    for (const g of [top, wall]) { g.setAttribute('position', g.attributes.aP); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3); gone.push(g); }      // (three.js asks for it to sort: these points have no third number)
    const lr = []; let lo = 0; for (let i = 0; i < D.a.length; i += 2) { lr.push([D.a[i], D.a[i + 1] & 255, D.a[i + 1] >> 8, false, lo]); lo += D.a[i]; }
    const lineG = ribbon(rows(D.l, D.y, lo + lr.length, lr)), rimR = rows(D.v, D.x, n + runs.length, runs); let at_ = 0; for (const [m, id, , , off, twin] of runs) { if (twin) for (let k = 0; k < m; k++) if (edge.get(`${id}:${key(off + k, at(off, m, k + 1))}`) > 1) rimR.A[(at_ + k) * 4 + 2] = 0; at_ += m + 1; } const rimG = ribbon(rimR);
    const land = (geo, part, glow, o2) => still(new THREE.Mesh(geo, mat(LAND_V, LAND_F, { ...F, ...own, uPart: U(part), uGlow: U(glow) }, o2)));
    const rib = (geo, kind, glow, wide, by, o2 = {}) => still(new THREE.Mesh(geo, mat(RIB_V, RIB_F, { ...F, ...own, uKind: U(kind), uGlow: U(glow), uGlowBy: U(by), uWide: wide, uDash: own.uDash ||= U(0.001) }, { ...(glow ? ADD : OVER), side: THREE.DoubleSide, depthTest: !glow, ...o2 })));
    const solid = { ...OVER, side: THREE.DoubleSide, depthTest: true, depthWrite: true }, z = name === 'ne' ? 1 : 0;      // (the Northeast lies over everything: drawn after the big map)
    day.push([1 + z * 6, land(wall, 1, 0, solid)], [2 + z * 6, land(top, 0, 0, solid)], [3 + z * 6, rib(lineG, 0, 0, W.ground, 1)], [4 + z * 6, land(wall, 3, 0, solid)], [5 + z * 6, land(top, 2, 0, solid)], [6 + z * 6, rib(rimG, 1, 0, W.rim, 1)], [13, rib(rimG, 2, 0, W.pick, 1, { depthTest: false })]);
    night.push([1, land(top, 0, 1, { ...ADD, side: THREE.DoubleSide })], [2, rib(lineG, 0, 1, W.ground, 0.17)], [3, land(top, 2, 1, { ...ADD, side: THREE.DoubleSide })], [4, rib(rimG, 1, 1, W.rim, 0.26)], [5, rib(rimG, 2, 1, W.pick, 0.3)]); sheets[name] = own;
    if (z) { pane = still(new THREE.Mesh(table.geometry, mat(TABLE_V, PANE_F, { ...F, uDeepAt: U(1), uShow: U(0), uWin: own.uWin, uPane: own.uPane }, { ...OVER, side: THREE.DoubleSide, depthTest: true, depthFunc: THREE.AlwaysDepth, depthWrite: true }))); day.push([6.5, pane]); }
  }
  return {
    st, day: day.map(([o, m]) => { m.renderOrder = 20 + o; return m; }), night: night.map(([o, m]) => { m.renderOrder = 20 + o; return m; }), uniforms: F,
    /** where the sheets lie at this size (table.js#layout) */
    lay(L) { for (const [k, put] of Object.entries(L.put)) { sheets[k].uPut.value.set(...put); sheets[k].uDash.value = usa.info.sheets[k].half / 32767 * Math.hypot(put[0], put[1]) * L.pt / 7; } dashNe = [sheets.ne.uDash.value, L.open.pt / L.pt]; sheets.ne.uWin.value.set(...L.glass); },
    /** `s`: { flat, show, ne (the blown-up sheet, 0 … 1), close (the lens is open: only the big map counts, 0 … 1), open (the Northeast's box is: only that sheet counts, 0 … 1), eight (THE EIGHT STAND OUT: the big ones on that sheet fade, the small ones' borders are stronger, 0 … 1), sees (which of the four pieces are there: { main, ak, hi, ne }, each 0 … 1; none: all), pane (its frame on the page now: [x0, y0, x1, y1], −1 … 1; null: none), cur, burst, race, kick, cap, from, heart } */
    set(s, dpr) {
      F.uFlat.value = s.flat; F.uSoft.value = s.soft ?? 0; F.uCur.value.set(s.cur, s.burst, s.race, 0); F.uCap.value.set(...s.cap); F.uKick.value = s.kick; F.uFrom.value.set(...s.from); F.uHeart.value.set(...s.heart); for (const [k, o] of Object.entries(sheets)) o.uShow.value = (s.sees ? s.sees[k] : 1) * (k === 'ne' ? s.ne * (1 - s.close) : s.show * (1 - Math.min(1, (s.open || 0) * 1.5)) * (k === 'main' ? 1 : 1 - 0.8 * s.close)); table.material.uniforms.uShow.value = Math.max(0, s.flat * 1.4 - 0.4);
      if (s.pane) sheets.ne.uPane.value.set(...s.pane); else sheets.ne.uPane.value.set(0, 0, 0, 0); pane.material.uniforms.uShow.value = s.ne * (1 - s.close) * (1 - F.uSoft.value) * (s.glass ?? 1); F.uHigh.value = HIGH * (1 - LOWER * (s.open || 0));
      let n = 0; const A = F.uAct.value; for (let id = 1; id <= 50 && n < 6; id++) if (st[id * 4] > 0.01) A[n++] = id; while (n < 6) A[n++] = 0; W.ground.value = WIDTH.near * dpr; W.rim.value = 2.0 * dpr; W.small.value = WIDTH.small * dpr; sheets.ne.uEight.value = s.eight || 0; W.pick.value = (WIDTH.pick + 0.8 * (s.open || 0)) * dpr; sheets.ne.uDash.value = dashNe[0] * (1 + (dashNe[1] - 1) * (s.open || 0));      // (the dashes keep their 7 pt as the box grows)
      stT.needsUpdate = true;
    },
    dispose() { for (const g of gone) g.dispose(); for (const [, m] of [...day, ...night]) m.material.dispose(); },
  };
}
