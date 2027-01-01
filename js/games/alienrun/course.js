// THE ALIEN RUNNER — THE TRACK (docs/alienrun.md "THE TRACK"): hand-made pieces, chosen + ordered + mirrored by the seed. Pure, whole numbers.
// A ROW is what meets him at one moment: three lanes, a letter each (tuning.js#KINDS, '.' = open). Rows stand a PACE apart, never closer than the fair gaps.
import { M, HZ, sec, STAGES, MOON, FLIGHT, FARM, NY, TS, BEAM, tripPct, PACE, PACE_TRIP, HARD, HARD_TRIP, MIN_GAP, AFTER_AIR, COW_CLEAR, SEEN, SETTLED, LANDED, SWOOP, FIRST_ROW, JOIN_IN, JOIN_OUT,
  LANE, JUMP, BOUNCE, SHIP, CELL_Y, CELL_STEP, BIG, CAM, J, D, KINDS, KIND, COW, ON_FULL, ON_FROM } from './tuning.js';

// ---------------------------------------------------------------- the seed
export function hashOf(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
export function rngOf(seed) {
  let a = hashOf(String(seed)) || 1;
  const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
  return { next, int: n => next() % n, flip: () => (next() & 1) === 1 };
}

// ---------------------------------------------------------------- where a trip's stages lie (d, in 1/60 mm from the trip's start) + the speed there
/** meters a stage needs so that the first trip takes its seconds (the speed climbs evenly with the way) */
const metersOf = s => Math.round(s.s * (s.v1 - s.v0) / 1000 / Math.log(s.v1 / s.v0));
export const SEG = (() => { let at = 0; return Object.freeze(STAGES.map((s, i) => { const len = metersOf(s) * M, o = { i, from: at, len, to: at + len, v0: s.v0, v1: s.v1, join: !!s.join }; at += len; return Object.freeze(o); })); })();
export const TRIP_LEN = SEG[SEG.length - 1].to;
export const tripOf = d => Math.floor(d / TRIP_LEN);
export function stageAt(d) { const x = d % TRIP_LEN; let i = 0; while (x >= SEG[i].to) i++; return i; }
/** the speed (mm/s = what one tick adds) at a place of the track */
export function speedAt(d) {
  const trip = tripOf(d), x = d - trip * TRIP_LEN; let i = 0; while (x >= SEG[i].to) i++;
  const s = SEG[i], a = s.v0 * tripPct(trip), b = s.v1 * tripPct(i === BEAM ? trip + 1 : trip);
  return Math.floor((a + Math.floor((b - a) * ((x - s.from) / s.len))) / 100);
}
/** the place `ticks` later (or earlier) at the full speed */
export function ahead(d, ticks) { let x = d; for (let i = 0; i < ticks; i++) x += speedAt(x); return x; }

// ---------------------------------------------------------------- how a prop moves: by its DISTANCE to him, never by a clock
const mix = (a, b, x, from, to) => (x >= from ? a : x <= to ? b : a + Math.floor((b - a) * (from - x) / (from - to)));
export const laneX = l => (l - 1) * LANE;
/** R8, ONCOMING: how much of the way `mm` to him a car drives itself (mm): all of it for the last ON_FULL seconds, less and less back to ON_FROM, nothing more beyond (there it stands with the road) */
export function ownWay(v, mm) { const a = Math.floor(v * ON_FULL), b = Math.floor(v * ON_FROM); if (mm <= a) return mm; const m = Math.min(mm, b) - a; return a + m - Math.floor(m * m / (2 * (b - a))); }
/** how far past its row (mm) the rear of an oncoming car of this speed stands at most: no small cell may lie there */
export const carRoom = (K, v) => Math.floor(K.k * ownWay(v, Math.floor(v * ON_FROM)) / 100) + K.len;
/** a prop as it stands when he is `dist` (1/60 mm) short of it → out { x, y (lifted by), r (mm from him to its near face), side (0 … 1000: how far through its move) } */
export function poseOf(o, dist, out) {
  const K = KINDS[o.k], v = o.v, mm = Math.floor(dist / 60);
  out.r = K.on ? mm + Math.floor(K.k * ownWay(v, mm) / 100) : Math.floor(mm * (100 + (K.k || 0)) / 100); out.x = o.x; out.y = 0; out.side = 1000;
  if (!K.mv) return out;
  const T = s => Math.floor(v * s), end = T(SETTLED), down = T(LANDED);
  if (K.mv === 'slide') { out.x = mix(o.x0, o.x, mm, T(1.6), end); out.side = mix(0, 1000, mm, T(1.6), end); }
  else if (K.mv === 'sweep') { out.x = mix(o.x0, o.x, mm, T(2.6), end); out.side = mix(0, 1000, mm, T(2.6), end); }
  else if (K.mv === 'hop') {   // (two hops, each a long low-gravity arc)
    const mid = T(LANDED + 0.45), a = mm > mid, p = a ? mix(0, 1000, mm, T(LANDED + 0.9), mid) : mix(0, 1000, mm, mid, down);
    out.x = a ? o.x0 + Math.floor((o.x1 - o.x0) * p / 1000) : o.x1 + Math.floor((o.x - o.x1) * p / 1000); out.y = Math.floor(1100 * 4 * p * (1000 - p) / 1e6); out.side = p;
  } else if (K.mv === 'fall') { const p = mix(0, 1000, mm, T(2.4), end), u = 1000 - p; out.y = Math.floor(17000 * u / 1000); out.x = o.x + Math.floor((o.x0 - o.x) * u / 400); out.r += Math.floor(9000 * u / 1000); out.side = p; }
  else if (K.mv === 'swing') { const p = mix(0, 1000, mm, T(1.5), end), u = 1000 - p; out.x = o.x + Math.floor((o.x0 - o.x) * u / 1000); out.y = Math.floor(200 * u / 1000 * u / 1000); out.side = p; }   // (along the road: a ball in the air looks like a thing to duck)
  else if (K.mv === 'swoop') { const u = mix(1000, 0, mm, T(SWOOP.from), down); out.y = Math.floor(SWOOP.h * u * u / 1e6); out.side = 1000 - u; }   // (R9: a drone falls out of the sky, slower and slower, and hangs at its height before he has to read it)
  else if (K.mv === 'dive') { out.y = Math.max(0, Math.floor((mm - down) * 4 / 5)); out.side = mm > down ? 0 : 1000; }   // (the plane comes down over everything between him and it)
  return out;
}

// ---------------------------------------------------------------- THE PIECES: [stage part, hard 1 … 3, rows…]; a row = 'lanes' or 'lanes cells'
// cells: a<lane> = an arc over the jump (or the climb) of this row · b<lane> = a line in a lane on the way to this row · x<from><to> = across a lane change on the way (one such line a piece)
// (R6: the last line of every stage = its 18 new, tight pieces)
// +<lane> = a BIG CELL over / under the prop of that lane, ALWAYS placed: only where a jump, a duck or a bounce takes it, only in a row that has an open lane too
const P = (part, hard, ...rows) => ({ part, hard, rows: rows.map(r => { const [l, ...k] = r.split(' '), b = k.find(x => x[0] === '+'); return { l, c: k.find(x => x[0] !== '+') || '', b: b ? Number(b[1]) : -1 }; }) });
export const PIECES = Object.freeze({
  [MOON]: [
    P(0, 1, 'rrr a1', '.Lr +2'), P(0, 1, 'L.r +2', '.rL b1'), P(0, 2, 'LrL a1', 'rL. +0'), P(0, 2, '.LL x10', 'rr. a1', 'L.L x21'), P(0, 3, 'rLL a0', 'L.r a2', '.rL +1'),
    P(0, 1, '.r. +1', 'r.L b1'), P(0, 2, 'r.r +2', 'LrL a1', '.Lr b0'), P(0, 3, 'LL. x12', 'r.L +0', 'rrr a1', '.rL b1'),
    P(1, 1, 'ddd b1', 'A.d b2'), P(1, 1, 'B.r +2', 'ddd b1'), P(1, 2, 'LdB b1', 'r.r +0', '.dL b1'), P(1, 2, 'A.A x01', '.Ld b2', 'rrr a0'), P(1, 3, 'dLr a2', 'd.B +0', 'rrr a1'),
    P(1, 1, '.d. +1', 'r.B b0'), P(1, 2, 'rrr a1', 'ddd b1', '.Lr +2'), P(1, 3, 'B.d b2', '.rL +1', 'ddd b1'),
    P(0, 3, 'LL. x12', '.Lr +2', 'rLr a0', 'L.L x01'), P(1, 3, 'AA. b2', '.BL', 'LdL b1', 'rrr'), P(1, 3, '.LB b0', 'BL.', 'ddd b1', 'LrL a1'),
  ],
  [FLIGHT]: [
    P(0, 1, 's.s x01', '.s. x10', 's.s'), P(0, 1, '.ss x10', 's.s x01', 'ss. x12'), P(0, 2, 'S.s x01', '.sS x10', 's.S x01'), P(0, 3, 'sS. x12', '.Ss x10', 'S.s x01'), P(0, 2, '.s. x10', 'S.S x01', '.ss x10'),
    P(1, 1, 'lll a1', 'h.m +0', 'hhh b1'), P(1, 1, 'hhh b1', '.ml +2', 'lll a0'), P(1, 2, 'm.l +2', 'lll a1', '.mh b2'), P(1, 3, 'lmh a0', 'm.h +2', 'lll b1'),
    P(1, 1, '.l. +1', 'h.m b0'), P(1, 2, 'h.l +0', '.hm b1', 'lll a1'), P(1, 3, 'lll a1', 'hhh b1', '.mh +2'),
    P(2, 1, 'b.b x01', '.bb x10', 'b.b x01'), P(2, 1, '.b. x10', 'b.b x01', 'bb. x12'), P(2, 2, 'bb. x12', 'b.b x21', '.bb x10', 'b.b'), P(2, 3, '.bb x10', 'bb. x01', 'b.b x21'), P(2, 2, 'b.b x01', '.b. x12', 'b.b x21', '.bb x10'),
    P(0, 3, 'ss. x12', '.sS', 's.s x01', 'Ss.'), P(1, 3, 'mlm a1', 'mmh b2', '.ml +2'), P(1, 3, 'hmm b0', 'mml a2', 'h.m +0'), P(2, 3, 'bb. b2', '.bb', 'b.b x01', 'bb. x12'), P(2, 3, '.bb b0', 'bb.', '.bb', 'b.b x01'),
  ],
  [FARM]: [
    P(0, 1, 'fff a1', '.f. +1'), P(0, 1, 'cf. +0', 'fff', 'f.f b0'), P(0, 2, 'f.f b1', '.ff x10', 'fff a0'), P(0, 2, '.fc +2', 'fff', 'ff. x12'), P(0, 3, 'ff. x12', 'fcf b1', 'fff', 'f.f b0'),
    P(0, 1, 'f.f +0', '.f. x10'), P(0, 2, '.f. x10', 'f.f b1', 'fff a1', 'ff. +1'), P(0, 3, 'cf. +0', 'fff', '.fc +2', 'fff', 'f.f b1'),
    P(1, 1, 'y.y +0', 'CC. x12'), P(1, 1, 'PPP b1', '.yy +1'), P(1, 2, 'y.y a2', '.CC x10', 'PPP b1'), P(1, 2, 'CCy a2', 'y.y +0', 'yyy a1'), P(1, 2, '.yy b2', 'yCC a0', 'CC. x12', 'PPP b1'),
    P(1, 3, '.y. +1', 'yyy a1', 'y.y', 'PPP b1', 'CC. x12'), P(1, 3, 'yy. +0', 'y.y', 'yyy a2', '.CC x10', 'PPP b1'),
    P(0, 3, 'ff. b2', '.ff', 'fff a0', 'f.f +2'), P(1, 3, '.yy +2', 'yyy a0', 'y.y', 'CC. b2', 'PPP b0'), P(1, 2, 'yy. +0', 'CCy a2', 'yCC a0', 'PPP b0'),
  ],
  [NY]: [
    P(0, 1, 't.q', 'qqq a1', '.tt x10'), P(0, 1, '.tq', 'q.t x01', 'tq. a1'), P(0, 2, 'tqt a1', 'q.t +0', '.tt x10', 'qqq a0'), P(0, 2, 'tt. x12', 't.q', 'qtt a0', 'tq. a1'), P(0, 3, 'qtt a0', 'tqT a1', 'q.t +0', 'qqq a1'),
    P(0, 2, 'T.q', '.qt', 'qqq a1'), P(0, 3, 't.t b1', 'qtq a0', '.qT +1', 'tt. x12'),
    P(1, 2.6, 'u.o b2', '.oo b1', 't.t x01'), P(1, 2.6, 'w.q +2', '.ow', 't.t x01'), P(1, 2, 'uq. +1', '.qw b0', 'q.t x01'), P(1, 2, 'tou b1', 'qq. a1', '.wt x10', 'ot. +0'), P(1, 3, 'wot b1', 'uqt a1', '.oo b1', 'q.w a0'),
    P(1, 2, 'ooo b0', '.oq +1', 'q.w'), P(1, 3, 'qqq a1', 'ooo b1', 't.q +2', 'otw b0'),
    P(0, 3, 'tq. +1', '.tt b0', 'tqt a1', 'q.t +0'), P(0, 3, 'qtt a0', 'ttq a2', 'q.t +0', '.tq +2'), P(1, 3, 'tto b2', 'qtt a0', 'ooo b0', 'w.q +2'), P(1, 3, 'ot. b2', '.tw b0', 'qqq a0', 'o.t +0'),
  ],
  [TS]: [
    P(0, 2.5, 't.w x01', 'oqt a1', 't.o +2', 'qqq a1'), P(0, 2.5, 'u.q +2', '.ot b1', 'qqq a0', 'tt. x12'), P(0, 2, 'qtt a0', 'w.o +2', '.tt x10', 'ooo b0'),
    P(0, 1.8, 'tqt a1', 'ooo b1', 'q.u +0', 'tq. x12'), P(0, 3, 'otw b0', 'q.t +0', 'qqq a1', 'tto b2'), P(0, 1.5, 'wqt a1', 't.o +2', 'ut. x12', '.qq a1'),
    P(0, 2.5, '.q. +1', 't.o b1', 'qqq a1'), P(0, 2, 'qqq a1', 'ooo b1', 'T.q +2', '.tt x10'), P(0, 2, 't.t b1', 'qto a0', '.ow +1', 'q.t b0'), P(0, 3, 'o.w b1', 'tqt a1', '.oq +2', 'tt. x12'),
    P(0, 3, 'tto b2', 'qtt a0', 'o.t +0', 'tq. +1'), P(0, 3, '.tt b0', 'tq. +1', 'qqq a2', 'o.t +0'), P(0, 3, 'tqt a1', 'o.w +0', 'wtq a2', '.to b0'),
  ],
});
/** the run opens with these two: one move at a time */
export const OPENING = Object.freeze([P(0, 1, 'rrr a1', 'rrr'), P(0, 1, '.L. x10', 'L.L x01')]);

/** R9: the first drones of trip 1 are a full row, where only the duck works: this piece opens the second half of New York */
export const LEARN = PIECES[NY].find(p => p.rows[0].l === 'ooo');

const turn = (l, mirror) => (mirror ? l[2] + l[1] + l[0] : l);
const turnCells = (c, mirror) => (c && mirror ? c[0] + [...c.slice(1)].map(n => 2 - Number(n)).join('') : c);
const isOpen = ch => ch === '.', ruleOf = ch => (ch === '.' ? 0 : KINDS[KIND[ch]].rule);
/** the lanes with nothing in them in both rows: he would not have to do a thing */
const idle = (a, b) => [0, 1, 2].some(i => isOpen(a[i]) && isOpen(b[i]));

// ---------------------------------------------------------------- one trip
/** the shortest fair wait after a row (ticks from its near face): its own length, then the move's landing */
function gapAfter(row, trip, stage) {
  const min = sec(trip >= 2 ? MIN_GAP.on : trip === 1 ? MIN_GAP.two : stage >= NY ? MIN_GAP.city : MIN_GAP.one);
  let g = 0;
  for (const ch of row.l) {
    if (ch === '.') continue;
    const K = KINDS[KIND[ch]], pass = Math.ceil(K.len * 100 / (100 + (K.k || 0)) * HZ / row.v);
    let t = pass + min;
    // (the latest start that still clears the near face: he lands the rest of the arc later)
    if (K.rule === J) t = stage === FLIGHT ? SHIP.t - 7 + sec(AFTER_AIR) : (() => { const A = stage === MOON ? JUMP.moon : JUMP.earth; let a = 0; while (4 * A.h * a * (A.t - a) < K.h1 * A.t * A.t) a++; return A.t - a + sec(AFTER_AIR); })();
    if (K.rule === D && stage === FLIGHT) t = SHIP.t - 7 + sec(AFTER_AIR);
    g = Math.max(g, t, K.rule === J || K.rule === D ? min : 0);
  }
  return Math.max(g, min);
}
const P1 = { x: 0, y: 0, r: 0, side: 0 };
/** THE EYE: is the prop (or the big cell: `o.big`) in plain sight SEEN seconds before it arrives, from the camera behind him in any lane? (two of three points of it at least,
 *  against every nearer box + himself) */
export function inSight(o, near, stage) {
  const dist = Math.ceil(speedAt(o.d) * SEEN) * HZ, me = o.d - dist; let tx, ty, tz, half, low = 0;
  if (o.big) { tx = o.x; ty = o.y; tz = Math.floor(dist / 60 * o.far / 100) + CAM.z; half = 330; }
  else { const K = KINDS[o.k]; poseOf(o, dist, P1); tx = P1.x; ty = P1.y + (K.rule === J ? K.h1 : Math.floor((K.h0 + Math.min(K.h1, 4200)) * 0.62)); tz = P1.r + CAM.z; half = Math.max(300, o.hw - 250); if (K.rule === D) low = K.h0 + 100; }   // (what he ducks: its underside too, the white edge is there)
  const boxes = []; let shut = -1;   // (R8: the lane of a bus that is beside him or there in 0.4 s: nobody looks from there)
  for (const q of near) {
    if (q.big) { if (q !== o && q.d >= me && q.d < o.d) { const z = Math.floor((q.d - me) / 60) + CAM.z, w = q.big === 2 ? 560 : 420, h = q.big === 2 ? 360 : 700; boxes.push([q.x, w, q.y - h, q.y + h, z, z]); } continue; }   // (a big cell he left hanging hides nothing either)
    if (q === o || q.d + q.len * HZ < me || q.d > o.d) continue; const Q = KINDS[q.k]; poseOf(q, q.d - me, P1); if (Q.id === 'bus' && P1.r + q.len > 0 && q.d - me < Math.floor(q.v * 0.4) * HZ) shut = q.lane; if (P1.r + q.len > 0 && P1.r < tz - CAM.z) boxes.push([P1.x, q.hw + 60, P1.y + Q.h0, P1.y + Math.min(9000, Q.h1 + 120), P1.r + CAM.z, P1.r + q.len + CAM.z]); }
  for (let lane = 0; lane < 3; lane++) {
    if (lane === shut) continue;
    const cx = Math.floor(laneX(lane) * CAM.lane), base = stage === FLIGHT ? SHIP.y - SHIP.half : 0, all = [...boxes, [laneX(lane), 330, base, base + (stage === FLIGHT ? 700 : 1850), CAM.z, CAM.z + 300]];
    for (const h of low ? [ty, low] : [ty]) {
      let seen = 0;
      for (const px of [tx - half, tx, tx + half]) {
        let hit = false;
        for (const b of all) for (const z of [b[4], b[5]]) { if (z <= 0 || z >= tz) continue; const x = cx + (px - cx) * z / tz, y = CAM.h + (h - CAM.h) * z / tz; if (Math.abs(x - b[0]) < b[1] && y > b[2] && y < b[3]) { hit = true; break; } }
        if (!hit) seen++;
      }
      if (seen < 2) return false;
    }
  }
  return true;
}

/** the obstacles of a row (neighbours of a melting kind = one) */
function build(row, rng) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const ch = row.l[i]; if (ch === '.') continue;
    const k = KIND[ch], K = KINDS[k]; let n = 1; while (K.w && i + n < 3 && row.l[i + n] === ch) n++;
    const x = laneX(i) + (n - 1) * LANE / 2, o = { k, d: row.d, lane: i, n, x, hw: K.hw + (n - 1) * LANE / 2, len: K.len, v: row.v, x0: x, x1: x };
    if (K.mv === 'slide') { const a = rng.flip() ? 0 : 2; o.x0 = laneX(i === 0 ? -1 : i === 2 ? 3 : isOpen(row.l[a]) ? a : 2 - a); }   // (from beside the road, or out of an open lane: never from behind a prop of its own row)
    else if (K.mv === 'sweep') o.x0 = x + (n > 1 ? 0 : (i === 2 || (i === 1 && rng.flip()) ? -1 : 1) * LANE);
    else if (K.mv === 'hop') { o.x1 = laneX(i === 1 ? (rng.flip() ? 0 : 2) : 1); o.x0 = i === 1 ? x : laneX(2 - i); }
    else if (K.mv === 'fall') o.x0 = x + (rng.flip() ? 1 : -1) * 2600;
    else if (K.mv === 'swing') o.x0 = x + (i === 0 ? -1 : i === 2 ? 1 : isOpen(row.l[0]) ? -1 : 1) * 5200;   // (from beside the road, in the middle over the open lane: never through a prop)
    out.push(o); i += n - 1;
  }
  return out;
}

