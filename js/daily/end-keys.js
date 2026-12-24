// THE DAILY KIT — THE END KEYS (DAILIES: TWO END SCREENS — the owner, Dec 24; docs/games/passes/dailies-ends.md): on a PAINTED daily's end screen
// SHARE and BACK TO THE DAILIES are parts of the machine, in the material of its own play controls: the game draws the two buttons (`make`),
// this module gives them what end.js#endActions gives the tubes (SHARE keeps Safari's own gesture; BACK acts on its press + lift; the controller's B),
// the countdown's element + the NOT RECORDED line, and THE TAP GUARD.
import { h } from '../ui/dom.js';

/** the two buttons' own attributes → make(attrs, 'share' | 'back') draws them; no host that can go back → SHARE alone → { share, back, next, rec } */
export function endKeys(prefix, { make, onShare, onBack = null, rec = '' }) {
  const share = make({ type: 'button', class: `${prefix}-share`, 'data-end': 'share', 'data-gesture': true, 'aria-label': 'SHARE', onclick: () => onShare() }, 'share');
  const back = onBack ? make({ type: 'button', class: 'dy-endback', 'data-end': 'back', 'data-press': true, 'data-pad': 'b', 'aria-label': 'BACK TO THE DAILIES', onclick: () => onBack(true) }, 'back') : null;
  return { share, back, next: h(`div.${prefix}-end-next`), rec: h(`div.${prefix}-end-rec`, { 'aria-live': 'polite' }, rec) };
}

/** a click this soon after a lift belongs to that finger's press (iOS may send it late) */
export const TAIL_MS = 800;
/** PURE: may this click act? open = the keys have faded in + every finger has lifted since; early = the last press began before that */
export const mayPress = ({ open, early, sinceUp }) => open && !(early && sinceUp < TAIL_MS);

/**
 * THE TAP GUARD: the end's keys appear where the player was just tapping, so nothing on `el` acts until they have fully faded in AND every
 * finger has lifted once. Made at the view's mount (a finger may already be down as the run ends) → { arm(fading), off() }:
 *   arm(fading) = the end screen shows; `fading` = the element(s) whose own fade is waited for. `el.dataset.armed` = open (the css lets a
 *   finger reach the keys only then; the click check below is the second lock: a synthetic click, a late one).
 */
export function tapGuard(el, { least = 350 } = {}) {
  const fingers = new Set();
  let open = false, faded = false, gone = false, early = false, lastUp = -1e9, t = 0;
  const now = () => performance.now();
  const tryOpen = () => { if (!gone && !open && faded && !fingers.size) { open = true; el.dataset.armed = '1'; } };
  const down = e => { if (e.isPrimary !== false) fingers.clear(); fingers.add(e.pointerId); early = !open; };
  const up = e => { if (fingers.delete(e.pointerId)) lastUp = now(); tryOpen(); };
  const hidden = () => { if (document.visibilityState === 'hidden') { fingers.clear(); tryOpen(); } };   // (a finger lifted while the page was away)
  const click = e => { if (!mayPress({ open, early, sinceUp: now() - lastUp })) { e.stopImmediatePropagation(); e.preventDefault(); } };
  addEventListener('pointerdown', down, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  document.addEventListener('visibilitychange', hidden);
  el.addEventListener('click', click, true);
  return {
    async arm(...fading) {
      if (open || gone) return;
      const runs = fading.filter(Boolean).flatMap(x => (x.getAnimations ? x.getAnimations() : []));
      await Promise.all([...runs.map(a => a.finished.catch(() => {})), new Promise(res => { t = setTimeout(res, least); })]);
      faded = true; tryOpen();
    },
    off() {
      gone = true; clearTimeout(t);
      removeEventListener('pointerdown', down, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      document.removeEventListener('visibilitychange', hidden); el.removeEventListener('click', click, true);
      delete el.dataset.armed;
    },
  };
}
