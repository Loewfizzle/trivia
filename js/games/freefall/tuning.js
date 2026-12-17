// FREEFALL — THE TUNING + THE RULE-SET TABLE (F1 — … tuning.js#1

// THE FIXED STEP: the rules count TICKS, never milliseconds — … tuning.js#2
export const TICK_HZ = 60;
export const TICK_MS = 1000 / TICK_HZ;

// ---- THE TOWER's SHAPE (the same for every rule set: the … tuning.js#3
export const TURN = 4096;
/** a floor = a ring of 12 slices round the pillar */
export const SLICES = 12;
/** the ball sits at a FIXED angle — the front */
export const BALL = 0;
/** a slice's kind */
export const SAFE = 0, GAP = 1, RED = 2;

// a curve by floor: knots [floor, value], straight lines … tuning.js#4
export function rampOf(K, x) {
  if (x <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) {
    if (x <= K[i][0]) {
      const a = K[i - 1], b = K[i];
      return a[1] + Math.floor((b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]));
    }
  }
  return K[K.length - 1][1];
}

const freezeKnots = K => Object.freeze(K.map(k => Object.freeze(k.slice())));
/** the rows made by makeRuleSet (THE TABLE's own + a sim's what-if row) — createRun plays on nothing else */
const ROWS = new WeakSet();
/** is this a rule-set row (made by makeRuleSet)? */
export const isRuleRow = r => r !== null && typeof r === 'object' && ROWS.has(r);
/**
 * a rule-set ROW from its numbers (frozen, its derived numbers worked out). THE TABLE below is made of these; the SIMS make a what-if row
 * to try a number (scripts/freefall-sim.mjs) — a run can be played on one, but THE JUDGE only ever takes a row's ID that THE TABLE holds.
 */
export const makeRuleSet = r => {
  // (derived — never tuned by … tuning.js#5
  const reach = (r.fall > r.human.react ? r.fall - r.human.react : 0) * r.human.spin;
  // THE HOP: the longest run of red slices a human-paced spin … tuning.js#6
  const sliceMax = Math.floor((TURN + SLICES - 1) / SLICES);
  const hop = Math.floor(((r.bounce > r.human.react ? r.bounce - r.human.react : 0) * r.human.spin) / sliceMax) - 1;
  const row = Object.freeze({
    ...r,
    dark: Object.freeze({ ...r.dark }),
    human: Object.freeze({ ...r.human }),
    gen: Object.freeze({ ...r.gen, gaps: freezeKnots(r.gen.gaps), wide: freezeKnots(r.gen.wide), red: freezeKnots(r.gen.red), hug: freezeKnots(r.gen.hug), lap: Object.freeze({ ...r.gen.lap }), move: r.gen.move ? Object.freeze({ ...r.gen.move }) : null, blind: Object.freeze([...(r.gen.blind || [])]), deep: r.gen.deep ? Object.freeze({ ...r.gen.deep, ring: Object.freeze([...r.gen.deep.ring]) }) : null }),
    modes: Object.freeze(Object.fromEntries(Object.entries(r.modes).map(([k, v]) => [k, Object.freeze({ ...v })]))),
    ...(r.od ? { od: Object.freeze({ ...r.od }) } : {}), ...(r.crumble ? { crumble: Object.freeze({ ...r.crumble }) } : {}),
    reach, hop: hop < 1 ? 1 : hop,
  });
  ROWS.add(row);
  return row;
};

