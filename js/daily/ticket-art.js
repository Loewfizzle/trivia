// THE DAILY MODULE — THE TICKET's DRAWN PIECES (DFIX3 — THE PREMIUM TICKET; docs/progression.md "DFIX3"). Shared by THE DAILY SCREEN's ticket
// rows (js/screens/daily.js) and SHARE TODAY's image (js/daily/share-today.js) so the two draw the SAME ticket: a daily's neon art by its
// `ticket` key, the ADMITTED rubber stamp (drawn — a rounded double border + the word, an uneven ink edge from a displacement filter; never a
// glyph, never an emoji), the serial "Nº MMDD" (today's date — the ticket's own number, never a profile number). No pills anywhere.
import { MARKS } from '../core/marks.js';
/** an absolute path's numbers × k (a 100-box mark into the 24-box ticket art) */
const num2 = (n, k) => String(Math.round(Number(n) * k * 100) / 100);
/** (FREEFALL DAILY B — an ARC's rotation + its two flags are never scaled: 'A46 14 0 0 1 96 62' → 'A11.04 3.36 0 0 1 23.04 14.88') */
export const scaleD = (d, k) => d.replace(/([A-Za-z])([^A-Za-z]*)/g, (m, cmd, args) => { let i = -1; return cmd + args.replace(/-?\d+(\.\d+)?/g, n => { i++; return cmd === 'A' && i % 7 >= 2 && i % 7 <= 4 ? n : num2(n, k); }); });
const tube = (d, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true"><g class="t">${d}</g><g class="c">${d}</g></svg>`;
/** a near-white tube (the sneaker's sole + laces) → THE NAVY by day: a light tube vanishes on the cream paper */
export const MARK_NAVY = '#16305c';
const lum = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
export const markDay = col => (/^#[0-9a-f]{6}$/i.test(col) && lum(col) > 0.75 ? MARK_NAVY : col);
/** HIGH RISE DAILY B — a game's mark (core/marks.js) as ticket art: its tubes × 0.24 into the 24 box, each in ITS OWN colour (`--mc` night ·
 *  `--md` day — css/daily.css .mk), the stroke = the mark's own tube width (`w` — HIGH RISE's floor lines sit 8 apart: the house 1.7 would
 *  close them up), a lighter core by night (`.c`) */
function markArt(key) {
  const M = MARKS[key], sw = Math.round((M.w || 7) * 0.243 * 100) / 100;
  // (FREEFALL DAILY B — a tube's own width `t.w` · a mark that names its day OUTLINE (`o` — FREEFALL's ball) keeps its tubes' own colours by day, the
  //  outline under that tube: the game list's rule, ui/mark-svg.js)
  const own = M.tubes.some(t => t.o), wOf = t => Math.round((t.w || M.w || 7) * 0.243 * 100) / 100;
  const paths = M.tubes.map(t => (t.o ? `<path class="mo" d="${scaleD(t.d, 0.24)}" style="--md:${t.o};--msw:${Math.round(((t.w || M.w || 7) + 5) * 0.243 * 100) / 100}"/>` : '')
    + `<path d="${scaleD(t.d, 0.24)}" style="--mc:${t.col};--md:${t.day || (own ? t.col : markDay(t.col))}${t.w ? `;--msw:${wOf(t)}` : ''}"/>`).join('');   // (GLOW WORDS DAILY B: a tube's own `day` ink)
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="mk-svg" style="--msw:${sw}"><g class="mk">${paths}</g><g class="c">${paths}</g></svg>`;
}
/** BREACH's IRIS (THE FABLE REVIEW — the owner, Dec 20): amber, the carved eye's colour in the room — night · day (a deeper amber: 3.6 : 1 on the
 *  cream paper, the dark slit still 4.4 : 1 on it). The ticket (css/daily.css `.br-iris`), SHARE TODAY's section + BREACH's own card read it. */
export const BREACH_IRIS = Object.freeze({ night: '#ffb83d', day: '#b06a00' });
/** BORDERLINE's EARTH (DAILY B — the owner, Dec 24): its OWN blue + green on every ground, only the ticket round it is red. Ring · land, night · day (css/daily.css `.bl-earth`: the day's) */
export const EARTH = Object.freeze({ ring: Object.freeze({ night: '#2f8dff', day: '#1456c8' }), land: Object.freeze({ night: '#46f08a', day: '#1d8a45' }) });
const LAND = [
  'M8.4 15.4Q8.6 15.9 9.1 16.2L9.2 16.2Q9.7 16.5 9.7 17.0L9.8 19.0Q9.9 19.6 10.2 19.7L10.2 19.7Q10.5 19.8 10.9 19.4L14.2 16.3Q14.6 16.0 14.7 15.4L14.7 15.3Q14.8 14.8 14.3 14.5L9.7 12.1Q9.2 11.8 8.7 12.0L8.7 12.0Q8.2 12.2 8.1 12.8L8.0 13.7Q7.9 14.3 8.1 14.8z',
  'M6.7 10.8Q7.1 11.1 7.0 10.6L7.0 10.6Q6.8 10.1 6.3 10.0L6.3 9.9Q5.7 9.8 5.8 9.2L5.8 9.2Q5.9 8.7 6.4 8.6L7.4 8.5Q8.0 8.5 8.3 8.1L9.0 7.3Q9.4 6.8 9.9 6.6L11.1 6.1Q11.7 5.9 11.5 5.4L11.2 4.7Q11.1 4.2 10.6 4.3L8.1 5.2Q7.6 5.4 7.2 5.8L5.5 7.7Q5.1 8.1 5.2 8.7L5.3 9.3Q5.3 9.9 5.8 10.2z',
  'M17.7 6.7Q17.3 6.2 17.6 6.7L17.8 7.2Q18.0 7.6 18.0 8.2L18.0 10.6Q18.0 11.1 18.3 11.5L18.5 11.7Q18.9 12.1 19.4 11.9L19.4 11.9Q19.9 11.8 19.8 11.2L19.3 9.2Q19.1 8.6 18.8 8.2z',
];
/** a ticket's art by its key (config.js#DAILIES `ticket`): THE PASSWORD's door + keyhole · COAST CLEAR's lighthouse + beam · THE DROP's prism ·
 *  JAYWALK's sneaker + HIGH RISE's tower + FREEFALL's ball through the floor (their game marks, multi-colour) · a star */
export const TICKET_ART = {
  password: tube('<path d="M6.6 20.6V4.6c0-.6.5-1.1 1.1-1.1h8.6c.6 0 1.1.5 1.1 1.1v16"/><circle cx="12" cy="10.6" r="1.6"/><path d="M12 12.2v3"/><path d="M4 20.6h16"/>'),
  // THE LIGHTHOUSE (Ben's pick, Dec 26): one drawing, core/marks.js — COAST CLEAR any time wears it too. Solid parts in the ticket's ink, no white core over
  // them; the box = the drawing's real one, so it stands centred; its softer glow + the day's fainter beam: css/daily.css `.tk-lh` (never `cc-lh`: that is COAST CLEAR's win screen, css/coastclear.css — it threw the icon into the middle of the page, Dec 30)
  coastclear: `<svg viewBox="-0.075 0 24.15 24.15" aria-hidden="true" class="tk-lh"><g class="t">${MARKS.coastclear.art.map(p => `<path d="${p.d}" style="${p.w ? `stroke-width:${p.w}` : `fill:var(--tk);stroke-width:${p.edge}${p.a ? `;opacity:var(--lh-beam, ${p.a})` : ''}`}"/>`).join('')}</g></svg>`,
  star: tube('<path d="M12 3.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/>'),
  // THE DROP B — THE DROP's prism (PRISM DROP's own mark, small): a white beam in, the prism in the ticket's ink, the light split OUT in three
  // spectral tubes (red · green · blue — PRISM's mark colours; the `sp` strokes keep their own colours by day too)
  drop: `<svg viewBox="0 0 24 24" aria-hidden="true"><g class="t"><path d="M12 3.2l7.8 15.2H4.2z"/><path d="M0.4 14.8l7-2.4"/></g><g class="c"><path d="M12 3.2l7.8 15.2H4.2z"/><path d="M0.4 14.8l7-2.4"/></g>`
    + `<g class="sp"><path d="M15.6 10.2l8-2.6" stroke="#ff5a6a"/><path d="M16.3 11.6h7.5" stroke="#4fe08a"/><path d="M17 13l6.8 2.8" stroke="#6aa8ff"/></g></svg>`,
  // HIGH RISE DAILY B (the owner, Nov 21): JAYWALK (THE SNEAKER) + HIGH RISE (THE TOWER) = the GAME'S OWN MARK in its OWN colours (markArt)
  jaywalk: markArt('jaywalk'),
  highrise: markArt('highrise'),
  freefall: markArt('freefall'),   // (FREEFALL DAILY B — the ball ablaze through the ring floor: FREEFALL's neon mark D)
  glow: markArt('glow'),           // (GLOW WORDS DAILY B — the 2 × 2 tiles + the swipe: GLOW WORDS' mark, the pair's green)
  sideways: markArt('sideways'),   // (THE SIDEWAYS DAILY A — SIDEWAYS' own mark, THE CHEVRONS; the ink = THE DROP's purple: the pair's slot)
  // BREACH P4b (the owner, Dec 20 1:05 am — the sketch's option 1, the SHAPE only): THE EYE IN THE PYRAMID — the triangle, an almond eye in its
  // lower half, a round iris with a vertical SLIT pupil; the house tubes (1.7, a lighter core by night) for the triangle + the lids — the iris a
  // solid disc in the ink with the slit cut DARK through it (at 34 px a tube ring + a tube slit closed into a pale blob: the pupil must be the
  // darkest thing in the eye, as on the terminal's carved eye). The ink = HIGH RISE's blue (the pair rule — TICKET_INK below).
  // THE FABLE REVIEW (the owner, Dec 20): THE IRIS IS AMBER — the room's eye colour (BREACH_IRIS: night · a deeper amber by day that reads on the
  // cream paper — css/daily.css `.br-iris`); the triangle + the almond outline stay the pair's blue ink; the slit stays dark.
  breach: (() => { const d = '<path d="M12 2.9l9.5 16.9H2.5z"/><path d="M6.4 14.9c3.5-4.3 7.7-4.3 11.2 0-3.5 4.3-7.7 4.3-11.2 0z"/>';
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><g class="t">${d}</g><g class="c">${d}</g>`
      + `<g class="br-iris"><circle cx="12" cy="14.9" r="2.15" style="fill:var(--br-iris, ${BREACH_IRIS.night});stroke:none"/>` + '<path d="M12 13.45v2.9" style="stroke:#04121a;stroke-width:0.95"/></g></svg>'; })(),
};
/** … EARTH: one drawing for the ticket, the week's sheets + lists. The land lies on the ring's ground, filled; the thin light core is the ring's alone, by night */
TICKET_ART.borderline = (() => { const ring = '<circle cx="12" cy="12" r="9.6"'; return `<svg viewBox="0 0 24 24" aria-hidden="true" class="bl-earth"><g class="t">${ring} style="stroke:var(--er, ${EARTH.ring.night});stroke-width:1.8"/>`
  + LAND.map(d => `<path d="${d}" style="fill:var(--el, ${EARTH.land.night});stroke:var(--el, ${EARTH.land.night});stroke-width:0.9"/>`).join('') + `</g><g class="c">${ring} style="stroke:#cfe4ff;stroke-width:0.6"/></g></svg>`; })();
