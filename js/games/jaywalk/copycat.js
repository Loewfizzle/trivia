// JAYWALK — THE COPYCAT's MEASURE (the anti-cheat pass, Nov 28 — FREEFALL FIX C's S2 for JAYWALK; docs/jaywalk.md "THE COPYCAT"). PURE, the
// SERVER's only (api/_lib/jaywalk.js#jaywalkMatch — never in the cartridge's graph). In a match every phone mirrors the whole tree: a modified
// client could write the leader's hops into its own node a moment later (+ a hop or two at the end) and tie or beat him. Every player runs
// the SAME course, so honest players share the forced lines (the same lanes, the same columns) — but not the same TICKS, hop after hop.
//   hopsOf({ seed, mode, log, cv, until }) → [[tick, lane, x, d]] — every hop the server's replay STARTED (a buffered tap starts at its landing)
//   copyScore(A, B) → { row (the longest run of hops alike), shared (the shorter run's share alike), m (the shorter's hops) }
//   isCopy(s)       — COPY.run in a row, or COPY.share of COPY.min+
// A hop is ALIKE another: the same lane + way, the tick within COPY.tick, the kid's x within COPY.x (a log carries him: a tick off = a few
// units). The course rules, the hits and the replay are NOT touched.
import { createCourse } from './course.js';
import { createRun, step, isOver } from './engine.js';
import { cvOf } from './versions.js';

/** THE LINE (tests/jaywalk-anticheat.test.mjs + scripts/jaywalk-hold-sim.mjs --copy calibrate it: the margins in docs/jaywalk.md) */
export const COPY = Object.freeze({ run: 30, min: 80, share: 0.8, tick: 2, x: 200 });

export function hopsOf({ seed, mode = 'match', log = [], cv = 1, until = null } = {}) {
  const run = createRun({ seed, mode, cv: cvOf(cv) }), course = createCourse(seed, { cv: cvOf(cv) }), out = [], ev = [];
  const n = Array.isArray(log) ? log.length : 0;
  let i = 0;
  while (!isOver(run) && (until == null || run.t < until) && (i < n || run.st === 'hop')) {
    let d = '';
    if (i < n && log[i].t === run.t) { d = log[i].d; i++; }
    const t = run.t;
    ev.length = 0;
    step(run, course, d, ev);
    // (a hop that began this tick: from an idle kid, or the buffered tap at its landing — the lane + x it left from)
    for (const e of ev) if (e.e === 'hop') out.push([t, run.fy, run.fx, e.d]);
  }
  return out;
}

const alike = (a, b) => a[1] === b[1] && a[3] === b[3] && Math.abs(a[0] - b[0]) <= COPY.tick && Math.abs(a[2] - b[2]) <= COPY.x;
export function copyScore(A, B) {
  const by = new Map();
  B.forEach((h, j) => { const k = `${h[1]}:${h[3]}`; if (!by.has(k)) by.set(k, []); by.get(k).push(j); });
  let row = 0, n = 0;
  for (let i = 0; i < A.length; i++) {
    const js = by.get(`${A[i][1]}:${A[i][3]}`);
    if (!js) continue;
    let hit = false;
    for (const j of js) {
      if (!alike(A[i], B[j])) continue;
      hit = true;
      let k = 1;
      while (i + k < A.length && j + k < B.length && alike(A[i + k], B[j + k])) k++;
      if (k > row) row = k;
    }
    if (hit) n++;
  }
  const m = Math.min(A.length, B.length);
  return { row, shared: m ? Math.min(1, n / m) : 0, m };
}
export const isCopy = s => !!s && (s.row >= COPY.run || (s.m >= COPY.min && s.shared >= COPY.share));

/** WHO CAME LATER (FREEFALL's fresh-eyes rule — per shared hop, never an average over chunks a copier could recut): for every hop A shares
 *  with B, the server's arrival time of the first chunk of each node that reaches that hop's tick — a copy can never send a hop before the
 *  chunk carrying its source arrived. The node later on the MEDIAN shared hop is the copy → 'a' | 'b'. TA / TB = replay.js#chunkTimes */
export function laterOf(TA, TB, LA, LB) {
  const reach = (T, t) => { for (const k of T || []) if (k.t1 >= t) return k.at; return null; };
  const by = new Map();
  for (const h of LB) { const k = `${h[1]}:${h[3]}`; if (!by.has(k)) by.set(k, []); by.get(k).push(h); }
  const d = [];
  for (const a of LA) {
    const b = (by.get(`${a[1]}:${a[3]}`) || []).find(x => alike(a, x));
    if (!b) continue;
    const x = reach(TA, a[0]), y = reach(TB, b[0]);
    if (x != null && y != null) d.push(x - y);
  }
  if (!d.length) return 'a';
  d.sort((p, q) => p - q);
  return d[Math.floor(d.length / 2)] >= 0 ? 'a' : 'b';
}
/** the pairs of players whose hops are a copy (each pair once) — hops = { uid: hopsOf(…) } */
export function copyPairs(hops) {
  const ids = Object.keys(hops), out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (isCopy(copyScore(hops[ids[i]], hops[ids[j]]))) out.push([ids[i], ids[j]]);
  return out;
}
