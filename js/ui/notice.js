// THE CONSOLE NOTICE (BREACH P4b — the owner, via the city chat, Dec 20 8:55 am — docs/title.md "THE CONSOLE NOTICE"): ONE pop-up every player sees
// ONCE on the city — a single row (id · from · until · title · lines) that a later notice REPLACES (a new id = shown once more). Shown from `from`
// (the server's clock) until `until`, after the boot, on the city only — never over a game, a room, a daily or another sheet (it waits, like SAVE
// YOUR KEY: profile/keypop.js#KEYPOP_COVERED); seen per phone (`ns:notice` = the last id seen — storage that fails = SEEN, never a sheet at every
// visit). The sheet = the kit's WHAT'S NEW (games/kit/whats-new.js — THE SHEET + ONE pink GOT IT). A LAZY chunk (screens/title.js — never a boot import).
import { serverNow } from '../firebase.js';
import { state } from '../store.js';
import { turnAt } from '../core/week.js';
import { BORDERLINE_SWITCH } from '../core/alt-pairs.js';
import { lazyImport } from './lazy-import.js';

const DAY = 86_400_000;
/** THE ONE ROW — the text in ONE place (the owner may still tweak it): BORDERLINE goes live (DAILY B; its day = js/core/alt-pairs.js). (Before it: BREACH, Dec 21.) */
export const NOTICE = Object.freeze({
  id: 'borderline-live-1',
  from: turnAt(BORDERLINE_SWITCH),
  until: turnAt(BORDERLINE_SWITCH) + 7 * DAY,
  date: 'MON DEC 28',
  title: 'NEW THIS WEEK',
  lines: Object.freeze([
    [{ b: 'BORDERLINE IS A NEW DAILY' }, ' — Name the country, find the state, know the capital. 20 questions, one try. It takes turns with JAYWALK, every other day. You can still play JAYWALK itself any time.'],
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
