// THE ALIEN RUNNER — THE TRACK (docs/alienrun.md "THE TRACK"): hand-made pieces, chosen + ordered + mirrored by the seed. Pure, whole numbers.
// A ROW is what meets him at one moment: three lanes, a letter each (tuning.js#KINDS, '.' = open). Rows stand a PACE apart, never closer than the fair gaps.
import { M, HZ, sec, STAGES, MOON, FLIGHT, FARM, NY, TS, BEAM, tripPct, PACE, PACE_TRIP, MIN_GAP, AFTER_AIR, COW_CLEAR, SEEN, SETTLED, FIRST_ROW, JOIN_IN, JOIN_OUT, CHASE_GAP,
  LANE, JUMP, BOUNCE, SHIP, CELL_Y, CELL_STEP, MUG, CAM, J, D, X, KINDS, KIND, COW, MUGGER } from './tuning.js';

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
/** a prop as it stands when he is `dist` (1/60 mm) short of it → out { x, y (lifted by), r (mm from him to its near face), side (0 … 1000: how far through its move) } */
export function poseOf(o, dist, out) {
  const K = KINDS[o.k], v = o.v, mm = Math.floor(dist / 60);
  out.r = Math.floor(mm * (100 + (K.k || 0)) / 100); out.x = o.x; out.y = 0; out.side = 1000;
  if (!K.mv) return out;
  const T = s => Math.floor(v * s), end = T(SETTLED);
  if (K.mv === 'slide') { out.x = mix(o.x0, o.x, mm, T(1.6), end); out.side = mix(0, 1000, mm, T(1.6), end); }
  else if (K.mv === 'sweep') { out.x = mix(o.x0, o.x, mm, T(2.6), end); out.side = mix(0, 1000, mm, T(2.6), end); }
  else if (K.mv === 'hop') {   // (two hops, each a long low-gravity arc)
    const mid = T(1.3), a = mm > mid, p = a ? mix(0, 1000, mm, T(1.75), mid) : mix(0, 1000, mm, mid, end);
    out.x = a ? o.x0 + Math.floor((o.x1 - o.x0) * p / 1000) : o.x1 + Math.floor((o.x - o.x1) * p / 1000); out.y = Math.floor(1100 * 4 * p * (1000 - p) / 1e6); out.side = p;
  } else if (K.mv === 'fall') { const p = mix(0, 1000, mm, T(2.4), end), u = 1000 - p; out.y = Math.floor(17000 * u / 1000); out.x = o.x + Math.floor((o.x0 - o.x) * u / 400); out.r += Math.floor(9000 * u / 1000); out.side = p; }
  else if (K.mv === 'swing') { const p = mix(0, 1000, mm, T(1.5), end), u = 1000 - p; out.x = o.x + Math.floor((o.x0 - o.x) * u / 1000); out.y = Math.floor(3600 * u / 1000 * u / 1000); out.side = p; }
  else if (K.mv === 'dive') { out.y = Math.max(0, Math.floor((mm - end) * 4 / 5)); out.side = mm > end ? 0 : 1000; }   // (the plane comes down over everything between him and it)
  else if (K.mv === 'mug') { const p = mix(0, 1000, mm, T(SETTLED + MUG.jump), end); out.x = o.x0 + Math.floor((o.x - o.x0) * p / 1000); out.y = Math.floor(700 * 4 * p * (1000 - p) / 1e6); out.side = p; }
  return out;
}

