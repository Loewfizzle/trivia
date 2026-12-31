// THE ALIEN RUNNER — THE LAB IN A REAL BROWSER (/alien-lab — docs/alienrun.md): a plain `node scripts/serve.mjs <port>`, no emulators.
//   node tests/integration/alienrun-lab.mjs "<chromium>" --base http://localhost:5291 [--touch] [--shots <folder>] [--speed [--secs 14] [--cpu 4]]
//   --touch  a real thumb: the start, every swipe while it moves, two swipes in one touch, the hold + 3-2-1, a run to its end, PLAY AGAIN, COPY MY RUNS
//   --shots  one picture a stage (+ its second half) at 390 × 844 × 2 with the bot at the wheel, the start card, the end card
//   --speed  390 × 844 × 3, the processor slowed, a stage a run: every frame counted (a timing run: it waits for a quiet machine)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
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
  const { p, close } = await page('?seed=touch'), c = await p.createCDPSession(), T = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const flick = async (...pts) => { await T('touchStart', ...pts[0]); let [x, y] = pts[0]; for (const [X, Y] of pts.slice(1)) { for (let i = 1; i <= 5; i++) await T('touchMove', x + (X - x) * i / 5, y + (Y - y) * i / 5); [x, y] = [X, Y]; } await T('touchEnd'); };
  await p.evaluate(() => { window.__t0 = 0; addEventListener('pointerup', () => { window.__t0 = window.__t0 || performance.now(); }, true); });
  await T('touchStart', 195, 400); await T('touchEnd'); await p.waitForFunction("__ar.mode() === 'run' && __ar.run().t > 0"); ok(await p.evaluate('performance.now() - __t0') < 500, 'one tap: he runs within half a second');
  await p.evaluate(() => { const r = __ar.run(); r.course.obs.length = 0; r.course.rows.length = 0; r.course.cells.length = 0; r.done = new Uint8Array(0); });   // (an empty road: only the thumb is on trial)
  await T('touchStart', 250, 600); await T('touchMove', 240, 600); await T('touchMove', 231, 600); const mid = await st(p, 'r.log.length'); await T('touchMove', 150, 604); ok(mid === 1, 'a swipe fires at 18 px, the thumb still down'); await sleep(40); ok((await st(p, 'r.log.length')) === 1 && (await st(p, 'r.lane')) === 0, 'the rest of the same flick fires nothing'); await T('touchEnd');
  await flick([200, 600], [270, 600], [270, 520]); await sleep(60); ok((await st(p, 'r.log.map(q => q[1]).join("")')) === 'lru' && (await st(p, 'r.st')) === 1, 'one touch, two swipes: right, then up');
  await p.waitForFunction('__ar.run().st === 0'); await flick([200, 560], [200, 640]); await sleep(60); ok((await st(p, 'r.st')) === 2, 'down = the duck');
  ok(await p.evaluate('scrollY === 0 && (visualViewport ? visualViewport.scale === 1 : true)'), 'nothing scrolls, nothing zooms');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__h }); window.__h = true; document.dispatchEvent(new Event('visibilitychange')); }); const t1 = await st(p, 'r.t'); await sleep(300); ok((await st(p, 'r.t')) === t1 && (await p.evaluate('__ar.mode()')) === 'held', 'away: the run stands still');
  await p.evaluate(() => { window.__h = false; document.dispatchEvent(new Event('visibilitychange')); }); await sleep(200); const n = await p.evaluate("document.querySelector('.ar-count').textContent"); ok(n === '3', `back: it counts from ${n}`); await p.waitForFunction("__ar.mode() === 'run'", { timeout: 5000 });
  // a run nobody steers: three hits, the end card, PLAY AGAIN with a thumb
  await p.evaluate('__ar.start()'); await p.waitForFunction("__ar.mode() === 'end' && !document.querySelector('.ar-end').hidden", { timeout: 30000 }); const card = await p.evaluate("document.querySelector('.ar-end').innerText.replace(/\\n+/g, ' | ')"); ok(/^(A|AN|THE) /.test(card) && /THE MOON/.test(card), `the end card: ${card}`);
  await sleep(450); const B = await p.evaluate("(() => { const q = document.querySelector('.ar-again').getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2, q.width, q.height]; })()"); await T('touchStart', B[0], B[1]); await T('touchEnd'); await sleep(250); ok((await p.evaluate("__ar.mode()")) === 'run' && B[3] >= 60, 'PLAY AGAIN: a new run within half a second');
  const text = await p.evaluate('__ar.runsText()'); ok(text.split('\n').length >= 2 && /touch/.test(text) && /@\d/.test(text), `COPY MY RUNS: ${text.split('\n').pop()}`); await close();
}
if (has('shots')) {
  const dir = opt('shots', './shots'); mkdirSync(dir, { recursive: true });
  { const { p, close } = await page(''); await sleep(1200); await p.screenshot({ path: join(dir, '00-start.png') }); await close(); }
  const jobs = opt('at', '') ? opt('at', '').split(' ').map(j => { const [s, ...t] = j.split(':'); return [s, t[0].split(',').map(Number)]; }) : [['moon', [6, 14, 26, 34, 39.2]], ['flight', [6, 17, 30]], ['farm', [7, 16, 28, 36]], ['ny', [8, 17, 22, 26, 34]], ['ts', [8, 16, 27, 31.5]]];
  await Promise.all(jobs.map(async ([s, at], i) => { const { p, close } = await page(`?stage=${s}&seed=${opt('seed', 'shot')}&auto=1`); await p.waitForFunction('__ar.view.hasMan()', { timeout: 20000 }).catch(() => {}); for (const t of at) { await p.waitForFunction(`__ar.run().t >= ${Math.round(t * 60)}`, { timeout: 120000, polling: 16 }); await p.screenshot({ path: join(dir, `${i + 1}-${s}-${String(t).replace('.', '_')}.png`) }); } await close(); }));
  { const { p, close } = await page('?seed=shot'); await p.evaluate('__ar.start()'); await p.waitForFunction("__ar.mode() === 'end' && !document.querySelector('.ar-end').hidden", { timeout: 40000 }); await sleep(300); await p.screenshot({ path: join(dir, '6-end.png') }); await close(); }
  console.log('shots →', dir);
}
if (speed) {
  const secs = Number(opt('secs', 10)), cpu = Number(opt('cpu', 4)), q = (a, k) => a[Math.min(a.length - 1, Math.floor(a.length * k))];
  for (const s of opt('stages', 'moon flight farm ny ts').split(' ')) {
    const { p, close } = await page(`?stage=${s}&seed=speed&auto=1`, 3); await p.waitForFunction('__ar.view.hasMan() && __ar.run().t > 30', { timeout: 30000 }); await p.emulateCPUThrottling(cpu); await sleep(700);
    const a = await p.evaluate(ms => new Promise(res => { const out = []; let last = 0; const t0 = performance.now(); const f = t => { if (last) out.push(t - last); last = t; if (performance.now() - t0 > ms) res(out); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), secs * 1000); a.sort((x, y) => x - y);
    const fps = 1000 * a.length / a.reduce((x, y) => x + y, 0), late = a.filter(x => x > 20).length, info = await p.evaluate('[__ar.view.renderer.info.render.calls, __ar.view.renderer.info.render.triangles]');
    ok(fps > 59 && late <= a.length * 0.01, `${s}, cpu ${cpu}x: ${fps.toFixed(1)} fps, p95 ${q(a, 0.95).toFixed(1)} ms, worst ${q(a, 1).toFixed(1)}, over 20 ms ${late} of ${a.length}; ${info[0]} draws, ${info[1]} triangles`); await close();
  }
}
ok(!errs.length, `no page error${errs.length ? `: ${errs.slice(0, 4).join(' · ')}` : ''}`); ok(!calls.length, `no server call${calls.length ? `: ${calls[0]}` : ''}`);
await b.close(); process.exit(bad ? 1 : 0);
