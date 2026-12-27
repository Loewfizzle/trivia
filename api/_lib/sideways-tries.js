// SIDEWAYS' DAILY — THE TRIES, the PURE half (THE SIDEWAYS DAILY A — docs/sideways.md "THE DAILY"; the owner: docs/games/plan.md "THE SIDEWAYS
// DAILY"). Never imports fb.js (THE UNIT JOB INSTALLS NOTHING — tests/sideways-daily.test.mjs runs it in Node); ./sideways-daily.js is the db half.
// FREEFALL DAILY A's record (./freefall-tries.js) on SIDEWAYS' ONE-NODE try (js/games/sideways/daily.js):
//
// THE RECORD (server-only, dly/sideways/{day}/p/{pid}): { st: startedAt, n: tries opened, t: { [i]: A TRY }, e?: the last close }
//   A TRY = { u (the uid that opened it — its node's path), go (the node's GO), z (its window), rs (the rule set — v12), h: { [k]: stamp } (each
//     leg's way back, server time), r?: { [k]: 1 } (that way back spent THE ROOM WINS' free hold), eh? / rr? (a RE-STAMPED empty leg spent a
//     player / room hold), room? (a FREE hold owed — the next START opens it), rk? (the game starts that paid one), e? (closed — server time),
//     why? ('fin' · 'hold' · 'cut' · 'over' · 'long' · 'bad' · 'quiet' · 'close' · 'room'), + THE JUDGE's answer: c (corners) p (PERFECT) s (the score) k
//     (the out tick) w (the cause) d g m hn (the holds judged) ce (the cops escaped — DAILY B) cut? bad? hh? hw? (THE HOLD — 600+ corners: /admin's HELD LIST) }
// THE DAY = the BEST closed try (corners, then PERFECT — daily.js#swScore); the FIRST closed try counts the day (api/daily.js#finishRun: the
// streak, the XP once, THE GAUNTLET, THE THROWAWAY GATE), a better later one RAISES it (the lists, the points, DAILY BEST). A HELD try is the day's
// only when every closed try is held — an honest try always wins the day.
import { askOf, againOf } from './start-ask.js';
import { TRIES, GO_LEAD_MS, ROOM_HOLDS, zOf, stampsOf, holdsOf, holdsLeft, nextHoldKind, legT0, rulesOfDay } from '../../js/games/sideways/daily.js';
import { START_LEAD_MS, RESUME_LEAD_MS } from '../../js/games/sideways/proof.js';

export { TRIES };
const isNum = v => typeof v === 'number' && Number.isFinite(v);
/** the try list in order → [{ i, …try }] */
export const triesOf = rec => Object.entries((rec && rec.t) || {}).filter(([k, v]) => /^[0-2]$/.test(k) && v && typeof v === 'object').map(([k, v]) => ({ i: Number(k), ...v })).sort((a, b) => a.i - b.i);
/** the open try (opened, not closed) | null */
export const openOf = rec => triesOf(rec).find(x => !isNum(x.e)) || null;
export const usedOf = rec => triesOf(rec).length;
export const leftOf = rec => Math.max(0, TRIES - usedOf(rec));

/** START a NEW try (inside the record's transaction): refused while one is open or once all three are used. Its GO = now + GO_LEAD_MS (tick 0
 *  3 s on — the 3 · 2 · 1); its rule set = THE DAY's (daily.js#rulesOfDay). → { record, i, go, z } | { refused: 'open' | 'no_tries' } */
export function openTry(rec0, { uid, now, startedAt, day, k = null }) {
  const rec = rec0 && typeof rec0 === 'object' ? rec0 : { st: startedAt || now, n: 0, t: {} };
  if (openOf(rec)) return { refused: 'open' };
  const i = usedOf(rec);
  if (i >= TRIES) return { refused: 'no_tries' };
  const go = now + GO_LEAD_MS, z = zOf(go + START_LEAD_MS, 0);
  return { record: { ...rec, st: rec.st || startedAt || now, n: i + 1, t: { ...(rec.t || {}), [i]: { u: String(uid), go, z, rs: rulesOfDay(day), ...(k ? { sk: k.k, skn: k.n } : {}) } } }, i, go, z };
}
/** a try that played NOTHING (hidden in its first 3 · 2 · 1) starts over at tick 0 — a new GO, nothing spent; counted (`kr`) once
 *  its tick 0 had passed: at most daily.js#FRESH_MAX (inside the transaction; `go0` = the
 *  GO it had: another START in between = moved on) → { record, go, z } | null */
