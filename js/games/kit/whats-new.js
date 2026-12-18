// THE KIT — WHAT'S NEW (MAGMA B, Dec 17 — docs/cartridge.md "WHAT'S NEW"): a game's ONE-TIME "what changed" sheet, REUSABLE — the game, its
// update's date ("UPDATED · DEC 17"), a title, a few short lines and an optional HERO (a live picture the game draws itself into the box —
// it is told when the sheet closes). Seen PER GAME + UPDATE ID (`ns:wn:<game>` holds the last id this phone saw — a new id shows it once
// more); storage that fails = SEEN (never a sheet at every visit), never a throw. THE SHEET (ui/sheet.js) + THE NEON TUBE's look (ONE pink
// GOT IT — the .btn markup: a game's test page never takes ui/components.js). A LAZY chunk with its caller (FREEFALL: whatsnew.js).
// Styles: css/kit.css "WHAT'S NEW" (prefix gk-wn).
import { h } from '../../ui/dom.js';
import { openSheet } from '../../ui/sheet.js';

const KEY = game => `ns:wn:${game}`;
const store0 = () => { try { return globalThis.localStorage || null; } catch { return null; } };
/** has this phone seen `game`'s update `id`? — storage that fails (or none) = seen */
export function wnSeen(game, id, store = store0()) { try { return !store || store.getItem(KEY(game)) === String(id); } catch { return true; } }
/** this phone has seen it now → true when kept */
export function wnMark(game, id, store = store0()) { try { if (!store) return false; store.setItem(KEY(game), String(id)); return true; } catch { return false; } }
/** a caller's memory of it ({ seen, mark } — the stage's `whatsNew` option) */
export const wnMemory = (game, id, store) => ({ seen: () => wnSeen(game, id, store === undefined ? store0() : store), mark: () => { wnMark(game, id, store === undefined ? store0() : store); } });

/** a line: a string, or parts — strings + { b: 'BOLD' } + an element of the game's own (SIDEWAYS's icons — THE CARDS PASS) */
const line = l => h('p.gk-wn-line', ...(Array.isArray(l) ? l : [l]).map(x => (x && x.nodeType ? x : x && typeof x === 'object' ? h('b', x.b) : String(x))));

/**
 * open it → the sheet (a swipe, the scrim, Esc or GOT IT close it). `hero(box)` draws into the box and returns its stop() — called once
 * when the sheet closes (a loop never runs behind a closed sheet).
 */
export function openWhatsNew({ game, date, title, lines = [], hero = null, onClose = null } = {}) {
  let s = null, stop = null;
  const ok = h('button.btn.btn-primary.btn-block.gk-wn-ok', { type: 'button' }, h('span', 'GOT IT'));
  ok.addEventListener('click', () => s && s.close());
  const box = hero ? h('div.gk-wn-hero', { 'aria-hidden': 'true' }) : null;
  const body = h('div.gk-wn', box, ...lines.map(line), ok);
  s = openSheet({ title, kicker: `UPDATED · ${date}`, body, cls: `gk-wn-sheet gk-wn-${game}`, onClose: () => { const f = stop; stop = null; try { if (f) f(); } catch { /* gone */ } if (onClose) onClose(); } });
  if (hero) { try { stop = hero(box) || null; } catch { stop = null; } }
  return s;
}
