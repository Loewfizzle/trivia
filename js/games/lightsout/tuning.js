// LIGHTS OUT — EVERY NUMBER (P1, THE NETWORK SPIKE — docs/lightsout.md "THE ENGINE"). PURE: imported by the phone's engine, the lockstep
// net, the lab and the SERVER's replay (api/_lib/lightsout.js) — the same numbers on both sides. INTEGERS ONLY. The spike's rules are not
// the final game's (P3 = the core rules): they exist to give the lockstep a real, changing world to keep in step.

/** the fixed step: 20 ticks a second — the rules never see a frame time */
export const TICK_HZ = 20, TICK_MS = 50;
/** fixed point: a position is in SUB-UNITS, 256 to the point (the arena's far corner = 163,840 — far inside 2^31) */
export const FP = 256;
/** the arena (points — the lab draws it at 390 × 844) + the blocking boxes [x, y, w, h] (the crates + the vents) */
export const ARENA = Object.freeze({ w: 360, h: 640 });
export const BOXES = Object.freeze([
  Object.freeze([60, 250, 44, 44]), Object.freeze([256, 250, 44, 44]),
  Object.freeze([150, 470, 60, 30]), Object.freeze([40, 520, 36, 36]), Object.freeze([284, 110, 36, 36]),
]);
/** the three beam points the aliens come down at (the helipad first) + where the troopers stand at tick 0 */
export const BEAMS = Object.freeze([Object.freeze([180, 70]), Object.freeze([40, 400]), Object.freeze([320, 590])]);
export const STARTS = Object.freeze([Object.freeze([150, 340]), Object.freeze([210, 340]), Object.freeze([150, 390]), Object.freeze([210, 390])]);

export const MAX_TROOPERS = 4;
export const TROOPER = Object.freeze({
  r: 11,            // the body's radius (pt)
  speed: 120,       // pt / s
  hp: 100,
  range: 220,       // auto-aim reaches this far (pt)
  fireCd: 5,        // ticks between shots (4 shots / s — the one test gun)
  bleed: 300,       // DOWNED → out after 15 s
  revive: 60,       // a teammate beside you for 3 s …
  reviveR: 36,      // … within this (pt) …
  reviveHp: 50,     // … = back at half health
  inv: 40,          // 2 s nothing can touch you after a revive / a second wind
  secondWind: 1,    // SOLO: one second wind
});
export const SHOT = Object.freeze({ max: 48, speed: 520, ttl: 12, r: 5, dmg: 10 });
export const ALIEN = Object.freeze({
  max: 64,          // the pool (the cap of aliens alive at once)
  r: 10,
  speed: 44, speedPer: 2, speedMax: 84,   // pt / s: wave 1, + a wave, the top
  hp: 20, hpPer: 4,                       // wave 1, + a wave
  touch: 8,         // a touch costs this much health …
  hitCd: 10,        // … at most twice a second an alien
  think: 4,         // an alien re-picks its direction every 4 ticks (staggered by its slot)
});
export const WAVE = Object.freeze({ first: 40, base: 8, grow: 4, gap: 8, gapMin: 3, breather: 100 });
/** THE CEILING (the site's ENDLESS RULE — server only, never felt): 30:00. The replay stops there and scores the run as it stands. */
export const CEILING_TICKS = 30 * 60 * TICK_HZ;
/** a state hash every 10 ticks (twice a second) */
export const HASH_EVERY = 10;

/** THE LOCKSTEP NET (js/games/lightsout/net.js — docs/lightsout.md "THE NET") */
export const NET = Object.freeze({
  delay: 4, delayMin: 2, delayMax: 8,   // THE INPUT DELAY (ticks): an input sampled at tick T plays at T + delay
  chunk: 2,                             // a chunk = the bytes of 2 ticks = one write every 100 ms
  leadMs: 3000,                         // tick 0 = the stamp `t0` + this (the countdown)
  idleMs: 3000,                         // a seat silent this long may be marked IDLE (the rules carry the same number)
  idleRetryMs: 1000,                    // … asked again this often while the stall lasts
  wakeTicks: 40,                        // a woken seat plays again this many ticks after its ack (2 s — even, a slot's first tick)
  wakeAskMs: 2000,                      // an idle phone that is back asks to be woken this often
  hbMs: 1000,                           // the heartbeat rides on a chunk once a second (the rules' proof of life)
  resendMs: 1000,                       // a refused chunk with no idle marker behind it goes again
  catchUp: 4000,                        // ticks a pump may replay while catching up (a refresh / a late join)
  liveLag: 40,                          // "live" = within 2 s of the clock
  lifeMs: 40 * 60_000,                  // a match's tree takes writes this long after its stamp (the rules carry the same number)
  maxSeats: 4,
});