/** THE DROP B — each ticket's INK by its key (the edge, the punched holes, the stub's art, the ADMITTED stamp, its SWEEP segment, its BIG FIVE
 *  name) — night · day; a key not here = the house pink. `stamp` = the stamp's own ink when it differs from the ticket's (night); `stampDay` =
 *  the same by day (DAILY FIX — THE PASSWORD's day stamp: its light blue was the faintest of the set on the cream paper).
 *  HIGH RISE DAILY B — THE RECOLOUR (the owner, Nov 21): COAST CLEAR alien green (was cyan) · THE DROP purple at night too (was PRISM's white —
 *  its pale stamp ink went with it: the stamp = the ticket's ink, as every other) · JAYWALK RED (was the orange) · HIGH RISE electric blue, teal
 *  by day. WHITE stays free for a future daily. */
export const TICKET_INK = {
  password: { night: '#ff5ec4', day: '#2f86ff', stampDay: '#1450c0' },   // (DAILY FIX — the day stamp a deeper blue: the light ink read faintest on cream)
  coastclear: { night: '#9cff7a', day: '#2e9a2a' },
  drop: { night: '#a77bff', day: '#6a3fd0' },
  jaywalk: { night: '#ff4058', day: '#d01f35' },
  highrise: { night: '#4fd6ff', day: '#007f9e' },
  glow: { night: '#9cff7a', day: '#2e9a2a' },   // (GLOW WORDS DAILY A — the owner: the pair shares COAST CLEAR's green)
  sideways: { night: '#a77bff', day: '#6a3fd0' },   // (THE SIDEWAYS DAILY A — the owner: THE DROP's purple — the pair shares one slot's ink, as GLOW WORDS shares COAST CLEAR's green)
  breach: { night: '#4fd6ff', day: '#007f9e' },   // (BREACH P4a — the pair rule: BREACH shares HIGH RISE's electric blue — one slot's ink, as GLOW WORDS + SIDEWAYS share theirs; its ticket art is P4b's)
  freefall: { night: '#ffa53a', day: '#c46c00' },   // (FREEFALL DAILY B — the dailies chat, Nov 28: ORANGE by night, AMBER by day — never yellow: mustard on the cream, and the gold NEW DAILY BEST sits on it)
  borderline: { night: '#ff4058', day: '#d01f35' },   // (BORDERLINE DAILY B — the pair rule: JAYWALK's red; EARTH keeps its own blue + green)
};
export const inkOf = (key, look = 'night') => { const k = TICKET_INK[key]; return k ? (look === 'day' ? k.day : k.night) : look === 'day' ? '#2f86ff' : '#ff6fc8'; };
/** THE TICKET NAME IN ITS OWN COLOUR (the owner, Dec 12 — docs/games/plan.md): a daily's NAME prints in its ticket's ink — by night the bright
 *  ink as it is, by day the day ink DARKENED toward TEXT_NAVY for text (DAILY FIX's PLAY-text rule) ONLY AS FAR AS ITS GROUND NEEDS: the first
 *  1 % step that reads ≥ `min` on `bg` — the ticket's cream paper (a margin over 4.5 for its grain) · the share card's day sky at its DARKEST
 *  stop (its top), so the name reads wherever its section sits. An ink already dark enough stays itself (JAYWALK's red, THE DROP's purple). */
