// HIGH RISE's DAILY on the server (HIGH RISE DAILY A — docs/highrise.md "THE DAILY"; the owner's decisions: docs/games/plan.md "THE HIGH RISE
// DAILY"): the cartridge (HIGHRISE_DAILY — registered in dailies.js#SERVER_CARTS; its config.js#DAILIES row ships `on: false`) + THE HELD
// RUN's database half (the pure half: js/games/highrise/held.js — the phone runs the same file). ONE SHOT a day; the run is cut into LEGS:
//   start   → a fresh run (leg 0 — its GO = now + the 3 · 2 · 1) · or a RESUME (a hold used: the open leg CLOSED first — its `e`, so no chunk
//             lands after it — then its chunks read, the slab's entry T picked from the log the SERVER has, a new leg opened at T) · or the run
//             ENDED when it can't come back (no hold left · the run over in the replay · a past day's held run · a refused log)
//   (the chunks: the phone appends them to its leg's proof node — server-stamped, the rules check them: database.rules.json dly/highrise)
//   finish  → the run ENDED (its leg closed) → THE JUDGE replays every leg (taps + holds) → the score (floors → perfects → the earlier tick)
//   pause   → THE ROOM WINS: a FREE hold owed (the room really started a game — api/daily.js checks it); the next start opens it
//   settle  → `today` / THE DAY'S CLOSE: a run that can't come back is ENDED at its last server tap and scored (the phone's own end that
//             never reached FINISH · no hold left and quiet · a past day's run not in play · THE DAY'S CLOSE: whatever its state)
// THE RECORD (server-only — the rules' default deny) dly/highrise/{day}/p/{pid} = { st, l: { [i]: { u, go, z, t, r? } }, room?: 1 (a free
//   hold owed), e?: the end (server time), o?: why it ended ('fin' · 'holds' · 'over' · 'gone' · 'close' · 'bad'), f/p/k/w/h/rh/cut/bad
//   (the judge's answer, written at the finish), + hh/hy/hn/hm (THE HOLD: too perfect for a human — the anti-cheat) }
// THE SECURITY PASS (Dec 17 — THE SERVER REVIEW's D1 + D6; docs/highrise.md "THE HOLD MARK"): a START on a run in flight is a HOLD only when the open
// leg ends in the phone's HOLD MARK — landed within 2 s of the hide (FREEFALL's PAUSE GAP), the tower still standing there on the SERVER's taps
// (held.js#markProblem); anything else ENDS the run where the server last heard it (`o: 'hold'`) — a withheld fatal tap is never "un-happened".
// THE WRITE BOUND: CHUNKS_MAX chunks a run, CHUNK_CHARS a chunk (held.js#writeBound — the rules too). Both from held.js#MARK_AT (a leg's GO).
import { ref, val, emulated } from './fb.js';
import { phoneEnd } from './phone-end.js';
import { dailySeed } from './dailies.js';   // (a cycle — dailies.js lists this cartridge; the seed is only read inside a call)
import { streakDay } from '../../js/core/streak.js';
import { bestView } from '../../js/core/daily-best.js';
import { holdFields, setAntiCheat } from './highrise.js';
import { dropsOf } from '../../js/games/highrise/hold.js';
import { twistName, twistOf } from '../../js/games/highrise/logic.js';
import { TWISTS } from '../../js/games/highrise/rules.js';
import { LEAD_MS, QUIET_MS, PROOF_DAYS, HOLDS, ROOM_HOLDS, legsOf, legEnd, logOf, nextHoldTick, nextHoldKind, holdsOf, holdsLeft, judgeHeld, shareOf, hrFloors, floorsAfter, roomFree, roomKey, dayRules, MARK_AT, readLeg, markProblem, standAfter } from '../../js/games/highrise/held.js';
import { isOver } from '../../js/games/highrise/engine.js';
import { dayGoals, goalWords, STARS_DAY } from '../../js/games/highrise/stars.js';

/** THE CUTOVER (held.js#MARK_AT) — the EMULATORS may move it (`HR_MARK_AT` — the E2E proves the rule on today's clock); the live server never */
/** FUN PASS A — THE DAY's ROW (held.js#dayRules: from TWIST_DAY a twist a day) — the EMULATORS may force a twist (`HR_TWIST=gold|wide|night`: the E2E
 *  plays a twisted day on today's clock — HR_MARK_AT's way); the live server never */
