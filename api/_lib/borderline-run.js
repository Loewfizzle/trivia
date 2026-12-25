// BORDERLINE'S DAILY — ONE RUN, JUDGED STEP BY STEP (docs/borderline.md "THE DAILY"): PURE. The server's half: the phone says "question k is on the screen", then what was tapped, or which five
// states; it hears right or wrong, what was right, and the NEXT step — never a later one.
//   SIXTEEN STEPS, 20 points: k 0–9 = five countries (name it, its capital) · 10 = find the five states (five points at once) · 11–15 = their capitals, in borderline-deck.js#capitalOrder
//   the record (dly/borderline/{day}/p/{pid}): { st, k: the step that is open, h: when it was handed out, o?: when it came on the screen, a: [one line a settled step: 'pick,ms' or 'TX.CA..ID.ME,ms'],
//     p?: { n, ms, at? } (THE ROOM WINS), f?: 1 (this step stood still in a pause), e?: the end, hh?: 1 (held) }
import { FIND, FIND_AT, STEPS, limitOf, HOLD, LONG, EACH, kindOf } from '../../js/games/borderline/stop.js';
import { stateBy } from '../../js/games/borderline/states.js';
import { capitalOrder } from './borderline-deck.js';

export { STEPS, FIND_AT, limitOf }; export const POINTS = 20;
/** THE CLOCK: a step handed out and not shown starts its clock by itself after AUTO · an answer is taken until LATE after zero (a tap in a tunnel) · NET: what the network may cost */
export const AUTO = 30_000, LATE = 10_000, NET = 2000, FIRST_MAP = 4000;
/** THE HOLD: a pace nobody has. The choices stand there 0.4 s before their clock starts, so a quick tap can be 0.6 s; a whole run at half a second, or five states in three seconds, is a machine */
export const BL_HOLD = Object.freeze({ right: 15, avgMs: 500, findMs: 3000 });
export const ROOM_PAUSES = 12, ROOM_PAUSE_MS = 3 * 3600_000;

export const newRun = st => ({ st, k: 0, h: st, a: [] });
/** a stored record, whole again (the database keeps no empty list; a run whose very first call was refused is kept by the module as its start alone) */
const whole = r => ({ ...r, k: r.k || 0, h: r.h || r.st, a: Array.isArray(r.a) ? r.a : r.a ? Object.values(r.a) : [] });
const stepOf = k => (k < FIND_AT ? { i: k >> 1, q: k & 1 } : k === FIND_AT ? { find: true } : { j: k - FIND_AT - 1 });
const askAt = (set, k) => { const s = stepOf(k); return s.find ? null : s.j != null ? set.s[capitalOrder(set.s)[s.j]].ask : set.w[s.i].asks[s.q]; };

/** a settled step as it is told: { ok, right, pick, ms, late } · the five states: { ok: [five], put, ms } */
export function told(r, set, k) {
  const [what, t] = String(r.a[k]).split(','), ms = Number(t) || 0;
  if (k === FIND_AT) { const put = what.split('.'); return { ok: set.s.map((s, i) => put[i] === s.key), put: set.s.map((_, i) => put[i] || null), ms, late: ms >= FIND }; }
  const right = askAt(set, k).right, pick = Number(what); return { ok: pick === right, right, pick, ms, late: pick < 0 };
}
/** right answers + the answering time of what is settled so far */
export function sumOf(r, set) { let right = 0, ms = 0; for (let k = 0; k < r.a.length; k++) { const v = told(r, set, k); right += k === FIND_AT ? v.ok.filter(Boolean).length : v.ok ? 1 : 0; ms += v.ms; } return { right, ms }; }

/** how long the show before step k is (ms): from its hand-out to its clock. Nothing on the screen is waiting for the player before that */
export function showOf(r, set, k) {
  if (!k) return LONG.spin[kindOf(0, 5)] + LONG.look + LONG.drop + LONG.ask + FIRST_MAP;
  const v = told(r, set, k - 1), s = stepOf(k), after = k - 1 === FIND_AT ? v.ok.reduce((t, ok) => t + (ok ? EACH.right : EACH.miss), EACH.beat) : !v.ok ? LONG.wrong : (k - 1 < FIND_AT && !((k - 1) & 1)) ? LONG.named : LONG.right;
  return HOLD + after + (s.find ? LONG.fly + LONG.fask : s.j != null ? (s.j ? LONG.hop.then : LONG.gold + LONG.hop.first) + LONG.ask : s.q ? LONG.turn + LONG.ask : LONG.spin[kindOf(s.i, 5)] + LONG.look + LONG.drop + LONG.ask);
}
/** when the open step's clock began (or will, by itself) */
export const openOf = r => (r.o ? Math.min(r.o, r.h + AUTO) : r.h + AUTO);
/**
 * THE TWO STAMPS — the answering time, the server's own: from "it is on the screen" to the answer. Both notes travel the same road, so the network takes itself out. A phone that sends the first
 * one late (to look at the country in peace) gains nothing: what is over the show's own length + NET is added. Never longer than the clock. What a phone says about its own time is not read.
 */
