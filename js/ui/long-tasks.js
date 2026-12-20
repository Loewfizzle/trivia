// THE BOOT CLEANUP (Dec 1 2026) — A STALL REPORT THAT NAMES ITS CAUSE: the last lazy imports (lazy-import.js), the last long tasks and the window's
// focus / blur, kept in small rings; the city's report prints them (screens/harbor/scene.js#reportText). PURE but for what `listen()` hooks up:
//   · Chromium: PerformanceObserver — 'long-animation-frame' (names the script + function), else 'longtask'
//   · Safari has neither: a timer's callback is timed there (its name, or the start of its source) — kept only when it ran ≥ LONG_MS
// CITY FIX PASS 1 (Dec 20) — WHAT RAN BETWEEN FRAMES (the owner's iPhone, Dec 17: "the page was BUSY (t2 · snow fresh)" twice, ~23 s after the open,
//   NO long frame — the busy stretch was BETWEEN frames, where Safari timed only its timers): every callback the page runs outside a frame is now
//   STAMPED when it ran ≥ RAN_MS — Safari: the timers, the intervals, the idle callbacks, EVERY event listener (taps, messages, media, sockets'
//   listeners — through EventTarget), the sockets' / ports' / workers' / requests' / images' on-handlers; Chromium: each script of a long
//   animation frame; both: the city's turn pieces (turns.js) + long frames. A stall's row lists what ran in the 3 s before its gap through its end,
//   each with its REAL ms (ranLines — the row's detail), and the ms nothing claimed ("unnamed": a promise chain, a module's evaluation, the
//   engine itself). Cheap when nothing stalls: two clock reads a callback, a stamp only past RAN_MS, the ring trimmed to its last RAN_KEEP_MS.
const LONG_MS = 60, KEEP = 12;
export const RAN_MS = 16, RAN_KEEP_MS = 8000, RAN_MAX = 80, RAN_BEFORE = 3000;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const tasks = [], imports = [], focus = [], ran = [];
const keep = (a, x) => { a.push(x); if (a.length > KEEP) a.shift(); return x; };
const clean = (s, n) => String(s || '?').replace(/\s+/g, ' ').slice(0, n);
/** a callback that ran outside a frame (or a frame's / a piece's own time): its kind, its name, when it began, how long — kept only past RAN_MS */
export function ranMark(k, name, at, ms, list = ran) {
  if (!(ms >= RAN_MS)) return;
  list.push({ k, name: clean(name, 60), at, ms });
  const cut = at - RAN_KEEP_MS;
  while (list.length > RAN_MAX || (list.length && list[0].at + list[0].ms < cut)) list.shift();
}
/** a long stretch of the page's thread: its name, when it began, how long */
export function longTask(name, at, ms) {
  if (ms >= RAN_MS) { const m = /^(frame|turn): (.*)$/.exec(String(name || '')); if (m) ranMark(m[1], m[2], at, ms); }
  if (ms >= LONG_MS) keep(tasks, { name: clean(name, 70), at, ms });
}
/** a lazy import begins → call the answer when it is in (or failed) */
export function lazyMark(tag) { const x = keep(imports, { name: String(tag || '?').slice(0, 60), at: now(), ms: -1 }); return () => { x.ms = now() - x.at; }; }
/** the window lost / got the focus (iOS stops a visible page's frames while it is blurred: Notification Center, Control Center, a banner pulled down) */
export function focusMark(kind, at = now()) { const l = focus[focus.length - 1]; if (!l || l.kind !== kind) keep(focus, { kind, at }); }
/** PURE: did a gap that began at `start` begin while the window was blurred? (a blur just after its last frame is the same moment — BLUR_SLACK) */
export const BLUR_SLACK = 400;
export function blurredAt(start, list = focus) {
  let k = ''; for (const e of list) if (e.at <= start + BLUR_SLACK && (e.kind === 'blur' || e.at <= start)) k = e.kind;
  return k === 'blur';
}
/** PURE: what ran around a gap — the stamps overlapping [from − RAN_BEFORE, to], by time (the `top` longest kept), and how much of the gap
 *  [from, to] they cover (overlaps merged) → { list, named, unnamed } (ms) */
