// FREEFALL's DAILY on the server (FREEFALL DAILY A — docs/freefall.md "THE DAILY"; the owner: docs/games/plan.md "THE FREEFALL DAILY"): the
// cartridge (FREEFALL_DAILY — registered in dailies.js#SERVER_CARTS; its config.js#DAILIES row ships `on: false`) + THE TRIES' database half
// (the pure halves: ./freefall-tries.js · js/games/freefall/legs.js). THREE TRIES ALL DAY (JAYWALK J3's), each try a HELD RUN in LEGS (HIGH RISE's):
//   start   → a try in flight: a RESUME (a hold — the open leg CLOSED first: what the server read is final; its log must END in a hold that
//             COUNTED — THE PAUSE GAP — then a new leg opens AT that hold's tick) or, when it can't come back (the hold did not count / no hold
//             left / the run over / a refused log / the phone's own end whose FINISH never came), that try CLOSED + scored here · no try in
//             flight: a FRESH try (≤ 3 a day; a 4th → 409 no_tries)
//   (the chunks: the phone appends them to its leg's proof node — server-stamped, the rules check them: database.rules.json dly/freefall)
//   finish  → the open try CLOSED (its leg closed) → THE JUDGE replays every leg (+ THE HOLD) → the day's score (api/daily.js#finishTry)
//   pause   → THE ROOM WINS: a FREE hold owed on the open try (the room really started a game — api/daily.js checks it); the next START opens it
//   settle  → `today` / THE DAY'S CLOSE: an open try that can't come back is CLOSED + scored (force: the day is over — whatever its state)
import { ref, val } from './fb.js';
import { putNode, untouched, askOf } from './start-key.js';
import { dailySeed } from './dailies.js';   // (a cycle — dailies.js lists this cartridge; the seed is only read inside a call)
import { streakDay, dayStartAt } from '../../js/core/streak.js';
import { bestView } from '../../js/core/daily-best.js';
import { ffTooPerfect, ffHoldWhy } from '../../js/core/match-report.js';
import { PROOF_DAYS, legsOf, legLive, logOf, judgeTry, resumeProblem, nextHoldKind, holdsLeft, tryRules } from '../../js/games/freefall/legs.js';
import { TRIES, triesOf, openOf, leftOf, usedOf, lastLeg, openTry, addLeg, againLeg, closeTry, bestTry, heldDay, dayScore, triesView, shareOf, roomHold } from './freefall-tries.js';

export const GAME = 'freefall';
const SEEDS = new Map();
/** THE DAY: its seed (an HMAC of THE DAILY SECRET — the same for everyone, memoised per warm function; never computable from the date) */
export async function ffDay(day) {
  if (!SEEDS.has(day)) {
    const p = dailySeed(GAME, day).then(seed => ({ seed: `f${seed}` }), e => { SEEDS.delete(day); throw e; });
    SEEDS.set(day, p);
    for (const k of [...SEEDS.keys()].slice(0, -4)) SEEDS.delete(k);
  }
  return SEEDS.get(day);
}
export const forgetFfDays = () => SEEDS.clear();

const base = day => `dly/${GAME}/${day}`;
/** a leg's proof node (the phone writes here — the uid that opened the leg, the try, the leg) */
export const proofPath = (day, uid, tri, leg) => `${base(day)}/w/${uid}/${tri}/${leg}`;
/** every leg node of a try → { [leg]: node } */
async function nodesOf(day, tr) {
  const legs = legsOf(tr), got = await Promise.all(legs.map(L => val(proofPath(day, L.u, tr.i, L.i))));
  return Object.fromEntries(legs.map((L, k) => [L.i, got[k]]));
}
/** CLOSE the open leg's node (its `e` = now, once — the rules then take no chunk on it): `x` = the SERVER closed it (a hold's START, the try's
 *  end), in ONE transaction, only while it is still open — a leg the PHONE closed (its own end: `e`, no `x`) keeps saying so */
