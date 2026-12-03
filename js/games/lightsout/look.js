// LIGHTS OUT P6 — THE LOOK (PURE: no three, no DOM, no clock — docs/lightsout.md "THE WORLD"). What a match LOOKS like is decided here from
// numbers alone, so every phone + a refresh + the unit tests agree: THE SKY (day or night + its variant) rides in the match's SEED, and
// every MOMENT (the walkway, THE CRASH, THE BLACKOUT, the overlord's helipad) is read off the engine's STATE — never off "I saw it happen".
// A VIEW's module: the engine, the lockstep, the net and the replay never import it; nothing here reaches the rules or the hash.
import { EVENTS, CRASH, OVERLORD, TICK_HZ } from './tuning.js';

/** THE LOOK RIDES IN THE SEED (no new database field, no rules change): bit 0 = NIGHT · bit 1 = THE SKY VARIANT. The host's AUTO · DAY ·
 *  NIGHT is resolved ONCE, when it hosts — locked for the match, the same on every phone (the seed is the match's). */
export const skyOf = seed => ({ night: (seed >>> 0) & 1, variant: ((seed >>> 0) >>> 1) & 1 });
/** a host's seed: 32 random bits with the look written into bit 0 (+ the variant into bit 1 when one is asked for — the lab's `?sky=`) */
export const seedFor = (rand32, night, variant = -1) => {
  let s = ((rand32 >>> 0) & ~1) | (night ? 1 : 0);
  if (variant === 0 || variant === 1) s = (s & ~2) | (variant << 1);
  return s >>> 0;
};

const F = Object.freeze;
/**
 * THE SKIES — a colour shift of the two approved skylines (no new art): DAY = NOON or GOLDEN HOUR · NIGHT = DEEP BLUE or PURPLE-PINK.
 * Every colour is linear-light RGB 0 … 1 (the view hands them to its materials as they are).
 *   sky      the skyline picture's grade: `mul` (a tint), `add` (a lift), `sat` (1 = as painted)
 *   sun      the one directional light (the moon by night): colour × `k`, where it comes from (a unit-ish vector, +y up, −z = the far end)
 *   hemi     the sky light: from above · from below · how much
 *   floor    the roof's own tint (the detail texture × this) — chosen so the GREY-GREEN ALIENS read against it in every look
 *   rail     the glowing railings (cyan by night; plain metal by day: `railGlow` 0)
 *   haze     what the far city fades into (the seam between the 3D blocks and the picture)
 *   city     the blocks below: their walls · how bright their windows are lit · the street lamps
 */
export const SKIES = F({
  day: F([
    F({ id: 'noon', name: 'NOON', sky: F({ mul: F([1.0, 1.0, 1.0]), add: F([0.0, 0.0, 0.0]), sat: 1.0 }),
      sun: F({ c: F([1.0, 0.96, 0.88]), k: 2.5, dir: F([-0.45, 0.82, 0.36]) }), hemi: F({ sky: F([0.82, 0.9, 1.0]), ground: F([0.36, 0.34, 0.33]), k: 1.15 }),
      floor: F([0.60, 0.53, 0.44]), lower: F([0.52, 0.47, 0.41]), rail: F([0.62, 0.66, 0.70]), railGlow: 0.0,
      haze: F([0.50, 0.60, 0.72]), city: F({ wall: F([0.36, 0.37, 0.40]), win: 0.0, lamp: 0.0 }), shadow: 0.42, bloom: 0.0 }),
    F({ id: 'golden', name: 'GOLDEN HOUR', sky: F({ mul: F([1.12, 0.90, 0.72]), add: F([0.05, 0.02, 0.0]), sat: 1.08 }),
      sun: F({ c: F([1.0, 0.76, 0.5]), k: 2.7, dir: F([-0.78, 0.46, 0.42]) }), hemi: F({ sky: F([0.92, 0.80, 0.78]), ground: F([0.36, 0.30, 0.30]), k: 0.95 }),
      floor: F([0.62, 0.50, 0.39]), lower: F([0.54, 0.44, 0.36]), rail: F([0.70, 0.64, 0.58]), railGlow: 0.0,
      haze: F([0.62, 0.50, 0.46]), city: F({ wall: F([0.40, 0.34, 0.33]), win: 0.16, lamp: 0.0 }), shadow: 0.5, bloom: 0.0 }),
  ]),
  night: F([
    F({ id: 'blue', name: 'DEEP BLUE', sky: F({ mul: F([0.86, 1.0, 1.22]), add: F([0.0, 0.004, 0.012]), sat: 0.92 }),
      sun: F({ c: F([0.62, 0.74, 1.0]), k: 1.15, dir: F([0.3, 0.86, -0.4]) }), hemi: F({ sky: F([0.34, 0.44, 0.78]), ground: F([0.07, 0.08, 0.14]), k: 1.25 }),
      floor: F([0.19, 0.21, 0.31]), lower: F([0.16, 0.18, 0.27]), rail: F([0.10, 0.86, 1.0]), railGlow: 1.0,
      haze: F([0.012, 0.016, 0.045]), city: F({ wall: F([0.03, 0.035, 0.07]), win: 1.0, lamp: 1.0 }), shadow: 0.5, bloom: 1.0 }),
    F({ id: 'pink', name: 'PURPLE-PINK', sky: F({ mul: F([1.25, 0.84, 1.12]), add: F([0.016, 0.0, 0.016]), sat: 1.12 }),
      sun: F({ c: F([0.95, 0.66, 1.0]), k: 1.1, dir: F([0.3, 0.86, -0.4]) }), hemi: F({ sky: F([0.56, 0.36, 0.76]), ground: F([0.12, 0.06, 0.14]), k: 1.25 }),
      floor: F([0.26, 0.19, 0.31]), lower: F([0.22, 0.16, 0.27]), rail: F([0.10, 0.86, 1.0]), railGlow: 1.0,
      haze: F([0.04, 0.012, 0.05]), city: F({ wall: F([0.06, 0.03, 0.08]), win: 1.0, lamp: 1.0 }), shadow: 0.5, bloom: 1.0 }),
  ]),
});
/** a match's sky from its seed → the row above */
export const skyRow = seed => { const s = skyOf(seed); return SKIES[s.night ? 'night' : 'day'][s.variant]; };

