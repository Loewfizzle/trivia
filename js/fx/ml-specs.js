// THE LEGENDS PASS (Dec 10 — docs/harbor/passes/legends.md; the owner's inbox Dec 8 10:05 – 10:21 pm) — NO QUARTER + THE REAPER, the two
// LEGENDARY cards on Grok's art, as DATA (PURE — no imports): js/fx/ml-cards.js draws them, vault/hero.js + vault/layout.js read the hero boxes,
// tests/legends.test.mjs the timing. Built in JAYWALK's / FREEFALL's format (js/fx/jw-specs.js · ff-specs.js): each card's art =
// assets/vault/ml/<art>.webp, 1280 × 720 (Grok's masters — scripts/build-military-cards.mjs; RAW ART OFF GIT: the masters stay in
// <NS_ART_SRC>\military-cards\). `strip` / `full` = the CSS crop (background-position % + a zoom — THE SLIM-CARD LONG-NAME STANDARD: the strip's
// hero ≈ 0.78 across, the left its black ground for a 12-letter name; the full card's art set right by its WIDTH — crop[3] 'w'), the SAME numbers
// as css/vault.css .vl-s-ml-* / .vl-fcm-ml-*. Every position in ART px, measured on the real pixels (Grok's notes.txt + the build's own fits).
//   hero     [x, y, w, h] — the strip's MAIN FEATURE (THE HERO-SPOT RULE — vault/hero.js)
//   heroFull [x, y, w, h] — the full card's (THE PLATE PLACEMENT RULE keeps the plate off it — vault/layout.js)
//   eyes     [[x, y], [x, y]] — the two sockets' glow centres (Grok's eye plates are fitted to them)
// THE FX PLATES (light with alpha, cropped to their light + halved by the build): `PLATES[n]` = the crop box in the plate's ORIGINAL px (1280 ×
// 720) — the drawn image is half that.
export const ML_AW = 1280, ML_AH = 720;
/** the art → slot mapping, exactly the CSS `background: … px% py% / Z% auto` (strip — × the cover scale) or `Z% auto` by the width ('w' — the
 *  full card) of a 1280 × 720 picture: { k, ox, oy } (jw-specs.js#jwMap's twin) */
export function mlMap(w, h, crop) {
  const k = crop[3] === 'w' ? (w / ML_AW) * crop[2] : Math.max(w / ML_AW, h / ML_AH) * (crop[2] || 1);
  return { k, ox: (w - ML_AW * k) * (crop[0] / 100), oy: (h - ML_AH * k) * (crop[1] / 100) };
}
/** the FX plates' crop boxes (original plate px — measured: every pixel brighter than 8 inside; tests/legends.test.mjs checks each WebP = half its box) */
export const PLATES = Object.freeze({
  'nq-smoke': [419, 2, 861, 718],      // NO QUARTER's billow: rising from the lower right, its crown at the top edge
  'nq-mist': [0, 433, 1280, 287],      // NO QUARTER's ground mist: a band across the foot (creeping sideways)
  'nq-eyes': [752, 260, 272, 86],      // the two sockets' glow (Grok's oval "eyes", recoloured MOLTEN by the build — the master's own ember)
  'rp-smoke': [475, 0, 805, 720],      // THE REAPER's wisps: rising off the robe, the whole right side
  'rp-fog': [0, 350, 1280, 370],       // THE REAPER's ground fog: rolling clouds across the foot
  'rp-eyes': [744, 122, 360, 290],     // the two red points + their halo
});
export const ML_SPECS = Object.freeze({
  // NO QUARTER · legendary — the cracked skull in toxic green smoke: its centre (883, 317), the skull x 710 … 1060, y 45 … 590; the eye sockets
  // at (813, 309) + (960, 309) (Grok's plate, measured). The left: black (#000).
  'card-noquarter': { art: 'noquarter', strip: [100, 44, 0.7], full: [100, 50, 0.92, 'w'], ground: '#000000',
    hero: [760, 200, 250, 230],          // the brows, the sockets, the nose (the strip's band — the eyes in its middle)
    heroFull: [700, 40, 380, 560],       // the whole skull
    eyes: [[813, 309], [960, 309]],
    eyeR: 46,                            // a socket's glow radius (art px)
    rgb: '120,255,90', rgb2: '200,255,120',   // the smoke's acid green · its lit core
    ember: '255,120,30' },               // the eyes' molten glow
  // THE REAPER · legendary — waist-up under the icy moon: the eyes (896, 257) + (946, 256), the hood x 800 … 1030, y 120 … 420; the moon's
  // centre (927, 177), r ≈ 240. The left: black (#000).
  'card-reaper': { art: 'reaper', strip: [100, 35, 0.7], full: [100, 50, 0.92, 'w'], ground: '#000000',
    hero: [820, 170, 200, 190],          // the hood's dark face + the two red eyes
    heroFull: [690, 40, 520, 640],       // the moon, the hood, the scythe's blade, the robe
    eyes: [[896, 257], [946, 256]],
    eyeR: 22,
    rgb: '150,180,225', rgb2: '215,230,255',  // the moonlit blue-grey smoke · its lit core
    ember: '255,40,30' },                // the eyes' red
});

// ---- THE EYES' timing (PURE — the effect + the tests read the same curves): an intensity 0 … 1 (the plate's alpha is ~0.8 at the peak)
export const NQ_PULSE = 3.4, NQ_FLARE_EVERY = 5.6, RP_LOOP = 4.2;
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fr = v => v - Math.floor(v);
/** a quick bump: up over `up` s from `at`, back down over `down` s */
const bump = (ph, at, up, down) => (ph < at ? 0 : ph < at + up ? sm(at, at + up, ph) : 1 - sm(at + up, at + up + down, ph));
/** NO QUARTER: a SLOW PULSE (the embers breathing) + a QUICK FLARE every NQ_FLARE_EVERY s → { i (0 … 1), flare (0 … 1) } */
export function nqEyesAt(t, still) {
  if (still) return { i: 0.72, flare: 0.25 };
  const pulse = 0.5 + 0.5 * Math.sin((t / NQ_PULSE) * Math.PI * 2);
  const flare = bump(fr(t / NQ_FLARE_EVERY) * NQ_FLARE_EVERY, 3.6, 0.16, 0.7);
  return { i: Math.min(1, 0.4 + 0.26 * pulse + 0.4 * flare), flare };
}
/** THE REAPER: A HEARTBEAT — two thumps (lub-dub) at the loop's start — then a BIGGER FLARE at its end, every RP_LOOP s → { i, flare } */
export function rpEyesAt(t, still) {
  if (still) return { i: 0.7, flare: 0.2 };
  const ph = fr(t / RP_LOOP) * RP_LOOP;
  const beat = Math.max(bump(ph, 0.0, 0.09, 0.26), 0.8 * bump(ph, 0.34, 0.09, 0.3));
  const flare = bump(ph, 2.85, 0.32, 0.85);
  return { i: Math.min(1, 0.34 + 0.36 * beat + 0.62 * flare), flare };
}
