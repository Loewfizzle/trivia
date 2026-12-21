// SIDEWAYS CARDS — THE ART AS DATA (THE CARDS PASS, Dec 18 — docs/sideways.md "THE CARDS"): GOLD RUSH · SHAKEDOWN · END OF THE LINE (PURE —
// no imports), in FREEFALL's own format (js/fx/ff-specs.js — itself JAYWALK's + HIGH RISE's). LIVE from the pass (the owner approved the art
// Dec 18): awarded only from the feat flags of the SERVER's replay of a v13 run — api/_lib/catalog.js (the three cards + their achievements:
// goldrush → `gold-rush` · shakedown → `shakedown` · endofline → `end-of-the-line` — js/games/sideways/feats.js), js/vault/catalog.js
// (SHIPPED + SHIPPED_TIERS), js/vault/strip.js (the materials), css/vault.css `.vl-s-sw-*` / `.vl-fcm-sw-*` (the numbers below — held equal by
// tests/sideways-cards.test.mjs), vault/hero.js + vault/layout.js (the hero boxes).
// Each card's art = assets/vault/sw/<art>.webp, 1280 × 720 (the masters, 1920 × 1080 — <NS_ART_SRC>\sideways\cards\ or the owner's delivery
// Downloads\NEON\sideways-cards: RAW ART OFF GIT; scripts/build-sideways-cards.mjs converts them + draws the slim / full previews these
// numbers were judged on). The owner's picks: card-gold-rush-b.png · card-shakedown-b.png · card-end-of-line-v2.png (the car from BEHIND).
//   strip / full = the CSS crop, exactly `background: … px% py% / Z% auto` (THE SLIM-CARD LONG-NAME STANDARD: the picture set RIGHT, the
//     strip's hero 0.75–0.85 across, the CAR WHOLE + CLEAR OF THE TIER GEM (vault/hero.js#GEM_BOX — the right 12 %, the lower half), the left
//     its dark ground for a 12-letter name; the full card's art set right at 80 % by its WIDTH — crop[3] 'w'): the same mapping as
//     js/fx/jw-specs.js#jwMap. A strip set LEFT of flush (px < 100 — END OF THE LINE: its rings stand over the car, so the car can not ride
//     the strip's top half) has its art's right edge faded into the ground (`fade` — the CSS's second layer: ground → clear over that share)
//   hero / heroFull [x, y, w, h] in ART px — the strip's / the full card's MAIN FEATURE (THE HERO-SPOT RULE)
//   ground = the dark the left of the card fades into (the art's own left edge, measured)
// THE CARDS MOVE (Dec 21 — docs/vault.md "SIDEWAYS's THREE CARDS"; js/fx/sw-cards.js draws it): the lights' ANCHORS below, measured on the pixels
// (ART px), the motion's timing (PURE: a number for a time, the same on every phone; every card's motion LOOPS exactly) and SW_LIGHTS — the light
// plates cut out of each picture (scripts/build-sideways-lights.py): [x, y, w, h on the sheet, art x, art y, art px per sheet px].
export const SW_AW = 1280, SW_AH = 720;
export const SW_SPECS = Object.freeze({
  // GOLD RUSH (8 gems in one run — `goldrush`): the pink car sliding through a bursting gold gem on the wet bridge, the city far left — the car
  // x 745 … 1150, y 345 … 460, the gem's burst above + right of it. The left: near-black navy (#010114).
  'card-goldrush': { art: 'gold-rush', strip: [100, 72, 0.86], full: [100, 50, 0.8, 'w'], ground: '#010114',
    hero: [745, 340, 410, 118],          // the car, whole, in the strip's TOP half (the gem's burst behind it; the tier gem under its tail)
    heroFull: [740, 20, 540, 560],       // the car, the gem, its shower of shards
    gem: [1122, 312, 90, 84],            // the big gem: centre, radii (the glint crosses it; the burst flies out of it)
    star: [1167, 262], starStrip: [1181, 352],   // where the glint flares: its white facet · on the strip (its top is cropped) its right edge
    // the flying shards, each on its own pixels: they catch the light in turn (all above the strip's crop — the full card's)
    shards: [[1055, 156], [1129, 189], [1044, 78], [1208, 196], [909, 167], [1027, 210], [1215, 271]],
    // the gold on the wet road + the splash by the rear wheel: where the burst's dust lands and glints
    // (the first five the full card's alone: on the strip they stand under the tier gem)
    glints: [[1158, 490], [1116, 543], [1156, 491], [1196, 531], [1076, 582], [1051, 522], [887, 530], [1173, 405], [998, 562], [777, 517], [1157, 423]],
    // the car's top edge (x, y) — a spark behind it is never drawn over it
    roof: [[738, 412], [762, 388], [806, 388], [856, 376], [908, 351], [940, 345], [1034, 342], [1082, 356], [1142, 353], [1150, 378], [1152, 440]] },
  // SHAKEDOWN (2 cops wrecked in one run — `shakedown`): the pink car drifting away from a cop car + a wreck in flames — the car x 737 … 1010,
  // y 343 … 443, the cop + the fire x 880 … 1270. The left: near-black (#04050f).
  'card-shakedown': { art: 'shakedown', strip: [100, 50, 0.82], full: [100, 50, 0.8, 'w'], ground: '#04050f',
    hero: [735, 290, 335, 160],          // the car + the cop car behind it (the wreck's fire past them, under the tier gem)
    heroFull: [730, 30, 550, 430],       // the car, the cop, the wreck's fire + smoke
    lamps: [[954, 298], [986, 299]],     // the cop's bar: its red lamps · its blue ones
    fire: [1112, 392, 78, 176] },        // the wreck's fire: its foot (x, y), half its width, its height — the embers rise from it
  // END OF THE LINE (THE TUNNEL CITY — `endofline`): the car from BEHIND, tail lights lit, driving INTO the neon-ringed tunnel — the car
  // x 830 … 1210, y 325 … 465, the rings x 850 … 1245, y 75 … 345. The left: black (#02020b).
  'card-endofline': { art: 'end-of-line', strip: [69, 38, 0.7], fade: [9, 16], full: [100, 50, 0.8, 'w'], ground: '#02020b',
    hero: [830, 325, 380, 140],          // the car, whole, ending left of the tier gem (the rings over it, the light at the end)
    heroFull: [820, 60, 440, 420],       // the rings, the light at the end, the car
    end: [1145, 297],                    // the light at the tunnel's end
    tail: [[986, 405], [1166, 404]],     // the two tail-light bars
    // the picture's own rings, fitted on its pixels (centre x, y, radius x, y; 0 = the mouth → 12 = the light's end; within 1.6 px)
    rings: [[1049.9, 274.4, 190.6, 193.5], [1048.7, 276.1, 170.7, 173.5], [1059.2, 278.2, 141.5, 142.8], [1068.7, 281.7, 116, 117.7], [1080.6, 284.6, 95, 97.2],
      [1090.1, 288.8, 78.8, 83.3], [1102, 293.6, 68, 72.5], [1109.6, 294, 58.5, 61.5], [1115.2, 294.4, 48.6, 51.6], [1119.6, 295.4, 40.8, 45], [1125, 296, 34.6, 38], [1130.6, 296.4, 26, 28.6], [1136.6, 296.8, 16.6, 18]] },
});
// ---- the motion's timing (PURE — the effect + the tests read the same curves)
const fr = v => v - Math.floor(v), TAU = Math.PI * 2;
const ss = (a, b, v) => { const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return t * t * (3 - 2 * t); };
/** a wandering value in 0 → 1 that comes back exactly every `loop` s (three sines at whole turns a loop; s = which one) */
export const wander = (t, loop, n, s) => 0.5 + (Math.sin(TAU * (t * n / loop + s * 0.37)) * 0.5 + Math.sin(TAU * (t * (n * 2 + 1) / loop + s * 0.71)) * 0.3 + Math.sin(TAU * (t * (n * 3 + 2) / loop + s * 0.13)) * 0.2) * 0.5;
/** a light passing: 0 → 1 fast as it arrives (`rise` s), then a long tail behind it (`fall` s) — dt = s since it passed */
const pass = (dt, rise, fall) => (dt < 0 ? Math.exp(-(dt * dt) / (rise * rise)) : Math.exp(-dt / fall));

