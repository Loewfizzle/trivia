// PINBALL — THE THREE CLAMPS (docs/pinball.md "THE SHIP"): yellow hydraulic jaws that bite the ship's rim. Cracked = bent, a dark crack, a spark now and then. Cut = the jaw snaps off and flies, a dark stub with a hot end stays.
import * as THREE from 'three';
import { CLAMPS_AT } from './table.js';
import { solid, still } from './kit.js';
import { builder, PX, PZ } from './shapes.js';

/** how far in front of the ship's rim the front clamp stands (mm): its arms lean that far */
const REACH = 25, DARK = new THREE.Color(0x222c34);
const Y = 'yellow', E = [0xffe27a, 0.15, 0.2, 0, 0], B = [0x0d1114, 0, 0.5, 0, 0], HOLE = [0x0a0f13, 0.3, 0.6, 0, 0];
/** local: +x = toward the ship, 0 = the place the rules name; `rim` = how high the ship's rim stands there. → [the foot that stays, the jaw that flies] */
function shapes(rim, flip) {
  const m = p => p.map(([x, y]) => [x * flip, y]), foot = builder(), jaw = builder(), d = 15, cut = rim - 22;
  const face = (b, p, z, mat) => { const c = m(p); let a = 0; for (let i = 0; i < c.length; i++) { const q = c[(i + 1) % c.length]; a += c[i][0] * q[1] - q[0] * c[i][1]; } if (a < 0) c.reverse(); for (let i = 2; i < c.length; i++) b.tri([...c[0], z], [...c[i - 1], z], [...c[i], z], [0, 0, 1], [0, 0, 1], [0, 0, 1], mat); }, stud = (b, x, y, z, r = 4.4) => { const from = b.size; b.lathe([[r + 1.2, 0], [r + 1.2, 0.8], [r, 1], [r, 2.4], [r * 0.7, 3.2], [0, 3.4]], [0, 0, 0], 'bolt', 6, { smooth: 0.95 }); b.bend(from, p => [p[0] + x * flip, -p[2] + y, p[1] + z], n => [n[0], -n[2], n[1]]); };
  foot.box([-11 * flip, 20, 0], [27, 3.5, 42], 'dark', { e: 1.2, edge: 'satin' }); for (const z of [-16, 16]) foot.bolt(-11 * flip, 23.5, z, 3.2, 'chrome', 2);
  foot.slab(m([[-22, 22], [-22, cut + 1.5], [-18, cut - 2], [-13, cut + 2.5], [-7, cut - 1.5], [-4, cut + 1], [0, 30], [3, 22]]), -d + 3, d - 3, Y, 1.4, E); face(foot, [[-18, 26], [-18, cut - 5], [-8, cut - 5], [-4, 26]], d - 2.7, HOLE); foot.tube([[-13 * flip, 27, d - 2], [-12 * flip, cut - 5, d - 2]], 2.6, 'chrome', 10);
  // (the jaw: a thick hook that closes over the rim and under it; a window cut in it, the ram behind)
  jaw.slab(m([[-22, cut + 2], [-24, rim + 8], [-17, rim + 20], [6, rim + 21], [20, rim + 13], [22, rim + 4], [15, rim + 4.5], [7, rim + 7], [0, rim + 6], [-2, rim - 2], [5, rim - 7], [11, rim - 9], [10, rim - 14], [0, rim - 16], [-4, cut + 2], [-8, cut - 1], [-13, cut + 3]]), -d, d, Y, 2.2, E);
  face(jaw, [[-19, cut + 5], [-20, rim - 4], [-6, rim - 4], [-7, cut + 5]], d + 0.3, HOLE); stud(jaw, -12, rim + 9, d + 0.2); stud(jaw, 9, rim + 13.5, d + 0.2, 2.6); stud(jaw, -13, rim - 11, d + 0.4, 3);
  const put = (p, q, z0, z1, z2, z3) => { const u = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...u), n = [-u[1] / l * flip, u[0] / l, 0], k = (t, z) => [(p[0] + u[0] * t) * flip + n[0] * 0.35, p[1] + u[1] * t + n[1] * 0.35, Math.max(-d + 2.4, Math.min(d - 2.4, z))], c = [k(0.04, z0), k(0.04, z1), k(0.96, z2), k(0.96, z3)]; if (flip < 0) c.reverse(); jaw.quad(...c, n, n, n, n, B); };
  for (const z of [-13, -2, 9]) { put([-17, rim + 20], [6, rim + 21], z, z + 5, z + 2, z - 3); put([6, rim + 21], [20, rim + 13], z - 3, z + 2, z, z - 5); } return [foot, jaw];
}
/** the front one: two tall arms with the ram between them, leaning to the rim (which stands high there), the jaw across both */
function frontShapes(rim, reach) {
  const foot = builder(), jaw = builder(), w = 17, cut = rim * 0.46, at = y => -12 + (y - 20) / (rim - 20) * (reach - 4); foot.box([-11, 20, 0], [27, 3.5, 44], 'dark', { e: 1.2, edge: 'satin' }); for (const z of [-17, 17]) for (const x of [-19, -3]) foot.bolt(x, 23.5, z, 2.8, 'chrome', 2);
  const arm = (b, y0, y1, rag) => { for (const s of [-1, 1]) { const a = at(y0), c = at(y1); b.slab([[a - 6, y0], [c - 6, y1 + (rag > 0 ? 3 : 0)], [c, y1 - (rag > 0 ? 2 : 0)], [c + 6, y1 + (rag > 0 ? 2 : 0)], [a + 6, y0], [a, y0 + (rag < 0 ? 3 : 0)]], s * (w - 3.5) - 3.5, s * (w - 3.5) + 3.5, Y, 1, E); } }; arm(foot, 21, cut, 1); arm(jaw, cut + 2, rim - 2, -1); foot.tube([[at(24), 24, 0], [at(cut + 6), cut + 6, 0]], 4.6, 'gun', 12); jaw.tube([[at(cut + 4), cut + 4, 0], [at(rim), rim, 0]], 2.8, 'chrome', 12); foot.tube([[at(34), 34, -w - 2], [at(34), 34, w + 2]], 2.4, 'bolt', 8);
  const q = reach; jaw.slab([[q - 24, rim - 13], [q - 28, rim - 2], [q - 23, rim + 9], [q - 14, rim + 13], [q + 5, rim + 12], [q + 9, rim + 7], [q + 7, rim + 4], [q - 2, rim + 5], [q - 7, rim + 2], [q - 7, rim - 3], [q + 1, rim - 7], [q + 2, rim - 11]], -w - 2, w + 2, Y, 2, E);
  const quad = (p, r, z0, z1, z2, z3) => { const u = [r[0] - p[0], r[1] - p[1]], l = Math.hypot(...u), n = [-u[1] / l, u[0] / l, 0], k = (t, z) => [p[0] + u[0] * t + n[0] * 0.35, p[1] + u[1] * t + n[1] * 0.35, Math.max(-w + 1, Math.min(w - 1, z))]; jaw.quad(k(0.04, z0), k(0.04, z1), k(0.96, z2), k(0.96, z3), n, n, n, n, B); }; const a = [q - 28, rim - 2], b = [q - 23, rim + 9], c = [q - 14, rim + 13], e = [q + 5, rim + 12]; for (const z of [-15, -3.5, 8]) { quad(b, c, z + 2, z + 7, z + 5, z); quad(c, e, z, z + 5, z + 1, z - 4); }
  for (const s of [-1, 1]) { const from = jaw.size; jaw.lathe([[5, 0], [5, 1], [3.8, 1.2], [3.8, 2.8], [2.6, 3.6], [0, 3.8]], [0, 0, 0], 'bolt', 6, { smooth: 0.95 }); const n = [-0.91, 0.41]; jaw.bend(from, p => [(a[0] + b[0]) / 2 + n[0] * p[1] - n[1] * p[0] * -1, (a[1] + b[1]) / 2 + n[1] * p[1] + n[0] * p[0] * -1, p[2] + s * 10], v => [n[0] * v[1] + n[1] * v[0], n[1] * v[1] - n[0] * v[0], v[2]]); } return [foot, jaw];
}
export function createClamps(scene, fx, rims) {
  const list = CLAMPS_AT.map(([x, y], k) => {
    const [a, b] = k === 2 ? frontShapes(rims[2], REACH) : shapes(rims[k], k === 1 ? -1 : 1), o = new THREE.Group(), m1 = solid(), m2 = solid(), foot = still(new THREE.Mesh(a.geo(), m1)), jaw = still(new THREE.Mesh(b.geo(), m2)); o.add(foot, jaw); if (k === 2) o.rotation.y = Math.PI / 2; o.position.set(PX(x), 0, PZ(y)); scene.add(o); m1.uniforms.uTint.value.set(DARK.r, DARK.g, DARK.b, 0);
    return { o, foot, jaw, m1, m2, x: PX(x), y: rims[k] + 8, z: PZ(y) - (k === 2 ? REACH : 0), hot: 0, gone: 0, bent: 0, next: 0.4, end: 0, dir: k === 0 ? -1 : k === 1 ? 1 : 0, rim: rims[k] };
  }), FLY = 0.62;
  return { list,
    /** the laser meets clamp k: 1 = it is cut, 0 = only cracked */
    hit(k, cut) { const c = list[k]; c.hot = 0.34; if (cut) { c.gone = FLY; c.end = 1.1; } },
    shut(k) { list[k].hot = 0.2; },
    /** holds(k) = how many hits it still needs (0 = cut), cracked(k); up = the ship's own small moves, so a jaw stays on its rim */
    update(dt, holds, cracked, up, t) {
      for (let k = 0; k < 3; k++) { const c = list[k], n = holds(k); c.hot = Math.max(0, c.hot - dt); c.end = Math.max(0, c.end - dt); c.gone = n > 0 ? 0 : Math.max(0, c.gone - dt); const q = 1 - c.gone / FLY, bent = n > 0 && cracked(k); c.bent += ((bent ? 1 : 0) - c.bent) * Math.min(1, dt / 0.05); const J = c.jaw;
        c.jaw.visible = n > 0 || c.gone > 0; c.m1.uniforms.uTint.value.w = n > 0 ? 0 : 0.98; const e = c.end > 0 ? c.end / 1.1 : 0; c.m1.uniforms.uHot.value.set(0.26 * e * e, 0.26 * e * e, 0.15 * e * e);
        if (n > 0) { J.position.set(0, up * 0.5 - 2 * c.bent, 0); J.rotation.set(0, 0.1 * c.bent, (k === 1 ? -1 : 1) * 0.2 * c.bent); } else if (c.gone > 0) { const out = k === 2 ? 1 : 1; J.position.set((k === 1 ? 1 : -1) * 46 * q * out, 74 * q - 120 * q * q, k === 2 ? 0 : 34 * q); J.rotation.set(2.2 * q, 1.3 * q, (k === 1 ? -3.4 : 3.4) * q); }
        const h = c.hot > 0 ? c.hot / 0.34 : 0; c.m2.uniforms.uHot.value.set(0.55 * h * h, 0.5 * h * h, 0.25 * h * h);
        if (bent && dt > 0) { c.next -= dt; if (c.next <= 0) { c.next = 0.7 + ((t * 7.3 + k * 0.37) % 1) * 1.1; fx.burst(c.x, c.y - 10, c.z + (k === 2 ? 8 : 12), { n: 7, v: 190, up: 0.7, hot: 1, life: 0.28 }); fx.flash(c.x, c.y - 10, c.z + 12, 22, [0.9, 0.95, 0.7], 0.08); } } }
    } };
}
