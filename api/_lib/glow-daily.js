// GLOW WORDS's DAILY on the server (DAILY A — docs/glow.md "THE RUN PATH"): the cartridge (GLOW_DAILY — dailies.js#SERVER_CARTS; its
// config.js#DAILIES row ships `on: false`) + the database half of THE RUN (the pure half: ./glow-run.js — THE JUDGE + THE HOLD; the grid: ./glow.js).
// JAYWALK's TRIES path with ONE try (api/daily.js stays game-agnostic): START opens the run (or RESUMES it while its window is open), the phone
// appends its words to its own proof node, every close (FINISH, THE ROOM WINS, `today` once the window is over, THE DAY'S CLOSE) JUDGES the node.
//
// THE DAY (server-only, dly/glow/{day}/b — never readable by a phone; a START hands its own player the grid): { v, g (the 16 tiles), k (the
// re-roll's attempt), nw, pp (the possible points), lg, salt } — built ONCE a day (a transaction: two first STARTs keep one) from
// dailySeed('glow', day) (THE DAILY SECRET), so a later word-list change never moves a day already built.
import { ref, val } from './fb.js';
import { dailySeed } from './dailies.js';   // (a cycle — dailies.js lists this cartridge; the seed is only read inside a call)
import { buildDay, solve } from './glow.js';
import { TRIES, PROOF_DAYS, openTry, openOf, liveTry, closeTry, triesOf, triesView, leftOf, usedOf, dayScore, bestTry, heldDay, scoreRun, runFlags, shareOf, verdictsOf, wordsOf } from './glow-run.js';
import { fingerprint, glowParts, RUN_MS, CHUNK_MAX } from '../../js/games/glow/rules.js';
import { bestView } from '../../js/core/daily-best.js';

export const DAY_V = 1;
const DAYS = new Map(), FPS = new Map();
/** THE DAY's record — read, or built + stored once (memoised per warm function) */
export async function glowDay(day) {
  if (!DAYS.has(day)) {
    const p = (async () => {
      const path = `dly/glow/${day}/b`;
      const had = await val(path);
      if (had && had.g) return had;
      const [seed, s2] = await Promise.all([dailySeed('glow', day), dailySeed('glow-salt', day)]);
      const made = { v: DAY_V, ...buildDay(seed), salt: s2.toString(36) };
      const tx = await ref(path).transaction(cur => (cur && cur.g ? undefined : made));
      return (tx.snapshot && tx.snapshot.val()) || made;
    })().catch(e => { DAYS.delete(day); throw e; });
    DAYS.set(day, p);
    for (const k of [...DAYS.keys()].slice(0, -4)) DAYS.delete(k);
  }
  return DAYS.get(day);
}
export const forgetGlowDays = () => { DAYS.clear(); FPS.clear(); };
/** the day's fingerprints (INSTANT FEEDBACK — every findable word as a salted 24-bit hash, sorted: the phone never gets a word) */
export function fingerprintsOf(D) {
  const k = `${D.g}|${D.salt}`;
  if (!FPS.has(k)) { FPS.set(k, [...solve(D.g).keys()].map(w => fingerprint(D.salt, w)).sort()); for (const x of [...FPS.keys()].slice(0, -4)) FPS.delete(x); }
  return FPS.get(k);
}

/** the run's proof node (the phone writes here — its own uid) */
export const proofPath = (day, uid) => `dly/glow/${day}/w/${uid}`;

/** CLOSE the open run of `pid` on `day` (JUDGED as it stands) — unless `onlyIfGone` and it can still be played → the closed try | null */
export async function closeOpen({ pid, day, now, why = 'fin', onlyIfGone = false }) {
  const base = `dly/glow/${day}`;
  const rec = await val(`${base}/p/${pid}`);
  const t = openOf(rec);
  if (!t) return null;
  const node = await val(proofPath(day, t.u));
  if (onlyIfGone && liveTry(t, node, now)) return null;
  const D = await glowDay(day);
  // (the node names its profile: another profile's node at this uid — the same phone, a restore key — is never judged as this run)
  const mine = node && node.go != null && Number(node.go) !== Number(t.go) ? null : node;
  const result = scoreRun({ day: D, go: t.go, z: t.z, node: mine });
  let closed = null;
  await ref(`${base}/p/${pid}`).transaction(cur => {
    if (cur == null) return null;
    const nx = closeTry(cur, t.i, result, { now, why });
    closed = nx ? { i: t.i, ...result } : null;
    return nx || undefined;
  });
  if (closed && mine && !mine.e) await ref(`${proofPath(day, t.u)}/e`).set(now).catch(() => {});
  return closed;
}

/** what START hands the phone: the day's grid + its fingerprints, the run's clock, its proof node + the words already up (a RESUME) */
function runView(D, t, path, node, rec) {
  const words = wordsOf(node, t.z).map(x => ({ w: x.w, path: x.path, t: x.t }));
  const keys = Object.keys((node && node.c) || {}).map(Number).filter(Number.isFinite);
  return { grid: D.g, salt: D.salt, fp: fingerprintsOf(D), go: t.go, z: t.z, dur: RUN_MS, path, k: keys.length ? Math.max(...keys) + 1 : 0, max: CHUNK_MAX, words, try: 0, left: leftOf(rec), tries: triesView(rec) };
}

