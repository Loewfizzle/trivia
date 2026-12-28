// THE PASSWORD — THE MOMENTS CHECK + THE CLIPS (LOOK PASS 2 — the owner, Dec 19: docs/password.md "THE MOMENTS + THE SOUNDS"), on the preview
// (no Firebase: the fake judge, the test words CRANE · LIGHT). Run from tests/integration against a plain serve.mjs:
//   E2E_BASE=http://localhost:<port> node password-moments.mjs "<browser>" [<out dir>] [--only peep,solve,lockout,guess,vault,states] [--looks night,day]
// For every moment, NIGHT + DAY, at 390 × 844: the moment's run on the screen (the hook's `moment`, its sounds — the takes that STARTED on the
// audio context after a real tap's unlock), THE REST (the screen before + after the moment = the painting: the moving pieces off, the cover
// open — only the board / the tag may change), and with <out dir> a REAL-SPEED MP4 (a CDP screencast of every painted frame, each held for
// its real time, the sounds mixed in at the times they started — ffmpeg from the imageio-ffmpeg package) + its frames as PNGs:
//   peep     THE FRONT DOOR starts: the peephole's cover slides open (the view mounted afresh — a real start, the audio already unlocked)
//   solve    THE FRONT DOOR solved: the light opens down the door's edge → the reveal into THE BACK ROOM
//   lockout  THE FRONT DOOR's sixth miss: the cover slams shut + the deadbolt → LOCKED OUT
//   guess    a guess in THE BACK ROOM: the vault wheel's clicks (+ the flips' sounds)
//   vault    THE BACK ROOM solved: the wheel spins round, the light round the panel → the win sting + the end screen
// THE JAPANESE MORNING (Dec 27 — docs/password.md): BY DAY the same five are the calm ones (DAY below): the start = the scene, then the board (no
// peephole, the keys free at once) · word one = the gate + the cream wash · LOCKED OUT = the dusk + the bell, low · a guess never turns a wheel · word
// two = the bell, the wash, the koto. None of night's sounds by day, none of day's by night.
//   states   EVERY END STATE = A FRESH MOUNT, pixel for pixel: each moment run to its end, tapped through, and with THE LOOK CHANGED in its middle
//            (both ways), then the view mounted afresh on the same run: the two screens are the same picture (the countdown on the tag aside)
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
const ONLY = (arg('--only') || 'peep,solve,lockout,guess,vault,states').split(',');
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
// BY DAY: the same starts, the calm moments
const DAY = {
  peep: { sounds: [], moment: null },
  solve: { sounds: ['submit', 'flip', 'hit', 'gate'], moment: 'dawn' },
  lockout: { sounds: ['submit', 'flip', 'dusk'], moment: null },
  guess: { sounds: ['submit', 'flip'], moment: null },
  vault: { sounds: ['submit', 'flip', 'hit', 'bell', 'win-day'], moment: 'dawn' },
};
const ONLY_NIGHT = ['peephole', 'fail', 'open', 'wheel', 'vault', 'win-night'], ONLY_DAY = ['gate', 'bell', 'win-day', 'dusk'];

const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--autoplay-policy=no-user-gesture-required'], protocolTimeout: 600000 });

