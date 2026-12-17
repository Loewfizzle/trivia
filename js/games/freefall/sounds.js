// FREEFALL — THE SOUNDS' TABLE (F2 — docs/freefall.md "THE … sounds.js#1
const snd = (id, label, dir, gain, pri, play = true, more = null) => Object.freeze({ id, label, file: id, dir, rate: 1, gain, pri, play, ...more });
export const SOUNDS = Object.freeze([
  snd('bounce', 'BOUNCE — THE NOTE', 'freefall', 0.5, 1, true, { scale: true }),
  snd('whoosh', 'WHOOSH (THROUGH A GAP)', 'freefall', 0.42, 1),
  snd('blaze', 'THE BLAZE', 'freefall', 0.8, 3),
  snd('shatter', 'SHATTER', 'freefall', 0.85, 3),
  snd('crash', 'CRASH (OUT ON RED)', 'freefall', 1.0, 4),
  snd('lights-out', 'LIGHTS OUT', 'freefall', 1.0, 4),
  snd('bottom', 'THE BOTTOM (THE SEABED)', 'freefall', 1.1, 4),
  snd('area-arrive', 'AREA ARRIVAL', 'jaywalk', 1.25, 3),
  snd('new-best', 'NEW BEST', 'jaywalk', 1.45, 3),
  // F3B — THE BREAKTHROUGHS (CC0). skylight + splashdown come … sounds.js#2
  snd('skylight', 'THE SKYLIGHT (FLOOR 40)', 'freefall', 2.0, 4),
  snd('splashdown', 'THE SPLASHDOWN (FLOOR 120)', 'freefall', 2.05, 4),
  snd('fireworks', 'FIREWORKS (A FINISH)', 'freefall', 0.5, 3),
  // F5C — THE MATCH MOMENTS: JAYWALK's own two files … sounds.js#3
  snd('out-drop', 'A RIVAL OUT (A MATCH)', 'jaywalk', 0.8, 3),
  snd('last-standing', 'LAST ONE STANDING', 'jaywalk', 1.1, 4),
  // MAGMA A — OVERDRIVE + CRUMBLING … sounds.js#13
  snd('overdrive-charge', 'OVERDRIVE — THE CHARGE', 'freefall', 1.0, 4),
  snd('overdrive-release', 'OVERDRIVE — THE RELEASE', 'freefall', 1.0, 4),
  snd('crumble', 'A FLOOR CRUMBLES', 'freefall', 0.9, 3),
  snd('crumble-backup', 'A FLOOR CRUMBLES (THE OTHER)', 'freefall', 0.9, 3),
  // MAGMA B — THE MAGMA CORE (Grok-made, the owner's; `late`: fetched only once a run is deep — sfx.js#fetchLate — never at the game's start)
  snd('seabed-crack', 'THE MAGMA CORE — THE CRUST CRACKS (FLOOR 250)', 'freefall', 1.0, 4, true, { late: true }),
  snd('magma-rumble', 'THE MAGMA CORE — THE RUMBLE (HEAR THE HARBOR ONLY)', 'freefall', 0.55, 1, true, { late: true }),
]);
/** MAGMA B — THE MAGMA RUMBLE: a BED from floor `from` on, ONLY in HEAR THE HARBOR (SOUND_TABLE 'music': the music off, the beds on) — never
 *  with MUSIC ON, never ALL OFF. The file = the 12 s seamless loop with 1 s of its own wrap before + after (scripts/build-freefall-assets.py
 *  magma): any 12 s window from `at` (± a decoder's lead-in) is seamless */
export const MAGMA_BED = Object.freeze({ id: 'magma-rumble', from: 250, at: 1.0, loop: 12.0, max: 0.55, ease: 0.6 });
/** PURE: does the rumble play? `row` = js/audio/sound-state.js#soundRow(settings) · the ball's floor · the run live + seen */
export const magmaBedOn = (row, floor, live = true) => !!row && row.beds === true && row.music === false && live === true && floor >= MAGMA_BED.from;
// F5C — THE MIX (docs/games/passes/freefall-f5c.md "THE … sounds.js#4
export const DUCK = Object.freeze({ level: 0.5, inS: 0.25, outS: 0.9 });
/** … the cues that duck it + how long it stays down from the cue's own start (ms) */
export const DUCK_MS = Object.freeze({ crash: 1300, 'lights-out': 1800, skylight: 1800, splashdown: 2300, bottom: 2400, 'last-standing': 1800, 'overdrive-charge': 1100, 'overdrive-release': 1400 });
export const SOUND_IDS = Object.freeze(SOUNDS.map(s => s.id));
/** every file the table names: [dir, file] (the fetch list + the test that each exists) */
export const SOUND_FILES = Object.freeze(SOUNDS.map(s => Object.freeze([s.dir, s.file])));
export const VOICES = 8;
/** a bounce: gain ± 1.5 dB — never the same twice (its pitch is the scale's: never bent) */
export const BOUNCE_VARY_DB = 1.5;
// THE MUSIC (F4's cartridge — the console plays it; the test … sounds.js#5
export const MUSIC = Object.freeze(['mood:evening', 'menu']);

/**
 * THE NOTE climbs a bright MAJOR-PENTATONIC scale — one step a clean floor in a row, HOLDING at the top after 8: the semitones over the
 * recorded note (C4 — do re mi so la do′ re′ mi′).
 */
export const SCALE_STEPS = Object.freeze([0, 2, 4, 7, 9, 12, 14, 16]);
// the note's pitch (a playback rate) for `n` clean floors in … sounds.js#6
export function scaleRate(n) {
  const i = n < 1 ? 0 : n > SCALE_STEPS.length ? SCALE_STEPS.length - 1 : Math.floor(n) - 1;
  return Math.pow(2, SCALE_STEPS[i] / 12);
}