// THE TABLE. A row: … tuning.js#wrap (docs/freefall.md)
// THE CLASSIC ROW (F1 … THE WRAP): every run recorded before FREEFALL ENDLESS (Dec 1) replays on it, unchanged for ever
const CLASSIC_ROW = {
    id: 'classic',
    maxSpin: 171,
    first: 18, bounce: 36, fall: 18,
    blaze: 3,
    shatterSafe: true,
    // (F3 — THE LIGHTS GO OUT = JAYWALK-STYLE PRESSURE, the owner … tuning.js#7
    dark: { grace: 3 * TICK_HZ, pace: 120, lead: 3, paceDeep: 160, easeFrom: 100, easeTo: 160 },
    human: { react: 12, spin: 68 },
    gen: {
      gaps: [[0, 512], [80, 448], [120, 384], [160, 300], [200, 256]],
      wide: [[0, 256], [40, 256], [80, 192], [120, 128], [160, 48], [200, 0]],
      red: [[10, 384], [40, 768], [80, 960], [120, 1152], [160, 1408], [200, 1664]],
      hug: [[40, 56], [80, 88], [120, 128], [160, 200], [200, 240]],
      redFrom: 10, hugFrom: 40, belowUntil: 120, windowRamp: 40,
      // (F5B — THE BLIND FLOORS, the owner: the floors the skylight … tuning.js#8
      blind: [40, 120, 201],   // (FIX C — N6: floor 201 is landed on in THE BOTTOM's impact — ring, dust, the camera's kick — never red under the ball there)
      redMax: 8, safeMin: 3, gapSlicesMax: 6,
      lap: { from: 200, every: 40, red: 128, hug: 8 },
      move: { from: 202, pace: 45, max: 4, chance: 154, lap: 51, two: 3 },
    },
    modes: {
      solo: { finish: null, capTicks: 30 * 60 * TICK_HZ, holds: 3 },
      match: { finish: 200, capTicks: 3 * 60 * TICK_HZ, holds: 0 },
      daily: { finish: 200, capTicks: 3 * 60 * TICK_HZ, holds: 3, roomHolds: 3 },   // (DAILY A: + THE ROOM WINS' free ones — legs.js)
    },
};
// FREEFALL ENDLESS (Dec 1) = THE DEEP ROW: every mode endless, THE CEILING, the trench ramp … tuning.js#endless (docs/freefall.md)
export const CEILING_TICKS = 30 * 60 * TICK_HZ;
const DEEP_ROW = {
  ...CLASSIC_ROW,
  id: 'deep',
  gen: { ...CLASSIC_ROW.gen, deep: { from: 360, every: 40, ring: [32, 16], pace: 1, paceMin: 30, far: 128, farMax: 1536 } },
  modes: {
    solo: { finish: null, capTicks: CEILING_TICKS, holds: 3 },
    match: { finish: null, capTicks: CEILING_TICKS, holds: 0 },
    daily: { finish: null, capTicks: CEILING_TICKS, holds: 3, roomHolds: 3 },
  },
};
// MAGMA A (Dec 17 — docs/freefall.md "MAGMA A"; the owner: docs/games/plan.md "FREEFALL — MAGMA A") = THE DEEP ROW + two rules:
//   OVERDRIVE (`od`): `at` floors in a row WITHOUT A BOUNCE (a shatter counts) → the run FREEZES `freeze` ticks (no move counts, the
//     darkness waits), then the ball SLAMS through `floors` floors — one every `step` ticks — and lands one `step` later on a floor that is
//     NEVER RED under the ball (THE SLAM's floor reads no red at all — floor 201's blind rule). The count starts again after it.
//   CRUMBLING (`crumble`): every floor PAST `from` gives way on its `hits`-th bounce — the ball drops BLIND (red below = out).
const MAGMA_ROW = {
  ...DEEP_ROW,
  id: 'magma',
  od: { at: 10, freeze: TICK_HZ, step: 10, floors: 5 },
  crumble: { from: 250, hits: 2 },
};
// MAGMA B (Dec 17 — docs/freefall.md "MAGMA B"; the owner: docs/games/plan.md "FREEFALL — MAGMA B") = THE MAGMA ROW with THE 3-BOUNCE
//   CRUMBLE: past `from` a floor cracks on its 1st bounce, cracks MORE on its 2nd and gives way on its 3rd (the blind drop stays). A NEW row —
//   never a change to 'magma' in place: every MAGMA A run replays exactly as it was played.
const MAGMA2_ROW = {
  ...MAGMA_ROW,
  id: 'magma2',
  crumble: { from: 250, hits: 3 },
};
export const RULE_SETS = Object.freeze({
  classic: makeRuleSet(CLASSIC_ROW),
  deep: makeRuleSet(DEEP_ROW),
  magma: makeRuleSet(MAGMA_ROW),
  magma2: makeRuleSet(MAGMA2_ROW),
});
/** OVERDRIVE's whole window on row `R`: the freeze + the slam (its floors + the last drop onto the floor below) — 0 on a row without it */
export const odTicks = R => (R.od ? R.od.freeze + R.od.step * (R.od.floors + 1) : 0);
/** THE DEEP LAP of floor `i` on row `R` (0 = above `gen.deep.from`, or a row without the ramp — classic) */
export const deepLapOf = (R, i) => { const D = R.gen.deep; return D && i > D.from ? Math.floor((i - D.from - 1) / D.every) + 1 : 0; };
/** MOVING RED's PACE on floor `i` (ticks a slice): the row's `move.pace` — a tick faster each deep lap down to `paceMin` (ENDLESS). PURE. */
export function movePaceAt(R, i) {
  const P = R.gen.move.pace, k = deepLapOf(R, i);
  if (!k) return P;
  const p = P - k * R.gen.deep.pace;
  return p < R.gen.deep.paceMin ? R.gen.deep.paceMin : p;
}
/**
 * THE DARKNESS's PACE AT A DEPTH (F3B — THE DARKNESS EASES WITH DEPTH): the ticks to its next floor down, by the floor the BALL is on when
 * the step is set — `pace` down to `easeFrom`, a straight line to `paceDeep` at `easeTo`, `paceDeep` below. PURE, integers only (the phone's
 * run and the judge's replay read the same number); a row that names no ease keeps `pace` at every depth.
 */
