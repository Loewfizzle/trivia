// BOT BLITZ — THE RAMPAGE BUTTON (P4F, the owner's idea — docs/botblitz.md "THE BUTTON"): bottom left, a gold slab with a minigun on it, there only while a RAMPAGE is full + waits. This file
// is the thing you see + when it may be touched; the TAP itself is judged in controls.js (by the finger, never by the button), the rules say when it can be pressed (engine.js#canPress).
import { h } from '../../ui/dom.js';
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
const GUN = 'M20 66 60 40H176L200 66V138L176 164H60L20 138ZM190 78H214V126H190ZM208 44H466V64H208ZM208 72H466V92H208ZM208 100H466V120H208ZM208 128H466V148H208ZM232 34H262V158H232ZM412 34H440V158H412ZM84 8H152V26H134V46H102V26H84ZM84 158H130L118 196H72Z';
/** the slab's shape: two corners cut (`o` = in from its edge) */
const slabOf = (c, o, k) => { const a = o, z = SIDE - o; c.beginPath(); c.moveTo(a + k, a); c.lineTo(z, a); c.lineTo(z, z - k); c.lineTo(z - k, z); c.lineTo(a, z); c.lineTo(a, a + k); c.closePath(); };
/** its light reaches this far past it */
const GLOW = 13;
/** ALL OF IT IS PAINTED ONCE, as three small pictures (the light, the slab, the flash under the finger): css shapes, an icon + a word were painted again as the pulse began + as it went, and that cost a frame or two on a slow phone. After this they only move + fade. */
function paint(L, S, W) {
  const k = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), pen = (v, side) => { v.width = v.height = Math.round(side * k); const c = v.getContext('2d'); if (c) c.setTransform(k, 0, 0, k, 0, 0); return c; }, all = SIDE + 2 * GLOW, l = pen(L, all), c = pen(S, SIDE), w = pen(W, SIDE); if (!l || !c || !w) return;
  const r = all / 2, g = l.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, 'rgba(255, 196, 40, 0.95)'); g.addColorStop(0.62, 'rgba(255, 196, 40, 0.95)'); g.addColorStop(1, 'rgba(255, 170, 20, 0)'); l.fillStyle = g; l.fillRect(0, 0, all, all);
  slabOf(c, 0, 15); c.fillStyle = '#2a1300'; c.fill(); const q = c.createLinearGradient(0, 3, 0, SIDE - 3); q.addColorStop(0, '#ffe88a'); q.addColorStop(0.34, '#ffd23c'); q.addColorStop(1, '#f4a90f'); slabOf(c, 3, 13.5); c.fillStyle = q; c.fill();
  c.fillStyle = '#1c0d00'; c.save(); c.translate(11, 17); c.scale(62 / 462, 62 / 462); c.translate(-12, -2); c.fill(new Path2D(GUN)); c.restore();
  c.font = `700 13px ${getComputedStyle(document.documentElement).getPropertyValue('--font-ui') || 'sans-serif'}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; try { c.letterSpacing = '0.65px'; } catch { /* an older phone: a little closer */ } c.fillText('RAMPAGE', SIDE / 2, 66);
  slabOf(w, 3, 13.5); w.fillStyle = '#fff6cf'; w.fill();
}

export function createRage() {
  const pic = c => h(`canvas.${c}`, { width: 1, height: 1 }), L = pic('bb-rage-l'), S = pic('bb-rage-s'), W = pic('bb-rage-w'), el = h('button.bb-rage', { type: 'button', tabindex: '-1', 'aria-label': 'Rampage', 'aria-hidden': 'true' }, h('span.bb-rage-in', L, S, W), h('b.bb-rage-t', 'TAP!'));
  paint(L, S, W); if (document.fonts && document.fonts.load) document.fonts.load('700 13px "Chakra Petch"').then(() => paint(L, S, W), () => { /* (its own letters never came: the phone's) */ });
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
