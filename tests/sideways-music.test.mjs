// SIDEWAYS P5B — THE MUSIC (docs/sideways.md "THE MUSIC"): the game's own driving tracks — the files (mono 32 kHz, padded for the loop, the
// owner's credits), the player (drive-music.js: the look's song, fetched in the background, decoded off the run, ONE looping voice into the
// shared music input, GO / OUT levels, its own duck hands, the site's MUSIC OFF = nothing runs), the console silent (ownMusic) + the switches
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { MUSIC_DATA, MUSIC_REV } from '../js/games/sideways/music-data.js';
import { createDriveMusic, musicSet, songOf, songUrl, END_LEVEL, MUSIC_CREDITS } from '../js/games/sideways/drive-music.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('THE FILES: two songs — the picks (P6: the backups gone — the owner kept the picks), mono 32 kHz, ~128 kbps (~1.5 MB a 96 s song), padded 0.5 s a side, levelled (night −0.5 dB)', () => {
  assert.deepEqual(Object.keys(MUSIC_DATA).sort(), ['day-drive', 'night-drive']);
  for (const b of ['night-drive-b', 'day-drive-b']) assert.ok(!existsSync(new URL(`../audio/sideways/${b}.mp3`, import.meta.url)), `${b}: gone`);
  assert.ok(MUSIC_REV >= 1);
  for (const [k, d] of Object.entries(MUSIC_DATA)) {
    const f = new URL(`../audio/sideways/${k}.mp3`, import.meta.url);
    assert.ok(existsSync(f), k);
    const kb = statSync(f).size / 1024, kbps = kb * 8 * 1.024 / d.s;
    assert.ok(kbps > 120 && kbps < 136, `${k}: ${kbps.toFixed(0)} kbps`);
    assert.equal(d.at, 0.5); assert.ok(Math.abs(d.s - d.loop - 1) < 0.01, `${k}: padded 0.5 s a side`);
    assert.ok(d.peak <= -0.9, `${k}: peak ${d.peak} dBFS`);
    assert.ok(Math.abs(d.lufs - (d.look === 'night' ? -16.5 : -16)) <= 0.3, `${k}: ${d.lufs} LUFS`);
  }
  assert.equal(MUSIC_DATA['night-drive'].loop, 96); assert.equal(MUSIC_DATA['day-drive'].loop, 96.97);
});

