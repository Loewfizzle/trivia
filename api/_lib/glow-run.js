// GLOW WORDS's DAILY — THE RUN, the PURE half (DAILY A — docs/glow.md "THE RUN PATH"). Never imports fb.js (THE UNIT JOB INSTALLS NOTHING —
// tests/glow.test.mjs runs it in Node; the owner's test page runs THE JUDGE in the page); api/_lib/glow-daily.js is the database half.
//
// ONE RUN A DAY, on JAYWALK's TRIES machinery with ONE try (api/daily.js's `tries` path: START opens it, FINISH / THE ROOM WINS / `today` / THE
// DAY'S CLOSE close it — every close JUDGES the proof node as it stands). A START while the run is still in its window = THE SAME RUN (a refresh
// resumes, its clock still running — the words already up come back from the server).
// THE RECORD (server-only, dly/glow/{day}/p/{pid}): { st, n, t: { 0: { u (the uid), go, z, e?, s?, p?, n?, lg?, lc?, v?, hh?…, why? } }, e? }
// THE PROOF NODE (dly/glow/{day}/w/{uid} — the phone appends, database.rules.json): { go, z, p (pid) — server-written at START, c: { [k]: { s: THE
//   CHUNK (js/games/glow/rules.js), at: the SERVER's timestamp } } (append-only), e? (the phone's own end — a signal, never a score) }.
//   GO = START + LEAD_MS; the rules take no chunk before GO, after z (GO + 80 s + GRACE_MS — THE DROPPED SIGNAL's burst) or once `e` is set.
import { RUN_MS, pathOk, spell, ptsFor, unpackChunk, glowScore, capOf } from '../../js/games/glow/rules.js';
import { isWord } from './glow.js';

export const TRIES = 1;
export const LEAD_MS = 3000;
/** the words found in the last seconds (or while the signal dropped) may land this long after the 80 s */
export const GRACE_MS = 30_000;
/** a word's claimed time vs when its chunk reached the server: never up before it was found (the phone's clock may run this far ahead) */
export const SKEW_MS = 2500;
/** the proof nodes are pruned past this many days (the run's result stays in the record) */
export const PROOF_DAYS = 7;
/**
 * THE WRITE BOUND (THE SERVER-REVIEW PASS — D6, the owner, Dec 15: "a run's stored node is bounded"; docs/glow.md "THE WRITE BOUND"): a run's
 * proof node takes at most CHUNKS_MAX chunks (keys 0…399 — database.rules.json refuses any other key, so it is never STORED), each ≤ 12 words
 * (rules.js#CHUNK_MAX — the rules' pattern) of ≤ 16 letters + ≤ 16 tiles (≤ 480 characters): ≤ ~200 KB a run, was ≈ 5.2 MB (keys to 9999, any
 * number of words a chunk). The judge reads the same keys and judges at most WORDS_MAX words. Measured (scripts: buildDay over 20,000 days):
 * the biggest grid holds 254 words (p999 191, median 77) — a phone sends only distinct words it checked, ≤ 12 a chunk, ONE write in flight:
 * an honest run's chunks ≤ the words it found ≤ 254; 400 leaves a wide margin.
 */
export const CHUNKS_MAX = 400, WORDS_MAX = 400;
const KEY_RE = /^(0|[1-9][0-9]?|[1-3][0-9]{2})$/;   // (0…399 — the rules' own pattern)

// ---- THE HOLD (the owner: "THE HOLD catches the obvious (too many words too fast), nothing more" — a word grid can be pasted into a solver).
//      A run past ANY bar = HELD: the XP + the streak paid, the day out of the boards + DAILY BEST until /admin RELEASES it. The bars sit well
//      above THE HONEST BOTS (scripts/sim-glow.mjs — docs/glow.md "THE HOLD's BARS"):
//   RATE  — more than RATE_N words inside any RATE_MS window (a sustained pace no thumb keeps up)
//   TOTAL — more than TOTAL_N words in the 80 s
//   SWIPE — SWIPE_N or more words each claimed sooner after the word before than its swipe could be drawn (SWIPE_TILE_MS a tile + LIFT_MS)
export const HOLD = Object.freeze({ RATE_N: 18, RATE_MS: 15_000, TOTAL_N: 65, SWIPE_N: 4, SWIPE_TILE_MS: 55, LIFT_MS: 120 });

