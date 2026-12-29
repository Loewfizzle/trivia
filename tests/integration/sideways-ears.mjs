// SIDEWAYS — THE EARS (U4 … U6 — docs/sideways.md "THE SOUND"): the game's OWN sound output, recorded sample by sample, and measured. Nobody judges a mix
// by ear here: this records what a phone's speaker would get and sideways-ears.py says, in numbers, whether it is what was ordered.
//   node scripts/serve.mjs 5341            (plain — never the live site)
//   E2E_BASE=http://localhost:5341 node tests/integration/sideways-ears.mjs "<chromium>" <folder> [--only=easy,hot,easy-off,hot-off,tunnel-off,single,measure] [--secs=60]
// THE DRIVES (each 60 s of real time, a ghost at the wheel, a phone's page): `easy` = a first-timer near the start · `hot` = a strong run with PERFECTs, a cop
//   chase and NUCLEAR, thumbs off the glass at 56 s (THE CRASH) · `-off` = the very same drive with the site's music off (what is measured).
//   The road is PICKED by the pure engine in node (the pinned one first, a search when a new rule set has moved it), never by trying pages.
// `tunnel-off` = 34 s from the stage before THE TUNNEL CITY: through its mouth, where the announcer names it (U10: a run that begins inside is not greeted).
// `single` = every sound by itself through the game's own player (window.__sw.sfx.play), then over the engine at full pull; + each loop's three laps.
// `measure` = sideways-ears.py over whatever the folder holds (it also runs at the end of every other call).
// OUT: drive-easy.m4a, drive-hot.m4a + the -music-off ones (what the owner plays on a phone); raw/<name>.<tap>.f32 (32-bit float, mono) + raw/<name>.json: the sounds
//   started (id · when · gain · rate) on the recording's own clock, the run's events, the engine's pitch + slide + the limiters, frame by frame.
// THE TAPS, all on one clock: master (what the speaker gets) · sfx · music (both buses, after their sliders) · eng (the engine's shared gain) · pre (into the game's
//   own limiter). Two things are hung on the page before it loads, both only listen: the compressors are noted as they are made, and what goes into the game's one.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { createRun, resetRun, tick } from '../../js/games/sideways/engine.js';
import { TUNE, START_AT, PER_M } from '../../js/games/sideways/tuning.js';
import { createBot } from '../../js/games/sideways/bot.js';
import { SOUNDS, LEVEL, MIX, SHIMMER, CRASH_SND, NEAR_HORN, ENGINE, gainOf } from '../../js/games/sideways/sounds.js';
import { SOUND_DATA } from '../../js/games/sideways/sound-data.js';
import { TUNNEL_FROM } from '../../js/games/sideways/districts.js';
import { mkdirSync, writeFileSync, openSync, writeSync, closeSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.E2E_BASE || 'http://localhost:5341', argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--'));
const arg = (n, d) => { const a = argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const ONLY = arg('only', '').split(',').filter(Boolean), want = n => !ONLY.length || ONLY.includes(n), SECS = Number(arg('secs', 60));
const FF = process.env.FFMPEG || 'C:/Users/benja/AppData/Local/Programs/Python/Python312/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe';
if (!argv[0] || !OUT) { console.log('node sideways-ears.mjs "<chromium>" <folder> [--only=…]'); process.exit(2); }
const RAW = join(OUT, 'raw'); mkdirSync(RAW, { recursive: true });
const fails = []; let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 60000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(25); } return false; };
const TAPS = ['master', 'sfx', 'music', 'eng', 'pre'], HANDS_OFF = 56 * 60;

