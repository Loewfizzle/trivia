// THE CHRISTMAS PROMENADE — THE BIG TREE + THE PRESENTS (Nov 30 2026; docs/harbor.md "THE CHRISTMAS PROMENADE"): rendered OFFLINE at the city camera's real view
// of the compass, its light REAL only here (THE LIGHT RULE) — the phone only ever draws the pictures.
//
//   node scripts/bake-model.mjs "<chromium>" xmas                → assets/city/christmas/tree-*.webp + gifts.webp + prom.json
//   node scripts/bake-model.mjs "<chromium>" xmas --look DIR     → the same + big PNG looks into DIR (assets untouched)
//
// THE TREE = "Christmas Tree" by aSmellyCat (CC BY 4.0 — credits.txt), UNDECORATED: 1.23 M faces, two colour materials; given our own fir green (darker toward the
// trunk: the radial shade) + our own decoration: C9 bulbs on a spiral through the branch tips (found from the model's own vertices), a gold star, a cast-iron drum.
// EVERY BULB IS A REAL POINT LIGHT: the lights are rendered in batches into a FLOAT picture (linear light, nothing clipped) and ADDED up, so a stage = the sum of the
// bulbs lit so far (from the bottom up) — true light on the needles, the presents, the drum; the glow round a bulb = the lit bulbs' own picture, blurred.
// THE PRESENTS (Grok's five models, metres → city units) lie in the same scene under the same light: an environment map (their gold is METAL) + the bulbs.
// THE POOL = the same bulbs' light falling on the paving, summed per point. THE REFLECTION = the lit tree mirrored in wet paving, blurred + dimmed.
import { BAKE, PILE } from './xmas-pile.mjs';
export const MODEL = 'art/christmas-city/models/christmas_tree.glb';
export const MODELS = Object.fromEntries(['small-cube', 'flat-wide', 'tall', 'hatbox', 'medium'].map(n => [`gift-${n}`, `art/christmas-city/presents/gift-${n}/gift-${n}.glb`]));
export const OUT = 'assets/city/christmas';
export const COLS = { r: [1, 0.035, 0.02], g: [0.03, 1, 0.09], b: [0.05, 0.16, 1], a: [1, 0.4, 0.03], w: [1, 0.8, 0.55] };
export const STAGES = 4;