export function timeOf(r, set, now) { const o = r.o || Math.min(now, r.h + AUTO); return r.f ? limitOf(r.k) : Math.round(Math.max(0, Math.min(limitOf(r.k), Math.max(now - o, now - r.h - showOf(r, set, r.k) - NET)))); }

/** the step that is open is settled; the next one is handed out `now` */
function settle(r, line, now) { const { o, f, ...rest } = r, k = r.k + 1; return { ...rest, k, h: now, a: [...r.a, line], ...(k === STEPS ? { e: now } : {}) }; }
const missed = k => (k === FIND_AT ? `....,${FIND}` : `-1,${limitOf(k)}`);
/** a pause is over: every stamp of the open step moves on by as long as it lasted; the phone has had that step all the while: its whole clock counts */
function wake(r, now) {
  if (!r.p || !r.p.at) return r; const n = Math.max(0, Math.min(now - r.p.at, ROOM_PAUSE_MS - (r.p.ms || 0))), { at, ...p } = r.p;
  return { ...r, h: r.h + n, ...(r.o ? { o: r.o + n } : {}), f: 1, p: { ...p, ms: (p.ms || 0) + n } };
}
/** `now` for a record: a pause closed, a question whose time ran out while nobody was there settled as a miss — that one alone: the next is handed out now → the same record when nothing changed */
export function tidy(r0, now) {
  let r = whole(r0); const was = r; if (r.e) return r0; r = wake(r, now);
  if (now > openOf(r) + limitOf(r.k) + LATE) r = settle(r, missed(r.k), now);
  return r === was ? r0 : r;
}

/** WHAT THE PHONE MAY KNOW of the step that is open: a country by its map file's name + four names; its capital's four; the five states; a state's capital's four. Null = the run is over */
export const handOut = (r, set) => (r.k >= STEPS ? null : { k: r.k, h: r.h, ...(r.o ? { o: r.o } : {}), ...askedAt(set, r.k) });
/** what a step asks */
function askedAt(set, k) {
  const s = stepOf(k); if (s.find) return { find: set.s.map(x => x.key) };
  if (s.j != null) return { at: capitalOrder(set.s)[s.j], c: askAt(set, k).choices };
  return { key: set.w[s.i].key, ...(s.q ? { name: set.w[s.i].name } : {}), c: askAt(set, k).choices };
}
/** the whole run so far (START, a way back): every settled step as it was asked (`past`) and told, the open one, the sums. `states`: once they were handed out */
export function viewOf(r0, set) {
  const r = whole(r0), sum = sumOf(r, set);
  return { v: 1, told: r.a.map((_, k) => told(r, set, k)), past: r.a.map((_, k) => ({ k, ...askedAt(set, k) })), next: handOut(r, set), ...(r.k > FIND_AT ? { states: set.s.map(s => s.key), order: capitalOrder(set.s).slice(0, Math.min(5, r.k - FIND_AT)) } : {}), right: sum.right, ms: sum.ms, done: !!r.e, ...(r.e ? { finishedAt: r.e } : {}) };
}
const tellOf = (r, set, k) => { const sum = sumOf(r, set); return { k, told: told(r, set, k), next: handOut(r, set), right: sum.right, ms: sum.ms, done: !!r.e, ...(r.e ? { finishedAt: r.e } : {}) }; };

/** a run no hand can play */
export function tooFast(r, set) {
  if (!r.e || sumOf(r, set).right < BL_HOLD.right) return false; const quick = r.a.map((_, k) => k).filter(k => k !== FIND_AT).map(k => told(r, set, k)).filter(v => !v.late), avg = quick.reduce((t, v) => t + v.ms, 0) / Math.max(1, quick.length), f = told(r, set, FIND_AT);
  return avg < BL_HOLD.avgMs || (f.ok.every(Boolean) && f.ms < BL_HOLD.findMs);
}
/** the run's average answer (ms), for the owner's list */
export const paceOf = (r, set) => { const l = whole(r).a.map((_, k) => k).filter(k => k !== FIND_AT).map(k => told(whole(r), set, k)); return Math.round(l.reduce((t, v) => t + v.ms, 0) / Math.max(1, l.length)); };
/** is this a record a run makes? (the judge writes every line itself: a belt for a hand-edited one) */
export const sound = (r0, set) => { const r = whole(r0); return !!r.e && r.k === STEPS && r.a.length === STEPS && r.a.every((l, k) => (k === FIND_AT ? /^[A-Z]*(\.[A-Z]*){4},\d+$/ : /^(-1|[0-3]),\d+$/).test(l) && Number(l.split(',')[1]) <= limitOf(k)); };

