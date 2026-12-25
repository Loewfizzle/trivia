// BORDERLINE — A RUN THAT IS JUDGED ELSEWHERE (docs/borderline.md "THE DAILY"): PURE. stop.js plays it, stage.js shows it; here the answers of a judge are written into that run. The judge
// (the daily: api/_lib/borderline-run.js; later a match) hands out ONE step at a time and tells each answer: what is not known yet is simply empty (a stop without a key, a right answer of −1).
//   k = the step's number: 0–9 five countries (name it, its capital) · 10 the five states · 11–15 their capitals
//   next = { k, h, o?, key, name?, c } | { …, find: [five keys] } | { …, at: which state, c } | null (the end) · told = { ok, right, pick, ms, late } | { ok: [five], put, ms, late }
import { LONG, FIND_AT, STEPS, limitOf, createRun, enterAt } from './stop.js';
import { stateBy } from './states.js';

export { FIND_AT, STEPS, limitOf };
/** a run with nothing in it yet: five stops, five states */
export const farRun = now => createRun({ far: true, stops: Array.from({ length: 5 }, () => ({ key: null, name: '', capital: '', asks: [null, null] })), states: Array.from({ length: 5 }, (_, i) => ({ key: null, id: 0, name: '', capital: '', cap: i, ask: null })) }, now);
/** the step a run is at */
export const stepOf = r => (!r.leg ? r.i * 2 + r.q : ['fly', 'fask', 'find', 'fheld', 'show', 'gold'].includes(r.phase) ? FIND_AT : FIND_AT + 1 + r.j);

const five = (r, keys) => keys.forEach((key, i) => { const s = stateBy(key); Object.assign(r.states[i], { key, id: s.id, name: s.name, capital: s.capital }); });
/** the step that comes next is written into the run */
export function put(r, n) {
  if (!n) return; const ask = n.c && { choices: n.c, right: -1 };
  if (n.k < FIND_AT) { const s = r.stops[n.k >> 1]; s.key = n.key; if (n.name) s.name = n.name; s.asks[n.k & 1] = ask; } else if (n.find) five(r, n.find); else { r.order[n.k - FIND_AT - 1] = n.at; r.states[n.at].ask = ask; }
}
/** a settled step: its mark, its time, what was right */
export function mark(r, k, v) {
  if (k === FIND_AT) { v.ok.forEach((ok, i) => { r.smarks[i][0] = ok; }); r.find.put = [...v.put]; r.find.used = v.ms; r.find.late = v.late; r.find.cur = -1; return; }
  if (k < FIND_AT) { const s = r.stops[k >> 1], q = k & 1, a = s.asks[q]; r.marks[k >> 1][q] = v.ok; r.picks[k >> 1][q] = v.pick; r.used[k >> 1][q] = v.ms; if (a) { a.right = v.right; s[q ? 'capital' : 'name'] = a.choices[v.right]; } return; }
  const i = r.order[k - FIND_AT - 1], a = r.states[i].ask; r.smarks[i][1] = v.ok; r.spicks[i] = v.pick; r.sused[i] = v.ms; if (a) { a.right = v.right; r.states[i].capital = a.choices[v.right]; }
}
/** THE VERDICT on the step that waits for it → true: it goes on. What the judge kept counts (the same answer sent twice, another device's) */
export function hear(r, k, v, next) {
  if (!r.far || r.told || stepOf(r) !== k || !['held', 'fheld'].includes(r.phase)) return false;
  mark(r, k, v); if (k !== FIND_AT) { r.ok = v.ok; r.pick = v.pick; r.late = v.late; } put(r, next); return r.told = true;
}
/**
 * THE WAY BACK: a run as the judge has it (`view`: everything told, the open step), taken up at that step → the phase it begins with. A step that was on the screen goes on where its clock is
 * (`now` / `at`: the same moment on this phone's clock and on the judge's); one that never was begins with its own arrival
 */
export function land(r, view, now, at = view.now) {
  const n = view.next, seen = !!(n && n.o), on = seen ? Math.max(0, at - n.o) : 0; if (view.states) five(r, view.states); (view.order || []).forEach((i, j) => { r.order[j] = i; });
  view.told.forEach((v, k) => { put(r, (view.past || [])[k]); mark(r, k, v); }); put(r, n);      // (`past`: the settled steps as they were handed out — the end screen says what was asked and what was picked)
  if (!n) { r.leg = 1; r.j = 4; return enterAt(r, 'end', now, now); }
  if (n.k < FIND_AT) { r.i = n.k >> 1; r.q = n.k & 1; return enterAt(r, r.q || seen ? 'ask' : 'spin', seen ? now - on - LONG.ask : now, now); }
  r.leg = r.q = 1; if (n.find) { r.j = 0; return enterAt(r, seen ? 'fask' : 'fly', seen ? now - on - LONG.fask : now, now); }
  r.j = n.k - FIND_AT - 1; return enterAt(r, seen ? 'ask' : 'hop', seen ? now - on - LONG.ask : now, now);
}
/** the judge says how much of the clock is left (it began by itself while the phone was not looking): the shorter one counts → true when it moved. A network's own delay moves nothing */
export function clockIs(r, k, left, now) { if (stepOf(r) !== k || !['q', 'find'].includes(r.phase)) return false; const at = now - (limitOf(k) - left); if (at > r.at - 700) return false; r.at = at; return true; }
