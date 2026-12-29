// SIDEWAYS — THE SOUNDS' TABLE + THE MIX + THE SMALL RULES (U4 … U6 — docs/sideways.md "THE SOUND"). PURE: no audio, no DOM, no clock — the list
// of sounds, ONE table of levels, THE ENGINE's pitch + level by the speed + its revs (fx.js#revStep), the crackle's rule, THE ANNOUNCER's order. The player
// is sfx.js. A VIEW's file: the engine, the replay and the hash never hear it — the game works silent.
import { SOUND_DATA } from './sound-data.js';
import { DISTRICT_SOUND } from './district-data.js';

/** a sound: its id (= its file under assets/sideways/audio/, unless `dir` says another folder under audio/) · its PRIORITY (who keeps a voice
 *  when all are busy: 5 the blast, the crash, the announcer · 4 a moment · 3 a big one · 2 the car's · 1 a corner's note · 0 a loop) ·
 *  its SET: 1 = the first drive waits for it · 2 = fetched right after, never waited for */
const snd = (id, pri, set, dir = 'sw', file = id) => Object.freeze({ id, dir, file, pri, set, data: SOUND_DATA[file] || null });
export const SOUNDS = Object.freeze([
  snd('engine', 0, 1, 'sw', 'engine-loop'), snd('screech', 0, 1, 'sw', 'screech-loop'), snd('scrape', 0, 1, 'sw', 'scrape-loop'),
  snd('chirp', 2, 1, 'sw', 'grip-chirp'), snd('blip', 1, 1, 'sw', 'corner-blip'),
  snd('pop-small', 2, 1), snd('pop-big', 3, 1), snd('crackle', 2, 1),
  snd('perfect-blast-1', 5, 1), snd('perfect-blast-5', 5, 1), snd('perfect-blast-3', 5, 1), snd('gear-up', 4, 1),
  snd('car-crash', 5, 1), snd('barrier-hit', 5, 1), snd('glass', 4, 1),
  snd('gem', 3, 1), snd('near-miss', 2, 1), snd('horn-car', 2, 1), snd('horn-truck', 2, 1), snd('jump', 3, 1), snd('landing', 4, 1), snd('pop-ups', 3, 1),
  snd('best', 3, 1, 'jaywalk', 'new-best'),   // REUSED: JAYWALK's new-best (YOUR BEST)
  // the second set
  snd('whoop', 4, 2), snd('siren', 0, 2, 'sw', 'siren-loop'), snd('cop-wreck', 4, 2), snd('air-brake', 4, 2), snd('splash', 4, 2), snd('fall', 4, 2),
  snd('streak-up', 3, 2), snd('flame-out', 2, 2), snd('nuke-ignite', 5, 2), snd('explosion', 4, 2), snd('double-bang', 5, 2),
  snd('say-busted', 5, 2), snd('say-nuclear', 5, 2), snd('say-nuclear-2', 5, 2), snd('say-tunnel', 5, 2), snd('say-record', 5, 2), snd('say-unstoppable', 5, 2), snd('say-impossible', 5, 2),
  snd('bell', 4, 2, 'sfx/overclock', '19-starting-bell'),   // REUSED: THE BELL at THE MATCH's cap (OVERCLOCK's)
]);
export const SOUND_IDS = Object.freeze(SOUNDS.map(s => s.id));
/** the loops of a whole run (a source each — never one a play) */
export const LOOPS = Object.freeze(['engine', 'screech', 'scrape']);
export const VOICES = 10;
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x), gain = dB => Math.pow(10, dB / 20);

