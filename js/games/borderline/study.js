// BORDERLINE — STUDY, THE RUN (docs/borderline.md "STUDY"): PURE. One continent, every country of it (or THE 50 STATES, every one of them) until name and capital are both right. No clock, no points, nothing asked twice in a row but the last one left. Solo alone
// (solo.js); a match, THE WHOLE WORLD, THE FULL GAME and the daily never load a run of it. The picture: study-show.js. The page: study-page.js.
//   A RECORD (plain, kept on the phone after every answer) = { v, id, won: [keys, as they were won], first: [those right when they were first asked], owed: { key: 'n' (its name, so both come back) | 'c' (only its capital) },
//     left: [the keys still to come, in order], at: { key, q (the question it stands at: 0 name, 1 capital), name (was its name right? null: not asked yet) } | null = all of them are won }
import { TOUCH } from './touch.js';
import { BESIDE } from './state-names.js';
import { landOf, LAND_TIMES } from './choices.js';
import { stopFor, shuffled } from './questions.js';

export const VERSION = 1;
/** a missed one comes back after so many others (or a place or two later, where it would stand beside a neighbour); fewer left: after all of them */
export const BACK = 5, LATER = 2, DEALS = 160;
const near = (a, b) => !!a && !!b && (BESIDE[a] || TOUCH[a].split(' ')).includes(b);      // (a state's key is two capital letters, a country's a word: never the same)

/** THE ORDER: the five levels of the continent (or of the states), easy to hard, mixed inside each; no two neighbours one after the other, as far as that goes; who comes next is chance alone among those that fit (an order that runs into a corner is dealt again) */
export function orderFor(id, r) {
  let best = null; const levels = landOf(id).levels.map(l => l.map(s => s.key));
  for (let go = 0; go < DEALS; go++) {
    const out = []; let bad = 0; for (const l of levels) { const pool = shuffled(l, r); while (pool.length) { let k = pool.findIndex(x => !near(out.at(-1), x)); if (k < 0) { k = 0; bad++; } out.push(pool.splice(k, 1)[0]); } }
    if (!best || bad < best.bad) best = { bad, out }; if (!bad) break;
  }
  return best.out;
}
const stand = (S, key) => { S.at = key ? { key, q: S.owed[key] === 'c' ? 1 : 0, name: S.owed[key] === 'c' ? true : null } : null; return S; };
export function newStudy(id, r = Math.random) { const left = orderFor(id, r); return stand({ v: VERSION, id, won: [], first: [], owed: {}, left, at: null }, left.shift()); }

/** what was kept → a record that holds together, or null: whatever else stands there starts over */
export function readStudy(id, v) {
  try {
    if (!v || v.v !== VERSION || v.id !== id) return null; const all = landOf(id).all.map(s => s.key), known = new Set(all), list = x => (Array.isArray(x) && x.every(k => known.has(k)) && new Set(x).size === x.length ? [...x] : null), won = list(v.won), first = list(v.first), left = list(v.left); if (!won || !first || !left) return null;
    const W = new Set(won), owed = {}; for (const [k, w] of Object.entries(v.owed || {})) { if (!known.has(k) || W.has(k) || !['n', 'c'].includes(w)) return null; owed[k] = w; } if (first.some(k => !W.has(k))) return null;
    const at = v.at && known.has(v.at.key) && [0, 1].includes(v.at.q) && [true, false, null].includes(v.at.name) && (v.at.q === 1) === (v.at.name !== null) ? { key: v.at.key, q: v.at.q, name: v.at.name } : null, here = [...won, ...left, ...(at ? [at.key] : [])];
    if (here.length !== all.length || new Set(here).size !== all.length || (!at && left.length) || (v.at && !at)) return null; return { v: VERSION, id, won, first, owed, left, at };
  } catch { return null; }
}
export const sizeOf = S => landOf(S.id).all.length, doneWith = S => !S.at;
/** has it begun: is anything answered at all */
export const begun = S => !!S && (S.won.length > 0 || Object.keys(S.owed).length > 0 || !!(S.at && S.at.q === 1 && S.at.name !== null));
/** the place after this one: known before this one is answered, unless this one is the last there is */
export const nextKey = S => S.left[0] || null;
/** the next `n` in the queue: a map never tells their names */
export const coming = (S, n = 5) => S.left.slice(0, n);