export function reopenTry(rec, i, { now, go0, k = null }) {
  const tr = rec && rec.t && rec.t[i];
  if (!tr || isNum(tr.e) || Number(tr.go) !== Number(go0) || stampsOf(tr).length) return null;
  const go = now + GO_LEAD_MS, z = zOf(go + START_LEAD_MS, 0);
  return { record: { ...rec, t: { ...rec.t, [i]: { ...tr, go, z, ...againOf(wayLeg(tr), now, tr.kr), ...(k ? { sk: k.k, skn: k.n } : {}) } } }, go, z };
}
/** THE START KEY's view of the try (./start-key.js): the START / way back that opened what it plays now, its GO = the last stamp's (none: the try's own) */
const wayLeg = tr => { const h = stampsOf(tr); return { k: tr.sk, kn: tr.skn, go: h.length ? Number(h[h.length - 1]) + RESUME_LEAD_MS : Number(tr.go) + START_LEAD_MS }; };
export const wayAsk = (tr, K, now) => askOf(wayLeg(tr), K, { now, kr: tr.kr });
/**
 * A LEG's WAY BACK on the open try `i` (inside the transaction): kind 'stamp' = a new stamp (the hold at the log's end) · 'restamp' = the last
 * stamp again (its leg was empty — a hold spent all the same); `spend` 'room' spends THE ROOM WINS' owed free one. The try's stamps must still be
 * `n` (no other START in between). → { record, k (the stamp's index), stamp, z } | null (moved on — the caller retries)
 */
export function addStamp(rec, i, { now, T, kind, spend, n, k: key = null }) {
  const tr = rec && rec.t && rec.t[i];
  if (!tr || isNum(tr.e) || stampsOf(tr).length !== n || !spend || (kind !== 'stamp' && kind !== 'restamp') || (kind === 'restamp' && !n) || (spend === 'again' && (kind !== 'restamp' || wayAsk(tr, key, now) !== 'again'))) return null;
  const k = kind === 'stamp' ? n : n - 1, { room, ...keep } = tr;
  void room;
  const next = { ...keep, h: { ...(tr.h || {}), [k]: now }, z: zOf(now + RESUME_LEAD_MS, T), ...(key ? { sk: key.k, skn: key.n } : {}) };
  if (kind === 'stamp') { if (spend === 'room') next.r = { ...(tr.r || {}), [k]: 1 }; }
  else if (spend === 'again') { Object.assign(next, againOf(wayLeg(tr), now, tr.kr)); if (tr.room) next.room = tr.room; }   // (THE START KEY: nothing spent — a free hold owed stays owed)
  else if (spend === 'room') next.rr = (Number(tr.rr) || 0) + 1;
  else next.eh = (Number(tr.eh) || 0) + 1;
  return { record: { ...rec, t: { ...rec.t, [i]: next } }, k, stamp: now, z: next.z };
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

/** what the phone sees of the tries (never the seed, never a path but its own): [{ i, c, p, ce, w, cut?, bad?, held? } | { i, open: 1, hl, legs, room? }] */
export const triesView = rec => triesOf(rec).map(x => (isNum(x.e)
  ? { i: x.i, c: x.c || 0, p: x.p || 0, ce: x.ce || 0, w: x.w || '', ...(isNum(x.g) ? { g: x.g } : {}), ...(x.cut ? { cut: 1 } : {}), ...(x.bad ? { bad: 1 } : {}), ...(x.hh ? { held: 1 } : {}) }
  : { i: x.i, open: 1, hl: holdsLeft(x), legs: 1 + stampsOf(x).length, ...(x.room ? { room: 1 } : {}) }));

/** DAILY B's SHARE inputs (SPOILER-FREE: never the course, the seed or a move): { c: [corners | null — one a try], p: [PERFECT | null], e: [cops
 *  escaped | null], w: [the cause | ''], b: the best try's index (−1 none), nb: 1 = a NEW DAILY BEST today, day } */
export function shareOf(rec, { day = null, nb = false } = {}) {
  const c = [null, null, null], p = [null, null, null], e = [null, null, null], w = ['', '', ''], g = [null, null, null];
  for (const x of triesOf(rec)) if (isNum(x.e)) { if (isNum(x.g)) g[x.i] = Math.max(0, Math.floor(x.g)); c[x.i] = Math.max(0, Math.floor(Number(x.c) || 0)); p[x.i] = Math.max(0, Math.floor(Number(x.p) || 0)); e[x.i] = Math.max(0, Math.floor(Number(x.ce) || 0)); w[x.i] = String(x.w || '').slice(0, 8); }
  const b = bestTry(rec);
  return { c, p, e, w, g, b: b ? b.i : -1, nb: nb ? 1 : 0, day: /^d\d{8}$/.test(String(day || '')) ? String(day) : null };
}

/** a game start's id as a record key (no . # $ / [ ]) */
export const roomKey = k => String(k).replace(/[.#$/[\]]/g, '_').slice(0, 64);
/** THE ROOM WINS (FREEFALL's rule, on the open try): may this game start pay a FREE hold? → '' (yes) | 'no_room_game' · 'room_used' · 'room_old'
 *  (it started before the open leg's tick 0) · 'pause_limit' (the try's 3 free holds are spent) */
export function roomFree(tr, P) {
  if (!P || !P.key || !Number.isFinite(Number(P.at)) || (!(P.others >= 1) && !P.soon)) return 'no_room_game';
  if (tr && tr.rk && tr.rk[roomKey(P.key)]) return 'room_used';
  if (holdsOf(tr).r >= ROOM_HOLDS) return 'pause_limit';
  if (Number(P.at) < legT0(tr) - 5000) return 'room_old';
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
export { nextHoldKind, holdsLeft, holdsOf, stampsOf };
