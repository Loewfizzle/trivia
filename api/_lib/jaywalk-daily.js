// JAYWALK's DAILY on the server (DAILY A — docs/jaywalk.md "THE DAILY"): the cartridge (JAYWALK_DAILY — registered in dailies.js#SERVER_CARTS;
// its config.js#DAILIES row ships `on: false`) + THE TRIES' database half (the pure half: ./jaywalk-tries.js). THE DROP's bookkeeping only —
// begin (START opens a try) / record (the phone appends its hop chunks to its own proof node, the rules check them) / close (FINISH, the next
// START, THE ROOM WINS, `today` once the try can't be in play, THE DAY'S CLOSE) — every close REPLAYS the proof node (verifyRun) and then the
// day's score is the BEST closed try (api/daily.js#finishRun: the FIRST closed try counts the day — the streak, the XP once, THE SWEEP; a
// better later try RAISES the score, the lists, the points, PENTHOUSE's input + DAILY BEST).
import { ref, val, emulated } from './fb.js';
import { putNode, untouched } from './start-key.js';
import { phoneEnd } from './phone-end.js';
import { setAntiCheat } from './jaywalk.js';
import { dailySeed } from './dailies.js';   // (a cycle — dailies.js lists this cartridge; the seed is only read inside a call)
import { TRIES, PROOF_DAYS, openTry, againTry, tryAsk, openOf, liveTry, scoreTry, closeTry, triesOf, triesView, leftOf, usedOf, dayScore, bestTry, shareOf, heldDay } from './jaywalk-tries.js';
import { jwLanes, bestView } from '../../js/core/daily-best.js';
import { tryVersion, cvOf } from '../../js/games/jaywalk/versions.js';
import { creditTry as jwCredit } from './jaywalk-credit.js';   // (DAILY B — a try's best SPLITS: its board half is api/_lib/daily-board.js's)

const SEEDS = new Map();
/** THE DAY: its seed (an HMAC of THE DAILY SECRET — the same for everyone, memoised per warm function) */
export async function jwDay(day) {
  if (!SEEDS.has(day)) {
    const p = dailySeed('jaywalk', day).then(seed => ({ seed: `d${seed}` }), e => { SEEDS.delete(day); throw e; });
    SEEDS.set(day, p);
    for (const k of [...SEEDS.keys()].slice(0, -4)) SEEDS.delete(k);
  }
  return SEEDS.get(day);
}
export const forgetJwDays = () => SEEDS.clear();

/** the try's proof node path (the phone writes here — its own uid, its try index) */
export const proofPath = (day, uid, i) => `dly/jaywalk/${day}/w/${uid}/${i}`;

/**
 * CLOSE the open try of `pid` on `day` (scored AS IT STANDS from its proof node) — unless `onlyIfGone` and it may still be in play (liveTry).
 * → the closed try { i, l, k, s, w, … } | null (nothing open / still live / already closed by another call)
 */
export async function closeOpen({ pid, day, now, why = 'fin', onlyIfGone = false, tri = null }) {
  if (emulated()) setAntiCheat((await val('testJwAntiCheat')) !== false);   // (THE ANTI-CHEAT PASS: the emulators' flip — api/report.js says why)
  const base = `dly/jaywalk/${day}`;
  const rec = await val(`${base}/p/${pid}`);
  const t = openOf(rec);
  if (!t || (tri != null && t.i !== tri)) return null;   // (`tri`: the try the phone's FINISH is for — one that comes late never closes the next one)
  let node = await val(proofPath(day, t.u, t.i));
  if (onlyIfGone && liveTry(t, node, now)) return null;
  // (THE BOOT HANG PASS: the phone's own FINISH ahead of its `e` — a page on its way out — waits a moment for it: its last chunk lands first)
  if (why === 'fin' && node && node.e == null && node.go != null && Number(node.go) === Number(t.go) && (await phoneEnd(proofPath(day, t.u, t.i)))) node = await val(proofPath(day, t.u, t.i));
  const { seed } = await jwDay(day);
  // (THE FIX PASS — S5: a node whose GO is not this try's is ANOTHER profile's (the same phone's uid, a restore key): never judged as this try)
  const mine = node && node.go != null && Number(node.go) !== Number(t.go) ? null : node;
  const result = scoreTry({ seed, go: t.go, z: t.z, node: mine, cv: cvOf(t.cv) });   // (J2: the version the try was opened on)
  let closed = null;
  await ref(`${base}/p/${pid}`).transaction(cur => {
    if (cur == null) return null;
    const nx = closeTry(cur, t.i, result, { now, why });
    closed = nx ? { i: t.i, ...result } : null;
    return nx || undefined;
  });
  // (the node's own `e` — no chunk lands after the close: the rules refuse a chunk once it is set)
  if (closed && mine && !mine.e) await ref(`${proofPath(day, t.u, t.i)}/e`).set(now).catch(() => {});
  return closed;
}

