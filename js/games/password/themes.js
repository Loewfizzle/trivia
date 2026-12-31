// THE PASSWORD BY DAY — THE TWO DAY LOOKS (the owner, Dec 30 — docs/password.md "NORDHOUSE"): THE JAPANESE MORNING and NORDHOUSE (word one THE BEACH, word two THE BONFIRE). By night both days look
// alike. ONE ROW A LOOK holds everything that differs: the pictures, the sign + its box, the frame, the headline, the skin (`id` = data-th on the screen's root: css/password.css "NORDHOUSE"), the
// names, the tag's widths, the foot's colour, what lives round the board (true = life.js, 'nordhouse' = nh-life.js), the background sound's scenes, the moments' sounds, the share card, the credits. The pictures keep the names front-day +
// back-day in both (the code asks for "-day"). A look loads only its own files. PURE: node's tests read it.
//   themeOf(day) → 'japan' | 'nordhouse'      THEMES[id] → the row
import { PICS, PLAQUE, HEADS, PX_PT } from './art.js';
import { NH_PICS, NH_SIGN, NH_FRAME, NH_HEADS } from './nordhouse-set.js';
import { dayNum } from '../../core/streak.js';

/** NORDHOUSE's first day ('dYYYYMMDD'), then every second day: the two looks take turns, a day each (the owner, Dec 31). Set once: a later pass leaves it alone. null = OFF */
export const FROM = 'd20270101';
const numOf = day => { const m = /^d?(\d{4})-?(\d{2})-?(\d{2})$/.exec(String(day || '')); return m ? dayNum(`d${m[1]}${m[2]}${m[3]}`) : NaN; };
/** PURE: a run's OWN day → its look (never the clock: an open run keeps its look past 4 am) */
export function themeOf(day, from = FROM) {
  const n = numOf(day) - numOf(from);
  return n >= 0 && n % 2 === 0 ? 'nordhouse' : 'japan';
}

export const THEMES = Object.freeze({
  japan: Object.freeze({
    id: 'japan', pics: PICS, sign: PLAQUE, frame: null, heads: HEADS, names: Object.freeze(['THE GARDEN', 'THE SHRINE']), tag: null, foot: '#0f0504',   // (tag null = fit.js#TAG_DAY)
    melt: false, slide: false, life: true, bed: Object.freeze({ front: 'garden', back: 'shrine' }), sounds: null,                                        // (sounds null = sfx.js's own table: the gate, the bell, the koto)
    card: null,                                                                                                                                         // (share.js#DAY_CARD: the garden's)
    credits: Object.freeze(['Yuji Boku', 'Yuji Syuku', 'Japanese morning']),
  }),
  nordhouse: Object.freeze({
    id: 'nordhouse', pics: Object.freeze({ 'front-night': PICS['front-night'], 'back-night': PICS['back-night'], ...NH_PICS }), sign: NH_SIGN, frame: NH_FRAME, heads: NH_HEADS,
    names: Object.freeze(['THE BEACH', 'THE BONFIRE']),
    // (the words' own widths + 28 picture px each side. `clear` = the fire's stones reach to there: at the bonfire the tag stands just right of the middle, 3 pt off them; the long countdown a size smaller)
    tag: Object.freeze({ h: 83 / PX_PT, font: 44 / PX_PT, front: 576 / PX_PT, back: 620 / PX_PT, end: 627 / PX_PT, endFont: 40 / PX_PT, endMin: 12, clear: 333 }), foot: '#0d0f11',
    melt: true, slide: true, life: 'nordhouse', bed: Object.freeze({ front: 'beach', back: 'woods' }), sounds: Object.freeze({ one: 'one', win: 'win', dusk: 'out' }),
    fire: Object.freeze([171, 1873, 900]),                                                                                                              // (LOCKED OUT at the bonfire: the dark stays clear of it, full from 900 px out)
    card: Object.freeze({ from: 40 }),                                                                                                                 // (the share card's crop of the beach, px of the 860-wide picture)
    credits: Object.freeze(['Nordhouse', 'National Park', 'Lac Butgenbach', 'campfire']),
  }),
});
