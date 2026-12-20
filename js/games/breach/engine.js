// BREACH — THE ENGINE (P2 PLAYABLE, P3 THE ENDINGS — docs/breach.md "THE ENGINE"; the owner's rules: docs/games/plan.md "BREACH — P2
// PLAYABLE" + "BREACH — P3 THE ENDINGS + THE SOUND").
// PURE + DETERMINISTIC: integers only, no DOM, no clock of its own — every time is PASSED IN (whole milliseconds on one clock, any
// base). The same seed + the same list of events (taps, leaves, returns, with their times) ALWAYS gives the same run: P4's server will
// judge a run by replaying it with this file, so nothing here reads Math.random, Date, performance or the screen.
//
//   THE CODE     seed -> one code of CONFIG.max symbols (0 … 5, the keys in order: bolt · alien · Bitcoin / skull · Saturn · pyramid).
//                Round r (0-based; LAYER r+1) plays its first CONFIG.start + r symbols. The same symbol may come twice in a row, never 3.
//                THE LENGTH is ONE number: CONFIG.layers (the final layer) — max, the rounds, the taps + the points all derive from it.
//   A ROUND      LINE (the round's status line types onto the glass, its "verified") -> PLAY (the beat, then the code plays; a tap does
//                nothing — but THE GRACE) -> INPUT (the tap clock runs) -> CLEAR (the bar slams full) -> the next round's LINE.
//                A run opens with the BOOT (the screen comes on) before LAYER 01's line.
//   THE GRACE    a tap in the last CONFIG.graceMs of the LAST key's light is HELD: it counts as the first answer, judged at the moment the
//                playback ends (P2's lost tap: a fast player's first tap landed a frame too early and the next one was judged first).
//   THE CLOCK    in INPUT each tap has CONFIG.tapMs (from the end of the playback, then from the last good tap); later = LOCKED OUT.
//                A tap AT the deadline still counts; a millisecond past it does not. The warning starts CONFIG.warnMs in.
//   ONE LIFE     a wrong key = LOCKED OUT. The whole code = GRANTED.
//   ONE RETURN   a leave mid-run (line, play, input or clear) once = AWAY; the return replays THAT round from its line (a leave in CLEAR
//                replays the round that was next). A second leave in the same run = LOCKED OUT.
//   THE SCORE    the correct taps: every cleared round whole + the best attempt at the round it ended in (a replayed round counts once).
//   THE POINTS   10 + 89 × (taps / all taps)^0.6, rounded — computed EXACTLY in integers (no Math.pow: the server must agree to the
//                point); 100 only for the whole code (one short of it = at most 99).

const LAYERS = 15, START = 3;
/** THE ONE CONFIG (the owner's numbers, tuned from his play — the lab's TUNING PANEL overrides a copy, never this) */
export const CONFIG = Object.freeze({
  keys: 6,
  start: START,             // LAYER 01 = 3 symbols
  layers: LAYERS,           // THE LENGTH (the owner, Dec 18 8:52 pm): the final layer — LAYER 15 = 17 symbols: 3 + 4 + … + 17 = 150 taps
  max: START + LAYERS - 1,  // (derived: the longest code)
  maxRepeat: 2,             // the same symbol twice in a row is fine, three times never
  tapMs: 5000,              // THE TAP CLOCK: about 5 s a tap
  warnMs: 3000,             // the screen flickers from about 3 s
  graceMs: 150,             // THE GRACE: a tap in the last 150 ms of the last key's light = the first answer
  returns: 1,               // ONE FREE RETURN a run
  // SPEED: the playback steps up after the 5th, 9th and 13th signal (the real Simon's steps): a round of n symbols plays at the step of
  // n. lit = how long a key stays lit, gap = the dark between two keys (ms)
  steps: [5, 9, 13],
  speeds: Object.freeze([
    Object.freeze({ lit: 460, gap: 140 }),     //  3 –  5 symbols
    Object.freeze({ lit: 380, gap: 110 }),     //  6 –  9
    Object.freeze({ lit: 310, gap: 95 }),      // 10 – 13
    Object.freeze({ lit: 255, gap: 80 }),      // 14 – 17
  ]),
  // BETWEEN ROUNDS (the owner's order): the last good tap -> CLEAR (the bar slams full, layer-clear) -> LINE (the next status line types
  // with its blips, then its "verified") -> the beat (leadMs, the dark before the first key) -> the playback. The line never types
  // during the playback or the taps. Fixed times (never the line's length: a re-worded line must never move a judged run)
  bootMs: 900,              // a run's start: the screen comes on before LAYER 01's line
  clearMs: 700,             // CLEAR: the bar slams full (+ layer-clear)
  lineMs: 1500,             // LINE: the status line types + its "verified"
  leadMs: 300,              // the beat: the dark before a playback's first key
  points: Object.freeze({ floor: 10, span: 89, num: 3, den: 5 }),   // 10 + 89 × x^(3/5)
});

