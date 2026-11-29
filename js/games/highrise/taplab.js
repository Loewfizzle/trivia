// HIGH RISE's TEST PAGE — THE TAP METER + THE NO-FINGER BOT (THE TAP FRAME, Nov 28 — docs/highrise.md "THE TAP FRAME"). LAB ONLY: play.js loads
// it, never the cartridge. Ben's iPhone: 15–22 hitches a run, mostly named "tap" — a frame's GAP with a touch in it — on a page whose bare
// control (`?empty=1`) has none. `?fps=2` hands THE METER to the stage + the scene through the trace's own call sites (trace-ids.js: one
// `if (TR)` each; no meter = null = nothing runs) and the end card says, once, what a tap's frames are made of:
//   THE TOUCH RECORD  the gap a touch fell in: wait (the finger → our handler) · touch (our handler) · engine (the drop) · sound (asked)
//                     + browser (what the page's own code did not take of that gap, past one usual frame)
//   THE LANDING FRAME the frame after it: fx (the tower + the effects' spawn) · camera · boxes (the instance writes) · upload (every
//                     bufferSubData: ms + bytes — the GL calls themselves) · render · bloom · hud
//   +1 · +2 · +3      the landing's later jobs: call (the announcer) · later fx (a ring, the sparks) · num (the floor number) · tags
// ZERO GARBAGE: typed arrays made once. Safari's clock ticks in whole ms: one piece reads 0 or 1 — the AVERAGE over a run's taps is the number.
import { PH } from './trace-ids.js';
import { gaussBot } from './bot.js';
import { TICK_MS } from './tuning.js';

const NP = 15, HITCH_MS = 33, HITCH_X = 1.5, AFTER = 4, BOT_MS = 33000;
/** the pieces, as the readout names them (P = the piece's slot) */
export const PIECES = Object.freeze(['wait', 'touch', 'engine', 'sound', 'fx', 'camera', 'boxes', 'upload', 'render', 'bloom', 'call', 'num', 'tags', 'hud', 'browser']);
const K = PIECES.length, P = Object.fromEntries(PIECES.map((k, i) => [k, i]));

