// LIGHTS OUT — EVERY NUMBER (docs/lightsout.md "THE ENGINE" · "THE TUNING TABLE"). PURE: imported by the phone's engine, the lockstep net,
// the lab, the sims and the SERVER's replay (api/_lib/lightsout.js) — the same numbers on both sides. INTEGERS ONLY.
// P4, CORE RULES: the real game's numbers (the guns, the four aliens, the run's ten waves + OVERTIME, the cards' stat rows). The six
// cards here are STUBS (P5 writes the real ~30 + the balance): they exist to prove the pick's flow, its timer, the seeded deal, the replay.

/** the fixed step: 20 ticks a second — the rules never see a frame time */
export const TICK_HZ = 20, TICK_MS = 50;
/** fixed point: a position is in SUB-UNITS, 256 to the point (the arena's far corner = 163,840 — far inside 2^31) */
export const FP = 256;
const F = Object.freeze;

// ---- THE ROOFTOP (points — the lab draws it at 390 × 844). THE CENTRAL ROOF = y 0 … 400 · THE GAP (a glowing railing either side: nobody
//      falls) y 400 … 440 · THE LOWER ROOF y 440 … 640. THE WALKWAY crosses the gap at x 150 … 210 — shut until wave 4 (GATE).
export const ARENA = F({ w: 360, h: 640 });
export const GAP = F({ y0: 400, y1: 440, x0: 150, x1: 210, mouth: 14 });
/** SOLID COVER [x, y, w, h] (the crates + the vents): stops bodies, SHOTS and LINE OF SIGHT */
export const BOXES = F([
  F([56, 214, 44, 44]), F([260, 214, 44, 44]), F([150, 300, 60, 28]), F([30, 70, 36, 36]),   // the central roof
  F([50, 520, 40, 40]), F([254, 476, 56, 28]),                                               // the lower roof
]);
/** THE CRASH (wave 7): the scout ship's wreck, flush in the central roof's corner — solid cover from the moment it lands */
export const WRECK = F([270, 0, 90, 76]);
/** THE RAILINGS of the gap (bodies only — a shot and an aim pass over them) + THE GATE across the walkway (gone from wave 4) */
export const RAILS = F([F([0, 400, 150, 40]), F([210, 400, 150, 40])]);
export const GATE = F([150, 400, 60, 40]);
/** where the aliens arrive: 0 = THE HELIPAD (the mothership's main beam) · 1 = the lower roof (from wave 4) · 2 = beside THE WRECK (from the crash) */
export const BEAMS = F([F([180, 110]), F([180, 585]), F([244, 112])]);
export const HELIPAD = F({ x: 180, y: 110, r: 46 });
export const STARTS = F([F([150, 350]), F([210, 350]), F([150, 382]), F([210, 382])]);

export const MAX_TROOPERS = 4;
export const TROOPER = F({
  r: 11,            // the body's radius (pt)
  speed: 120,       // pt / s
  crawl: 22,        // DOWNED: crawling slowly (pt / s) — can't shoot
  hp: 100,
  crit: 5,          // % of shots that crit …
  critDmg: 200,     // … for this much of the damage (%)
  bleed: 300,       // DOWNED → out after 15 s
  revive: 60,       // a teammate beside you for 3 s (the progress resets if they step away) …
  reviveR: 36,      // … within this (pt) = back at HALF health
  inv: 40,          // 2 s nothing can hurt you after a revive / a second wind
  secondWind: 1,    // SOLO: one second wind
});
/**
 * THE GUNS (the starting two — MINIGUN + SHOTGUN come from P5's cards). rate = shots per 1,000 ticks (an accumulator: a fire-rate card
 * never rounds to nothing) · shot 1 = a real slug that flies + pierces · shot 0 = a beam (hits at once). The same damage a second at the start:
 *   RAILGUN 60 ‰ × 42 = 50 a second on one alien — and the slug goes THROUGH a line of them · LASER 500 ‰ × 5 = 50 a second on the closest.
 */
export const GUNS = F([
  F({ id: 'railgun', name: 'RAILGUN', text: 'Slow. Hits hard. Goes through a whole line.', rate: 60, dmg: 42, pierce: 3, range: 260, shot: 1 }),
  F({ id: 'laser', name: 'LASER', text: 'A steady beam. Melts the closest one.', rate: 500, dmg: 5, pierce: 0, range: 200, shot: 0 }),
]);
export const SHOT = F({ max: 48, speed: 640, r: 5, sub: 2 });   // (a slug moves in 2 sub-steps a tick: it never jumps over an alien)
export const LASER = F({ w: 4 });                                // the beam's half width (pt)
/**
 * THE CARDS — P4's SIX STUBS (a card = a row of the trooper's stats, added once a copy): fire = + % fire rate · dmg = + % damage ·
 * pierce = + aliens a shot goes through · range = + % · crit = + % chance · critDmg = + % · speed = + % move speed · hp = + max health
 * (and that much healed) · regen = + health a second. P5 writes the real ~30 on these same rows.
 */
