// SIDEWAYS — THE WEATHER ZONES (Dec 17 — docs/sideways.md "THE WEATHER ZONES": THE DISTRICTS, Dec 16, redone as WEATHER; in code a zone
// is still a "district" — the switch is `?district=`). LOOK ONLY + PURE: no DOM, no three.js, no clock — WHICH zone a stage is, its
// name, the REACHED line, the share's words, THE TUNNEL CITY's colours, THE STORM's lightning. The engine, the judge, the replay + the
// hash never read this file (a unit test holds the rule files apart); a stage here = the DRAWN record's, or the judge's row `g`.
//   THE FAIRNESS RULE: the road, the cars, the barrier + the lane markings keep their colours + readability in EVERY zone — and FOG +
//   SNOW NEVER HIDE TRAFFIC.

/** THE ZONES (U1, Dec 27 — SOONER), as the player counts stages: CLEAR 1–2 (DOWNTOWN as ever) · NEON FOG 3–4 · SNOW 5–7 · THE STORM 8–12 ·
 *  THE TUNNEL CITY 13+ (U10, Dec 29: corner 120) (THE FINAL ZONE: no loop back). ONE table: every other file reads it (never a stage number of its own). `id` = the switch's word · `name` = THE MOMENT's (big, on the bridge) · `short` = the bragging
 *  line's words ("REACHED THE SNOW") · `from` = its first stage, counted from 0 */
export const DISTRICTS = Object.freeze([
  Object.freeze({ id: 'clear', name: 'DOWNTOWN', short: 'DOWNTOWN', from: 0 }),
  Object.freeze({ id: 'fog', name: 'NEON FOG', short: 'THE NEON FOG', from: 2 }),
  Object.freeze({ id: 'snow', name: 'SNOW', short: 'THE SNOW', from: 4 }),
  Object.freeze({ id: 'storm', name: 'THE STORM', short: 'THE STORM', from: 7 }),
  Object.freeze({ id: 'tunnel', name: 'THE TUNNEL CITY', short: 'THE TUNNEL CITY', from: 12 }),
]);
export const CLEAR = 0, FOG = 1, SNOW = 2, STORM = 3, TUNNEL = 4, TUNNEL_FROM = DISTRICTS[4].from;
/** THE DISTRICTS' words (Dec 16) still open their bands: every link the owner was given keeps working */
export const ALIASES = Object.freeze({ downtown: 'clear', docks: 'fog', desert: 'snow' });
const whole = n => { const v = Math.floor(Number(n)); return v > 0 ? v : 0; };
/** the zone of a stage (0 = the first stage) → 0 … 4 */
export const districtOf = stage => { const s = whole(stage); let d = TUNNEL; while (d > 0 && s < DISTRICTS[d].from) d--; return d; };
/** the lab switch `?district=clear|fog|snow|storm|tunnel` (+ the old words) → the stage a run starts in (−1: not a zone's word; clear = 0) */
export const districtFrom = word => { const w = typeof word === 'string' && Object.prototype.hasOwnProperty.call(ALIASES, word) ? ALIASES[word] : word, d = DISTRICTS.find(x => x.id === w); return d ? d.from : -1; };
/** the stage a GEAR UP entered is a zone's FIRST (THE MOMENT: its name on the bridge) → the zone, or 0 (none: CLEAR is never announced) */
export const enters = stage => { const s = whole(stage), d = districtOf(s); return d > 0 && DISTRICTS[d].from === s ? d : 0; };
/** BRAGGING — the end card's ONE line: "REACHED THE SNOW" (the furthest zone; CLEAR = '' — everyone starts there) */
export const reachedLine = stage => { const d = districtOf(stage); return d > 0 ? `REACHED ${DISTRICTS[d].short}` : ''; };
/** … and the share card's words for it — folded into THE ONE STAT LINE ("12 PERFECTS · THE SNOW"), '' in CLEAR */
export const reachedShort = stage => { const d = districtOf(stage); return d > 0 ? DISTRICTS[d].short : ''; };
/** the share's ONE stat line: its parts joined — the run's own stat first, the zone, NEW BEST last (card.js shrinks it to fit: never a second line) */
export const statLine = (stat, stage, isNew = false) => [stat, reachedShort(stage), isNew ? 'NEW BEST' : ''].filter(Boolean).join(' · ');

