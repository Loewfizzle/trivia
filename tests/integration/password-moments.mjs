// THE PASSWORD — THE MOMENTS CHECK + THE CLIPS (LOOK PASS 2 — the owner, Dec 19: docs/password.md "THE MOMENTS + THE SOUNDS"), on the preview
// (no Firebase: the fake judge, the test words CRANE · LIGHT). Run from tests/integration against a plain serve.mjs:
//   E2E_BASE=http://localhost:<port> node password-moments.mjs "<browser>" [<out dir>] [--only peep,solve,lockout,guess,vault] [--looks night,day]
// For every moment, NIGHT + DAY, at 390 × 844: the moment's run on the screen (the hook's `moment`, its sounds — the takes that STARTED on the
// audio context after a real tap's unlock), THE REST (the screen before + after the moment = the painting: the moving pieces off, the cover
// open — only the board / the tag may change), and with <out dir> a REAL-SPEED MP4 (a CDP screencast of every painted frame, each held for
// its real time, the sounds mixed in at the times they started — ffmpeg from the imageio-ffmpeg package) + its frames as PNGs:
//   peep     THE FRONT DOOR starts: the peephole's cover slides open (the view mounted afresh — a real start, the audio already unlocked)
//   solve    THE FRONT DOOR solved: the light opens down the door's edge → the reveal into THE BACK ROOM
//   lockout  THE FRONT DOOR's sixth miss: the cover slams shut + the deadbolt → LOCKED OUT
//   guess    a guess in THE BACK ROOM: the vault wheel's clicks (+ the flips' sounds)
//   vault    THE BACK ROOM solved: the wheel spins round, the light round the panel → the win sting + the end screen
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
const ONLY = (arg('--only') || 'peep,solve,lockout,guess,vault').split(',');
const LOOKS = (arg('--looks') || 'night,day').split(',');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FFMPEG = (() => { try { return execFileSync('python', ['-P', '-E', '-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim(); } catch { return null; } })();

// the moments: the start state (the preview's query), what sets it off (once the screen is at rest), how long to record, the sounds it
// plays, the moment's own name in the hook, the end state
const MOMENTS = {
  peep: { q: '', go: "window.__preview.view.unmount(); window.__preview.view.mount(document.getElementById('screen'), window.__preview.state)", rec: 1600, sounds: ['peephole'], moment: 'peep', after: s => s.door === 0 && !s.moment },
  solve: { q: '&d1=TRAIN,SLOTH', go: "window.__password.type('CRANE'); window.__password.enter()", rec: 5200, sounds: ['submit', 'flip', 'hit', 'open'], moment: 'edge', after: s => s.door === 1 && s.pic.startsWith('back') && !s.moment && !s.reveal },
  lockout: { q: '&d1=TRAIN,SLOTH,BLIMP,FUDGE,MOODY', go: "window.__password.type('PIZZA'); window.__password.enter()", rec: 4200, sounds: ['submit', 'flip', 'fail'], moment: 'slam', after: s => s.end && !s.moment },
  guess: { q: '&d1=TRAIN,CRANE', go: "window.__password.type('STORM'); window.__password.enter()", rec: 3000, sounds: ['submit', 'wheel', 'flip'], moment: null, after: s => s.guesses[1] === 1 && !s.busy },
  vault: { q: '&d1=TRAIN,CRANE&d2=STORM', go: "window.__password.type('LIGHT'); window.__password.enter()", rec: 5600, sounds: ['submit', 'wheel', 'flip', 'hit', 'vault', 'win'], moment: 'vault', after: s => s.end && !s.moment },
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
  const url = guardUrl(`${BASE}/tests/integration/password-preview.html?toggle=0&look=${look}${M.q}`, 'password-moments');
  // THE PEEPHOLE plays as the page opens: the recording starts with the page (the unlock tap comes as soon as it can — before the cover moves)
  if (name === 'peep') await cast(true);
  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('document.body.dataset.ready === "1"', { timeout: 30000 });
  const tap = async (x, y) => { const pt = { x, y, id: 1 }; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  await tap(6, 420);   // (a real touch: the console's unlock — the sounds play from here; on the painting's edge, never a key)
  await p.waitForFunction('!!document.querySelector(".pw-scene .pw-pic.is-on") && window.__password && !window.__password.busy() && !window.__password.state().moment', { timeout: 15000, polling: 50 });
  const t0 = await p.evaluate(() => performance.timeOrigin);
  await sleep(name === 'peep' ? 200 : 1800);   // (the pictures in + THE BACK ROOM's pieces decoded — the game fetches them 1.5 s in)
  const before = await p.screenshot({ encoding: 'base64' });
  const pieces = () => p.evaluate(() => ({ wheelOn: [...document.querySelectorAll('.pw-mo-wheel')].some(e => parseFloat(getComputedStyle(e).opacity) > 0.01), peep: (document.querySelector('.pw-mo-pic.is-cur') || {}).dataset?.peep || '', edge: [...document.querySelectorAll('.pw-mo-edge > i')].map(e => getComputedStyle(e).opacity).join(), panel: [...document.querySelectorAll('.pw-mo-panel-glow')].map(e => getComputedStyle(e).opacity).join() }));
  const rest0 = await pieces();
  if (name === 'peep') {   // (THE FRONT DOOR's first paint: the slot SHUT from the first frame the painting shows — never open, then shut, then open)
    const first = await p.evaluate(() => window.__pwFirstPeep || '');
    ok(first === 'shut', `${tag}: the cover is across the slot on the painting's first frame (${first || 'not recorded'})`);
    await cast(false); frames.length = 0;
  }
  // the moment
  const seen = new Set();
  await cast(true);
  const tGo = Date.now();
  if (M.go) await p.evaluate(js => { setTimeout(() => (0, eval)(js), 0); }, M.go);   // (never awaited: a guess's promise ends with its moment)
  const watch = (async () => { while (Date.now() - tGo < M.rec) { const m = await p.evaluate(() => window.__password && window.__password.state().moment).catch(() => ''); if (m) seen.add(m); await sleep(40); } })();
  await sleep(M.rec); await watch;
  await cast(false);
  await p.waitForFunction(`(${M.after.toString()})(window.__password.state())`, { timeout: 15000, polling: 100 }).catch(() => {});
  const st = await p.evaluate(() => window.__password.state());
  const played = await p.evaluate(() => import('/js/games/password/sfx.js').then(m => m.pwSfxPlayed()));
  const names = [...new Set(played.map(x => x.name))];
  const rest1 = await pieces();
  ok(M.after(st), `${tag}: the moment ran to its end (door ${st.door}, ${st.pic}${st.end ? ', the end screen' : ''})`);
  if (M.moment) ok(seen.has(M.moment), `${tag}: the hook named the moment while it played (${[...seen].join(', ') || 'none'})`);
  ok(M.sounds.every(n => names.some(x => x === n || (n === 'win' && /^win-(night|day)$/.test(x)))), `${tag}: its sounds started on the audio context — ${names.join(' · ')}`);
  if (name === 'vault') ok(names.includes(`win-${look}`), `${tag}: the sting = the look's (win-${look})`);
  ok(!rest0.wheelOn && !rest1.wheelOn && !/[1-9]/.test(rest1.edge.replace(/0\.0+\d*/g, '0')), `${tag}: AT REST the moving pieces are off (the screen = the painting) — wheel ${rest1.wheelOn}, edge ${rest1.edge}`);
  if (name === 'lockout') ok(rest1.peep === 'shut', `${tag}: LOCKED OUT leaves the slot SHUT (${rest1.peep})`);
  else if (name === 'peep' || name === 'solve') ok(rest0.peep === 'open' || name === 'peep', `${tag}: the slot open at rest (${rest0.peep})`);
  ok(!errs.length, `${tag}: no page error${errs.length ? ` — ${errs.slice(0, 2).join(' | ')}` : ''}`);
  if (OUT) {
    const dir = join(OUT, 'frames', tag); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });   // (never a frame left from an earlier recording)
    writeFileSync(join(OUT, 'frames', `${tag}-before.png`), Buffer.from(before, 'base64'));
    // THE CLIP: every painted frame held for its real time (the screencast's own clock) → 30 fps MP4 + the sounds where they started
    const fr = frames.filter(f => f.t >= frames[0].t);
    fr.forEach((f, i) => writeFileSync(join(dir, `${String(i).padStart(4, '0')}.jpg`), Buffer.from(f.data, 'base64')));
    if (FFMPEG && fr.length > 1) {
      // (the first frame held LEAD ms before the motion + the last one TAIL ms after — still frames; the motion itself at its real times)
      const LEAD = 600, TAIL = 1000;
      const list = fr.map((f, i) => `file '${String(i).padStart(4, '0')}.jpg'\nduration ${(((fr[i + 1] ? fr[i + 1].t : f.t + TAIL) - f.t + (i ? 0 : LEAD)) / 1000).toFixed(4)}`).join('\n') + `\nfile '${String(fr.length - 1).padStart(4, '0')}.jpg'\n`;
      writeFileSync(join(dir, 'list.txt'), list);
      const start = fr[0].t, snd = played.filter(x => t0 + x.at >= start - 50).map(x => ({ file: join(ROOT, 'audio', 'sfx', 'password', `${x.file}.mp3`), ms: Math.max(0, Math.round(t0 + x.at - start)) + LEAD })).filter(x => existsSync(x.file));
      const inputs = ['-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), ...snd.flatMap(x => ['-i', x.file])];
      const mix = snd.length ? ['-filter_complex', `${snd.map((x, i) => `[${i + 1}:a]adelay=${x.ms}|${x.ms}[a${i}]`).join(';')};${snd.map((_, i) => `[a${i}]`).join('')}amix=inputs=${snd.length}:normalize=0[aout]`, '-map', '0:v', '-map', '[aout]', '-c:a', 'aac', '-b:a', '128k'] : [];
      const mp4 = join(OUT, `${tag}.mp4`);
      execFileSync(FFMPEG, ['-y', '-loglevel', 'error', ...inputs, ...mix, '-fps_mode', 'cfr', '-r', '30', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '18', '-vf', 'scale=780:-2', mp4]);
      console.log(`     ${tag}.mp4 — ${fr.length} frames over ${((fr[fr.length - 1].t - start) / 1000).toFixed(2)} s · ${snd.length} sounds`);
    }
  }
  await ctx.close();
}

for (const name of ONLY) for (const look of LOOKS) await run(name, look);
await b.close();
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