export const dayRs = day => { const t = emulated() ? process.env.HR_TWIST : ''; return t && Object.prototype.hasOwnProperty.call(TWISTS, t) ? TWISTS[t] : dayRules(day); };
/** FUN PASS B — THREE STARS' DAY LINE (stars.js#STARS_DAY = the twists' Dec 21) — the EMULATORS may move it (`HR_STARS=1`: every day a star day — the E2E
 *  lights a ticket on today's clock, HR_TWIST's way); the live server never */
export const starsFrom = () => (emulated() && process.env.HR_STARS === '1' ? 'd00000000' : STARS_DAY);
export const markAtNow = () => { const v = emulated() && process.env.HR_MARK_AT != null ? Number(process.env.HR_MARK_AT) : NaN; return Number.isFinite(v) ? v : MARK_AT; };

export const GAME = 'highrise';
const SEEDS = new Map();
/** THE SECURITY PASS — D6's note: the closed legs' log of an open run, read once a warm instance (progress) — `${day}|${pid}|${legs}|${last GO}` */
const PREFIX = new Map();
/** THE DAY: its seed (an HMAC of THE DAILY SECRET — the same for everyone, memoised per warm function; practice never uses it) */
export async function hrDay(day) {
  if (!SEEDS.has(day)) {
    const p = dailySeed(GAME, day).then(seed => ({ seed: `h${seed}` }), e => { SEEDS.delete(day); throw e; });
    SEEDS.set(day, p);
    for (const k of [...SEEDS.keys()].slice(0, -4)) SEEDS.delete(k);
  }
  return SEEDS.get(day);
}
export const forgetHrDays = () => { SEEDS.clear(); PREFIX.clear(); };

const base = day => `dly/${GAME}/${day}`;
/** a leg's proof node (the phone writes here — the uid that opened the leg, its index) */
export const proofPath = (day, uid, i) => `${base(day)}/w/${uid}/${i}`;
/** every leg's node, in the record's order → { [i]: node } */
async function nodesOf(day, rec) {
  const legs = legsOf(rec), got = await Promise.all(legs.map(L => val(proofPath(day, L.u, L.i))));
  return Object.fromEntries(legs.map((L, k) => [L.i, got[k]]));
}
const lastLeg = rec => { const L = legsOf(rec); return L.length ? L[L.length - 1] : null; };
/** is the open leg possibly in play at `now`? (no `e` on its node, a chunk / its GO within QUIET_MS — a playing phone sends every tap at once) */
export function legLive(L, node, now) {
  if (!L || (node && Number.isFinite(node.e))) return false;
  const last = Math.max(L.go, ...Object.values((node && node.c) || {}).map(c => (c && Number.isFinite(c.at) ? c.at : 0)));
  return now - last < QUIET_MS;
}
/** CLOSE the open leg's node (its `e` = now, once): from here the rules take no chunk on it — what the server reads is final. `x` = the SERVER
 *  closed it (a hold, the server's end) — written FIRST: `settle` never takes a hold's close for the phone's own FIN (the race the E2E found:
 *  the app's `today` on the return, beside the resume's START) */
async function closeLeg(day, rec, now, why = 'hold') {
  const L = lastLeg(rec);
  if (!L) return;
  const path = proofPath(day, L.u, L.i);
  // (THE FRESH-EYES REVIEW: `x` + `e` in ONE transaction, only while the leg is still open — a leg the PHONE closed (its own end: `e`, no `x`)
  //  keeps saying so; `x` before was written over it, and a START could then revive a run the fuse had ended)
  // (applyLocally FALSE — the FRESH-EYES REVIEW's race: a cold cache's optimistic `{ x, e }` (no chunks) was what a CONCURRENT call in the same warm
  //  instance read: it judged an empty log — two FINISHes at once scored a try 0 floors)
  await ref(path).transaction(cur => (cur && cur.e != null ? undefined : { ...(cur || {}), x: why, e: now }), undefined, false).catch(e => console.warn('hr close leg', e && e.message));
}

