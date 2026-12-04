// SIDEWAYS — THE ROADSIDE (P2B — docs/sideways.md "THE ROAD"): the STREET LAMP + the CHEVRON SIGN's frame — Kenney's "City Kit (Roads)"
// models (CC0 — assets/sideways/models/CREDITS.md), the owner's files as they came (lamp.glb · sign.glb), read by the car's own small
// reader (no GLTFLoader). Their colours are a palette picture the files only NAME (it is not in the delivery): each face points at ONE
// cell of it, so a vertex's `u` IS its colour's name — the view colours the pieces itself:
//   aTone 0  the pole / the posts / the frame (lit)      1  the lamp's GLASS (unlit: pale by day, the night's glow)
//         2  the sign's own panel (dark — the game's chevron face stands in front of it)
// The sign's FACE is ours: a plane the view draws its chevrons on, tilted back toward the overhead camera.
// (P2C's BILLBOARD is gone — the owner, Dec 4: "they look dumb".)
//   loadProps() → { lamp, sign, face } (geometries, in metres) · boxProps() (plain boxes — what the page falls back to)
import * as THREE from 'three';
import { reader } from './car.js';

export const PROP_REV = 1;
const LAMP_URL = new URL('../../../assets/sideways/models/lamp.glb', import.meta.url), SIGN_URL = new URL('../../../assets/sideways/models/sign.glb', import.meta.url);
/** THE LAMP: 0.675 units tall, its arm 0.2 units toward −Z → × 9 = 6.1 m tall, the arm 1.8 m (its glass over the painted edge line — never
 *  over a lane). THE SIGN: 1 unit wide (along Z), its posts 0.6 tall, facing −X → × 4 = 4 m wide, 2.4 m tall */
export const LAMP_SCALE = 9, SIGN_SCALE = 4;
/** THE FACE (ours): metres wide × tall, its middle above the sign's foot, tilted back this far (radians) so the overhead camera reads it */
export const FACE = Object.freeze({ w: 3.7, h: 2.3, y: 2.45, x: -0.28, tilt: 0.62 });
/** where the lamp's glass hangs, from its foot (metres: toward its arm, up) */
export const LAMP_HEAD = Object.freeze({ reach: 1.35, y: 5.9 });

async function read(url) {
  const res = await fetch(`${url}?v=${PROP_REV}`);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const { json, acc } = reader(await res.arrayBuffer()), pr = json.meshes[0].primitives[0];
  return { P: acc(pr.attributes.POSITION), N: acc(pr.attributes.NORMAL), UV: acc(pr.attributes.TEXCOORD_0), I: acc(pr.indices) };
}
/** a model's mesh → a geometry in metres; `tone(u)` names a vertex's piece by its palette cell */
function build({ P, N, UV, I }, scale, tone) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(P.length), t = new Float32Array(P.length / 3);
  for (let i = 0; i < P.length; i++) pos[i] = P[i] * scale;
  for (let v = 0; v < t.length; v++) t[v] = tone(UV[v * 2]);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3));
  g.setAttribute('aTone', new THREE.BufferAttribute(t, 1));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  return g;
}
/** THE FACE: a plane facing −X (the oncoming car), its top leaning back; u runs along +Z (the driver's right), v up */
function faceGeo() {
  const { w, h, y, x, tilt } = FACE, ux = Math.sin(tilt) * h / 2, uy = Math.cos(tilt) * h / 2, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x - ux, y - uy, -w / 2, x - ux, y - uy, w / 2, x + ux, y + uy, -w / 2, x + ux, y + uy, w / 2]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 2, 1, 1, 2, 3]), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  return g;
}

export async function loadProps() {
  const [lamp, sign] = await Promise.all([read(LAMP_URL), read(SIGN_URL)]);
  return {
    // (the lamp's palette column 0.53 = its glass; everything else of it is the pole. The sign: column 0.47 = posts + frame, the rest its panel)
    lamp: build(lamp, LAMP_SCALE, u => (u > 0.5 ? 1 : 0)),
    sign: build(sign, SIGN_SCALE, u => (u > 0.4 && u < 0.5 ? 0 : 2)),
    face: faceGeo(), real: true,
  };
}

/** THE STAND-INS (a model that will not load): a plain pole with a glass block, two plain posts with a bar — the same answer's shape */
export function boxProps() {
  const pile = [];
  const box = (w, h, d, x, y, z, tone) => { const b = new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed(); pile.push([b, tone]); };
  const done = () => {
    let n = 0; for (const [b] of pile) n += b.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), t = new Float32Array(n); let o = 0;
    for (const [b, tone] of pile) { pos.set(b.attributes.position.array, o * 3); nor.set(b.attributes.normal.array, o * 3); t.fill(tone, o, o + b.attributes.position.count); o += b.attributes.position.count; }
    pile.length = 0;
    const g = new THREE.BufferGeometry(), idx = new Uint16Array(n); for (let i = 0; i < n; i++) idx[i] = i;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aTone', new THREE.BufferAttribute(t, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    return g;
  };
  box(0.3, 6, 0.3, 0, 3, 0, 0); box(0.3, 0.3, 1.6, 0, 6, -0.8, 0); box(0.45, 0.2, 0.9, 0, 5.85, -1.35, 1);
  const lamp = done();
  box(0.25, 3, 0.25, 0, 1.5, -2.4, 0); box(0.25, 3, 0.25, 0, 1.5, 2.4, 0); box(0.2, 1.2, 4.2, -0.1, 2.9, 0, 2);
  const sign = done();
  return { lamp, sign, face: faceGeo(), real: false };
}
