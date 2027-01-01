// THE ALIEN RUNNER — THE LAB IN A REAL BROWSER (/alien-lab — docs/alienrun.md): a plain `node scripts/serve.mjs <port>`, no emulators.
//   node tests/integration/alienrun-lab.mjs "<chromium>" --base http://localhost:5291 [--touch] [--shots <folder>] [--speed [--secs 14] [--cpu 4]]
//   --touch  a real thumb: the start, every swipe while it moves, two swipes in one touch, the hold + 3-2-1, a run to its end, PLAY AGAIN, COPY MY RUNS
//   --shots  one picture a stage (+ its second half) at 390 × 844 × 2 with the bot at the wheel, the start card, the end card
//   --props  every prop + the big cells, alone on the road, 1.2 s and 0.45 s before it arrives (--gray = in black and white, --test = the old test colors)
//   --poses  his moves as strips, eight to ten pictures each, side by side (--gray too); --strips "flight:0.3,0.5 crash:0.1,0.3" = whole pictures at those parts of a stage (0.97@20/40/60 = from there on, those ticks side by side; --moves '{"30":"l"}')
//   --pieces <folder>  the 18 new pieces of R6, each as he sees it: a picture a row, 1.2 s before it arrives, the bold bot at the wheel (--gray)
//   --draws  the most draws + triangles of one picture over whole stages (the bold bot steps by hand, no clock)
//   --speckle the force field as an iPhone rounds it (R6): the shader of R5 must show the green speckles, today's must not
//   --film   <file.mp4> --stage flight --from 0 --to 43: the bot's run, picture by picture (60 a second), through ffmpeg (FFMPEG = its path)
//   --sound  with --film: the run's own sounds, rendered from the game's own player + ears into the film (and beside it as a .wav); without a film: <file.wav> --stage --from --to
//   --feet   <folder>: him in the very picture a step is heard, moon + road, both feet (R7)
//   --speed  390 × 844 × 3, the processor slowed, a stage a run: every frame counted (a timing run: it waits for a quiet machine)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { join } from 'node:path';
const A = process.argv.slice(2), has = k => A.includes(`--${k}`), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 || !A[i + 1] || A[i + 1].startsWith('--') ? d : A[i + 1]; }, BASE = opt('base', 'http://localhost:5173'), sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, s) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', s); };
const speed = has('speed'), b = await puppeteer.launch({ executablePath: A[0], headless: true, protocolTimeout: 170000, ...(speed ? { timing: true, realCompositor: true } : {}), args: ['--autoplay-policy=no-user-gesture-required'] });
const errs = [], calls = [];
async function page(query, dpr = 2) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  p.on('pageerror', e => errs.push(String(e.message || e))); p.on('request', r => { if (/\/api\/|firebase/i.test(r.url())) calls.push(r.url()); });
  await p.goto(guardUrl(`${BASE}/alien-lab${query}`, 'alienrun-lab.mjs')); await p.waitForFunction("document.body.dataset.ready === '1' && !!window.__ar", { timeout: 30000 }); return { p, close: () => ctx.close() };
}
const st = (p, js) => p.evaluate(`(() => { const r = __ar.run(); return ${js}; })()`);
if (has('touch')) {
  const { p, close } = await page('?seed=touch'); await p.waitForFunction('document.body.dataset.loaded', { timeout: 20000 }); const c = await p.createCDPSession(), T = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const flick = async (...pts) => { await T('touchStart', ...pts[0]); let [x, y] = pts[0]; for (const [X, Y] of pts.slice(1)) { for (let i = 1; i <= 5; i++) await T('touchMove', x + (X - x) * i / 5, y + (Y - y) * i / 5); [x, y] = [X, Y]; } await T('touchEnd'); };
  await p.evaluate(() => { window.__t0 = 0; addEventListener('pointerup', () => { window.__t0 = window.__t0 || performance.now(); }, true); const look = () => { if (__ar.mode() === 'run' && __ar.run().t > 0) window.__t1 = performance.now(); else requestAnimationFrame(look); }; look(); });   // (stamped in the page: a busy PC's trip to the test and back is not the game's)
  await T('touchStart', 195, 400); await T('touchEnd'); await p.waitForFunction('!!window.__t1'); const first = Math.round(await p.evaluate('__t1 - __t0')); ok(first < 500, `one tap: he runs within half a second (${first} ms)`);
  await p.waitForFunction("(__ar.sfx.stats().played['step-moon'] || 0) >= 2", { timeout: 6000 }).catch(() => {}); { const s = await p.evaluate('__ar.sfx.stats()'); ok(s.files === 38 && s.played['step-moon'] >= 2, `the tap wakes the sound: ${s.files} of ${s.of} files, ${s.played['step-moon'] || 0} steps heard`); }
  await p.evaluate(() => { const r = __ar.run(); r.course.obs.length = 0; r.course.rows.length = 0; r.course.cells.length = 0; r.done = new Uint8Array(0); });   // (an empty road: only the thumb is on trial)
  await T('touchStart', 250, 600); await T('touchMove', 240, 600); await T('touchMove', 231, 600); const mid = await st(p, 'r.log.length'); await T('touchMove', 150, 604); ok(mid === 1, 'a swipe fires at 18 px, the thumb still down'); await sleep(40); ok((await st(p, 'r.log.length')) === 1 && (await st(p, 'r.lane')) === 0, 'the rest of the same flick fires nothing'); await T('touchEnd');
  await flick([200, 600], [270, 600], [270, 520]); await sleep(60); ok((await st(p, 'r.log.map(q => q[1]).join("")')) === 'lru' && (await st(p, 'r.st')) === 1, 'one touch, two swipes: right, then up');
  await p.waitForFunction('__ar.run().st === 0'); await flick([200, 560], [200, 640]); await sleep(60); ok((await st(p, 'r.st')) === 2, 'down = the duck');
  ok(await p.evaluate('scrollY === 0 && (visualViewport ? visualViewport.scale === 1 : true)'), 'nothing scrolls, nothing zooms');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__h }); window.__h = true; document.dispatchEvent(new Event('visibilitychange')); }); const t1 = await st(p, 'r.t'); await sleep(300); ok((await st(p, 'r.t')) === t1 && (await p.evaluate('__ar.mode()')) === 'held', 'away: the run stands still'); { const a = await p.evaluate('JSON.stringify(__ar.sfx.stats().played)'), v = await p.evaluate('__ar.sfx.stats().voices'); await sleep(200); ok(v === 0 && a === (await p.evaluate('JSON.stringify(__ar.sfx.stats().played)')), 'away: nothing sounds, nothing starts'); }
  await p.evaluate(() => { window.__h = false; document.dispatchEvent(new Event('visibilitychange')); }); await sleep(200); const n = await p.evaluate("document.querySelector('.ar-count').textContent"); ok(n === '3', `back: it counts from ${n}`); await p.waitForFunction("__ar.mode() === 'run'", { timeout: 5000 });
  // a big cell over a barricade-high thing: the thumb jumps, + 50, the score is the number on top
  await p.evaluate(async () => { const C = await import('/js/games/alienrun/course.js'), r = __ar.run(), d = r.d + Math.floor(r.v * 0.9) * 60; r.course.cells.push(C.bigCell('r', r.lane, d, 0)); r.taken = new Uint8Array(1); r.c0 = 0; }); await sleep(420); await flick([200, 640], [200, 560]); await p.waitForFunction('__ar.run().big === 1', { timeout: 3000 }); await sleep(90);
  const [plus, top, want] = await p.evaluate("(() => { const r = __ar.run(); return [getComputedStyle(document.querySelector('.ar-plus')).opacity, Number(document.querySelector('.ar-m').firstChild.data), Math.floor((r.d - r.from) / 60000) + 10 * r.cells]; })()"); ok(Number(plus) > 0.3 && Math.abs(top - want) <= 3 && (await st(p, 'r.cells')) === 5, `a big cell with a real jump: 5 cells, +50 shows, the top number is the score (${top})`);
  // a run nobody steers: three hits, the end card, PLAY AGAIN with a thumb
  await p.evaluate('__ar.start()'); await p.waitForFunction("__ar.mode() === 'end' && !document.querySelector('.ar-end').hidden", { timeout: 30000 }); const card = await p.evaluate("document.querySelector('.ar-end').innerText.replace(/\\n+/g, ' | ')"); ok(/^(A|AN|THE) /.test(card) && /THE MOON/.test(card), `the end card: ${card}`);
  await sleep(450); const B = await p.evaluate("(() => { const q = document.querySelector('.ar-again').getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2, q.width, q.height]; })()"); await T('touchStart', B[0], B[1]); await T('touchEnd'); await sleep(250); ok((await p.evaluate("__ar.mode()")) === 'run' && B[3] >= 60, 'PLAY AGAIN: a new run within half a second');
  const text = await p.evaluate('__ar.runsText()'); ok(text.split('\n').length >= 2 && /touch/.test(text) && /@\d/.test(text) && /, moon, real, on, R7$/.test(text), `COPY MY RUNS: ${text.split('\n').pop()}`);
  await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('ar:runs')); a.unshift({ at: '2026-12-31T14:00', seed: 'old', trip: 1, from: 'moon', m: 100, c: 2, s: 120, t: 9, end: 'moon/rock', hits: [], quit: 0, next: 3, pr: 0 }); localStorage.setItem('ar:runs', JSON.stringify(a)); }); ok(/^.*old.*, -, -, moon, test, on, R1$/m.test(await p.evaluate('__ar.runsText()')), 'an old run stays in the list, marked R1');
  // the switch: REAL COLORS on by default; off = the old test colors + their key on the start card
  const shows = q => p.evaluate(q => getComputedStyle(document.querySelector(q)).display !== 'none', q); ok((await shows('.ar-moves')) && !(await shows('.ar-key')), 'REAL COLORS on: the four moves, no color key');
  await p.evaluate(() => [...document.querySelectorAll('.ar-panel button')].find(b => b.textContent === 'REAL COLORS').click()); ok(!(await shows('.ar-moves')) && (await shows('.ar-key')) && !(await p.evaluate("__ar.opt.real")), 'the switch: the old test colors come back'); await close();
}
if (has('shots')) {
  const dir = opt('shots', './shots'); mkdirSync(dir, { recursive: true });
  { const { p, close } = await page(''); await sleep(1200); await p.screenshot({ path: join(dir, '00-start.png') }); await close(); }
  const jobs = opt('at', '') ? opt('at', '').split(' ').map(j => { const [s, ...t] = j.split(':'); return [s, t[0].split(',').map(Number)]; }) : [['moon', [6, 14, 26, 34, 39.2]], ['flight', [6, 17, 30]], ['farm', [7, 16, 28, 36]], ['ny', [8, 17, 22, 26, 34]], ['ts', [8, 16, 27, 31.5]]];
  await Promise.all(jobs.map(async ([s, at], i) => { const { p, close } = await page(`?stage=${s}&seed=${opt('seed', 'shot')}&auto=${opt('bot', 'bold')}`); await p.waitForFunction('document.body.dataset.loaded', { timeout: 20000 }).catch(() => {}); for (const t of at) { await p.waitForFunction(`__ar.run().t >= ${Math.round(t * 60)}`, { timeout: 120000, polling: 16 }); await p.screenshot({ path: join(dir, `${i + 1}-${s}-${String(t).replace('.', '_')}.png`) }); } await close(); }));
  { const { p, close } = await page('?seed=shot'); await p.waitForFunction('document.body.dataset.loaded', { timeout: 20000 }); await p.evaluate('__ar.start()'); await p.waitForFunction("__ar.mode() === 'end' && !document.querySelector('.ar-end').hidden", { timeout: 40000 }); await sleep(300); await p.screenshot({ path: join(dir, '6-end.png') }); await close(); }
  console.log('shots →', dir);
}
if (has('props')) {
  const dir = opt('props', './shots'), extra = has('test') ? '&real=0' : ''; mkdirSync(dir, { recursive: true });
  // [name, the row, the lane of a big cell]
  const LIST = { moon: [['rock', '.r.'], ['rocks', 'rrr'], ['lander', '.L.'], ['dish', '.d.'], ['astronaut', '.A.'], ['astronaut-edge', 'rA.'], ['buggy', '.B.'], ['rock-big', 'L.r', 2], ['dish-big', '.d.', 1]], flight: [['satellite', '.s.'], ['burning-rock', '.b.'], ['door-low', '.l.'], ['door-high', '.h.'], ['door-side', '.m.'], ['door-low-big', 'h.l', 2], ['door-high-big', '.hm', 1]],
    farm: [['fence', '.f.'], ['bale', '.y.'], ['bale-fence', 'f.y'], ['cow', '.c.'], ['combine', 'CC.'], ['duster', 'PPP'], ['cow-big', '.fc', 2], ['bale-big', 'y.y', 0]], ny: [['taxi', '.t.'], ['barricade', '.q.'], ['bus', '.u.'], ['ball', '.w.'], ['drone', '.o.'], ['barricade-big', '.tq', 2], ['drone-big', 'u.o', 2]], ts: [['three', 'wqt'], ['three-b', 'oqt']] };
  const only = opt('only', ''); if (only) for (const s in LIST) { LIST[s] = LIST[s].filter(l => l[0].startsWith(only)); if (!LIST[s].length) delete LIST[s]; }
  await Promise.all(Object.entries(LIST).map(async ([s, list]) => {
    const { p, close } = await page(`?stage=${s}&seed=props${extra}`); await p.waitForFunction('document.body.dataset.loaded', { timeout: 20000 }); if (has('gray')) await p.addStyleTag({ content: 'canvas { filter: grayscale(1); }' });
    await p.evaluate(async () => { window.__c = await import('/js/games/alienrun/course.js'); window.__tu = await import('/js/games/alienrun/tuning.js'); __ar.start(); __ar.hold(true); document.querySelector('.ar-word').style.display = 'none'; });
    for (const [name, row, big] of list) for (const [tag, sec] of [['far', 1.2], ['near', 0.45], ...(row === 'PPP' ? [['close', 0.2], ['moon1', 5.6], ['moon2', 4.6], ['turns', 3.4]] : [])]) {   // (the plane too as it crosses the moon)
      await p.evaluate((row, big, sec) => new Promise(res => {
        const r = __ar.run(), C = window.__c, U = window.__tu, seg = C.SEG[r.stage0]; r.d = seg.from + Math.floor(seg.len * (row.includes('s') ? 0.12 : row.includes('b') ? 0.7 : 0.4) / 60000) * 60000; const v = C.speedAt(r.d), d = r.d + Math.floor(v * sec) * 60, obs = [], cells = []; r.v = v; r.x = 0; r.lane = 1;
        for (let i = 0; i < 3; i++) { const ch = row[i]; if (ch === '.') continue; const k = U.KIND[ch], K = U.KINDS[k]; let n = 1; while (K.w && row[i + n] === ch) n++; const x = C.laneX(i) + (n - 1) * U.LANE / 2; obs.push({ k, d, lane: i, n, x, hw: K.hw, len: K.len, v, x0: x, x1: x }); i += n - 1; }
        if (big != null) cells.push(C.bigCell(row[big], big, d, r.stage0)); r.course = { obs, cells, rows: [], trip: 0 }; r.o0 = r.c0 = r.r0 = 0; r.done = new Uint8Array(3); r.taken = new Uint8Array(3);
        for (let i = 0; i < 40; i++) __ar.view.draw(r, { d: r.d, x: 0, y: r.y }, 1, 0.016); requestAnimationFrame(() => { __ar.view.draw(r, { d: r.d, x: 0, y: r.y }, 1, 0); requestAnimationFrame(res); });
      }), row, big ?? null, sec);
      await p.screenshot({ path: join(dir, `${s}-${name}-${tag}.png`) });
    }
    await close();
  }));
  console.log('props →', dir);
}
/** in the page: the run steps by hand, chosen ticks are painted side by side into one picture. crop = [x, y, w, h] of the 390 × 844 screen around him (null: the whole screen) */
const STRIP = `window.__strip = async ({ moves = {}, at, crop = null, scale = 1, empty = true, gray = false }) => {
  const r = __ar.run(), v = __ar.view, src = v.renderer.domElement, k = src.width / 390, [cx, cy, w, h] = crop || [0, 0, 390, 844], out = document.createElement('canvas'), c = out.getContext('2d'); out.width = Math.round(at.length * (w + 4) * scale); out.height = Math.round(h * scale); if (gray) c.filter = 'grayscale(1)';
  if (empty) { r.course = { obs: [], cells: [], rows: [], trip: r.trip }; r.o0 = r.c0 = r.r0 = 0; r.done = new Uint8Array(1); r.taken = new Uint8Array(1); } const prev = { d: r.d, x: r.x, y: r.y }; let n = 0; const E = await import('/js/games/alienrun/engine.js');
  for (let t = 0; t <= at[at.length - 1]; t++) { for (const q of moves[t] || '') E.swipe(r, q); prev.d = r.d; prev.x = r.x; prev.y = r.y; E.step(r); for (const e of r.ev) if (e[0] === E.EV.LAND) v.dust(e[1] === 1); else if (e[0] === E.EV.BOUNCE) v.cow(r.course.obs.findIndex((o, i) => r.done[i] && Math.abs(o.d - r.d) < 360000)); v.draw(r, prev, 1, 1 / 60); if (t === at[n]) { c.drawImage(src, cx * k, cy * k, w * k, h * k, n * (w + 4) * scale, 0, w * scale, h * scale); n++; } }
  return out.toDataURL('image/png').slice(22); };`;
