// BOT BLITZ — WHAT PLAYS WHEN (docs/botblitz.md "THE SOUND"): the player the hooks of cues.js talk to. It hears cues, it never sees the run; it asks sfx.js for sounds
// by name (or the tests' own list). PURE but for that: no DOM, no Web Audio, two clocks handed in.
import { CUES } from './cues.js';
import { noteOf, rateOf, gunEvery, lin, DING_GAP, BLUE_NOTES, SAY_S, LATE_SAY, LATE_AWAY } from './mix.js';
import { ADD, SUB, UFO, BRUTE, ROGUES, ROCK, STEEL, POD, MINIGUN, SHIELD, ROCKETS, MEGA } from './tuning.js';

/** a run's first sound may come this late (ms): an iPhone lets a page sound only once the first touch LIFTS */
export const LATE_MS = 1500;
/** his cannon's beat (s) */
export const CANNON_S = 0.44;
/** the lock's tone, a touch faster than its file: its beeps end on the bang, UF.fall ticks later (P4G: 1.0 s, 0.9 before) */
export const LOCK_RATE = 1.03;
/** THE BOSS's charge, as long as its file (s) */
export const CHARGE_S = 1.479;
/** createSound({ play, loop, hold, quiet, live, now }, wall) → the player for cues.js#setPlayer. `now` = the audio clock (s), `wall` = the page's (ms) */
export function createSound(out, wall = () => performance.now()) {
  const D = { row: -1, k: [0, 0], red: [false, false], at: -9, face: -9, flip: -9 };   // THE DING: the pair it is on, the dings so far a side …
  let seen = 0, gunAt = 0, late = 0, step = 0, over = 0, good = 0, said = 0;
  const p = out.play;
  /** the audio clock; a phone that builds its audio anew starts it at 0 again, and so does everything timed on it */
  function now() { const t = out.now(); if (t < seen) { D.at = D.face = D.flip = -9; gunAt = over = said = 0; } seen = t; return t; }
  /** THE ANNOUNCER: one word at a time (P3E) */
  function speak(n, at = 0, late = LATE_SAY) { const t = now(), a = Math.max(at, said - t); if (a - at > late) return; if (p(n, { at: a })) said = t + a + SAY_S[n]; }
  function start() { p('run-start'); speak('say-botblitz', 0.12); }
  function still() { out.loop('gun-minigun', 0); out.loop('rock-roll', 0); out.loop('saucer-beam', 0); out.loop('laser-hum', 0); out.loop('alone-heart', 0); out.loop('avalanche-rumble', 0); }
  function reset() { D.row = -1; D.at = D.face = D.flip = -9; gunAt = over = said = 0; late = 0; }

  function ding({ i, side, n, face }) {
    const t = now(), red = n < 0;
    if (i !== D.row) { D.row = i; D.k[0] = D.k[1] = 0; D.red[0] = D.red[1] = red; }      // (a new pair: from the bottom again)
    if (red !== D.red[side]) { D.red[side] = red; D.k[side] = 0; }
    if (face) D.face = t; else if (t - D.face < 0.25) return;                               // (the side it faces sings; the other one only while that one is still)
    if (n === 0 || t - D.at < DING_GAP || t - D.flip < 0.1) return;                         // (0 is white + does nothing)
    if (p('gate-ding', { rate: rateOf(noteOf(D.k[side], red)), gain: lin(face ? 0 : -5) })) { D.at = t; D.k[side]++; }
  }
  /** ONE gun for the whole army, on its own steady clock */
  function gun({ gun: g, hits, mega, wp }) {
    if (!hits) { out.loop('gun-minigun', 0); return; }                                        // (a stop: nobody fires)
    // (his cannon: ONE heavy pulse after another, never the army's rattle)
    if (mega) { out.loop('gun-minigun', 0); if (wp) return; const t = now(); if (gunAt - t > 0.02) return; p('mega-cannon', { at: Math.max(0, gunAt - t) }); gunAt = Math.max(gunAt, t) + CANNON_S; return; }
    out.loop('gun-minigun', g === MINIGUN ? 1 : 0);
    const t = now(); if (g === MINIGUN) { gunAt = t + 0.1; return; }
    if (gunAt - t > 0.02) return;
    const every = gunEvery(g, hits); p(g ? 'gun-rifle' : 'gun-pistol', { at: Math.max(0, gunAt - t) }); gunAt = Math.max(gunAt, t) + every;
  }
  const join = (n, at = 0, k = 1) => { if (n > 0) p('bots-join', { at, gain: k * Math.min(1.25, 0.75 + Math.log10(n) / 5), rate: 1.06 - Math.min(0.16, Math.log10(n) / 20) }); };

  const ON = {
    [CUES.START]() { out.quiet(); reset(); if (out.live()) start(); else late = wall() + LATE_MS; },
    [CUES.STILL]: still,
    [CUES.OUT]() { late = 0; still(); over = now() + 1.6; p('run-over'); },
    // (a new best, and there was one to beat: the announcer once the run's own end has sounded)
    [CUES.RECORD]() { const at = Math.max(0, over - now()); speak('say-record', at); p('new-best', { at: at + 0.05 }); },
    [CUES.COUNT]: ding,
    [CUES.FLIP](e) { if (e.n > 0) { D.flip = now(); p('gate-flip', { gain: e.face === false ? 0.7 : 1 }); } },
    [CUES.PLUS](e) { if (e.to > e.from) through(e); }, [CUES.TIMES](e) { if (e.to > e.from) through(e); },
    // (the better of two reds is the RIGHT answer: it sounds like one, a tone lower than a win — P3B, the owner)
    [CUES.MINUS](e) { if (e.best) right(); else if (e.to < e.from) p('gate-bad'); }, [CUES.DIVIDE](e) { if (e.best) right(); else p('gate-bad'); },
    [CUES.GUN]() { p('gun-up'); },
    [CUES.SPENT](e) { if (!e.s) { out.loop('gun-minigun', 0); p('gun-down'); } else if (e.s === SHIELD) p('shield-down'); },
    [CUES.FIRE]: gun,
    [CUES.METAL]() { p('gate-metal'); },
    [CUES.LOST]() { p('bot-lost'); },
    [CUES.ROLL](e) { out.loop('rock-roll', e.near); },
    [CUES.CHIP](e) { if (e.half) p('rock-crack'); },
    [CUES.CRASH](e) { p('rock-hit'); if (e.kind === STEEL) clang(0.62, 1.7); },
    // THE UFO: the lock is a warning + stands clear over the rest (its beeps run up to the bang) · the missile leaves · it lands: the rockets' boom, bigger
    // (THE GIANT, P4L: only what is there already: the tripod's warning + steps + stomp + death, the shield's ring for the freeze)
    [CUES.GIANT]() { p('tripod-warn', { rate: 0.8, gain: 1.3 }); }, [CUES.GWARN](e) { p(e.q % 2 ? 'tripod-step-1' : 'tripod-step-2', { gain: 1.3 }); }, [CUES.STOMP](e) { p('tripod-stomp', { gain: 1.25 }); if (e.n) p('rock-hit', { gain: 1.2 }); }, [CUES.PLATE]() { p('pod-open', { rate: 1.2 }); },
    [CUES.FREEZE]() { p('shield-up', { rate: 1.15, gain: 1.3 }); }, [CUES.PIECE](e) { if (e.n < 4) { p('rock-boom', { rate: 0.8, gain: 1.4 }); p('rock-crack', { rate: 0.8, gain: 1.6 }); } }, [CUES.GFALL]() { p('tripod-warn', { rate: 0.7 }); p('tripod-stomp', { at: 0.6, rate: 0.7, gain: 1.6 }); }, [CUES.GDOWN](e) { p('tripod-death', { gain: 1.4 }); p('rock-boom', { rate: 0.7, gain: 1.5 }); join(e.n, 0.5, 0.8); }, [CUES.GOFF](e) { p('tripod-step-1'); p('tripod-step-2', { at: 0.4 }); if (e.n) join(e.n, 0.1, 0.8); },
    [CUES.FLOOD]() { p('rogue-charge'); }, [CUES.MELT]() { p('rogue-clash', { gain: 0.35 }); }, [CUES.DRY](e) { p('rogue-clash'); join(e.n, 0.1, 0.8); },
    [CUES.LOCK]() { p('missile-lock', { rate: LOCK_RATE }); p('missile-fire', { at: 0.05 }); },
    [CUES.BLAST](e) { p('rocket-boom', { rate: 0.84, gain: e.n || e.him ? 2 : 1.5 }); },
    [CUES.SWOOP]() { p('missile-fire', { rate: 0.62, gain: 0.55 }); },
    // THE BRUTE: his steps · he roars (a warning) · what breaks off him · he runs them over · he crashes into the rail — never the steel clang: that one says "can't be shot"
    [CUES.STEP](e) { p(step++ % 2 ? 'tripod-step-2' : 'tripod-step-1', { gain: e.k || 1 }); },
    [CUES.ROAR]() { p('tripod-warn'); }, [CUES.RUN]() { p('mega-stomp', { gain: 1.3 }); }, [CUES.PART]() { p('rock-crack', { rate: 0.85, gain: 1.8 }); },
    [CUES.TRAMPLE]() { p('tripod-stomp'); }, [CUES.SLAM]() { p('rock-hit'); p('mega-stomp', { rate: 0.8, gain: 1.8 }); },
    [CUES.BEAM](e) { if (out.loop('saucer-beam', e.on) && out.hold) out.hold('saucer-beam'); },   // (it swells from the moment he comes down: the warning)
    [CUES.CHARGE]() { p('rogue-charge'); },
    [CUES.HIT](e) { p(e.kind === ROGUES ? 'rogue-clash' : 'blob-splat'); },
    [CUES.SHIELDED](e) { if (e.kind === STEEL) clang(0.7, 1.5); p(e.kind === ROCK || e.kind === STEEL ? 'rock-boom' : e.kind === ROGUES ? 'rogue-clash' : 'blob-splat'); },
    [CUES.DOWN](e) {
      p(e.kind === ROCK ? (e.gold ? 'rock-gold' : 'rock-boom') : e.kind === UFO ? 'saucer-crash' : e.kind === BRUTE ? 'tripod-death' : e.kind === POD ? 'pod-open' : e.kind === ROGUES ? 'rogue-clash' : 'blob-splat');
      join(e.n, e.kind === UFO || e.kind === BRUTE ? 0.45 : 0.25);
    },
    [CUES.STRAY](e) { join(e.n); chirp(0.2); },
    [CUES.SPECIAL](e) { if (e.s === MEGA) p('mega-join'); else if (e.s === SHIELD) p('shield-up'); else if (e.s !== ROCKETS) p('pod-open', { rate: 1.3, gain: 0.7 }); },
    [CUES.MEGA]() { speak('say-megabot'); },
    // AVALANCHE + RAMPAGE (P3E): the word, the roar under it · each right pick one note higher, the seventh is the button's own sound (P4F: instead of its note) · THE PRESS ends whatever he says with a quick fade: RAMPAGE! always wins · its shots are the minigun's, they run out like his
    [CUES.AVALANCHE]() { speak('say-avalanche'); }, [CUES.RUMBLE](e) { out.loop('avalanche-rumble', e.on); },
    [CUES.PICK](e) { p('gate-ding', { rate: rateOf(BLUE_NOTES[Math.min(BLUE_NOTES.length, e.k) - 1]), at: 0.13, gain: lin(3), gap: false }); }, [CUES.READY]() { p('rampage-ready', { at: 0.08 }); }, [CUES.RAMPAGE]() { if (out.cut) out.cut('say'); said = now(); speak('say-rampage'); p('gun-up'); }, [CUES.CALM]() { out.loop('gun-minigun', 0); p('gun-down'); },
    [CUES.CLANG]() { p('gate-metal', { rate: 0.92, gain: 1.5 }); },
    // THE BOSS (P3F): a second of silence, then he rises, his claws snap open: the word · every laser is called (its charge runs up to the bang) · …
    [CUES.BOSS]() { out.quiet(); still(); p('boss-enter', { at: 1 }); speak('say-boss', 1.77); },
    [CUES.WARN](e) { const s = e.n / 60, rate = Math.min(1.35, Math.max(0.85, CHARGE_S / s)); p('boss-charge', { rate, at: Math.max(0, s - CHARGE_S / rate) }); }, [CUES.BURN](e) { p('boss-laser', e.mega ? {} : { end: 0.9 }); },
    [CUES.SCORCH]() { p('laser-slice'); }, [CUES.WARD]() { p('gate-metal', { rate: 1.35, gain: 1.8 }); }, [CUES.BHIT]() { p('boss-hit'); }, [CUES.CLAW]() { p('boss-claw-break'); },
    [CUES.OPEN]() { p('pod-open', { rate: 0.75 }); }, [CUES.SHUT]() { p('gate-metal', { rate: 0.7, gain: 1.5 }); },
    // (he is beaten: blasts, half a second of nothing, then the big one · he flies off · OVERTIME)
    [CUES.FELL]() { still(); for (const [at, rate] of [[0, 1], [0.4, 0.9], [0.8, 0.8]]) p('rocket-boom', { at, rate, gain: 1.5 }); p('boss-boom', { at: 1.5 }); }, [CUES.AWAY]() { p('missile-fire', { rate: 0.6 }); }, [CUES.CHANCE]() { speak('say-getaway', 0, LATE_AWAY); }, [CUES.OVERTIME]() { speak('say-overtime'); },
    // HIS FISTS on the road · HIS MISSILES: off his back, then the blasts running up the road
    [CUES.WAVE](e) { if (e.wp === 1) { p('mega-stomp', { rate: 0.62, gain: 2.8 }); p('rock-hit', { rate: 0.7, gain: 1.1 }); } else { p('rocket-launch', { gain: 1.2 }); for (const at of [0.06, 0.26, 0.46]) p('rocket-boom', { at, rate: 1 - at * 0.3, gain: 1.15 }); } },
    [CUES.UNMEGA]() { p('mega-burst'); },
    [CUES.TREAD]() { p('mega-stomp'); },
    // (MEGA BOT: gray steel, that nothing could touch, goes under him — the clang turned into a crash; what it rains joins)
    [CUES.CRUSH](e) {
      if (e.kind === STEEL) { clang(0.5, 2); p('rock-boom', { rate: 0.82, gain: 1.45 }); p('mega-stomp', { rate: 0.8, gain: 1.6 }); } else p(e.kind === ROCK ? 'rock-boom' : e.kind === ROGUES ? 'rogue-clash' : 'blob-splat', e.whole ? { gain: 1.25 } : undefined);
      if (e.rain) join(e.rain, 0.12);
    },
    // THE STOP: the ship comes in · the number lands in the score · a ride: the warp, as the light has them all
    [CUES.DOCK](e) { p('ship-arrive'); if (e.ride) p('zone-warp', { at: 0.95 }); }, [CUES.BANK]() { p('ship-bank'); },
    [CUES.HUM](e) { out.loop('laser-hum', e.near); },                                        // (it swells as the gate nears, and stops as its beams go out)
    // THE LEADER: the crack is a warning (all else gives way to it) · the plates snap back · his heart, for as long as he is cracked
    [CUES.CRACK]() { p('armor-crack'); }, [CUES.REPAIR]() { p('armor-fix'); }, [CUES.HEART](e) { out.loop('alone-heart', e.on); }, [CUES.SAFE]() { p('gate-good', { gain: 0.55 }); }, [CUES.KNOCK]() { p('gate-metal', { rate: 1.12, gain: 0.55 }); },
    // (THE ARMY SAVES HIM, P4B: the blow on the wall of bots — then half of them go, and the rest close round him)
    [CUES.SAVE]() { p('rock-hit', { gain: 2, rate: 0.72 }); p('gate-flip', { at: 0.5, gain: 1.3 }); for (const at of [0.1, 0.26, 0.42]) p('bot-lost', { at, gain: 1.6, gap: false }); },
    [CUES.SLICE]() { p('laser-slice'); },
    [CUES.VOLLEY](e) { if (e.ids && e.ids.length) p('rocket-launch'); },
    [CUES.BOOM]() { p('rocket-boom'); },
    [CUES.ZAP]() { p('lightning'); },
  };
  const right = () => p('gate-good', { rate: 0.89 }), clang = (rate, gain) => p('gate-metal', { rate, gain });
  function through(e) { p('gate-good'); join(e.to - e.from, 0.1, 0.9); if (++good % 3 === 0) chirp(0.45); }
  function chirp(at) { p('bot-chirp', { at }); }                                             // (now and then: mix.js keeps two of them 9 s apart)
  return {
    /** what the hooks call (cues.js#setPlayer) */
    cue(name, e) {
      if (late && name !== CUES.START && name !== CUES.OUT) { if (wall() > late) late = 0; else if (out.live()) { late = 0; start(); } }
      const f = ON[name]; if (f) f(e || {});
    },
    /** the lab has no music (the owner): the site's own plays once the game joins it */
    music() {},
    hears: name => !!ON[name],
  };
}
