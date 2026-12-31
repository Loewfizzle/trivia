// BOT BLITZ — EVERY NUMBER OF THE RULES (docs/botblitz.md "THE RULES" · "THE GUNS" · "THE ENEMIES"): integers only, FP = 1000 to the unit. Nothing here knows
// a frame, a clock or a screen; the view's own numbers live with the view.
/** the version of these rules: in every run + its hash (a run is only ever replayed by its own) */
export const RULES = 21;
export const TICK_HZ = 60;
export const TICK_MS = 1000 / TICK_HZ;
/** positions: 1000 = one unit */
export const FP = 1000;
/** the causeway: half its width between the rails */
export const LANE_HALF = 4500;
/** the army rolls this far a tick (7.2 units a second) — at first … */
export const SPEED = 120;
/** … then it rolls GENTLY FASTER (P3A): from FAST.from (1:00, P3E) on, FAST.more a tick more (+30 %) over the next FAST.over (by about 4:00, P4G; by 3:00 before: the slower pink let runs live too long, and the big ones need their time). By the DISTANCE alone — army.js#speedAt */
export const FAST = Object.freeze({ from: 432000, over: 1450000, more: 36 });
/** START AS ONE (the owner, P2): the army at the start · the most it can ever count (P4B: 1,999, a last net — nothing in the course is made to reach it; there the count says MAX) */
export const START = 1, COUNT_MAX = 1999;
/** THE COLUMN (P4B, the owner: longer, not wider): at WIDE bots the crowd stops getting wider. Every bot more stands BEHIND it, in a tail that is drawn (swarm.js) and never hit: ONLY THE SHAPE OF WIDE BOTS ROUND THE LEADER touches anything — its front, the leader's place and the shooting
 *  distance stay as they are at WIDE. A loss is still a share of the whole army */
export const WIDE = 150;
/** the lone bot's half width · the army's = BOT_HALF + isqrt((n − 1) × WIDTH_K) up to WIDE: 1 → 400 · 10 → 928 · 100 → 2151 · 150 and more → 2548 — its half length = LONG % of the half width */
export const BOT_HALF = 400, WIDTH_K = 30990, LONG = 135;
/** THE STEERING: the centre can always go REACH_MIN each way; an army at the rail is squashed by its edge, at most by SQUASH % of its half width while it is
 *  small · the centre's top speed a tick (an instant rail-to-rail ask peaks at 1,318, an 80 ms one at 1,117: no real swipe is held back) */
export const REACH_MIN = 1200, SQUASH = 20, CX_MAX = 1120;
/** the gates: the first pair's distance from the start line, then one pair every GATE_EVERY (164 ticks = 2.74 s; P4G: was 19800 — runs had grown too long, and pairs closer together come before more gray steel) */
export const GATE_FIRST = 23400, GATE_EVERY = 19700;
/** a beat of the course comes to life this far ahead of the army */
export const AHEAD = 62000;
/** the five gates: + − × ÷ and the GUN gate */
export const ADD = 1, SUB = 2, MUL = 3, DIV = 4, GUN = 5;
export const OP_NAME = Object.freeze({ [ADD]: 'plus', [SUB]: 'minus', [MUL]: 'times', [DIV]: 'divide', [GUN]: 'gun' });
export const OP_SIGN = Object.freeze({ [ADD]: '+', [SUB]: '−', [MUL]: '×', [DIV]: '÷' });
/** good for you (blue) or bad (red) — told by the kind, never by the count */
export const isGood = op => op === ADD || op === MUL || op === GUN;
/** the longest run anything steps or replays (30:00 — the site's ENDLESS RULE; never felt) */
export const CEILING = 30 * 60 * TICK_HZ;