const still = async (query, dpr = 2) => { const o = await page(query, dpr); await o.p.waitForFunction('document.body.dataset.loaded', { timeout: 20000 }); await o.p.evaluate(STRIP); return o; };
const begin = (p, part) => p.evaluate(async part => { const C = await import('/js/games/alienrun/course.js'); __ar.start(); __ar.hold(true); const r = __ar.run(), s = C.SEG[r.stage0]; r.d = s.from + Math.floor(s.len * part / 60000) * 60000; r.v = C.speedAt(r.d); __ar.view.reset(); }, part);
if (has('poses')) {
  const dir = opt('poses', './shots'), B = [95, 330, 200, 330]; mkdirSync(dir, { recursive: true }); const seq = (a, b, n) => Array.from({ length: n }, (_, i) => Math.round(a + (b - a) * i / (n - 1)));
  // [name, stage, the ticks of the swipes, the ticks painted, how many tries: every try starts a tick later, so each kind of jump comes up]
  const LIST = [['slide', 'moon', { 30: 'd' }, seq(28, 70, 10)], ['slide-ny', 'ny', { 30: 'd' }, seq(28, 70, 10)], ...[0, 1, 2, 3, 4, 5].map(i => [`jump-${i}`, 'moon', { [30 + i]: 'u' }, seq(30 + i, 92 + i, 10)]), ['slam', 'moon', { 30: 'u', 55: 'd' }, seq(50, 68, 10)], ['slam-b', 'moon', { 32: 'u', 60: 'd' }, seq(56, 74, 10)], ...[0, 1, 2].map(i => [`jump-ny-${i}`, 'ny', { [30 + i]: 'u' }, seq(30 + i, 68 + i, 10)]), ['run', 'moon', {}, seq(30, 72, 10)]];
  const only = opt('only', ''); await Promise.all(LIST.filter(l => !only || l[0].startsWith(only)).map(async ([name, stage, moves, at]) => { const { p, close } = await still(`?stage=${stage}&seed=poses`); await begin(p, 0.2); writeFileSync(join(dir, `${name}.png`), Buffer.from(await p.evaluate(o => window.__strip(o), { moves, at, crop: B, scale: 1, gray: has('gray') }), 'base64')); await close(); })); console.log('poses →', dir);
}
if (has('strips')) {
  const dir = opt('to-dir', './shots'); mkdirSync(dir, { recursive: true });
  for (const [i, job] of opt('strips', '').split(' ').entries()) { const [stage, parts] = job.split(':'), { p, close } = await still(`?stage=${stage}&seed=${opt('seed', 'shot')}`), all = []; for (const w of parts.split(',')) { const [q, ts] = w.split('@'); await p.evaluate("document.querySelector('.ar-hud').classList.add('is-on')"); await begin(p, Number(q)); all.push(await p.evaluate(o => window.__strip(o), { at: ts ? ts.split('/').map(Number) : [40], moves: ts ? JSON.parse(opt('moves', '{}')) : {}, empty: has('empty'), scale: 2, gray: has('gray') })); } for (const [k, b64] of all.entries()) writeFileSync(join(dir, `${opt('name', 's')}${i}-${stage}-${parts.split(',')[k].split('@')[0]}.png`), Buffer.from(b64, 'base64')); await close(); } console.log('strips →', dir);
}
if (has('speckle')) {
  const { p, close } = await page(''), [old, now] = await p.evaluate(async () => {
    const T = await import('three'), { BUBBLE_F } = await import('/js/games/alienrun/flight.js'), W = 420, H = 300, r = new T.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }), cam = new T.Camera(), scene = new T.Scene(); r.setSize(W, H, false); r.setClearColor(0x101030, 1);
    const mat = f => new T.ShaderMaterial({ uniforms: { uF: { value: new T.Vector4(1, 0.2, 0, 0) }, uHit: { value: new T.Vector2(1, 0) } }, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthTest: false, vertexShader: 'varying vec2 vQ; varying vec2 vS; void main() { vQ = position.xy * 1.4; vS = vec2(62.0, 44.0); gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: f }), m = new T.Mesh(new T.PlaneGeometry(2, 2)); m.frustumCulled = false; scene.add(m);
    const shot = f => { m.material = mat(f); r.render(scene, cam); const g = r.getContext(), a = new Uint8Array(W * H * 4); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a); return a; }, must = (s, a, b) => { if (!s.includes(a)) throw new Error(`not in the shader: ${a}`); return s.replace(a, () => b); };
    const good = shot(BUBBLE_F), now = shot(must(BUBBLE_F, 'cut = smoothstep(-0.6, 0.6, off + g)', 'cut = min(smoothstep(-0.6, 0.6, off + g), 0.99999994)')); let n = 0, lit = 0; for (let i = 0; i < now.length; i += 4) { if (Math.abs(now[i] - good[i]) + Math.abs(now[i + 1] - good[i + 1]) + Math.abs(now[i + 2] - good[i + 2]) > 24) n++; if (good[i + 2] > 200) lit++; } r.dispose(); return [lit, n];
  });
  ok(old > 500, `the force field is there: ${old} bright pixels`); ok(now === 0, `rounded as an iPhone does: ${now} wrong pixels (R5's had green speckles)`); await close();
}
if (has('pieces')) {
  const dir = opt('pieces', './shots'); mkdirSync(dir, { recursive: true }); const NEW = { moon: [0, 16, 19], flight: [1, 17, 22], farm: [3, 15, 18], ny: [4, 14, 18], ts: [5, 10, 13] };
  await Promise.all(Object.entries(NEW).map(async ([s, [n, a, z]]) => { const { p, close } = await still(`?stage=${s}&seed=poses`); if (has('gray')) await p.evaluate('window.__gray = true');
    for (let i = a; i < z; i++) { const url = await p.evaluate(async (n, i) => {
      const C = await import('/js/games/alienrun/course.js'), E = await import('/js/games/alienrun/engine.js'), { createBot } = await import('/js/games/alienrun/bot.js'); let seed, rows; for (let k = 0; k < 400 && !rows; k++) { const c = C.buildTrip(`p${k}`, 0, { first: n }), id = r => r.s === n && /^\d+$/.test(r.piece) && Number(r.piece.slice(2)) === i, f = c.rows.findIndex(id); if (f > 0 || (f === 0 && k > 200)) { const q = []; for (let j = f; c.rows[j] && id(c.rows[j]) && q.length < C.PIECES[n][i].rows.length; j++) q.push(c.rows[j]); if (q.length === C.PIECES[n][i].rows.length) { seed = `p${k}`; rows = q; } } } if (!rows) return null;
      const src = __ar.view.renderer.domElement, out = document.createElement('canvas'), c = out.getContext('2d'); out.width = rows.length * 394; out.height = 844; if (window.__gray) c.filter = 'grayscale(1)';
      const run = E.createRun(seed, { stage: n }), bot = createBot({ seed, bold: true, cow: true }), prev = {}; __ar.start(); __ar.hold(true); __ar.view.reset(); let j = 0; while (j < rows.length) { prev.d = run.d; prev.x = run.x; prev.y = run.y; bot.act(run); E.step(run); const near = rows[j].d - run.d <= run.v * 72; if (near || rows[j].d - run.d < run.v * 110) __ar.view.draw(run, prev, 1, 1 / 60); if (near) { c.drawImage(src, j * 394, 0, 390, 844); j++; } } return out.toDataURL('image/png').slice(22);
    }, n, i); ok(!!url, `${s}, new piece ${i}: seen`); if (url) writeFileSync(join(dir, `${s}-${i}.png`), Buffer.from(url, 'base64')); } await close(); }));
}
if (has('draws')) {
  await Promise.all(opt('stages', 'moon flight farm').split(' ').map(async s => { const { p, close } = await still(`?stage=${s}&seed=${opt('seed', 'draws')}&trip=${opt('trip', 1)}`); const [d, t, at] = await p.evaluate(async () => {
    const E = await import('/js/games/alienrun/engine.js'), { createBot } = await import('/js/games/alienrun/bot.js'), I = __ar.view.renderer.info; I.autoReset = false; __ar.start(); __ar.hold(true); const r = __ar.run(), bot = createBot({ seed: 'd', bold: true, cow: true }), q = {}; let most = [0, 0, 0], from = r.stage; while ((r.stage === from || r.stage === from + 1) && r.t < 2700) { q.d = r.d; q.x = r.x; q.y = r.y; bot.act(r); E.step(r); if (r.t % 4) continue; I.reset(); __ar.view.draw(r, q, 1, 1 / 15); if (I.render.calls > most[0]) most[0] = I.render.calls; if (I.render.triangles > most[1]) { most[1] = I.render.triangles; most[2] = r.t / 60; } } I.autoReset = true; return most; });
    ok(d <= 60 && t <= 120000, `${s}, trip ${opt('trip', 1)}: at most ${d} draws and ${t} triangles a picture (the most triangles at ${at.toFixed(0)} s)`); await close(); }));
}
if (has('bounce')) {
  // the cow, touched: eight pictures from just before to the top of the bounce
  const dir = opt('bounce', './shots'); mkdirSync(dir, { recursive: true }); const { p, close } = await still('?stage=farm&seed=poses'); await begin(p, 0.2);
  await p.evaluate(async () => { const C = await import('/js/games/alienrun/course.js'), U = await import('/js/games/alienrun/tuning.js'), r = __ar.run(), K = U.KINDS[U.COW], d = r.d + Math.floor(r.v * 0.75) * 60; r.course = { obs: [{ k: U.COW, d, lane: 1, n: 1, x: 0, hw: K.hw, len: K.len, v: r.v, x0: 0, x1: 0 }], cells: [], rows: [], trip: 0 }; r.o0 = r.c0 = r.r0 = 0; r.done = new Uint8Array(1); r.taken = new Uint8Array(1); });
  const o = { moves: { 24: 'u' }, at: opt('at', '44,47,50,52,54,57,61,66,74').split(',').map(Number), crop: [75, 250, 240, 420], empty: false, gray: has('gray') }; writeFileSync(join(dir, 'cow-bounce.png'), Buffer.from(await p.evaluate(o => window.__strip(o), o), 'base64')); ok((await st(p, 'r.bounces')) === 1, 'the cow: one bounce'); await close();
}
/** in the page: the game's own player on an offline clock; window.__ears hears the run, window.__wav() = the sound of it all */
const TAPE = `async secs => { const { createSfx } = await import('/js/games/alienrun/sfx.js'), { createEars } = await import('/js/games/alienrun/ears.js'), o = new OfflineAudioContext(1, Math.ceil(secs * 48000), 48000), T = window.__tape = { t: 0 };
  const ctx = new Proxy(o, { get: (x, k) => (k === 'currentTime' ? T.t : k === 'outputLatency' || k === 'baseLatency' ? 0 : typeof x[k] === 'function' ? x[k].bind(x) : x[k]) }), eng = { getContext: () => ctx, getSfxBus: () => o.destination, isUnlocked: () => true, effects: () => true, onRebuild() {}, onUnlock() {}, onHush() {}, holdBed() {} }, sfx = window.__sfx = createSfx({ eng }); await sfx.load(); const ears = window.__ears = createEars(sfx); __ar.view.state.onStep = m => { T.steps = (T.steps || 0) + 1; ears.step(m); };
  window.__wav = async () => { const b = (await o.startRendering()).getChannelData(0), a = new Int16Array(b.length); for (let i = 0; i < b.length; i++) a[i] = Math.max(-1, Math.min(1, b[i])) * 32767; const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }; return sfx.stats().files; }`;
