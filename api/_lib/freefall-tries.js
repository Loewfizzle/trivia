// FREEFALL's DAILY — THE TRIES, the PURE half (FREEFALL DAILY A — docs/freefall.md "THE DAILY"; the owner: docs/games/plan.md "THE FREEFALL
// DAILY"). Never imports fb.js (THE UNIT JOB INSTALLS NOTHING — tests/freefall-daily-server.test.mjs runs it in Node); ./freefall-daily.js is
// the db half. JAYWALK J3's THREE TRIES ALL DAY (./jaywalk-tries.js) + HIGH RISE's HELD RUN in legs (js/games/freefall/legs.js) in one record:
//
// THE RECORD (server-only, dly/freefall/{day}/p/{pid}): { st: startedAt, n: tries opened, t: { [i]: A TRY }, e?: the last close }
//   A TRY = { u (the uid that opened it), l: { [leg]: { u, go, z, t, r? } } (legs.js), room? (THE ROOM WINS: a FREE hold owed — the next START
//     opens it), rk? (the game starts that paid one), e? (closed — server time), why? ('fin' · 'hold' (a hold that did not count / no hold left)
//     · 'cut' · 'over' · 'bad' · 'quiet' · 'close'), + THE JUDGE's answer: f (floors) k (the tick) s (the score) w (the cause) h rh b br sh bl ft
//     made? cut? bad? hh? (THE HOLD — too perfect for a human: the anti-cheat) }
// THE DAY = the BEST closed try (floors, then the earlier tick — legs.js#ffScore); the FIRST closed try counts the day (api/daily.js#finishRun:
// the streak, the XP once, THE SWEEP, THE THROWAWAY GATE), a better later one RAISES it (the lists, the points, DAILY BEST). A HELD try (`hh`)
// is the day's only when every closed try is held — an honest try always wins the day.
import { askOf, keyed, againOf } from './start-ask.js';
import { legsOf, holdsOf, holdsLeft, nextHoldKind, legEnd, LEAD_MS, TRIES, ROOM_HOLDS, newTryRules, tryRules } from '../../js/games/freefall/legs.js';

export { TRIES };
const isNum = v => typeof v === 'number' && Number.isFinite(v);
/** the try list in order → [{ i, …try }] */
export const triesOf = rec => Object.entries((rec && rec.t) || {}).filter(([k, v]) => /^[0-2]$/.test(k) && v && typeof v === 'object').map(([k, v]) => ({ i: Number(k), ...v })).sort((a, b) => a.i - b.i);
/** the open try (opened, not closed) | null */
export const openOf = rec => triesOf(rec).find(x => !isNum(x.e)) || null;
export const usedOf = rec => triesOf(rec).length;
export const leftOf = rec => Math.max(0, TRIES - usedOf(rec));
/** the last leg of a try | null */
export const lastLeg = tr => { const L = legsOf(tr); return L.length ? L[L.length - 1] : null; };

/**
 * START a NEW try (inside the record's transaction) — refused while one is open (the caller resumes or closes it first) or once all three are
 * used. Its leg 0: tick 0 at GO = now + LEAD_MS (the 3 · 2 · 1). Its rule set (`rs`): the DAY's — `dayAt` = the day's 4 am line (MAGMA A:
 * legs.js#newTryRules — 'deep' before MAGMA_DAILY_AT, 'magma2' (MAGMA B) from it). → { record, i, go, z } | { refused: 'open' | 'no_tries' }
 */
export function openTry(rec0, { uid, now, startedAt, dayAt, k = null }) {
  const rec = rec0 && typeof rec0 === 'object' ? rec0 : { st: startedAt || now, n: 0, t: {} };
  if (openOf(rec)) return { refused: 'open' };
  const i = usedOf(rec);
  if (i >= TRIES) return { refused: 'no_tries' };
  const rs = newTryRules(dayAt), go = now + LEAD_MS, z = legEnd(go, 0, rs);   // (a new try is played on its DAY's set — written on the try: `rs`)
  return { record: { ...rec, st: rec.st || startedAt || now, n: i + 1, t: { ...(rec.t || {}), [i]: { u: String(uid), rs, l: { 0: { u: String(uid), go, z, t: 0, ...keyed(k) } } } } }, i, go, z };
}
/**
 * A HOLD's NEW LEG on the open try `i` (inside the transaction): the try's legs must still be `n` (no other START in between), its GO = now +
 * LEAD_MS at play tick T; a room hold (`kind` 'room') spends the owed free one. → { record, leg, go, z } | null (moved on — the caller retries)
 */
