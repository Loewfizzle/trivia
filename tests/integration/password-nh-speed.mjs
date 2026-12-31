// THE PASSWORD, NORDHOUSE — THE SPEED OF A WHOLE RUN (docs/password.md "NORDHOUSE", RUN B): both words + the dissolve on a phone four times slower (390 × 844 @3x), with everything that moves. Two
// addresses are measured in turn (the still look of the code before · the moving one), so the PC's own bad moments fall on both.  Needs a quiet machine (it takes the timing lock).
//   node password-nh-speed.mjs "<browser>" --base <url>[,<url>] [--runs 6] [--q "&life=0"[,"…"]]   → a line a run, then the sums
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';

const argv = process.argv.slice(2), arg = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; }, sleep = ms => new Promise(r => setTimeout(r, ms));
const BASES = arg('--base', 'http://localhost:5173').split(','), RUNS = Number(arg('--runs', 6)), Q = arg('--q', '').split(',');
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, timing: !process.env.NOLOCK, args: ['--force-color-profile=srgb'], protocolTimeout: 120000 });
/** one run → { n, p95, late, most, layouts, decodes } (from the first key to the end screen's first moment) */
async function run(base, q) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), c = await p.createCDPSession(), ev = [];
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${base}/tests/integration/password-preview.html?toggle=0&look=day&theme=nordhouse&bed=0${q}`, 'password-nh-speed'), { waitUntil: 'domcontentloaded' });
  const until = js => p.waitForFunction(js, { timeout: 30000, polling: 30 });
  await until('document.body.dataset.ready === "1" && document.querySelector(".pw-pic.is-on.is-ready") && !window.__password.busy()');
  await sleep(3500);   // (the bonfire + its frames are in: the game's own 1.5 s)
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await sleep(600);
  c.on('Tracing.dataCollected', e => ev.push(...e.value));
  await c.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink.user_timing'] } });
  await p.evaluate(() => { window.__f = []; window.__s = []; performance.mark('nh-on'); const f = n => { const s = window.__password.state(), F = window.__f; if (s.ending && !document.querySelector('.is-melt') && s.end) { performance.mark('nh-off'); window.__done = 1; return; } if (F.length && n - F.at(-1) > 25) window.__s.push(`${Math.round(n - F.at(-1))}@${s.moment || (s.busy ? 'busy' : 'play')}${s.stage || ''}${s.door}`); F.push(n); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  for (const word of ['TRAIN', 'CRANE', 'STORM', 'LIGHT']) {
    const n0 = await p.evaluate(() => window.__password.state().guesses.reduce((x, y) => x + y, 0));
    for (const ch of word) { await p.evaluate(x => window.__password.type(x), ch); await sleep(140); }
    await p.evaluate(() => { window.__password.enter(); });
    await until(`(s => s.guesses.reduce((x, y) => x + y, 0) === ${n0 + 1} && (s.ending || !s.busy))(window.__password.state())`); await sleep(500);
  }
  await until('window.__done === 1');
  const end = new Promise(r => c.once('Tracing.tracingComplete', r)); await c.send('Tracing.end'); await end;
  const F = await p.evaluate(() => window.__f), slow = await p.evaluate(() => window.__s), D = F.slice(1).map((x, i) => x - F[i]).sort((x, y) => x - y), mark = n => (ev.find(e => e.name === n) || {}).ts, a = mark('nh-on'), z = mark('nh-off'), inn = e => e.ts > a && e.ts < z;
  // (word two: the end screen is built unseen while the camp stands: its layout is known + apart)
  const L = ev.filter(e => e.name === 'Layout' && inn(e)), cut = z - 2.6e6, layouts = L.filter(e => e.ts < cut).length, dec = ev.filter(e => inn(e) && /^Decode Image$/.test(e.name) && !(e.args && e.args.imageType === 'png'));
  await ctx.close();
  return { n: D.length, p95: D[Math.floor(D.length * 0.95)], late: D.filter(v => v > 25).length, most: D.at(-1), layouts, end: L.length - layouts, decodes: dec.filter(e => e.ts < cut).length, decEnd: dec.filter(e => e.ts >= cut).length, decAt: dec.map(e => `${((e.ts - z) / 1000).toFixed(0)}:${(e.dur / 1000).toFixed(0)}`), slow };
}
const cases = BASES.flatMap(x => Q.map(q => ({ x, q, r: [] })));
for (let i = 0; i < RUNS; i++) for (const k of cases) { const r = await run(k.x, k.q); k.r.push(r); console.log(`${i + 1} ${k.x}${k.q}: ${r.n} frames · p95 ${r.p95.toFixed(1)} · over 25 ms ${r.late} (most ${r.most.toFixed(0)}) · Layout ${r.layouts} (+${r.end} the end, unseen) · decodes ${r.decodes} (+${r.decEnd})${process.env.WHERE ? ` · ${r.decAt.join(' ')} · ${r.slow.join(' ')}` : ''}`); }
for (const k of cases) { const l = k.r.map(r => r.late), s = l.slice().sort((x, y) => x - y); console.log(`SUM ${k.x}${k.q}: over 25 ms ${l.join(' ')} · the middle ${s[Math.floor(s.length / 2)]} · all ${l.reduce((x, y) => x + y, 0)} · p95 at most ${Math.max(...k.r.map(r => r.p95)).toFixed(1)}`); }
await b.close();
