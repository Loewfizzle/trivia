// BREACH — THE FILE (P3 — docs/breach.md "THE WIN"): the ONE function a win asks for its file: { n (FILE n), of (6), img, coords }.
// P4 POINTS IT AT THE SERVER (`setSource`): the server keeps each player's seen list and picks an unseen place at random at each win —
// the places + their real coordinates live THERE only, never in this public repo or any shipped file (THE PUBLIC REPO RULE). Until then
// the lab cycles FILE 1 … 6 on this phone with STAND-IN coordinates in the real format (every digit 0).
export const OF = 6;
/** the stand-in: the real format (degrees ° minutes ' seconds " + the hemisphere), every digit 0 */
export const STAND_IN = Object.freeze(['00°00\'00"N', '000°00\'00"W']);
export const picture = n => `assets/breach/file-${n}.webp`;
let source = n => Promise.resolve({ n, of: OF, img: picture(n), coords: STAND_IN.slice() });
/** the file of a win (`n` = the lab's own pick; P4's source ignores it) */
export const fileFor = n => source(Math.max(1, Math.min(OF, Math.round(n) || 1)));
/** P4: the server's answer instead of the stand-in */
export function setSource(fn) { source = fn; }
/** the coordinates as ONE line to copy (degrees, minutes, seconds + the hemisphere, the two halves with one space: Google Maps reads it) */
export const copyText = coords => coords.join(' ');
