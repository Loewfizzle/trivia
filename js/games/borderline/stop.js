// BORDERLINE — THE STEPS + THE CLOCK (docs/borderline.md "ONE RUN"): PURE. Every step has one length, a question's is its clock. The caller asks `step(run, now)` once a frame and
// gets what BEGAN; the picture follows from the step, never the other way round.
//   open → [ spin → look → drop → ask → q → held → tell → turn → ask → q → held → tell ] × countries
//        → fly → fask → find → fheld → show → gold → [ hop → ask → q → held → tell ] × states → home → end
// THE CLOCK runs in `q` (8 s) and `find` (25 s for all five) only: never in an animation. A page that was away (a gap of a second or more between two frames): a question's clock kept
// running — past its end it is settled with what is there, shown from its start; an animation waits where it was. No question ever begins unseen.
export const CLOCK = 8000, FIND = 25000, PULSE = 3000, HOLD = 300, GAP = 1000, SKIP_AFTER = 200, EACH = 700;
/** what each step takes. The spin (first / middle / last), then a look at the whole globe, then the drop */
export const LONG = Object.freeze({ spin: { first: 3250, hop: 1050, last: 2300 }, look: 900, drop: 1900, ask: 380, turn: 2100, right: 1500, wrong: 4000, fly: 2500, show: 5 * EACH + 1500, gold: 2000, hop: { first: 1200, then: 500 }, home: 1900 });
export const kindOf = (i, n) => (i === 0 ? 'first' : i === n - 1 ? 'last' : 'hop');
const CLOCKED = { q: CLOCK, find: FIND };

/** `deck` = { stops, states } (questions.js#deal). marks = [first half, second half] per country, then per state; used = the answering time (ms) */
export function createRun({ stops = [], states = [] }, now = 0) {
  return {
    stops, states, order: states.map((_, i) => i).sort((a, b) => states[a].cap - states[b].cap || a - b), phase: 'open', at: now, last: now, leg: 0, i: 0, q: 0, j: 0, pick: -1, ok: false, late: false, n: 0,
    marks: stops.map(() => [null, null]), used: stops.map(() => [0, 0]), smarks: states.map(() => [null, null]), sused: states.map(() => 0),
    find: { put: states.map(() => null), cur: 0, chosen: false, used: 0, late: false },
  };
}
/** the state whose capital is asked now */
export const stateNow = r => r.states[r.order[r.j]];
export const askOf = r => (r.leg ? stateNow(r).ask : r.stops[r.i].asks[r.q]);
/** how long the step that is on takes (ms); one that waits for the player: for ever */
export function longOf(r) {
  switch (r.phase) {
    case 'spin': return LONG.spin[kindOf(r.i, r.stops.length)];
    case 'q': case 'find': return CLOCKED[r.phase]; case 'held': case 'fheld': return HOLD; case 'tell': return r.ok ? LONG.right : LONG.wrong;
    case 'fask': return LONG.ask; case 'hop': return r.j ? LONG.hop.then : LONG.hop.first;
    case 'open': case 'end': return Infinity; default: return LONG[r.phase];
  }
}
const enter = (r, phase, at) => { r.phase = phase; r.at = at; r.n++; if (phase === 'ask') { r.pick = -1; r.ok = r.late = false; } return phase; };
/** the step after this one (`ready(i)`: is that stop's map here — 'usa' = America's? What is on stays until it is) → the new step's name, or null: not yet */
function next(r, at, ready) {
  switch (r.phase) {
    case 'spin': return enter(r, 'look', at);
    case 'look': return enter(r, 'drop', at);
    case 'drop': r.q = 0; return enter(r, 'ask', at);
    case 'ask': return enter(r, 'q', at);
    case 'q': return settle(r, -1, CLOCK, at);
    case 'held': return enter(r, 'tell', at);
    case 'tell':
      if (r.leg) { if (r.j + 1 >= r.states.length) return enter(r, 'home', at); r.j++; return enter(r, 'hop', at); }
      if (r.q === 0) return enter(r, 'turn', at);
      if (r.i + 1 >= r.stops.length) return r.states.length ? fly(r, at, ready) : enter(r, 'home', at);
      if (ready && !ready(r.i + 1)) return null;
      r.i++; r.q = 0; return enter(r, 'spin', at);
    case 'turn': r.q = 1; return enter(r, 'ask', at);
    case 'fly': return enter(r, 'fask', at);
    case 'fask': return enter(r, 'find', at);
    case 'find': return settleFind(r, FIND, at);
    case 'fheld': return enter(r, 'show', at);
    case 'show': return enter(r, 'gold', at);
    case 'gold': r.j = 0; return enter(r, 'hop', at);
    case 'hop': return enter(r, 'ask', at);
    case 'home': return enter(r, 'end', at);
    default: return null;
  }
}
function fly(r, at, ready) { if (ready && !ready('usa')) return null; r.leg = 1; r.j = 0; r.q = 1; return enter(r, 'fly', at); }
const within = (ms, most) => Math.round(Math.max(0, Math.min(most, ms)));
function settle(r, pick, ms, at) {
  r.pick = pick; r.late = pick < 0; r.ok = pick === askOf(r).right; const used = within(ms, CLOCK);
  if (r.leg) { r.smarks[r.order[r.j]][1] = r.ok; r.sused[r.order[r.j]] = used; } else { r.marks[r.i][r.q] = r.ok; r.used[r.i][r.q] = used; }
  return enter(r, 'held', at);
}
function settleFind(r, ms, at) { const f = r.find; f.used = within(ms, FIND); f.late = ms >= FIND; f.cur = -1; f.chosen = false; r.states.forEach((s, i) => { r.smarks[i][0] = f.put[i] === s.key; }); return enter(r, 'fheld', at); }
/** once a frame → the steps that began since the last one (usually none) */
export function step(r, now, ready = null) {
  const gap = now - r.last, away = gap >= GAP, began = []; r.last = now;
  if (away && !CLOCKED[r.phase]) { r.wait = false; if (longOf(r) !== Infinity) r.at += gap; return began; }
  while (now - r.at >= longOf(r)) {
    const end = r.at + longOf(r), p = next(r, away || r.wait ? now : end, ready);      // (a step that had to wait for its map begins when it came, never in the past)
    r.wait = !p; if (!p) break;
    began.push(p);
  }
  return began;
}
/** START (or a flick) → true */
export function start(r, now, ready = null) {
  if (r.phase !== 'open') return false;
  if (!r.stops.length) { if (!r.states.length || !fly(r, now, ready)) return false; r.last = now; return true; }
  if (ready && !ready(0)) return false;
  r.last = now; r.i = 0; r.q = 0; enter(r, 'spin', now); return true;
}
/** an answer: only while the clock runs; it locks at once → true */
export function answer(r, i, now) {
  if (r.phase !== 'q' || !(i >= 0 && i < askOf(r).choices.length)) return false;
  const ms = now - r.at; if (ms >= CLOCK) return false;
  r.last = now; settle(r, i, ms, now); return true;
}

