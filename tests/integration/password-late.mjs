// THE PASSWORD — WHAT COMES LATE (the owner, Dec 28 — docs/password.md "THE JAPANESE MORNING"), on the preview (no Firebase: the fake judge). Run from tests/integration
// against a plain serve.mjs:   E2E_BASE=http://localhost:<port> node password-late.mjs "<browser>" [--only bed|font] [--par 4]
//   BED    the server's start answered after 0.2 / 1 / 2.5 / 4 s: BY DAY the brook + the birds play every time, each file fetched once, the keys free before anything is fetched;
//          BY NIGHT nothing is fetched; left before the answer: nothing starts
//   FONT   the Google Fonts stylesheet held back 3 s, letters typed meanwhile: afterwards every tile + the tag are, pixel for pixel, what a page that had the letters from the start
//          shows, each painted again once; the stylesheet or the font file never comes: the fallback stays, no error, no endless asking. (Both files answered here: no net needed;
//          the "Chakra Petch" of this test is another face, so it can never be a font the machine has.)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { planned } from './kit/planned.mjs';
import { readFileSync } from 'node:fs';

const argv = process.argv.slice(2), BROWSER = argv[0], arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173', ONLY = arg('--only'), PAR = Number(arg('--par') || 4);
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', name); };
planned('password-late', 45, () => checks, { part: !!ONLY });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--autoplay-policy=no-user-gesture-required'], protocolTimeout: 120000 });

