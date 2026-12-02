// THE BOOT CLEANUP (Dec 1 2026) — A STALL REPORT THAT NAMES ITS CAUSE: the last lazy imports (lazy-import.js), the last long tasks and the window's
// focus / blur, kept in small rings; the city's report prints them (screens/harbor/scene.js#reportText). PURE but for what `listen()` hooks up:
//   · Chromium: PerformanceObserver — 'long-animation-frame' (names the script + function), else 'longtask'
//   · Safari has neither: a timer's callback is timed there (its name, or the start of its source) — kept only when it ran ≥ LONG_MS
const LONG_MS = 60, KEEP = 12;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const tasks = [], imports = [], focus = [];
const keep = (a, x) => { a.push(x); if (a.length > KEEP) a.shift(); return x; };
/** a long stretch of the page's thread: its name, when it began, how long */
export function longTask(name, at, ms) { if (ms >= LONG_MS) keep(tasks, { name: String(name || '?').replace(/\s+/g, ' ').slice(0, 70), at, ms }); }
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
const ago = (t, n) => `${((n - t) / 1000).toFixed(1)} s ago`;
/** the report's lines (n = the clock now; start = the gap's first moment, or null) */
export function causeLines(n = now(), start = null) {
  const has = typeof document !== 'undefined' && document.hasFocus ? document.hasFocus() : null;
  return [
    `focus: ${has == null ? '?' : has ? 'focused' : 'BLURRED'} now${start == null ? '' : ` · ${blurredAt(start) ? 'BLURRED' : 'focused'} as the gap began`}${focus.length ? ` · ${focus.slice(-6).map(e => `${e.kind} ${ago(e.at, n)}`).join(', ')}` : ' · no change since the load'}`,
    `lazy imports (last ${imports.length}): ${imports.map(e => `${e.name} ${ago(e.at, n)}${e.ms < 0 ? ' (STILL LOADING)' : ` ${Math.round(e.ms)} ms`}`).join(' · ') || 'none'}`,
    `long tasks (≥ ${LONG_MS} ms, last ${tasks.length}): ${tasks.map(e => `${e.name} ${ago(e.at, n)} ${Math.round(e.ms)} ms`).join(' · ') || 'none seen'}`,
  ];
}
export const causeState = () => ({ tasks: [...tasks], imports: [...imports], focus: [...focus] });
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
        const s = e.scripts && e.scripts.length ? [...e.scripts].sort((a, b) => b.duration - a.duration)[0] : null;
        longTask(s ? `${s.invoker || s.invokerType || ''} ${s.sourceFunctionName || ''} ${String(s.sourceURL || '').split('/').pop().split('?')[0]}` : type === 'longtask' ? 'a task' : 'a frame (no script)', e.startTime, e.duration);
      } }).observe({ type, buffered: true });
    } catch { /* polish */ }
    return;
  }
  // (Safari: the timers timed — where a chunk's late work runs; a callback under LONG_MS leaves no trace)
  for (const k of ['setTimeout', 'setInterval']) {
    const real = win[k]; if (typeof real !== 'function') continue;
    win[k] = function (fn, ms, ...args) {
      if (typeof fn !== 'function') return real.call(win, fn, ms, ...args);
      return real.call(win, (...a) => { const t = now(); try { return fn(...a); } finally { const d = now() - t; if (d >= LONG_MS) longTask(`${k === 'setTimeout' ? 'timer' : 'interval'} ${ms || 0}: ${fn.name || String(fn).slice(0, 60)}`, t, d); } }, ms, ...args);
    };
  }
}
