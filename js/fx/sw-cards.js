// SIDEWAYS — THE CARDS MOVE (Dec 21 2026 — docs/vault.md "SIDEWAYS's THREE CARDS"; built like js/fx/jw-cards.js) — the motion of GOLD RUSH,
// SHAKEDOWN + END OF THE LINE, on the SHARED surface (js/fx/renderer.js — never a canvas per card) through THE GL PAINTER. The picture is the card's
// material (css/vault.css .vl-s-sw-*); this lights ITS OWN PIXELS again: every light is a plate cut out of that picture (sw-specs.js#SW_LIGHTS — the
// rings, the reflections, the lamps, the flames, the gold; scripts/build-sideways-lights.py), drawn 'lighter' at the CSS crop's own mapping — so it
// sits on its spot at every size, with no box or seam, and never on the car (it is cut out of every plate that passes behind it).
//   END OF THE LINE (legendary): waves of light are born at the tunnel's end and rush OUT ring by ring, faster + brighter as they come (the car
//     drives IN — never the other way), the light at the end swelling with each, then down the wet road toward the viewer; the tail lights pulse, the
//     brakes tapped now and then; THE BORDER LASER in cyan + magenta.
//   SHAKEDOWN (epic): the cop's bar swells red / blue, washing the smoke, his car + the road; the wreck's fire climbs, flickers + breathes, its embers
//     drift off, its reflection shimmers on the road.
//   GOLD RUSH (rare): a glint crosses the gem's facets, its shards + its flying gold twinkle; every 4.5 s THE BURST — a shower of sparks out of the
//     gem, a warm flash, the gold on the wet road blazing up with it.
// PURE of the time (sw-specs.js's curves): the same frame on every phone, a loop with no jump; no random, nothing allocated a frame. Reduced motion = the
// frame at stillT, its lights on.
import { stamp, glow, sparkle } from './kit.js';
import { image } from './sg-kit.js';
import { rrect } from './renderer.js';
import { drawComet } from './laser.js';
import { SW_SPECS, SW_AW, SW_AH, SW_LIGHTS, ringAt, roadAt, endAt, tailAt, brakeAt, copAt, fireAt, wander, SHAKE_LOOP, GOLD_LOOP, BURST, burstT, flashAt, glintAt, popAt, POPS } from './sw-specs.js';

const ART = new URL('../../assets/vault/sw/', import.meta.url).href;
const E = 'card-endofline', K = 'card-shakedown', G = 'card-goldrush';
const URLS = { [E]: `${ART}${SW_LIGHTS[E].file}.webp`, [K]: `${ART}${SW_LIGHTS[K].file}.webp`, [G]: `${ART}${SW_LIGHTS[G].file}.webp` };
/** the CSS crop's mapping (jw-specs.js#jwMap), worked out in place: art px → the slot */
let k = 1, ox = 0, oy = 0;
function map(s, crop) {
  k = crop[3] === 'w' ? (s.w / SW_AW) * crop[2] : Math.max(s.w / SW_AW, s.h / SW_AH) * crop[2];
  ox = (s.w - SW_AW * k) * (crop[0] / 100); oy = (s.h - SW_AH * k) * (crop[1] / 100);
}
/** a card's sheet: its own texture (gl.js fxOwn), never a third of the atlas every card's sprites share */
const sheet = url => { const im = image(url); if (im && !im.fxOwn) im.fxOwn = true; return im; };
/** one light of a sheet at strength a (over 1 = laid twice) */
function lit(c, im, P, a) {
  if (!im) return;
  while (a > 0.004) { c.globalAlpha = a > 1 ? 1 : a; c.drawImage(im, P[0], P[1], P[2], P[3], ox + P[4] * k, oy + P[5] * k, P[2] * P[6] * k, P[3] * P[6] * k); a -= 1; }
}
const names = (n, pre) => Object.freeze(Array.from({ length: n }, (_, i) => pre + i));
const begin = (c, s) => { c.save(); rrect(c, 0, 0, s.w, s.h, s.opts.radius || 12); c.clip(); c.globalCompositeOperation = 'lighter'; };
const end = c => { c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
/** a hash → [0, 1) (the particles' own numbers, worked out once) */
const hn = n => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };

