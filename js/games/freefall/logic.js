// FREEFALL — THE RUN's WORDS, SEEDS, AREAS + SCORING (F1 — … logic.js#1
import { hashString } from '../../core/rng.js';
import { TICK_HZ, AREAS, GEN } from './tuning.js';

/** THE END's WORDS — one table (the lab, the end screen, the share card all read it) */
export const END_WORDS = Object.freeze({
  red: 'HIT THE RED',
  dark: 'THE LIGHTS WENT OUT',
  made: 'THE BOTTOM', // logic.js#10
  cap: 'OFF THE CHARTS',   // logic.js#11
});
/** a result → its words ('' = the run is still going) */
export const endWords = result => { const c = result && result.cause; return typeof c === 'string' && Object.prototype.hasOwnProperty.call(END_WORDS, c) ? END_WORDS[c] : ''; };   // (the table's own words only: never 'constructor')

// THE SEED IS PICKED AFTER GO … logic.js#6
export const seedOf = (code, matchId, go) => `f${hashString(`${code}:${matchId}:${go}`).toString(36)}${hashString(`ff:${go}:${matchId}:${code}`).toString(36)}`;
// a tick ↔ a clock: tick 0 = `t0` (ms) — the ONE mapping … logic.js#3
export const tickOf = (ms, t0) => Math.round((ms - t0) * TICK_HZ / 1000) + 0;   // (+ 0: never a negative zero)

// THE AREAS — by floor (pure, … logic.js#7
// MAGMA B — THE MAGMA CORE (floor 250 on): a VIEW area only — the walls, the floors' look, the banner, the end card's words. The rules'
// AREAS (tuning.js — the engine's `area` events) never hold it: no run's events change. VIEW_AREAS = the rules' + it.
export const MAGMA_FROM = 250;
export const VIEW_AREAS = Object.freeze([...AREAS, Object.freeze({ id: 'magma', from: MAGMA_FROM, name: 'THE MAGMA CORE' })]);
const indexIn = (L, floor) => { let k = 0; for (let i = 1; i < L.length; i++) if (floor >= L[i].from) k = i; return k; };
/** THE RULES' area of a floor (the engine's `area` events — tuning.js#AREAS: never THE MAGMA CORE) */
export const areaIndex = floor => indexIn(AREAS, floor);
/** the VIEW's area of a floor (VIEW_AREAS: THE MAGMA CORE from 250 — the walls, the palettes, the banners, the words) */
export const viewAreaIndex = floor => indexIn(VIEW_AREAS, floor);
export function areaOf(floor) {
  const k = viewAreaIndex(floor), A = VIEW_AREAS[k];
  return { id: A.id, name: A.name, from: A.from, index: k, lap: k >= 6 ? Math.floor((floor - A.from) / GEN.lap.every) + 1 : 0 };
}

// THE ARRIVALS (F3 — the banners): the floor the NEXT area … logic.js#4
export function nextArrival(floor) {
  // (MAGMA B: THE TRENCH's laps run to THE MAGMA CORE at 250 — which then laps on its own, every 40 from 250)
  const L = GEN.lap.every;
  for (let i = 0; i < VIEW_AREAS.length; i++) {
    const A = VIEW_AREAS[i], end = i + 1 < VIEW_AREAS.length ? VIEW_AREAS[i + 1].from : Infinity;
    if (A.from > floor) return A.from;
    if (i >= 6 && floor < end) { const n = A.from + (Math.floor((floor - A.from) / L) + 1) * L; return n < end ? n : end; }
  }
  return floor + 1;
}
/** is `floor` an arrival — an area's first floor, a trench lap's first floor? */
export const isArrival = floor => Number.isSafeInteger(floor) && floor > 0 && nextArrival(floor - 1) === floor;
/** an arrival's words: { name: 'THE SPEAKEASY', sub: 'FLOOR 80' } — THE TRENCH's later laps: 'LAP 2 · FLOOR 241' */
export function arrivalWords(floor) { const a = areaOf(floor); return { name: a.name, sub: a.lap > 1 ? `LAP ${a.lap} · FLOOR ${floor}` : `FLOOR ${floor}` }; }

/** THE FEATS' names (F3's cards) */
export const FEAT_NAMES = Object.freeze({ reachedHarbor: 'SPLASHDOWN', terminal: 'TERMINAL VELOCITY', reachedBottom: 'ROCK BOTTOM' });
/** a result's feats as a row carries them: 'reachedHarbor terminal' ('' = none) */
export const featsOf = r => Object.keys((r && r.feats) || {}).filter(k => r.feats[k]).join(' ');

// THE RANKING (F5C — THE TIE-BREAK, … logic.js#8
export const rankCompare = (a, b) => (b.floor - a.floor) || (a.tick - b.tick) || ((b.blazes || 0) - (a.blazes || 0));
// rows { uid, floor, tick, blazes } → [{ uid, rank, floor, … logic.js#5
export function standings(rows) {
  const n = v => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
  const list = (rows || []).map(r => ({ uid: r.uid, floor: n(r.floor), tick: n(r.tick), blazes: n(r.blazes) }));
  list.sort((a, b) => rankCompare(a, b) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0));
  let rank = 0;
  return list.map((r, i) => {
    if (!i || rankCompare(list[i - 1], r) !== 0) rank = i + 1;
    return { uid: r.uid, rank, floor: r.floor, tick: r.tick, blazes: r.blazes };
  });
}

// F4A — a GAME's standings (the … logic.js#9
export function gameStandings(game) {
  const res = (game && game.results) || {};
  return standings(Object.keys((game && game.participants) || {}).map(uid => { const r = res[uid] || {}; return { uid, floor: r.f, tick: r.t, blazes: r.bl }; })).map(r => ({ ...r, score: r.floor }));
}
/** one player = SOLO (endless) · a room = THE MATCH (F4B) */
export const modeOf = participants => (Object.keys(participants || {}).length === 1 ? 'solo' : 'match');
