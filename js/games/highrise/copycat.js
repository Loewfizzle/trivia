// HIGH RISE — THE COPYCAT's MEASURE (THE ANTI-CHEAT PASS, Nov 29 — FREEFALL FIX C's S2, JAYWALK's port; docs/highrise.md "THE COPYCAT"). PURE, the
// SERVER's only (api/_lib/highrise.js#highriseMatch — never in the cartridge's graph). In a match every phone mirrors the whole tree: a modified
// client could write the leader's taps into its own node a moment later (+ a floor or two at the end) and tie or beat them. Everyone plays the
// SAME tower, so honest drops meet now and then — never drop after drop.
//   drops = hold.js#dropsOf(…) — the taps' drops in the server's own replay: the floor, the tick, the CUT POSITION (off)
//   copyScore(A, B) → { row (the longest run with the SAME CUT on the same floor), near (… within 1 tick), shared (the share of the shorter run
//     with the same cut or within 1 tick), m (the shorter run's drops) } · isCopy(s) · laterOf(…) → 'a' | 'b' · copyPairs(drops)
/** THE LINE (scripts/highrise-hold-sim.mjs --copy): honest rooms ≤ 17 in a row · ≤ 57 within a tick in a row · ≤ 83 % shared (the near-perfect clones; every other room ≤ 70 %) */
export const COPY = Object.freeze({ run: 30, near: 75, min: 60, share: 0.9, tick: 1 });

const gap = (a, b) => (a.t > b.t ? a.t - b.t : b.t - a.t);
const byFloor = B => new Map(B.map(d => [d.floor, d]));
export function copyScore(A, B) {
  const at = byFloor(B), m = Math.min(A.length, B.length);
  let row = 0, near = 0, r = 0, q = 0, n = 0;
  for (const a of A) {
    const b = at.get(a.floor);
    if (!b) break;   // (the shorter tower's end)
    const same = a.off === b.off && a.S === b.S, close = gap(a, b) <= COPY.tick;
    r = same ? r + 1 : 0; q = close ? q + 1 : 0;
    if (r > row) row = r;
    if (q > near) near = q;
    if (same || close) n++;
  }
  return { row, near, shared: m ? n / m : 0, m };
}
export const isCopy = s => !!s && (s.row >= COPY.run || s.near >= COPY.near || (s.m >= COPY.min && s.shared >= COPY.share));

/** WHO CAME LATER (FREEFALL's fresh-eyes rule — per shared drop, never an average over chunks a copier could recut): the server's arrival time
 *  of the first chunk of each node that reaches that drop's tick — a copy can never send a tap before the chunk carrying its source arrived. The
 *  node later on the MEDIAN shared drop is the copy → 'a' | 'b'. TA / TB = proof.js#chunkTimes */
export function laterOf(TA, TB, A, B) {
  const reach = (T, t) => { for (const k of T || []) if (k.t1 >= t) return k.at; return null; };
  const at = byFloor(B), d = [];
  for (const a of A) {
    const b = at.get(a.floor);
    if (!b || !(gap(a, b) <= COPY.tick || (a.off === b.off && a.S === b.S))) continue;
    const x = reach(TA, a.t), y = reach(TB, b.t);
    if (x != null && y != null) d.push(x - y);
  }
  if (!d.length) return 'a';
  d.sort((p, q) => p - q);
  return d[Math.floor(d.length / 2)] >= 0 ? 'a' : 'b';
}
/** the pairs of players whose drops are a copy (each pair once) — drops = { uid: dropsOf(…) } */
export function copyPairs(drops) {
  const ids = Object.keys(drops), out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (isCopy(copyScore(drops[ids[i]], drops[ids[j]]))) out.push([ids[i], ids[j]]);
  return out;
}
