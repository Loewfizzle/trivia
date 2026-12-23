// HOLD'EM — THE DEALER's database half (HE2). The ops arrive on POST /api/report { holdem: <op>, room, … } (STILL 8 FUNCTIONS —
// report.js is the room-match function: it already reads rooms/{CODE} + credits matches through stats.js#applyMatch, which the dealer
// reuses for the match's end with no host relay). docs/holdem.md "THE DEALER".
//
//   start      { room, mode: 'tournament'|'cash', speed? }   the HOST only — seats = the room's players (≤ 8, not kicked)
//   act        { room, hand, seq, action, amount? }           fold · check · call · bet / raise (TO amount) · allin — your own seat only
//   pre        { room, hand, pre: 'checkfold'|'check'|'callany'|null } your queued pre-action (kept on the server — fires while your phone sleeps)
//   show       { room, hand }                                 the optional SHOW after everyone folded to you
//   poke       { room }                                       whatever the server's clock says is DUE (cheap when nothing is: 5 small reads in parallel, no write)
//   rebuy · back · leave · sit  { room }                      CASH: rebuy at zero · back from AWAY / SAT OUT · leave · a late joiner sits down
//   endSession { room }                                       the HOST only, CASH: closes now, or when the running hand ends
//
//   hrec/{CODE}                { j: the record (JSON), seq, due, id, ended, at }   SERVER ONLY (the rules' default deny) — the deck, every card
//   rooms/{CODE}/holdem        { seq, at, m/… t/… s/… p/… e/… }                    THE LEAN WIRE (js/games/holdem/wire.js — HE3): the public view
//                                                                                  as small parts; any signed-in reader; written by the server only
//   hole/{CODE}/{uid}          { h: hand, c?: [2 cards], pre? }                    that uid only (+ never a kicked one); server-written
// Every op = ONE transaction on hrec/{CODE} (held in the SDK's cache for the call — DFIX3's trick: the first attempt sees the real
// record), then ONE multi-path update: only the public parts that changed + the seats' private nodes that changed + the room's
// meta/activeAt (HE3 — a 2 h DEEP match is never closed by the 1 h idle rule). A publish that lands out of order (two calls racing)
// leaves the published `seq` behind the record's — the next call (any op, a poke included) sees it and writes the whole view (THE HEAL).
import { randomInt } from 'node:crypto';
import { ApiError } from './http.js';
import { ref, val, emulated, adminPids } from './fb.js';
import { GAMES } from '../../js/config.js';
import { take } from './limit.js';
import { noTiming } from './timing.js';
import { pidOf } from './profiles.js';
import { holdemCounters } from '../../js/core/match-report.js';
import { DealerError, newRecord, applyOp, advance, dueOf, publicOf, holeOf, seatUids, resultRows, abandoned, cleanAt, counts, watchOf } from './holdem-dealer.js';
import { toWire, wireDiff, nestWire, wireBytes } from '../../js/games/holdem/wire.js';
import { MAX_SEATS } from '../../js/games/holdem/structure.js';

export const OPS = ['start', 'act', 'pre', 'show', 'poke', 'rebuy', 'back', 'leave', 'sit', 'endSession', 'endGame'];
/** THE HARDENING PASS — B11: the moves of a hand — only a SEATED player's (checked on the record's small seat list `s` before the record is read) */
export const SEAT_OPS = ['act', 'pre', 'show'];   // (FR7 FIXES A: + endGame — the host's END GAME)

/** THE CALL BUDGET (per uid): a fast 8-player table's host pokes + acts ≈ 25 calls a minute — 900 / 10 min leaves room; a flood → 429. */
export const CALLS = { max: 900, windowMs: 10 * 60_000 };

