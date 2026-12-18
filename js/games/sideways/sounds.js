// SIDEWAYS — THE SOUNDS' TABLE + THE MIX (P3B — docs/sideways.md "THE SOUND"). PURE: no audio, no DOM, no clock — the list of
// sounds, ONE table of levels, and the small rules the player (sfx.js) follows: which file a backfire pop plays, a corner's note, the
// engine's pitch, the screech's level, GEAR UP's takes (P4A: car sounds — an upshift + a turbo blow-off, UNDER the engine). The unit
// tests read all of it without a sound card. A VIEW's file: the engine, the replay and the hash never
// hear it — the game works silent.
import { SOUND_DATA } from './sound-data.js';
import { DISTRICT_SOUND } from './district-data.js';

/** a sound: its id, its file (`dir/file.mp3` under audio/ — or `assets/sideways/audio/` for `sw`), its PRIORITY (who keeps a voice
 *  when all are busy: 4 a moment that must sound · 3 a big one · 2 the car's · 1 a corner's note) */
const snd = (id, dir, file, pri) => Object.freeze({ id, dir, file, pri, data: SOUND_DATA[file] || null });
export const SOUNDS = Object.freeze([
  snd('engine', 'sw', 'engine-loop', 0), snd('screech', 'sw', 'screech-loop', 0), snd('scrape', 'sw', 'scrape-loop', 0),
  snd('chirp', 'sw', 'grip-chirp', 2), snd('blip', 'sw', 'corner-blip', 1),
  snd('pop1', 'sw', 'backfire-1', 2), snd('bang', 'sw', 'backfire-2', 3), snd('pop3', 'sw', 'backfire-3', 2), snd('pop4', 'sw', 'backfire-4', 2),
  snd('gear', 'sw', 'gear-shift', 3), snd('gear-b', 'sw', 'gear-shift-b', 3), snd('blow', 'sw', 'gear-blowoff', 3), snd('popups', 'sw', 'pop-ups', 3),
  snd('rail', 'sw', 'rail-hit', 4), snd('glass-b', 'sw', 'crash-b', 4), snd('fall', 'sw', 'fall', 4), snd('splash', 'sw', 'splash', 4),
  // REUSED, not copied: FREEFALL's shatter (THE CRASH's glass) · JAYWALK's new-best (YOUR BEST)
  snd('glass', 'freefall', 'shatter', 4), snd('best', 'jaywalk', 'new-best', 3),
  // P4B — THE BELL at THE MATCH's CAP (4:00 — TIME'S UP): OVERCLOCK's starting bell (CC0 / the Sonniss bundle — no credit asked)
  snd('bell', 'sfx/overclock', '19-starting-bell', 4),
  // P4C — TRAFFIC: HIT A CAR (the delivery's car-into-car crash) · THE NEAR MISS (FREEFALL's whoosh up 3 semitones · JAYWALK's horns, cut
  // short — re-cut by the build: assets/sideways/audio/CREDITS.md)
  snd('carhit', 'sw', 'car-crash', 4), snd('near', 'sw', 'near-whoosh', 2), snd('horn', 'sw', 'horn', 2), snd('horn-t', 'sw', 'horn-truck', 2),
  // 7A — JUMPS: the launch (FREEFALL's whoosh, 4 semitones down) · the touchdown (the pick · `?landing=b`)
  snd('jump', 'sw', 'jump-whoosh', 3), snd('land', 'sw', 'landing', 4), snd('land-b', 'sw', 'landing-b', 4),
  // 7B — THE COP CHASE: the whoop as he lights up (the pick · `?whoop=b`) · THE SIREN (a loop of its own for the chase — sfx.js#siren) · the
  // siren fading at the bridge (`?sirenfade=1`) — the delivery's fx/sounds/cop/ (CC0)
  snd('whoop', 'sw', 'whoop', 4), snd('whoop-b', 'sw', 'whoop-b', 4), snd('siren', 'sw', 'siren-loop', 0), snd('siren-fade', 'sw', 'siren-fade', 3),
  // v12 — THE SHAKE: THE WRECK behind you — a car-crash hit + a short boom (the delivery's cop-wreck-v2 · `?wreck=b` its backup — CC0)
  snd('wreck', 'sw', 'cop-wreck', 2), snd('wreck-b', 'sw', 'cop-wreck-b', 2),
  // v13 — GOLD GEMS: the grab's chime (`?gem=b` its backup) · SMART TRAFFIC: a semi's AIR BRAKE (both takes, in turn at random)
  snd('gem', 'sw', 'gem-pickup', 3), snd('gem-b', 'sw', 'gem-pickup-b', 3), snd('brake', 'sw', 'air-brake', 2), snd('brake-b', 'sw', 'air-brake-b', 2),
  // THE CARDS PASS — THE BACKFIRES (the owner's ElevenLabs takes — fx.js#BF): a LONG drift's exit pop (#1 · #2 · #3) · BIG GEAR's double pop (#5, then #4)
  snd('bf1', 'sw', 'bf-1', 3), snd('bf2', 'sw', 'bf-2', 3), snd('bf3', 'sw', 'bf-3', 3), snd('bf4', 'sw', 'bf-4', 3), snd('bf5', 'sw', 'bf-5', 3),
]);
export const SOUND_IDS = Object.freeze(SOUNDS.map(s => s.id));
/** the three loops (a source each for a whole run — never one a play) */
export const LOOPS = Object.freeze(['engine', 'screech', 'scrape']);
export const VOICES = 10;

