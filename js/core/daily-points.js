// THE POINTS FILE's OWNER (the owner, Dec 18 — docs/games/plan.md "THE RESCORE — SIDEWAYS RESTORE"): this file (every daily's curve) changes
// ONLY in a dailies-chat pass. A game's pass that thinks its daily's points need changing names it under OPEN FOR BEN instead.
// BOARD 2.0 A — DAILY POINTS (PURE — the owner's decision, Nov 9 2:30 am: "each day's result → points (the server, from its own record); THIS WEEK =
// the sum; ALL TIME = the average per day played, shown from 10 days played; skipping a day never helps; a played-and-lost day always beats not
// playing"). ONE table, a row per daily (PLUG-AND-PLAY: a new daily = its row here + its cartridge — the boards, the back-fill + the server's step
// find it by itself). A row turns the SERVER's stored score (dly/{game}/{day}/r/{pid} — judged from the server's own record: never a phone's
// claim) into points (THE RESCORE, Dec 17: on the curve of the run's DAY — the old rows below before RESCORE_DAY (0–100), `r1` from it (NO CAP past 100)):
//   · a better result NEVER scores fewer points (whole points: two close results can tie) · a played-and-lost day ≥ POINTS_FLOOR (> 0) ·
//     not playing = 0 · only a COUNTED result (THE THROWAWAY GATE) earns points.
// The boards (core/boards.js — `daily` = all the dailies summed per day, `daily-<game>` one each): THIS WEEK = the sum of the week's days;
// ALL TIME = the average (ALL_TIME_RULE below) — ranked from MIN_DAYS days played; below it unranked, the average still returned to the player.
import { DAILIES } from '../config.js';

export const POINTS_MAX = 100;
/** a played-and-lost day's least (always more than not playing) */
export const POINTS_FLOOR = 10;
/** ALL TIME is ranked from this many days played */
export const MIN_DAYS = 10;
/**
 * ALL TIME's average (the owner's two rules met — "the average per day played" + "skipping a day never helps"): 'span' = the points ÷ the days
 * from your FIRST daily-day to your LAST — a day you skipped in between counts as a 0 (skipping a hard day and coming back never helps; stopping
 * isn't skipping: a day only turns into a 0 once you come back). 'played' = the plain points ÷ days played (skipping a bad day WOULD raise it).
 * One constant — the owner's call (BOARD 2.0 A's summary). ONE daily's own board counts only the days that daily was ON (the owner, Dec 21 —
 * core/daily-days.js#daysOn, handed in by core/overall.js); DAILIES (all of them) counts every day.
 */
export const ALL_TIME_RULE = 'span';

// ---- THE PASSWORD (score = (2 − doors opened) × 100 + guesses — js/games/password/logic.js#scoreOf; a door locked out = its 6 guesses)
//   both doors in G guesses (2–12):           100 − 4 × (G − 2)  → 100 … 60
//   the first door in g (1–6), then LOCKED OUT: 55 − 6 × (g − 1)  → 55 … 25  (the owner's "50 − 6 × (g − 1)" + "a locked door = 5")
//   LOCKED OUT at the first door:              10                 (the floor — both doors locked: 5 + 5)
// (the proposed 50 − 6 × (g − 1) a door gave both doors in 12 = 40 BELOW one door in 1 = 55 — a worse result over a better one: both doors now
//  slide 4 a guess, so the worst two-door run (60) still beats the best one-door run (55))
function passwordPoints(score) {
  const s = Math.round(Number(score));
  if (!Number.isFinite(s) || s < 2) return null;
  if (s <= 12) return 100 - 4 * (s - 2);
  if (s >= 100 && s < 200) { const g = Math.min(6, Math.max(1, s - 100 - 6)); return 55 - 6 * (g - 1); }
  return POINTS_FLOOR;
}