// ---------------------------------------------------------------- THE MOMENTS — each a number read off the state (a refresh redraws them exactly)
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
/** the walkway's lights: how many lamps a side, a lamp every LAMP_GAP ticks after the bridge is down */
export const WALKWAY = F({ slide: 16, lamps: 6, lampGap: 3, lowerUp: 30 });
/**
 * WAVE 4 — THE WALKWAY: 0 = shut (the bridge drawn up, the lower roof out of play: dark, its lamps off) → 1 = down. From `S.gate` (1 =
 * still shut) + `S.walk` (the tick it opened): the slide runs 0.8 s; a refresh mid-slide lands on the same frame of it.
 */
export const walkwayK = S => (S.gate ? 0 : clamp01((S.tick - S.walk) / WALKWAY.slide));
/** how many of the walkway's lamps are on (they switch on one after the other once the bridge is down) */
export const walkwayLamps = S => (S.gate ? 0 : Math.max(0, Math.min(WALKWAY.lamps, Math.floor((S.tick - S.walk - WALKWAY.slide) / WALKWAY.lampGap) + 1)));
/** the lower roof coming into play: 0 = dark / dim → 1 = lit (over 1.5 s from the opening) */
export const lowerK = S => (S.gate ? 0 : clamp01((S.tick - S.walk) / WALKWAY.lowerUp));
/**
 * WAVE 7 — THE CRASH. `flight` 0 … 1 while the corner glows (the scout ship streaks across the skyline into the corner — `S.crash` counts
 * the warning down), −1 when no ship is in the air · `wreck` 1 once it has landed (`S.wreck` = the tick) · `age` = ticks since the hit
 * (the flash + the short shake are its first ticks; −1 = no wreck).
 */
export const crashFlight = S => (S.crash > 0 ? clamp01(1 - S.crash / CRASH.warn) : -1);
export const wreckAge = S => (S.wreck ? S.tick - S.wreck : -1);
export const CRASH_FX = F({ flash: 8, shake: 9 });
/** the hit's flash (1 → 0 over 0.4 s) + the screen shake's strength (1 → 0 over 0.45 s) — 0 on any frame that is not right after the hit */
export const crashFlash = S => { const a = wreckAge(S); return a >= 0 && a < CRASH_FX.flash ? 1 - a / CRASH_FX.flash : 0; };
export const crashShake = S => { const a = wreckAge(S); return a >= 0 && a < CRASH_FX.shake ? 1 - a / CRASH_FX.shake : 0; };
/** WAVE 8 — THE BLACKOUT: the engine's own event (`S.dark`) — the city's power cut by night, the mothership over the sun by day; the flashlights on */
export const darkOn = S => (S.dark ? 1 : 0);
/**
 * WAVE 10 — THE HELIPAD LIGHTS UP for the overlord's landing: from the moment a boss wave has THE OVERLORD still to come (`S.lo`) or
 * alive (`S.boss`) until it falls. 2 = it is LANDING right now (the pad at full blaze) · 1 = lit · 0 = the pad's plain look.
 */
export function padState(S, K_OVERLORD = 3, A_DROP = 0) {
  if (S.over) return 0;
  if (S.boss > 0) { const b = S.boss - 1; return S.aon[b] && S.akd[b] === K_OVERLORD && S.ast[b] === A_DROP ? 2 : 1; }
  return S.lo > 0 ? 1 : 0;
}
/** the overlord's landing, 0 … 1 (for the beam down onto the pad) */
export const landK = (S, b) => clamp01(1 - S.atm[b] / OVERLORD.land);
/**
 * THE FILES (under assets/lightsout/): what a match needs BEFORE ITS FIRST WAVE — the trooper, the first two aliens, the mothership, the
 * burst's sprites, the roof's concrete and THIS look's skyline (never both) — and what loads BEHIND the run (the brute from wave 5, the
 * scout for the crash at 7, the overlord at 10). The first list is the cartridge's `preload` when the game is one (≤ 1.5 MB).
 */
export const SKY_FILES = F({ day: 'world/sky-day.webp', night: 'world/sky-night.webp' });
export const firstFiles = night => ['models/trooper.glb', 'models/walker.glb', 'models/swarmer.glb', 'models/mothership.glb', 'fx/burst.webp', 'lab/roof.webp', night ? SKY_FILES.night : SKY_FILES.day];
export const LATER_FILES = F(['models/brute.glb', 'models/scout.glb', 'models/overlord.glb']);
export { EVENTS, TICK_HZ };
