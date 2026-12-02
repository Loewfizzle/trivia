// LIGHTS OUT — THE LOCKSTEP (P1, THE NETWORK SPIKE — docs/lightsout.md "THE NET"). PURE (no database, no clock, no DOM): the ONE piece of
// code that turns a match's INPUT LOG into the world — on every phone (net.js feeds it what the database holds), in every bot, in the
// tests and in THE SERVER's replay (replay.js → api/_lib/lightsout.js). Only inputs travel; everyone runs the same engine on them.
//
// THE LOG, a seat: SLOTS of 2 ticks, keyed by their first tick (0, 2, 4 …). A slot is filled by EXACTLY ONE of
//   · the seat's own CHUNK (4 hex characters = 2 input bytes, + an optional 5th: the seat it WAKES), or
//   · an IDLE MARKER (written by another seat after 3 s of silence — the rules allow one or the other at a key, never both).
// THE STALL RULE: tick T runs ONLY when every seat that is PLAYING has its slot for T — a missing slot is never guessed: step() answers
//   0 and names the seat (`stall`). Nothing here knows about time; the caller decides when to ask again.
// THE IDLE RULE: an idle marker at slot K = that seat is STOPPED from tick K on (its byte = STOP), the same tick for everyone: whoever
//   reads the log sees the marker where a chunk would be.
// THE WAKE RULE: an idle seat comes back ONLY through the log — a playing seat's chunk at tick T names it (the 5th character); it then
//   plays again from tick T + WAKE (its slot there: its chunk, or a new idle marker if it never came). The first ack in (tick, seat)
//   order counts; an ack for a seat that is not idle changes nothing. No clock is read: the same answer in every replay.
// THE HASH: every HASH_EVERY ticks the state's hash is kept (hashes[n] = after n × HASH_EVERY ticks) — net.js compares them across phones.
import { createState, resetState, stepInto, hashOf, STOP_BYTE } from './engine.js';
import { CEILING_TICKS, HASH_EVERY, NET, MAX_TROOPERS } from './tuning.js';

/** a seat's mode */
export const PLAYING = 0, IDLE = 1, WAKING = 2;
/** a chunk as it travels: 4 hex characters (2 bytes) + the seat it wakes (0 … 3) or nothing — the rules' own pattern */
export const CHUNK_RE = /^[0-9a-f]{4}[0-3]?$/;
const HEX = '0123456789abcdef';
/** two bytes (+ a wake) → the chunk string */
export const packChunk = (a, b, wake = -1) => HEX[a >> 4] + HEX[a & 15] + HEX[b >> 4] + HEX[b & 15] + (wake >= 0 && wake < MAX_TROOPERS ? String(wake) : '');
/** a slot key as the database holds it → its tick, or −1 (not a whole even tick inside the ceiling) */
export function slotTick(key, ceiling = CEILING_TICKS) {
  const k = typeof key === 'number' ? key : /^(0|[1-9][0-9]{0,5})$/.test(String(key)) ? Number(key) : -1;
  return Number.isInteger(k) && k >= 0 && k < ceiling && !(k & 1) ? k : -1;
}

/**
 * createLockstep({ seats, seed, ceiling? }) → the match's world + its log.
 *   addChunk(seat, key, s) → true when taken (a bad seat / key / string, or a slot already filled, is dropped)
 *   addIdle(seat, key)     → true when taken
 *   step()                 → 1 = the next tick ran · 0 = it can not (over, or STALLED on `stall` — the seat whose slot is missing)
 *   S, tick(), stall, mode[], wakeAt[], idleFrom[], hashes, has(seat, key), marked(seat, key), next(seat), hash()
 */
export function createLockstep({ seats, seed, ceiling = CEILING_TICKS }) {
  const n = Math.max(1, Math.min(MAX_TROOPERS, seats | 0)), slots = (ceiling >> 1) + 1;
  const S = resetState(createState(), seed, n);
  const bytes = [], got = [], ack = [], marks = [], nextSlot = new Int32Array(n);
  for (let s = 0; s < n; s++) { bytes.push(new Uint8Array(slots * 2)); got.push(new Uint8Array(slots)); ack.push(new Int8Array(slots).fill(-1)); marks.push(new Uint8Array(slots)); }
  const mode = new Uint8Array(n), wakeAt = new Int32Array(n).fill(-1), idleFrom = new Int32Array(n).fill(-1);
  const inp = new Uint8Array(MAX_TROOPERS).fill(STOP_BYTE);
  const hashes = new Uint32Array(Math.floor(ceiling / HASH_EVERY) + 2);
  hashes[0] = hashOf(S);
  const L = {
    S, seats: n, ceiling, mode, wakeAt, idleFrom, hashes, stall: -1, wakes: 0,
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
      bytes[seat][k] = parseInt(s.slice(0, 2), 16); bytes[seat][k + 1] = parseInt(s.slice(2, 4), 16);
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
        if (m === IDLE || (m === WAKING && T < wakeAt[s])) { inp[s] = STOP_BYTE; continue; }
        if (got[s][i]) { inp[s] = bytes[s][T]; if (m === WAKING) mode[s] = PLAYING; continue; }
        if (even && marks[s][i]) { mode[s] = IDLE; idleFrom[s] = T; wakeAt[s] = -1; inp[s] = STOP_BYTE; continue; }
        L.stall = s;
        return 0;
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
    bend() { S.kills++; },
  };
  return L;
}

/** run a log to its end: as far as the slots reach (a stall = the log's end), the run's own end, or the ceiling → the lockstep */
export function runAll(L) { while (L.step()); return L; }