// ---- COAST CLEAR (score = whole seconds on the clock, spots + pauses in — js/games/coastclear/logic.js#scoreOf; CAUGHT = 10000 + the safe
//   cells left). CLEARED = 40 + up to 60 by time on a LOG scale from scripts/sim-coastclear.mjs's human-paced clears (3000 real boards:
//   p10 0:53 · median 1:19 · p90 1:58): 100 at ≤ 0:45, ~83 at the median, 50 at 4:00, sliding to 40 at 15:00 (and after). CAUGHT = 10 + up to
//   20 by how much of the harbor was opened (90 safe cells) — the best caught run (30) still under the slowest clear (40).
export const CC_TIME = Object.freeze({ fast: 45, mid: 240, slow: 900 });
const CC_SAFE = 9 * 12 - 18, CC_CAUGHT = 10000;
function coastPoints(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  if (s >= CC_CAUGHT) { const left = Math.min(CC_SAFE, Math.max(0, s - CC_CAUGHT)); return POINTS_FLOOR + Math.round(20 * (CC_SAFE - left) / CC_SAFE); }
  const { fast, mid, slow } = CC_TIME;
  if (s <= fast) return 100;
  if (s <= mid) return Math.round(100 - 50 * Math.log(s / fast) / Math.log(mid / fast));
  if (s <= slow) return Math.round(50 - 10 * Math.log(s / mid) / Math.log(slow / mid));
  return 40;
}

// ---- THE DROP (THE DROP A — score = time survived in TENTHS × 1000 + lines: js/games/prism/drop.js#scoreOf). A CAPPED curve on the time:
//   POINTS_FLOOR (10) + 90 × (t / 8:00)^0.6 — 0:30 → 27 · 1:00 → 35 · 2:00 → 49 · 3:00 → 59 · 4:00 → 69 · 6:00 → 85 · THE END (8:00 — the
//   guaranteed end) → 100. A longer run never fewer points; the lines only break ties on the board, never here; any played day ≥ the floor.
export const DROP_END_TENTHS = 4800;
function dropPoints(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  const tenths = Math.min(DROP_END_TENTHS, Math.floor(s / 1000));
  if (tenths >= DROP_END_TENTHS) return POINTS_MAX;
  return Math.min(POINTS_MAX - 1, Math.floor(POINTS_FLOOR + (POINTS_MAX - POINTS_FLOOR) * Math.pow(tenths / DROP_END_TENTHS, 0.6)));
}

// ---- JAYWALK (DAILY A — score = lanes × 100000 + (99999 − tick)): FLOOR + 90 × (lanes / JW_TOP)^0.6, 300+ lanes = 100 — docs/jaywalk.md "THE DAILY"
export const JW_TOP = 300;
function jaywalkPoints(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  const lanes = Math.floor(s / 100000);
  if (lanes >= JW_TOP) return POINTS_MAX;
  return Math.min(POINTS_MAX - 1, Math.floor(POINTS_FLOOR + (POINTS_MAX - POINTS_FLOOR) * Math.pow(lanes / JW_TOP, 0.6)));
}

// ---- HIGH RISE (HIGH RISE DAILY A — score = floors × 1e8 + perfects × 1e5 + (99999 − tick): js/games/highrise/held.js#hrScore): FLOOR + 90 ×
//   (floors / 200)^0.6 — floor 200 (THE MOTHERSHIP; ENDLESS, Dec 1: any run past it) = 100 · 25 → 35 · 50 → 49 · 100 → 69 · 150 → 85; perfects + the tick only rank
export const HR_TOP = 200;
function highrisePoints(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  const floors = Math.floor(s / 1e8);
  if (floors >= HR_TOP) return POINTS_MAX;
  return Math.min(POINTS_MAX - 1, Math.floor(POINTS_FLOOR + (POINTS_MAX - POINTS_FLOOR) * Math.pow(floors / HR_TOP, 0.6)));
}

// ---- FREEFALL (FREEFALL DAILY A — score = floors × 1e5 + (99999 − tick): legs.js#ffScore): FLOOR + 90 × (floors / 180)^0.6, 180+ = 100 — the
//   cap from the human-paced bot on 120 sealed towers (p10 104 · median 145 · p90 179; THE BOTTOM 4 %): 50 → 51 · 100 → 73 · 145 → 89
export const FF_TOP = 180;
function freefallPoints(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  const floors = Math.floor(s / 1e5);
  if (floors >= FF_TOP) return POINTS_MAX;
  return Math.min(POINTS_MAX - 1, Math.floor(POINTS_FLOOR + (POINTS_MAX - POINTS_FLOOR) * Math.pow(floors / FF_TOP, 0.6)));
}

// ---- GLOW WORDS (DAILY A — score = points × 1e7 + words × 1e4 + the day's CAP: js/games/glow/rules.js#glowScore): RELATIVE TO THE DAY's GRID —
//   FLOOR + 90 × min(1, points / CAP)^0.6, CAP = 50 % of the grid's possible points (= 100 — DAILY B; was 30 %: rules.js#CAP_SHARE) — docs/glow.md "THE POINTS CURVE"
function glowPoints(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  const p = Math.floor(s / 1e7), cap = Math.floor(s % 1e4) || 1;
  if (p >= cap) return POINTS_MAX;
  return Math.min(POINTS_MAX - 1, Math.floor(POINTS_FLOOR + (POINTS_MAX - POINTS_FLOOR) * Math.pow(p / cap, 0.6)));
}