/** a config with the tuning panel's changes over THE ONE CONFIG (only the known keys; every number a whole number) */
export function configWith(over = {}) {
  const o = { ...over };
  if (o.layers == null && o.max != null) o.layers = Number(o.max) - Number(o.start ?? CONFIG.start) + 1;   // (a P2 phone kept a code LENGTH)
  delete o.max;
  const c = { ...CONFIG, ...o };
  for (const k of ['keys', 'start', 'layers', 'maxRepeat', 'tapMs', 'warnMs', 'graceMs', 'returns', 'bootMs', 'clearMs', 'lineMs', 'leadMs']) c[k] = Math.round(Number(c[k]));
  c.max = c.start + c.layers - 1;
  c.steps = (over.steps || CONFIG.steps).map(v => Math.round(Number(v)));
  c.speeds = (over.speeds || CONFIG.speeds).map(s => ({ lit: Math.round(Number(s.lit)), gap: Math.round(Number(s.gap)) }));
  if (!(c.start >= 1 && c.layers >= 1 && c.graceMs >= 0 && c.keys >= 2 && c.maxRepeat >= 1 && c.speeds.length === c.steps.length + 1)) throw new Error('breach: a bad config');
  return Object.freeze(c);
}

// ---------------------------------------------------------------------------------------------- THE CODE
/** the seeded dice (mulberry32 — 32-bit integer steps only) */
function dice(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; };
}
/** seed -> the whole code (cfg.max symbols). A symbol that would make a run of maxRepeat + 1 is drawn from the OTHER keys instead */
export function codeOf(seed, cfg = CONFIG) {
  const next = dice(seed), out = [];
  for (let i = 0; i < cfg.max; i++) {
    let run = 0;
    for (let j = i - 1; j >= 0 && out[j] === out[i - 1]; j--) run++;
    if (run >= cfg.maxRepeat) { const k = next() % (cfg.keys - 1); out.push(k >= out[i - 1] ? k + 1 : k); }
    else out.push(next() % cfg.keys);
  }
  return out;
}
// THE SEED SPACES (THE FABLE REVIEW — the owner, Dec 20: THE LAB NEVER PLAYS A REAL DAY'S CODE): a DAILY's seed always has its TOP BIT SET (the
// server marks it when it makes the day — api/_lib/breach-daily.js#breachDay); the lab's + the playtest's own seeds (random, or `?seed=N`: the
// checks') never have it — the two spaces can not meet, so the public pages can never be asked to play a live, recent or future day's code.
// codeOf itself takes any seed (the judge replays whatever the day's record holds).
export const DAILY_SEED_BIT = 0x80000000;
/** a day's raw seed → the DAILY's (the mark set) */
export const dailySeedOf = raw => ((raw >>> 0) | DAILY_SEED_BIT) >>> 0;
/** is — or could — this seed be a daily's? */
export const isDailySeed = seed => (((Number(seed) || 0) >>> 0) & DAILY_SEED_BIT) !== 0;
/** a random draw → a seed of the LAB's own space (the mark cleared) */
export const labSeedOf = raw => ((raw >>> 0) & ~DAILY_SEED_BIT) >>> 0;
/** the seed the lab / the playtest PLAYS: `asked` (`?seed=` as text — null = none) unless it is, or wraps to, a daily's seed — REFUSED: the page's
 *  own random code plays instead → { seed, refused } */
export function labSeed(asked, random) {
  const own = labSeedOf(random);
  if (asked == null) return { seed: own, refused: false };
  const n = Number(asked) >>> 0;
  return isDailySeed(n) ? { seed: own, refused: true } : { seed: n, refused: false };
}
/** how many rounds a run has (LAYER 01 … LAYER rounds) */
export const roundsOf = (cfg = CONFIG) => cfg.layers;
/** round r's code length */
export const lengthOf = (r, cfg = CONFIG) => cfg.start + r;
/** every tap of a whole run (150 with the owner's numbers) */
export const totalTaps = (cfg = CONFIG) => { let n = 0; for (let r = 0; r < roundsOf(cfg); r++) n += lengthOf(r, cfg); return n; };
/** the speed step of a round of n symbols: how many of cfg.steps it is past */
export const stepOf = (n, cfg = CONFIG) => cfg.steps.filter(s => n > s).length;
export const speedOf = (n, cfg = CONFIG) => cfg.speeds[stepOf(n, cfg)];
/** a playback of n symbols, from its start: the lead, then each key lit `lit` with `gap` between */
export const playMs = (n, cfg = CONFIG) => { const s = speedOf(n, cfg); return cfg.leadMs + n * s.lit + (n - 1) * s.gap; };
/** the key lit `ms` into round r's playback (-1 = none: the lead, a gap, or after) */
export function litAt(state, ms) {
  const n = lengthOf(state.round, state.cfg), s = speedOf(n, state.cfg), t = ms - state.cfg.leadMs;
  if (t < 0) return -1;
  const i = Math.floor(t / (s.lit + s.gap));
  return i < n && t - i * (s.lit + s.gap) < s.lit ? state.code[i] : -1;
}