async function closeLeg(day, tr, now, why) {
  const L = lastLeg(tr);
  if (!L) return;
  // (applyLocally FALSE — the FRESH-EYES REVIEW's race: a cold cache's optimistic `{ x, e }` (no chunks) was what a CONCURRENT call in the same warm
  //  instance read: it judged an empty log — two FINISHes at once scored a try 0 floors)
  await ref(proofPath(day, L.u, tr.i, L.i)).transaction(cur => (cur && cur.e != null ? undefined : { ...(cur || {}), x: why, e: now }), undefined, false).catch(e => console.warn('ff close leg', e && e.message));
}

/** THE JUDGE's answer for a try (+ THE HOLD — too perfect for a human: `hh`, the numbers /admin's HELD LIST shows) */
async function scoreOf(day, tr) {
  const [{ seed }, nodes] = await Promise.all([ffDay(day), nodesOf(day, tr)]);
  const J = judgeTry({ seed, tr, nodes });
  if (J.bad) return J;
  const r = { f: J.f, b: J.b, br: J.br, od: J.od, sb: J.sb };
  return ffTooPerfect(r) ? { ...J, hh: 1, hw: ffHoldWhy(r).slice(0, 80) } : J;
}

/**
 * CLOSE the open try of `pid` on `day` — its open leg closed first (`x`), then scored from its legs as they stand — unless `onlyIfGone` and it
 * may still be in play / held with a hold left (the ticket's RESUME). → the closed try { i, …result } | null (nothing open / kept / closed elsewhere)
 */
export async function closeOpen({ pid, day, now, why = 'fin', onlyIfGone = false, today = streakDay(now), tri = null }) {
  const rec = await val(`${base(day)}/p/${pid}`);
  const tr = openOf(rec);
  if (!tr || (tri != null && tr.i !== tri)) return null;   // (`tri`: the try the phone's FINISH is for — one that comes late never closes the next one)
  if (onlyIfGone && !(await gone(day, tr, now, today))) return null;
  await closeLeg(day, tr, now, 'end');
  const result = await scoreOf(day, tr);
  let closed = null;
  await ref(`${base(day)}/p/${pid}`).transaction(cur => {
    if (cur == null) return null;
    // (THE FRESH-EYES REVIEW #13: the try scored is the try closed — a leg opened in between = moved on: retried by its caller)
    if (!cur.t || !cur.t[tr.i] || legsOf(cur.t[tr.i]).length !== legsOf(tr).length) return undefined;
    const nx = closeTry(cur, tr.i, result, { now, why });
    closed = nx ? { i: tr.i, ...result } : null;
    return nx || undefined;
  });
  return closed;
}
/** can the open try no longer come back? (its phone ended it · its leg quiet and either not held or with no hold left · a past day's) */
async function gone(day, tr, now, today) {
  const L = lastLeg(tr);
  if (!L) return true;
  const node = await val(proofPath(day, L.u, tr.i, L.i));
  if (node && Number.isFinite(node.e) && !node.x) return true;            // (the phone's own end that never reached FINISH)
  if (legLive(L, node, now)) return false;                                // (in play)
  if (day !== today) return true;                                         // (a try is today's — yesterday's held try closes at its 4 am)
  if (!nextHoldKind(tr)) return true;                                     // (quiet with no hold left)
  // (quiet + a hold left: still RESUME-able only if its log ends in a hold that COUNTED — else nothing can bring it back)
  const [{ seed }, nodes] = await Promise.all([ffDay(day), nodesOf(day, tr)]);
  const Lg = logOf(tr, nodes);
  return !!(Lg.why || Lg.cut || resumeProblem(seed, Lg.events, Lg.held, tryRules(tr)));
}

/** THE FIX PASS — S5 (HIGH RISE's / JAYWALK's): another profile's leg node at this path (the same phone's uid, a restore key) — that
 *  profile's open try CLOSED (judged from the node as it stands) before the path is taken, never wiped under it */
