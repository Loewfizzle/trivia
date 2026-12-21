// GLOW WORDS — THE PAD MACHINE: THE MOMENTS CHECK + THE CLIPS (the owner, Dec 21 — docs/glow.md "THE PAD MACHINE"), on the preview (no
// Firebase: the server's pure judge in the page; grid 1202 — it holds LISTENED, an 8-letter word). Run against a plain serve.mjs:
//   E2E_BASE=http://localhost:<port> node gl-moments.mjs "<browser>" [<out dir>] [--looks night,day]
// For each look at 390 × 844, two runs at REAL SPEED, each a check of its moments + its sounds (the synth sounds that STARTED on the audio
// context after a real tap's unlock) and, with <out dir>, an MP4 WITH ITS SOUND (a CDP screencast of every painted frame, each held for its
// real time; the audio = the page's own mix, recorded off the console's master bus by a MediaRecorder — the limiter included):
//   words  a 4-letter word (a clap) · a 6+ word (THE TICKET GREEN flash, kick + clap) · an 8+ word (every pad pulses, the fill) · a wrong word
//          (the pads sputter out, the LCD blinks, the bwomp) — each swiped pad lighting with its note
//   end    the last 10 s (the cells red + flickering faster, the ticks) → time's up (the fill + the crash, TIME on the LCD) → the end card
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
const LOOKS = (arg('--looks') || 'night,day').split(',');
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FFMPEG = (() => { try { return execFileSync('python', ['-P', '-E', '-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim(); } catch { return null; } })();
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--autoplay-policy=no-user-gesture-required'], protocolTimeout: 600000 });

const CLIPS = {
  words: { q: 'view=run&grid=1202&found=2', rec: 9800,
    go: `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); window.__m = [];
      for (const k of ['four', 'long', 'huge', 'bad']) { const r = await window.__gwSwipe(k, 120); window.__m.push(r && r.v + ':' + r.w); await w(k === 'huge' ? 1900 : 1500); } })()`,
    check: (st, played, look) => {
      const n = played.map(x => x.name);
      ok(st.m.length === 4 && /^good:\w{4}$/.test(st.m[0]) && /^good:\w{6,7}$/.test(st.m[1]) && /^good:\w{8,}$/.test(st.m[2]) && /^bad:/.test(st.m[3]), `${look} words: a 4-letter word · a 6+ · an 8+ · a wrong one (${st.m.join(' · ')})`);
      const notes = n.filter(x => /^note/.test(x)).length;
      ok(notes >= 4 + 6 + 8 + 3 && n.filter(x => x === 'word').length === 3 && n.includes('wrong'), `${look} words: every pad's note (${notes}) + three words' riffs + the bwomp started on the audio context`);
      ok(n.every(x => x !== 'noteDay') === (look === 'night') || look === 'day', `${look} words: the look's own voice (${look === 'day' ? 'the FM bell' : 'the pluck'})`);
    } },
  end: { q: 'view=run&grid=1202&found=8&left=12', rec: 15500,
    go: '0',
    check: (st, played, look) => {
      const n = played.map(x => x.name);
      ok(st.state === 'done' && st.end, `${look} end: the clock ran out → time's up → the end card (${st.state})`);
      ok(n.filter(x => x === 'tick').length >= 8 && n.includes('timesUp'), `${look} end: the last ticks (${n.filter(x => x === 'tick').length}) + time's up's fill started`);
    } },
};

async function run(name, look) {
  const C = CLIPS[name], tag = `${name}-${look}`;
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const cdp = await p.createCDPSession();
  const frames = [];
  let casting = false;
  cdp.on('Page.screencastFrame', f => { frames.push({ t: f.metadata.timestamp * 1000, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  const cast = async on => { if (!OUT || on === casting) return; casting = on; await cdp.send(on ? 'Page.startScreencast' : 'Page.stopScreencast', on ? { format: 'jpeg', quality: 88, maxWidth: 780, maxHeight: 1688, everyNthFrame: 1 } : undefined); };
  await p.goto(guardUrl(`${BASE}/tests/integration/glow-preview.html?${C.q}&look=${look}`, 'gl-moments'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('document.body.dataset.ready === "1"', { timeout: 40000 });
  const tap = async (x, y) => { const pt = { x, y, id: 1 }; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  await tap(195, 70);   // (a real touch in the studio above the machine: the console's unlock — the sounds play from here)
  await p.waitForFunction(() => import('/js/audio/engine.js').then(m => m.isUnlocked()), { timeout: 10000, polling: 200 }).catch(() => {});
  // THE SOUND: the console's master bus → a MediaRecorder (the page's own mix, the limiter included)
  const audioT0 = await p.evaluate(async () => {
    const E = await import('/js/audio/engine.js'), c = E.getContext(), m = E.getMaster && E.getMaster();
    if (!c || !m) return null;
    const dest = c.createMediaStreamDestination(); m.connect(dest);
    const rec = new MediaRecorder(dest.stream, { mimeType: 'audio/webm;codecs=opus' }), chunks = [];
    rec.ondataavailable = e => chunks.push(e.data);
    window.__rec = { rec, chunks };
    rec.start();
    return performance.timeOrigin + performance.now();
  });
  await cast(true);
  await sleep(600);
  await p.evaluate(js => { setTimeout(() => (0, eval)(js), 0); }, C.go);
  if (name === 'end') {   // (TIME on the LCD between time's up and the card — polled + a still; a canvas-only change can slip between screencast frames)
    const seen = await p.waitForFunction(() => { const s = window.__glowRun.machine().lcd.state(); return window.__glowRun.state() === 'ending' && s.big === 'TIME' && s.meter === 0; }, { timeout: C.rec, polling: 50 }).then(() => true, () => false);
    if (seen && OUT) await p.screenshot({ path: join(OUT, `time-${look}.png`) });
    ok(seen, `${look} end: TIME on the LCD, the meter out, before the end card`);
    const held = await p.waitForFunction(() => !!document.querySelector('.gl-end'), { timeout: 8000, polling: 50 }).then(() => true, () => false);
    ok(held, `${look} end: then the end card`);
  }
  await sleep(C.rec);
  await cast(false);
  const audio = await p.evaluate(async () => {
    if (!window.__rec) return null;
    const { rec, chunks } = window.__rec;
    await new Promise(r => { rec.onstop = r; rec.stop(); });
    const buf = await new Blob(chunks, { type: 'audio/webm' }).arrayBuffer();
    let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
    return btoa(s);
  });
  const st = await p.evaluate(() => ({ m: window.__m || [], state: window.__glowRun.state(), end: !!document.querySelector('.gl-end .gl-end-big') }));
  const played = await p.evaluate(() => import('/js/games/glow/sfx.js').then(m => m.glowSfx.played()));
  C.check(st, played, look);
  ok(!errs.length, `${tag}: no page error${errs.length ? ` — ${errs.slice(0, 2).join(' | ')}` : ''}`);
  ok(!!audio, `${tag}: the page's own sound recorded`);
  if (OUT && FFMPEG && frames.length > 1) {
    const dir = join(OUT, 'frames', tag); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const fr = frames;
    fr.forEach((f, i) => writeFileSync(join(dir, `${String(i).padStart(4, '0')}.jpg`), Buffer.from(f.data, 'base64')));
    const TAIL = 900;
    const list = fr.map((f, i) => `file '${String(i).padStart(4, '0')}.jpg'\nduration ${(((fr[i + 1] ? fr[i + 1].t : f.t + TAIL) - f.t) / 1000).toFixed(4)}`).join('\n') + `\nfile '${String(fr.length - 1).padStart(4, '0')}.jpg'\n`;
    writeFileSync(join(dir, 'list.txt'), list);
    const mp4 = join(OUT, `${tag}.mp4`);
    const args = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt')];
    if (audio) {
      const wf = join(dir, 'sound.webm'); writeFileSync(wf, Buffer.from(audio, 'base64'));
      const off = ((audioT0 - fr[0].t) / 1000).toFixed(3);   // (the audio began before the first frame: a negative offset trims it)
      args.push('-itsoffset', off, '-i', wf, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '160k', '-shortest');
    }
    execFileSync(FFMPEG, [...args, '-fps_mode', 'cfr', '-r', '30', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '18', '-vf', 'scale=780:-2', mp4]);
    console.log(`     ${tag}.mp4 — ${fr.length} frames over ${((fr[fr.length - 1].t - fr[0].t) / 1000).toFixed(2)} s · sound ${audio ? 'yes' : 'no'}`);
  }
  await ctx.close();
}
for (const name of Object.keys(CLIPS)) for (const look of LOOKS) await run(name, look);
await b.close();
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