test('THE CREDITS: the owner\'s exact lines — on the site\'s credits sheet + the lab\'s panel (a .md never ships)', () => {
  assert.equal(MUSIC_CREDITS['night-drive'], '"Chillwave Nightdrive" by Bogart VGM (https://opengameart.org/content/chillwave-nightdrive), CC BY 3.0 — edited (trimmed, looped, normalised). Artist\'s page: https://www.facebook.com/BogartVGM/');
  assert.equal(MUSIC_CREDITS['day-drive'], '"happy lofi day" by Tarush Singhal (https://opengameart.org/content/happy-lofi-day), CC0 1.0');
  const sheet = read('js/ui/credits.js'); assert.ok(!sheet.includes('Dreamstate Synthwave') && !sheet.includes('Summer Sound') && !sheet.includes('music=b'), 'P6: the backups’ credits gone with them');
  const credits = read('js/ui/credits.js'), lab = read('js/games/sideways/lab.js');
  for (const line of Object.values(MUSIC_CREDITS)) assert.ok(credits.includes(JSON.stringify(line)), `the credits sheet: ${line.slice(0, 40)}`);
  assert.match(lab, /const credit3 = h\('p\.sw-credit', 'THE MUSIC: ', \.\.\.Object\.values\(MUSIC_CREDITS\)/);
});

test('THE SWITCHES: ?music=0 the old shared music · the look picks the song; the console silent while the game plays its own (ownMusic — the match AND its podium)', () => {
  const Q = s => new URLSearchParams(s);
  assert.equal(musicSet(Q('')), 'a'); assert.equal(musicSet(Q('music=b')), 'a', 'P6: ?music=b gone (the picks)'); assert.equal(musicSet(Q('music=0')), 'old');
  assert.equal(songOf('night'), 'night-drive'); assert.equal(songOf('day'), 'day-drive');
  assert.match(songUrl('night-drive'), /\/audio\/sideways\/night-drive\.mp3\?v=\d+$/);
  assert.match(read('js/app.js'), /if \(mod && typeof mod\.ownMusic === 'function' && mod\.ownMusic\(st\.game\)\) return \[null\];/);
  assert.ok(read('js/app.js').indexOf('mod.ownMusic(st.game)') < read('js/app.js').indexOf('const podium = st.game.phase'), 'before the podium\'s fanfare');
  assert.match(read('js/games/sideways/index.js'), /export const ownMusic = \(\) => typeof location === 'undefined' \|\| musicSet\(new URLSearchParams\(location\.search\)\) !== 'old';/);
  assert.match(read('js/games/contract.js'), /ownMusic: 'function',/);
});

// ---- a fake Web Audio (the player's own calls) — nothing sounds here
function rig({ unlocked = true } = {}) {
  const made = { sources: [], gains: [] };
  const param = v => ({ value: v, to: v, cancelScheduledValues() {}, setTargetAtTime(x) { this.to = x; } });
  const ctx = { currentTime: 0, createGain() { const g = { gain: param(1), connect(n) { g.out = n; }, disconnect() {} }; made.gains.push(g); return g; },
    createBufferSource() { const s = { connect(n) { s.out = n; }, disconnect() {}, start(w, at) { s.started = [w, at]; }, stop() { s.stopped = true; } }; made.sources.push(s); return s; } };
  const input = { name: 'the shared music input' };
  const eng = { getContext: () => ctx, isUnlocked: () => unlocked };
  const tones = [];
  const mu = { musicInput: () => input, filterMusic: (hz, s) => tones.push([hz, s]) };
  const fetched = [];
  const fetchFn = u => { fetched.push(u); return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(16)) }); };
  let decodes = 0;
  class OAC { constructor(ch, n, sr) { this.sr = sr; } decodeAudioData() { decodes++; return Promise.resolve({ duration: 97, sampleRate: this.sr, numberOfChannels: 1 }); } }
  return { made, input, eng, mu, tones, fetched, fetchFn, OAC, decodes: () => decodes };
}
const tick = () => new Promise(r => setTimeout(r, 5));

test('THE PLAYER: the look\'s song fetched in the background, DECODED ONLY when the stage says (never in a run), ONE voice looping the padded window into the shared music input; GO = up · OUT = END_LEVEL, on under the end screen · the same voice back up at the next GO', async () => {
  const R = rig(); let off = false;
  const M = createDriveMusic({ eng: R.eng, mu: R.mu, set: 'a', rest: () => off, fetchFn: R.fetchFn, offline: R.OAC });
  M.want('night'); await tick();
  assert.equal(R.fetched.length, 1); assert.match(R.fetched[0], /night-drive\.mp3/);
  assert.equal(R.decodes(), 0, 'fetched — not decoded until a quiet moment');
  M.warm(); await tick();
  assert.equal(R.decodes(), 1); assert.equal(M.state().decoded, true); assert.equal(M.state().rate, 32000, 'decoded at 32 kHz (an OfflineAudioContext — no tap needed)');
  assert.equal(R.made.sources.length, 0, 'nothing plays before GO');
  M.go();
  assert.equal(R.made.sources.length, 1);
  const src = R.made.sources[0], d = MUSIC_DATA['night-drive'];
  assert.equal(src.loop, true); assert.equal(src.loopStart, d.at); assert.equal(src.loopEnd, d.at + d.loop); assert.deepEqual(src.started, [0, d.at]);
  assert.equal(R.made.gains[0].out, R.input, 'into the shared music input (the low-pass → the MUSIC bus)');
  assert.equal(R.made.gains[0].gain.to, 1, 'GO: up');
  M.hands.duck(0.72, 0.1); assert.equal(R.made.gains[0].gain.to, 0.72, 'the car\'s sounds duck it (under the car)');
  M.hands.tone(700, 0.04); assert.deepEqual(R.tones.at(-1), [700, 0.04], 'HOT STREAK\'s sweep through the shared low-pass');
  M.out(); assert.ok(Math.abs(R.made.gains[0].gain.to - 0.72 * END_LEVEL) < 1e-9, 'OUT: down to the end screen\'s level'); assert.equal(src.stopped, undefined, '… and it plays on');
  M.go(); assert.equal(R.made.sources.length, 1, 'PLAY AGAIN flows straight back in: the same voice'); assert.equal(R.made.gains[0].gain.to, 0.72);
  // the site's MUSIC OFF / muted: stopped at the next check, nothing new fetched; back on → it comes back
  off = true; M.tick(); assert.equal(src.stopped, true); assert.equal(M.state().playing, false);
  M.want('day'); assert.equal(R.fetched.length, 1, 'MUSIC OFF: nothing fetched');
  off = false; M.want('day'); await tick(); assert.equal(R.fetched.length, 2); assert.match(R.fetched[1], /day-drive\.mp3/, 'a new look: its own song');
  M.end(); assert.equal(M.state().playing, false);
});

