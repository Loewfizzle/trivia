// SIDEWAYS — THE ROADSIDE (P2B — docs/sideways.md "THE ROAD"): the STREET LAMP + the CHEVRON SIGN's frame — Kenney's "City Kit (Roads)"
// models (CC0 — assets/sideways/models/CREDITS.md), the owner's files as they came (lamp.glb · sign.glb), read by the car's own small
// reader (no GLTFLoader). Their colours are a palette picture the files only NAME (it is not in the delivery): each face points at ONE
// cell of it, so a vertex's `u` IS its colour's name — the view colours the pieces itself:
//   aTone 0  the pole / the posts / the frame (lit)      1  the lamp's GLASS (unlit: pale by day, the night's glow)
//         2  the sign's own panel (dark — the game's chevron face stands in front of it)
// The sign's FACE is ours: a plane the view draws its chevrons on, tilted back toward the overhead camera.
// THE BILLBOARD (P2C — docs/sideways.md "THE BILLBOARDS"): Kenney's "Racing Kit" billboard (CC0; its banner blanked in the delivery),
// billboard.glb as it came — FOUR primitives by material: `grey` = its scaffold, `bark` + `road` + `tankco` = its PANEL (back, rim, face).
// A billboard read from 58° overhead is a sliver: so the PANEL is hinged on the scaffold's top and LEANS BACK toward the camera (the
// scaffold stands half as tall under it — the model's own parts, re-posed once, here); the picture is ours: a plane just in front of
// the panel, 16 : 9 (the panel is stretched from its 2 : 1 to carry it whole).
//   loadProps() → { lamp, sign, face, board, boardFace } (geometries, in metres) · boxProps() (plain boxes — what the page falls back to)
import * as THREE from 'three';
import { reader } from './car.js';

export const PROP_REV = 1;
const LAMP_URL = new URL('../../../assets/sideways/models/lamp.glb', import.meta.url), SIGN_URL = new URL('../../../assets/sideways/models/sign.glb', import.meta.url);
const BOARD_URL = new URL('../../../assets/sideways/models/billboard.glb', import.meta.url);
/** THE BILLBOARD: its picture is `w` × `h` metres (16 : 9), hinged `hinge` metres up (the scaffold's top), leaning back `tilt` radians;
 *  `mid` = the picture's middle above the foot — where its light is (the ghost test's eyes) */
export const BOARD = Object.freeze({ w: 5.2, h: 5.2 * 9 / 16, hinge: 2.45, tilt: 0.6, mid: 2.45 + Math.cos(0.6) * 5.2 * 9 / 32 });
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

/** a point of the PANEL: `u` up the panel from its hinge, `n` out of its face → metres from the board's foot (the panel leans back) */
const lean = (u, n) => [BOARD.hinge + u * Math.cos(BOARD.tilt) + n * Math.sin(BOARD.tilt), -u * Math.sin(BOARD.tilt) + n * Math.cos(BOARD.tilt)];
/** THE BILLBOARD's picture: a plane just in front of the leaning panel; u runs along +X, v up the panel */
function boardFaceGeo() {
  const { w, h } = BOARD, [y0, z0] = lean(0, 0.3), [y1, z1] = lean(h, 0.3), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-w / 2, y0, z0, w / 2, y0, z0, -w / 2, y1, z1, w / 2, y1, z1]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 1, 3, 2]), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  return g;
}
/** the billboard's file → ONE geometry: its scaffold (half as tall, lit: tone 0) + its panel hinged on the scaffold's top, leaning back (dark: tone 2) */
async function readBoard() {
  const res = await fetch(`${BOARD_URL}?v=${PROP_REV}`);
  if (!res.ok) throw new Error(`${BOARD_URL}: ${res.status}`);
  const { json, acc } = reader(await res.arrayBuffer()), S = BOARD.w, pos = [], nor = [], tone = [], idx = [];
  // (the model: 1 unit wide — x −0.064 … 0.936 — its panel y 0.5 … 1, facing +Z; its scaffold y 0 … 0.93 behind it)
  const CX = 0.4362, PANEL_Y = 0.5, UP = BOARD.h / (0.5 * S), ct = Math.cos(BOARD.tilt), st = Math.sin(BOARD.tilt), FOOT = BOARD.hinge / (0.93 * S);
  for (const pr of json.meshes[0].primitives) {
    const name = json.materials[pr.material].name, P = acc(pr.attributes.POSITION), N = acc(pr.attributes.NORMAL), I = acc(pr.indices), base = pos.length / 3, panel = name !== 'grey';
    for (let v = 0; v < P.length; v += 3) {
      const x = (P[v] - CX) * S;
      if (panel) {
        const [y, z] = lean((P[v + 1] - PANEL_Y) * S * UP, P[v + 2] * S);
        pos.push(x, y, z); nor.push(N[v], N[v + 1] * ct + N[v + 2] * st, -N[v + 1] * st + N[v + 2] * ct);
      } else { pos.push(x, P[v + 1] * S * FOOT, P[v + 2] * S); nor.push(N[v], N[v + 1], N[v + 2]); }
      tone.push(panel ? 2 : 0);
    }
    for (let k = 0; k < I.length; k++) idx.push(base + I[k]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('aTone', new THREE.BufferAttribute(new Float32Array(tone), 1)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  return g;
}

export async function loadProps() {
  const [lamp, sign, board] = await Promise.all([read(LAMP_URL), read(SIGN_URL), readBoard()]);
  return {
    board, boardFace: boardFaceGeo(),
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
  // (the billboard's stand-in: two posts + a slab where the leaning panel's middle is)
  box(0.3, BOARD.hinge, 0.3, -1.9, BOARD.hinge / 2, -0.6, 0); box(0.3, BOARD.hinge, 0.3, 1.9, BOARD.hinge / 2, -0.6, 0); box(BOARD.w, 0.3, 2.6, 0, BOARD.mid, -0.75, 2);
  const board = done();
  return { lamp, sign, face: faceGeo(), board, boardFace: boardFaceGeo(), real: false };
}