// ---- THE MIX — ONE TABLE OF LEVELS (a gain on the file; the files are loudness-matched by the build: sound-data.js `loud`).
// The ENGINE is the bed, under everything; the car's own sounds over the music; THE MOMENTS on top; the music DUCKS under GEAR UP +
// the crash. The dB beside each = where it sits (its file's `loud` + the gain), full scale = 0.
export const MIX = Object.freeze({
  engine: Object.freeze([0.15, 0.21]),   // −25.5 … −22.5 dB: the start line's speed … the last stage's (a little louder with speed)
  engineLift: 0,                         // (P3B's GEAR UP lift of the engine's LEVEL — P4B: it DIPS instead, below; its pitch still lifts: ENGINE.lift)
  // P4B — GEAR UP IS A BIG MOMENT (the owner: "MUCH LOUDER — above the engine, the engine dips under it, the big backfire bang on the shift"):
  // the engine DIPS to this share of its level for ENGINE_DIP_S, then back (a smooth ease)
  engineDip: 0.32,                       // −9.9 dB under GEAR UP
  screech: 0.2,                          // −22.5 dB at a full slide (it fades in with the slide's strength — its square)
  scrape: 0.62,                          // −18.5 dB
  chirp: 0.24,                           // −22 dB
  corner: 0.16,                          // −26.5 dB — SOFT: hundreds of them a run
  pop: Object.freeze([0.33, 0.47, 0.67, 0.88]),   // a pop by its size: small −20 · a pop −17 · a big pop −14 · THE BIG BANG −8.6 dB
  trail: 0.27,                           // backfire-3, a burst's small last pop: −22 dB
  perfect: 0.3,                          // the shimmer's first note −21 dB (over a corner's note, under the bang)
  // GEAR UP (P4A put the car sounds UNDER the engine — the owner after P4A: "MUCH LOUDER, a big moment"). P4B: OVER the engine's loudest
  // bed by 11+ dB (K-weighted) — and through THE PHONE-SPEAKER MODEL (sound-data.js `phone`: nothing under ≈ 350 Hz, where a phone plays
  // nothing) the upshift lands at −13.0 dB against the engine's −31.7 at full speed (+18.7 dB), with the engine dipped under it + THE BIG
  // BANG (backfire-2) on the gear tick at −13.2 phone. `?gearvol=` (−12 … +12 dB) moves the whole GEAR UP FROM THE DEFAULT (the lab + the test page)
  // P5 — +6 dB THE DEFAULT (the owner's pick by ear from P4B's `?gearvol=6`; every level below × 1.995 = +6.0 dB): through the phone model
  // the upshift −7.0 vs the engine's −31.7 at full speed (+24.7 dB); its peak lands over full scale — the soft limiter rounds it, as the bang's
  gear: 3.67,                            // gear-shift (loud −16.1 · phone −18.3): −4.8 dB · phone −7.0 (P4B 1.84: −10.8 · −13.0)
  gearB: 4.59,                           // gear-shift-b (−14.4 · phone −21.0): −1.2 dB · phone −7.8 — `?gear=shift-b` (P4B 2.3)
  gearBlow: 1.74,                        // gear-blowoff (−17.0 · phone −17.8) layered with the upshift: −12.2 dB · phone −13.0 (P4B 0.87)
  gearBlowAlone: 3.19,                   // … alone (`?gear=blowoff`): −6.9 dB · phone −7.7 (P4B 1.6)
  gearBang: 2.19,                        // THE BIG BANG on the shift (backfire-2, loud −7.5 · phone −14.0): −0.7 dB · phone −7.2 (P4B 1.1; the limiter rounds its peak)
  // THE CARDS PASS — THE BACKFIRES (bf-1 … bf-5, each loud −10.5): BIG GEAR's double pop in place of the bang (× `?gearvol=` like all GEAR UP):
  // #5 −2.5 dB, #4 −4.5 dB · a long drift's exit pop −12.4 dB (over a big pop's −14: it is the rarer one) · each a little higher or lower (±`bfRate`)
  bfGear: Object.freeze([2.5, 2.0]), bfDrift: 0.8, bfRate: 0.12,
  popups: 1.0,                           // −16 dB
  best: 1.2,
  bell: 0.8,                             // P4B — THE BELL at a match's cap
  rail: 1.0,                             // −10.5 dB: the clang
  glass: 0.7, glassB: 0.5,               // the glass over it (FREEFALL's shatter, a touch lower in pitch · `?crash=b`: sfx-crash)
  fall: 1.4,                             // −14 dB
  splash: 1.5,                           // −13 dB: far below, but heard
  // P4C — TRAFFIC: HIT A CAR's crunch is THE crash's first sound (the barrier's clang after it, softer — `crashAfterHit`); THE NEAR MISS =
  // a quick whoosh on the side you passed + (not every time: NEAR_HORN) the passed car's horn, a little behind it, quieter
  carHit: 1.25,                          // −8.6 dB: over everything
  crashAfterHit: 0.45,                   // the clang + the glass when a car hit came first (they follow the crunch, never cover it)
  near: 0.62,                            // −17.2 dB: a whoosh, under a pop
  horn: 0.5,                             // −19 dB (the truck's −18.5): heard, never a blare
  // 7A — JUMPS: the launch's whoosh (a car leaving the deck) · the touchdown's thump (both takes at one level: the build matched them) ·
  // MISSED THE JUMP: no barrier — a dull clunk of the car's belly on the broken edge (the rail's clang, low + soft), then THE FALL as ever
  jump: 0.95,                            // −12.9 dB: over the engine, under GEAR UP
  land: 1.3,                             // −7.7 dB: a big moment — the touchdown is the jump's payoff
  gapClunk: 0.4,                         // −18.5 dB
  // 7B — THE COP CHASE: the WHOOP as he lights up (over the engine, a call) · THE SIREN under the moments, louder as he closes (its level
  // from far to on you) · the music ducks a little while he chases · the siren fades out over `sirenOut` s at the bridge (+ `?sirenfade=1`:
  // the delivery's fade one-shot on top) · BUSTED: the siren holds `sirenBust` s over the crash, then fades
  whoop: 0.95,                           // −12.4 dB
  siren: Object.freeze([0.3, 0.55]),     // −23.7 … −18.4 dB (the file −13.2): far … on your bumper
  sirenFade: 0.55,                       // −18.4 dB: where the loop was
  sirenIn: 0.35, sirenOut: 0.8, sirenBust: 0.6, sirenDelay: 0.45,   // (s — the siren starts under the whoop's tail)
  musicChase: 0.55,                      // the music under the car while a cop chases (0.72 → 0.55 — "ducks a little")
  // v12 — THE WRECK (THE SHAKE): the crunch + the boom where he hits the car you threaded — BEHIND you: a few dB under your own HIT A CAR
  // (carHit −8.6) · the siren CUTS at his hit (`wreckCut` s after the escape = view.js#WRECK.hit — the lunge; a 50 ms ramp, never a click)
  wreck: 0.78,                           // −12.7 dB (the file −10.5 after the build): ≈ 4 dB under HIT A CAR
  // v13 — THE GEM's chime (the file −13.0 after the build — the delivery's −9.1 LUFS brought down): ONE chime a grab, −20.5 dB, a hair under
  // PERFECT's shimmer; its pitch moves a touch a grab (`gemRate` — never a second sound) · THE AIR BRAKE (the file −14.0): −21 dB, a semi up the
  // road — a call, never over the engine's moments
  gem: 0.42, gemRate: 0.06,
  brake: 0.45,
  wreckCut: 0.24,

  // THE MUSIC: under the car while it drives (a share of the listener's own music level), whole on the start line + the OUT card;
  // it DUCKS under GEAR UP + the crash — [the level, seconds it stays down], in over DUCK_IN, back over DUCK_OUT
  music: 0.72, duckGear: Object.freeze([0.34, 0.6]), duckCrash: Object.freeze([0.3, 2.3]), duckIn: 0.12, duckOut: 0.9,   // (P4B: GEAR UP's duck ≈ 0.6 s, deeper)
  // P4D — HOT STREAK (no new file: the backfires, THE BIG BANG, the whoosh, the fall): a level REACHED = HOT a pop · ON FIRE a big pop +
  // the whoosh · NUCLEAR THE BIG BANG + the whoosh, low; a level LOST = the fall, soft + quick (pitched up); a SNUFF (a scrape put the
  // flame out) = the same, softer. THE MUSIC OPENS UP from ON FIRE: a small LIFT of its level while the car drives (the shared engine's
  // low-pass is already wide open in a run — filterMusic can only darken it, so the opening is a quick SWEEP: STREAK_SND)
  streakWhoosh: 0.7,                     // P5B: the level's ONE sound (the pop / THE BIG BANG on a level are gone — the owner) — −16 dB
  cool: 0.3,                             // the fall at −24.5 dB: heard, small — a breath out
  snuff: 0.2,                            // −28 dB
  musicFire: 0.84, musicNuke: 0.94,      // the music under the car: 0.72 → 0.84 ON FIRE → 0.94 NUCLEAR (a share of the listener's own level)
});
/** P4D — HOT STREAK's sounds: the fall's pitch for a level lost · a snuff · the whoosh's pitch by the level reached (lower = bigger) ·
 *  THE MUSIC's SWEEP when ON FIRE / NUCLEAR is reached: down to `hz` in `in` s, held `hold` s, open again over `out` s */