/** THE ANSWER to the question it stands at (its name, or its capital) → a new record; after the capital it stands at the next place already */
export function tell(S0, ok) {
  const S = { ...S0, won: [...S0.won], first: [...S0.first], owed: { ...S0.owed }, left: [...S0.left], at: S0.at && { ...S0.at } }, A = S.at; if (!A) return S; const k = A.key;
  if (A.q === 0) { A.q = 1; A.name = !!ok; if (!ok) S.owed[k] = 'n'; return S; }
  if (ok && A.name) { if (!S.owed[k]) S.first.push(k); delete S.owed[k]; S.won.push(k); } else {
    S.owed[k] = A.name ? 'c' : 'n'; let i = Math.min(BACK, S.left.length); for (let j = i; j <= Math.min(BACK + LATER, S.left.length); j++) if (!near(S.left[j - 1], k) && !near(k, S.left[j])) { i = j; break; } S.left.splice(i, 0, k);
  }
  return stand(S, S.left.shift());
}

// ---- AS A RUN (stop.js plays it: `free` = no clock, its own times)
/** how long the ways take (ms): `first` = a sitting's first place: the big spin (THE 50 STATES: the flight and the light, the round's own times: the run carries them, `times`) · `near` = out just far enough, over, in · `whole` = every fifth place, and before the last one comes again: the whole continent, held so its names can be read */
export const WAY = Object.freeze({ first: Object.freeze({ spin: LAND_TIMES.spin.first, look: LAND_TIMES.look.first, drop: LAND_TIMES.drop.first }), near: Object.freeze({ spin: 600, look: 0, drop: 1020 }), whole: Object.freeze({ spin: 700, look: 1500, drop: 1220 }) });
export const EVERY = 5, TURN = 1200, TOLD = Object.freeze([900, 1200]), OUT = 1200, WAVE = 1500;
/** which way leads to the place a run stands at */
export const wayOf = r => (r.i === 0 ? 'first' : r.i % EVERY === 0 || r.stops[r.i].again ? 'whole' : 'near');
/** a step's own length; undefined: stop.js's. A miss stays until a tap (`go`: there was one), a question for as long as it takes · `calm`: reduced motion, no wave at the end */
export function longFor(r) {
  switch (r.phase) { case 'spin': case 'look': case 'drop': { const w = wayOf(r); return w === 'first' && r.times ? r.times[r.phase].first : WAY[w][r.phase]; } case 'q': return Infinity; case 'tell': return r.go ? 0 : r.ok ? TOLD[r.q] : Infinity; case 'turn': return TURN; case 'home': return r.calm ? 500 : OUT + WAVE; default: return undefined; }
}
/** the place a record stands at, as a run plays it (its buttons mixed anew). `only`: its capital alone · `again`: the one just asked, for it is the last */
export function placeFor(S, r = Math.random, before = null) { const { key, q } = S.at; return { ...stopFor(landOf(S.id).all.find(s => s.key === key), r), only: q === 1, again: key === before }; }
/** one more place in a run that is on: its marks, its picks and its times grow with it */
export function grow(run, stop) { run.stops.push(stop); run.marks.push([null, null]); run.picks.push([null, null]); run.used.push([0, 0]); }

/**
 * THE BOOK: the records of the four continents and of the fifty states. `store` = { get(), set(text) } (the phone's own, or the lab's); one that refuses keeps them for this visit. Read once.
 */
export function studyBook(store = {}, r = Math.random) {
  let all = {}; try { const v = JSON.parse(store.get() || '{}'); if (v && typeof v === 'object' && !Array.isArray(v)) all = { ...v }; } catch { all = {}; }
  const S = new Map(), of = id => { if (!S.has(id)) S.set(id, readStudy(id, all[id]) || newStudy(id, r)); return S.get(id); }, keep = (id, v) => { S.set(id, v); all[id] = v; try { store.set(JSON.stringify(all)); } catch { /* private mode: this visit */ } return v; };
  return { of, keep, tell: (id, ok) => keep(id, tell(of(id), ok)), over: id => keep(id, newStudy(id, r)) };
}
/** THE LAB's: a study with a share of it won (every fourth of them not at once) and up to three owed among the next ones, as it would stand after a few misses; `share` 0 … 1, one country at least is left · `lead`: this one is asked first */
export function partly(id, share, r = Math.random, lead = null) {
  const all = orderFor(id, r).filter(k => k !== lead), won = all.splice(0, Math.min(all.length - (lead ? 0 : 1), Math.round(all.length * share))), owed = {}; if (won.length) [2, 4, 5].forEach((i, k) => { if (all[i]) owed[all[i]] = k === 1 ? 'n' : 'c'; }); const at = lead || all.shift();
  return stand({ v: VERSION, id, won, first: won.filter((_, i) => i % 4 !== 2), owed, left: all, at: null }, at);
}