// ---- THE ROAD CORNER a zone begins at (look only): the rules lay a fixed number of corners a
// stage (tuning.js#STAGES — the unit test sums them), so a run that finished every ROAD corner before a zone has reached it (a score = road corners + gems: never the measure of a zone).
export const ZONE_CORNERS = Object.freeze([0, 16, 34, 64, 119]);
/** the zone a run of `road` ROAD corners reached → 0 … 4 */
export const zoneOfCorners = road => { const n = whole(road); let z = 0; while (z < TUNNEL && n >= ZONE_CORNERS[z + 1]) z++; return z; };

// ---- THE TUNNEL CITY's light (U10): the rings, the roof edges, the streets' glow wear one of these pairs, a new one at every GEAR UP, by day as by night (world.js#cityPairAt says which)
export const TUNNEL_LIGHTS = Object.freeze([
  Object.freeze({ a: 0x2fe9ff, b: 0xff3fc0 }),   // cyan · pink
  Object.freeze({ a: 0xa64dff, b: 0x2fe9ff }),   // violet · cyan
  Object.freeze({ a: 0xff8a1f, b: 0xff2f8e }),   // orange · hot pink
  Object.freeze({ a: 0xb6ff2e, b: 0x19e6c2 }),   // lime · teal
  Object.freeze({ a: 0xff2a4f, b: 0xffc928 }),   // crimson · gold
  Object.freeze({ a: 0x2f7bff, b: 0xf4fbff }),   // electric blue · ice
]);
/** … the streets' own of the two (0 | 1): the first — but very dark orange is brown and very dark lime is olive: there the second */
export const CITY_STREET = Object.freeze([0, 0, 1, 1, 0, 0]);
/** THE MOUTH's clock (s after the car crosses it): the sides black within `in` · dark until `dark` · then the city switches on from near to far within `on`, `reach` m of it.
 *  Reduced motion: the dark comes + goes softly, all at once (`soft` s) */
export const MOUTH = Object.freeze({ in: 0.06, dark: 0.5, on: 0.4, reach: 210, soft: 0.45, bolt: 1.1 });
/** → [0] how black the sides are, 0 … 1 · [1] how far the lights are on, m · [2] how bright they are, 0 … 1 */
export function mouthAt(u, reduced, out) {
  if (u < 0) { out[0] = 0; out[1] = 0; out[2] = 0; return; }
  const M = MOUTH, up = reduced ? M.dark * 0.8 : M.in, v = u - M.dark;
  if (v < 0) { out[0] = ease(u / up); out[1] = 0; out[2] = 0; } else { out[0] = reduced ? 1 - ease(v / M.soft) : 0; out[1] = reduced || v >= M.on ? 1e6 : M.reach * v / M.on; out[2] = reduced ? ease(v / M.soft) : 1; }
}
/** NUCLEAR in the city: s after the ignition, behind its dark beat, the lights surge from the car outward (`v` m/s) and calm down again; the living sky's own 2 s. Reduced motion: one soft rise, everywhere */
export const SURGE = Object.freeze({ from: 0.4, rise: 0.22, hold: 2, end: 2.7, v: 190, k: 1.15, soft: 0.45 });
export const surgeAt = (u, reduced) => { const r = reduced ? 0.8 : SURGE.rise; return u <= SURGE.from || u >= SURGE.end ? 0 : (reduced ? SURGE.soft : SURGE.k) * ease((u - SURGE.from) / r) * (1 - ease((u - SURGE.hold) / (SURGE.end - SURGE.hold))); };