export const STREAK_SND = Object.freeze({ coolRate: 1.3, snuffRate: 1.6, whoosh: Object.freeze([1, 1, 0.86, 0.72]), hz: 700, in: 0.04, hold: 0.09, out: 1.1 });
/** the music's level under the car at a streak level (0 none · 1 HOT · 2 ON FIRE · 3 NUCLEAR) */
export const streakMusic = lvl => (lvl >= 3 ? MIX.musicNuke : lvl >= 2 ? MIX.musicFire : MIX.music);
/** a soft limiter after the game's own sounds (FREEFALL's): a bang over a GEAR UP never clips */
export const LIMITER = Object.freeze({ threshold: -8, knee: 6, ratio: 8, attack: 0.002, release: 0.16 });
export const TRIM = 0.8;

/** THE MUSIC by THE GAME LOOK (the console's mood stations — audio/mood.js): DAY = the DAY deck (the lo-fi / chill one) · NIGHT = the
 *  LATE NIGHT deck (the nightwave / late-night synth one). The menu's songs if a deck will not load. */
export const MUSIC = Object.freeze({ day: 'mood:day', night: 'mood:late', fallback: 'menu' });
export const musicFor = look => [look === 'day' ? MUSIC.day : MUSIC.night, MUSIC.fallback];