// ---- THE GUNS. One hit = 1. On a gate it is worth more later (worthAt): by the course's DISTANCE, never by the army's size. Hits a second = base + per × the firing columns:
//      1 bot + PISTOL ≈ 5 hits in one approach (2 s) · 30 + RIFLE ≈ 20 · 300 + MINIGUN ≈ 60, about 40 of them on the side it faces
export const PISTOL = 0, RIFLE = 1, MINIGUN = 2;
export const GUNS = Object.freeze([{ name: 'PISTOL', base: 120, per: 30 }, { name: 'RIFLE', base: 240, per: 60 }, { name: 'MINIGUN', base: 720, per: 90 }].map(Object.freeze));
/** what one hit puts on a + or a − gate at beat `i`: 1 for the first minute … (without it no fire could turn a big army's pair) */
export const WORTH = Object.freeze([[0, 1], [22, 2], [50, 3], [75, 4], [95, 5]].map(Object.freeze));
export const worthAt = i => { let w = 1; for (const [from, v] of WORTH) if (i >= from) w = v; return w; };
/** … and what one SHOT takes off a rolling rock of beat `i` (P2B: an army that faces one from the start of its range breaks it in the first minute; later the RIFLE
 *  leaves about half (P3B), the MINIGUN, rockets + the arc clearly less): by the course's distance too, never by the army's size. Rockets + the arc keep their own numbers */
export const CHIP = Object.freeze([[0, 7], [58, 8], [66, 9], [88, 10]].map(Object.freeze));
export const chipAt = i => { let w = 1; for (const [from, v] of CHIP) if (i >= from) w = v; return w; };
/** A HIT ON GREEN OR PINK (P4F, the owner: they can be killed): one more for each full `per` bots, at least `least`, at most `most` · under RAMPAGE `rage` times that. Never under MEGA BOT; gates, rocks, THE UFO, THE BRUTE + THE BOSS keep their own numbers */
export const FOE = Object.freeze({ per: 30, least: 3, most: 10, rage: 3 });
export const foeHit = n => Math.max(FOE.least, Math.min(FOE.most, 1 + Math.floor(n / FOE.per)));
/** THE MINIGUN IS TIMED: 10 s, then the RIFLE again; another one starts it anew */
export const MINI_TICKS = 600;
/** the firing columns: one more every COL_W of the army's width, never over COLS · how far ahead a shot hits = where a pair LIGHTS UP (2 s) · a little help at a target's edge */
export const COLS = 12, COL_W = 340, RANGE = 14400, LIT = RANGE, AIM_HELP = 150;

// ---- WHAT STANDS ON THE CAUSEWAY (a thing's kind) — ONE list, at most THINGS of them (what does not fit would be missing: run.lost counts it, a test holds it at 0)
export const BLOB = 1, UFO = 2, BRUTE = 3, ROGUES = 4, ROCK = 5, POD = 6, STRAY = 7, LASER = 8, STEEL = 9, THINGS = 48, ROCKS = 10;
/** THE BOSS (P3F) is no thing on the list: he is `run.boss`; this is only his name in what ended a run (BY + BOSS) + in a volley's targets */
export const BOSS = 10;
/** … nor is THE FLOOD (P4K: `run.fl`): what RAMPAGE aims at while it is there */
export const FLOOD = 11;
/** … nor THE STREAM (P4I: `run.sg`) */
export const STREAM = 12;
/** … nor THE AMBUSH's wall (P4I: `run.wl`) */
export const AMBUSH = 13;
/** … nor the pink squad behind a barrier (P4J: `run.nb`) */
export const PACK = 14;
/** … nor THE GIANT (P4L: `run.gi`) */
export const COLOSSUS = 15;
/** what ended a run besides a gate's kind (1 – 4): BY + the thing's kind */
export const BY = 10;
/** THE ENEMIES: the internal working names; `name` stays EMPTY until the owner names them — nothing may print an id */
export const ENEMIES = Object.freeze(['blob', 'ufo', 'brute', 'rogues'].map(id => Object.freeze({ id, name: '' })));
export const isEnemy = k => k >= BLOB && k <= ROGUES;
/** THE ROLLING ROCKS: four lanes, how wide (half) + deep, how fast they roll at you a tick, from how far ahead they roll (2.7 s of it; they are in sight before that), the overlap that is free */
export const ROCK_LANES = Object.freeze([-3375, -1125, 1125, 3375]), ROCK_W = 950, ROCK_D = 900, ROCK_V = 40, ROCK_AT = 26000, ROCK_FREE = 300;
/** THE WALL (P3G, the owner): four numbered rocks in one row, one in each lane, on a beat of their own. They roll `v` a tick and meet the army `back` before that beat's line · at `tell` ahead the numbers are set + shown · `army` % of the expected army, `late` ticks after the
 *  wall came into reach (0.7 s), still breaks the weakest: that is its number (`tight` % of what it can shoot), the other three are `over` % of it · WHERE THE LEADER STANDS DECIDES (as with the door + THE BOSS): every gun is on the rock he faces; before a crack the fire is spread over all four · a rock shot down
 *  opens its lane: who faces THE WEAKEST's as the wall arrives loses nobody (P4A, the owner: a right pick costs nothing), any other's `most` % of the army at most · `paper` = what a paper army is charged for it when a sector is checked (the first wall, the later ones), %  */
