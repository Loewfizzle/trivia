// THE BOUNCER — THE SOUNDS' TABLE + THE CUES + THE MIX (THE PACKAGE, PART 1 — docs/bouncer.md "THE SOUND"). PURE: no audio, no DOM, no
// clock — the list of sounds, ONE table of levels, and THE CUES: what a tick of the run makes sound (cueTick reads the engine's own
// events — R.ev — and writes the sounds of that tick into a ring made once). The unit tests read all of it without a sound card. A
// VIEW's file: the engine, the replay and the hash never hear it — the game plays the same silent.
//   THE CALLS    a right call = the chime (+ LET IN: the rope's clip unclips, a soft thump from inside the club as the door takes
//                them, the clip hooks back as the rope swings shut) · a wrong call = the buzzer + the strike's thud · a streak
//                level up (×2 · ×3 · ×4) = its sting · a VIP let in = a short cheer from the line.
//   THE RULE     a rule's beat = the new-rule sting as THE NEW RULE appears; the neon's buzz-on as the sign lights.
//   THE CLOCK    the tick once a second in the last 10 s (while the clock runs: a guest at the rope) · time-up at 0:00.
//   THE STREET   beds: the rain (DRIZZLE · DOWNPOUR), the crowd's murmur (louder a streak level), the neon's hum (off while the sign
//                is dark), the club's bass through the door (under the music's own bass: it is the club when the music is off or
//                not in yet) + the odd car on a wet road, thunder on a DOWNPOUR (THE AMBIENCE — its own seeded clock).
//   THE MUSIC    the night bed ("Space City") heard THROUGH THE CLUB DOOR: muffled + quiet at streak ×1, the low-pass opens and the
//                level rises a streak level, knocked back to muffled on a strike; a rule's beat and time-up duck it.
import { seedRng, nextRng } from '../lightsout/rng.js';
import { SOUND_DATA, DOOR_DATA, SOUND_CORE } from './sound-data.js';
import { multOf, PH_WAIT, PH_RULE, EV_RIGHT, EV_WRONG, EV_BEAT, EV_RULE, EV_OVER, END_CLOCK, END_CEILING } from './engine.js';
import { IN_LET, TICK_HZ } from './tuning.js';
import { WHY_VIP } from './night.js';

/** a sound's number (the cue ring holds numbers: a tick builds nothing) */
export const S_RIGHT = 0, S_WRONG = 1, S_STRIKE = 2, S_STREAK1 = 3, S_STREAK2 = 4, S_STREAK3 = 5, S_UNCLIP = 6, S_REHOOK = 7, S_THUMP = 8,
  S_BUZZ = 9, S_TICK = 10, S_STING = 11, S_TIMEUP = 12, S_CAR = 13, S_THUNDER1 = 14, S_THUNDER2 = 15, S_CHEER = 16, S_STEPS = 17;
/** the one-shots, by number (their files: assets/bouncer/audio/<id>.m4a) */
export const SHOTS = Object.freeze(['right', 'wrong', 'strike', 'streak-1', 'streak-2', 'streak-3', 'unclip', 'rehook', 'thump', 'buzz-on', 'tick', 'sting', 'time-up', 'car', 'thunder-1', 'thunder-2', 'cheer', 'steps']);
/** the loops (a source each, for as long as the page sounds) — the music's file lives under /audio (the site's songs' home) */
export const LOOPS = Object.freeze(['rain', 'crowd', 'club', 'hum', 'music']);
export const L_RAIN = 0, L_CROWD = 1, L_CLUB = 2, L_HUM = 3, L_MUSIC = 4;
/** loaded up front (the calls — small) · everything else comes lazily (the street's one-shots, the loops, the music last) */
export const CORE = SOUND_CORE;
export const isCore = id => CORE.includes(id);
/** a sound nobody plays yet (converted for PART 2: the walk up's footsteps) — never fetched */
export const UNWIRED = Object.freeze(['steps']);
export const VOICES = 10;

