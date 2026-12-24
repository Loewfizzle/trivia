// LIGHTS OUT P3 — THE MODELS (a VIEW: nothing here reaches the rules, the hash or the log — docs/lightsout.md "THE PACKER").
// Reads the packer's files (scripts/build-lightsout-assets.py → assets/lightsout/models/*.glb): ONE mesh a file, positions int16 + the
// node's scale, normals int8 (none on a FACETED model — flat-shaded in the view), UVs uint16 or COLOR_0 bytes (sRGB; alpha 0 = THE PAINT),
// 4 bone bytes + 4 weight bytes a vertex, THE POSES (a half-float RGBA texture: a row a frame, a bone = 2 texels — its skin rotation as a
// unit quaternion + its translation), the clip table (row · frames · len · loop · the in-place speed), the albedo + the glow as WebP.
// Our own small reader (JAYWALK's way): no GLTFLoader, nothing kept but the geometry + two textures + the pose texture.
import * as THREE from 'three';

const DIR = new URL('../../../assets/lightsout/models/', import.meta.url);
/** a model file replaced → bump (the cache's key). 2 = P4, THE BOSSES' LOOK FIX: the brute + the overlord re-packed at the full delivered mesh, the brute's AIM 15° up
 *  · 3 = P8, THE BRUTE: its own rig + clips, its surface (the bent normal, the roughness), its muzzle */
export const MODELS_REV = 3;
export const CAST = Object.freeze(['trooper', 'walker', 'swarmer', 'brute', 'overlord', 'mothership', 'scout']);
const LIN8 = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });

/** the bytes fetched (the lab's "MB loaded") */
export const loaded = { bytes: 0, files: 0 };

/** a model file → { name, geo, pose (DataTexture | null), clips, bones, rows, fps, flat, double (an open mesh: both sides drawn), size, tris, map, glow, glowK,
 *  surf (THE SURFACE — P8, the brute: { nrm, rough }), muzzle (the barrel's mouth: { bone, p, d } at rest + `rows`, its bone a pose row) } */
