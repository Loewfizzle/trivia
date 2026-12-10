// SIDEWAYS — THE GHOSTS (P4B — docs/sideways.md "THE MATCH"; FREEFALL F4B's ghosts.js is the model). PURE (no DOM, no three.js): every rival
// of a match is driven HERE from their own proof node — the chunks they send (250 ms flushes) — on the match's ONE road (the course every
// phone lays from the same seed: the cars step on the SAME shared course, never one of their own).
//   conf   the CONFIRMED car: stepped through their input events exactly as the judge will, to their last event's tick
//   run    the DRAWN car: the confirmed car carried on to THE WORLD's tick with their last input held (what their thumb is most likely
//          doing) — always ON THE ROAD on screen while they are alive: a prediction that would leave the road is HELD (stood still, then
//          faded) until their own `e` says it did (a ghost is NEVER shown OUT during their signal drop); a correction is eased in
//   watch  WATCH THE LEADER: an EXACT playback WATCH_DELAY ticks behind the world (by then their chunks are here) — a late chunk older than
//          that rebuilds it from the confirmed car (never from the start: the shared road's ring keeps only 2 km behind)
// ZERO GARBAGE in a frame: stepGhost / stepWatch make nothing (the event lists grow only when a chunk ARRIVES — a network moment).
import { createCar, copyCar, step, startCar, ST_RUN } from './engine.js';
import { createCourse, resetCourse } from './course.js';
import { IN_NONE, IN_LEFT, IN_RIGHT, MATCH_CAP_TICKS, FP, JUMP } from './tuning.js';

/** a correction (a chunk changed what the drawn car did) is eased over this long (ms) */
export const CATCH_MS = 160;
/** a HELD ghost (its prediction would leave the road, unconfirmed) stays this long, then fades out until their news */
export const HELD_SHOW_MS = 700;
/** a ghost this many ticks past their last event with no news is LOST (drawn no more) — their thumb has had no change for 10 s */
export const SILENT_TICKS = 600;
/** an OUT ghost (their `e` landed): its crash shown at the spot this long, then gone */
export const OUT_SHOW_MS = 1400;
/** WATCH THE LEADER: the watched player is played back this many ticks behind the world (1.5 s — a flush + the line, with room) */
export const WATCH_DELAY = 90;
/** WATCH's starting points: a copy of the confirmed car kept every SNAP_EVERY ticks, the last SNAPS of them (a playback starts at the newest
 *  one at or before its tick — never from the start line: the shared road's ring keeps only 2 km behind) */
export const SNAP_EVERY = 30, SNAPS = 12;
/** THE EDGE MARKERS: at most this many each way (ahead · behind) */
export const MARKS_MAX = 3;
/** a ghost within this of my car (metres, centre to centre — about a car length) is FAINT and wears no tag */
export const NEAR_M = 6;
/** a ghost's see-through: its own · near my car (the owner's ~35 % · ~15 %) */
export const GHOST_A = 0.35, GHOST_NEAR_A = 0.15;
/** THE PAINTS — a rival's own colour by SEAT (the match's participants in uid order — the same on every phone): 8 colours, never SIDEWAYS's
 *  violet (nor my own car's pink), each readable on the night deck + the day's asphalt */
export const PAINTS = Object.freeze(['#18e5ff', '#ffd23f', '#7dff5a', '#ff8a2a', '#ff3b4e', '#f4f1de', '#3d8bff', '#3dffc5']);
export const paintOf = seat => PAINTS[((seat % PAINTS.length) + PAINTS.length) % PAINTS.length];

/** a ghost of one rival — P4B THE FRESH-EYES REVIEW: on ITS OWN ROAD (a course ring of its own, made once here — ≈ 140 KB; laid from the
 *  match's seed by resetGhost: the same samples as everyone's). `seed`, `T` = the match's road + rule set's table */