async function takeNode(day, uid, tri, leg, pid, now) {
  const n = await val(proofPath(day, uid, tri, leg)).catch(() => null);
  if (n && n.p && n.p !== pid) await closeOpen({ pid: String(n.p), day, now, why: 'close' }).catch(() => null);
}
const legOut = ({ seed, day, uid, tri, leg, go, z, t, ev = [], rec, tr, room = false }) => ({ seed, rs: tryRules(tr), try: tri, leg, go, z, t, path: proofPath(day, uid, tri, leg), ev,
  left: leftOf(rec), tries: triesView(rec), holds: holdsLeft(tr), ...(leg > 0 ? { held: 1 } : {}), ...(room ? { room: 1 } : {}) });

/**
 * START (api/daily.js `start` for a `tries` cartridge): a RESUME of the try in flight (a hold), that try CLOSED when it can't come back, or a
 * FRESH try. Tries are TODAY's (api/daily.js never resumes on yesterday's day). → { run } | { prior, ended: why } | { refused, run } | { prior, run }
 */
export async function startTry({ pid, uid, day, now, startedAt, today = streakDay(now), resume = false, k = null }) {
  // (THE FRESH-EYES REVIEW #7: a leg's GO is taken right before its write — the 3 · 2 · 1 never eaten by this call's own reads)
  const t0 = Date.now(), goNow = () => now + Math.max(0, Date.now() - t0);
  const recRef = ref(`${base(day)}/p/${pid}`);
  const [rec, { seed }] = await Promise.all([val(`${base(day)}/p/${pid}`), ffDay(day)]);
  const tr = openOf(rec);
  if (tr) {
    const L = lastLeg(tr), node = L ? await val(proofPath(day, L.u, tr.i, L.i)) : null;
    const end = async why => ({ prior: await closeOpen({ pid, day, now, why }), ended: why, run: { seed, left: leftOf(rec), tries: triesView(rec) } });
    // (THE START KEY — api/_lib/start-key.js: the START that opened this very leg, asked again — its answer was lost: the leg starts over, nothing spent)
    const ask = L ? askOf(tr.l[L.i], k, { now: goNow(), kr: tr.kr }) : null;
    if (ask === 'late') return { refused: 'busy', run: { seed } };
    if (ask === 'again' && L.u === String(uid) && untouched(node, pid)) {
      const Lg = logOf(tr, await nodesOf(day, tr));
      let made = null;
      const tx = Lg.why || Lg.cut ? null : await recRef.transaction(cur => { if (cur == null) return null; made = againLeg(cur, tr.i, { now: goNow(), k, n: legsOf(tr).length }); return made ? made.record : undefined; });
      if (tx && tx.committed && made) {
        await takeNode(day, uid, tr.i, L.i, pid, now);
        await putNode(proofPath(day, uid, tr.i, L.i), { go: made.go, z: made.z, p: pid });
        const R = tx.snapshot.val();
        return { run: legOut({ seed, day, uid, tri: tr.i, leg: L.i, go: made.go, z: made.z, t: L.t, ev: Lg.events.map((e, n) => (n === Lg.events.length - 1 && L.r ? { ...e, r: 1 } : e)), rec: R, tr: { ...R.t[tr.i], i: tr.i }, room: !!L.r }) };
      }
    }
    // (the open leg already closed BY THE PHONE — its own end (the dark, red, THE BOTTOM, the cap) whose FINISH never came: the try ENDED there)
    if (!L || (node && Number.isFinite(node.e) && !node.x)) return end('fin');
    // THE UNDO GUARD: the open leg CLOSED FIRST — then what the server has is final; a move that never landed is gone with the hold
    await closeLeg(day, tr, now, 'hold');
    const nodes = await nodesOf(day, tr), Lg = logOf(tr, nodes);
    if (Lg.why) return end('bad');
    if (Lg.cut) return end(Lg.cut.why === 'pause' ? 'hold' : 'cut');   // (a hold whose chunk came late: no pause — the card says so)
    if (!Lg.held) return end('hold');                                         // (hidden, and no hold reached the server in time: no pause)
    const kind = nextHoldKind(tr), rp = resumeProblem(seed, Lg.events, Lg.held, tryRules(tr));
    if (rp) return end('over');
    if (!kind) return end('hold');                                            // (a hold the rules can't take — the 4th)
    const n = legsOf(tr).length, T = Lg.held.t;
    let made = null;
    const tx = await recRef.transaction(cur => {
      if (cur == null) return null;
      const r = addLeg(cur, tr.i, { uid, now: goNow(), T, kind, n, k });
      made = r;
      return r ? r.record : undefined;
    });
    if (!tx.committed || !made) return { refused: 'busy', run: { seed } };
    await takeNode(day, uid, tr.i, made.leg, pid, now);
    await putNode(proofPath(day, uid, tr.i, made.leg), { go: made.go, z: made.z, p: pid });
    const R = tx.snapshot.val(), T2 = R.t[tr.i];
    const ev = Lg.events.map((e, k) => (k === Lg.events.length - 1 && kind === 'room' ? { ...e, r: 1 } : e));   // (the hold it goes on from: a free one says so)
    return { run: legOut({ seed, day, uid, tri: tr.i, leg: made.leg, go: made.go, z: made.z, t: T, ev, rec: R, tr: { ...T2, i: tr.i }, room: kind === 'room' }) };
  }
  // (THE FRESH-EYES REVIEW #2: a RESUME (the phone back from a pause) never opens a FRESH try — the try it held was closed meanwhile (`today`, the
  //  day turned): its end card, the next try only from TRY AGAIN)
  if (resume) { const last = triesOf(rec).filter(x => Number.isFinite(x.e)).pop() || null; return { ended: 'gone', prior: null, last: last ? { i: last.i, f: last.f || 0, w: last.w || '' } : null, run: { seed, left: leftOf(rec), tries: triesView(rec) } }; }
  let opened = null, refused = null;
  const tx = await recRef.transaction(cur => {
    const r = openTry(cur, { uid, now: goNow(), startedAt, dayAt: dayStartAt(day), k });
    if (r.refused) { refused = r.refused; opened = null; return undefined; }
    refused = null; opened = r;
    return r.record;
  });
  const R = tx.snapshot.val();
  if (refused || !opened) return { refused: refused || 'open', run: { seed, left: leftOf(R), tries: triesView(R) } };
  await takeNode(day, uid, opened.i, 0, pid, now);
  await putNode(proofPath(day, uid, opened.i, 0), { go: opened.go, z: opened.z, p: pid });
  return { run: legOut({ seed, day, uid, tri: opened.i, leg: 0, go: opened.go, z: opened.z, t: 0, rec: opened.record, tr: opened.record.t[opened.i] }) };
}

