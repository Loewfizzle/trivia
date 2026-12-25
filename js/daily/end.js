// THE DAILY KIT — THE END SCREEN's shared parts (DM1 — FABLE REVIEW #1, 10): the finish recorded (a lost signal retried, backed off — a
// retry is free: the server keeps the first finish), the "NEXT … IN 13:39:21" countdown to 4 am Eastern on the server's clock, the SHARE +
// countdown + record block every daily's end screen closes with, the headline that shrinks to its line, and SHARE's plain-line fallback.
// A game keeps its own headline, numbers and picture (its classes keep its prefix — `pw-` / `cc-`).
import { h } from '../ui/dom.js';
import { tubeButton } from '../ui/components.js';
import { streakDay } from '../core/streak.js';
import { msToTurn, fmtCountdown } from './clock.js';
import { backDay, backWord } from './back-day.js';
import { lazyImport } from '../ui/lazy-import.js';

// (an error worth another try — js/daily/retry.js, PURE: the shared rule)
import { retryable } from './retry.js';
export { retryable };

/** the score to the server: up to `tries` times, backed off by `wait` (the view's — it never resolves once the view is gone) → { ok, resp } */
export async function recordFinish(finish, { wait, alive = () => true, tries = 4 } = {}) {
  for (let t = 0; t < tries && alive(); t++) {
    try { return { ok: true, resp: await finish() }; } catch (e) {
      if (!retryable(e)) break;
      await wait(800 * (t + 1));
    }
  }
  return { ok: false, resp: null };
}

/** … a daily that takes turns (COAST CLEAR): the day it is really back, never a clock that runs to a day it does not play: "NEXT HARBOR: SATURDAY" */
export function tickBack(el, { id, now, day, open, next, alive = () => true }) {
  const paint = () => { const d = day(), t = streakDay(now()), text = t >= backDay(id, d) ? open : `${next}: ${backWord(id, d).toUpperCase()}`; if (el.textContent !== text) el.textContent = text; };
  paint(); const n = setInterval(() => { if (!alive()) clearInterval(n); else paint(); }, 1000); return n;
}
/** "NEXT HARBOR IN 13:06:44", ticking each second on the server's clock (`now()`); a run that crossed the turn (DFIX1): `open` → the interval */
export function tickTurn(el, { now, day, open, next, alive = () => true }) {
  const paint = () => {
    const t = now();
    el.textContent = day() < streakDay(t) ? open : `${next} ${fmtCountdown(msToTurn(t))}`;
  };
  paint();
  const id = setInterval(() => { if (!alive()) clearInterval(id); else paint(); }, 1000);
  return id;
}

/** the block under a daily's result: the countdown, the quiet record line, then the dailies' ONE ending (THIS WEEK, the owner, Nov 29 — every daily's
 *  end screen, the same two buttons in the same place): SHARE, and under it BACK TO THE DAILIES (the screen's one main) → { el, next, rec }.
 *  onBack(true) = the daily screen's: TODAY, this ticket's ADMITTED stamp coming down (no host that can go back → SHARE alone) */
export function endActions(prefix, { onShare, onBack = null, rec = '' } = {}) {
  const next = h(`div.${prefix}-end-next`);
  const recEl = h(`div.${prefix}-end-rec`, { 'aria-live': 'polite' }, rec);
  const el = h(`div.${prefix}-end-actions`, next, recEl, h('div.dy-endfoot',
    tubeButton('SHARE', { kind: 'secondary', block: true, cls: `${prefix}-share`, attrs: { 'data-gesture': true }, onClick: () => onShare() }),
    onBack ? backToDailies(() => onBack(true)) : null));
  return { el, next, rec: recEl };
}
/** BACK TO THE DAILIES — the end screen's last button (HIGH RISE's + FREEFALL's + JAYWALK's daily cards draw the same one) */
const backToDailies = onClick => tubeButton('BACK TO THE DAILIES', { kind: 'main', block: true, cls: 'dy-endback', attrs: { 'data-press': true, 'data-pad': 'b' }, onClick });
/** the line the record shows only once every try failed */
export const NOT_RECORDED = 'NOT RECORDED · NO SIGNAL';

/** a headline shrinks to its line (never wraps, never clips) */
export function fitTitle(el) {
  const max = parseFloat(getComputedStyle(el).fontSize) || 40;
  let size = max;
  el.style.fontSize = '';
  for (let i = 0; i < 12 && el.scrollWidth > el.clientWidth + 1 && size > 18; i++) { size -= 2; el.style.fontSize = `${size}px`; }
}

/**
 * PFIX-3 (FABLE REVIEW 2 — S11) — A DAILY's SHARE, BUILT BEFORE THE TAP: endShare(make, lineOf, key?) → { warm(), send() }. `make()` (async →
 * { cv, name, line } — the game's share.js, lazy + its drawing) runs when the END SCREEN shows (`warm()`); the tap (`send()`) opens the share
 * sheet at once with the ready file (js/daily/share.js#prepShare: one send at a time; no file sharing → the card SHOWN in a sheet, PRESS AND
 * HOLD TO SAVE). `key()` (the look) changing → the card is made again. A card that can't be made → the plain line, as before.
 */
export function endShare(make, lineOf, key = () => '') {
  let H = null, at = null, busy = false;
  const handle = async () => {
    const k = key();
    if (!H || k !== at) { const S = await lazyImport(import('./share.js'), './share.js', import.meta.url); at = k; H = S.prepShare(make); }
    return H;
  };
  return {
    warm() { handle().then(x => x.warm()).catch(() => {}); },
    async send() {
      if (busy) return 'busy';
      busy = true;
      try {
        let how = 'failed';
        try { how = await (await handle()).send(); } catch (e) { console.warn('[share]', e); }
        if (how !== 'failed') return how;
        try { const line = lineOf(); if (navigator.share) await navigator.share({ text: line }); else await navigator.clipboard.writeText(line); } catch { /* the user closed it */ }
        return 'line';
      } finally { busy = false; }
    },
  };
}

/** SHARE: the game's share card (lazy — `load()` imports + shares it); if that fails, the plain line through the share sheet (or copied) */
export async function shareOrLine(load, line) {
  try { return await load(); } catch {
    try { if (navigator.share) await navigator.share({ text: line }); else await navigator.clipboard.writeText(line); } catch { /* the user closed it */ }
    return 'line';
  }
}

/** THE MUSIC FOLLOWS THE LOOK (PW2 / CC2): DAY = the day deck, NIGHT = the evening deck; the console re-reads it on a look change (app.js) */
export const lookMusic = () => [typeof document !== 'undefined' && document.body && document.body.dataset.look === 'day' ? 'mood:day' : 'mood:evening', 'menu'];