// END OF THE LINE — a wave of light every WAVE s, born at the tunnel's end, OUT through the rings to the mouth in REACH s (even steps of depth: slow far
// away, faster + brighter as it comes), then down the wet road toward the viewer
export const END_LOOP = 8, WAVE = 4 / 3, REACH = 1.2, ROAD_STEP = 0.075;
const RT = SW_SPECS['card-endofline'].rings.map(r => Math.pow(r[2], -0.2)), RT0 = RT[0], RT1 = RT[RT.length - 1];
/** when (s after its birth) a wave reaches ring i — 12 = 0, the mouth = REACH */
export const ringTime = i => REACH * (RT1 - RT[i]) / (RT1 - RT0);
/** ring i's light at t (0 → 1): the wave there + the last one's tail */
export function ringAt(t, i) {
  const ph = fr(t / WAVE) * WAVE - ringTime(i), near = 0.5 + 0.5 * (ringTime(i) / REACH);
  return near * Math.min(1, pass(ph, 0.075, 0.3) + pass(ph + WAVE, 0.075, 0.3) + (ph > WAVE / 2 ? pass(ph - WAVE, 0.075, 0.3) : 0));
}
/** the wet road's band j (0 = far, 9 = at the viewer's feet) */
export function roadAt(t, j) { const ph = fr((t - REACH - j * ROAD_STEP) / WAVE) * WAVE; return Math.min(1, pass(ph, 0.09, 0.3) + pass(ph - WAVE, 0.09, 0.3)); }
/** the light at the end: it swells as each wave leaves it */
export function endAt(t) { const ph = fr(t / WAVE) * WAVE; return 0.35 + 0.65 * Math.min(1, pass(ph, 0.2, 0.42) + pass(ph - WAVE, 0.2, 0.42)); }
/** the tail lights: { a slow pulse } + the brakes tapped twice a loop — 0 → 1 (the pulse under 0.5, a tap to 1) */
export const BRAKES = Object.freeze([2.9, 6.5]);
/** the taps alone, 0 → 1 */
export function brakeAt(t) {
  const ph = fr(t / END_LOOP) * END_LOOP; let b = 0;
  for (let i = 0; i < 2; i++) { const d = ph - BRAKES[i]; b = Math.max(b, ss(0, 0.07, d) * (1 - ss(0.34, 0.75, d))); }
  return b;
}
export function tailAt(t) {
  const b = brakeAt(t), p = 0.16 + 0.26 * (0.5 - 0.5 * Math.cos(TAU * t / WAVE)); return p + (1 - p) * b;
}

