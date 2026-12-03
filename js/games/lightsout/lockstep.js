// LIGHTS OUT — THE LOCKSTEP (P1, THE NETWORK SPIKE — docs/lightsout.md "THE NET"). PURE (no database, no clock, no DOM): the ONE piece of
// code that turns a match's INPUT LOG into the world — on every phone (net.js feeds it what the database holds), in every bot, in the
// tests and in THE SERVER's replay (replay.js → api/_lib/lightsout.js). Only inputs travel; everyone runs the same engine on them.
//
// THE LOG, a seat: SLOTS of 2 ticks, keyed by their first tick (0, 2, 4 …). A slot is filled by EXACTLY ONE of
//   · the seat's own CHUNK (4 hex characters = 2 input bytes, + an optional 5th: the seat it WAKES), or
//   · an IDLE MARKER (written by another seat after 3 s of silence — the rules allow one or the other at a key, never both).
// THE STALL RULE: tick T runs ONLY when every seat that is PLAYING has its slot for T — a missing slot is never guessed: step() answers
//   0 and names the seat (`stall`). Nothing here knows about time; the caller decides when to ask again.
// THE IDLE RULE: an idle marker at slot K = that seat is SET ASIDE from tick K on (its byte = AWAY_BYTE — P4, THE DROP-OUT RULE: the
//   engine stands its trooper still, protected, not counted), the same tick for everyone: whoever reads the log sees the marker where a
//   chunk would be. ONLY the lockstep hands the engine AWAY_BYTE: a chunk that carries 255 is read as STOP (nobody can ASK to be protected).
// THE WAKE RULE: an idle seat comes back ONLY through the log — a playing seat's chunk at tick T names it (the 5th character); it then
//   plays again from tick T + WAKE (its slot there: its chunk, or a new idle marker if it never came). The first ack in (tick, seat)
//   order counts; an ack for a seat that is not idle changes nothing. No clock is read: the same answer in every replay.
// THE HASH: every HASH_EVERY ticks the state's hash is kept (hashes[n] = after n × HASH_EVERY ticks) — net.js compares them across phones.
//
// ROLLBACK (P2, NET FEEL — docs/lightsout.md "ROLLBACK"): everything above is THE CONFIRMED WORLD (`S`) and stays exactly as it was — the
//   hashes, the hash log, idle / wake, the server's replay and THE BOARD read ONLY it. On top of it, a lockstep made with `rollback: W`
//   keeps a second state, THE PICTURE's world (`P`): predict(wall) runs it AHEAD of the confirmed tick to the clock on PREDICTED inputs —
//   a slot the database holds = its real byte · this phone's own seat = its real input (sampled, not acknowledged yet) · any other missing
//   slot = that seat's last known move going on. When a real byte turns out different from the guess, the snapshot before that tick is
//   restored and the ticks after it are run again, all inside the same call (a ring of W + 2 states made once: typed-array copies, no
//   garbage). NEVER more than W ticks ahead of the confirmed world: past that the picture waits like the confirmed world does (THE STALL).
//   The engine is untouched: P is stepped by the same stepInto on a copy. A lockstep made without `rollback` (the server's, the replay's)
//   has P === S and predict() does nothing.
import { createState, resetState, stepInto, hashOf, STOP_BYTE, AWAY_BYTE } from './engine.js';
import { CEILING_TICKS, HASH_EVERY, NET, MAX_TROOPERS, ALIEN } from './tuning.js';

/** a seat's mode */
export const PLAYING = 0, IDLE = 1, WAKING = 2;
/** a chunk as it travels: 4 hex characters (2 bytes) + the seat it wakes (0 … 3) or nothing — the rules' own pattern */
export const CHUNK_RE = /^[0-9a-f]{4}[0-3]?$/;
const HEX = '0123456789abcdef';
/** two bytes (+ a wake) → the chunk string */
export const packChunk = (a, b, wake = -1) => HEX[a >> 4] + HEX[a & 15] + HEX[b >> 4] + HEX[b & 15] + (wake >= 0 && wake < MAX_TROOPERS ? String(wake) : '');
// (the state's fields, read ONCE from a made state: a snapshot copies whatever the engine holds — a new array is never forgotten)
const PROTO = createState();
const NUMS = Object.keys(PROTO).filter(k => typeof PROTO[k] === 'number'), ARRS = Object.keys(PROTO).filter(k => ArrayBuffer.isView(PROTO[k]));
/** A SNAPSHOT: one state copied INTO another (typed-array copies — nothing is made) */
export function copyState(dst, src) {
  for (let i = 0; i < NUMS.length; i++) dst[NUMS[i]] = src[NUMS[i]];
  for (let i = 0; i < ARRS.length; i++) dst[ARRS[i]].set(src[ARRS[i]]);
  return dst;
}
/** a match's `meta.lab` (THE LAB's switches — the real database's rules refuse the field: only the lab's own in-page database holds one) → the engine's `lab`, or 0 */
export const labOfMeta = meta => (meta && Number.isInteger(meta.lab) && meta.lab > 0 && meta.lab < 512 ? meta.lab : 0);
/** a slot key as the database holds it → its tick, or −1 (not a whole even tick inside the ceiling) */
export function slotTick(key, ceiling = CEILING_TICKS) {
  const k = typeof key === 'number' ? key : /^(0|[1-9][0-9]{0,5})$/.test(String(key)) ? Number(key) : -1;
  return Number.isInteger(k) && k >= 0 && k < ceiling && !(k & 1) ? k : -1;
}

