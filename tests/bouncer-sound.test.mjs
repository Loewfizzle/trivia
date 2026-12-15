// THE BOUNCER — THE SOUND (THE PACKAGE, PART 1 — docs/bouncer.md "THE SOUND"): the cues are PURE (sound.js) and the player takes an
// engine handed to it (sfx.js) — so everything here runs without a sound card:
//   THE EVENT LOG   every event of a run plays its sound EXACTLY ONCE, at its own tick; nothing plays at the wrong time; the tick only
//                   in the last 10 s, only while the clock runs; time-up once, only when the clock (or the ceiling) ended it.
//   THE PLAYER      unlocked → a source a cue; LOCKED or MUTED → nothing is made, nothing loops (NOTHING RUNS); the music's door opens
//                   a streak level and is knocked shut by a strike — by smooth ramps, and only when a target changed.
//   THE FILES       every sound is on disk as AAC .m4a, the generated table is THE files' (its rev = their hash), the levels are in
//                   their lines (one-shots' peaks −1 … −3 dBFS · the loops on round 3's LUFS list · what must be heard is heard on a phone).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRun, resetRun, tick, multOf, PH_WAIT, PH_OVER, PH_RULE, EV_RIGHT, EV_WRONG, EV_BEAT, EV_RULE, EV_OVER, END_CLOCK, END_CEILING, END_STRIKES } from '../js/games/bouncer/engine.js';
import { createBot, resetBot, botInput } from '../js/games/bouncer/bot.js';
import { IN_LET, IN_AWAY, IN_NONE, TICK_HZ } from '../js/games/bouncer/tuning.js';
import { WHY_VIP, verdict } from '../js/games/bouncer/night.js';
import { SHOTS, LOOPS, CORE, UNWIRED, MIX, MUSIC_LEVELS, GLIDE, DELAY, TICK_FROM_S, AMB, M_OFF, M_CARD, M_RUN, M_END, L_RAIN, L_CROWD, L_CLUB, L_HUM, L_MUSIC,
  S_RIGHT, S_WRONG, S_STRIKE, S_STREAK1, S_STREAK2, S_STREAK3, S_UNCLIP, S_REHOOK, S_THUMP, S_BUZZ, S_TICK, S_STING, S_TIMEUP, S_CAR, S_THUNDER1, S_THUNDER2, S_CHEER, S_STEPS,
  createCues, resetCues, cueTick, createAmbience, resetAmbience, ambienceTick, musicTarget, bedTarget } from '../js/games/bouncer/sound.js';
import { SOUND_DATA, SOUND_REV, SOUND_KB, SOUND_CORE, DOOR_DATA } from '../js/games/bouncer/sound-data.js';
import { createSound, urlOf, LOOP_RATE } from '../js/games/bouncer/sfx.js';
import { BOUNCER_CREDITS } from '../js/games/bouncer/credits.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
// (whole-line comments go FIRST: one of them says "audio/*.m4a" — a block comment's opener to a stripper that looks for blocks first)
const code = f => read(f).replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/([;{},)\]])\s*\/\/ .*$/gm, '$1');
const fileOf = id => new URL(id === 'music' ? '../audio/bouncer/space-city.m4a' : `../assets/bouncer/audio/${id}.m4a`, import.meta.url);