export const WALL = Object.freeze({ v: 12, back: 1000, tell: 19500, army: 60, late: 42, tight: Object.freeze([84, 94]), over: Object.freeze([[118, 125], [138, 150], [160, 175]].map(Object.freeze)), most: 14, paper: Object.freeze([0, 16]) });
/** what a rock costs (P3B: it hurts a big army too): a NUMBERED one the number left + ROCK_PCT % of the army (by the part of its number that is left), both × the share of the rock the army covers ·
 *  GRAY STEEL has no number and can't be shot: STEEL_PCT % of the army × that share, never the last drone — but it rolls on to the leader (LEAD) · only MEGA BOT breaks it, with his laser or his body */
export const ROCK_PCT = 30, STEEL_PCT = 20;
/** THE UFO = THE VILLAIN (P3D): one HUNT = `shots` pairs with one missile each, then THE SWOOP. While he hunts he hovers `hi` ahead, high, out of every reach. As you pass a pair's line his ring LOCKS where the leader is; it keeps level with the army up
 *  the road and never moves sideways again; `fall` ticks later (1.0 s since P4G) the missile lands in it: `kill` % of the drones in its `blast` radius, a direct hit on the leader within LEAD.blast · THE SWOOP: he comes down in `down` ticks to `f` ahead, `on` ticks in range (only now
 *  he can be shot), follows the leader `v` a tick; his beam (half `beam` wide) lifts 1 / `lift` of the drones in it a tick, never the leader · at most `most` % of the army he had as it began (P4L) · shot down: all he stole + a prize of `prize` % of the expected army · away: they are gone */
export const UF = Object.freeze({ hi: 21000, shots: 3, fall: 60, blast: 1400, kill: 45, down: 34, on: 180, f: 7600, w: 1900, v: 42, beam: 1300, lift: 54, side: 3200, prize: 10, tough: 60, most: 50 });
/** THE BRUTE (P3D): he comes with the guns. All his distances are AHEAD OF THE LEADER: from `at` on he keeps pace with the army and marches at it, `march` a tick closer, `home` a tick across; every hit pushes him `push` back (never past `back`) · at `near`, or `late` ticks after he
 *  came into reach, THE CHARGE: `roar` ticks (the lane is locked on the side you are on, its middle `lane` from the road's middle, as wide as he is: half `w`), `run` ticks down it to `end`; it costs `kill` % of the drones × the share of him the army covers, once, + a direct hit on the
 *  leader if he covers any of him; then he is in the rail, stunned for `stun` ticks, each hit counts double, + he tumbles off the road · before all that he walks `walk` a tick from `see` ahead on · shot down he rains `prize` % of the expected army */
export const BR = Object.freeze({ see: 34000, walk: 40, at: 15000, w: 1500, d: 700, march: 70, home: 26, push: 250, back: 13600, near: 6000, late: 180, roar: 42, lane: 2250, run: 26, end: 1300, kill: 40, stun: 88, lie: 2700, prize: 10 });
/** his health at 100 expected bots, by what he comes with: [the MINIGUN, ROCKETS, the ARC (lightning)] · what MEGA BOT meets */
export const BR_HP = Object.freeze({ mini: 60, rockets: 240, arc: 215, mega: 12 });
/** THE DOOR BRUTE (P3E; every brute from the 5th sector on): `hp` % of the plain one's health. He comes down the MIDDLE and never follows you. His steel door covers one half of him — yours at first; every `swap` ticks he brings it to the other half, and holds it over his head for the
 *  `lift` ticks before that: nothing is covered then. ONLY WHERE THE LEADER STANDS decides (engine.js#hurt): on the open side every hit counts + pushes, on the door's side every hit clangs · while he charges nothing hurts him · the crash knocks the door out of his hand */
