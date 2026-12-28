// SIDEWAYS — THE END SCREEN's BODY (P4A — docs/sideways.md "THE END SCREEN"; FREEFALL's endscreen.js is the shape — JAYWALK's STANDARD):
// the DRIFT logo · SOLO · the cause (OFF THE ROAD) · the big number · CORNERS · ONE small line "N PERFECTS" · YOUR BEST n · AVG n (a NEW
// BEST: its own line, the AVG under it) — then the shared END-SCREEN BOARD + the foot (the console's: ui/end-board.js + ui/final.js; the
// test page: its own foot). The same body on the test page (its own header) and in the cartridge (the console's frame wears the logo).
import { h } from '../../ui/dom.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { perfectsLine } from './logic.js';
import { STREAK } from './tuning.js';
import { reachedLine } from './districts.js';

// the logo's cache key — P5B: THE END SCREEN = FREEFALL's: the owner's "DRIFT" lettering KEYED off its black (assets/sideways/title/
// logo-end-780 / -1170.webp — an alpha channel, made by scripts/build-sideways-assets.py --only=title from the title's own crop): it sits on
// the dimmed scene as FREEFALL's lettering does — no plate, no blend — at FREEFALL's srcset (780 for a 2× phone, 1170 for a 3×)
export const LOGO_REV = 2;
const art = w => new URL(`../../../assets/sideways/title/logo-end-${w}.webp?v=${LOGO_REV}`, import.meta.url).href;
export const LOGO_URL = art(780);
/** the SHARE CARD's logo (card.js — 860 px on its dark night glass): the title's own full-size crop, light on pure black (unchanged since P4A) */
export const CARD_LOGO_URL = new URL('../../../assets/sideways/title/logo.webp?v=1', import.meta.url).href;
const LOGO_ATTRS = { width: '780', height: '169', sizes: '(max-height: 680px) 180px, (max-height: 760px) 200px, min(330px, 62vw)', srcset: `${art(780)} 780w, ${art(1170)} 1170w`, src: art(780) };
const whole = n => Math.max(0, Math.floor(Number(n) || 0));
const say = n => whole(n).toLocaleString('en-US');
/** the mode's words under the logo: SOLO (4B: MATCH) */
export const modeWords = (mode = 'solo') => (mode === 'match' ? 'MATCH' : 'SOLO');
let warmImg = null;
/** the logo is fetched + DECODED during play (FREEFALL F5C): the end screen's image paints in its first frame */
export function warmLogo() {
  if (warmImg || typeof Image !== 'function') return;
  try { warmImg = new Image(); warmImg.sizes = LOGO_ATTRS.sizes; warmImg.srcset = LOGO_ATTRS.srcset; warmImg.src = LOGO_ATTRS.src; if (warmImg.decode) warmImg.decode().catch(() => {}); } catch { /* polish */ }
}
/** THE LOGO HEADER: the DRIFT lettering (keyed — no plate) + the mode */
export function endLogo(mode = 'solo') {
  const m = modeWords(mode);
  return h('div.sw-ec-logo', { role: 'heading', 'aria-level': '1', 'aria-label': `Sideways, ${m.toLowerCase()}` },
    h('img.sw-ec-logo-img', { alt: '', decoding: 'sync', fetchpriority: 'high', draggable: 'false', ...LOGO_ATTRS }),
    h('div.sw-ec-mode', { 'aria-hidden': 'true' }, m));
}
/** THE AVERAGE's words beside YOUR BEST (JAYWALK's JT2 — core/board-avg.js): "AVG 62" · fewer than 5 counted runs / not known: "AVG —" */
export const avgWords = avg => (avg == null || avg === '' || !Number.isFinite(Number(avg)) ? 'AVG —' : `AVG ${say(avg)}`);
/** YOUR BEST's line: "YOUR BEST 88 · AVG 62" · a NEW BEST = its own line "NEW BEST · 88" (the AVG under it) · no best yet = '' */
/** P4D — HOT STREAK's line with the run's stats: a match "BEST STREAK 12" · U1, SOLO: "STREAK 12", "STREAK 12 · YOUR LONGEST" when it beats
 *  this phone's own (lines.js#longestStreak) · under HOT (3) = '' (hidden) */
export const streakWords = (n, longest = null) => { const v = whole(n); return v < STREAK.at[0] ? '' : longest === null ? `BEST STREAK ${say(v)}` : `STREAK ${say(v)}${longest ? ' · YOUR LONGEST' : ''}`; };
/** THE CARDS PASS (docs/sideways.md "THE CARDS"): a card the run unlocked — the SERVER's answer (its `items`, named for their owner by its
 *  `show`) → "NEW CARD · GOLD RUSH", ONE gold line a card (a card's accent; no pill) + the achievement chime once */
