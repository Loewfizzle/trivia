// BOT BLITZ P4D — LOST GRAPHICS, by force (docs/botblitz.md "LOST GRAPHICS"), on the lab page (no server, no account): the phone takes the picture away in the middle of a run, in THE BOSS's fight, during a save,
// on the end card, three times in one run + for good. The run goes on at the same tick, with the same count, warning and special; for good = a clear line + the way back.
//   node tests/integration/botblitz-lost.mjs "<chromium>" [outDir] [--base=http://localhost:5173] [--only=run,boss,save,end,three,mega,lab,gone]
import puppeteer from './kit/puppeteer.mjs';
import { planned } from './kit/planned.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null, flag = (k, d) => (argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=').slice(1).join('='), BASE = flag('base', 'http://localhost:5173'); if (OUT) mkdirSync(OUT, { recursive: true });
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(BASE)) throw new Error('this machine only');
const PLAN = { run: 4, boss: 4, save: 4, mega: 4, end: 3, three: 6, lab: 2, gone: 4 }, only = flag('only', Object.keys(PLAN).join()).split(','), fails = []; let n = 0; const ok = (c, w) => { n++; if (!c) fails.push(w); console.log(c ? 'OK  ' : 'FAIL', w); };
planned('botblitz-lost', only.reduce((s, k) => s + PLAN[k], 0), () => n);
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 180000, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
const WHAT = '(r => ({ t: r.t, n: r.count, cr: r.cr, sf: r.sf, sp: r.sp, spT: r.spT, saves: r.saves, cx: r.cx, boss: r.boss && [r.boss.ph, r.boss.lz, r.boss.lt, r.boss.L, r.boss.R, r.boss.C].join(), seed: r.seed }))(__bb.run())';
async function page(qs) {
  const p = await b.newPage(), errs = []; await p.setViewport({ width: 390, height: 844, deviceScaleFactor: OUT ? 3 : 2, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(`${BASE}/botblitz-lab.html${qs}&sound=0`); await p.waitForFunction("document.body.dataset.ready==='1'", { timeout: 60000 }); await p.evaluate("document.querySelectorAll('.bb-tab,.bb-panel').forEach(e => e.style.display = 'none')");
  return { p, errs, shot: async f => { if (OUT) await p.screenshot({ path: join(OUT, `lost-${f}.png`) }); } };
}
const back = (p, k) => p.waitForFunction(`__bb.gl().back >= ${k} && !__bb.gl().down`, { timeout: 40000 }).then(() => true, () => false);
/** the picture goes away now, in this very tick → it comes back, the count-in runs, the run goes on where it was */
async function lose(P, k, name) {
  const was = await P.p.evaluate(`(() => { const w = ${WHAT}; __bb.drop(); return w; })()`); await P.p.waitForFunction('__bb.gl().down', { timeout: 5000 }); const mid = await P.p.evaluate(WHAT); await P.shot(`${name}-1-gone`);
  const up = await back(P.p, k), at = await P.p.evaluate(WHAT), paused = await P.p.evaluate('__bb.paused()'); await P.shot(`${name}-2-back`); ok(up && paused, `${name}: the picture is back, 3 · 2 · 1`);
  const same = x => JSON.stringify({ ...x, t: 0, cx: 0 }) === JSON.stringify({ ...was, t: 0, cx: 0 }) || x.t > was.t; ok(at.t === mid.t && at.t - was.t <= 2 && JSON.stringify(at) === JSON.stringify(mid) && same(mid), `${name}: the same tick (${at.t}), the same count (${at.n}), warning + special`);
  const on = await P.p.waitForFunction(`!__bb.paused() && __bb.run().t > ${at.t} + 5`, { timeout: 12000 }).then(() => true, () => false); await P.shot(`${name}-3-on`); return on;
}
const lit = "(() => { const c = document.querySelector('.bb-canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); return !g.isContextLost() && __bb.view.info().calls > 5; })()";
const S = {
  async run() { const P = await page('?count=120&gun=rifle&seed=look-2&open=0&auto=1'); await P.p.waitForFunction('__bb.run().t > 120'); ok(await lose(P, 1, 'run'), 'run: it goes on'); ok(await P.p.evaluate(lit) && !P.errs.length, `run: drawn (${P.errs.slice(0, 2)})`); await P.p.close(); },
  async boss() { const P = await page('?show=claw&count=200&open=0&auto=1'); await P.p.waitForFunction('__bb.run().boss && __bb.run().boss.lz', { timeout: 20000 }); ok(await lose(P, 1, 'boss'), 'boss: it goes on'); ok(await P.p.evaluate(lit) && !P.errs.length, `boss: drawn (${P.errs.slice(0, 2)})`); await P.p.close(); },
  async save() { const P = await page('?show=saved&count=320&open=0&auto=still'); await P.p.waitForFunction('__bb.run().saves > 0', { timeout: 30000, polling: 'raf' }); ok(await lose(P, 1, 'save'), 'save: it goes on'); ok(await P.p.evaluate(lit) && !P.errs.length, `save: drawn (${P.errs.slice(0, 2)})`); await P.p.close(); },
  async mega() { const P = await page('?show=mega&open=0&auto=1'); await P.p.waitForFunction('__bb.view.info().bodies > 0 && __bb.run().mk > 0', { timeout: 40000 }).catch(() => {}); await new Promise(r => setTimeout(r, 2500)); ok(await lose(P, 1, 'mega'), 'mega: it goes on'); ok(await P.p.evaluate(lit) && !P.errs.length, `mega: drawn (${P.errs.slice(0, 2)})`); await P.p.close(); },
  async end() { const P = await page('?zone=3&count=3&open=0&auto=worst'); await P.p.waitForFunction("(() => { __bb.skip(30); return __bb.state() === 'over'; })()", { timeout: 60000, polling: 60 }); await P.p.waitForFunction('__bb.shown()', { timeout: 20000 }); await new Promise(r => setTimeout(r, 700)); await P.shot('end-0'); const say = () => P.p.evaluate("document.querySelector('.bb-final').innerText"), was = await say(); await P.p.evaluate('__bb.drop()'); ok(await back(P.p, 1), 'end: the picture is back'); await new Promise(r => setTimeout(r, 500)); await P.shot('end-2-back'); ok(await say() === was && await P.p.evaluate('__bb.shown()'), 'end: the card stands as it was'); ok(await P.p.evaluate(lit) && !P.errs.length, `end: drawn (${P.errs.slice(0, 2)})`); await P.p.close(); },
  async three() { const P = await page('?count=300&gun=rifle&seed=look-2&open=0&auto=1'); await P.p.waitForFunction('__bb.run().t > 90'); let on = true; for (let i = 1; i <= 3; i++) { const t = await P.p.evaluate('(() => { __bb.drop(); return __bb.run().t; })()'); await P.p.waitForFunction('__bb.gl().down', { timeout: 5000 }); ok(await back(P.p, i), `three: ${i} of 3 is back`); on = on && await P.p.waitForFunction(`!__bb.paused() && __bb.run().t > ${t} + 30`, { timeout: 12000 }).then(() => true, () => false); } ok(on, 'three: it goes on every time'); ok(await P.p.evaluate("document.querySelectorAll('.bb-canvas').length") === 1, 'three: one canvas'); ok(await P.p.evaluate(lit) && !P.errs.length, `three: drawn (${P.errs.slice(0, 2)})`); await P.p.close(); },
  async lab() { const P = await page('?show=lost&open=0&auto=1'); ok(await P.p.waitForFunction('__bb.gl().lost === 1', { timeout: 15000 }).then(() => true, () => false), '?show=lost: gone after 3 s'); ok(await back(P.p, 1), '?show=lost: back'); await P.p.close(); },
  async gone() {
    const P = await page('?count=120&gun=rifle&seed=look-2&open=0&auto=1'); await P.p.waitForFunction('__bb.run().t > 60'); await P.p.evaluate("HTMLCanvasElement.prototype.getContext = function () { return null; }"); const t = await P.p.evaluate("(() => { document.querySelector('.bb-canvas').dispatchEvent(new Event('webglcontextlost', { cancelable: true })); return __bb.run().t; })()");
    ok(await P.p.waitForFunction("!!document.querySelector('.bb-broke')", { timeout: 30000 }).then(() => true, () => false), 'for good: a clear line'); await P.shot('gone'); ok(await P.p.evaluate('__bb.gl().tries') === 8, 'after eight times'); ok(await P.p.evaluate('__bb.run().t') === t, 'the run stands where it was'); ok(!!(await P.p.$('.bb-broke button')) && !P.errs.length, `the way back (${P.errs.slice(0, 2)})`); await P.p.close();
  },
};
for (const k of only) { try { await S[k](); } catch (e) { fails.push(`${k}: ${e.message}`); console.log('FAIL', k, e.message); } }
await b.close(); console.log(fails.length ? `\n${fails.length} FAILED\n${fails.join('\n')}` : `\nALL ${n} OK`); process.exit(fails.length ? 1 : 0);