/** END the run (its open leg closed, the record's `e` + why) — once; → true = ended now or before */
export async function endRun({ pid, day, now, why = 'fin' }) {
  const rec = await val(`${base(day)}/p/${pid}`);
  if (!rec) return false;
  if (rec.e) return true;
  // (THE BOOT HANG PASS: the phone's own FINISH ahead of its leg's `e` — a page on its way out — waits a moment for it: its last chunk lands first)
  if (why === 'fin') { const L = lastLeg(rec); if (L) { const path = proofPath(day, L.u, L.i), n = await val(path).catch(() => null); if (n && n.e == null) await phoneEnd(path); } }
  await closeLeg(day, rec, now, 'end');
  const tx = await ref(`${base(day)}/p/${pid}`).transaction(cur => (cur == null ? null : cur.e ? undefined : { ...cur, e: now, o: why }));
  const v = tx.snapshot.val();
  return !!(v && v.e);
}

/**
 * THE FIX PASS — S5: A LEG'S NODE IS ITS PROFILE'S. The node is keyed by the DEVICE's uid (dly/highrise/{day}/w/{uid}/{leg}) and START
 * opened it with a plain set — a SECOND PROFILE on the same phone (a restore key) replaced the first one's open leg, chunks and all, and the
 * first profile's next START read an empty log: ONE SHOT replayed from floor 0. Now the node names its profile (`p`, server-written) and a
 * START that finds ANOTHER profile's node at its path ENDS that profile's run and JUDGES it from the node as it stands (its score kept on its
 * record) BEFORE taking the node; the judge refuses a node whose GO is not its leg's (held.js#logOf — never another profile's taps).
 */
async function takeNode(day, uid, i, pid, now, seed) {
  const n = await val(proofPath(day, uid, i)).catch(() => null);
  if (!n || !n.p || n.p === pid) return;
  const other = String(n.p);
  try {
    await endRun({ pid: other, day, now, why: 'close' });   // (an end word the run's card already knows)
    const rec = await val(`${base(day)}/p/${other}`);
    if (rec) await judged({ record: rec, data: { seed }, day, pid: other });
  } catch (e) { console.warn('hr take node', e && e.message); }
}

/** what the phone gets for a leg: the seed, the leg (its GO, its tick T, its path), the log so far (play ticks), the holds left */
// (ENDLESS: `rs` = the DAY's rule set (held.js#dayRules) — the phone's run plays it; the server's judge reads the same day)
const runOf = ({ seed, day, uid, i, go, z, t, events, rec, room }) => ({ seed, rs: dayRs(day), leg: i, go, z, t, path: proofPath(day, uid, i), ev: events, holds: holdsOf(rec).h, left: holdsLeft(rec), ...(i > 0 ? { held: 1 } : {}), ...(room ? { room: 1 } : {}) });

/**
 * START (api/daily.js `start` for a `held` cartridge): a fresh run · a RESUME (a hold) · the run ENDED. A past day's run (A RUN KEEPS ITS OWN
 * DAY) resumes only while it is still in play (a refresh across 4 am) — a held run's day closed at its 4 am.
 * → { run } | { ended: why } | { refused: 'busy' } (two starts at once — the phone asks again)
 */
