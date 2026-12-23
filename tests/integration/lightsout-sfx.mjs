// LIGHTS OUT P8 — THE PLAYER in a real browser (js/games/lightsout/sfx.js on the site's own engine.js + the real MP3 decoder — docs/lightsout.md
// "THE SOUND"): the unlock, every file decoded + played, the loops' seams, the warning's end, the busiest peak, muted = nothing runs, leaving, close.
//   node tests/integration/lightsout-sfx.mjs "<chromium>"          (its own static server on a free port; no database, no emulator)
// THE NUMBERS are rendered offline (an OfflineAudioContext handed to the player as its engine): the same graph, no clock to race. It can not hear.
import puppeteer from './kit/puppeteer.mjs';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url)), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const PAGE = '<!doctype html><title>sfx</title><body style="margin:0"><button id="tap" style="width:200px;height:200px">TAP</button>';
const srv = createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }).end(PAGE); return; }
  const f = normalize(join(ROOT, u));
  if (!f.startsWith(normalize(ROOT)) || !existsSync(f) || !extname(f)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(f));
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const b = await puppeteer.launch({ executablePath: process.argv[2], headless: true, protocolTimeout: 300000 });
let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); };
try {
  const p = await b.newPage(); p.on('pageerror', e => ok(false, `page error: ${e.message}`));
  await p.evaluateOnNewDocument(() => { globalThis.__made = 0; const c = BaseAudioContext.prototype, o = c.createBufferSource; c.createBufferSource = function () { if (!(this instanceof OfflineAudioContext)) globalThis.__made++; return o.call(this); }; });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' });
  await p.evaluate(async () => {
    const [E, X, T, C] = await Promise.all([import('/js/audio/engine.js'), import('/js/games/lightsout/sfx.js'), import('/js/games/lightsout/sounds.js'), import('/js/audio/settings.js')]);
    Object.assign(globalThis, { E, X, T, C }); E.installAudio(); C.updateSettings({ muted: false, sfxOff: false, musicOff: true, sfx: 0.8 });
    globalThis.S = X.createSfx(); S.load();
  });
  const locked = await p.evaluate(() => ({ a: S.play('railgun'), b: S.loop('laser', 0, true), made: __made, dec: S.stats().decoded }));
  ok(!locked.a && !locked.b && locked.made === 0 && locked.dec === 0, 'before the first tap: a play is a no-op, no source, nothing decoded');
  await p.click('#tap'); await p.waitForFunction('S.ready() && E.isUnlocked()', { timeout: 30000 });
  const dec = await p.evaluate(async () => { const { leadIn } = await import('/js/audio/sfx-kit.js'); return { made: __made - 0, rows: T.SOUNDS.map(s => ({ id: s.id, d: S.buffer(s.id).duration, s: s.s, lead: leadIn(S.buffer(s.id)) })), played: S.stats().played }; });
  ok(dec.rows.length === 22 && Object.keys(dec.played).length === 0, 'the tap decodes all 22; what was asked before it never sounds');
  ok(dec.rows.every(r => r.d - r.lead >= r.s - 0.012 && r.lead < 0.079), `each file whole after its lead-in (leads ${Math.min(...dec.rows.map(r => r.lead * 1000)).toFixed(1)} … ${Math.max(...dec.rows.map(r => r.lead * 1000)).toFixed(1)} ms; the longest: ${dec.rows.reduce((a, r) => (r.lead > a.lead ? r : a)).id})`);
  const each = await p.evaluate(async () => { const out = []; for (const s of T.SOUNDS) { S.quiet(); await new Promise(r => setTimeout(r, 90)); const m = __made, y = s.loop ? S.loop(s.id, 0, true) : S.play(s.id); out.push([s.id, y, __made - m, S.stats().voices]); } S.quiet(); return out; });
  ok(each.every(e => e[1] === true && e[2] === 1 && e[3] === 1), `each of the 22 starts, ONE source a sound${each.filter(e => !(e[1] === true && e[2] === 1 && e[3] === 1)).map(e => ` ${e}`)}`);

  // ---- offline: the same player on an OfflineAudioContext. go(secs, at0, frame(S, t, i)) → the mono samples
  await p.evaluate(() => {
    globalThis.render = async (secs, frame, fps = 60) => {
      const ctx = new OfflineAudioContext(1, Math.ceil(secs * 48000), 48000), eng = { getContext: () => ctx, getSfxBus: () => ctx.destination, isUnlocked: () => true, audioUnlocked: () => true, audioHushed: () => false, effectsOn: () => true, onUnlock: () => () => {}, onHush: () => () => {}, onRebuild: () => () => {}, holdBed: () => () => {} };
      const s = X.createSfx({ eng }); s.load(); while (!s.ready()) await new Promise(r => setTimeout(r, 5));
      let i = 0; const step = () => { frame(s, ctx.currentTime, i++); const t = Math.ceil(i / fps * 48000 / 128) * 128 / 48000; if (t < secs - 0.01) { ctx.suspend(t).then(step); if (i > 1) ctx.resume(); } else if (i > 1) ctx.resume(); };
      step(); const buf = await ctx.startRendering(); return { y: buf.getChannelData(0), s };
    };
    globalThis.db = v => 20 * Math.log10(Math.max(v, 1e-9)); globalThis.rms = (y, a, z) => { let q = 0; for (let i = a; i < z; i++) q += y[i] * y[i]; return Math.sqrt(q / (z - a)); };
    globalThis.peak = y => { let m = 0; for (const v of y) if (Math.abs(v) > m) m = Math.abs(v); return m; };
  });
  const seams = await p.evaluate(async () => {
    const { leadIn } = await import('/js/audio/sfx-kit.js'), out = {};
    for (const id of ['laser', 'minigun']) {   // the loop as the player sets it, its own source alone (no limiter to hide a click)
      const buf = S.buffer(id), row = T.SOUNDS[T.BY[id]], lead = leadIn(buf), c = new OfflineAudioContext(1, 48000 * 7, 48000), src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = row.loop[0] + lead; src.loopEnd = row.loop[1] + lead; src.connect(c.destination); src.start(0, lead);
      const y = (await c.startRendering()).getChannelData(0), len = row.loop[1] - row.loop[0], d = [], lev = []; const a = Math.round((row.loop[0]) * 48000);
      for (let i = a + 1; i < a + len * 48000; i++) d.push(Math.abs(y[i] - y[i - 1])); d.sort((p, q) => p - q);
      const mean = rms(y, a, a + Math.round(len * 48000)); for (let i = a + 480; i < a + len * 48000 - 480; i += 480) lev.push(db(rms(y, i - 480, i + 480) / mean));
      let jump = 0, dip = 0; for (let k = 1; k <= 2; k++) { const e = Math.round((row.loop[0] + k * len) * 48000); for (let i = e - 2; i <= e + 2; i++) jump = Math.max(jump, Math.abs(y[i] - y[i - 1])); const q = db(rms(y, e - 480, e + 480) / mean); if (Math.abs(q) > Math.abs(dip)) dip = q; }
      out[id] = { len: +len.toFixed(3), jump: +(jump / d[Math.floor(d.length * 0.999)]).toFixed(2), most: +(d.at(-1) / d[Math.floor(d.length * 0.999)]).toFixed(2), dip: +dip.toFixed(1), spread: [+Math.min(...lev).toFixed(1), +Math.max(...lev).toFixed(1)] };
    }
    return out;
  });
  for (const id of Object.keys(seams)) { const q = seams[id]; ok(q.jump <= Math.max(1.2, q.most) && q.dip >= q.spread[0] - 0.5 && q.dip <= q.spread[1] + 0.5, `${id}: the seam in Chromium's own decode: ${JSON.stringify(q)} (jump: against the loop's 99.9th-percentile step)`); }
  const ends = await p.evaluate(async () => { const f = async off => { const { y } = await render(1.4, (s, t, i) => { if (i === 0) s.play('brute-charge', 1, 0, 0, off); }); let e = y.length - 1; while (e > 0 && Math.abs(y[e]) < 0.004) e--; return +(e / 48000).toFixed(3); }; return [await f(0), await f(0.4)]; });
  ok(Math.abs(ends[0] - 1) < 0.025 && Math.abs(ends[1] - 0.6) < 0.025, `the brute's warning ends ${ends[0]} s after its start (1.000), joined 0.4 s late ${ends[1]} s (0.600) — the limiter's own 6 ms in it`);
  const wall = await p.evaluate(async () => {
    const ids = T.SOUNDS.filter(s => !s.loop).map(s => s.id), all = {};
    const { y, s } = await render(12, (S2, t, i) => {
      for (let q = 0; q < 4; q++) S2.loop(q & 1 ? 'laser' : 'minigun', q, true, 1, 0);
      for (let q = 0; q < 64; q++) { S2.play('alien-hit', 1); S2.play('alien-death', 1); }
      if (i % 30 === 0) for (const id of ids) S2.play(id, 1);
    });
    const st = s.stats(); all.peak = +db(peak(y)).toFixed(2); all.rms = +db(rms(y, 48000, y.length)).toFixed(1); all.max = st.max; all.ducks = st.ducks; all.hits = st.played['alien-hit'] / 12; all.deaths = st.played['alien-death'] / 12; return all;
  });
  ok(wall.peak <= -1 && wall.max <= 18, `THE WORST WALL (every sound twice a second, 4 guns, 64 hits + 64 deaths a frame, all at full k): peak ${wall.peak} dBFS (≤ −1), rms ${wall.rms}, ${wall.max} voices at once (≤ 18), ${wall.hits.toFixed(1)} hits + ${wall.deaths.toFixed(1)} deaths a second heard`);
  const duck = await p.evaluate(async () => { const T0 = 1, run = async w => (await render(3.2, (s, t, i) => { s.loop('minigun', 0, true, 1, 0); if (w && i === 60) s.play('brute-charge', 0.011); })).y; const [a, c] = [await run(false), await run(true)], lv = (y, z) => db(rms(y, z * 48000, (z + 0.2) * 48000)); return [0.2, 0.6, 1.9].map(d => +(lv(c, T0 + d) - lv(a, T0 + d)).toFixed(1)); });
  ok(duck[0] < -7 && duck[1] < -7 && duck[2] > -0.7, `THE DUCK, heard: the minigun ${duck[0]} dB 0.2 s into a warning, ${duck[1]} at 0.6 s, ${duck[2]} 0.9 s after it`);

  // ---- muted · effects off · leaving · close (the site's live engine)
  const live = await p.evaluate(async () => {
    const wait = async f => { const t = performance.now(); while (!f() && performance.now() - t < 5000) await new Promise(r => setTimeout(r, 20)); return !!f(); }, o = {}, base = E.bedCount();
    S.loop('minigun', 0, true); o.on = S.stats().voices; C.updateSettings({ muted: true }); S.loop('minigun', 0, true); o.mutedVoices = S.stats().voices; let m = __made; o.mutedPlay = S.play('crash') || S.loop('laser', 1, true); o.mutedMade = __made - m; o.asleep = await wait(() => E.getContext().state === 'suspended');
    C.updateSettings({ muted: false }); document.querySelector('#tap').focus(); o.back = await (async () => { E.getContext().resume(); return wait(() => E.isUnlocked()); })(); o.plays = S.play('crash'); m = __made; o.late = m;
    C.updateSettings({ sfxOff: true, musicOff: false }); o.fxOff = S.play('railgun') || S.loop('laser', 1, true); C.updateSettings({ sfxOff: false, musicOff: true });
    S.quiet(); await new Promise(r => setTimeout(r, 120)); S.loop('laser', 2, true); E.simulateVisible(false); o.left = await wait(() => S.stats().voices === 0); o.leftPlay = S.play('railgun') || S.loop('laser', 2, true); E.simulateVisible(true); o.returned = await wait(() => E.isUnlocked() && S.loop('laser', 2, true));
    S.close(); o.closed = S.stats().voices; o.beds = base - E.bedCount(); m = __made; S.play('railgun'); o.after = __made - m; return o;
  });
  ok(live.on >= 1 && live.mutedVoices === 0 && !live.mutedPlay && live.mutedMade === 0 && live.asleep, `MUTED = NOTHING RUNS: ${live.on} voice → ${live.mutedVoices}, no source made, the context asleep`);
  ok(live.back && live.plays && !live.fxOff, 'unmuted it plays again; EFFECTS OFF = nothing is made');
  ok(live.left && !live.leftPlay && live.returned, 'leaving the page stops the loop (a bed), nothing starts while away, the next frame back starts it');
  ok(live.closed === 0 && live.beds === 1 && live.after === 0, 'close: no voice, its bed gone, silent for good');
} finally { await b.close(); srv.close(); }
console.log(`${n - bad} / ${n}`);
if (n !== 13) { console.log(`PLANNED 13 checks, ran ${n}`); bad++; }
process.exit(bad ? 1 : 0);