export const BD = Object.freeze({ hp: 70, swap: 75, lift: 18 });
/** THE AVALANCHE (P3E; P4I: FAST): beats without a pair. Rows of gray steel, each fills HALF the road (two lanes that touch): left, right, left, right, never two on the same side. The shout comes `call` ticks before the pair in front of it is passed, the first row meets you `lead` ticks after that pair; the barrels roll `v` a tick (a speed of their own: ROCK_V moves the numbered rocks), from `at` ahead ·
 *  `rows` = how many: the first one of a run, the second, all later ones (from … to) · `step` = the ticks between two rows, the same way; from place `hard` … `hardest` of the course on (4:00) it shrinks from the first to the second of `last` · A ROW CHARGES ONCE, as it passes his line, `pct` % of what stands in its half; if it covers HIM it is a direct hit · `end` = how far behind the leader the last row has to be */
export const AV = Object.freeze({ call: 60, lead: 130, v: 120, at: 42000, rows: Object.freeze([[5, 5], [6, 6], [6, 8]].map(Object.freeze)), step: Object.freeze([45, 33, 28]), hard: 88, hardest: 130, last: Object.freeze([24, 20]), pct: 6, end: 2500 });
/** THE AMBUSH (P4I, the owner; ambush.js): the first time a run's seven picks are full, no gun comes yet: the next ship brings it. As the gun has landed (`land` ticks after the ship has set him down) a solid pink wall stands on the horizon, rail to rail; it comes `v` a tick + meets him `come` ticks later · `size` = its number by his real army (between two of them in proportion) · P4I-2: under a RAMPAGE it burns row by row while it comes on, the front first: by its PLACE, not by his hits, so that its last row (`deep` behind its front) bursts `stop` in front of his army; pressed late it still falls, within `late` · its two blue gates behind it are worth `gift` % of the army he has then (no pick, nothing beside them) · his own guns take 1/`chip` a hit,
 *  never more than `guns` % · what is left of it costs him `pct` % of his army in proportion, never the leader, never the armour · melted it frees `free` % · after ship `ships` there is none: the gun comes at once */
export const AM = Object.freeze({ land: 56, come: 210, v: 12, size: Object.freeze([[50, 150], [200, 420], [800, 1055], [2000, 2325]].map(Object.freeze)), deep: 4000, stop: 1500, late: 2000, chip: 200, guns: 15, pct: 60, free: 5, gift: Object.freeze([48, 52]), ships: 6 });
/** (P4I-2) `lit`: the first fill of a run begins with so many of its seven pieces, + a wrong pick takes nothing from it: five right ones fill it */
/** RAMPAGE (P3E; P4F: IT IS PRESSED): `need` right picks in a row (the first `free` pairs + the weapon gates count neither way) → it is FULL: the next ship pays double, and it waits for the button (engine.js#canPress). Pressed: `ticks` of minigun fire at the nearest enemy or numbered rock ANYWHERE across the road,
 *  else at the gate you face, else at THE BOSS. While it waits the right picks go on counting for the next one, up to `on` of them (tuned: with five he fills a second one inside THE BOSS's fight and beats him nine times in ten) · a run holds at most `most` presses (the judge's own bound) · P4I: it can't be pressed in the last `quiet` ticks before an avalanche is called either: its five seconds would find nothing to shoot */