export async function startHeld({ pid, uid, day, now, startedAt, today = streakDay(now) }) {
  const recRef = ref(`${base(day)}/p/${pid}`);
  const [rec, { seed }] = await Promise.all([val(`${base(day)}/p/${pid}`), hrDay(day)]);
  if (!rec) {
    const go = now + LEAD_MS, z = legEnd(go, 0, dayRs(day));
    const tx = await recRef.transaction(cur => (cur == null ? { st: startedAt || now, l: { 0: { u: String(uid), go, z, t: 0 } } } : undefined));
    if (!tx.committed) return { refused: 'busy' };
    await takeNode(day, uid, 0, pid, now, seed);
    await ref(proofPath(day, uid, 0)).set({ go, z, p: pid });
    const made = tx.snapshot.val();
    return { run: runOf({ seed, day, uid, i: 0, go, z, t: 0, events: [], rec: made }) };
  }
  if (rec.e) return { ended: rec.o || 'fin' };
  const legs = legsOf(rec), L = legs[legs.length - 1];
  if (!L) { await endRun({ pid, day, now, why: 'bad' }); return { ended: 'bad' }; }
  // (a past day: only a run still IN PLAY crosses 4 am — read before the leg is closed)
  const node = await val(proofPath(day, L.u, L.i));
  // (THE FRESH-EYES REVIEW: the open leg already closed BY THE PHONE (its own end — the fuse, a miss, the 200th floor: `e`, no `x`) whose FINISH
  //  never came = the run ENDED there — never a hold: a blocked FINISH can't revive a run the fuse ended)
  if (node && Number.isFinite(node.e) && !node.x) { await endRun({ pid, day, now, why: 'fin' }); return { ended: 'fin' }; }
  if (day !== today && !legLive(L, node, now)) { await endRun({ pid, day, now, why: 'close' }); return { ended: 'close' }; }
  // THE UNDO GUARD: the open leg closed FIRST — then what the server has is final; a tap the server never got is gone with the hold
  await closeLeg(day, rec, now);
  const nodes = await nodesOf(day, rec), log = logOf(rec, nodes, { seed, rs: dayRs(day), markAt: markAtNow() });
  // (THE SECURITY PASS — D1: an earlier leg's mark that did not count (never an honest record: START refuses it first) or the open leg's own →
  //  the run ENDS where the server last heard it — never a hold)
  if (log.why || (log.cut && log.cut.why !== 'hold')) { await endRun({ pid, day, now, why: 'bad' }); return { ended: 'bad' }; }
  if (log.cut || log.hold) {
    // (THE FRESH-EYES REVIEW #3: the run already OVER on the server's own taps (the miss landed, its end card had not come yet) = 'over', as before)
    const why = isOver(standAfter(seed, log.events, dayRs(day))) ? 'over' : 'hold';
    await endRun({ pid, day, now, why }); return { ended: why };
  }
  const kind = nextHoldKind(rec), T = nextHoldTick(seed, log.events, dayRs(day));
  if (T == null || !kind) { const why = T == null ? 'over' : 'holds'; await endRun({ pid, day, now, why }); return { ended: why }; }
  const i = legs.length, go = now + LEAD_MS, z = legEnd(go, T, dayRs(day));
  let made = null;
  const tx = await recRef.transaction(cur => {
    // (a cold cache's first attempt sees null: never abort on it — null writes nothing new, and the database retries with the real record)
    if (cur == null) return null;
    if (cur.e || legsOf(cur).length !== i) return undefined;
    const { room, ...keep } = cur;
    made = { ...keep, l: { ...(cur.l || {}), [i]: { u: String(uid), go, z, t: T, ...(kind === 'room' ? { r: 1 } : {}) } } };
    void room;
    return made;
  });
  if (!tx.committed) return { refused: 'busy' };
  await takeNode(day, uid, i, pid, now, seed);
  await ref(proofPath(day, uid, i)).set({ go, z, p: pid });
  return { run: runOf({ seed, day, uid, i, go, z, t: T, events: log.events, rec: made, room: kind === 'room' }) };
}

/** `today` / THE DAY'S CLOSE: END a run that can't come back (→ true; the caller scores it) — null = it may still (RESUME on the ticket) */
export async function settleHeld({ pid, day, now, force = false, today = streakDay(now) }) {
  const rec = await val(`${base(day)}/p/${pid}`);
  if (!rec) return null;
  if (rec.e) return true;
  if (force) return endRun({ pid, day, now, why: 'close' });
  const L = lastLeg(rec), node = L ? await val(proofPath(day, L.u, L.i)) : null;
  const live = legLive(L, node, now);
  // (the phone's own end that never reached FINISH: its leg's `e` — never one the SERVER wrote (`x`: a hold's close, mid-resume)
  if (node && Number.isFinite(node.e) && !node.x) return endRun({ pid, day, now, why: 'fin' });
  if (day !== today) return live ? null : endRun({ pid, day, now, why: 'close' });
  // (THE SECURITY PASS — D1: a quiet open leg from the cutover whose HOLD MARK is missing / late can't come back — its START would end it.
  //  The cheap half only (the mark + its stamp — the fuse is START's): a leg still in play, or a mark on time, waits for its START)
  if (!live && L && node && Number(L.go) >= markAtNow()) { const R = readLeg(node.c); if (R && /^(none|after|early|late|ahead|clock)$/.test(markProblem({ L, R }))) return endRun({ pid, day, now, why: 'hold' }); }
  if (live || nextHoldKind(rec)) return null;
  return endRun({ pid, day, now, why: 'gone' });
}

