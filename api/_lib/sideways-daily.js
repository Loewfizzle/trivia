// SIDEWAYS' DAILY on the server (THE SIDEWAYS DAILY A — docs/sideways.md "THE DAILY"; the owner: docs/games/plan.md "THE SIDEWAYS DAILY"): the
// cartridge (SIDEWAYS_DAILY — registered in dailies.js#SERVER_CARTS; its config.js#DAILIES row ships `on: false`) + THE TRIES' database half (the
// pure halves: ./sideways-tries.js · js/games/sideways/daily.js). FREEFALL DAILY A's flow, line for line, on SIDEWAYS' ONE-NODE try:
//   start   → a try in flight: a RESUME (its log must END in a hold that COUNTED — THE PAUSE GAP — then the SERVER stamps its way back: the
//             next leg's tick 0 = that stamp + RESUME_LEAD_MS, AT the hold's tick) · a try that played nothing starts over (a new GO) · when it
//             can't come back (no hold reached the server / none left / the car out / a refused log / the phone's own end whose FINISH never
//             came) that try CLOSED + scored here · no try in flight: a FRESH try (≤ 3 a day; a 4th → 409 no_tries)
//   (the chunks: the phone appends them to its try's proof node — server-stamped, the rules check them: database.rules.json dly/sideways)
//   finish  → the open try CLOSED (its node closed: `x`) → THE JUDGE replays it (+ THE HOLD) → the day's score (api/daily.js#finishTry)
//   pause   → THE ROOM WINS: a FREE hold owed on the open try (the room really started a game — api/daily.js checks it); the next START opens it
//   settle  → `today` / THE DAY'S CLOSE: an open try that can't come back is CLOSED + scored (force: the day is over — whatever its state)
// Every closed try's replay record joins KEEP CRASHED RUNS (swrun/ — api/_lib/swrun.js) + THE SIGNATURE's log (swsig/ — logged only).
import { ref, val } from './fb.js';
import { dailySeed, testingEnv } from './dailies.js';   // (a cycle — dailies.js lists this cartridge; the seed is only read inside a call)
import { streakDay } from '../../js/core/streak.js';
import { bestView } from '../../js/core/daily-best.js';
import { swTooPerfect, swHoldWhy, swSigFields } from '../../js/core/match-report.js';
import { judgeTry, resumeOf, tryLive, stampsOf, holdsLeft, legT0, swCorners, PROOF_DAYS } from '../../js/games/sideways/daily.js';
import { START_LEAD_MS, RESUME_LEAD_MS } from '../../js/games/sideways/proof.js';
import { TRIES, triesOf, openOf, leftOf, usedOf, openTry, reopenTry, wayAsk, addStamp, closeTry, bestTry, heldDay, dayScore, triesView, shareOf, roomHold } from './sideways-tries.js';
import { runRecord } from './swrun-pure.js';
import { sigOf, sigMark } from './sideways.js';

export const GAME = 'sideways';
const SEEDS = new Map();
/** THE DAY: its SEALED seed (an HMAC of THE DAILY SECRET — the same for everyone, memoised per warm function; never computable from the date) */
export async function swDay(day) {
  if (!SEEDS.has(day)) {
    const p = dailySeed(GAME, day).then(seed => ({ seed: `d${seed.toString(36)}` }), e => { SEEDS.delete(day); throw e; });
    SEEDS.set(day, p);
    for (const k of [...SEEDS.keys()].slice(0, -4)) SEEDS.delete(k);
  }
  return SEEDS.get(day);
}
export const forgetSwDays = () => SEEDS.clear();

const base = day => `dly/${GAME}/${day}`;
/** a try's proof node (the phone writes its chunks here — the uid that opened the try, the try) */
export const proofPath = (day, uid, tri) => `${base(day)}/w/${uid}/${tri}`;
/** CLOSE the try's node (its `e` = now, once — the rules then take no chunk on it): `x` = the SERVER closed it, in ONE transaction, only while it
 *  is still open — a node the PHONE closed (its own end: `e`, no `x`) keeps saying so. applyLocally FALSE: FREEFALL's FRESH-EYES race (a cold
 *  cache's optimistic `{ x, e }` with no chunks was what a concurrent call judged) */
async function closeNode(day, tr, now, why) {
  await ref(proofPath(day, tr.u, tr.i)).transaction(cur => (cur && cur.e != null ? undefined : { ...(cur || {}), x: why, e: now }), undefined, false).catch(e => console.warn('sw close node', e && e.message));
}

