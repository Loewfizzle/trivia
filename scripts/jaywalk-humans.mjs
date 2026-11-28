// JAYWALK — THE ANTI-CHEAT's SIM PLAYERS (the anti-cheat pass, Nov 28 — docs/jaywalk.md "THE HOLD" + "THE COPYCAT"). PURE, seeded (never
// Math.random), node only (scripts/jaywalk-hold-sim.mjs + tests/jaywalk-anticheat.test.mjs) — never shipped.
//   humanBot(skill)  a HUMAN-LIKE player: it SEES the gap open (a cautious look-ahead through the real engine) and goes a REACTION later
//                    (a reaction delay + jitter), or ANTICIPATES it (a smaller delay, a tighter jitter — the good players), sometimes
//                    HESITATES (a second's doubt); between hazards it taps at its own cadence, now and then during a hop (the buffered hop).
//                    A move that would kill it at the moment it comes is dropped (a flinch — it looks again): the bots live LONG, the hard case.
//   scriptBot(o)     a COURSE-READING SCRIPT: the first tick a hop lives (`look` ticks ahead), + a fixed `offset`; `jitter` = ±n ticks.
//   playLog(run, course, bot, ticks) → the hop log it made (buffered hops logged at their tap's tick, as the phone's recorder does)
import { rngFrom, hashString } from '../js/core/rng.js';
import { step, isOver } from '../js/games/jaywalk/engine.js';
import { FP, WALL, MID_COL, MIN_INPUT_GAP, HOP_TICKS } from '../js/games/jaywalk/tuning.js';

const copy = run => ({ ...run, near: { ...run.near }, took: { ...run.took }, sp: [] });
function survives(run, course, d, look) {
  const c = copy(run), hits = c.hits;
  step(c, course, d);
  if (d && c.st !== 'hop') return false;
  for (let i = 0; i < look && c.hits === hits && !isOver(c); i++) step(c, course, '');
  return c.hits === hits && !isOver(c);
}
const gauss = rand => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

/** the skill levels (ticks at 60 a second): rx = a reaction after the gap opens (mean, sd) · an = the anticipation (its share, mean, sd) ·
 *  tap = the cadence on a free way · hes = a hesitation's chance · look = the caution (idle ticks after a hop it wants clear) */
export const SKILLS = Object.freeze({
  casual: Object.freeze({ rx: [20, 6], an: [0.15, 7, 4], tap: [9, 4], hes: 0.15, look: 26, buf: 0.1 }),
  good: Object.freeze({ rx: [15, 5], an: [0.4, 5, 3.5], tap: [6, 3], hes: 0.08, look: 22, buf: 0.25 }),
  great: Object.freeze({ rx: [12, 4], an: [0.6, 4, 3], tap: [4, 2.5], hes: 0.05, look: 18, buf: 0.4 }),
  elite: Object.freeze({ rx: [10, 3.5], an: [0.8, 3, 2.5], tap: [3, 2], hes: 0.03, look: 16, buf: 0.5 }),
  // (THE MACHINE-LIKE HUMAN — sharper than any player measured by eye: a 2-tick spread on every anticipation; the margin's own test)
  robotic: Object.freeze({ rx: [9, 2.5], an: [0.9, 3, 1.8], tap: [3, 1.5], hes: 0.02, look: 14, buf: 0.5 }),
});

/** the way it means to go from where it stands (a detour round an obstacle to the centre column, as the greedy bot) */
function wantDir(run, course, st) {
  const here = course.lane(run.y), next = course.lane(run.y + 1), col = Math.floor(run.x / FP);
  if (here.type !== 'water' && next.type === 'grass' && next.obs[col]) st.detour = true;
  if (col === MID_COL || here.type === 'water') st.detour = false;
  if (st.detour) {
    const d = col < MID_COL ? 'r' : 'l', c2 = col + (d === 'r' ? 1 : -1);
    return here.type === 'grass' && here.obs[c2] ? 'd' : d;
  }
  return 'u';
}