export const TEXT_NAVY = '#0b1630';
export const NAME_GROUND = Object.freeze({ ticket: Object.freeze({ bg: '#f4ecda', min: 4.8 }), share: Object.freeze({ bg: '#9fcdff', min: 4.6 }), own: Object.freeze({ bg: '#8ec6ff', min: 4.6 }) });   // (`own` — THE PASSWORD's + COAST CLEAR's own cards: their day sky's top is a deeper blue)
const chans = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, p, b) => { const x = chans(a), y = chans(b); return `#${x.map((v, i) => Math.round(v * p + y[i] * (1 - p)).toString(16).padStart(2, '0')).join('')}`; };
const lumOf = h => { const [r, g, b] = chans(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrastOf = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const named = new Map();
export function nameInkOf(key, look = 'night', where = 'share') {
  if (look !== 'day') return inkOf(key, 'night');
  const k = `${key}|${where}`;
  if (!named.has(k)) {
    const ink = inkOf(key, 'day'), G = NAME_GROUND[where] || NAME_GROUND.share;
    let out = TEXT_NAVY;
    for (let p = 100; p >= 0; p--) { const c = mixHex(ink, p / 100, TEXT_NAVY); if (contrastOf(c, G.bg) >= G.min) { out = c; break; } }
    named.set(k, out);
  }
  return named.get(k);
}
export const stampInkOf = (key, look = 'night') => { const k = TICKET_INK[key]; return k && look === 'day' && k.stampDay ? k.stampDay : k && k.stamp && look !== 'day' ? k.stamp : inkOf(key, look); };
/** the art's PATHS alone (the share image draws them on its canvas through an SVG image) */
export const TICKET_PATHS = Object.fromEntries(Object.entries(TICKET_ART).map(([k, v]) => [k, /<g class="(?:t|mk)">(.*?)<\/g>/.exec(v)[1]]));

export const STAMP_WORD = 'ADMITTED';
let stampN = 0;
/**
 * THE ADMITTED STAMP (drawn): a 120 × 44 box — a rounded double border + the word, in `currentColor` (the daily's ink); the ink edge made uneven
 * by a tiny displacement of fractal noise (a static filter on a small element — never animated). The stamp is TILTED by its CSS (−8°).
 */
export function stampSvg(word = STAMP_WORD) {
  const id = `dy-stamp-f${++stampN}`;
  return `<svg viewBox="0 0 120 44" aria-hidden="true" class="dy-stamp-svg">`
    + `<filter id="${id}" x="-4%" y="-8%" width="108%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter>`
    + `<g filter="url(#${id})" fill="none" stroke="currentColor" stroke-linejoin="round">`
    + `<rect x="2.5" y="2.5" width="115" height="39" rx="9" stroke-width="3"/>`
    + `<rect x="8" y="8" width="104" height="28" rx="5.5" stroke-width="1.5" opacity="0.9"/>`
    + `<text x="60" y="27.6" text-anchor="middle" fill="currentColor" stroke="none" font-family="'Chakra Petch', system-ui, sans-serif" font-weight="800" font-size="14.5" letter-spacing="2.2">${word}</text>`
    + `</g></svg>`;
}
/** the serial: "Nº 1108" — the day key's MMDD (d20261108 → 1108); a date when there is no key */
export function serialOf(dayKey, now = Date.now()) {
  const m = /^d\d{4}(\d{2})(\d{2})$/.exec(String(dayKey || ''));
  if (m) return `Nº ${m[1]}${m[2]}`;
  const d = new Date(now);
  return `Nº ${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}
/** the date line: "SUN NOV 8" from a day key (its own calendar day — never the phone's zone) */
export function dateLineOf(dayKey, now = Date.now()) {
  const m = /^d(\d{4})(\d{2})(\d{2})$/.exec(String(dayKey || ''));
  const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)) : new Date(now);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', ...(m ? { timeZone: 'UTC' } : {}) }).replace(',', '').toUpperCase();
}
