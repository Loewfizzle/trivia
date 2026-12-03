// LIGHTS OUT — EVERY NUMBER (docs/lightsout.md "THE ENGINE" · "THE TUNING TABLE"). PURE: imported by the phone's engine, the lockstep net,
// the lab, the sims and the SERVER's replay (api/_lib/lightsout.js) — the same numbers on both sides. INTEGERS ONLY.
// P4, CORE RULES: the real game's numbers (the guns, the four aliens, the run's ten waves + OVERTIME). P5, CARDS + BALANCE: THE DECK
// (36 data rows), the two gun-swap guns, THE GADGETS, THE CAPS, THE DEAL's odds — and the balance (docs/lightsout.md "THE DECK" · "THE SIM").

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
 * THE GUNS — RAILGUN + LASER are the STARTING two (`start: 1` — the start screen's tap); MINIGUN + SHOTGUN arrive as RARE gun-swap cards
 * (P5). rate = shots per 1,000 ticks (an accumulator: a fire-rate card never rounds to nothing; past 1,000 a tick fires twice) · shot:
 * 0 = a BEAM (hits at once, the closest on its line) · 1 = a SLUG (flies + pierces) · 2 = SPRAY (a beam with a drift: `spread` ‰ of a
 * sideways nudge each shot) · 3 = PELLETS (`pellets` beams in a fan `fan` ‰ wide each side, one alien each). spin = the MINIGUN's
 * SPIN-UP: it fires at `spin0` % of its rate and climbs `spin` ‰ a tick while it has a target (falls 4× as fast without one).
 *   RAILGUN 60 ‰ × 42 = 50 a second on one alien — through a line of them · LASER 500 ‰ × 5 = 50 a second on the closest ·
 *   MINIGUN 800 ‰ × 4 = 64 a second spun up (30 % at the first shot, full in 2 s; it drifts) · SHOTGUN 45 ‰ × 6 pellets × 11 = 59 a second
 *   when every pellet lands (close: 120 pt).
 */
export const GUNS = F([
  F({ id: 'railgun', name: 'RAILGUN', text: 'Slow. Hits hard. Goes through a whole line.', start: 1, rate: 60, dmg: 42, pierce: 3, range: 260, shot: 1, spread: 0, pellets: 1, fan: 0, spin: 0, spin0: 100 }),
  F({ id: 'laser', name: 'LASER', text: 'A steady beam. Melts the closest one.', start: 1, rate: 500, dmg: 5, pierce: 0, range: 200, shot: 0, spread: 0, pellets: 1, fan: 0, spin: 0, spin0: 100 }),
  F({ id: 'minigun', name: 'MINIGUN', text: 'Sprays. Spins up the longer it fires.', start: 0, rate: 900, dmg: 5, pierce: 0, range: 180, shot: 2, spread: 90, pellets: 1, fan: 0, spin: 34, spin0: 40 }),
  F({ id: 'shotgun', name: 'SHOTGUN', text: 'A wide blast. Close up.', start: 0, rate: 55, dmg: 16, pierce: 0, range: 150, shot: 3, spread: 0, pellets: 6, fan: 150, spin: 0, spin0: 100 }),
]);
export const SHOT = F({ max: 48, speed: 640, r: 5, sub: 2 });   // (a slug moves in 2 sub-steps a tick: it never jumps over an alien)
export const LASER = F({ w: 4 });                                // a beam's half width (pt) — every beam-like shot (laser, spray, pellet)
export const SHOTS_A_TICK = 3;                                   // (a fire rate past 1,000 ‰ fires up to this many a tick)

/**
 * THE DECK (P5 — docs/lightsout.md "THE DECK"). A CARD = ONE DATA ROW: its effect fields (missing = 0) are ADDED to the holder's stats once
 * a copy (`restat` — then THE CAPS below), so a new card later is a new row. rare: 0 COMMON · 1 RARE · 2 EPIC · cat: CATS · max = copies a
 * trooper can hold (the deal stops offering it there) · need = only with that gun (its index + 1) · co = co-op only (it does nothing alone).
 * THE EFFECT FIELDS:
 *   fire · dmg · speed · range · critDmg = + % · crit = + % chance · hp = + max health (and that much healed — a minus takes it away) ·
 *   regen = health a second · heal = health a cleared wave · steal = health a kill · shield = hits a SHIELD soaks (each back in 8 s) ·
 *   pierce = + aliens a slug goes through · slug = + slugs a shot (side by side) · split = a 2nd beam on the 2nd-nearest alien at this % ·
 *   burn = a hit sets the alien burning: this % of your damage a second for 2 s · spin = + % spin-up speed · pellets = + pellets · knock =
 *   a pellet pushes its alien back (pt) · ric = the shot's last hit BOUNCES to this many more (60 %) · chain = CHAIN LIGHTNING (each hit:
 *   20 % a copy to arc through 2 more, 50 %) · boom = a kill blows up (40 pt, 60 % of your damage a second) · drift = + ‰ aim drift ·
 *   berserk = faster the more you are hurt · last = LAST STAND (once a run) · gun = THE GUN SWAP (the gun's index + 1 — your stat cards stay;
 *   a gun mod for another gun rests until you hold that gun again) · gad = a GADGET (its index + 1; a 2nd + 3rd copy = level 2 + 3, dealt as
 *   EPIC) · TEAM (they help everyone, holders added up): trev = revives twice as fast · tform = + 15 % damage for whoever stands near a
 *   teammate · tguard = a revive gives the reviver a shield · tfield = everyone heals + 15 a cleared wave.
 */
export const CARD_FIELDS = F(['fire', 'dmg', 'speed', 'hp', 'range', 'crit', 'critDmg', 'regen', 'heal', 'steal', 'shield', 'pierce', 'slug', 'split', 'burn', 'spin', 'pellets',
  'knock', 'ric', 'chain', 'boom', 'drift', 'berserk', 'last', 'gun', 'gad', 'trev', 'tform', 'tguard', 'tfield']);
export const RARE_NAMES = F(['COMMON', 'RARE', 'EPIC']);
export const CATS = F(['STATS', 'SUSTAIN', 'GUN MOD', 'GUN', 'GADGET', 'TEAM', 'WILD']);
const ZERO = F(Object.fromEntries(CARD_FIELDS.map(k => [k, 0])));
const card = (id, name, tag, text, rare, cat, max, fx, { need = 0, co = 0 } = {}) => F({ ...ZERO, id, name, tag, text, rare, cat, max, need, co, ...fx });
export const CARDS = F([
  // STATS — common, stackable
  card('heavy', 'HEAVY ROUNDS', 'DMG', '+20 % damage', 0, 0, 8, { dmg: 20 }),
  card('rapid', 'RAPID FIRE', 'FIRE', '+15 % fire rate', 0, 0, 8, { fire: 15 }),
  card('boots', 'QUICK BOOTS', 'SPEED', '+15 % move speed', 0, 0, 3, { speed: 15, hp: 10 }),
  card('tough', 'TOUGH SKIN', 'HP', '+30 max health', 0, 0, 5, { hp: 30 }),
  card('barrel', 'LONG BARREL', 'RANGE', '+25 % range', 0, 0, 2, { range: 25, dmg: 5 }),
  card('sharp', 'SHARP EYE', 'CRIT', '+10 % crit chance', 0, 0, 5, { crit: 10 }),
  card('hollow', 'HOLLOW POINTS', 'CRIT DMG', '+5 % crits, and they hit 80 % harder', 0, 0, 4, { critDmg: 80, crit: 5 }),
  // SUSTAIN
  card('nano', 'NANO REPAIR', 'REGEN', 'Heal 1 health a second', 0, 1, 3, { regen: 1 }),
  card('patch', 'PATCH UP', 'PATCH', '+50 health after each wave', 0, 1, 2, { heal: 50 }),
  card('vampire', 'VAMPIRE ROUNDS', 'VAMP', 'Heal 2 health a kill', 1, 1, 2, { steal: 2 }),
  card('barrier', 'BARRIER', 'SHIELD', 'A shield blocks 1 hit, back in 8 s', 1, 1, 2, { shield: 1 }),
  // GUN MODS — rare (per gun where it makes sense; the last three for any gun)
  card('deepcore', 'DEEP CORE', 'PIERCE', 'Slugs go through 2 more', 1, 2, 2, { pierce: 2 }, { need: 1 }),
  card('twin', 'TWIN SLUG', 'TWIN', 'A 2nd, smaller slug beside each shot', 1, 2, 1, { slug: 1 }, { need: 1 }),
  card('split', 'SPLIT BEAM', 'SPLIT', 'A 2nd beam hits another alien', 1, 2, 1, { split: 80 }, { need: 2 }),
  card('plasma', 'PLASMA BURN', 'BURN', 'Hits set aliens on fire', 1, 2, 2, { burn: 100 }, { need: 2 }),
  card('motor', 'SPIN MOTOR', 'SPIN', 'Spins up twice as fast', 1, 2, 2, { spin: 100 }, { need: 3 }),
  card('buck', 'BUCKSHOT', 'PELLETS', '+2 pellets a blast', 1, 2, 2, { pellets: 2 }, { need: 4 }),
  card('slam', 'SLAM SHELLS', 'KNOCK', 'Pellets knock aliens back', 1, 2, 1, { knock: 6, dmg: 15 }, { need: 4 }),
  card('ricochet', 'RICOCHET', 'BOUNCE', 'Shots bounce to 1 more alien', 1, 2, 2, { ric: 1 }),
  card('chain', 'CHAIN LIGHTNING', 'ZAP', 'Hits can zap 2 aliens nearby', 1, 2, 2, { chain: 1 }),
  card('boom', 'EXPLOSIVE KILLS', 'BOOM', 'Aliens blow up when they die', 1, 2, 1, { boom: 1 }),
  // GUN SWAP — rare: the new gun replaces yours, your stat cards stay
  card('minigun', 'MINIGUN', 'MINIGUN', 'Swap to a spray gun. Mid range', 1, 3, 1, { gun: 3 }),
  card('shotgun', 'SHOTGUN', 'SHOTGUN', 'Swap to a wide blast. Close up', 1, 3, 1, { gun: 4 }),
  // GADGETS — they fire BY THEMSELVES on a cooldown (one thumb, never a button); a 2nd + 3rd copy level it up (dealt as EPIC)
  card('grenades', 'GRENADES', 'GREN', 'Lobs a grenade at the biggest crowd', 1, 4, 3, { gad: 1 }),
  card('drones', 'ORBIT DRONES', 'DRONE', 'Drones circle you and shoot', 1, 4, 3, { gad: 2 }),
  card('turret', 'AUTO TURRET', 'TURRET', 'Drops a turret each wave', 1, 4, 3, { gad: 3 }),
  card('shock', 'SHOCKWAVE', 'SHOCK', 'Blasts aliens near you away', 1, 4, 3, { gad: 4 }),
  card('hole', 'BLACK HOLE', 'HOLE', 'Pulls a crowd together and crushes it', 2, 4, 3, { gad: 5 }),
  // TEAM — rare, they help everyone (co = they do nothing alone, so solo is never dealt them)
  card('hands', 'QUICK HANDS', 'REVIVE', 'Team: revives twice as fast', 1, 5, 1, { trev: 1 }, { co: 1 }),
  card('formation', 'TIGHT FORMATION', 'FORM', 'Team: +20 % damage close together', 1, 5, 1, { tform: 1 }, { co: 1 }),
  card('guardian', 'GUARDIAN ANGEL', 'ANGEL', 'Team: reviving gives you a shield', 1, 5, 1, { tguard: 1 }, { co: 1 }),
  card('field', 'HEAL FIELD', 'FIELD', 'Team: everyone heals 35 after a wave', 1, 5, 1, { tfield: 1 }),
  // WILD — epic, a trade-off
  card('glass', 'GLASS CANNON', 'GLASS', '+60 % damage, −40 max health', 2, 6, 1, { dmg: 60, hp: -40 }),
  card('berserk', 'BERSERK', 'BERSERK', 'Faster the more you are hurt', 2, 6, 1, { berserk: 1 }),
  card('laststand', 'LAST STAND', 'LAST', 'Once: blast everything instead of going down', 2, 6, 1, { last: 1 }),
  card('overclock', 'OVERCLOCKED', 'OVERCLOCK', '+50 % fire rate, aim drifts', 2, 6, 1, { fire: 50, drift: 90 }),
]);
/** THE PICK between waves: everyone at once, 3 cards each, 10 s (no pick = the first card). SOLO: no timer. */
export const PICK = F({ n: 3, ticks: 200 });
/**
 * THE DEAL (seeded — S.rng): 3 DIFFERENT cards a trooper, each drawn by its WEIGHT, the weights rising with the wave just cleared (w):
 * COMMON 100 · RARE 22 + 6 w (≤ 110) · EPIC 2 + 3 w (≤ 60). A card at its `max`, a gun mod for another gun, a gun you hold, a co-op card
 * solo: weight 0.
 */
export const DEAL = F({ common: 100, rare: 22, rarePer: 6, rareMax: 110, epic: 2, epicPer: 3, epicMax: 60 });
/** THE CAPS — so no stat runs away, whatever the cards (`restat` clamps every total to these) */
export const CAPS = F({
  fire: 300,        // % of the gun's fire rate (cards + BERSERK's top together)
  dmg: 400,         // % of the gun's damage (GLASS CANNON included) — the gadgets' power too
  speed: 140,       // % of the trooper's move speed (BERSERK's top included)
  hpMax: 260, hpMin: 40,   // max health
  range: 150,       // % of the gun's range
  crit: 60,         // % crit chance
  critDmg: 400,     // % a crit hits for
  regen: 4,         // health a second
  heal: 80,         // health a cleared wave (PATCH UP)
  steal: 3,         // health a kill
  shield: 2,        // hits the shield holds
  pierce: 4,        // + aliens a slug goes through (DEEP CORE)
  pellets: 4,       // + pellets
  ric: 2, chain: 2, // bounces · chain copies
  level: 3,         // a gadget's level
  team: 2,          // a TEAM card counts at most this many holders
});
/** the effects' numbers */
export const FX = F({
  shieldBack: 160,                                     // BARRIER: a soaked hit comes back in 8 s
  burnTicks: 40, burnEvery: 10,                        // PLASMA BURN: 2 s, a pulse every half second
  ricR: 90, ricPct: 60,                                // RICOCHET: to the nearest within 90 pt, 60 % of the hit
  chainPct: 20, chainJumps: 2, chainR: 70, chainDmg: 50,   // CHAIN LIGHTNING: 20 % a copy, 2 jumps of ≤ 70 pt, 50 %
  boomR: 40, boomPct: 60,                              // EXPLOSIVE KILLS: 40 pt, 60 % of the holder's damage a second
  spinFall: 4,                                         // the MINIGUN's spin falls this many times as fast as it climbs
  berserkFire: 60, berserkSpeed: 25,                   // BERSERK at no health left: + 60 % fire rate, + 25 % speed (by the health missing)
  lastHp: 30, lastR: 120, lastDmg: 400, lastKnock: 40, // LAST STAND: back at 30 %, a blast of 120 pt (400 × your damage %), aliens thrown 40 pt
  formR: 100, formPct: 20,                             // TIGHT FORMATION: within 100 pt of a standing teammate, + 20 % a holder
  fieldHeal: 35,                                       // HEAL FIELD: + 35 a holder
  twinPct: 40,                                         // TWIN SLUG: the second slug hits for 60 %
  revDiv: 2,                                           // QUICK HANDS: a revive takes ÷ (1 + holders) of its time … at most ÷ (1 + CAPS.team)
  zaps: 24, blasts: 16,                                // the pools the view draws from (a zap = a line for 4 ticks: a bounce, an arc, a drone's / turret's shot)
});
/**
 * THE GADGETS (index = `gad` − 1) — each fires BY ITSELF while its trooper stands in a wave; a level's numbers [L1, L2, L3]. Their damage
 * × the holder's damage % (the dmg cards count). cd = ticks between two (GRENADES · SHOCKWAVE · BLACK HOLE — it waits, ready, until it has
 * something to hit) · every = ticks between two shots (DRONES · TURRET).
 */
export const GADGETS = F([
  F({ id: 'grenades', cd: F([90, 72, 56]), range: 200, fly: 12, r: F([44, 50, 56]), dmg: F([55, 78, 105]), pack: 48 }),
  F({ id: 'drones', n: F([1, 2, 3]), orbit: 30, range: 130, every: F([10, 9, 8]), dmg: F([11, 13, 15]) }),
  F({ id: 'turret', every: F([8, 6, 5]), range: 150, dmg: F([10, 11, 12]) }),
  F({ id: 'shock', cd: F([80, 64, 52]), r: F([70, 78, 86]), dmg: F([45, 60, 80]), knock: 28 }),
  F({ id: 'hole', cd: F([180, 150, 120]), range: 200, r: F([80, 90, 100]), last: F([50, 60, 70]), pull: 3, every: 10, dmg: F([8, 11, 14]), pack: 48 }),
]);

// ---- THE ALIENS (kinds 0 … 3). Every attack is TELEGRAPHED (a wind-up the view shows) and DODGEABLE (it lands where it was aimed).
export const ALIEN = F({
  max: 64,          // the pool = the cap of aliens alive at once
  think: 4,         // an alien re-picks its trooper every 4 ticks (staggered by its slot)
  drop: 12,         // the beam's drop: 0.6 s it can not move, hit or be hit
  jitter: 14,       // ± pt around the beam point
  stuck: 3,         // blocked this many ticks in a row → it side-steps, until the way is free …
  detour: 80,       // … at most this many ticks on one side, then the other
  sep: 160,         // two aliens on top of each other push apart by this (sub-units a tick)
  hpPer: 20,        // + % health a wave …
  hpOver: 80,       // … and this much MORE a wave of OVERTIME (it has to end one day)
  dmgOver: 35,      // + % damage a wave of OVERTIME
  packGap: 4,       // ticks between the swarmers of one pack
  touch: 5,         // WALKING INTO an alien costs this much health …
  touchCd: 10,      // … at most twice a second a trooper (0 health a touch = off)
});
export const WALKER = F({ r: 10, speed: 46, speedPer: 2, speedMax: 70, hp: 50, reach: 26, wind: 8, hit: 32, dmg: 10, rec: 8 });
export const SWARMER = F({ r: 8, speed: 104, speedPer: 2, speedMax: 126, hp: 20, pack: 4, lungeR: 64, wind: 6, dash: 8, dashSpeed: 300, touch: 21, dmg: 6, rec: 10 });
export const BRUTE = F({ r: 16, speed: 30, speedPer: 0, speedMax: 30, hp: 420, from: 5,
  range: 180, track: 8, lock: 12, blastR: 30, dmg: 30, rec: 30,        // THE BRUTE'S WARNING: 1 s — the aim line follows for 0.4 s, then HOLDS 0.6 s, then the blast
  stompR: 36, stompWind: 12, stompHit: 44, stompDmg: 22,              // on top of it: the stomp
  walk: 20 });                                                         // P5: after a blast it WALKS 1 s before the next warning — it never stands off a short gun for ever
export const OVERLORD = F({ r: 30, speed: 22, speed2: 34, hp: 4000, hpPer: 25,
  land: 32, landR: 64, landDmg: 20,                                    // it lands on the helipad (1.6 s, the pad glows)
  first: 60, every: 100, every2: 64,                                   // its first attack, then one every 5 s — 3.2 s past half health
  slamR: 110, slamNear: 84, slamWind: 22, slamDmg: 34,                 // SLAM: a ring around it, the circle glows ~1 s first
  castT: 24, pack: 5, pack2: 7, rec: 12 });                            // CAST: a swarmer pack through the beam
/** how many aliens a wave brings, by the troopers that count (solo fewer; 2 – 4 more, never doubled a player — they arrive that much faster, so a wave lasts as long) + the overlord's health (%) */
export const SCALE = F([100, 145, 185, 215]);
export const BOSS_SCALE = F([100, 150, 200, 230]);
/** P5 — a bigger team is HIT HARDER (%, by the troopers that count): a team revives, so it must be pressed — without longer waves */
export const DMG_SCALE = F([100, 135, 205, 330]);
/** P5 — … and its aliens are TOUGHER (health %, the overlord aside — BOSS_SCALE is its own): fewer of them, each one in the fight longer */
export const HP_SCALE = F([100, 115, 135, 160]);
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
export const WAVE = F({ first: 60, breather: 60, heal: 12 });          // the opening (3 s: the gun picks) · the breather after a pick (3 s) · a cleared wave heals this much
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
  // SOLO NEVER WAITS ON THE NETWORK (P6): a one-seat run plays on this phone — its log leaves BEHIND it, one write this often, never waited on
  soloMs: 1000,                         // the solo log's upload beat (its chunks + hashes + the heartbeat in ONE write)
  soloBatch: 400,                       // … at most this many entries a write (a line that was cut catches up in a few writes)
  soloRetryMs: 2000,                    // a refused solo write goes again after this (three times whole, then entry by entry)
});
/** THE FEEL (P2 — VIEW ONLY: nothing here reaches the rules, the hash or the log — feel.js, lab-view.js) */
export const FEEL = Object.freeze({
  easeMs: 150,                          // a drawn thing that the truth moved under eases to it in at most this long …
  snapPt: 96,                           // … unless the gap is bigger than this (pt): then it snaps
  // P7 — THE THUMB'S INTEGRAL (feel.js#createThumb): what the thumb walked that a tick's byte could not say is CARRIED to the next tick —
  // at most this many ticks' walk (a late frame samples two ticks at once: the second is paid from it) …
  carry: 134,                           // (% of a tick's walk)
  keep: 34,                             // … what is carried past this much of a tick's walk (%) …
  leak: 90,                             // … at full speed (%, a tick) it leaks away (a byte never walks more than a tick: a rounding lead must not pile up)
  gapMs: 120,                           // a frame gap longer than this walked nothing (a hidden tab, a hitch): the thumb's count starts again
});
/**
 * THE STICK (P7 — VIEW ONLY; the lab's `?stick=s|m|l|p6`): FLOATING (it appears where the thumb lands), a SHORT THROW (full speed at
 * `throw` pt of drag), IT FOLLOWS THE THUMB (dragging past the edge slides its base along: a reversal is a flick), a tiny dead zone.
 * `p6` = P6's stick as it was (a fixed base, on / off past 10 pt, a 44 pt ring) — the A/B.
 */
export const STICK = Object.freeze({
  s: Object.freeze({ throw: 30, dead: 3, follow: true }),
  m: Object.freeze({ throw: 45, dead: 3, follow: true }),
  l: Object.freeze({ throw: 60, dead: 3, follow: true }),
  p6: Object.freeze({ throw: 44, dead: 10, follow: false }),
  zone: 67,                             // the thumb lands anywhere in the lower two thirds of the screen (%)
  tapMs: 250,                           // a touch that never left the dead zone and lifts this soon = a TAP (the lock-on), not a move
});