// ---- THE MIX — ONE TABLE OF LEVELS (a gain on the file; every one-shot's file peaks at −2 dBFS — sound-data.js). The dB beside each
// = its loudest 100 ms, K-weighted, where it sits after the gain (full scale = 0; the site's Effects slider comes after).
// NOBODY HAS HEARD THIS MIX (the build machine has no speakers): the numbers are measured, the owner's ear decides.
export const MIX = Object.freeze({
  shot: Object.freeze([
    0.68,   // right     −15 dB: soft — hundreds of them a night — but over the music with the door wide open
    0.84,   // wrong     −13 dB: the buzzer
    1.0,    // strike    −15 dB: the thud under it (bass: its weight is on headphones — a phone plays the buzzer)
    0.78,   // streak-1  −13 dB  ×2
    0.65,   // streak-2  −12 dB  ×3 (a level louder)
    1.0,    // streak-3  −11.6 dB ×4
    0.95,   // unclip    −19 dB: the rope's clip
    0.77,   // rehook    −21 dB: … hooked back
    0.58,   // thump     −16 dB: the door takes them (bass)
    0.53,   // buzz-on   −22 dB: the neon lights — 4 s of crackle, under everything
    1.0,    // tick      −20 dB
    1.0,    // sting     −13.4 dB: THE NEW RULE
    0.94,   // time-up   −11 dB
    0.35,   // car       −22 dB: a car on the wet road, far side of the line
    0.55,   // thunder-1 −21 dB
    0.55,   // thunder-2 −20 dB
    0.4,    // cheer     −17 dB: a VIP goes in
    0.3,    // steps     (unwired)
  ]),
  // THE BEDS SIT UNDER THE MUSIC'S DOOR (measured on the first capture with sound: a DOWNPOUR at 0.9 put the rain at −24 dB out — over
  // the music even with the door wide open (−25), and 13 dB over it shut: the streak's whole point could not be heard). At the engine's
  // default sliders (effects 0.7 · music 0.35) a right call lands near −18 dB, the beds −31 … −37, and the music climbs THROUGH them: ×1
  // ≈ −35 (with the beds) → ×4 ≈ −23 (8 dB over them, 5 under a call).
  /** the rain by the weather: DRIZZLE · DOWNPOUR · FOG · AFTER THE RAIN (its file sits at −20 LUFS) */
  rain: Object.freeze([0.22, 0.4, 0, 0]),
  /** the crowd's murmur by the streak level ×1 … ×4 (−24 LUFS): THE CROWD GETS LOUDER */
  crowd: Object.freeze([0.32, 0.42, 0.52, 0.62]),
  /** the club's bass through the door (−22 LUFS): the club itself while no music sounds · under the music's own bass */
  club: 0.6, clubUnderMusic: 0.1,
  /** the neon's hum (−26 LUFS) · while the sign is dark */
  hum: 0.5, humDark: 0,
  /** the music (−16 LUFS × its streak level's gain — MUSIC_LEVELS): in a run (+2 dB over the file: the club's own sound leads the
   * street's) · on a card before it · under the end card */
  musicRun: 1.25, musicCard: 0.8, musicEnd: 0.65,
  /** … ducked under a rule's beat (the sting). TIME-UP ducks it too: the run's end drops it to the end card's level, muffled (×1's door) */
  duckBeat: 0.4,
});
/** THE MUSIC THROUGH THE CLUB DOOR: a streak level (×1 … ×4) = [the low-pass's cut-off (Hz), the gain] — the numbers the build found
 * from the song itself (sound-data.js DOOR_DATA: each level a clear step up ON A PHONE's SPEAKER; ×1 muffled but heard there) */
export const MUSIC_LEVELS = Object.freeze(DOOR_DATA.map(d => Object.freeze([d[0], d[1]])));
/** how fast the door moves (s, a time constant: smooth — never a click on a filter or a level): opening a level · knocked back by a
 * strike · a duck going in · coming out */