/**
 * createLockstep({ seats, seed, ceiling?, lab? }) → the match's world + its log (`lab` = THE LAB's switches, engine.js#labOf — 0 in every real run).
 *   addChunk(seat, key, s) → true when taken (a bad seat / key / string, or a slot already filled, is dropped)
 *   addIdle(seat, key)     → true when taken
 *   step()                 → 1 = the next tick ran · 0 = it can not (over, or STALLED on `stall` — the seat whose slot is missing)
 *   S, tick(), stall, mode[], wakeAt[], idleFrom[], hashes, has(seat, key), marked(seat, key), next(seat), hash()
 * ROLLBACK (`rollback` = THE MAX ROLLBACK WINDOW in ticks, 0 = none):
 *   P                      THE PICTURE's world (=== S without rollback) — what a view draws, what a thumb aims at; never hashed, never written to the log
 *   own(seat, bytes)       this phone's seat + its own sampled inputs (a Uint8Array by tick — net.js's `mine`)
 *   predict(wall, ownTo)   after step(): P runs to tick wall + 1 (at most `rollback` past S) — own bytes are known below `ownTo`.
 *                          → how many ticks of the picture a WRONG GUESS took back (0 = none)
 *   rb                     { n, ticks, deepest, depth[] } — rollbacks, ticks run again, the deepest, how many of each depth
 *   view / fix / ctx cty cax cay / taken()   a view sets `view`; after a rollback `fix` = 1 and the arrays hold (where each trooper /
 *                          alien WAS) − (where it IS now, at the same tick) in sub-units — the view eases by them and calls taken()
 *   drop()                 forget every predicted tick (the next predict() starts again from the confirmed world)
 */
