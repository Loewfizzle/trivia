// LIGHTS OUT P8 — THE CUES' RIG (tests/lightsout-cues.test.mjs): whole bot runs on the REAL engine, heard twice — by a phone that is never wrong
// (the engine straight through) and by one that plays with ROLLBACK on a bad line (tests/fixtures/lightsout-rollback.mjs's own line: every chunk
// late, now and then a spike). A `sink` that only writes down what it is asked for; 3 drawn frames a tick (60 a second).
import { createState, resetState, stepInto } from '../../js/games/lightsout/engine.js';
import { createLockstep, packChunk } from '../../js/games/lightsout/lockstep.js';
import { botInput, botMemory } from '../../js/games/lightsout/bot.js';
import { NET, TICK_MS } from '../../js/games/lightsout/tuning.js';
import { createCues } from '../../js/games/lightsout/cues.js';
import { mixOf } from './lightsout-seeds.mjs';

export const FRAMES = 3, FRAME_MS = TICK_MS / FRAMES;
/** the sink: every ask, in order: { id, k, pan, at, offset, t (the frame's clock, ms), tick } + the loops that are on */
export function ears() {
  const e = { asks: [], loops: new Map(), loopOn: [], stops: 0, t: 0, tick: 0,
    play(id, k, pan, at, offset) { e.asks.push({ id, k, pan, at, offset, t: e.t, tick: e.tick }); return true; },
    loop(id, slot, on, k) { const q = `${id}:${slot}`, was = e.loops.get(q) || false; if (on && !was) e.loopOn.push({ id, slot, t: e.t, tick: e.tick, k }); e.loops.set(q, !!on); },
    stop() { e.stops++; }, quiet() {}, of: id => e.asks.filter(a => a.id === id) };
  return e;
}
/** one state heard for a tick's worth of frames */
export function hear(C, e, S, me, sure) { for (let f = 0; f < FRAMES; f++) { e.t = S.tick * TICK_MS + f * FRAME_MS; e.tick = S.tick; C.frame(S, me, e.t, undefined, sure === undefined ? S.over > 0 : sure); } }

/** a bot run on one engine, heard by a phone that is never wrong → { S, C, e, log } ; `each(S)` after every tick */
export function plainRun({ seed = 1, n = 1, skill = 2, lab = 0, max = 1800, me = 0, impact = 0.6, setup = null, each = null } = {}) {
  const S = createState(), inp = new Uint8Array(4), mem = [0, 1, 2, 3].map(() => botMemory()), log = new Uint8Array(4 * (max + 2)), e = ears(), C = createCues(e, { impact });
  resetState(S, seed, n, lab);
  if (setup) setup(S);
  hear(C, e, S, me);
  while (!S.over && S.tick < max) {
    const t = S.tick;
    for (let i = 0; i < n; i++) { inp[i] = botInput(S, i, mem[i], skill); log[t * 4 + i] = inp[i]; }
    stepInto(S, inp);
    hear(C, e, S, me);
    if (each) each(S, C, e);
  }
  return { S, C, e, log, n };
}
const rnd = x => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; return x >>> 0; };
/** the same run heard through a rollback lockstep on a bad line → { n, ticks, rollbacks, deepest, plain: counts, late: counts } */
export function lateRun(seed, { spike = 12, window = NET.rollback, max = 1800 } = {}) {
  const { n, skill, lab } = mixOf(seed), delay = 1 + seed % 3, A = plainRun({ seed, n, skill, lab, max }), end = A.S.tick, slots = (end + 1) >> 1, log = A.log, own = new Uint8Array(max + 2);
  for (let i = 0; i < n; i++) log[end * 4 + i] = 240;
  const chunk = (s, k) => packChunk(log[k * 4 + s], log[(k + 1) * 4 + s]), L = createLockstep({ seats: n, seed, rollback: window, lab });
  for (let t = 0; t <= end + 1; t++) own[t] = log[t * 4];
  L.own(0, own);
  const due = []; let x = (seed * 2654435761) >>> 0 || 1;
  for (let s = 0; s < n; s++) {
    const d = new Int32Array(slots); let prev = -1e9;
    for (let i = 0; i < slots; i++) { x = rnd(x); let late = x % 4; x = rnd(x); if (x % 1000 < spike) { x = rnd(x); late = 4 + x % (window + 9); } const at = Math.max(prev, i * 2 + 1 - delay + late); d[i] = at; prev = at; }
    due.push(d);
  }
  const next = new Int32Array(n), e = ears(), C = createCues(e);
  hear(C, e, L.P, 0, false);
  let quiet = 0;
  for (let wall = -delay; quiet < 4 && wall < end + 400; wall++) {
    let fed = false;
    for (let s = 0; s < n; s++) while (next[s] < slots && due[s][next[s]] <= wall) { const k = next[s]++ * 2; L.addChunk(s, k, chunk(s, k)); fed = true; }
    if (wall < 0) continue;
    while (L.S.tick <= wall && L.step());
    L.predict(Math.min(wall, end - 1), Math.min(end, wall + delay + 1));
    hear(C, e, L.P, 0, L.S.over > 0);
    quiet = !fed && (L.S.over || L.S.tick >= end) ? quiet + 1 : 0;
  }
  return { n, ticks: end, rollbacks: L.rb.n, deepest: L.rb.deepest, plain: A.C.count(), late: C.count(), e };
}