export const GLIDE = Object.freeze({ up: 0.35, strike: 0.09, duckIn: 0.06, duckOut: 0.5, bed: 0.4 });
/** when a call's later sounds land (s after the call): the door's thump · the clip hooked back (the view's rope swings shut in 0.42 s)
 * · the line's cheer for a VIP */
export const DELAY = Object.freeze({ thump: 0.12, rehook: 0.36, cheer: 0.1 });
/** the tick: once a second in the last this many seconds */
export const TICK_FROM_S = 10;

// ---- THE CUES --------------------------------------------------------------------------------------------------------------------
/** how many sounds one tick can ask for (a right LET IN on a VIP at a streak level-up: right · streak · unclip · thump · rehook · cheer) */
const QN = 8;
/**
 * THE CUES of a run (made once): `n` sounds asked by the LAST tick — `id[k]` (S_…) + `dly[k]` (ms after the tick) — and the state the
 * beds follow: `level` (the streak level 0 … 3 = ×1 … ×4) · `duck` (1 = a rule's beat is up) · `dark` (1 = the sign is dark: the hum
 * is off) · `over` (1 = the run ended: the music under the end card) · `strike` (the tick a strike knocked the door shut: the glide is
 * the fast one) · `clk` (the clock at the tick before: did it run?) · `count[id]` every sound asked this run (the tests' ledger).
 */
export function createCues() {
  return { n: 0, id: new Int8Array(QN), dly: new Int16Array(QN), level: 0, duck: 0, dark: 0, over: 0, strike: 0, mult: 1, clk: -1, count: new Int32Array(SHOTS.length), total: 0 };
}
export function resetCues(Q) { Q.n = 0; Q.level = 0; Q.duck = 0; Q.dark = 0; Q.over = 0; Q.strike = 0; Q.mult = 1; Q.clk = -1; Q.count.fill(0); Q.total = 0; return Q; }
function ask(Q, id, ms) { if (Q.n < QN) { Q.id[Q.n] = id; Q.dly[Q.n] = ms; Q.n++; } Q.count[id]++; Q.total++; }
/** a cue added from OUTSIDE a tick (THE AMBIENCE's car / thunder): the same ring, the same ledger */
export const askCue = ask;

/**
 * ONE TICK's SOUNDS: call it right after `tick(R, inp)` — it reads what the tick did (R.ev + the call's own numbers) and the clock.
 * Every sound an event makes is asked EXACTLY ONCE, at its event's tick; nothing else ever asks one.
 */
export function cueTick(Q, R) {
  const ev = R.ev, T = R.T;
  Q.n = 0; Q.strike = 0;
  if (ev & EV_RIGHT) {
    ask(Q, S_RIGHT, 0);
    const m = multOf(T, R.streak);
    if (m > Q.mult) ask(Q, m === 2 ? S_STREAK1 : m === 3 ? S_STREAK2 : S_STREAK3, 0);   // (THE STREAK YOU FEEL: a level up = its sting)
    Q.mult = m; Q.level = m - 1;
    if (R.evSide === IN_LET) {
      ask(Q, S_UNCLIP, 0); ask(Q, S_THUMP, Math.round(DELAY.thump * 1000)); ask(Q, S_REHOOK, Math.round(DELAY.rehook * 1000));
      if (R.evWhy === WHY_VIP) ask(Q, S_CHEER, Math.round(DELAY.cheer * 1000));
    }
  }
  if (ev & EV_WRONG) { ask(Q, S_WRONG, 0); ask(Q, S_STRIKE, 0); Q.mult = 1; Q.level = 0; Q.strike = 1; }   // (the door is knocked shut: the music back to muffled)
  if (ev & EV_BEAT) ask(Q, S_STING, 0);
  if (ev & EV_RULE) ask(Q, S_BUZZ, 0);
  // the tick: the shift clock RAN this tick (a party at the rope, uncalled: one less than the tick before) down onto a whole second,
  // 10 … 1 left. A call's tick never ticks (its own sound is the moment), nor the tick a party steps up to the rope (the clock stood);
  // at 0 it is time-up's.
  if (R.ph === PH_WAIT && R.clk === Q.clk - 1 && R.clk > 0 && R.clk <= TICK_FROM_S * TICK_HZ && R.clk % TICK_HZ === 0) ask(Q, S_TICK, 0);
  if (ev & EV_OVER) { if (R.cause === END_CLOCK || R.cause === END_CEILING) ask(Q, S_TIMEUP, 0); Q.over = 1; }
  Q.duck = R.ph === PH_RULE ? 1 : 0;
  Q.dark = R.dark || R.ph === PH_RULE ? 1 : 0;
  Q.clk = R.clk;
  return Q.n;
}

