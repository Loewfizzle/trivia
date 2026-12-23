// JAYWALK's DAILY — THE TRIES, the PURE half (DAILY A — docs/jaywalk.md "THE DAILY"; the owner's decisions: docs/games/plan.md "DAILY A / B").
// Never imports fb.js (THE UNIT JOB INSTALLS NOTHING — tests/jaywalk-daily.test.mjs runs it in Node); api/_lib/jaywalk-daily.js is the db half.
//
// THE DAY: the course = dailySeed('jaywalk', day) (THE DAILY SECRET — the same for everyone; practice never uses it), MODES.daily (THE MOTHERSHIP
// at 5:00). THREE TRIES, the BEST counts (lanes, then the earlier tick — daily-best.js#jwScore, `better: 'high'`). No pauses, no resume: a
// refresh, hiding the app or THE ROOM WINS ends the try (scored as it stands). Nothing a phone claims about lanes is read.
//
// THE RECORD (server-only, dly/jaywalk/{day}/p/{pid} — THE DROP's bookkeeping shape: st + e, a try list instead of a log):
//   { st: startedAt, n: tries opened, t: { [i]: { u (the uid that opened it), go, z, cv? (J2 — 2 = played on COURSE RULES v2; none = v1), e? (closed — server time), l?, k? (the tick of the best lane),
//     s? (the try's score), w? (the cause), cut?, bad? (refused — why), why? ('fin' | 'start' | 'room' | 'quiet' | 'close') } }, e?: the last close }
// THE PROOF NODE (dly/jaywalk/{day}/w/{uid}/{i} — the phone appends, database.rules.json): { go, z (both server-written at START), c: { [k]:
//   { s: the packed hops, at: the SERVER's timestamp } } (append-only), e? (the phone's own end — a server timestamp; a signal, never a score) }.
//   Tick 0 = go (the START's time + LEAD_MS — the count-in); the rules take no chunk before go, after z (the try's last moment — the cap +
//   GRACE_MS for THE DROPPED SIGNAL's burst), or once `e` is set; no try index past 2.
import { askOf, againOf } from './start-ask.js';
import { verifyRun, holdFields } from './jaywalk.js';
import { featsOf } from '../../js/games/jaywalk/logic.js';
import { logFromChunks, chunkTimes } from '../../js/games/jaywalk/replay.js';
import { MODES, TICK_HZ, endTick, DAILY_CHUNKS, DAILY_CHUNK_MAX } from '../../js/games/jaywalk/tuning.js';
import { cvOf } from '../../js/games/jaywalk/versions.js';
import { jwScore } from '../../js/core/daily-best.js';
import { shareBest } from '../../js/core/jw-times.js';

export const TRIES = 3;
/** THE MOTHERSHIP's moment in ms (MODES.daily.cap — 5:00): the end of a v1 / v2 try */
export const CAP_MS = Math.round(MODES.daily.cap * 1000 / TICK_HZ);
/** the last moment a try on this version can be played to (ms past its GO): v1 / v2 = THE MOTHERSHIP's 5:00 · v3 (JAYWALK ENDLESS) = THE
 *  CEILING's 30:00 — a v3 try runs to its own out; the window only bounds what the rules take (a killed page is closed by QUIET_MS, as before) */
export const endMs = cv => Math.round(endTick('daily', cvOf(cv)) * 1000 / TICK_HZ);
/** GO = the START's server time + this (the phone's count-in: the answer reaches it before tick 0) */
export const LEAD_MS = 3000;
/** the chunks' window past THE MOTHERSHIP — THE DROPPED SIGNAL's burst lands after a silence of ≤ 75 s (tuning.js#CLOCK.drop) */
export const GRACE_MS = 90_000;
/** `today` closes an open try only once it can't still be in play: its `e`, its z passed, or no chunk for this long (a phone that's playing
 *  uploads every second; one that's gone silent this long was refreshed / hidden — an offline phone can't call `today` at all) */
export const QUIET_MS = 20_000;
/** the proof nodes are pruned past this many days (the tries' results stay in the record) */
export const PROOF_DAYS = 7;

