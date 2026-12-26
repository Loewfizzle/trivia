// BORDERLINE — THE STEPS + THE CLOCK (docs/borderline.md "ONE RUN"): PURE. Every step has one length, a question's is its clock. The caller asks `step(run, now)` once a frame and
// gets what BEGAN; the picture follows from the step, never the other way round.
//   open → [ spin → look → drop → ask → q → held → tell → turn → ask → q → held → tell ] × countries
//        → fly → fask → find → fheld → show → gold → [ hop → ask → q → held → tell ] × states → home → end
// A RUN JUDGED ELSEWHERE (`far`: steps.js, the daily's server) knows only the step it is at: `held` / `fheld` stay until the verdict is there (`told`). Everything else is the same run.
// THE CLOCK runs in `q` (10 s for a country's name, 8 s for a capital) and `find` (45 s for all five) only: never in an animation. A page that was away (a gap of a second or more between two frames): a question's clock kept
// running — past its end it is settled with what is there, shown from its start; an animation waits where it was. No question ever begins unseen.
// A MATCH (`pace`: match/source.js; null everywhere else — the lab, solo and the daily never read a line of it): everybody's steps stand on ONE clock. `pace` = { open: when the question opens, ends: when its clock is out,
// due: when its answer is told, tell: how long, if not the longest there is } on this phone's clock: every reveal takes the same time for everybody, nothing is skipped, and a phone that was away catches up instead of going on where it was.
// STUDY (`free`: study.js#longFor; null everywhere else): no clock — a question waits as long as it takes, there is no "no answer" —, its own lengths, and places that are added while it is on. A place may be a capital alone (`only`): its drop ends in that question.
// ITS OWN TIMES (`times`: choices.js#timesOf, a continent's; null everywhere else): how long the spin, the look and the drop take, by kind. The daily never sets it: the numbers below are its own.
export const CLOCK = 8000, NAME = 10000, FIND = 45000, PULSE = 3000, HOLD = 300, GAP = 1000, SKIP_AFTER = 200;
/** THE SIXTEEN STEPS: 0–9 five countries (name it, its capital) · 10 the five states · 11–15 their capitals. THE ONE RULE of how long a step's clock is: the lab, the daily's page and the server ask here */
export const FIND_AT = 10, STEPS = 16, limitOf = k => (k === FIND_AT ? FIND : k < FIND_AT && !(k & 1) ? NAME : CLOCK);
/** a state's reveal: a right one, a miss (time to read two names) · then a beat to look at all five */
export const EACH = Object.freeze({ right: 700, miss: 2000, beat: 1500 });
/** what each step takes. THE CASINO SPIN (first / middle / last: casino.js), then a look at the whole globe, then the drop · `named`: a right country, with its neighbours' names · `fask`: the five names stand there before their clock starts */
export const LONG = Object.freeze({ spin: { first: 3500, hop: 1900, last: 2800 }, look: 900, drop: 1900, ask: 380, turn: 2100, right: 1500, named: 2500, wrong: 4000, fly: 2500, fask: 1100, gold: 2000, hop: { first: 1500, then: 800 }, home: 1900 });
export const kindOf = (i, n) => (i === 0 ? 'first' : i === n - 1 ? 'last' : 'hop');
const CLOCKED = ['q', 'find'], FINDING = ['fly', 'fask', 'find', 'fheld', 'show'];
/** the clock of the question a run is at (on the way to a capital: that one's) */
export const clockOf = r => limitOf(FINDING.includes(r.phase) ? FIND_AT : r.leg ? FIND_AT + 1 : r.phase === 'turn' ? 1 : r.q);

