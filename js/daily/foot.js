// THE DAILY KIT — NOTHING CUT OFF (the owner, Dec 24 — docs/coastclear.md "THE SHORT PAGE"): a painted daily is laid out only in the height the phone
// really shows. On an iPhone's home-screen app the page can end one status bar short of the screen (812 of 874): what is drawn below that line is NOT
// seen — Dec 23's fix made the run taller than the page and cut THE PASSWORD's bottom keys in half. So: the run's layer keeps `inset: 0`, and where the
// window (innerHeight, or the visual viewport) is SMALLER than the layer, the game gets the smaller one. Never screen.height, never 100lvh.
//   const F = keepFoot(root)      root = the view's own element inside the run (.dy-overlay › .dy-stage) — called before its first fit
//   F.paint(colour)               the strip's colour (a try, not a promise): <html> + <body> + the layer behind the game = the picture's own foot
//   F.off()                       everything as it was
// Measured at the mount, 600 ms later, at a resize / a turn / a return — never in a frame; the view's own ResizeObserver does the rest.
// THE PHONE'S OWN NUMBERS: a home-screen app on an upright iPhone whose page is ≥ 8 pt short sends ONE quiet report a session (/admin's phone reports,
// kind 'shortpage' — sizes and times only, nothing about the player).
import { FOOT_COLOURS, FOOT_FROM, FOOT_STEP, FOOT_H } from './foot-colours.js';

export const FOOT = Object.freeze({ again: 600, short: 8, seen: 'ns:shortpage' });

