// THE ALIEN RUNNER — THE FILES (R3 — scripts/build-alienrun-assets.py): the alien, the props' real models, the two maps of the Earth, the moon over the farm. Everything is asked for at once, before
// the first run can start; a file that fails (or takes over 8 s) = null: a plain block stands in for it, the game goes on.
import * as THREE from 'three';

const DIR = new URL('../../../assets/alienrun/', import.meta.url), REV = 6, WAIT = 8000;
/** our own small reader of a packed file → { json, meshes: { name: geometry } } */
export function parse(buf) {
  const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a GLB');
  const jl = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin = 28 + jl, meshes = {};
  const at = i => { const a = json.accessors[i], v = json.bufferViews[a.bufferView]; return { n: a.count, off: bin + (v.byteOffset || 0) + (a.byteOffset || 0), st: v.byteStride || 0 }; };
  json.nodes.forEach(nd => {
    const pr = json.meshes[nd.mesh].primitives[0], A = pr.attributes, s = nd.scale[0], g = new THREE.BufferGeometry(), set = (k, a, n, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, n, !!norm));
    { const { n, off } = at(A.POSITION), q = new Int16Array(buf, off, n * 4), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = q[i * 4 + k] * s; set('position', p, 3); }
    { const { n, off } = at(A.NORMAL), q = new Int8Array(buf, off, n * 4), o = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) o[i * 3 + k] = Math.max(-1, q[i * 4 + k] / 127); set('normal', o, 3); }
    if (A._PART != null) { const { n, off } = at(A._PART), q = new Uint8Array(buf), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = q[off + i * 4]; set('aK', o, 1); }
    if (A.COLOR_0 != null) { const { n, off } = at(A.COLOR_0), q = new Uint8Array(buf, off, n * 4), o = new Float32Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) o[i * 4 + k] = q[i * 4 + k] / 255; o[i * 4 + 3] = 0; } set('aC', o, 4); }
    if (A.JOINTS_0 != null) { const j = at(A.JOINTS_0), w = at(A.WEIGHTS_0); set('aJ', new Uint8Array(buf, j.off, j.n * 4).slice(), 4); set('aW', new Uint8Array(buf, w.off, w.n * 4).slice(), 4, true); }
    { const { n, off } = at(pr.indices); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, off, n).slice(), 1)); }
    meshes[nd.name] = g;
  });
  return { json, meshes, view: i => { const v = json.bufferViews[i]; return new Uint8Array(buf, bin + (v.byteOffset || 0), v.byteLength); } };
}
const picture = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
const texture = (im, mip) => { const t = new THREE.Texture(im); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.needsUpdate = true; return t; };
async function model(name) { const r = await fetch(new URL(`models/${name}.glb?v=${REV}`, DIR)); if (!r.ok) throw new Error(`${name}: ${r.status}`); return parse(await r.arrayBuffer()); }
async function alien() {
  const m = await model('alien'), X = m.json.extras, v = m.view(X.pose), H = new Uint16Array(v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength)), rows = new Float32Array(H.length); for (let i = 0; i < H.length; i++) rows[i] = THREE.DataUtils.fromHalfFloat(H[i]);
  const url = URL.createObjectURL(new Blob([m.view(m.json.images[0].bufferView)], { type: 'image/webp' })), eyes = texture(await picture(url), false); URL.revokeObjectURL(url); return { ...X, geo: m.meshes.alien, rows, eyes };
}
const map = async (name, mip = true) => texture(await picture(new URL(`${name}.webp?v=${REV}`, DIR).href), mip);
/** → { alien, props, day, clouds, moon } (each its thing or null) */
export function loadFiles() {
  const late = p => Promise.race([p.catch(e => { console.warn('a stand-in is used:', e && e.message); return null; }), new Promise(r => setTimeout(r, WAIT, null))]);
  return Promise.all([late(alien()), late(model('props').then(m => { if (m.meshes.meteor) m.meshes.meteor.userData.cracks = m.json.extras.cracks; return m.meshes; })), late(map('earth/day')), late(map('earth/clouds')), late(map('moon', false))]).then(([a, props, day, clouds, moon]) => ({ alien: a, props, day, clouds, moon }));
}