const RING = names(13, 'r'), RING_S = names(6, 's'), SHADE = names(10, 'd'), WET = names(10, 'w'), WET_R = names(3, 'x');
const LASER = { ramp: ['214,248,255', '130,234,255', '96,214,255', '160,130,255', '232,72,226', '255,44,196', '255,30,180', '255,30,180', '255,30,180', '255,30,180'], tail: 0.42, lap: 4, still: false, radius: 12 };
function endOfLine(c, s, t, Q) {
  const S = SW_SPECS[E], full = !!s.opts.full, P = SW_LIGHTS[E].parts, im = sheet(URLS[E]), calm = full ? 1 : 0.94;
  map(s, full ? S.full : S.strip); begin(c, s);
  // 0 · between two waves a ring rests: a shade over the picture's own neon that lifts as the light reaches it (SONIC BOOM's city does the same)
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 10; i++) lit(c, im, P[SHADE[i]], 0.44 * (1 - Math.min(1, 1.6 * ringAt(t, i))));
  c.globalCompositeOperation = 'lighter';
  // 1 · THE RINGS, far → near: the wave going through them (the strip's right edge fades its picture: the mouth's rings there have their own faded cut)
  for (let i = 12; i >= 0; i--) lit(c, im, !full && i < 6 ? P[RING_S[i]] : P[RING[i]], (0.06 + 1.2 * ringAt(t, i)) * calm);
  // 2 · THE LIGHT AT THE END
  lit(c, im, P.end, endAt(t) * calm);
  lit(c, im, P.rim, 1.15 * ringAt(t, 0) * calm);   // … and over his roof's edge as it comes past him
  // 3 · THE WET ROAD: the wave's light running down its reflections toward the viewer
  for (let j = 0; j < 10; j++) lit(c, im, P[WET[j]], (0.1 + 2 * roadAt(t, j)) * calm);
  for (let j = 0; j < 3; j++) lit(c, im, P[WET_R[j]], (0.08 + roadAt(t, j * 3)) * (full ? 1 : 0.45));
  // 4 · THE TAIL LIGHTS + what they throw on the road
  const b = tailAt(t);
  lit(c, im, P.tl, 1.7 * b); lit(c, im, P.tr, 1.7 * b * (full ? 1 : 0.85)); lit(c, im, P.tref, 1.2 * b);
  const br = brakeAt(t);   // (the brakes: a hit of red blooming past the bars — the same shape as the rest of the time, only bigger, or nobody sees it at 390)
  if (br > 0.01) for (let i = 0; i < 2; i++) { const x = ox + S.tail[i][0] * k, y = oy + S.tail[i][1] * k; stamp(c, glow('255,40,34', 0.12), x, y, (full ? 210 : 230) * k, br * 0.9); stamp(c, glow('255,150,130', 0.3), x, y, 90 * k, br * 0.8); }
  end(c);
  // 5 · THE BORDER LASER (every legendary)
  LASER.still = !!Q.still; LASER.radius = s.opts.radius || 12;
  drawComet(c, s.w, s.h, t, LASER);
}