test('THE SOUND IS A VIEW\'S: sound.js is pure (no audio, no DOM, no clock) and the engine, the night, the bots never import it', () => {
  const s = code('js/games/bouncer/sound.js');
  assert.doesNotMatch(s, /AudioContext|document\.|window\.|performance\.|Date\.now|Math\.random|setTimeout|fetch\(/, 'sound.js: the table + the cues only');
  for (const f of ['engine.js', 'night.js', 'tuning.js', 'bot.js']) assert.doesNotMatch(read(`js/games/bouncer/${f}`), /from '\.\/(sound|sfx|sound-data)\.js'/, `${f} never hears a sound`);
  assert.equal(SHOTS.length, 18); assert.equal(MIX.shot.length, SHOTS.length, 'a level a one-shot');
  assert.deepEqual([SHOTS[S_RIGHT], SHOTS[S_WRONG], SHOTS[S_STRIKE], SHOTS[S_STREAK1], SHOTS[S_STREAK2], SHOTS[S_STREAK3], SHOTS[S_UNCLIP], SHOTS[S_REHOOK], SHOTS[S_THUMP], SHOTS[S_BUZZ], SHOTS[S_TICK], SHOTS[S_STING], SHOTS[S_TIMEUP], SHOTS[S_CAR], SHOTS[S_THUNDER1], SHOTS[S_THUNDER2], SHOTS[S_CHEER], SHOTS[S_STEPS]],
    ['right', 'wrong', 'strike', 'streak-1', 'streak-2', 'streak-3', 'unclip', 'rehook', 'thump', 'buzz-on', 'tick', 'sting', 'time-up', 'car', 'thunder-1', 'thunder-2', 'cheer', 'steps']);
  assert.deepEqual([LOOPS[L_RAIN], LOOPS[L_CROWD], LOOPS[L_CLUB], LOOPS[L_HUM], LOOPS[L_MUSIC]], ['rain', 'crowd', 'club', 'hum', 'music']);
  assert.deepEqual([...CORE], [...SOUND_CORE]); assert.ok(CORE.every(id => SHOTS.includes(id)) && CORE.length === 13, 'the calls\' thirteen sounds are loaded up front');
  assert.ok(MIX.shot.every(g => g > 0 && g <= 1), 'a one-shot is never pushed over its file (the peak stays under full scale)');
});

/** a run by a bot, every tick heard: → what was asked, tick by tick, against an oracle that reads the engine's events itself */
function hear(seed, skill, conf) {
  const R = createRun(), Q = createCues(), B = createBot(skill, seed);
  resetRun(R, seed, conf); resetBot(B, seed); resetCues(Q);
  const want = new Int32Array(SHOTS.length), log = [];
  let clk = R.clk, mult = 1, ticks = 0, lastTickAt = -1e9;
  while (R.ph !== PH_OVER && ticks++ < 120000) {
    const inp = botInput(B, R), phBefore = R.ph;
    tick(R, inp);
    const n = cueTick(Q, R), got = Array.from(Q.id.subarray(0, n)), dly = Array.from(Q.dly.subarray(0, n)), ev = R.ev, exp = [];
    // ---- the oracle (the engine's own events, read again here)
    if (ev & EV_RIGHT) {
      exp.push(S_RIGHT);
      const m = multOf(R.T, R.streak);
      if (m > mult) exp.push([0, 0, S_STREAK1, S_STREAK2, S_STREAK3][m]);
      mult = m;
      if (R.evSide === IN_LET) { exp.push(S_UNCLIP, S_THUMP, S_REHOOK); if (R.evWhy === WHY_VIP) exp.push(S_CHEER); }
    }
    if (ev & EV_WRONG) { exp.push(S_WRONG, S_STRIKE); mult = 1; }
    if (ev & EV_BEAT) exp.push(S_STING);
    if (ev & EV_RULE) exp.push(S_BUZZ);
    const ran = phBefore === PH_WAIT && inp === IN_NONE && R.clk === clk - 1;
    if (ran && R.ph === PH_WAIT && R.clk > 0 && R.clk <= 600 && R.clk % 60 === 0) exp.push(S_TICK);
    if (ev & EV_OVER && (R.cause === END_CLOCK || R.cause === END_CEILING)) exp.push(S_TIMEUP);
    assert.deepEqual(got, exp, `seed ${seed} ${skill}: tick ${R.t} (events ${ev}) asks exactly its sounds`);
    for (let k = 0; k < n; k++) {
      want[got[k]]++;
      const d = got[k] === S_THUMP ? DELAY.thump * 1000 : got[k] === S_REHOOK ? DELAY.rehook * 1000 : got[k] === S_CHEER ? DELAY.cheer * 1000 : 0;
      assert.equal(dly[k], Math.round(d), `${SHOTS[got[k]]} lands ${d} ms after its call`);
      if (got[k] === S_TICK) { assert.ok(R.t - lastTickAt >= 59, 'two ticks are never closer than a second of the clock'); assert.ok(R.clk <= TICK_FROM_S * TICK_HZ && phBefore === PH_WAIT, 'the tick: only in the last 10 s, only at the rope'); lastTickAt = R.t; }
    }
    // the state the beds follow
    assert.equal(Q.level, multOf(R.T, R.streak) - 1, 'the door\'s level IS the streak\'s multiplier');
    assert.equal(Q.strike, ev & EV_WRONG ? 1 : 0, 'a strike knocks the door shut (the fast glide) in its own tick only');
    assert.equal(Q.duck, R.ph === PH_RULE ? 1 : 0, 'the music ducks under a rule\'s beat');
    assert.equal(Q.over, R.ph === PH_OVER ? 1 : 0);
    clk = R.clk; log.push(n);
  }
  assert.equal(R.ph, PH_OVER, 'the run ended');
  assert.deepEqual(Array.from(Q.count), Array.from(want), 'the ledger = what was asked');
  return { R, Q, want };
}

test('THE EVENT LOG: every event of a run plays its sound EXACTLY ONCE at its own tick — the calls, the rope, the streak stings, the rule\'s beat, the tick (the last 10 s only), time-up — and nothing plays at any other time (120 runs: 5 bots × 4 families × house rules)', () => {
  const sum = new Int32Array(SHOTS.length);
  let runs = 0, clockEnds = 0, strikeEnds = 0;
  for (let k = 0; k < 120; k++) {
    const skill = ['rookie', 'casual', 'decent', 'sharp', 'rookie'][k % 5], seed = 9000 + k * 37;
    const { R, Q, want } = hear(seed, skill, { family: k % 4, house: k % 3 === 0 ? -1 : (k % 8) });
    runs++; for (let i = 0; i < sum.length; i++) sum[i] += want[i];
    // what a whole run must add up to
    assert.equal(Q.count[S_RIGHT], R.rights, 'a chime a right call'); assert.equal(Q.count[S_WRONG], R.wrongs, 'a buzzer a wrong call'); assert.equal(Q.count[S_STRIKE], R.strikes, 'a thud a strike');
    assert.equal(Q.count[S_UNCLIP], Q.count[S_REHOOK]); assert.equal(Q.count[S_UNCLIP], Q.count[S_THUMP], 'the rope unclips, the door thumps, the rope hooks back: together');
    assert.ok(Q.count[S_STING] >= 1 && Q.count[S_STING] - Q.count[S_BUZZ] >= 0 && Q.count[S_STING] - Q.count[S_BUZZ] <= 1, 'a sting a beat (the first rule\'s too); the sign lights after it');
    assert.equal(Q.count[S_TIMEUP], R.cause === END_STRIKES ? 0 : 1, 'time-up once — and only when the clock (or the ceiling) ended the night');
    assert.equal(Q.count[S_STEPS], 0, 'the footsteps are PART 2\'s: never asked');
    assert.equal(Q.count[S_CAR] + Q.count[S_THUNDER1] + Q.count[S_THUNDER2], 0, 'the street\'s own sounds are never a tick\'s');
    if (R.cause === END_CLOCK) clockEnds++; else if (R.cause === END_STRIKES) strikeEnds++;
  }
  assert.ok(sum[S_RIGHT] > 3000 && sum[S_WRONG] > 200 && sum[S_STREAK1] > 100 && sum[S_STREAK2] > 40 && sum[S_STREAK3] > 15 && sum[S_STING] > 300 && sum[S_TICK] > 50 && sum[S_CHEER] > 5, `every sound was met (${Array.from(sum).join(' ')})`);
  assert.ok(clockEnds >= 5 && strikeEnds >= 60, `both ends were met (${clockEnds} on the clock, ${strikeEnds} on strikes of ${runs})`);
});

test('THE TICK: once a second in the last 10 s — ten ticks from 10 to 1 when nobody calls, none above 10 s, none in a walk / a beat / a miss, never on the tick a guest steps up', () => {
  const R = createRun(), Q = createCues();
  resetRun(R, 4242, { house: 0 }); resetCues(Q);
  const at = [];
  for (let n = 0; R.ph !== PH_OVER && n < 20000; n++) { tick(R, IN_NONE); cueTick(Q, R); for (let k = 0; k < Q.n; k++) if (Q.id[k] === S_TICK) at.push(R.clk / 60); }
  assert.deepEqual(at, [10, 9, 8, 7, 6, 5, 4, 3, 2, 1], 'nobody calls: ten ticks, a second apart, then time-up');
  assert.equal(Q.count[S_TIMEUP], 1); assert.equal(Q.count[S_TICK], 10);
  // a right call at exactly a whole second lifts the clock a second: the walk + the step up never tick; the clock ticks again as it runs
  resetRun(R, 4242, { house: 0 }); resetCues(Q);
  const seen = [];
  let called = false;
  for (let n = 0; R.ph !== PH_OVER && n < 20000; n++) {
    let inp = IN_NONE;
    if (!called && R.ph === PH_WAIT && R.clk === 540) { called = true; inp = verdict(R.N, R.i, R.rule) ? IN_LET : IN_AWAY; }   // (a RIGHT call: + a second)
    const ph = R.ph; tick(R, inp); cueTick(Q, R);
    for (let k = 0; k < Q.n; k++) if (Q.id[k] === S_TICK) { seen.push(R.clk); assert.equal(ph, PH_WAIT, 'a tick only while the clock runs'); }
  }
  assert.ok(called, 'the call at 9.0 s was made');
  assert.equal(seen.filter(c => c > 600 || c % 60 !== 0).length, 0, 'never above 10 s, always on a whole second');
  assert.equal(seen.filter(c => c === 540).length, 2, 'the call at 9.0 s lifted the clock to 10: it runs down through 9 once more, and ticks there again');
});

// ---- THE PLAYER on a stand-in engine + a stand-in AudioContext (every node it makes is counted)
function fakeAudio() {
  const made = { sources: 0, started: 0, stopped: 0, gains: 0, filters: 0, ramps: [] };
  const param = (name, v = 0) => ({ value: v, cancelScheduledValues() {}, setValueAtTime(x) { this.value = x; }, setTargetAtTime(x, t, tc) { this.value = x; made.ramps.push([name, x, tc]); }, linearRampToValueAtTime(x) { this.value = x; } });
  const node = () => ({ connect() {}, disconnect() {} });
  const ctx = {
    currentTime: 10, state: 'running', destination: node(),
    createGain() { made.gains++; return { ...node(), gain: param('gain', 1) }; },
    createBiquadFilter() { made.filters++; return { ...node(), type: '', frequency: param('hz', 350), Q: param('q', 1) }; },
    createDynamicsCompressor() { return { ...node(), threshold: param('t'), knee: param('k'), ratio: param('r'), attack: param('a'), release: param('rl') }; },
    createBufferSource() { made.sources++; return { ...node(), buffer: null, loop: false, loopStart: 0, loopEnd: 0, onended: null, start(when, off) { made.started++; this.when = when; this.off = off; }, stop() { made.stopped++; } }; },
  };
  const st = { unlocked: true, hushed: false, rest: false };
  const unlockFns = [], beds = [];
  const eng = { getContext: () => ctx, getSfxBus: () => node(), getMusicBus: () => node(), isUnlocked: () => st.unlocked && !st.hushed, audioUnlocked: () => st.unlocked, audioHushed: () => st.hushed, musicResting: () => st.rest,
    onUnlock(fn) { if (st.unlocked) fn(); else unlockFns.push(fn); return () => {}; }, onRebuild() { return () => {}; }, holdBed(b) { beds.push(b); return () => { beds.splice(beds.indexOf(b), 1); }; } };
  // a decoder: every file "decodes" to a one-second buffer of its channel count
  class OAC { constructor(ch, len, rate) { this.rate = rate; } decodeAudioData(a, ok) { const d = new Float32Array(100); d[10] = 0.5; ok({ duration: 70, length: 100, numberOfChannels: 2, sampleRate: this.rate, getChannelData: () => d }); } }
  const asked = [];
  const fetchFn = u => { asked.push(String(u)); return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }); };
  return { made, ctx, st, eng, OAC, fetchFn, asked, beds, unlock() { st.unlocked = true; unlockFns.splice(0).forEach(f => f()); } };
}
const settle = () => new Promise(r => setTimeout(r, 5));