const isNum = v => typeof v === 'number' && Number.isFinite(v);
export const triesOf = rec => Object.entries((rec && rec.t) || {}).filter(([k, v]) => k === '0' && v && typeof v === 'object').map(([k, v]) => ({ i: Number(k), ...v }));
export const openOf = rec => triesOf(rec).find(x => !isNum(x.e)) || null;
export const usedOf = rec => triesOf(rec).length;
export const leftOf = rec => Math.max(0, TRIES - usedOf(rec));
export function bestTry(rec) { const x = triesOf(rec)[0]; return x && isNum(x.e) && isNum(x.s) ? x : null; }
export const dayScore = rec => { const b = bestTry(rec); return b ? b.s : null; };
export const heldDay = rec => { const b = bestTry(rec); return !!(b && b.hh); };
/** what the phone sees of its run (never a word but its own — the words come with FINISH / `ended`) */
export const triesView = rec => triesOf(rec).map(x => (isNum(x.e) ? { i: 0, p: x.p || 0, n: x.n || 0, ...(x.bad ? { bad: 1 } : {}), ...(x.why === 'room' ? { room: 1 } : {}) } : { i: 0, open: 1, go: x.go, z: x.z }));

/** START (inside the record's transaction) → { record, i: 0, go, z } | { refused: 'open' | 'no_tries' } */
export function openTry(rec0, { uid, now, startedAt }) {
  const rec = rec0 && typeof rec0 === 'object' ? rec0 : { st: startedAt || now, n: 0, t: {} };
  if (openOf(rec)) return { refused: 'open' };
  if (usedOf(rec) >= TRIES) return { refused: 'no_tries' };
  const go = now + LEAD_MS, z = go + RUN_MS + GRACE_MS;
  return { record: { ...rec, st: rec.st || startedAt || now, n: 1, t: { 0: { u: String(uid), go, z } } }, i: 0, go, z };
}
/** can the open run still be played at `now`? (its window not over, no `e` on its node) */
export const liveTry = (t, node, now) => !!t && !isNum(t.e) && !(node && isNum(node.e)) && now < t.z;
/** CLOSE the run (inside the record's transaction) → the record | null (already closed) */
export function closeTry(rec, i, result, { now, why = 'fin' } = {}) {
  const t = rec && rec.t && rec.t[i];
  if (!t || isNum(t.e)) return null;
  return { ...rec, e: now, t: { ...rec.t, [i]: { ...t, ...result, e: now, why } } };
}

/** the node's words in order: [{ w, path, t, at, k }] (a chunk stamped past z — the rules refuse one — is never read; a broken chunk is skipped) */
export function wordsOf(node, z = null) {
  const out = [], c = (node && node.c) || {};
  const keys = Object.keys(c).filter(k => KEY_RE.test(k)).map(Number).sort((a, b) => a - b);
  for (const k of keys) {
    const ch = c[k];
    if (!ch || !isNum(ch.at) || (isNum(z) && ch.at > z)) continue;
    const ws = unpackChunk(ch.s);
    if (ws) for (const x of ws) out.push({ ...x, at: ch.at, k });
  }
  return out;
}

/**
 * THE JUDGE — every word of the run, from the proof node as it stands (the server's own — never a phone's claim about a score):
 *   'ok' · 'again' (a repeat) · 'path' (an illegal path: tiles that don't touch, a tile twice) · 'spell' (the path doesn't spell the word on THIS
 *   grid) · 'word' (not in the list — a blocklisted word never is) · 'late' (found after the 80 s) · 'early' (up before it was found — a clock
 *   that lies) · 'many' (past WORDS_MAX — 400 words; no grid holds more than 254)
 * → { verdicts: [{ w, why, p, t }], ok: [{ w, path, t, p }] }
 */
export function judgeWords({ grid, go, z = null, node }) {
  const verdicts = [], ok = [], seen = new Set();
  for (const x of wordsOf(node, z)) {
    const v = (() => {
      if (verdicts.length >= WORDS_MAX) return 'many';
      if (seen.has(x.w)) return 'again';
      if (!pathOk(x.path)) return 'path';
      if (spell(grid, x.path) !== x.w) return 'spell';
      if (!isWord(x.w)) return 'word';
      if (x.t > RUN_MS) return 'late';
      if (isNum(go) && x.at < go + x.t - SKEW_MS) return 'early';
      return 'ok';
    })();
    const p = v === 'ok' ? ptsFor(x.w.length) : 0;
    verdicts.push({ w: x.w, why: v, p, t: x.t });
    if (v === 'ok') { seen.add(x.w); ok.push({ w: x.w, path: x.path, t: x.t, p }); }   // (a refused word — late, a bad path — doesn't use the word up)
  }
  return { verdicts, ok };
}