// SHAKEDOWN — the police lights: red, then blue, each side once a second, SWELLING (never a strobe); the fire
export const SHAKE_LOOP = 8, COP = 1;
/** side 0 = red · 1 = blue: 0 → 1 */
export function copAt(t, side) { const v = 0.5 + 0.5 * Math.cos(TAU * (t / COP - 0.25 - side * 0.5)); return v * v * (3 - 2 * v); }
/** the fire's breath (0 → 1) — a slow heave + a quick flutter */
export const fireAt = t => 0.62 * wander(t, SHAKE_LOOP, 5, 1) + 0.38 * wander(t, SHAKE_LOOP, 13, 4);

// GOLD RUSH — a glint across the gem, then THE BURST every BURST s; calm between
export const GOLD_LOOP = 9, BURST = 4.5, GLINT = 0.95, GLINTS = Object.freeze([1.15, 2.35, BURST - 0.95]), POPS = 3;
/** s since the last burst */
export const burstT = t => fr(t / BURST) * BURST;
/** the burst's warm flash (0 → 1): up in 0.09 s, gone in under a second */
export const flashAt = t => { const p = burstT(t); return ss(0, 0.09, p) * Math.exp(-Math.max(0, p - 0.09) / 0.32); };
/** where the glint is across the gem's nine facet slices (−2 … 10), or −9: two between bursts, one running into the burst */
export function glintAt(t) { const p = burstT(t); for (let i = 0; i < 3; i++) { const u = (p - GLINTS[i]) / GLINT; if (u >= 0 && u < 1) return -1.6 + 11.2 * u; } return -9; }
/** shard / glint n of N flaring in turn: 0 → 1, one after another round the loop */
export function popAt(t, n, N, every) { const p = fr(t / every - n / N) * every; return p < 0.5 ? Math.sin(Math.PI * p / 0.5) : 0; }

