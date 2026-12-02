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
//   · THE INPUT DELAY: the input sampled at clock tick T plays at tick T + delay (default 4 = 200 ms; the lab sets 2 … 8).
//   · THE STALL: a tick runs only when EVERY playing seat's slot for it is IN THE DATABASE — a phone's own chunk counts only once the
//     server has acknowledged it (never guessed, never played ahead of the write). Until then the world waits; the view keeps drawing.
//     A STALL = the world a whole tick (50 ms) or more behind the clock; shorter = LATE (counted apart: nobody can see it).
//   · IDLE: a seat that blocks the world for 3 s is marked idle at the blocked slot — first writer wins, the same tick for everyone.
//   · A REFRESH / A LATE JOIN: the listeners hand over the whole log; the world is replayed from tick 0 at full speed, then runs live.
//     A phone that was marked idle meanwhile asks to be woken; it plays again from the tick the log names.
//   · DESYNC: every phone writes its hash every 10 ticks and compares everyone's with its own — a mismatch is an ALARM (`desync`), never silent.
//   · THE CLOCK is the server's (db.now()); the engine never sees it — only "which tick is due".
import { createLockstep, packChunk, IDLE, WAKING } from './lockstep.js';
import { rosterOf } from './replay.js';
import { STOP_BYTE } from './engine.js';
import { TICK_MS, HASH_EVERY, NET } from './tuning.js';

/** a match id (the lab: its room code, lower case) */
export const MATCH_RE = /^[a-z0-9]{3,16}$/;
export const loRoot = match => `lo/${match}`;
export const clampDelay = d => Math.max(NET.delayMin, Math.min(NET.delayMax, Math.floor(Number(d)) || NET.delay));

/** HOST: a new match — its seed (a uint32) + the input delay. Once; a taken id is refused by the rules. */
export const hostMatch = (db, match, uid, { seed, delay = NET.delay }) => db.set(`${loRoot(match)}/meta`, { host: uid, seed: seed >>> 0, at: db.TS, d: clampDelay(delay) });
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
 * pump() is called by the caller's own loop (a frame, a timer): it writes what is due, runs every tick that can run, and counts.
 */