export function createLockstep({ seats, seed, ceiling = CEILING_TICKS, rollback = 0, lab = 0 }) {
  const n = Math.max(1, Math.min(MAX_TROOPERS, seats | 0)), slots = (ceiling >> 1) + 1;
  const S = resetState(createState(), seed, n, lab);
  const bytes = [], got = [], ack = [], marks = [], nextSlot = new Int32Array(n);
  for (let s = 0; s < n; s++) { bytes.push(new Uint8Array(slots * 2)); got.push(new Uint8Array(slots)); ack.push(new Int8Array(slots).fill(-1)); marks.push(new Uint8Array(slots)); }
  const mode = new Uint8Array(n), wakeAt = new Int32Array(n).fill(-1), idleFrom = new Int32Array(n).fill(-1);
  const inp = new Uint8Array(MAX_TROOPERS).fill(STOP_BYTE);
  const hashes = new Uint32Array(Math.floor(ceiling / HASH_EVERY) + 2);
  hashes[0] = hashOf(S);
  // ---- ROLLBACK: the picture's world, the snapshot ring (the state BEFORE tick t at t % RING), the bytes each predicted tick ran on
  const W = Math.max(0, Math.min(NET.rollbackMax, rollback | 0)), RING = W + 2, MT = MAX_TROOPERS, NA = ALIEN.max;
  const P = W ? copyState(createState(), S) : S, snaps = [];
  for (let i = 0; i < (W ? RING : 0); i++) snaps.push(createState());
  const used = new Uint8Array(RING * MT), pin = new Uint8Array(MT).fill(STOP_BYTE), last = new Uint8Array(MT).fill(STOP_BYTE), pc = new Uint8Array(MT), pm = new Uint8Array(MT);
  const btx = new Int32Array(MT), bty = new Int32Array(MT), bax = new Int32Array(NA), bay = new Int32Array(NA), bsr = new Int32Array(NA);
  const ctx = new Int32Array(MT), cty = new Int32Array(MT), cax = new Int32Array(NA), cay = new Int32Array(NA);
  const rb = { n: 0, ticks: 0, deepest: 0, depth: new Uint32Array(W + 2) };
  let resync = true, wrong = -1, own = -1, ownBytes = null;
  /** the bytes tick t would run on, as far as anyone can know NOW → pin (walked forward from the confirmed tick: pm / pc carry on) */
  function guess(t) {
    const i = t >> 1, even = !(t & 1);
    for (let s = 0; s < n; s++) {
      const m = pm[s];
      if (m === IDLE || (m === WAKING && t < wakeAt[s])) { pin[s] = AWAY_BYTE; continue; }
      if (got[s][i]) { pin[s] = pc[s] = bytes[s][t]; pm[s] = PLAYING; continue; }       // in the database: the real byte
      if (even && marks[s][i]) { pm[s] = IDLE; pin[s] = AWAY_BYTE; continue; }           // an idle marker where the chunk would be
      if (s === own && t < L.ownTo) { pin[s] = pc[s] = ownBytes[t]; continue; }          // this phone's own input: sampled, not acknowledged yet
      const b = pc[s];
      pin[s] = b >= 255 ? STOP_BYTE : b - b % 15;                                        // THE GUESS: its last known move goes on (no new lock-on half — the lock the state holds stays)
    }
  }
  /** where every trooper + alien of the picture is, before a rollback moves them */
  function keep() {
    for (let i = 0; i < n; i++) { btx[i] = P.tx[i]; bty[i] = P.ty[i]; }
    for (let a = 0; a < NA; a++) { bax[a] = P.ax[a]; bay[a] = P.ay[a]; bsr[a] = P.aon[a] ? P.asr[a] : 0; }
  }
  /** THE CORRECTION: (where it was) − (where it is now, at the same tick) — added up until the view takes it */
  function fix() {
    if (!L.fix) { ctx.fill(0); cty.fill(0); cax.fill(0); cay.fill(0); }
    for (let i = 0; i < n; i++) { ctx[i] += btx[i] - P.tx[i]; cty[i] += bty[i] - P.ty[i]; }
    for (let a = 0; a < NA; a++) if (bsr[a] !== 0 && P.aon[a] && P.asr[a] === bsr[a]) { cax[a] += bax[a] - P.ax[a]; cay[a] += bay[a] - P.ay[a]; }
    L.fix = 1;
  }
  const L = {
    S, P, rollback: W, rb, view: false, fix: 0, ctx, cty, cax, cay, ownTo: 0,
    seats: n, ceiling, mode, wakeAt, idleFrom, hashes, stall: -1, wakes: 0,
    tick: () => S.tick,
    hash: () => hashOf(S),
    has: (seat, key) => { const k = slotTick(key, ceiling); return seat >= 0 && seat < n && k >= 0 && got[seat][k >> 1] === 1; },
    marked: (seat, key) => { const k = slotTick(key, ceiling); return seat >= 0 && seat < n && k >= 0 && marks[seat][k >> 1] === 1; },
    /** the first tick of a seat's log with no chunk yet (its chunks in a row from 0 — a rejoin writes on from here) */
    next: seat => { let i = nextSlot[seat]; while (i < slots && got[seat][i]) i++; nextSlot[seat] = i; return i * 2; },
    /** the last tick any of a seat's chunks covers, + 1 (0 = none) — where a phone that was marked idle and came back writes on from */
    top: seat => { for (let i = slots - 1; i >= 0; i--) if (got[seat][i]) return i * 2 + 2; return 0; },
    addChunk(seat, key, s) {
      const k = slotTick(key, ceiling);
      if (!(seat >= 0 && seat < n) || k < 0 || typeof s !== 'string' || !CHUNK_RE.test(s)) return false;
      const i = k >> 1;
      if (got[seat][i]) return false;
      const b0 = parseInt(s.slice(0, 2), 16), b1 = parseInt(s.slice(2, 4), 16);
      bytes[seat][k] = b0 === AWAY_BYTE ? STOP_BYTE : b0; bytes[seat][k + 1] = b1 === AWAY_BYTE ? STOP_BYTE : b1;   // (AWAY is the lockstep's own word, never a player's)
      ack[seat][i] = s.length > 4 ? s.charCodeAt(4) - 48 : -1;
      got[seat][i] = 1;
      return true;
    },
    addIdle(seat, key) {
      const k = slotTick(key, ceiling);
      if (!(seat >= 0 && seat < n) || k < 0) return false;
      marks[seat][k >> 1] = 1;
      return true;
    },
    /** a seat's byte at a tick as the log holds it (255 = no chunk there) — the lab's panel + the tests */
    byteAt: (seat, t) => (seat >= 0 && seat < n && t >= 0 && t < slots * 2 && got[seat][t >> 1] ? bytes[seat][t] : 255),
    step() {
      if (S.over) { L.stall = -1; return 0; }
      const T = S.tick, i = T >> 1, even = !(T & 1);
      for (let s = 0; s < n; s++) {
        const m = mode[s];
        if (m === IDLE || (m === WAKING && T < wakeAt[s])) { inp[s] = AWAY_BYTE; continue; }
        if (got[s][i]) { inp[s] = bytes[s][T]; if (m === WAKING) mode[s] = PLAYING; continue; }
        if (even && marks[s][i]) { mode[s] = IDLE; idleFrom[s] = T; wakeAt[s] = -1; inp[s] = AWAY_BYTE; continue; }
        L.stall = s;
        return 0;
      }
      if (W) {
        // (ROLLBACK: did the picture's world already run this tick on these very bytes? if not — or it never got here — it starts again from the confirmed world)
        if (T >= P.tick) resync = true;
        else if (wrong < 0) { const o = (T % RING) * MT; for (let s = 0; s < n; s++) if (used[o + s] !== inp[s]) { wrong = T; resync = true; break; } }
        for (let s = 0; s < n; s++) last[s] = inp[s];
      }
      // (THE WAKE RULE — a slot's first tick only: a PLAYING seat's chunk names an idle seat → it plays again WAKE ticks on)
      if (even) for (let s = 0; s < n; s++) {
        const c = mode[s] === PLAYING && got[s][i] ? ack[s][i] : -1;
        if (c >= 0 && c < n && mode[c] === IDLE) { mode[c] = WAKING; wakeAt[c] = T + NET.wakeTicks; L.wakes++; }
      }
      stepInto(S, inp);
      if (S.tick % HASH_EVERY === 0) hashes[S.tick / HASH_EVERY] = hashOf(S);
      L.stall = -1;
      return 1;
    },
    /** LAB ONLY (`?desync=1` — the alarm's proof): bends THIS copy of the world by one kill, so its next hash differs from everyone's */
    bend() { S.kills++; resync = true; },
    // ---- ROLLBACK
    own(seat, bytes) { own = seat; ownBytes = bytes; },
    taken() { L.fix = 0; },
    drop() { resync = true; },
    predict(wall, ownTo = 0) {
      if (!W) return 0;
      const C = S.tick, old = P.tick;
      let to = wall + 1;
      if (to > C + W) to = C + W;          // THE MAX ROLLBACK WINDOW: never further ahead of the confirmed world
      if (to > ceiling) to = ceiling;
      if (to < C || S.over) to = C;
      L.ownTo = own >= 0 && ownBytes ? ownTo : 0;
      for (let s = 0; s < n; s++) { pm[s] = mode[s]; pc[s] = last[s]; }
      let valid = old, back = 0, fixed = true, again = 0;
      if (resync || old < C) {
        // (a confirmed tick ran on other bytes than the picture's — or ran past it: the picture starts again from the confirmed world)
        if (wrong >= 0 && old > wrong) back = old - wrong;
        if (L.view && old >= C) { keep(); fixed = false; }
        copyState(P, S); valid = C; resync = false; wrong = -1;
        if (!fixed && old === C) { fix(); fixed = true; }   // (the picture was AT the confirmed tick: the correction is read off right here)
      }
      for (let t = C; t < to; t++) {
        guess(t);
        const o = (t % RING) * MT;
        if (t < valid) {
          let same = true;
          for (let s = 0; s < n; s++) if (used[o + s] !== pin[s]) { same = false; break; }
          if (same) continue;
          // A WRONG GUESS at tick t: back to the snapshot before it — everything after it runs again, in this call
          back = old - t;
          if (L.view) { keep(); fixed = false; }
          copyState(P, snaps[t % RING]); valid = t;
        }
        if (P.over) break;
        copyState(snaps[t % RING], P);
        for (let s = 0; s < n; s++) used[o + s] = pin[s];
        stepInto(P, pin);
        if (t < old) again++;
        if (!fixed && P.tick === old) { fix(); fixed = true; }
      }
      if (!fixed) fix();
      if (back > 0) { rb.n++; rb.ticks += again; if (back > rb.deepest) rb.deepest = back; rb.depth[back > W + 1 ? W + 1 : back]++; }
      return back;
    },
  };
  return L;
}

/** run a log to its end: as far as the slots reach (a stall = the log's end), the run's own end, or the ceiling → the lockstep */
export function runAll(L) { while (L.step()); return L; }
