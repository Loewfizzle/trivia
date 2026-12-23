// THE DAILY KIT — THE SHORT PAGE (COAST CLEAR — THREE FIXES, Dec 23 — docs/coastclear.md "THE SHORT PAGE"): an iPhone's home-screen app can be laid out one
// status bar SHORT of the screen; a daily's run (js/screens/daily.js — a fixed layer over everything, `inset: 0`) then stops there and the painting is cut in
// a hard line. A daily that switches this on (one line in its view's mount, before its first fit) fills the screen while it is mounted — JAYWALK's method
// (THE TALL SCREEN): 100lvh in a home-screen app, then, where that is short too, the SCREEN's own height. Only the run's own layer is touched: the city,
// #stage and every other screen stay as they are. A browser tab: nothing at all. Measured at the mount, ~600 ms later, at a resize / a turn / a return —
// never in a frame; the view's own ResizeObserver does the rest.
//   const off = fillScreen(root)   root = the view's own element inside the run · off() = everything as it was
export const TALL = Object.freeze({ min: 8, part: 0.3, again: 600 });

/** PURE: how far a layer stops short of the screen's foot → pt (0 = nothing to do) — an upright iPhone's app whose page runs under the status bar */
export function shortPage({ iphone, standalone, sw, sh, vw, bottom, st } = {}) {
  if (!iphone || !standalone || !(st > 0) || !(Math.abs(vw - sw) <= 1) || !(sh > sw)) return 0;
  const gap = Math.round(sh - bottom);
  return gap >= TALL.min && gap <= sh * TALL.part ? gap : 0;
}
const inApp = () => { try { return !!navigator.standalone || matchMedia('(display-mode: standalone)').matches; } catch { return false; } };

export function fillScreen(root) {
  const el = root && root.closest ? root.closest('.dy-overlay') : null;
  if (!el || typeof screen === 'undefined' || !inApp()) return () => {};
  let t = 0;
  const css = (k, v) => el.style.setProperty(k, v);
  const set = () => {
    if (!el.isConnected) return;
    css('bottom', 'auto'); css('height', '100vh'); css('height', '100lvh');   // (a browser without lvh keeps the line before)
    const st = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-t')) || 0;
    const gap = shortPage({ iphone: /iPhone/.test(navigator.userAgent), standalone: true, sw: screen.width, sh: screen.height, vw: innerWidth, bottom: el.getBoundingClientRect().bottom, st });
    if (gap) css('height', `${screen.height}px`);
  };
  const look = () => { set(); clearTimeout(t); t = setTimeout(set, TALL.again); };   // (iOS settles a page's height a moment after it comes back)
  const back = () => { if (document.visibilityState !== 'hidden') look(); };
  look();
  addEventListener('resize', look); addEventListener('orientationchange', look); addEventListener('pageshow', back); document.addEventListener('visibilitychange', back);
  return () => {
    clearTimeout(t);
    removeEventListener('resize', look); removeEventListener('orientationchange', look); removeEventListener('pageshow', back); document.removeEventListener('visibilitychange', back);
    el.style.removeProperty('height'); el.style.removeProperty('bottom');
  };
}