export const RG = Object.freeze({ need: 7, lit: 2, free: 4, ticks: 300, on: 4, most: 60, quiet: 200 });
/** the ROGUES: they start running `at` ahead, `v` a tick towards you (P4G: half of what it was, `was` — course.js meets you with them at the very same place), `home` a tick across · `pct` = a group is so much (%) of what P4F made it (a third smaller) ·
 *  P4I-2, FAIR: as it comes into sight (`see` ahead) and again as it starts to run a squad is never more than `most` times the REAL army he has then, `few` robots at the least (course.js#squadLimit: from about 3:30 on it climbs back) ·
 *  `first` = THE FIRST GROUP of a run always dies when he faces it (SHOOT PINK! has to be true): its hits are worth so much that it is gone after this share (%) of what he can shoot before it reaches him */
export const RO = Object.freeze({ at: 34000, v: 31, was: 62, home: 20, pct: 67, soft: 130, first: 45, see: 46500, most: 2, few: 8 });
/** THE FLOOD (P4K, the owner; flood.js): `beats` beats without a pair, the road full of pink from rail to rail. `lanes` side by side, `per` robots in each, `gap` apart; they run `v` a tick · as he has passed the pair in front of it its front stands `from` ahead (it is seen running in from the horizon for `rush` ticks, then it can be hit) ·
 *  A HIT fells so many that all his hits together fell `over` % of them; the hole is at most `wide` lanes to each side of the leader's own (under RAMPAGE the whole road, `rage` times a minigun's hits), a lane further off counts as `side` more of the way, no lane is mown further back than `deep` · every robot that runs past him counts: he loses `pct` % of that share of the army he has right then, never the last bot, never the armour ·
 *  as its last robot is gone `gain` % of his army in captured bots run over to him, `least` at least · `calm` = the ticks between it and any other big thing */
export const FL = Object.freeze({ beats: 3, lanes: 12, per: 100, gap: 530, v: 31, from: 20000, rush: 50, over: 120, wide: 3, side: 900, deep: 12000, rage: 2, pct: 50, gain: 5, least: 10, calm: 180 });
/** THE GIANT (P4L, the owner; giant.js): once a run he rises out of the flood of sector `sector`, `wait` ticks after it began, in `rise` ticks. He keeps `f` ahead of the leader, his feet `foot` out; his rise bursts all pink nearer than `front`, the rest keeps that distance · `beats` = the beats without a pair he needs behind the flood's own ·
 *  `stomps` = how many in each round, `lead` ticks into it the first is told; told for `warn` ticks, by the round, the next one `after` ticks after it landed (so long the glowing piece can be hit, each tick a third) · A HIT counts only if THE LEADER stands in that half: `hit` % of his army, one at least, never the last bot, never the armour ·
 *  THE PLATE: half `pw` wide, `px` out, it lies `pd` ahead for `ride` ticks, then it comes · who runs over it: `freeze` ticks · `hold` = the ticks in line with it a piece takes, `eye` the eye's; in line = `line` over the middle on its side, for the eye not more than `wide` out · `crash` = his fall, `time` = so long the eye lies there · dead: `gain` % of the army in captured bots, `least` at least, + `prize` points ·
 *  behind him, till the next pair or ship: a small group every `every` ticks, `last` ticks of his fire · not dead in time: `some` % · `die`, `leave` = the ticks of his end, of his way off · `paper` = what the expected army has more of it (%) */
export const GI = Object.freeze({ sector: 4, beats: 10, wait: 180, rise: 110, f: 8000, foot: 3900, front: 12000, stomps: Object.freeze([2, 2, 3]), lead: 24, warn: Object.freeze([60, 45, 33]), after: 60, hit: 12, pw: 850, px: 2250, pd: 3500, ride: 60, freeze: 180, hold: 120, eye: 180, line: 900, wide: 1700, crash: 40, time: 300, gain: 25, least: 50, some: 10, prize: 1000, die: 60, leave: 100, paper: 6, every: 66, last: 40 });
/** THE STREAM (P4I, the owner: something to shoot; stream.js): small pink robots in loose groups. From beat `from` (0:12) on; they run `v` a tick, their rows stand `gap` apart, a group is half `wide` wide by how many stand in a row (3, 4, 5), its middle at `side` or in the middle of the road · it meets him `meet` before its pair's line; a second one, `twice` % of the time
 *  by the beat, before it (`early`) · `secs` = its health: so many hundredths of a second of the expected army's fire, as much of it as can land on it, by the beat · it costs `pct` % of his real army at most, at least one bot, never the leader; a row is `d` deep (half), an overlap under `graze` is free · shot down whole it frees `free` % of the expected army (`least` to `most` bots) ·
 *  P4I-2, THE ARMY: from place `half` … of the course on (0:30, 1:00) a group fills ONE HALF of the road: `army` robots in rows of `rows`, half `broad` wide, its middle at `mid`, the rows `near2` apart; it changes sides every time · `toll` = what a whole group costs that meets him (%), by the place it stands at (at first, from 1:00, from 3:00) ·
 *  WHILE A RAMPAGE RUNS one more every `every` ticks, no bots in it: it runs in for `rush` ticks before it can be hit, stands `near` ahead or a little further, holds `last` ticks of all his fire; a hit takes `rage` */