/**
 * START (api/daily.js `start` for a `tries` cartridge — the phone calls it ONLY from THE RULES CARD's OK): the run in its window → THE SAME RUN
 * (a refresh resumes, the clock still running) · a run that can't come back → CLOSED + scored (`ended` — the phone shows its end card) · a run
 * already played → 409 no_tries · none yet → a NEW run: the proof node opened HERE ({ go, z, p } — server-written: the phone never picks its clock).
 */
export async function startTry({ pid, uid, day, now, startedAt }) {
  const base = `dly/glow/${day}`;
  const [rec0, D] = await Promise.all([val(`${base}/p/${pid}`), glowDay(day)]);
  const t0 = openOf(rec0);
  if (t0) {
    const node = await val(proofPath(day, t0.u));
    if (String(t0.u) === String(uid) && liveTry(t0, node, now) && !(node && node.go != null && Number(node.go) !== Number(t0.go))) return { run: runView(D, t0, proofPath(day, t0.u), node, rec0), resumed: true };
    const prior = await closeOpen({ pid, day, now, why: 'start' });
    return { prior, ended: 'over', run: null };
  }
  if (usedOf(rec0) >= TRIES) return { refused: 'no_tries', run: { left: 0, tries: triesView(rec0) } };
  let opened = null, refused = null;
  const tx = await ref(`${base}/p/${pid}`).transaction(cur => {
    const r = openTry(cur, { uid, now, startedAt });
    if (r.refused) { refused = r.refused; opened = null; return undefined; }
    refused = null; opened = r;
    return r.record;
  });
  const rec = tx.snapshot.val();
  if (refused || !opened) return { refused: refused || 'open', run: { left: leftOf(rec), tries: triesView(rec) } };
  // (another profile's run at this uid's node is CLOSED — judged as it stands — before the path is taken, never wiped under it)
  const was = await val(proofPath(day, uid)).catch(() => null);
  if (was && was.p && was.p !== pid) await closeOpen({ pid: String(was.p), day, now, why: 'close' }).catch(() => null);
  const node = { go: opened.go, z: opened.z, p: pid };
  await ref(proofPath(day, uid)).set(node);
  return { run: runView(D, { i: 0, go: opened.go, z: opened.z }, proofPath(day, uid), node, opened.record) };
}

/** the end view of a closed run: the server's verdict per word + the numbers (the player's own words — after the run, never before) */
const endOf = (rec, day) => {
  const b = bestTry(rec);
  return { tries: triesView(rec), left: leftOf(rec), best: b ? { p: b.p || 0, n: b.n || 0, lg: b.lg || 0, lc: b.lc || '000000', ...(b.hh ? { held: 1 } : {}) } : null, words: b ? verdictsOf(b) : [], s: shareOf(rec, { day }) };
};

export const GLOW_BUCKETS = 121;
export const GLOW_DAILY = {
  id: 'glow', name: 'GLOW WORDS', better: 'high', buckets: GLOW_BUCKETS,
  /** the histogram: the points against the day's CAP (50 % — rules.js#CAP_SHARE) (one day = one cap: the order is the points'), 1/40 of the cap a bucket, 3 × the cap at the top */
  bucket: s => { const { p, cap } = glowParts(s); return Math.min(GLOW_BUCKETS - 1, Math.floor((p * 40) / cap)); },
  judged: true, tries: TRIES,
  moves: [],                                       // (no move and NO PAUSE: THE ROOM WINS ends the run as it stands)
  load: day => glowDay(day),
  startTry, closeOpen,
  /** the day's score = the run's (the record's — the phone's claim is never read) */
  verify: async (seed, result, { record } = {}) => dayScore(record),
  /** THE HOLD — the run is HELD (api/daily.js#finishRun: a non-counting finish, XP + the streak paid, /admin's HELD LIST) */
  heldDay: ({ record }) => heldDay(record),
  heldRow: (closed, pid) => ({ uid: pid, board: 'glow-daily', v: 'held', g: 'glow', f: closed.p || 0, ff: String(closed.f || ''), so: 0, n: closed.n || 0, hy: closed.hy || '', hm: closed.hm || 0 }),
  /** THE LONG WORD + FORTY (catalog.js) — the flags from the SERVER's judged run (`glow-long` · `glow-forty` in pa.gf) */
  flags: ({ record } = {}) => runFlags(bestTry(record)),
  resume: ({ record, data }) => ({ left: leftOf(record), tries: triesView(record), used: usedOf(record), ...(data && data.g ? { dur: RUN_MS } : {}) }),
  /** SHARE TODAY's section inputs (SPOILER-FREE — glow-run.js#shareOf) + NEW DAILY BEST */
  share: async ({ record, day, pid }) => shareOf(record, { day, nb: pid ? bestView(await val(`pstats/${pid}/db/glow`), day).newBest : false }),
  /** TAP A TICKET: the finished day's end screen — the verdicts, the numbers, the share inputs */
  endView: ({ record, day }) => endOf(record, day),
  abandon: () => null,
  async settle({ pid, day, now, force = false }) { return closeOpen({ pid, day, now, why: force ? 'close' : 'quiet', onlyIfGone: !force }); },
  /** THE PRUNE: the proof nodes past PROOF_DAYS (the run's result + the day's grid stay) — daily-close.js#sweepRuns */
  pruneDays: PROOF_DAYS + 3,
  async prune({ day, back }) {
    if (back <= PROOF_DAYS) return 0;
    const base = `dly/glow/${day}`;
    if (Number(await val(`${base}/pr`)) >= 1) return 0;
    await ref('/').update({ [`${base}/w`]: null, [`${base}/pr`]: 1 });
    return 1;
  },
};
export { triesOf, triesView, leftOf, endOf };
