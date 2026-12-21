// COAST CLEAR — THE RADAR: THE MOMENTS CHECK + THE CLIPS (the owner, Dec 20 — docs/coastclear.md "THE RADAR"), on the preview (no Firebase: the
// fake judge, a fixed test board). Run from tests/integration against a plain serve.mjs (THE PASSWORD's method — password-moments.mjs):
//   E2E_BASE=http://localhost:<port> node cc-moments.mjs "<browser>" [<out dir>] [--only dig,beacon,spotted,caught,win] [--looks night,day]
// For every moment, NIGHT + DAY, at 390 × 844: the moment's run on the screen + its sounds (the takes that STARTED on the audio context after a
// real tap's unlock), and with <out dir> a REAL-SPEED MP4 (a CDP screencast of every painted frame, each held for its real time, the sounds
// mixed in at the times they started — ffmpeg from the imageio-ffmpeg package):
//   dig      three digs beside the opening + the biggest calm area — the flood ripples open
//   chain    (RADAR POLISH) eight quick digs ~200 ms apart — THE GLASS TICK in turn, the chain's pitch climbing (+3 % a dig, to +15 %)
//   beacon   the BEACON glass, a beacon placed on a light, taken back, the DIG glass
//   spotted  a light dug — the drone's spotlight sweeps in, the next warning lamp lights, "+30 s"
//   caught   the third light — the three spotlights converge, every lamp lit, the screen's red pulse → CAUGHT
//   win      the last safe square — the green COAST CLEAR wash → the end screen (the sting by the look)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
const ONLY = (arg('--only') || 'dig,chain,beacon,spotted,caught,win').split(',');
const LOOKS = (arg('--looks') || 'night,day').split(',');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FFMPEG = (() => { try { return execFileSync('python', ['-P', '-E', '-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim(); } catch { return null; } })();

// the moments: the start state (the preview's query), what sets it off (once the screen is at rest), how long to record, the sounds it plays
const UNFOUND = "(() => { const v = window.__coastclear.view(), lit = new Set(v.lit), bu = new Set(window.__coastclear.buoys()); return window.__preview.board.lights.find(c => !lit.has(c) && !bu.has(c)); })()";
const NEXT = "(() => { const v = window.__coastclear.view(), open = new Set(v.open.map(c => c[0])), P = window.__preview, L = new Set(P.board.lights), w = P.board.w; const out = []; for (let i = 0; i < w * P.board.h && out.length < 3; i++) if (!open.has(i) && !L.has(i) && P.counts[i] > 0 && v.open.some(([c]) => Math.abs((c % w) - (i % w)) <= 1 && Math.abs(Math.floor(c / w) - Math.floor(i / w)) <= 1)) out.push(i); return out; })()";
const CHAIN = "(() => { const v = window.__coastclear.view(), open = new Set(v.open.map(c => c[0])), P = window.__preview, L = new Set(P.board.lights); const out = []; for (let i = 0; i < P.board.w * P.board.h && out.length < 8; i++) if (!open.has(i) && !L.has(i) && P.counts[i] > 0) out.push(i); return out; })()";
const MOMENTS = {
  chain: { q: '&state=opening', go: `(async () => { for (const c of ${CHAIN}) { window.__coastclear.tap(c); await new Promise(r => setTimeout(r, 200)); } })()`, rec: 3000, sounds: ['dig'], after: s => !s.pending, ticks: 6 },
  dig: { q: '&state=opening', go: `(async () => { for (const c of ${NEXT}) { window.__coastclear.tap(c); await new Promise(r => setTimeout(r, 420)); } window.__coastclear.tap(window.__preview.play.bigZero().cell); })()`, rec: 3600, sounds: ['dig', 'flood'], after: s => s.open > 12 && !s.pending },
  beacon: { q: '&state=mid', go: `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); document.querySelector('.cc-mode-b[data-m="buoy"]').click(); await w(500); const c = ${UNFOUND}; window.__coastclear.tap(c); await w(900); window.__coastclear.tap(c); await w(700); document.querySelector('.cc-mode-b[data-m="dig"]').click(); })()`, rec: 3200, sounds: ['mode', 'buoy', 'unbuoy'], after: s => s.mode === 'dig' },
  spotted: { q: '&state=mid', go: `window.__coastclear.tap(${UNFOUND})`, rec: 5400, sounds: ['spotted'], after: s => s.spots === 1 && !s.landing, breath: 1 },
  caught: { q: '&state=spotted2', go: `window.__coastclear.tap(${UNFOUND})`, rec: 8400, sounds: ['caught'], after: s => s.done && s.out === 'caught' && s.end, breath: 3 },
  win: { q: '&end=clear&fdelay=99999999', go: 'window.__coastclear.tap(window.__last)', rec: 4600, sounds: ['win'], after: s => s.done && s.out === 'clear' && s.end },
};

const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--autoplay-policy=no-user-gesture-required'], protocolTimeout: 600000 });

async function run(name, look) {
  const M = MOMENTS[name], tag = `${name}-${look}`;
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const cdp = await p.createCDPSession();
  const frames = [];
  let casting = false;
  cdp.on('Page.screencastFrame', f => { frames.push({ t: f.metadata.timestamp * 1000, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  const cast = async on => { if (!OUT || on === casting) return; casting = on; await cdp.send(on ? 'Page.startScreencast' : 'Page.stopScreencast', on ? { format: 'jpeg', quality: 88, maxWidth: 780, maxHeight: 1688, everyNthFrame: 1 } : undefined); };
  await p.goto(guardUrl(`${BASE}/tests/integration/coastclear-preview.html?toggle=0&look=${look}${M.q}`, 'cc-moments'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('document.body.dataset.ready === "1" && window.__coastclear && window.__coastclear.ready() && !document.querySelector(".cc-screen.cc-bare")', { timeout: 30000 });
  const tap = async (x, y) => { const pt = { x, y, id: 1 }; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  await tap(195, 36);   // (a real touch on the painted name plate: the console's unlock — the sounds play from here)
  const t0 = await p.evaluate(() => performance.timeOrigin);
  await sleep(1800);
  await cast(true);
  await sleep(500);   // (the still frames before the move)
  const tGo = Date.now();
  await p.evaluate(js => { setTimeout(() => (0, eval)(js), 0); }, M.go);
  await sleep(M.rec);
  await cast(false);
  await p.waitForFunction(`(${M.after.toString()})(window.__coastclear.state())`, { timeout: 15000, polling: 100 }).catch(() => {});
  const st = await p.evaluate(() => window.__coastclear.state());
  const played = await p.evaluate(() => import('/js/games/coastclear/sfx.js').then(m => m.ccSfxPlayed()));
  const names = [...new Set(played.map(x => x.name))];
  ok(M.after(st), `${tag}: the moment ran to its end (${JSON.stringify({ open: st.open, spots: st.spots, out: st.out, end: st.end, mode: st.mode })})`);
  ok(M.sounds.every(n => names.some(x => x === n || (n === 'win' && /^win-(night|day)$/.test(x)))), `${tag}: its sounds started on the audio context — ${names.join(' · ')}`);
  if (name === 'win') ok(names.includes(`win-${look}`), `${tag}: the sting = the look's (win-${look})`);
  if (M.breath) {   // (RADAR POLISH — THE LAMPS BREATHE: on once lit, every look's breath on ONE clock, the lit group's opacity swinging 1 → 0.25 (0.15 by day))
    const br = await t0Breath(p);
    ok(br.on && br.lit === M.breath && br.starts.every(x => x != null && Math.abs(x - br.starts[0]) < 0.01) && br.max > 0.9 && br.min < (look === 'day' ? 0.22 : 0.35) && br.min > (look === 'day' ? 0.1 : 0.2), `${tag}: ${M.breath} lit lamp${M.breath > 1 ? 's' : ''} breathing on one clock (${br.min.toFixed(2)} → ${br.max.toFixed(2)} over a cycle; starts ${br.starts.join(' / ')})`);
  }
  if (M.ticks) { const r = played.filter(x => x.name === 'dig').map(x => x.rate); ok(r.length >= M.ticks && r[r.length - 1] > r[0] * 1.1, `${tag}: THE GLASS TICK climbed through the chain (${r.length} ticks, ${r.map(x => (2400 * x).toFixed(0)).join(' · ')} Hz)`); }
  ok(!errs.length, `${tag}: no page error${errs.length ? ` — ${errs.slice(0, 2).join(' | ')}` : ''}`);
  void tGo;
  if (OUT && FFMPEG && frames.length > 1) {
    const dir = join(OUT, 'frames', tag); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const fr = frames.filter(f => f.t >= frames[0].t);
    fr.forEach((f, i) => writeFileSync(join(dir, `${String(i).padStart(4, '0')}.jpg`), Buffer.from(f.data, 'base64')));
    const TAIL = 900;
    const list = fr.map((f, i) => `file '${String(i).padStart(4, '0')}.jpg'\nduration ${(((fr[i + 1] ? fr[i + 1].t : f.t + TAIL) - f.t) / 1000).toFixed(4)}`).join('\n') + `\nfile '${String(fr.length - 1).padStart(4, '0')}.jpg'\n`;
    writeFileSync(join(dir, 'list.txt'), list);
    // (RADAR POLISH — a SYNTH sound has no file: THE GLASS TICK rendered by the game's own glassTick on an OfflineAudioContext at its rate → a WAV)
    let nSyn = 0;
    const synthWav = async x => {
      const pcm = await p.evaluate(async rate => { const m = await import('/js/games/coastclear/sfx.js'); const c = new OfflineAudioContext(1, 4800, 48000); m.glassTick(c, c.destination, { rate }); const b = await c.startRendering(); return Array.from(b.getChannelData(0)); }, x.rate || 1);
      const f = join(dir, `synth-${nSyn++}.wav`), d = Buffer.alloc(44 + pcm.length * 2);
      d.write('RIFF', 0); d.writeUInt32LE(36 + pcm.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22);
      d.writeUInt32LE(48000, 24); d.writeUInt32LE(96000, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(pcm.length * 2, 40);
      pcm.forEach((v, i) => d.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), 44 + i * 2));
      writeFileSync(f, d); return f;
    };
    const start = fr[0].t, snd = [];
    for (const x of played.filter(y => t0 + y.at >= start - 50)) snd.push({ file: x.file ? join(ROOT, 'audio', 'sfx', 'coastclear', `${x.file}.mp3`) : await synthWav(x), ms: Math.max(0, Math.round(t0 + x.at - start)) });
    for (let i = snd.length - 1; i >= 0; i--) if (!existsSync(snd[i].file)) snd.splice(i, 1);
    const inputs = ['-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), ...snd.flatMap(x => ['-i', x.file])];
    const mix = snd.length ? ['-filter_complex', `${snd.map((x, i) => `[${i + 1}:a]adelay=${x.ms}|${x.ms}[a${i}]`).join(';')};${snd.map((_, i) => `[a${i}]`).join('')}amix=inputs=${snd.length}:normalize=0[aout]`, '-map', '0:v', '-map', '[aout]', '-c:a', 'aac', '-b:a', '128k'] : [];
    const mp4 = join(OUT, `${tag}.mp4`);
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', ...inputs, ...mix, '-fps_mode', 'cfr', '-r', '30', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '18', '-vf', 'scale=780:-2', mp4]);
    console.log(`     ${tag}.mp4 — ${fr.length} frames over ${((fr[fr.length - 1].t - start) / 1000).toFixed(2)} s · ${snd.length} sounds`);
  }
  await ctx.close();
}

/** the breath over one cycle: the visible look's lamp group's opacity sampled every 100 ms for 2.6 s + the hook's clock */
async function t0Breath(p) {
  return p.evaluate(async () => {
    const g = document.querySelector('.cc-pic.is-on .cc-pic-lamps'), v = [];
    for (let i = 0; i < 27; i++) { v.push(+getComputedStyle(g).opacity); await new Promise(r => setTimeout(r, 100)); }
    const b = window.__coastclear.breath();
    return { ...b, min: Math.min(...v), max: Math.max(...v) };
  });
}
for (const name of ONLY) for (const look of LOOKS) await run(name, look);
await b.close();
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