test('THE PLAYER: a song that never arrives / a decode that fails = silence, never an error; a GO before the decode = the music joins at the next quiet moment', async () => {
  const R = rig();
  const M = createDriveMusic({ eng: R.eng, mu: R.mu, rest: () => false, fetchFn: () => Promise.reject(new Error('offline')), offline: R.OAC });
  M.want('night'); await tick(); M.warm(); await tick(); M.go();
  assert.equal(R.made.sources.length, 0); assert.equal(M.state().fails, 1); assert.equal(M.state().name, 'night-drive');
  const R2 = rig();
  const M2 = createDriveMusic({ eng: R2.eng, mu: R2.mu, rest: () => false, fetchFn: R2.fetchFn, offline: R2.OAC });
  M2.want('night'); await tick(); M2.go(); assert.equal(R2.made.sources.length, 0, 'a GO before the decode: silent run');
  M2.out(); M2.warm(); await tick(); assert.equal(R2.made.sources.length, 1, 'decoded at the end: it joins, at the end screen\'s level');
});

test('FIX B — S12: the music OFF / muted when the stage asked for its song, then ON = the song is asked for at the next check off the run, decoded at the next quiet moment, it plays — never in a run; a failed fetch is tried again later, never at once', async () => {
  const R = rig(); let off = true;
  const M = createDriveMusic({ eng: R.eng, mu: R.mu, rest: () => off, fetchFn: R.fetchFn, offline: R.OAC });
  M.want('night'); await tick(); M.tick();
  assert.equal(R.fetched.length, 0, 'muted: nothing fetched');
  off = false; M.go(); M.tick(); await tick();
  assert.equal(R.fetched.length, 0, 'turned ON mid-run: nothing fetched while the car drives');
  M.out(); M.tick(); await tick();
  assert.equal(R.fetched.length, 1, 'off the run: the look\'s song asked for'); assert.match(R.fetched[0], /night-drive\.mp3/);
  M.warm(); await tick(); M.tick();
  assert.equal(R.made.sources.length, 1, 'decoded at the quiet moment: it plays (the end screen\'s level)');
  M.tick(); await tick(); assert.equal(R.fetched.length, 1, 'once');
  // a fetch that fails: let go of, tried again only after its wait
  const R2 = rig(); let n = 0;
  const M2 = createDriveMusic({ eng: R2.eng, mu: R2.mu, rest: () => false, fetchFn: u => { n++; return n === 1 ? Promise.reject(new Error('offline')) : R2.fetchFn(u); }, offline: R2.OAC });
  M2.want('day'); await tick(); M2.tick(); await tick();
  assert.equal(n, 1, 'a failed fetch is not asked again at once'); assert.equal(M2.state().fails, 1);
  const now = Date.now; Date.now = () => now() + 16000;
  try { M2.tick(); await tick(); } finally { Date.now = now; }
  assert.equal(n, 2, '… but after its wait (15 s)'); assert.equal(M2.state().fetched, true);
  M.end(); M2.end();
});