// ---------------------------------------------------------------- THE PIECES: [stage part, hard 1 … 3, rows…]; a row = 'lanes' or 'lanes cells'
// cells: a<lane> = an arc over the jump (or the climb) of this row · b<lane> = a line in a lane on the way to this row · x<from><to> = across a lane change on the way
const P = (part, hard, ...rows) => ({ part, hard, rows: rows.map(r => { const [l, c = ''] = r.split(' '); return { l, c }; }) });
export const PIECES = Object.freeze({
  [MOON]: [
    P(0, 1, 'rrr a1', '.L. x10'), P(0, 1, 'L.r b1', '.rL b1'), P(0, 2, 'LrL a1', 'rL. x12'), P(0, 2, '.LL x10', 'rrr a0', 'LL. x12'), P(0, 3, 'rLL a0', 'LrL a1', 'LL. x12'),
    P(1, 1, 'ddd b1', 'A.L x01'), P(1, 1, 'B.L x01', 'ddd b1'), P(1, 2, 'LdB b1', 'rrr a1'), P(1, 2, 'A.A x01', '.BL x10', 'ddd b0'), P(1, 3, 'dLr a2', 'BdA b1', 'rrr a1'),
  ],
  [FLIGHT]: [
    P(0, 1, 's.s x01', '.s. x10', 's.s'), P(0, 1, '.ss x10', 's.s x01', 'ss. x12'), P(0, 2, 'S.s x01', '.sS x10', 's.S x01'), P(0, 3, 'sS. x12', '.Ss x10', 'S.s x01'),
    P(1, 1, 'lll a1', 'm.m b1', 'hhh'), P(1, 1, 'hhh b1', '.mm x10', 'lll a0'), P(1, 2, 'm.m x01', 'lll a1', '.m. x10'), P(1, 3, 'lmh a0', 'mlm x01', 'hhh b1'),
    P(2, 1, 'b.b x01', '.bb x10', 'b.b x01'), P(2, 1, '.b. x10', 'b.b x01', 'bb. x12'), P(2, 2, 'bb. x12', 'b.b x21', '.bb x10', 'b.b'), P(2, 3, '.bb x10', 'bb. x01', 'b.b x21'),
  ],
  [FARM]: [
    P(0, 1, 'fff a1', '.f. x10'), P(0, 1, 'cf. b0', 'fff', 'f.f b1'), P(0, 2, 'f.f b1', '.ff x10', 'fff a0'), P(0, 2, '.fc b2', 'fff', 'ff. x12'), P(0, 3, 'ff. x12', 'fcf b1', 'fff', 'f.f b0'),
    P(1, 1, 'yyy a1', 'CC. x12'), P(1, 1, 'PPP b1', '.yy a1'), P(1, 2, '.CC x10', 'y.y a2', 'PPP b1'), P(1, 2, 'CCy a2', 'y.y x21', 'yyy a1'), P(1, 3, 'PPP b1', 'CC. x12', 'yCC a0', 'yyy a0'),
  ],
  [NY]: [
    P(0, 1, 't.t x01', 'qqq a1', '.tt x10'), P(0, 1, '.tq a2', 'q.t x01', 'tq. a1'), P(0, 2, 'tqt a1', 'q.t', '.tt x10', 'qqq a0'), P(0, 2, 'tt. x12', 't.q a2', 'qtt a0', 'tq. a1'), P(0, 3, 'qtt a0', 'tqT a1', 't.t', 'qqq a1'),
    P(1, 1, 'u.t x01', 'ooo b1', '.tu x10'), P(1, 1, 'w.q a2', '.ow b1', 't.t x01'), P(1, 2, 'uq. a1', 'otw b0', 'q.t x01'), P(1, 2, 'tou b1', 'qqq a1', '.wt x10', 'ot. b0'), P(1, 3, 'wot b1', 'uqt a1', 'ooo b1', 't.w'),
  ],
  [TS]: [
    P(0, 1, 't.w x01', 'oqt a1', 't.t', 'qqq a1'), P(0, 1, 'u.q a2', '.ot b1', 'qqq a0', 'tt. x12'), P(0, 2, 'qtt a0', 'w.o b2', '.tt x10', 'ooo b0'),
    P(0, 2, 'tqt a1', 'ooo b1', 'q.u x01', '.wt x10'), P(0, 3, 'otw b0', 'q.t x01', 'qqq a1', 'tto b2'), P(0, 3, 'wqt a1', 't.o b2', '.ut x10', 'qqq a0'),
  ],
});
/** the run opens with these two: one move at a time */
export const OPENING = Object.freeze([P(0, 1, 'rrr a1', 'rrr'), P(0, 1, '.L. x10', 'L.L x01')]);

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
/** THE EYE: is the prop `o` in plain sight SEEN seconds before it arrives, from the camera behind him in any lane? (three points of it, against every nearer box + himself) */
export function inSight(o, near, stage) {
  const dist = Math.ceil(speedAt(o.d) * SEEN) * HZ, K = KINDS[o.k], me = o.d - dist;
  poseOf(o, dist, P1); const tx = P1.x, ty = P1.y + (K.rule === J ? K.h1 : Math.floor((K.h0 + Math.min(K.h1, 4200)) * 0.62)), tz = P1.r + CAM.z, half = Math.max(300, o.hw - 250);
  const boxes = [];
  for (const q of near) { if (q === o || q.d + q.len * HZ < me || q.d > o.d) continue; const Q = KINDS[q.k]; poseOf(q, q.d - me, P1); if (P1.r + q.len > 0 && P1.r < tz - CAM.z) boxes.push([P1.x, q.hw + 60, P1.y + Q.h0, P1.y + Math.min(9000, Q.h1 + 120), P1.r + CAM.z, P1.r + q.len + CAM.z]); }
  for (let lane = 0; lane < 3; lane++) {
    const cx = Math.floor(laneX(lane) * CAM.lane), base = stage === FLIGHT ? SHIP.y - SHIP.half : 0, all = [...boxes, [laneX(lane), 330, base, base + (stage === FLIGHT ? 700 : 1850), CAM.z, CAM.z + 300]];
    let seen = false;
    for (const px of [tx - half, tx, tx + half]) {
      let hit = false;
      for (const b of all) for (const z of [b[4], b[5]]) { if (z <= 0 || z >= tz) continue; const x = cx + (px - cx) * z / tz, y = CAM.h + (ty - CAM.h) * z / tz; if (Math.abs(x - b[0]) < b[1] && y > b[2] && y < b[3]) { hit = true; break; } }
      if (!hit) { seen = true; break; }
    }
    if (!seen) return false;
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
    else if (K.mv === 'swing') o.x0 = x + (i === 0 ? -1 : i === 2 ? 1 : rng.flip() ? 1 : -1) * 5200;
    else if (K.mv === 'mug') o.x0 = (i === 0 || (i === 1 && rng.flip()) ? -1 : 1) * 4300;
    out.push(o); i += n - 1;
  }
  return out;
}

