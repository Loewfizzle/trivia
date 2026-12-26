// BOT BLITZ — THE WARNING (P4C, the owner: "I did not know when the next hit would end my run"; docs/botblitz.md "THE WARNING"): RED = one hit on him ends the run, BLUE = the army
// saves him. PURE, no picture + no sound: the rules' own answer (engine.js#warnOf) → what is shown, how strong the pulse + the heart are, which small line stands under the count.
// The ears ask it each tick (the heart), the view each frame (the digits, the ring, the edges).
import { warnOf } from './engine.js';
import { still } from './fight.js';
import { SAVE } from './tuning.js';

/** what is shown: nothing · a hit ends the run · the army saves him */
export const NONE = 0, RED = 1, BLUE = 2;
/** blue may come this late (ticks): around 200 bots nothing flickers — red comes at once · one sound + flash in so many ticks · after so long a red the pulse + the heart sink to half, over so many */
export const BLUE_LATE = 15, FLIP_GAP = 300, SINK_AT = 360, SINK = 45;
/** the heart (assets/botblitz/sound/alone-heart.mp3, its loop as sfx-set.js cuts it): a beat every BEAT_S, the first one FIRST_S after it starts */
export const BEAT_S = 0.95, FIRST_S = 0.15;
/** the lines under the count, in atlas.js#LINES' order (P4F: behind OUT one line for every save that can be left, tuning.js#SAVE.most: ONE = 1 SAVE LEFT …) · DON'T GET HIT! stands SAY_S, at most once in SAY_GAP s; it is dropped when something else kept it waiting for LATE_S */
export const LINE = Object.freeze({ HIT: 0, SAFE: 1, OUT: 2, ONE: 3 }), SAY_S = 2, SAY_GAP = 10, LATE_S = 3;
/** the edges' glow, 0 … 1 of its way from weak to strong, `t` s after the heart began: one thump, a softer second one, as it sounds */
export function beatOf(t) {
  const p = t - FIRST_S; if (p < 0) return 0; const q = p % BEAT_S, one = (x, k) => (x < 0 ? 0 : x < 0.05 ? x / 0.05 : Math.max(0, 1 - (x - 0.05) / k) ** 1.6);
  return Math.max(one(q, 0.5), 0.62 * one(q - 0.29, 0.36));
}

export function createDanger() {
  let w = NONE, wait = 0, red = 0, gap = 0, hold = 0, saves = 0, heart = 0, beat = 0, flash = 0, say = 0, late = 0, since = 1e9, lights = true;
  const api = {
    reset() { w = NONE; wait = red = gap = hold = heart = beat = flash = say = late = 0; since = 1e9; lights = true; saves = 0; },
    /** ONE TICK, after the rules' own → true as red turns blue (a sound) */
    tick(run, ev = null) {
      let n = warnOf(run), told = false; if (gap) gap--; if (hold) hold--;
      if (ev) for (const e of ev) if (e.k === 'save') hold = 3;   // (the wall of bots stands before him: the blow lands on it, only then is the count what is left)
      if (hold && n === RED) n = BLUE;
      if (n === BLUE && w === RED && ++wait < BLUE_LATE) n = RED; else wait = 0;
      if (n === RED && w !== RED) { red = 0; if (since >= SAY_GAP) { say = SAY_S; late = 0; } } else if (n === RED) red++;
      if (n !== RED) say = 0; if (n === BLUE && w === RED && !gap) { gap = FLIP_GAP; flash = 1; told = true; }
      w = n; saves = run.saves; lights = !(run.boss && run.boss.lz);
      const h = w === RED && !still(run) ? 1 - 0.5 * Math.max(0, Math.min(1, (red - SINK_AT) / SINK)) : 0; if (h && !heart) beat = 0; heart = h; return told;
    },
    /** `dt` s of the page: the pulse keeps the heart's own time */
    frame(dt) { if (heart) beat += dt; flash = Math.max(0, flash - dt * 4); since += dt; },
    /** the page stood still: the heart starts anew, the pulse with it */
    still() { heart = beat = 0; },
    shown: () => w, heart: () => heart, flash: () => flash,
    /** how strong the edges glow (0 = not at all): 0.2 … 0.6, half of it after a while; a steady one with `calm` (reduced motion). THE BOSS's lasers have the picture to themselves */
    edge: (calm = false) => (heart && lights ? heart * (calm ? 0.4 : 0.2 + 0.4 * beatOf(beat)) : 0),
    /** the ring at his feet, 0 … 1 */
    ring: (calm = false) => (heart ? heart * (calm ? 0.5 : beatOf(beat)) : 0),
    /** the ONE small line under the count (-1 none); `busy` = something else stands there or is being said */
    line(dt, busy) {
      if (say > 0 && busy && (late += dt) > LATE_S) say = 0; if (busy || w === NONE) return -1;
      if (say > 0) { if (say === SAY_S) since = 0; say = Math.max(0, say - dt); return LINE.HIT; }
      const left = SAVE.most - saves; return w === BLUE ? LINE.ONE + left - 1 : left < 1 ? LINE.OUT : LINE.SAFE;
    },
  };
  return api;
}