export function createGhost(seed = 1, T = undefined) {
  const C = createCourse();
  if (T) resetCourse(C, seed, T);
  const G = {
    C, conf: createCar(), run: createCar(), keep: createCar(), pre: createCar(), watch: createCar(),
    snaps: Array.from({ length: SNAPS }, () => createCar()), snapI: new Int32Array(SNAPS), sn: 0,   // (WATCH's starting points — made once)
    lt: [], li: [], pt: 0, was: IN_NONE, n: 0,          // their events (tick · input), the last event's tick + input, the chunks read
    ci: 0, ri: 0, wi: 0,                                // each car's next event (a cursor into lt · li)
    done: false, bad: false, fresh: false, held: false, heldAt: 0, lost: false, over: false, outAt: 0,
    off: false, ox: 0, oy: 0, oh: 0, ot0: 0, seen: false, watchOn: false, watchDirty: false,
    x: 0, y: 0, h: 0, a: 0, corners: 0, idx: 0, ju: -1, cop: 0,  // what is DRAWN (metres · radians · how much of it shows · 7A: its flight 0 … 1, −1 on the ground)
  };
  resetGhost(G, seed, T);
  return G;
}
/** the ghost back on the start line of the match's road (`seed`, `T` — its own ring laid again; none = as it is) */
export function resetGhost(G, seed, T) {
  const C = G.C;
  if (T) resetCourse(C, seed, T);
  startCar(G.conf, C); startCar(G.run, C); startCar(G.watch, C);
  G.lt.length = 0; G.li.length = 0; G.pt = 0; G.was = IN_NONE; G.n = 0; G.ci = 0; G.ri = 0; G.wi = 0;
  G.sn = 0;
  G.done = false; G.bad = false; G.fresh = false; G.held = false; G.lost = false; G.over = false; G.outAt = 0; G.off = false; G.seen = false; G.watchOn = false; G.watchDirty = false;
  G.x = G.conf.x / FP; G.y = G.conf.y / FP; G.h = 0; G.a = 0; G.corners = 0; G.idx = G.conf.idx;
}
/** a car's next tick on the ghost's events (the replay's own rule: an event at tick t is the input FROM tick t) */
function stepOne(G, K, cur) {
  const nt = K.t + 1;
  let inp = K.inp, i = G[cur];
  while (i < G.lt.length && G.lt[i] <= nt) { inp = G.li[i]; i++; }
  G[cur] = i;
  step(K, G.C, inp, K === G.conf ? 1 : 0);   // (P6B — THE SEE LINE: only the CONFIRMED car decides it on the ghost's road — the judge's own run)
}
/** a car on to tick `t` (or its end) through the events — the CONFIRMED car leaves a snapshot every SNAP_EVERY ticks (WATCH starts there) */
function advance(G, K, cur, t) {
  while (K.st === ST_RUN && K.t < t && K.t < MATCH_CAP_TICKS) {
    stepOne(G, K, cur);
    if (K === G.conf && K.t % SNAP_EVERY === 0) { const k = G.sn % SNAPS; copyCar(G.snaps[k], K); G.snapI[k] = G.ci; G.sn++; }
  }
}
/** the newest snapshot at or before tick `t` → its slot (−1: none — the start line) */
function snapAt(G, t) {
  let best = -1;
  for (let i = 0; i < SNAPS && i < G.sn; i++) { const s = G.snaps[i]; if (s.t <= t && (best < 0 || s.t > G.snaps[best].t)) best = i; }
  return best;
}
/** WATCH's car put back to a confirmed state at or before tick `t` (a snapshot, or the start line) */
function watchFrom(G, t) {
  const k = snapAt(G, t);
  if (k >= 0) { copyCar(G.watch, G.snaps[k]); G.wi = G.snapI[k]; } else { startCar(G.watch, G.C); G.wi = 0; }
}