/** THE JUDGE's answer for a try (+ THE HOLD — 600+ corners, or THE SIGNATURE (THE HOLD + THE CAP — B3): `hh`, the line /admin's HELD LIST
 *  shows) → { r, v, seed, g: the try's signature (logged by keepRun — measured ONCE) } */
async function scoreOf(day, tr) {
  const [{ seed }, node] = await Promise.all([swDay(day), val(proofPath(day, tr.u, tr.i))]);
  const { r: r0, v } = judgeTry({ seed, tr, node });
  const g = v && v.ok ? sigOf(seed, v, 0) : null, r = sigMark(r0, g);
  // (the /api test's own line — SW_HOLD_TEST, honoured ONLY under DAILY_TEST off Vercel (dailies.js#testingEnv): no bot drives 600 corners)
  const line = testingEnv() && Number(process.env.SW_HOLD_TEST) > 0 ? Number(process.env.SW_HOLD_TEST) : 0;
  const held = !r.bad && (line ? r.c >= line : swTooPerfect(r)) || !!r.sg;
  return { r: held ? { ...r, hh: 1, hw: swHoldWhy({ c: r.c, sg: r.sg, a: r.sa, w: r.sw }).slice(0, 96) } : r, v, seed, g };
}
/** KEEP CRASHED RUNS + THE SIGNATURE (logged only) for a closed try — best effort, never the count */
async function keepRun({ pid, day, tr, v, seed, g = null, now }) {
  const key = `dly_${GAME}_${day}_${tr.i}`;
  try {
    const { recordRuns } = await import('./swrun.js');
    await recordRuns({ key, runs: { [pid]: runRecord({ code: 'DAILY', matchId: `${day}_${tr.i}`, go: tr.go, seed, v, solo: 1, now }) }, pidOf: async () => pid, now });
    if (g) { const { recordSig } = await import('./swsig.js'); await recordSig({ key, ex: { sig: { [pid]: g }, solo: 1 }, pids: { [pid]: pid }, at: Number(tr.go) || now, now }); }
  } catch (e) { console.warn('sw daily keep', (e && e.message) || e); }
}

/**
 * CLOSE the open try of `pid` on `day` — its node closed first (`x`), then judged as it stands — unless `onlyIfGone` and it may still be in
 * play / held with a way back. → the closed try { i, …result } | null (nothing open / kept / closed elsewhere)
 */
export async function closeOpen({ pid, day, now, why = 'fin', onlyIfGone = false, today = streakDay(now), tri = null }) {
  const rec = await val(`${base(day)}/p/${pid}`);
  const tr = openOf(rec);
  if (!tr || (tri != null && tr.i !== tri)) return null;   // (`tri`: the try the phone's FINISH is for — one that comes late never closes the next one)
  if (onlyIfGone && !(await gone(day, tr, now, today))) return null;
  await closeNode(day, tr, now, 'end');
  const { r, v, seed, g } = await scoreOf(day, tr);
  let closed = null;
  await ref(`${base(day)}/p/${pid}`).transaction(cur => {
    if (cur == null) return null;
    // (the try scored is the try closed — a way back stamped in between = moved on: retried by its caller)
    if (!cur.t || !cur.t[tr.i] || stampsOf(cur.t[tr.i]).length !== stampsOf(tr).length || Number(cur.t[tr.i].go) !== Number(tr.go)) return undefined;
    const nx = closeTry(cur, tr.i, r, { now, why });
    closed = nx ? { i: tr.i, ...r } : null;
    return nx || undefined;
  });
  if (closed) await keepRun({ pid, day, tr, v, seed, g, now });
  return closed;
}
/** can the open try no longer come back? (its phone ended it · quiet and no way back · a past day's) */
async function gone(day, tr, now, today) {
  const node = await val(proofPath(day, tr.u, tr.i));
  if (node && Number.isFinite(node.e) && !node.x) return true;
  if (tryLive(tr, node, now)) return false;
  if (day !== today) return true;
  const { seed } = await swDay(day);
  return !resumeOf({ seed, tr, node, now }).ok;
}

/** THE FIX PASS — S5 (FREEFALL's): another profile's node at this path (the same phone's uid, a restore key) — that profile's open try CLOSED
 *  (judged from the node as it stands) before the path is taken, never wiped under it */
async function takeNode(day, uid, tri, pid, now) {
  const n = await val(proofPath(day, uid, tri)).catch(() => null);
  if (n && n.p && n.p !== pid) await closeOpen({ pid: String(n.p), day, now, why: 'close' }).catch(() => null);
}
/** the phone's leg: the seed (only ever after START), its node, the server time of the leg's tick 0, the run so far (a RESUME — the phone
 *  ADOPTS it when its own differs), the tries + the pauses left */
