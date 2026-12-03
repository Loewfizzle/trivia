// LIGHTS OUT — THE LOCKSTEP NET (P1, THE NETWORK SPIKE — docs/lightsout.md "THE NET"). Deterministic lockstep over the Realtime Database:
// ONLY INPUTS TRAVEL, no game server. Every phone feeds what the database holds into the same PURE lockstep (lockstep.js) and so runs
// the same world. This file is the transport: what is written, what is listened to, the clock, the counts. It imports NO database — the
// caller hands it a small `db` adapter (the lab's page: js/firebase.js's wrappers · a bot's worker: its own connection · the tests: an
// in-memory database with a latency), so the same code runs in all three.
//
// THE TREE  lo/{match}   (database.rules.json "lo" — every path below is validated there)
//   meta          { host, seed, at, d }      the host, once: the seed + THE INPUT DELAY (ticks)
//   n · seat/{uid} = '0' … '3'               a seat is taken with the counter, in ONE update (at most 4; none after the start)
//   t0                                        THE STAMP (the proof writer's pattern — core/proof.js#T0_KEY: the server's time, once, a
//                                             transaction never applied locally). Tick 0 = t0 + NET.leadMs. The seats are frozen by it.
//   in/{seat}/{tick}   = 'f0f0' (+ a seat)    a CHUNK: the bytes of 2 ticks, keyed by its first tick, written by that seat ONLY, once
//   hb/{seat}          = the server's time    the heartbeat, on a chunk's write once a second (the rules' proof of life)
//   idle/{seat}/{tick} = the server's time    THE IDLE MARKER: that seat is stopped from that slot — any OTHER seat, once, a transaction,
//                                             only after 3 s of that seat's silence, only where no chunk is (and no chunk lands there after)
//   wake/{seat}        = the server's time    an idle phone that is back asks to be woken (answered in a playing seat's chunk — lockstep.js)
//   h/{seat}/{n}       = the state hash after n × 10 ticks (that seat only, once)
//   e/{seat}           = { t, h, w }          that phone's own end (once): the tick, the hash, the wave
// (paths carry the SEAT, not the uid: every chunk's path travels to every listener — a 1-character seat instead of a 28-character uid
//  is ~30 % of the room's download. "Each player writes ONLY their own" is the rules' job: seat/{auth.uid} must be that seat.)
//
// THE RULES OF THE NET
//   · THE INPUT DELAY: the input sampled at clock tick T plays at tick T + delay (P1: 4 = 200 ms; P2, with rollback: 1 = 50 ms; the lab sets 1 … 8).
//   · THE STALL: a tick runs only when EVERY playing seat's slot for it is IN THE DATABASE — a phone's own chunk counts only once the
//     server has acknowledged it (never guessed, never played ahead of the write). Until then the world waits; the view keeps drawing.
//     A STALL = the world a whole tick (50 ms) or more behind the clock; shorter = LATE (counted apart: nobody can see it).
//   · IDLE: a seat that blocks the world for 3 s is marked idle at the blocked slot — first writer wins, the same tick for everyone.
//   · A REFRESH / A LATE JOIN: the listeners hand over the whole log; the world is replayed from tick 0 at full speed, then runs live.
//     A phone that was marked idle meanwhile asks to be woken; it plays again from the tick the log names.
//   · DESYNC: every phone writes its hash every 10 ticks and compares everyone's with its own — a mismatch is an ALARM (`desync`), never silent.
//   · THE CLOCK is the server's (db.now()); the engine never sees it — only "which tick is due".
// P2, NET FEEL (docs/lightsout.md "ROLLBACK" · "THE WAIT CLASSES"):
//   · ROLLBACK (`rollback` = the window in ticks, 0 = off): after the confirmed world has run as far as the database lets it, THE
//     PICTURE's world (L.P) is run ahead to the clock on predicted inputs (lockstep.js#predict). Nothing above changes: the own-ack gate,
//     the hashes, idle / wake and the end are the CONFIRMED world's (L.S) — a phone still never commits ahead of what the database holds.
//   · A FREEZE = the picture's world a whole tick or more behind the clock (a wait rollback could not cover: past the window). Without
//     rollback the picture IS the confirmed world and every such wait is a freeze — P1's STALL, the same counter (`stalls`).
//   · EVERY WAIT of the confirmed world (a due tick held a whole tick or more by one missing slot) is CLASSIFIED when it ends:
//     OWN ACK (this phone's own write was slow) · REMOTE (another seat's chunk was late) · THROTTLED (the seat's own timer drifted: its
//     pump came ≥ 100 ms after the one before, so it SAMPLED late — known for this phone, and for the seats that tell it: `noteLate`).
//     The seat named is the FIRST one missing (lockstep.js#stall). A wait of ≥ 250 ms is a HANG; `waitAll` counts the hangs where EVERY
//     playing seat's slot was still missing 250 ms in — nobody's seat in particular: this phone's line, or the database itself.
// P6 — SOLO NEVER WAITS ON THE NETWORK (docs/lightsout.md "SOLO RUNS ON THE PHONE"): a match with ONE seat has nobody to stay in step
//   with, so its own chunk counts THE MOMENT IT IS SAMPLED — the world never waits for the server's answer, never freezes, whatever the
//   line does. The log leaves BEHIND the run: once a second ONE write carries the chunks + the hashes + the heartbeat sampled since
//   (never waited on; a line that is cut queues them — they land when it is back). The end waits for the last write (`settled()`), THEN
//   the server replays the tree as for any run: a run still counts ONLY from the server's replay of the log the database holds.
//   A room of two or more is untouched: the own-ack gate stays for its CONFIRMED world.
import { createLockstep, packChunk, labOfMeta, PLAYING, IDLE, WAKING } from './lockstep.js';
import { rosterOf } from './replay.js';
import { STOP_BYTE } from './engine.js';
import { TICK_MS, HASH_EVERY, NET } from './tuning.js';