// ---- THE MIX — ONE TABLE: how loud each sound IS (dB: the K-weighted level of its loudest 100 ms THROUGH A PHONE's SPEAKER, full scale = 0);
// the gain on the file follows from the file's own number (sound-data.js `phone`). THE ORDER (the owner): 1 the crash · 2 the announcer ·
// 3 PERFECT, GEAR UP, NUCLEAR · 4 the whoop, the air brake, the siren up close · 5 the gem, the near miss, the horns · 6 the release pops ·
// 7 the engine, the corner note · 8 the screech. (U6: the ENGINE went down 10 dB, nothing else moved but the screech with it. In bed with headphones a bang
// must not hurt: what holds that is the bang's OWN level — none may go up — no longer its distance to the engine, 15.5 … 18 dB now.)
// LEVEL goes IN; what comes OUT is what counts: the limiters bite each file differently, so the numbers inside a group are trimmed by the
// game's RECORDED output (tests/integration/sideways-ears.mjs --only=single), over the engine at full pull: crash +18 · announcer +17.5 · bangs +15.7 … 16.7 · ≈ +15 · +11.4 … 14.5 · pops +10.6 … 11.3 · the corner note +0.8 · the screech −5.6
export const LEVEL = Object.freeze({
  'car-crash': -2.8, 'barrier-hit': -3, glass: -8.5,
  'say-busted': -8.2, 'say-nuclear': -8.5, 'say-nuclear-2': -8.5, 'say-tunnel': -7, 'say-record': -8.2, 'say-unstoppable': -8.2, 'say-impossible': -8.2,
  'perfect-blast-1': -7.5, 'perfect-blast-5': -7.1, 'perfect-blast-3': -8.9, 'nuke-ignite': -8, 'gear-up': -8.6, 'double-bang': -7.2, explosion: -8.6,
  whoop: -11.1, 'air-brake': -10.1, landing: -9, 'cop-wreck': -9.5, jump: -12.5, fall: -13, splash: -12, 'streak-up': -12,
  gem: -13.2, 'near-miss': -14.1, 'horn-car': -14.9, 'horn-truck': -14.9,
  'pop-small': -14.4, 'pop-big': -15, crackle: -15, 'pop-ups': -15.5, 'flame-out': -17,
  engine: -26.5,   // (at full pull, `quiet` dB softer at the bottom of its revs. TRAP: this loop is far bassier than U5's: in a drive a phone hears it 11 dB under that one, headphones only 2 — −26 was not 2)
  scrape: -18.5, screech: -32, chirp: -21, blip: -25.5,   // (U7: the screech 5.5 dB under the engine — U6's 9 was too far down)
});
/** a sound's gain at its level — `db` over it */
export const gainOf = (id, db = 0) => { const s = SOUNDS.find(x => x.id === id); return s && s.data && LEVEL[id] != null ? gain(LEVEL[id] + db - s.data.phone) : gain(db); };
export const MIX = Object.freeze({
  gearPop: 6.5,                          // dB: GEAR UP's pop-big over a release's (−9.5)
  snuff: -5,                             // dB: a flame put out by a scrape = flame-out, softer
  after: -7,                             // dB: the clang + the glass when a car hit came first (they follow the crunch, never cover it)
  gapClunk: -10, clunkRate: 0.72,        // MISSED THE JUMP: the belly on the broken edge = the clang, low + soft
  shimmer: 5.5,                          // dB: PERFECT's shimmer over a corner's note (−21)
  best: 1.2, bell: 0.8,                  // (gains: other games' files, at their level before U4)
  gemRate: 0.06, popRate: 0.12, blastRate: 0.03,
  // THE SIREN: far … on your bumper (dB) · in / out / over the crash / under the whoop's tail (s) · the cut at the cop's own hit (s)
  siren: Object.freeze([-21, -11.2]), sirenIn: 0.35, sirenOut: 0.8, sirenBust: 0.6, sirenDelay: 0.45, wreckCut: 0.24,
  // THE MUSIC: under the car while it drives (a share of the listener's own level); lifted ON FIRE + NUCLEAR; lower while a cop chases
  // (U6: 3 dB over U4's. The game's own song goes through drive-music.js, which allows 1.5; the backup — ?music=0, the site's shared music: music.js — ends at 1: sfx.js asks its hands' `most`)
  music: 1.02, musicFire: 1.19, musicNuke: 1.33, musicChase: 0.78, duckIn: 0.12, duckOut: 0.9,
});
/** THE MUSIC's DUCKS — [the level, seconds]; the DEEPEST one wins, they never multiply. `say`: as long as the line (its seconds: sfx.js), back over `sayOut` */
export const DUCK = Object.freeze({ gear: Object.freeze([0.34, 0.6]), crash: Object.freeze([0.3, 2.3]), storm: Object.freeze([0.6, 1.4]), say: 0.33, sayOut: 0.6 });
/** HOT STREAK: THE MUSIC's SWEEP when ON FIRE / NUCLEAR is reached: down to `hz` in `in` s, held `hold` s, open again over `out` s */
export const STREAK_SND = Object.freeze({ hz: 700, in: 0.04, hold: 0.09, out: 1.1 });
/** the music's level under the car at a streak level (0 none · 1 HOT · 2 ON FIRE · 3 NUCLEAR) */
export const streakMusic = lvl => (lvl >= 3 ? MIX.musicNuke : lvl >= 2 ? MIX.musicFire : MIX.music);
/** U9 — THE MARKS: 15, 20, 30 and every 10 after. The streak went from `was` to `now` → the HIGHEST mark on the way (over it too: an ESCAPED is +3), 0 = none */
export const markOf = (was, now) => { const m = now < 15 ? 0 : now < 20 ? 15 : now - now % 10; return m > was ? m : 0; };
/** a soft limiter after the game's own sounds: a bang over a GEAR UP never clips. TRAP (measured off the recorded game, U4): the one before (−8 / 6 / 8) took
 *  4 – 8 dB off exactly the bangs — the crash came out UNDER the announcer, a PERFECT under the whoop. It only catches what is over full scale now */