export function darkPaceAt(R, floor) {
  const D = R.dark;
  if (D.paceDeep == null || !(D.easeTo > D.easeFrom) || floor <= D.easeFrom) return D.pace;   // (a row with no ramp of its own — or half of one — keeps its one pace: never a NaN)
  if (floor >= D.easeTo) return D.paceDeep;
  return D.pace + Math.floor((D.paceDeep - D.pace) * (floor - D.easeFrom) / (D.easeTo - D.easeFrom));
}
/** the rule set every NEW run is played on (FREEFALL ENDLESS, Dec 1: 'deep' · MAGMA A, Dec 17: 'magma' · MAGMA B, Dec 17: 'magma2' — the
 *  phone writes it in its proof node's `rs`; THE DAILY waits for its own cutover — legs.js#MAGMA_DAILY_AT) */
export const RULES_DEFAULT = 'magma2';
/** the rule set a log / a proof node / a daily try that NAMES NONE is judged on — everything recorded before ENDLESS: 'classic', for ever */
export const RULES_LEGACY = 'classic';
/** a rule set's id is short + plain (F4's proof node `rs` — the rules will allow nothing else) */
export const RULES_ID_MAX = 16;
/** an id → its row, or null (an unknown id · anything that is not a plain id: never 'constructor' / '__proto__') */
export const ruleSet = id => (typeof id === 'string' && id.length <= RULES_ID_MAX && /^[a-z0-9-]+$/.test(id) && Object.prototype.hasOwnProperty.call(RULE_SETS, id) ? RULE_SETS[id] : null);

// ---- THE DEFAULT ROW BY NAME (for the views, the sims + the … tuning.js#9 — ENDLESS: the row NEW runs play ('deep'); the classic row's numbers are its own: RULE_SETS.classic)
const C = RULE_SETS[RULES_DEFAULT];
export const MAX_SPIN = C.maxSpin;
export const FIRST = C.first;
export const BOUNCE = C.bounce;
export const FALL = C.fall;
export const BLAZE = C.blaze;
/** F2 — THE LANDING RIGHT AFTER A SHATTER is never an out (red there = a bounce) */
export const SHATTER_SAFE = C.shatterSafe;
/** F2 — MOVING RED (THE TRENCH): { from, pace, max, chance, lap } */
export const MOVE = C.gen.move;
export const DARK = C.dark;
export const HUMAN = C.human;
export const GEN = C.gen;
export const REACH = C.reach;
export const HOP = C.hop;
// THE MODES: `finish` = the floor that ends the run as MADE … tuning.js#10
export const MODES = C.modes;
export const MODE_IDS = Object.freeze(Object.keys(MODES));

// ---- THE AREAS (by floor — pure, for the views; … tuning.js#11
export const AREAS = Object.freeze([
  Object.freeze({ id: 'rooftop', from: 0, name: 'THE ROOFTOP' }),
  Object.freeze({ id: 'offices', from: 40, name: 'THE OFFICES' }),
  Object.freeze({ id: 'speakeasy', from: 80, name: 'THE SPEAKEASY' }),
  Object.freeze({ id: 'harbor', from: 120, name: 'UNDER THE HARBOR' }),
  Object.freeze({ id: 'deep', from: 160, name: 'THE DEEP' }),
  Object.freeze({ id: 'bottom', from: 200, name: 'THE BOTTOM' }),
  Object.freeze({ id: 'trench', from: 201, name: 'THE TRENCH' }),
]);

// ---- THE FEATS (from the replay only — F3's cards)
/** SPLASHDOWN: the ball reached floor 120 (UNDER THE HARBOR) */
export const HARBOR_FLOOR = 120;
/** ROCK BOTTOM: the ball reached floor 200 (THE BOTTOM) */
export const BOTTOM_FLOOR = 200;
/** TERMINAL VELOCITY: this many floors in a row without a bounce (gaps + shatters) */
export const TERMINAL_RUN = 15;

// ---- THE INPUT LOG's BOUNDS
export const SEED_MAX = 64;
// a run's whole log at most: ONE entry a tick (the ticks … tuning.js#12
//  (ENDLESS: over EVERY row's modes — an old classic run unpacks as it always did; the deep row's longest = THE CEILING)
const ALL_MODES = Object.values(RULE_SETS).flatMap(r => Object.values(r.modes));
export const MAX_LOG = ALL_MODES.reduce((m, v) => (v.capTicks > m ? v.capTicks : m), 0);
/** F2 — THE HOLD: the most holds any mode allows (the log's bound: its entries + this many holds) */
export const HOLDS_MAX = ALL_MODES.reduce((m, v) => ((v.holds || 0) > m ? v.holds : m), 0);
// the longest a packed entry is: '.' + a gap (≤ 4 base-36 … tuning.js#13
export const ENTRY_CHARS_MAX = 9;