// ---- SIDEWAYS (THE SIDEWAYS DAILY A — score = corners × 1e4 + PERFECT: js/games/sideways/daily.js#swScore): FLOOR + 90 × (corners / 82)^1.08,
//   82+ corners = 100 — the cap from the v12 bots on 30 sealed days, the day = the best of 3 tries (scripts/sim-sideways-daily.mjs): first-timer
//   median 18 → 27 · decent 39 → 50 · great 80 → 97 · the shaker 72 → 88; PERFECT only ranks; a 0-corner day (a crash at once, a refused log) = 10
export const SW_TOP = 82, SW_EXP = 1.08;
function sidewaysPoints(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  const c = Math.floor(s / 1e4);
  if (c >= SW_TOP) return POINTS_MAX;
  return Math.min(POINTS_MAX - 1, Math.floor(POINTS_FLOOR + (POINTS_MAX - POINTS_FLOOR) * Math.pow(c / SW_TOP, SW_EXP)));
}

// ==== THE RESCORE (Dec 17 2026 — the owner, Dec 16: "a quick fix now, fine-tune in a month or two"; docs/games/plan.md "THE RESCORE"; the pass:
// docs/games/passes/rescore.md): every daily re-set from the REAL counted runs (the Dec 17 nightly backup) so a TYPICAL run (the median) earns
// about 65–70 and only a rare great run reaches 100 — straight lines between NAMED marks (`curve` below: [measure, points] pairs, the measure
// rising = a better run), 100 only AT the top mark (99 at most below it), 10 for any played day, a better run never fewer points.
// NO CAP (the owner, Dec 18–19 — before any day scored on them): past the top mark a run keeps earning at HALF the last stretch's slope (`tailOf`).
// ONE LINE: a run's DAY (its 4 am New York streak day) from RESCORE_DAY on scores on these (`r1`); a day before it keeps the OLD rows above
// FOREVER — the finish, a raised try, a released held day, the back-fill: all by the day's own date (tests/daily-rescore.test.mjs's golden).
// Re-check planned mid-January; a daily whose RULES change later gets its marks re-checked in that pass, switching at the next Monday.
/** the first day on the new curves — Mon Dec 21 2026 (the week line) */
export const RESCORE_DAY = 'd20261221';
/** its week (the points sheet's "OUT OF" from this week on — js/core/week-points.js) */
export const RESCORE_WEEK = 'w20261221';
/** the curve a day scores on: 'old' (before RESCORE_DAY) | 'r1' — no day = the newest (a pure caller with no day: the sims; the server always hands one in) */
export const curveOf = day => (typeof day === 'string' && day && day < RESCORE_DAY ? 'old' : 'r1');
/** straight lines between the marks ([x, pts], x rising) → whole points: below the first mark = its points, AT the last = 100, never 100 before it;
 *  PAST the last = NO CAP (the owner, Dec 18–19 — docs/games/plan.md "THE DAILIES — PLACE BONUS + NO CAP"): 100 + HALF the slope of the last
 *  stretch for every step past it (FREEFALL: 180 → 210 = +20 → +1 a 3 floors past 210: 248 floors ≈ 113), whole points — a better run never fewer */