const FLAME = names(4, 'f'), SHINE = names(10, 'g');
const EMB = 26, emb = new Float32Array(EMB * 6);   // (x across the fire, rise, drift, turns a loop, phase, size)
for (let i = 0; i < EMB; i++) { emb[i * 6] = hn(i) * 2 - 1; emb[i * 6 + 1] = 0.75 + 0.75 * hn(i + 40); emb[i * 6 + 2] = 14 + 74 * hn(i + 80); emb[i * 6 + 3] = 3 + Math.floor(hn(i + 120) * 3); emb[i * 6 + 4] = hn(i + 160); emb[i * 6 + 5] = 0.7 + 0.7 * hn(i + 200); }
/** a plate of the fire again, climbing off its foot: u 0 → 1 = its life */
function climb(c, im, P, S, u, a) {
  const fx = S.fire[0], fy = S.fire[1], sx = 1 - 0.16 * u, sy = 1 + 0.2 * u, up = 34 * u;
  c.globalAlpha = a > 1 ? 1 : a;
  c.drawImage(im, P[0], P[1], P[2], P[3], ox + (fx + (P[4] - fx) * sx + 6 * u) * k, oy + (fy + (P[5] - fy) * sy - up) * k, P[2] * P[6] * sx * k, P[3] * P[6] * sy * k);
}
function shakedown(c, s, t, Q) {
  const S = SW_SPECS[K], full = !!s.opts.full, P = SW_LIGHTS[K].parts, im = sheet(URLS[K]), calm = full ? 1 : 0.94, F = fireAt(t);
  map(s, full ? S.full : S.strip); begin(c, s);
  // 1 · the fire's heat on the smoke, then the flames: three of them climbing in turn, four hearts flickering on their own
  lit(c, im, P.heat, (0.25 + 0.75 * F) * calm);
  if (im) for (let i = 0; i < 3; i++) { const u = (t * 9 / SHAKE_LOOP + i / 3) % 1; climb(c, im, P.fire, S, u, Math.sin(u * Math.PI) * (0.28 + 0.3 * F)); }
  for (let i = 0; i < 4; i++) lit(c, im, P[FLAME[i]], (0.05 + 0.75 * wander(t, SHAKE_LOOP, 7 + i * 2, i * 1.7)) * (0.5 + 0.35 * F) * calm);
  // 2 · its reflection shimmering down the wet road (less of it while the blue washes over: the two together go pastel)
  const wet = calm * (1 - 0.6 * copAt(t, 1));
  for (let i = 0; i < 10; i++) lit(c, im, P[SHINE[i]], (0.15 + 0.4 * F + 0.6 * wander(t, SHAKE_LOOP, 9, -i * 0.42)) * wet);
  // 3 · THE POLICE LIGHTS: red, blue, red — each a swell over the smoke, his car, the road
  lit(c, im, P.cr, 1.25 * copAt(t, 0) * calm); lit(c, im, P.cb, 1.35 * copAt(t, 1) * calm);
  // 4 · THE EMBERS rising off the fire, drifting right with the smoke
  const n = Math.round((full ? EMB : 18) * Q.q), g = glow('255,150,50', 0.3), h = glow('255,226,160', 0.4), fx = S.fire[0], fy = S.fire[1], fw = S.fire[2], fh = S.fire[3], big = full ? 1 : 1.5;
  for (let i = 0; i < n; i++) {
    const o = i * 6, u = (t * emb[o + 3] / SHAKE_LOOP + emb[o + 4]) % 1, a = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (0.65 + 0.35 * Math.sin(t * Math.PI * 2 * (12 + (i % 5)) / SHAKE_LOOP + i));
    const x = fx + emb[o] * fw * 0.75 * (1 - 0.3 * u) + emb[o + 2] * u * u + 7 * Math.sin(u * 9 + i), y = fy - 70 - fh * emb[o + 1] * u, d = emb[o + 5] * big * (!full && i % 4 === 0 ? 1.3 + 0.16 * (i % 5) : 1) * k;
    stamp(c, g, ox + x * k, oy + y * k, 17 * d, a * 0.75, 21 * d); stamp(c, h, ox + x * k, oy + y * k, 5.5 * d, a, 10 * d);
  }
  end(c);
}