/**
 * START a try (api/daily.js `start` for a `tries` cartridge): an open try is CLOSED first (condition 1 — scored as it stands; the caller then
 * settles the day's score); a 4th refused (409 no_tries). The proof node is opened HERE ({ go, z } — server-written: the phone never picks its
 * clock). → { run: { seed, try, go, z, path, left, tries } } | { refused: 'no_tries', run }
 */
export async function startTry({ pid, uid, day, now, startedAt, cvs = null, cvr = null, k = null }) {
  const base = `dly/jaywalk/${day}`;
  // (THE START KEY — ./start-key.js: the START that opened this try, asked again — its answer was lost: the same try starts over, never the next one)
  const was0 = k ? openOf(await val(`${base}/p/${pid}`)) : null;
  const ask = was0 ? tryAsk(was0, k, now) : null;
  if (ask === 'late') return { refused: 'busy', prior: null, run: { seed: null } };
  if (ask === 'again' && was0.u === String(uid) && untouched(await val(proofPath(day, uid, was0.i)), pid)) {
    const { seed } = await jwDay(day);
    let made = null;
    const tx = await ref(`${base}/p/${pid}`).transaction(cur => { if (cur == null) return null; made = againTry(cur, was0.i, { now, k }); return made ? made.record : undefined; });
    if (tx.committed && made) {
      await putNode(proofPath(day, uid, was0.i), { go: made.go, z: made.z, p: pid });
      const R = tx.snapshot.val();
      return { prior: null, run: { seed, try: was0.i, go: made.go, z: made.z, path: proofPath(day, uid, was0.i), left: leftOf(R), tries: triesView(R), ...(cvOf(was0.cv) >= 2 ? { cv: cvOf(was0.cv) } : {}) } };
    }
  }
  const prior = await closeOpen({ pid, day, now, why: 'start' });
  const { seed } = await jwDay(day);
  // (J2 — COURSE RULES v2: the day's version — the one in force at its 4 am — if the phone knows it (`cvs`: the newest it knows; an old-code
  //  phone sends none → it is told to refresh). The SERVER picks it; the phone plays what START answers)
  //  (J2 FIX: + `cvr` — the v2 numbers' revision the phone plays: a phone still on the pre-fix J2 build sends none → refused on a v2 day, told to refresh)
  const cv = tryVersion(day, cvs, now, cvr);
  if (!cv) return { refused: 'old_version', prior, run: { seed: null } };
  let opened = null, refused = null;
  const tx = await ref(`${base}/p/${pid}`).transaction(cur => {
    const r = openTry(cur, { uid, now, startedAt, cv, k });
    if (r.refused) { refused = r.refused; opened = null; return undefined; }
    refused = null; opened = r;
    return r.record;
  });
  const rec = tx.snapshot.val();
  if (refused || !opened) return { refused: refused || 'open', prior, run: { seed, left: leftOf(rec), tries: triesView(rec) } };
  // (THE FIX PASS — S5: the node names its profile; ANOTHER profile's open try at this path is CLOSED — judged from the node as it stands —
  //  before the path is taken, never wiped under it)
  const was = await val(proofPath(day, uid, opened.i)).catch(() => null);
  if (was && was.p && was.p !== pid) await closeOpen({ pid: String(was.p), day, now, why: 'close' }).catch(() => null);
  await putNode(proofPath(day, uid, opened.i), { go: opened.go, z: opened.z, p: pid });
  return { prior, run: { seed, try: opened.i, go: opened.go, z: opened.z, path: proofPath(day, uid, opened.i), left: leftOf(opened.record), tries: triesView(opened.record), ...(opened.cv >= 2 ? { cv: opened.cv } : {}) } };
}

/**
 * THE RECOUNT (DAILY RUNS COUNT ON THE BOARDS, Dec 7 — api/_lib/daily-recount.js): every CLOSED try RE-JUDGED from its proof node as stored (scoreTry —
 * the try's own course version + THE HOLD), never the stored score. A node gone (THE PRUNE) or another profile's (S5: its GO is not this try's) =
 * `gone`. READS ONLY. → [{ i, r, hh, rl } | { i, gone: 1, hh }]
 */