// ---- THE ENGINE: its loop's pitch + level from the car's speed (the table's first stage … its last), a little more in a slide (the
// wheels spin up), a small LIFT at each GEAR UP that settles in about a second
export const ENGINE = Object.freeze({ v0: 24, v1: 32.6, r0: 0.8, r1: 1.24, slide: 0.05, lift: 0.1, liftS: 0.55, fadeIn: 0.25, cut: 0.02 });
/** P4B — the engine's DIP under GEAR UP: held this long (s), then eased back over DIP_BACK_S — `dip` 1 → 0 */
export const ENGINE_DIP_S = 0.6, DIP_BACK_S = 0.35;
export const engineDipK = dip => 1 - (1 - MIX.engineDip) * clamp01(dip);
/** P4B — `?gearvol=` (a dB offset, −12 … +12; anything else = 0) → the gain every GEAR UP sound is multiplied by */
export const gearVol = v => { const n = Number(v); return v != null && v !== '' && Number.isFinite(n) ? Math.pow(10, Math.max(-12, Math.min(12, n)) / 20) : 1; };
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
/** the engine's playback rate: `spd` m / s · `slide` 0 … 1 · `lift` 1 → 0 (a GEAR UP's, fading) */
export const engineRate = (spd, slide, lift) => ENGINE.r0 + (ENGINE.r1 - ENGINE.r0) * clamp01((spd - ENGINE.v0) / (ENGINE.v1 - ENGINE.v0)) + ENGINE.slide * clamp01(slide) + ENGINE.lift * clamp01(lift);
export const engineGain = (spd, lift) => (MIX.engine[0] + (MIX.engine[1] - MIX.engine[0]) * clamp01((spd - ENGINE.v0) / (ENGINE.v1 - ENGINE.v0))) * (1 + MIX.engineLift * clamp01(lift));