export const page = ({ THREE }) => String.raw`<!doctype html><meta charset=utf-8><body style="margin:0;background:#000">
<script type="importmap">{"imports":{"three":"${THREE}/build/three.module.js","three/addons/":"${THREE}/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const B = ${JSON.stringify(BAKE)}, COLS = ${JSON.stringify(COLS)}, PILE = ${JSON.stringify(PILE)}, STAGES = ${STAGES};
let seed = 1924; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
window.ready = (async () => {
  const load = u => new GLTFLoader().loadAsync(u);
  const gl = await load('/model.glb'), root = gl.scene; root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root), k = B.H / box.max.y;
  // ---- the tree's own silhouette: the needles' reach by height + angle (the bulbs sit on it), its width
  const NA = 40, NH = 64, reach = new Float32Array(NA * NH), prof = new Float32Array(NH);
  const v = new THREE.Vector3(), holder = new THREE.Group(); holder.scale.set(k * B.XZ, k, k * B.XZ); holder.add(root);
  holder.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh) return;
    const leaf = /leaves/i.test(o.name), p = o.geometry.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const r = Math.hypot(v.x, v.z), h = Math.max(0, Math.min(NH - 1, Math.floor(v.y / B.H * NH))), a = Math.floor((Math.atan2(v.z, v.x) / (2 * Math.PI) + 1) * NA) % NA; if (leaf) { if (r > reach[h * NA + a]) reach[h * NA + a] = r; if (r > prof[h]) prof[h] = r; } }
    o.userData.leaf = leaf; o.geometry.userData.col = col;
  });
  // (the radial shade: needles near the trunk lie in the tree's own dark — its ambient + the bulbs' light both fall off inward)
  root.traverse(o => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position, col = o.geometry.userData.col, leaf = o.userData.leaf;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      const r = Math.hypot(v.x, v.z), h = Math.max(0, Math.min(NH - 1, Math.floor(v.y / B.H * NH))), R = Math.max(0.25, prof[h]), u = Math.min(1, r / R), sh = 0.16 + 0.84 * u * u, n = 0.82 + 0.36 * rnd(), tip = Math.max(0, u - 0.72) * 1.6;
      const c = leaf ? [0.030 + 0.030 * tip, 0.076 + 0.050 * tip, 0.032 + 0.014 * tip] : [0.05, 0.028, 0.014];
      col[i * 3] = c[0] * sh * n; col[i * 3 + 1] = c[1] * sh * n; col[i * 3 + 2] = c[2] * sh * n;
    }
    o.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    o.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: leaf ? 0.8 : 0.95, metalness: 0, specularIntensity: 0.1, side: THREE.DoubleSide, envMapIntensity: 1 });
    o.castShadow = o.receiveShadow = true;
  });
  const scene = new THREE.Scene(); scene.add(holder);
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true });
  renderer.setPixelRatio(1); renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(0, 0);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environment = env;
  // ---- the drum it stands in
  const iron = new THREE.MeshStandardMaterial({ color: 0x1c2420, roughness: 0.5, metalness: 0.55 }), brass = new THREE.MeshStandardMaterial({ color: 0xb8862e, roughness: 0.3, metalness: 1 });
  const base = new THREE.Group();
  { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.68, 0.62, 48), iron); d.position.y = 0.31; base.add(d);
    for (const [y, r] of [[0.6, 0.84], [0.1, 0.71]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 10, 64), brass); t.rotation.x = Math.PI / 2; t.position.y = y; base.add(t); }
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.8, 40), new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.6; base.add(soil);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.2, 16), new THREE.MeshStandardMaterial({ color: 0x33231a, roughness: 1 })); trunk.position.y = 1.3; base.add(trunk);
    base.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(base); }
  // ---- THE BULBS: a spiral through the tips (even spacing ALONG the wire), a colour each, never two neighbours alike
  const reachAt = (y, a) => { const h = Math.max(0, Math.min(NH - 1, Math.floor(y / B.H * NH))), ai = Math.floor((a / (2 * Math.PI) % 1 + 1) * NA) % NA; let s = 0, n = 0; for (let dh = -1; dh <= 1; dh++) for (let da = -1; da <= 1; da++) { const q = reach[Math.max(0, Math.min(NH - 1, h + dh)) * NA + (ai + da + NA) % NA]; if (q > 0) { s += q; n++; } } return n >= 5 ? s / n : 0; };
  const own = (y, a) => reach[Math.max(0, Math.min(NH - 1, Math.floor(y / B.H * NH))) * NA + Math.floor((a / (2 * Math.PI) % 1 + 1) * NA) % NA];
  let y0 = 0; while (y0 < NH && prof[y0] < 0.7 * Math.max(...prof)) y0++; y0 = Math.max(1.46, (y0 + 3.6) / NH * B.H);
  const yTop = B.H * 0.955, TURNS = 9.6, STEP = 0.62, bulbs = [];
  { const ids = ['r', 'a', 'g', 'w', 'b'], pos = []; let last = null, acc = 0;
    for (let i = 0; i <= 6000; i++) { const u = i / 6000, y = y0 + (yTop - y0) * Math.pow(u, 0.94), a = u * TURNS * 2 * Math.PI + 0.6, R = reachAt(y, a) * 0.985, q = [Math.cos(a) * R, y - 0.04, Math.sin(a) * R]; if (last) acc += Math.hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]); last = q; if ((acc >= STEP || i === 0) && R > 0.2 && own(y, a) > 0.6 * prof[Math.min(NH - 1, Math.floor(y / B.H * NH))]) { acc = 0; pos.push(q); } }
    let prev = '', prev2 = '';
    pos.forEach((p, i) => { let c; do { c = ids[Math.floor(rnd() * ids.length)]; } while (c === prev || c === prev2); prev2 = prev; prev = c; bulbs.push({ p, c, stage: 0 }); });
    const ys = bulbs.map(b => b.p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
    for (const b of bulbs) b.stage = Math.min(STAGES - 1, Math.floor((b.p[1] - lo) / (hi - lo + 1e-6) * STAGES)); }
  const bg = new THREE.SphereGeometry(0.095, 18, 14); bg.scale(1, 1.42, 1);
  const cap = new THREE.CylinderGeometry(0.052, 0.06, 0.09, 10), capM = new THREE.MeshStandardMaterial({ color: 0x0b2414, roughness: 0.6 });
  const bulbG = new THREE.Group(); scene.add(bulbG);
  for (const b of bulbs) {
    const c = COLS[b.c]; b.glass = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c[0] * 0.62 + 0.01, c[1] * 0.62 + 0.01, c[2] * 0.62 + 0.01), roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.1 });
    b.mesh = new THREE.Mesh(bg, b.glass); b.mesh.position.set(...b.p); const out = new THREE.Vector3(b.p[0], 0, b.p[2]).normalize(); b.mesh.position.addScaledVector(out, 0.05); b.mesh.rotation.z = -out.x * 0.5; b.mesh.rotation.x = out.z * 0.5; bulbG.add(b.mesh);
    const cp = new THREE.Mesh(cap, capM); cp.position.copy(b.mesh.position); cp.position.y += 0.16; bulbG.add(cp);
    b.lp = b.mesh.position.clone().addScaledVector(out, 0.2); }
  // ---- A FEW GLASS BAUBLES (red / gold, metallic): hidden unless asked
  const baubG = new THREE.Group(); scene.add(baubG);
  { for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46, y = y0 + 0.1 + (yTop * 0.93 - y0) * u, a = i * 2.39996, R = reachAt(y, a) * 0.95; if (R < 0.3) continue; const gold = i % 2, m = new THREE.MeshPhysicalMaterial({ color: gold ? 0xe0a030 : 0xb00c16, metalness: gold ? 1 : 0.75, roughness: 0.16, clearcoat: 1, envMapIntensity: 1.25 }); const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 18), m); s.position.set(Math.cos(a) * R, y - 0.26, Math.sin(a) * R); s.castShadow = true; baubG.add(s); } }
  // ---- THE STAR: five points, faceted gold
  const starM = new THREE.MeshStandardMaterial({ color: 0xffc23c, metalness: 1, roughness: 0.22, flatShading: true, envMapIntensity: 1.6, side: THREE.DoubleSide }), star = new THREE.Group();
  { const R = 0.62, r = 0.27, d = 0.2, pts = [], g = new THREE.BufferGeometry(), P = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; pts.push([Math.cos(a) * q, Math.sin(a) * q, 0]); } for (let i = 0; i < 10; i++) { const a = pts[i], b = pts[(i + 1) % 10]; P.push(0, 0, d, ...a, ...b, 0, 0, -d, ...b, ...a); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, starM); m.castShadow = true; star.add(m); star.position.set(0, B.H + 0.42, 0.04); scene.add(star); }
  // ---- THE PRESENTS
  const giftG = new THREE.Group(); scene.add(giftG); const gifts = [], src = {};
  for (const n of ${JSON.stringify(Object.keys(MODELS))}) { const g = await load('/m/' + n + '.glb'); g.scene.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(g.scene); src[n.slice(5)] = { scene: g.scene, size: bx.getSize(new THREE.Vector3()), boxH: null }; }
  const BOXH = { 'small-cube': 0.16, 'flat-wide': 0.1, tall: 0.36, hatbox: 0.2, medium: 0.2 };
  PILE.forEach((p, i) => { const s = src[p.m], o = s.scene.clone(true), q = B.m2u * p.k, yb = p.on != null ? BOXH[PILE[p.on].m] * B.m2u * PILE[p.on].k + 0.015 : 0; o.scale.setScalar(q); o.rotation.y = p.yaw * Math.PI / 180; o.position.set(p.x, yb, p.z); o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material.envMapIntensity = /gold|dots/i.test(m.material.name) ? 2.1 : 1; } }); giftG.add(o); gifts.push(o); });
  // ---- lights
  const hemi = new THREE.HemisphereLight(0xffffff, 0x777777, 1), sun = new THREE.DirectionalLight(0xffffff, 1), key = new THREE.DirectionalLight(0xffb46a, 1), rim = new THREE.DirectionalLight(0x8f6bd8, 1);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; { const c = sun.shadow.camera; c.left = -6; c.right = 6; c.top = 7; c.bottom = -6; c.near = 1; c.far = 40; }
  sun.target.position.set(0, 4, 0); scene.add(hemi, sun, sun.target, key, rim);
  const NB = 12, pool = Array.from({ length: NB }, () => { const p = new THREE.PointLight(0xffffff, 0, 0, 2); scene.add(p); return p; });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.visible = false; scene.add(ground);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  const black = new THREE.MeshBasicMaterial({ color: 0 });
  function frame(ext) {
    const F = B.PPU * B.z * B.SS, Hf = 4000 * B.SS, Wf = 2400 * B.SS, z = B.z;
    cam.position.set(0, B.CAMH, z); cam.lookAt(0, B.CAMH, z - 1); cam.fov = 2 * Math.atan((Hf / 2) / F) * 180 / Math.PI; cam.aspect = Wf / Hf;
    const pw = Math.round(2 * ext.w * B.PPU) * B.SS, yTop2 = Hf / 2 + F * (B.CAMH - ext.y1) / z, ph = Math.round((ext.y1 - ext.y0) * B.PPU) * B.SS, xl = Wf / 2 - pw / 2;
    cam.setViewOffset(Wf, Hf, xl, yTop2, pw, ph); cam.updateProjectionMatrix();
    return { pw, ph, w: pw / B.SS, h: ph / B.SS, footX: pw / 2 / B.SS, footY: (Hf / 2 + F * B.CAMH / z - yTop2) / B.SS };
  }
  const rts = new Map(), CL = 5;
  /** render the scene now → { a: Float32Array rgba (the shipped size, box-filtered; premultiplied linear) } */
  function shot(f) {
    const key2 = f.pw + 'x' + f.ph; let rt = rts.get(key2);
    if (!rt) { rt = new THREE.WebGLRenderTarget(f.pw, f.ph, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, colorSpace: THREE.LinearSRGBColorSpace }); rts.set(key2, rt); }
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam);
    const buf = new Float32Array(f.pw * f.ph * 4); renderer.readRenderTargetPixels(rt, 0, 0, f.pw, f.ph, buf); renderer.setRenderTarget(null);
    const out = new Float32Array(f.w * f.h * 4), S = B.SS, n = S * S;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { let r = 0, g = 0, b = 0, a = 0; for (let j = 0; j < S; j++) { let o = ((f.ph - 1 - (y * S + j)) * f.pw + x * S) * 4; for (let i = 0; i < S; i++, o += 4) { const q = Math.min(1, buf[o + 3]); r += Math.min(CL, buf[o]); g += Math.min(CL, buf[o + 1]); b += Math.min(CL, buf[o + 2]); a += q; } } const o = (y * f.w + x) * 4; out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = a / n; }
    return out;
  }
  const lights = o => { hemi.intensity = o.hemi || 0; if (o.hemi) { hemi.color.set(o.sky); hemi.groundColor.set(o.grd); } sun.intensity = o.sun || 0; sun.visible = !!o.sun; if (o.sun) { sun.color.set(o.sunCol); sun.position.set(...o.sunAt.map((q, i) => q * 18 + (i === 1 ? 4 : 0))); } key.intensity = o.key || 0; key.position.set(0.12, 0.35, 1); rim.intensity = o.rim || 0; rim.position.set(0.2, 0.45, -1); scene.environmentIntensity = o.env || 0; for (const p of pool) p.intensity = 0; };
  const DAY = { hemi: 1.5, sky: 0xd6e4ff, grd: 0x8a8070, sun: 3.1, sunCol: 0xfff0dc, sunAt: [-0.55, 0.75, 0.6], env: 0.5 };
  const GOLD = { hemi: 1.25, sky: 0xffd2a8, grd: 0x7a5a48, sun: 3.6, sunCol: 0xffa860, sunAt: [-0.8, 0.32, 0.6], env: 0.45 };
  const NIGHT = { hemi: 1.1, sky: 0x46589a, grd: 0x33221a, key: 1.0, rim: 0.6, env: 0.07 };
  const set = (what, n) => { holder.visible = base.visible = star.visible = bulbG.visible = what === 'tree'; baubG.visible = what === 'tree' && window.BAUBLES; giftG.visible = what === 'gifts'; gifts.forEach((g, i) => { g.visible = i < n; }); };
  const add = (A, b, s = 1) => { for (let i = 0; i < A.length; i++) A[i] += b[i] * s; };
  const litCols = (list, I, dist) => list.map(b => ({ p: b.lp, c: COLS[b.c], I: I * (b.c === 'b' ? 1.7 : b.c === 'w' ? 0.8 : b.c === 'r' ? 1.25 : 1), d: dist }));
  /** the light of a list of point lights on what shows now, batch by batch, added up */
  function pointSum(f, list, mask) {
    const sm = star.children[0], m0 = sm.material; if (!mask) sm.material = black; for (const b of bulbs) b.mesh.material = black;   // (the star keeps dark until its own light: no bulb's colour on its gold)
    lights({}); const A = new Float32Array(f.w * f.h * 4);
    for (let i = 0; i < list.length; i += NB) { pool.forEach((p, j) => { const q = list[i + j]; p.intensity = q ? q.I : 0; if (q) { p.position.copy(q.p); p.color.setRGB(...q.c); p.distance = q.d; } }); add(A, shot(f)); }
    for (const p of pool) p.intensity = 0; sm.material = m0; for (const b of bulbs) b.mesh.material = b.glass;
    return A;
  }
  window.BAUBLES = false;
  /** everything in linear light: the base looks + each stage's light + each stage's lit bulbs (their emission, the tree black) + the star's */
  window.renderTree = o => {
    window.BAUBLES = !!o.baubles; set('tree', 0); const f = frame(B.ext), R = { f };
    for (const [id, L] of [['day', DAY], ['gold', GOLD], ['night', NIGHT]]) { lights(L); R[id] = shot(f); }
    R.lit = []; R.em = [];
    for (let s = 0; s < STAGES; s++) R.lit.push(pointSum(f, litCols(bulbs.filter(b => b.stage === s), 3.4, 2.1)));
    R.litStar = pointSum(f, [{ p: new THREE.Vector3(0, B.H + 0.3, 0.75), c: [1, 0.72, 0.3], I: 2.6, d: 4.2 }, { p: new THREE.Vector3(0, B.H - 0.25, 0.8), c: [1, 0.72, 0.3], I: 0.9, d: 3 }], true);
    // the emission: the tree a black mask, the lit bulbs alone bright (a white-hot heart: the middle of the glass)
    const was = new Map(); scene.traverse(q => { if (q.isMesh && q !== ground) { was.set(q, q.material); q.material = black; } });
    lights({});
    const em = c => new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Vector3(...c) } }, vertexShader: 'varying vec3 n; varying vec3 p; void main(){ n = normalize(normalMatrix*normal); vec4 q = modelViewMatrix*vec4(position,1.); p = q.xyz; gl_Position = projectionMatrix*q; }', fragmentShader: 'uniform vec3 c; varying vec3 n; varying vec3 p; void main(){ float f = max(0., dot(normalize(n), normalize(-p))); gl_FragColor = vec4(c*(0.9+0.7*f) + vec3(1.0,0.97,0.9)*0.42*pow(f,6.), 1.); }' });
    for (let s = 0; s < STAGES; s++) { for (const b of bulbs) b.mesh.material = b.stage === s ? (b.em || (b.em = em(COLS[b.c].map(q => q * 1.45)))) : black; R.em.push(shot(f)); }
    for (const b of bulbs) b.mesh.material = black; star.children[0].material = new THREE.ShaderMaterial({ vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 n; void main(){ float f = 0.62 + 0.75*max(0., dot(normalize(n), normalize(vec3(-0.55,0.6,0.6)))); gl_FragColor = vec4(vec3(1.5,0.82,0.17)*f, 1.); }' }); R.emStar = shot(f);
    for (const [q, m] of was) q.material = m;
    return { f, R };
  };
  window.renderGifts = n => {
    set('gifts', n); const f = frame(B.gift), R = { f };
    for (const [id, L] of [['day', DAY], ['gold', GOLD], ['night', NIGHT]]) { lights(L); R[id] = shot(f); }
    const low = bulbs.filter(b => b.p[1] < B.H * 0.42 && b.p[2] > -0.6);
    R.lit = pointSum(f, litCols(low, 0.95, 5.5));
    { const e = lights({ env: 0.22, key: 0.35 }) || shot(f); R.env = e; }
    return { f, R };
  };
  // (each present's own soft shadow on the stones)
  window.giftShadow = n => PILE.slice(0, n).filter(p => p.on == null).map(p => { const q = B.z / (B.z - p.z), r = { 'small-cube': 0.5, 'flat-wide': 0.95, tall: 0.6, hatbox: 0.72, medium: 0.78 }[p.m] * p.k; return { x: p.x * q, y: B.CAMH * (q - 1), r, f: 0.34, a: 0.6 }; });
  window.S = { THREE, bulbs, prof: Array.from(prof), y0, B };
  window.info = { bulbs: bulbs.length, perStage: Array.from({ length: STAGES }, (_, s) => bulbs.filter(b => b.stage === s).length), width: +(2 * Math.max(...prof)).toFixed(2), low: +y0.toFixed(2), gifts: gifts.length, sizes: Object.fromEntries(Object.entries(src).map(([n, s]) => [n, s.size.toArray().map(q => +q.toFixed(3))])) };

  // ---- the development (linear → the picture): exposure, the filmic curve, the glow, the alpha
  const aces = x => { const y = Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); return y > 1 ? 1 : y; }, srgb = x => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  const sum = (list) => { const A = new Float32Array(list[0][0].length); for (const [b, s] of list) for (let i = 0; i < A.length; i++) A[i] += b[i] * s; return A; };
  function blur(src2, w, h, r) { // three box passes ≈ a gaussian, rgb only
    let A = src2.slice(), T = new Float32Array(A.length);
    for (let pass = 0; pass < 3; pass++) for (const hor of [true, false]) { const n = hor ? w : h, m = hor ? h : w; for (let q = 0; q < m; q++) for (let c = 0; c < 3; c++) { let acc = 0; const at = i => (hor ? q * w + i : i * w + q) * 4 + c; for (let i = -r; i <= r; i++) acc += i >= 0 && i < n ? A[at(i)] : 0; for (let i = 0; i < n; i++) { T[at(i)] = acc / (2 * r + 1); const o = i - r, p2 = i + r + 1; if (o >= 0) acc -= A[at(o)]; if (p2 < n) acc += A[at(p2)]; } } [A, T] = [T, A]; }
    return A;
  }
  window.develop = (f, o) => {
    const { w, h } = f, base2 = o.base, A = new Float32Array(base2.length); for (let i = 0; i < A.length; i++) A[i] = base2[i] * (i % 4 === 3 ? 1 : o.exp || 1);
    for (const [b, s] of o.add || []) for (let i = 0; i < A.length; i++) if (i % 4 !== 3) A[i] += b[i] * s;
    let glow = null;
    if (o.em && o.em.length) { const E = sum(o.em); for (let i = 0; i < A.length; i++) if (i % 4 !== 3) A[i] += E[i]; const g1 = blur(E, w, h, 2), g2 = blur(E, w, h, 7); glow = new Float32Array(A.length); for (let i = 0; i < A.length; i++) if (i % 4 !== 3) glow[i] = g1[i] * (o.g1 == null ? 0.1 : o.g1) + g2[i] * (o.g2 == null ? 0.14 : o.g2); }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), im = x.createImageData(w, h), D = im.data;
    for (let i = 0; i < A.length; i += 4) {
      const a = Math.min(1, A[i + 3]); let R = A[i], G = A[i + 1], Bl = A[i + 2];
      if (glow) { R += glow[i]; G += glow[i + 1]; Bl += glow[i + 2]; }
      // (premultiplied linear over black → tone-mapped; the alpha = the coverage, or the light's own strength where only glow falls)
      const ca = Math.max(a, 1e-6); let r8, g8, b8, al = a;
      if (a > 0.98) { r8 = srgb(aces(R)); g8 = srgb(aces(G)); b8 = srgb(aces(Bl)); }
      else { const gr = glow ? glow[i] : 0, gg = glow ? glow[i + 1] : 0, gb = glow ? glow[i + 2] : 0; const or = srgb(aces((R - gr) / ca)), og = srgb(aces((G - gg) / ca)), ob = srgb(aces((Bl - gb) / ca)), hr = srgb(aces(gr)), hg = srgb(aces(gg)), hb = srgb(aces(gb)), ha = Math.max(hr, hg, hb); al = a + (1 - a) * ha; const pr = or * a + hr * (1 - a * 0.4), pg = og * a + hg * (1 - a * 0.4), pb = ob * a + hb * (1 - a * 0.4); r8 = Math.min(1, pr / Math.max(al, 1e-4)); g8 = Math.min(1, pg / Math.max(al, 1e-4)); b8 = Math.min(1, pb / Math.max(al, 1e-4)); }
      // (a LIT picture keeps only what its light changes: the unlit part stays the base look — day, dusk or night — under it)
      if (o.over && a > 0.02) { const ba = Math.max(base2[i + 3], 1e-6), d = Math.max(r8 - srgb(aces(base2[i] / ba)), g8 - srgb(aces(base2[i + 1] / ba)), b8 - srgb(aces(base2[i + 2] / ba))), m = Math.max(0, Math.min(1, (d - 0.012) / 0.085)); al *= m * m * (3 - 2 * m); }
      D[i] = Math.round(r8 * 255); D[i + 1] = Math.round(g8 * 255); D[i + 2] = Math.round(b8 * 255); D[i + 3] = Math.round(al * 255);
    }
    x.putImageData(im, 0, 0);
    // (a soft contact shadow under everything: behind the picture)
    if (o.shadow) { x.globalCompositeOperation = 'destination-over'; for (const s of o.shadow) { x.save(); x.translate(f.footX + s.x * B.PPU, f.footY + s.y * B.PPU); x.scale(1, s.f); const g = x.createRadialGradient(0, 0, 0, 0, 0, s.r * B.PPU); g.addColorStop(0, 'rgba(6,5,10,' + s.a + ')'); g.addColorStop(0.55, 'rgba(6,5,10,' + s.a * 0.62 + ')'); g.addColorStop(1, 'rgba(6,5,10,0)'); x.fillStyle = g; x.fillRect(-s.r * B.PPU, -s.r * B.PPU, 2 * s.r * B.PPU, 2 * s.r * B.PPU); x.restore(); } x.globalCompositeOperation = 'source-over'; }
    return cv;
  };
  // ---- THE POOL: the bulbs' light on the paving, summed at each point (z toward us), soft to nothing at its edge
  window.poolCv = (stages, gain, ppu = 14) => {
    const X = 6.4, Z0 = -5.2, Z1 = 6.2, F = ppu * B.z, yOf = z => F * B.CAMH / (B.z - z), top = yOf(Z0), bot = yOf(Z1), w = Math.ceil(2 * X * ppu * 1.18), h = Math.ceil(bot - top), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), im = x.createImageData(w, h), D = im.data, list = litCols(bulbs.filter(b => b.stage < stages), 1, 0);
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const depth = F * B.CAMH / (top + py + 0.5), gz = B.z - depth, gx = (px + 0.5 - w / 2) * depth / F; let r = 0, g = 0, b = 0;
      for (const q of list) { const dx = q.p.x - gx, dy = q.p.y, dz = q.p.z - gz, d2 = dx * dx + dy * dy + dz * dz, c = dy / Math.sqrt(d2) * q.I / (d2 + 0.6); r += c * q.c[0]; g += c * q.c[1]; b += c * q.c[2]; }
      { const l = (r + g + b) / 3, S = 2.4; r = Math.max(0, l + (r - l) * S); g = Math.max(0, l + (g - l) * S); b = Math.max(0, l + (b - l) * S); }   /* (its colours kept apart: summed they go white) */ const u = Math.hypot(gx / X, gz / (gz > 0 ? Z1 : -Z0)), win = u >= 1 ? 0 : (1 - u * u) * (1 - u * u), K = gain * win; r = srgb(Math.min(1, r * K)); g = srgb(Math.min(1, g * K)); b = srgb(Math.min(1, b * K)); const a = Math.max(r, g, b), i = (py * w + px) * 4; if (a > 0.004) { D[i] = r / a * 255; D[i + 1] = g / a * 255; D[i + 2] = b / a * 255; D[i + 3] = a * 255; }
    }
    x.putImageData(im, 0, 0); return { cv, footX: w / 2, footY: yOf(0) - top, ppu };
  };
  return window.info;
})();
</script>`;

