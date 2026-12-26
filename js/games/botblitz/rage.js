// BOT BLITZ — THE RAMPAGE BUTTON (P4F, the owner's idea — docs/botblitz.md "THE BUTTON"): bottom left, a gold slab with a minigun on it, there only while a RAMPAGE is full + waits. This file
// is the thing you see + when it may be touched; the TAP itself is judged in controls.js (by the finger, never by the button), the rules say when it can be pressed (engine.js#canPress).
import { h, HTML } from '../../ui/dom.js';
import { canPress, isFull, aimOf } from './engine.js';
import { isOpen, CORE } from './fight.js';

/** its side · its distance from the edge (css px) · where THE COUNT + its small lines end while it is there */
export const SIDE = 84, EDGE = 12, ROOM = EDGE + SIDE + 8;
/** it hears no touch for so long after it came (ms): a thumb that was on its way to steer · a tap that comes a breath before it can be pressed is kept for so many ticks */
export const DEAF_MS = 500, KEEP_TICKS = 12;
export const OFF = 0, DIM = 1, READY = 2, LIVE = 3;
/** what it shows: not there · there, but not now (dim) · ready · … and something is in its reach: an enemy, a numbered rock, THE BOSS's open core */
export const showsOf = run => (!isFull(run) ? OFF : !canPress(run) ? DIM : aimOf(run) || (run.boss && run.boss.ph === CORE && isOpen(run.boss)) ? LIVE : READY);
/** the minigun of the gun cards (atlas.js#ART), dark on the gold: a drum, a grip, a ring of barrels */
const GUN = '<svg viewBox="12 2 462 200" aria-hidden="true"><path d="M20 66 60 40H176L200 66V138L176 164H60L20 138ZM190 78H214V126H190ZM208 44H466V64H208ZM208 72H466V92H208ZM208 100H466V120H208ZM208 128H466V148H208ZM232 34H262V158H232ZM412 34H440V158H412ZM84 8H152V26H134V46H102V26H84ZM84 158H130L118 196H72Z"/></svg>';

export function createRage() {
  const slab = h('span.bb-rage-s', h('i.bb-rage-g', { [HTML]: GUN }), h('b', 'RAMPAGE')), el = h('button.bb-rage', { type: 'button', tabindex: '-1', 'aria-label': 'Rampage', 'aria-hidden': 'true' }, h('span.bb-rage-in', h('i.bb-rage-l'), slab), h('b.bb-rage-t', 'TAP!'));
  let shows = OFF, since = Infinity, goT = 0, held = false, tip = false;
  const set = (k, on) => el.classList.toggle(k, on), dress = () => { set('is-on', shows > OFF); set('is-dim', shows === DIM); set('is-live', shows === LIVE); el.setAttribute('aria-hidden', String(shows === OFF)); };
  const api = {
    el, shows: () => shows, on: () => shows > OFF,
    /** once a tick (one compare when nothing changed) */
    tick(run) { const s = showsOf(run); if (s === shows) return; if (!shows) { since = performance.now(); clearTimeout(goT); set('is-go', false); } shows = s; if (!s) { since = Infinity; api.down(false); api.tip(false); } dress(); },
    /** gone at once: the run is over, a new one stands at the line */
    off() { if (!shows && !held) return; shows = OFF; since = Infinity; api.down(false); api.tip(false); dress(); },
    /** … pressed: a short knock as it goes */
    go() { set('is-go', true); clearTimeout(goT); goT = setTimeout(() => set('is-go', false), 260); },
    /** is this finger on it, and does it hear it? (`at` = the touch's own time) */
    hit: t => shows > OFF && !!t && el.contains(t), hears: at => at - since >= DEAF_MS,
    /** it lights up under the finger at once */
    down(v) { if (v !== held) { held = v; set('is-down', v); } },
    /** TAP! above it (the first three runs, teach.js) */
    tip(v) { if (v !== tip) { tip = v; set('is-tip', v); } },
  };
  return api;
}