test('THE PLAYER: the calls\' sounds are fetched up front (13 files), the street + the loops lazily, the music LAST; a cue = ONE source; the footsteps are never fetched', async () => {
  const A = fakeAudio(), S = createSound({ eng: A.eng, fetchFn: A.fetchFn, OAC: A.OAC });
  await S.load(); await settle();
  assert.equal(A.asked.length, 13, 'the page opens: the calls\' thirteen sounds, nothing else');
  assert.ok(A.asked.every(u => /\/assets\/bouncer\/audio\/[a-z0-9-]+\.m4a\?v=/.test(u)), 'AAC .m4a, by its rev');
  assert.ok(S.state().core, 'decoded before any tap (an OfflineAudioContext needs none)');
  await S.loadRest(); await settle(); await settle();
  assert.equal(A.asked.length, 13 + 4 + 4 + 1, 'the street\'s four one-shots, the four beds, the music');
  assert.match(A.asked[A.asked.length - 1], /\/audio\/bouncer\/space-city\.m4a\?v=/, 'the music is asked LAST, from the site\'s songs\' home');
  assert.ok(!A.asked.some(u => /steps\.m4a/.test(u)), 'the footsteps (PART 2) are not fetched');
  assert.ok(S.state().all);
  assert.equal(urlOf('music').includes(SOUND_REV), true);
  // a tick's cues → a source each
  S.night(1); S.mode(M_RUN);
  const Q = createCues(); resetCues(Q);
  const before = A.made.sources;
  Q.n = 3; Q.id[0] = S_RIGHT; Q.id[1] = S_UNCLIP; Q.id[2] = S_REHOOK; Q.dly[0] = 0; Q.dly[1] = 0; Q.dly[2] = 360;
  S.take(Q);
  assert.equal(A.made.sources - before, 3, 'ONE source a cue');
  const st = S.state();
  assert.equal(st.starts[S_RIGHT] + st.starts[S_UNCLIP] + st.starts[S_REHOOK], 3); assert.deepEqual(st.missed.reduce((a, b) => a + b, 0), 0);
  assert.equal(st.last[0][0], 'rehook'); assert.ok(Math.abs(st.last[0][1] - 10.36) < 1e-9, 'the hook-back is SCHEDULED 0.36 s on (the audio clock: no timer)');
  assert.ok(st.loops.every(l => l.on), 'a DOWNPOUR run: the rain, the crowd, the club, the hum and the music all loop');
  assert.deepEqual(Object.keys(LOOP_RATE).sort(), ['club', 'crowd', 'hum', 'music', 'rain'], 'every loop is decoded at its own lower rate');
});