// ---------------------------------------------------------------------------------------------- THE POINTS (exact, integers)
/** 10 + 89 × (taps / all)^(3/5), rounded half up; 100 only for the whole code. Exact: the rounded value is the biggest p with
 *  p - 0.5 ≤ floor + span·x^(num/den)  ⇔  ((2p - 1 - 2·floor) / (2·span))^den ≤ x^num  — compared in BigInt, no floating point */
export function pointsOf(taps, cfg = CONFIG) {
  const all = totalTaps(cfg), { floor, span, num, den } = cfg.points;
  const t = Math.max(0, Math.min(all, Math.floor(taps)));
  if (t >= all) return 100;
  const ok = p => { const a = 2n * BigInt(p) - 1n - 2n * BigInt(floor); return a <= 0n || a ** BigInt(den) * BigInt(all) ** BigInt(num) <= BigInt(t) ** BigInt(num) * (2n * BigInt(span)) ** BigInt(den); };
  let p = floor;
  while (p < floor + span && ok(p + 1)) p++;
  return Math.min(p, 99);
}

// ---------------------------------------------------------------------------------------------- THE RUN (a state machine)
// state = { seed, cfg, code, phase, round, at, idx, last, best[], returns, wasClear, end, endAt, t }
//   phase: idle · line · play · input · clear · away · locked · granted       at = when this phase began (line / play / clear / away —
//   a run's FIRST line begins bootMs after its start: the boot)
//   idx = good taps in this attempt · last = the clock's start (the playback's end, then the last good tap) · best[r] = round r's best
//   end: null · 'wrong' · 'clock' · 'left' · 'granted' · endAt = when · t = the latest time this run has been told
export function newRun(seed, cfg = CONFIG) {
  return Object.freeze({ seed: seed >>> 0, cfg, code: Object.freeze(codeOf(seed, cfg)), phase: 'idle', round: 0, at: 0, idx: 0, last: 0,
    best: Object.freeze(new Array(roundsOf(cfg)).fill(0)), returns: 0, wasClear: false, end: null, endAt: 0, wrong: -1, t: 0 });
}
const put = (s, o) => Object.freeze({ ...s, ...o });
const over = s => s.phase === 'locked' || s.phase === 'granted';
const live = s => s.phase === 'line' || s.phase === 'play' || s.phase === 'input' || s.phase === 'clear';
const ms = v => { const n = Math.floor(Number(v)); if (!Number.isFinite(n)) throw new Error('breach: a time must be a number'); return n; };

/** the run told the time: a line that has typed starts the playback, a playback that has ended opens the tap clock, a clock run out
 *  locks it, a CLEAR breath starts the next round's line */
export function advance(s, now) {
  now = ms(now);
  if (now < s.t) return s;                               // (the past is never re-told)
  for (;;) {
    const n = lengthOf(s.round, s.cfg);
    if (s.phase === 'play' && now >= s.at + playMs(n, s.cfg)) { const e = s.at + playMs(n, s.cfg); s = put(s, { phase: 'input', at: e, last: e, idx: 0 }); continue; }
    if (s.phase === 'input' && now > s.last + s.cfg.tapMs) { s = put(s, { phase: 'locked', end: 'clock', endAt: s.last + s.cfg.tapMs }); continue; }
    if (s.phase === 'line' && now >= s.at + s.cfg.lineMs) { s = put(s, { phase: 'play', at: s.at + s.cfg.lineMs, idx: 0 }); continue; }
    if (s.phase === 'clear' && now >= s.at + s.cfg.clearMs) { s = put(s, { phase: 'line', round: s.round + 1, at: s.at + s.cfg.clearMs, idx: 0 }); continue; }
    break;
  }
  return put(s, { t: now });
}
/** the run begins at `at`: the boot, then LAYER 01's line (from at + bootMs), then its playback */
export function start(s, at) { at = ms(at); return s.phase === 'idle' ? put(s, { phase: 'line', at: at + s.cfg.bootMs, t: at }) : s; }
/** THE GRACE span of round r's playback that began at `at`: [from, end) — the last graceMs of the LAST key's light (never more than
 *  that key's own light) */