// (GENERATED: python -P -E scripts/build-sideways-lights.py — THE LIGHT PLATES)
export const SW_LIGHTS = Object.freeze({
  'card-goldrush': { file: 'sw-goldrush-light', size: [560, 888], parts: { c0: [353, 790, 29, 46, 1028, 236, 2], c1: [507, 756, 45, 63, 1028, 224, 2], c2: [254, 790, 55, 66, 1032, 224, 2], c3: [386, 756, 59, 68, 1048, 226, 2], c4: [447, 756, 58, 68, 1070, 228, 2], c5: [493, 76, 53, 71, 1094, 236, 2], c6: [493, 2, 46, 72, 1122, 252, 2], c7: [311, 790, 40, 63, 1138, 272, 2], c8: [507, 821, 30, 45, 1158, 302, 2], core: [386, 686, 131, 68, 926, 248, 2], flash: [2, 673, 130, 113, 760, 20, 4], t0: [2, 455, 229, 216, 814, 30, 2], t1: [2, 2, 225, 228, 830, 12, 2], t2: [229, 231, 224, 222, 824, 24, 2], t3: [229, 2, 240, 227, 800, 12, 2], road: [233, 455, 258, 114, 748, 460, 2], q0: [134, 686, 250, 102, 760, 462, 2], q1: [233, 571, 247, 113, 764, 462, 2], q2: [2, 790, 250, 96, 760, 462, 2] } },
  'card-shakedown': { file: 'sw-shakedown-light', size: [420, 403], parts: { cr: [184, 2, 189, 130, 524, 64, 4], cb: [2, 2, 180, 134, 560, 56, 4], fire: [184, 134, 114, 103, 1008, 198, 2], f0: [300, 134, 67, 79, 1012, 240, 2], f1: [2, 229, 71, 76, 1038, 200, 2], f2: [300, 215, 95, 77, 1018, 240, 2], f3: [75, 229, 70, 65, 1076, 232, 2], heat: [2, 138, 122, 89, 792, 52, 4], g0: [100, 384, 94, 17, 998, 396, 2], g1: [274, 294, 124, 28, 996, 400, 2], g2: [147, 275, 125, 28, 996, 426, 2], g3: [75, 305, 123, 28, 998, 452, 2], g4: [200, 324, 123, 28, 998, 478, 2], g5: [2, 335, 122, 28, 1000, 504, 2], g6: [126, 354, 116, 28, 1008, 530, 2], g7: [244, 354, 100, 28, 1024, 556, 2], g8: [2, 365, 96, 28, 1038, 582, 2], g9: [147, 239, 46, 34, 1068, 608, 2] } },
  'card-endofline': { file: 'sw-endofline-light', size: [720, 813], parts: { r0: [2, 2, 215, 145, 834, 62, 2], s0: [219, 2, 212, 145, 834, 62, 2], d0: [469, 363, 115, 78, 820, 44, 4], r1: [433, 2, 193, 135, 858, 80, 2], s1: [433, 139, 192, 135, 858, 80, 2], d1: [389, 443, 98, 70, 856, 76, 4], r2: [196, 149, 173, 121, 876, 102, 2], s2: [2, 272, 173, 121, 876, 102, 2], d2: [489, 510, 88, 62, 872, 100, 4], r3: [177, 272, 144, 102, 916, 134, 2], s3: [323, 276, 144, 102, 916, 134, 2], d3: [50, 584, 74, 53, 912, 132, 4], r4: [469, 276, 117, 85, 952, 162, 2], s4: [588, 276, 117, 85, 952, 162, 2], d4: [616, 632, 61, 45, 948, 160, 4], r5: [586, 363, 97, 74, 984, 186, 2], s5: [586, 439, 97, 74, 984, 186, 2], d5: [643, 679, 50, 39, 980, 184, 4], r6: [489, 443, 81, 65, 1010, 204, 2], d6: [194, 685, 42, 35, 1008, 200, 4], r7: [579, 515, 70, 61, 1032, 220, 2], d7: [643, 720, 37, 32, 1028, 216, 4], r8: [651, 574, 60, 56, 1050, 230, 2], d8: [582, 726, 32, 29, 1048, 228, 4], r9: [126, 584, 51, 50, 1064, 240, 2], d9: [682, 753, 27, 27, 1060, 236, 4], r10: [598, 679, 43, 45, 1078, 248, 2], r11: [679, 632, 37, 40, 1088, 256, 2], r12: [682, 720, 29, 31, 1102, 266, 2], end: [545, 578, 69, 56, 992, 180, 4], tl: [473, 574, 70, 58, 918, 348, 2], tr: [651, 515, 67, 57, 1098, 348, 2], tref: [2, 149, 192, 121, 896, 464, 2], rim: [2, 732, 187, 33, 830, 320, 2], w0: [2, 804, 244, 7, 708, 346, 2], w1: [349, 800, 284, 10, 630, 350, 2], w2: [349, 785, 333, 13, 532, 356, 2], w3: [2, 785, 345, 17, 510, 366, 2], w4: [191, 758, 200, 25, 436, 378, 2], w5: [194, 722, 386, 34, 428, 398, 2], w6: [126, 636, 470, 47, 262, 426, 2], w7: [2, 515, 469, 67, 262, 466, 2], w8: [2, 395, 385, 77, 430, 522, 2], w9: [2, 685, 190, 45, 814, 606, 2], x0: [616, 754, 29, 16, 1188, 348, 2], x1: [2, 584, 46, 54, 1188, 354, 2], x2: [628, 2, 47, 125, 1186, 380, 2] } },
});
// (/GENERATED)
