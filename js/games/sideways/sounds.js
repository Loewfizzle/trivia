// SIDEWAYS — THE SOUNDS' TABLE + THE MIX + THE SMALL RULES (U4 — docs/sideways.md "THE SOUND"). PURE: no audio, no DOM, no clock — the list
// of sounds, ONE table of levels, THE ENGINE's own throttle, which pop a burst plays, the crackle's rule, THE ANNOUNCER's order. The player
// is sfx.js. A VIEW's file: the engine, the replay and the hash never hear it — the game works silent.
import { SOUND_DATA } from './sound-data.js';
import { DISTRICT_SOUND } from './district-data.js';

/** a sound: its id (= its file under assets/sideways/audio/, unless `dir` says another folder under audio/) · its PRIORITY (who keeps a voice
 *  when all are busy: 5 the blast, the crash, the announcer · 4 a moment · 3 a big one · 2 the car's · 1 a corner's note · 0 a loop) ·
 *  its SET: 1 = the first drive waits for it · 2 = fetched right after, never waited for */
const snd = (id, pri, set, dir = 'sw', file = id) => Object.freeze({ id, dir, file, pri, set, data: SOUND_DATA[file] || null });
export const SOUNDS = Object.freeze([
  snd('engine-on', 0, 1), snd('engine-off', 0, 1), snd('screech', 0, 1, 'sw', 'screech-loop'), snd('scrape', 0, 1, 'sw', 'scrape-loop'),
  snd('engine-surge', 0, 1), snd('engine-rev', 0, 1),
  snd('chirp', 2, 1, 'sw', 'grip-chirp'), snd('blip', 1, 1, 'sw', 'corner-blip'),
  snd('pop-small', 2, 1), snd('pop-big', 3, 1), snd('crackle', 2, 1),
  snd('perfect-blast-1', 5, 1), snd('perfect-blast-5', 5, 1), snd('perfect-blast-3', 5, 1), snd('gear-up', 4, 1),
  snd('car-crash', 5, 1), snd('barrier-hit', 5, 1), snd('glass', 4, 1),
  snd('gem', 3, 1), snd('near-miss', 2, 1), snd('horn-car', 2, 1), snd('horn-truck', 2, 1), snd('jump', 3, 1), snd('landing', 4, 1), snd('pop-ups', 3, 1),
  snd('best', 3, 1, 'jaywalk', 'new-best'),   // REUSED: JAYWALK's new-best (YOUR BEST)
  // the second set
  snd('whoop', 4, 2), snd('siren', 0, 2, 'sw', 'siren-loop'), snd('cop-wreck', 4, 2), snd('air-brake', 4, 2), snd('splash', 4, 2), snd('fall', 4, 2),
  snd('streak-up', 3, 2), snd('flame-out', 2, 2), snd('nuke-ignite', 5, 2), snd('explosion', 4, 2), snd('double-bang', 5, 2),
  snd('say-busted', 5, 2), snd('say-nuclear', 5, 2), snd('say-tunnel', 5, 2), snd('say-record', 5, 2),
  snd('bell', 4, 2, 'sfx/overclock', '19-starting-bell'),   // REUSED: THE BELL at THE MATCH's cap (OVERCLOCK's)
]);
export const SOUND_IDS = Object.freeze(SOUNDS.map(s => s.id));
/** the loops of a whole run (a source each — never one a play) */
export const LOOPS = Object.freeze(['engine-on', 'engine-off', 'screech', 'scrape']);
export const VOICES = 10;
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x), gain = dB => Math.pow(10, dB / 20);