const digit = c => (c >= 48 && c <= 57 ? c - 48 : c >= 97 && c <= 122 ? c - 87 : -1);
/** ONE chunk's text (proof.js#packRange's own) → their events → false = not a canonical log of a match (a hold: a match never holds) */
function readChunk(G, s) {
  const n = s.length;
  let i = 0;
  while (i < n) {
    const m = s.charCodeAt(i++);
    const inp = m === 46 ? IN_NONE : m === 45 ? IN_LEFT : m === 43 ? IN_RIGHT : -1;   // '.' · '-' · '+' (a '!' — a hold — never in a match)
    if (inp < 0) return false;
    let d = i < n ? digit(s.charCodeAt(i)) : -1, gap = 0;
    if (d < 0) return false;
    while (d >= 0) { gap = gap * 36 + d; i++; d = i < n ? digit(s.charCodeAt(i)) : -1; }
    const t = G.pt + gap;
    if (inp === G.was || t < 1 || (G.lt.length && t <= G.pt)) return false;
    G.lt.push(t); G.li.push(inp); G.pt = t; G.was = inp;
  }
  return true;
}
/**
 * a rival's proof node as it stands → the chunks not read yet (each ONCE) go into their event list; the confirmed car steps to their last
 * event's tick; their `e` = the log is complete: the confirmed car drives to its END (out, or THE CAP — what the judge does). → new events
 */
export function feedGhost(G, node) {
  const before = G.lt.length, c = node && node.c;
  if (c && !G.bad && !G.done) {
    for (let v = c[G.n]; v && typeof v.s === 'string'; v = c[G.n]) {
      if (!readChunk(G, v.s)) { G.bad = true; break; }
      G.n++;
    }
  }
  const got = G.lt.length - before;
  if (got > 0) {
    // (WATCH: a playback already PAST the first new event's tick is rebuilt from the confirmed car as it was — never from the start)
    if (G.watchOn && G.watch.t >= G.lt[before]) { watchFrom(G, G.lt[before] - 1); G.watchDirty = true; }
    advance(G, G.conf, 'ci', G.pt);   // (every input up to their last event's tick is KNOWN — past it, their thumb is a guess)
    G.fresh = true;
  }
  if (node && node.e && !G.done) { G.done = true; advance(G, G.conf, 'ci', MATCH_CAP_TICKS); G.fresh = true; }
  return got;
}

/**
 * ONE FRAME: the drawn car to THE WORLD's tick `tau` (+ the part of the next tick passed: `frac`), `now` = the frame's time (ms — the
 * catch-up's, the hold's + the out's own clocks). Fills G.x · G.y · G.h · G.a (0 … 1 how much of the ghost shows) · G.over · G.lost.
 */
export function stepGhost(G, tau, now) {
  const cf = G.conf, r = G.run, target = Math.floor(tau);
  const wx = G.x, wy = G.y, wh = G.h, moved = G.fresh;
  if (moved) {
    G.fresh = false;
    if (cf.st === ST_RUN || G.done) { copyCar(r, cf); G.ri = G.ci; G.held = false; }
    else if (!G.held) { G.held = true; G.heldAt = now; }
  }
  // THE DRAWN CAR: on to the world's tick, their last input held — a step that would END it (unconfirmed) is not taken: HELD
  if (!G.held && r.st === ST_RUN) {
    while (r.t < target && r.t < MATCH_CAP_TICKS) {
      copyCar(G.keep, r);
      stepOne(G, r, 'ri');
      if (r.st !== ST_RUN && !G.done) { copyCar(r, G.keep); G.held = true; G.heldAt = now; break; }
      if (r.st !== ST_RUN) break;
    }
  }
  const over = r.st !== ST_RUN && G.done;
  if (over && !G.over) G.outAt = now;
  G.over = over;
  G.corners = r.corners; G.idx = r.idx;
  const x = r.x / FP, y = r.y / FP, h = r.h * (Math.PI * 2 / 65536);
  if (moved && G.seen && !over) {
    // (where it WAS drawn → where the news puts it: the difference closed in a quick ease)
    const dx = wx - x, dy = wy - y, dh = wh - h;
    if (dx * dx + dy * dy > 0.04 || dh > 0.02 || dh < -0.02) { G.off = true; G.ox = dx; G.oy = dy; G.oh = dh; G.ot0 = now; }
  }
  let kx = 0, ky = 0, kh = 0;
  if (G.off) {
    const u = (now - G.ot0) / CATCH_MS;
    if (u >= 1) G.off = false;
    else { const v = u < 0 ? 0 : u, k = 1 - v * v * (3 - 2 * v); kx = G.ox * k; ky = G.oy * k; kh = G.oh * k; }
  }
  G.x = x + kx; G.y = y + ky; G.h = h + kh;
  G.ju = r.jf > 0 ? (JUMP.air - r.jf) / JUMP.air : -1;
  G.cop = r.ch === 1 ? 1 : 0;   // (7B — a cop chases this rival: his bar shows faint behind it)   // (7A — a rival's car flies the jumps: the view lifts it)
  G.seen = true;
  // how much shows: whole while alive; HELD — stood, then faded (never a crash before their `e`); OUT — its crash at the spot, then gone;
  // LOST — no news for SILENT_TICKS past their last event (a dead phone)
  G.lost = !over && !G.done && target > G.pt + SILENT_TICKS;
  if (over) { const u = (now - G.outAt) / OUT_SHOW_MS; G.a = u >= 1 ? 0 : 1 - u * u; }
  else if (G.lost) G.a = 0;
  else if (G.held) { const u = (now - G.heldAt - HELD_SHOW_MS) / 400; G.a = u <= 0 ? 1 : u >= 1 ? 0 : 1 - u; }
  else G.a = 1;
  return G;
}