export function addLeg(rec, i, { uid, now, T, kind, n, k = null }) {
  const tr = rec && rec.t && rec.t[i];
  if (!tr || isNum(tr.e) || legsOf(tr).length !== n || !kind) return null;
  const go = now + LEAD_MS, z = legEnd(go, T, tryRules(tr)), { room, ...keep } = tr;
  void room;
  const next = { ...keep, l: { ...(tr.l || {}), [n]: { u: String(uid), go, z, t: T, ...(kind === 'room' ? { r: 1 } : {}), ...keyed(k) } } };
  return { record: { ...rec, t: { ...rec.t, [i]: next } }, leg: n, go, z };
}
/** THE START KEY (./start-key.js): the last leg of the open try `i` starts over — the START that opened it (its key) asked again → { record, go, z } | null */
export function againLeg(rec, i, { now, k, n }) {
  const tr = rec && rec.t && rec.t[i], L = tr && tr.l && tr.l[n - 1];
  if (!L || isNum(tr.e) || legsOf(tr).length !== n || askOf(L, k, { now, kr: tr.kr }) !== 'again') return null;
  const go = now + LEAD_MS, z = legEnd(go, L.t, tryRules(tr));
  return { record: { ...rec, t: { ...rec.t, [i]: { ...tr, ...againOf(L, now, tr.kr), l: { ...tr.l, [n - 1]: { ...L, go, z, kn: k.n } } } } }, go, z };
}
/** CLOSE a try (inside the transaction): its result + `e` (server time) — a try already closed is left alone → the record | null */
export function closeTry(rec, i, result, { now, why = 'fin' } = {}) {
  const t = rec && rec.t && rec.t[i];
  if (!t || isNum(t.e)) return null;
  const { room, ...keep } = t;
  void room;
  return { ...rec, e: now, t: { ...rec.t, [i]: { ...keep, ...result, e: now, why } } };
}

/** the best SCORED try | null — a HELD try (`hh`) only when every closed try is held (an honest try always wins the day) */
export function bestTry(rec) {
  let b = null, h = null;
  for (const x of triesOf(rec)) if (isNum(x.e) && isNum(x.s)) { if (x.hh) { if (h == null || x.s > h.s) h = x; } else if (b == null || x.s > b.s) b = x; }
  return b || h;
}
/** the day's kept try is HELD (THE HOLD — api/daily.js#finishRun: a non-counting finish, DAILY BEST untouched) */
export const heldDay = rec => { const b = bestTry(rec); return !!(b && b.hh); };
/** the score THE DAY counts (the best closed try) */
export const dayScore = rec => { const b = bestTry(rec); return b ? b.s : null; };

/** what the phone sees of the tries (never a path but its own, never the seed's secret): [{ i, f, w, made?, cut?, bad?, room? } | { i, open: 1, hl, legs }] */
export const triesView = rec => triesOf(rec).map(x => (isNum(x.e)
  ? { i: x.i, f: x.f || 0, w: x.w || '', ...(x.made ? { made: 1 } : {}), ...(x.cut ? { cut: 1 } : {}), ...(x.bad ? { bad: 1 } : {}), ...(x.hh ? { held: 1 } : {}) }
  : { i: x.i, open: 1, hl: holdsLeft(x), legs: legsOf(x).length, ...(x.room ? { room: 1 } : {}) }));

/**
 * DAILY B's SHARE inputs (SPOILER-FREE: never the tower, the seed or a move): { t: [floors | null — one per try, null = unplayed / still
 * open], m: [1 = that try hit THE BOTTOM], b: the best try's index (−1 none), nb: 1 = a NEW DAILY BEST today, day }
 */
export function shareOf(rec, { day = null, nb = false } = {}) {
  const t = [null, null, null], m = [0, 0, 0];
  for (const x of triesOf(rec)) if (isNum(x.e)) { t[x.i] = Math.max(0, Math.floor(Number(x.f) || 0)); m[x.i] = x.made ? 1 : 0; }
  const b = bestTry(rec);
  return { t, m, b: b ? b.i : -1, nb: nb ? 1 : 0, day: /^d\d{8}$/.test(String(day || '')) ? String(day) : null };
}

/** a game start's id as a record key (no . # $ / [ ]) */
export const roomKey = k => String(k).replace(/[.#$/[\]]/g, '_').slice(0, 64);
/**
 * THE ROOM WINS (HIGH RISE DAILY B's rule, on the open try): may this game start pay a FREE hold? → '' (yes) | 'no_room_game' (no start id /
 * no real party — a room one player made alone) · 'room_used' (this start already paid one) · 'room_old' (it started before the open leg's GO)
 * · 'pause_limit' (the try's 3 free holds are spent)
 */
export function roomFree(tr, P) {
  if (!P || !P.key || !Number.isFinite(Number(P.at)) || (!(P.others >= 1) && !P.soon)) return 'no_room_game';
  if (tr && tr.rk && tr.rk[roomKey(P.key)]) return 'room_used';
  if (holdsOf(tr).r >= ROOM_HOLDS) return 'pause_limit';
  const L = lastLeg(tr);
  if (L && Number(P.at) < Number(L.go) - 5000) return 'room_old';
  if (P.soon) return 'room_soon';   // (THE HARDENING PASS — D2: a NEW start id within START_GAP_MS of the room's last — the server's start registry)
  return '';
}
/** `pause { room }` on the record (api/daily.js's moves path): the open try owes a FREE hold → { record, resp } | { refused } */
export function roomHold(record, roomProof) {
  const tr = openOf(record);
  if (!tr) return { refused: 'not_started' };
  if (tr.room) return { record, resp: { held: 1 } };
  const why = roomFree(tr, roomProof);
  if (why) return { refused: why };
  const { i, ...keep } = tr;
  return { record: { ...record, t: { ...record.t, [i]: { ...keep, room: 1, rk: { ...(tr.rk || {}), [roomKey(roomProof.key)]: 1 } } } }, resp: { held: 1 } };
}
export { nextHoldKind, holdsLeft, legsOf };
