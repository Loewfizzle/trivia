// SIDEWAYS — WHAT'S NEW (THE CARDS PASS, Dec 18 — docs/sideways.md "WHAT'S NEW"): SIDEWAYS's use of THE KIT's sheet (js/games/kit/whats-new.js
// — FREEFALL's way): ONE card, "NEW ON THE ROAD", four short lines, each with a tiny icon drawn in CSS (no pills — css/sideways.css .sw-wn-*),
// read at 390 pt unzoomed; ONE tap closes it (GOT IT · the scrim · a swipe · Esc). No hero, no animation. Seen ONCE a device (`ns:wn:sideways`
// — stage.js#wnStore; storage that fails = seen). A LAZY chunk: stage.js opens it on a SOLO stage's title (the cartridge's — never a match,
// never the daily: they never ask) — `?whatsnew=1` on /sideways-play = a device that never saw it.
import { h } from '../../ui/dom.js';
import { openWhatsNew as openKit } from '../kit/whats-new.js';

export const WN_DATE = 'DEC 18';
/** [the icon, the bold words, the rest] */
export const WN_LINES = Object.freeze([
  ['gem', 'GOLD GEMS', ' — grab them for +1 corner'],
  ['blink', 'CARS BLINK', ' before they change lanes'],
  ['amber', 'SEMIS FLASH AMBER', ' before they brake'],
  ['cards', '3 NEW CARDS', ' to earn'],
]);
const icon = k => h(`span.sw-wn-ic.sw-wn-${k}`, { 'aria-hidden': 'true' }, k === 'blink' ? [h('i'), h('i')] : k === 'cards' ? [h('i'), h('i'), h('i')] : []);
/** open it → the sheet */
export function openWhatsNew({ onClose = null } = {}) {
  return openKit({ game: 'sideways', date: WN_DATE, title: 'NEW ON THE ROAD', lines: WN_LINES.map(([k, b, t]) => [icon(k), h('span.sw-wn-t', h('b', b), t)]), onClose });   // (the icon + ONE text block: the words wrap as one)
}