export const LIMITER = Object.freeze({ threshold: 0, knee: 6, ratio: 3, attack: 0.002, release: 0.12 });
export const TRIM = 1;

/** THE MUSIC by THE GAME LOOK (the console's mood stations — audio/mood.js); the menu's songs if a deck will not load */
export const MUSIC = Object.freeze({ day: 'mood:day', night: 'mood:late', fallback: 'menu' });
export const musicFor = look => [look === 'day' ? MUSIC.day : MUSIC.night, MUSIC.fallback];

// ---- THE ENGINE (U6 — the owner: "go back to the original … just the engine revving for the constant"): the loop from before U4, on all the time.
// The pitch = the car's speed (`lo` at `v0` m/s … `hi` at `v1`: every stage's own step is heard, a GEAR UP lifts it a moment: `lift`, fading over `liftS`)
// × its revs (`r0` + `span` × rev: fx.js#revStep, 0 the bottom … 1 the top, the jets' length too) · the revs through one more soft ease (`soft` s): it
// swells, it never yelps · the level `quiet` dB softer at the bottom · a very small FLUTTER (a new place every `every` s, eased over `ease` s)
export const ENGINE = Object.freeze({ lo: 0.74, hi: 1.02, v0: 25.2, v1: 40.5, r0: 0.9, span: 0.2, soft: 0.12, quiet: -3, flutter: 0.004, every: 0.05, ease: 0.08,
  lift: 0.05, liftS: 0.55, fadeIn: 0.25, cut: 0.02 });
/** `?engine=old` — the same loop UNTOUCHED, as it was before U4: the pitch by the speed alone (+ a little in a slide), no revs, no dip under a
 *  one-shot; its own gains (× the limiter's trim of that time) */