export function curve(marks, x) {
  const last = marks[marks.length - 1];
  if (x >= last[0]) return POINTS_MAX + tailOf(marks, x);
  if (x <= marks[0][0]) return marks[0][1];
  for (let i = 1; i < marks.length; i++) {
    const [x1, y1] = marks[i];
    if (x <= x1) { const [x0, y0] = marks[i - 1]; return Math.min(POINTS_MAX - 1, Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0))); }
  }
  return POINTS_MAX;
}
/** NO CAP — the points past a curve's 100 mark: half its last stretch's slope × how far past (whole points; 0 AT the mark) */
export function tailOf(marks, x) {
  const [x1, y1] = marks[marks.length - 1], [x0, y0] = marks[marks.length - 2];
  return x > x1 ? Math.round(((y1 - y0) / (x1 - x0) / 2) * (x - x1)) : 0;
}
// THE PASSWORD (Ben's; the FOLLOW-UP, Dec 17: −8 a guess, not −10 — the real median, 9 guesses, 60 → 68): both doors in 4 or 5 = 100 (2–3 too),
// then −8 a guess (6 = 92 · 7 = 84 · 8 = 76 · 9 = 68 · 10 = 60 · 11 = 52 · 12 = 44) · the first door in g (1–6), then LOCKED OUT =
// 25 − 2 × (g − 1) (25 … 15) · locked out at the first door = 10. The worst two-door run (44) over the best one-door run (25).
// NO CAP: none for THE PASSWORD (fewer than 4 guesses can't beat 100 — the owner). THE PASSWORD'S TIME (the owner, Dec 18–19): inside the same
// guess result the run's time (the SERVER's — its start stamp → its finish stamp: api/_lib/pw.js#tie, never the phone's) moves the points by up to
// −PW_TIME.max: at or under the p10 = 0, at or over the p90 = −7, a straight line between (whole points). −7 keeps every guess step (−8) in order
// (a slow 5-guess run, 93, still over a fast 6-guess run, 92). The lockout rows have no time step. FIXED numbers, measured ONCE from the real runs
// (the Dec 19 2026 nightly backup, 4:45 am — every COUNTED two-door run of THE PASSWORD, the server's own run times: n 217 · p10 2:01 · median 5:12 ·
// p90 19:21) — never recomputed per day: a point once earned never moves. A re-measure = a NEW curve key from the next Monday.
export const PW_TIME = Object.freeze({ fast: 121_000, slow: 1_161_000, max: 7, at: 'the Dec 19 2026 backup — 217 two-door runs' });
/** the time step of a two-door run of `ms` (the run's own time; none = 0) → 0 … PW_TIME.max */
export function pwTimeStep(ms) {
  const t = Number(ms), { fast, slow, max } = PW_TIME;
  if (!Number.isFinite(t) || t <= fast) return 0;
  if (t >= slow) return max;
  return Math.round((max * (t - fast)) / (slow - fast));
}
function passwordR1(score, run = null) {
  const s = Math.round(Number(score));
  if (!Number.isFinite(s) || s < 2) return null;
  if (s <= 12) return (s <= 5 ? POINTS_MAX : 100 - 8 * (s - 5)) - pwTimeStep(run && run.t);
  if (s >= 100 && s < 200) { const g = Math.min(6, Math.max(1, s - 100 - 6)); return 25 - 2 * (g - 1); }
  return POINTS_FLOOR;
}
// COAST CLEAR (Ben's — the real clears: 8 of 88 at 1:20 or faster, so 100 stays at 1:20): the clock's seconds, NEGATED so the curve rises with a
// better run · CAUGHT = 10 + up to 15 by the share of the harbor opened (10 … 25 — the best caught run under the slowest clear, 30)
const CC_R1 = [[-600, 30], [-420, 40], [-360, 50], [-300, 57], [-240, 65], [-180, 75], [-120, 85], [-105, 92], [-80, 100]];
function coastR1(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  if (s >= CC_CAUGHT) { const left = Math.min(CC_SAFE, Math.max(0, s - CC_CAUGHT)); return POINTS_FLOOR + Math.round(15 * (CC_SAFE - left) / CC_SAFE); }
  return curve(CC_R1, -Math.floor(s));
}
// THE DROP (from the real runs — the group's best 2:36, median 1:57, p90 2:19; Ben: "3 minutes is an absolute struggle"): 3:00 = 100 (just
// above the best, NEVER the 8:00 end) · 2:30 = 88 · 2:00 = 70 · 1:30 = 50 · 1:00 = 30 · 0 = 10 — the time in tenths; the lines only rank
const DROP_R1 = [[0, 10], [600, 30], [900, 50], [1200, 70], [1500, 88], [1800, 100]];
const dropR1 = score => { const s = Number(score); return !Number.isFinite(s) || s < 0 ? null : curve(DROP_R1, Math.floor(s / 1000)); };
// JAYWALK (Ben's): 300 lanes = 100 · 250 = 83 · 200 = 67 · 150 = 50 · 100 = 25 · 50 = 18 · 0 = 10
const JW_R1 = [[0, 10], [50, 18], [100, 25], [150, 50], [200, 67], [250, 83], [300, 100]];
const jaywalkR1 = score => { const s = Number(score); return !Number.isFinite(s) || s < 0 ? null : curve(JW_R1, Math.floor(s / 100000)); };
// HIGH RISE (MOVED from Ben's 200 / 175 = 86 / 150 = 73 / 125 = 59 / 100 = 45 / 50 = 25 — the real median, 113 floors, earned 52 there): 200 = 100
// · 175 = 90 · 150 = 80 · 125 = 71 · 100 = 62 · 50 = 35 · 0 = 10 (the median 67, p90 159 → 84; 200+ = 4 runs of 126)
const HR_R1 = [[0, 10], [50, 35], [100, 62], [125, 71], [150, 80], [175, 90], [200, 100]];
const highriseR1 = score => { const s = Number(score); return !Number.isFinite(s) || s < 0 ? null : curve(HR_R1, Math.floor(s / 1e8)); };
// FREEFALL (Ben's — the 210 mark stays: MAGMA B's bots on 'magma2', the daily's set from the same Monday; the FOLLOW-UP, Dec 17: 150 = 62 + 180 = 80 —
// the real median, 158 floors, 60 → 67): 210 = 100 · 180 = 80 · 150 = 62 · 100 = 30 · 0 = 10
const FF_R1 = [[0, 10], [100, 30], [150, 62], [180, 80], [210, 100]];
const freefallR1 = score => { const s = Number(score); return !Number.isFinite(s) || s < 0 ? null : curve(FF_R1, Math.floor(s / 1e5)); };
// SIDEWAYS (THE RESCORE's marks from the real runs — the median 48 corners → 66, the p90 79 → 88; RESTORED by the owner, Dec 18 — THE SIDEWAYS
// RESTORE: v13's bot curve (80 = 100 · 76 = 97 · 46 = 50) is WITHDRAWN — it gave a typical real run ~52 vs 66–70 on every other daily; it
// never scored a day). 100 corners = 100 · 75 = 86 · 50 = 68 · 25 = 40 · 0 = 10 — re-checked from real v13 runs at the mid-January rescore.
const SW_R1 = [[0, 10], [25, 40], [50, 68], [75, 86], [100, 100]];
const sidewaysR1 = score => { const s = Number(score); return !Number.isFinite(s) || s < 0 ? null : curve(SW_R1, Math.floor(s / 1e4)); };
// GLOW WORDS (THE CAP re-check — still against EACH DAY's grid: the stored CAP = 50 % of the grid's possible points, rules.js#CAP_SHARE; the real
// runs: median 20 % of it, p90 47 %, the best 66 %): 100 at 70 % of the CAP (= 35 % of the grid) · 40 % = 86 · 20 % = 66 · 10 % = 40 · none = 10
// (the share in thousandths of the CAP — the same point on every grid; a fraction between marks, rounded with the rest)
const GLOW_R1 = [[0, 10], [100, 40], [200, 66], [400, 86], [700, 100]];
function glowR1(score) {
  const s = Number(score);
  if (!Number.isFinite(s) || s < 0) return null;
  const p = Math.floor(s / 1e7), cap = Math.floor(s % 1e4) || 1;
  return curve(GLOW_R1, (p * 1000) / cap);
}