/** THE JUDGE's answer for the record (the legs replayed — the phone's word never read), kept on the record once */
async function judged({ record, data, day, pid }) {
  if (record && record.f != null && record.s != null) return record;
  if (emulated()) setAntiCheat((await val('testHrAntiCheat')) !== false);   // (THE ANTI-CHEAT PASS: the emulators' flip — api/report.js says why)
  // (THE ANTI-CHEAT PASS — THE HOLD on the day's run: `hh` + the line it crossed, kept on the record with the judge's answer — every leg's drops)
  const rules = dayRs(day), nodes = await nodesOf(day, record), J = judgeHeld({ seed: data.seed, record, nodes, rules, markAt: markAtNow(), day, starsFrom: starsFrom(), review: (v, events) => holdFields(v, () => dropsOf({ seed: data.seed, mode: 'daily', taps: events, rules })) });
  await ref(`${base(day)}/p/${pid}`).update(J).catch(e => console.warn('hr judged', e && e.message));
  return { ...record, ...J };
}

/**
 * THE RECOUNT (DAILY RUNS COUNT ON THE BOARDS, Dec 7 — api/_lib/daily-recount.js): the ENDED run RE-JUDGED from its legs as stored (judgeHeld — the
 * day's rule set + THE HOLD), never the answer kept on the record (`judged` is not called: nothing written). A leg gone (THE PRUNE) = `gone`.
 * READS ONLY. → [{ i: 0, r, hh, rl }] | [{ i: 0, gone: 1, hh }] | [] (no run / not ended)
 */
export async function rejudge({ day, record }) {
  if (!record || !record.e) return [];
  const legs = legsOf(record);
  const nodes = legs.length ? await nodesOf(day, record) : {};
  if (!legs.length || legs.some(L => !nodes[L.i])) return [{ i: 0, gone: 1, hh: !!record.hh }];
  if (emulated()) setAntiCheat((await val('testHrAntiCheat')) !== false);
  const { seed } = await hrDay(day), rules = dayRs(day);
  const J = judgeHeld({ seed, record, nodes, rules, markAt: markAtNow(), day, starsFrom: starsFrom(), review: (v, events) => holdFields(v, () => dropsOf({ seed, mode: 'daily', taps: events, rules })) });
  return [{ i: 0, r: { ...J, e: record.e }, hh: !!record.hh, rl: !!record.rl }];
}

/** FUN PASS B — THREE STARS on a finished run's views (the end sheet, SHARE TODAY's inputs): `st` (the judge's `sr` — none while THE HOLD keeps the run or a
 *  refused log) + the day's `goals` → {} before STARS_DAY */
function starsOut(J, day) {
  const goals = dayGoals(day, twistOf(dayRs(day)), starsFrom());
  if (!goals) return {};
  return { goals, ...(J && !J.hh && !J.bad && Number.isSafeInteger(J.sr) && J.sr >= 0 && J.sr <= 7 ? { st: J.sr } : {}) };
}

