// BREACH — THE FILE (P3 — docs/breach.md "THE WIN"): the ONE function a win asks for its file: { n (FILE n), of (6), img, coords }.
// P4a — THE SECRET FILES: the six photos + their real coordinates live ONLY behind the server now (sealed in the server's own data folder — never served — the key in the
// server's environment — api/_lib/breach-files.js); the server hands ONE to a player whose run it judged a full crack (P4b points this source
// at it: `setSource` — the daily's `ended` answer). THE PUBLIC REPO RULE: no place, no coordinate, no photo of one in the repo or the site.
// The LAB (and only the lab — /breach-test never asks for a file) shows a STAND-IN: a plain generated green grain (assets/breach/standin.webp,
// no place) with STAND-IN coordinates in the real format, FILE 1 … 6 cycled on the phone.
export const OF = 6;
/** the stand-in: the real format (degrees ° minutes ' seconds " + the hemisphere), every digit 0 */
export const STAND_IN = Object.freeze(['00°00\'00"N', '000°00\'00"W']);
/** the stand-in picture (every FILE n in the lab — the real photos are never a file the site serves) */
export const STAND_IN_IMG = 'assets/breach/standin.webp';
export const picture = () => STAND_IN_IMG;
let source = n => Promise.resolve({ n, of: OF, img: picture(n), coords: STAND_IN.slice() });
/** the file of a win (`n` = the lab's own pick; P4b's source — the server's — ignores it) */
export const fileFor = n => source(Math.max(1, Math.min(OF, Math.round(n) || 1)));
/** P4b: the server's answer instead of the stand-in */
export function setSource(fn) { source = fn; }
/** the coordinates as ONE line to copy (degrees, minutes, seconds + the hemisphere, the two halves with one space: Google Maps reads it) */
export const copyText = coords => coords.join(' ');