// ---- THE MIX — ONE TABLE: how loud each sound IS (dB: the K-weighted level of its loudest 100 ms THROUGH A PHONE's SPEAKER, full scale = 0);
// the gain on the file follows from the file's own number (sound-data.js `phone`). THE ORDER (the owner): 1 the crash · 2 the announcer ·
// 3 PERFECT, GEAR UP, NUCLEAR · 4 the whoop, the air brake, the siren up close · 5 the gem, the near miss, the horns · 6 the release pops ·
// 7 the engine · 8 the screech, the corner note. A bang is at most 10 dB over the engine at full pull (in bed with headphones it must not hurt).
// LEVEL goes IN; what comes OUT is what counts: the limiters bite each file differently, so the numbers inside a group are trimmed by the
// game's RECORDED output (tests/integration/sideways-ears.mjs --only=single): crash +7.5 over the engine · announcer +6.8 … 7.1 · bangs +5.2 … 6.1 · ≈ +4.5 · +1 … 4 · pops ≈ 0 … +0.7
export const LEVEL = Object.freeze({
  'car-crash': -2.8, 'barrier-hit': -3, glass: -8.5,
  'say-busted': -8.2, 'say-nuclear': -8.5, 'say-tunnel': -7, 'say-record': -8.2,
  'perfect-blast-1': -7.5, 'perfect-blast-5': -7.1, 'perfect-blast-3': -8.9, 'nuke-ignite': -8, 'gear-up': -8.6, 'double-bang': -7.2, explosion: -8.6,
  whoop: -11.1, 'air-brake': -10.1, landing: -9, 'cop-wreck': -9.5, jump: -12.5, fall: -13, splash: -12, 'streak-up': -12,
  gem: -13.2, 'near-miss': -14.1, 'horn-car': -14.9, 'horn-truck': -14.9,
  'pop-small': -14.4, 'pop-big': -15, crackle: -15, 'pop-ups': -15.5, 'flame-out': -17,
  'engine-on': -16.5, 'engine-off': -20, 'engine-surge': -15.6, 'engine-rev': -16,   // (≈ 5 dB over the engine before U4: −22.5 at its loudest)
  scrape: -18.5, screech: -21.5, chirp: -21, blip: -25.5,
});
/** a sound's gain at its level — `db` over it */
export const gainOf = (id, db = 0) => { const s = SOUNDS.find(x => x.id === id); return s && s.data && LEVEL[id] != null ? gain(LEVEL[id] + db - s.data.phone) : gain(db); };
export const MIX = Object.freeze({
  gearPop: 6.5,                          // dB: GEAR UP's pop-big over a release's (−9.5)
  snuff: -5,                             // dB: a flame put out by a scrape = flame-out, softer
  after: -7,                             // dB: the clang + the glass when a car hit came first (they follow the crunch, never cover it)
  gapClunk: -10, clunkRate: 0.72,        // MISSED THE JUMP: the belly on the broken edge = the clang, low + soft
  revAgain: -10,                         // the start's rev after PLAY AGAIN: half as loud to the ear
  shimmer: 5.5,                          // dB: PERFECT's shimmer over a corner's note (−21)
  best: 1.2, bell: 0.8,                  // (gains: other games' files, at their level before U4)
  gemRate: 0.06, popRate: 0.12, blastRate: 0.03,
  // THE SIREN: far … on your bumper (dB) · in / out / over the crash / under the whoop's tail (s) · the cut at the cop's own hit (s)
  siren: Object.freeze([-21, -11.2]), sirenIn: 0.35, sirenOut: 0.8, sirenBust: 0.6, sirenDelay: 0.45, wreckCut: 0.24,
  // THE MUSIC: under the car while it drives (a share of the listener's own level); lifted ON FIRE + NUCLEAR; lower while a cop chases
  music: 0.72, musicFire: 0.84, musicNuke: 0.94, musicChase: 0.55, duckIn: 0.12, duckOut: 0.9,
});
/** THE MUSIC's DUCKS — [the level, seconds]; the DEEPEST one wins, they never multiply. `say`: as long as the line (its seconds: sfx.js), back over `sayOut` */
export const DUCK = Object.freeze({ gear: Object.freeze([0.34, 0.6]), crash: Object.freeze([0.3, 2.3]), storm: Object.freeze([0.6, 1.4]), say: 0.33, sayOut: 0.6 });
/** HOT STREAK: THE MUSIC's SWEEP when ON FIRE / NUCLEAR is reached: down to `hz` in `in` s, held `hold` s, open again over `out` s */
export const STREAK_SND = Object.freeze({ hz: 700, in: 0.04, hold: 0.09, out: 1.1 });
/** the music's level under the car at a streak level (0 none · 1 HOT · 2 ON FIRE · 3 NUCLEAR) */
export const streakMusic = lvl => (lvl >= 3 ? MIX.musicNuke : lvl >= 2 ? MIX.musicFire : MIX.music);
/** an explosion at a streak of 15, 20, 30 and every 10 after */
export const bigStreak = n => n === 15 || (n >= 20 && n % 10 === 0);
/** a soft limiter after the game's own sounds: a bang over a GEAR UP never clips. TRAP (measured off the recorded game, U4): the one before (−8 / 6 / 8) took
 *  4 – 8 dB off exactly the bangs — the crash came out UNDER the announcer, a PERFECT under the whoop. It only catches what is over full scale now */