/**
 * THE RECOUNT (DAILY RUNS COUNT ON THE BOARDS, Dec 7 — api/_lib/daily-recount.js): every CLOSED try of a record RE-JUDGED from its proof legs as
 * they are stored — THE JUDGE + THE HOLD (scoreOf), the try's own rule set (legs.js#tryRules: deep / classic as recorded) — never the stored score.
 * A try whose legs are gone (THE PRUNE — PROOF_DAYS) = `gone`; an open try is left to its own close. READS ONLY.
 * → [{ i, r (the judge's answer + the try's `e`), hh (stored HELD), rl (released) } | { i, gone: 1, hh }]
 */
export async function rejudge({ day, record }) {
  const out = [];
  for (const tr of triesOf(record)) {
    if (!Number.isFinite(tr.e)) continue;
    const legs = legsOf(tr), nodes = legs.length ? await nodesOf(day, tr) : {};
    if (!legs.length || legs.some(L => !nodes[L.i])) { out.push({ i: tr.i, gone: 1, hh: !!tr.hh }); continue; }
    const r = await scoreOf(day, tr);
    out.push({ i: tr.i, r: { ...r, e: tr.e }, hh: !!tr.hh, rl: !!tr.rl });
  }
  return out;
}

// (FREEFALL ENDLESS, Dec 1: a try falls past 200 now — 2-floor buckets on to floor 600 (0 … 300); buckets 0 … 99 keep their floors, so a stored day reads the same)
export const FF_BUCKETS = 301;
export const FREEFALL_DAILY = {
  id: GAME, name: 'FREEFALL', better: 'high', buckets: FF_BUCKETS,
  /** 2-floor buckets (0 … 600 → 0 … 300) */
  bucket: score => Math.min(FF_BUCKETS - 1, Math.floor(Math.floor(Math.max(0, Number(score) || 0) / 1e5) / 2)),
  judged: true, tries: TRIES,
  moves: ['pause'],                                // (THE ROOM WINS — a FREE hold on the open try; the 3 player holds are taken by START itself)
  load: day => ffDay(day),
  startTry, closeOpen, rejudge,
  /** the day's score = the best CLOSED try (the record's — the phone's claim is never read) */
  verify: async (seed, result, { record } = {}) => dayScore(record),
  /** THE HOLD — the day's kept try is HELD (api/daily.js#finishRun: a non-counting finish, DAILY BEST untouched) */
  heldDay: ({ record }) => heldDay(record),
  /** DAILY RUNS COUNT ON THE BOARDS (Dec 7): a counted try = a proven run on freefall-solo (api/_lib/daily-board.js#creditRun) */
  runBoard: true,
  /** a HELD try's /admin row (api/daily.js#creditTry → api/_lib/held.js — `ffheld/`): the row names the daily (no board of its own); its RELEASE puts the
   *  day back (api/daily.js#releaseDay) AND credits the try on freefall-solo — the record, THE AVERAGE, the cards (DAILY RUNS COUNT ON THE BOARDS, Dec 7) */
  heldRow: (closed, pid) => ({ uid: pid, board: 'freefall-daily', v: 'held', f: Math.floor(Number(closed.f) || 0), b: Math.floor(Number(closed.b) || 0), br: Math.floor(Number(closed.br) || 0), ...(closed.od ? { od: Math.floor(Number(closed.od) || 0) } : {}), ...(closed.sb ? { sb: Math.floor(Number(closed.sb) || 0) } : {}), ff: '', so: 0 }),
  /** THE ROOM WINS (`pause { room }` — api/daily.js checks the room really started a game): a FREE hold owed on the open try */
  act({ action, record, room = false, roomProof = null }) {
    if (action !== 'pause') return { refused: 'bad_move', status: 400 };
    if (!record || !record.t) return { refused: 'not_started' };
    if (!room) return { refused: 'no_room_game' };
    return roomHold(record, roomProof);
  },
  /** what a screen gets without a start: the tries so far + the open try's holds */
  resume: ({ record, data }) => ({ seed: data && data.seed, left: leftOf(record), tries: triesView(record), used: usedOf(record) }),
  /** DAILY B — SHARE TODAY's section inputs (spoiler-free — freefall-tries.js#shareOf) + NEW DAILY BEST from the player's own DAILY BEST */
  share: async ({ record, day, pid }) => shareOf(record, { day, nb: pid ? bestView(await val(`pstats/${pid}/db/${GAME}`), day).newBest : false }),
  endView: ({ record }) => { const b = bestTry(record); return { tries: triesView(record), left: leftOf(record), best: b ? { i: b.i, f: b.f, k: b.k, w: b.w, ...(b.made ? { made: 1 } : {}) } : null }; },
  /** THE DAY'S CLOSE + the next `today`: an open try that can't come back is closed (force: the day is over — whatever its state) */
  abandon: () => null,
  async settle({ pid, day, now, force = false, today = streakDay(now) }) { return closeOpen({ pid, day, now, why: force ? 'close' : 'quiet', onlyIfGone: !force, today }); },
  /** THE PRUNE: the leg nodes past PROOF_DAYS (the tries' results + the day's scores stay) — daily-close.js#sweepRuns */
  pruneDays: PROOF_DAYS + 3,
  async prune({ day, back }) {
    if (back <= PROOF_DAYS) return 0;
    if (Number(await val(`${base(day)}/pr`)) >= 1) return 0;
    await ref('/').update({ [`${base(day)}/w`]: null, [`${base(day)}/pr`]: 1 });
    return 1;
  },
};
export { triesOf, triesView, leftOf };
