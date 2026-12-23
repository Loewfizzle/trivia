// LIGHTS OUT P8 — THE SOUND in a real browser (docs/lightsout.md "THE SOUND"). It starts its OWN static server on a free port (no emulators, no net).
//   node tests/integration/lightsout-sound.mjs "<chromium>"                     THE CHECKS: a real local run hears its gun, its hits, the wave's start ·
//        the switch · ?sound=0 = no source ever starts · a reload mid-wave starts nothing old · the loops' seams
//   … --mix [--wav=<dir>] [--json=<file>] [--secs=30] [--guns=railgun,laser]   THE MIX MEASURED (offline: the machine's speed changes nothing): the cues of
//        real play (the engine + four bots with every gadget at level 3, wave 10, THE OVERLORD, 64 aliens held) through THE PLAYER's own graph in an
//        OfflineAudioContext, once whole + once a stem → the peak, the voices, each warning over everything else while it sounds, your gun under them
//   … --speed [--secs=20]                              60 fps at 4× CPU with the sound ON + ZERO GARBAGE (a TIMING run: alone on the machine)
// No agent can hear: these are numbers; only the owner's ears pass the mix.
import puppeteer from './kit/puppeteer.mjs';
import { settle } from './kit/settle.mjs';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2), flag = n => argv.includes(`--${n}`), val = n => (argv.find(a => a.startsWith(`--${n}=`)) || '').slice(n.length + 3);
const MIX = flag('mix'), SPEED = flag('speed'), SECS = Number(val('secs')) || (MIX ? 30 : 20);
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const free = () => new Promise(r => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });

const PORT = await free(), BASE = `http://localhost:${PORT}`;
const server = spawn(process.execPath, [fileURLToPath(new URL('../../scripts/serve.mjs', import.meta.url)), String(PORT)], { stdio: 'ignore' });
let b = null;
const bye = async code => { try { if (b) await b.close(); } catch { /* gone */ } server.kill(); process.exit(code); };
process.on('SIGINT', () => bye(1)); process.on('SIGTERM', () => bye(1));
await settle(() => fetch(`${BASE}/lightsout-lab`).then(r => r.ok), v => v, 20000);
b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 900000, timing: SPEED, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });

/** the page, with every source start written down: __src = { all: [{ at, s }], n } */
async function open(q, { dpr = 2, page = null } = {}) {
  const p = page || await (await b.createBrowserContext()).newPage(), errs = [];
  if (!page) {
    p.on('pageerror', e => errs.push(String(e.message || e)));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => {
      window.__src = [];
      const st = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (w = 0, o = 0) { window.__src.push({ at: performance.now(), s: this.buffer ? this.buffer.duration : 0, loop: this.loop, o }); return st.apply(this, arguments); };
    });
  }
  await p.goto(`${BASE}/lightsout-lab?${q}`, { waitUntil: 'load' });
  return { p, errs, close: () => p.browserContext().close() };
}
const ev = (t, js) => t.p.evaluate(js);
/** (a source that is not the engine's own silent unlock blip) */
const REAL = '__src.filter(s => s.s > 0.2)';