export const SM = Object.freeze({ into: 3, from: 4, v: 31, gap: 780, wide: Object.freeze([850, 1080, 1300]), side: 2850, meet: 4300, early: 12300, twice: Object.freeze([[8, 0], [22, 35], [40, 60], [60, 90]].map(Object.freeze)), secs: Object.freeze([[4, 60], [11, 100], [50, 130], [60, 200]].map(Object.freeze)),
  d: 300, toll: Object.freeze([[0, 5], [22, 10], [66, 15]].map(Object.freeze)), half: Object.freeze([11, 22]), army: Object.freeze([36, 63]), rows: 9, broad: 1950, mid: 2250, near2: 630, graze: 300, free: 2, least: 2, most: 5, every: 34, rush: 16, near: 11500, last: 30, rage: 3 });
/** NO WAY BACK (P4J, the owner; barrier.js): behind a pair concrete closes the middle of the road, from the gates to the moment the next pair lights up, and the same pink squad stands in both halves: the gate he picks decides. `half` = half as thick as it is · `into` = the ticks his army is pushed into its half · the squad: `rows` rows `gap` apart, its first one `front` ticks of the way in front of the gates (9 to 12 units);
 *  it runs `v` a tick once he has picked, a row meets him `touch` % of his army's length before him · A HIT TAKES his army / `per` robots, `least` at the least, under RAMPAGE `rage` times that: so the sum is as true at 2,000 bots as at 100 · THE NUMBERS, for the army he has 19.7 units before the pair, with `thumb` % of the hits one approach can land on its gate:
 *  the wrong gate leaves `close` % of the right one (the first barrier of a run `easy` %), beside a × or a ÷ the + or − is the right one `live` times in a hundred, the squad is `squad` % of what the wrong one leaves, + `slack` % of those hits at least: who lands them all on the wrong gate is still short · a − takes `most` % of his army at most · over `red` bots (the first one, the later ones) its gates are always red ones (two blue ones would both be MAX) · `calm` = the ticks between it and any other big thing · `read` = the ticks he has to read its numbers before his side is fixed, at least (P4L: 2.5 s; no pair stands on the beat before it) */
/** (P4K, the owner: "I completely missed it") the concrete begins `front0` before the gates with a big block, half as wide as `block`, `long` deep: his side is FIXED as he is `fix` before the gates, so that he is round it in time; until the gates he keeps clear of the block, behind them of the wall alone */
export const BAR = Object.freeze({ half: 250, block: 600, front0: 5000, long: 1200, fix: 8000, into: 18, rows: 8, gap: 600, front: 64, v: 31, touch: 70, per: 25, least: 3, rage: 3, thumb: 98, close: 75, easy: 48, live: 70, squad: 113, slack: 12, most: 90, red: Object.freeze([400, 900]), calm: 360, read: 150 });
/** THE FIRST RED GATES (P4H, the owner: a beginner who guesses must not lose everything): in the beats `from` … `to` (0:25 to 0:42) a − takes at most so many per cent of his REAL army, set as the pair is GATE_EVERY away (P4J) */
export const FIRST_RED = Object.freeze({ from: 8, to: 14, most: 75 });
/** a blob clump's half depth · a contact trades at least one body a tick, a clump within ~TRADE ticks */
export const BLOB_D = 750, TRADE = 16;
/** (P4K) … it pops: never more than so many ticks of his fire, as he sees it · but so many at least */
export const BLOB_T = 55, BLOB_LEAST = 3;