export function humanBot(skill = SKILLS.good, { seed = 'h' } = {}) {
  const S = typeof skill === 'string' ? SKILLS[skill] : skill, rand = rngFrom(hashString(`jwhuman:${seed}`));
  const st = { detour: false }, rnd = (m, sd) => Math.round(m + sd * gauss(rand));
  let plan = null, at = -1, since = 0, plan0Look = 0;
  return (run, course) => {
    if (isOver(run)) return '';
    if (run.st === 'hop') {
      // (a tap DURING a hop on a free way — the buffered hop: the next lane ahead is clear for a while by its own look)
      if (!plan && run.k === HOP_TICKS - 3 && rand() < S.buf && course.lane(run.ty + 1).type === 'grass' && !course.lane(run.ty + 1).obs[Math.floor(run.tx / FP)] && course.lane(run.ty).type === 'grass') return 'u';
      return '';
    }
    if (run.y !== at) { at = run.y; since = run.t; }
    if (plan) {
      if (run.t < plan.t) return '';
      const d = plan.d;
      plan = null;
      return survives(run, course, d, plan0Look) ? d : '';   // (a flinch: it would die — it looks again next tick)
    }
    let d = wantDir(run, course, st);
    if (run.t - since > 150 && rand() < 0.03) d = rand() < 0.5 ? 'l' : 'r';   // (a long wait: another column, another gap)
    // (when does the way open, as it SEES it: the first tick a hop would leave it `look` ticks clear) + when standing still ends it
    const c = copy(run), hits = c.hits;
    let g = -1, death = Infinity;
    for (let k = 0; k < 240; k++) {
      if (g < 0 && survives(c, course, d, S.look)) g = c.t;
      step(c, course, '');
      if (c.hits !== hits || isOver(c)) { death = c.t; break; }
      if (g >= 0 && k > 90) break;
    }
    let delay;
    if (g === run.t) delay = Math.max(0, rnd(S.tap[0], S.tap[1]));                     // (a free way: its own cadence)
    else delay = rand() < S.an[0] ? rnd(S.an[1], S.an[2]) : Math.max(4, rnd(S.rx[0], S.rx[1]));   // (a gap: anticipated, or a reaction)
    if (rand() < S.hes) delay += 15 + Math.floor(rand() * 45);
    if (g < 0 || g + delay + 1 >= death) {
      // (DANGER — standing still ends it first (a car on its lane, a log to the edge, the wall): it SEES the threat coming and gets out —
      //  any way that lives, a reaction after that way opens, never past the moment it must)
      const e = new Map();
      const c2 = copy(run);
      for (let k = 0; c2.t < death - 1 && k < 240; k++) {
        for (const x of ['u', 'l', 'r', 'd']) if (!e.has(x) && survives(c2, course, x, S.look >> 1)) e.set(x, c2.t);
        if (e.size) break;
        step(c2, course, '');
      }
      if (!e.size) return '';
      const [x, te] = [...e.entries()][0];
      plan = { t: Math.min(death - 2, te + Math.max(0, rnd(S.an[1], S.an[2]))), d: x };
      plan0Look = HOP_TICKS + 2;
      if (plan.t <= run.t) { plan = null; return survives(run, course, x, HOP_TICKS + 2) ? x : ''; }
      return '';
    }
    plan = { t: Math.max(run.t, g + delay), d };
    plan0Look = S.look;
    if (plan.t === run.t) { plan = null; return survives(run, course, d, S.look) ? d : ''; }
    return '';
  };
}

/** a course-reading SCRIPT: hops `d` the first tick it lives `look` ticks ahead (+ offset ± jitter); an obstacle → the same detour */
export function scriptBot({ look = 22, offset = 0, jitter = 0, seed = 's' } = {}) {
  const rand = rngFrom(hashString(`jwscript:${seed}`)), st = { detour: false };
  let wait = -1, want = '', at = -1, since = 0;
  return (run, course) => {
    if (run.st !== 'idle' || isOver(run)) return '';
    if (run.y !== at) { at = run.y; since = run.t; }
    let d = wantDir(run, course, st);
    if (run.t - since > 100 && (run.t - since) % 20 === 0) d = rand() < 0.5 ? 'l' : 'r';
    if (d !== want) { want = d; wait = -1; }
    if (wait >= 0) { if (run.t < wait) return ''; wait = -1; return survives(run, course, d, HOP_TICKS + 2) ? d : ''; }
    if (survives(run, course, d, look)) {
      const o = offset + (jitter ? Math.round((rand() * 2 - 1) * jitter) : 0);
      if (o <= 0) return d;
      wait = run.t + o;
      return '';
    }
    if (!survives(run, course, '', look)) for (const e of ['l', 'r', 'u', 'd']) if (survives(run, course, e, look)) return e;
    return '';
  };
}

/** play a run with a bot for at most `ticks` (or till `lanes`) → the hop log (the phone's recorder rules: MIN_INPUT_GAP) */
export function playLog(run, course, bot, ticks, lanes = Infinity) {
  const log = [];
  let last = -9;
  for (let i = 0; i < ticks && !isOver(run) && run.best < lanes; i++) {
    let d = bot(run, course);
    if (d && run.t - last < MIN_INPUT_GAP) d = '';
    if (d) { log.push({ t: run.t, d }); last = run.t; }
    step(run, course, d);
  }
  return log;
}
export { WALL };