/* ============================================================ THE MIX (in the page) ============================================================ */
/** real play, recorded as the cues ask for it: [t (s), kind (0 play · 1 loop · 2 stop), id, k, pan, at / slot, offset / on] a call, by frame */
async function rig() {
  const [E, T, B, C, X, S, BO] = await Promise.all(['engine', 'tuning', 'lab-bench', 'cues', 'sfx', 'sounds', 'bot'].map(n => import(`/js/games/lightsout/${n}.js`)));
  const DT = 0.016, FR = 48000, HOLD_HP = 1e6;
  /** `crowd` = THE BUSIEST: 64 aliens held (their real wave-10 health), four brutes among them (wave 9's own share), an overlord that never dies, four troopers that never stay hurt */
  function record({ gun, secs, crowd, seed = 5 }) {
    const W = E.resetState(E.createState(), seed, 4, E.labOf(10)), inp = new Uint8Array(4), mem = [0, 1, 2, 3].map(i => BO.botMemory(i === 0 ? gun & 1 : i & 1, BO.PROFILES.decent, seed + i));
    const calls = [], sink = { play: (id, k, pan, at, off) => { calls.push([t, 0, id, k, pan, at, off]); return true; }, loop: (id, slot, on, k, pan) => { calls.push([t, 1, id, k, pan, slot, on]); return true; }, stop: id => { calls.push([t, 2, id]); }, quiet() {} };
    let t = 0; const cues = C.createCues(sink, { impact: S.CRASH_IMPACT });
    const step = () => { for (let i = 0; i < 4; i++) inp[i] = BO.botInput(W, i, mem[i], 2); E.stepInto(W, inp); };
    while (W.ph === E.PH_OPEN) step();
    // every gadget + the heaviest gun, on all four; the seat's own gun last (your ear = seat 0)
    for (let i = 0; i < 4; i++) for (const id of B.HEAVY_BUILD) E.giveCard(W, i, T.CARDS.findIndex(c => c.id === id));
    if (gun > 1) E.giveCard(W, 0, T.CARDS.findIndex(c => c.id === (gun === 2 ? 'minigun' : 'shotgun')));
    const hp = [0, 0, 0], sp = [0, 0, 0]; let q = 0, alive = 0, ticks = 0;
    const licence = () => {
      for (let i = 0; i < 4; i++) if (W.tst[i] === E.UP) W.thp[i] = W.tmhp[i];
      if (!crowd || W.ph !== E.PH_WAVE) return;
      for (let a = 0; a < 64; a++) if (W.aon[a] && W.akd[a] < 3) { const k = W.akd[a]; if (W.amx[a] > hp[k]) hp[k] = W.amx[a]; sp[k] = W.asp[a]; }
      if (W.boss) W.ahp[W.boss - 1] = Math.max(W.ahp[W.boss - 1], W.amx[W.boss - 1] >> 2);   // (it never dies: below half it slams + casts at its quickest)
      const share = T.HP_SCALE[3] * (100 + T.ALIEN.hpPer * 9) / 1e4;
      for (let a = 0; a < 64; a++) {
        if (W.aon[a]) continue;
        let br = 0; for (let c = 0; c < 64; c++) if (W.aon[c] && W.akd[c] === E.K_BRUTE) br++;
        const k = br < 4 ? E.K_BRUTE : ++q % 2 ? E.K_SWARMER : E.K_WALKER, D = [T.WALKER, T.SWARMER, T.BRUTE][k], z = (q * 97) % 4;
        W.aon[a] = 1; W.akd[a] = k; W.ast[a] = E.A_DROP; W.atm[a] = T.ALIEN.drop; W.acd[a] = 0; W.atg[a] = -1; W.asr[a] = ++W.serial; W.alive++;
        W.ahp[a] = W.amx[a] = hp[k] || Math.round(D.hp * share); W.asp[a] = sp[k] || Math.floor(D.speed * T.FP / 20);
        // (they arrive round the edge of the roof's middle, as from the beam points)
        W.ax[a] = (z < 2 ? 40 + (q * 53) % (T.ARENA.w - 80) : z === 2 ? 30 : T.ARENA.w - 30) * T.FP; W.ay[a] = (z === 0 ? 40 : z === 1 ? T.ARENA.h - 40 : 40 + (q * 71) % (T.ARENA.h - 80)) * T.FP;
      }
    };
    for (let i = 0; i < 160; i++) { step(); licence(); }   // (the overlord is down, the crowd stands)
    const base = W.tick; cues.frame(W, 0, 0); cues.n.fill(0); calls.length = 0;
    const N = Math.round(secs / DT);
    for (let f = 0; f < N; f++) {
      t = f * DT;
      while ((W.tick - base) * 50 <= t * 1000 && !W.over) { step(); licence(); alive += W.alive; ticks++; }
      cues.frame(W, 0, t * 1000);
    }
    return { calls, count: cues.count(), alive: alive / ticks, secs, gun: W.tgun[0], over: W.over };
  }
  const WARN = ['brute-charge', 'overlord-slam', 'player-hurt'];
  const tagOf = (id, k, slot) => (slot === 0 || ((id === 'railgun' || id === 'shotgun') && k === 1) ? 'own' : id === 'player-hurt' ? (k === 1 ? id : 'front') : WARN.includes(id) ? id : S.SOUNDS[S.BY[id]].front ? 'front' : 'rest');
  const STEMS = ['own', ...WARN, 'front', 'rest'];
  /** the calls through THE PLAYER → { L, R, starts: [[t, id, k]], stats } ; stem = only that part is heard, the limiter + the ceiling out of the way (linear) */
  async function render(rec, stem = null) {
    const ctx = new OfflineAudioContext(2, Math.ceil(rec.secs * FR), FR), bus = ctx.createGain(); bus.connect(ctx.destination);
    let tag = '';
    if (stem) {
      ctx.createDynamicsCompressor = ctx.createWaveShaper = () => ctx.createGain();
      const make = ctx.createBufferSource.bind(ctx);
      ctx.createBufferSource = () => { const s = make(), on = tag === stem, go = s.connect.bind(s); s.connect = d => { if (on) go(d); else { const g = ctx.createGain(); g.gain.value = 0; go(g); g.connect(d); } }; return s; };
    }
    const no = () => () => {}, snd = X.createSfx({ eng: { getContext: () => ctx, getSfxBus: () => bus, isUnlocked: () => true, audioUnlocked: () => true, audioHushed: () => false, onUnlock: no, onHush: no, onRebuild: no, effectsOn: () => true, holdBed: no } });
    snd.load();
    for (const end = performance.now() + 20000; !snd.ready() && performance.now() < end;) await new Promise(r => setTimeout(r, 20));
    if (!snd.ready()) throw new Error('the files did not decode');
    const N = Math.round(rec.secs / DT), starts = [], voices = []; let i = 0;
    const frame = f => {
      const t = f * DT;
      for (; i < rec.calls.length && rec.calls[i][0] <= t + 1e-6; i++) {
        const [, kind, id, k, pan, a, o] = rec.calls[i];
        tag = kind === 1 ? tagOf(id, k, a) : kind === 0 ? tagOf(id, k, -1) : '';
        if (kind === 0) { if (snd.play(id, k, pan, a, o)) starts.push([t + a, id, k, tag, o]); } else if (kind === 1) snd.loop(id, a, o, k, pan); else snd.stop(id);
      }
      if (!stem && f % 4 === 0) voices.push(snd.stats().voices);
      if (f + 1 < N) ctx.suspend((f + 1) * DT).then(() => { frame(f + 1); ctx.resume(); });
    };
    frame(0);
    const out = await ctx.startRendering();
    return { L: out.getChannelData(0), R: out.getChannelData(1), starts, voices, stats: snd.stats() };
  }
  /** through a phone's speaker: a 200 Hz high-pass (12 dB an octave), in place */
  function phone(x) {
    const w = 2 * Math.PI * 200 / FR, c = Math.cos(w), al = Math.sin(w) / Math.SQRT2, a0 = 1 + al, b0 = (1 + c) / 2 / a0, b1 = -(1 + c) / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0, y = new Float32Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
    return y;
  }
  const dB = v => 10 * Math.log10(v + 1e-12), pick = (a, q) => { const z = [...a].sort((x, y) => x - y); return z.length ? z[Math.min(z.length - 1, Math.floor(z.length * q))] : null; };
  const rms = (sig, from, len) => { const [L, R] = sig, a = Math.max(0, Math.round(from * FR)), z = Math.min(L.length, a + Math.round(len * FR)); let s = 0; for (let i = a; i < z; i++) s += L[i] * L[i] + R[i] * R[i]; return dB(s / Math.max(1, 2 * (z - a))); };
  let wav = null;
  async function mix(cfg) {
    const rec = record(cfg), full = await render(rec), stems = {}, wide = {};
    for (const s of STEMS) { const r = await render(rec, s); wide[s] = [r.L, r.R]; stems[s] = [phone(r.L), phone(r.R)]; }
    let peak = 0; for (let i = 0; i < full.L.length; i++) { const a = Math.abs(full.L[i]), c = Math.abs(full.R[i]); if (a > peak) peak = a; if (c > peak) peak = c; }
    /** the rest = everything but the three warnings (two at once are both warnings) · `every` = truly everything else */
    const others = (set, w, every = false) => { const o = [new Float32Array(set.own[0].length), new Float32Array(set.own[0].length)]; for (const s of STEMS) if (s !== w && (every || !WARN.includes(s))) for (let c = 0; c < 2; c++) { const x = set[s][c], y = o[c]; for (let i = 0; i < y.length; i++) y[i] += x[i]; } return o; };
    const warn = {}, LEN = { 'brute-charge': 1, 'overlord-slam': 0.6, 'player-hurt': 0.4 };
    for (const w of WARN) {
      const at = full.starts.filter(s => s[1] === w && s[3] === w && s[4] < 0.1 && s[0] + LEN[w] < rec.secs), oP = others(stems, w), oW = others(wide, w), oE = others(stems, w, true), len = LEN[w];
      const over = at.map(s => rms(stems[w], s[0], len) - rms(oP, s[0], len)), overW = at.map(s => rms(wide[w], s[0], len) - rms(oW, s[0], len)), soft = at.map(s => rms(stems[w], s[0], len) - rms(stems.rest, s[0], len)), gun = at.map(s => rms(stems[w], s[0], len) - rms(stems.own, s[0], len));
      warn[w] = { n: at.length, asked: rec.calls.filter(c => c[1] === 0 && c[2] === w).length, level: pick(at.map(s => rms(stems[w], s[0], len)), 0.5), min: pick(over, 0), p10: pick(over, 0.1), med: pick(over, 0.5), medWide: pick(overW, 0.5), medEvery: pick(at.map(s => rms(stems[w], s[0], len) - rms(oE, s[0], len)), 0.5), overAliens: pick(soft, 0.5), overGun: pick(gun, 0.5), k: at.map(s => +s[2].toFixed(2)), each: over.map(v => +v.toFixed(1)) };
    }
    // YOUR GUN: its loudest 400 ms windows (p90), against the same of each warning
    const win = []; for (let t = 0; t + 0.4 < rec.secs; t += 0.1) win.push(rms(stems.own, t, 0.4));
    const n = rec.count, asks = id => rec.calls.filter(c => c[1] === 0 && c[2] === id).length, pl = full.stats.played;
    // the busiest 20 s: where most sounds start
    const L20 = Math.min(20, rec.secs); let best = 0, bs = -1; for (let t = 0; t + L20 <= rec.secs; t += 0.5) { const c = full.starts.filter(s => s[0] >= t && s[0] < t + L20).length; if (c > bs) { bs = c; best = t; } }
    wav = { L: full.L.subarray(best * FR | 0, (best + L20) * FR | 0), R: full.R.subarray(best * FR | 0, (best + L20) * FR | 0) };
    return { gun: T.GUNS[rec.gun].id, alive: rec.alive, over: rec.over, peak: 20 * Math.log10(peak), loud: rms([full.L, full.R], 0, rec.secs), voices: full.voices.reduce((x, y) => x + y, 0) / full.voices.length, voicesMax: Math.max(...full.voices),
      own: { p90: pick(win, 0.9), med: pick(win, 0.5) }, warn,
      hits: { real: n.hit / rec.secs, asked: asks('alien-hit') / rec.secs, heard: (pl['alien-hit'] || 0) / rec.secs }, deaths: { real: n.death / rec.secs, asked: asks('alien-death') / rec.secs, heard: (pl['alien-death'] || 0) / rec.secs },
      starts: full.starts.length / rec.secs, ducks: full.stats.ducks / rec.secs, counts: n, played: pl, refused: full.stats.refused };
  }
  /** the busiest 20 s of the last mix, 16-bit → base64 (a chunk a call) */
  const wavOf = () => { const n = wav.L.length, o = new Int16Array(n * 2); for (let i = 0; i < n; i++) { o[i * 2] = Math.round(wav.L[i] * 32767); o[i * 2 + 1] = Math.round(wav.R[i] * 32767); } const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
  /** a loop's seam: the step over it against the file's own steps · the 20 ms before it against the 20 ms after it */
  async function seams() {
    const out = {}, ctx = new OfflineAudioContext(1, 128, FR);
    const kit = await import('/js/audio/sfx-kit.js');
    for (const s of S.SOUNDS) if (s.loop) {
      const b = await ctx.decodeAudioData(await (await fetch(X.urlOf(s.file))).arrayBuffer()), x = b.getChannelData(0), lead = kit.leadIn(b), a = Math.round((s.loop[0] + lead) * FR), z = Math.round((s.loop[1] + lead) * FR), d = [];
      for (let i = a + 1; i < z; i++) d.push(Math.abs(x[i] - x[i - 1]));
      const e = (f, n) => { let q = 0; for (let i = f; i < f + n; i++) q += x[i] * x[i]; return dB(q / n); }, W20 = 960, env = []; for (let i = a; i + W20 < z; i += W20) env.push(e(i, W20));
      out[s.id] = { step: Math.abs(x[a] - x[z - 1]), p99: pick(d, 0.99), before: e(z - W20, W20), after: e(a, W20), lo: Math.min(...env), hi: Math.max(...env), head: b.duration >= s.loop[1] + lead };
    }
    return out;
  }
  window.__rig = { mix, wavOf, seams, record };
  return true;
}

if (MIX) {
  const t = await open('local=1&sound=0');
  await settle(() => ev(t, "!!document.querySelector('#app .lo-lobby')"), v => v);
  await ev(t, rig);
  const GUNS = { railgun: 0, laser: 1, minigun: 2, shotgun: 3 }, want = val('guns') ? val('guns').split(',') : Object.keys(GUNS), all = [], f = v => (v == null ? '—' : v.toFixed(1));
  for (const [name, crowd] of [['THE BUSIEST (64 held)', true], ['A REAL WAVE 10', false]]) for (const g of want) {
    const r = await t.p.evaluate(c => window.__rig.mix(c), { gun: GUNS[g], secs: SECS, crowd });
    all.push({ name, ...r });
    console.log(`\n${name} · ${r.gun} — ${f(r.alive)} aliens on average, ${f(r.starts)} sounds started a second`);
    console.log(`     peak ${f(r.peak)} dBFS · loudness ${f(r.loud)} dBFS · voices ${f(r.voices)} on average, ${r.voicesMax} at most · your gun ${f(r.own.p90)} dBFS (its loudest) · ducks a second ${f(r.ducks)}`);
    console.log(`     hits a second: ${f(r.hits.real)} real → ${f(r.hits.asked)} asked → ${f(r.hits.heard)} heard · deaths ${f(r.deaths.real)} → ${f(r.deaths.asked)} → ${f(r.deaths.heard)}`);
    for (const [w, q] of Object.entries(r.warn)) console.log(`     ${w.padEnd(14)} ${q.n} heard of ${q.asked} · at ${f(q.level)} dBFS · over the rest: worst ${f(q.min)}, p10 ${f(q.p10)}, median ${f(q.med)} dB (all bands ${f(q.medWide)} · with the other warnings in the rest ${f(q.medEvery)}) · over the aliens' side ${f(q.overAliens)} · over your gun ${f(q.overGun)}\n${flag('each') ? `         each ${q.each.join(' ')}\n         k    ${q.k.join(' ')}\n` : ''}`.trimEnd());
    if (flag('counts')) console.log('    ', JSON.stringify({ counts: r.counts, played: r.played, refused: r.refused }));
    ok(r.peak <= -1, `MIX (${name} · ${r.gun}): no clipping — the peak ${f(r.peak)} dBFS (the line: −1)`);
    for (const [w, q] of Object.entries(r.warn)) if (q.n) {
      ok(q.med >= 6, `MIX (${name} · ${r.gun}): ${w} stands ${f(q.med)} dB over the rest while it sounds (the median of ${q.n}; a phone's band, 200 Hz up; the line: +6)`);
      ok(q.level - r.own.p90 >= 9, `MIX (${name} · ${r.gun}): your gun at its loudest sits ${f(q.level - r.own.p90)} dB under ${w} (the line: 9)`);
    }
    if (crowd && val('wav')) {
      mkdirSync(val('wav'), { recursive: true });
      const pcm = Buffer.from(await t.p.evaluate(() => window.__rig.wavOf()), 'base64'), h = Buffer.alloc(44);
      h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
      const file = join(resolve(val('wav')), `busiest-${r.gun}.wav`); writeFileSync(file, Buffer.concat([h, pcm])); console.log('     wav', file);
    }
  }
  if (val('json')) writeFileSync(val('json'), JSON.stringify(all, null, 1));
  ok(!t.errs.length, `MIX: no page error (${t.errs[0] || 'clean'})`);
  await t.close();
}

console.log(`${checks} checks, ${fails.length} failed`); for (const f of fails) console.log('  FAIL', f);
await bye(fails.length ? 1 : 0);