async function open(query, prep) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], asked = {};
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('request', r => { const m = /password-bed\/(\w+)\.mp3/.exec(r.url()); if (m) asked[m[1]] = (asked[m[1]] || 0) + 1; });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (prep) await prep(p);
  await p.goto(guardUrl(`${BASE}/tests/integration/password-preview.html?toggle=0&${query}`, 'password-late'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('!!window.__password', { timeout: 30000, polling: 20 });
  return { p, errs, asked, close: () => ctx.close() };
}
const until = (p, js, ms = 20000) => p.waitForFunction(js, { timeout: ms, polling: 50 }).then(() => true, () => false);

// ================================================================================================ THE BACKGROUND SOUND
const LOG = "import('/js/games/password/bed.js').then(m => m.pwBed.log())";
async function bed(look, ms) {
  const tag = `${look}, the start answered after ${ms / 1000} s`;
  const t = await open(`look=${look}&startms=${ms}&life=0`, p => p.evaluateOnNewDocument(() => { const f = () => { const w = window.__password; if (w && !w.busy()) { window.__freeAt = performance.now(); return; } requestAnimationFrame(f); }; f(); }));
  await t.p.touchscreen.tap(6, 420);   // (a real touch: the console's unlock)
  if (look === 'day') {
    const on = await until(t.p, `${LOG}.then(l => l.on.brook && l.on.brook.now > 0.9 && l.on.birds && l.on.birds.now > 0.9 && l.loaded.length === 3)`, 15000);
    const l = await t.p.evaluate(LOG), at = await t.p.evaluate(() => ({ free: window.__freeAt, bed: Math.min(...performance.getEntriesByType('resource').filter(r => /password-bed\//.test(r.name)).map(r => r.startTime)) }));
    ok(on, `${tag}: the brook and the birds play (${Object.entries(l.on).map(([k, v]) => `${k} ${v.now}`).join(', ') || 'silence'})`);
    ok(['brook', 'birds', 'drops'].every(n => t.asked[n] === 1), `${tag}: each file fetched once (${JSON.stringify(t.asked)})`);
    ok(at.free > 0 && at.bed > at.free, `${tag}: the keys were free first (${Math.round(at.free)} ms, the first file ${Math.round(at.bed)} ms)`);
  } else {
    await until(t.p, '!window.__password.busy()'); await sleep(2600);   // (…past the early fetch of the next painting)
    const l = await t.p.evaluate(LOG);
    ok(!Object.keys(t.asked).length && !Object.keys(l.on).length, `${tag}: nothing is fetched, nothing plays (${JSON.stringify(t.asked)})`);
  }
  ok(!t.errs.length, `${tag}: no page error${t.errs.length ? ` — ${t.errs[0]}` : ''}`);
  await t.close();
}
async function left(ms, leave) {
  const tag = `day, left after ${leave / 1000} s, the start answered after ${ms / 1000} s`, t = await open(`look=day&startms=${ms}&life=0`);
  await t.p.touchscreen.tap(6, 420);
  await t.p.evaluate(async ms => { await new Promise(r => setTimeout(r, ms)); window.__leave(); }, leave);
  await sleep(ms - leave + 2600);
  const l = await t.p.evaluate(LOG);
  ok(!Object.keys(t.asked).length && l.scene === null && !Object.keys(l.on).length && !l.hooked, `${tag}: nothing is fetched, nothing starts (${JSON.stringify(t.asked)}, scene ${l.scene})`);
  ok(!t.errs.length, `${tag}: no page error${t.errs.length ? ` — ${t.errs[0]}` : ''}`);
  await t.close();
}

// ================================================================================================ THE LETTERS
const FACE = readFileSync(new URL('../../assets/fonts/board/techno.woff2', import.meta.url));
const CSS = [500, 600, 700].map(w => `@font-face { font-family: 'Chakra Petch'; font-style: normal; font-weight: ${w}; font-display: swap; src: url(https://fonts.gstatic.com/s/chakrapetch/${w}.woff2) format('woff2'); }`).join('\n');
const STATE = 'd1=TRAIN,SLOTH&typed=CRA&life=0&bed=0';
/** what: 'held' (the stylesheet waits for `gate`) | 'first' | 'nosheet' | 'nofile' */
const net = (what, gate) => async p => {
  await p.evaluateOnNewDocument(() => {   // (every painting of a canvas starts with a clearRect: counted; + every question for a face)
    window.__n = new Map(); window.__asks = 0; const G = CanvasRenderingContext2D.prototype, c = G.clearRect, F = FontFaceSet.prototype, l = F.load;
    G.clearRect = function (...a) { window.__n.set(this.canvas, (window.__n.get(this.canvas) || 0) + 1); return c.apply(this, a); };
    F.load = function (...a) { if (/Chakra/.test(a[0])) window.__asks++; return l.apply(this, a); };
  });
  await p.setRequestInterception(true);
  p.on('request', async r => {
    const u = r.url(), cors = { 'access-control-allow-origin': '*' };
    if (u.startsWith('https://fonts.googleapis.com/')) { if (what === 'nosheet') return r.abort().catch(() => {}); await gate; return r.respond({ status: 200, contentType: 'text/css', headers: cors, body: CSS }).catch(() => {}); }
    if (u.startsWith('https://fonts.gstatic.com/')) return (what === 'nofile' ? r.abort() : r.respond({ status: 200, contentType: 'font/woff2', headers: cors, body: FACE })).catch(() => {});
    return r.continue().catch(() => {});
  });
};
const PICS = () => { const cv = [...document.querySelectorAll('.pw-ltr'), document.querySelector('.pw-tag canvas')]; return { pics: cv.map(c => c.toDataURL()), n: cv.map(c => window.__n.get(c) || 0), lit: cv.filter(c => c.__pw && c.__pw.ch).length, asks: window.__asks }; };
const start = async t => { if (!await until(t.p, 'document.body.dataset.ready === "1" && window.__password.typed() === "CRA"', 30000)) throw new Error('the preview never stood'); await sleep(400); };
async function font(look) {
  const A = await open(`look=${look}&${STATE}&face=first`, net('first')); await start(A);
  const want = await A.p.evaluate(PICS); await A.close();
  let go; const gate = new Promise(r => { go = r; }), t0 = Date.now(), t = await open(`look=${look}&${STATE}&face=1`, net('held', gate));
  await start(t); await sleep(Math.max(0, 3000 - (Date.now() - t0)));
  const was = await t.p.evaluate(PICS); go();
  const same = await until(t.p, `(w => { const g = (${PICS})(); return g.pics.every((x, i) => x === w[i]); })(${JSON.stringify(want.pics)})`, 6000);
  await sleep(700);   // (…and nothing more after it)
  const now = await t.p.evaluate(PICS), off = now.pics.filter((x, i) => x !== want.pics[i]).length, again = now.n.map((n, i) => n - was.n[i]);
  ok(was.lit === 13 && was.pics.at(-1) !== want.pics.at(-1) && was.pics[0] !== want.pics[0], `${look}, the stylesheet held back 3 s: 13 letters on the board, in the fallback till then`);
  ok(same && !off, `${look}: then every tile + the tag as if the letters had been there from the start (${off} of ${now.pics.length} are not)`);
  ok(again.every(n => n === 1), `${look}: each painted again once (${[...new Set(again)].join(', ')})`);
  ok(!t.errs.length, `${look}: no page error${t.errs.length ? ` — ${t.errs[0]}` : ''}`);
  await t.close();
}
async function never(look, what) {
  const tag = `${look}, ${what === 'nosheet' ? 'the stylesheet never comes' : 'the font file never comes'}`, t = await open(`look=${look}&${STATE}&face=1`, net(what));
  await start(t); await sleep(1200);
  const a = await t.p.evaluate(PICS); await sleep(1500); const z = await t.p.evaluate(PICS);
  ok(z.pics.every((x, i) => x === a.pics[i]) && z.lit === 13, `${tag}: the fallback stays`);
  ok(z.asks === a.asks && z.asks <= 12, `${tag}: no endless asking (${z.asks} in all, ${z.asks - a.asks} in the last 1.5 s)`);
  await t.p.evaluate(() => window.__password.type('N')); ok(await until(t.p, 'window.__password.typed() === "CRAN"', 3000) && !t.errs.length, `${tag}: the keys go on, no page error${t.errs.length ? ` — ${t.errs[0]}` : ''}`);
  await t.close();
}

const jobs = [];
if (!ONLY || ONLY === 'bed') { for (const ms of [4000, 2500, 1000, 200]) jobs.push(() => bed('day', ms), () => bed('night', ms)); jobs.push(() => left(2500, 1900), () => left(1000, 500)); }
if (!ONLY || ONLY === 'font') jobs.push(() => font('day'), () => font('night'), () => never('day', 'nosheet'), () => never('night', 'nosheet'), () => never('day', 'nofile'));
await Promise.all(Array.from({ length: PAR }, async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { ok(false, `a run broke off: ${e.message}`); } } }));
await b.close();
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