// ---- THE DRIFT SCREECH: in with the slide's strength (nothing under THE FIRE's own line: ≈ 6°; whole at 22°), never a hard cut
export const SCREECH = Object.freeze({ from: 6 * Math.PI / 180, full: 22 * Math.PI / 180, up: 0.05, down: 0.11, r0: 0.93, r1: 1.07 });
/** how deep the slide is, 0 … 1 (`slip` = the nose against the moving direction, radians) */
export const slideOf = slip => clamp01(((slip < 0 ? -slip : slip) - SCREECH.from) / (SCREECH.full - SCREECH.from));
export const screechGain = slip => { const k = slideOf(slip); return MIX.screech * k * k; };

// ---- THE GRIP CHIRP: as the tyres bite back on a REAL straighten — a slide of at least CHIRP.s seconds that got CHIRP.deep deep, and
// never two within CHIRP.gap (a tiny tap makes none)
export const CHIRP = Object.freeze({ s: 0.3, deep: 0.45, gap: 0.4 });
export const chirps = (lastedS, peak, sinceS) => lastedS >= CHIRP.s && peak >= CHIRP.deep && sinceS >= CHIRP.gap;

// ---- THE BACKFIRES: one sound a pop (fx.js's `pop` event: i of n, its size 0 small · 1 a pop · 2 a big pop · 3 THE BIG BANG).
// The four files mixed, never two bursts alike: a pop is backfire-1 or backfire-4 (by the dice), THE BIG BANG is backfire-2 (the
// punchiest — the loudest by the table), backfire-3 (weak) only ever a burst's SMALL LAST pop; each with a small change of pitch
// (± POP.pitch) + level (± POP.db). `rnd` = the look's dice (0 … 1). → writes [the sound's index in POP_IDS, rate, gain] into `out`.
export const POP = Object.freeze({ pitch: 0.045, db: 1.5, trail: 0.5, big: 0.93, small: 1.07 });
export const POP_IDS = Object.freeze(['pop1', 'bang', 'pop3', 'pop4']);
/** THE CARDS PASS — THE BACKFIRES: the owner's take k (1 … 5 — fx.js#BF) → its sound */
export const BF_IDS = Object.freeze(['', 'bf1', 'bf2', 'bf3', 'bf4', 'bf5']);
export function popSound(size, i, n, rnd, out) {
  const r1 = rnd(), r2 = rnd(), r3 = rnd();
  const pitch = 1 + (r1 * 2 - 1) * POP.pitch, vol = Math.pow(10, (r2 * 2 - 1) * POP.db / 20);
  if (size >= 3) { out[0] = 1; out[1] = pitch; out[2] = MIX.pop[3] * vol; return out; }
  // a burst's small last pop: sometimes the weak one (never the first, never a big one)
  if (size <= 1 && n > 1 && i === n - 1 && r3 < POP.trail) { out[0] = 2; out[1] = pitch * POP.small; out[2] = MIX.trail * vol; return out; }
  out[0] = r3 < 0.5 ? 0 : 3;
  out[1] = pitch * (size === 2 ? POP.big : size === 0 ? POP.small : 1);
  out[2] = MIX.pop[size < 0 ? 0 : size] * vol;
  return out;
}

// ---- A CORNER CLEARED: the blip, SOFT + short, RISING A STEP through each stage (a major pentatonic from an octave under the file's
// own note: hundreds stay pleasant), back to its first note at every GEAR UP
export const CORNER_STEPS = Object.freeze([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]);
export const CORNER_BASE = 0.5;
/** the note of the n-th corner of its stage (n from 0) — a playback rate */
export const cornerRate = n => CORNER_BASE * Math.pow(2, CORNER_STEPS[n < 0 ? 0 : n >= CORNER_STEPS.length ? CORNER_STEPS.length - 1 : Math.floor(n)] / 12);

// ---- PERFECT: a short, bright shimmer — the corner blip itself, three times, a fifth and an octave up, a twentieth of a second
// apart (no file of its own). THE BIG BACKFIRE that comes with it is THE FIRE's own burst (its pops' sounds).
export const SHIMMER = Object.freeze([Object.freeze([1.5, 1, 0]), Object.freeze([2, 0.8, 0.055]), Object.freeze([3, 0.55, 0.11])]);   // [rate, level, delay s]