// ---- THE AMBIENCE: the odd car on a wet road, thunder on a DOWNPOUR — its own clock (ms of the page), its own seeded dice (the same
// night sounds the same; nothing here is the engine's)
/** weather: 0 DRIZZLE · 1 DOWNPOUR · 2 FOG · 3 AFTER THE RAIN. Cars pass on a wet road (0 · 1 · 3); thunder only on a DOWNPOUR. */
export const AMB = Object.freeze({ carFirst: [6000, 16000], carGap: [14000, 34000], thFirst: [8000, 20000], thGap: [22000, 46000] });
export function createAmbience() { return { x: 1, weather: 0, carAt: -1, thAt: -1, th: 0 }; }
const span = (A, r) => { A.x = nextRng(A.x); return r[0] + (A.x % (r[1] - r[0] + 1)); };
export function resetAmbience(A, seed, weather, nowMs) {
  A.x = seedRng(((seed >>> 0) ^ 0x616d6269) >>> 0); A.weather = weather; A.th = 0;
  A.carAt = weather === 2 ? -1 : nowMs + span(A, AMB.carFirst);
  A.thAt = weather === 1 ? nowMs + span(A, AMB.thFirst) : -1;
  return A;
}
/** the page's clock moved to `nowMs`: a car / a thunder that fell due is asked into Q (at most one of each a call) */
export function ambienceTick(A, nowMs, Q) {
  let n = 0;
  if (A.carAt >= 0 && nowMs >= A.carAt) { ask(Q, S_CAR, 0); A.carAt = nowMs + span(A, AMB.carGap); n++; }
  if (A.thAt >= 0 && nowMs >= A.thAt) { ask(Q, A.th ? S_THUNDER2 : S_THUNDER1, 0); A.th ^= 1; A.thAt = nowMs + span(A, AMB.thGap); n++; }
  return n;
}

// ---- WHAT THE BEDS FOLLOW (pure: the player sets a gain only when its target changed)
/** the page's mode: nothing sounds · a card is up (before a run) · a run · the end card */
export const M_OFF = 0, M_CARD = 1, M_RUN = 2, M_END = 3;
/** the music's target → [cut-off Hz, gain] into `out` (Float64Array(2)): the streak level's door × the mode × the duck */
export function musicTarget(out, mode, Q) {
  const L = MUSIC_LEVELS[mode === M_RUN ? Q.level : 0];
  out[0] = L[0];
  out[1] = mode === M_OFF ? 0 : L[1] * (mode === M_RUN ? MIX.musicRun : mode === M_END ? MIX.musicEnd : MIX.musicCard) * (mode === M_RUN && Q.duck ? MIX.duckBeat : 1);
  return out;
}
/** a bed's level: `musicOn` = the music's voice is sounding (the club's own bass then sits under it) */
export function bedTarget(loop, mode, Q, weather, musicOn) {
  if (mode === M_OFF) return 0;
  if (loop === L_RAIN) return MIX.rain[weather] || 0;
  if (loop === L_CROWD) return MIX.crowd[mode === M_RUN ? Q.level : 0];
  if (loop === L_CLUB) return musicOn ? MIX.clubUnderMusic : MIX.club;
  if (loop === L_HUM) return mode === M_RUN && Q.dark ? MIX.humDark : MIX.hum;
  return 0;
}
export { SOUND_DATA };