/** THE TABLE — a row per daily: its score → points on the OLD curve (`of` — every day before RESCORE_DAY) and THE RESCORE's (`r1`) + the row's
 *  own best / worst / lost (the docs + the tests) + `marks` (the new curve's named points, as words) */
export const POINTS = Object.freeze({
  password: { of: passwordPoints, r1: passwordR1, timed: true, best: 2, worstWin: 12, lost: 206, label: 'both doors in 2 · both in 12 · locked out at the first door', marks: 'both doors in 4–5 = 100 · −8 a guess (12 = 44) · the run’s time 0 … −7 (2:01 … 19:21) · one door then locked out 25 … 15 · locked out at the first = 10' },
  coastclear: { of: coastPoints, r1: coastR1, best: 30, worstWin: 3600, lost: 10090, label: 'cleared in 0:30 · cleared in 1:00:00 · caught with nothing opened', marks: '1:20 = 100 · 1:45 = 92 · 2:00 = 85 · 3:00 = 75 · 4:00 = 65 · 5:00 = 57 · 6:00 = 50 · 7:00 = 40 · 10:00+ = 30 · caught 10 … 25' },
  drop: { of: dropPoints, r1: dropR1, best: DROP_END_TENTHS * 1000 + 120, worstWin: 600 * 1000, lost: 0, label: 'THE END (8:00) · 1:00 survived · topped out at once', high: true, marks: '3:00 = 100 · 2:30 = 88 · 2:00 = 70 · 1:30 = 50 · 1:00 = 30 · 0 = 10' },
  jaywalk: { of: jaywalkPoints, r1: jaywalkR1, best: 30099999 - 17000, worstWin: 5099999 - 3000, lost: 99999, label: '300 lanes · 50 · none', high: true, marks: '300 lanes = 100 · 250 = 83 · 200 = 67 · 150 = 50 · 100 = 25 · 50 = 18 · 0 = 10' },
  highrise: { of: highrisePoints, r1: highriseR1, best: 200e8 + 200e5 + 99999 - 12000, worstWin: 50e8 + 99999 - 3000, lost: 99999, label: '200 floors (200+ = the top) · 50 floors · none', high: true, marks: '200 floors = 100 · 175 = 90 · 150 = 80 · 125 = 71 · 100 = 62 · 50 = 35 · 0 = 10' },
  freefall: { of: freefallPoints, r1: freefallR1, best: 200e5 + 99999 - 4000, worstWin: 50e5 + 99999 - 3000, lost: 99999, label: '200 floors (old: 180+ = the top) · 50 floors · none', high: true, marks: '210 floors = 100 · 180 = 80 · 150 = 62 · 100 = 30 · 0 = 10' },
  sideways: { of: sidewaysPoints, r1: sidewaysR1, best: 160e4 + 50, worstWin: 20e4 + 3, lost: 0, label: '160 corners (old: 82+ = the top) · 20 corners · a crash at once', high: true, marks: '100 corners = 100 · 75 = 86 · 50 = 68 · 25 = 40 · 0 = 10' },
  glow: { of: glowPoints, r1: glowR1, best: 40e7 + 30e4 + 32, worstWin: 8e7 + 6e4 + 32, lost: 32, label: '40 of a 32-point cap · 8 of it · no word', high: true, marks: '70 % of the day’s CAP = 100 · 40 % = 86 · 20 % = 66 · 10 % = 40 · none = 10' },
  // BREACH (P4a — the dailies chat's answer, Dec 19): the server-judged score AS IS — 10 + 89 × (taps / 150)^0.6, 100 only for the whole code
  // (js/games/breach/engine.js#pointsOf): identity on 10 … 100 on BOTH curves (no old curve, no NO-CAP tail — 100 is a true max)
  breach: (p => ({ of: p, r1: p, best: 100, worstWin: 100, lost: 10, high: true, label: 'the whole code (15 layers) · — · locked out at the first key', marks: 'the judged points as they are: 10 + 89 × (taps / 150)^0.6 · 100 = the whole code' }))(score => { const s = Number(score); return Number.isInteger(s) && s >= POINTS_FLOOR && s <= POINTS_MAX ? s : null; }),
  // BORDERLINE (DAILY A — the dailies chat, Dec 24): right answers of 20, one curve for both; an ESTIMATE, checked against real runs after two weeks
  borderline: (p => ({ of: p, r1: p, best: 20, worstWin: 4, lost: 0, high: true, label: '20 right · 4 right · none', marks: '20 right = 100 · 12 = 67 · 4 = 20 · 0 = 10' }))(score => { const s = Number(score); return Number.isInteger(s) && s >= 0 && s <= 20 ? curve([[0, 10], [4, 20], [12, 67], [20, 100]], s) : null; }),
});
/** the dailies with a points row (the boards' list — DAILIES' order) */
export const POINT_DAILIES = DAILIES.map(d => d.id).filter(id => POINTS[id]);
/** a stored score on its DAY → its points, or null (no row / a score no run makes). The day picks the curve (curveOf — THE RESCORE's line):
 *  every server caller hands the run's own day in (tests/daily-rescore.test.mjs). The OLD curves stop at 100; `r1` has NO CAP (a run past the
 *  100 mark scores its real number — THE DAILIES — PLACE BONUS + NO CAP). `run` = { t } — the run's own time (ms, the server's stamps) for a
 *  `timed` row (THE PASSWORD'S TIME); a row that isn't timed never reads it */
