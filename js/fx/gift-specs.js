// SHELL 2.0 B2 — THE GIFT CARDS' MOTION, as data (js/fx/gift.js draws it): each card's art (assets/vault/gift/<art>.webp, 1280 × 800 —
// scripts/build-gift-art.mjs) + its crop on the slim strip (`strip`: the CSS background-position %, the SAME numbers as css/vault.css —
// tests/shell-b2.test.mjs checks they match) + its LAYERS, every position in ART pixels. `on: 'full'` = the full card only (the strip is the
// calmer cut). PURE data — no names (the names are the server's).
//   hero    [x, y, w, h] — the card's MAIN FEATURE (the face) in art px: THE HERO-SPOT RULE checks it on the strip (vault/hero.js)
//   heroFull [x, y, w, h] — the full card's hero (the face + what matters round it — the rifle, the ball …; default `hero`): THE PLATE
//           PLACEMENT RULE keeps the full card's plate off it (vault/layout.js — CARD FIXES)
//   strip   [px, py, z?] — the strip's crop: the CSS background-position %, z = a zoom OUT (< 1: more of the art in the band — the face whole;
//           the art then sits right, its dark left under the plate; css/vault.css `background-size: z·100% auto`)
//   motes   { box, n, rgb, size: [min, max], dir: 'up'|'down'|'drift', speed (art px/s), a, kind: 'glow'|'spark'|'dot', tw (twinkle 0..1) }
//   breathe { at, r, rgb, a: [lo, hi], period, flicker (quick dips a second, 0..1) }      — a light pulsing / buzzing / flickering
//   sweep   { box, period, dur, angle, rgb, width, a }                                    — a soft band crossing the box (a gleam, a glint)
//   rays    { at, n, rgb, a, speed (rad/s) }                                              — speed rays turning
//   scan    { a, gap, flicker }                                                           — CRT scanlines + a soft flicker (the whole card)
//   grid    { y0, rgb, a, speed }                                                         — a synthwave floor rolling toward you
//   text    { at, text, font, fill, stroke, size, mode: 'blink'|'punch', period }        — a baked word (never text in the GL frame)
//   flash   { box, period, rgb }                                                          — flash-bulb pops
//   region  { src: [x, y, w, h], mode: 'spin'|'jitter', period, amp }                     — a piece of the art itself moved (the ball spins)
//   sprite  { art, at, w, rot, bob, period, glints: [[x, y]…] (sprite px) }               — a separate art piece that moves (the polaroid)
//   heart   { at, size, period }                                                          — a pulsing heart
//   twinkle { pts: [[x, y]…] | box + n, rgb, size, period }                                — sparkles popping in turn
//   palm    { at, h, sway, period, rgb }                                                  — a palm silhouette swaying from its foot
//   haze    { box, rgb, a }                                                               — heat shimmer: thin bands rising
//   drips   { pts: [[x, y, len]…], rgb }                                                  — paint drips crawling down
//   beams   { at, rgb: [..], a, spread, sway, period }                                    — light beams swaying from a point
//   smoke   { box, n, rgb, a }                                                            — soft smoke drifting
//   aurora  { box, rgbs, a }                                                              — flowing aurora bands
//   frost   { rgb, a: [lo, hi], period }                                                  — frost creeping in from the edges + easing back
//   puff    { at, rgb, period, dir }                                                      — breath puffs
//   streaks { box, n, rgb, a }                                                            — speed streaks shimmering
//   edge    { rgb, a: [lo, hi], period }                                                  — the card's own neon edge pulsing
//   bar     { box, period, rgb, width, a }                                                — a photocopier's light bar sweeping
//   scribble { pts: [[x, y]…], rgb, w, dur, delay, a }                                    — a chalk line drawing itself ONCE as the card appears
//   region mode 'lift' { src, period, amp (rad) }                                          — a piece of the art (the tape's corner) peeling up + settling
//   rays    … box?                                                                        — the rays clipped to a box (the red wall)
//   stripArt { art, h, crop, hero, layers }                                               — the card's OWN strip picture (1280 × h) + its layers in its px
//   glint   { lenses: [[cx, cy, rx, ry]…], period, dur, angle, rgb, width, a, stars: [[x, y]…], size } — a glint across the LENSES only
//           (clipped to them) + a star twinkling on the rims after it passes (CARD FIXES: the shiba's sunglasses)
const SNAP = Object.freeze({ first: 4.4, every: 6, jitter: 1 });   // (THE DEC 15 GIFT PASS: the flash's timing — every layer of the card reads it)
// (THE DEC 15 GIFT PASS: the full card's text in ART px — NEON SPEAKEASY · the plate (name + level) · the foot (rank · MEMBER Nº · MEMBER SINCE) · the card's name
//  bottom-right · the 1 OF 1 tag + the gem: no drip, sparkle or glint over them — its own unit test walks them)
const CHEESE_NO = Object.freeze([[60, 95, 540, 65], [60, 320, 570, 200], [40, 545, 770, 255], [860, 680, 420, 120], [770, 75, 440, 120]]);
export const GIFT_SPECS = Object.freeze({
  'card-gift-enforcer': { art: 'enforcer', hero: [720, 140, 260, 290], strip: [100, 26, 0.7], layers: [   // (THE CARD PASS: the strip zoomed out + set right — the face 0.66 → 0.77 across: THE SLIM-CARD LONG-NAME STANDARD)
    { t: 'breathe', at: [290, 370], r: 340, rgb: '255,244,225', a: [0.02, 0.16], period: 3.2, flicker: 0.7 },
    { t: 'motes', box: [430, 0, 850, 800], n: 34, rgb: '255,200,130', size: [2, 4.5], dir: 'up', speed: 20, a: 0.85, kind: 'glow', tw: 0.5 },
    { t: 'motes', box: [0, 0, 1280, 800], n: 26, rgb: '230,230,230', size: [1.5, 3], dir: 'drift', speed: 7, a: 0.45, kind: 'dot', tw: 0.3 },
    { t: 'sweep', box: [0, 0, 1280, 800], period: 7.5, dur: 2.6, angle: -0.35, rgb: '255,210,130', width: 190, a: 0.22 },
  ] },
  'card-gift-linebacker': { art: 'linebacker', hero: [720, 140, 260, 290], strip: [100, 26, 0.7], layers: [   // (THE CARD PASS: the face 0.66 → 0.77)
    { t: 'rays', at: [960, 260], n: 16, rgb: '170,200,255', a: 0.09, speed: 0.06 },
    { t: 'haze', box: [0, 0, 1280, 800], rgb: '150,180,255', a: 0.05, halftone: true },
    { t: 'flash', box: [600, 0, 680, 520], period: 2.6, rgb: '255,255,255' },
    { t: 'text', on: 'full', at: [60, 520], text: 'HIT HARD.', font: 'italic 900 118px Impact, "Arial Black", sans-serif', fill: '#ffd23a', stroke: '#0a1230', size: 470, mode: 'punch', period: 6 },
  ] },
  'card-gift-underlights': { art: 'underlights', hero: [720, 140, 260, 290], strip: [100, 26, 0.7], layers: [   // (THE CARD PASS: the face 0.66 → 0.77)
    { t: 'breathe', at: [700, 40], r: 320, rgb: '255,150,240', a: [0.14, 0.42], period: 4, flicker: 0.25 },
    { t: 'breathe', at: [1190, 20], r: 360, rgb: '255,170,250', a: [0.18, 0.46], period: 5.3, flicker: 0.2 },
    { t: 'grid', y0: 600, rgb: '255,79,216', a: 0.55, speed: 0.35 },
    { t: 'edge', rgb: '255,79,216', a: [0.25, 0.75], period: 2.4 },
  ] },
  'card-gift-halloffame': { art: 'halloffame', hero: [848, 236, 190, 222], strip: [100, 40, 0.9], layers: [
    { t: 'breathe', at: [1060, 300], r: 560, rgb: '255,210,150', a: [0.04, 0.15], period: 5 },
    { t: 'sweep', box: [740, 0, 540, 712], period: 6, dur: 1.8, angle: -0.5, rgb: '255,240,200', width: 120, a: 0.5 },
    { t: 'motes', box: [760, 0, 500, 700], n: 24, rgb: '255,226,180', size: [1.2, 2.6], dir: 'up', speed: 6, a: 0.6, kind: 'dot', tw: 0.6 },
  ] },
  'card-gift-playerone': { art: 'playerone', hero: [790, 200, 220, 290], heroFull: [790, 60, 440, 440], strip: [100, 38.5, 0.75], layers: [
    { t: 'scan', a: 0.16, gap: 3, flicker: 0.06 },
    { t: 'twinkle', box: [640, 30, 600, 620], n: 9, rgb: '255,255,255', size: 26, period: 1.7, pixel: true },
    { t: 'twinkle', box: [640, 30, 600, 620], n: 5, rgb: '255,214,90', size: 22, period: 2.3, pixel: true },
    { t: 'text', on: 'full', at: [640, 752], text: 'PRESS START', font: '800 118px "JetBrains Mono", Consolas, monospace', fill: '#8ff0ff', stroke: '#06102a', size: 540, mode: 'blink', period: 1.1, center: true },   // (CARD FIXES: readable at 402 unzoomed — it was a 19 pt smudge; an arcade's blink)
  ] },
  'card-gift-sunsetstrip': { art: 'sunsetstrip', hero: [760, 270, 340, 200], heroFull: [730, 90, 480, 470], strip: [100, 44, 0.87], layers: [   // (THE CARD PASS: the face 0.73 → 0.76)
    { t: 'haze', box: [440, 300, 500, 340], rgb: '255,220,160', a: 0.1 },
    { t: 'palm', at: [150, 655], h: 430, sway: 0.035, period: 5.5, rgb: '28,8,40' },
    { t: 'palm', at: [345, 655], h: 300, sway: 0.03, period: 6.3, rgb: '28,8,40', flip: true },   // (both palms left: a palm across the shiba's face read as a mistake)
    { t: 'glint', lenses: [[806, 331, 62, 53], [995, 342, 77, 60]], period: 3.6, dur: 0.9, angle: -0.7, rgb: '255,255,255', width: 70, a: 1, stars: [[858, 292], [1056, 300]], size: 64 },
    { t: 'motes', box: [300, 280, 980, 520], n: 22, rgb: '255,214,150', size: [3, 6], dir: 'up', speed: 14, a: 0.8, kind: 'spark', tw: 0.8 },
  ] },
  'card-gift-goldenhour': { art: 'goldenhour', hero: [725, 180, 360, 420], strip: [100, 48, 0.82], layers: [   // (THE CARD PASS: the polaroid 0.71 → 0.76)
    { t: 'motes', box: [0, 0, 1280, 800], n: 30, rgb: '255,205,110', size: [2, 4], dir: 'drift', speed: 8, a: 0.75, kind: 'glow', tw: 0.6 },
    { t: 'sprite', art: 'goldenhour-polaroid', at: [905, 390], w: 360, rot: 0.08, bob: 7, period: 4.2, glints: [[150, 160], [262, 160]] },
    { t: 'heart', at: [612, 300], size: 96, period: 1.15 },
    { t: 'twinkle', pts: [[600, 150], [690, 600], [1110, 640], [1060, 190], [760, 520]], rgb: '255,250,220', size: 34, period: 1.9 },
  ] },
  'card-gift-anarchist': { art: 'anarchist', hero: [935, 255, 100, 170], heroFull: [855, 255, 395, 440], strip: [50, 38], layers: [   // (v2 — CARD FIXES)
    { t: 'breathe', at: [995, 310], r: 540, rgb: '255,50,110', a: [0.08, 0.22], period: 1.9, flicker: 0.6 },
    { t: 'beams', at: [1080, -40], rgb: ['255,210,120', '255,90,180'], a: 0.09, spread: 0.22, sway: 0.12, period: 9 },
    { t: 'drips', pts: [[752, 500, 60], [795, 545, 35], [868, 590, 50], [1003, 650, 55], [1186, 560, 45], [1222, 530, 40]], rgb: '255,60,120' },
    { t: 'twinkle', ring: [995, 310, 255], n: 16, rgb: '255,220,240', size: 22, period: 2.1 },
    { t: 'motes', box: [700, 60, 580, 740], n: 30, rgb: '255,170,80', size: [2, 4], dir: 'up', speed: 26, a: 0.85, kind: 'glow', tw: 0.4 },
    { t: 'sweep', box: [930, 290, 100, 45], period: 5, dur: 0.7, angle: 0, rgb: '255,255,255', width: 40, a: 0.95, star: true },
    { t: 'smoke', box: [560, 560, 720, 240], n: 6, rgb: '190,170,200', a: 0.08 },
  ] },
  'card-gift-goldenboot': { art: 'goldenboot', hero: [755, 270, 100, 110], heroFull: [745, 250, 175, 230], strip: [100, 34, 0.66], layers: [   // (THE CARD PASS: his face 0.63 → 0.76)
    { t: 'breathe', at: [560, 70], r: 280, rgb: '255,255,235', a: [0.12, 0.34], period: 4 },
    { t: 'breathe', at: [1010, 95], r: 300, rgb: '255,255,235', a: [0.12, 0.34], period: 4.7 },
    { t: 'motes', box: [380, 0, 900, 720], n: 30, rgb: '255,214,120', size: [2, 4], dir: 'drift', speed: 9, a: 0.8, kind: 'glow', tw: 0.5 },
    { t: 'region', src: [961, 431, 78, 78], mode: 'spin', period: 1.6 },
    { t: 'breathe', at: [1000, 470], r: 110, rgb: '255,214,120', a: [0.12, 0.42], period: 1.1 },
    { t: 'twinkle', box: [0, 474, 1280, 64], n: 22, rgb: '200,240,255', size: 12, period: 1.4 },
    { t: 'streaks', box: [480, 200, 300, 220], n: 7, rgb: '255,240,220', a: 0.35 },
  ] },
  // THE TAPE CARD (the owner's ADD-ON, Nov 5 5:52 pm — it REPLACES the young-buck card; the id stays card-gift-youngbuck: THE LAB's marks, the gift lock + the item
  // rows are keyed by it): his face in black-and-white photocopy on a torn 50/50 split — the left dark, the right a red punk wall — the duct tape
  // across his mouth (the art's own lettering), a red neon halo round his outline. Its OWN strip picture (eyebrows → chin).
  'card-gift-youngbuck': { art: 'bruh', hero: [790, 110, 440, 690], heroFull: [790, 110, 440, 690], strip: [50, 50], layers: [
    { t: 'rays', at: [1000, 430], n: 16, rgb: '255,220,225', a: 0.07, speed: 0.035, box: [640, 0, 640, 800] },
    { t: 'drips', pts: [[668, 0, 90], [732, 0, 60], [1120, 0, 70], [1262, 0, 110], [1200, 690, 60]], rgb: '150,8,24' },
    { t: 'breathe', at: [1000, 420], r: 560, rgb: '255,40,70', a: [0.1, 0.26], period: 2.4, flicker: 0.85 },
    { t: 'breathe', at: [1000, 170], r: 300, rgb: '255,70,90', a: [0.06, 0.2], period: 1.7, flicker: 0.9 },
    { t: 'scribble', pts: [[668, 640], [704, 612], [690, 668], [738, 630], [722, 690], [770, 650], [752, 712], [796, 676]], rgb: '250,250,245', w: 5, dur: 1.4, delay: 0.9, a: 0.85 },
    { t: 'region', src: [1062, 578, 42, 46], mode: 'lift', period: 4.8, amp: 0.32 },
    { t: 'twinkle', pts: [[735, 150], [690, 330], [720, 545], [660, 620], [800, 60], [1110, 50], [1250, 250], [1262, 560], [1185, 700]], rgb: '255,240,245', size: 30, period: 1.9 },
    { t: 'flash', box: [660, 10, 610, 110], period: 2.3, rgb: '255,255,255' },
  ], stripArt: { art: 'bruh-strip', h: 256, crop: [50, 50], hero: [880, 30, 230, 220], layers: [
    { t: 'rays', at: [990, 170], n: 14, rgb: '255,220,225', a: 0.06, speed: 0.035, box: [640, 0, 640, 256] },
    { t: 'breathe', at: [990, 130], r: 330, rgb: '255,40,70', a: [0.08, 0.22], period: 2.4, flicker: 0.85 },
    { t: 'drips', pts: [[668, 0, 40], [760, 0, 30], [1190, 0, 45]], rgb: '150,8,24' },
    { t: 'region', src: [1040, 168, 40, 40], mode: 'lift', period: 4.8, amp: 0.28 },
    { t: 'twinkle', pts: [[690, 60], [770, 210], [700, 150], [1200, 60], [1250, 200], [820, 28]], rgb: '255,240,245', size: 24, period: 1.9 },
    { t: 'flash', box: [660, 0, 600, 40], period: 2.3, rgb: '255,255,255' },
  ] } },
  // THE SEEING-STARS CARD (the owner, Nov 6 — B · SEEING STARS; its name a pun ONLY — nothing else from any film; the name is the server's): pop art — the pink + yellow dizzy
  // spiral, the halftone, him in four flat inks, the ring of stars round his cap, the HIC! burst. The flat picture is taken APART
  // (scripts/build-buzzed-art.py — its numbers below): the spiral TURNS behind him (`spiral` — its formula fitted to the art), the dots +
  // the picture's light laid back over it (`dots` shimmering, the `shade`), HIM cut out (`cutout`), the stars ORBITING (`orbit` — the far
  // half behind him, smaller + dimmer; the near half in front, twinkling), the HIC! popping (`pop`). Its OWN strip picture (eyes → mouth).
  //   spiral  { key, sp: { cx, cy, k, c, e, rot, phase, d, N } (the fit), R (art px the bake covers), size (its px), rgb: [pink, yellow], speed (rad/s) }
  //   dots    { per, x0, y0 (the lattice), r, a (how dark), shimmer (0..1), period }
  //   cutout  { art, box: [x, y, w, h] }                                                — a baked RGBA piece (him, the light) drawn in place
  //   orbit   { side: 'back'|'front', ring: { cx, cy, rx, ry, rot }, n, a0, size, period, fill }
  //   pop     { art, box, period }                                                      — the HIC! hiccup: a swell, a squash, a dying wobble
  'card-gift-buzzed': { art: 'buzzed', hero: [745, 225, 380, 440], heroFull: [690, 90, 520, 610], strip: [100, 50, 0.9], layers: [   // (THE CARD PASS: its strip zoomed out a touch + set right — his face 0.73 → 0.76)
    { t: 'spiral', key: 'buzzed', sp: { cx: 859.38, cy: 564.67, k: 0.0059146, c: -0.95747, e: 0.075075, rot: -0.181911, phase: -0.720564, d: -0.004715, N: 3 }, R: 1087, size: 1536, rgb: ['232,61,157', '242,213,65'], speed: 0.16 },
    { t: 'dots', per: 31.5, x0: 9.0, y0: 8.94, r: 5.6, a: 0.19, shimmer: 0.75, period: 5.5 },
    { t: 'cutout', art: 'buzzed-shade', box: [0, 0, 1280, 800] },
    { t: 'twinkle', pts: [[150, 120], [430, 60], [300, 470], [560, 720], [610, 380], [1250, 330], [1240, 690], [80, 660]], rgb: '255,250,215', size: 26, period: 2.3 },
    { t: 'orbit', side: 'back', ring: { cx: 925, cy: 74, rx: 196, ry: 52, rot: -0.12 }, n: 5, a0: 0.6, size: 62, period: 7, fill: '#fff6b0' },
    { t: 'cutout', art: 'buzzed-man', box: [658, 89, 554, 665] },
    { t: 'orbit', side: 'front', ring: { cx: 925, cy: 74, rx: 196, ry: 52, rot: -0.12 }, n: 5, a0: 0.6, size: 62, period: 7, fill: '#fff6b0' },
    { t: 'pop', art: 'buzzed-hic', box: [585, 186, 134, 108], period: 3.6 },
  ], stripArt: { art: 'buzzed-strip', h: 256, crop: [100, 50, 0.9], hero: [790, 0, 300, 256], layers: [   // (the owner, Nov 6 12:40 pm: "eyebrows to chin" — the strip
    // picture is COMPOSED from the full one: art y 240 → 655 scaled x 0.6169 into 256 px, his face at 72 % across — every number below is
    // the full card's own, mapped the same way: build-buzzed-art.py's `strip`)
    { t: 'spiral', key: 'buzzed-strip2', sp: { cx: 881.12, cy: 200.28, k: 0.0095881, c: -2.51618, e: 0.075075, rot: -0.181911, phase: -0.720564, d: -0.004715, N: 3 }, R: 935, size: 1024, rgb: ['232,61,157', '242,213,65'], speed: 0.12 },
    { t: 'dots', per: 19.431, x0: 6.783, y0: 12.915, r: 3.454, a: 0.19, shimmer: 0.5, period: 6.5 },
    { t: 'cutout', art: 'buzzed-strip-shade', box: [0, 0, 1280, 256] },
    { t: 'cutout', art: 'buzzed-strip-man', box: [769, 0, 329, 256] },
    { t: 'twinkle', pts: [[1180, 50], [1235, 196], [640, 40]], rgb: '255,250,215', size: 22, period: 2.6 },
  ] } },
  'card-gift-icecold': { art: 'icecold', hero: [840, 140, 260, 300], heroFull: [840, 70, 300, 460], strip: [50, 32.5], layers: [   // (the art slid right 150 — CARD FIXES)
    { t: 'aurora', box: [580, 30, 700, 280], rgbs: ['110,255,220', '170,130,255'], a: 0.16 },
    { t: 'motes', box: [0, -20, 1280, 840], n: 46, rgb: '255,255,255', size: [1.5, 3.6], dir: 'down', speed: 34, a: 0.85, kind: 'dot', tw: 0.2 },
    { t: 'frost', rgb: '215,240,255', a: [0.08, 0.32], period: 10 },
    { t: 'puff', at: [878, 412], rgb: '235,248,255', period: 3.6, dir: -1 },
    { t: 'sweep', box: [840, 60, 440, 740], period: 6.5, dur: 1.4, angle: -1.2, rgb: '210,245,255', width: 34, a: 0.45 },
  ] },
  // ---- THE CARD PASS (Nov 7) — SEVEN 1-OF-1 GIFTS (the owner gives them in /admin → GIFTS; their names are the server's). Every one has its
  // OWN strip picture (scripts/build-card-pass-art.py) with the hero far RIGHT — THE SLIM-CARD LONG-NAME STANDARD (centre ≈ 0.76–0.82 across,
  // the left free for a 12-letter name's plate). FX plates (Grok's light on black) are drawn 'lighter' (`plate`).
  //   plate   { art, box, mode: 'breathe'|'flicker'|'burst'|'rise', a: [lo, hi], period, pts, speed }
  //   blinds  { box, angle, gap, width, a, speed, sweep: { period, dur, rgb, a, w } }  — the venetian blinds' shadows drifting + a car's lights
  //   siren   { pts: [[x, y, rgb]…], r, a, period }      grain { a }      flicker { period, rgb, a, box }
  //   terminal { screen: [x, y], lines, size, lh, ink, cps, gap, hold }               — the game TYPES on the CRT
  //   rush    { at, ang, r, n, rgb, a, len, speed }       shimmer { box, n, rgb, a, len }
  //   trace   { ell: [cx, cy, rx, ry, rot], from, to, rgb, w, dur, hold, period }      — the marker going round the circle
  //   region modes 'ripple' { axis, slices, amp, k, speed, shade } · 'jiggle' { i, step, period, amp } · 'flutter' { piv, amp, period } ·
  //          'creak' { piv, amp, period, poly }
  // the noir dispatcher card — noir: the blinds' shadows drift, a car's lights sweep through the slats, the squad car's red + blue outside, smoke, grain
  'card-gift-dispatcher': { art: 'dispatcher', hero: [705, 200, 490, 500], heroFull: [705, 200, 490, 500], strip: [50, 50], layers: [
    { t: 'blinds', box: [380, 0, 900, 800], angle: -0.42, gap: 50, width: 16, a: 0.16, speed: 3, sweep: { period: 9, dur: 2.2, rgb: '255,236,205', a: 0.22, w: 220 } },
    { t: 'breathe', at: [1240, 420], r: 260, rgb: '255,40,50', a: [0.06, 0.18], period: 3.1 },
    { t: 'siren', pts: [[1225, 470, '255,40,50'], [700, 430, '60,110,255']], r: 320, a: 0.45, period: 1.6 },
    { t: 'smoke', box: [420, 380, 860, 420], n: 6, rgb: '200,200,210', a: 0.06 },
    { t: 'grain', a: 0.07 },
  ], stripArt: { art: 'dispatcher-strip', h: 256, crop: [50, 50], hero: [843, 0, 273, 252], layers: [   // (the full picture × 0.58 at x 425, from art y 245)
    { t: 'blinds', box: [700, 0, 580, 256], angle: -0.42, gap: 29, width: 9, a: 0.14, speed: 1.8, sweep: { period: 9.5, dur: 2.2, rgb: '255,236,205', a: 0.2, w: 140 } },
    { t: 'siren', pts: [[1135, 130, '255,40,50'], [831, 107, '60,110,255']], r: 180, a: 0.38, period: 1.6 },
    { t: 'grain', a: 0.05 },
  ] } },
  // the punk stencil card — the punk stencil: the halo breathes, the torn edges flutter, the drips run, the pin + sparkles glint, the photocopier flickers
  'card-gift-outoforder': { art: 'outoforder', hero: [730, 140, 300, 350], heroFull: [725, 130, 320, 370], strip: [50, 50], layers: [
    { t: 'breathe', at: [880, 300], r: 420, rgb: '255,60,200', a: [0.06, 0.2], period: 4.2 },
    { t: 'region', src: [505, 30, 70, 560], mode: 'ripple', axis: 'x', slices: 28, amp: 3, k: 7, speed: 2.2 },
    { t: 'region', src: [1035, 360, 245, 80], mode: 'ripple', axis: 'y', slices: 20, amp: 2.5, k: 5, speed: 2.6 },
    { t: 'drips', pts: [[722, 222, 46], [760, 226, 30], [1092, 214, 50], [1160, 212, 34], [935, 120, 30]], rgb: '30,14,28' },
    { t: 'drips', pts: [[772, 528, 40], [1186, 562, 52]], rgb: '200,240,60' },
    { t: 'twinkle', pts: [[590, 92], [700, 58], [648, 296], [668, 326], [582, 240], [1218, 62], [1255, 146], [1076, 322], [982, 160], [1118, 432], [573, 540], [742, 546]], rgb: '255,250,255', size: 26, period: 2 },
    { t: 'sweep', box: [1092, 448, 112, 50], period: 4.6, dur: 0.6, angle: 0, rgb: '255,255,255', width: 40, a: 0.95, star: true },
    { t: 'bar', box: [690, 100, 590, 700], period: 11, rgb: '235,255,200', width: 60, a: 0.16 },
    { t: 'flicker', period: 8.5, rgb: '255,255,255', a: 0.08, box: [690, 120, 590, 680] },
    { t: 'grain', a: 0.05 },
  ], stripArt: { art: 'outoforder-strip', h: 256, crop: [50, 50], hero: [962, 40, 133, 195], layers: [   // (the owner's strip, moved 45 px left)
    { t: 'breathe', at: [1030, 120], r: 230, rgb: '255,60,200', a: [0.05, 0.18], period: 4.2 },
    { t: 'twinkle', pts: [[615, 42], [602, 76], [775, 80], [622, 180], [1135, 40]], rgb: '255,250,255', size: 22, period: 2.2 },
    { t: 'sweep', box: [1045, 192, 155, 44], period: 4.6, dur: 0.6, angle: 0, rgb: '255,255,255', width: 34, a: 0.9, star: true },
  ] } },
  // the gig-poster card — the gig poster (a LIGHT card): the ransom letters jiggle one by one, the red marker goes round the circle, the tape flutters,
  // the stars wobble
  // (its picture slid 80 px down — the letters clear of the 1 OF 1 badge + the top line: build-card-pass-art.py NG_DY; every number below is in those px)
  'card-gift-notguilty': { art: 'notguilty', hero: [745, 210, 330, 360], heroFull: [745, 210, 330, 360], strip: [50, 50], layers: [
    ...[[560, 142, 60, 62], [627, 140, 50, 58], [677, 140, 60, 65], [567, 212, 50, 55], [617, 207, 55, 60], [672, 212, 52, 60], [725, 210, 50, 58], [772, 215, 52, 52], [825, 210, 55, 62]]
      .map((src, i) => ({ t: 'region', src, mode: 'jiggle', i, step: 0.32, period: 6, amp: 0.16 })),
    { t: 'trace', ell: [940, 400, 190, 230, 0.06], from: 3.38, to: 8.94, rgb: '232,64,84', w: 5, dur: 1.3, hold: 2.2, period: 9 },
    { t: 'region', src: [726, 102, 130, 76], mode: 'flutter', piv: [740, 165], amp: 0.03, period: 3.4 },
    { t: 'region', src: [1022, 632, 156, 96], mode: 'flutter', piv: [1030, 660], amp: 0.035, period: 3.9 },
    { t: 'region', src: [1144, 284, 70, 70], mode: 'flutter', amp: 0.12, period: 2.4 },
    { t: 'region', src: [636, 676, 68, 64], mode: 'flutter', amp: 0.12, period: 2.9 },
  ], stripArt: { art: 'notguilty-strip', h: 256, crop: [50, 50], hero: [935, 48, 150, 205], layers: [   // (the owner's strip, moved 40 px left)
    { t: 'trace', ell: [1040, 140, 120, 150, 0.04], from: 3.6, to: 8.9, rgb: '232,64,84', w: 4, dur: 1.4, hold: 2.4, period: 10 },
  ] } },
  // the terminal card — Grok's bunker terminal (Card art generated with Grok Imagine): the game TYPES the survivor file on the blank screen, the
  // cursor blinks, the CRT's glow flickers, sparks crackle at the screen's edge. NOTHING of any game's trademarks.
  // (THE TWO GIFTS PASS — stillT 7: its still + first live frame IN the typing's hold (every line typed) — at 2.2 s the second line's last letter was being
  //  typed: the first live frame typed one more "0" than its still — card-swap's one red at 64)
  'card-gift-wastelander': { art: 'wastelander', stillT: 7, hero: [742, 236, 292, 236], heroFull: [700, 170, 410, 480], strip: [50, 50], layers: [
    { t: 'breathe', at: [888, 354], r: 380, rgb: '90,255,120', a: [0.04, 0.1], period: 3.7, flicker: 0.5 },
    { t: 'plate', art: 'wastelander-glow', box: [693, 207, 390, 295], mode: 'flicker', a: [0.12, 0.38] },
    { t: 'terminal', screen: [764, 252], lines: ['> SURVIVOR FILE', '> RADS ...... 0', '> CAPS .. 1,024', '> STATUS LEGEND', '> _'], size: 30, lh: 39, ink: '#0a3a12', cps: 16, gap: 0.35, hold: 6 },
    { t: 'plate', art: 'wastelander-sparks', box: [0, 0, 200, 166], mode: 'burst', pts: [[1036, 240], [744, 468], [1040, 470]], period: 4.3, dur: 0.5, a: [0, 0.9] },
    { t: 'motes', box: [500, 40, 780, 760], n: 18, rgb: '170,255,170', size: [1, 2.5], dir: 'drift', speed: 5, a: 0.35, kind: 'dot', tw: 0.4 },
  ], stripArt: { art: 'wastelander-strip', h: 256, crop: [50, 50], hero: [865, 36, 228, 184], layers: [   // (the full picture × 0.78 at x 286, from art y 190)
    { t: 'breathe', at: [979, 128], r: 300, rgb: '90,255,120', a: [0.04, 0.1], period: 3.7, flicker: 0.5 },
    { t: 'plate', art: 'wastelander-glow', box: [827, 13, 304, 230], mode: 'flicker', a: [0.1, 0.32] },
    { t: 'terminal', screen: [882, 49], lines: ['> SURVIVOR FILE', '> RADS ...... 0', '> CAPS .. 1,024', '> STATUS LEGEND', '> _'], size: 23.4, lh: 30.4, ink: '#0a3a12', cps: 16, gap: 0.35, hold: 6 },
    { t: 'plate', art: 'wastelander-sparks', box: [0, 0, 156, 130], mode: 'burst', pts: [[1094, 39], [866, 217]], period: 5.2, dur: 0.5, a: [0, 0.8] },
  ] } },
  // the sunset card — Grok's radioactive sunset (Card art generated with Grok Imagine): embers drift up, the haze breathes on the sun, the sign
  // creaks a hair. NOTHING of any game's trademarks.
  'card-gift-survivor': { art: 'survivor', hero: [858, 218, 343, 330], heroFull: [850, 205, 360, 410], strip: [50, 50], layers: [
    { t: 'breathe', at: [815, 268], r: 300, rgb: '255,150,60', a: [0.05, 0.14], period: 5.5 },
    { t: 'plate', art: 'survivor-haze', box: [605, 75, 420, 394], mode: 'breathe', period: 5.5, a: [0.25, 0.6] },
    { t: 'haze', box: [560, 250, 720, 130], rgb: '255,200,140', a: 0.05 },
    { t: 'region', src: [850, 210, 360, 400], mode: 'creak', piv: [1030, 600], amp: 0.007, period: 4.2, poly: [[1030, 212], [1208, 382], [1030, 553], [852, 382]] },
    { t: 'plate', art: 'survivor-embers', box: [0, 0, 1280, 800], mode: 'rise', speed: 22, a: [0, 0.75] },
    { t: 'motes', box: [500, 300, 780, 500], n: 16, rgb: '255,150,60', size: [1.5, 3.5], dir: 'up', speed: 18, a: 0.7, kind: 'spark', tw: 0.7 },
  ], stripArt: { art: 'survivor-strip', h: 256, crop: [50, 50], hero: [878, 11, 247, 244], layers: [   // (the full picture × 0.74 at x 242, from art y 203)
    { t: 'plate', art: 'survivor-haze', box: [690, -95, 311, 292], mode: 'breathe', period: 5.5, a: [0.2, 0.5] },
    { t: 'region', src: [866, 3, 276, 253], mode: 'creak', piv: [1004, 294], amp: 0.007, period: 4.2, poly: [[1004, 11], [1136, 132], [1004, 259], [872, 132]] },
    { t: 'motes', box: [560, 0, 720, 256], n: 14, rgb: '255,150,60', size: [1.2, 3], dir: 'up', speed: 14, a: 0.7, kind: 'spark', tw: 0.7 },
  ] } },
  // the flag card — Bosnia's flag: the stars twinkle in turn, the speed lines rush, the river shimmers under Mostar's old bridge (CITY E — the owner's
  // Lab FIX: the chequered flag GONE, the bridge in its place; the card renamed — the name lives server-side). Its strip = its OWN flag strip (THE FLAG STRIP +
  // a small Old Bridge left of him — the Old Bridge card keeps the shared one): the stars twinkle, a sparkle or two
  'card-gift-zadomovinu': { art: 'zadomovinu', hero: [870, 130, 270, 330], heroFull: [870, 130, 270, 330], strip: [50, 50], layers: [
    { t: 'rush', at: [1150, 330], ang: [2.72, 3.48], r: [380, 1250], n: 26, rgb: '220,235,255', a: 0.55, len: 160, speed: 0.55 },
    { t: 'shimmer', box: [600, 774, 680, 24], n: 22, rgb: '255,214,140', a: 0.5, len: 22 },
    { t: 'twinkle', pts: [[600, 17], [695, 113], [789, 207]], rgb: '255,255,255', size: 34, period: 2.2 },
    { t: 'twinkle', pts: [[740, 60], [1210, 110], [1240, 450], [1000, 40]], rgb: '255,250,210', size: 22, period: 2.7 },
  ], stripArt: { art: 'zadomovinu-strip', h: 256, crop: [50, 50], hero: [958, 15, 135, 190], layers: [   // (the owner's flag strip, moved 100 px left, + the Old Bridge)
    { t: 'twinkle', pts: [[612, 32], [652, 76], [695, 116], [737, 160], [778, 200], [822, 242]], rgb: '255,255,255', size: 22, period: 2.4 },
    { t: 'twinkle', pts: [[520, 66], [725, 30], [905, 82], [1138, 80], [1048, 165]], rgb: '255,255,235', size: 18, period: 2.8 },
  ] } },
  // the Old Bridge card — Grok's golden-hour Mostar + him (Background art generated with Grok Imagine): the sun's flare breathes behind his head, sparks
  // spray off the race car, the river shimmers. Its strip = THE FLAG STRIP
  'card-gift-starimost': { art: 'starimost', hero: [875, 135, 265, 320], heroFull: [875, 135, 265, 320], strip: [50, 50], layers: [
    { t: 'breathe', at: [852, 352], r: 260, rgb: '255,170,80', a: [0.06, 0.16], period: 4.6 },
    { t: 'plate', art: 'mostar-sun', box: [560, 115, 584, 475], mode: 'breathe', period: 4.6, a: [0.22, 0.5] },
    { t: 'shimmer', box: [380, 505, 480, 135], n: 34, rgb: '255,214,150', a: 0.6, len: 26 },
    { t: 'plate', art: 'mostar-sparks', box: [690, 560, 600, 310], mode: 'breathe', period: 0.9, a: [0.3, 0.8] },
    { t: 'streaks', box: [700, 640, 520, 100], n: 10, rgb: '255,200,120', a: 0.45 },
    { t: 'motes', box: [700, 630, 500, 120], n: 18, rgb: '255,190,90', size: [1.5, 3.5], dir: 'up', speed: 30, a: 0.85, kind: 'spark', tw: 0.8 },
  ], stripArt: { art: 'mostar-strip', h: 256, crop: [50, 50], hero: [958, 15, 135, 190], layers: [
    { t: 'twinkle', pts: [[612, 32], [652, 76], [695, 116], [737, 160], [778, 200], [822, 242]], rgb: '255,255,255', size: 22, period: 2.4 },
    { t: 'twinkle', pts: [[520, 66], [725, 30], [905, 82], [1138, 80], [1048, 165]], rgb: '255,255,235', size: 18, period: 2.8 },
  ] } },
  // ---- THE TWO GIFTS PASS (Dec 10 2026) — two 1-OF-1 gifts on the owner's approved Grok pictures (scripts/build-two-gifts-art.py; their names are
  // the server's). Their pieces' paths are PURE (js/fx/gift-paths.js — the face rule is tested there: tests/two-gifts.test.mjs).
  //   stall   { period, cut, back, at, r, rgb, a, dim, black, plate, box } — THE STALL LIGHT (see gift.js): lit + humming, then it stutters + CUTS OUT
  //   bubbles { lanes: [{ x, y0, pop, side, w, rMax }], groups: [{ n, r, v, a, depth, pause }], cluster, rgb, rim, no: [[[x, y]…]…] (the face)
  //   paint   { pts: [[x, y, len, w]…], rgb, gap, swell, stretch, run, hold, dry } — paint drips, one at a time
  //   burst   { at, n, rgb, a, period, phase, speed, len, hw, off, beam } · print { per, dot, rgb, a, period, angle, width } · glints { pts, period, step, dur, rgb }
  // the stall-graffiti card — the stall-graffiti selfie: green gas bubbles rise round him (NEVER over his face), the pink paint drips, the stall light cuts out
  // and the paint glows like blacklight
  // (heroFull = his face + DIME / WAS / HERE: the full card's plate keeps off the graffiti too — the owner's mock)
  'card-gift-paidpooper': { art: 'paidpooper', hero: [812, 140, 376, 550], heroFull: [654, 130, 616, 560], strip: [50, 50], layers: [
    { t: 'stall', period: 9, cut: 7.3, back: 8.55, at: [980, -90], r: 640, rgb: '225,240,255', a: 0.17, dim: 0.14, black: 0.84, plate: 'paidpooper-uv', box: [0, 0, 1280, 800] },
    { t: 'paint', rgb: '232,10,114', gap: 1.15, swell: 1.1, stretch: 0.35, run: 1.15, hold: 1.4, dry: 1.6, pts: [
      [676, 344, 18, 8], [718, 336, 24, 7], [765, 328, 20, 8], [788, 318, 24, 8],   // DIME (short — the next word is close below)
      [690, 429, 14, 8], [740, 430, 20, 8], [783, 412, 18, 9],                       // WAS
      [686, 530, 70, 9], [710, 525, 58, 8], [735, 518, 48, 8], [758, 510, 64, 8], [800, 505, 56, 8],   // HERE (long — the wall is free below)
      [1184, 200, 80, 8], [1201, 204, 105, 9], [1226, 202, 70, 8], [1238, 197, 50, 7],   // the pink splotch by his hair
    ] },
    { t: 'bubbles', rgb: '95,255,130', rim: '120,235,255',
      no: [[[818, 135], [1175, 135], [1190, 300], [1182, 390], [1157, 470], [1114, 560], [1106, 692], [870, 692], [854, 560], [836, 470], [810, 380], [808, 250]],   // his head: the hair → the beard
        [[1076, 445], [1244, 445], [1248, 645], [1076, 655]]],   // + the hand on his cheek
      lanes: [
        { x: [596, 784], y0: 850, pop: [70, 330], side: 1, w: 3 },             // the stall wall left of him, round DIME / WAS / HERE
        { x: [690, 812], y0: 850, pop: [605, 700], side: 1, w: 1.4 },          // his near shoulder (pops before the beard's height)
        { x: [1140, 1266], y0: 850, pop: [722, 772], side: -1, w: 1.4, rMax: 22 },   // his far shoulder, under the hand (their droplets fly up short of it)
        { x: [1258, 1272], y0: 850, pop: [95, 300], side: -1, w: 0.8, rMax: 9 },   // the right edge (small ones only — past the hand)
      ],
      groups: [
        { n: 5, r: [30, 46], v: [62, 95], a: 1, depth: 'near', pause: [0.6, 2.4] },
        { n: 9, r: [16, 26], v: [45, 70], a: 0.9, depth: 'mid', pause: [0.3, 1.8] },
        { n: 16, r: [6, 11], v: [22, 40], a: 0.6, depth: 'far', pause: [0, 1.4] },
      ],
      cluster: { period: 4.6, n: 8, lanes: [0, 2, 0, 1], r: [12, 30], v: [72, 92], a: 1, spread: [46, 0.55] } },
  ], stripArt: { art: 'paidpooper-strip', h: 256, crop: [50, 50], hero: [932, 0, 194, 256],
    // (THE TWO MORE GIFTS PASS, Dec 12 — the owner's strip v7: the left 55 % plain stall, DIME / WAS / HERE at 57–72 % across, his face smaller at ~72–91 %:
    //  NO plate cap any more (THE TWO GIFTS PASS's `room: 552` — DIMETIME's name was cut to "DIMETI…" and his FLAME glow shrank): the NORMAL plate at its
    //  full size; the face box = glasses → beard, left of the gem)
    layers: [
    { t: 'stall', period: 9, cut: 7.3, back: 8.55, at: [1050, -70], r: 320, rgb: '225,240,255', a: 0.13, dim: 0.12, black: 0.78, plate: 'paidpooper-strip-uv', box: [0, 0, 1280, 256] },
    { t: 'paint', rgb: '230,6,108', gap: 1.4, swell: 1.1, stretch: 0.35, run: 1.0, hold: 1.4, dry: 1.6, pts: [   // (v7's letter feet)
      [752, 100, 12, 5], [778, 97, 10, 4.5], [800, 90, 12, 5], [827, 86, 12, 5], [883, 78, 10, 4.5],
      [778, 155, 8, 5], [803, 150, 10, 5], [840, 142, 10, 5], [867, 146, 8, 5],
      [766, 218, 14, 5.5], [790, 220, 12, 5], [803, 217, 14, 5], [825, 205, 14, 5], [845, 210, 14, 5], [882, 205, 16, 5], [908, 198, 14, 5],
    ] },
    { t: 'bubbles', rgb: '95,255,130', rim: '120,235,255',
      no: [[[926, -20], [1174, -20], [1176, 106], [1142, 152], [1136, 200], [1112, 262], [948, 262], [936, 200], [926, 110]],   // his face (glasses → beard)
        [[1104, 80], [1290, 80], [1290, 280], [1104, 280]]],   // + the hand
      lanes: [
        { x: [705, 892], y0: 290, pop: [8, 92], side: 1, w: 3, rMax: 18 },   // (up the stall round DIME / WAS / HERE — right of the plate's side, left of his face)
        { x: [880, 905], y0: 290, pop: [150, 205], side: 1, w: 1, rMax: 8 },
      ],
      groups: [
        { n: 2, r: [16, 22], v: [40, 58], a: 1, depth: 'near', pause: [0.8, 2.6] },
        { n: 4, r: [8, 13], v: [30, 45], a: 0.9, depth: 'mid', pause: [0.4, 2] },
        { n: 7, r: [3.5, 6.5], v: [16, 28], a: 0.6, depth: 'far', pause: [0, 1.5] },
      ],
      cluster: { period: 4.6, n: 4, lanes: [0], r: [5, 13], v: [46, 60], a: 0.9, spread: [30, 0.45] } },
  ] } },
  // the saluting-officer card — the saluting officer on the propaganda sunburst: the rays turn BEHIND him (he is cut out along his cyan outline + laid back
  // over them), a bright ray sweeps across, the outline breathes in time, the print's dots shimmer in a wave, the medals glint in turn
  // (heroFull = his face + cap + the SALUTING HAND: a long name's plate keeps off the hand — the third refine pass)
  'card-gift-zark': { art: 'zark', hero: [835, 300, 210, 240], heroFull: [600, 165, 500, 420], strip: [50, 50], layers: [
    { t: 'burst', at: [905, 390], n: 18, rgb: '255,236,200', a: [0.07, 0.22], period: 4.2, phase: 0, speed: 0.045, len: 1150, hw: 0.05,
      off: [1.75, 2.1, 3.4, 3.75], beam: { period: 6.5, dur: 1.9, from: 3.5, to: 6.6, a: 0.5, hw: 0.028 } },
    { t: 'cutout', art: 'zark-man', box: [607, 164, 673, 636] },
    { t: 'plate', art: 'zark-line', box: [612, 150, 668, 650], mode: 'breathe', period: 4.2, phase: 0, a: [0.08, 0.9] },
    { t: 'print', per: 9, dot: 0.3, rgb: '255,236,205', a: 0.3, period: 5.5, angle: 0.6, width: 0.12 },
    { t: 'glints', pts: [[912, 222, 40], [1030, 608, 30], [822, 622, 22], [990, 768, 22], [1026, 770, 22], [1062, 770, 22], [1098, 768, 22]], period: 7, step: 0.42, dur: 0.75, rgb: '255,226,150' },
  ], stripArt: { art: 'zark-strip', h: 256, crop: [50, 50], hero: [840, 0, 260, 256], layers: [   // (the owner's approved strip v2: his face 0.65–0.86 across)
    { t: 'burst', at: [925, 105], n: 16, rgb: '255,236,200', a: [0.05, 0.14], period: 4.2, phase: 0, speed: 0.045, len: 700, hw: 0.055,
      off: [2.45, 2.62, 3.45, 3.7], beam: { period: 6.5, dur: 1.9, from: 3.6, to: 6.6, a: 0.32, hw: 0.03 } },
    { t: 'cutout', art: 'zark-strip-man', box: [612, 0, 668, 256] },
    { t: 'plate', art: 'zark-strip-line', box: [607, 0, 673, 256], mode: 'breathe', period: 4.2, phase: 0, a: [0.05, 0.6] },
    { t: 'print', per: 7, dot: 0.3, rgb: '255,236,205', a: 0.22, period: 6, angle: 0.6, width: 0.14 },
    { t: 'glints', pts: [[1050, 22, 18], [868, 12, 16], [1102, 58, 14]], period: 7, step: 0.5, dur: 0.75, rgb: '255,226,150' },
  ] } },
  // ---- THE TWO MORE GIFTS PASS (Dec 12 2026) — two more 1-OF-1 gifts, both for the player BILL (scripts/build-two-more-gifts-art.py; their names are the
  // server's). Their timelines are PURE (js/fx/gift-paths.js — tests/two-more-gifts.test.mjs).
  //   storm  { strike: { first, every, jitter, glint: [delay, dur] }, plate, box, a, sky: { at, r, rgb, a }, bolt?: { x, y, a } } — THE LIGHTNING
  //   rain   { sheets: [{ tile, n, len, w, a, v, seed }], slope, rgb, lit } · eye { at, r, rgb, a, period, glint: { at, size, rgb } }
  //   breath { at, dir, period, dur, n, size, rgb, a } · spark { first, every, jitter, dur, pts, rgb, ember }
  //   plate mode 'crackle' — the sign's bolt: a low live glow, now + then a crackle of bright flickers
  //   veins  { m, c, a, drift, at, crawl: { n, life, from, to, band, width, a }, ring } · galaxy { art, box, at, tilt, q, speed, orbit, stars, rgb, eye }
  //   pull   { at, n, r0, r1, sx, dur, ang, swirl, no, fade, rgb } · aura { at, r, ry, rgb, a, period, cut } · stare { stare: { first, every, … }, at, hole, reach, a, ring, rgb, no }
  // the rainy-fence card — a scaly striped raptor at a rainy electric fence: steady rain, a lightning strike every 8–10 s (the scene flares in its own light),
  // the amber eye catching the light after each strike, its breath fogging, a spark on a wire now + then, the sign's bolt live, the park's red roundel glowing
  // (heroFull = his head; the full card's plate sits as low as the foot allows — css/vault.css .vl-fcm-g-clevergirl — over the fence's dark left half,
  //  only the sign's foot under it)
  'card-gift-clevergirl': { art: 'clevergirl', hero: [650, 150, 630, 370], heroFull: [648, 150, 632, 372], strip: [50, 50], layers: [
    { t: 'storm', strike: { first: 4.6, every: 9, jitter: 1, glint: [0.2, 0.85] }, plate: 'clevergirl-flash', box: [0, 0, 1280, 800], a: 1,
      sky: { at: [560, -80], r: 820, rgb: '190,210,255', a: 0.45 }, bolt: { x: [596, 628], y: [-12, 300], a: 1 } },
    { t: 'breathe', at: [499, 208], r: 150, rgb: '255,40,26', a: [0.14, 0.32], period: 4.6 },   // (the roundel: a slow steady red)
    { t: 'plate', art: 'clevergirl-bolt', box: [92, 196, 104, 136], mode: 'crackle', a: [0.12, 0.9], period: 2.7 },   // (the sign's bolt: live)
    { t: 'spark', first: 1.4, every: 3.6, jitter: 1.6, dur: 0.7, rgb: '205,225,255', ember: 6,
      pts: [[380, 222], [600, 362], [640, 478], [492, 552], [610, 557], [494, 662]] },   // (wires clear of the plate's spot under the sign)
    { t: 'breath', at: [686, 328], dir: [-175, 22], period: 4.4, dur: 1.9, n: 3, size: [40, 200], rgb: '205,220,240', a: 0.32 },
    { t: 'eye', at: [942, 250], r: 66, rgb: '255,168,40', a: [0.18, 0.34], period: 3.6, glint: { at: [931, 240], size: 96, rgb: '255,250,232' } },
    { t: 'rain', slope: 0.1, rgb: '200,214,236', lit: 1.4, sheets: [
      { tile: 220, n: 46, len: [18, 34], w: [1.1, 1.6], a: 0.3, v: 1100, seed: 3 },
      { tile: 320, n: 30, len: [32, 58], w: [1.7, 2.5], a: 0.36, v: 1550, seed: 7 },
      { tile: 460, n: 15, len: [64, 104], w: [2.8, 3.8], a: 0.42, v: 2150, seed: 11 },
    ] },
  ], stripArt: { art: 'clevergirl-strip', h: 256, crop: [50, 50], hero: [806, 8, 314, 240], layers: [   // (the owner's strip v2: the snout 0.6 → the jaw's back 0.83; the box from the eye's side of the snout, clear of the gem)
    { t: 'storm', strike: { first: 4.6, every: 9, jitter: 1, glint: [0.2, 0.85] }, plate: 'clevergirl-strip-flash', box: [0, 0, 1280, 256], a: 0.85,
      sky: { at: [620, -90], r: 560, rgb: '190,210,255', a: 0.38 } },
    { t: 'breathe', at: [767, 75], r: 62, rgb: '255,40,30', a: [0.08, 0.22], period: 4.6 },   // (the far red lamp)
    { t: 'eye', at: [950, 62], r: 48, rgb: '255,168,40', a: [0.16, 0.3], period: 3.6, glint: { at: [944, 56], size: 84, rgb: '255,250,232' } },
    { t: 'rain', slope: 0.1, rgb: '200,214,236', lit: 1.2, sheets: [
      { tile: 200, n: 34, len: [16, 30], w: [1.6, 2.2], a: 0.3, v: 900, seed: 3 },
      { tile: 300, n: 16, len: [36, 64], w: [2.6, 3.4], a: 0.36, v: 1400, seed: 7 },
    ] },
  ] } },
  // the staring-visitor card — a gray visitor staring out of a neon cosmos: the lightning crawls + flickers, its colours drifting (magenta → violet →
  // cyan), the galaxies in his eyes turn, stars fall in toward his head, a glow breathes round his skull; every ~10 s THE STARE (the cosmos dims, his eyes
  // flare, a ring of light ripples out across the card, then it settles)
  // (heroFull = his head; the plate keeps the left-middle's calm swirl — the stars + the ring never cross its spot or the foot: `no`)
  'card-gift-missingtime': { art: 'missingtime', hero: [770, 150, 420, 520], heroFull: [760, 150, 432, 520], strip: [50, 50], layers: [
    { t: 'veins', m: 'missingtime-veins-m', c: 'missingtime-veins-c', a: 0.42, drift: 24, at: [973, 425], ring: [240, 1250],
      crawl: { n: 4, life: 1.5, from: 215, to: 760, band: 110, width: 0.55, a: 1 } },
    { t: 'pull', at: [973, 425], n: 26, r0: [560, 900], r1: 236, sx: 1.12, dur: [5, 9], swirl: 0.55, fade: 46,
      ang: [[-2.9, -0.35], [-0.35, 0.5]], rgb: ['255,255,255', '200,240,255', '255,210,250'],
      no: [[30, 220, 730, 250], [0, 620, 1280, 180]] },   // (the plate's spot (DIMETIME's reaches 57 % across) + the foot: the rank · MEMBER Nº · MEMBER SINCE · the card's name)
    { t: 'aura', at: [973, 372], r: 228, ry: 1.04, rgb: '196,140,255', a: [0.22, 0.5], period: 5.2, cut: 560 },
    { t: 'stare', stare: { first: 4, every: 10, dimIn: 0.5, hold: 1.7, settle: 2.8, flareAt: [0.35, 0.8], ringAt: 0.6, ringDur: 1.9 },
      at: [973, 425], hole: 300, reach: 1120, a: 0.74, ring: [240, 1250], rgb: '214,236,255', no: [[30, 220, 730, 250], [0, 640, 1280, 160]] },
    { t: 'galaxy', art: 'missingtime-gal-l', box: [824, 403, 80, 80], at: [864, 443], tilt: 0.38, q: 0.5, speed: 0.26, orbit: 48, stars: 4, rgb: '230,120,255', eye: [866, 431, 66, 52, 0.36] },
    { t: 'galaxy', art: 'missingtime-gal-r', box: [1038, 394, 84, 84], at: [1080, 436], tilt: -0.5, q: 0.5, speed: 0.26, orbit: 50, stars: 4, rgb: '255,150,200', eye: [1082, 432, 68, 52, -0.36] },
  ], stripArt: { art: 'missingtime-strip', h: 256, crop: [50, 50], hero: [870, 0, 245, 256], layers: [   // (his head 0.68 → 0.87 across, clear of the gem)
    { t: 'veins', m: 'missingtime-strip-veins-m', c: 'missingtime-strip-veins-c', a: 0.36, drift: 24, at: [995, 118], ring: [140, 700],
      crawl: { n: 3, life: 1.6, from: 135, to: 420, band: 70, width: 0.6, a: 0.9 } },
    { t: 'stare', stare: { first: 4, every: 10, dimIn: 0.5, hold: 1.7, settle: 2.8, flareAt: [0.35, 0.8], ringAt: 0.6, ringDur: 1.9 },
      at: [995, 118], hole: 150, reach: 1060, a: 0.55, ring: [140, 700], rgb: '214,236,255', no: [[0, -60, 700, 380]] },   // (the slim plate's side: never under its text)
    { t: 'galaxy', art: 'missingtime-strip-gal-l', box: [907, 77, 52, 52], at: [933, 103], tilt: 0.35, q: 0.5, speed: 0.26, orbit: 30, stars: 3, rgb: '230,120,255', eye: [938, 96, 42, 34, 0.36] },
    { t: 'galaxy', art: 'missingtime-strip-gal-r', box: [1035, 72, 56, 56], at: [1063, 100], tilt: -0.6, q: 0.5, speed: 0.26, orbit: 30, stars: 3, rgb: '255,150,200', eye: [1062, 94, 40, 34, -0.36] },
  ] } },
  // ---- THE DEC 15 GIFT PASS (Dec 15 2026) — one more 1-OF-1 gift (its art builder in scripts/; its name is the server's). Its timelines are PURE
  // (js/fx/gift-paths.js — its own unit test).
  //   snap  { snap: { first, every, jitter }, part: 'light' | 'over', plate, box, at, a, from, hole?, lift?, spark? } — THE FLASH (gift.js#snap)
  //   cheese { art, box, at, hold, snap, wink: { art, box, first, every, jitter, dur, skip, clear, snap } } — HIM: the bounce + the wink
  //   runs  { pts: [[x, y, len, w, 'r,g,b']…], n, every, grow, hold, fade } — THE DRIPS
  // the graffiti-smiley card — a grinning yellow ":]" smiley in a camera flash on a graffiti wall of little ":]" faces: every 5–7 s THE FLASH (the burst pops,
  // sparkles fly out of him, the card's light lifts) + he BOUNCES with it; between flashes he WINKS now + then; fresh paint runs down from the wall's smileys
  // (4–6 drips at a time); glints twinkle on the wet paint. (heroFull = him — his disc, his drips; the plate + the foot keep the dark left + bottom: `no`)
  'card-gift-cheese': { art: 'cheese', hero: [641, 131, 452, 453], heroFull: [614, 104, 528, 614], strip: [50, 50], layers: [
    { t: 'runs', n: 6, every: 10, grow: 6, hold: 1.2, fade: 1.2, no: CHEESE_NO, pts: [   // (slot i runs pts i, i + 6 in turn — each a smiley's own foot + colour)
      [1118, 250, 70, 6, '255,150,50'], [1195, 246, 75, 6, '190,90,255'], [1180, 348, 55, 5, '205,150,255'], [1225, 356, 60, 5, '130,255,90'], [1110, 562, 65, 6, '255,90,200'], [230, 250, 40, 6, '190,90,255'],
      [655, 126, 50, 5, '255,225,60'], [1168, 350, 50, 5, '205,150,255'], [1140, 252, 55, 5, '255,150,50'], [1213, 240, 55, 5, '190,90,255'], [1152, 586, 55, 5, '255,90,200'], [1236, 360, 45, 5, '130,255,90']] },
    { t: 'snap', part: 'light', snap: SNAP, plate: 'cheese-flash', box: [0, 0, 1280, 800], at: [867, 357], a: 0.95, from: 0.85 },
    { t: 'cheese', art: 'cheese-hero', box: [614, 104, 528, 614], at: [867, 357], hold: 1.1, snap: SNAP,
      wink: { art: 'cheese-wink', box: [893, 281, 64, 64], first: 3, every: 3.4, jitter: 1.2, dur: 0.15, skip: 0.15, clear: 0.7, snap: SNAP } },
    { t: 'snap', part: 'over', snap: SNAP, at: [867, 357], lift: { r: 1150, a: 0.2 },
      spark: { at: [867, 357], n: [10, 16], reach: [300, 520], r0: 110, life: 1.15, size: [22, 40], fade: 36, no: CHEESE_NO } },
    { t: 'glints', pts: [[748, 285, 34], [225, 200, 24], [1140, 516, 26], [768, 237, 22], [655, 100, 20], [1180, 330, 18]], period: 5.6, step: 0.55, dur: 0.8, rgb: '255,246,214' },
  ], stripArt: { art: 'cheese-strip', h: 256, crop: [50, 50], hero: [912, 28, 176, 228], layers: [   // (him 0.71 → 0.85 across, clear of the gem; the left 45 % dark for the name)
    { t: 'snap', part: 'light', snap: SNAP, plate: 'cheese-flash', box: [691, -8, 453, 283], at: [998, 118], a: 1, from: 0.85, hole: { r: 92, skirt: [1.1, 2.3, 150] } },
    { t: 'snap', part: 'over', snap: SNAP, at: [998, 118], lift: { r: 520, a: 0.24 },
      spark: { at: [998, 118], n: [8, 12], reach: [120, 230], r0: 50, life: 1.05, size: [16, 26], fade: 24, no: [[0, -60, 600, 380]] } },
    { t: 'glints', pts: [[952, 80, 18], [744, 108, 14], [1140, 160, 14]], period: 5.6, step: 0.7, dur: 0.8, rgb: '255,246,214' },
  ] } },
});
