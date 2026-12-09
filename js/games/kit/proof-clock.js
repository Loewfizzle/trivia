// THE PROOF's CLOCK (P4A — ONE shared copy: FREEFALL F4A wrote it, SIDEWAYS P4A runs the same — docs/match-kit.md "THE PROOF TREE"). PURE.
// THE SPEED CHECK, BOTH WAYS + THE DROPPED SIGNAL + THE HOLDS' CLOCK: a node's chunk times (the SERVER's stamps) against the run's own
// clock — tick 0 at GO + START_LEAD_MS, each hold's segment from its stamp + RESUME_LEAD_MS. A game makes its own with its numbers:
//   makeClock({ MS, START_LEAD_MS, RESUME_LEAD_MS, CLOCK: { ahead, behind, grant, drop, catchUp, jitter }, HOLD_MAX_MS })
//     → clockProblem(go, times, holdTicks, stamps, endBurst) → null (on the clock) | { why, tick?, events?, seg? }
// (the full notes: docs/freefall.md "THE PROOF" — every rule here is FREEFALL's, moved VERBATIM; freefall/proof.js#clockProblem = this)
export function makeClock({ MS, START_LEAD_MS, RESUME_LEAD_MS, CLOCK, HOLD_MAX_MS }) {
  function clockProblem(go, times, holdTicks = [], stamps = [], endBurst = 0) {
    if (typeof go !== 'number' || !(go > 0)) return { why: 'go' };
    if (!Array.isArray(times)) return { why: 'chunks' };
    // the segments' clocks: base[s] = the server time segment s's first tick T[s] stands at
    const T = [0], base = [go + START_LEAD_MS];
    // (the server's time each hold's OWN chunk arrived at — the … proof.js#5
    let frozen = holdTicks.length, hi = 0, ci = 0;
    for (let s = 0; s < holdTicks.length; s++) {
      const paused = base[s] + (holdTicks[s] - T[s]) * MS;   // (the wall time the run was held at)
      while (ci < times.length && hi + (times[ci].hn || 0) <= s) { hi += times[ci].hn || 0; ci++; }
      // (THE PAUSE GAP: the hold's chunk arrived too late — no … proof.js#6
      if (ci < times.length && times[ci].at > paused + CLOCK.grant * MS) { frozen = s; break; }
      if (s >= stamps.length) break;
      if (stamps[s] < paused - CLOCK.ahead * MS) return { why: 'hold clock' };
      if (stamps[s] - paused > HOLD_MAX_MS) break;   // (FIX C — S5: too long a hold = no way back: cut at it)
      T.push(holdTicks[s]); base.push(stamps[s] + RESUME_LEAD_MS);
    }
    /** THE RUN's CLOCK at a server time: the tick the run stands at (frozen at a hold until its way back) */
    const runTick = at => {
      for (let s = base.length - 1; s >= 0; s--) {
        if (at < base[s] && s > 0) continue;
        const t = T[s] + Math.floor((at - base[s]) / MS);
        return s < frozen && t > holdTicks[s] ? holdTicks[s] : t;
      }
      return 0;
    };
    // (SIDEWAYS FIX A — the review's S9, both games: the END-BURST's cut by EVENT — a chunk that STRADDLES the silence's start (`from`) is cut at
    //  its first event past it (`k.ev` — the chunk's event ticks, proof.js#chunkTimes); a chunk without them keeps the old chunk-first-event cut)
    const cutIn = (k, from, events) => {
      if (k.t0 > from) return { tick: k.t0, events };
      if (!(k.t1 > from) || !Array.isArray(k.ev)) return null;
      for (let i = 0; i < k.ev.length; i++) if (k.ev[i] > from) return { tick: k.ev[i], events: events + i };
      return null;
    };
    let last = go, events = 0, drop = null, holds = 0;
    for (const k of times) {
      if (!(k.at >= last)) return { why: 'clock' };   // (a chunk's time never runs backwards, never before GO)
      const prev = last;
      last = k.at;
      // (THE PAUSE GAP: this chunk carries the hold that was NOT granted — the run counts up to the events before it)
      holds += k.hn || 0;
      if (holds > frozen) return { why: 'pause', tick: holdTicks[frozen], events: drop ? drop.events : events }; // proof#7
      // (events past a hold whose way back was never stamped: no clock — the run counts up to that hold)
      if (k.s1 >= base.length) return { why: 'hold', tick: holdTicks[base.length - 1], seg: base.length };
      // (AHEAD of its own segment's clock. In the run's FIRST … proof.js#8
      if (base[k.s1] + (k.t1 - T[k.s1]) * MS > k.at + CLOCK.ahead * MS) return k.s1 > 0 ? { why: 'hold', tick: holdTicks[k.s1 - 1], seg: k.s1 } : { why: 'ahead' };
      const now = runTick(k.at);
      if (k.t0 >= now - CLOCK.behind) drop = null;   // (on the clock — a drop before it is settled)
      else if (drop) { const lag = now - k.t0; if (k.at > drop.until || lag > drop.lag + CLOCK.jitter) return { why: 'behind', tick: drop.tick, events: drop.events }; drop.lag = lag; if (!drop.cut) drop.cut = cutIn(k, drop.from, events); }
      else {
        const silence = Math.min(k.at - prev, CLOCK.drop);
        if (k.t0 < runTick(k.at - silence) - CLOCK.behind) return { why: 'behind', tick: k.t0, events };
        // (FIX C — S4: `from` = the last tick a move could have been PLAYED before the silence (+ the usual 8 s behind); a move past it was
        //  played DURING the silence — the end-burst rule cuts there, never the honest tail a phone sends when it wakes)
        const from = runTick(k.at - silence) + CLOCK.behind;
        drop = { tick: k.t0, events, until: k.at + CLOCK.catchUp, lag: now - k.t0, silence, from, cut: cutIn(k, from, events) };
      }
      events += k.n;
    }
    // (FIX C — S4: the run ENDED inside a burst — a match takes it only after a short silence)
    if (drop && endBurst > 0 && drop.silence > endBurst && drop.cut) return { why: 'behind', tick: drop.cut.tick, events: drop.cut.events };
    return null;
  }
  return clockProblem;
}
