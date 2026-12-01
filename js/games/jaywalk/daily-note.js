// JAYWALK's DAILY — THE END CARD's NOTE (docs/jaywalk.md "SEASONS 2"): PURE — tests/jaywalk-seasons2.test.mjs. The gold NEW DAILY BEST belongs to the
// try that IS the day's best; a worse later try on that day says DAILY BEST · N LANES (the owner, Nov 30).
import { NEW_BEST } from '../../daily/today-logic.js';
const lanesOf = l => `${l} ${l === 1 ? 'LANE' : 'LANES'}`, jw = s => Math.floor(Math.max(0, Number(s) || 0) / 1e5);
/** r = the FINISH's answer, lanes = THIS try's (the server's), done = no try left, place = the day's place line ('' = none yet) → { text, gold, day: the day holds a new best } */
export function tryNote(r, lanes, { done = false, place = '', tries = 3 } = {}) {
  const day = !!(r.newBest && r.best && r.best.day === r.day), gold = day && lanes === jw(r.score), best = r.best && r.best.s != null ? r.best.s : r.score;
  return { gold, day, text: gold ? NEW_BEST : day ? `DAILY BEST · ${lanesOf(jw(best))}` : done ? place || `BEST OF ${tries} · ${lanesOf(jw(r.score))}` : `DAILY BEST · ${lanesOf(jw(best))}` };
}
