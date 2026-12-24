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
    const W = E.resetState(E.createState(), seed, 4, E.labOf(crowd ? 10 : 9)), inp = new Uint8Array(4), mem = [0, 1, 2, 3].map(i => BO.botMemory(i === 0 ? gun & 1 : i & 1, BO.PROFILES.decent, seed + i));
    const calls = [], sink = { play: (id, k, pan, at, off) => { calls.push([t, 0, id, k, pan, at, off]); return true; }, loop: (id, slot, on, k, pan) => { calls.push([t, 1, id, k, pan, slot, on]); return true; }, stop: id => { calls.push([t, 2, id]); }, quiet() {} };
    let t = 0; const cues = C.createCues(sink, { impact: S.CRASH_IMPACT });
    const step = () => { for (let i = 0; i < 4; i++) inp[i] = BO.botInput(W, i, mem[i], 2); E.stepInto(W, inp); };
    while (W.ph === E.PH_OPEN) step();
    // every gadget + the heaviest gun, on all four; the seat's own gun last (your ear = seat 0)
    for (let i = 0; i < 4; i++) for (const id of crowd ? B.HEAVY_BUILD : ['heavy', 'rapid', 'tough', 'nano', 'grenades', 'drones', 'turret', 'barrier']) E.giveCard(W, i, T.CARDS.findIndex(c => c.id === id));
    if (gun > 1) E.giveCard(W, 0, T.CARDS.findIndex(c => c.id === (gun === 2 ? 'minigun' : 'shotgun')));
    const low = [0, 0, 0, 0], hp = [0, 0, 0], sp = [0, 0, 0]; let q = 0, alive = 0, ticks = 0;
    const licence = () => {
      if (!crowd) return;
      for (let i = 0; i < 4; i++) { if (W.tst[i] === E.UP) { W.thp[i] = W.tmhp[i]; low[i] = 0; } else if (++low[i] > 20) { W.tst[i] = E.UP; W.thp[i] = W.tmhp[i]; W.tin[i] = 0; } }   // (down = up again a second later)
      if (W.ph !== E.PH_WAVE) return;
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
    // (a warning measured whole: from its start, never one its brute's death cut short)
    const warn = {}, LEN = { 'brute-charge': 1, 'overlord-slam': 0.6, 'player-hurt': 0.4 };
    for (const w of WARN) {
      const at = full.starts.filter(s => s[1] === w && s[3] === w && s[4] < 0.1 && s[0] + LEN[w] < rec.secs && !rec.calls.some(c => c[1] === 2 && c[2] === w && c[0] > s[0] && c[0] < s[0] + LEN[w] - 0.05)), oP = others(stems, w), oW = others(wide, w), oE = others(stems, w, true), len = LEN[w];
      const over = at.map(s => rms(stems[w], s[0], len) - rms(oP, s[0], len)), overW = at.map(s => rms(wide[w], s[0], len) - rms(oW, s[0], len)), soft = at.map(s => rms(stems[w], s[0], len) - rms(stems.rest, s[0], len)), gun = at.map(s => rms(stems[w], s[0], len) - rms(stems.own, s[0], len));
      warn[w] = { n: at.length, asked: rec.calls.filter(c => c[1] === 0 && c[2] === w).length, level: pick(at.map(s => rms(stems[w], s[0], len)), 0.5), min: pick(over, 0), p10: pick(over, 0.1), med: pick(over, 0.5), medWide: pick(overW, 0.5), medEvery: pick(at.map(s => rms(stems[w], s[0], len) - rms(oE, s[0], len)), 0.5), overAliens: pick(soft, 0.5), overGun: pick(gun, 0.5), k: at.map(s => +s[2].toFixed(2)), each: over.map(v => +v.toFixed(1)) };
    }
    // YOUR GUN: its loudest 400 ms windows (p90), against the same of each warning
    const win = []; for (let t = 0; t + 0.4 < rec.secs; t += 0.1) win.push(rms(stems.own, t, 0.4));
    const n = rec.count, asks = id => rec.calls.filter(c => c[1] === 0 && c[2] === id).length, pl = full.stats.played;
    // the busiest 20 s: where most sounds start
    const L20 = Math.min(20, rec.secs); let best = 0, bs = -1; for (let t = 0; t + L20 <= rec.secs; t += 0.5) { const c = full.starts.filter(s => s[0] >= t && s[0] < t + L20).length; if (c > bs) { bs = c; best = t; } }
    wav = { L: full.L.subarray(best * FR | 0, (best + L20) * FR | 0), R: full.R.subarray(best * FR | 0, (best + L20) * FR | 0) };
    return { gun: T.GUNS[rec.gun].id, alive: rec.alive, over: rec.over, peak: 20 * Math.log10(peak), loud: rms([full.L, full.R], 0, rec.secs), voices: full.voices.reduce((x, y) => x + y, 0) / full.voices.length, voicesMax: full.stats.max,
      own: { p90: pick(win, 0.9), med: pick(win, 0.5) }, restLoud: rms(stems.rest, 0, rec.secs), ownLoud: rms(stems.own, 0, rec.secs), warn,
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
  for (const [name, crowd] of [['THE BUSIEST (64 held)', true], ['A REAL WAVE 9', false]]) for (const g of want) {
    const r = await t.p.evaluate(c => window.__rig.mix(c), { gun: GUNS[g], secs: SECS, crowd });
    all.push({ name, ...r });
    console.log(`\n${name} · ${r.gun} — ${f(r.alive)} aliens on average, ${f(r.starts)} sounds started a second`);
    console.log(`     peak ${f(r.peak)} dBFS · loudness ${f(r.loud)} dBFS · voices ${f(r.voices)} on average, ${r.voicesMax} at most · your gun ${f(r.ownLoud)} dBFS (its loudest ${f(r.own.p90)}) beside the aliens + the team at ${f(r.restLoud)} · ducks a second ${f(r.ducks)}`);
    console.log(`     hits a second: ${f(r.hits.real)} real → ${f(r.hits.asked)} asked → ${f(r.hits.heard)} heard · deaths ${f(r.deaths.real)} → ${f(r.deaths.asked)} → ${f(r.deaths.heard)}`);
    for (const [w, q] of Object.entries(r.warn)) console.log(`     ${w.padEnd(14)} ${q.n} heard of ${q.asked} · at ${f(q.level)} dBFS · over the rest: worst ${f(q.min)}, p10 ${f(q.p10)}, median ${f(q.med)} dB (all bands ${f(q.medWide)} · with the other warnings in the rest ${f(q.medEvery)}) · over the aliens' side ${f(q.overAliens)} · over your gun ${f(q.overGun)}\n${flag('each') ? `         each ${q.each.join(' ')}\n         k    ${q.k.join(' ')}\n` : ''}`.trimEnd());
    if (flag('counts')) console.log('    ', JSON.stringify({ counts: r.counts, played: r.played, refused: r.refused }));
    ok(r.peak <= -1, `MIX (${name} · ${r.gun}): no clipping — the peak ${f(r.peak)} dBFS (the line: −1)`);
    for (const [w, q] of Object.entries(r.warn)) if (q.n) {
      ok(q.med >= 6, `MIX (${name} · ${r.gun}): ${w} stands ${f(q.med)} dB over the rest while it sounds (the median of ${q.n}; a phone's band, 200 Hz up; the line: +6)`);
      ok(q.overGun >= 9, `MIX (${name} · ${r.gun}): your gun sits ${f(q.overGun)} dB under ${w} while it sounds (the line: 9; its loudest anywhere against it: ${f(q.level - r.own.p90)})`);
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

/* ============================================================ THE CHECKS ============================================================ */
if (!MIX && !SPEED) {
  /** the lobby → a tap (the first touch unlocks the engine) → every file decoded */
  const lobby = async q => {
    const t = await open(q);
    await settle(() => ev(t, "!!document.querySelector('#app .lo-lobby') && !!window.__lo.snd"), v => v);
    return t;
  };
  const button = (t, words) => ev(t, `(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === ${JSON.stringify(words)} && x.offsetParent); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, right: innerWidth - r.right, top: r.top, bottom: r.bottom }; })()`);
  const tap = async (t, words) => { const r = await settle(() => button(t, words), v => v); await t.p.touchscreen.tap(r.x, r.y); return r; };
  const W = 'window.__lo.net && window.__lo.net.L && window.__lo.net.L.P', played = id => `((window.__lo.snd.stats().played['${id}']) || 0)`;

  // ---- A REAL RUN on this phone (the bot's brain on the thumb), the railgun
  {
    const t = await lobby('local=1&auto=1&gun=0&seed=5&sound=1&look=day');
    ok((await ev(t, `${REAL}.length`)) === 0, 'A RUN: before any touch nothing sounds');
    const bt = await settle(() => button(t, 'SOUND ON'), v => v);
    ok(bt && bt.h >= 44, `THE SWITCH: SOUND ON in the lobby, ${bt && Math.round(bt.w)} × ${bt && Math.round(bt.h)} pt`);
    await t.p.touchscreen.tap(195, 8);   // (an empty spot: any first touch unlocks)
    ok(await settle(() => ev(t, 'window.__lo.snd.ready()'), v => v), 'A RUN: the first touch → all 22 files are decoded');
    await tap(t, 'START PRACTICE');
    ok(await settle(() => ev(t, `${W} && ${played('wave-start')} > 0`), v => v, 60000), 'A RUN: the wave\'s start is heard');
    ok(await settle(() => ev(t, `${played('railgun')} >= 3 && ${played('alien-hit')} >= 3 && ${played('alien-death')} >= 1 && ${played('beam-drop')} >= 1`), v => v, 60000), 'A RUN: its gun, its hits, a death, the beams are heard');
    const r = await ev(t, `(() => { const s = window.__lo.snd.stats(), n = window.__lo.cues.count(), P = ${W}; return { played: s.played, refused: s.refused, n, max: s.max, tick: P.tick, src: ${REAL}.length }; })()`);
    ok(r.played.railgun + (r.refused.railgun || 0) <= r.n.shot && r.n.shot <= r.tick / 15 + 1, `A RUN: never a shot twice (${r.n.shot} shots in ${(r.tick / 20).toFixed(1)} s, ${r.played.railgun} heard)`);
    ok(r.played['wave-start'] === 1, 'A RUN: one start of the wave');
    console.log('    ', JSON.stringify(r));
    // the switch in the run: off = silence at once, no source starts any more · on = the run is heard again, nothing old
    const sb = await tap(t, 'SOUND ON');
    ok(sb.w >= 44 && sb.h >= 44 && sb.right >= 0, `THE SWITCH in the run: ${Math.round(sb.w)} × ${Math.round(sb.h)} pt, ${Math.round(sb.right)} from the edge`);
    const off = await ev(t, `({ n: ${REAL}.length, tick: ${W}.tick, stored: localStorage.getItem('lo:sound'), shots: ${W}.tft[0] })`);
    await settle(() => ev(t, `${W}.tick - ${off.tick} > 100 && ${W}.tft[0] > ${off.shots}`), v => v, 60000);   // (the full watch: 5 s of play with shots)
    const after = await ev(t, `({ n: ${REAL}.length, v: window.__lo.snd.stats().voices })`);
    ok(after.n === off.n && after.v === 0 && off.stored === '0', `THE SWITCH off: 5 s of play with shots, ${after.n - off.n} sources start, ${after.v} voices; kept on this phone`);
    await tap(t, 'SOUND OFF');
    ok(await settle(() => ev(t, `${REAL}.length > ${after.n}`), v => v), 'THE SWITCH on again: the run is heard');
    ok((await ev(t, played('wave-start'))) === 1 && (await ev(t, "localStorage.getItem('lo:sound')")) === '1', 'THE SWITCH on again: nothing old (the wave\'s start is not played again)');
    // THE FIRST LOOK AT A RUN IN FULL SWING (what a reload does: the memory is empty, the world is not): nothing old is asked for
    await settle(() => ev(t, `${W}.alive >= 4`), v => v, 60000);
    const old = await ev(t, `(() => { const s = window.__lo.snd, C = window.__lo.cues, asks = [], real = s.play; s.play = (id, k, p, a, o) => { asks.push(id); return real(id, k, p, a, o); }; C.reset(); const L = window.__lo.net.L; C.frame(L.P, 0, performance.now()); C.frame(L.P, 0, performance.now()); s.play = real; return { asks, alive: L.P.alive, wave: L.P.wave }; })()`);
    ok(old.asks.length === 0, `A FRESH EAR on a run in full swing (${old.alive} aliens, wave ${old.wave}): asks for nothing old (${old.asks.join(', ') || 'none'})`);
    // A RELOAD mid-wave: the page is new, and until it plays again nothing sounds
    await open('local=1&auto=1&gun=0&seed=5&look=day', { page: t.p });
    await settle(() => ev(t, "!!document.querySelector('#app .lo-lobby') && !!window.__lo.snd"), v => v);
    await t.p.touchscreen.tap(195, 8);
    await settle(() => ev(t, 'window.__lo.snd.ready()'), v => v);
    ok((await ev(t, `${REAL}.length`)) === 0, 'A RELOAD mid-wave: the page is back, unlocked, every file ready — and no old sound started');
    ok(!t.errs.length, `A RUN: no page error (${t.errs[0] || 'clean'})`);
    await t.close();
  }
  // ---- THE LASER (a trooper who stands: the bot brain would take the railgun): on with its beam, off with it, off with the page
  {
    const t = await lobby('local=1&gun=1&seed=5&sound=1&look=day');
    await t.p.touchscreen.tap(195, 8);
    await settle(() => ev(t, 'window.__lo.snd.ready()'), v => v);
    await tap(t, 'START PRACTICE');
    ok(await settle(() => ev(t, "window.__lo.snd.stats().loops[0] === 'laser'"), v => v, 60000), 'THE LASER: a loop while the beam is on');
    ok(await settle(() => ev(t, 'window.__lo.snd.stats().loops[0] === null'), v => v, 60000), 'THE LASER: … and off when it is off');
    await settle(() => ev(t, "window.__lo.snd.stats().loops[0] === 'laser'"), v => v, 60000);
    await ev(t, "(Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }), document.dispatchEvent(new Event('visibilitychange')), 0)");
    ok((await ev(t, 'window.__lo.snd.stats().loops.filter(Boolean).length')) === 0, 'A HIDDEN PAGE: the beam stops with it');
    ok(!t.errs.length, `THE LASER: no page error (${t.errs[0] || 'clean'})`);
    await t.close();
  }
  // ---- ?sound=0: no source ever starts, no file is fetched
  {
    const t = await open('local=1&auto=1&gun=0&seed=5&sound=0&look=day'), got = [];
    t.p.on('request', q => { if (/audio\/lightsout/.test(q.url())) got.push(q.url()); });
    await settle(() => ev(t, "!!document.querySelector('#app .lo-lobby') && !!window.__lo.snd"), v => v);
    await t.p.touchscreen.tap(195, 8);
    await tap(t, 'START PRACTICE');
    await settle(() => ev(t, `${W} && ${W}.tick > 300 && ${W}.tft[0] > 0`), v => v, 60000);
    const r = await ev(t, `({ n: ${REAL}.length, tick: ${W}.tick, kills: ${W}.serial, stored: localStorage.getItem('lo:sound') })`);
    ok(r.n === 0 && r.tick > 300 && !got.length, `?sound=0: ${(r.tick / 20).toFixed(0)} s of play, ${r.n} sources started, ${got.length} files fetched`);
    ok(r.stored === null, '?sound=0: for this visit only (the phone\'s own switch is untouched)');
    await t.close();
  }
  // ---- THE LOOPS' SEAMS (the decoded files)
  {
    const t = await open('local=1&sound=0');
    await settle(() => ev(t, "!!document.querySelector('#app .lo-lobby')"), v => v);
    await ev(t, rig);
    const s = await t.p.evaluate(() => window.__rig.seams());
    for (const [id, q] of Object.entries(s)) ok(q.step <= q.p99 * 1.5 && Math.abs(q.before - q.after) <= q.hi - q.lo && q.head, `THE SEAM of ${id}: the step over it ${q.step.toFixed(4)} (its own 99th percentile ${q.p99.toFixed(4)}), 20 ms before ${q.before.toFixed(1)} dB / after ${q.after.toFixed(1)} dB (the loop's own range ${q.lo.toFixed(1)} … ${q.hi.toFixed(1)})`);
    await t.close();
  }
}

/* ============================================================ THE SPEED (alone on the machine) ============================================================ */
if (SPEED) {
  const t = await open('local=1&sound=1', { dpr: 3 });
  await settle(() => ev(t, "!!document.querySelector('#app .lo-lobby') && !!window.__lo.snd"), v => v);
  await t.p.touchscreen.tap(195, 8);
  await settle(() => ev(t, 'window.__lo.snd.ready()'), v => v);
  // THE BUSIEST SCENE of the P6 bench (64 aliens, 7 brutes, THE OVERLORD, four troopers with every gadget) — its aliens fall + come again so that everything sounds
  await t.p.evaluate(async () => {
    const [V, B, E, T, L, C, S] = await Promise.all(['view3d', 'lab-bench', 'engine', 'tuning', 'look', 'cues', 'sounds'].map(n => import(`/js/games/lightsout/${n}.js`)));
    const snd = window.__lo.snd, cues = C.createCues(snd, { impact: S.CRASH_IMPACT });
    document.body.textContent = '';
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block'; document.body.append(cv);
    const view = V.createView3D(cv, { seed: L.seedFor(0x51f3a7c8, 1, 0), tier: 2, bg: 'half' });
    await view.all();
    const W = B.crowdedState(7, { gadgets: true }), BOSS = 63, inp = new Uint8Array(4), o = { me: 0, now: 0, a: 1, own: false, stick: null, countdown: 0, stalled: false };
    const brute = a => { W.akd[a] = E.K_BRUTE; W.asp[a] = Math.floor(T.BRUTE.speed * T.FP / 20); W.acd[a] = 0; };
    for (let a = 0; a < 64; a++) { if (a % 9 === 4) brute(a); else W.ahp[a] = W.amx[a] = 260; }
    W.akd[BOSS] = E.K_OVERLORD; W.ast[BOSS] = E.A_MOVE; W.acd[BOSS] = 60; W.boss = BOSS + 1; W.bmax = 1e6; W.ahp[BOSS] = W.amx[BOSS] = 1e6; W.asr[BOSS] = ++W.serial; W.asp[BOSS] = Math.floor(T.OVERLORD.speed * T.FP / 20); W.ax[BOSS] = T.HELIPAD.x * T.FP; W.ay[BOSS] = T.HELIPAD.y * T.FP;
    W.lab = E.labOf(10, false);
    let sound = true, last = 0, acc = 0, on = true; const gaps = [], work = [], cost = [], stood = [];
    const fr = now => {
      if (!on) return;
      requestAnimationFrame(fr);
      // (1e6 health below: with their own, one tick took all four at once ~25 s in — the run was over, and what was measured was silence)
      acc = Math.min(150, acc + (last ? now - last : 16.7));
      while (acc >= 50) {
        acc -= 50;
        for (let i = 0; i < 4; i++) { W.tst[i] = E.UP; W.thp[i] = W.tmhp[i] = 1e6; inp[i] = E.packInput((W.tick + i * 4) % 17); }
        for (let a = 0; a < 64; a++) if (!W.aon[a]) { W.aon[a] = 1; W.ast[a] = E.A_DROP; W.atm[a] = 12; W.asr[a] = ++W.serial; W.atg[a] = -1; W.ahp[a] = W.amx[a] = 260; W.alive++; if (a % 9 === 4) brute(a); else { W.akd[a] = a % 3 ? E.K_WALKER : E.K_SWARMER; W.asp[a] = Math.floor((a % 3 ? T.WALKER.speed : T.SWARMER.speed) * T.FP / 20); } }
        view.hold(W); E.stepInto(W, inp); view.stepped(W, now);
      }
      o.now = now; o.a = acc / 50; view.draw(W, o);
      const t0 = performance.now(); if (sound) cues.frame(W, 0, now, undefined, false); const t1 = performance.now();
      if (last && gaps.length < 6000) { gaps.push(now - last); work.push(view.meter.work); cost.push(t1 - t0); stood.push(W.alive); }
      last = now;
    };
    const pct = (a, q) => { const z = [...a].sort((x, y) => x - y); return z.length ? z[Math.min(z.length - 1, Math.floor(z.length * q))] : 0; };
    window.__spd = { clear() { gaps.length = work.length = cost.length = stood.length = 0; last = 0; }, sound(v) { sound = v; if (!v) { cues.rest(); snd.quiet(); } }, stop() { on = false; },
      stats: () => ({ frames: gaps.length, fps: 1000 * gaps.length / gaps.reduce((x, y) => x + y, 0), late: gaps.filter(g => g > 25).length, work95: pct(work, 0.95), cue50: pct(cost, 0.5), cue95: pct(cost, 0.95), cueMax: Math.max(...cost), alive: stood.reduce((x, y) => x + y, 0) / stood.length, over: W.over, snd: snd.stats() }) };
    requestAnimationFrame(fr);
  });
  const cdp = await t.p.target().createCDPSession(), sleep = ms => new Promise(r => setTimeout(r, ms));   // (a MEASURE's own length: the time is what is measured)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const row = async on => { await ev(t, `window.__spd.sound(${on})`); await sleep(3000); await ev(t, 'window.__spd.clear()'); await sleep(SECS * 1000); return ev(t, 'window.__spd.stats()'); };
  const off = await row(false), on = await row(true);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const say = r => `${r.fps.toFixed(1)} fps, ${r.late} late of ${r.frames}, a frame's work p95 ${r.work95.toFixed(1)} ms`;
  console.log(`     4× CPU · sound off: ${say(off)}\n     4× CPU · sound on:  ${say(on)}; the cues + the player p50 ${on.cue50.toFixed(2)} / p95 ${on.cue95.toFixed(2)} / max ${on.cueMax.toFixed(1)} ms a frame; ${JSON.stringify(on.snd)}`);
  ok(on.alive >= 56 && !on.over && on.snd.max >= 8, `SPEED: the crowd stands (${on.alive.toFixed(1)} of 64 on average: the fallen come again a tick later), ${on.snd.max} voices at once`);
  ok(on.snd.played['alien-hit'] >= SECS * 3 && on.snd.played['brute-charge'] >= SECS / 4 && on.snd.loops.filter(Boolean).length >= 2, `SPEED: it was LOUD while it was measured: ${JSON.stringify(on.snd.played)}`);
  ok(on.fps >= 57, `SPEED: ${on.fps.toFixed(1)} fps at 4× CPU with the sound ON (off: ${off.fps.toFixed(1)}; the line: 57)`);
  // ZERO GARBAGE: the sampler (the P6 bench's way): cues.js + sfx.js + sounds.js — the ONE thing a sound makes is its source (counted apart: Web Audio's own)
  await sleep(4000);
  await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.collectGarbage');
  await cdp.send('HeapProfiler.startSampling', { samplingInterval: 4, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  const s0 = await ev(t, '__src.length'), t0 = Date.now(); await sleep(15000); const secs = (Date.now() - t0) / 1000, s1 = await ev(t, '__src.length');
  const { profile } = await cdp.send('HeapProfiler.stopSampling'), site = new Map(), per = new Map();
  (function walk(n, js) { const f = n.callFrame, own = f.url ? `${f.functionName || '(anonymous)'} ${f.url.replace(BASE, '').replace(/\?.*$/, '')}:${f.lineNumber + 1}` : null; site.set(n.id, own || js || f.functionName); for (const c of n.children || []) walk(c, own || js); })(profile.head, '');
  let cue = 0, play = 0;
  for (const q of profile.samples || []) { const s = site.get(q.nodeId) || '?'; if (q.size === 12 || !/\/(cues|sfx|sounds)\.js/.test(s)) continue; if (/\/cues\.js/.test(s)) cue += q.size; else play += q.size; per.set(s, (per.get(s) || 0) + q.size); }
  console.log(`     ALLOC: cues.js ${(cue / secs / 1024).toFixed(2)} KB/s · the player ${(play / secs / 1024).toFixed(2)} KB/s over ${((s1 - s0) / secs).toFixed(1)} sources a second\n       ${[...per].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${(v / secs / 1024).toFixed(2)} KB/s`).join('\n       ')}`);
  ok(cue / secs / 1024 <= 0.5, `ZERO GARBAGE: the cues make ${(cue / secs / 1024).toFixed(2)} KB a second`);
  ok(play / Math.max(1, s1 - s0) <= 400, `ZERO GARBAGE: the player makes its one source a sound (${(play / Math.max(1, s1 - s0)).toFixed(0)} bytes each) and nothing else`);
  ok(!t.errs.length, `SPEED: no page error (${t.errs[0] || 'clean'})`);
  await t.close();
}

console.log(`${checks} checks, ${fails.length} failed`); for (const f of fails) console.log('  FAIL', f);
await bye(fails.length ? 1 : 0);