/** PURE: the height the game is laid out in → pt, or 0 = the layer as it is (nothing smaller; a rounding is not a strip) */
export function seenHeight({ layer, inner, visual } = {}) {
  const h = Math.min(...[inner, visual].filter(v => Number.isFinite(v) && v > 0), Infinity);
  return h < layer - 1 ? h : 0;
}
/** PURE: a picture's colour where the screen cuts it (`y` = the row of the 932-pt composition at the foot of the game) */
export function footColour(game, pic, y = FOOT_H) {
  const row = ((FOOT_COLOURS[game] || {})[pic] || '').split(' ');
  if (!row[0]) return '';
  return row[Math.max(0, Math.min(row.length - 1, Math.round((Math.min(FOOT_H, y) - FOOT_FROM) / FOOT_STEP)))];
}
/** PURE: a colour under a see-through veil [r, g, b, alpha] (an end card's own dimming) */
export const veiled = (c, [r, g, b, a]) => (/^#[0-9a-f]{6}$/.test(c) ? `#${[r, g, b].map((v, i) => Math.round(parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16) * (1 - a) + v * a).toString(16).padStart(2, '0')).join('')}` : c);
/** PURE: how far an upright iPhone's home-screen page stops short of the screen → pt (0 = not one, or not short) */
export function shortBy({ iphone, standalone, sw, sh, vw, inner } = {}) {
  if (!iphone || !standalone || !(sh > sw) || !(Math.abs(vw - sw) <= 1)) return 0;
  const gap = Math.round(sh - inner);
  return gap >= FOOT.short ? gap : 0;
}
/** PURE: the report's text — a line for each time it was measured */
export function reportText({ gap, ios, version, build, reads = [], life = {} } = {}) {
  const one = r => `at ${r.s} s: innerHeight ${r.inner} · visual ${r.visual} + ${r.top} · screen ${r.screen} · dvh ${r.dvh} svh ${r.svh} lvh ${r.lvh} vh ${r.vh} · safe ${r.safe} · layer ${r.layer} · game ${r.game}`;
  return [`SHORT PAGE by ${gap} pt · iOS ${ios || '?'}${version ? ` (Version ${version})` : ''} · build ${build || '?'}`, ...reads.map(one),
    `back from the background: ${life.back ? `${life.back} ×, last ${life.backAgo} s ago` : 'no'} · a keyboard shown: ${life.keyboard ? `${life.keyboard} ×` : 'no'}`].join('\n');
}

const inApp = () => { try { return !!navigator.standalone || matchMedia('(display-mode: standalone)').matches; } catch { return false; } };
const r1 = v => Math.round(v * 10) / 10;

export function keepFoot(root) {
  const stage = root && root.closest ? root.closest('.dy-stage') : null, over = stage && stage.closest('.dy-overlay');
  if (!over) return { paint() {}, off() {} };
  const vv = globalThis.visualViewport || null, page = [document.documentElement, document.body], was = page.map(e => e.style.backgroundColor);
  const reads = [];
  let t = 0, gone = false, colour = '';
  const set = () => {
    if (gone || !over.isConnected) return;
    const h = seenHeight({ layer: over.offsetHeight, inner: innerHeight, visual: vv ? vv.height * (vv.scale || 1) : NaN }), v = h ? `${h}px` : '';
    if (stage.style.maxHeight !== v) stage.style.maxHeight = v;   // (`inset: 0` + a max-height: the top stays, the foot comes up)
  };
  const look = () => { set(); clearTimeout(t); t = setTimeout(set, FOOT.again); };   // (iOS settles a page's height a moment after it comes back)
  const back = () => { if (document.visibilityState !== 'hidden') look(); };
  look();
  addEventListener('resize', look); addEventListener('orientationchange', look); addEventListener('pageshow', back); document.addEventListener('visibilitychange', back);
  if (vv) vv.addEventListener('resize', look);

  // ---- the phone's own numbers: at the open + 0.8 s later, one report a session
  const gapNow = () => shortBy({ iphone: /iPhone/.test(navigator.userAgent), standalone: inApp(), sw: screen.width, sh: screen.height, vw: innerWidth, inner: innerHeight });
  const measure = () => {
    const p = document.createElement('i'), read = css => { p.style.cssText = `position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;${css}`; return p; };
    over.append(p);
    const tall = u => (read(`height:100${u}`).style.height ? r1(p.getBoundingClientRect().height) : '?');
    const [vh, dvh, svh, lvh] = ['vh', 'dvh', 'svh', 'lvh'].map(tall);
    const cs = getComputedStyle(read('padding:var(--safe-t) var(--safe-r) var(--safe-b) var(--safe-l)')), safe = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(v => r1(parseFloat(v) || 0)).join(' ');
    p.remove();
    const box = e => { const r = e.getBoundingClientRect(); return `${r1(r.left)} ${r1(r.top)} ${r1(r.width)} × ${r1(r.height)}`; };
    return { s: r1(performance.now() / 1000), inner: r1(innerHeight), visual: vv ? r1(vv.height) : '?', top: vv ? r1(vv.offsetTop) : 0, screen: `${screen.width} × ${screen.height}`, vh, dvh, svh, lvh, safe, layer: box(over), game: box(stage) };
  };
  let gap = 0, rt = 0;
  const first = () => { try { return !sessionStorage.getItem(FOOT.seen); } catch { return !globalThis.__nsShortPage; } };
  const note = () => { gap = Math.max(gap, gapNow()); reads.push(measure()); };
  const send = () => {
    clearTimeout(rt); rt = 0;
    if (!gap || !first()) return;
    globalThis.__nsShortPage = true; try { sessionStorage.setItem(FOOT.seen, '1'); } catch { /* private mode: the page's own mark */ }
    const E = globalThis.__errlog, ua = navigator.userAgent, os = /OS (\d+(?:_\d+)*) like Mac/.exec(ua), ver = /Version\/([\d.]+)/.exec(ua);   // (THE STALE-MODULE RULE: errlog's hub, never an import)
    if (!E || typeof E.report !== 'function') return;
    const life = E.life ? E.life() : {};
    E.report('shortpage', reportText({ gap, ios: os && os[1].replace(/_/g, '.'), version: ver && ver[1], build: life.build, reads, life }));
  };
  try { if (first()) { note(); rt = setTimeout(() => { try { if (!gone) note(); send(); } catch { /* polish */ } }, 800); } } catch { /* a report is polish */ }

  return {
    paint(c) { if (gone || !c || c === colour) return; colour = c; for (const e of page) e.style.backgroundColor = c; over.style.background = c; },
    off() {
      if (gone) return;
      if (rt) { try { send(); } catch { /* polish */ } }   // (left within the 0.8 s: what it has)
      gone = true; clearTimeout(t);
      removeEventListener('resize', look); removeEventListener('orientationchange', look); removeEventListener('pageshow', back); document.removeEventListener('visibilitychange', back);
      if (vv) vv.removeEventListener('resize', look);
      stage.style.maxHeight = '';
      if (colour) { page.forEach((e, i) => { e.style.backgroundColor = was[i]; }); over.style.background = ''; }
    },
  };
}
