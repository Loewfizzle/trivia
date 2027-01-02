// PINBALL — THE EARS (docs/pinball.md "THE SOUNDS"): hears the game step by step and says what sounds. PURE: `out` is the player (sfx.js) or a test's book.
// The flippers are NOT here: their sound is asked for in the touch's own event (lab.js), never a picture later. What comes a moment later is counted in the game's steps, never a timer: a game that stands still or is over says nothing more.
import { EV, BEAM, SUPER } from './engine.js';
import { FLOOR, RAILS, HELD } from './table.js';
import { HZ } from './tuning.js';
import { TAP_EVERY, TAP_FROM, ROLL, AFTER, ALIEN_EVERY, forceOf, rollOf } from './mix.js';

/** one moment = its sounds, always the same loudness; the announcer's word last */
const SAYS = new Map([
  [EV.LANE, ['lane-ding']], [EV.SKILL, ['skill-shot']], [EV.KICKBACK, ['kickback']], [EV.SAVED, ['ball-saved', 'say-saved']], [EV.DRAIN, ['drain']], [EV.OVER, ['game-over']],
  [EV.UP, ['drop-reset']], [EV.CAUGHT, ['ball-lift']], [EV.MULTI, ['multiball-start', 'say-multiball']], [EV.JACKPOT, ['jackpot', 'ship-strain', 'say-jackpot']], [EV.SUPER, ['super-jackpot', 'door-open', 'say-super']],
  [EV.FREE, ['say-free']], [EV.ARRIVE, ['ship-arrive']], [EV.LAND, ['clamp-lock']], [EV.LOCK, ['clamp-lock']], [EV.HOLE, ['hole-in']], [EV.KICK, ['hole-kick']],
]);
/** THE ALIEN's voices, the more important one last: one of them a step */
const ALIEN = ['alien-knock', 'alien-worried', 'alien-excited', 'alien-sad', 'alien-cheer'], CHEER = 4;
const T = s => Math.round(s * HZ), NEVER = -1e9;

export function createEars(out) {
  let tap = NEVER, clack = NEVER, pull = null, alien = NEVER, fresh = true, later = [];   // (alien = the step he was last heard · fresh = the next throw is a new ball's · later = [step, sound])
  const reset = () => { tap = clack = alien = NEVER; pull = null; fresh = true; later = []; };
  return {
    reset,
    /** after every step */
    step(g) {
      if (later.length) later = later.filter(([t, n]) => { if (t > g.t) return true; out.play(n); return false; });
      if (!g.ev.length) return;
      let who = -1, big = false; for (const [w] of g.ev) if (w === EV.CLAMP || w === EV.JACKPOT || w === EV.SUPER) big = true;   // (a shot that fires the laser or is a jackpot has no sound of its own)
      for (const [w, a, b] of g.ev) {
        const f = forceOf(b / 1e6), says = SAYS.get(w); if (says) for (const n of says) out.play(n);
        if (w === EV.WALL || w === EV.MET) { if (g.t - tap >= TAP_EVERY && f > 0 && (w === EV.MET || b >= TAP_FROM * 1e6)) { tap = g.t; out.play('wall-tap', w === EV.MET ? f * 0.7 : f); } }
        else if (w === EV.SLING) out.play('sling', f); else if (w === EV.BUMPER) out.play(`bumper-${a + 1}`, f); else if (w === EV.TARGET) out.play('drop-hit', f); else if (w === EV.OFF) out.play('rail-drop', f);
        else if (w === EV.SHOT) { if (!big) out.play('ramp-made'); }
        else if (w === EV.CLACK) { if (g.t - clack >= TAP_EVERY && f > 0) { clack = g.t; out.play('ball-clack', f); } }   // (two balls that lie against each other don't chatter)
        else if (w === EV.SPIN) out.play('spin-tick', a ? 1 : 0.4);
        else if (w === EV.PULL) pull = out.play('plunger-pull'); else if (w === EV.LAUNCH || w === EV.REST) { if (pull) pull.stop(0.02); pull = null; if (w === EV.LAUNCH) { out.play('launch'); if (fresh) who = Math.max(who, 0); fresh = false; } }
        else if (w === EV.CLAMP) { out.play('laser-fire'); if (b) { later.push([g.t + T(AFTER.break), 'clamp-break']); who = Math.max(who, 2); } }   // (b: 1 = cut, 0 = only cracked: the laser alone)
        else if (w === EV.OPEN) { if (big) later.push([g.t + T(AFTER.beam), 'beam-on']); else out.play('beam-on'); }
        else if (w === EV.FREE) { later.push([g.t + T(AFTER.escape), 'ship-escape']); who = CHEER; } else if (w === EV.LOCK) who = Math.max(who, 3); else if (w === EV.DRAIN) who = Math.max(who, 1); else if (w === EV.LAND) who = Math.max(who, 0); else if (w === EV.BALL) fresh = true;
      }
      if (who < 0 || (who !== CHEER && g.t - alien < T(ALIEN_EVERY))) return;
      alien = g.t; later = later.filter(([, n]) => n !== ALIEN[0]); out.play(ALIEN[who]); if (!who) later.push([g.t + T(AFTER.knock), ALIEN[0]]);   // (he knocks twice, counted once)
    },
    /** once a picture: the two quiet rolls follow the faster ball (one that the ship holds makes none), the beam hums while it is open */
    roll(g, on = true) {
      let floor = 0, rail = 0; if (on) for (const b of g.balls) { if (b.lay === HELD) continue; const v = b.lay === RAILS ? b.sv / 1e6 : Math.sqrt(b.vx * b.vx + b.vy * b.vy) / 1e6, k = rollOf(v); if (b.lay === FLOOR) floor = Math.max(floor, k); else rail = Math.max(rail, k ? 0.5 + k / 2 : 0); }
      out.loop('ball-roll', floor, ROLL.slow + (ROLL.fast - ROLL.slow) * floor); out.loop('rail-roll', rail, 1); out.loop('beam-hum', on && !g.over && (g.mode === BEAM || g.mode === SUPER) ? 1 : 0, 1);
    },
    /** the end card says NEW BEST (lab.js calls it a moment after the game's last sound) */
    best() { out.play('new-best'); out.play('say-record'); },
  };
}