export const LIMITER = Object.freeze({ threshold: 0, knee: 6, ratio: 3, attack: 0.002, release: 0.12 });
export const TRIM = 1;

/** THE MUSIC by THE GAME LOOK (the console's mood stations — audio/mood.js); the menu's songs if a deck will not load */
export const MUSIC = Object.freeze({ day: 'mood:day', night: 'mood:late', fallback: 'menu' });
export const musicFor = look => [look === 'day' ? MUSIC.day : MUSIC.night, MUSIC.fallback];

// ---- THE ENGINE (U4): two loops, ON and OFF the gas, by A THROTTLE OF ITS OWN — for the sound only: the car's speed is constant inside a
// gear, the rules + the replay never see it. A REAL SLIDE (`slip` rad to one side for `ticks` ticks under the thumb — the drift ribbon's
// rule, fx.js#BACKFIRE: quick left-right taps keep the engine on) takes the gas off: the pitch falls to `low` in `drop` s, the mix to the off
// loop in `offS` s. OUT = the tick the thumb lets go; the gas comes `wait` s later unless a new hold has started (in S-bends it stays off):
// the mix back in `onS` s, the pitch climbs `from` → `to` over `climb` s, then holds with a slow small waver. A gear lifts the whole range
// a little (`gears`), its first moment a little more (`lift`, fading over `liftS`)
export const GAS = Object.freeze({ slip: 0.14, ticks: 8, low: 0.75, drop: 0.12, offS: 0.1, wait: 0.25, onS: 0.2, from: 0.85, to: 1.2, climb: 1.2, waver: 0.01, waverHz: 0.31,
  gears: Object.freeze([0.96, 1.08]), v0: 24, v1: 32.6, lift: 0.05, liftS: 0.55, climbDb: -2.5, fadeIn: 0.25, cut: 0.02 });
/** gasStep's answers */
export const GAS_IN = 1, GAS_OUT = 2, GAS_ON = 4;
/** the throttle's record: [0] on the gas · [1] since (s) · [2] the pitch it dropped from · [3] the side of the slide being timed · [4] since which
 *  tick · [5] held · [6] the thumb let go at (−1: not waiting) · [7] the tick the slide began · [8] the last slide's ticks · [9] the mix 0 off … 1 on · [10] t · [11] this slide is a real one already */