/** a whole trip → { obs, cells, rows, joins }; `first` = the run starts in this stage (its first row comes at FIRST_ROW); `opening` = with the two easy pieces */
export function buildTrip(seed, trip, { first = -1, opening = false } = {}) {
  const base = trip * TRIP_LEN, obs = [], cells = [], rows = [];
  let last = null;   // the row before
  const pace = (s, p) => (trip === 0 ? PACE[STAGES[s].id][0] + (PACE[STAGES[s].id][1] - PACE[STAGES[s].id][0]) * p : PACE_TRIP[Math.min(3, trip)]);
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
    let d = ahead(from, T0), lastPiece = null, cowAt = null, mugged = S.i !== NY, fresh = true;
    const queue = S.i === first && opening ? [...OPENING] : [];
    last = null;
    /** one row down: its place (pushed on until everything is in sight + nobody has to stand still), its props, its cells */
    const put = (l, c, wait, piece, m = -1) => {
      if (last) {
        let t = Math.max(wait, gapAfter(last, trip, S.i)); d = ahead(last.d, t);
      }
      if (d >= edge) return false;
      const row = { d, l, v: speedAt(d), s: S.i, t: trip, piece, m, end: 0 }; let made = build(row, rng);
      for (let k = 0; k < 14 && !made.every(o => inSight(o, [...obs.slice(-14), ...made], S.i)); k++) { d = ahead(d, 6); if (d >= edge) return false; row.d = d; row.v = speedAt(d); for (const o of made) { o.d = d; o.v = row.v; } }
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
      rows.push(row); last = row;
      if (l.includes('c')) { const lane = l.indexOf('c'); for (let i = 0; i < 5; i++) { const t = 14 + i * 9, y = t < BOUNCE.up ? BOUNCE.h - (BOUNCE.h - BOUNCE.from) * ((BOUNCE.up - t) / BOUNCE.up) ** 2 : BOUNCE.h - BOUNCE.h * ((t - BOUNCE.up) / (BOUNCE.t - BOUNCE.up)) ** 2; cell(ahead(d, t), laneX(lane), y + CELL_Y); } }
      return true;
    };
    for (;;) {
      const part = half.findIndex(h => d < h), at = part < 0 ? parts.length - 1 : part; if (d >= edge) break;
      const lo = at ? half[at - 1] : from, p = Math.max(0, Math.min(1, (d - lo) / (half[at] - lo))), whole = Math.max(0, Math.min(1, (d - from) / S.len));
      const beat = sec(pace(S.i, whole));
      // ---- THE MUGGER: once a trip, in the second half of New York, with room for his whole chase
      if (!mugged && at === 1) {
        const cyc = Math.max(beat, sec(CHASE_GAP)), n = Math.ceil((MUG.within + sec(1)) / cyc), need = ahead(d, beat + sec(1.2) + n * (cyc + 4));
        if (need < edge || p > 0.02) {
          mugged = true;
          let m = rng.int(3), risky = rng.flip();
          const open = l => { const a = ['.', '.', '.']; a[l] = 'M'; const q = [0, 1, 2].filter(i => i !== l); a[q[rng.int(2)]] = 'q'; return a.join(''); };
          put(open(m), `b${m}`, beat, 'mug', m);
          for (let i = 0; i < n; i++) {
            const nx = m === 1 ? (rng.flip() ? 0 : 2) : rng.int(3) ? 1 : m; m = nx; risky = !risky;
            const a = ['.', '.', '.'], q = [0, 1, 2].filter(j => j !== m), taxi = q[rng.int(2)]; a[m] = risky ? 'q' : 'o'; a[taxi] = 't';
            if (!put(a.join(''), i % 3 === 1 ? `b${m}` : '', cyc, 'chase', m)) break;
          }
          lastPiece = null; continue;
        }
      }
      let piece = queue.shift();
      if (!piece) {
        // easy to hard inside a part (trip 2 on: the hard ones first), the least used first, never the same twice in a row
        const want = trip === 0 ? 1 + 2 * p : 3 - 2 * p;
        let best = null, score = 1e9;
        for (const q of pool) { if (q.part !== at || q === lastPiece) continue; const s = (used.get(q) || 0) * 4 + Math.abs(q.hard - want) + rng.int(100) / 90; if (s < score) { score = s; best = q; } }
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
        if (fresh) { fresh = false; }
        if (arc === 1) { wait = trip === 0 ? sec(0.93) : sec(0.85); arc = 2; }             // the fence under her arc: he is high there, the others jump it
        else if (arc === 2) { const t = BOUNCE.t + sec(COW_CLEAR) + 12; wait = 0; const at2 = ahead(cowAt, t); let k = 0; for (let x = last.d; x < at2; x += speedAt(x)) k++; wait = Math.max(beat, k); arc = 0; }
        if (l.includes('c')) { if (ahead(d, sec(3.4) + beat) >= half[at] && ahead(d, sec(2.6) + beat) >= edge) { ok = false; break; } arc = 1; }
        ok = put(l, c, wait, `${S.i}${at}${pool.indexOf(piece)}`);
        if (ok && arc === 1 && l.includes('c')) cowAt = last.d;
        if (last && S.i !== TS && at < parts.length - 1 && last.d > half[at] && arc === 0) break;   // (a half ends where it ends)
      }
      lastPiece = piece; if (!ok) break;
      d = last.d + 1;
    }
    // ---- TIMES SQUARE's last ten seconds: clear, a path of cells to the steps
    if (S.i === TS) { let x = ahead(last ? last.end : half[0], sec(1.2)), lane = rng.int(3), n = 0; const to = stop - Math.floor(speedAt(stop - 1) * 1.2) * HZ; while (x < to) { const nx = lane === 1 ? (rng.flip() ? 0 : 2) : 1, step = Math.floor(speedAt(x) * CELL_STEP) * HZ; for (let i = 0; i < 5; i++) cell(x + i * step, laneX(lane) + (n % 2 ? 0 : (laneX(nx) - laneX(lane)) * (i / 4)), CELL_Y); if (!(n % 2)) lane = nx; n++; x = ahead(x, sec(1.7)); } }
  }
  obs.sort((a, b) => a.d - b.d); cells.sort((a, b) => a.d - b.d || a.x - b.x);
  return { trip, obs, cells, rows };
}
export { COW, MUGGER };