const isNum = v => typeof v === 'number' && Number.isFinite(v);
/** the try list in order → [{ i, …try }] */
export const triesOf = rec => Object.entries((rec && rec.t) || {}).filter(([k, v]) => /^[0-2]$/.test(k) && v && typeof v === 'object').map(([k, v]) => ({ i: Number(k), ...v })).sort((a, b) => a.i - b.i);
/** the open try (opened, not closed) | null */
export const openOf = rec => triesOf(rec).find(x => !isNum(x.e)) || null;
/** tries used (opened — an open one counts) */
export const usedOf = rec => triesOf(rec).length;
export const leftOf = rec => Math.max(0, TRIES - usedOf(rec));
/** the best SCORED try's score | null (none closed yet) */
export function bestTry(rec) {
  let b = null, h = null;
  // (THE ANTI-CHEAT PASS: a HELD try (`hh`) is the day's score only when every closed try is held — an honest try always wins the day)
  for (const x of triesOf(rec)) if (isNum(x.e) && isNum(x.s)) { if (x.hh) { if (h == null || x.s > h.s) h = x; } else if (b == null || x.s > b.s) b = x; }
  return b || h;
}
/** THE ANTI-CHEAT PASS — the day's kept try is HELD (every closed try too perfect for a human): the finish pays the day's XP + the streak and
 *  writes nothing else of it — counted as a NON-COUNTING result (out of the histogram, the top, the points, DAILY BEST) */
export const heldDay = rec => { const b = bestTry(rec); return !!(b && b.hh); };
/** what the phone sees of the tries (never a path but its own, never the seed's secret): [{ i, l, w, cut?, bad?, open? }] */
export const triesView = rec => triesOf(rec).map(x => (isNum(x.e) ? { i: x.i, l: x.l || 0, k: x.k || 0, w: x.w || '', ...(x.cut ? { cut: 1 } : {}), ...(x.bad ? { bad: 1 } : {}), ...(x.why === 'room' ? { room: 1 } : {}) } : { i: x.i, open: 1, go: x.go, z: x.z }));

/**
 * START (inside the record's transaction): a NEW try — refused while one is open (the caller closes it first — condition 1) or once all
 * three are used. → { record, i, go, z } | { refused: 'open' | 'no_tries' }
 */
export function openTry(rec0, { uid, now, startedAt, cv = 1, k = null }) {
  const rec = rec0 && typeof rec0 === 'object' ? rec0 : { st: startedAt || now, n: 0, t: {} };
  if (openOf(rec)) return { refused: 'open' };
  const i = usedOf(rec);
  if (i >= TRIES) return { refused: 'no_tries' };
  const go = now + LEAD_MS, z = go + endMs(cv) + GRACE_MS;
  // (J2 — COURSE RULES v2: the try keeps the COURSE VERSION it is played on — the day's (versions.js#tryVersion, chosen by the SERVER at
  //  START); a v1 try writes nothing new — a try with no `cv` is v1, as every try before J2 was)
  return { record: { ...rec, st: rec.st || startedAt || now, n: i + 1, t: { ...(rec.t || {}), [i]: { u: String(uid), go, z, ...(cv === 2 || cv === 3 ? { cv } : {}), ...(k ? { k0: k.k, kn: k.n } : {}) } } }, i, go, z, cv: cvOf(cv) };
}
/** (the try's key is its `k0` — `k` is its ticks) */
export const tryAsk = (t, K, now) => askOf({ k: t.k0, kn: t.kn, go: t.go }, K, { now, kr: t.kr });
/** THE START KEY (./start-key.js): the open try `i` starts over — the START that opened it (its key) asked again → { record, go, z } | null */
export function againTry(rec, i, { now, k }) {
  const t = rec && rec.t && rec.t[i];
  if (!t || isNum(t.e) || tryAsk(t, k, now) !== 'again') return null;
  const go = now + LEAD_MS, z = go + endMs(cvOf(t.cv)) + GRACE_MS;
  return { record: { ...rec, t: { ...rec.t, [i]: { ...t, ...againOf(t, now, t.kr), go, z, kn: k.n } } }, go, z };
}

/** is an open try still possibly in play at `now`? (no `e` on its node, z not passed, a chunk / GO within QUIET_MS) */
export function liveTry(t, node, now) {
  if (!t || isNum(t.e)) return false;
  if (node && isNum(node.e)) return false;
  if (now >= t.z) return false;
  const last = Math.max(t.go, ...Object.values((node && node.c) || {}).map(c => (c && isNum(c.at) ? c.at : 0)));
  return now - last < QUIET_MS;
}

/**
 * THE TRY's SCORE from its proof node — THE JUDGE (api/_lib/jaywalk.js#verifyRun: the log's bounds, THE SPEED CHECK both ways, THE DROPPED
 * SIGNAL, the replay) on the day's seed, mode 'daily', tick 0 = the try's GO (the SERVER's, from the record — never the node's). As it stands:
 * an abandoned try's kid idles in the replay until the wall takes him (his lanes stay what he reached). A refused log = 0 lanes (`bad`).
 * → { l, k, s, w, f? (the feats — 'boom ufo airfield mothership'), cut?, bad? }
 */