test('NOTHING PLAYS WHILE MUTED — and nothing before the first touch: no source is made, no loop runs, the cues are counted as missed; unmuted, the beds come back', async () => {
  const A = fakeAudio(); A.st.unlocked = false;
  const S = createSound({ eng: A.eng, fetchFn: A.fetchFn, OAC: A.OAC });
  await S.load(); await S.loadRest(); await settle(); await settle();
  S.night(0); S.mode(M_RUN);
  const Q = createCues(); resetCues(Q); Q.n = 2; Q.id[0] = S_WRONG; Q.id[1] = S_STRIKE;
  S.take(Q); S.frame(1000);
  assert.equal(A.made.sources, 0, 'LOCKED (no touch yet): nothing is made'); assert.equal(S.state().missed[S_WRONG], 1);
  A.unlock(); S.frame(2000);
  assert.ok(A.made.sources >= 5 && S.state().loops.every(l => l.on), 'the first touch: the beds + the music start');
  // MUTED / ALL OFF: the site's one mute
  A.st.hushed = true; S.frame(3000);
  assert.ok(S.state().loops.every(l => !l.on), 'MUTED: every loop is stopped (NOTHING RUNS)');
  const n = A.made.sources;
  for (let k = 0; k < 50; k++) { Q.n = 1; Q.id[0] = S_RIGHT; S.take(Q); S.frame(3000 + k * 300); }
  assert.equal(A.made.sources, n, 'MUTED: fifty calls, not one source made'); assert.equal(S.state().starts[S_RIGHT], 0);
  A.st.hushed = false; S.frame(30000);
  assert.ok(S.state().loops.every(l => l.on), 'unmuted: they are back');
  // MUSIC OFF (HEAR THE HARBOR): the music's voice stops, the street stays — and the club's own bass comes up in its place
  A.st.rest = true; S.frame(31000);
  const st = S.state();
  assert.equal(st.loops[L_MUSIC].on, false); assert.ok(st.loops[L_RAIN].on && st.loops[L_CROWD].on && st.loops[L_HUM].on);
  assert.equal(st.loops[L_CLUB].to, MIX.club, 'no music: the club\'s bass through the door IS the club');
  A.st.rest = false; S.frame(32000);
  assert.equal(S.state().loops[L_MUSIC].on, true); assert.equal(S.state().loops[L_CLUB].to, MIX.clubUnderMusic, 'the music is back: its own bass leads');
  // EVERY LOOPING SOURCE IS A BED: leaving the page stops them AT ONCE; back, each comes back where it was
  assert.equal(A.beds.length, 1, 'ONE bed registered with the site\'s engine (engine.js#holdBed)');
  A.ctx.currentTime = 25;   // (15 s into the loops)
  const was = S.state().loops[L_MUSIC].pos;
  assert.ok(was > 0.15 + 14 && was < 0.15 + 16, `the music is ${was.toFixed(2)} s into its file`);
  A.beds[0].pause('hidden');
  assert.ok(S.state().loops.every(l => !l.on) && S.state().left, 'the page left: every loop stopped');
  S.frame(40000); assert.ok(S.state().loops.every(l => !l.on), '… and stays stopped while it is away (no frame restarts it)');
  A.beds[0].resume();
  assert.ok(S.state().loops.every(l => l.on) && !S.state().left, 'back on screen: the beds are back');
  assert.ok(Math.abs(S.state().loops[L_MUSIC].pos - was) < 0.01, 'the music comes back WHERE IT WAS (never from its first bar)');
  S.end(); assert.equal(A.beds.length, 0, 'the game left: the bed is let go');
});