async function run(name, look) {
  const M = { ...MOMENTS[name], ...(look === 'day' ? DAY[name] : {}) }, byDay = look === 'day', tag = `${name}-${look}`;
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
  if (name === 'peep' && !byDay) {   // (THE FRONT DOOR's first paint: the slot SHUT from the first frame the painting shows — never open, then shut, then open)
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
  const alien = names.filter(n => (byDay ? ONLY_NIGHT : ONLY_DAY).includes(n));
  ok(!alien.length, `${tag}: no sound of the other look (${alien.join(', ') || 'none'})`);
  if (byDay) {
    const d = await p.evaluate(() => { const o = s => +getComputedStyle(document.querySelector(s)).opacity; return { wash: o('.pw-wash'), dusk: o('.pw-dusk'), board: o('.pw-day-board'), tray: o('.pw-tray'), pieces: document.querySelectorAll('.pw-mo-pic').length, night: document.querySelectorAll('.pw-pic[data-k$="-night"]').length, cls: document.querySelector('.pw-screen').className }; });
    ok(d.wash === 0 && Math.abs(d.dusk - (name === 'lockout' ? 0.28 : 0)) < 0.005 && d.board === 1 && d.tray === 1 && !/is-(wash|cut|rise)/.test(d.cls), `${tag}: at rest the wash is off (${d.wash}), the dusk ${d.dusk}, the board + the tray whole`);
    ok(!d.pieces && !d.night, `${tag}: THE MEMORY: no piece + no picture of the night was ever loaded (${d.pieces} / ${d.night})`);
  }
  const rest1 = await pieces();
  ok(M.after(st), `${tag}: the moment ran to its end (door ${st.door}, ${st.pic}${st.end ? ', the end screen' : ''})`);
  if (M.moment) ok(seen.has(M.moment), `${tag}: the hook named the moment while it played (${[...seen].join(', ') || 'none'})`);
  ok(M.sounds.every(n => names.some(x => x === n || (n === 'win' && /^win-(night|day)$/.test(x)))), `${tag}: its sounds started on the audio context — ${names.join(' · ')}`);
  if (name === 'vault') ok(names.includes(`win-${look}`), `${tag}: the sting = the look's (win-${look})`);
  ok(!rest0.wheelOn && !rest1.wheelOn && !/[1-9]/.test(rest1.edge.replace(/0\.0+\d*/g, '0')), `${tag}: AT REST the moving pieces are off (the screen = the painting) — wheel ${rest1.wheelOn}, edge ${rest1.edge}`);
  if (byDay) ok(!rest0.peep && !rest1.peep, `${tag}: no peephole by day`);
  else if (name === 'lockout') ok(rest1.peep === 'shut', `${tag}: LOCKED OUT leaves the slot SHUT (${rest1.peep})`);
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

// ================================================================================================ EVERY END STATE = A FRESH MOUNT
async function diffOf(p, a, c) {   // two PNGs → { max, n } (n = pixels more than 2 levels apart)
  return p.evaluate(async (x, y) => {
    const img = async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const cv = new OffscreenCanvas(i.width, i.height), g = cv.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
    const [p1, p2] = [await img(x), await img(y)]; let max = 0, n = 0, y0 = 1e9, y1 = 0, w = 390;
    for (let i = 0; i < p1.length; i += 4) { const d = Math.max(Math.abs(p1[i] - p2[i]), Math.abs(p1[i + 1] - p2[i + 1]), Math.abs(p1[i + 2] - p2[i + 2])); if (d > max) max = d; if (d > 2) { n++; const r = (i / 4 / w) | 0; if (r < y0) y0 = r; if (r > y1) y1 = r; } }
    return { max, n, rows: n ? `${y0}–${y1}` : '' };
  }, a, c);
}
const PLAY = { start: { q: '', word: null }, solve: { q: '&d1=TRAIN,SLOTH', word: 'CRANE' }, lock1: { q: '&d1=TRAIN,SLOTH,BLIMP,FUDGE,MOODY', word: 'PIZZA' }, lock2: { q: '&d1=TRAIN,CRANE&d2=STORM,PLUMB,STORK,MOUND,FIGHT', word: 'CHAIR' }, word2: { q: '&d1=TRAIN,CRANE&d2=STORM', word: 'LIGHT' } };
// how: 'back' = the look changed + changed back 0.25 s later (THE FINAL REVIEW: the first change's clean-up, 0.7 s late, threw away the look on screen: the name plate gone) · 'end' = it runs to its end · 'tap' = a tap in its middle · 'hide' = the app switched away in its middle + back 0.6 s later (run B: the flights) · 'switch' = the look changes in its middle (ms after the flips' last landing)
async function state(name, look, how, at) {
  const P = PLAY[name], tag = `${name} ${look} ${how}${how === 'end' ? '' : ` at ${at} ms`}`, ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${BASE}/tests/integration/password-preview.html?toggle=0&life=0&look=${look}${P.q}`, 'password-moments'), { waitUntil: 'domcontentloaded' });   // (life=0: no koi, no leaf: they never stand still)
  await p.waitForFunction('document.body.dataset.ready === "1" && !window.__password.busy() && !window.__password.state().moment', { timeout: 30000, polling: 50 });
  await sleep(1700);
  const other = look === 'day' ? 'night' : 'day', now = how === 'switch' ? other : look;
  const go = P.word ? `window.__password.type('${P.word}'); window.__password.enter()` : "window.__preview.view.unmount(); window.__preview.view.mount(document.getElementById('screen'), window.__preview.state)";
  await p.evaluate(js => { setTimeout(() => (0, eval)(js), 0); }, go);
  if (how !== 'end') {
    if (P.word) await p.waitForFunction('[...document.querySelectorAll(".pw-grid.is-cur .pw-row")].some(r => r.querySelectorAll(".pw-tile.is-flip").length) ', { timeout: 8000, polling: 20 }).then(() => p.waitForFunction('!document.querySelector(".pw-tile.is-flip")', { timeout: 8000, polling: 20 }));
    await sleep(at);
    if (how === 'hide') {
      const at1 = await p.evaluate(() => { const see = v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }; window.__see = see; see('hidden'); const s = window.__password.state(); return { left: window.__password.flight().length, moment: s.moment }; });
      ok(!at1.left && at1.moment !== 'dawn', `${tag}: the flight is over the moment the app is away (${at1.left} layers still moving)`);
      await sleep(600); await p.evaluate(() => window.__see('visible'));
    } else await p.evaluate((h, l) => { if (h === 'tap') document.querySelector('.pw-screen').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); else document.body.dataset.look = l; }, how, other);
    if (how === 'back') { await sleep(250); await p.evaluate(l => { document.body.dataset.look = l; }, look); }
  }
  const ended = name !== 'start' && name !== 'solve';
  const rest = `(s => s.look === '${now}' && s.pic.endsWith('-${now}') && !s.moment && !s.reveal && !s.busy ${ended ? "&& s.end && window.__password.finished() === 'RECORDED'" : ''}${name === 'solve' ? "&& s.pic.startsWith('back')" : ''})(window.__password.state())`;
  const got = await p.waitForFunction(rest, { timeout: 15000, polling: 50 }).then(() => true, () => false);
  ok(got, `${tag}: comes to its end (${got ? 'yes' : JSON.stringify(await p.evaluate(() => window.__password.state()))})`);
  await sleep(1900);   // (every fade over; the old look's layers gone)
  const drop = await p.evaluate(l => [...document.querySelectorAll('.pw-pic')].filter(e => !e.dataset.k.endsWith(l)).length, now);
  ok(drop === 0, `${tag}: the look that is not on screen holds no picture (${drop})`);
  if (ended) await p.addStyleTag({ content: '.pw-tagbox { visibility: hidden !important; }' });   // (the countdown runs on; never a style that stops the motion: it moves the keys' edges by a hair)
  // (the keypad drawn afresh before both pictures: Chromium keeps a key's old hairline after its colour has changed — the N key, 0.3 px)
  const pic = async () => { await p.evaluate(() => { const k = document.querySelector('.pw-kb'); k.style.display = 'none'; void k.offsetHeight; k.style.display = ''; }); await sleep(200); return p.screenshot({ encoding: 'base64' }); };
  const one = await pic();
  await p.evaluate("window.__preview.view.unmount(); window.__preview.view.mount(document.getElementById('screen'), window.__preview.state)");
  await p.waitForFunction(rest, { timeout: 15000, polling: 50 }).catch(() => {});
  await sleep(1900);
  const two = await pic(), d = await diffOf(p, one, two);
  if (d.n && OUT) { writeFileSync(join(OUT, `state-${tag.replace(/ /g, '-')}-a.png`), Buffer.from(one, 'base64')); writeFileSync(join(OUT, `state-${tag.replace(/ /g, '-')}-b.png`), Buffer.from(two, 'base64')); }
  ok(d.n === 0, `${tag}: the screen = a fresh mount (${d.n} px differ, at most ${d.max} levels${d.rows ? `, rows ${d.rows}` : ''})`);
  ok(!errs.length, `${tag}: no page error${errs.length ? ` — ${errs[0]}` : ''}`);
  await ctx.close();
}

for (const name of ONLY.filter(n => n !== 'states')) for (const look of LOOKS) await run(name, look);
if (ONLY.includes('states')) {
  const jobs = [];
  for (const look of LOOKS) for (const name of Object.keys(PLAY)) { jobs.push([name, look, 'end', 0]); for (const at of name === 'start' ? [60, 400] : look === 'day' ? [120, 700, 1250, 2200, 3200] : [120, 700, 1250]) jobs.push([name, look, 'switch', at]); }
  if (LOOKS.includes('day')) for (const [n, at] of [['start', 100], ['solve', 150], ['solve', 900], ['lock1', 300], ['lock2', 300], ['word2', 700], ['solve', 1700], ['word2', 2000]]) jobs.push([n, 'day', 'tap', at]);
  if (LOOKS.includes('day')) for (const [n, at] of [['solve', 100], ['solve', 900], ['solve', 1900], ['word2', 900], ['word2', 2450]]) jobs.push([n, 'day', 'hide', at]);
  for (const look of LOOKS) for (const [n, at] of [['start', 900], ['solve', 700], ['word2', 4500]]) jobs.push([n, look, 'back', at]);
  if (arg('--state')) jobs.splice(0, jobs.length, ...jobs.filter(j => j.join(' ').startsWith(arg('--state'))));   // (one alone: --state "word2 day tap")
  const N = Number(process.env.PW_JOBS || 4);
  await Promise.all(Array.from({ length: N }, async () => { while (jobs.length) await state(...jobs.shift()); }));
}
await b.close();
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