// ---- THE ROADS
const LIM = SECS * 60;
/** the ghost's drive in the pure engine → what is in it */
const ride = (skill, seed, from, metresAt = -1) => {
  const R = createRun(), g = createBot(skill, seed, { lite: true }); resetRun(R, seed, { ...TUNE, from });
  const K = R.car, o = { gear: -1, loud: 0, nuke: -1, nukeAt: 0, chase: 0, metres: 0 };
  while (K.st === 0 && K.t < LIM) { const was = R.sk.n; tick(R, g.held(R)); if ([10, 20, 30].some(m => was < m && R.sk.n >= m) && (o.gear < 0 || K.t < o.gear + 480)) o.loud = K.t; if (o.gear < 0 && K.stage >= 1) o.gear = K.t; if (o.nuke < 0 && R.sk.n >= 10) { o.nuke = K.t; o.nukeAt = K.corners; } if (K.ch) o.chase++; if (K.t === metresAt) { o.metres = Math.floor((K.idx - START_AT) / PER_M); o.at = K.corners; } }
  return { skill, seed, from, t: K.t, out: K.st !== 0, why: K.why, pf: K.pf, nm: K.nm, gm: K.gm, gears: K.stage, corners: K.corners, ...o };
};
// (easy: a car hit at the end — crunch, clang, fall — with a near miss, a gem, a jump on the way · hot: NUCLEAR inside the chase, alive when the thumbs come off)
const WANT = {
  easy: { pins: [['first', 98, 0]], tries: s => [['first', s, 0]], good: r => r.out && r.t > 2700 && r.t < 3450 && r.pf >= 2 && r.gears >= 2 && r.gm >= 1 },
  hot: { pins: [['ace', 21, 4]], tries: s => [['ace', s, 4], ['ace', s, 2]], good: r => r.t >= HANDS_OFF && r.pf >= 10 && r.nuke > 0 && r.chase > 300 && r.gears >= 1 && r.gm >= 1 && r.nm >= 1 },
  tunnel: { pins: [['ace', 2, TUNNEL_FROM - 1]], tries: s => [['ace', s, TUNNEL_FROM - 1]], good: r => r.t >= 34 * 60 && r.gears >= 1 && r.gear > 0 && r.gear < 25 * 60 && r.loud < r.gear - 180 },   // (no streak's line near the mouth: TUNNEL CITY waits 0.8 s at the most)
};
const road = kind => {
  const W = WANT[kind];
  for (const p of W.pins) { const r = ride(...p); if (W.good(r)) return r; console.log(`     ${kind}: the pinned road ${p.join(' ')} no longer does (${JSON.stringify(r)}) — searching`); }
  for (let s = 1; s < 400; s++) for (const p of W.tries(s)) { const r = ride(...p); if (W.good(r)) return r; }
  throw new Error(`no road for ${kind}`);
};