export function scoreTry({ seed, go, z = null, node, cv = 1 }) {
  // (the rules refuse a chunk past z — the server never reads one either: the log = the chunks up to the first one stamped after the window)
  let c = node && node.c;
  // (THE LOCKDOWN, D6 — THE WRITE BOUND: a node past DAILY_CHUNKS chunks or with a chunk past DAILY_CHUNK_MAX characters is no honest try —
  //  refused before anything is joined, as the rules refuse the write)
  const over = writeBound(c);
  if (over) return { l: 0, k: 0, s: jwScore(0, 0), w: '', bad: over };
  if (c && isNum(z)) { const kept = {}; for (let k = 0; c[k] != null && !(isNum(c[k].at) && c[k].at > z); k++) kept[k] = c[k]; c = kept; }
  const log = logFromChunks(c), times = chunkTimes(c);
  const bad = why => ({ l: 0, k: 0, s: jwScore(0, 0), w: '', bad: String(why || 'refused').slice(0, 24) });
  if (!log || !times) return bad('chunks');
  const v = verifyRun({ seed: String(seed), mode: 'daily', log, go, times, cv: cvOf(cv) });   // (J2: the try's own version — its record's `cv`)
  if (!v.ok) return bad(v.why);
  const r = v.result;
  // (DAILY B: + the try's FEATS from the replay — `f`, the match's own word list: its four cards + YOUR BEST are credited from THIS — jaywalk-credit.js)
  const f = featsOf(r);
  // (J1 — SPLIT TIMES: the try keeps its splits — compact, the ticks to 50, 100 … from the replay: J3's time boards read them; lanes stay the score)
  const sp = r.splits && r.splits.length ? r.splits : null;
  const out = { l: r.lanes, k: r.tick, s: jwScore(r.lanes, r.tick), w: r.cause || '', ...(f ? { f } : {}), ...(sp ? { sp } : {}), ...(v.cut ? { cut: 1 } : {}) };
  // (THE ANTI-CHEAT PASS — THE HOLD on a daily try: `hh` = too perfect for a human (api/_lib/jaywalk.js#holdFields) — the day's XP + streak
  //  are paid, the day's row, DAILY BEST, YOUR BEST + the cards wait on /admin's HELD LIST: heldDay · api/daily.js)
  return { ...out, ...holdFields({ seed: String(seed), mode: 'daily', log, cv: cvOf(cv), row: { l: r.lanes, e: r.end }, until: v.cut ? v.cut.tick : null }) };
}

/** D6 — a daily try's node past THE WRITE BOUND? → 'too many chunks' | 'chunk too long' | '' (keys counted, lengths read — nothing unpacked) */
export function writeBound(c) {
  if (!c || typeof c !== 'object') return '';
  let n = 0;
  for (const k in c) {
    if (++n > DAILY_CHUNKS || !(Number(k) < DAILY_CHUNKS)) return 'too many chunks';
    const s = c[k] && typeof c[k] === 'object' ? c[k].s : c[k];
    if (typeof s === 'string' && s.length > DAILY_CHUNK_MAX) return 'chunk too long';
  }
  return '';
}
/** CLOSE a try (inside the record's transaction): its result + `e` (server time) — a try already closed is left alone → the record | null */
export function closeTry(rec, i, result, { now, why = 'fin' } = {}) {
  const t = rec && rec.t && rec.t[i];
  if (!t || isNum(t.e)) return null;
  return { ...rec, e: now, t: { ...rec.t, [i]: { ...t, ...result, e: now, why } } };
}

/** the score THE DAY counts (the best closed try) — api/daily.js#finishRun claims / raises dly/jaywalk/{day}/r/{pid} with it */
export const dayScore = rec => { const b = bestTry(rec); return b ? b.s : null; };

/**
 * DAILY B — SHARE TODAY's JAYWALK inputs (SPOILER-FREE: never the course, the seed or a hop): { t: [lanes | null — one per try, null =
 * unplayed / still open], b: the best try's index (-1 none), nb: 1 = a NEW DAILY BEST today, day, hs? (J3 — the best-time line: { at: the
 * HIGHEST 50 reached today, t: its best tick from any try — the server's splits; none when no 50 was reached) } — daily-share.js draws them.
 */
export function shareOf(rec, { day = null, nb = false } = {}) {
  const t = [null, null, null];
  for (const x of triesOf(rec)) if (isNum(x.e)) t[x.i] = Math.max(0, Math.floor(Number(x.l) || 0));
  const b = bestTry(rec);
  const hs = shareBest(triesOf(rec));
  return { t, b: b ? b.i : -1, nb: nb ? 1 : 0, day: /^d\d{8}$/.test(String(day || '')) ? String(day) : null, ...(hs ? { hs } : {}) };
}