const legOut = ({ seed, day, tr, rec, T = 0, ev = [], holds = [], room = false, k = 0 }) => ({ seed, rs: tr.rs, try: tr.i, path: proofPath(day, tr.u, tr.i), go: tr.go, z: tr.z, k,
  t0: legT0(tr), T, ev, holds, left: leftOf(rec), tries: triesView(rec), pl: holdsLeft(tr), ...(stampsOf(tr).length ? { held: 1 } : {}), ...(room ? { room: 1 } : {}) });

/**
 * START (api/daily.js `start` for a `tries` cartridge): a RESUME of the try in flight, that try CLOSED when it can't come back, or a FRESH try.
 * Tries are TODAY's (api/daily.js never resumes on yesterday's day). → { run } | { prior, ended: why } | { refused, run }
 */
export async function startTry({ pid, uid, day, now, startedAt, today = streakDay(now), resume = false, k = null }) {
  // (FREEFALL's FRESH-EYES REVIEW #7: a leg's GO / stamp is taken right before its write — the 3 · 2 · 1 never eaten by this call's own reads)
  const t0 = Date.now(), goNow = () => now + Math.max(0, Date.now() - t0);
  const recRef = ref(`${base(day)}/p/${pid}`);
  const [rec, { seed }] = await Promise.all([val(`${base(day)}/p/${pid}`), swDay(day)]);
  const tr = openOf(rec);
  if (tr) {
    const end = async why => ({ prior: await closeOpen({ pid, day, now, why }), ended: why, run: { left: leftOf(rec), tries: triesView(rec) } });
    // (another uid on the same profile — a second phone, a restore key: the try's node is the first uid's (the rules) — the try ENDS there)
    if (String(tr.u) !== String(uid)) return end('fin');
    const node = await val(proofPath(day, tr.u, tr.i));
    const ask = wayAsk(tr, k, goNow());
    if (ask === 'late') return { refused: 'busy', run: { left: leftOf(rec) } };   // (an ask older than the one the phone already plays by)
    const R = resumeOf({ seed, tr, node, now: goNow(), again: ask === 'again' });   // (THE START KEY — ./start-key.js: this very way back asked again — its answer was lost: stamped anew, no second pause)
    if (R.end) return end(R.end);
    if (R.kind === 'fresh') {
      let made = null;
      const tx = await recRef.transaction(cur => { if (cur == null) return null; made = reopenTry(cur, tr.i, { now: goNow(), go0: tr.go, k }); return made ? made.record : undefined; });
      if (!tx.committed || !made) return { refused: 'busy', run: { left: leftOf(rec) } };
      await ref(proofPath(day, tr.u, tr.i)).update({ go: made.go, z: made.z });
      const R2 = tx.snapshot.val();
      return { run: legOut({ seed, day, tr: { ...R2.t[tr.i], i: tr.i }, rec: R2 }) };
    }
    let made = null;
    const n = stampsOf(tr).length;
    const tx = await recRef.transaction(cur => { if (cur == null) return null; made = addStamp(cur, tr.i, { now: goNow(), T: R.T, kind: R.kind, spend: R.spend, n, k }); return made ? made.record : undefined; });
    if (!tx.committed || !made) return { refused: 'busy', run: { left: leftOf(rec) } };
    await ref(proofPath(day, tr.u, tr.i)).update({ ['h/' + made.k]: made.stamp, z: made.z });   // (the node's own `h/{k}` — never a top-level node)
    const R2 = tx.snapshot.val();
    return { run: legOut({ seed, day, tr: { ...R2.t[tr.i], i: tr.i }, rec: R2, T: R.T, ev: R.ev, holds: R.holds, room: R.spend === 'room', k: Object.keys((node && node.c) || {}).length }) };   // (`k`: the chunks already on the node — the phone's writer goes on after them)
  }
  // (FREEFALL's FRESH-EYES REVIEW #2: a RESUME (the phone back from a pause) never opens a FRESH try — the try it held was closed meanwhile (`today`,
  //  the day turned): its end card, the next try only from TRY AGAIN)
  if (resume) { const last = triesOf(rec).filter(x => Number.isFinite(x.e)).pop() || null; return { ended: 'gone', prior: null, last: last ? { i: last.i, c: last.c || 0, p: last.p || 0, ce: last.ce || 0, w: last.w || '' } : null, run: { left: leftOf(rec), tries: triesView(rec) } }; }
  let opened = null, refused = null;
  const tx = await recRef.transaction(cur => {
    const r = openTry(cur, { uid, now: goNow(), startedAt, day, k });
    if (r.refused) { refused = r.refused; opened = null; return undefined; }
    refused = null; opened = r;
    return r.record;
  });
  const R = tx.snapshot.val();
  if (refused || !opened) return { refused: refused || 'open', run: { left: leftOf(R), tries: triesView(R) } };
  await takeNode(day, uid, opened.i, pid, now);
  const T0 = opened.record.t[opened.i];
  await ref(proofPath(day, uid, opened.i)).set({ go: T0.go, z: T0.z, rs: T0.rs, p: pid });
  return { run: legOut({ seed, day, tr: { ...T0, i: opened.i }, rec: opened.record }) };
}