/** THE STATE the view keeps a frame (district-view.js writes it; the stage + the sounds read it — ONE Float64Array): the zone now · the
 *  rain 0 … 1 (it STOPS DEAD at the portal: 0 the moment the car is under it) · thunders so far · the last one's strength · its place across
 *  (−1 … 1) · inside the tunnel 0 … 1 · the lightning's light now · the fog's level · the snow's · THE MOUTH (U10): how often the car has crossed it this run (0 → 1 at the very tick: the voice's cue) */
export const DST = Object.freeze({ d: 0, rain: 1, thunders: 2, thK: 3, thPan: 4, inside: 5, flash: 6, fog: 7, snow: 8, mouth: 9, n: 10 });
/** a beat of the game's own driving songs, seconds (measured off the files: night-drive 100 BPM · day-drive 81.7 BPM) — the tunnel's strips breathe on it */
export const BEATS = Object.freeze({ night: 0.6, day: 0.7346 });

// ---- EVERY PULSE SLOW + SMOOTH (NO STROBING — the owner): the numbers the view's pulses are held to (the unit test reads them)
/** the slowest allowed rise of any district light, 0 → full (s) · the tunnel's strips: how deep they breathe (a share of their light) ·
 *  their beat when no song says one (a second) · the rings: one every … metres */
export const CALM = Object.freeze({ rise: 0.15, breathe: 0.22, beat: 0.52, ring: 48 });
/** the strips' breath at beat phase `p` (0 … 1 a beat): a raised cosine — never a step */
export const breathe = p => 1 - CALM.breathe * (0.5 - 0.5 * Math.cos(2 * Math.PI * (p - Math.floor(p))));

// ---- THE STORM's LIGHTNING: a SLOW flash, at most one every `every` seconds — f(the picture's clock, the run's seed): a bolt's light swells
// over `rise`, sags, swells once more (softer), then dies over `fall` — never a strobe. Its thunder comes `thunder` s after the swell's top.
export const BOLT = Object.freeze({ every: 9, rise: 0.22, again: 0.55, fall: 1.5, thunder: Object.freeze([0.7, 1.9]) });
const hash = (a, b) => { let h = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul((b | 0) + 0x7f4a7c15, 0x85ebca6b)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; return (h >>> 0) / 4294967296; };
/** the bolt of the window the clock `t` (s) is in → into `out`: [0] its start (s) · [1] where across the sky (0 … 1) · [2] its thunder's delay (s)
 *  · [3] how strong (0.6 … 1). One bolt a window of `every` s, starting in its first 55 % — two bolts are never closer than 0.45 × every */
export function boltAt(t, seed, out) {
  const w = Math.floor((t < 0 ? 0 : t) / BOLT.every);
  out[0] = (w + 0.08 + 0.47 * hash(seed, w * 3 + 1)) * BOLT.every; out[1] = 0.12 + 0.76 * hash(seed, w * 3 + 2);
  out[2] = BOLT.thunder[0] + (BOLT.thunder[1] - BOLT.thunder[0]) * hash(seed, w * 3 + 3); out[3] = 0.6 + 0.4 * hash(seed, w * 3 + 4);
  return out;
}
const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** a bolt's light `dt` seconds after its start → 0 … 1 (smooth everywhere: two eased swells + a long eased fall) */
export function boltLight(dt) {
  if (!(dt > 0)) return 0;
  const a = ease(dt / BOLT.rise) * (1 - 0.55 * ease((dt - BOLT.rise) / (BOLT.again - BOLT.rise)));
  const b = 0.8 * ease((dt - BOLT.again + 0.2) / 0.3) * (1 - ease((dt - BOLT.again - 0.1) / BOLT.fall));
  return dt < BOLT.again + 0.1 ? (a > b ? a : b) : b;
}
