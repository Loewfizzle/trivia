// SIDEWAYS — WHAT'S NEW (docs/sideways.md "WHAT'S NEW"): SIDEWAYS's use of THE KIT's sheet (js/games/kit/whats-new.js — FREEFALL's way): ONE
// card, "NEW ON THE ROAD", U1's two short lines (the owner's words, Dec 27; THE CARDS PASS had four), each with an icon drawn in CSS (no
// pills — css/sideways.css .sw-wn-*), read at 390 pt unzoomed; ONE tap closes it (GOT IT · the scrim · a swipe · Esc). Seen ONCE a device an
// update (`ns:wn:sideways` — stage.js#wnStore; storage that fails = seen). A LAZY chunk: stage.js opens it on a SOLO stage's title (the
// cartridge's — never a match, never the daily: they never ask) — `?whatsnew=1` on /sideways-play = a device that never saw it.
import { h } from '../../ui/dom.js';
import { openWhatsNew as openKit } from '../kit/whats-new.js';

export const WN_DATE = 'DEC 27';
/** [the icon, the bold words, the rest] */
export const WN_LINES = Object.freeze([
  ['gem', 'FAIRER GEMS:', ' touch one and it counts'],
  ['snow', 'SNOW AND STORM:', ' they come much sooner'],
]);
const icon = k => h(`span.sw-wn-ic.sw-wn-${k}`, { 'aria-hidden': 'true' }, k === 'snow' ? [h('i'), h('i'), h('i')] : []);
/** open it → the sheet */
export function openWhatsNew({ onClose = null } = {}) {
  return openKit({ game: 'sideways', date: WN_DATE, title: 'NEW ON THE ROAD', lines: WN_LINES.map(([k, b, t]) => [icon(k), h('span.sw-wn-t', h('b', b), t)]), onClose });   // (the icon + ONE text block: the words wrap as one)
}