// ---- THE SPECIALS (from a supply pod; ONE at a time, a new one replaces the old): their length in ticks
export const ROCKETS = 1, SHIELD = 2, ARC = 3, MEGA = 4;
export const SPECIALS = Object.freeze([null, { id: 'rockets', ticks: 600 }, { id: 'shield', ticks: 480 }, { id: 'arc', ticks: 600 }, { id: 'mega', ticks: 480 }].map(s => s && Object.freeze(s)));
/** ROCKETS: a volley of three every RK.every ticks, RK.fly ticks in the air; each = RK.hp hits, RK.near to all within RK.splash */
export const RK = Object.freeze({ every: 40, fly: 20, hp: 9, near: 4, splash: 2600, wide: 1700 });
/** THE ARC LASER = CHAIN LIGHTNING: a strike every AR.every ticks (2.5 a second), from the army's front to the nearest four ahead, anywhere across: the hits of each link */
export const AR = Object.freeze({ every: 24, hits: Object.freeze([10, 7, 5, 3]) });
/** MEGA BOT (P2B): the army runs together into ONE narrow giant for his 8 s (the join, the fight + the warning are all inside them). `half` + `long` = what he covers (half) ·
 *  `step` = a step of his (ticks: the picture's feet + the sound's) · `join` = the ticks he is made in · `warn` = the last second · `back` = the ticks the army's width takes to come back · THE BURST's wave
 *  clears the crowds + rocks up to `wave` ahead and hits all else there for `hit`; it waits for a laser gate or a rock nearer than `clear` */
export const MG = Object.freeze({ half: 1375, long: 1125, step: 24, join: 48, warn: 60, back: 30, wave: 9000, hit: 40, clear: 2600 });
/** HIS LASER (P3C): one beam straight ahead that stops at nothing. `half` = half as wide as it is (1.5 lanes in all) · `far` = how far ahead it does damage, and where it ENDS (P3D: on a 390 x 844 phone its tip hangs at y 280, 3/4 of the way from his cannon to the top of the road you see) · `steel` = the ticks gray steel stands in it · every `beat` ticks a crowd, a numbered rock,
 *  the UFO or a brute loses its first number / so many beats: a crowd burns all the way to him, and what is left of it he smashes with his body */
export const BEAM = Object.freeze({ half: 1690, far: 18000, steel: 20, beat: 4, crowd: 30, rock: 11, foe: 15 });
/** HIS THREE WEAPONS (P3E), another one each time he comes (course.js#weaponOf): the laser · THE GROUND SLAM · THE MISSILE STORM. The last two are WAVES over the whole width of the road: one every `every` ticks, it starts at tick `land` of that and rolls `far` ahead in `roll` ticks;
 *  whatever it reaches it breaks, gray steel too (a slam that rolls less far than 10.5 units lets the magenta through between two of them) */
export const LASERS = 0, SLAM = 1, STORMS = 2;
export const WAVES = Object.freeze([null, { every: 48, land: 26, roll: 12, far: 10500 }, { every: 44, land: 6, roll: 36, far: 15500 }].map(w => w && Object.freeze(w)));
/** HIS STRETCH (P3B): what stands in his 8 s comes to life when he does — and something else for who missed his pod. Each thing he smashes rains its own bots (a thing's `g`), at most RAIN % of the expected army in one stretch */
export const RAIN = 30;
/** THE LASER GATES (P2B): beams across the whole lane but for ONE gap (its middle `x`, half as wide as `w`). What stands outside it costs LZ.cost % of its share of the army — one bot is
 *  always left. `edge` = the gap's own little help on each side · a sliding one goes LZ.v a tick, one steady speed, from the moment it is in sight (LZ.see) */
