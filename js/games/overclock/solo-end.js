// OVERCLOCK — A SOLO RUN'S END (OC SOLO — BUG HUNT, Dec 22; docs/overclock.md "OC SOLO — BUG HUNT"): ONE number for the end screen + the share
// card — THE SERVER's, once it has answered — and the one line a run that does not count gets. PURE but for the number's own element (tests/oc-solo-scores.test.mjs).

import { lazyImport } from '../../ui/lazy-import.js';

/** the one plain line of a solo run that is NOT counted (SIDEWAYS' words — sideways/screen.js#NOT_COUNTED) */
export const NOT_COUNTED = Object.freeze({
  net: 'NOT COUNTED — NO LINE TO THE BOARD',        // THE GO never came back: the run was played unproven (game.pv absent)
  lost: 'NOT COUNTED — PART OF IT NEVER ARRIVED',   // a challenge's leaf never reached the server
  old: 'NOT COUNTED — THE GAME WAS UPDATED',        // a deploy in the middle of the run: the server's pools no longer have an item it dealt
  late: 'NOT COUNTED — IT CAME IN TOO LATE',
  check: 'NOT COUNTED — THE CHECK REFUSED IT',
});
const aloneIn = game => Object.keys((game && game.participants) || {}).length === 1;
/** a solo run whose GO never came: it pays nothing (index.js#start) */
export const unprovenRun = game => aloneIn(game) && game.pv !== 1;
/** the line for this run: `o` = the server's answer (profile/queue.js) or null · '' = none (it counted, or nothing is known yet) */
export function noteFor(game, o = null, score = 1) {
  if (!aloneIn(game)) return '';
  if (unprovenRun(game)) return NOT_COUNTED.net;
  if (!o || !(score > 0)) return '';                 // (a run that scored nothing has nothing to count)
  if (o.none) return !o.error ? '' : o.error === 'too_old' ? NOT_COUNTED.late : NOT_COUNTED.check;
  if (o.skip === 'empty') return NOT_COUNTED[o.nc] || NOT_COUNTED.check;
  return o.skip === 'overlap' ? NOT_COUNTED.check : '';
}

// THE SERVER's SCORE of a run (victory.js hears it; share.js draws it)
let srv = { m: '', sc: null };
export const setServerScore = (m, sc) => { srv = { m: String(m || ''), sc: Number(sc) }; };
export const serverScore = m => (srv.m && srv.m === String(m || '') && Number.isFinite(srv.sc) ? srv.sc : null);

/** the server's answer for this run, waited for at most `ms` while its report is on its way (share.js) → o | null */
export async function answerOf(game, state, ms) {
  const Q = await lazyImport(import('../../profile/queue.js'), '../../profile/queue.js', import.meta.url).catch(() => null);
  if (!Q || !state || !state.code) return null;
  const k = Q.matchKey(state.code, game.matchId), had = Q.outcomeFor(k);
  if (had || !Q.pending(k)) return had;
  return new Promise(r => { const off = Q.onOutcome((kk, o) => { if (kk === k) end(o); }), t = setTimeout(() => end(null), ms); function end(o) { clearTimeout(t); off(); r(o); } });
}

/** THE BIG NUMBER: counts up to the phone's own sum, and to the server's the moment it is known — a count-up still running is turned to it,
 *  never left to write the old number back. countUp(el, from, to, ms) → its stop (ui/components.js) */
export function soloNumber(el, { countUp, fmt, now = () => performance.now(), ms = 1400 }) {
  let to = 0, stop = null, ends = 0, begun = false;
  return {
    get value() { return to; },
    aim(v) { to = v; },                              // (before the count: what it will count to)
    count() { begun = true; ends = now() + ms; stop = countUp(el, 0, to, ms); },
    still() { begun = true; el.textContent = fmt(to); },
    set(v) {
      if (v === to) return;
      to = v;
      if (!begun) return;
      const left = ends - now();
      if (stop) stop();
      if (left > 80) stop = countUp(el, Number(String(el.textContent).replace(/[^\d-]/g, '')) || 0, to, left);
      else { stop = null; el.textContent = fmt(to); }
    },
  };
}
