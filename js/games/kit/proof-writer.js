// THE PROOF WRITER (THE PROOF PASS, Nov 20 — docs/match-kit.md "THE PROOF WRITER"): what a run WRITES to its proof node — the log in
// The long notes: docs/games/jaywalk-notes.md

export const STALL_MS = 1500, STALL_FLUSH_MS = 1000, LATE_TRIES = 3, END_TRIES = 5, GIVE_UP_MS = 90_000;
export const RETRY_MS = Object.freeze([400, 800, 1600, 3000]);

/**
 * createProofWriter({ count, pack, entriesOf, chunkMax, chunks, flushMs, left, onLate, onDead, io, pipe })
 *   count()          the moves logged so far (taps / hops)
 *   pack(a, b)       the chunk string of the moves [a, b)
 *   entriesOf(c)     a node's `c` as the SERVER holds it → how many moves it holds, −1 = broken (a hole, a bad chunk)
 *   chunkMax, chunks the rules' bounds: a chunk's length, the number of chunks
 *   flushMs()        new moves go up this often (a match: at once; a solo run: once a second)
 *   left()           this phone's mirror says the match moved on (the host's word — never a reason to drop a move by itself)
 *   gone()           THE FREEFALL CITY PASS — this phone has LEFT the room (its own leave; never a kick — THE RUN HOLD): nothing more is sent
 *                    (a queued chunk after the room would only be refused — THE LATE PROOF CHUNK); the moves are given up ('dropped')
 *   onLate(why)      'seen' = about to write although left() (the view makes the refusal EXPECTED) · 'dropped' = the moves were given up
 *   onDead(why)      the log can not be completed any more ('hole' — a chunk is missing behind a later one; 'refused' — GIVE_UP_MS of refusals)
 *   io               { now(), timer(fn, ms), chunk(i, s) → Promise, end(payload) → Promise, read() → Promise<the node's `c`> }
 * → { reset({ sent, next, verify }), flush(force), end(payload), close(), state(), owes(), settled() }
 */