export function dailyPoints(game, score, day, run = null) {
  const row = POINTS[game];
  if (!row || score == null) return null;
  const old = curveOf(day) === 'old', v = old ? row.of(score) : row.r1(score, row.timed ? run : null);
  return v == null ? null : Math.max(0, old ? Math.min(POINTS_MAX, Math.round(v)) : Math.round(v));
}

// ==== THE PLACE BONUS (the owner, Dec 18–19 — docs/games/plan.md "THE DAILIES — PLACE BONUS + NO CAP"): each daily, each day, from PLACE_FROM:
//   1st +15 · 2nd +10 · 3rd +5 by the daily's OWN board order + its tie-breaks (the day's kept top — core/every.js#cmpRows: THE PASSWORD the faster
//   run), COUNTED results only (a HELD one has no place until released; DON'T COUNT out). A place needs that many players that day on that daily:
//   1st 2+ · 2nd 3+ · 3rd 4+. It feeds THE RACE ONLY (the day's total — weekly.js#raceDays): never the daily's own boards, ALL TIME, DAILY BEST, XP.
//   SETTLED by the server once the day is over (api/_lib/daily-places.js) — kept in the player's stats beside the day's points:
//   pstats/{pid}/dp/d/{day}/pb/{game} = { n: place, p: points }
export const PLACE_BONUS = Object.freeze([15, 10, 5]);
/** the players a place needs that day on that daily (1st · 2nd · 3rd) */
export const PLACE_MIN = Object.freeze([2, 3, 4]);
/** the first day with places (THE RESCORE's line — every day before keeps exactly its points) */
export const PLACE_FROM = RESCORE_DAY;
/** the day's COUNTED rows in board order ([{ k }…] — the kept top, DON'T COUNT out) → { [pid]: { n, p } } (none before PLACE_FROM) */
export function placesOf(rows, day) {
  const out = {};
  if (typeof day !== 'string' || day < PLACE_FROM) return out;
  const list = (rows || []).filter(r => r && typeof r.k === 'string' && r.k), n = list.length;
  for (let i = 0; i < PLACE_BONUS.length && i < n; i++) if (n >= PLACE_MIN[i]) out[list[i].k] = { n: i + 1, p: PLACE_BONUS[i] };
  return out;
}
/** a day's bonus points (the sum of its places — THE RACE's day total adds it) */
export const bonusOf = D => Object.values((D && D.pb) || {}).reduce((a, x) => a + (Number(x && x.p) || 0), 0);
/** ONE player's place on one daily's day SET (PURE, idempotent — `pl` null = no place: taken off) → the next dp | null (unchanged / the day not kept) */
export function placeStep(dp0, { game, day, pl = null }) {
  const D0 = dp0 && dp0.d && dp0.d[day];
  if (!D0 || !game) return null;
  const had = D0.pb && D0.pb[game], want = pl && Number(pl.p) > 0 ? { n: Number(pl.n), p: Number(pl.p) } : null;
  if ((!had && !want) || (had && want && Number(had.n) === want.n && Number(had.p) === want.p)) return null;
  const pb = { ...(D0.pb || {}) };
  if (want) pb[game] = want; else delete pb[game];
  const D = { ...D0 };
  if (Object.keys(pb).length) D.pb = pb; else delete D.pb;
  return { ...dp0, d: { ...dp0.d, [day]: D } };
}

