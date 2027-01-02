// PINBALL — THE SHIP (docs/pinball.md "THE SHIP"): Ben's model (assets/pinball/ship.glb, packed by scripts/build-pinball-models.py), tipped toward the player, 24 green lamps lit one by one by their angle, a clear dome in code,
// a dark cockpit, the alien in it (pilot.js). It hovers, lurches when a clamp is cut, flies off. No file = a plain steel saucer made here: the game never waits for it.
import * as THREE from 'three';
import { LIT, own, still, glass, solid, over } from './kit.js';
import { builder, lights, PX, PZ } from './shapes.js';
import { loadPilot, createPilot } from './pilot.js';

export const SHIP_AT = Object.freeze({ x: PX(64.5), y: 66, z: PZ(22.5), r: 74, tip: -23 * Math.PI / 180 });
/** how high the rim stands where each clamp holds it (left, right, front) */
export const RIMS = Object.freeze([66, 66, 95]);
/** the alien + his dome a little bigger than the hull's own scale: his head at least 34 points wide */
const BIG = 1.09;
const FILE = new URL('../../../assets/pinball/ship.glb?v=1', import.meta.url), R = SHIP_AT.r;

async function loadShip() {
  const r = await fetch(FILE); if (!r.ok) throw new Error(`ship: ${r.status}`); const buf = await r.arrayBuffer(), dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a GLB'); const jl = dv.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin = 28 + jl;
  const at = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView]; return [bin + (v.byteOffset || 0) + (a.byteOffset || 0), a.count]; }, pr = j.meshes[0].primitives[0], A = pr.attributes, g = new THREE.BufferGeometry(), s = j.nodes[0].scale[0], copy = (i, T, n) => { const [o, c] = at(i); return new T(buf.slice(o, o + c * n * T.BYTES_PER_ELEMENT)); };
  const P = copy(A.POSITION, Int16Array, 4), N = copy(A.NORMAL, Int8Array, 4), n = P.length / 4, p = new Float32Array(n * 3), q = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { p[i * 3 + k] = P[i * 4 + k] * s * R; q[i * 3 + k] = Math.max(-1, N[i * 4 + k] / 127); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(copy(A.TEXCOORD_0, Uint16Array, 2), 2, true)); if (A.TANGENT != null) g.setAttribute('aT', new THREE.BufferAttribute(copy(A.TANGENT, Int8Array, 4), 4, true)); g.setIndex(new THREE.BufferAttribute(copy(pr.indices, Uint16Array, 1), 1));
  const pic = async i => { const v = j.bufferViews[j.images[i].bufferView], url = URL.createObjectURL(new Blob([new Uint8Array(buf, bin + (v.byteOffset || 0), v.byteLength)], { type: 'image/webp' })), im = new Image(); im.src = url; await im.decode(); URL.revokeObjectURL(url); const t = new THREE.Texture(im); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
  return { geo: g, maps: await Promise.all([0, 1, 2].map(pic)), x: j.extras };
}
/** everything of the ship that comes from the net: both or null */
export async function loadSaucer() { const late = p => Promise.race([p.catch(e => { console.warn('a stand-in is used:', e && e.message); return null; }), new Promise(r => setTimeout(r, 8000, null))]), [ship, pilot] = await Promise.all([late(loadShip()), late(loadPilot())]); return { ship, pilot }; }