export function createNet({ db, match, uid, input = () => STOP_BYTE, watch = false, onEvent = () => {}, perf = () => performance.now(), bendAt = -1 }) {
  const root = loRoot(match), offs = [];
  let state = 'boot', meta = null, roster = [], me = -1, T0 = 0, delay = NET.delay, L = null, mine = null;
  let prod = 0, blockedAt = -1, resendAt = 0, resending = false, lastHb = -1e9, lastWakeAsk = -1e9, lastIdleTry = -1e9, wakeFirst = true;
  let inEp = false, epTick = 0, epSeat = -1, liveOnce = false, liveSince = 0, overAt = 0, hashFrom = 1, rttFrom = 0, endSent = false, closed = false;
  const wakeSeen = [], wakeQ = [], lastRx = [], theirs = [], theirGot = [];
  const stats = {
    state, seats: 0, me: -1, delay, tick: 0, wall: 0, live: false,
    stalls: 0, lates: 0, longest: 0, stallMs: 0, bySeat: [0, 0, 0, 0], writes: 0, chunks: 0, refused: 0,
    hashOk: 0, hashBad: 0, desync: null, over2s: 0, idleMarks: 0, rtt: createHist(), ack: createHist(),
    /** the minutes this phone has been live (the stalls' denominator) */
    liveMs: () => (liveOnce ? (overAt || perf()) - liveSince : 0),
  };
  const say = (name, data) => { try { onEvent(name, data); } catch { /* a listener's own error never stops the net */ } };

  function rx(s, key, v) {
    if (!L.addChunk(s, key, v)) return;
    lastRx[s] = perf();
    const k = Number(key);
    if (k >= rttFrom) { const lat = db.now() - (T0 + (k + 1 - delay) * TICK_MS); if (lat > 2000) stats.over2s++; else stats.rtt.add(lat); }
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

  function send(list, now, done = null) {
    if (!list.length) { if (done) done(); return; }
    const hb = now - lastHb >= NET.hbMs, at = perf();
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
    const list = [];
    while (prod <= to) {
      mine[prod] = prod < wall ? STOP_BYTE : input(prod) & 255;   // (a tick the clock has passed — a refresh, a wake — is STOP: it is only there to fill the slot)
      if (prod & 1) list.push(prod - 1, packChunk(mine[prod - 1], mine[prod], takeWake()));
      prod++;
    }
    send(list, now);
  }
  function hashTick(n) {
    if (me >= 0 && n >= hashFrom) { stats.writes++; db.set(`${root}/h/${me}/${n}`, L.hashes[n]).then(null, () => {}); }
    for (let s = 0; s < roster.length; s++) if (s !== me && theirGot[s][n]) check(s, n);
  }
  function finish(now) {
    endSent = true; overAt = perf(); state = stats.state = 'over';
    if (me >= 0) { db.expect(`${root}/e/${me}`, 'lightsout end: already written (a rejoin)'); stats.writes++; db.set(`${root}/e/${me}`, { t: L.S.tick, h: L.hash(), w: L.S.wave }).then(null, () => {}); }
    say('over', { tick: L.S.tick, wave: L.S.wave, hash: L.hash(), cause: L.S.cause, at: now });
  }
  function advance(now, wall) {
    let steps = 0;
    while (L.S.tick <= wall && steps < NET.catchUp) {
      if (bendAt >= 0 && L.S.tick >= bendAt) { L.bend(); bendAt = -1; }
      if (!L.step()) break;
      steps++;
      if (L.S.tick % HASH_EVERY === 0) hashTick(L.S.tick / HASH_EVERY);
    }
    const behind = L.S.tick <= wall && !L.S.over;
    if (!liveOnce && !behind) { liveOnce = true; liveSince = perf(); say('live', { tick: L.S.tick }); }
    if (liveOnce) {
      if (behind && steps < NET.catchUp && !inEp) { inEp = true; epTick = L.S.tick; epSeat = L.stall; }
      if (inEp && !behind) {
        const dur = now - (T0 + epTick * TICK_MS);
        if (dur >= TICK_MS) { stats.stalls++; stats.stallMs += dur; if (dur > stats.longest) stats.longest = dur; if (epSeat >= 0) stats.bySeat[epSeat]++; } else stats.lates++;
        inEp = false;
      }
    }
    stats.tick = L.S.tick; stats.wall = wall; stats.live = !behind || wall - L.S.tick < NET.liveLag;
    if (L.S.over && !endSent) finish(now);
  }
  /** THE IDLE MARKER: the world has waited ≥ 3 s on one seat's slot and nothing of that seat arrived meanwhile → stamp its slot (first writer wins) */
  function watchIdle(now) {
    const s = L.stall;
    if (me < 0 || s < 0 || s === me || L.S.over || L.S.tick & 1) return;
    if (now - (T0 + L.S.tick * TICK_MS) < NET.idleMs || perf() - lastRx[s] < NET.idleMs || perf() - lastIdleTry < NET.idleRetryMs) return;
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
    L = createLockstep({ seats: roster.length, seed: meta.seed });
    mine = new Uint8Array(L.ceiling + 2).fill(STOP_BYTE);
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
    if (me >= 0) {
      const own = await db.get(`${root}/in/${me}`);   // (a refresh: this seat's own log back — its chunks count as acknowledged)
      if (closed) return;
      if (own && typeof own === 'object') for (const k in own) if (typeof own[k] === 'string') L.addChunk(me, k, own[k]);
      prod = L.top(me);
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
    info: () => ({ state, me, seats: roster.length, roster: roster.slice(), delay, T0, meta }),
    async start() {
      meta = await db.get(`${root}/meta`);
      if (closed) return;
      if (!meta || typeof meta !== 'object') { state = stats.state = 'gone'; say('gone', 'meta'); return; }
      delay = clampDelay(meta.d);
      state = stats.state = 'wait';
      offs.push(db.onValue(`${root}/seat`, v => { if (state === 'wait') say('seats', v || {}); }));
      offs.push(db.onValue(`${root}/t0`, v => { if (typeof v === 'number' && state === 'wait') begin(v); }));
    },
    pump() {
      if (state !== 'run' || closed) return;
      const now = db.now(), wall = Math.floor((now - T0) / TICK_MS);
      if (wall + delay < 0) return;
      produce(now, wall);
      if (wall < 0) return;
      advance(now, wall);
      if (state !== 'run') return;
      watchIdle(now);
      wakeAsk();
    },
    /** ms until tick 0 (the countdown), 0 once it runs */
    countdown: () => (state === 'run' || state === 'sync' ? Math.max(0, T0 - db.now()) : 0),
    close() { closed = true; for (const off of offs) { try { off(); } catch { /* already off */ } } offs.length = 0; },
  };
}