test('THE MUSIC THROUGH THE CLUB DOOR + THE CROWD: muffled + quiet at ×1, the low-pass opens and the level rises a streak level, a strike knocks it shut FAST, a rule\'s beat ducks it — by smooth ramps, and only when a target changed', async () => {
  const A = fakeAudio(), S = createSound({ eng: A.eng, fetchFn: A.fetchFn, OAC: A.OAC });
  await S.load(); await S.loadRest(); await settle(); await settle();
  S.night(0); S.mode(M_RUN);
  const Q = createCues(); resetCues(Q);
  const mu = () => S.state().loops[L_MUSIC], crowd = () => S.state().loops[L_CROWD];
  assert.equal(mu().hz, MUSIC_LEVELS[0][0]); assert.ok(Math.abs(mu().to - MUSIC_LEVELS[0][1] * MIX.musicRun) < 1e-9, '×1: the door shut');
  let last = [mu().hz, mu().to, crowd().to];
  for (let lv = 1; lv <= 3; lv++) {
    A.made.ramps.length = 0;
    Q.n = 0; Q.level = lv; S.take(Q);
    assert.ok(mu().hz > last[0] && mu().to > last[1] && crowd().to > last[2], `×${lv + 1}: the cut-off opens, the music rises, the crowd gets louder`);
    assert.equal(mu().hz, MUSIC_LEVELS[lv][0]);
    assert.ok(A.made.ramps.filter(r => r[0] === 'hz').every(r => r[2] === GLIDE.up) && A.made.ramps.filter(r => r[0] === 'hz').length === 2, 'both filter stages glide (a time constant: no click)');
    last = [mu().hz, mu().to, crowd().to];
  }
  assert.equal(mu().hz, 16000);
  // nothing changed → nothing is sent (never a call a frame)
  A.made.ramps.length = 0;
  for (let k = 0; k < 200; k++) { Q.n = 0; S.take(Q); S.frame(5000 + k * 300); }
  assert.equal(A.made.ramps.length, 0, 'two hundred frames with nothing new: not one ramp');
  // a strike: back to muffled, the fast glide
  Q.level = 0; Q.strike = 1; S.take(Q);
  assert.equal(mu().hz, MUSIC_LEVELS[0][0]); assert.ok(A.made.ramps.filter(r => r[0] === 'hz').every(r => r[2] === GLIDE.strike), 'knocked back: the fast glide');
  assert.equal(crowd().to, MIX.crowd[0], 'the crowd drops back too');
  // a rule's beat ducks it; the sign dark = the hum off
  Q.strike = 0; Q.duck = 1; Q.dark = 1; S.take(Q);
  assert.ok(Math.abs(mu().to - MUSIC_LEVELS[0][1] * MIX.musicRun * MIX.duckBeat) < 1e-9, 'ducked under the sting'); assert.equal(S.state().loops[L_HUM].to, MIX.humDark);
  Q.duck = 0; Q.dark = 0; S.take(Q);
  assert.ok(Math.abs(mu().to - MUSIC_LEVELS[0][1] * MIX.musicRun) < 1e-9); assert.equal(S.state().loops[L_HUM].to, MIX.hum);
  // the end card: muffled + lower (time-up ducks it); a card before a run: muffled
  S.mode(M_END); assert.ok(Math.abs(mu().to - MUSIC_LEVELS[0][1] * MIX.musicEnd) < 1e-9 && mu().hz === MUSIC_LEVELS[0][0]);
  S.mode(M_CARD); assert.ok(Math.abs(mu().to - MUSIC_LEVELS[0][1] * MIX.musicCard) < 1e-9);
  S.mode(M_OFF); assert.ok(S.state().loops.every(l => !l.on), 'the page left the game: every loop stops');
  // the pure targets
  const T = new Float64Array(2);
  for (let lv = 0; lv < 4; lv++) { musicTarget(T, M_RUN, { level: lv, duck: 0 }); assert.equal(T[0], DOOR_DATA[lv][0]); assert.ok(Math.abs(T[1] - DOOR_DATA[lv][1] * MIX.musicRun) < 1e-9); }
  assert.ok(MIX.musicRun > MIX.musicCard && MIX.musicCard > MIX.musicEnd && MIX.musicEnd > 0, 'the run leads; a card before it and the end card play it lower');
  // THE BEDS SIT UNDER THE MUSIC'S DOOR: with the door open the music is over the heaviest rain + the loudest crowd; a call over all of it
  { const out = (lufs, g, bus) => lufs + 20 * Math.log10(g * bus), SFX = 0.7, MUS = 0.35, open = out(SOUND_DATA.music.lufs, MUSIC_LEVELS[3][1] * MIX.musicRun, MUS);
    assert.ok(open > out(SOUND_DATA.rain.lufs, MIX.rain[1], SFX) + 3 && open > out(SOUND_DATA.crowd.lufs, MIX.crowd[3], SFX) + 3, `the door wide open: the music (${open.toFixed(1)} dB out) leads the street`);
    assert.ok(out(SOUND_DATA.right.loud, MIX.shot[S_RIGHT], SFX) > open + 3, 'a call is over the music'); }
  assert.deepEqual([0, 1, 2, 3].map(w => bedTarget(L_RAIN, M_RUN, { level: 0 }, w, true)), [MIX.rain[0], MIX.rain[1], 0, 0], 'the rain: DRIZZLE + DOWNPOUR only');
  assert.ok(MIX.rain[1] > MIX.rain[0] && MIX.rain[2] === 0 && MIX.rain[3] === 0);
  for (let i = 1; i < 4; i++) assert.ok(MIX.crowd[i] > MIX.crowd[i - 1]);
});

