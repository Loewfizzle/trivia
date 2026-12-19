// THE PASSWORD — THE DOOR ROW (PW2's drawn doors; LOOK PASS 1 — the owner, Dec 19: the screen is ONE object on the rendered door, so the two
// little neon doors are now two INDICATORS mounted on it): each door = a dark glass plate in a brass bezel (the keys' rendered ring) holding a
// round glass LAMP + its name + one line under it; between them the CENTRE piece (the view's: THE FRONT DOOR's brass peephole / THE BACK
// ROOM's vault wheel — rendered pictures). NO PILLS. The lamp is the state (never colour alone — the line says it too):
//   locked = dark glass, no label line · on = lit in the house pink, a gentle 2.6 s breath (opacity) + "4 OF 6 LEFT" · open = lit GREEN +
//   "4 GUESSES" · held = lit RED + "LOCKED OUT". (LOOK PASS 2 opens the real door + the vault; the reveal here = the lamp + the light.)
// THE LINE IS PAINTED (LOOK PASS 1 — "no layout in play"): a guess's landing changes it, so it is drawn on a small canvas at the phone's
// density (the mono at 12 pt) — never a text node that would lay the row out again; the words live in `data-line` +
// the door's aria-label (a screen reader + the tests read them); `data-px` + `data-fit` = the size it was drawn at + whether it fitted.
//   createDoors(names, { centre }) → { el, set(run), state(i), destroy() } · doorState / doorLine (logic.js) say what each door shows
import { h, clear } from '../../ui/dom.js';
import { doorState, doorLine } from './logic.js';

const LINE_PX = 12, LINE_TRACK = 0.03;   // (THE REVIEW: 12 pt — was 11, the house floor)
const MONO = "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace";
let fontReady = null;
/** the door's line on its canvas (its css width from a ResizeObserver; its ink by the door's state) */
function paintLine(sub) {
  const cv = sub.firstChild, w = sub.__w || 0, line = sub.dataset.line || '';
  const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), H = 14;
  const W = Math.max(1, Math.round(w * dpr)), HH = Math.round(H * dpr);
  if (cv.width !== W || cv.height !== HH) { cv.width = W; cv.height = HH; }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, H);
  if (!line || !w) { sub.dataset.fit = '1'; return; }
  g.font = `700 ${LINE_PX}px ${MONO}`; g.textBaseline = 'alphabetic'; g.fillStyle = sub.__ink || '#b9b1a3';
  let x = 0; const track = LINE_PX * LINE_TRACK;
  for (const ch of line) { g.fillText(ch, x, 11.5); x += g.measureText(ch).width + track; }
  sub.dataset.px = String(LINE_PX); sub.dataset.fit = x - track <= w + 0.5 ? '1' : '0';
}

export function createDoors(names, { centre = null } = {}) {
  const subs = [];
  const ro = new ResizeObserver(es => { for (const e of es) { e.target.__w = e.contentRect.width; paintLine(e.target); } });
  if (!fontReady && document.fonts && document.fonts.load) fontReady = document.fonts.load(`700 ${LINE_PX}px 'JetBrains Mono'`).catch(() => {});
  if (fontReady) fontReady.then(() => subs.forEach(paintLine));
  const doors = names.map((name, i) => {
    const sub = h('span.pw-dr-sub', { dataset: { line: '' } }, h('canvas', { 'aria-hidden': 'true' }));
    subs.push(sub); ro.observe(sub);
    const el = h('div.pw-dr', { dataset: { door: i, st: 'locked' }, role: 'img' },
      h('span.pw-dr-lamp', { 'aria-hidden': 'true' }, h('i.pw-dr-glow')),
      h('div.pw-dr-txt', h('span.pw-dr-name', name), sub));
    return { el, sub, name };
  });
  const el = h('div.pw-doors', doors[0].el, centre || h('i.pw-dr-link', { 'aria-hidden': 'true' }), doors[1].el);
  return {
    el,
    doors,
    /** every door from the run (no motion of its own — the CSS transitions carry a state change: the lamp, the colour) */
    set(run) {
      doors.forEach((d, i) => {
        const st = doorState(run, i), line = doorLine(run, i);
        if (d.el.dataset.st !== st) d.el.dataset.st = st;
        if (d.sub.dataset.line !== line || d.sub.__st !== st) {
          d.sub.dataset.line = line; d.sub.__st = st;
          d.sub.__ink = st === 'open' ? (getComputedStyle(d.sub).getPropertyValue('--good').trim() || '#3dff8b') : { on: '#ff9edb', held: '#ff8aa0' }[st] || '#b9b1a3';   // (open = --good: the colour-blind swap rides it, as the lamp's does — a style read once a guess, never the layout)
          paintLine(d.sub);
        }
        d.el.setAttribute('aria-label', `${d.name}: ${st === 'open' ? `opened in ${line.toLowerCase()}` : st === 'on' ? `in play, ${line.toLowerCase()}` : st}`);
      });
    },
    state: i => doors[i].el.dataset.st,
    destroy() { ro.disconnect(); clear(el); },
  };
}