export const gasNew = () => new Float64Array(12);
export function gasReset(G, t) { G.fill(0); G[0] = 1; G[1] = t; G[2] = GAS.from; G[6] = -1; G[9] = 1; G[10] = t; }
/** ONE FRAME: held 0 / 1 · slip (rad) · the engine's tick · t the picture's clock (s) → GAS_IN a real slide began | GAS_OUT the thumb let go after it | GAS_ON the gas is back */
export function gasStep(G, held, slip, tick, t) {
  const a = slip < 0 ? -slip : slip, side = slip < 0 ? -1 : 1, dt = t > G[10] ? t - G[10] : 0;
  let ev = 0;
  if (!held || a < GAS.slip) G[3] = 0;
  else if (side !== G[3]) { G[3] = side; G[4] = tick; G[11] = 0; }
  else if (G[11] === 0 && tick - G[4] >= GAS.ticks) {
    G[11] = 1; G[7] = G[4]; ev = GAS_IN;
    if (G[0] === 1) { G[2] = gasRate(G, t); G[0] = 0; G[1] = t; }
  }
  if (held) G[6] = -1;
  else if (G[0] === 0) {
    if (G[5] === 1) { G[6] = t; G[8] = tick - G[7]; ev |= GAS_OUT; }
    if (G[6] >= 0 && t - G[6] >= GAS.wait) { G[0] = 1; G[1] = t; G[6] = -1; ev |= GAS_ON; }
  }
  G[5] = held ? 1 : 0;
  G[9] = clamp01(G[9] + (G[0] === 1 ? dt / GAS.onS : -dt / GAS.offS)); G[10] = t;
  return ev;
}
/** how far the climb is, 0 … 1 (fast at first, easing into the top) */
const climbed = (G, t) => { const u = clamp01((t - G[1]) / GAS.climb); return u * (2 - u); };
/** the throttle's pitch, before the gear's */
export function gasRate(G, t) {
  if (G[0] === 0) return G[2] + (GAS.low - G[2]) * clamp01((t - G[1]) / GAS.drop);
  const over = t - G[1] - GAS.climb;
  return GAS.from + (GAS.to - GAS.from) * climbed(G, t) + (over > 0 ? GAS.waver * Math.sin(over * 2 * Math.PI * GAS.waverHz) : 0);
}
/** the gear's part: the table's first stage … its last · `lift` 1 → 0 after a GEAR UP */
export const gearRate = (spd, lift) => GAS.gears[0] + (GAS.gears[1] - GAS.gears[0]) * clamp01((spd - GAS.v0) / (GAS.v1 - GAS.v0)) + GAS.lift * clamp01(lift);
/** the two loops' shares (equal power) — the on loop is `climbDb` softer as the climb begins */
export const gasOn = (G, t) => Math.sin(G[9] * Math.PI / 2) * gain(GAS.climbDb * (G[0] === 1 ? 1 - climbed(G, t) : 0));
export const gasOff = G => Math.cos(G[9] * Math.PI / 2);
/** THE SURGE as the gas comes back: after a slide longer than `ticks`, at most once every `gap` s; the next slide cuts it (over `cut` s) */
/** (`rate`: the take's own revs lie under the loop's — measured off the recorded game: 0.66 … 0.90 over 0.86 … 1.18 — so it runs faster: ONE engine) */
export const SURGE = Object.freeze({ ticks: 26, gap: 4, cut: 0.06, rate: 1.28 });
export const surges = (slideTicks, since) => slideTicks > SURGE.ticks && since >= SURGE.gap;
/** THE ENGINE's DIPS — the deepest wins, never multiplied: `gear` under GEAR UP (held `gearS`, eased back over `backS`) · `shot` (−4 dB) under
 *  every one-shot of the order's 4 and 5 for `shotS` s, and as long as the announcer speaks */
export const DIP = Object.freeze({ gear: 0.32, gearS: 0.6, backS: 0.35, shot: gain(-4), shotS: 0.3 });
export const gearDip = since => (since < 0 ? 1 : 1 - (1 - DIP.gear) * clamp01(1 - (since - DIP.gearS) / DIP.backS));
const knob = (v, most) => { const n = Number(v); return v != null && v !== '' && Number.isFinite(n) ? gain(Math.max(-most, Math.min(most, n))) : 1; };
/** `?gearvol=` (dB, −12 … +12) → the gain on every GEAR UP sound · `?enginevol=` (dB, −9 … +9) → on the whole engine; anything else = 1 */
export const gearVol = v => knob(v, 12);
export const engineVol = v => knob(v, 9);

// ---- THE DRIFT SCREECH: in with the slide's strength (nothing under ≈ 6°; whole at 22°), never a hard cut
export const SCREECH = Object.freeze({ from: 6 * Math.PI / 180, full: 22 * Math.PI / 180, up: 0.05, down: 0.11, r0: 0.93, r1: 1.07 });
/** how deep the slide is, 0 … 1 (`slip` = the nose against the moving direction, radians) */
export const slideOf = slip => clamp01(((slip < 0 ? -slip : slip) - SCREECH.from) / (SCREECH.full - SCREECH.from));

