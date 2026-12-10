// SIDEWAYS — HOT STREAK (P4D — docs/sideways.md "HOT STREAK"; the owner's notes: docs/games/plan.md "SIDEWAYS — HOT STREAK + THE ICON (Dec 6)").
// FUN, NOT DIFFICULTY: a count the run's OWN events drive — LOOK + SOUND ONLY. Never the speed, never the score (CORNERS), never the hash,
// never the proof's verdict, never a board. PURE + INTEGERS ONLY + CROSS-ENGINE SAFE (the lint reads it, as the engine): the same streak on
// every engine, live or replayed (the end screen's BEST STREAK is the judge's own replay — a refresh shows the same number).
//   +1   a PERFECT corner (the engine's K.pf) · a NEAR MISS on a car (the engine's K.nm) · 7A: a CLEAN JUMP (the engine's K.jn — its landing)
//   HOLD a corner whose exit was judged NOT perfect (the engine's K.pj − K.pf): the count STAYS (P5 — THE HOT STREAK FIX, the owner's
//        run: 18 PERFECTS in 37 corners gave BEST STREAK 3 — P4D's one-level-down wiped every streak at HOT; docs/games/plan.md
//        "SIDEWAYS — GO-LIVE (Dec 6)")
//   0    a BARRIER SCRAPE: the car's outermost corner within STREAK.gapCm of the barrier (its foot SHOULDER past the edge line — the view's
//        sparks' own test, in whole numbers: the model's half box turned by the nose's angle off the road). Once a scrape: the next only
//        after the car has come STREAK.offCm clear (the sparks' own hysteresis)
// THE LEVELS: HOT ≥ 3 · ON FIRE ≥ 6 · NUCLEAR ≥ 10 (STREAK.at). BEST STREAK = the highest count of the run.
// In one tick the gains come first, then a scrape (a fault always has the last word).
//   createStreak() · resetStreak(S) · streakStep(S, K, C) (after the engine's step — engine.js#tick does it) · levelOf(n)
import { sinA, cosA, SIN_SHIFT } from './tables.js';
import { MASK } from './course.js';
import { FP, STREAK, CHASE } from './tuning.js';

const cm = v => Math.floor(v * FP / 100);
const HL = cm(STREAK.box[0]), HW = cm(STREAK.box[1]), WALL = cm(STREAK.wallCm), GAP = cm(STREAK.gapCm), OFF = cm(STREAK.offCm);
const AT = STREAK.at;
/** THE SCRAPE's test (the view's sparks' own, in whole numbers): how far the car's outermost corner is from the barrier (FP — the model's half
 *  box turned by the nose's angle off the road) — under `SCRAPE_GAP` = a scrape, over `SCRAPE_OFF` = clear again. 7B: THE COP CHASE reads
 *  the same test (engine.js#chaseStep) — ONE place */
export const SCRAPE_GAP = GAP, SCRAPE_OFF = OFF;
export function scrapeGap(K, C) {
  const m = K.idx & MASK, a = K.h - C.ph[m], s = sinA(a), c = cosA(a);
  const reach = (HW * (c < 0 ? 0 - c : c) + HL * (s < 0 ? 0 - s : s)) >> SIN_SHIFT;
  const lat = K.lat < 0 ? 0 - K.lat : K.lat;
  return C.pw[m] + WALL - (lat + reach);
}
/** the level of a count: 0 none · 1 HOT · 2 ON FIRE · 3 NUCLEAR */
export function levelOf(n) { let l = 0; for (let i = 0; i < AT.length; i++) if (n >= AT[i]) l = i + 1; return l; }
/** WHY the last change: 0 none · 1 a gain · 2 (P4D's level-down — never since P5: a corner not perfect HOLDS the count) · 3 a scrape */
export const W_UP = 1, W_DOWN = 2, W_SCRAPE = 3;
/**
 * THE STREAK's record: `n` the count · `lvl` its level · `best` BEST STREAK · `pf` `nm` `pj` the car's counters as last seen · `scr` scraping
 * (1) · `why` the last change (W_*) · `ups` `downs` `resets` how many level-ups / level-downs / scrapes that cost a count (the view's
 * clocks: a frame of several ticks sees each; a scrape's drop is a reset, never a level-down) · `tick` the tick of the last change
 */
export function createStreak() { return { n: 0, lvl: 0, best: 0, pf: 0, nm: 0, pj: 0, jn: 0, es: 0, scr: 0, why: 0, ups: 0, downs: 0, resets: 0, tick: -1 }; }
export function resetStreak(S) { S.n = 0; S.lvl = 0; S.best = 0; S.pf = 0; S.nm = 0; S.pj = 0; S.jn = 0; S.es = 0; S.scr = 0; S.why = 0; S.ups = 0; S.downs = 0; S.resets = 0; S.tick = -1; return S; }

function setN(S, n, why, t) {
  const was = S.lvl, l = levelOf(n);
  S.n = n; S.lvl = l; S.why = why; S.tick = t;
  if (n > S.best) S.best = n;
  if (l > was) S.ups++; else if (l < was && why === W_DOWN) S.downs++;
}

/** ONE TICK of the streak, after the engine's step of car K on course C */
export function streakStep(S, K, C) {
  const t = K.t;
  // ---- the gains: a PERFECT (judged by the step) · a NEAR MISS (traffic.js) · 7A: a CLEAN JUMP (the landing — engine.js#jumpStep)
  // (7B — ESCAPED: the cop gave up at the bridge → + CHASE.streak)
  const g = (K.pf - S.pf) + (K.nm - S.nm) + ((K.jn | 0) - S.jn) + ((K.ces | 0) - S.es) * CHASE.streak;
  S.pf = K.pf; S.nm = K.nm; S.pj = K.pj; S.jn = K.jn | 0; S.es = K.ces | 0;
  if (g > 0) setN(S, S.n + g, W_UP, t);
  // ---- a corner NOT perfect: the count HOLDS (P5 — THE HOT STREAK FIX; `pj` still followed, nothing reads it here)
  // ---- THE SCRAPE: the outermost corner of the car against the barrier (the edge line + SHOULDER) — not on the tick the run ended
  // (the car going OUT crosses the barrier: THE CRASH, never a scrape; K.st 0 = still driving — engine.js#ST_RUN)
  if (K.st !== 0 || K.jf > 0) return;   // (7A: in the air nothing scrapes)
  const gap = scrapeGap(K, C);
  if (S.scr) { if (gap > OFF) S.scr = 0; }
  else if (gap < GAP) {
    S.scr = 1;
    if (S.n > 0) { S.n = 0; S.lvl = 0; S.why = W_SCRAPE; S.tick = t; S.resets++; }
  }
}