/** THE RECOUNT (DAILY RUNS COUNT ON THE BOARDS, Dec 7 — api/_lib/daily-recount.js): every CLOSED try RE-JUDGED from its node as stored — never the
 *  stored score; a try whose node is gone (THE PRUNE) = `gone`. READS ONLY. → [{ i, r, hh, rl } | { i, gone: 1, hh }] */
export async function rejudge({ day, record }) {
  const out = [];
  for (const tr of triesOf(record)) {
    if (!Number.isFinite(tr.e)) continue;
    if (!(await val(proofPath(day, tr.u, tr.i)))) { out.push({ i: tr.i, gone: 1, hh: !!tr.hh }); continue; }
    const { r } = await scoreOf(day, tr);
    out.push({ i: tr.i, r: { ...r, e: tr.e }, hh: !!tr.hh, rl: !!tr.rl });
  }
  return out;
}

// (2-corner buckets 0 … 600 → 0 … 300; past 600 the last one — THE HOLD's line)
export const SW_BUCKETS = 301;
export const SIDEWAYS_DAILY = {
  id: GAME, name: 'SIDEWAYS', better: 'high', buckets: SW_BUCKETS,
  bucket: score => Math.min(SW_BUCKETS - 1, Math.floor(swCorners(score) / 2)),
  judged: true, tries: TRIES,
  moves: ['pause'],                                // (THE ROOM WINS — a FREE hold on the open try; the 3 player holds are taken by START itself)
  load: day => swDay(day),
  startTry, closeOpen, rejudge,
  /** the day's score = the best CLOSED try (the record's — the phone's claim is never read) */
  verify: async (seed, result, { record } = {}) => dayScore(record),
  heldDay: ({ record }) => heldDay(record),
  /** DAILY RUNS COUNT ON THE BOARDS: a counted try = a proven run on SIDEWAYS' board (core/match-report.js#dailyRun → SW_BOARD, `sideways-v13` — THE OLD BOARD BACK) */
  runBoard: true,
  heldRow: (closed, pid) => ({ uid: pid, board: 'sideways-daily', v: 'held', g: GAME, f: Math.floor(Number(closed.c) || 0), p: Math.floor(Number(closed.p) || 0), ff: '', so: 0, ...swSigFields(closed) }),
  /** THE ROOM WINS (`pause { room }` — api/daily.js checks the room really started a game): a FREE hold owed on the open try */
  act({ action, record, room = false, roomProof = null }) {
    if (action !== 'pause') return { refused: 'bad_move', status: 400 };
    if (!record || !record.t) return { refused: 'not_started' };
    if (!room) return { refused: 'no_room_game' };
    return roomHold(record, roomProof);
  },
  /** what a screen gets without a START: the tries so far — NEVER the seed (the sealed course goes out only with a START) */
  resume: ({ record }) => ({ left: leftOf(record), tries: triesView(record), used: usedOf(record) }),
  share: async ({ record, day, pid }) => shareOf(record, { day, nb: pid ? bestView(await val(`pstats/${pid}/db/${GAME}`), day).newBest : false }),
  endView: ({ record }) => { const b = bestTry(record); return { tries: triesView(record), left: leftOf(record), best: b ? { i: b.i, c: b.c, p: b.p, ce: b.ce || 0, w: b.w } : null }; },
  abandon: () => null,
  async settle({ pid, day, now, force = false, today = streakDay(now) }) { return closeOpen({ pid, day, now, why: force ? 'close' : 'quiet', onlyIfGone: !force, today }); },
  /** THE PRUNE: the proof nodes past PROOF_DAYS (the tries' results + the day's scores stay) — daily-close.js#sweepRuns */
  pruneDays: PROOF_DAYS + 3,
  async prune({ day, back }) {
    if (back <= PROOF_DAYS) return 0;
    if (Number(await val(`${base(day)}/pr`)) >= 1) return 0;
    await ref('/').update({ [`${base(day)}/w`]: null, [`${base(day)}/pr`]: 1 });
    return 1;
  },
};
export { triesOf, triesView, leftOf, START_LEAD_MS, RESUME_LEAD_MS };
