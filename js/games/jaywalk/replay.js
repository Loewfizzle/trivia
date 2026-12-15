// JAYWALK — THE REPLAY (H1 — docs/jaywalk.md): replay({ seed, mode, log }) → the run's result, PURE — the SAME code the phone runs
// The long notes: docs/games/jaywalk-notes.md
import { rulesOf, DIRS, MIN_INPUT_GAP, MAX_INPUTS_PER_SEC, MAX_LOG, SEED_MAX, TICK_HZ, CLOCK } from './tuning.js';
import { createCourse } from './course.js';
import { createRun, step, isOver, resultOf, inputProblem } from './engine.js';

/** the hard stop of a replay past the log's last hop: an idle kid is always caught (the wall, the water, the edge) within seconds */
const IDLE_TICKS = 5 * 60 * TICK_HZ;

/** … */
export function replay({ seed, mode = 'solo', log = [], until = null, cv = 1 } = {}) {
  const run = createRun({ seed, mode, cv }), course = createCourse(seed, { cv });
  const n = log.length, stop = (n ? log[n - 1].t : 0) + IDLE_TICKS;
  let i = 0;
  while (!isOver(run) && run.t <= stop && (until == null || run.t < until)) {
    let d = '';
    if (i < n && log[i].t === run.t) { d = log[i].d; i++; }
    step(run, course, d);
  }
  return { ...resultOf(run), used: i };
}

/** THE HOP LOG's BOUNDS (PURE — the server refuses a log that breaks one; the phone's recorder never makes one): null = fine, else why */
export function logProblem(log, mode = 'solo', cv = 1) {
  const M = rulesOf(mode, cv);
  if (!M) return 'mode';
  if (!Array.isArray(log)) return 'log';
  if (log.length > logCap(mode, cv)) return 'too long';
  for (let i = 0; i < log.length; i++) {
    const h = log[i];
    if (!h || typeof h !== 'object') return 'entry';
    const why = inputProblem(log, i, h && h.t, h && h.d, mode, cv);
    if (why) return why;
  }
  return null;
}
/** the most hops a log may hold (logProblem's 'too long') */
export function logCap(mode = 'solo', cv = 1) {
  const M = rulesOf(mode, cv), E = M ? M.cap || M.ceil || 0 : 0;
  return E ? Math.min(MAX_LOG, Math.floor(E / MIN_INPUT_GAP)) : MAX_LOG;
}
/** THE LOCKDOWN (C3): more hops than `cap`? — counted from the hop letters (U D L R), never joined or unpacked */
export function hopsOver(c, cap) {
  if (!c || typeof c !== 'object') return false;
  let n = 0;
  for (const k in c) {
    const s = chunkStr(c[k]);
    if (s == null) continue;
    for (let i = 0; i < s.length; i++) { const x = s.charCodeAt(i); if ((x === 85 || x === 68 || x === 76 || x === 82) && ++n > cap) return true; }   // (U D L R)
  }
  return false;
}
export const seedProblem = seed => (typeof seed !== 'string' || !seed || seed.length > SEED_MAX ? 'seed' : null);