export const ENGINE_OLD = Object.freeze({ v0: 24, v1: 32.6, r0: 0.8, r1: 1.24, slide: 0.05, lift: 0.1, gain: Object.freeze([0.15, 0.21]), trim: 0.8 });
/** WHICH ONE PLAYS: this one word — 'new' | 'old' (the test page + the lab: `?engine=` names the other) */
export const ENGINE_NOW = 'new';
export const engineKind = v => (v === 'old' || v === 'new' ? v : ENGINE_NOW);
const FULL = gainOf('engine');
/** its record: [0] the pitch · [1] its gain on the file · [2] the flutter · [3] where it is going · [4] its next place at (s) · [5] the eased revs (−1: none yet) · [6] the clock */
export const engNew = () => engReset(new Float64Array(7), 0);
export function engReset(E, t) { E.fill(0); E[4] = E[6] = t; E[5] = -1; return E; }
/** ONE FRAME: rev 0 … 1 · the speed · the gear's lift 1 → 0 · t the picture's clock (s) · rnd 0 … 1 → E[0] the pitch, E[1] the gain */
export function engStep(E, rev, spd, lift, t, rnd) {
  const r = clamp01(rev), dt = t > E[6] ? Math.min(t - E[6], 0.1) : 0;
  if (t >= E[4]) { E[4] = t + ENGINE.every; E[3] = 2 * (rnd() + rnd() + rnd() - 1.5) * ENGINE.flutter; }
  E[2] += (E[3] - E[2]) * (1 - Math.exp(-dt / ENGINE.ease));
  if (E[5] < 0) E[5] = r; else E[5] += (r - E[5]) * (1 - Math.exp(-dt / ENGINE.soft));
  E[6] = t;
  E[0] = (ENGINE.lo + (ENGINE.hi - ENGINE.lo) * clamp01((spd - ENGINE.v0) / (ENGINE.v1 - ENGINE.v0)) + ENGINE.lift * clamp01(lift)) * (ENGINE.r0 + ENGINE.span * E[5]) * (1 + E[2]);
  E[1] = FULL * gain(ENGINE.quiet * (1 - E[5]));
  return E[0];
}
/** … the untouched one: the speed · the slide 0 … 1 · the gear's lift */
export function engOld(E, spd, slide, lift) {
  const O = ENGINE_OLD, k = clamp01((spd - O.v0) / (O.v1 - O.v0));
  E[0] = O.r0 + (O.r1 - O.r0) * k + O.slide * clamp01(slide) + O.lift * clamp01(lift);
  E[1] = (O.gain[0] + (O.gain[1] - O.gain[0]) * k) * O.trim;
  return E[0];
}
/** THE SLIDE UNDER THE THUMB — all THE CRACKLE needs: a REAL one (over `slip` rad to one side for `ticks` ticks under the thumb: the drift ribbon's rule,
 *  fx.js#BACKFIRE) and its length, FROZEN at its FIRST release: a tap that is no real slide is no release, and never counts on from the last one */
export const SLIDE = Object.freeze({ slip: 0.14, ticks: 8 });
export const SLIDE_IN = 1, SLIDE_OUT = 2;
/** [0] the side being timed · [1] since which tick · [2] it is a real one · [3] the last slide's ticks */
export const slideNew = () => new Float64Array(4);
/** ONE FRAME: held 0 / 1 · slip (rad) · the engine's tick → SLIDE_IN a real slide began | SLIDE_OUT the thumb let go of one (its length: L[3]) */
export function slideStep(L, held, slip, tick) {
  const a = slip < 0 ? -slip : slip, side = slip < 0 ? -1 : 1;
  if (!held) {
    const real = L[2] === 1;
    if (real) L[3] = tick - L[1];
    L[0] = 0; L[2] = 0;
    return real ? SLIDE_OUT : 0;
  }
  if (a < SLIDE.slip) { L[0] = 0; L[2] = 0; }   // (straight again under the thumb, or on its way to the other side: over, with no release)
  else if (side !== L[0]) { L[0] = side; L[1] = tick; L[2] = 0; }
  else if (L[2] === 0 && tick - L[1] >= SLIDE.ticks) { L[2] = 1; return SLIDE_IN; }
  return 0;
}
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

// ---- THE GRIP CHIRP: as the tyres bite back on a REAL straighten — a slide of at least CHIRP.s seconds that got CHIRP.deep deep — at most one
// every CHIRP.gap s, and never within CHIRP.blast s of a blast (PERFECT's, NUCLEAR's, GEAR UP's). It waits `wait` s: a PERFECT is judged about 0.1 s after its slide, and has the moment alone
export const CHIRP = Object.freeze({ s: 0.3, deep: 0.45, gap: 2, blast: 0.4, wait: 0.13 });
export const chirps = (lastedS, peak, sinceS, sinceBlast) => lastedS >= CHIRP.s && peak >= CHIRP.deep && sinceS >= CHIRP.gap && sinceBlast >= CHIRP.blast;