/** 2-floor buckets (ENDLESS, Dec 1 — FREEFALL's: a run climbs past 200 now — on to floor 600, 0 … 300; buckets 0 … 100 keep their floors, so a stored day reads the same) */
export const HR_BUCKETS = 301;
export const HIGHRISE_DAILY = {
  id: GAME, name: 'HIGH RISE', better: 'high', buckets: HR_BUCKETS,
  /** FUN PASS A — THE DAY's TWIST's name ('GOLD FLOORS' · 'WIDE LOAD' · 'NIGHT SHIFT'; '' before TWIST_DAY) — `today { tw }`: the ticket names it */
  twist: day => twistName(twistOf(dayRs(day))),
  bucket: score => Math.min(HR_BUCKETS - 1, Math.floor(hrFloors(score) / 2)),
  /** FUN PASS B — THREE STARS: the day's three goals ([EASY, MEDIUM, HARD] as { id, w: its words } — stars.js#dayGoals on the DAY's own twist; null
   *  before STARS_DAY) — `today { goals }` + the finish's answer: the ticket + the end card name them (the dailies screen never loads the game). PURE */
  goals: day => { const G = dayGoals(day, twistOf(dayRs(day)), starsFrom()); return G ? G.map(id => ({ id, w: goalWords(id) })) : null; },
  /** … a finished run's STARS (`e/{pid}` — the day's spot beside its score: the ticket, YOUR TABLE, EVERYONE, the week's best draw them — js/games/
   *  highrise/meta.js#resultMarks) = the JUDGE's `sr` off the server's own record (its `st` is the run's START stamp) (never a phone's word). A run THE HOLD keeps (`hh`) shows none: its
   *  stars wait with it and come with its RELEASE (the record unheld → api/daily.js#raiseRun asks again). A day before STARS_DAY: none */
  // (THE FRESH-EYES REVIEW: a day WITHOUT stars / a refused run = `{ ns: 1 }` (no stars — the database keeps no empty object) — STORED once (every.js#extraOf caches a truthy extra): no record read again on every
  //  `today`; a HELD run = null — never cached: its RELEASE works the stars out then)
  extra: ({ record, day }) => (!record ? null : record.hh ? null : record.bad || !dayGoals(day, twistOf(dayRs(day)), starsFrom()) ? { ns: 1 } : Number.isSafeInteger(record.sr) && record.sr >= 0 && record.sr <= 7 ? { st: record.sr } : null),
  judged: true,
  held: true,                                         // (THE HELD RUN — api/daily.js: start = startHeld · finish = endRun first · settle = settleHeld)
  moves: ['pause'],                                   // (THE ROOM WINS — a free hold; the 3 player holds are taken by START itself)
  load: day => hrDay(day),
  startHeld, endRun, settle: settleHeld, rejudge,
  /** the score = THE JUDGE's replay of every leg (the record's legs, the leg nodes' chunks) — the phone's claim is never read */
  async verify(seed, result, { record, data, day, pid, T } = {}) {
    if (!record || !record.e || !data) return null;
    const J = await judged({ record, data, day, pid });
    Object.assign(record, J);   // (the judge's answer on the record finishRun holds: heldDay + heldRow read it right after)
    if (T) T.mark('replay');
    return J.s;
  },
  /** THE ANTI-CHEAT PASS — the day's run is REVIEW-HELD (THE HOLD: too perfect for a human; api/daily.js#finishRun: a non-counting finish, DAILY BEST
   *  untouched). Never `held` above: that is THE HELD RUN (lock + resume), which counts as it always did */
  heldDay: ({ record }) => !!(record && record.hh),
  /** DAILY RUNS COUNT ON THE BOARDS (Dec 7): the counted run = a proven run on highrise-solo (api/_lib/daily-board.js#creditRun) */
  runBoard: true,
  /** … its /admin row (api/daily.js#finishRun → api/_lib/held.js — `ffheld/`): the row names the daily; its RELEASE puts the day back AND credits the run on
   *  highrise-solo — the record, THE AVERAGE, the cards (api/daily.js#releaseDay → creditOneRun — DAILY RUNS COUNT ON THE BOARDS, Dec 7) */
  heldRow: (J, pid) => ({ uid: pid, board: 'highrise-daily', v: 'held', f: Math.floor(Number(J.f) || 0), p: Math.floor(Number(J.p) || 0), k: Math.floor(Number(J.k) || 0), ms: Math.floor(Number(J.ms) || 0), ff: '', so: 0, hy: String(J.hy || ''), hn: Math.floor(Number(J.hn) || 0), hm: Math.floor(Number(J.hm) || 0) }),
  /** THE ROOM WINS (`pause { room }` — api/daily.js checks the room really started a game): a FREE hold owed — the next START opens it */
  act({ action, record, room = false, roomProof = null }) {
    if (action !== 'pause') return { refused: 'bad_move', status: 400 };
    if (!record || !record.l) return { refused: 'not_started' };
    if (record.e) return { refused: 'done' };
    if (!room) return { refused: 'no_room_game' };
    if (record.room) return { record, resp: { held: 1 } };
    if (holdsOf(record).r >= ROOM_HOLDS) return { refused: 'pause_limit' };
    // (HIGH RISE DAILY B — THE FRESH-EYES REVIEW: a FREE hold = ONE per REAL game start — roomFree: the start's own id never used before,
    //  stamped after the open leg's GO (an interruption of THIS leg), 1+ OTHER player with a profile old enough to count)
    const why = roomFree(record, roomProof);
    if (why) return { refused: why };
    return { record: { ...record, room: 1, rk: { ...(record.rk || {}), [roomKey(roomProof.key)]: 1 } }, resp: { held: 1 } };
  },
  /** what a resumed / ended screen gets without a start: the holds + whether the run is over */
  resume: ({ record, data }) => ({ seed: data && data.seed, holds: holdsOf(record).h, left: holdsLeft(record), ...(record && record.e ? { e: 1 } : {}) }),
  /** FIXES R2 — TAP A TICKET: the finished run's end screen (the judge's own numbers — never a phone's) · `s` = the tower's picture: SHARE TODAY's own
   *  spoiler-free inputs (THE TAP BISECT's add-on, Nov 29 — the sheet said "Your run is resting") */
  async endView({ record, data, day, pid }) {
    if (!record || !record.e || !data) return null;
    const J = await judged({ record, data, day, pid });
    return { f: J.f || 0, p: J.p || 0, ms: J.ms || 0, w: J.w || '', h: J.h || 0, s: await this.share({ record: J, data, day, pid }), ...(J.cut ? { cut: 1 } : {}), ...(J.bad ? { bad: 1 } : {}), ...starsOut(J, day) };
  },
  /** DAILY B — SHARE TODAY's inputs (SPOILER-FREE — held.js#shareOf: { f, p, w[], x[], pf[] }) + NEW DAILY BEST from the player's own DAILY BEST */
  async share({ record, data, day, pid }) {
    if (!record || !record.e || !data) return null;
    const L = logOf(record, await nodesOf(day, record), { seed: data.seed, rs: dayRs(day), markAt: markAtNow() });
    const S = L.why ? { f: 0, p: 0, w: [], x: [], pf: [] } : shareOf(data.seed, L.events, dayRs(day));
    const nb = pid ? bestView(await val(`pstats/${pid}/db/${GAME}`), day).newBest : false;
    // (HIGH RISE DAILY B — `c`: how the run ended, THE JUDGE's word (the own card's poster line) — kept on the record by the finish's judge)
    return { ...S, ...starsOut(record, day), day: /^d\d{8}$/.test(String(day || '')) ? String(day) : null, ...(twistOf(dayRs(day)) ? { tw: twistOf(dayRs(day)) } : {}), nb: nb ? 1 : 0, ...(record.hh ? { chk: 1 } : {}), ...(record.w && !L.why ? { c: String(record.w) } : {}) };
  },
  /** HIGH RISE DAILY B — a HELD run's ticket (`today { prog }`): the floor the run stands on in the SERVER's own log (the legs it has — never the
   *  phone's word) + the holds left → { f, left } | null (no run / ended / a refused log) */
  // (THE SECURITY PASS — D6's note: `today` read EVERY leg of the open run each call — now the CLOSED legs (every leg before the last: final once
  //  a later one is open) are read + logged ONCE a warm instance (PREFIX), the open leg each call — it is the one that changes)
  async progress({ pid, day }) {
    const record = await val(`${base(day)}/p/${pid}`);
    if (!record || record.e || !record.l) return null;
    const legs = legsOf(record), data = await hrDay(day), rs = dayRs(day), opts = { seed: data && data.seed, rs, markAt: markAtNow() };
    if (!data || !legs.length) return null;
    const last = legs[legs.length - 1], key = `${day}|${pid}|${legs.length}|${last.go}`;
    let from = legs.length > 1 ? PREFIX.get(key) : null;
    if (legs.length > 1 && !from) {
      const head = { ...record, l: Object.fromEntries(legs.slice(0, -1).map(x => [x.i, record.l[x.i]])) }, P = logOf(head, await nodesOf(day, head), opts);
      if (P.why || P.cut || P.hold) from = null;   // (a log that ends early: read whole below, as before)
      else { from = { n: legs.length - 1, events: P.events, legs: P.legs, nc: P.nc }; PREFIX.set(key, from); for (const k of [...PREFIX.keys()].slice(0, -200)) PREFIX.delete(k); }
    }
    const nodes = from ? { [last.i]: await val(proofPath(day, last.u, last.i)) } : await nodesOf(day, record);
    const L = logOf(record, nodes, { ...opts, from });
    if (L.why) return null;
    return { f: floorsAfter(data.seed, L.events, rs), left: holdsLeft(record) };
  },
  /** THE DAY'S CLOSE + `today`'s settle gate (settleHeld does the work) */
  abandon: () => null,
  /** THE PRUNE: the leg nodes past PROOF_DAYS (the run's result stays on its record + the day's score rows) — daily-close.js#sweepRuns */
  pruneDays: PROOF_DAYS + 3,
  async prune({ day, back }) {
    if (back <= PROOF_DAYS) return 0;
    if (Number(await val(`${base(day)}/pr`)) >= 1) return 0;
    await ref('/').update({ [`${base(day)}/w`]: null, [`${base(day)}/pr`]: 1 });
    return 1;
  },
};
export { HOLDS };