export async function rejudge({ day, record }) {
  if (emulated()) setAntiCheat((await val('testJwAntiCheat')) !== false);
  const out = [], { seed } = await jwDay(day);
  for (const t of triesOf(record)) {
    if (!Number.isFinite(t.e)) continue;
    const node = await val(proofPath(day, t.u, t.i));
    if (!node || (node.go != null && Number(node.go) !== Number(t.go))) { out.push({ i: t.i, gone: 1, hh: !!t.hh }); continue; }
    const r = scoreTry({ seed, go: t.go, z: t.z, node, cv: cvOf(t.cv) });
    out.push({ i: t.i, r: { ...r, e: t.e }, hh: !!t.hh, rl: !!t.rl });
  }
  return out;
}

export const JW_BUCKETS = 121;
export const JAYWALK_DAILY = {
  id: 'jaywalk', name: 'JAYWALK', better: 'high', buckets: JW_BUCKETS,
  /** 5-lane buckets (0 … 600 → 0 … 120) */
  bucket: score => jwLanes(score) / 5,
  judged: true, tries: TRIES,
  splits: true,                                    // (J3 — THE TIME BOARDS: every closed try's server splits raise the day's split board — jaywalk-times.js)
  moves: [],                                       // (no dig, no chunk move, and NO PAUSE: a try never pauses — THE ROOM WINS ends it)
  load: day => jwDay(day),
  startTry, closeOpen, rejudge,
  /** the day's score = the best CLOSED try (the record's — the phone's claim is never read) */
  verify: async (seed, result, { record } = {}) => dayScore(record),
  /** THE ANTI-CHEAT PASS — the day's kept try is HELD (api/daily.js#finishRun: a non-counting finish, DAILY BEST untouched) */
  heldDay: ({ record }) => heldDay(record),
  /** … a HELD try's /admin row (api/daily.js#creditTry → api/_lib/held.js): its board, its lanes, the feats its replay earned + THE HOLD's measure */
  heldRow: (closed, pid) => ({ uid: pid, board: 'jaywalk-solo', v: 'held', g: 'jaywalk', f: closed.l, ff: String(closed.f || ''), so: 0, hw: closed.hw, hm: closed.hm, hmd: closed.hmd, ...(closed.hf ? { hf: 1 } : {}) }),
  /** DAILY RUNS COUNT ON THE BOARDS (Dec 7): a counted try = a proven run on jaywalk-solo (api/_lib/daily-board.js#creditRun) */
  runBoard: true,
  /** … + J1 — SPLIT TIMES in the SAME stats transaction: the try's server splits → the best splits (jaywalk-credit.js — its splits alone) */
  boardAlso: (closed, now) => cur => jwCredit(cur, { lanes: 0, feats: '', splits: closed.sp || [], now }),
  /** what a resumed screen gets: the tries so far (a try is never resumed — an open one is closed by the next START) */
  resume: ({ record, data }) => ({ seed: data && data.seed, left: leftOf(record), tries: triesView(record), used: usedOf(record) }),
  /** DAILY B — SHARE TODAY's section inputs (spoiler-free — jaywalk-tries.js#shareOf) + NEW DAILY BEST from the player's own DAILY BEST */
  share: async ({ record, day, pid }) => shareOf(record, { day, nb: pid ? bestView(await val(`pstats/${pid}/db/jaywalk`), day).newBest : false }),
  /** FIXES R2 — TAP A TICKET: the finished day's end screen · `s` = its share card's own spoiler-free inputs (with the best-time line) */
  endView: ({ record, day }) => { const b = bestTry(record); return { tries: triesView(record), left: leftOf(record), best: b ? { i: b.i, l: b.l, k: b.k, w: b.w } : null, s: shareOf(record, { day }) }; },
  /** THE DAY'S CLOSE + the next `today`: an open try that can't come back is closed (force: the day is over — whatever its state) */
  abandon: () => null,
  async settle({ pid, day, now, force = false }) { return closeOpen({ pid, day, now, why: force ? 'close' : 'quiet', onlyIfGone: !force }); },
  /** THE PRUNE (condition 4): the proof nodes past PROOF_DAYS (the tries' results + the day's scores stay) — daily-close.js#sweepRuns */
  pruneDays: PROOF_DAYS + 3,
  async prune({ day, back }) {
    if (back <= PROOF_DAYS) return 0;
    const base = `dly/jaywalk/${day}`;
    if (Number(await val(`${base}/pr`)) >= 1) return 0;
    await ref('/').update({ [`${base}/w`]: null, [`${base}/pr`]: 1 });
    return 1;
  },
};
export { triesOf, triesView, leftOf };