// ---- THE POPS: OUT of a real slide only (never into one), ONE SOUND A BURST. Which one is THE FIRE's word (the `pop` event's `snd`: fx.js#releasePop —
// one rule for the sound and its flame): 0 nothing · 1 the small · 2 the big. While NUCLEAR burns a near miss and a clean landing play the big one too
export const POP_OF = Object.freeze(['', 'pop-small', 'pop-big']);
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

// ---- THE ANNOUNCER (U4; U9 — the order): BUSTED · TUNNEL CITY (at the mouth, once a run) · IMPOSSIBLE + UNSTOPPABLE (a streak of `marks`[1], [0] links, every time) · NUCLEAR
// (every time, two takes in turn: U7) · NEW RECORD (an old best of `best` corners and more). Never two at once. BUSTED cuts everything; the others in this order: a line waits
// while one before it is due, `wait` s at most (TUNNEL CITY `mouth` s: said AT the mouth or not at all — U10), then it drops out; nothing in a run's first `quiet` s. (s after its moment: `nuke` after nuke-ignite
// starts · `mark` after the explosion of a streak of 20 or 30 is asked for, 0.12 s before it starts · `bust` over the crash's tail)
export const SAY = Object.freeze({ ids: Object.freeze(['say-busted', 'say-tunnel', 'say-impossible', 'say-unstoppable', 'say-nuclear', 'say-record']), busted: 0, tunnel: 1, impossible: 2, unstoppable: 3, nuclear: 4, record: 5, quiet: 2, wait: 3, mouth: 0.8, nuke: 0.45, mark: 0.57, bust: 0.55, gap: 0.1, best: 10, marks: Object.freeze([20, 30]) });
/** U7 — NUCLEAR's two takes (another FILE for its line, never a line of its own) */
export const NUKES = Object.freeze(['say-nuclear', 'say-nuclear-2']);
/** its record: [0 … SAYS − 1] when each line is due (−1 not) · [SAY_END] the line being said ends at · [SAY_RUN] the run began at · [SAY_WAS + k] said / asked this run */
export const SAYS = SAY.ids.length, SAY_END = SAYS, SAY_RUN = SAYS + 1, SAY_WAS = SAYS + 2;
export const sayNew = () => sayReset(new Float64Array(SAY_WAS + SAYS), 0);
export function sayReset(Q, t) { Q.fill(0); for (let k = 0; k <= SAY_END; k++) Q[k] = -1; Q[SAY_RUN] = t; return Q; }
/** ask for a line at `at` — once a run each, but the streak's three (each is earned with new links): every time */
export function sayAsk(Q, k, at) { if (Q[SAY_WAS + k] === 1 && (k < SAY.impossible || k > SAY.nuclear)) return false; Q[SAY_WAS + k] = 1; Q[k] = at; return true; }
/** U8 + U9 — the streak went from `was` to `now`: over 20 → UNSTOPPABLE, over 30 → IMPOSSIBLE, over both → the higher one alone · lost before it was said: not said */
export function sayStreak(Q, was, now, t) {
  const m = markOf(was, now), [lo, hi] = SAY.marks;
  if (now < lo || m === hi) Q[SAY.unstoppable] = -1;
  if (now < hi) Q[SAY.impossible] = -1;
  if (m === lo || m === hi) sayAsk(Q, m === hi ? SAY.impossible : SAY.unstoppable, t + SAY.mark);
}
/** U9 — THE WORD's TURN (UNSTOPPABLE, IMPOSSIBLE): W = [0] 0 none, 1 waits for its place, 2 stands · [1] since when · [2] the place last taken at. It stands at once on a free
 *  place; on one that was taken only once it has been free for WORD_FREE s (ESCAPED! holds 75 ticks, GEAR UP may come 76 ticks after it); taken again early on, it waits anew.
 *  → the seconds it stands, of `dur` (−1 not) */