const wavFile = (path, b64) => { const d = Buffer.from(b64, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(96000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); writeFileSync(path, Buffer.concat([h, d])); };
if (has('feet')) {
  const dir = opt('feet', './shots'); mkdirSync(dir, { recursive: true }); for (const stage of ['moon', 'farm']) { const { p, close } = await still(`?stage=${stage}&seed=poses`); await begin(p, 0.3); const url = await p.evaluate(async () => { const E = await import('/js/games/alienrun/engine.js'), r = __ar.run(), v = __ar.view, src = v.renderer.domElement, k = src.width / 390, out = document.createElement('canvas'), c = out.getContext('2d'); out.width = 8 * 154; out.height = 200; r.course = { obs: [], cells: [], rows: [], trip: 0 }; r.o0 = r.c0 = r.r0 = 0; r.done = r.taken = new Uint8Array(1); let n = 0, due = -1; v.state.onStep = () => { due = 2; }; const q = {}; for (let t = 0; t < 400 && n < 8; t++) { q.d = r.d; q.x = r.x; q.y = r.y; E.step(r); v.draw(r, q, 1, 1 / 60); if (due >= 0 && due-- === 0) { c.drawImage(src, 120 * k, 470 * k, 150 * k, 200 * k, n * 154, 0, 150, 200); n++; } } return out.toDataURL('image/png').slice(22); }); writeFileSync(join(dir, `feet-${stage}.png`), Buffer.from(url, 'base64')); await close(); } console.log('feet →', dir);
}
if (has('sound') && !has('film')) {
  const file = opt('sound', 'run.wav'), from = Number(opt('from', 0)), to = Number(opt('to', 60)), { p, close } = await still(`?stage=${opt('stage', 'moon')}&seed=${opt('seed', 'shot')}`, 1); await p.evaluate(`(${TAPE})(${to - from})`);
  const [b64, stats] = await p.evaluate(async (from, to) => { const { createBot } = await import('/js/games/alienrun/bot.js'), E = await import('/js/games/alienrun/engine.js'); __ar.start(); __ar.hold(true); const r = __ar.run(), bot = createBot({ seed: 'film', bold: true, cow: true }), q = {}; for (let t = 0; t < to * 60; t++) { q.d = r.d; q.x = r.x; q.y = r.y; bot.act(r); E.step(r); if (t >= from * 60) { __tape.t = (t - from * 60) / 60; __ears.tick(r); } __ar.view.draw(r, q, 1, 1 / 60); } return [await __wav(), { ...__sfx.stats(), steps: __tape.steps }]; }, from, to); wavFile(file, b64); console.log(JSON.stringify(stats)); await close();
}
if (has('film')) {
  // (each tick is drawn, taken, handed to ffmpeg: the film is smooth however busy the PC is)
  const file = opt('film', 'film.mp4'), stage = opt('stage', 'flight'), from = Number(opt('from', 0)), to = Number(opt('to', 43)), { p, close } = await still(`?stage=${stage}&seed=${opt('seed', 'shot')}`, 2);
  await p.evaluate(async bold => { const { createBot } = await import('/js/games/alienrun/bot.js'); __ar.start(); __ar.hold(true); window.__bot = createBot({ seed: 'film', bold, cow: true }); window.__E = await import('/js/games/alienrun/engine.js'); window.__p = { d: 0, x: 0, y: 0 }; }, opt('bot', 'bold') === 'bold'); const loud = has('sound'); if (loud) await p.evaluate(`(${TAPE})(${to - from})`); const only = loud ? `${file}.mp4` : file;
  const ff = spawn(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-i', '-', '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-pix_fmt', 'yuv420p', only], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let t = 0; t < to * 60; t += 6) { const list = await p.evaluate(async (t, from) => { const r = __ar.run(), q = window.__p, out = []; for (let i = 0; i < 6; i++) { q.d = r.d; q.x = r.x; q.y = r.y; window.__bot.act(r); window.__E.step(r); if (window.__tape && t + i >= from * 60) { __tape.t = (t + i) / 60 - from; __ears.tick(r); } __ar.hear(r.ev); __ar.view.draw(r, q, 1, 1 / 60); if (t + i >= from * 60) out.push(__ar.view.renderer.domElement.toDataURL('image/jpeg', 0.93).slice(23)); } return out; }, t, from); for (const j of list) if (!ff.stdin.write(Buffer.from(j, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.once('close', r)); if (loud) { wavFile(`${file}.wav`, await p.evaluate('__wav()')); spawnSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-i', only, '-i', `${file}.wav`, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', file], { stdio: 'inherit' }); } await close(); console.log('film →', file);
}
if (speed) {
  const secs = Number(opt('secs', 10)), cpu = Number(opt('cpu', 4)), q = (a, k) => a[Math.min(a.length - 1, Math.floor(a.length * k))];
  for (const s of opt('stages', 'moon flight farm ny ts').split(' ')) {
    const { p, close } = await page(`?stage=${s}&seed=${opt('seed', 'speed')}&auto=${opt('bot', '1')}&trip=${opt('trip', 1)}`, 3); await p.waitForFunction('document.body.dataset.loaded && __ar.run().t > 30', { timeout: 30000 }); await p.touchscreen.tap(195, 500); await p.emulateCPUThrottling(cpu); await sleep(700);   // (the tap wakes the sound: it plays while he is measured)
   
    const a = await p.evaluate(ms => new Promise(res => { const out = []; let last = 0; const t0 = performance.now(); const f = t => { if (last) out.push(t - last); last = t; if (performance.now() - t0 > ms) res(out); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), secs * 1000); a.sort((x, y) => x - y);
    const fps = 1000 * a.length / a.reduce((x, y) => x + y, 0), late = a.filter(x => x > 20).length, info = await p.evaluate('[__ar.view.renderer.info.render.calls, __ar.view.renderer.info.render.triangles, Object.values(__ar.sfx.stats().played).reduce((x, y) => x + y, 0), __ar.view.renderer.getPixelRatio()]');
    ok(fps > 59 && late <= a.length * 0.01, `${s}, trip ${opt('trip', 1)}, cpu ${cpu}x: ${fps.toFixed(1)} fps, p95 ${q(a, 0.95).toFixed(1)} ms, worst ${q(a, 1).toFixed(1)}, over 20 ms ${late} of ${a.length}; ${info[0]} draws, ${info[1]} triangles; ${info[2]} sounds; ${info[3]}x sharp`); await close();
  }
}
ok(!errs.length, `no page error${errs.length ? `: ${errs.slice(0, 4).join(' · ')}` : ''}`); ok(!calls.length, `no server call${calls.length ? `: ${calls[0]}` : ''}`);
await b.close(); process.exit(bad ? 1 : 0);