const LAMP = `uniform float uSpinL; uniform float uNear; uniform float uLampK; float pnLamp(vec2 p) { float i = floor(atan(p.y, p.x) * 3.8197186 + 12.0), a = fract((i - uSpinL) / 8.0); return uLampK * (0.3 + 1.0 * pow(1.0 - a, 3.0) + uNear * 0.5 * step(0.5, fract(i * 0.5 + uSpinL * 0.5))); }`;
const lampU = () => ({ uSpinL: { value: 0 }, uNear: { value: 0 }, uLampK: { value: 1 }, uHot: { value: new THREE.Vector3() } });
const shipMat = (maps, u, tan) => new THREE.ShaderMaterial({ defines: tan ? { TAN: 1 } : {}, uniforms: own({ tC: { value: maps[0] }, tN: { value: maps[1] }, tM: { value: maps[2] }, ...u }), vertexShader: `varying vec2 vU; varying vec3 vN; varying vec3 vP; varying vec3 vL;
#ifdef TAN
attribute vec4 aT; varying vec3 vT; varying float vS;
#endif
void main() { vU = uv; vL = position; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = mat3(modelMatrix) * normal;
#ifdef TAN
vT = mat3(modelMatrix) * aT.xyz; vS = aT.w < 0.0 ? -1.0 : 1.0;
#endif
gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `${LIT} ${LAMP} uniform sampler2D tC; uniform sampler2D tN; uniform sampler2D tM; uniform vec3 uHot; varying vec2 vU; varying vec3 vN; varying vec3 vP; varying vec3 vL;
#ifdef TAN
varying vec3 vT; varying float vS;
#endif
void main() { vec3 n = normalize(vN); vec3 t = texture2D(tN, vU).xyz * 2.0 - 1.0; vec3 m = texture2D(tM, vU).rgb; vec3 c0 = texture2D(tC, vU).rgb; c0 = c0 * c0 * (0.3 + 0.7 * c0);
#ifdef TAN
{ vec3 a = normalize(vT - n * dot(n, vT)), b = cross(n, a) * vS; n = normalize(a * t.x * 0.7 + b * t.y * 0.7 + n * t.z); }
#endif
  float lamp = smoothstep(0.35, 0.65, m.r); vec3 steel = mix(c0, vec3(0.62, 0.67, 0.7), 0.45); vec3 c = pnLit(vP, n, steel, 1.0, clamp(m.g * 0.55, 0.1, 0.45), 1.0) * step(lamp, 0.99); float k = pnLamp(vL.xz); vec3 v = normalize(uEye - vP);
  vec3 L = vec3(0.02, 0.16, 0.03) + pnLit(vP, n, vec3(0.05, 0.3, 0.06), 0.0, 0.1, 0.8) + vec3(0.05, 0.62, 0.05) * k * (0.35 + 0.65 * max(dot(n, v), 0.0)) + vec3(0.12, 0.4, 0.12) * pow(max(dot(n, v), 0.0), 14.0) * k * k; c = mix(c, L, lamp); c += uHot * (1.0 - lamp) * 0.5; gl_FragColor = vec4(pnScreen(c), lamp * clamp(k, 0.0, 1.0) * 0.5); }` });

export function createSaucer(scene) {
  const ship = new THREE.Group(), tip = new THREE.Group(), u = lampU(), parts = {}; ship.position.set(SHIP_AT.x, SHIP_AT.y, SHIP_AT.z); tip.rotation.x = SHIP_AT.tip; ship.add(tip); scene.add(ship);
  const put = (b, m, order = 0, to = tip) => { const e = still(new THREE.Mesh(b.geo ? b.geo() : b, m)); e.renderOrder = order; to.add(e); return e; }, steel = solid();
  // the cockpit: a dark floor, a padded seat, a narrow console with two small lights
  const c = builder(); c.lathe([[44, 3.2], [38, 2.2], [0, 2]], [0, 0, 0], 'gun', 36); c.lathe([[17, 2], [18, 8], [16, 11], [0, 12]], [0, 0, -6], 'rubber', 20, { squash: 0.8 }); c.block([[-16, -25], [16, -25], [19, -16], [-19, -16]], 2, 34, 'rubber', 'rubber', 3); const cock = put(c, steel); cock.position.y = 0;
  // no file: a saucer turned from the same outline, its lamps small domes lit by the same rule
  const plain = () => { const b = builder(); b.lathe([[0.72, -0.3], [0.9, -0.14], [1, -0.02], [1, 0.03], [0.93, 0.07], [0.78, 0.15], [0.62, 0.21], [0.58, 0.215], [0.57, 0.1], [0.5, 0.03]].map(p => [p[0] * R, p[1] * R]), [0, 0, 0], 'steel', 72); const g = builder(); for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2; g.lathe([[4.6, 0], [3.6, 1.8], [0, 2.6]], [Math.cos(a) * 0.86 * R, 0.1 * R, Math.sin(a) * 0.86 * R], 'white', 12); } const G2 = new THREE.Group(); G2.add(still(new THREE.Mesh(b.geo(), steel)), still(new THREE.Mesh(g.geo(), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vL; void main() { vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${LAMP} varying vec3 vL; void main() { float k = pnLamp(vL.xz); gl_FragColor = vec4(vec3(0.1, 0.75, 0.15) * (0.25 + 0.75 * min(k, 1.3)), min(1.0, k * 0.5)); }` })))); return G2; };
  let body = plain(); tip.add(body);
  // THE DOME: an egg of glass on a steel ring, clear in the middle, bright at its edge, one long window mirrored in it
  const dome = new THREE.Group(), db = builder(), DR = 46.5, DH = 80, prof = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI / 2; return [DR * Math.cos(a), DH * Math.sin(a)]; }); db.lathe(prof, [0, 0, 0], [0xbfeaf2, 0.035, 0.85, 0, 0], 48, { smooth: -1 }); dome.scale.set(BIG, BIG, BIG); dome.position.set(0, 16, -DR * BIG); tip.add(dome);
  const shell = put(db, glass({ side: THREE.FrontSide }), 3.3, dome), rb = builder(); rb.lathe([[DR + 3, -1], [DR + 3, 1.6], [DR + 1, 3], [DR - 1, 3], [DR - 1.5, 0]], [0, 0, 0], 'chrome', 48); const ring = put(rb, steel, 0, dome); shell.position.z = ring.position.z = DR;
  const gl = new THREE.PlaneGeometry(1, 1, 10, 1), gp = gl.attributes.position; for (let i = 0; i < gp.count; i++) { const s = gp.getX(i), t = gp.getY(i) + 0.5, a = -2.35 + s * 0.85, e = 0.62 + t * 0.2; gp.setXYZ(i, Math.cos(a + Math.PI) * DR * Math.cos(e) * -1 * 0.995, DH * Math.sin(e), Math.sin(a + Math.PI) * DR * Math.cos(e) * 0.995 + DR); } const shine = still(new THREE.Mesh(gl, over(new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, vertexShader: 'varying vec2 vQ; void main() { vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vQ; void main() { float a = smoothstep(0.0, 0.12, vQ.x) * smoothstep(1.0, 0.7, vQ.x) * smoothstep(0.0, 0.2, vQ.y) * smoothstep(1.0, 0.8, vQ.y); gl_FragColor = vec4(0.9, 1.0, 1.0, a * 0.34); }' })))); shine.renderOrder = 3.35; dome.add(shine);
  let pilot = null; const S = { look: [0, 20, 200], duck: 0, cheer: 0, slump: 0, glass: 1, wave: 0, t: 0, calm: false }, m = new THREE.Matrix4(), v = new THREE.Vector3();
  return { ship, tip, dome, u, S, get pilot() { return pilot; }, hot: u.uHot.value,
    /** the files are here: the real hull, the alien */
    dress(files) { if (files.ship) { tip.remove(body); body = put(files.ship.geo, shipMat(files.ship.maps, u, !!files.ship.geo.attributes.aT)); cock.visible = true; } if (files.pilot) { try { pilot = createPilot(files.pilot); pilot.group.position.set(0, 2.2, 0); pilot.group.scale.setScalar(BIG); tip.add(pilot.group); } catch (e) { console.warn('no pilot:', e && e.message); pilot = null; } } },
    /** where he looks: a place of the world in his own room */
    lookAt(x, y, z) { ship.updateMatrixWorld(true); const g = pilot ? pilot.group : tip; m.copy(g.matrixWorld).invert(); v.set(x, y, z).applyMatrix4(m); S.look[0] = v.x; S.look[1] = v.y; S.look[2] = v.z; },
    /** o = how far the dome stands open */
    open(o) { dome.rotation.x = -1.75 * o; shell.material.side = o > 0.02 ? THREE.DoubleSide : THREE.FrontSide; }, light(r, g, b) { if (pilot) pilot.flash.set(r, g, b); }, update(dt) { if (pilot) pilot.update(dt, S); } };
}
