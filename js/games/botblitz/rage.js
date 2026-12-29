// BOT BLITZ — THE RAMPAGE BUTTON (P4F, the owner's idea; P4G: THE GOLD GUN — docs/botblitz.md "THE BUTTON"): a bright plate with the leader's minigun in shining gold breaking out of it, on the side away from the
// thumb, there only while a RAMPAGE is full + waits. It shows itself big over the leader's head once a fill, where the eyes are, and can be tapped right there (entrance.js: when, how long, the slow motion of the first times). This file is the thing you see + when it may be touched; the TAP
// itself is judged in controls.js (by the finger, never by the button) as is the side, the rules say when it can be pressed (engine.js#canPress).
import { h } from '../../ui/dom.js';
import { canPress, isFull, aimOf, floodOn } from './engine.js';
import { isOpen, CORE } from './fight.js';
import { drawGun } from './goldgun.js';
import { createEntrance, HEAR_MS } from './entrance.js';

/** its side · its distance from the edge (css px) · where THE COUNT + its small lines end while it is there */
export const SIDE = 88, EDGE = 12, ROOM = EDGE + SIDE + 12;
/** it hears no touch for so long after it came (ms): a thumb that was on its way to steer · a tap that comes a breath before it can be pressed is kept for so many ticks */
export const DEAF_MS = 500, KEEP_TICKS = 12;
/** in the middle (css px): how long the gun is · how far its middle stands over his head · the first times (+ on a short screen), with TAP! under it: how tall its letters are, how far over his head */
export const BIG = 170, ABOVE = 70, FIRST_BIG = Object.freeze({ len: 220, up: 160, tap: 34 }), FIRST_LOW = Object.freeze({ len: 180, up: 130, tap: 28 }), LOW = 740, TAP_UP = 40;
export const OFF = 0, DIM = 1, READY = 2, LIVE = 3;
/** (P4I, THE AMBUSH) the wall is on its way: TAP! until it is gone · he saved it from there: it only glows, until THE BOSS's open core */
export const walled = run => !!run.wl && run.wl.t >= 0 && run.wl.k < 2, coreOpen = run => !!run.boss && run.boss.ph === CORE && isOpen(run.boss);
/** what it shows: not there (P4I: also while the first fill waits for the ship) · there, but not now (dim) · ready · … and something is in its reach: an enemy, a numbered rock, THE BOSS's open core (P4K: never for THE FLOOD: he may be saving it) */
export const showsOf = run => (!isFull(run) || run.am === 1 ? OFF : !canPress(run) ? DIM : coreOpen(run) || walled(run) || (aimOf(run) && !run.kp && !floodOn(run)) ? LIVE : READY);
/** the gun on the plate: how long, its middle from the plate's corner, how steep it points up to the road · its picture's half size, for a gun `len` long */
const GUN = { len: 104, x: 51, y: 20, tilt: 0.8 }, half = len => Math.ceil(len * 0.56);
/** the plate's shape: two corners cut (`o` = in from its edge) */
const slabOf = (c, o, k, w = SIDE, H = SIDE) => { c.beginPath(); c.moveTo(o + k, o); c.lineTo(w - o, o); c.lineTo(w - o, H - o - k); c.lineTo(w - o - k, H - o); c.lineTo(o, H - o); c.lineTo(o, o + k); c.closePath(); };
/** its light reaches this far past it · TAP!'s own plate under it: high · a sparkle's size · the glint: wide */
const GLOW = 16, TAP_H = 25, STAR = 35, SHINE = 34, HIT = 55, SAY_W = 148, SAY_H = 52;
/** ALL OF IT IS PAINTED ONCE, as small pictures: css shapes, icons + words were painted again as the pulse began + as it went, and that cost a frame or two on a slow phone (P4F). After this they only move + fade. */
function paint(P) {
  const k = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), pen = (v, w, H = w) => { v.width = Math.round(w * k); v.height = Math.round(H * k); const c = v.getContext('2d'); if (c) c.setTransform(k, 0, 0, k, 0, 0); return c; }, css = n => getComputedStyle(document.documentElement).getPropertyValue(n) || 'sans-serif';
  const all = SIDE + 2 * GLOW, l = pen(P.light, all), c = pen(P.slab, SIDE), w = pen(P.white, SIDE), t = pen(P.tap, SIDE, TAP_H), n = pen(P.shine, SHINE, SIDE), g = pen(P.gun, 2 * half(GUN.len)), f = pen(P.fly, 2 * half(FIRST_BIG.len)), u = pen(P.say, SAY_W, SAY_H); if (!l || !c || !w || !t || !n || !g || !f || !u) return;
  const r = all / 2, q = l.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, 'rgba(255, 206, 60, 1)'); q.addColorStop(0.6, 'rgba(255, 200, 50, 0.95)'); q.addColorStop(1, 'rgba(255, 170, 20, 0)'); l.fillStyle = q; l.fillRect(0, 0, all, all);
  // (the plate, P4H: dark, a polished gold rim from corner to corner, a thin dark line outside; the word small enough for the cut corner)
  slabOf(c, 0, 17); c.fillStyle = '#120b02'; c.fill(); const rim = (z, x0, y0, x1, y1) => { const e = z.createLinearGradient(x0, y0, x1, y1); ['#fff6c8', '#ffd21f', '#ffb800', '#fff0a0', '#ffc21a'].forEach((q, i) => e.addColorStop(i / 4, q)); return e; };
  slabOf(c, 1.5, 16.4); c.fillStyle = rim(c, 0, 0, SIDE, SIDE); c.fill(); slabOf(c, 5.5, 14.7); c.fillStyle = '#1a1206'; c.fill();
  c.fillStyle = '#ffe27a'; c.font = `700 13px ${css('--font-ui')}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; try { c.letterSpacing = '0px'; } catch { /* an older phone: a little closer */ } c.fillText('RAMPAGE', SIDE / 2 - 3.5, SIDE - 11.5);
  slabOf(w, 3, 15.5); w.fillStyle = '#ffd85a'; w.fill();
  slabOf(t, 0, 8, SIDE, TAP_H); t.fillStyle = '#1c0d00'; t.fill(); t.font = `900 18px ${css('--font-display')}`; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = '#ffe27a'; t.fillText('TAP!', SIDE / 2, TAP_H / 2 + 1);
  // (… the first times big, under the gun in the middle: a dark plate with the same gold edge)
  slabOf(u, 0, 12, SAY_W, SAY_H); u.fillStyle = '#120b02'; u.fill(); slabOf(u, 1.5, 11.4, SAY_W, SAY_H); u.fillStyle = rim(u, 0, 0, SAY_W, SAY_H); u.fill(); slabOf(u, 4.5, 10.2, SAY_W, SAY_H); u.fillStyle = '#1a1206'; u.fill(); u.font = `900 ${FIRST_BIG.tap}px ${css('--font-display')}`; u.textAlign = 'center'; u.textBaseline = 'middle'; u.fillStyle = '#ffe27a'; u.fillText('TAP!', SAY_W / 2, SAY_H / 2 + 2);
  // (the glint: a slanted bar of light)
  const s = n.createLinearGradient(0, 0, SHINE, 0); s.addColorStop(0, 'rgba(255, 255, 255, 0)'); s.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)'); s.addColorStop(1, 'rgba(255, 255, 255, 0)'); n.fillStyle = s; n.fillRect(0, 0, SHINE, SIDE);
  for (const v of P.stars) { const z = pen(v, STAR), m = STAR / 2; if (!z) continue; for (const [d, e, o] of [[m, 4.5, '#a85c00'], [m - 2.1, 2.9, '#ffffff']]) { z.fillStyle = o; z.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, u = i & 1 ? e : d; z[i ? 'lineTo' : 'moveTo'](m + u * Math.sin(a), m - u * Math.cos(a)); } z.closePath(); z.fill(); } }
  // (a gun of its own for the right side: a picture mirrored by css cost two frames the first time)
  drawGun(g, half(GUN.len), half(GUN.len), GUN.len, GUN.tilt); drawGun(f, half(FIRST_BIG.len), half(FIRST_BIG.len), FIRST_BIG.len, GUN.tilt); for (const [v, n] of [[P.gunR, GUN.len], [P.flyR, FIRST_BIG.len]]) { const z = pen(v, 2 * half(n)); if (z) { z.translate(2 * half(n), 0); z.scale(-1, 1); drawGun(z, half(n), half(n), n, GUN.tilt); } }
}

export function createRage(side = null, { store = null, still = false } = {}) {
  const pic = c => h(`canvas.${c}`, { width: 1, height: 1 }), P = { light: pic('bb-rage-l'), slab: pic('bb-rage-s'), white: pic('bb-rage-w'), tap: pic('bb-rage-t'), shine: pic('bb-rage-n'), gun: pic('bb-rage-g'), gunR: pic('bb-rage-g.is-right'), fly: pic('bb-rage-b'), flyR: pic('bb-rage-b.is-right'), say: pic('bb-rage-u'), stars: [pic('bb-rage-x'), pic('bb-rage-x.is-b')] }, fly = h('span.bb-rage-f', P.fly, P.flyR), spot = h('span.bb-rage-o');
  const el = h('button.bb-rage', { type: 'button', tabindex: '-1', 'aria-label': 'Rampage', 'aria-hidden': 'true' }, h('span.bb-rage-in', P.light, h('span.bb-rage-p', P.slab, h('span.bb-rage-m', P.gun, P.gunR, h('span.bb-rage-c', P.shine), ...P.stars), P.white)), P.tap, fly, P.say, spot);
  for (const [n, v] of [['--gx', GUN.x], ['--gy', GUN.y], ['--gh', half(GUN.len)], ['--bh', half(FIRST_BIG.len)]]) el.style.setProperty(n, `${v}px`);
  paint(P); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 13px "Chakra Petch"'), document.fonts.load('900 18px "Orbitron"')]).then(() => paint(P), () => { /* (its own letters never came: the phone's) */ });
  let shows = OFF, since = Infinity, bigAt = Infinity, goT = 0, held = false, tip = false, at = -1, big = false, open = false, wait = false; const box = { w: 390, x: 0, y: 0 }, E = createEntrance({ store, still }), M = { x: 0, y: 0, tall: 1, len: BIG, tx: 0, ty: 0, k: 1 }, HOME = GUN.len / FIRST_BIG.len;
  const set = (k, on) => el.classList.toggle(k, on), dress = () => { set('is-on', shows > OFF); set('is-dim', shows === DIM); set('is-live', shows === LIVE); el.setAttribute('aria-hidden', String(shows === OFF)); };
  /** the big one, where its clock says (two or three writes a frame while it is there, none after it) */
  function show() {
    const v = E.on(), o = E.open(); if (o !== open) { open = o; set('is-open', o); if (o) spot.style.transform = `translate(${M.x.toFixed(1)}px, ${M.y.toFixed(1)}px) scale(1, ${(E.slowed() ? M.tall : 1).toFixed(3)})`; }
    if (!v) { if (big) { big = false; set('is-empty', false); fly.style.opacity = P.say.style.opacity = ''; fly.style.transform = P.say.style.transform = ''; set('is-home', true); clearTimeout(goT); goT = setTimeout(() => set('is-home', false), 220); } return; }
    if (!big) { big = true; set('is-empty', true); } const p = E.pose(), s = HOME + (M.len / FIRST_BIG.len - HOME) * p.s; fly.style.opacity = Math.max(0.0019, p.o).toFixed(3); fly.style.transform = `translate(${(M.x * p.u).toFixed(1)}px, ${(M.y * p.v).toFixed(1)}px) scale(${s.toFixed(4)})`;
    if (E.slowed()) { const w = E.hanging(); P.say.style.opacity = w ? p.o.toFixed(3) : '0.0019'; if (w) P.say.style.transform = `translate(${M.tx.toFixed(1)}px, ${M.ty.toFixed(1)}px) scale(${(M.k * p.s).toFixed(4)})`; }
  }
  /** the first times, as long as the big one can't come: the plate itself is bigger */
  const waits = v => { if (v !== wait) { wait = v; set('is-wait', v); } };
  const away = () => { E.off(); show(); waits(false); set('is-home', false); };
  const api = {
    el, shows: () => shows, on: () => shows > OFF, /** −1 = it stands on the left · 1 = on the right */ at: () => at, /** the big one is there */ flying: () => E.on(), entrance: E,
    /** the page's width + where its place is (from the left side's; read when the page changes its size, never in a run) */
    fit(w) { box.w = w; box.x = at < 0 ? el.offsetLeft : w - el.offsetLeft - SIDE; box.y = el.offsetTop; },
    /** once a tick · `free(first)` → is the middle free: { x, y: the big gun's middle, hx, hy: the top of his head, len, tap } or null; asked only while its entrance waits or hangs (`free` null = it stood there before a refresh) */
    tick(run, free = null) {
      const s = showsOf(run);
      if (s !== shows) { if (!shows) { since = performance.now(); clearTimeout(goT); set('is-go', false); set('is-home', false); if (side) { at = side.judge(); set('is-r', at > 0); } E.fill(!free); } shows = s; if (!s) { since = Infinity; away(); api.down(false); api.tip(false); } dress(); }
      if (!s || !free) return;
      if (E.wants()) { const m = free(E.first()); if (!E.tick(!!m, s === LIVE)) { waits(E.first() && s >= READY); return; } waits(false); const gx = at < 0 ? box.x + GUN.x : box.w - box.x - GUN.x, gy = box.y + GUN.y, l = at < 0 ? box.x : box.w - box.x - SIDE; M.x = m.x - gx; M.y = m.y - gy; M.len = m.len; M.tx = m.x - l - SAY_W / 2; M.ty = m.hy - TAP_UP - box.y - SAY_H / 2; M.k = (m.tap || FIRST_BIG.tap) / FIRST_BIG.tap; M.tall = (HIT + Math.max(HIT, m.hy - TAP_UP - m.y + SAY_H / 2 * M.k + 6)) / (2 * HIT); bigAt = performance.now(); show(); } else if (E.hanging() && !free(E.slowed())) E.cut();
    },
    /** `dt` seconds of the page: the entrance goes on · → how fast the game runs in them */
    step(dt) { if (!E.on()) return 1; const k = E.slow(); E.step(dt); show(); return k; },
    /** gone at once: the run is over, a new one stands at the line */
    off() { if (!shows && !held) return; shows = OFF; since = Infinity; away(); api.down(false); api.tip(false); dress(); },
    /** … pressed: a short knock as it goes */
    go() { E.press(); show(); waits(false); set('is-home', false); set('is-go', true); clearTimeout(goT); goT = setTimeout(() => set('is-go', false), 260); },
    /** is this finger on it (its plate, or the big one), and does it hear it? (`t` = the touch's own time) */
    hit: t => shows > OFF && !!t && el.contains(t), hears: (t, on = null) => (on && spot.contains(on) ? t - bigAt >= HEAR_MS : t - since >= DEAF_MS),
    /** it lights up under the finger at once */
    down(v) { if (v !== held) { held = v; set('is-down', v); } },
    /** TAP! under it (until he has pressed it once, ever: teach.js) */
    tip(v) { if (v !== tip) { tip = v; set('is-tip', v); } },
  };
  return api;
}