// ---- THE PLAYER'S POINTS (pstats/{pid}/dp — server-written inside THE DAILY's own transaction, core/progress.js#dailyStep):
//   d: { [day]: { g: { game: pts }, t } }   the newest KEEP_DAYS days (a run's day is today's or yesterday's — DFIX1 — so a repeat is always seen)
//   w: { [wk]: { t, g: { game: t } } }      the two newest weeks (a Sunday-day run finishing after midnight lands on ITS week)
//   a: { t, n, f, l, g: { game: { t, n, f, l } } }   ALL TIME: the points, the days played, the first + the last daily-day
export const KEEP_DAYS = 16;
const dayN = d => { const y = +d.slice(1, 5), m = +d.slice(5, 7), dd = +d.slice(7, 9); return Math.round(Date.UTC(y, m - 1, dd) / 86400e3); };
/** the Eastern week (core/week.js's key: the Monday) a daily-day belongs to */
export function weekOfDay(day) {
  const n = dayN(day), dow = (new Date(n * 86400e3).getUTCDay() + 6) % 7, mon = new Date((n - dow) * 86400e3);
  return `w${mon.getUTCFullYear()}${String(mon.getUTCMonth() + 1).padStart(2, '0')}${String(mon.getUTCDate()).padStart(2, '0')}`;
}
/** days from a to b inclusive */
export const spanDays = (a, b) => (a && b ? dayN(b) - dayN(a) + 1 : 0);

/**
 * ONE counted daily result into the points (PURE, idempotent — a day + game already scored is a no-op → null). dp = pstats.dp (or null) →
 * the next dp | null
 */