test('THE STAGE: the player wired (the look\'s song after the title, GO, OUT, decode only off the run, the check twice a second, the end) — the mood decks only for ?music=0', () => {
  const st = read('js/games/sideways/stage.js');
  assert.match(st, /const MSET = musicSet\(q\), DRIVE = MSET !== 'old';/);
  assert.match(st, /if \(DRIVE\) \{ try \{ DM = createDriveMusic\(\{ eng: AE, mu: MU, set: MSET, rest: musicRest \}\); api\.drive = DM; DM\.want\(lookNow \|\| wantLook\(\)\); \} catch \{ DM = null; \} \}/);
  assert.match(st, /if \(DM\) DM\.go\(\);/); assert.match(st, /if \(DM\) DM\.out\(\);/); assert.match(st, /if \(DM\) DM\.want\(l\);/);
  assert.match(st, /if \(DM\) \{ if \(state !== 'run' && state !== 'held' && state !== 'go'\) DM\.warm\(\); if \(now - N\[MUS_AT\] > 500\) \{ N\[MUS_AT\] = now; DM\.tick\(\); \} \}/);
  assert.match(st, /if \(OWN_MUSIC && !DRIVE && MO\) MO\.loadMoodMusic\(\)/);
});

test('P5B — CAMERA FEEL\'s envelope (view.js#camKick): up over 0.1 s, smoothly back to 0 by its length; nothing outside it · the sizes subtle', async () => {
  const { camKick, CAM_FEEL } = await import('../js/games/sideways/view.js').catch(() => ({}));
  if (!camKick) return;   // (view.js needs three.js from its CDN — the as-source pins below hold the wiring)
  assert.equal(camKick(-0.01, 1, 0.6), 0); assert.equal(camKick(0.6, 1, 0.6), 0); assert.ok(Math.abs(camKick(0.1, 1, 0.6) - 1) < 1e-9);
  assert.ok(camKick(0.35, 1, 0.6) > 0 && camKick(0.35, 1, 0.6) < 1);
  assert.ok(CAM_FEEL.gear > 0 && CAM_FEEL.gear <= 0.08 && CAM_FEEL.nuke < 0 && CAM_FEEL.nuke >= -0.08 && CAM_FEEL.gearS === 0.6);
});
test('P5B — CAMERA FEEL as source: read off the drawn record, the HUD untouched, the stage turns it off under reduced motion / Reduced effects / the calm camera', () => {
  const v = read('js/games/sideways/view.js'), st = read('js/games/sideways/stage.js');
  assert.match(v, /export const CAM_FEEL = Object\.freeze\(\{ gear: 0\.065, gearS: 0\.6, nuke: -0\.075, nukeS: 0\.8, rise: 0\.1, near: 0\.32, nearGap: 0\.6 \}\);/);
  assert.match(v, /cam\.position\.set\(tgt\.x \+ Math\.sin\(dt0 \* 71\) \* sh, Math\.sin\(PITCH\) \* dist, tgt\.z \+ Math\.cos\(PITCH\) \* dist \+ Math\.cos\(dt0 \* 53\) \* sh\);/);
  assert.match(st, /view\.feel\(!REDUCED && !CALM && !\(ST && ST\.settings && ST\.settings\.reducedFx\)\);/);
});

test('THE DAILY\'S MUSIC (THE CARDS PASS, Dec 18 — the owner heard two songs at once): the SIDEWAYS daily\'s row says ownMusic (THE DROP\'s), so the console rests for the whole try — the stage plays the game\'s own song alone (tests/integration/e2e-sideways-daily-music.mjs: ONE voice during the try + its end card, the city\'s back after)', async () => {
  const { DAILIES } = await import('../js/config.js');
  const row = DAILIES.find(d => d.id === 'sideways');
  assert.equal(row.ownMusic, true, 'the SIDEWAYS daily row carries ownMusic');
  assert.equal(DAILIES.find(d => d.id === 'drop').ownMusic, true, '… as THE DROP\'s');
  assert.match(read('js/app.js'), /\.ownMusic \? \[null\]/, 'app.js#musicFor reads the row\'s ownMusic for a daily run');
  assert.match(read('js/games/sideways/daily-run.js'), /music: 'console'/, 'the daily\'s stage plays its own driving song (DRIVE), never the mood decks');
});