export function createTapMeter() {
  // L: 0 the lap's start · 1 the usual frame · 2 frames counted · 3 the frame's own work in the GL's uploads · 4 its bytes
  const acc = new Float64Array(NP), tch = new Float64Array(4), L = new Float64Array(5);
  const sum = new Float64Array(K), max = new Float64Array(K), cur = new Float64Array(K), base = new Float64Array(K);   // (cur: the tap being gathered · base: the plain frames' sums)
  const gaps = new Float64Array(AFTER + 1), gapN = new Int32Array(AFTER + 1), over = new Int32Array(AFTER + 1), X = new Float64Array(6);   // (X: 0 taps · 1 plain frames · 2 plain gap sum · 3 plain over · 4 bytes at a landing · 5 bytes in a plain frame)
  let touched = false, since = 99, gathering = false, ev = 0, glOn = false, hist = [];
  const put = (i, v) => { cur[i] += v; };
  function closeTap() {
    if (!gathering) return;
    gathering = false; X[0]++;
    for (let i = 0; i < K; i++) { sum[i] += cur[i]; if (cur[i] > max[i]) max[i] = cur[i]; }
    if (hist.length < 400) hist.push(Array.from(cur));   // (one small list a TAP — the lab's own; read by the pass's table)
  }
  function close(gap) {
    let work = 0;
    for (let i = 0; i < NP; i++) work += acc[i];
    const mine = work + tch[1] + tch[2] + tch[3], rest = Math.max(0, gap - mine - L[1]), hit = gap > HITCH_MS && gap > L[1] * HITCH_X;
    L[2]++;
    if (touched) { closeTap(); gathering = true; since = 0; cur.fill(0); for (let i = 0; i < 4; i++) cur[i] = tch[i]; put(P.browser, rest); }
    else if (since <= AFTER) since++;
    if (since <= AFTER) { gaps[since] += gap; gapN[since]++; if (hit) over[since]++; }
    if (since === 1) { put(P.fx, acc[PH.fx]); put(P.camera, acc[PH.cam]); put(P.boxes, acc[PH.view]); put(P.upload, acc[PH.upload]); put(P.render, acc[PH.render]); put(P.bloom, acc[PH.bloom]); put(P.hud, acc[PH.hud]); put(P.sound, acc[PH.audio]); X[4] += L[4]; }
    if (since >= 1 && since <= AFTER) { if (since > 1) { put(P.fx, acc[PH.fx]); } put(P.call, acc[PH.call]); put(P.num, acc[PH.num]); put(P.tags, acc[PH.tags]); }
    if (since === AFTER) closeTap();
    if (since > AFTER) {
      X[1]++; X[2] += gap; if (hit) X[3]++; X[5] += L[4];
      base[P.fx] += acc[PH.fx]; base[P.camera] += acc[PH.cam]; base[P.boxes] += acc[PH.view]; base[P.upload] += acc[PH.upload]; base[P.render] += acc[PH.render]; base[P.bloom] += acc[PH.bloom]; base[P.hud] += acc[PH.hud]; base[P.browser] += rest;
    }
  }
  const T = {
    get ev() { return ev; }, set ev(v) { ev = v; },
    begin(now, gap, floor, count) {
      if (count) close(gap);
      if (gap > 0 && gap < 100) L[1] += (gap - L[1]) * 0.05;
      acc.fill(0); tch.fill(0); touched = false; ev = 0; L[0] = now; L[3] = 0; L[4] = 0;
    },
    lap(p) { const t = performance.now(); acc[p] += t - L[0] - L[3]; acc[PH.upload] += L[3]; L[3] = 0; L[0] = t; },
    add(p, ms) { if (p === PH.input) tch[1] += ms; else if (p === PH.engine) tch[2] += ms; else if (p === PH.audio) tch[3] += ms; else acc[p] += ms; },
    /** a touch's drop: `wait` = the finger's own time → our handler (the browser's way to us) */
    tapAt(wait) { touched = true; tch[0] += wait; },
    /** the GL's buffer uploads, timed + counted (the calls themselves wrapped — this page's meter alone) */
    gl(g) {
      if (glOn || !g) return;
      glOn = true;
      for (const name of ['bufferSubData', 'bufferData']) {
        const f = g[name];
        g[name] = function (a, b, c, d, e) {
          const t = performance.now(), r = arguments.length >= 5 ? f.call(g, a, b, c, d, e) : arguments.length === 4 ? f.call(g, a, b, c, d) : f.call(g, a, b, c);
          L[3] += performance.now() - t;
          const src = name === 'bufferSubData' ? c : b;
          if (src && src.BYTES_PER_ELEMENT) L[4] += (arguments.length >= 5 && e ? e : src.length) * src.BYTES_PER_ELEMENT;
          return r;
        };
      }
    },
    setup() {},
    reset() { sum.fill(0); max.fill(0); base.fill(0); cur.fill(0); gaps.fill(0); gapN.fill(0); over.fill(0); X.fill(0); L[1] = 1000 / 60; L[2] = 0; since = 99; gathering = false; touched = false; hist = []; },
    frames: () => L[2],
    /** the end card's lines (built once, at the end) */
    lines() {
      closeTap();
      const n = X[0] || 1, f = v => (v >= 10 ? String(Math.round(v)) : v.toFixed(1));
      let w = 1;   // (never `wait`: the finger's way to us is no frame's work)
      for (let i = 2; i < K; i++) if (max[i] > max[w]) w = i;
      const g = k => (gapN[k] ? f(gaps[k] / gapN[k]) : '–');
      const out = [`TAP · worst piece ${PIECES[w].toUpperCase()} ${f(max[w])} ms · avg tap frame ${g(0)} ms`];
      out.push(`landing ${g(1)} · plain ${X[1] ? f(X[2] / X[1]) : '–'} · ${X[0]} taps`, `> 33: tap ${over[0]} · landing ${over[1]} · +1 ${over[2]} · +2 ${over[3]} · +3 ${over[4]} · else ${X[3]}`);
      const row = (a, b) => { let s = ''; for (let i = a; i < b; i++) s += `${s ? ' · ' : ''}${PIECES[i]} ${f(sum[i] / n)}`; return s; };
      out.push(row(0, P.camera), row(P.camera, P.bloom), row(P.bloom, P.hud), row(P.hud, K) + ` · ${f(X[4] / n / 1024)} KB up`);
      return out;
    },
    /** the pass's table: each piece's mean + worst over the taps, the same pieces in a plain frame, the gaps by the frames after a tap */
    worst() {
      closeTap();
      const n = X[0] || 1, pn = X[1] || 1, r3 = v => Math.round(v * 1000) / 1000, out = { taps: X[0], plainFrames: X[1], plainGap: r3(X[2] / pn), plainOver: X[3], kbTap: r3(X[4] / n / 1024), kbPlain: r3(X[5] / pn / 1024), piece: {}, gap: [], over: Array.from(over) };
      for (let i = 0; i < K; i++) { const v = hist.map(h => h[i]).sort((a, b) => a - b); out.piece[PIECES[i]] = { mean: r3(sum[i] / n), p95: r3(v.length ? v[Math.floor(v.length * 0.95)] : 0), max: r3(max[i]), plain: r3(base[i] / pn) }; }
      for (let k = 0; k <= AFTER; k++) out.gap.push(gapN[k] ? r3(gaps[k] / gapN[k]) : 0);
      return out;
    },
  };
  L[1] = 1000 / 60;
  return T;
}

/** `&bot=1` — THE CONTROL WITH NO FINGER: the run is started by a tap (the sound's unlock); from then on bot.js's near-perfect player drops every
 *  slab on its own timers — no pointer event, no touch event at all — for BOT_MS, then lets THE FUSE end it: the SAME counter, the same card.
 *  Bot smooth + finger hitchy = the browser's touch path; both hitchy = our own work. */
export function startBot(hook, sigmaMs = 12) {
  const bot = gaussBot({ sigmaMs, seed: 'tapframe' });
  const B = { drops: 0, stop: false };
  let from = 0, was = null;
  (function poll() {
    if (B.stop) return;
    const ph = hook.phase();
    if (ph !== 1) { from = 0; was = null; setTimeout(poll, 120); return; }
    if (!from) from = performance.now();
    const m = hook.soon();
    if (m === -9999 || performance.now() - from > BOT_MS) { setTimeout(poll, 60); return; }
    const R = hook.sliding(), key = R.s0;
    if (key === was || m > 260) { setTimeout(poll, 50); return; }
    was = key;
    // (bot.js: the tick it taps this slab at → how long from now)
    const off = (bot(R) - (R.s0 + R.S / 2)) * TICK_MS;
    setTimeout(() => { if (!B.stop && hook.phase() === 1) { B.drops++; hook.drop(); } setTimeout(poll, 120); }, Math.max(0, m + off));
  })();
  return B;
}
