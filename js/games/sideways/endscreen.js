// SIDEWAYS — THE END SCREEN's BODY (P4A — docs/sideways.md "THE END SCREEN"; FREEFALL's endscreen.js is the shape — JAYWALK's STANDARD):
// the DRIFT logo · SOLO · the cause (OFF THE ROAD) · the big number · CORNERS · ONE small line "N PERFECTS" · YOUR BEST n · AVG n (a NEW
// BEST: its own line, the AVG under it) — then the shared END-SCREEN BOARD + the foot (the console's: ui/end-board.js + ui/final.js; the
// test page: its own foot). The same body on the test page (its own header) and in the cartridge (the console's frame wears the logo).
import { h } from '../../ui/dom.js';
import { perfectsLine } from './logic.js';
import { STREAK } from './tuning.js';

// the logo's cache key (= the title's own picture: assets/sideways/title/logo.webp — the owner's "DRIFT" lettering, on PURE BLACK: it is
// shown with `mix-blend-mode: screen` over its own dark plate — the black vanishes, never a black box)
export const LOGO_REV = 1;
export const LOGO_URL = new URL(`../../../assets/sideways/title/logo.webp?v=${LOGO_REV}`, import.meta.url).href;
const whole = n => Math.max(0, Math.floor(Number(n) || 0));
const say = n => whole(n).toLocaleString('en-US');
/** the mode's words under the logo: SOLO (4B: MATCH) */
export const modeWords = (mode = 'solo') => (mode === 'match' ? 'MATCH' : 'SOLO');
let warmImg = null;
/** the logo is fetched + DECODED during play (FREEFALL F5C): the end screen's image paints in its first frame */
export function warmLogo() {
  if (warmImg || typeof Image !== 'function') return;
  try { warmImg = new Image(); warmImg.src = LOGO_URL; if (warmImg.decode) warmImg.decode().catch(() => {}); } catch { /* polish */ }
}
/** THE LOGO HEADER: the DRIFT lettering on its dark plate + the mode */
export function endLogo(mode = 'solo') {
  const m = modeWords(mode);
  return h('div.sw-ec-logo', { role: 'heading', 'aria-level': '1', 'aria-label': `Sideways, ${m.toLowerCase()}` },
    h('span.sw-ec-plate', h('img.sw-ec-logo-img', { alt: '', src: LOGO_URL, decoding: 'sync', draggable: 'false', width: '1266', height: '274' })),
    h('div.sw-ec-mode', { 'aria-hidden': 'true' }, m));
}
/** THE AVERAGE's words beside YOUR BEST (JAYWALK's JT2 — core/board-avg.js): "AVG 62" · fewer than 5 counted runs / not known: "AVG —" */
export const avgWords = avg => (avg == null || avg === '' || !Number.isFinite(Number(avg)) ? 'AVG —' : `AVG ${say(avg)}`);
/** YOUR BEST's line: "YOUR BEST 88 · AVG 62" · a NEW BEST = its own line "NEW BEST · 88" (the AVG under it) · no best yet = '' */
/** P4D — HOT STREAK's line with the run's stats: "BEST STREAK 12" · under HOT (3) = '' (hidden) */
export const streakWords = n => { const v = whole(n); return v >= STREAK.at[0] ? `BEST STREAK ${say(v)}` : ''; };
export const bestWords = (best, isNew) => { const v = whole(best); return !v ? '' : isNew ? `NEW BEST · ${say(v)}` : `YOUR BEST ${say(v)}`; };

/**
 * endCard({ header }) → { el, header(mode), set({ words, corners, perfects, streak }), best(value, isNew, avg), checked(), would(text) }
 *   header: 'solo' = the card wears THE LOGO itself (the test page); none = the console's frame shows it (the cartridge)
 */
export function endCard({ header = '' } = {}) {
  const cause = h('div.sw-ec-cause'), n = h('div.sw-ec-n'), cap = h('div.sw-ec-cap', 'CORNERS'), pf = h('div.sw-ec-pf'), skL = h('div.sw-ec-sk'), bestL = h('div.sw-ec-best'), avgL = h('div.sw-ec-avg'), wouldL = h('div.sw-ec-would');
  const hd = header ? h('div.sw-ec-hd', endLogo(header)) : null;
  const el = h('div.sw-ec', hd, cause, n, cap, pf, skL, bestL, avgL, wouldL);
  return {
    el,
    header(mode) { if (hd) hd.replaceChildren(endLogo(mode)); },
    set({ words, corners, perfects, streak = 0 }) {
      const c = whole(corners);
      cause.textContent = words || '';
      n.textContent = String(c); n.setAttribute('aria-label', String(c)); n.dataset.dg = String(String(c).length);
      cap.textContent = c === 1 ? 'CORNER' : 'CORNERS';
      pf.textContent = perfectsLine(perfects);
      skL.textContent = streakWords(streak);   // (P4D: BEST STREAK n — hidden under 3)
    },
    best(value, isNew, avg = null) {
      const v = whole(value), nb = !!isNew && v > 0, av = v ? avgWords(avg) : '', text = bestWords(v, nb);
      bestL.textContent = av && !nb ? `${text} · ${av}` : text;
      avgL.textContent = av && nb ? av : '';
      bestL.classList.toggle('is-new', nb); el.classList.toggle('is-new', nb);
    },
    /** a HELD run (THE HOLD — the server's `hd`): it says so under YOUR BEST (JAYWALK's words) */
    checked() { if (!el.querySelector('.sw-ec-chk')) avgL.after(h('div.sw-ec-chk', 'YOUR SCORE IS BEING CHECKED')); },
    /** THE SWITCH OFF (the owner's phone): the would-be line — WOULD COUNT · 41 CORNERS · +120 XP */
    would(text) { wouldL.textContent = text || ''; },
  };
}