export function createProofWriter({ count, pack, entriesOf, chunkMax, chunks, flushMs, left = () => false, gone = () => false, onLate = () => {}, onDead = () => {}, io, pipe = false }) {
  let sent = 0, acked = 0, next = 0, lastSend = -1e9, flights = [], rewind = null, verify = false, reading = false, retryAt = 0, tries = 0, lateTries = 0, failSince = 0;
  let dead = '', closed = false, endPayload = null, endState = 0, endTries = 0, armed = false, urgent = false, gen = 0;   // (endState: 0 none · 1 waiting · 2 in flight · 3 there · 4 given up)

  function arm(ms) {
    if (armed || closed) return;
    armed = true;
    const g = gen;
    io.timer(() => { armed = false; if (g === gen && !closed) flush(false); }, Math.max(0, ms));
  }
  /** work is left and nothing may call back by itself (the run's own frame loop is over once the run is — and a DEAD LINE answers
   *  nothing): look again shortly. Never a timer while nothing is owed. */
  function later() {
    if (closed || reading) return;
    if (rewind || verify) { if (!flights.length) arm(retryAt - io.now()); return; }
    if (!((!dead && sent < count() && next < chunks) || endState === 1)) return;
    arm(flights.length ? STALL_FLUSH_MS : Math.min(250, flushMs()));
  }
  function die(why) { dead = why; flights = []; rewind = null; verify = false; onDead(why); wake(); }
  function giveUpLate() { dead = 'late'; sent = acked = count(); flights = []; rewind = null; verify = false; if (endState === 1) endState = 4; onLate('dropped'); wake(); }
  // THE BOOT HANG PASS — Group 0 (the owner's /admin: RULES REFUSED on a JAYWALK daily chunk): the SERVER may be told a run stopped (a FINISH,
  // a hold) only once nothing this writer sent is still in the air — a FINISH that beat the last chunk on the socket closed the node first
  // and its `e` refused the chunk (`!e`): the try scored without its tail. settled() → resolves then (never a timer: a frozen socket answers
  // when it comes back; a dead writer / a closed one / a new run has nothing more to wait for)
  let waiters = [];
  const busy = () => !closed && !dead && (flights.length > 0 || reading || !!rewind || verify || endState === 1 || endState === 2);
  function wake() { if (!waiters.length || busy()) return; const w = waiters; waiters = []; for (const f of w) f(); }

  function settle(f, ok) {
    if (f.g !== gen) return;
    f.ok = ok;
    if (pipe) { const i = flights.indexOf(f); if (i >= 0) flights.splice(i, 1); if (ok && f.to > acked) acked = f.to; wake(); return; }
    if (!ok && (!rewind || f.i < rewind.i)) rewind = f;
    while (flights.length && flights[0].ok !== null) { const h = flights.shift(); if (h.ok && !rewind) { acked = h.to; tries = 0; lateTries = 0; failSince = 0; } }
    if (flights.length) return;
    wake();
    if (rewind) {
      // (a refused chunk: the match really over? — the mirror says so AND the rules keep refusing; else it goes again, read back first)
      const now = io.now();
      if (left() && ++lateTries > LATE_TRIES) { giveUpLate(); return; }
      if (!failSince) failSince = now;
      if (now - failSince > GIVE_UP_MS) { die('refused'); return; }
      verify = true; retryAt = now + RETRY_MS[Math.min(tries++, RETRY_MS.length - 1)];
      later();
      return;
    }
    flush(false);
  }
  /** what is REALLY there (the server's `c`) → go on from it; unreadable → go on from the first refused chunk */
  function resync() {
    reading = true;
    const g = gen;
    const blind = () => { if (g !== gen || closed) return; reading = false; verify = false; if (rewind) { next = rewind.i; sent = acked = rewind.from; rewind = null; } urgent = true; flush(false); };
    Promise.resolve().then(() => io.read()).then(c => {
      if (g !== gen || closed) return;
      const e = entriesOf(c);
      if (e < 0) { reading = false; die('hole'); flush(false); return; }
      reading = false; verify = false; rewind = null;
      next = c ? Object.keys(c).length : 0; sent = acked = Math.min(count(), e);
      urgent = true; flush(false);
    }, blind);
  }
  function pumpEnd(stalled) {
    if (endState !== 1 || closed || reading || rewind || verify) return;
    if (!dead && sent < count() && next < chunks) return;        // (moves still to hand over)
    if (flights.length && !stalled && !pipe) return;             // (… or to be acknowledged: `e` never lands before the last chunk)
    endState = 2;
    const g = gen, late = left();
    if (late) onLate('seen');
    Promise.resolve().then(() => io.end(endPayload)).then(() => { if (g === gen) { endState = 3; wake(); } }, () => {
      if (g !== gen) return;
      // (a refused end: once the mirror says the match moved on it is not tried again — it was a signal for a host's step that has run)
      if (late || ++endTries >= END_TRIES) { endState = 4; wake(); return; }
      endState = 1; retryAt = io.now() + RETRY_MS[Math.min(endTries, RETRY_MS.length - 1)];
      arm(retryAt - io.now());
    });
  }
  /** `force` = these moves should leave NOW (the run's end, the page hidden) — at once, or the moment the chunk in the air is answered.
   *  `force === 'now'` (FREEFALL F4B — THE PAUSE GAP: a hold is granted only if its chunk ARRIVES in time, and a phone being locked may
   *  not live to see the chunk in the air answered) = at once even BEHIND a chunk in the air: one socket, in order — a refusal among
   *  them is found by settle()'s rewind as ever */
  function flush(force) {
    if (closed) return;
    if (!dead && gone()) { giveUpLate(); return; }
    const now = io.now(), atOnce = force === 'now';
    if (force) urgent = true;
    if (reading) return;
    if (rewind || verify) { if (now >= retryAt && !flights.length) resync(); else later(); return; }
    const stalled = flights.length > 0 && now - flights[0].at >= STALL_MS;
    if (!dead && sent < count() && next < chunks) {
      const wait = atOnce ? false : flights.length && !pipe ? (!stalled || now - lastSend < STALL_FLUSH_MS) : (!urgent && now - lastSend < flushMs());
      if (!wait) {
        lastSend = now; urgent = false;
        if (left()) onLate('seen');
        const n = count();
        while (sent < n && next < chunks) {
          let k = n - sent, s = pack(sent, sent + k);
          while (s.length > chunkMax && k > 1) { k = Math.ceil(k / 2); s = pack(sent, sent + k); }
          const f = { i: next, from: sent, to: sent + k, at: now, ok: null, g: gen };
          flights.push(f); next++; sent += k;
          Promise.resolve().then(() => io.chunk(f.i, s)).then(() => settle(f, true), () => settle(f, false));
        }
      }
    }
    pumpEnd(stalled);
    later();
  }

  return {
    /** a run begins / a rejoin takes the node's log back: `sent` moves in `next` chunks are there; `verify` = read the chunks fresh before the first write */
    reset({ sent: s = 0, next: n = 0, verify: v = false } = {}) {
      gen++; sent = acked = s; next = n; verify = !!v; flights = []; rewind = null; reading = false; retryAt = 0; tries = 0; lateTries = 0; failSince = 0;
      dead = ''; endPayload = null; endState = 0; endTries = 0; lastSend = -1e9; armed = false; urgent = false;
      wake();
    },
    flush,
    /** the run is over: `e` goes up behind the last chunk (once) */
    end(payload) { if (endState !== 0 || closed) return; endPayload = payload; endState = 1; flush(true); },
    /** the view is going away: what is logged leaves now (in order, behind anything still unanswered) — nothing is tried again */
    close() {
      if (closed) return;
      if (!dead && !rewind && !verify && !reading && !gone()) {
        const now = io.now(), n = count();
        if (sent < n && left()) onLate('seen');
        while (sent < n && next < chunks) {
          let k = n - sent, s = pack(sent, sent + k);
          while (s.length > chunkMax && k > 1) { k = Math.ceil(k / 2); s = pack(sent, sent + k); }
          const f = { i: next, from: sent, to: sent + k, at: now, ok: null, g: gen };
          flights.push(f); next++; sent += k;
          Promise.resolve().then(() => io.chunk(f.i, s)).then(null, () => {});
        }
        if (endState === 1) { endState = 2; Promise.resolve().then(() => io.end(endPayload)).then(null, () => {}); }
      }
      closed = true; gen++;
      wake();
    },
    state: () => ({ sent, acked, chunks: next, flights: flights.length, dead, end: endState, verify: verify || !!rewind }),
    /** THE CONSOLE FIX: the run's end is asked for and NOT acknowledged yet (waiting behind a chunk, or in the air) — a held phone stays on
     *  its run until it is (no object made: read from a frame) */
    owes: () => !closed && !dead && (endState === 1 || endState === 2),
    /** THE BOOT HANG PASS: → a Promise that resolves once nothing sent is in the air and an end asked for is answered (see wake()) */
    settled: () => (busy() ? new Promise(r => waiters.push(r)) : Promise.resolve()),
  };
}

/** THE FREEFALL CITY PASS: `gone` for a room run — codeOf() = the run's room; true once this phone LEFT it or is leaving (room.js's hub
 *  `__nsRoomLeft` — never a kick: THE RUN HOLD keeps a kicked phone's run writing). Read from the hub (THE STALE-MODULE RULE) */
export const roomLeftOf = codeOf => () => { const c = codeOf(), f = globalThis.__nsRoomLeft; return !!c && typeof f === 'function' && !!f(c); };

/**
 * JAYWALK LAST MILE — THE GO GUARD (a SOLO run's GO: view.js#askGo): the GO goes up behind THE STAMP and the start hold — and ONLY while the
 * run still waits for it (`waiting()`: the view not gone, the same match, still on the start line). A player who left, or a run that went
 * UNPROVEN while the stamp / the hold were in the air, writes NO stray GO. `rearm()` = the caller's no-answer timer started over (the wait
 * counts from the GO's own write, never from the tap). → the GO read back, or null (nothing written). PURE.
 */
export function goBehind({ stamp, gate, waiting, rearm, write, read }) {
  return Promise.all([stamp(), gate()]).then(() => { if (!waiting()) return null; rearm(); return Promise.resolve(write()).then(read); });
}