test('THE AMBIENCE: a car now and then on a wet road (never in FOG), thunder on a DOWNPOUR alone — seeded: the same night sounds the same', () => {
  const run = (seed, weather) => { const A = createAmbience(), Q = createCues(); resetAmbience(A, seed, weather, 0); const at = []; for (let ms = 0; ms <= 600000; ms += 16) { Q.n = 0; if (ambienceTick(A, ms, Q)) for (let k = 0; k < Q.n; k++) at.push([Q.id[k], ms]); } return at; };
  const cars = l => l.filter(x => x[0] === S_CAR), th = l => l.filter(x => x[0] === S_THUNDER1 || x[0] === S_THUNDER2);
  for (let seed = 1; seed <= 12; seed++) {
    const [dr, dp, fog, after] = [0, 1, 2, 3].map(w => run(seed, w));
    assert.equal(fog.length, 0, 'FOG: nothing passes'); assert.equal(th(dr).length + th(after).length, 0, 'thunder only on a DOWNPOUR');
    assert.ok(cars(dr).length >= 15 && cars(after).length >= 15 && cars(dp).length >= 15 && th(dp).length >= 10, 'ten minutes: cars on every wet night, thunder on the downpour');
    const gaps = l => l.slice(1).map((x, i) => x[1] - l[i][1]);
    assert.ok(cars(dp)[0][1] >= AMB.carFirst[0] && cars(dp)[0][1] <= AMB.carFirst[1] + 16); assert.ok(gaps(cars(dp)).every(g => g >= AMB.carGap[0] && g <= AMB.carGap[1] + 16), 'a car every 14 – 34 s');
    assert.ok(gaps(th(dp)).every(g => g >= AMB.thGap[0] && g <= AMB.thGap[1] + 16), 'thunder every 22 – 46 s');
    assert.ok(th(dp).every((x, i) => x[0] === (i & 1 ? S_THUNDER2 : S_THUNDER1)), 'the two thunders take turns');
    assert.deepEqual(run(seed, 1), dp, 'the same night, the same street');
  }
});