export function ranAround(from, to, list = ran, top = 8) {
  const w0 = from - RAN_BEFORE;
  const hit = list.filter(x => x.at < to && x.at + x.ms > w0);
  const iv = hit.map(x => [Math.max(from, x.at), Math.min(to, x.at + x.ms)]).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  let named = 0, end = -Infinity;
  for (const [a, b] of iv) { const s = Math.max(a, end); if (b > s) { named += b - s; end = b; } }
  const keepIt = new Set([...hit].sort((a, b) => b.ms - a.ms).slice(0, top));
  return { list: hit.filter(x => keepIt.has(x)).sort((a, b) => a.at - b.at), named: Math.round(named), unnamed: Math.max(0, Math.round(to - from - named)) };
}
/** PURE: the stall row's detail — the gap, what ran (each `<s up> <kind> <name> <real ms>`), the unnamed ms → lines of ≤ `w` characters (≤ `max`) */
export function ranLines(from, to, list = ran, { max = 3, w = 220 } = {}) {
  const r = ranAround(from, to, list);
  const head = `gap ${Math.round(to - from)} ms from ${(from / 1000).toFixed(1)} s up · named ${r.named} ms · unnamed ${r.unnamed} ms`;
  const items = r.list.map(x => `${(x.at / 1000).toFixed(2)} s ${x.k} ${x.name} ${Math.round(x.ms)} ms`);
  const out = [head];
  let line = 'ran:';
  for (const it of items.length ? items : ['nothing ≥ 16 ms in the 3 s before the gap or in it']) {
    if (line.length + it.length + 3 > w && line !== 'ran:') { out.push(line); line = '…'; if (out.length >= max) break; }
    line += `${line === 'ran:' || line === '…' ? ' ' : ' · '}${it}`;
  }
  if (out.length < max) out.push(line);
  return out.slice(0, max);
}
/** PURE: the longest stamp INSIDE the gap — the row's own short name for it ('' = nothing named) */
export function ranTop(from, to, list = ran) {
  const t = list.filter(x => x.at < to && x.at + x.ms > from && x.k !== 'frame').sort((a, b) => b.ms - a.ms)[0];
  return t ? `${t.k} ${t.name}` : '';
}
const ago = (t, n) => `${((n - t) / 1000).toFixed(1)} s ago`;
/** the report's lines (n = the clock now; start = the gap's first moment, or null) */
export function causeLines(n = now(), start = null) {
  const has = typeof document !== 'undefined' && document.hasFocus ? document.hasFocus() : null;
  return [
    `focus: ${has == null ? '?' : has ? 'focused' : 'BLURRED'} now${start == null ? '' : ` · ${blurredAt(start) ? 'BLURRED' : 'focused'} as the gap began`}${focus.length ? ` · ${focus.slice(-6).map(e => `${e.kind} ${ago(e.at, n)}`).join(', ')}` : ' · no change since the load'}`,
    `lazy imports (last ${imports.length}): ${imports.map(e => `${e.name} ${ago(e.at, n)}${e.ms < 0 ? ' (STILL LOADING)' : ` ${Math.round(e.ms)} ms`}`).join(' · ') || 'none'}`,
    `long tasks (≥ ${LONG_MS} ms, last ${tasks.length}): ${tasks.map(e => `${e.name} ${ago(e.at, n)} ${Math.round(e.ms)} ms`).join(' · ') || 'none seen'}`,
    ...(start == null ? [`between frames (≥ ${RAN_MS} ms, last ${ran.length}): ${ran.slice(-10).map(e => `${e.k} ${e.name} ${ago(e.at, n)} ${Math.round(e.ms)} ms`).join(' · ') || 'none'}`]
      : ranLines(start, n, ran, { max: 4, w: 400 }).map(l => `between frames — ${l}`)),
  ];
}
export const causeState = () => ({ tasks: [...tasks], imports: [...imports], focus: [...focus], ran: [...ran] });
const fnName = fn => fn.name || String(fn).slice(0, 40);
/** wrap fn so its run is stamped (kind + a name made once) */
const timed = (k, name, fn) => function (...a) { const t = now(); try { return fn.apply(this, a); } finally { const d = now() - t; if (d >= RAN_MS) ranMark(k, name, t, d); } };
let on = false;
export function listen(win = typeof window !== 'undefined' ? window : null) {
  if (on || !win || !win.addEventListener) return;
  on = true;
  globalThis.__nsLazyMark = lazyMark;   // (a hub: lazy-import.js is on pages this file is not)
  win.addEventListener('blur', e => { if (!e || e.target === win) focusMark('blur'); });
  win.addEventListener('focus', e => { if (!e || e.target === win) focusMark('focus'); });
  const types = (win.PerformanceObserver && win.PerformanceObserver.supportedEntryTypes) || [];
  const type = types.includes('long-animation-frame') ? 'long-animation-frame' : types.includes('longtask') ? 'longtask' : '';
  if (type) {
    try {
      new win.PerformanceObserver(l => { for (const e of l.getEntries()) {
        const sc = e.scripts && e.scripts.length ? [...e.scripts] : [];
        const s = sc.length ? sc.sort((a, b) => b.duration - a.duration)[0] : null;
        const nameOf = x => `${x.invoker || x.invokerType || ''} ${x.sourceFunctionName || ''} ${String(x.sourceURL || '').split('/').pop().split('?')[0]}`;
        longTask(s ? nameOf(s) : type === 'longtask' ? 'a task' : 'a frame (no script)', e.startTime, e.duration);
        // (CITY FIX PASS 1: each script of the long frame stamped on its own, with its real ms — the stall row's "ran" names them)
        for (const x of sc) ranMark('script', nameOf(x), x.startTime, x.duration);
        if (!sc.length && type === 'longtask') ranMark('task', 'a task', e.startTime, e.duration);
      } }).observe({ type, buffered: true });
    } catch { /* polish */ }
    return;
  }
  // (Safari: the timers timed — where a chunk's late work runs; a callback under LONG_MS leaves no long task, one past RAN_MS a stamp)
  for (const k of ['setTimeout', 'setInterval']) {
    const real = win[k]; if (typeof real !== 'function') continue;
    win[k] = function (fn, ms, ...args) {
      if (typeof fn !== 'function') return real.call(win, fn, ms, ...args);
      const kind = k === 'setTimeout' ? 'timer' : 'interval';
      return real.call(win, (...a) => { const t = now(); try { return fn(...a); } finally { const d = now() - t; if (d >= RAN_MS) { const nm = `${ms || 0}: ${fnName(fn)}`; ranMark(kind, nm, t, d); if (d >= LONG_MS) longTask(`${kind} ${nm}`, t, d); } } }, ms, ...args);
    };
  }
  try { if (typeof win.requestIdleCallback === 'function') { const r = win.requestIdleCallback; win.requestIdleCallback = function (fn, o) { return typeof fn === 'function' ? r.call(win, timed('idle', fnName(fn), fn), o) : r.call(win, fn, o); }; } } catch { /* polish */ }
  // (CITY FIX PASS 1: EVERY function listener — taps, keys, messages, media, sockets — stamped past RAN_MS; one wrapper per (listener, type,
  //  capture) so removeEventListener still finds it; an object listener (handleEvent) passes through)
  try {
    const ET = win.EventTarget && win.EventTarget.prototype;
    if (ET && !ET.__nsRan) {
      const add = ET.addEventListener, rem = ET.removeEventListener, wraps = new WeakMap();
      const keyOf = (type, o) => `${type}|${typeof o === 'object' && o ? !!o.capture : !!o}`;
      ET.addEventListener = function (type, fn, o) {
        if (typeof fn !== 'function') return add.call(this, type, fn, o);
        let m = wraps.get(fn); if (!m) wraps.set(fn, m = new Map());
        const key = keyOf(type, o);
        let w = m.get(key);
        if (!w) { const nm = `${type} ${(this && this.constructor && this.constructor.name) || ''}: ${fnName(fn)}`; m.set(key, w = timed('event', nm, fn)); }
        return add.call(this, type, w, o);
      };
      ET.removeEventListener = function (type, fn, o) { const m = typeof fn === 'function' ? wraps.get(fn) : null; return rem.call(this, type, (m && m.get(keyOf(type, o))) || fn, o); };
      Object.defineProperty(ET, '__nsRan', { value: true });
    }
  } catch { /* polish */ }
  // (the on-handlers a library sets instead of a listener: Firebase's socket, a port, a worker, a request, a reader, an image / script)
  const props = [['WebSocket', ['onmessage', 'onopen', 'onclose', 'onerror']], ['MessagePort', ['onmessage']], ['Worker', ['onmessage']], ['BroadcastChannel', ['onmessage']],
    ['XMLHttpRequest', ['onload', 'onloadend', 'onreadystatechange', 'onerror']], ['FileReader', ['onload', 'onloadend']], ['HTMLElement', ['onload', 'onerror']]];
  for (const [cn, ps] of props) {
    const C = win[cn]; if (!C || !C.prototype) continue;
    for (const p of ps) {
      try {
        const d = Object.getOwnPropertyDescriptor(C.prototype, p); if (!d || !d.set || !d.configurable) continue;
        Object.defineProperty(C.prototype, p, { configurable: true, enumerable: d.enumerable, get: d.get, set(fn) { d.set.call(this, typeof fn === 'function' ? timed('on', `${cn}.${p}: ${fnName(fn)}`, fn) : fn); } });
      } catch { /* polish */ }
    }
  }
}
