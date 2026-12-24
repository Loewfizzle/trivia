// BORDERLINE — THE STEPS + THE CLOCK (docs/borderline.md "ONE STOP"): PURE. One run = its stops, each through the same steps; every step has one length, a question's is its
// 8 s. The caller asks `step(run, now)` once a frame and gets what BEGAN; the picture follows from the step, never the other way round.
//   open → [ spin → drop → ask → q → held → tell → turn → ask → q → held → tell ] × stops → home → end
// THE CLOCK runs in `q` only: never in an animation. A page that was away (a gap of a second or more between two frames): a question's clock kept running — past its end it is a
// miss, shown from its start; an animation waits where it was. No question ever begins unseen.
export const CLOCK = 8000, PULSE = 3000, HOLD = 300, GAP = 1000, SKIP_AFTER = 200;
/** what each step takes: stop 1 about 4.5 s in all, the middle ones 2 s, the last 3.5 s */
export const LONG = Object.freeze({ spin: { first: 3250, hop: 1050, last: 2300 }, drop: { first: 1300, hop: 950, last: 1200 }, ask: 380, turn: 2100, right: 1500, wrong: 4000, home: 1900 });
export const kindOf = (i, n) => (i === 0 ? 'first' : i === n - 1 ? 'last' : 'hop');

export function createRun(stops, now = 0) {
  return { stops, phase: 'open', at: now, last: now, i: 0, q: 0, pick: -1, ok: false, late: false, marks: stops.map(() => [null, null]), used: stops.map(() => [0, 0]), n: 0 };
}
export const askOf = r => r.stops[r.i].asks[r.q];
/** how long the step that is on takes (ms); one that waits for the player: for ever */
export function longOf(r) {
  switch (r.phase) {
    case 'spin': case 'drop': return LONG[r.phase][kindOf(r.i, r.stops.length)];
    case 'ask': return LONG.ask; case 'q': return CLOCK; case 'held': return HOLD; case 'tell': return r.ok ? LONG.right : LONG.wrong;
    case 'turn': return LONG.turn; case 'home': return LONG.home; default: return Infinity;
  }
}
const enter = (r, phase, at) => { r.phase = phase; r.at = at; r.n++; if (phase === 'ask') { r.pick = -1; r.ok = r.late = false; } return phase; };
/** the step after this one (`ready(i)`: is that stop's map here? A reveal stays until it is) → the new step's name, or null: not yet */
function next(r, at, ready) {
  switch (r.phase) {
    case 'spin': return enter(r, 'drop', at);
    case 'drop': r.q = 0; return enter(r, 'ask', at);
    case 'ask': return enter(r, 'q', at);
    case 'q': return settle(r, -1, CLOCK, at);
    case 'held': return enter(r, 'tell', at);
    case 'tell':
      if (r.q === 0) return enter(r, 'turn', at);
      if (r.i + 1 >= r.stops.length) return enter(r, 'home', at);
      if (ready && !ready(r.i + 1)) return null;
      r.i++; r.q = 0; return enter(r, 'spin', at);
    case 'turn': r.q = 1; return enter(r, 'ask', at);
    case 'home': return enter(r, 'end', at);
    default: return null;
  }
}
function settle(r, pick, ms, at) {
  r.pick = pick; r.late = pick < 0; r.ok = pick === askOf(r).right; r.marks[r.i][r.q] = r.ok; r.used[r.i][r.q] = Math.round(Math.max(0, Math.min(CLOCK, ms)));
  return enter(r, 'held', at);
}
/** once a frame → the steps that began since the last one (usually none) */
export function step(r, now, ready = null) {
  const gap = now - r.last, away = gap >= GAP, began = []; r.last = now;
  if (away && r.phase !== 'q') { r.wait = false; if (longOf(r) !== Infinity) r.at += gap; return began; }
  while (now - r.at >= longOf(r)) {
    const end = r.at + longOf(r), p = next(r, away || r.wait ? now : end, ready);      // (a step that had to wait for its map begins when it came, never in the past)
    r.wait = !p; if (!p) break;
    began.push(p);
  }
  return began;
}
/** START (or a flick) → true */
export function start(r, now, ready = null) { if (r.phase !== 'open' || (ready && !ready(0))) return false; r.last = now; r.i = 0; r.q = 0; enter(r, 'spin', now); return true; }
/** an answer: only while the clock runs; it locks at once → true */
export function answer(r, i, now) {
  if (r.phase !== 'q' || !(i >= 0 && i < askOf(r).choices.length)) return false;
  const ms = now - r.at; if (ms >= CLOCK) return false;
  r.last = now; settle(r, i, ms, now); return true;
}
/** a tap on the picture: a reveal and the change go straight to the next step (not in their first moment: the answer's own double tap); everything else plays on → true */
export function skip(r, now, ready = null) {
  if ((r.phase !== 'tell' && r.phase !== 'turn') || now - r.at < SKIP_AFTER) return false;
  r.last = now; return !!next(r, now, ready);
}
/** the clock on the screen: ms left (full before it starts, what was left once it is locked) */
export const leftOf = (r, now) => (r.phase === 'q' ? Math.max(0, CLOCK - (now - r.at)) : r.phase === 'held' || r.phase === 'tell' ? CLOCK - r.used[r.i][r.q] : CLOCK);
/** how far into the step, 0 … 1 */
export const partOf = (r, now) => { const l = longOf(r); return l === Infinity ? 0 : Math.max(0, Math.min(1, (now - r.at) / l)); };