// ---- THE FILES
const m4a = id => { const b = readFileSync(fileOf(id)); return { b, ftyp: b.subarray(4, 8).toString('latin1'), brand: b.subarray(8, 12).toString('latin1') }; };
test('THE FILES: every sound is on disk as AAC .m4a (an iPhone plays it — never .ogg-only), the generated table is THESE files\' (its rev = their hash), nothing raw is in git', () => {
  const ids = [...SHOTS, ...LOOPS];
  assert.deepEqual(Object.keys(SOUND_DATA).sort(), [...ids].sort(), 'the table holds exactly the game\'s sounds');
  const h = createHash('sha1');
  for (const id of ids) {
    assert.ok(existsSync(fileOf(id)), `${id}.m4a is there`);
    const f = m4a(id);
    assert.equal(f.ftyp, 'ftyp', `${id}: an MP4 container`); assert.match(f.brand, /M4A |mp42|isom/, `${id}: an .m4a`);
    assert.ok(f.b.includes(Buffer.from('mp4a')), `${id}: AAC inside`);
    assert.ok(Math.abs(f.b.length / 1024 - SOUND_DATA[id].kb) < 0.06, `${id}: the table's size is this file's`);
    h.update(f.b);
  }
  assert.equal(h.digest('hex').slice(0, 8), SOUND_REV, 'the table was built from THESE files (run scripts/build-bouncer-sounds.py after any change)');
  const sum = l => Math.round(l.reduce((a, id) => a + SOUND_DATA[id].kb, 0));
  assert.equal(SOUND_KB.first, sum(CORE)); assert.equal(SOUND_KB.all, sum(ids));
  assert.ok(SOUND_KB.first <= 160, `the calls' sounds, up front: ${SOUND_KB.first} KB (small)`);
  for (const f of ['assets/bouncer/audio', 'audio/bouncer']) assert.ok(!existsSync(new URL(`../${f}/right.wav`, import.meta.url)));
  assert.match(read('scripts/build-bouncer-sounds.py'), /art_src\.source_dir\('bouncer', r'C:\\Users\\benja\\Downloads\\grok\\bouncer'\)/, 'the masters are read through the ONE path setting (RAW ART OFF GIT)');
  assert.match(read('scripts/serve.mjs'), /'\.m4a': 'audio\/mp4'/, 'the dev server knows an .m4a');
});

test('THE LOUDNESS: one-shots peak inside −1 … −3 dBFS · the loops sit on round 3\'s list (rain −20 · club bass −22 · crowd −24 · neon hum −26 LUFS; the music −16) · what must be HEARD loses ≤ 6 dB on a phone\'s speaker · every streak level of the door is a clear step up there', () => {
  for (const id of SHOTS) { const d = SOUND_DATA[id]; assert.ok(d.peak <= -1 && d.peak >= -3, `${id}: its decoded peak is ${d.peak} dBFS`); assert.ok(d.s > 0.05 && d.s < 12.1); }
  for (const [id, lufs] of [['rain', -20], ['club', -22], ['crowd', -24], ['hum', -26], ['music', -16]]) {
    const d = SOUND_DATA[id];
    assert.ok(Math.abs(d.lufs - lufs) <= 0.5, `${id}: ${d.lufs} LUFS (the line: ${lufs})`); assert.ok(d.peak <= -1, `${id}: its peak ${d.peak} dBFS`);
    assert.ok(d.at > 0.05 && d.at + d.loop <= d.s - 0.05, `${id}: the loop window [${d.at}, ${d.at + d.loop}] is inside its padded file (${d.s} s)`);
  }
  assert.ok(SOUND_DATA.rain.lufs > SOUND_DATA.club.lufs && SOUND_DATA.club.lufs > SOUND_DATA.crowd.lufs && SOUND_DATA.crowd.lufs > SOUND_DATA.hum.lufs, 'the loops sit UNDER one another as round 3 lists them');
  assert.ok(Math.abs(SOUND_DATA.music.loop - 32 * 4 * 60 / 115) < 0.01, 'the music loops on its 32 bars at 115 BPM');
  // THE PHONE CHECK: the sounds that ARE an event
  for (const id of ['right', 'wrong', 'streak-1', 'streak-2', 'streak-3', 'unclip', 'rehook', 'tick', 'sting', 'time-up']) assert.ok(SOUND_DATA[id].loud - SOUND_DATA[id].phone <= 6, `${id}: ${(SOUND_DATA[id].loud - SOUND_DATA[id].phone).toFixed(1)} dB lost on a phone`);
  // the mix: a loop always under the calls; the streak stings rise
  const at = id => SOUND_DATA[id].loud + 20 * Math.log10(MIX.shot[SHOTS.indexOf(id)]);
  assert.ok(at('streak-1') < at('streak-2') && at('streak-2') < at('streak-3'), 'each streak sting a little louder than the last');
  assert.ok(at('right') < at('wrong') && at('right') < at('sting'), 'the right call is the soft one (hundreds a night)');
  assert.ok(SOUND_DATA.rain.lufs + 20 * Math.log10(MIX.rain[1]) < at('right') - 2, 'the heaviest rain is under the softest call');
  // THE DOOR: four levels, each ≥ 3 dB over the last on a phone, ×4 the song as it is, ×1 muffled (under 1 kHz) but there
  assert.equal(DOOR_DATA.length, 4);
  for (let i = 1; i < 4; i++) { assert.ok(DOOR_DATA[i][3] - DOOR_DATA[i - 1][3] >= 3, `×${i + 1} is ${(DOOR_DATA[i][3] - DOOR_DATA[i - 1][3]).toFixed(1)} dB over ×${i} on a phone`); assert.ok(DOOR_DATA[i][0] > DOOR_DATA[i - 1][0] && DOOR_DATA[i][1] > DOOR_DATA[i - 1][1] && DOOR_DATA[i][2] > DOOR_DATA[i - 1][2]); }
  assert.ok(DOOR_DATA[0][0] <= 1000 && DOOR_DATA[3][0] >= 12000 && DOOR_DATA[3][1] === 1);
  assert.ok(DOOR_DATA[3][3] - DOOR_DATA[0][3] <= 14, '×1 is heard on a phone: no more than 14 dB under the open door');
});

