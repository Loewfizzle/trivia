// JAYWALK — THE TALL SCREEN (docs/jaywalk.md "THE TALL SCREEN"): a home-screen app laid out SHORT by iOS → the stage to the SCREEN's foot.
// The css gives the standalone stage 100lvh; this is the fallback. A VIEW: at the mount + a resize, never in a frame.
export const TALL = Object.freeze({ min: 8, part: 0.3 });

/** PURE: how far the stage stops short of the screen's foot → pt (0 = nothing to do) — an upright iPhone app under the status bar */
export function stageShort({ iphone, standalone, sw, sh, vw, bottom, st } = {}) {
  if (!iphone || !standalone || !(st > 0) || !(Math.abs(vw - sw) <= 1) || !(sh > sw)) return 0;
  const gap = Math.round(sh - bottom);
  return gap >= TALL.min && gap <= sh * TALL.part ? gap : 0;
}

/** `.jw-full` + `--jw-vh` on the stage while it stops short → its undo */
export function fillStage(root) {
  if (!root || typeof matchMedia !== 'function' || typeof screen === 'undefined') return () => {};
  const set = () => {
    if (!root.isConnected) return;
    root.classList.remove('jw-full');
    if (!navigator.standalone && !matchMedia('(display-mode: standalone)').matches) return;
    const st = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-t')) || 0;
    const gap = stageShort({ iphone: /iPhone/.test(navigator.userAgent), standalone: true, sw: screen.width, sh: screen.height, vw: innerWidth, bottom: root.getBoundingClientRect().bottom, st });
    if (gap) { root.style.setProperty('--jw-vh', `${screen.height}px`); root.classList.add('jw-full'); }
    root.dataset.short = String(gap);
  };
  set();
  const later = setTimeout(set, 600);
  addEventListener('resize', set); addEventListener('orientationchange', set);
  return () => { clearTimeout(later); removeEventListener('resize', set); removeEventListener('orientationchange', set); root.classList.remove('jw-full'); };
}
