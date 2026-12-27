// BOT BLITZ — THE RAMPAGE BUTTON (P4F, the owner's idea; P4G: THE GOLD GUN — docs/botblitz.md "THE BUTTON"): a bright plate with the leader's minigun in shining gold breaking out of it, on the side away from the
// thumb, there only while a RAMPAGE is full + waits. It first shows itself big, over the leader's head, where the eyes are, then flies to its place. This file is the thing you see + when it may be touched; the TAP
// itself is judged in controls.js (by the finger, never by the button) as is the side, the rules say when it can be pressed (engine.js#canPress).
import { h } from '../../ui/dom.js';
import { canPress, isFull, aimOf } from './engine.js';
import { isOpen, CORE } from './fight.js';
import { drawGun } from './goldgun.js';

/** its side · its distance from the edge (css px) · where THE COUNT + its small lines end while it is there */
export const SIDE = 88, EDGE = 12, ROOM = EDGE + SIDE + 12;
/** it hears no touch for so long after it came (ms): a thumb that was on its way to steer · it came from the middle: as soon as it has landed · a tap that comes a breath before it can be pressed is kept for so many ticks */
export const DEAF_MS = 500, FLY_MS = 650, KEEP_TICKS = 12;
/** in the middle: how long the gun is, how far its middle stands over his head (css px) */
export const BIG = 170, ABOVE = 70;
export const OFF = 0, DIM = 1, READY = 2, LIVE = 3;
/** what it shows: not there · there, but not now (dim) · ready · … and something is in its reach: an enemy, a numbered rock, THE HORDE, THE BOSS's open core */
export const showsOf = run => (!isFull(run) ? OFF : !canPress(run) ? DIM : aimOf(run) || (run.boss && run.boss.ph === CORE && isOpen(run.boss)) ? LIVE : READY);
/** the gun on the plate: how long, its middle from the plate's corner, how steep it points up to the road · its picture's half size, for a gun `len` long */
const GUN = { len: 104, x: 51, y: 20, tilt: 0.8 }, half = len => Math.ceil(len * 0.56);
/** the plate's shape: two corners cut (`o` = in from its edge) */
const slabOf = (c, o, k, w = SIDE, H = SIDE) => { c.beginPath(); c.moveTo(o + k, o); c.lineTo(w - o, o); c.lineTo(w - o, H - o - k); c.lineTo(w - o - k, H - o); c.lineTo(o, H - o); c.lineTo(o, o + k); c.closePath(); };
/** its light reaches this far past it · TAP!'s own plate under it: high · a sparkle's size · the glint: wide */
const GLOW = 16, TAP_H = 25, STAR = 26, SHINE = 34;
/** ALL OF IT IS PAINTED ONCE, as small pictures: css shapes, icons + words were painted again as the pulse began + as it went, and that cost a frame or two on a slow phone (P4F). After this they only move + fade. */
function paint(P) {
  const k = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), pen = (v, w, H = w) => { v.width = Math.round(w * k); v.height = Math.round(H * k); const c = v.getContext('2d'); if (c) c.setTransform(k, 0, 0, k, 0, 0); return c; }, css = n => getComputedStyle(document.documentElement).getPropertyValue(n) || 'sans-serif';
  const all = SIDE + 2 * GLOW, l = pen(P.light, all), c = pen(P.slab, SIDE), w = pen(P.white, SIDE), t = pen(P.tap, SIDE, TAP_H), n = pen(P.shine, SHINE, SIDE), g = pen(P.gun, 2 * half(GUN.len)), f = pen(P.fly, 2 * half(BIG)); if (!l || !c || !w || !t || !n || !g || !f) return;
  const r = all / 2, q = l.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, 'rgba(255, 206, 60, 1)'); q.addColorStop(0.6, 'rgba(255, 200, 50, 0.95)'); q.addColorStop(1, 'rgba(255, 170, 20, 0)'); l.fillStyle = q; l.fillRect(0, 0, all, all);
  // (the plate: near-white gold above, deep under the word, a dark edge)
  slabOf(c, 0, 17); c.fillStyle = '#241000'; c.fill(); const b = c.createLinearGradient(0, 3, 0, SIDE - 3); b.addColorStop(0, '#fff6c8'); b.addColorStop(0.3, '#ffe27a'); b.addColorStop(0.66, '#ffc21a'); b.addColorStop(1, '#ffb000'); slabOf(c, 3, 15.5); c.fillStyle = b; c.fill();
  c.fillStyle = '#1c0d00'; c.font = `700 15px ${css('--font-ui')}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; try { c.letterSpacing = '0px'; } catch { /* an older phone: a little closer */ } c.fillText('RAMPAGE', SIDE / 2 - 2, SIDE - 10);
  slabOf(w, 3, 15.5); w.fillStyle = '#fffbe6'; w.fill();
  slabOf(t, 0, 8, SIDE, TAP_H); t.fillStyle = '#1c0d00'; t.fill(); t.font = `900 18px ${css('--font-display')}`; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = '#ffe27a'; t.fillText('TAP!', SIDE / 2, TAP_H / 2 + 1);
  // (the glint: a slanted bar of light)
  const s = n.createLinearGradient(0, 0, SHINE, 0); s.addColorStop(0, 'rgba(255, 255, 255, 0)'); s.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)'); s.addColorStop(1, 'rgba(255, 255, 255, 0)'); n.fillStyle = s; n.fillRect(0, 0, SHINE, SIDE);
  for (const v of P.stars) { const z = pen(v, STAR), m = STAR / 2; if (!z) continue; for (const [d, e, o] of [[m, 3.4, '#a85c00'], [m - 1.6, 2.2, '#ffffff']]) { z.fillStyle = o; z.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, u = i & 1 ? e : d; z[i ? 'lineTo' : 'moveTo'](m + u * Math.sin(a), m - u * Math.cos(a)); } z.closePath(); z.fill(); } }
  // (a gun of its own for the right side: a picture mirrored by css cost two frames the first time)
  drawGun(g, half(GUN.len), half(GUN.len), GUN.len, GUN.tilt); drawGun(f, half(BIG), half(BIG), BIG, GUN.tilt); for (const [v, n] of [[P.gunR, GUN.len], [P.flyR, BIG]]) { const z = pen(v, 2 * half(n)); if (z) { z.translate(2 * half(n), 0); z.scale(-1, 1); drawGun(z, half(n), half(n), n, GUN.tilt); } }
}

export function createRage(side = null) {
  const pic = c => h(`canvas.${c}`, { width: 1, height: 1 }), P = { light: pic('bb-rage-l'), slab: pic('bb-rage-s'), white: pic('bb-rage-w'), tap: pic('bb-rage-t'), shine: pic('bb-rage-n'), gun: pic('bb-rage-g'), gunR: pic('bb-rage-g.is-right'), fly: pic('bb-rage-b'), flyR: pic('bb-rage-b.is-right'), stars: [pic('bb-rage-x'), pic('bb-rage-x.is-b')] }, fly = h('span.bb-rage-f', P.fly, P.flyR);
  const el = h('button.bb-rage', { type: 'button', tabindex: '-1', 'aria-label': 'Rampage', 'aria-hidden': 'true' }, h('span.bb-rage-in', P.light, h('span.bb-rage-p', P.slab, h('span.bb-rage-m', P.gun, P.gunR, h('span.bb-rage-c', P.shine), ...P.stars), P.white)), P.tap, fly);
  for (const [n, v] of [['--gx', GUN.x], ['--gy', GUN.y], ['--gh', half(GUN.len)], ['--bh', half(BIG)], ['--bk', (GUN.len / BIG).toFixed(4)]]) el.style.setProperty(n, n === '--bk' ? v : `${v}px`);
  paint(P); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 15px "Chakra Petch"'), document.fonts.load('900 18px "Orbitron"')]).then(() => paint(P), () => { /* (its own letters never came: the phone's) */ });
  let shows = OFF, since = Infinity, deaf = DEAF_MS, goT = 0, flyT = 0, held = false, tip = false, at = -1; const box = { w: 390, x: 0, y: 0 };
  const set = (k, on) => el.classList.toggle(k, on), dress = () => { set('is-on', shows > OFF); set('is-dim', shows === DIM); set('is-live', shows === LIVE); el.setAttribute('aria-hidden', String(shows === OFF)); }, landed = () => { clearTimeout(flyT); set('is-fly', false); };
  const api = {
    el, shows: () => shows, on: () => shows > OFF, /** −1 = it stands on the left · 1 = on the right */ at: () => at, flying: () => el.classList.contains('is-fly'),
    /** the page's width + where its place is (from the left side's; read when the page changes its size, never in a run) */
    fit(w) { box.w = w; box.x = at < 0 ? el.offsetLeft : w - el.offsetLeft - SIDE; box.y = el.offsetTop; },
    /** once a tick (one compare when nothing changed) · `from()` → the place over his head [x, y], asked only as it fills; null = it stands in its place at once */
    tick(run, from = null) {
      const s = showsOf(run); if (s === shows) return;
      if (!shows) {
        since = performance.now(); clearTimeout(goT); set('is-go', false); if (side) { at = side.judge(); set('is-r', at > 0); }
        const m = from && from(); deaf = m ? FLY_MS : DEAF_MS; landed();
        if (m) { const x = at < 0 ? box.x + GUN.x : box.w - box.x - GUN.x; el.style.setProperty('--fx', `${(m[0] - x).toFixed(1)}px`); el.style.setProperty('--fy', `${(m[1] - box.y - GUN.y).toFixed(1)}px`); set('is-fly', true); flyT = setTimeout(landed, FLY_MS); }
      }
      shows = s; if (!s) { since = Infinity; landed(); api.down(false); api.tip(false); } dress();
    },
    /** gone at once: the run is over, a new one stands at the line */
    off() { if (!shows && !held) return; shows = OFF; since = Infinity; landed(); api.down(false); api.tip(false); dress(); },
    /** … pressed: a short knock as it goes */
    go() { landed(); set('is-go', true); clearTimeout(goT); goT = setTimeout(() => set('is-go', false), 260); },
    /** is this finger on it, and does it hear it? (`t` = the touch's own time) */
    hit: t => shows > OFF && !!t && el.contains(t), hears: t => t - since >= deaf,
    /** it lights up under the finger at once */
    down(v) { if (v !== held) { held = v; set('is-down', v); } },
    /** TAP! under it (until he has pressed it once, ever: teach.js) */
    tip(v) { if (v !== tip) { tip = v; set('is-tip', v); } },
  };
  return api;
}