/** `deck` = { stops, states } (questions.js#deal) · `pace`: a match's own clock (above). marks = [first half, second half] per country, then per state; picks, spicks = what was tapped (a choice's number, −1: nothing; a state's own is find.put): the end screen tells it; used = the answering time (ms) */
export function createRun({ stops = [], states = [], far = false, pace = null, times = null, free = null }, now = 0) {
  return {
    far, pace, times, free, told: false, stops, states, order: states.map((_, i) => i).sort((a, b) => states[a].cap - states[b].cap || a - b), phase: 'open', at: now, last: now, leg: 0, i: 0, q: 0, j: 0, pick: -1, ok: false, late: false, n: 0,
    marks: stops.map(() => [null, null]), picks: stops.map(() => [null, null]), spicks: states.map(() => null), used: stops.map(() => [0, 0]), smarks: states.map(() => [null, null]), sused: states.map(() => 0),
    find: { put: states.map(() => null), cur: 0, chosen: false, used: 0, late: false },
  };
}
/** the state whose capital is asked now */
export const stateNow = r => r.states[r.order[r.j]];
export const askOf = r => (r.leg ? stateNow(r).ask : r.stops[r.i].asks[r.q]);
/** how long the step that is on takes (ms); one that waits for the player: for ever */
export function longOf(r) {
  if (r.free) { const l = r.free(r); if (l !== undefined) return l; }
  if (r.pace) switch (r.phase) {
    case 'ask': case 'fask': return Math.max(0, r.pace.open - r.at); case 'q': case 'find': return Math.max(0, r.pace.ends - r.at);
    case 'held': case 'fheld': return r.told ? Math.max(0, r.pace.due - r.at) : Infinity; case 'tell': return r.pace.tell || LONG.wrong;
  }
  if (r.times && r.times[r.phase]) return r.times[r.phase][kindOf(r.i, r.stops.length)];
  switch (r.phase) {
    case 'spin': return LONG.spin[kindOf(r.i, r.stops.length)];
    case 'q': case 'find': return clockOf(r); case 'held': case 'fheld': return HOLD; case 'tell': return !r.ok ? LONG.wrong : r.leg || r.q ? LONG.right : LONG.named;
    case 'show': return toldAt(r, r.states.length) + EACH.beat; case 'hop': return r.j ? LONG.hop.then : LONG.hop.first;
    case 'open': case 'end': return Infinity; default: return LONG[r.phase];
  }
}
const enter = (r, phase, at) => { r.phase = phase; r.at = at; r.n++; if (phase === 'ask') { r.pick = -1; r.ok = r.late = r.told = false; } return phase; };
/** a run that is taken up somewhere in the middle (steps.js#land) */
export const enterAt = (r, phase, at, now) => { enter(r, phase, at); r.last = now; r.wait = false; return phase; };
/** the step after this one (`ready(i)`: is that stop's map here — 'usa' = America's? What is on stays until it is) → the new step's name, or null: not yet */
function next(r, at, ready, resting) {
  switch (r.phase) {
    case 'spin': return enter(r, 'look', at);
    case 'look': return enter(r, 'drop', at);
    case 'drop': r.q = r.stops[r.i].only ? 1 : 0; return enter(r, 'ask', at);
    case 'ask': return enter(r, 'q', at);
    case 'q': return settle(r, -1, clockOf(r), at);
    case 'held': return r.far && !r.told ? null : enter(r, 'tell', at);
    case 'tell':
      if (r.leg) { if (r.j + 1 >= r.states.length) return enter(r, 'home', at); r.j++; return enter(r, 'hop', at); }
      if (r.q === 0) return enter(r, 'turn', at);
      if (r.i + 1 >= r.stops.length) return r.states.length ? fly(r, at, ready) : enter(r, 'home', at);
      if (ready && !ready(r.i + 1)) return null;
      r.i++; r.q = 0; return enter(r, 'spin', at);
    case 'turn': r.q = 1; return enter(r, 'ask', at);
    case 'fly': return enter(r, 'fask', at);
    case 'fask': return enter(r, 'find', at);
    case 'find': rest(r, resting); return settleFind(r, FIND, at);
    case 'fheld': return r.far && !r.told ? null : enter(r, 'show', at);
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
  r.pick = pick; r.late = pick < 0; r.ok = !r.far && pick === askOf(r).right; const used = within(ms, clockOf(r));
  if (r.leg) r.spicks[r.order[r.j]] = pick; else r.picks[r.i][r.q] = pick; const m = r.far ? [] : r.leg ? r.smarks[r.order[r.j]] : r.marks[r.i]; if (r.leg) { m[1] = r.ok; r.sused[r.order[r.j]] = used; } else { m[r.q] = r.ok; r.used[r.i][r.q] = used; }
  return enter(r, 'held', at);
}
function settleFind(r, ms, at) { const f = r.find; f.used = within(ms, FIND); f.late = ms >= FIND; f.cur = -1; f.chosen = r.told = false; if (!r.far) r.states.forEach((s, i) => { r.smarks[i][0] = f.put[i] === s.key; }); return enter(r, 'fheld', at); }
/** AT ZERO a finger that rests on a state means it: the lit name goes there (it never lifts one off) */
function rest(r, key) { const f = r.find, on = key ? f.put.indexOf(key) : -1; if (!key || f.cur < 0 || (on >= 0 && (!f.chosen || on === f.cur))) return; if (on >= 0) f.put[on] = f.put[f.cur]; f.put[f.cur] = key; }
/** once a frame → the steps that began since the last one (usually none). `resting` = the state a finger is on right now (its key), or null */
export function step(r, now, ready = null, resting = null) {
  const gap = now - r.last, away = gap >= GAP, began = []; r.last = now;
  if (away && !r.pace && !CLOCKED.includes(r.phase)) { r.wait = false; if (longOf(r) !== Infinity) r.at += gap; return began; }
  while (now - r.at >= longOf(r)) {
    const end = r.at + longOf(r), p = next(r, !r.pace && (away || r.wait) ? now : end, ready, away ? null : resting);      // (a step that had to wait for its map begins when it came, never in the past)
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
  const ms = now - r.at; if (!r.free && (r.pace ? now >= r.pace.ends : ms >= clockOf(r))) return false;
  r.last = now; settle(r, i, ms, now); return true;
}

// ---- FIND 5 STATES. `put[i]` = the state name i stands on (a key) or null; `cur` = the name that is lit (−1: all are placed); `chosen` = the player picked that name himself
const finding = (r, now) => r.phase === 'find' && (r.pace ? now < r.pace.ends : now - r.at < FIND);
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
/** THE REVEALS, one by one: when (ms) the first `n` of them are told · how many of the five are shown */
export const toldAt = (r, n) => { if (r.pace) return n * EACH.miss; let t = 0; for (let i = 0; i < n; i++) t += r.smarks[i][0] ? EACH.right : EACH.miss; return t; };
export const shownOf = (r, now) => { if (r.phase !== 'show') return 0; let n = 1; while (n < r.states.length && now - r.at >= toldAt(r, n)) n++; return n; };

/** a tap on the picture: a reveal and the changes go straight on (not in their first moment: the answer's own double tap); everything else plays on → the step that began, 'all' (the
 *  five reveals are all shown now), or null */
export function skip(r, now, ready = null) {
  if (r.pace || !['tell', 'turn', 'show', 'gold'].includes(r.phase) || now - r.at < SKIP_AFTER) return null;
  r.last = now; const all = r.phase === 'show' ? toldAt(r, r.states.length) : 0; if (now - r.at < all) { r.at = now - all; return 'all'; }
  return next(r, now, ready);
}
/** SOLO: a tap once the light has landed on a country (`look`, `drop`) goes straight to its question; STUDY: on any way there is; the caller brings the camera the rest of the way in LONG.ask → 'ask', or null */
export function hurry(r, now) {
  if (r.pace || r.far || r.leg || !(r.phase === 'drop' || ((r.phase === 'look' || (r.free && r.phase === 'spin')) && now - r.at >= SKIP_AFTER))) return null;
  r.last = now; r.q = r.stops[r.i].only ? 1 : 0; return enter(r, 'ask', now);
}
/** the clock on the screen: ms left (full before it starts, what was left once it is locked) */
export function leftOf(r, now) {
  if (r.free) return Infinity;
  if (r.pace && (['q', 'find'].includes(r.phase) || (['held', 'fheld'].includes(r.phase) && !r.told))) return Math.max(0, Math.min(clockOf(r), r.pace.ends - now));      // (it runs on for the one who has answered)
  if (r.phase === 'find') return Math.max(0, FIND - (now - r.at)); if (r.phase === 'fask' || r.phase === 'fly') return FIND; if (r.phase === 'fheld' || r.phase === 'show') return FIND - r.find.used;
  const all = clockOf(r); return r.phase === 'q' ? Math.max(0, all - (now - r.at)) : r.phase === 'held' || r.phase === 'tell' ? all - (r.leg ? r.sused[r.order[r.j]] : r.used[r.i][r.q]) : all;
}
/** how far into the step, 0 … 1 */
export const partOf = (r, now) => { const l = longOf(r); return l === Infinity ? 0 : Math.max(0, Math.min(1, (now - r.at) / l)); };
/** THE SCORE: { right, of, ms, rows: [countries, capitals, states, state capitals] (each: five true / false, or empty) } */
export function scoreOf(r) {
  const col = (m, k) => m.map(x => x[k] === true), rows = [col(r.marks, 0), col(r.marks, 1), col(r.smarks, 0), col(r.smarks, 1)];
  return { right: rows.flat().filter(Boolean).length, of: rows.flat().length, ms: r.used.flat().reduce((a, b) => a + b, 0) + r.sused.reduce((a, b) => a + b, 0) + r.find.used, rows };
}
