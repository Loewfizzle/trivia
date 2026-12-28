// BOT BLITZ — THE PICTURES of a pass (docs/testing.md): the lab page at 390 × 844 at 3×, one picture every so many ticks of the run (the run is held while it is taken: the picture shows that very tick).
//   node botblitz-shots.mjs "<chromium>" --base http://localhost:5350 --out <folder> --q "show=stream&seed=x" [--from 60] [--every 60] [--n 10] [--name stream] [--press 30 (a RAMPAGE so many ticks in, no other)] [--hands 0 (nobody presses)] [--css "<a rule>"] [--dpr 1] [--skip 2600 (played at once up to that tick)] [--army 150 (his army from then on)] [--w 390 --h 844]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, OUT = opt('out', './shots'), every = Number(opt('every', 60)), n = Number(opt('n', 10)), from = Number(opt('from', 60)), press = Number(opt('press', -1)), name = opt('name', 'bb');
mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: A[0], headless: true, protocolTimeout: 120000, args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.setViewport({ width: Number(opt('w', 390)), height: Number(opt('h', 844)), deviceScaleFactor: Number(opt('dpr', 1)), isMobile: true, hasTouch: true });
await p.goto(`${opt('base', 'http://localhost:5350')}/botblitz-lab?open=0&sound=0&${/auto=/.test(opt('q', '')) ? '' : 'auto=1&'}${opt('q', '')}`); await p.waitForFunction(() => globalThis.__bb && __bb.run() && __bb.run().t > 0, { timeout: 60000, polling: 100 });
if (opt('css')) await p.addStyleTag({ content: opt('css') }); if (opt('hands', '1') === '0' || press >= 0) await p.evaluate(() => __bb.hands(false)); if (opt('skip')) await p.evaluate(async n => { while (__bb.run().t < n && __bb.state() !== 'over') { __bb.skip(4); if (__bb.run().t % 240 < 4) await new Promise(r => setTimeout(r)); } }, Number(opt('skip')));   // (the test player is there at once)
if (opt('army')) await p.evaluate(n => { const r = __bb.run(); r.count = r.peak = n; }, Number(opt('army')));   // (two versions side by side with the same army)
const t0 = await p.evaluate(() => __bb.run().t); let did = false;
for (let i = 0; i < n; i++) {
  const at = t0 + from + i * every; if (press >= 0 && !did && t0 + press <= at) { did = true; await p.evaluate(async t => { while (__bb.run().t < t) await new Promise(requestAnimationFrame); __bb.tap(); }, t0 + press); }
  await p.evaluate(async t => { const s = performance.now(); while (__bb.run().t < t && performance.now() - s < 90000) await new Promise(requestAnimationFrame); __bb.hold(true); }, at);
  await p.screenshot({ path: `${OUT}/${name}-${String(i + 1).padStart(2, '0')}.png` }); const r = await p.evaluate(() => { __bb.hold(false); const r = __bb.run(); return [r.t, r.count, r.sg ? r.sg.length : 0, r.rg, r.am, r.wl && r.wl.n, r.st]; }); console.log(name, i + 1, r.join(' ')); if (r[6] !== 1 && r[6] !== 0) { /* the run is over: the card */ }
}
if (errs.length) console.log('ERRORS', errs.slice(0, 5)); await b.close(); process.exit(errs.length ? 1 : 0);
