// BOT BLITZ — THE NUMBERS OVER THINGS (docs/botblitz.md "THE SIGNS"): an enemy's count / HP, a rock's, a pod's with what it holds, the "+12" of bots that
// join — screen-sized signs from the one atlas, laid on the finished picture at the phone's own 3×. One draw, made anew each frame, nothing kept.
import * as THREE from 'three';
import { ADDITIVE, still, instanced, upload } from './glsl.js';
import { signAtlas, iconCell, MORE, MORE_W, CW, CH, CAP } from './atlas.js';

const MAXQ = 120, POPS = 12;
export function createLabels(uView) {
  const { geo, a } = instanced(new THREE.PlaneGeometry(1, 1), MAXQ, { aR: 4, aU: 4, aC: 4, aI: 4 }), U = { uView, tT: { value: null } };
  const mesh = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, depthTest: false,
    vertexShader: 'uniform vec2 uView; attribute vec4 aR, aU, aC, aI; varying vec2 vUv; varying vec4 vC, vI; void main() { vec2 k = vec2(position.x + 0.5, 0.5 - position.y), p = aR.xy + k * aR.zw; vUv = aU.xy + k * aU.zw; vC = aC; vI = aI; gl_Position = vec4(p.x * uView.x - 1.0, 1.0 - p.y * uView.y, 0.0, 1.0); }',
    fragmentShader: 'precision highp float; uniform sampler2D tT; varying vec2 vUv; varying vec4 vC, vI; void main() { vec4 t = texture2D(tT, vUv, -0.6); float o = smoothstep(0.35, 0.6, t.g), l = smoothstep(0.38, 0.6, t.r); if (o < 0.004) discard; gl_FragColor = vec4(mix(vI.rgb, vC.rgb, l), 1.0) * o * vC.a; }' })));
  mesh.renderOrder = 2;
  let A = null, n = 0; signAtlas().then(x => { A = x; U.tT.value = x.t; });
  const chars = new Int8Array(7), pops = Array.from({ length: POPS }, () => ({ v: 0, x: 0, y: 0, at: 9, c: null })); let pi = 0; const more = { v: 0, x: 0, y: 0, at: 9 }, sumUp = { v: 0, at: 9 };
  function quad(x, y, w, h, u, c, ink, al) {
    if (n >= MAXQ) return; const q = n * 4, R = a.aR.array, T = a.aU.array, C = a.aC.array, I = a.aI.array; n++;
    R[q] = x; R[q + 1] = y; R[q + 2] = w; R[q + 3] = h; T[q] = u[0]; T[q + 1] = u[1]; T[q + 2] = u[2]; T[q + 3] = u[3]; C[q] = c[0]; C[q + 1] = c[1]; C[q + 2] = c[2]; C[q + 3] = al; I[q] = ink[0]; I[q + 1] = ink[1]; I[q + 2] = ink[2]; I[q + 3] = 1;
  }
  const api = {
    mesh, ready: () => !!A,
    begin() { n = 0; },
    /** the whole number `v`, its middle at (x, y) css px, its digits `cap` px tall, white (or `c`) on the outline colour `ink`; `sign` 10 = + → its width */
    num(v, x, y, cap, ink, al = 1, sign = -1, c = WHITE) {
      if (!A || al < 0.02) return 0;
      let m = 0, k = v; do { chars[m++] = k % 10; k = Math.floor(k / 10); } while (k > 0 && m < 6);
      if (sign >= 0) chars[m++] = sign;
      const s = cap / CAP; let w = 0; for (let i = 0; i < m; i++) w += A.adv[chars[i]] * s;
      let px = x - w / 2;
      for (let i = m - 1; i >= 0; i--) { const ad = A.adv[chars[i]] * s; quad(px + ad / 2 - CW * s / 2, y - CH * s / 2, CW * s, CH * s, A.cell(chars[i]), c, ink, al); px += ad; }
      return w;
    },
    /** a special's icon, `d` px across */
    icon(sp, x, y, d, ink, al = 1, c = WHITE) { if (A) quad(x - d / 2, y - d / 2, d, d, iconCell(sp), c, ink, al); },
    /** "+12" that rises from (x, y) */
    pop(v, x, y, c, ink, sign = 10) { const p = pops[pi]; pi = (pi + 1) % POPS; p.v = v; p.x = x; p.y = y; p.at = 0; p.c = c; p.ink = ink; p.sign = sign; },
    /** "+15 MORE", small + white, on the side that was missed: 0.7 s, no buzz, no shake */
    more(v, x, y) { more.v = v; more.x = x; more.y = y; more.at = 0; },
    /** WHAT A RAMPAGE RAINED, one number that adds up over him (never a hail of "+1"): `add` more now, it stands at (x, y); 0.9 s after the last one it goes, the next starts anew */
    tally(add, x, y, dt) { if (add) { if (sumUp.at > 0.9) sumUp.v = 0; sumUp.v += add; sumUp.at = 0; } else sumUp.at += dt; if (!sumUp.v || sumUp.at > 1.2) return; const t = sumUp.at; api.num(sumUp.v, x, y, 34 * (1 + 0.28 * Math.max(0, 1 - t * 6)), POP_INK, t > 0.9 ? (1.2 - t) / 0.3 : 1, 10); },
    clear() { for (const p of pops) p.at = 9; more.at = sumUp.at = 9; sumUp.v = 0; },
    end(dt) {
      for (const p of pops) { if (p.at > 1) continue; p.at += dt / 0.95; const t = Math.min(1, p.at), g = t < 0.16 ? 0.6 + t / 0.16 * 0.55 : 1.15 - Math.min(0.15, (t - 0.16) * 1.2); api.num(p.v, p.x, p.y - 46 * (1 - (1 - t) * (1 - t)), 30 * g, p.ink, t > 0.7 ? (1 - t) / 0.3 : 1, p.sign, p.c); }
      if (A && more.at < 0.7) {
        more.at += dt; const t = more.at / 0.7, al = t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 1, k = 22, y = more.y - 10 * t, w = MORE_W * k / CAP; let d = 1, u = more.v; while (u > 9) { u = Math.floor(u / 10); d++; }
        const nw = (A.adv[10] + d * A.adv[0]) * k / CAP, x = more.x - (nw + w) / 2; api.num(more.v, x + nw / 2, y, k, INK, al, 10); quad(x + nw, y - CH * k / CAP / 2, w + 8, CH * k / CAP, MORE, WHITE, INK, al);
      }
      geo.instanceCount = n; mesh.visible = n > 0; if (n) for (const k of ['aR', 'aU', 'aC', 'aI']) upload(a[k], n * 4);
      return n > 0;
    },
    /** one more icon after `end` (the special's own, on its tag) */
    late(sp, x, y, d, al) { if (!A) return false; quad(x - d / 2, y - d / 2, d, d, iconCell(sp), WHITE, [0.02, 0.05, 0.14], al); geo.instanceCount = n; mesh.visible = true; for (const k of ['aR', 'aU', 'aC', 'aI']) upload(a[k], n * 4); return true; },
    dispose() { geo.dispose(); mesh.material.dispose(); },
  };
  return api;
}
const WHITE = [1, 1, 1], INK = [0.02, 0.04, 0.12], POP_INK = [0.13, 0.33, 1];
