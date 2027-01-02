// PINBALL — THE EARS (docs/pinball.md "THE SOUNDS"): hears the game step by step and says what sounds. PURE: `out` is the player (sfx.js) or a test's book.
// The flippers are NOT here: their sound is asked for in the touch's own event (lab.js), never a picture later.
import { EV } from './engine.js';
import { FLOOR, RAILS } from './table.js';
import { TAP_EVERY, TAP_FROM, ROLL, forceOf, rollOf } from './mix.js';

export function createEars(out) {
  let tap = -999, pull = null;
  return {
    reset() { tap = -999; pull = null; },
    /** after every step */
    step(g) {
      for (const [w, a, b] of g.ev) {
        const f = forceOf(b / 1e6);
        if (w === EV.WALL || w === EV.MET) { if (g.t - tap >= TAP_EVERY && f > 0 && (w === EV.MET || b >= TAP_FROM * 1e6)) { tap = g.t; out.play('wall-tap', w === EV.MET ? f * 0.7 : f); } }
        else if (w === EV.SLING) out.play('sling', f); else if (w === EV.BUMPER) out.play(`bumper-${a + 1}`, f); else if (w === EV.TARGET) out.play('drop-hit', f);
        else if (w === EV.LANE) out.play('lane-ding'); else if (w === EV.SKILL) out.play('skill-shot'); else if (w === EV.SHOT) out.play('ramp-made'); else if (w === EV.OFF) out.play('rail-drop', f);
        else if (w === EV.PULL) pull = out.play('plunger-pull'); else if (w === EV.LAUNCH || w === EV.REST) { if (pull) pull.stop(0.02); pull = null; if (w === EV.LAUNCH) out.play('launch'); }
        else if (w === EV.KICKBACK) out.play('kickback'); else if (w === EV.SAVED) out.play('ball-saved'); else if (w === EV.DRAIN) out.play('drain'); else if (w === EV.OVER) out.play('game-over');
      }
    },
    /** once a picture: the two quiet rolls follow the ball */
    roll(g, on = true) {
      let floor = 0, rail = 0; if (on) for (const b of g.balls) { const v = b.lay === RAILS ? b.sv / 1e6 : Math.sqrt(b.vx * b.vx + b.vy * b.vy) / 1e6, k = rollOf(v); if (b.lay === FLOOR) floor = Math.max(floor, k); else rail = Math.max(rail, k ? 0.5 + k / 2 : 0); }
      out.loop('ball-roll', floor, ROLL.slow + (ROLL.fast - ROLL.slow) * floor); out.loop('rail-roll', rail, 1);
    },
  };
}
