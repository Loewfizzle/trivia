// HIGH RISE — FUN PASS B: THREE STARS (the owner, Dec 16–17 — docs/games/plan.md "HIGH RISE — FUN PASS B"; docs/highrise.md "THREE STARS"). Every
// daily day from STARS_DAY has THREE small goals — one EASY, one MEDIUM, one HARD — picked BY THE DAY from a short pool (the same for everyone;
// a twist day's own goal in one tier). A star = a goal met by the run's OWN REPLAY: the server's judge (held.js#judgeHeld → `st`) works them out
// from the log it replays — the phone never says what it earned. BRAGGING ONLY: no point, XP, streak, RACE or board reads them.
// PURE (no DOM, no clock): the phone (the ticket's words, the preview page) and the server run THIS file. THE RULES' MATH stays cross-engine safe:
// integers + Math.floor / Math.imul only — a star is read off the engine's own events.
import { hashString } from '../../core/rng.js';
import { createRun, tap, hold, isOver, stepTo, endBy, resultOf } from './engine.js';
import { isHold } from './replay.js';
import { RULES_LEGACY, ruleSet, twistOf } from './rules.js';
import { TWIST_DAY, dayTwist } from './logic.js';

/** THE DAY LINE: the stars start WITH THE TWISTS (Mon Dec 21, 4 am New York — every star day is a twist day: the twist's own goal is one of the
 *  three). A day before it has no goals and no stars — never broken, never re-judged (A RUN KEEPS ITS OWN DAY). */
export const STARS_DAY = TWIST_DAY;
export const TIERS = Object.freeze(['EASY', 'MEDIUM', 'HARD']);

/**
 * THE POOL (THE SIMS set every number — scripts/highrise-stars-sim.mjs; the pass log's tables): a goal = { id, k (its check), n (its number),
 * tier (0 EASY · 1 MEDIUM · 2 HARD), w (its words), tw? (a twist's OWN goal — only on that twist's day, and one of its three), skip? (a twist whose
 * day never draws it — the sims put it out of its tier there) }. EIGHT CHECKS:
 *   floor   reach floor n                     streak  n perfects in a row        perf   n perfects in one run
 *   clean   the first n floors all perfect    cb      n COMEBACKS (a grow-back while thin)
 *   gold    n gold perfects (GOLD FLOORS)     half    floor n with the slab still half the start on both sides (WIDE LOAD)
 *   (NIGHT SHIFT's own are floor / streak "in the dark")
 * Never re-tuned in place: a stored day's stars are kept on its record (the judge's answer) — a new number = a new id from a later day.
 */
export const GOALS = Object.freeze([
  // EASY (≈ 80 % of the daily's runs on every twist)
  { id: 'fl60', k: 'floor', n: 60, tier: 0, w: 'Reach the clouds (floor 60)' },
  { id: 'st7', k: 'streak', n: 7, tier: 0, w: '7 perfects in a row' },
  { id: 'pf50', k: 'perf', n: 50, tier: 0, w: '50 perfects in one run' },
  { id: 'cl1', k: 'clean', n: 1, tier: 0, w: 'Land your first slab perfect' },
  // MEDIUM (≈ 40 %)
  { id: 'fl120', k: 'floor', n: 120, tier: 1, w: 'Reach floor 120' },
  { id: 'st14', k: 'streak', n: 14, tier: 1, w: '14 perfects in a row', skip: 'wide' },
  { id: 'cb3', k: 'cb', n: 3, tier: 1, w: '3 comebacks in one run' },
  { id: 'cl4', k: 'clean', n: 4, tier: 1, w: 'Perfect first 4 floors' },
  // HARD (≈ 10 %)
  { id: 'fl170', k: 'floor', n: 170, tier: 2, w: 'Reach deep space (floor 170)' },
  { id: 'st25', k: 'streak', n: 25, tier: 2, w: '25 perfects in a row', skip: 'wide' },
  { id: 'pf130', k: 'perf', n: 130, tier: 2, w: '130 perfects in one run' },
  { id: 'cl10', k: 'clean', n: 10, tier: 2, w: 'Perfect first 10 floors' },
  // THE TWISTS' OWN (a twist day draws ONE of its own into its tier)
  { id: 'gd5', k: 'gold', n: 5, tier: 0, tw: 'gold', w: 'Land 5 gold perfects' },
  { id: 'gd10', k: 'gold', n: 10, tier: 1, tw: 'gold', w: 'Land 10 gold perfects' },
  { id: 'hf40', k: 'half', n: 40, tier: 0, tw: 'wide', w: 'Both sides half-wide to floor 40' },
  { id: 'hf70', k: 'half', n: 70, tier: 1, tw: 'wide', w: 'Both sides half-wide to floor 70' },
  { id: 'dk60', k: 'floor', n: 60, tier: 0, tw: 'night', w: 'Reach the clouds in the dark' },
  { id: 'dk16', k: 'streak', n: 16, tier: 1, tw: 'night', w: '16 perfects in a row in the dark' },
].map(g => Object.freeze(g)));
const BY_ID = new Map(GOALS.map(g => [g.id, g]));
export const goalOf = id => (typeof id === 'string' && BY_ID.has(id) ? BY_ID.get(id) : null);
/** THE WORDS (short + plain — readable unzoomed at 375; ONE place: the ticket, the end card, the preview page) */
export const goalWords = id => { const g = goalOf(id); return g ? g.w : ''; };