export function pointsStep(dp0, { game, day, pts }) {
  if (pts == null || !game || !day) return null;
  const dp = dp0 || {};
  const d = { ...(dp.d || {}) };
  const D = d[day] ? { ...d[day], g: { ...(d[day].g || {}) } } : { g: {} };
  if (D.g[game] != null) return null;
  const newDay = !d[day];
  D.g[game] = pts; D.t = (D.t || 0) + pts; d[day] = D;
  for (const k of Object.keys(d).sort().slice(0, -KEEP_DAYS)) delete d[k];
  const wk = weekOfDay(day), w = { ...(dp.w || {}) };
  const W = w[wk] ? { ...w[wk], g: { ...(w[wk].g || {}) } } : { t: 0, g: {} };
  W.t += pts; W.g[game] = (W.g[game] || 0) + pts; w[wk] = W;
  for (const k of Object.keys(w).sort().slice(0, -2)) if (k !== wk) delete w[k];   // (never the run's OWN week: THE RELEASE of an older day)
  const a = { t: 0, n: 0, ...(dp.a || {}), g: { ...((dp.a && dp.a.g) || {}) } };
  a.t += pts; if (newDay) a.n += 1;
  a.f = !a.f || day < a.f ? day : a.f; a.l = !a.l || day > a.l ? day : a.l;
  const G = { t: 0, n: 0, ...(a.g[game] || {}) };
  G.t += pts; G.n += 1; G.f = !G.f || day < G.f ? day : G.f; G.l = !G.l || day > G.l ? day : G.l;
  a.g[game] = G;
  return { d, w, a };
}

/** ALL TIME's average of one tally ({ t, n, f, l }) by ALL_TIME_RULE — `span(from, to)` = the days that count between two days (every day) */
export function averageOf(x, rule = ALL_TIME_RULE, span = spanDays) {
  if (!x || !(x.n > 0)) return null;
  const days = rule === 'span' ? Math.max(x.n, span(x.f, x.l)) : x.n;
  return x.t / days;
}

/** a points board's values from the stats: `daily` (all of them) or one daily → { weeks: { [wk]: sum }, all (avg × 100, ranked from MIN_DAYS),
 *  avg, days } — the ALL TIME sort value is the average in hundredths (an integer the database orders). `span` = averageOf's */
export function pointsValues(dp, game = null, span = spanDays) {
  const out = { weeks: {}, all: null, avg: null, days: 0 };
  if (!dp) return out;
  for (const [wk, W] of Object.entries(dp.w || {})) { const v = game ? (W.g || {})[game] || 0 : W.t || 0; if (v > 0) out.weeks[wk] = v; }
  const tally = game ? dp.a && dp.a.g && dp.a.g[game] : dp.a;
  const avg = averageOf(tally, ALL_TIME_RULE, span);
  out.days = (tally && tally.n) || 0;
  out.avg = avg == null ? null : Math.round(avg * 10) / 10;
  out.all = avg != null && out.days >= MIN_DAYS ? Math.round(avg * 100) : null;
  return out;
}

/** THE BACK-FILL (PURE): a player's points rebuilt from the stored COUNTED results (daily = { [game]: { [day]: { r, x } } }) → dp | null.
 *  `kept` = the stats' own days (pstats dp.d): a day + game ALREADY scored keeps ITS stored points (a point once earned never moves — THE
 *  PASSWORD'S TIME read the run's time at the finish, the records here hold none) and its PLACES (`pb` — the settle's, never re-made here) */
export function pointsFromRecords(daily, pid, kept = null) {
  let dp = null;
  const runs = [];
  for (const [game, days] of Object.entries(daily || {})) for (const [day, D] of Object.entries(days || {})) {
    const score = D && D.r && D.r[pid];
    if (score == null || (D.x && D.x[pid])) continue;
    runs.push({ game, day, score });
  }
  runs.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.game < b.game ? -1 : 1));
  const had = (day, game) => { const v = kept && kept[day] && kept[day].g && kept[day].g[game]; return v != null && Number.isFinite(Number(v)) ? Number(v) : null; };
  for (const r of runs) { const k = had(r.day, r.game), pts = k != null ? k : dailyPoints(r.game, r.score, r.day); const nx = pointsStep(dp, { game: r.game, day: r.day, pts }); if (nx) dp = nx; }
  if (dp && kept) for (const [day, D] of Object.entries(kept)) if (D && D.pb && dp.d[day]) dp = { ...dp, d: { ...dp.d, [day]: { ...dp.d[day], pb: D.pb } } };
  return dp;
}
