// BOT BLITZ — THE NUMBERS OVER THINGS (docs/botblitz.md "THE SIGNS" · "WHAT COMES + GOES"): an enemy's count / HP, a rock's, a pod's with what it holds; bots gained ("+26 BOTS", it
// flies into the count) + lost ("-54 BOTS", ONE red number that adds up under the count) — screen-sized signs from the one atlas, laid on the finished picture at the phone's own 3×.
// One draw, made anew each frame, nothing kept.
import * as THREE from 'three';
import { ADDITIVE, still, instanced, upload } from './glsl.js';
import { signAtlas, iconCell, MORE, MORE_W, BOTS, BOTS_AT, COMMA, CW, CH, CAP, LINES, LINE_K } from './atlas.js';
import { LINE } from './danger.js';

const MAXQ = 170, WORD = 0.8, SPACE = 0.26, WHITE = [1, 1, 1], INK = [0.02, 0.04, 0.12], POP_INK = [0.1, 0.32, 0.95], LOST = [0.9, 0.05, 0.13], LOST_INK = [1, 1, 1], LINE_INK = [0.02, 0.05, 0.2], HIT_INK = [0.72, 0, 0.08], LINE_PT = 31;   // (red in a white line: read on a rock's red seam + in the red flash too)
/** a loss that comes this soon after the last one (s) adds to its number · how long the number stands · a gain stands HOLD s, then flies FLY s */
export const ADD_UP = 0.8, LOSS_S = 1.15, HOLD = 0.42, FLY = 0.3;
export function createLabels(uView) {
  const { geo, a } = instanced(new THREE.PlaneGeometry(1, 1), MAXQ, { aR: 4, aU: 4, aC: 4, aI: 4 }), U = { uView, tT: { value: null } };
  const mesh = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, depthTest: false,
    vertexShader: 'uniform vec2 uView; attribute vec4 aR, aU, aC, aI; varying vec2 vUv; varying vec4 vC, vI; void main() { vec2 k = vec2(position.x + 0.5, 0.5 - position.y), p = aR.xy + k * aR.zw; vUv = aU.xy + k * aU.zw; vC = aC; vI = aI; gl_Position = vec4(p.x * uView.x - 1.0, 1.0 - p.y * uView.y, 0.0, 1.0); }',
    fragmentShader: 'precision highp float; uniform sampler2D tT; varying vec2 vUv; varying vec4 vC, vI; void main() { vec4 t = texture2D(tT, vUv, -0.6); float o = smoothstep(0.35, 0.6, t.g), l = smoothstep(0.38, 0.6, t.r); if (o < 0.004) discard; gl_FragColor = vec4(mix(vI.rgb, vC.rgb, l), 1.0) * o * vC.a; }' })));
  mesh.renderOrder = 2;
  let A = null, n = 0; signAtlas().then(x => { A = x; U.tT.value = x.t; });
  const chars = new Int8Array(16), more = { v: 0, x: 0, y: 0, at: 9 }, sumUp = { v: 0, at: 9, x: 0, y: 0 }, gains = [0, 1].map(() => ({ v: 0, x: 0, y: 0, at: 9 })), gone = { v: 0, at: 9 }, net = { v: 0, at: 9 }, line = { k: 0, on: -1 }, tag = { x: 0, y: 0, half: 40, h: 28, foot: 0, w: 390, l: 0 };
  function quad(x, y, w, h, u, c, ink, al) {
    if (n >= MAXQ) return; const q = n * 4, R = a.aR.array, T = a.aU.array, C = a.aC.array, I = a.aI.array; n++;
    R[q] = x; R[q + 1] = y; R[q + 2] = w; R[q + 3] = h; T[q] = u[0]; T[q + 1] = u[1]; T[q + 2] = u[2]; T[q + 3] = u[3]; C[q] = c[0]; C[q + 1] = c[1]; C[q + 2] = c[2]; C[q + 3] = al; I[q] = ink[0]; I[q + 1] = ink[1]; I[q + 2] = ink[2]; I[q + 3] = 1;
  }
  /** the whole number `v` → its signs, the last digit first ("4,650": a comma from a thousand on) → how many */
  function spell(v, sign) { let m = 0, k = v, d = 0; do { if (d && d % 3 === 0) chars[m++] = COMMA; chars[m++] = k % 10; k = Math.floor(k / 10); d++; } while (k > 0 && d < 9); if (sign >= 0) chars[m++] = sign; return m; }
  const wide = (m, s) => { let w = 0; for (let i = 0; i < m; i++) w += A.adv[chars[i]] * s; return w; };
  function row(m, px, y, s, c, ink, al) { for (let i = m - 1; i >= 0; i--) { const ad = A.adv[chars[i]] * s; quad(px + ad / 2 - CW * s / 2, y - CH * s / 2, CW * s, CH * s, A.cell(chars[i]), c, ink, al); px += ad; } return px; }
  /** how wide "+26 BOTS" is at this height · its middle so that all of it is on the page */
  const botsW = (v, cap, sign) => { const s = cap / CAP; return wide(spell(v, sign), s) + (SPACE * CAP + BOTS_AT.w * WORD) * s; }, keep = (v, x, cap, sign) => { const w = A ? botsW(v, cap * 1.2, sign) / 2 + 8 : 60; return Math.max(tag.l + w, Math.min(tag.w - w, x)); };
  const api = {
    mesh, ready: () => !!A, signs: () => A && A.t,
    begin() { n = 0; },
    /** the whole number `v`, its middle at (x, y) css px, its digits `cap` px tall, white (or `c`) on the outline colour `ink`; `sign` 10 = + · 11 = − · 12 = × → its width */
    num(v, x, y, cap, ink, al = 1, sign = -1, c = WHITE) { if (!A || al < 0.02) return 0; const s = cap / CAP, m = spell(v, sign), w = wide(m, s); row(m, x - w / 2, y, s, c, ink, al); return w; },
    /** … and the word: "+26 BOTS" · `tail` = "× 10" after it (the bank) */
    bots(v, x, y, cap, ink, al = 1, sign = -1, c = WHITE, tail = 0) {
      if (!A || al < 0.02) return 0; const s = cap / CAP, z = s * WORD, gap = SPACE * CAP * s, bw = BOTS[2] / A.cell(0)[2] * CW * z; let w = botsW(v, cap, sign); if (tail) w += gap + wide(spell(tail, 12), s);
      let px = row(spell(v, sign), x - w / 2, y, s, c, ink, al) + gap; quad(px + BOTS_AT.w * z / 2 - bw / 2, y + CAP * (s - z) / 2 - CH * z / 2, bw, CH * z, BOTS, c, ink, al); px += BOTS_AT.w * z + gap; if (tail) row(spell(tail, 12), px, y, s, tail > 10 ? [1, 0.8, 0.2] : c, tail > 10 ? [0.14, 0.06, 0] : ink, al);   // (× 20: a RAMPAGE's prize, in gold)
      return w;
    },
    /** a special's icon, `d` px across */
    icon(sp, x, y, d, ink, al = 1, c = WHITE) { if (A) quad(x - d / 2, y - d / 2, d, d, iconCell(sp), c, ink, al); },
    /** THE COUNT's tag this frame: its middle, half its width, half its height, the lowest px a number may use, the page's width, where it begins (P4F: beside the RAMPAGE button) — what comes flies into it, what goes drops out of it */
    home(x, y, half, h, foot, w, l = 0) { tag.x = x; tag.y = y; tag.half = half; tag.h = h; tag.foot = foot; tag.w = w; tag.l = l; },
    /** "+26 BOTS" at (x, y): it stands a moment, then flies into the count (one that comes while it still stands adds to it: never two on top of each other) */
    gain(v, x, y) { let g = gains.find(q => q.at < HOLD); if (g) { g.v += v; g.at = Math.min(g.at, 0.1); return; } g = gains[0].at > gains[1].at ? gains[0] : gains[1]; g.v = v; g.x = x; g.y = y; g.at = 0; },
    /** THE STREAM's "+4 BOTS" (P4I-2; streamview.js says where), all of it on the page + never lower than clear over the count · would a number at height `y` lie on the count? */
    plus(v, x, y, k, al) { api.bots(v, keep(v, x, 25, 10), Math.min(y, tag.y - tag.h - 40), 25 * k, POP_INK, al, 10); }, near: y => y > tag.y - tag.h - 44,
    /** THE PLACE UNDER THE COUNT HOLDS ONE NUMBER (P4H): what comes last stands there alone — a loss, what he smashed gave, or a row of THE HORDE. Never two on top of each other
     *  "-54 BOTS": ONE red number, it adds up while the hits come close together → true when it is a new one (the tag shakes) */
    loss(v) { if (net.many && net.at < ADD_UP) { api.moment(-v); return false; } net.at = 9; sumUp.v = 0; if (gone.at < ADD_UP) { gone.v += v; gone.at = Math.min(gone.at, 0.16); return false; } gone.v = v; gone.at = 0; return true; },
    /** (THE ARMY SAVES YOU) what it cost: this number and no other · 0 = nothing stands there until the blow lands */
    cost(v) { net.at = 9; sumUp.v = 0; gone.v = v; gone.at = v ? 0 : 9; },
    /** A ROW OF THE HORDE (P4H): what it was in the end, freed less lost, "-3 BOTS" red, "+8 BOTS" blue; the next row's takes its place; nothing for 0 */
    net(v) { gone.at = 9; sumUp.v = 0; net.many = 0; net.v = v; net.at = v ? 0 : 9; },
    /** THE STREAM (P4I): what it took + what it gave in the same moment stand there as ONE number, more less lost; a loss that is still adding up goes into it → true: it goes down */
    moment(v) { const on = net.many && net.at < ADD_UP, was = on ? net.v : gone.at < ADD_UP ? -gone.v : 0; api.net(was + v); net.many = 1; if (on || was) net.at = Math.min(net.at, 0.16); return was + v < 0; },
    /** THE SMALL LINE under the count: -1 none · danger.js#LINE. One line at a time stands there: a loss or a gain goes first (`busy`) */
    line(i, cut = false) { line.want = i; if (cut) line.k = 0; },   // (`cut`: gone at once — the slow motion of a save would hold its fade for half a second)
    busy: () => gone.at < LOSS_S || net.at < LOSS_S || (sumUp.v > 0 && sumUp.at < 0.9 + FLY), saying: () => (line.k > 0.5 ? line.on : -1),
    /** how wide "465 BOTS × 10" is */
    wideBots: (v, cap, tail) => (A ? botsW(v, cap, -1) + SPACE * cap + wide(spell(tail, 12), cap / CAP) : 0),
    /** "+15 MORE", small + white, on the side that was missed: 0.7 s, no buzz, no shake */
    more(v, x, y) { more.v = v; more.x = x; more.y = y; more.at = 0; },
    /** WHAT MEGA BOT RAINED, one number that adds up under the count: `add` more now, it stands at (x, y); 0.9 s after the last one it flies into the count, the next starts anew */
    tally(add, x, y, dt) { if (add) { gone.at = net.at = 9; if (sumUp.at > 0.9) sumUp.v = 0; sumUp.v += add; sumUp.at = 0; } else sumUp.at += dt; const t = sumUp.at; if (!sumUp.v || t > 0.9 + FLY) return; if (t > 0.9) { fly(sumUp, (t - 0.9) / FLY, 32); return; } sumUp.x = x; sumUp.y = y; api.bots(sumUp.v, x, y, 32 * (1 + 0.28 * Math.max(0, 1 - t * 6)), POP_INK, 1, 10); },
    clear() { line.k = 0; line.want = -1; for (const g of gains) g.at = 9; more.at = sumUp.at = gone.at = net.at = 9; sumUp.v = gone.v = 0; },
    end(dt) {
      for (const g of gains) {
        if (g.at > HOLD + FLY) continue; g.at += dt; const t = g.at; if (t > HOLD) { fly(g, Math.min(1, (t - HOLD) / FLY), 27); continue; }
        const q = Math.min(1, t / 0.14); api.bots(g.v, keep(g.v, g.x, 27, 10), g.y - 18 * (1 - (1 - q) * (1 - q)), 27 * (q < 1 ? 0.6 + 0.6 * q : 1.2 - Math.min(0.2, (t - 0.14) * 2)), POP_INK, 1, 10);
      }
      const g1 = net.at < LOSS_S ? net : gone, up = g1 === net && net.v > 0, sg = up ? 10 : 11, v1 = Math.abs(g1.v);
      if (A && g1.at < LOSS_S) {
        g1.at += dt; const t = g1.at, q = Math.min(1, t / 0.16), e = 1 - (1 - q) * (1 - q), al = t > LOSS_S - 0.25 ? Math.max(0, (LOSS_S - t) / 0.25) : 1, cap = 25 * (1 + 0.3 * Math.max(0, 1 - t * 5)), w = botsW(v1, 25, sg), low = tag.y + tag.h + 20;
        // (it drops out under the tag; a tag that hangs at the foot of the screen has no room there: then it comes out beside it, or over it when it is too wide for that)
        let x = tag.x, y = low; if (low + 13 > tag.foot) { const l = tag.x - tag.l - tag.half - 12, r = tag.w - tag.x - tag.half - 12; if (Math.max(l, r) > w + 6) { x = r >= l ? tag.x + tag.half + 12 + w / 2 : tag.x - tag.half - 12 - w / 2; y = tag.y; } else y = tag.y - tag.h - 24; }
        x = keep(v1, x, 25, sg); const under = y === low; api.bots(v1, under ? x : tag.x + (x - tag.x) * (0.6 + 0.4 * e), under ? y + 5 * (1 - e) : y, cap, up ? POP_INK : LOST_INK, al, sg, up ? WHITE : LOST);
      }
      { const busy = api.busy(), on = line.want >= 0 && !busy && (line.on === line.want || line.k < 0.02); if (on) line.on = line.want; line.k = Math.max(0, Math.min(1, line.k + (on ? dt : -dt) * 7));
        if (A && line.k > 0.02 && line.on >= 0) { const w = LINE_PT * LINE_K, x = Math.max(tag.l + w / 2 - 4, Math.min(tag.w - w / 2 + 4, tag.x)); quad(x - w / 2, tag.y + tag.h + 4 + 4 * (1 - line.k), w, LINE_PT, LINES[line.on], WHITE, line.on === LINE.HIT || line.on === LINE.OUT ? HIT_INK : LINE_INK, line.k); } }
      if (A && more.at < 0.7) {
        more.at += dt; const t = more.at / 0.7, al = t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 1, k = 22, y = more.y - 10 * t, w = MORE_W * k / CAP, nw = wide(spell(more.v, 10), k / CAP), x = more.x - (nw + w) / 2; api.num(more.v, x + nw / 2, y, k, INK, al, 10); quad(x + nw, y - CH * k / CAP / 2, w + 8, CH * k / CAP, MORE, WHITE, INK, al);
      }
      geo.instanceCount = n; mesh.visible = n > 0; if (n) for (const k of ['aR', 'aU', 'aC', 'aI']) upload(a[k], n * 4);
      return n > 0;
    },
    /** one more icon after `end` (the special's own, on its tag) */
    late(sp, x, y, d, al) { if (!A) return false; quad(x - d / 2, y - d / 2, d, d, iconCell(sp), WHITE, [0.02, 0.05, 0.14], al); geo.instanceCount = n; mesh.visible = true; for (const k of ['aR', 'aU', 'aC', 'aI']) upload(a[k], n * 4); return true; },
    dispose() { geo.dispose(); mesh.material.dispose(); },
  };
  /** the last way into the count: it speeds up, gets small + is gone in the tag */
  function fly(g, t, cap) { const e = t * t * (3 - 2 * t), x = keep(g.v, g.x, cap, 10); api.bots(g.v, x + (tag.x - x) * e, g.y - 18 + (tag.y - g.y + 18) * e, cap * (1 - 0.45 * e), POP_INK, t > 0.85 ? (1 - t) / 0.15 : 1, 10); }
  return api;
}