export async function parseModel(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a GLB');
  const jl = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin = 20 + jl + 8;
  const node = json.nodes[0], prim = json.meshes[node.mesh].primitives[0], A = prim.attributes, s = node.scale[0], X = json.extras.lo;
  const at = i => { const a = json.accessors[i], bv = json.bufferViews[a.bufferView]; return { a, off: bin + (bv.byteOffset || 0) + (a.byteOffset || 0), stride: bv.byteStride || 0 }; };
  const g = new THREE.BufferGeometry();
  { const { a, off } = at(A.POSITION), q = new Int16Array(buf, off, a.count * 4), p = new Float32Array(a.count * 3);
    for (let v = 0; v < a.count; v++) { p[v * 3] = q[v * 4] * s; p[v * 3 + 1] = q[v * 4 + 1] * s; p[v * 3 + 2] = q[v * 4 + 2] * s; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); }
  const n = json.accessors[A.POSITION].count;
  if (A.NORMAL != null) { const { off } = at(A.NORMAL), q = new Int8Array(buf, off, n * 4), o = new Float32Array(n * 3);
    for (let v = 0; v < n; v++) { o[v * 3] = Math.max(-1, q[v * 4] / 127); o[v * 3 + 1] = Math.max(-1, q[v * 4 + 1] / 127); o[v * 3 + 2] = Math.max(-1, q[v * 4 + 2] / 127); }
    g.setAttribute('normal', new THREE.BufferAttribute(o, 3)); }
  else g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));   // (FACETED: the view shades it flat — a slot only)
  if (A.TEXCOORD_0 != null) { const { off } = at(A.TEXCOORD_0), q = new Uint16Array(buf, off, n * 2), o = new Float32Array(n * 2);
    for (let v = 0; v < n * 2; v++) o[v] = q[v] / 65535;
    g.setAttribute('uv', new THREE.BufferAttribute(o, 2)); }
  { const c = new Float32Array(n * 3), paint = new Float32Array(n);
    if (A.COLOR_0 != null) { const { off } = at(A.COLOR_0), q = new Uint8Array(buf, off, n * 4);
      for (let v = 0; v < n; v++) { c[v * 3] = LIN8[q[v * 4]]; c[v * 3 + 1] = LIN8[q[v * 4 + 1]]; c[v * 3 + 2] = LIN8[q[v * 4 + 2]]; paint[v] = q[v * 4 + 3] < 128 ? 1 : 0; } }
    else c.fill(1);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('paint', new THREE.BufferAttribute(paint, 1)); }
  if (A.JOINTS_0 != null) {
    g.setAttribute('aJ', new THREE.BufferAttribute(new Uint8Array(buf, at(A.JOINTS_0).off, n * 4).slice(), 4));
    g.setAttribute('aW', new THREE.BufferAttribute(new Uint8Array(buf, at(A.WEIGHTS_0).off, n * 4).slice(), 4, true));
  }
  // (the sway = one byte a vertex, a step of its view's stride apart — P4: it rides in the normal's spare 4th byte, its accessor 3 bytes in)
  if (A._PART != null && X.parts) {   // (P8 — THE BRUTE's shoulder pads, by their part: the shader keeps their facets)
    const { off, stride } = at(A._PART), st = stride || 4, q = new Uint8Array(buf), o = new Uint8Array(n), l = 1 + X.parts.indexOf('padL'), r = 1 + X.parts.indexOf('padR');
    for (let v = 0; v < n; v++) { const k = q[off + v * st]; o[v] = k > 0 && (k === l || k === r) ? 255 : 0; }
    g.setAttribute('aPad', new THREE.BufferAttribute(o, 1, true)); }
  if (A._SWAY != null) { const { off, stride } = at(A._SWAY), st = stride || 4, q = new Uint8Array(buf), o = new Float32Array(n); for (let v = 0; v < n; v++) o[v] = q[off + v * st] / 255; g.setAttribute('sway', new THREE.BufferAttribute(o, 1)); }
  { const { a, off } = at(prim.indices); g.setIndex(new THREE.BufferAttribute(a.componentType === 5125 ? new Uint32Array(buf, off, a.count).slice() : new Uint16Array(buf, off, a.count).slice(), 1)); }
  g.computeBoundingBox(); g.computeBoundingSphere();
  let pose = null;
  if (X.pose) {
    const bv = json.bufferViews[X.pose.bufferView], data = new Uint16Array(buf, bin + (bv.byteOffset || 0), X.pose.w * X.pose.h * 4).slice();
    pose = new THREE.DataTexture(data, X.pose.w, X.pose.h, THREE.RGBAFormat, THREE.HalfFloatType);
    pose.minFilter = pose.magFilter = THREE.NearestFilter; pose.generateMipmaps = false; pose.needsUpdate = true;
  }
  const image = async (i, srgb = true) => {
    const bv = json.bufferViews[json.images[i].bufferView], blob = new Blob([new Uint8Array(buf, bin + (bv.byteOffset || 0), bv.byteLength)], { type: json.images[i].mimeType });
    let src;
    try { src = await createImageBitmap(blob); }
    catch { src = await new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(blob); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = no; im.src = u; }); }
    const t = new THREE.Texture(src); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; t.needsUpdate = true;
    return t;
  };
  const map = X.tex != null ? await image(X.tex) : null, glow = X.glow != null ? await image(X.glow) : null;
  const surf = X.nrm != null ? { nrm: await image(X.nrm, false), rough: await image(X.rough, false) } : null;
  // (P8 — THE MUZZLE: its bone's rotation + place in every pose row as plain numbers, read ONCE: horde.js#mouth blends them exactly as the skin's shader does)
  let muzzle = null;
  if (X.muzzle && pose) {
    // (the barrel's own rows of the pose picture + the arm's that carries it)
    const D = pose.image.data, W = X.pose.w, R = X.rows, no = n => (typeof n === 'string' ? X.boneNames.indexOf(n) : n), rowsOf = b => { const o = new Float32Array(R * 7); for (let r = 0; r < R; r++) for (let k = 0; k < 7; k++) o[r * 7 + k] = THREE.DataUtils.fromHalfFloat(D[(r * W + b * 2) * 4 + k]); return o; };
    const b = no(X.muzzle.bone), a = X.boneNames ? no('UpperArmR') : -1, rows = rowsOf(b);
    muzzle = { bone: b, p: Float32Array.from(X.muzzle.p), d: Float32Array.from(X.muzzle.d), rows, arm: a < 0 ? null : { bone: a, p: Float32Array.of(-0.46, 1.72, -0.25), rows: rowsOf(a) }, feet: X.boneNames.includes('FootL') ? [rowsOf(no('FootL')), rowsOf(no('FootR'))] : null };
  }
  return { name: X.name, geo: g, pose, clips: X.clips || {}, bones: X.bones || 0, rows: X.rows || 0, fps: X.fps || 0, flat: !!X.flat, double: !!X.double, size: X.size, tris: X.tris, map, glow, glowK: X.glowK || 1, surf, muzzle, boneNames: X.boneNames || [] };
}

/** one model by name (three tries — a missing file = null: the scene draws nothing for it, never throws) */
export async function loadModel(name) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(new URL(`${name}.glb?v=${MODELS_REV}`, DIR));
      if (r.ok) { const b = await r.arrayBuffer(); loaded.bytes += b.byteLength; loaded.files++; return await parseModel(b); }
    } catch { /* the next try */ }
    await new Promise(res => setTimeout(res, 400 * (i + 1)));
  }
  return null;
}

/** a clip's row at time t (s) — a loop wraps, a one-shot holds its last frame: the float row (its fraction = the blend to the next row) */
export function clipRow(c, t) {
  if (c.loop) { let ph = t / c.len; ph -= Math.floor(ph); return c.row + ph * c.frames; }
  const k = t <= 0 ? 0 : t >= c.len ? 1 : t / c.len;
  return c.row + k * (c.frames - 1);
}
/** THE SPEED RULE (the owner): a clip's playback rate from the speed the thing really moves (m/s) and the clip's in-place speed — no foot slide */
export const rateFor = (c, mps) => (c && c.speed ? mps / c.speed : 1);
/** where a bone (by name) carries the rest point `p` at a pose row, in the model's own space → [x, y, z] (a load-time look, never a frame's; null = no such bone) */
export function boneAt(model, bone, row, p) {
  const b = model.boneNames.indexOf(bone);
  if (b < 0 || !model.pose) return null;
  const D = model.pose.image.data, at = (row * model.pose.image.width + b * 2) * 4, h = k => THREE.DataUtils.fromHalfFloat(D[at + k]);
  const v = new THREE.Vector3(p[0], p[1], p[2]).applyQuaternion(new THREE.Quaternion(h(0), h(1), h(2), h(3)));
  return [v.x + h(4), v.y + h(5), v.z + h(6)];
}