/** the looks' development (one place: the assets + the looks) */
const DEV = `(() => {
  const SH = [{ x: 0, y: 0.02, r: 2.5, f: 0.3, a: 0.5 }, { x: 0, y: 0, r: 1.15, f: 0.3, a: 0.55 }], { f, R } = window.T, o = {};
  const put = (id, cfg) => { o[id] = window.develop(f, { shadow: SH, ...cfg }); };
  put('day', { base: R.day, exp: 1.15 }); put('gold', { base: R.gold, exp: 1.5 }); put('night', { base: R.night });
  for (let s = 1; s <= R.lit.length; s++) put('s' + s, { over: true, shadow: null, base: R.night, add: R.lit.slice(0, s).map(b => [b, 1]), em: R.em.slice(0, s).map(b => [b, 1]) });
  put('full', { over: true, shadow: null, base: R.night, add: [...R.lit.map(b => [b, 1]), [R.litStar, 1]], em: [...R.em.map(b => [b, 1]), [R.emStar, 1]] });
  return o;
})()`;

export async function run({ page, out, look, save, dataUrlToBuf }) {
  const t0 = Date.now(), took = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
  const f = await page.evaluate(() => { window.T = window.renderTree({ baubles: false }); return window.T.f; });
  await page.evaluate(`window.PICS = ${DEV}; 1`);
  console.log('the tree', JSON.stringify(f), took());
  const N = PILE.length, g = await page.evaluate(n => {
    window.G = []; let f = null;
    for (let i = 1; i <= n; i++) { const { f: f2, R } = window.renderGifts(i); f = f2; const sh = window.giftShadow(i); window.G.push({ day: window.develop(f, { base: R.day, exp: 1.12, shadow: sh }), gold: window.develop(f, { base: R.gold, exp: 1.25, shadow: sh }), night: window.develop(f, { base: R.night, exp: 0.8, shadow: sh }), lit: window.develop(f, { base: R.night, exp: 0.8, add: [[R.env, 0.75], [R.lit, 1]], shadow: sh }) }); }
    return f;
  }, N);
  console.log('the presents', JSON.stringify(g), took());
  if (look) {
    const pics = await page.evaluate(() => Object.fromEntries([...Object.entries(window.PICS).map(([k, c]) => [`tree-${k}`, c.toDataURL('image/png')]), ...['day', 'gold', 'night', 'lit'].map(k => [`gifts-12-${k}`, window.G[window.G.length - 1][k].toDataURL('image/png')]), ['pool', window.poolCv(4, 0.05).cv.toDataURL('image/png')]]));
    for (const [id, u] of Object.entries(pics)) save(`look-${id}.png`, dataUrlToBuf(u));
    return;
  }
  // ---- THE TWO SIZES: `hi` (the crisp tiers) + `lo`
  const meta = { z: BAKE.z, ppu: BAKE.PPU, H: BAKE.H, tree: { w: f.w, h: f.h, footX: +f.footX.toFixed(2), footY: +f.footY.toFixed(2) }, gift: { w: g.w, h: g.h, footX: +g.footX.toFixed(2), footY: +g.footY.toFixed(2), n: N, looks: ['day', 'gold', 'night', 'lit'] }, lo: 0.6, bytes: {} };
  for (const [sz, k] of [['hi', 1], ['lo', meta.lo]]) {
    const urls = await page.evaluate(([k, q]) => {
      const cut = c => { if (k === 1) return c; const d = document.createElement('canvas'); d.width = Math.round(c.width * k); d.height = Math.round(c.height * k); const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, d.width, d.height); return d; };
      const o = {}; for (const [id, c] of Object.entries(window.PICS)) o[`tree-${id}`] = cut(c).toDataURL('image/webp', q);
      // (the presents: one atlas — a column a look, a row a count, so a day's pile is ONE drawImage)
      const L = ['day', 'gold', 'night', 'lit'], w = Math.round(window.G[0].day.width * k), h = Math.round(window.G[0].day.height * k), at = document.createElement('canvas'); at.width = w * L.length; at.height = h * window.G.length; const x = at.getContext('2d'); x.imageSmoothingQuality = 'high';
      window.G.forEach((r, i) => L.forEach((l, j) => x.drawImage(r[l], j * w, i * h, w, h))); o.gifts = at.toDataURL('image/webp', q);
      return o;
    }, [k, BAKE.q]);
    for (const [id, u] of Object.entries(urls)) meta.bytes[`${id}-${sz}`] = save(`${id}-${sz}.webp`, dataUrlToBuf(u));
  }
  // ---- the pool (soft: one small size, a stage each: the light on the stones grows with the tree) + the wet stones' reflection of the lit tree
  const P = await page.evaluate(q => {
    const a = [1, 2, 3, 4].map(s => window.poolCv(s, 0.085)), c = document.createElement('canvas'); c.width = a[0].cv.width; c.height = a[0].cv.height * 4; const x = c.getContext('2d'); a.forEach((p, i) => x.drawImage(p.cv, 0, i * a[0].cv.height));
    const { f } = window.T, src = window.PICS.full, k = 0.42, w = Math.round(f.w * k), foot = Math.round(f.footY * k), d = document.createElement('canvas'); d.width = w; d.height = foot; const y = d.getContext('2d'); y.filter = 'blur(1.6px)'; y.translate(0, foot); y.scale(1, -1);
    // (mirrored about its foot, smeared along the wet stones: five copies down a short run)
    for (let i = 0; i < 5; i++) { y.globalAlpha = 0.34; y.drawImage(src, 0, 0, f.w, f.footY, 0, i * 2 - 4, w, foot); }
    const z = d.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.filter = 'none'; z.globalAlpha = 1; z.globalCompositeOperation = 'destination-in'; const gr = z.createLinearGradient(0, 0, 0, foot); gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.35, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); z.fillStyle = gr; z.fillRect(0, 0, w, foot);
    return { pool: c.toDataURL('image/webp', q), pw: a[0].cv.width, ph: a[0].cv.height, pfx: a[0].footX, pfy: a[0].footY, pppu: a[0].ppu, refl: d.toDataURL('image/webp', q), rw: w, rh: foot, rk: k, rfx: f.footX * k };
  }, BAKE.q);
  meta.bytes.pool = save('tree-pool.webp', dataUrlToBuf(P.pool)); meta.bytes.refl = save('tree-refl.webp', dataUrlToBuf(P.refl));
  Object.assign(meta, { pool: { w: P.pw, h: P.ph, footX: +P.pfx.toFixed(2), footY: +P.pfy.toFixed(2), ppu: P.pppu, rows: 4 }, refl: { w: P.rw, h: P.rh, footX: +P.rfx.toFixed(2), k: P.rk } });
  // ---- THE TWINKLE: the bulbs we can see (the front half, not hidden by a nearer one), their place in the tree's picture + their colour
  meta.twinkle = await page.evaluate(() => { const { bulbs, B } = window.S, { f } = window.T, o = []; for (const b of bulbs) { if (b.lp.z < 0.35) continue; const d = B.z - b.lp.z; o.push([+(f.footX + b.lp.x * B.PPU * B.z / d).toFixed(1), +(f.footY + (B.CAMH * (B.z / d - 1) - b.lp.y * B.z / d) * B.PPU).toFixed(1), b.c, b.stage]); } return o; });
  save('prom.json', Buffer.from(JSON.stringify(meta)));
  console.log(took(), 'bytes', Object.values(meta.bytes).reduce((a, b) => a + b, 0), JSON.stringify(meta.bytes));
}