// F3B — the breakthroughs' moments after their `area` event … sounds.js#7
export const BREAK_HIT_S = 8 / 60, BOTTOM_HIT_S = 18 / 60;
/** the floors whose arrival is a BREAKTHROUGH (its own sound takes the arrival's place) */
export const BREAK_AT = Object.freeze({ skylight: 40, splash: 120, seabed: 200, magma: 250 });
/** FIREWORKS (a finish — the stage plays it; F5A: in both looks): softly, right after the seabed's hit */
export const CUE_FIREWORKS = Object.freeze({ id: 'fireworks', delay: BOTTOM_HIT_S + 0.9 });
// (ZERO GARBAGE — HIGH RISE's: every … sounds.js#14
const CUE = Object.freeze({
  bounce: Object.freeze({ id: 'bounce', vary: true }), whoosh: Object.freeze({ id: 'whoosh' }), blaze: Object.freeze({ id: 'blaze' }), shatter: Object.freeze({ id: 'shatter' }),
  crash: Object.freeze({ id: 'crash' }), crack: Object.freeze({ id: 'crash', rate: 1.6, vol: 0.45 }), dark: Object.freeze({ id: 'lights-out' }), bottom: Object.freeze({ id: 'bottom' }), area: Object.freeze({ id: 'area-arrive', delay: 0.12 }),
  // F3B — THE BREAKTHROUGHS, each at the moment the ball gets … sounds.js#8
  skylight: Object.freeze({ id: 'skylight', delay: BREAK_HIT_S }), splash: Object.freeze({ id: 'splashdown', delay: BREAK_HIT_S }), seabed: Object.freeze({ id: 'bottom', delay: BOTTOM_HIT_S }),
  // MAGMA A — the charge at … sounds.js#15
  odCharge: Object.freeze({ id: 'overdrive-charge' }), odRelease: Object.freeze({ id: 'overdrive-release', delay: 1 }),
  crumble: Object.freeze({ id: 'crumble' }), crumble2: Object.freeze({ id: 'crumble-backup' }), crackle: Object.freeze({ id: 'crumble', rate: 1.35, vol: 0.32 }),
  crackle2: Object.freeze({ id: 'crumble', rate: 1.15, vol: 0.5 }),   // (MAGMA B — a 3-bounce floor's 2nd crack: louder, lower)
  magma: Object.freeze({ id: 'seabed-crack', delay: BOTTOM_HIT_S }),   // (MAGMA B — THE BREAKTHROUGH: the crust cracks as the ball reaches floor 250)
});
// the note's eight cues (one a step of the scale), a little … sounds.js#9
const CUE_NOTE = Object.freeze(SCALE_STEPS.map((_, i) => Object.freeze({ id: 'bounce', rate: scaleRate(i + 1), vol: 0.85 })));
export const CUE_NEW_BEST = Object.freeze({ id: 'new-best' });

// THE TRIGGERS (PURE): one frame's engine … sounds.js#11
export function cuesOf(events, late = false, out = [], from = 0) {
  out.length = 0;
  let bed = false, crust = false;
  for (let i = from; i < events.length; i++) {
    const e = events[i];
    if (e.e === 'out') { out.push(e.cause === 'dark' ? CUE.dark : CUE.crash); continue; }
    if (e.e === 'made') { if (!bed) out.push(CUE.bottom); continue; } // sounds#10
    if (late) continue;
    if (e.e === 'bounce') { out.push(CUE.bounce); if (e.red) out.push(CUE.crack); }
    else if (e.e === 'shatter') out.push(CUE.shatter);
    else if (e.e === 'od') { out.push(CUE.odCharge); out.push(CUE.odRelease); }
    else if (e.e === 'crumble') out.push(e.floor & 1 ? CUE.crumble2 : CUE.crumble);   // (floor after floor they alternate)
    else if (e.e === 'crack') out.push(e.n > 1 ? CUE.crackle2 : CUE.crackle);
    else if (e.e === 'fall' && e.floor === BREAK_AT.magma && !crust) { crust = true; out.push(CUE.magma); if (!e.od) out.push(CUE.whoosh); }   // (MAGMA B: the crust's crack takes the arrival's place)
    else if (e.e === 'fall' && e.od) continue;   // (THE SLAM's floors: the release carries them)
    else if (e.e === 'fall') { out.push(CUE.whoosh); if (e.clean > 0) out.push(CUE_NOTE[e.clean > SCALE_STEPS.length ? SCALE_STEPS.length - 1 : e.clean - 1]); }
    else if (e.e === 'blaze') out.push(CUE.blaze);
    else if (e.e === 'area') {
      if (e.floor === BREAK_AT.skylight) out.push(CUE.skylight); else if (e.floor === BREAK_AT.splash) out.push(CUE.splash);
      else if (e.floor === BREAK_AT.seabed) { out.push(CUE.seabed); bed = true; } else out.push(CUE.area);
    }
  }
  return out;
}

// PRIORITY on a POOL of voice … sounds.js#12
export function admitSlot(slots, pri, max = VOICES) {
  let n = 0, lo = -1;
  for (let i = 0; i < slots.length; i++) {
    const v = slots[i];
    if (!v.on) continue;
    n++;
    if (lo < 0 || v.pri < slots[lo].pri || (v.pri === slots[lo].pri && v.at < slots[lo].at)) lo = i;
  }
  if (n < max) return -1;
  return slots[lo].pri < pri ? lo : -2;
}