// ---- FIND 5 STATES. `put[i]` = the state name i stands on (a key) or null; `cur` = the name that is lit (−1: all are placed); `chosen` = the player picked that name himself
const finding = (r, now) => r.phase === 'find' && now - r.at < FIND;
const nextFree = (f, from) => { for (let k = 1; k <= f.put.length; k++) { const i = (from + k) % f.put.length; if (f.put[i] == null) return i; } return -1; };
export const placed = r => r.find.put.length > 0 && r.find.put.every(Boolean);
/** a tap on a name: it is the lit one now → true */
export function choose(r, i, now) { const f = r.find; if (!finding(r, now) || !(i >= 0 && i < f.put.length)) return false; f.cur = i; f.chosen = true; return true; }
/** a tap on a state → 'place' | 'swap' | 'lift' | null. A placed state is lifted off — unless the player chose a name for it: then the two names change places */
export function tapState(r, key, now) {
  const f = r.find; if (!finding(r, now) || !key) return null;
  const on = f.put.indexOf(key);
  if (on >= 0 && (!f.chosen || f.cur < 0 || on === f.cur)) { f.put[on] = null; f.cur = on; f.chosen = false; return 'lift'; }
  if (f.cur < 0) return null;
  const was = f.put[f.cur]; if (on >= 0) f.put[on] = was;
  f.put[f.cur] = key; f.cur = nextFree(f, f.cur); f.chosen = false; return on >= 0 ? 'swap' : 'place';
}
/** LOCK IN: only when all five are placed → true */
export function lockIn(r, now) { if (!finding(r, now) || !placed(r)) return false; r.last = now; settleFind(r, now - r.at, now); return true; }
/** THE REVEALS, one by one: how many of the five are shown */
export const shownOf = (r, now) => (r.phase === 'show' ? Math.min(r.states.length, Math.floor((now - r.at) / EACH) + 1) : 0);

/** a tap on the picture: a reveal and the changes go straight on (not in their first moment: the answer's own double tap); everything else plays on → the step that began, 'all' (the
 *  five reveals are all shown now), or null */
export function skip(r, now, ready = null) {
  if (!['tell', 'turn', 'show', 'gold'].includes(r.phase) || now - r.at < SKIP_AFTER) return null;
  r.last = now; if (r.phase === 'show' && now - r.at < EACH * r.states.length) { r.at = now - EACH * r.states.length; return 'all'; }
  return next(r, now, ready);
}
/** the clock on the screen: ms left (full before it starts, what was left once it is locked) */
export function leftOf(r, now) {
  if (r.phase === 'find') return Math.max(0, FIND - (now - r.at)); if (r.phase === 'fask' || r.phase === 'fly') return FIND; if (r.phase === 'fheld' || r.phase === 'show') return FIND - r.find.used;
  return r.phase === 'q' ? Math.max(0, CLOCK - (now - r.at)) : r.phase === 'held' || r.phase === 'tell' ? CLOCK - (r.leg ? r.sused[r.order[r.j]] : r.used[r.i][r.q]) : CLOCK;
}
export const clockOf = r => (['fly', 'fask', 'find', 'fheld', 'show'].includes(r.phase) ? FIND : CLOCK);
/** how far into the step, 0 … 1 */
export const partOf = (r, now) => { const l = longOf(r); return l === Infinity ? 0 : Math.max(0, Math.min(1, (now - r.at) / l)); };
/** THE SCORE: { right, of, ms, rows: [countries, capitals, states, state capitals] (each: five true / false, or empty) } */
export function scoreOf(r) {
  const col = (m, k) => m.map(x => x[k] === true), rows = [col(r.marks, 0), col(r.marks, 1), col(r.smarks, 0), col(r.smarks, 1)];
  return { right: rows.flat().filter(Boolean).length, of: rows.flat().length, ms: r.used.flat().reduce((a, b) => a + b, 0) + r.sused.reduce((a, b) => a + b, 0) + r.find.used, rows };
}