const xs32 = x => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; return x >>> 0; };

/** a match id (the lab: its room code, lower case) */
export const MATCH_RE = /^[a-z0-9]{3,16}$/;
export const loRoot = match => `lo/${match}`;
/** a phone's own input delay (1 … 8) · what `meta.d` can hold of it (the rules take 2 … 8) */
export const clampDelay = d => Math.max(NET.delayMin, Math.min(NET.delayMax, Math.floor(Number(d)) || NET.delay));
export const roomDelay = d => Math.max(NET.roomDelayMin, clampDelay(d));

/** HOST: a new match — its seed (a uint32) + the input delay. Once; a taken id is refused by the rules. */
export const hostMatch = (db, match, uid, { seed, delay = NET.delay, lab = 0 }) => db.set(`${loRoot(match)}/meta`, { host: uid, seed: seed >>> 0, at: db.TS, d: roomDelay(delay), ...(lab ? { lab } : {}) });
/** take a seat: the next free one, with the counter in ONE update (two phones at once: one is refused and reads again). → 0 … 3, −1 = full / started */
export async function takeSeat(db, match, uid) {
  const root = loRoot(match);
  for (let tries = 0; tries < 8; tries++) {
    const cur = await db.get(`${root}/seat/${uid}`);
    if (typeof cur === 'string') return Number(cur);
    if (typeof (await db.get(`${root}/t0`)) === 'number') return -1;
    const n = Number(await db.get(`${root}/n`)) || 0;
    if (n >= NET.maxSeats) return -1;
    db.expect(`${root}/seat`, 'lightsout seat: another phone took it first'); db.expect(`${root}/n`, 'lightsout seat: another phone took it first');
    try { await db.update(root, { [`seat/${uid}`]: String(n), n: n + 1 }); return n; } catch { /* another phone was first: read again */ }
  }
  return -1;
}
/** START: THE STAMP — whoever is first; a second one is refused (expected) */
export function startMatch(db, match) {
  const path = `${loRoot(match)}/t0`;
  db.expect(path, 'lightsout t0: the match is already stamped');
  return db.stamp(path).then(() => true, () => false);
}

/** a fixed histogram (5 ms buckets to 2 s — no list grows while a run is on) */
export function createHist(step = 5, buckets = 400) {
  const h = new Uint32Array(buckets + 1);
  let n = 0;
  return {
    add(v) { const i = v <= 0 ? 0 : Math.min(buckets, Math.floor(v / step)); h[i]++; n++; },
    count: () => n,
    /** the value under which `p` (0 … 1) of the samples fall (the bucket's top) */
    pct(p) { if (!n) return 0; let c = 0; const want = Math.ceil(n * p); for (let i = 0; i <= buckets; i++) { c += h[i]; if (c >= want) return (i + 1) * step; } return (buckets + 1) * step; },
    merge(o) { const b = o.raw(); for (let i = 0; i <= buckets; i++) h[i] += b[i]; n += o.count(); },
    raw: () => h,
    load(arr) { n = 0; for (let i = 0; i <= buckets; i++) { h[i] = arr[i] || 0; n += h[i]; } },
  };
}

