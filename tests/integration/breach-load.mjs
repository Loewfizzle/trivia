// BREACH — THE LOAD NEVER WAITS FOREVER (THE LOAD FIX, Jan 1 2027; docs/breach.md "THE LOAD"; js/games/breach/lab.js "THE LOAD"). THE PAGES LOAD once
// saw /breach-lab not ready after 25 s in WebKit, its cause unseen. Here every suspect is FORCED, in Chromium AND WebKit (Playwright's, ~/wk): each
// load must end in READY — or in the "Can't load the picture…" line for a picture that is really gone — and the lab asks the server nothing.
//   node tests/integration/breach-load.mjs "<chromium>" [--base http://localhost:5173] [--engine webkit|chromium] [--only decode-one,hidden] [--at 4]
//   normal      the warm-up is whole: 4 drawn frames warm, the picture unseen until the stage opens
//   decode-one / decode-sinks / decode-all   img.decode() that never settles (one layer · the second <img>s of the sinks · every picture)
//   decode-no   img.decode() refused, the picture fine: its own state decides (as ever)
//   gone / gone-hang   a picture that is a 404 (its decode refused / never settling): the "can't load" line
//   slow        one picture arrives 7 s late: waited for, never a failure
//   stuck       one picture over 20 s late: the lab tells the server nothing, and still waits
//   no-frames   requestAnimationFrame never fires on a page that is shown: READY all the same; the first real frames run the WHOLE warm-up before
//               the picture is seen and the game answers
//   frames-die  two frames, then none for a while: READY; the next real ones finish it
//   hidden      the page hidden while it loads: it waits, then the WHOLE warm-up once it is shown
//   plasma-build / plasma-2d / plasma-warm   the engravings' colours throwing: they stay off, the game is ready
// The daily's own load: e2e-breach-daily.mjs (`load`).
import { homedir } from 'node:os';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { planned } from './kit/planned.mjs';
import { takeRunLock } from './kit/run-lock.mjs';
import { RIG, CASES } from './kit/breach-load-rig.mjs';

const argv = process.argv.slice(2), arg = k => { const i = argv.indexOf(k); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173', ENGINE = arg('--engine'), AT = Number(arg('--at')) || 4;
const only = arg('--only') ? arg('--only').split(',') : null, list = Object.entries(CASES).filter(([k]) => !only || only.includes(k));
let n = 0, bad = 0;
const ok = (c, what) => { n++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

await takeRunLock({ kind: 'suite', label: 'breach-load.mjs' });      // (Playwright's WebKit does not take it by itself)
const engines = [];
if (ENGINE !== 'webkit') {
  const b = await puppeteer.launch({ executablePath: argv[0], headless: true, args: ['--mute-audio', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  engines.push({ name: 'chromium', close: () => b.close(), open: async init => {
    const ctx = await b.createBrowserContext(), page = await ctx.newPage();
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.evaluateOnNewDocument(init);
    return { page, close: () => ctx.close() };
  } });
}
if (ENGINE !== 'chromium') {
  const at = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
  if (!existsSync(at)) console.log('(no WebKit on this machine: Chromium only)');
  else {
    const { webkit } = await import(pathToFileURL(at).href), b = await webkit.launch();
    engines.push({ name: 'webkit', close: () => b.close(), open: async init => {
      const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const page = await ctx.newPage();
      await page.addInitScript({ content: init });
      return { page, close: () => ctx.close() };
    } });
  }
}
planned('breach-load', list.length * engines.length, () => n, { part: false });

/** one case → the one check's words */
async function one(E, name, c) {
  const { page, close } = await E.open(`(${RIG})(${JSON.stringify(c.force)});`), reqs = [], errs = [];
  page.on('request', r => reqs.push(new URL(r.url()).pathname));
  page.on('pageerror', e => errs.push(String((e && e.message) || e)));
  const read = () => page.evaluate('window.__rig.read()');
  const until = async (js, ms) => { const end = Date.now() + ms; for (;;) { if (await page.evaluate(js).catch(() => false)) return true; if (Date.now() > end) return false; await sleep(50); } };
  try {
    await page.goto(guardUrl(`${BASE}/breach-lab`, 'breach-load'), { waitUntil: 'domcontentloaded' });
    const why = await c.check({ page, read, until, sleep });
    const r = await read(), api = reqs.filter(p => p.startsWith('/api'));
    const wrong = [why, api.length ? `asked the server: ${api[0]}` : '', errs.length ? `page error: ${errs[0]}` : ''].filter(Boolean).join(' · ');
    ok(!wrong, `${E.name} ${name}: ${c.says}${wrong ? ` — ${wrong} [${JSON.stringify(r)}]` : ` (${r.ms} ms; ${r.step}${r.late.length ? `; taken without their decode: ${r.late.join(' ')}` : ''})`}`);
  } catch (e) { ok(false, `${E.name} ${name}: ${c.says} — threw ${e.message}`); } finally { await close().catch(() => {}); }
}
try {
  // (a few pages at once in each engine: every case has its own context)
  await Promise.all(engines.map(async E => { const q = list.slice(); await Promise.all(Array.from({ length: AT }, async () => { while (q.length) await one(E, ...q.shift()); })); }));
} finally { await Promise.all(engines.map(E => E.close().catch(() => {}))); }
console.log(`\n${n - bad} / ${n} OK${bad ? ` — ${bad} FAILED` : ''}`);
process.exit(bad ? 1 : 0);