export const WORD_FREE = 0.17;
export const wordAsk = W => { W[0] = 1; W[1] = -1; W[2] = -1e9; };
export function wordStep(W, now, taken, dur) {
  if (W[0] === 0) return -1;
  if (taken) { W[2] = now; if (W[0] === 2) W[0] = now - W[1] < dur / 2 ? 1 : 0; return -1; }
  if (W[0] === 1) { if (now - W[2] < WORD_FREE) return -1; W[0] = 2; W[1] = now; }
  if (now - W[1] >= dur) { W[0] = 0; return -1; }
  return now - W[1];
}
/** a run is over: only BUSTED may still speak */
export function sayDrop(Q) { for (let k = 1; k < SAYS; k++) Q[k] = -1; }
/** → the line to say now (−1 none) */
export function sayNext(Q, t) {
  if (Q[0] >= 0 && t >= Q[0]) { Q[0] = -1; return 0; }
  for (let k = 1; k < SAYS; k++) if (Q[k] >= 0 && t - Q[k] > (k === SAY.tunnel ? SAY.mouth : SAY.wait)) Q[k] = -1;
  if (t - Q[SAY_RUN] < SAY.quiet || t < Q[SAY_END] + SAY.gap) return -1;
  for (let k = 1; k < SAYS; k++) if (Q[k] >= 0) { if (t < Q[k]) return -1; Q[k] = -1; return k; }   // (the FIRST of the order that is asked for: due in a moment only, the later ones wait for it)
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
export const HEARD = Object.freeze(['popups', 'slide', 'pop', 'scrape', 'perfect', 'gear', 'best', 'crash', 'fall', 'splash', 'near', 'hit', 'streak', 'jump', 'land', 'chase', 'escape', 'wreck', 'gem', 'brake', 'mark', 'corner', 'crackle', 'say']);
/** THE SIREN's level by how close he is (0 far … 1 on you), dB */
export const sirenDb = close => MIX.siren[0] + (MIX.siren[1] - MIX.siren[0]) * clamp01(close);
/** THE NEAR MISS's horn: never twice within `gap` s; `delay` s after the whoosh (the car you passed, behind you now); a truck (kind 4) has its own */
export const NEAR_HORN = Object.freeze({ gap: 2.6, delay: 0.09, rateVar: 0.06 });
export const nearHorn = (kind, sinceHorn) => (sinceHorn < NEAR_HORN.gap ? '' : kind === 4 ? 'horn-truck' : 'horn-car');

// ---- THE DISTRICTS (docs/sideways.md "THE DISTRICTS"): THE STORM's rain (a loop) + its thunder · THE TUNNEL's echo. LATE SOUNDS — in no set:
// fetched + decoded behind the run once it reaches THE FOG (sfx.js#fetchLate)
const late = (id, file, pri) => Object.freeze({ id, dir: 'sw', file, pri, data: DISTRICT_SOUND[file] || null, late: true });
export const LATE = Object.freeze([late('rain', 'rain-loop', 0), late('thunder', 'thunder', 3)]);
/** THE STORM's levels (dB, over ALL frequencies: thunder is deep): the rain WELL UNDER THE ENGINE (10 dB there; on a phone's speaker 1 … 4: U6), in / out over these seconds · the thunder with
 *  the other moments, ± `thunderVar` of pitch a strike */
export const STORM_SND = Object.freeze({ rain: -30, rainIn: 1.2, rainOut: 0.8, rainDead: 0.25, thunder: -11, thunderVar: 0.1 });
export const lateGain = (id, db) => { const s = LATE.find(x => x.id === id); return s && s.data ? gain(db - s.data.loud) : 0; };
/** THE TUNNEL ECHO (the engine + the siren only, while inside): ONE short feedback delay behind a send — `wet` the send's level (U10: 0.37, it was 0.55: 3.4 dB softer), in / out
 *  over `fade` s, its repeats darkened at `tone` Hz */
export const ECHO = Object.freeze({ delay: 0.105, feedback: 0.36, wet: 0.37, tone: 2600, fade: 0.5 });