/**
 * ONE MOVE → { record (null = nothing to write), resp } | { refused, status, record? }
 *   open { k }                 step k is on the screen → { k, left: ms on its clock }
 *   answer { k, i | put }      i = 0–3, −1 = the clock ran out · put = five state keys (null = none) → right or wrong, what was right, the next step. Sent twice = the first one's answer again
 *   pause / resume             THE ROOM WINS (the server has checked that the room is playing): the clocks stand still
 */
export function act(action, body, { record, startedAt, now, set, room = false }) {
  const first = record || newRun(startedAt), b = body || {}, k = Number(b.k);
  if (action === 'pause') {
    const r = whole(first); if (r.e) return { refused: 'done', status: 409 }; const p = r.p || { n: 0, ms: 0 }; if (p.at) return { record: null, resp: { paused: true } };
    const t = tidy(r, now); if (!room || p.n >= ROOM_PAUSES || p.ms >= ROOM_PAUSE_MS) return { refused: 'pause_limit', status: 409, ...(t !== r ? { record: t } : {}) };
    return { record: { ...whole(t), p: { ...p, n: p.n + 1, at: now } }, resp: { paused: true } };
  }
  const r = whole(tidy(first, now)), moved = r.k !== whole(first).k || !!(first.p && first.p.at) || !record, keep = resp => ({ record: moved ? r : null, resp });
  if (action === 'resume') return keep({ paused: false });
  if (!Number.isInteger(k) || k < 0 || k >= STEPS) return { refused: 'bad_step', status: 400 };
  if (k > r.k) return { refused: 'out_of_step', status: 409, ...(moved ? { record: r } : {}) };
  if (action === 'open') {
    if (k < r.k) return keep({ k: r.k, left: 0 }); const next = r.o ? r : { ...r, o: Math.min(now, r.h + AUTO) };
    return { record: next === r && !moved ? null : next, resp: { k, left: Math.max(0, limitOf(k) - (now - openOf(next))) } };
  }
  if (action !== 'answer') return { refused: 'bad_action', status: 400 };
  if (k < r.k) return keep({ ...tellOf(r, set, k), again: true });      // (sent twice, or too late: what was settled stands)
  let line;
  if (k === FIND_AT) {
    const put = Array.isArray(b.put) ? b.put.slice(0, 5) : null; if (!put) return { refused: 'bad_answer', status: 400 };
    const seen = new Set(), five = [0, 1, 2, 3, 4].map(i => { const s = typeof put[i] === 'string' && stateBy(put[i]); if (!s || seen.has(s.key)) return ''; seen.add(s.key); return s.key; }); line = `${five.join('.')},${timeOf(r, set, now)}`;
  } else {
    const i = Number(b.i); if (!Number.isInteger(i) || i < -1 || i > 3) return { refused: 'bad_answer', status: 400 }; line = i < 0 ? missed(k) : `${i},${timeOf(r, set, now)}`;
  }
  const next = settle(r, line, now); if (tooFast(next, set)) next.hh = 1;
  return { record: next, resp: tellOf(next, set, k) };
}

/** the finished run, for its end card (part B draws it): the four rows, and every question with what was right and what was picked */
export function endOf(record, set) {
  if (!record || !sound(record, set)) return null; const t = record.a.map((_, k) => told(record, set, k)), v = viewOf(record, set), five = t[FIND_AT].ok, caps = v.order.map((i, j) => [i, t[FIND_AT + 1 + j]]).sort((a, b) => a[0] - b[0]);
  return { v: 1, right: v.right, of: POINTS, ms: v.ms, rows: [0, 1].map(q => set.w.map((_, i) => t[i * 2 + q].ok)).concat([five, caps.map(c => c[1].ok)]),
    list: set.w.map((s, i) => ({ key: s.key, name: s.name, capital: s.capital, said: s.asks.map((a, q) => (t[i * 2 + q].pick < 0 ? null : a.choices[t[i * 2 + q].pick])) })), states: set.s.map((s, i) => ({ key: s.key, name: s.name, capital: s.capital, put: t[FIND_AT].put[i], said: caps[i][1].pick < 0 ? null : s.ask.choices[caps[i][1].pick] })) };
}
/** what a share card may know: how many were right, the time, which boxes are full. Never a country, a state, a capital */
export const shareOf = (record, set) => { const v = endOf(record, set); return v ? { right: v.right, of: v.of, rows: v.rows, ms: v.ms } : null; };