export const LZ = Object.freeze({ cost: 40, edge: 60, v: 11, see: 42000 });
/** THE LEADER (P3C): the first bot is YOU, always at the army's true centre; the count still holds him (1 = he alone). `half` = his own half width: everything he can be hit by is judged against that, as it passes his line · a missile hits him
 *  when its middle lands within `blast` of him · THE ARMOUR: the first direct hit cracks it, a second one while it is cracked ends the run; `safe` ticks after a crack nothing touches him or his drones (gates still count) · every stop up to the `mends`th
 *  and every SHIELD repair him */
export const LEAD = Object.freeze({ half: 350, blast: 1050, safe: 180, mends: 4 });
/** THE ARMY SAVES YOU (P4B, the owner): he is cracked and a hit would end the run → had he `need` bots or more as that hit FIRST TOUCHED the army, he lives: `cost` % of that number is gone in all (what the hit itself took is part of it), LEAD.safe ticks of peace, he stays cracked. At most `most`
 *  times a run (P4F: once, it pays for the stronger guns). A SHIELD goes first; a gate that takes everybody is never saved from */
export const SAVE = Object.freeze({ need: 200, cost: 50, most: 1 });
/** … and later its cost climbs (P3A, THE LATE RAMP): by the course's distance, the same for every army — a share, so a great one pays as much of itself as a small one */
export const LZ_COST = Object.freeze([[0, 40], [44, 45], [68, 52], [95, 60], [123, 70]].map(Object.freeze));
export const cutAt = i => { let w = 40; for (const [from, v] of LZ_COST) if (i >= from) w = v; return w; };

// ---- THE STOPS (P3A): the mothership ends every sector. It comes DOCK.lead before the stop's own line, the army is banked DOCK.bank ticks in; DOCK.ticks in all, a ride to the next zone DOCK.ride. All the
//      while nothing fires, nothing can hurt, no special's time runs — and the army rolls on · `hid` = by then a ride's warp hides the whole road (pose.js): what a win over THE BOSS skips is skipped there
export const DOCK = Object.freeze({ lead: 13800, bank: 62, ticks: 120, ride: 180, hid: 88 });
/** THE BOSS (P3F, the owner): he comes behind the 8th ship. All in ticks of HIS OWN clock (`run.boss.t`), which starts when he arrives. `enter` = nothing can be hit, nothing shoots · THE CLAW ROUNDS, `round` long, at most `rounds` of them: the pair is passed `pair` ticks in, then two lasers, `first` + `second` in, each
 *  warned `warn` ticks (the 1st, the 2nd, every later one), `beam` ticks on: a lane `lane` (half) wide, its middle `mid` out, on the half the leader is on · THE CORE's rounds, `cround` long: THE MEGA LASER over the whole road (`cwarn`: its 1st warning, `cless` shorter each time, down to the 3rd's, and the round with it (P4B: fight.js#cwarnOf + croundOf); `cbeam`) but for ONE gap `gap` (half) wide at one of `gaps`, never within `off` of the
 *  leader; then the core is open for `open`, then a pair (passed `cpair` ticks in) · `claw` + `core` = their health · a hit counts 1, 1 more for each full `per` bots, at most `most` · a beam takes `cost` % of the drones that stand in it, once · `away` = he flies off · `die` = his end, then the ride · `prize` = the points */
export const BS = Object.freeze({ claw: 420, core: 1240, enter: 150, rounds: 5, round: 384, pair: 96, first: 108, second: 240, warn: Object.freeze([90, 72, 54]), beam: 18, lane: 1500, mid: 2250,
  cround: 510, cwarn: 120, cless: 18, cbeam: 60, open: 234, cpair: 506, gap: 1500, gaps: Object.freeze([-1200, 0, 1200]), off: 500, cost: 40, per: 100, most: 4, away: 3540, die: 162, prize: 10000 });
/** his SHIELD pod's number + how far from the middle it may stand */
export const BS_POD = Object.freeze({ n: 5, x: 1500, back: 2500 });
/** the zones: seven (which stops are a ride to the next one: course.js#RIDES) */
export const ZONES_N = 7;
/** a pod's half width · a stray group's · how near a touch is */
export const POD_W = 820, POD_D = 600, STRAY_W = 480, TOUCH = 260;
