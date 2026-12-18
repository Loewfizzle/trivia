// HIGH RISE — THE SOUNDS' TABLE (S2 — docs/highrise.md "THE SOUNDS"; the files: audio/highrise/ + CREDITS.md — all CC0). PURE, no imports
// (the unit tests read it; sfx.js plays it): every sound, its words in the SOUNDS list, its TAKE (its file + the rate it plays at), its
// gain into the limiter, its PRIORITY. THE PICKS ARE FINAL (S3 — the owner, Nov 19: ALL A): drop as recorded · the chime starting an
// octave down · the slice = the glassy snap; S2's B takes (the slice's backup file, the two in-code variants) left the game.
// THE TRIGGERS (cuesOf — the engine's events → the sounds): drop (every landing, a slight pitch vary) · perfect (THE CHIME) · slice (a
// cut) · falling-piece ≈ 0.1 s after a slice · grow-back · streak (every 10 perfects in a row) · out · band-arrival · [pass = the
// match's, S4 — in the audition only].
// GROW-BACK IS FINAL (S4A FIX 2 — the owner's pick, Nov 19): take 1 of S4A FIX's five, "Heal Restore" by Qvantor (Freesound 878621,
// CC0) = audio/highrise/grow-back.mp3. The other four takes, their credits, this phone's pick + the SOUNDS sheet's chooser are gone.
/** S4A FIX's pick key — no longer read; the page clears it once (sfx.js) */
export const OLD_GROW_KEY = 'hi:play:snd:grow-back';
/** a sound: its take = `file` (audio/highrise/<file>.mp3) played at `rate` */
const snd = (id, label, gain, pri, play, rate = 1, more = null) => Object.freeze({ id, label, file: id, rate, gain, pri, play, ...more });
export const SOUNDS = Object.freeze([
  snd('drop', 'DROP', 1.5, 1, true),
  snd('perfect', 'PERFECT — THE CHIME', 0.7, 3, true, 0.5, { chime: true }),   // (its first note = the crystal bell an octave down)
  snd('slice', 'SLICE', 1.18, 2, true),
  snd('falling-piece', 'FALLING PIECE', 0.32, 1, true),
  snd('grow-back', 'GROW-BACK', 0.5, 2, true),   // (S4A FIX 2: the owner's pick — "Heal Restore", one take)
  snd('streak', 'STREAK (EVERY 10)', 0.78, 3, true),
  snd('out', 'OUT', 2.1, 4, true),
  snd('band-arrival', 'BAND ARRIVAL', 0.53, 3, true),
  snd('pass', 'PASS (THE MATCH)', 0.65, 3, false),
]);
export const SOUND_IDS = Object.freeze(SOUNDS.map(s => s.id));
/** FUN PASS A (the owner's A picks — Downloads\grok\highrise, CC0: audio/highrise/CREDITS.md) — LAZY: never in a run's default fetch (SOUND_FILES —
 *  the cartridge's preload + START's wait): a twisted run fetches its own at its adopt (sfx.js#fetchFun), THE COMEBACK's flare after a run's first landing.
 *  comeback-flare = a COMEBACK grow-back (in place of grow-back's) · gold-slab = a gold slab ENTERS (soft) · gold-perfect = a gold slab landed PERFECT (in
 *  place of the chime — the best sound in the game) · twist-stinger = the start message (DAILY TWIST / TWIST MODE) */
export const FUN_SOUNDS = Object.freeze([
  snd('comeback-flare', 'COMEBACK', 0.62, 3, true),
  snd('gold-slab', 'GOLD SLAB (ENTERS)', 0.3, 2, true),
  snd('gold-perfect', 'GOLD PERFECT', 0.9, 4, true),
  snd('twist-stinger', 'TWIST (THE START MESSAGE)', 0.6, 4, true),
]);
export const FUN_FILES = Object.freeze(FUN_SOUNDS.map(s => s.file));
/** the files a run on `twist` fetches at its adopt ('' = a plain run: none — THE COMEBACK's flare comes after its first landing) */
export const funFiles = twist => (twist === 'gold' ? ['twist-stinger', 'gold-slab', 'gold-perfect', 'comeback-flare'] : twist ? ['twist-stinger', 'comeback-flare'] : []);
/** every file the table names (the fetch list + the test that each exists) */
export const SOUND_FILES = Object.freeze([...new Set(SOUNDS.map(s => s.file))]);
export const VOICES = 8;
/** a drop: pitch ± 4 %, gain ± 1.5 dB — never the same twice */
export const DROP_VARY = Object.freeze({ rate: 0.04, db: 1.5 });
/** the falling piece sounds this long after its slice (s) */
export const FALL_DELAY_S = 0.1;
/** a streak's sparkle: every this many perfects in a row */
export const STREAK_EVERY = 10;