// ---- THE GRIP CHIRP: as the tyres bite back on a REAL straighten — a slide of at least CHIRP.s seconds that got CHIRP.deep deep, and
// never two within CHIRP.gap (a tiny tap makes none)
export const CHIRP = Object.freeze({ s: 0.3, deep: 0.45, gap: 0.4 });
export const chirps = (lastedS, peak, sinceS) => lastedS >= CHIRP.s && peak >= CHIRP.deep && sinceS >= CHIRP.gap;

// ---- THE POPS: ONE SOUND A BURST (never one a flame). INTO a slide: a small one, every `nth` real slide, `gap` s apart at least. OUT of a real
// slide, at once: small after a short one, big after a long (`ticks`) or a deep (`deep` rad) one
export const POPS = Object.freeze({ nth: 3, gap: 4, ticks: 26, deep: 0.3 });
export const popsIn = (n, since) => n % POPS.nth === 0 && since >= POPS.gap;
export const popOut = (hold, peak) => (hold >= POPS.ticks || peak >= POPS.deep ? 'pop-big' : 'pop-small');
/** THE CRACKLE: only after a slide of `ticks` (0.9 s) and more, only once its corner is judged WITHOUT a PERFECT, within `late` s of the release
 *  (`apart`: the judging against the release, s — the corner may be judged a moment before the thumb lets go), `gap` s apart at least */
export const CRACKLE = Object.freeze({ ticks: 54, late: 0.4, gap: 4 });
export const crackles = (slideTicks, apart, since) => slideTicks >= CRACKLE.ticks && (apart < 0 ? -apart : apart) <= CRACKLE.late && since >= CRACKLE.gap;
/** PERFECT's blast: the three takes in turn */
export const BLASTS = Object.freeze(['perfect-blast-1', 'perfect-blast-5', 'perfect-blast-3']);

// ---- A CORNER CLEARED: the blip, SOFT + short, RISING A STEP through each stage (a major pentatonic from an octave under the file's
// own note: hundreds stay pleasant), back to its first note at every GEAR UP
export const CORNER_STEPS = Object.freeze([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]);
export const CORNER_BASE = 0.5;
/** the note of the n-th corner of its stage (n from 0) — a playback rate */
export const cornerRate = n => CORNER_BASE * Math.pow(2, CORNER_STEPS[n < 0 ? 0 : n >= CORNER_STEPS.length ? CORNER_STEPS.length - 1 : Math.floor(n)] / 12);
/** PERFECT's shimmer on top of the blast: the corner blip, three times, a fifth and an octave up — [rate, level, delay s] */
export const SHIMMER = Object.freeze([Object.freeze([1.5, 1, 0]), Object.freeze([2, 0.8, 0.055]), Object.freeze([3, 0.55, 0.11])]);
/** THE CRASH: the clang + the glass a hair later, under it */
export const CRASH_SND = Object.freeze({ glassDelay: 0.035, cut: 0.02, scrapeOut: 0.09, after: 0.12 });

// ---- THE ANNOUNCER (U4): BUSTED · NUCLEAR (the first time in a run) · TUNNEL CITY (at the mouth, once a run) · NEW RECORD (an old best of `best`
// corners and more). Never two at once. BUSTED cuts everything; NUCLEAR and TUNNEL CITY go before NEW RECORD; a line waits `wait` s at most,
// then it drops out; nothing in a run's first `quiet` s. (s after its moment: `nuke` after nuke-ignite starts · `bust` over the crash's tail)
export const SAY = Object.freeze({ ids: Object.freeze(['say-busted', 'say-nuclear', 'say-tunnel', 'say-record']), busted: 0, nuclear: 1, tunnel: 2, record: 3, quiet: 2, wait: 3, nuke: 0.45, bust: 0.55, gap: 0.1, best: 10 });
/** its record: [0 … 3] when each line is due (−1 not) · [4] the line being said ends at · [5] the run began at · [6 … 9] said / asked this run */
export const sayNew = () => sayReset(new Float64Array(10), 0);
export function sayReset(Q, t) { Q.fill(0); Q[0] = Q[1] = Q[2] = Q[3] = -1; Q[4] = -1; Q[5] = t; return Q; }
/** ask for a line at `at` — once a run each */
export function sayAsk(Q, k, at) { if (Q[6 + k] === 1) return false; Q[6 + k] = 1; Q[k] = at; return true; }
/** a run is over: only BUSTED may still speak */
export function sayDrop(Q) { Q[1] = Q[2] = Q[3] = -1; }
/** → the line to say now (−1 none) */
export function sayNext(Q, t) {
  if (Q[0] >= 0 && t >= Q[0]) { Q[0] = -1; return 0; }
  for (let k = 1; k < 4; k++) if (Q[k] >= 0 && t - Q[k] > SAY.wait) Q[k] = -1;
  if (t - Q[5] < SAY.quiet || t < Q[4] + SAY.gap) return -1;
  for (let k = 1; k < 4; k++) if (Q[k] >= 0 && t >= Q[k] && !(k === 3 && (Q[1] >= 0 || Q[2] >= 0))) { Q[k] = -1; return k; }
  return -1;
}