export function graceOf(s) {
  const n = lengthOf(s.round, s.cfg), end = s.at + playMs(n, s.cfg);
  return { from: end - Math.min(s.cfg.graceMs, speedOf(n, s.cfg).lit), end };
}
/** when a tap at `at` is JUDGED (-1 = it does nothing): in INPUT at its own time; in THE GRACE (the last key's last ms, or a second
 *  held tap while the run has not been told past the playback's end) at the playback's end */
export function judgedAt(s, at) {
  at = ms(at);
  s = advance(s, at);
  if (s.phase === 'play') { const g = graceOf(s); return at >= g.from && at < g.end ? g.end : -1; }
  if (s.phase !== 'input') return -1;
  if (at >= s.t) return at;
  return s.t === s.at && at >= s.at - Math.min(s.cfg.graceMs, speedOf(lengthOf(s.round, s.cfg), s.cfg).lit) ? s.t : -1;
}
/** a tap on key k at `at`. Outside INPUT (the line, the playback, the breath, away, over) it does nothing — but THE GRACE. */
export function tap(s, k, at) {
  const j = judgedAt(s, at);
  s = advance(s, at);
  if (j < 0) return s;
  at = j; s = advance(s, at); k = ms(k);
  const n = lengthOf(s.round, s.cfg);
  if (k !== s.code[s.idx]) return put(s, { phase: 'locked', end: 'wrong', endAt: at, wrong: k });
  const idx = s.idx + 1, best = s.best.slice(); best[s.round] = Math.max(best[s.round], idx);
  if (idx < n) return put(s, { idx, last: at, best: Object.freeze(best) });
  if (s.round === roundsOf(s.cfg) - 1) return put(s, { idx, last: at, best: Object.freeze(best), phase: 'granted', end: 'granted', endAt: at });
  return put(s, { idx, last: at, best: Object.freeze(best), phase: 'clear', at });
}
/** the page was left (hidden, a call, a lock, a reload). Mid-run: the first = AWAY (the round will replay); past the free returns = LOCKED OUT */
export function leave(s, at) {
  s = advance(s, at);
  if (!live(s)) return s;
  at = ms(at);
  const returns = s.returns + 1;
  if (returns > s.cfg.returns) return put(s, { returns, phase: 'locked', end: 'left', endAt: at });
  return put(s, { returns, phase: 'away', at, wasClear: s.phase === 'clear' });
}
/** back from AWAY: THAT round replays from its line (after a leave in CLEAR: the round that was next) */
export function back(s, at) {
  at = ms(at);
  if (s.phase !== 'away' || at < s.t) return s;
  return put(s, { phase: 'line', round: s.round + (s.wasClear ? 1 : 0), at, idx: 0, wasClear: false, t: at });
}
/** one event: { t: 'start' | 'tap' | 'leave' | 'back' | 'tick', at, k? } */
export function step(s, ev) {
  switch (ev.t) {
    case 'start': return start(s, ev.at);
    case 'tap': return tap(s, ev.k, ev.at);
    case 'leave': return leave(s, ev.at);
    case 'back': return back(s, ev.at);
    case 'tick': return advance(s, ev.at);
    default: throw new Error(`breach: an unknown event ${ev.t}`);
  }
}
/** THE REPLAY: seed + events -> the same run, every time (P4's server judges a run with this) */
export function replay(seed, events, cfg = CONFIG, until) {
  let s = newRun(seed, cfg);
  for (const ev of events) s = step(s, ev);
  return until === undefined ? s : advance(s, until);
}

/** the score: every correct tap (a cleared round whole, the round it ended in at its best attempt) */
export const scoreOf = s => s.best.reduce((a, b) => a + b, 0);
/** the deepest LAYER reached (1-based) */
export const layerOf = s => s.round + 1;
/** what the screen needs at `now` (nothing here is stored: the run itself is advanced by the caller) */
export function viewOf(s, now) {
  s = advance(s, now); now = ms(now);
  const n = lengthOf(s.round, s.cfg), v = { phase: s.phase, layer: s.round + 1, n, idx: s.idx, lit: -1, warn: false, left: 0, end: s.end };
  if (s.phase === 'play') v.lit = litAt(s, now - s.at);
  if (s.phase === 'input') { const used = now - s.last; v.left = Math.max(0, s.cfg.tapMs - used); v.warn = used >= s.cfg.warnMs; }
  return v;
}