// ---- THE CRASH: a heavy clang + breaking glass (never a dropped drink: the glass sits UNDER the clang, a touch lower + later)
export const CRASH_SND = Object.freeze({ glassRate: 0.9, glassDelay: 0.035, glassBRate: 1, cut: 0.02, scrapeOut: 0.09 });

// ---- GEAR UP's TAKES (P4A — `?gear=shift|shift-b|blowoff|none` in the lab + the test page, so the owner picks by ear; the default =
// `shift`): each a list of [the sound, its MIX level's name, its delay s] played together on the `gear` tick
export const GEAR_TAKES = Object.freeze({
  shift: Object.freeze([Object.freeze(['gear', 'gear', 0]), Object.freeze(['blow', 'gearBlow', 0])]),
  'shift-b': Object.freeze([Object.freeze(['gear-b', 'gearB', 0]), Object.freeze(['blow', 'gearBlow', 0])]),
  blowoff: Object.freeze([Object.freeze(['blow', 'gearBlowAlone', 0])]),
  none: Object.freeze([]),
});
export const GEAR_DEFAULT = 'shift';
/** a switch's word → a take's name (anything else = the default) */
export const gearTake = w => (Object.prototype.hasOwnProperty.call(GEAR_TAKES, w) ? w : GEAR_DEFAULT);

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

/** THE EVENTS the sounds hang on (fx.js's bus) + the one the lab's own count gives (`corner`) — the panel's SOUND line names each */
export const HEARD = Object.freeze(['popups', 'slide', 'pop', 'scrape', 'perfect', 'gear', 'best', 'crash', 'fall', 'splash', 'near', 'hit', 'streak', 'jump', 'land', 'chase', 'escape', 'wreck', 'gem', 'brake', 'bf', 'corner']);
/** 7B — the siren's level by how close he is (0 far … 1 on you) */
export const sirenGain = close => MIX.siren[0] + (MIX.siren[1] - MIX.siren[0]) * (close < 0 ? 0 : close > 1 ? 1 : close);
/** P4C — THE NEAR MISS's horn: never twice within `gap` seconds (a pass in a cluster whooshes, it does not honk every time); the horn
 *  comes `delay` s after the whoosh (the car you passed, behind you now), the box truck's own horn for a truck (kind 4); the whoosh pans
 *  to the side the car was on (`pan`) */
export const NEAR_HORN = Object.freeze({ gap: 2.6, delay: 0.09, rateVar: 0.06 });
export const nearHorn = (kind, sinceHorn) => (sinceHorn < NEAR_HORN.gap ? '' : kind === 4 ? 'horn-t' : 'horn');

// ---- THE DISTRICTS (Dec 16 — docs/sideways.md "THE DISTRICTS"): THE STORM's rain (a loop) + its thunder · THE TUNNEL's echo. LATE SOUNDS —
// never among the sounds decoded before the first drive (most runs never hear them): fetched + decoded behind the run once it reaches THE
// SNOW (sfx.js#fetchLate). `?rain=b` · `?thunder=b` = the backups (the lab + the test page). The game works silent.
const late = (id, file, pri) => Object.freeze({ id, dir: 'sw', file, pri, data: DISTRICT_SOUND[file] || null, late: true });
export const LATE = Object.freeze([late('rain', 'rain-loop', 0), late('rain-b', 'rain-loop-b', 0), late('thunder', 'thunder', 3), late('thunder-b', 'thunder-b', 3)]);
/** THE STORM's levels: the rain WELL UNDER THE ENGINE (the file −14.1 dB → −30 dB; the engine's bed sits at −25.5 … −22.5), in / out over
 *  these seconds · the thunder with the other moments (the file −13.4 → −11.1 dB; `b`: −10.2 → −11.1), ± `thunderVar` of pitch a strike,
 *  the music dipping a little under it [the level, seconds] */
export const STORM_SND = Object.freeze({ rain: 0.16, rainB: 0.18, rainIn: 1.2, rainOut: 0.8, rainDead: 0.25, thunder: 1.3, thunderB: 0.9, thunderVar: 0.1, duck: Object.freeze([0.6, 1.4]) });
/** THE TUNNEL ECHO (the engine + the siren only, while inside): ONE short feedback delay behind a send — `wet` the send's level, in / out
 *  over `fade` s, its repeats darkened at `tone` Hz */
export const ECHO = Object.freeze({ delay: 0.105, feedback: 0.36, wet: 0.55, tone: 2600, fade: 0.5 });