// ---- THE PAGE + THE RECORDER
let b = null;
const HOOK = () => {
  const P = BaseAudioContext.prototype, made = P.createDynamicsCompressor, conn = AudioNode.prototype.connect, E = (window.__ears = { comps: [], pre: null });
  P.createDynamicsCompressor = function () {
    const c = made.call(this);
    if (this instanceof AudioContext) { E.comps.push(c); if (E.comps.length === 2) { E.pre = this.createGain(); } }   // [0] the site's · [1] the game's own
    return c;
  };
  AudioNode.prototype.connect = function (d, ...a) { const r = conn.call(this, d, ...a); if (E.pre && d === E.comps[1]) conn.call(this, E.pre); return r; };
};
const RECORD = async taps => {
  const s = window.__sw, E = window.__ears, AE = s.audio, ctx = AE.getContext();
  const code = `registerProcessor('ears', class extends AudioWorkletProcessor {
    constructor() { super(); this.n = 0; this.b = null; this.on = true; this.first = -1; this.port.onmessage = () => { this.on = false; }; }
    process(I) { const N = I.length, L = 4096; if (!this.on) { if (this.b) { this.port.postMessage({ b: this.b, n: this.n, first: this.first, end: 1 }, [this.b.buffer]); this.b = null; } return false; }
      if (!this.b) { this.b = new Float32Array(N * L); this.n = 0; if (this.first < 0) this.first = currentFrame; }
      for (let i = 0; i < N; i++) { const c = I[i][0]; if (c) this.b.set(c, i * L + this.n); }
      this.n += 128; if (this.n >= L) { this.port.postMessage({ b: this.b, n: this.n, first: this.first }, [this.b.buffer]); this.b = null; } return true; } });`;
  await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
  const node = new AudioWorkletNode(ctx, 'ears', { numberOfInputs: taps.length, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' }), zero = ctx.createGain();
  zero.gain.value = 0; node.connect(zero); zero.connect(ctx.destination);
  const R = (window.__rec = { chunks: [], first: -1, sr: ctx.sampleRate, frames: [], events: [], played: [], done: null });
  node.port.onmessage = e => { if (R.first < 0) R.first = e.data.first; if (e.data.n) R.chunks.push(e.data); if (e.data.end && R.done) R.done(); };
  AE.getMaster().connect(node, 0, 0); AE.getSfxBus().connect(node, 0, 1); AE.getMusicBus().connect(node, 0, 2);
  let eng = false, pre = false, seen = s.sfx.counts().plays;
  for (const n of ['popups', 'slide', 'pop', 'scrape', 'perfect', 'gear', 'best', 'crash', 'fall', 'splash', 'near', 'hit', 'streak', 'jump', 'land', 'chase', 'escape', 'wreck', 'gem', 'brake']) s.fx.on(n, p => R.events.push([n, ctx.currentTime, s.R.car.t, p ? JSON.parse(JSON.stringify(p)) : null]));
  const f = () => {
    if (!pre && E.pre) { pre = true; E.pre.connect(node, 0, 4); }
    const L = s.sfx.loopsNow(); if (!eng && L && L.bus) { eng = true; L.bus.connect(node, 0, 3); }
    const c = s.sfx.counts().plays; if (c > seen) { for (const x of s.sfx.played().slice(-(c - seen))) R.played.push({ ...x, clock: s.D[7] }); seen = c; }   // (clock: THE GAME's OWN — the one its rules count on: view.js#DRAWN.t)
    const q = s.snd.state(), D = s.D, K = s.R.car;
    R.frames.push([ctx.currentTime, performance.now(), D[17], D[11], D[2] - D[3], D[14], D[49], q.rev, q.engine[1], q.engine[0], q.bus, q.siren, s.drive ? s.drive.hands.level() : 1, s.R.sk.n, K.ch, K.cg, E.comps[0] ? E.comps[0].reduction : 0, E.comps[1] ? E.comps[1].reduction : 0, q.screech[0], q.scrape, D[5], q.sounding, D[7]]);
    if (!R.over) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  R.stop = () => new Promise(res => { R.over = true; R.done = res; node.port.postMessage('stop'); });
};
async function open(q, { music = true, best = null } = {}) {
  if (!b) b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(HOOK);
  await p.evaluateOnNewDocument((m, c) => { try { if (!m) localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); if (c) { localStorage.setItem('sw:lab:best', String(c[0])); localStorage.setItem('sw:lab:bestm', String(c[1])); } } catch { /* */ } }, music, best);
  await p.goto(guardUrl(`${BASE}/sideways-lab?${q}`, 'sideways-lab'), { waitUntil: 'load' });
  ok(await waitFor(p, "!!window.__sw && !!window.__sw.view && window.__sw.state() === 'ready' && window.__sw.snd.state().ready2"), `${q}: the page is ready, every sound decoded`);
  // (the first touch — the LAB tab, opened + closed: no run starts — unlocks the sound)
  await p.tap('.sw-tab'); await sleep(250); await p.tap('.sw-tab');
  ok(await waitFor(p, 'window.__sw.audio.isUnlocked()', 8000), `${q}: the sound is unlocked`);
  if (music) ok(await waitFor(p, 'window.__sw.drive.state().rate > 0', 20000), `${q}: the song is decoded`);
  await sleep(600);
  await p.evaluate(RECORD, TAPS);
  return { p, errs, close: () => ctx.close() };
}
/** the recording comes out of the page → raw/<name>.<tap>.f32 + raw/<name>.json, the m4a of its master */
async function save(t, name, more = {}, listen = null) {
  await t.p.evaluate(() => window.__rec.stop());
  const meta = await t.p.evaluate(() => { const R = window.__rec; return { sr: R.sr, first: R.first, chunks: R.chunks.length, n: R.chunks.reduce((a, c) => a + c.n, 0), frames: R.frames, events: R.events, played: R.played }; });
  for (let i = 0; i < TAPS.length; i++) {
    const fd = openSync(join(RAW, `${name}.${TAPS[i]}.f32`), 'w');
    for (let k = 0; k < meta.chunks; k += 60) {
      const s = await t.p.evaluate((i, k) => { let o = ''; for (const c of window.__rec.chunks.slice(k, k + 60)) { const u = new Uint8Array(c.b.buffer, i * 4096 * 4, c.n * 4); for (let j = 0; j < u.length; j += 0x4000) o += String.fromCharCode.apply(null, u.subarray(j, j + 0x4000)); } return btoa(o); }, i, k);
      writeSync(fd, Buffer.from(s, 'base64'));
    }
    closeSync(fd);
  }
  writeFileSync(join(RAW, `${name}.json`), JSON.stringify({ name, t0: meta.first / meta.sr, taps: TAPS, ...meta, ...more }));
  if (listen) {
    const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(meta.sr), '-ac', '1', '-i', join(RAW, `${name}.master.f32`), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', join(OUT, listen)], { encoding: 'utf8' });
    ok(r.status === 0, `${name}: → ${join(OUT, listen)} (${(meta.n / meta.sr).toFixed(1)} s)${r.stderr || ''}`);
  }
  ok(!t.errs.length, `${name}: no page error (${t.errs.slice(0, 2).join(' | ') || 'clean'})`);
  return meta;
}

async function drive(kind, music, secs = SECS) {
  const r = road(kind), name = `${kind}${music ? '' : '-off'}`;
  // (his best before this run lies on this road: NEW RECORD is due 2 / 3 of the way through — in the hot drive just before NUCLEAR: THE QUEUE)
  const w = kind === 'tunnel' ? null : ride(r.skill, r.seed, r.from, kind === 'hot' ? r.nuke - 60 : Math.floor(r.t * 0.66)), best = w ? [Math.max(10, w.at), w.metres] : null;
  console.log(`     ${name}: ${r.skill}, road ${r.seed}, from stage ${r.from + 1} — ${JSON.stringify(r)} · the best before it ${best}`);
  const t = await open(`seed=${r.seed}&from=${r.from}&look=night&panel=0`, { music, best });
  // (no ?bot= : a page's own ghost drives off as the page opens, before any touch, in silence — ours takes the wheel once the recorder runs)
  await t.p.evaluate(async k => { window.__sw.driver(k); await new Promise(r => setTimeout(r, 400)); window.__sw.start(); }, r.skill);
  ok(await waitFor(t.p, "window.__sw.state() === 'run'", 15000), `${name}: the drive starts`);
  if (kind === 'hot') await t.p.evaluate(n => { const f = () => { if (window.__sw.R.car.t >= n) window.__sw.driver(''); else requestAnimationFrame(f); }; f(); }, HANDS_OFF);
  await sleep(secs * 1000 + 700);
  const m = await save(t, name, { road: r, best }, kind === 'tunnel' ? null : `drive-${kind}${music ? '' : '-music-off'}.m4a`);
  const run = m.frames.filter(f => f[2] === 1), gaps = run.slice(1).map((f, i) => f[1] - run[i][1]).sort((x, y) => x - y), late = gaps.filter(g => g > 25).length;
  ok(gaps.length > Math.min(1000, secs * 30) && gaps[Math.floor(gaps.length / 2)] < 17.5 && late <= gaps.length * 0.02, `${name}: a steady 60 — the middle frame ${gaps[Math.floor(gaps.length / 2)].toFixed(1)} ms, ${late} of ${gaps.length} over 25 ms, the longest ${gaps.at(-1).toFixed(0)} ms`);
  const n = id => m.played.filter(p => p.id.startsWith(id)).length;
  if (kind === 'hot') ok(n('perfect-blast') >= 8 && n('nuke-ignite') >= 1 && n('whoop') >= 1, `${name}: PERFECTs (${n('perfect-blast')}), NUCLEAR (${n('nuke-ignite')}), the chase (${n('whoop')}) are in it`);
  if (kind === 'tunnel') ok(n('say-tunnel') === 1, `${name}: TUNNEL CITY is said once, at the mouth (${n('say-tunnel')})`);
  await t.close();
}

// ---- EVERY SOUND BY ITSELF, then over the engine at full pull; the moments as the game stacks them ([id, rate, gain, delay s] each)
const dB = x => 10 ** (x / 20), G = (id, d = 0) => gainOf(id, d), LEN = id => { const s = SOUNDS.find(x => x.id === id); return s.data ? s.data.s : 0.9; };
const blip = SHIMMER.map(([r, l, d]) => ['blip', r, G('blip', MIX.shimmer) * l, d]);
const MOMENTS = {
  'crash (a car)': [['car-crash', 1, G('car-crash'), 0], ['barrier-hit', 1, G('barrier-hit', MIX.after), CRASH_SND.after], ['glass', 1, G('glass', MIX.after), CRASH_SND.glassDelay]],
  'crash (the barrier)': [['barrier-hit', 1, G('barrier-hit'), 0], ['glass', 1, G('glass'), CRASH_SND.glassDelay]],
  PERFECT: [['perfect-blast-1', 1, G('perfect-blast-1'), 0], ...blip], 'PERFECT 5': [['perfect-blast-5', 1, G('perfect-blast-5'), 0], ...blip], 'PERFECT 3': [['perfect-blast-3', 1, G('perfect-blast-3'), 0], ...blip],
  'GEAR UP': [['gear-up', 1, G('gear-up'), 0], ['pop-big', 1, G('pop-big', MIX.gearPop), 0]], 'BIG GEAR': [['gear-up', 1, G('gear-up'), 0], ['double-bang', 1, G('double-bang'), 0]],
  'near miss + horn': [['near-miss', 1, G('near-miss'), 0], ['horn-car', 1, G('horn-car'), NEAR_HORN.delay]],
  'siren up close': [['siren', 1, dB(MIX.siren[1] - SOUND_DATA['siren-loop'].phone), 0]],   // (5 s: its whole loop)
  'missed jump': [['barrier-hit', MIX.clunkRate, G('barrier-hit', MIX.gapClunk), 0]],
};
const LOOPING = [['engine', 'engine-loop'], ['screech', 'screech-loop'], ['scrape', 'scrape-loop'], ['siren', 'siren-loop']];
async function single() {
  const t = await open('seed=7&look=night&panel=0', { music: false });
  const list = [...SOUNDS.filter(s => LEVEL[s.id] != null).map(s => [s.id, [[s.id, 1, G(s.id), 0]], !!(s.data && s.data.loop) || /^engine|^pop-ups|^flame|^streak/.test(s.id)]), ...Object.entries(MOMENTS)];
  const marks = await t.p.evaluate(async (list, len, on, rate) => {
    const s = window.__sw, ctx = s.audio.getContext(), nap = x => new Promise(r => setTimeout(r, x * 1000)), marks = [];
    const go = async over => { for (const [name, parts, loop] of list) { if (over && loop) continue; marks.push({ name, over, at: ctx.currentTime }); for (const [id, r, g, d] of parts) s.sfx.play(id, r, g, d); await nap(len[name] + 0.3); } };   // (each to its very end: a tail under the next one would be counted as its own)
    await go(false);
    // THE ENGINE AT FULL PULL: its own file, looped the game's way, into the game's own limiter at the table's level (no dip: the worst case a bang meets)
    const buf = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await (await fetch(on.url)).arrayBuffer()), src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.loop = true; src.loopStart = on.at; src.loopEnd = on.at + on.loop; src.playbackRate.value = rate; g.gain.value = on.gain; src.connect(g); g.connect(window.__ears.comps[1]); src.start(0, on.at);
    await nap(0.4); marks.push({ name: 'ENGINE', over: true, at: ctx.currentTime }); await nap(3);
    await go(true);
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); await nap(0.3);
    return marks;
  }, list, Object.fromEntries(list.map(([n, ps]) => [n, Math.max(...ps.map(p => LEN(p[0]) + p[3]))])), { url: 'assets/sideways/audio/engine-loop.mp3', ...SOUND_DATA['engine-loop'], gain: G('engine') }, ENGINE.hi * (ENGINE.r0 + ENGINE.span));   // (the last stage's speed)
  await save(t, 'single', { marks });
  // each loop's three laps as THIS browser decodes + loops the file
  for (const [id, file] of LOOPING) {
    const d = SOUND_DATA[file], s = await t.p.evaluate(async (url, d) => {
      const buf = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await (await fetch(url)).arrayBuffer()), o = new OfflineAudioContext(1, Math.ceil(d.loop * 3 * 48000), 48000), s = o.createBufferSource();
      s.buffer = buf; s.loop = true; s.loopStart = d.at; s.loopEnd = d.at + d.loop; s.connect(o.destination); s.start(0, d.at);
      const u = new Uint8Array((await o.startRendering()).getChannelData(0).buffer); let q = ''; for (let j = 0; j < u.length; j += 0x4000) q += String.fromCharCode.apply(null, u.subarray(j, j + 0x4000)); return btoa(q);
    }, `assets/sideways/audio/${file}.mp3`, d);
    writeFileSync(join(RAW, `loop.${id}.f32`), Buffer.from(s, 'base64'));
  }
  writeFileSync(join(RAW, 'loops.json'), JSON.stringify(Object.fromEntries(LOOPING.map(([id, f]) => [id, SOUND_DATA[f].loop]))));
  await t.close();
}

try {
  if (want('single')) await single();
  for (const kind of ['easy', 'hot']) for (const music of [true, false]) if (want(`${kind}${music ? '' : '-off'}`)) await drive(kind, music);
  if (want('tunnel-off')) await drive('tunnel', false, 34);
} finally { if (b) await b.close(); }
if (existsSync(join(RAW, 'single.json'))) {
  const py = spawnSync('python', ['-P', '-E', join(fileURLToPath(new URL('.', import.meta.url)), 'sideways-ears.py'), OUT, FF], { stdio: 'inherit' });
  ok(py.status === 0, 'THE MEASURING: every answer is as ordered (sideways-ears.py)');
}
console.log(`${checks - fails.length} of ${checks} checks${fails.length ? ` — ${fails.length} FAILED:\n  ${fails.join('\n  ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