/**
 * THE DAY's THREE (PURE — the phone + the server read the same day): [EASY id, MEDIUM id, HARD id] | null (a day before STARS_DAY / no day). The day's
 * own hash picks one a tier, three DIFFERENT checks (never "4 in a row" and "7 in a row" the same day); a twist day's own goal takes its tier.
 * NEVER THE SAME THREE TWO DAYS RUNNING: every star day is a twist day, its twist's goal is one of the three and the twist never repeats
 * (logic.js#dayTwist) — `tests/highrise-stars.test.mjs` walks three years. `tw` = the day's twist (the server's HR_TWIST may force one); `from` = the
 * day line (the EMULATORS' HR_STARS may move it — api/_lib/highrise-daily.js#starsFrom; the live server never).
 */
/** uint32 → uint32, scrambled (engine.js's mixer — Math.imul + shifts: exact on every engine) */
const mix = a => { a = Math.imul(a ^ (a >>> 16), 0x85ebca6b); a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35); return (a ^ (a >>> 16)) >>> 0; };
export function dayGoals(day, tw = undefined, from = STARS_DAY) {
  if (typeof day !== 'string' || !/^d\d{8}$/.test(day) || day < from) return null;
  const twist = tw === undefined ? dayTwist(day) : String(tw || '');
  const h = hashString(`hrstars:${day}`), out = [null, null, null], used = new Set();
  const own = twist ? GOALS.filter(g => g.tw === twist) : [];
  if (own.length) { const g = own[mix(h ^ 0x7f4a7c15) % own.length]; out[g.tier] = g.id; used.add(g.k); }
  for (let t = 0; t < 3; t++) {
    if (out[t]) continue;
    const pool = GOALS.filter(g => g.tier === t && !g.tw && g.skip !== twist && !used.has(g.k));
    const g = pool[mix((h ^ Math.imul(t + 1, 0x9e3779b1)) >>> 0) % pool.length];
    out[t] = g.id; used.add(g.k);
  }
  return out;
}

/**
 * A RUN's STAR NUMBERS from its log (the daily's events: taps + holds — held.js#logOf's, the judge's own): the run replayed once with its events →
 * { floor, perfects, maxStreak, grows, cbs, gold (gold perfects), clean (perfect floors from floor 1 before the first cut), half (the floors landed
 * before a slab went under half the start on either side) }. PURE.
 */
export function runStats(seed, events, rs = RULES_LEGACY, mode = 'daily') {
  const ev = [], run = createRun({ seed: String(seed), mode, rules: rs });
  let lastT = 0;
  for (const x of events || []) {
    if (isOver(run)) break;
    if (isHold(x)) { if (!hold(run, x.t, !!x.r)) break; lastT = x.t; continue; }
    if (!tap(run, x, ev)) break;
    lastT = x;
  }
  if (!isOver(run)) stepTo(run, endBy(run, lastT), ev);
  return statsOf(ev, run.R, resultOf(run));
}
/** … the same numbers off a list of engine events (a bot's run in the sims — collected as it played) */
export function statsOf(ev, R, res) {
  let grows = 0, cbs = 0, gold = 0, clean = 0, cut = false, half = 0, halfOk = true;
  for (const e of ev) {
    if (e.e === 'grow') { grows++; if (e.cb) cbs++; }
    else if (e.e === 'perfect') { if (e.gold) gold++; if (!cut) clean++; }
    else if (e.e === 'cut' || e.e === 'out') cut = true;
    else if (e.e === 'land' && halfOk) {
      if (2 * (e.x1 - e.x0) >= R.start && 2 * (e.z1 - e.z0) >= R.start) half = e.floor; else halfOk = false;
    }
  }
  return { floor: res.floor, perfects: res.perfects, maxStreak: res.maxStreak, grows, cbs, gold, clean, half };
}
/** is goal `g` met by numbers `s`? */
export function goalMet(g, s) {
  if (!g || !s) return false;
  switch (g.k) {
    case 'floor': return s.floor >= g.n;
    case 'streak': return s.maxStreak >= g.n;
    case 'perf': return s.perfects >= g.n;
    case 'grow': return s.grows >= g.n;
    case 'cb': return s.cbs >= g.n;
    case 'clean': return s.clean >= g.n;
    case 'gold': return s.gold >= g.n;
    case 'half': return s.half >= g.n;
    default: return false;
  }
}
/** THE STARS as a number: bit t = tier t's goal met (0 … 7) */
export function starBits(goals, s) {
  let b = 0;
  for (let t = 0; t < 3; t++) if (goals && goalMet(goalOf(goals[t]), s)) b |= 1 << t;
  return b;
}
export const starCount = b => ((b & 1) ? 1 : 0) + ((b & 2) ? 1 : 0) + ((b & 4) ? 1 : 0);
/** the share's line: ★★☆ (earned first — the count, never which) */
export const starLine = b => { const n = starCount(Number(b) || 0); return '★'.repeat(n) + '☆'.repeat(3 - n); };

/** THE JUDGE's half (the server — held.js#judgeHeld): the day's three + the log → { sr: bits, sg: the three ids } | {} (no star day). (`sr` on the
 *  record — its `st` is the run's START stamp: never written over) */
export function judgeStars({ seed, events, rules, day, tw = undefined, from = STARS_DAY }) {
  const goals = dayGoals(day, tw === undefined ? twistOf(rules) : tw, from);
  if (!goals || !ruleSet(rules)) return {};
  return { sr: starBits(goals, runStats(seed, events, rules)), sg: goals.join(' ') };
}