export const CARDS = F([
  F({ id: 'rapid', name: 'RAPID FIRE', text: '+20 % fire rate', fire: 20, dmg: 0, pierce: 0, range: 0, crit: 0, critDmg: 0, speed: 0, hp: 0, regen: 0 }),
  F({ id: 'heavy', name: 'HEAVY ROUNDS', text: '+25 % damage', fire: 0, dmg: 25, pierce: 0, range: 0, crit: 0, critDmg: 0, speed: 0, hp: 0, regen: 0 }),
  F({ id: 'pierce', name: 'PIERCE', text: 'Shots go through 1 more', fire: 0, dmg: 0, pierce: 1, range: 0, crit: 0, critDmg: 0, speed: 0, hp: 0, regen: 0 }),
  F({ id: 'eagle', name: 'EAGLE EYE', text: '+15 % range · +10 % crit · crits hit harder', fire: 0, dmg: 0, pierce: 0, range: 15, crit: 10, critDmg: 50, speed: 0, hp: 0, regen: 0 }),
  F({ id: 'boots', name: 'QUICK BOOTS', text: '+10 % move speed', fire: 0, dmg: 0, pierce: 0, range: 0, crit: 0, critDmg: 0, speed: 10, hp: 0, regen: 0 }),
  F({ id: 'medic', name: 'FIELD MEDIC', text: '+25 health · heals 1 a second', fire: 0, dmg: 0, pierce: 0, range: 0, crit: 0, critDmg: 0, speed: 0, hp: 25, regen: 1 }),
]);
/** THE PICK between waves: everyone at once, 3 cards each, 10 s (no pick = the first card). SOLO: no timer. */
export const PICK = F({ n: 3, ticks: 200 });

// ---- THE ALIENS (kinds 0 … 3). Every attack is TELEGRAPHED (a wind-up the view shows) and DODGEABLE (it lands where it was aimed).
export const ALIEN = F({
  max: 64,          // the pool = the cap of aliens alive at once
  think: 4,         // an alien re-picks its trooper every 4 ticks (staggered by its slot)
  drop: 12,         // the beam's drop: 0.6 s it can not move, hit or be hit
  jitter: 14,       // ± pt around the beam point
  stuck: 3,         // blocked this many ticks in a row → it side-steps, until the way is free …
  detour: 80,       // … at most this many ticks on one side, then the other
  sep: 160,         // two aliens on top of each other push apart by this (sub-units a tick)
  hpPer: 10,        // + % health a wave …
  hpOver: 60,       // … and this much MORE a wave of OVERTIME (it has to end one day)
  dmgOver: 25,      // + % damage a wave of OVERTIME
  packGap: 4,       // ticks between the swarmers of one pack
  touch: 5,         // WALKING INTO an alien costs this much health …
  touchCd: 10,      // … at most twice a second a trooper (0 health a touch = off)
});
export const WALKER = F({ r: 10, speed: 46, speedPer: 2, speedMax: 70, hp: 50, reach: 26, wind: 8, hit: 32, dmg: 10, rec: 8 });
export const SWARMER = F({ r: 8, speed: 104, speedPer: 2, speedMax: 126, hp: 20, pack: 4, lungeR: 64, wind: 6, dash: 8, dashSpeed: 300, touch: 21, dmg: 6, rec: 10 });
export const BRUTE = F({ r: 16, speed: 30, speedPer: 0, speedMax: 30, hp: 420, from: 5,
  range: 180, track: 8, lock: 12, blastR: 30, dmg: 30, rec: 30,        // THE BRUTE'S WARNING: 1 s — the aim line follows for 0.4 s, then HOLDS 0.6 s, then the blast
  stompR: 36, stompWind: 12, stompHit: 44, stompDmg: 22 });           // on top of it: the stomp
export const OVERLORD = F({ r: 30, speed: 22, speed2: 34, hp: 3200, hpPer: 25,
  land: 32, landR: 64, landDmg: 20,                                    // it lands on the helipad (1.6 s, the pad glows)
  first: 60, every: 100, every2: 64,                                   // its first attack, then one every 5 s — 3.2 s past half health
  slamR: 110, slamNear: 84, slamWind: 22, slamDmg: 34,                 // SLAM: a ring around it, the circle glows ~1 s first
  castT: 24, pack: 5, pack2: 7, rec: 12 });                            // CAST: a swarmer pack through the beam
/** how many aliens a wave brings, by the troopers that count (solo fewer; 2 – 4 more, never doubled a player — they arrive that much faster, so a wave lasts as long) + the overlord's health (%) */
export const SCALE = F([100, 150, 190, 225]);
export const BOSS_SCALE = F([100, 180, 250, 310]);
/**
 * THE RUN — a wave = [walkers, swarmers, brutes, the gap between arrivals (ticks)] for ONE trooper (× SCALE). A WAVE ENDS when every
 * alien is cleared (no wave timers). 1 – 3 the central roof · 4 THE WALKWAY opens (the 2nd beam) · 5 the first brute · 7 THE CRASH (the
 * wreck: cover + the 3rd entry) · 8 THE BLACKOUT · 10 THE OVERLORD · then OVERTIME (below), endless.
 */