// THE SERVER's RANDOMNESS: Node's crypto (no secret, no env var). The emulator-only test hooks below swap in a seeded rng + a clock —
// never honoured outside the emulators (FIREBASE_DATABASE_EMULATOR_HOST), so production stays crypto + Date.now().
const cryptoRng = () => randomInt(0, 2 ** 47) / 2 ** 47;
let testRng = null, testClock = null;
export function setTestRng(fn) { testRng = emulated() ? fn : null; }
export function setTestClock(fn) { testClock = emulated() ? fn : null; }
const rngNow = () => (emulated() && testRng) || cryptoRng;
export const clockNow = () => (emulated() && testClock ? testClock() : Date.now());

/**
 * HE8 — THE OWNER'S LIVE TEST: may this host START a match? While HOLD'EM's GAMES row is `playable: false` only a room HOSTED BY THE OWNER
 * may (the host's uid → their profile id → ADMIN_PIDS — the same owner test as the radio's roles, api/_lib/radio.js#roleOf; never a client
 * flag). `playable: true` opens it to every host. On the LOCAL EMULATORS (the E2E + the passes' play-tests on `&preview=1`) the table stays
 * open, unless the test switch `testHoldemGate` is set — then the live rule runs (the owner = ADMIN_PIDS or `testAdmins/{pid}`, as roleOf).
 */
export async function startOpen(uid) {
  const row = GAMES.find(g => g.id === 'holdem');
  if (row && row.playable) return true;
  const pid = await pidOf(uid);
  if (pid && adminPids().includes(pid)) return true;
  if (!emulated()) return false;
  if (pid && (await val(`testAdmins/${pid}`))) return true;
  return !(await val('testHoldemGate'));
}