/**
 * createNet({ db, match, uid, input, watch, onEvent, perf, bendAt }) → { start(), pump(), close(), stats, L (the lockstep, once started), info() }
 *   db        the adapter: get(path) · set(path, v) · update(path, patch) · stamp(path) (a transaction: empty → the server's time) ·
 *             onAdded(path, (key, v)) · onLast(path, (key, v)) (the newest child only) · onValue(path, v) — each → its off() ·
 *             now() (the server's clock, ms) · TS (the server-time value) · expect(path, label, ms?) (a refusal there is expected)
 *   input(t)  this phone's byte for tick t (asked once a tick, in order)
 *   watch     true = take no seat's part: read, run, compare — write nothing
 *   onEvent(name, data)   'seats' · 'start' · 'live' · 'idle' · 'desync' · 'over' · 'gone'
 *   perf()    a local stopwatch (ms) — measures only; never decides a tick
 *   bendAt    LAB ONLY (`?desync=1`): bend this phone's world at that tick → the alarm must fire
 *   rollback  THE MAX ROLLBACK WINDOW (ticks; 0 = plain lockstep, the picture = the confirmed world)
 *   ownDelay  THIS phone's own input delay (1 … 8; the lab's `?delay=`). 0 = the room's `meta.d` when its host set one above the rules'
 *             floor, else the tuning's (NET.delay). The log does not care which delay a seat samples at (its slot is its slot); the
 *             round trip's number assumes every seat uses the same one
 *   spike     LAB ONLY (`?spike=N`): N in 1,000 chunk writes HANG 150 … 600 ms (seeded by `spikeSeed`) — everything this phone sends
 *             queues behind a hang, in order (what a stalled socket does)
 *   + onEvent 'late' { seat, from, to, ms } = this phone's own timer drifted (THROTTLED) · noteLate(seat, from, to) = another seat said so
 * pump() is called by the caller's own loop (a frame, a timer): it writes what is due, runs every tick that can run, and counts.
 */