/** THE HOLD on the judged words → {} | { hh: 1, hy: 'rate' | 'total' | 'swipe', hm: the measure } */
export function holdOf(ok) {
  const ts = ok.map(x => x.t).sort((a, b) => a - b);
  if (ok.length > HOLD.TOTAL_N) return { hh: 1, hy: 'total', hm: ok.length };
  let best = 0;
  for (let i = 0, j = 0; i < ts.length; i++) { while (ts[i] - ts[j] > HOLD.RATE_MS) j++; best = Math.max(best, i - j + 1); }
  if (best > HOLD.RATE_N) return { hh: 1, hy: 'rate', hm: best };
  const by = ok.slice().sort((a, b) => a.t - b.t);
  let fast = 0;
  for (let i = 1; i < by.length; i++) if (by[i].t - by[i - 1].t < by[i].path.length * HOLD.SWIPE_TILE_MS + HOLD.LIFT_MS) fast++;
  if (fast >= HOLD.SWIPE_N) return { hh: 1, hy: 'swipe', hm: fast };
  return {};
}

/** the per-length counts (3, 4, 5, 6, 7, 8+) — the share art's bars → a string of 6 base-36 digits ('a' = 10) */
export const lengthsOf = ok => { const c = [0, 0, 0, 0, 0, 0]; for (const x of ok) c[Math.min(5, x.w.length - 3)]++; return c.map(n => Math.min(35, n).toString(36)).join(''); };

/**
 * THE RUN's RESULT from its proof node → { s (THE SCORE — rules.js#glowScore), p (points), n (words), lg (the longest word's LENGTH), lc (the
 * lengths), v (the verdicts — the run's own, kept server-side for its end screen: 'WORD:why' joined), f? ('long' / 'forty' — the cards' flags),
 * hh?/hy?/hm? (THE HOLD) }
 */
export function scoreRun({ day: D, go, z = null, node }) {
  const cap = capOf(D && D.pp);
  if (!D || !D.g) return { s: glowScore(0, 0, cap), p: 0, n: 0, lg: 0, lc: '000000', v: '', bad: 'no_day' };
  const { verdicts, ok } = judgeWords({ grid: D.g, go, z, node });
  const p = ok.reduce((a, x) => a + x.p, 0), lg = ok.reduce((a, x) => Math.max(a, x.w.length), 0);
  const f = [...(lg >= 8 ? ['long'] : []), ...(ok.length >= 40 ? ['forty'] : [])].join(' ');
  return { s: glowScore(p, ok.length, cap), p, n: ok.length, lg, lc: lengthsOf(ok), v: verdicts.map(x => `${x.w}:${x.why}`).join(' ').slice(0, 9000), ...(f ? { f } : {}), ...holdOf(ok) };
}
/** the cards' flags of a closed run (THE LONG WORD · FORTY — catalog.js; `glow-long` / `glow-forty` in pa.gf) → { long?, forty? } | null */
export function runFlags(t) {
  if (!t || !isNum(t.e) || t.bad) return null;
  const fl = String(t.f || '').split(' ').filter(Boolean);
  return fl.length ? Object.fromEntries(fl.map(k => [k, 1])) : null;
}
/** the verdicts as the phone reads them: [{ w, why, p }] */
export const verdictsOf = t => String((t && t.v) || '').split(' ').filter(Boolean).map(x => { const [w, why] = x.split(':'); return { w, why, p: why === 'ok' ? ptsFor(w.length) : 0 }; });

/**
 * SHARE TODAY's GLOW WORDS inputs (SPOILER-FREE — the owner: never the grid or any word): { p: points, n: words, lg: the longest word's length,
 * lc: the per-length counts (3 · 4 · 5 · 6 · 7 · 8+), nb: 1 = a NEW DAILY BEST, day }
 */
export function shareOf(rec, { day = null, nb = false } = {}) {
  const b = bestTry(rec);
  return { p: b ? b.p || 0 : 0, n: b ? b.n || 0 : 0, lg: b ? b.lg || 0 : 0, lc: b ? String(b.lc || '000000') : '000000', nb: nb ? 1 : 0, day: /^d\d{8}$/.test(String(day || '')) ? String(day) : null };
}