// ---- THE PACKED LOG (the proof node's chunks): a hop = its direction's CAPITAL + the ticks since the hop before it, base 36 — "U0R1cU9"
const UP = { u: 'U', l: 'L', r: 'R', d: 'D' }, DOWN = { U: 'u', L: 'l', R: 'r', D: 'd' };
/** hops [from …) → a string; `prev` = the tick of the hop before the first one (0 for the log's start) */
export function packLog(log, from = 0, prev = from > 0 ? log[from - 1].t : 0) {
  let s = '', p = prev;
  for (let i = from; i < log.length; i++) { s += UP[log[i].d] + (log[i].t - p).toString(36); p = log[i].t; }
  return s;
}
/** the chunks joined → the log, or null (a bad string); `t0` = the tick of the hop before the string's first (0 for the log's start) */
export function unpackLog(str, t0 = 0) {
  if (typeof str !== 'string') return null;
  const out = [];
  let t = t0, i = 0;
  while (i < str.length) {
    const d = DOWN[str[i++]];
    let j = i;
    while (j < str.length && !DOWN[str[j]]) j++;
    const num = str.slice(i, j);
    if (!d || !/^[0-9a-z]{1,6}$/.test(num)) return null;
    t += parseInt(num, 36);
    out.push({ t, d });
    i = j;
  }
  return out;
}
/** a chunk as the proof node holds it: H3 = { s: the packed hops, at: the SERVER's time it was written (the rules: === now) }; a bare … */
const chunkStr = v => (typeof v === 'string' ? v : v && typeof v === 'object' && typeof v.s === 'string' ? v.s : null);
const chunkKeys = c => Object.keys(c).map(Number).sort((a, b) => a - b);
/** the chunks of a proof node ({ 0: { s, at }, 1: … } or an array) → the hop log, or null (a hole, a bad chunk); none = an empty log */
export function logFromChunks(c) {
  if (c == null) return [];
  const keys = chunkKeys(c);
  let s = '';
  for (let i = 0; i < keys.length; i++) { const x = chunkStr(c[i]); if (keys[i] !== i || x == null) return null; s += x; }
  return unpackLog(s);
}
/** THE CHUNKS' OWN CLOCK (H3) → [{ at (the server's time), n (its hops), t0, t1 (its first + last hop's tick) }], or null (a hole, a bad … */
export function chunkTimes(c) {
  if (c == null) return [];
  const keys = chunkKeys(c), out = [];
  let t = 0;
  for (let i = 0; i < keys.length; i++) {
    const v = c[i], x = chunkStr(v), at = v && typeof v === 'object' ? v.at : null;
    if (keys[i] !== i || x == null || typeof at !== 'number' || !Number.isFinite(at)) return null;
    const hops = unpackLog(x, t);
    if (!hops) return null;
    out.push({ at, n: hops.length, t0: hops.length ? hops[0].t : t, t1: hops.length ? hops[hops.length - 1].t : t });
    if (hops.length) t = hops[hops.length - 1].t;
  }
  return out;
}
/** … */
// (THE ANTI-CHEAT PASS — FREEFALL FIX C's S4, A MATCH's END-BURST: `endBurst` ms — a run that ENDS inside a dropped-signal burst counts the
//  burst only when its silence was this short at most; else it is CUT at the first hop PLAYED during the silence (past its start + CLOCK.behind
//  — the honest tail a locked phone sends when it wakes is kept: FIX C's SHOULD 4). 0 = the old rule (a solo run, the daily))
export const END_BURST_MS = 20 * 1000;
export function clockProblem(go, times, { from = null, endBurst = 0 } = {}) {
  if (typeof go !== 'number' || !(go > 0)) return { why: 'go' };
  if (!Array.isArray(times)) return { why: 'chunks' };
  const tickOf = at => Math.floor((at - go) * TICK_HZ / 1000);
  let last = from == null ? go : from, hops = 0, drop = null;
  for (const k of times) {
    if (!(k.at >= last)) return { why: 'clock' };
    const prev = last;
    last = k.at;
    if (k.n) {
      const now = tickOf(k.at);
      if (k.t1 > now + CLOCK.ahead) return { why: 'ahead' };
      if (k.t0 >= now - CLOCK.behind) drop = null;
      // (inside a burst the queued chunks arrive together: each one's lag is SMALLER than the one before — a lag that GROWS, or a burst …
      else if (drop) { const lag = now - k.t0; if (k.at > drop.until || lag > drop.lag + CLOCK.jitter) return { why: 'behind', tick: drop.tick, hops: drop.hops }; drop.lag = lag; if (!drop.cut && k.t0 > drop.from) drop.cut = { tick: k.t0, hops }; }
      else {
        const silence = Math.min(k.at - prev, CLOCK.drop);
        if (k.t0 < tickOf(k.at - silence) - CLOCK.behind) return { why: 'behind', tick: k.t0, hops };
        const past = tickOf(k.at - silence) + CLOCK.behind;   // (the last tick a hop could have been PLAYED before the silence)
        drop = { tick: k.t0, hops, until: k.at + CLOCK.catchUp, lag: now - k.t0, silence, from: past, cut: k.t0 > past ? { tick: k.t0, hops } : null };
      }
    }
    hops += k.n;
  }
  if (drop && endBurst > 0 && drop.silence > endBurst && drop.cut) return { why: 'behind', tick: drop.cut.tick, hops: drop.cut.hops };
  return null;
}

/** … */
export function judgeRun({ seed, mode = 'solo', log, go = null, times = null, from = null, until = null, cv = 1, end = null } = {}) {
  if (cv !== 1 && cv !== 2 && cv !== 3) return { ok: false, why: 'version' };
  const bad = logProblem(log, mode, cv);
  if (bad) return { ok: false, why: bad };
  let cut = null;
  if (go != null || times != null) {
    const c = clockProblem(go, times, { from, endBurst: mode === 'match' ? END_BURST_MS : 0 });
    if (c && c.why !== 'behind') return { ok: false, why: c.why === 'ahead' ? 'ahead of the clock' : c.why === 'clock' ? 'the chunks\' clock' : c.why };
    if (c) cut = { why: 'behind', tick: c.tick };
    if (c) log = log.slice(0, c.hops);
  }
  const r = replay({ seed, mode, log, cv, until: cut ? (until == null ? cut.tick : Math.min(until, cut.tick)) : until });
  if (!cut && r.over && r.used < log.length) return { ok: false, why: 'past the end' };
  const { used, over, ...result } = r;
  if (cv >= 2 && !cut && over && end && typeof end.l === 'number' && typeof end.t === 'number' && (end.l !== result.lanes || end.t !== result.tick)) return { ok: false, why: 'old build' };
  // (THE PROOF PASS: + `hops` — the hops the replay PLAYED: "a GO alone is not a player" reads it, never a phone's claim)
  return cut ? { ok: true, result, over, cut, hops: used } : { ok: true, result, over, hops: used };
}