const FACET = names(9, 'c'), DUST = names(4, 't'), ROAD = names(3, 'q');
const SPK = 56, spk = new Float32Array(SPK * 5);   // (vx, vy in art px / s, life, size, a late start)
for (let i = 0; i < SPK; i++) { const an = -Math.PI * (0.06 + 0.94 * hn(i + 7)), v = 210 + 430 * hn(i + 57); spk[i * 5] = Math.cos(an) * v * 1.15; spk[i * 5 + 1] = Math.sin(an) * v; spk[i * 5 + 2] = 0.75 + 0.6 * hn(i + 107); spk[i * 5 + 3] = 0.5 + 1.1 * hn(i + 157) ** 2; spk[i * 5 + 4] = 0.12 * hn(i + 207); }
const GRAV = 430;
/** the car's top edge at art x (Infinity past the car) — what flies behind it is not drawn over it */
function roofAt(R, x) { for (let i = 1; i < R.length; i++) if (x < R[i][0]) return x < R[0][0] ? Infinity : R[i - 1][1] + (R[i][1] - R[i - 1][1]) * (x - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return Infinity; }
function goldRush(c, s, t, Q) {
  const S = SW_SPECS[G], full = !!s.opts.full, P = SW_LIGHTS[G].parts, im = sheet(URLS[G]), calm = full ? 1 : 0.94, p = burstT(t), F = flashAt(t), gl = glintAt(t);
  map(s, full ? S.full : S.strip); begin(c, s);
  // 1 · the picture's flying gold + the road's gold, in sets that twinkle on their own; the gem's heart glowing
  for (let i = 0; i < 4; i++) { const w = wander(t, GOLD_LOOP, 5 + i * 2, i * 1.3); lit(c, im, P[DUST[i]], (0.08 + 1.1 * w * w + 0.3 * F) * calm); }
  for (let i = 0; i < 3; i++) { const w = wander(t, GOLD_LOOP, 7 + i * 2, 4 + i * 1.9); lit(c, im, P[ROAD[i]], (0.05 + 1.2 * w * w) * (1 - 0.6 * F) * calm); }
  lit(c, im, P.core, (0.12 + 0.3 * wander(t, GOLD_LOOP, 4, 2) + 0.6 * F) * calm);
  // 2 · THE GLINT across the facets, flaring at the white one
  if (gl > -3) for (let i = 0; i < 9; i++) { const d = 1 - Math.abs(i - gl) / 1.7; if (d > 0) lit(c, im, P[FACET[i]], d * d * (3 - 2 * d) * 1.15 * calm); }
  const st = full ? S.star : S.starStrip, sg = gl > -3 ? Math.max(0, 1 - Math.abs(gl - (full ? 4.6 : 6.2)) / 2) : 0;
  if (sg > 0) { stamp(c, glow('255,224,150', 0.2), ox + st[0] * k, oy + st[1] * k, 90 * k * sg, 0.7 * sg); stamp(c, sparkle('255,250,232', 96), ox + st[0] * k, oy + st[1] * k, (full ? 120 : 110) * k * (0.6 + 0.4 * sg), sg); }
  // 3 · THE BURST: the warm flash, the road's gold blazing up with it (a beat behind), the shower of sparks
  lit(c, im, P.flash, 0.8 * F * calm);
  const rd = p < 0.06 ? p / 0.06 : Math.exp(-(p - 0.06) / 0.55); if (rd > 0.01) lit(c, im, P.road, 0.68 * rd * calm);
  if (!full) { c.globalCompositeOperation = 'source-over'; stamp(c, glow('4,3,14', 0.3), s.w - 20, s.h * 0.7, 62, 0.55 + 0.35 * Math.min(1, rd)); c.globalCompositeOperation = 'lighter'; }   // (the tier gem stands on the road's gold: a shade under it, or its blue halo goes green)
  if (p < 1.6) {
    const n = Math.round(SPK * Q.q), R = S.roof, big = full ? 1.5 : 1.7, gx = S.gem[0] - 14, gy = S.gem[1] + (full ? 0 : 16), hd = glow('255,206,110', 0.3);
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = i * 5, q = p - spk[o + 4], L = spk[o + 2] * (full ? 1 : 1.25); if (q <= 0 || q >= L) continue;
      // (the strip shows only the foot of the gem: there the shower leaves lower + wider, over the roof and down past the nose — out in the dark, where it is seen)
      const vx = full ? spk[o] * 1.35 : (i % 3 ? -1 : 0.6) * (120 + 1.5 * Math.abs(spk[o])), vy = spk[o + 1] * (full ? 1.15 : 0.2 + 0.5 * hn(i + 330)), dr = 1 - 0.28 * q / L, x = gx + vx * q * dr, y = gy + vy * q * dr + GRAV * q * q / 2, r0 = roofAt(R, x);
      if (y > r0 - 3 || y > 470) continue;
      const b = Math.max(0, q - 0.02 - 0.05 * hn(i + 300)), x0 = gx + vx * b * dr, y0 = gy + vy * b * dr + GRAV * b * b / 2, u = q / L, a = (1 - u * u) * Math.min(1, q / 0.05);
      c.strokeStyle = u + (i % 4) * 0.12 > 0.6 ? 'rgb(255,150,46)' : 'rgb(255,220,130)';   // (cooling as they fall)
      c.globalAlpha = a; c.lineWidth = Math.max(0.5, 2.3 * spk[o + 3] * big * k * (1 - 0.5 * u));
      if (c.fxLine) c.fxLine(ox + x0 * k, oy + y0 * k, ox + x * k, oy + y * k); else { c.beginPath(); c.moveTo(ox + x0 * k, oy + y0 * k); c.lineTo(ox + x * k, oy + y * k); c.stroke(); }
      stamp(c, hd, ox + x * k, oy + y * k, 9 * spk[o + 3] * big * k, a);
    }
  }
  // 4 · the shards catch the light in turn (the full card) · the dust glints on the road + by the wheel, most of it after a burst
  if (full) for (let i = 0; i < S.shards.length; i++) { const a = popAt(t, i, S.shards.length, POPS); if (a > 0) star(c, S.shards[i], a, 62 + 22 * (i % 3)); }
  for (let i = full ? 0 : 5; i < S.glints.length; i++) { const a = popAt(t - 0.25, i * 0.5 + 0.2, S.glints.length, POPS) * (i % 2 ? 1 : 0.8); if (a > 0) star(c, S.glints[i], a * calm, full ? 46 : 64); }
  end(c);
}
/** a star of light at an art point */
function star(c, at, a, d) { const x = ox + at[0] * k, y = oy + at[1] * k; stamp(c, glow('255,206,110', 0.2), x, y, d * 0.9 * k, a * 0.5); stamp(c, sparkle('255,248,226', 96), x, y, d * k * (0.55 + 0.45 * a), a); }

export const swGold = { id: 'swGold', tier: 'rare', bleed: 0, stillT: 0.36, draw: goldRush };
export const swShake = { id: 'swShake', tier: 'epic', bleed: 0, stillT: 0.36, draw: shakedown };
export const swEnd = { id: 'swEnd', tier: 'legendary', bleed: 0, stillT: 1.05, draw: endOfLine };