export const WAVES = F([
  F([16, 0, 0, 28]), F([26, 16, 0, 22]), F([30, 24, 0, 21]), F([32, 28, 0, 20]), F([30, 28, 1, 19]),
  F([32, 32, 2, 19]), F([34, 36, 3, 19]), F([36, 40, 3, 20]), F([38, 44, 4, 20]), F([16, 16, 0, 36]),
]);
/** OVERTIME (wave 11 + k): everything, a little more each wave; THE OVERLORD again every 5th; THE BLACKOUT every 4th */
export const OVERTIME = F({ walkers: 38, walkersPer: 2, swarmers: 44, swarmersPer: 4, brutes: 4, brutesEvery: 2, brutesMax: 8, gap: 18, gapPer: 1, gapMin: 8, boss: 5, dark: 4 });
export const EVENTS = F({ walkway: 4, crash: 7, blackout: 8, boss: 10 });
export const CRASH = F({ warn: 60, dmg: 25 });                         // the corner glows 3 s, then the wreck lands (anyone under it is thrown clear, hurt)
export const WAVE = F({ first: 60, breather: 60, heal: 20 });          // the opening (3 s: the gun picks) · the breather after a pick (3 s) · a cleared wave heals this much
/** THE CEILING (the site's ENDLESS RULE — server only, never felt): 30:00. The replay stops there and scores the run as it stands. */
export const CEILING_TICKS = 30 * 60 * TICK_HZ;
/** a state hash every 10 ticks (twice a second) */
export const HASH_EVERY = 10;

/** THE LOCKSTEP NET (js/games/lightsout/net.js — docs/lightsout.md "THE NET") */
export const NET = Object.freeze({
  // THE INPUT DELAY (ticks): an input sampled at tick T plays at T + delay. Each phone's OWN number (the log does not care which delay a
  // seat samples at — its slot is its slot). P1 ran on 4; P2 (rollback on) measured 1 … 4 on the real database: 1 = the lowest that keeps
  // rollbacks shallow (p95 depth 2 ticks — docs/lightsout.md "THE NUMBERS"). `roomDelayMin` = the least the rules take in `meta.d`.
  delay: 1, delayMin: 1, delayMax: 8, roomDelayMin: 2,
  chunk: 2,                             // a chunk = the bytes of 2 ticks = one write every 100 ms
  leadMs: 3000,                         // tick 0 = the stamp `t0` + this (the countdown)
  idleMs: 3000,                         // the RULES' floor: a seat's heartbeat silent this long CAN be marked idle (database.rules.json carries the same number)
  giveUpMs: 8000,                       // THE DROP-OUT RULE (P4): a phone stamps the marker only after the world has waited THIS long on a seat (8 s) — then the room plays on
  idleRetryMs: 1000,                    // … asked again this often while the stall lasts
  wakeTicks: 40,                        // a woken seat plays again this many ticks after its ack (2 s — even, a slot's first tick)
  wakeAskMs: 2000,                      // an idle phone that is back asks to be woken this often
  hbMs: 1000,                           // the heartbeat rides on a chunk once a second (the rules' proof of life)
  resendMs: 1000,                       // a refused chunk with no idle marker behind it goes again
  catchUp: 4000,                        // ticks a pump may replay while catching up (a refresh / a late join)
  liveLag: 40,                          // "live" = within 2 s of the clock
  lifeMs: 40 * 60_000,                  // a match's tree takes writes this long after its stamp (the rules carry the same number)
  maxSeats: 4,
  // ROLLBACK (P2, NET FEEL — lockstep.js#predict): THE PICTURE's world runs AHEAD of the confirmed one to the clock, on predicted inputs
  // THE MAX ROLLBACK WINDOW (ticks): never further ahead of the confirmed world — past it, THE STALL. It started at 10 (500 ms); the
  // real database's hangs are ~1.2 s long (p50; every seat late at once, ~1.5 a minute from the Beelink): measured side by side at
  // delay 1, 3 players — 10 → 1.75 freezes a minute · 20 → 0.98 · 30 → 0.19. A re-run of all 30 ticks at the alien cap: 0.6 ms on a 4×
  // throttled CPU (docs/lightsout.md "THE NUMBERS").
  rollback: 30,
  rollbackMax: 40,                      // the lab's `?rollback=N` tops out here (the snapshot ring is made once, window + 2 states)
  throttleMs: 100,                      // a pump this late after the last one = this phone's own timer drifted (the wait class THROTTLED)
  hangMs: 250,                          // a wait of the confirmed world this long = a HANG (told to the lab: when, how long, which class)
  spikeMinMs: 150, spikeMaxMs: 600,     // the lab's `?spike=N`: an injected hang lasts this long (seeded)
});
/** THE FEEL (P2 — VIEW ONLY: nothing here reaches the rules, the hash or the log — feel.js, lab-view.js) */
export const FEEL = Object.freeze({
  easeMs: 150,                          // a drawn thing that the truth moved under eases to it in at most this long …
  snapPt: 96,                           // … unless the gap is bigger than this (pt): then it snaps
});