/**
 * THE PERFECT CHIME climbs a bright MAJOR-PENTATONIC scale — one step a perfect in a row, HOLDING at the top after 8: the semitones over
 * the take's own first note (1 · 2 · 3 · 5 · 6 · 8 · 9 · 10 of the scale: do re mi so la do′ re′ mi′).
 */
export const CHIME_STEPS = Object.freeze([0, 2, 4, 7, 9, 12, 14, 16]);
/** the chime's pitch (a playback rate over the take's own) for a streak of `n` perfects in a row (1 = the first) */
export function chimeRate(n) {
  const i = n < 1 ? 0 : n > CHIME_STEPS.length ? CHIME_STEPS.length - 1 : Math.floor(n) - 1;
  return Math.pow(2, CHIME_STEPS[i] / 12);
}

/** PRIORITY: a full house (8 voices) drops the new sound unless it outranks the lowest-ranked one sounding (the oldest of those goes) */
export function admit(voices, pri, max = VOICES) {
  if (voices.length < max) return { ok: true, drop: -1 };
  let lo = 0;
  for (let i = 1; i < voices.length; i++) if (voices[i].pri < voices[lo].pri || (voices[i].pri === voices[lo].pri && voices[i].at < voices[lo].at)) lo = i;
  return voices[lo].pri < pri ? { ok: true, drop: lo } : { ok: false, drop: -1 };
}

/**
 * THE TRIGGERS (PURE): one frame's engine EVENTS (engine.js#stepTo / tap — in order) → the cues to play:
 *   [{ id, rate?, vary?, delay? (s) }]. `late` = a batch that came after the tab was hidden (the fuse ended the run unseen): only its
 *   OUT sounds — never a burst of every drop that "happened" while nobody watched.
 * A band's arrival is the VIEW's (it knows the band a floor stands in): see bandCue.
 */
export function cuesOf(events, late = false, out = [], from = 0, skip = 0) {
  // (S4A FIX — ZERO GARBAGE: every cue is one of a few CONSTANT records, and the stage hands in its own list + where this batch
  //  starts in its events — a landing's sounds are asked without one object made)
  out.length = 0;
  for (let i = from; i < events.length; i++) {
    const e = events[i];
    if (e.e === 'out') out.push(CUE.out);
    if (late) continue;
    if (e.e === 'land') out.push(CUE.drop);
    else if (e.e === 'perfect') {
      const st = e.streak - skip;   // (`skip` — S4B: the perfects a `?floor=N` start played at once count toward nothing)
      // (FUN PASS A — GOLD FLOORS: a gold slab landed perfect = gold-perfect in place of the chime)
      out.push(e.gold ? CUE.goldPerfect : CUE_CHIME[st < 1 ? 0 : st > CHIME_STEPS.length ? CHIME_STEPS.length - 1 : Math.floor(st) - 1]);
      if (st > 0 && st % STREAK_EVERY === 0) out.push(CUE.streak);
    } else if (e.e === 'cut') { out.push(CUE.slice); out.push(CUE.fall); }
    // (FUN PASS A — a COMEBACK grow-back: the flare in place of grow-back's · a gold one: gold-perfect said it already)
    else if (e.e === 'grow') { if (e.cb) out.push(CUE.comeback); else if (!e.gold) out.push(CUE.grow); }
    else if (e.e === 'spawn' && e.gold) out.push(CUE.goldSlab);
  }
  return out;
}
const CUE = Object.freeze({ out: Object.freeze({ id: 'out' }), drop: Object.freeze({ id: 'drop', vary: true }), streak: Object.freeze({ id: 'streak' }), slice: Object.freeze({ id: 'slice' }),
  fall: Object.freeze({ id: 'falling-piece', delay: FALL_DELAY_S }), grow: Object.freeze({ id: 'grow-back' }),
  comeback: Object.freeze({ id: 'comeback-flare' }), goldSlab: Object.freeze({ id: 'gold-slab' }), goldPerfect: Object.freeze({ id: 'gold-perfect' }) });
/** the chime's eight cues (one a step of the scale: chimeRate(1) … chimeRate(8)) */
const CUE_CHIME = Object.freeze(CHIME_STEPS.map((_, i) => Object.freeze({ id: 'perfect', rate: chimeRate(i + 1) })));

/**
 * PRIORITY on a POOL of voice slots (sfx.js keeps its voices — nothing is made when a sound starts): the SAME rule as admit() over the
 * slots that are sounding (`on`) → −1 = a voice is free · −2 = a full house and the new sound is outranked (dropped) · else the slot
 * it takes over (the lowest-ranked, the oldest of those)
 */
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
