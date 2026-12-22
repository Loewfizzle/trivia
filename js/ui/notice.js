// THE CONSOLE NOTICE (BREACH P4b — the owner, via the city chat, Dec 20 8:55 am — docs/title.md "THE CONSOLE NOTICE"): ONE pop-up every player sees
// ONCE on the city — a single row (id · from · until · title · lines) that a later notice REPLACES (a new id = shown once more). Shown from `from`
// (the server's clock) until `until`, after the boot, on the city only — never over a game, a room, a daily or another sheet (it waits, like SAVE
// YOUR KEY: profile/keypop.js#KEYPOP_COVERED); seen per phone (`ns:notice` = the last id seen — storage that fails = SEEN, never a sheet at every
// visit). The sheet = the kit's WHAT'S NEW (games/kit/whats-new.js — THE SHEET + ONE pink GOT IT). A LAZY chunk (screens/title.js — never a boot import).
import { serverNow } from '../firebase.js';
import { state } from '../store.js';
import { turnAt } from '../core/week.js';
import { BREACH_SWITCH } from '../core/alt-pairs.js';
import { lazyImport } from './lazy-import.js';

const DAY = 86_400_000;
/** THE ONE ROW — the text in ONE place (the owner may still tweak it). Its claims checked against the code at P4b's push: BREACH / HIGH RISE
 *  alternate from BREACH_SWITCH; the place bonus (+15 · +10 · +5) + the no-cap curves start at daily-points.js#RESCORE_DAY / PLACE_FROM (the
 *  same Monday); a daily's weekly board = the average of its best days (weekly.js) */
export const NOTICE = Object.freeze({
  id: 'breach-live-1',
  from: turnAt(BREACH_SWITCH),
  until: turnAt(BREACH_SWITCH) + 7 * DAY,
  date: 'MON DEC 21',
  title: 'NEW THIS WEEK',
  lines: Object.freeze([
    // (CITY PASS 2 — ONE RULE FOR EVERY PAIR, the owner Dec 20 5:33 pm: every paired daily takes turns from the same Monday — alt-pairs.js#PAIRS_SWITCH)
    [{ b: 'BREACH IS NOW A DAILY' }, ' — It takes turns with HIGH RISE, and from today every paired daily takes turns, every other day. One life: crack as much of the code as you can.'],
    // (CITY FIX PASS 1 — the inbox, Dec 20 5:32 pm: + HIGH RISE's twist + A NEW LOOK; the scoring line trimmed so five sections read without
    //  scrolling. The twist line says ONE of three — written when dayTwist avoided only the previous CALENDAR day (Dec 22 + Dec 24 were both GOLD
    //  FLOORS); HIGH RISE — THE TWIST REPEAT FIX (Dec 21) made it the previous HIGH RISE day's, so the line stays true either way. COAST CLEAR — THE RADAR (Dec 20–21): the second new look IS on main
    //  now (docs/coastclear.md "THE RADAR" — it ships in the same push as this line), so A NEW LOOK names both)
    [{ b: 'HIGH RISE GETS A DAILY TWIST' }, ' — Every HIGH RISE daily now plays one twist: GOLD FLOORS, WIDE LOAD or NIGHT SHIFT.'],
    [{ b: 'HOW THE DAILIES SCORE' }, ' — Your result becomes points, and a great run can now go past 100. From today the top three on each daily earn a bonus: +15 for 1st, +10 for 2nd, +5 for 3rd. Your weekly board is the average of your best days.'],
    [{ b: 'A NEW LOOK' }, ' — THE PASSWORD and COAST CLEAR both have a whole new look. Take a look.'],
    [{ b: 'COMING SOON' }, ' — New games are on the way. Stay tuned.'],
  ]),
});
const KEY = 'ns:notice';
const store0 = () => { try { return globalThis.localStorage || null; } catch { return null; } };
/** PURE: is the notice due at `now` for a phone whose last seen id is `seen`? (a storage that fails = seen: `seen` undefined → not due) */
export const noticeDue = (row, now, seen) => !!row && seen !== undefined && seen !== row.id && now >= row.from && now < row.until;
const seenNow = (store = store0()) => { try { return store ? store.getItem(KEY) : undefined; } catch { return undefined; } };
const mark = (id, store = store0()) => { try { if (store) store.setItem(KEY, id); } catch { /* seen anyway: never at every visit */ } };

let waitT = 0, open = false;
/** the city, a moment after its reveal: the notice if due — waits while a game / a room / a daily / another sheet is up (`busy`: a legend) */
export async function maybeNotice({ busy = null, now = serverNow() } = {}) {
  clearTimeout(waitT);
  if (open || !noticeDue(NOTICE, now, seenNow())) return false;
  const { KEYPOP_COVERED } = await lazyImport(import('../profile/keypop.js'), '../profile/keypop.js', import.meta.url);
  // (HIGH RISE — THE TWIST REPEAT FIX, Dec 21 — the cloud's e2e-presence red: an INVITE LINK (?room= — state.invite, cleared at the join or the
  //  leave) is a room on its way: the notice opened over it 5.2 s after the reveal and a guest's JOIN tap landed on the sheet — it waits for it too)
  const blocked = () => !!state.code || !!state.invite || state.view === 'setup' || !!state.daily || !!document.querySelector(KEYPOP_COVERED) || !!(busy && busy());
  // (THE DAILIES — BUG HUNT, Dec 21: asked again once its files are in — on a slow line a daily opened meanwhile got the sheet on top)
  if (blocked() || !(await openNotice(NOTICE, blocked))) { if (!open) waitT = setTimeout(() => maybeNotice({ busy }), 2500); return false; }
  return true;
}
/** the sheet itself (the shots + the tests open it directly) — seen as it opens */
export async function openNotice(row = NOTICE, blocked = null) {
  const [{ openWhatsNew }, { loadSheet }] = await Promise.all([lazyImport(import('../games/kit/whats-new.js'), '../games/kit/whats-new.js', import.meta.url), lazyImport(import('../games/lazy-view.js'), '../games/lazy-view.js', import.meta.url)]);
  await loadSheet('kit');
  if (blocked && (open || blocked())) return false;
  mark(row.id);
  open = true;
  openWhatsNew({ game: 'console', date: row.date, title: row.title, lines: row.lines, onClose: () => { open = false; } });
  return true;
}