export function createNet({ db, match, uid, input = () => STOP_BYTE, watch = false, onEvent = () => {}, perf = () => performance.now(), bendAt = -1, rollback = NET.rollback, ownDelay = 0, spike = 0, spikeSeed = 1 }) {
  const root = loRoot(match), offs = [], RB = Math.max(0, Math.min(NET.rollbackMax, rollback | 0));
  let state = 'boot', meta = null, roster = [], me = -1, T0 = 0, delay = NET.delay, L = null, mine = null;
  let prod = 0, blockedAt = -1, resendAt = 0, resending = false, lastHb = -1e9, lastWakeAsk = -1e9, lastIdleTry = -1e9, wakeFirst = true;
  let inEp = false, epTick = 0, epSeat = -1, liveOnce = false, liveSince = 0, overAt = 0, hashFrom = 1, rttFrom = 0, endSent = false, closed = false;
  let wTick = -1, wSeat = -1, wFrom = 0, wAll = false, wAsked = false, ranAt = 0, lastPump = -1, spikeRng = (spikeSeed >>> 0) || 1, holdUntil = 0;
  // (SOLO — P6: what is sampled but not sent yet [path, value, path, value …] · the writes in flight · when the last one left · who waits for the end)
  let solo = false, soloAt = -1e9, soloFly = 0, soloBad = 0, soloRetryAt = 0;
  const soloQ = [], soloWait = [];
  const wakeSeen = [], wakeQ = [], lastRx = [], theirs = [], theirGot = [], heldQ = [];
  // (the ticks a seat SAMPLED late — its own timer drifted: the last 8 stretches a seat, [from, to])
  const lateRing = [0, 1, 2, 3].map(() => new Int32Array(16).fill(-9)), lateAt = new Uint8Array(4);
  const stats = {
    state, seats: 0, me: -1, delay, rollback: RB, tick: 0, ptick: 0, wall: 0, live: false, frozen: false,
    // THE PICTURE's world a whole tick or more behind the clock: with rollback = a FREEZE; without = every wait (P1's STALL) — one counter
    stalls: 0, lates: 0, longest: 0, stallMs: 0, bySeat: [0, 0, 0, 0],
    // every WAIT of the CONFIRMED world, by what held it (counted at a whole tick or more; shorter = waitShort)
    //  hangs = the ones ≥ 250 ms · waitAll = the hangs where EVERY playing seat's slot was still missing a quarter of a second in: not one
    //  seat's fault — this phone's line, or the database)
    waitOwn: 0, waitRemote: 0, waitThrottled: 0, waitShort: 0, waitMs: 0, waitLongest: 0, waitBySeat: [0, 0, 0, 0], waitAll: 0, hangs: 0,
    throttles: 0, throttleMs: 0, spikes: 0,
    // SOLO (P6): a one-seat run never waits — `pending` = the entries of its log the database has not acknowledged yet · `sends` = its writes
    solo: false, pending: 0, sends: 0,
    // ROLLBACK: the lockstep's own counts (rb = { n, ticks, deepest, depth[] } once the match runs) + what the re-runs cost here
    rb: null, resimMs: 0, resimMax: 0,
    writes: 0, chunks: 0, refused: 0,
    hashOk: 0, hashBad: 0, desync: null, over2s: 0, idleMarks: 0, rtt: createHist(), ack: createHist(), rttSeat: [createHist(), createHist(), createHist(), createHist()],
    /** the minutes this phone has been live (the stalls' denominator) */
    liveMs: () => (liveOnce ? (overAt || perf()) - liveSince : 0),
  };
  const say = (name, data) => { try { onEvent(name, data); } catch { /* a listener's own error never stops the net */ } };

  function rx(s, key, v) {
    if (!L.addChunk(s, key, v)) return;
    lastRx[s] = perf();
    const k = Number(key);
    if (k >= rttFrom) { const lat = db.now() - (T0 + (k + 1 - delay) * TICK_MS); if (lat > 2000) stats.over2s++; else { stats.rtt.add(lat); stats.rttSeat[s].add(lat); } }
  }
  function check(s, n) {
    if (theirs[s][n] === L.hashes[n]) { stats.hashOk++; return; }
    stats.hashBad++;
    if (stats.desync) return;
    stats.desync = { tick: n * HASH_EVERY, mine: L.hashes[n], theirs: theirs[s][n], seat: s };
    say('desync', stats.desync);
  }
  function theirHash(s, key, v) {
    const n = /^(0|[1-9][0-9]{0,4})$/.test(String(key)) ? Number(key) : -1;
    if (n < 0 || n >= theirs[s].length || typeof v !== 'number' || theirGot[s][n]) return;
    theirs[s][n] = v >>> 0; theirGot[s][n] = 1;
    if (n * HASH_EVERY <= L.S.tick) check(s, n);
  }

  function noteLate(s, from, to) {
    if (!(s >= 0 && s < 4)) return;
    const r = lateRing[s], i = lateAt[s];
    r[i] = from; r[i + 1] = to; lateAt[s] = (i + 2) & 15;
  }
  /** was seat s's chunk for that tick sampled late? (a chunk = 2 ticks: one either side counts) */
  function wasLate(s, tick) {
    const r = lateRing[s];
    for (let i = 0; i < 16; i += 2) if (tick >= r[i] - 1 && tick <= r[i + 1] + 1) return true;
    return false;
  }
  function send(list, now, done = null) {
    if (!list.length) { if (done) done(); return; }
    if (spike > 0) {
      // (LAB ONLY — `?spike=N`: a seeded hang; whatever is sent meanwhile queues behind it, in order)
      const at = perf();
      if (!heldQ.length && at >= holdUntil) {
        spikeRng = xs32(spikeRng);
        if (spikeRng % 1000 < spike) { spikeRng = xs32(spikeRng); holdUntil = at + NET.spikeMinMs + spikeRng % (NET.spikeMaxMs - NET.spikeMinMs + 1); stats.spikes++; }
      }
      if (heldQ.length || at < holdUntil) { heldQ.push(list, done, at); return; }
    }
    transmit(list, now, done, perf());
  }
  function flush(now) { while (heldQ.length) { const list = heldQ.shift(), done = heldQ.shift(), at = heldQ.shift(); transmit(list, now, done, at); } }
  function transmit(list, now, done, at) {
    const hb = now - lastHb >= NET.hbMs;
    let p;
    if (list.length === 2 && !hb) p = db.set(`${root}/in/${me}/${list[0]}`, list[1]);
    else {
      const patch = {};
      for (let i = 0; i < list.length; i += 2) patch[`in/${me}/${list[i]}`] = list[i + 1];
      if (hb) { patch[`hb/${me}`] = db.TS; lastHb = now; }
      p = db.update(root, patch);
    }
    stats.writes++; stats.chunks += list.length >> 1;
    p.then(() => {
      if (closed) return;
      for (let i = 0; i < list.length; i += 2) L.addChunk(me, list[i], list[i + 1]);
      if (list.length === 2) stats.ack.add(perf() - at);
      if (done) done();
    }, () => {
      if (closed) return;
      stats.refused++;
      if (blockedAt < 0 || list[0] < blockedAt) blockedAt = list[0];
      if (done) done(); else resendAt = perf() + NET.resendMs;
    });
  }
  // ---- SOLO NEVER WAITS ON THE NETWORK (P6): the log leaves behind the run
  const soloSettle = () => { if (!soloQ.length && !soloFly) while (soloWait.length) soloWait.shift()(); };
  /** one entry alone (after a write was refused three times whole): it lands, or it is already there (refused → dropped: the database's copy stays) */
  function soloOne(path, v) {
    soloFly++; stats.writes++;
    db.set(`${root}/${path}`, v).then(() => {}, () => { stats.refused++; }).then(() => { soloFly--; stats.pending--; soloSettle(); });
  }
  /** what was sampled since the last write goes out in ONE write (+ the heartbeat) — never waited on. `force` = the end: at once */
  function soloFlush(now, force) {
    if (closed || !soloQ.length || perf() < soloRetryAt) return;
    if (!force && now - soloAt < NET.soloMs) return;
    if (spike > 0) {
      // (LAB ONLY — `?spike=N`: a seeded hang holds the solo log back; the run itself never notices)
      const at = perf();
      if (at >= holdUntil) { spikeRng = xs32(spikeRng); if (spikeRng % 1000 < spike) { spikeRng = xs32(spikeRng); holdUntil = at + NET.spikeMinMs + spikeRng % (NET.spikeMaxMs - NET.spikeMinMs + 1); stats.spikes++; } }
      if (at < holdUntil && !force) return;
    }
    soloAt = now;
    while (soloQ.length) {
      const list = soloQ.splice(0, NET.soloBatch * 2);
      if (soloBad >= 3) { for (let i = 0; i < list.length; i += 2) soloOne(list[i], list[i + 1]); continue; }
      const patch = {}, at = perf();
      for (let i = 0; i < list.length; i += 2) patch[list[i]] = list[i + 1];
      patch[`hb/${me}`] = db.TS; lastHb = now;
      soloFly++; stats.writes++; stats.sends++;
      db.update(root, patch).then(() => {
        soloFly--; soloBad = 0; stats.pending -= list.length >> 1;
        if (!closed) stats.ack.add(perf() - at);
        soloSettle();
      }, () => {
        // (refused whole — the rules take a multi-path write all or nothing: it goes again, in order, a little later)
        soloFly--; soloBad++; stats.refused++;
        soloQ.unshift(...list); soloRetryAt = perf() + NET.soloRetryMs;
      });
    }
    if (soloBad >= 3) soloBad = 0;
  }
  /** a refused chunk: an idle marker took its slot (→ the log says so soon: nothing to do), or what is missing goes again */
  function resend(now) {
    let k = blockedAt;
    while (k + 1 < prod && L.has(me, k)) k += 2;
    if (k + 1 >= prod) { blockedAt = -1; return; }       // (everything written so far is in)
    blockedAt = k;
    if (L.marked(me, k) || resending || perf() < resendAt) return;
    const list = [];
    for (let j = k; j + 1 < prod; j += 2) if (!L.has(me, j)) list.push(j, packChunk(mine[j], mine[j + 1]));
    resending = true;
    send(list, now, () => { resending = false; resendAt = perf() + NET.resendMs; });
  }
  function takeWake() {
    while (wakeQ.length) { const c = wakeQ.shift(); if (c !== me && L.mode[c] === IDLE) return c; }
    return -1;
  }
  function produce(now, wall) {
    if (me < 0 || L.S.over) return;
    const m = L.mode[me];
    if (m === IDLE) return;                          // (this seat is stopped in the log: nothing it writes counts until it is woken)
    if (m === WAKING) { const from = Math.max(L.wakeAt[me], L.top(me)); if (prod < from) { prod = from; blockedAt = -1; } }
    if (blockedAt >= 0) { resend(now); if (blockedAt >= 0) return; }
    const to = Math.min(wall + delay, L.ceiling - 1);
    if (prod > to) return;
    if (solo) {
      // SOLO (P6): the chunk is in the log THE MOMENT IT IS SAMPLED — the world never waits for the server's answer; it leaves in the next solo write
      while (prod <= to) {
        mine[prod] = prod < wall ? STOP_BYTE : input(prod) & 255;
        if (prod & 1) { const c = packChunk(mine[prod - 1], mine[prod]); if (L.addChunk(me, prod - 1, c)) { soloQ.push(`in/${me}/${prod - 1}`, c); stats.pending++; stats.chunks++; } }
        prod++;
      }
      return;
    }
    const list = [];
    while (prod <= to) {
      mine[prod] = prod < wall ? STOP_BYTE : input(prod) & 255;   // (a tick the clock has passed — a refresh, a wake — is STOP: it is only there to fill the slot)
      if (prod & 1) list.push(prod - 1, packChunk(mine[prod - 1], mine[prod], takeWake()));
      prod++;
    }
    send(list, now);
  }
  function hashTick(n) {
    if (solo) { if (n >= hashFrom) { soloQ.push(`h/${me}/${n}`, L.hashes[n]); stats.pending++; } return; }   // (SOLO: the hash rides in the next solo write)
    if (me >= 0 && n >= hashFrom) { stats.writes++; db.set(`${root}/h/${me}/${n}`, L.hashes[n]).then(null, () => {}); }
    for (let s = 0; s < roster.length; s++) if (s !== me && theirGot[s][n]) check(s, n);
  }
  function finish(now) {
    endSent = true; overAt = perf(); state = stats.state = 'over';
    if (solo) {
      // SOLO (P6): the end rides behind the last of the log, in order — `settled()` says when the database holds all of it
      soloQ.push(`e/${me}`, { t: L.S.tick, h: L.hash(), w: L.S.wave }); stats.pending++;
      soloFlush(now, true);
      say('over', { tick: L.S.tick, wave: L.S.wave, hash: L.hash(), cause: L.S.cause, at: now });
      return;
    }
    if (me >= 0) { db.expect(`${root}/e/${me}`, 'lightsout end: already written (a rejoin)'); stats.writes++; db.set(`${root}/e/${me}`, { t: L.S.tick, h: L.hash(), w: L.S.wave }).then(null, () => {}); }
    say('over', { tick: L.S.tick, wave: L.S.wave, hash: L.hash(), cause: L.S.cause, at: now });
  }
  /** a WAIT of the confirmed world is over: counted + classified (a whole tick or more), else only noted as short */
  function endWait(now) {
    if (wTick < 0) return;
    const dur = now - wFrom, s = wSeat, t = wTick;
    wTick = -1;
    if (dur < TICK_MS) { stats.waitShort++; return; }
    if (wasLate(s, t)) stats.waitThrottled++; else if (s === me) stats.waitOwn++; else stats.waitRemote++;
    stats.waitMs += dur; stats.waitBySeat[s]++;
    if (wAll) stats.waitAll++;
    if (dur > stats.waitLongest) stats.waitLongest = dur;
    // (a HANG — rare: the lab keeps when it was, how long, on which seat, which class, and whether every seat was late at once)
    if (dur >= NET.hangMs) { stats.hangs++; say('hang', { seat: s, tick: t, ms: Math.round(dur), cls: wasLate(s, t) ? 'throttled' : s === me ? 'own' : 'remote', all: wAll }); }
  }
  function advance(now, wall) {
    let steps = 0;
    while (L.S.tick <= wall && steps < NET.catchUp) {
      if (bendAt >= 0 && L.S.tick >= bendAt) { L.bend(); bendAt = -1; }
      if (!L.step()) break;
      steps++;
      if (L.S.tick % HASH_EVERY === 0) hashTick(L.S.tick / HASH_EVERY);
    }
    if (steps) ranAt = now;
    // ROLLBACK: the picture's world runs ahead of the confirmed one to the clock, on predicted inputs (at most the window)
    if (RB) {
      const a = perf(), back = L.predict(wall, prod);
      if (back) { const ms = perf() - a; stats.resimMs += ms; if (ms > stats.resimMax) stats.resimMax = ms; }
    }
    const behindC = L.S.tick <= wall && !L.S.over, behind = L.P.tick <= wall && !L.S.over && !L.P.over;
    if (!liveOnce && !behind) { liveOnce = true; liveSince = perf(); say('live', { tick: L.S.tick }); }
    if (liveOnce) {
      // (a WAIT: the confirmed world held on one due tick by one missing slot)
      if (behindC && steps < NET.catchUp && L.stall >= 0) {
        if (wTick !== L.S.tick) { endWait(now); wTick = L.S.tick; wSeat = L.stall; wFrom = Math.max(T0 + wTick * TICK_MS, ranAt); wAll = false; wAsked = false; }
        else if (!wAsked && now - wFrom >= NET.hangMs) {
          // (a HANG, 250 ms in: is it ONE seat's slot that is still missing — or EVERY playing seat's at once? At a low delay every slot
          //  is missing when a tick falls due; a quarter of a second later only a hang's are)
          wAsked = true; wSeat = L.stall;
          let playing = 0, missing = 0;
          for (let s = 0; s < roster.length; s++) if (L.mode[s] === PLAYING) { playing++; if (!L.has(s, wTick & ~1)) missing++; }
          wAll = playing > 1 && missing === playing;
        }
      } else endWait(now);
      // (a FREEZE: the picture's world a whole tick or more behind the clock — without rollback, every wait)
      if (behind && steps < NET.catchUp && !inEp) { inEp = true; epTick = L.P.tick; epSeat = L.stall; }
      if (inEp && !behind) {
        const dur = now - (T0 + epTick * TICK_MS);
        if (dur >= TICK_MS) { stats.stalls++; stats.stallMs += dur; if (dur > stats.longest) stats.longest = dur; if (epSeat >= 0) stats.bySeat[epSeat]++; } else stats.lates++;
        inEp = false;
      }
    }
    stats.tick = L.S.tick; stats.ptick = L.P.tick; stats.wall = wall; stats.live = !behindC || wall - L.S.tick < NET.liveLag; stats.frozen = behind;
    if (L.S.over && !endSent) finish(now);
  }
  /** THE IDLE MARKER: the world has waited ≥ 3 s on one seat's slot and nothing of that seat arrived meanwhile → stamp its slot (first writer wins) */
  function watchIdle(now) {
    const s = L.stall;
    if (me < 0 || s < 0 || s === me || L.S.over || L.S.tick & 1) return;
    // (THE DROP-OUT RULE — P4: the room waits 8 s on a dead line, THEN sets the seat aside; the rules' own floor stays 3 s of silence)
    if (now - (T0 + L.S.tick * TICK_MS) < NET.giveUpMs || perf() - lastRx[s] < NET.giveUpMs || perf() - lastIdleTry < NET.idleRetryMs) return;
    lastIdleTry = perf();
    const path = `${root}/idle/${s}/${L.S.tick}`;
    db.expect(path, 'lightsout idle: another phone marked it first, or that seat wrote meanwhile');
    stats.writes++;
    db.stamp(path).then(() => { stats.idleMarks++; }, () => {});
  }
  /** this phone was marked idle and is back (caught up): ask to be woken */
  function wakeAsk() {
    if (me < 0 || L.S.over || L.mode[me] !== IDLE || !stats.live || perf() - lastWakeAsk < NET.wakeAskMs) return;
    lastWakeAsk = perf();
    stats.writes++;
    db.set(`${root}/wake/${me}`, db.TS).then(null, () => {});
  }

  async function begin(t0) {
    state = stats.state = 'sync';
    roster = rosterOf(await db.get(`${root}/seat`));   // (read AFTER the stamp: the seats are frozen by it)
    if (closed) return;
    if (!roster.length) { state = stats.state = 'gone'; say('gone', 'seats'); return; }
    me = watch ? -1 : roster.indexOf(uid);
    T0 = t0 + NET.leadMs;
    L = createLockstep({ seats: roster.length, seed: meta.seed, rollback: RB, lab: labOfMeta(meta) });
    mine = new Uint8Array(L.ceiling + 2).fill(STOP_BYTE);
    if (me >= 0) L.own(me, mine);
    stats.rb = L.rb;
    const wall0 = Math.floor((db.now() - T0) / TICK_MS);
    hashFrom = wall0 < 0 ? 1 : Math.floor(wall0 / HASH_EVERY) + 2; rttFrom = Math.max(0, wall0 + delay + 2);
    for (let s = 0; s < roster.length; s++) {
      theirs.push(new Uint32Array(L.hashes.length)); theirGot.push(new Uint8Array(L.hashes.length)); lastRx.push(perf()); wakeSeen.push(undefined);
      offs.push(db.onAdded(`${root}/idle/${s}`, key => { if (L.addIdle(s, key)) say('idle', { seat: s, tick: Number(key) }); }));
      if (s === me) continue;
      offs.push(db.onAdded(`${root}/in/${s}`, (key, v) => rx(s, key, v)));
      offs.push(db.onLast(`${root}/h/${s}`, (key, v) => theirHash(s, key, v)));
    }
    offs.push(db.onValue(`${root}/wake`, v => {
      for (let s = 0; s < roster.length; s++) {
        const at = v && v[s] != null ? v[s] : undefined;
        if (at === wakeSeen[s]) continue;
        wakeSeen[s] = at;
        if (!wakeFirst && at !== undefined && s !== me) wakeQ.push(s);   // (what was already asked when this phone joined is not answered again: an idle phone asks every 2 s)
      }
      wakeFirst = false;
    }));
    // SOLO NEVER WAITS ON THE NETWORK (P6): one seat, and it is this phone's
    solo = stats.solo = roster.length === 1 && me === 0;
    if (me >= 0) {
      const own = await db.get(`${root}/in/${me}`);   // (a refresh: this seat's own log back — its chunks count as acknowledged)
      if (closed) return;
      if (own && typeof own === 'object') for (const k in own) if (typeof own[k] === 'string') L.addChunk(me, k, own[k]);
      // (SOLO: from the FIRST slot the database does not hold — a write that never landed before the refresh leaves no hole behind it)
      prod = solo ? L.next(me) : L.top(me);
      // (expected for the whole match: a chunk refused because another seat marked this one idle at that slot · a hash / an end already there after a rejoin)
      db.expect(`${root}/in/${me}`, 'lightsout chunk: this seat was marked idle at that slot', NET.lifeMs); db.expect(`${root}/hb/${me}`, 'lightsout chunk: this seat was marked idle at that slot', NET.lifeMs);
      db.expect(`${root}/h/${me}`, 'lightsout hash: already written (a rejoin)', NET.lifeMs);
    }
    stats.seats = roster.length; stats.me = me; stats.delay = delay;
    state = stats.state = 'run';
    say('start', { seats: roster.length, me, t0, T0 });
  }

  return {
    stats,
    get L() { return L; },
    /** this phone's own input bytes by tick + the first tick not sampled yet (the view's INSTANT OWN TROOPER re-applies what is pending) */
    get mine() { return mine; },
    prod: () => prod,
    /** the clock as a tick with its fraction (the view's blend — never a rule's) */
    clock: () => (db.now() - T0) / TICK_MS,
    noteLate,
    info: () => ({ state, me, seats: roster.length, roster: roster.slice(), delay, T0, meta }),
    async start() {
      meta = await db.get(`${root}/meta`);
      if (closed) return;
      if (!meta || typeof meta !== 'object') { state = stats.state = 'gone'; say('gone', 'meta'); return; }
      // (THE INPUT DELAY is this phone's own: the lab's, else the room's when its host set one above the rules' floor, else the tuning's)
      delay = ownDelay > 0 ? clampDelay(ownDelay) : Number(meta.d) > NET.roomDelayMin ? clampDelay(meta.d) : NET.delay;
      state = stats.state = 'wait';
      offs.push(db.onValue(`${root}/seat`, v => { if (state === 'wait') say('seats', v || {}); }));
      offs.push(db.onValue(`${root}/t0`, v => { if (typeof v === 'number' && state === 'wait') begin(v); }));
    },
    /** SOLO (P6): resolves once the database holds the whole log this phone played (at once in a room: every tick there ran on acknowledged chunks) */
    settled: () => new Promise(res => { if (!solo || (!soloQ.length && !soloFly)) res(); else soloWait.push(res); }),
    pump() {
      // (SOLO: a run that is over still sends what is left of its log — a line that was cut, a refused write going again)
      if (solo && state === 'over' && !closed) { soloFlush(db.now(), true); return; }
      if (state !== 'run' || closed) return;
      const now = db.now(), wall = Math.floor((now - T0) / TICK_MS);
      if (heldQ.length && perf() >= holdUntil) flush(now);
      if (wall + delay < 0) return;
      const gap = lastPump < 0 ? 0 : now - lastPump, p0 = prod;
      lastPump = now;
      produce(now, wall);
      // (THROTTLED: this phone's own timer drifted — what it sampled just now was sampled late, whatever the line does)
      if (gap >= NET.throttleMs && me >= 0 && prod > p0 && wall >= 0) { stats.throttles++; stats.throttleMs += gap; noteLate(me, p0, prod - 1); say('late', { seat: me, from: p0, to: prod - 1, ms: gap }); }
      if (wall < 0) return;
      advance(now, wall);
      if (solo) soloFlush(now, false);
      if (state !== 'run') return;
      watchIdle(now);
      wakeAsk();
    },
    /** ms until tick 0 (the countdown), 0 once it runs */
    countdown: () => (state === 'run' || state === 'sync' ? Math.max(0, T0 - db.now()) : 0),
    close() { closed = true; for (const off of offs) { try { off(); } catch { /* already off */ } } offs.length = 0; },
  };
}