export const SW_CARDS = Object.freeze(['card-goldrush', 'card-shakedown', 'card-endofline']);
export const cardLines = (items, nameOf = () => '') => (Array.isArray(items) ? items : []).filter(id => SW_CARDS.includes(id)).map(id => `NEW CARD · ${nameOf(id) || 'A SIDEWAYS CARD'}`);
export function showCards(box, items) {
  if (!box || !cardLines(items).length) return;
  lazyImport(import('../../core/items.js'), '../../core/items.js').then(m => m.ITEM, () => ({})).then(I => {
    box.replaceChildren(...cardLines(items, id => I[id] && I[id].name).map(t => h('div.sw-ec-card', t)));
    if (!box.dataset.chimed) { box.dataset.chimed = '1'; lazyImport(import('../../audio/progress-sfx.js'), '../../audio/progress-sfx.js').then(m => m.pgSfx('achievement')).catch(() => {}); }
  });
}
export const bestWords = (best, isNew) => { const v = whole(best); return !v ? '' : isNew ? `NEW BEST · ${say(v)}` : `YOUR BEST ${say(v)}`; };

/**
 * endCard({ header }) → { el, header(mode), set({ words, corners, perfects, streak, reached (the stage the run ended in — THE DISTRICTS) }), close(text — SO CLOSE), best(value, isNew, avg), checked(), would(text), note(text), hint(text) }
 *   header: 'solo' = the card wears THE LOGO itself (the test page); none = the console's frame shows it (the cartridge)
 */
export function endCard({ header = '' } = {}) {
  const cause = h('div.sw-ec-cause'), n = h('div.sw-ec-n'), cap = h('div.sw-ec-cap', 'CORNERS'), pf = h('div.sw-ec-pf'), skL = h('div.sw-ec-sk'), bestL = h('div.sw-ec-best'), avgL = h('div.sw-ec-avg'), wouldL = h('div.sw-ec-would'), noteL = h('div.sw-ec-note'), hintL = h('div.sw-ec-hint');
  // THE DISTRICTS — BRAGGING: ONE line under the stats, "REACHED THE SNOW" (the furthest weather zone — the judge's own stage; none in CLEAR)
  const reachL = h('div.sw-ec-reach'), cardsL = h('div.sw-ec-cards'), stats = h('div.sw-ec-stats', pf, skL);
  const hd = header ? h('div.sw-ec-hd', endLogo(header)) : null;
  // (N PERFECTS + the streak in one box: SOLO = "12 PERFECTS · STREAK 14", ONE line (U2 — .is-one); with YOUR LONGEST, and a match: two — css .sw-ec-stats)
  const el = h('div.sw-ec', hd, cause, n, cap, stats, reachL, cardsL, hintL, bestL, avgL, noteL, wouldL);
  // U1 — SO CLOSE takes the REACHED line's place (lines.js#closeLine) — never beside NEW BEST, never beside THE FIRST-PLAY HINT
  let far = '', near = '', isBest = false;
  const reach = () => { const c = isBest || hintL.textContent ? '' : near; reachL.textContent = c || far; reachL.classList.toggle('is-close', !!c); };
  return {
    el,
    header(mode) { if (hd) hd.replaceChildren(endLogo(mode)); },
    set({ words, corners, perfects, streak = 0, longest = null, reached = -1 }) {
      const c = whole(corners);
      cause.textContent = words || '';
      n.textContent = String(c); n.setAttribute('aria-label', String(c)); n.dataset.dg = String(String(c).length);
      cap.textContent = c === 1 ? 'CORNER' : 'CORNERS';
      pf.textContent = perfectsLine(perfects);
      skL.textContent = streakWords(streak, longest); skL.classList.toggle('is-long', !!longest); stats.classList.toggle('is-one', longest === false);   // (P4D — hidden under 3)
      far = reachedLine(reached); near = ''; reach();
    },
    /** U1 — SO CLOSE: its line · '' = the REACHED line */
    close(text) { near = text || ''; reach(); },
    best(value, isNew, avg = null) {
      const v = whole(value), nb = !!isNew && v > 0, av = v ? avgWords(avg) : '', text = bestWords(v, nb);
      bestL.textContent = av && !nb ? `${text} · ${av}` : text;
      avgL.textContent = av && nb ? av : '';
      bestL.classList.toggle('is-new', nb); el.classList.toggle('is-new', nb);
      isBest = nb; reach();
    },
    /** a HELD run (THE HOLD — the server's `hd`): it says so under YOUR BEST (JAYWALK's words) */
    checked() { if (!el.querySelector('.sw-ec-chk')) avgL.after(h('div.sw-ec-chk', 'YOUR SCORE IS BEING CHECKED')); },
    /** THE SWITCH OFF (the owner's phone): the would-be line — WOULD COUNT · 41 CORNERS · +120 XP */
    would(text) { wouldL.textContent = text || ''; },
    /** FIX A — S7: a run NOT COUNTED / CUT / kept off THE BOARD says so — ONE plain line (endWords' cases: final.js#noteFor) */
    note(text) { noteL.textContent = text || ''; },
    /** THE CARDS PASS: the server's answer's `items` → its NEW CARD lines (showCards) */
    cards(items) { showCards(cardsL, items); },
    /** FIX B — S20: THE FIRST-PLAY HINT — one calm line (lines.js#hintFor) · '' = none */
    hint(text) { hintL.textContent = text || ''; reach(); },
  };
}