/** WATCH THE LEADER — the watched ghost's EXACT playback to tick `tick` (the world − WATCH_DELAY): their events only, never a guess past
 *  their last one (it stands there); → the watched car (copyCar it, never keep it) */
export function stepWatch(G, tick) {
  if (!G.watchOn) { G.watchOn = true; watchFrom(G, tick); }
  G.watchDirty = false;
  // (WATCH_DELAY behind the world their chunks are here: the playback goes on to the tick — a step that would END it before their own `e`
  //  is not taken (a dropped signal: it stands), a late chunk that changes the past rebuilds it — feedGhost)
  const W = G.watch;
  while (W.st === ST_RUN && W.t < tick && W.t < MATCH_CAP_TICKS) {
    if (!G.done) copyCar(G.keep, W);
    const wi = G.wi;
    stepOne(G, W, 'wi');
    if (W.st !== ST_RUN && !G.done) { copyCar(W, G.keep); G.wi = wi; break; }
  }
  return G.watch;
}
export function stopWatch(G) { G.watchOn = false; }

// ---- THE EDGE MARKERS + WHOM TO WATCH (pure: rows { uid, name, corners, over, lost, me })
/** "ALICE +3" · "BEN −2" — an edge marker's words (a rival off screen ahead / behind: the CORNER GAP to me) */
export const markText = (name, gap) => `${name} ${gap >= 0 ? '+' : '−'}${Math.abs(gap)}`;
const aheadFirst = (a, b) => (b.corners - a.corners) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0);
/** whom to follow: `stay` while still on the road AND heard — else THE LEADER (the most corners) among those we hear, else anyone.
 *  FIX A — the review's S5: a phone gone silent mid-run (LOST — a closed tab, a dead phone) is never kept: its car would stand there */
export function follow(rows, stay = '') {
  let lead = null, any = null;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.me) continue;
    if (r.uid === stay && !r.over && !r.lost && !r.gone) return stay;
    if (!r.over && !r.lost && (!lead || aheadFirst(r, lead) < 0)) lead = r;
    if (!any || aheadFirst(r, any) < 0) any = r;
  }
  return lead ? lead.uid : stay && rows.some(r => r.uid === stay && !r.gone) ? stay : any ? any.uid : '';
}
/** a TAP = the next player: the ones still on the road AND heard, the most corners first (FIX A — S5: a LOST phone only when nobody live is left) */
export function nextFollow(rows, cur) {
  let list = rows.filter(r => !r.me && !r.over && !r.lost && !r.gone);
  if (!list.length) list = rows.filter(r => !r.me && !r.over && !r.gone);
  if (!list.length) list = rows.filter(r => !r.me);
  list.sort(aheadFirst);
  if (!list.length) return '';
  const i = list.findIndex(r => r.uid === cur);
  return list[(i + 1) % list.length].uid;
}
/** your place = 1 + the players with strictly more corners */
export function placeOf(rows, corners) { let p = 1; for (let i = 0; i < rows.length; i++) if (!rows[i].me && rows[i].corners > corners) p++; return p; }
