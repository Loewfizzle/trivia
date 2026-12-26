// BORDERLINE — THE HINT over a country's question (docs/borderline.md "PINCH AND DRAG"): "Pinch to zoom, drag to look around". It comes with the choices and goes for good on this phone at the first pinch or drag; else it goes at the pick and comes back in the next
// country's question, in three questions of a game at most. The match's own words (waiting, Reconnecting…, Loading the map…) have the place before it.
export const HINT = Object.freeze({ touch: 'Pinch to zoom, drag to look around', mouse: 'Scroll to zoom, drag to look around' }), HINT_KEY = 'bl:pinch', TIMES = 3;

const phone = () => { try { return localStorage; } catch { return null; } };      // (private mode: this visit)
/** `store` = where it is remembered (may be missing, may throw) · `mouse` = a computer's */
export function createHint({ store = phone(), mouse = false } = {}) {
  let known = false; try { known = !!store && store.getItem(HINT_KEY) === '1'; } catch { /* private mode: this visit */ }
  const seen = new Set();
  return {
    /** a new game: three questions again */
    fresh() { seen.clear(); },
    /** the globe has been moved by hand: nobody needs it any more */
    learned() { if (known) return; known = true; try { if (store) store.setItem(HINT_KEY, '1'); } catch { /* this visit */ } },
    /** `i` = the country whose question stands open and has no answer yet, or null → the words, or null */
    words(i) { if (known || i == null) return null; if (!seen.has(i)) { if (seen.size >= TIMES) return null; seen.add(i); } return mouse ? HINT.mouse : HINT.touch; },
    get known() { return known; },
  };
}
