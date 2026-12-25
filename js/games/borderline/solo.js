// BORDERLINE — SOLO (docs/borderline.md "SOLO"): the same game with one player, as often as you like. Nothing is ranked, nothing leaves the phone. The room's screen (view.js) and the lab (?solo=1) both show this. The clock stands still while
// the page is hidden. The look: a visit's first is any but the last one this phone had, then one step round the circle.
import { createStage } from './stage.js';
import { phoneHad } from './had.js';
import { nextLook, lookBy } from './look.js';

const LOOK = 'bl:look'; let best = 0, wore = null, hinted = false;      // (this visit's: gone with the page)
const last = () => { try { return localStorage.getItem(LOOK); } catch { return null; } }, wear = () => { wore = nextLook(wore, last()); try { localStorage.setItem(LOOK, wore); } catch { /* private mode */ } return lookBy(wore); };
/** o = { sound, paintOn, onBack, stage (the lab's switches) } */
export function mountSolo(host, o = {}) {
  const had = phoneHad();
  return createStage(host, { look: o.look || wear(), paintOn: o.paintOn, sound: o.sound, room: true, goesOn: true, still: true, hint: () => { const first = !hinted; hinted = true; return first; }, had: () => had.had, onHad: (kind, key) => had.add(kind, key), again: 'PLAY AGAIN', leave: 'BACK', onAgain: wear, onHome: () => o.onBack(), endLine: E => { best = Math.max(best, E.right); return `Best tonight: ${best}`; }, ...o.stage });
}