test('THE CREDITS: every sound\'s line is on the site (☰ → CREDITS + the lab\'s panel) — the three CC BY streak stings with their author\'s exact line', () => {
  const lines = BOUNCER_CREDITS.filter(c => c.group === 'THE BOUNCER'), all = lines.map(c => `${c.title} ${c.by} ${c.licence} ${c.link}`).join('\n');
  for (const [n, id] of [[1, 320655], [2, 320654], [3, 320657]]) assert.ok(all.includes(`"Level Up 0${n}" by rhodesmas (https://freesound.org/people/rhodesmas/sounds/${id}/), licensed under CC BY 4.0.`), `Level Up 0${n}: the required line, word for word`);
  assert.equal(lines.filter(c => /CC BY 4\.0/.test(c.licence)).length, 3); assert.ok(lines.filter(c => /CC BY 4\.0/.test(c.licence)).every(c => /changed:/.test(c.licence)), 'a CC BY line says what was changed');
  for (const who of ['MintoDog', 'ertfelda', '-Andreas', 'Bird_man', 'Rudmer_Rotteveel', 'DeVern', 'TemperMode', 'Julien_Matthey', 'BonnyOrbit', 'Yoyodaman234', 'Breviceps', 'jop9798', 'unfa', 'jayfrosting']) assert.ok(all.includes(who), `${who} is credited`);
  assert.ok(lines.every(c => c.title && c.by && c.licence && c.link), 'a whole line each');
  assert.match(read('js/ui/credits.js'), /\.\.\.BOUNCER_CREDITS,/, 'the site\'s CREDITS sheet shows the same lines');
  assert.match(read('js/games/bouncer/lab.js'), /BOUNCER_CREDITS\.map\(c => h\('p\.bn-line-p'/);
});

test('THE LAB: the site\'s OWN audio engine (not a second one) — installed at boot, unlocked by the first touch, the three-way sound button top right; the cues are asked once a TICK, right after it; the server stays unreachable', () => {
  const lab = code('js/games/bouncer/lab.js'), sfx = code('js/games/bouncer/sfx.js');
  assert.match(lab, /import \* as AE from '\.\.\/\.\.\/audio\/engine\.js';/); assert.match(lab, /import \{ wireSoundButton \} from '\.\.\/\.\.\/audio\/sound-state\.js';/);
  assert.match(lab, /try \{ AE\.installAudio\(\); snd = createSound\(\{ eng: AE \}\); snd\.load\(\); \} catch \{ snd = null; \}/, 'sound is polish: a failure leaves the door open');
  assert.match(lab, /const g = R\.i, took = tick\(R, inp\);[\s\S]{0,200}cueTick\(CU, R\); ambienceTick\(AM, now, CU\);\s*if \(snd\) snd\.take\(CU\);/, 'a tick, then its sounds');
  assert.match(lab, /if \(snd\) snd\.loadRest\(\);/, 'the street + the music: lazily, once the guests are in');
  assert.match(lab, /h\('button\.music-btn\.bn-snd'/); assert.match(lab, /sndBtn\.addEventListener\('click'/);
  assert.match(lab, /window\.fetch = \(u, o\) => \(toServer\(u\) \? Promise\.reject\(new TypeError\('this page never calls the server'\)\) : pageFetch\(u, o\)\);/, 'the shared engine\'s beacons stop at the page');
  assert.match(lab, /if \(pageBeacon\) navigator\.sendBeacon = \(u, d\) => \(toServer\(u\) \? true : pageBeacon\(u, d\)\);/);
  // the player: the site's buses, the one gate, no context of its own
  assert.doesNotMatch(sfx, /new (webkit)?AudioContext\(/, 'no AudioContext of its own'); assert.match(sfx, /eng\.getSfxBus\(\)/); assert.match(sfx, /eng\.getMusicBus\(\)/);
  assert.doesNotMatch(sfx, /\.state === 'running'/, 'AN EFFECT ASKS isUnlocked(), NEVER THE CONTEXT\'s STATE');
  assert.match(sfx, /import \{ leadIn \} from '\.\.\/\.\.\/audio\/sfx-kit\.js';/, 'the site\'s shared kit');
  const css = read('css/bouncer-lab.css');
  assert.match(css, /\.music-btn\.bn-snd \{ position: absolute;[^}]*top: calc\(env\(safe-area-inset-top, 0px\) \+ 6px\); right: calc\(env\(safe-area-inset-right, 0px\) \+ 6px\); width: 36px; height: 36px;/, 'the music button: TOP-RIGHT, 36 pt');
  assert.match(css, /\.music-btn\.bn-snd::before \{ content: ''; position: absolute; inset: -6px; \}/, '… with a 48 pt tap area');
});