/** THE BIG CELL of the prop `ch` that stands in `lane` at `d`: over / under its middle (`far` = it comes as fast as the prop does), or at the top of her bounce.
 *  big: 1 = high up (or anywhere for the ship) · 2 = low on the ground */
export function bigCell(ch, lane, d, stage) {
  const K = KINDS[KIND[ch]], hop = ch === 'c', k = 100 + (K.k || 0), low = K.rule === D, fly = stage === FLIGHT;
  return { d: hop ? ahead(d, BIG.top) : d + Math.floor(K.len * 50 / k) * HZ, x: laneX(lane), y: hop ? BIG.cow : fly ? SHIP.y + (low ? SHIP.dive : SHIP.climb) : low ? BIG.under : BIG.over, big: low && !fly ? 2 : 1, far: hop ? 100 : k };
}

/** a whole trip → { obs, cells, rows, joins }; `first` = the run starts in this stage (its first row comes at FIRST_ROW); `opening` = with the two easy pieces */
export function buildTrip(seed, trip, { first = -1, opening = false } = {}) {
  const ready = first < 0 && !opening && NEXT && NEXT.key === `${seed}/${trip}` ? NEXT : null; NEXT = null; if (ready && ready.trip) return ready.trip;
  const it = ready ? ready.it : lay(seed, trip, first, opening); for (;;) { const r = it.next(); if (r.done) return r.value; }
}
/** THE NEXT TRIP, A PIECE A CALL (R9): laid in one go it cost the first picture on the moon; the page calls this while the road is clear. The same track, whoever lays it and however far he came */
let NEXT = null;
export function layAhead(seed, trip) { const key = `${seed}/${trip}`; if (!NEXT || NEXT.key !== key) NEXT = { key, it: lay(seed, trip, -1, false), trip: null }; if (NEXT.trip) return true; const r = NEXT.it.next(); if (r.done) NEXT.trip = r.value; return r.done; }
function* lay(seed, trip, first, opening) {
  const base = trip * TRIP_LEN, obs = [], cells = [], rows = [];
  let blind = 0, last = null; const bigs = [];   // the row before
  const pace = (s, p) => (trip === 0 ? PACE[STAGES[s].id][0] + (PACE[STAGES[s].id][1] - PACE[STAGES[s].id][0]) * p : PACE_TRIP[STAGES[s].id][Math.min(PACE_TRIP[STAGES[s].id].length, trip) - 1]);
  const cell = (d, x, y) => cells.push({ d, x: Math.round(x), y: Math.round(y) });
  for (const S of SEG) {
    if (S.join || S.i < first) continue;
    const rng = rngOf(`${seed}/${trip}/${S.i}`), from = base + S.from, parts = STAGES[S.i].parts, pool = PIECES[S.i], used = new Map(), fly = S.i === FLIGHT;
    const T0 = sec(S.i === first ? FIRST_ROW : JOIN_IN), stop = base + S.to;
    let clear = S.i === TS ? 0 : JOIN_OUT;   // the road before the join stays clear
    let edge = stop - Math.ceil(clear * speedAt(stop - 1)) * HZ;
    // the two (three) halves end where the way says: a share of the TIME, so a bit less than that share of the way
    const half = parts.map(p => { const a = S.v0, b = S.v1; return from + Math.round(S.len / M * ((Math.pow(b / a, p) - 1) / (b / a - 1))) * M; });   // (whole meters: every phone the same)
    if (S.i === TS) edge = half[0]; else half[half.length - 1] = edge;
    let d = ahead(from, T0), lastPiece = null, cowAt = null;
    const queue = S.i === first && opening ? [...OPENING] : [];
    last = null;
    /** one row down: its place (pushed on until everything is in sight + nobody has to stand still), its props, its cells */
    const put = (l, c, wait, piece, big) => {
      if (last) {
        let t = Math.max(wait, gapAfter(last, trip, S.i)); d = ahead(last.d, t);
      }
      if (d >= edge) return false;
      const row = { d, l, v: speedAt(d), s: S.i, t: trip, piece, end: 0, big: -1 }; let made = build(row, rng);
      for (let k = 0; k < 14 && !made.every(o => inSight(o, [...obs.slice(-14), ...bigs, ...made], S.i)); k++) { d = ahead(d, 6); if (d >= edge) return false; row.d = d; row.v = speedAt(d); for (const o of made) { o.d = d; o.v = row.v; } }
      for (const o of made) { obs.push(o); const K = KINDS[o.k]; row.end = Math.max(row.end, d + Math.ceil(K.len * 100 / (100 + (K.k || 0))) * HZ); }
      // ---- the cells: a line of 4 on the way in (its middle between the two rows), or an arc over the jump
      if (c) {
        const step = Math.floor(row.v * CELL_STEP) * HZ, a = Number(c[1]), b = Number(c[2] ?? c[1]), y0 = fly ? SHIP.y : CELL_Y;
        if (c[0] === 'a') { const A = fly ? { h: SHIP.climb, t: SHIP.t } : S.i === MOON ? JUMP.moon : JUMP.earth, n = 5, up = A.t * 0.36 / HZ * row.v * HZ; for (let i = 0; i < n; i++) { const u = (i - 2) / 2; cell(Math.floor(d + 24000 + u * up), laneX(a), y0 + A.h * (1 - u * u * 0.55)); } }
        else {
          const prev = last ? last.end : d - Math.floor(row.v * 1.2) * HZ, mid = Math.floor((prev + d) / 2) + (c[0] === 'b' ? Math.floor(step / 2) : 0), room = Math.floor((d - prev) / step), n = Math.max(3, Math.min(c[0] === 'x' ? 5 : 4, room - 1));
          for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0, e = u < 0.25 ? 0 : u > 0.75 ? 1 : (u - 0.25) * 2; cell(Math.floor(mid + (i - (n - 1) / 2) * step), laneX(a) + (laneX(b) - laneX(a)) * e, y0); }
        }
      }
      // ---- the big cell; one nobody could see in time is left out
      let top = false;
      if (big >= 0) {
        const q = bigCell(l[big], big, d, S.i);
        if (inSight(q, [...obs.slice(-14), ...bigs], S.i)) { cells.push(q); bigs.push(q); if (bigs.length > 3) bigs.shift(); row.big = big; top = l[big] === 'c'; } else blind++;
      }
      rows.push(row); last = row;
      if (l.includes('c')) { const lane = l.indexOf('c'); for (let i = 0; i < 5; i++) { if (top && i === 1) continue; const t = 14 + i * 9, y = t < BOUNCE.up ? BOUNCE.h - (BOUNCE.h - BOUNCE.from) * ((BOUNCE.up - t) / BOUNCE.up) ** 2 : BOUNCE.h - BOUNCE.h * ((t - BOUNCE.up) / (BOUNCE.t - BOUNCE.up)) ** 2; cell(ahead(d, t), laneX(lane), y + CELL_Y); } }
      return true;
    };
    for (;;) {
      const part = half.findIndex(h => d < h), at = part < 0 ? parts.length - 1 : part; if (d >= edge) break;
      const lo = at ? half[at - 1] : from, p = Math.max(0, Math.min(1, (d - lo) / (half[at] - lo))), whole = Math.max(0, Math.min(1, (d - from) / S.len));
      const beat = sec(pace(S.i, whole));
      let piece = queue.shift(); if (!piece && !trip && S.i === NY && at === 1 && !used.has(LEARN)) piece = LEARN;
      if (!piece) {
        // trip 1: harder from the start of a stage to its end (HARD; R6: no reset at its half); trip 2 on: by HARD_TRIP, in every part; the least used first, never the same twice in a row
        const H = (trip ? HARD_TRIP : HARD)[STAGES[S.i].id], want = H[0] + (H[1] - H[0]) * (trip ? p : whole);
        let best = null, score = 1e9;
        for (const q of pool) { if (q.part !== at || q === lastPiece) continue; const s = (used.get(q) || 0) * 3 + Math.abs(q.hard - want) * 1.2 + rng.int(100) / 45 + (last && idle(last.l, q.rows[0].l) && idle(last.l, turn(q.rows[0].l, true)) ? 1.5 : 0); if (s < score) { score = s; best = q; } }
        piece = best;
      }
      used.set(piece, (used.get(piece) || 0) + 1);
      let mirror = piece.rows[0].l === 'rrr' && !lastPiece ? false : rng.flip();
      if (last && idle(last.l, turn(piece.rows[0].l, mirror)) && !idle(last.l, turn(piece.rows[0].l, !mirror))) mirror = !mirror;
      // about 200 cells a trip: one line of them a piece, which one = the seed's
      const withCells = piece.rows.map((r, i) => (r.c ? i : -1)).filter(i => i >= 0), line = piece === OPENING[0] || piece === OPENING[1] ? 0 : withCells.length && rng.int(6) ? withCells[rng.int(withCells.length)] : -1;
      let ok = true, arc = 0;
      for (let i = 0; i < piece.rows.length && ok; i++) {
        const l = turn(piece.rows[i].l, mirror), c = i === line ? turnCells(piece.rows[i].c, mirror) : '';
        let wait = beat;
        if (arc === 1) { wait = trip === 0 ? sec(0.93) : sec(0.85); arc = 2; }             // the fence under her arc: he is high there, the others jump it
        else if (arc === 2) { const t = BOUNCE.t + sec(COW_CLEAR) + 12; wait = 0; const at2 = ahead(cowAt, t); let k = 0; for (let x = last.d; x < at2; x += speedAt(x)) k++; wait = Math.max(beat, k); arc = 0; }
        if (l.includes('c')) { if (ahead(d, sec(3.4) + beat) >= half[at] && ahead(d, sec(2.6) + beat) >= edge) { ok = false; break; } arc = 1; }
        ok = put(l, c, wait, `${S.i}${at}${pool.indexOf(piece)}`, mirror && piece.rows[i].b >= 0 ? 2 - piece.rows[i].b : piece.rows[i].b);
        if (ok && arc === 1 && l.includes('c')) cowAt = last.d;
        if (last && S.i !== TS && at < parts.length - 1 && last.d > half[at] && arc === 0) break;   // (a half ends where it ends)
      }
      lastPiece = piece; if (!ok) break;
      d = last.d + 1; yield;
    }
    // ---- TIMES SQUARE's last ten seconds: clear, a path of cells to the steps
    if (S.i === TS) { let x = ahead(last ? last.end : half[0], sec(1.2)), lane = rng.int(3), n = 0; const to = stop - Math.floor(speedAt(stop - 1) * 1.2) * HZ; while (x < to) { const nx = lane === 1 ? (rng.flip() ? 0 : 2) : 1, step = Math.floor(speedAt(x) * CELL_STEP) * HZ; for (let i = 0; i < 5; i++) cell(x + i * step, laneX(lane) + (n % 2 ? 0 : (laneX(nx) - laneX(lane)) * (i / 4)), CELL_Y); if (!(n % 2)) lane = nx; n++; x = ahead(x, sec(1.7)); } }
  }
  // (R8: no car drives through a cell: the small ones in its lane, from its row to where its rear stands far away, are left out)
  for (const o of obs) { const K = KINDS[o.k]; if (!K.on) continue; const to = o.d + carRoom(K, o.v) * HZ; for (let i = cells.length - 1; i >= 0; i--) { const c = cells[i]; if (!c.big && c.d >= o.d && c.d <= to && Math.abs(c.x - o.x) < o.hw + 200) cells.splice(i, 1); } }
  obs.sort((a, b) => a.d - b.d); cells.sort((a, b) => a.d - b.d || a.x - b.x);
  return { trip, obs, cells, rows, blind };
}
export { COW };