// THE CALL BUDGET off the hot path (daily.js's DFIX3 pattern): a per-instance window decides at once; the shared rl/hd_{uid} count is
// written behind it — HE10 (A20): in batches (the first call of a window, then every BUDGET_EVERY calls, the batch's size at once — never a
// transaction on every call), and its refusal lifts the local count so a flood across warm instances still stops
export const BUDGET_EVERY = 20;
const BUDGET = new Map();
function budget(uid, now) {
  const key = String(uid).replace(/[.#$[\]/]/g, '_');
  let b = BUDGET.get(key);
  if (!b || now - b.t >= CALLS.windowMs || now < b.t) {
    b = { n: 0, t: now, owe: 0 };
    BUDGET.set(key, b);
    if (BUDGET.size > 4000) for (const k of [...BUDGET.keys()].slice(0, 1000)) BUDGET.delete(k);
  }
  if (b.n >= CALLS.max) return false;
  b.n++; b.owe++;
  if (b.n === 1 || b.owe >= BUDGET_EVERY) {
    const by = b.owe;
    b.owe = 0;
    take(`hd_${key}`, CALLS.max, CALLS.windowMs, now, by).then(ok => { if (!ok) b.n = Math.max(b.n, CALLS.max); }).catch(() => {});
  }
  return true;
}
export const forgetHoldemBudgets = () => BUDGET.clear();

const ROOM = /^[A-Z]{4}$/;
const MATCH_ID = /^[a-z0-9]{3,16}$/;
/** HE3 — start's `at` (the console's walk inside): the first deal waits for it, at most this far ahead. */
export const START_AHEAD_MS = 10_000;
/** HE3 — the room's meta/activeAt, stamped with a dealer write at most once a minute (the idle close waits an hour). */
export const ACTIVE_EVERY_MS = 60_000;
/** TESTS ONLY (the emulator suite prints it): the bytes of each publish — { kinds: the new events' types, diff, full }. */
export const wireStats = [];
const asApi = e => new ApiError(e.status, e.code, e.message, e.extra);

/** HE10 (A15): the seated players no longer in the room (their players/{uid} is gone) — or kicked → { uid: true } | null */
function goneOf(rec, players, kicked) {
  const out = {};
  for (const x of rec.m.table.seats) if (!players[x.id] || kicked[x.id]) out[x.id] = true;
  return Object.keys(out).length ? out : null;
}

/** Hold a node in the SDK's cache for the call (a transaction's first attempt then runs on the real value — one round trip). */
function holdRef(r) {
  const hold = () => {};
  r.on('value', hold);
  return { loaded: new Promise((res, rej) => r.once('value', s => res(s.val()), rej)), off: () => r.off('value', hold) };
}

/**
 * ONE HOLD'EM CALL. uid = the verified caller (requireUser). → { ok, seq, hand, due, now, changed } — or an ApiError:
 * 400 bad_* · 403 not_in_room / kicked / not_host / not_open (HE8 — a non-owner host while HOLD'EM isn't playable) / not_seated · 404 no_match · 409 stale (+ seq, hand) / illegal / running · 429 slow_down.
 */
export async function holdemAction(uid, body, now = clockNow(), T = noTiming) {
  body = body && typeof body === 'object' ? body : {};
  const op = String(body.holdem || ''), code = String(body.room || '');
  if (!OPS.includes(op)) throw new ApiError(400, 'bad_action', 'No such move.');
  if (!ROOM.test(code)) throw new ApiError(400, 'bad_room');
  if (!budget(uid, now)) throw new ApiError(429, 'slow_down', 'Too many moves — wait a moment.');
  T.mark('pre');
  const recPath = `hrec/${code}`, rp = `rooms/${code}`;

  // THE POKE's cheap path: nothing due by the server's clock → 5 small reads in parallel, no write
  if (op === 'poke') {
    // (HE11: the room's players + kicked maps — ≤ 8 small rows — and the record's WATCH list, so a seat whose player left / was kicked
    //  goes AWAY on the very next poke, never "the next full call")
    const [due, playersRaw, kickedRaw, recSeq, pubSeq, watch] = await Promise.all([val(`${recPath}/due`), val(`${rp}/players`), val(`${rp}/kicked`),
      val(`${recPath}/seq`), val(`${rp}/holdem/seq`), val(`${recPath}/w`)]);
    T.mark('load');
    const players = playersRaw && typeof playersRaw === 'object' ? playersRaw : {}, kickedMap = kickedRaw && typeof kickedRaw === 'object' ? kickedRaw : {};
    if (!players[uid] || kickedMap[uid]) throw new ApiError(403, 'not_in_room', 'Only someone in the room can poke the table.');
    const leaver = Array.isArray(watch) && watch.some(id => !players[id] || kickedMap[id]);
    // (THE HEAL: a published view behind the record → the full path below rewrites it)
    if (!leaver && (due == null || now < due) && (recSeq == null || recSeq === pubSeq)) return { ok: true, changed: false, due: due ?? null, now };
  }

  const recRef = ref(recPath);
  // THE HARDENING PASS — B11 (THE SERVER REVIEW's dealer/h05: "any op but a poke read the WHOLE record (11.5 KB at 8 seats) + 7 nodes before it
  // knew the caller was not seated — 300 refused calls, nothing written, ~1.5 GB a day per uid"): the SMALL reads + every check that needs no
  // record come FIRST — in the room, not kicked, the host for a host's move, SEATED for a hand's move (`s` — the seat list kept beside the
  // record, a few ids) — and only then the record itself
  let recHold = null;
  try {
    const needHost = op === 'start' || op === 'endSession' || op === 'endGame';
    // (HE3: only the published view's NUMBER is read — never the view itself: the lean wire writes parts, the heal compares numbers.
    //  HE10: the room's players on every full call (≤ 8 small rows — A15: a seat whose player left the room goes AWAY at once) + the room's
    //  createdAt (A16: a record from an earlier room with the same word is never advanced))
    const [playersRaw, kicked, hostId, roomAt, pubSeq, roomGame, goM, seatList] = await Promise.all([
      val(`${rp}/players`), val(`${rp}/kicked`), needHost ? val(`${rp}/meta/hostId`) : null,
      val(`${rp}/meta/createdAt`), val(`${rp}/holdem/seq`), op === 'start' ? val(`${rp}/game/matchId`) : null,
      op === 'start' ? val(`${rp}/meta/go/m`) : null, SEAT_OPS.includes(op) ? val(`${recPath}/s`) : null]);
    const players = playersRaw && typeof playersRaw === 'object' ? playersRaw : {};
    const inRoom = !!players[uid];
    const kickedMap = kicked && typeof kicked === 'object' ? kicked : {};
    if (!inRoom) throw new ApiError(403, 'not_in_room', 'Only someone in the room can play at its table.');
    if (kickedMap[uid]) throw new ApiError(403, 'kicked', 'You were removed from this room.');
    const isHost = hostId === uid;
    if (needHost && !isHost && op !== 'start') throw new ApiError(403, 'not_host', 'Only the host ends the game.');
    if (op === 'start' && !isHost) throw new ApiError(403, 'not_host', 'Only the host starts the game.');
    if (Array.isArray(seatList) && !seatList.includes(uid)) throw new ApiError(403, 'not_seated', 'You are not at this table.');   // (an old record with no list: the full path decides)
    if (op === 'start' && !(await startOpen(uid))) throw new ApiError(403, 'not_open', 'HOLD’EM is still being built — only the owner can open a test table.');
    recHold = holdRef(recRef);
    await recHold.loaded;
    T.mark('load');
    const rng = rngNow();

    // ONE transaction on the server's record
    let prev = null, next = null, refused = null, attempts = 0, gone = null;   // gone: 'clean' | 'room' — the record deleted (HE10 — A16)
    const tx = await recRef.transaction(cur => {
      attempts++; refused = null; prev = null; next = null; gone = null;
      prev = cur && typeof cur.j === 'string' ? JSON.parse(cur.j) : null;
      if (prev && op !== 'start') {
        // HE10 (A16): a record from an EARLIER room with this word (its createdAt differs) is never advanced — it goes; a finished match
        // whose result is sent goes CLEAN_AFTER_MS after its end (the deck, every card, the record)
        if (prev.roomAt != null && roomAt != null && prev.roomAt !== roomAt) { gone = 'room'; return null; }
        const c = cleanAt(prev);
        if (c != null && now >= c) { gone = 'clean'; return null; }
      }
      let rec;
      try {
        if (op === 'start') {
          // (HE3: the console's END GAME / BACK TO THE ROOM leaves a match unfinished — a NEW start the console stamped (meta/go = this
          //  start's matchId) while the room's game is no longer that match may replace it, like an abandoned one)
          const left = !!prev && !!body.matchId && goM === body.matchId && roomGame !== prev.id && body.matchId !== prev.id;
          if (prev && !left && !abandoned(prev, { roomAt, players, kicked: kickedMap })) throw new DealerError(409, 'running', 'A game is already running at this table.', { seq: prev.seq });
          // seats = the room's players, not kicked — HE3: only those the console names (its connected players) when it names them
          const want = Array.isArray(body.uids) ? new Set(body.uids.map(String)) : null;
          // (HE11 — FR7-B's NICE: two joins racing at 7 can make 9 in a room — the table SEATS THE FIRST 8 by when they joined, the rest
          //  watch; it was a 409 `too_many` with no word on screen. The host's phone says it — index.js#start)
          const uids = Object.keys(players || {}).filter(u => !kickedMap[u] && (!want || want.has(u))).sort((a, b) => ((players[a] || {}).joinedAt || 0) - ((players[b] || {}).joinedAt || 0)).slice(0, MAX_SEATS);
          const at = Number.isFinite(body.at) ? Math.min(now + START_AHEAD_MS, Math.max(now, body.at)) : now;
          const id = MATCH_ID.test(String(body.matchId || '')) ? String(body.matchId) : null;
          rec = newRecord({ code, uids, mode: body.mode, speed: body.speed, now, rng, prevSeq: prev ? prev.seq : 0, roomAt: roomAt ?? null, dealAt: at, id });
          advance(rec, now, rng);
        } else {
          if (!prev) throw new DealerError(404, 'no_match', 'No game at this table.');
          rec = JSON.parse(cur.j);
          applyOp(rec, op, uid, body, { now, rng, isHost, kicked: kickedMap, gone: goneOf(rec, players, kickedMap) });
        }
      } catch (e) {
        if (!(e instanceof DealerError)) throw e;
        refused = e;
        // a refusal writes nothing — unless the server's clock moved the table first (HE10 — A14: the caught-up table is still written)
        if (!e.advanced) return undefined;
      }
      // the public view's number moves only when what a phone can see changed (a pre-action toggle is private)
      if (prev && op !== 'start' && JSON.stringify(publicOf(rec)) !== JSON.stringify(publicOf(prev))) rec.seq = prev.seq + 1;
      const j = JSON.stringify(rec);
      if (cur && cur.j === j) return undefined;                    // nothing changed (a poke a moment early, a repeat) → nothing written
      next = rec;
      return { j, seq: rec.seq, due: dueOf(rec), id: rec.id, ended: !!rec.m.ended, at: now, w: watchOf(rec), s: rec.m.table.seats.map(x => x.id) };
    }, undefined, false);
    T.mark('tx', attempts);
    if (gone && tx.committed) {
      // the record went: its private nodes with it; the table's `due` → nothing (the phones stop poking — the rest of the view stays: the podium)
      await ref('/').update({ [`hole/${code}`]: null, ...(gone === 'clean' ? { [`${rp}/holdem/m/due`]: 'null' } : {}) });
      T.mark('write');
      if (gone === 'room') throw new ApiError(404, 'no_match', 'No game at this table.');
      return { ok: true, changed: true, seq: prev ? prev.seq : null, hand: prev ? prev.m.table.hand : null, due: null, now, cleaned: true };
    }
    const changed = !!(tx.committed && next);
    let rec = changed ? next : prev;
    // THE HEAL: the published view is behind (an out-of-order publish) → this call writes it whole — the seats' private nodes too (HE11:
    // a publish lost right after a DEAL left that seat with no cards for the hand)
    if (changed) { await publish(code, op === 'start' || !prev || pubSeq !== prev.seq ? null : prev, next, now); T.mark('write'); }
    else if (rec && pubSeq !== rec.seq) { await publish(code, null, rec, now); T.mark('write'); }
    if (refused) throw asApi(refused);
    // the match is over and its result not yet sent (this call ended it, or an earlier try failed — the poke retries: due = now)
    if (rec && rec.m.ended && !rec.rep) { rec = await settleReport(code, rec, now); T.mark('report'); }
    if (!rec) return { ok: true, changed: false, seq: null, hand: null, due: null, now };
    return { ok: true, changed, seq: rec.seq, hand: rec.m.table.hand, due: dueOf(rec), now, ...(op === 'start' ? { id: rec.id } : {}) };
  } finally { if (recHold) recHold.off(); }
}

/**
 * THE LEAN WIRE (HE3): ONE multi-path update — the public parts that changed since `prev` (prev null = the whole view, the node
 * replaced: a start or THE HEAL), every seat's private node that changed, and the room's meta/activeAt (at most once a minute — the
 * last stamp is remembered per warm instance).
 */
async function publish(code, prev, next, now, { holes = true } = {}) {
  const rp = `rooms/${code}`, u = {};
  const pubNext = publicOf(next);
  if (!prev) u[`${rp}/holdem`] = { seq: next.seq, at: now, ...nestWire(toWire(pubNext)) };
  else if (prev.seq !== next.seq) {
    for (const [k, v] of Object.entries(wireDiff(publicOf(prev), pubNext))) u[`${rp}/holdem/${k}`] = v;
    u[`${rp}/holdem/seq`] = next.seq;
    u[`${rp}/holdem/at`] = now;
  }
  if (holes) {
    if (!prev) {                                                   // a new match (or a heal): the room's private nodes replaced whole
      const all = {};
      for (const id of seatUids(next)) { const h = holeOf(next, id); if (h) all[id] = h; }
      u[`hole/${code}`] = Object.keys(all).length ? all : null;
    } else {
      for (const id of new Set([...seatUids(prev), ...seatUids(next)])) if (JSON.stringify(holeOf(prev, id)) !== JSON.stringify(holeOf(next, id))) u[`hole/${code}/${id}`] = holeOf(next, id);
    }
  }
  const wrote = !!(u[`${rp}/holdem`] || u[`${rp}/holdem/seq`] != null);
  const stamp = wrote && now - (ACTIVE.get(code) || 0) >= ACTIVE_EVERY_MS;
  if (stamp) u[`${rp}/meta/activeAt`] = now;
  if (!Object.keys(u).length) return;
  await ref('/').update(u);
  if (stamp) { ACTIVE.set(code, now); if (ACTIVE.size > 2000) for (const k of [...ACTIVE.keys()].slice(0, 500)) ACTIVE.delete(k); }
  if (emulated() && wireStats.length < 20000) {                  // (HE10 — A19: the tests' byte accounting never runs in production)
    const pubPart = Object.fromEntries(Object.entries(u).filter(([k]) => k.startsWith(`${rp}/holdem`)));
    const kinds = [...new Set((next.ev || []).filter(e => !prev || e.n > (prev.evn || 0)).map(e => e.t))];
    wireStats.push({ kinds, diff: wireBytes(pubPart), full: wireBytes({ seq: next.seq, at: now, j: JSON.stringify(pubNext) }), whole: !prev });
  }
}
// (the last activeAt stamp per room, per warm instance — a cold instance stamps once more: one more stamp, never one fewer)
const ACTIVE = new Map();

/**
 * THE RESULT, ONCE: the match is over → its summary from the SERVER's OWN record goes through the server-checked path every room match
 * uses (results/{CODE}_{matchId} claimed by a transaction; stats.js#applyMatch = XP, the streak, the counters — exactly once per player
 * by pstats m/{key}). No client claim, no host relay. A failure leaves rec.rep unset → the next poke (due = now) tries again.
 */
async function settleReport(code, rec, now) {
  let status = 'done';
  try { status = await reportMatch(code, rec, now); } catch (e) { console.warn('holdem report', e && e.message); return rec; }
  let next = null;
  await ref(`hrec/${code}`).transaction(cur => {
    if (!cur || typeof cur.j !== 'string') return undefined;
    const r = JSON.parse(cur.j);
    if (r.id !== rec.id || r.rep) return undefined;
    r.rep = status; r.seq += 1; next = r;
    return { ...cur, j: JSON.stringify(r), seq: r.seq, due: dueOf(r), at: now };
  });
  if (!next) return rec;
  await publish(code, rec, next, now);
  return next;
}

/** → 'done' | 'skipped' (fewer than 2 who played) | 'short' (HE10 — A7: too short to count). Exactly once by the results claim + pstats m/{key}. */
export async function reportMatch(code, rec, now) {
  const key = `${code}_${rec.id}`;
  // HE10 (A2): only the DEALER's own result counts as done — anything else under this key (a host's forged snapshot) is overwritten from the record
  const mine = r => !!(r && r.st === 'done' && r.src === 'dealer');
  // THE ONE DAY LINE (FR7 FIXES C — M1): credited by the MATCH TIME — the dealer's own end (≤ now); a match that ended BEFORE THE PROGRESS
  // RESET is never paid in the new epoch (sealed done, the table's end screen as a 'skipped' one) — checked first, before anything is counted
  const at = Math.min(Number(rec.m && rec.m.endAt) || now, now);
  const resetAt = Number(await val('progress/resetAt')) || 0;
  if (resetAt > 0 && at < resetAt) {
    if (!mine(await val(`results/${key}`))) await ref(`results/${key}`).set({ st: 'done', at: now, g: 'holdem', src: 'dealer', by: 'dealer', pre: 1, o: {} });
    return 'skipped';
  }
  if (!counts(rec)) return 'short';
  const ex = resultRows(rec);
  if (!ex) return 'skipped';
  const done = await val(`results/${key}`);
  if (mine(done)) return done.pre ? 'skipped' : 'done';
  const claim = await ref(`results/${key}`).transaction(cur => {
    if (mine(cur)) return undefined;
    if (cur && cur.st === 'busy' && now - (cur.at || 0) < 30_000) return undefined;
    return { st: 'busy', at: now, by: 'dealer', ...(cur && cur.o && cur.src === 'dealer' ? { o: cur.o } : {}) };   // (M4: an earlier try's outcomes kept)
  });
  if (!claim.committed) {
    const cur = claim.snapshot.val();
    if (mine(cur)) return 'done';
    throw new Error('being counted');
  }
  const [{ applyMatch, needsRetry, mergeOutcomes }, { bumpPlayed }, { dedupePids }] = await Promise.all([import('./stats.js'), import('./activity.js'), import('../../js/core/progress.js')]);
  const tried = claim.snapshot.val() || {};
  const pids = {};
  await Promise.all(Object.keys(ex.rows).map(async u => { const pid = await pidOf(u); if (pid) pids[u] = pid; }));
  // (THE LOCKDOWN PASS — A3 GHOST SEATS: a seat dealt in with no profile is never COUNTED — n = the distinct profiles dealt in; under 2 = no
  //  match to pay; the knockouts re-bounded by that n)
  const realN = new Set(Object.keys(ex.rows).map(u => pids[u]).filter(Boolean)).size;
  if (realN < 2) return 'skipped';
  if (realN !== ex.n) {
    ex.n = realN;
    for (const [u, r] of Object.entries(ex.rows)) {
      const hc = holdemCounters({ mode: rec.mode, win: r.win, kos: ex.summary && ex.summary.players && ex.summary.players[u] ? ex.summary.players[u].kos : 0, n: realN });
      if (hc.tw) r.c.tw = hc.tw; else delete r.c.tw;
      if (hc.ko) r.c.ko = hc.ko; else delete r.c.ko;
      r.reach = hc.reach || undefined; if (!r.reach) delete r.reach;
    }
  }
  dedupePids(ex.rows, pids);
  const meta = await val(`rooms/${code}/meta`);
  const { summary, ...rows } = ex;
  const outcomes = mergeOutcomes(tried.o, await applyMatch(key, rows, pids, now, { code, meta, win: { c: code, s: rec.m.startAt, e: rec.m.endAt || now } }, at, tried.o));
  // (M4: a player the gap skipped / a transaction that didn't commit → NOT done: the outcomes kept, rec.rep stays unset → the next poke tries again)
  if (needsRetry(outcomes)) {
    await ref(`results/${key}`).set({ st: 'retry', at: now, g: 'holdem', src: 'dealer', by: 'dealer', o: outcomes });
    throw new Error('retry: a player to count again');
  }
  if (!tried.o) await bumpPlayed('holdem', now).catch(() => {});
  // (HOLD'EM IN THE CITY: each profile's knockouts kept with the result — THE HOLD'EM BOARD's back-fill rebuilds from these records; the
  //  dealer's own record is deleted 8 s after the end)
  const ko = {};
  for (const [u, r] of Object.entries(rows.rows || {})) if (pids[u] && r.c && r.c.ko) ko[pids[u]] = r.c.ko;
  await ref(`results/${key}`).set({ st: 'done', at: now, g: 'holdem', mode: ex.mode, n: ex.n, src: 'dealer', by: 'dealer', o: outcomes, ...(Object.keys(ko).length ? { ko } : {}) });
  return 'done';
}
