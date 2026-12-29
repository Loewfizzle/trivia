// SIDEWAYS — WHAT'S NEW (docs/sideways.md "WHAT'S NEW"): SIDEWAYS's use of THE KIT's sheet (js/games/kit/whats-new.js — FREEFALL's way): ONE
// card, "NEW ON THE ROAD", U10's five short lines (the owner's words, Dec 29: everything new since U3), each with a small icon (no
// pills — css/sideways.css .sw-wn-*), read at 375 pt unzoomed; ONE tap closes it (GOT IT · the scrim · a swipe · Esc). Seen ONCE a device an
// update (`ns:wn:sideways` — stage.js#wnStore; storage that fails = seen). A LAZY chunk: stage.js opens it on a SOLO stage's title (the
// cartridge's — never a match, never the daily: they never ask) — `?whatsnew=1` on /sideways-play = a device that never saw it.
import { h } from '../../ui/dom.js';
import { openWhatsNew as openKit } from '../kit/whats-new.js';

export const WN_DATE = 'DEC 29';
/** [the icon, the bold words, the rest] (~ = a space no line breaks at) */
export const WN_LINES = Object.freeze([
  ['car', 'NEW~CAR, NEW~FIRE, NEW~SOUNDS', ''],
  ['sky', 'THE SKY:', ' sunset by day, starry~night after dark'],
  ['flame', 'GO NUCLEAR:', ' a streak of 10 wakes the sky'],
  ['horn', 'THE ANNOUNCER:', ' can you make him say IMPOSSIBLE?'],
  ['tower', 'TUNNEL CITY:', ' it waits past corner 120'],
]);
const air = s => s.replace(/~/g, '\u00a0'), icon = k => h(`span.sw-wn-ic.sw-wn-${k}`, { 'aria-hidden': 'true' });
/** open it → the sheet */
export function openWhatsNew({ onClose = null } = {}) {
  return openKit({ game: 'sideways', date: WN_DATE, title: 'NEW ON THE ROAD', lines: WN_LINES.map(([k, b, t]) => [icon(k), h('span.sw-wn-t', h('b', air(b)), air(t))]), onClose });   // (the icon + ONE text block: the words wrap as one)
}