/** who keeps a voice: → the index of a free one · −2 = refused (every voice is busy with something more important) · else the
 *  voice to take over (the least important, the oldest among those). `slots`: { on, pri, at } */
export function admit(slots, pri, max = VOICES) {
  let live = 0, pick = -1;
  for (let i = 0; i < slots.length; i++) {
    const v = slots[i];
    if (!v.on) continue;
    live++;
    if (v.pri <= pri && (pick < 0 || v.pri < slots[pick].pri || (v.pri === slots[pick].pri && v.at < slots[pick].at))) pick = i;
  }
  return live < max ? -1 : pick < 0 ? -2 : pick;
}

/** THE EVENTS the sounds hang on (fx.js's bus) + the ones the player's own frame finds — the panel's SOUND line names each */
export const HEARD = Object.freeze(['popups', 'slide', 'pop', 'scrape', 'perfect', 'gear', 'best', 'crash', 'fall', 'splash', 'near', 'hit', 'streak', 'jump', 'land', 'chase', 'escape', 'wreck', 'gem', 'brake', 'corner', 'surge', 'crackle', 'say']);
/** THE SIREN's level by how close he is (0 far … 1 on you), dB */
export const sirenDb = close => MIX.siren[0] + (MIX.siren[1] - MIX.siren[0]) * clamp01(close);
/** THE NEAR MISS's horn: never twice within `gap` s; `delay` s after the whoosh (the car you passed, behind you now); a truck (kind 4) has its own */
export const NEAR_HORN = Object.freeze({ gap: 2.6, delay: 0.09, rateVar: 0.06 });
export const nearHorn = (kind, sinceHorn) => (sinceHorn < NEAR_HORN.gap ? '' : kind === 4 ? 'horn-truck' : 'horn-car');

// ---- THE DISTRICTS (docs/sideways.md "THE DISTRICTS"): THE STORM's rain (a loop) + its thunder · THE TUNNEL's echo. LATE SOUNDS — in no set:
// fetched + decoded behind the run once it reaches THE FOG (sfx.js#fetchLate)
const late = (id, file, pri) => Object.freeze({ id, dir: 'sw', file, pri, data: DISTRICT_SOUND[file] || null, late: true });
export const LATE = Object.freeze([late('rain', 'rain-loop', 0), late('thunder', 'thunder', 3)]);
/** THE STORM's levels (dB, over ALL frequencies: thunder is deep): the rain WELL UNDER THE ENGINE, in / out over these seconds · the thunder with
 *  the other moments, ± `thunderVar` of pitch a strike */
export const STORM_SND = Object.freeze({ rain: -30, rainIn: 1.2, rainOut: 0.8, rainDead: 0.25, thunder: -11, thunderVar: 0.1 });
export const lateGain = (id, db) => { const s = LATE.find(x => x.id === id); return s && s.data ? gain(db - s.data.loud) : 0; };
/** THE TUNNEL ECHO (the engine + the siren only, while inside): ONE short feedback delay behind a send — `wet` the send's level, in / out
 *  over `fade` s, its repeats darkened at `tone` Hz */
export const ECHO = Object.freeze({ delay: 0.105, feedback: 0.36, wet: 0.55, tone: 2600, fade: 0.5 });
