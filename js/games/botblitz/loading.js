// BOT BLITZ — THE LOADING PICTURE (P4E, the owner — docs/botblitz.md "THE FIRST START"): the dark blue + his name at once; still loading after 0.6 s: THE SQUAD, the game's own mark, its nine tubes switched off,
// lighting up one by one with what is REALLY here (the files' bytes, the finished steps). A small module without three.js: it is loaded with the game's card, so it stands there at the tap.
// Each lit tube is a picture of its own, painted ahead; only its opacity changes, so it moves while the phone is busy.
import { h, HTML, reducedMotion } from '../../ui/dom.js';
import { tubeButton } from '../../ui/components.js';
import { MARKS } from '../../core/marks.js';
import { header } from './title.js';

/** THE SQUAD shows after … ms · nothing new for … ms = a slow line · the flare · the fade into the road (ms) */
export const SHOW_MS = 600, SLOW_MS = 6000, FLARE_MS = 260, FADE_MS = 400;
/** what the progress is made of: the bytes of the sky + the leader · the code · the match · the shaders */
export const WEIGHT = Object.freeze({ files: 0.45, code: 0.15, match: 0.1, shaders: 0.3 });
/** THE PICTURE OF THE TAP (index.js#atTap): whoever builds the game first takes it, once: the stage built ahead, or the match's own when that was quicker. So it can never be left standing */
export const tap = { pic: null, at: 0, take() { const p = tap.pic; tap.pic = null; return p; } };
/** a tube that is off */
const OFF = Object.freeze({ '#f4fbff': '#34426a', '#2e8bff': '#183a78', '#22d3f5': '#14505f' });
/** the order they light up in (the mark's own tubes: the leader's three, the left bot's, the right bot's): the left bot · the right bot · the leader: body, dome, his eye last */
const ORDER = [3, 4, 5, 6, 7, 8, 1, 0, 2];

const svg = inner => `<svg viewBox="0 14 100 72" width="232" height="167" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const path = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}"${o < 1 ? ` stroke-opacity="${o}"` : ''}/>`;
/** a lit tube: its glow in many thin steps (no rings to be seen), painted once */
const GLOW = Array.from({ length: 14 }, (_, i) => [4.9 - i * 0.27, 0.018 + 0.0032 * i]);
const lit = (t, w) => GLOW.map(([k, o]) => path(t.d, t.col, w * k, o.toFixed(3))).join('') + path(t.d, t.col, w) + (t.core ? path(t.d, '#eaf8ff', t.core) : '');

/** the picture, in `host` (`el` = the dark blue that stands there already). `onCut(on)` = the city below may rest */
export function createLoading(host = document.body, { el = null, now = () => performance.now(), sheet = null } = {}) {
  const M = MARKS.botblitz, w = M.w, tubes = ORDER.map(i => h('i.bb-load-t', { [HTML]: svg(lit(M.tubes[i], w)) })), flare = h('i.bb-load-t.is-flare', { [HTML]: svg(M.tubes.map(t => path(t.d, t.col, w * 2.6, 0.35) + path(t.d, '#ffffff', w * 0.8)).join('')) });
  const n = h('b.bb-load-n', '0%'), slow = h('p.bb-load-s', { role: 'status' }), mark = h('div.bb-load-m', h('i.bb-load-t.is-off', { [HTML]: svg(M.tubes.map(t => path(t.d, OFF[t.col] || '#34426a', w)).join('')) }), ...tubes, flare), squad = h('div.bb-load-in', mark, n, slow), name = h('div.bb-title', header('')), out = h('div.bb-load-no', { hidden: true });
  el = el || h('div', { style: { position: 'fixed', inset: '0', background: '#0b1230', zIndex: '60' } }); el.className = 'bb-load'; el.setAttribute('role', 'progressbar'); el.setAttribute('aria-label', 'Loading'); el.setAttribute('aria-valuemin', '0'); el.setAttribute('aria-valuemax', '100');
  const put = () => el.append(name, squad, out); if (sheet) sheet.then(() => { if (!gone) put(); }); else put(); if (!el.isConnected) host.append(el);
  const parts = { files: 0, code: 0, match: 0, shaders: 0 }, t0 = now(); let shown = 0, lift = null, gone = false, over = false, newsAt = t0, showT = 0, watch = 0, failed = false;
  const raw = () => Object.keys(WEIGHT).reduce((s, k) => s + WEIGHT[k] * parts[k], 0);
  /** what is on the screen: never backwards; 100 only when it is ready. (More files had to be waited for: what is left of the way is shared out anew, so it always moves) */
  function paint(done = false) {
    const p = done ? 1 : Math.min(0.99, lift ? lift.at + (1 - lift.at) * lift.f() : raw()); if (p > shown + 1e-6) { if (Math.floor(p * 100) > Math.floor(shown * 100)) { newsAt = now(); if (slow.textContent && !failed) slow.textContent = ''; } shown = p; }
    n.textContent = `${Math.floor(shown * 100 + 1e-6)}%`; el.setAttribute('aria-valuenow', String(Math.floor(shown * 100))); tubes.forEach((t, i) => t.classList.toggle('is-on', shown >= (i + 1) / tubes.length - 1e-6));
  }
  showT = setTimeout(() => { if (!over) squad.classList.add('is-on'); }, SHOW_MS);
  watch = setInterval(() => { if (!failed && now() - newsAt > SLOW_MS && !slow.textContent) { squad.classList.add('is-on'); slow.textContent = 'SLOW CONNECTION · STILL LOADING'; } }, 250);
  const api = {
    el, shown: () => shown, over: () => over,
    /** a part of the way (WEIGHT) stands at 0 … 1 */
    set(k, v) { if (gone || over) return; parts[k] = Math.max(parts[k], Math.min(1, v)); paint(); },
    /** something came in that the number can't show yet (a byte): it is not stuck */
    news() { newsAt = now(); },
    /** THE DEADLINES: it stays until `f()` (0 … 1) is 1 */
    hold(f) { if (!lift) lift = { at: Math.min(0.96, shown), f }; else lift.f = f; paint(); }, tick: () => paint(),
    /** a file of the start did not come, asked for three times → a promise of the tap on TRY AGAIN */
    fail(onBack) {
      failed = true; clearTimeout(showT); squad.classList.add('is-on'); slow.textContent = ''; out.hidden = false; mark.classList.add('is-dim');
      return new Promise(ok => { out.replaceChildren(h('b', 'THE GAME DIDN’T LOAD'), h('p', 'CHECK YOUR CONNECTION.'), tubeButton('TRY AGAIN', { kind: 'main', block: true, onClick: () => { failed = false; out.hidden = true; mark.classList.remove('is-dim'); newsAt = now(); ok(); } }), tubeButton('BACK', { kind: 'secondary', block: true, onClick: () => onBack() })); });
    },
    /** IT IS READY: every tube flares up once, then the picture fades into the road (which moves already: the thumb is the game's from here on) */
    ready() {
      if (over) return; over = true; clearTimeout(showT); clearInterval(watch); const seen = squad.classList.contains('is-on'), glow = seen && !reducedMotion(); paint(true); el.style.pointerEvents = 'none'; el.classList.add('is-ready'); if (glow) flare.classList.add('is-on');
      setTimeout(() => { el.classList.add('is-gone'); setTimeout(() => api.off(), FADE_MS + 60); }, glow ? FLARE_MS : 0);
    },
    off() { if (gone) return; gone = over = true; clearTimeout(showT); clearInterval(watch); el.remove(); },
  };
  return api;
}
