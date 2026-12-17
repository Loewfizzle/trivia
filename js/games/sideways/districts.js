// SIDEWAYS — THE DISTRICTS (Dec 16 — docs/sideways.md "THE DISTRICTS"; the owner's brief: docs/games/plan.md "SIDEWAYS — THE DISTRICTS").
// LOOK ONLY + PURE: no DOM, no three.js, no clock — WHICH district a stage is, its name, the end card's REACHED line, the share's words,
// THE TUNNEL CITY's colours a stage, THE STORM's lightning. The engine, the judge, the replay + the hash never read this file (a unit
// test holds the rule files apart); a stage here = the DRAWN record's (GEAR UPs behind the car + the lab's `from`), or the judge's row `g`.
//   THE FAIRNESS RULE: the road, the cars, the barrier + the lane markings keep their colours + readability in EVERY district — only the
//   sky, skyline, fog, roadside + the light play change.

/** five stages a district (~10 corners a stage): DOWNTOWN 1–5 · THE DOCKS 6–10 · THE DESERT HIGHWAY 11–15 · THE STORM 16–20 · THE TUNNEL
 *  CITY 21+ (THE FINAL DISTRICT: no loop back). `from` = its first stage, counted from 0 · `short` = the bragging line's word */
export const DISTRICTS = Object.freeze([
  Object.freeze({ id: 'downtown', name: 'DOWNTOWN', short: 'DOWNTOWN', from: 0 }),
  Object.freeze({ id: 'docks', name: 'THE DOCKS', short: 'THE DOCKS', from: 5 }),
  Object.freeze({ id: 'desert', name: 'THE DESERT HIGHWAY', short: 'THE DESERT', from: 10 }),
  Object.freeze({ id: 'storm', name: 'THE STORM', short: 'THE STORM', from: 15 }),
  Object.freeze({ id: 'tunnel', name: 'THE TUNNEL CITY', short: 'THE TUNNEL CITY', from: 20 }),
]);
export const DOWNTOWN = 0, DOCKS = 1, DESERT = 2, STORM = 3, TUNNEL = 4, PER_DISTRICT = 5;
const whole = n => { const v = Math.floor(Number(n)); return v > 0 ? v : 0; };
/** the district of a stage (0 = the first stage) → 0 … 4 */
export const districtOf = stage => { const d = Math.floor(whole(stage) / PER_DISTRICT); return d > TUNNEL ? TUNNEL : d; };
/** the lab switch `?district=docks|desert|storm|tunnel` → the stage a run starts in (−1: not a district's word; downtown = 0) */
export const districtFrom = word => { const d = DISTRICTS.find(x => x.id === word); return d ? d.from : -1; };
/** the stage a GEAR UP entered is a district's FIRST (THE MOMENT: its name on the bridge) → the district, or 0 (none: DOWNTOWN is never announced) */
export const enters = stage => { const s = whole(stage), d = districtOf(s); return d > 0 && DISTRICTS[d].from === s ? d : 0; };
/** BRAGGING — the end card's ONE line: "REACHED THE DESERT" (the furthest district; DOWNTOWN = '' — everyone starts there) */
export const reachedLine = stage => { const d = districtOf(stage); return d > 0 ? `REACHED ${DISTRICTS[d].short}` : ''; };
/** … and the share card's words for it — folded into THE ONE STAT LINE ("12 PERFECTS · THE DESERT"), '' in DOWNTOWN */
export const reachedShort = stage => { const d = districtOf(stage); return d > 0 ? DISTRICTS[d].short : ''; };
/** the share's ONE stat line: its parts joined — the run's own stat first, the district, NEW BEST last (card.js shrinks it to fit: never a second line) */
export const statLine = (stat, stage, isNew = false) => [stat, reachedShort(stage), isNew ? 'NEW BEST' : ''].filter(Boolean).join(' · ');

// ---- THE TUNNEL CITY's light: a colour pair a stage past 21 (its strips + rings; the walls take the first) — never the same twice running.
// NIGHT = neon · DAY = white-gold tunnel lights, their accent the stage's (soft).
export const TUNNEL_LIGHTS = Object.freeze([
  Object.freeze({ a: 0x2fe9ff, b: 0xff3fc0 }),   // cyan · pink
  Object.freeze({ a: 0xa64dff, b: 0x2fe9ff }),   // violet · cyan
  Object.freeze({ a: 0xff8a1f, b: 0xff2f8e }),   // orange · hot pink
  Object.freeze({ a: 0xb6ff2e, b: 0x19e6c2 }),   // lime · teal
  Object.freeze({ a: 0xff2a4f, b: 0xffc928 }),   // crimson · gold
  Object.freeze({ a: 0x2f7bff, b: 0xf4fbff }),   // electric blue · ice
]);
export const TUNNEL_DAY = Object.freeze({ a: 0xfff1cf, b: 0xffd27a });
/** the tunnel's pair at a stage (the stages past its first step through the list) */
export const tunnelLight = stage => TUNNEL_LIGHTS[(whole(stage) - DISTRICTS[TUNNEL].from + TUNNEL_LIGHTS.length * 64) % TUNNEL_LIGHTS.length];

/** THE STATE the view keeps a frame (district-view.js writes it; the stage + the sounds read it — ONE Float64Array): the district now · the
 *  rain 0 … 1 · thunders so far · the last one's strength · its place across (−1 … 1) · inside the tunnel 0 … 1 · the lightning's light now ·
 *  district skies still on their way to the GPU */
export const DST = Object.freeze({ d: 0, rain: 1, thunders: 2, thK: 3, thPan: 4, inside: 5, flash: 6, loading: 7, n: 8 });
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
