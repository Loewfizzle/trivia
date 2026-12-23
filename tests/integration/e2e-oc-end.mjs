// OVERCLOCK SOLO — THE END SCREEN SHOWS ONE NUMBER, THE SERVER'S (OC SOLO — BUG HUNT, Dec 22; docs/overclock.md "OC SOLO — BUG HUNT"): the REAL podium
// (ui/final.js + victory.js + the share card + profile/queue.js) in endboard-preview.html, /api/report answered by this test — never the live site.
//   · THE COUNT-UP: the server's answer landing while the number still counts up is never written over by the phone's own sum
//   · THE SHARE CARD: the number drawn on it = the server's — a card warmed before the answer, and a SHARE tapped before it
//   · A RUN THAT DOES NOT COUNT says so in ONE line, with no SHARE: no GO · the server refused it (a lost leaf, a new version, the check)
//   · the line reads at 375 / 390 / 402 / 430 wide, nothing scrolls
//   node e2e-oc-end.mjs "<browser>" [shots dir]      (scripts/serve.mjs on :5173 — no emulators)
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
import { planned } from './kit/planned.mjs';
import { settle } from './kit/settle.mjs';
let pass = 0, fail = 0;
planned('e2e-oc-end', 30, () => pass + fail);
const [BROWSER, OUT] = process.argv.slice(2), BASE = process.env.E2E_BASE || 'http://localhost:5173';
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true });
const ok = (c, m) => { if (c) pass++; else fail++; console.log(`${c ? 'OK  ' : 'FAIL'} ${m}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PHONE = 4120;   // (the preview's own sum — what the phone's game says)
/** the end screen of a QUICK solo run, live (its number counts up); /api/report answers only when the test says (window.__answer(o)) */
async function open(q = '', { w = 390, h = 844 } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();   // (its own storage: a report answered once is never sent again)
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => {
    let give; const got = new Promise(r => { give = r; });
    window.__answer = o => give(o);
    window.__drawn = [];
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (/230px/.test(this.font)) window.__drawn.push(String(t)); return fill.call(this, t, ...a); };
    window.__shared = 0; navigator.canShare = () => true; navigator.share = async () => { window.__shared++; window.__sharedCard = window.__drawn.at(-1); };
    addEventListener('DOMContentLoaded', () => {
      const f = window.fetch; window.fetch = (u, x) => (String((u && u.url) || u).includes('/api/report') ? got.then(o => new Response(JSON.stringify(o), { status: o.status_ || 200, headers: { 'content-type': 'application/json' } })) : f(u, x));
    });
  });
  await p.goto(`${BASE}/tests/integration/endboard-preview.html?game=overclock&mode=solo&live=1&nobest=1&${q}`, { waitUntil: 'load' });
  await p.waitForFunction("!!document.querySelector('.oc-vic-solo-n')", { timeout: 60000 });
  await p.evaluate(async () => { const { state } = await import('/js/store.js'); (await import('/js/profile/queue.js')).queueReport('ABCD', state.game); });
  return p;
}
const num = p => p.evaluate("document.querySelector('.oc-vic-solo-n').textContent");
const text = (p, sel) => p.evaluate(s => (document.querySelector(s) || {}).textContent || '', sel);
const note = p => p.evaluate("(document.querySelector('.oc-vic-note') || {}).textContent || ''");
const share = p => p.evaluate("!!document.querySelector('.final-share')");
const until = (p, js, ms = 20_000) => p.waitForFunction(js, { timeout: ms }).then(() => true, () => false);
const good = (sc, x = {}) => ({ ok: true, status: 'counted', outcome: { gid: 'overclock', rank: 1, win: false, sc, bests: { 'overclock-quick': 4400 }, pbs: [], ...x } });
const counting = "(() => { const t = document.querySelector('.oc-vic-solo-n').textContent; return t !== '0' && t !== '4,120'; })()";

// ---- THE COUNT-UP
for (const [when, wait] of [['before it starts', null], ['in the middle of it', counting], ['after it', "document.querySelector('.oc-vic-solo-n').textContent === '4,120'"]]) {
  const p = await open();
  if (wait) await until(p, wait);
  await p.evaluate(o => window.__answer(o), good(3907));
  await sleep(3200); await settle(async () => [await num(p), await text(p, '.oc-vic-best')], v => v[0] === '3,907' && v[1] === 'YOUR BEST 4,400');   // (the count-up is over: what the screen ENDS on)
  ok((await num(p)) === '3,907', `THE COUNT-UP: the server's 3,907 lands ${when} — the screen ends on it (${await num(p)}; the phone's own sum: ${PHONE})`);
  ok((await p.evaluate("document.querySelector('.oc-vic-best').textContent")) === 'YOUR BEST 4,400', `… and YOUR BEST is the server's`);
  if (when === 'after it') {
    // THE SHARE CARD: warmed with the phone's sum before the answer → the server's at the tap
    await p.tap('.final-share'); await until(p, 'window.__shared > 0');
    ok((await p.evaluate('window.__sharedCard')) === '3,907', `THE SHARE CARD (warmed before the answer): the server's number (${await p.evaluate('window.__sharedCard')})`);
  }
  await p.close();
}
{ // NEW PERSONAL BEST with the server's own number
  const p = await open(); await until(p, counting);
  await p.evaluate(o => window.__answer(o), good(3907, { pbs: [{ b: 'overclock-quick', v: 3907, prev: 3100 }], bests: { 'overclock-quick': 3907 } }));
  await sleep(3000); await settle(async () => [await num(p), await text(p, '.oc-vic-stamp b'), await text(p, '.oc-vic-best')], v => v[0] === '3,907' && v[1] === 'NEW PERSONAL BEST' && v[2] === 'WAS 3,100');
  ok((await num(p)) === '3,907' && (await p.evaluate("document.querySelector('.oc-vic-stamp b').textContent")) === 'NEW PERSONAL BEST', `NEW PERSONAL BEST: over the server's 3,907 (${await num(p)})`);
  ok((await p.evaluate("document.querySelector('.oc-vic-best').textContent")) === 'WAS 3,100', '… WAS 3,100');
  await p.close();
}
{ // SHARE tapped before the server has answered
  const p = await open(); await sleep(2600); await until(p, "!!document.querySelector('.final-share')");
  await p.tap('.final-share'); await sleep(400);
  ok((await p.evaluate('window.__shared')) === 0, 'SHARE before the answer: the card waits for the server\'s number');
  await p.evaluate(o => window.__answer(o), good(3907)); await sleep(1500);
  if (!(await p.evaluate('window.__shared'))) await p.tap('.final-share');   // (the first tap was too long ago for the phone's share sheet: SHARE lights up again)
  await until(p, 'window.__shared > 0');
  ok((await p.evaluate('window.__sharedCard')) === '3,907', `… and shows it (${await p.evaluate('window.__sharedCard')})`);
  await p.close();
}
// ---- A RUN THAT DOES NOT COUNT
const REFUSED = [
  ['nogo', 'nogo=1', null, 'NOT COUNTED — NO LINE TO THE BOARD'],
  ['lost', '', { ok: true, status: 'counted', outcome: { gid: 'overclock', rank: 1, win: false, skip: 'empty', nc: 'lost' } }, 'NOT COUNTED — PART OF IT NEVER ARRIVED'],
  ['old', '', { ok: true, status: 'counted', outcome: { gid: 'overclock', rank: 1, win: false, skip: 'empty', nc: 'old' } }, 'NOT COUNTED — THE GAME WAS UPDATED'],
  ['check', '', { ok: true, status: 'counted', outcome: { gid: 'overclock', rank: 1, win: false, skip: 'empty', nc: 'check' } }, 'NOT COUNTED — THE CHECK REFUSED IT'],
  ['409', '', { status_: 409, error: 'unverifiable', message: 'x' }, 'NOT COUNTED — THE CHECK REFUSED IT'],
];
for (const [k, q, o, want] of REFUSED) {
  const p = await open(q); await sleep(1200);
  if (o) await p.evaluate(x => window.__answer(x), o);
  await until(p, "/NOT COUNTED/.test((document.querySelector('.oc-vic-note') || {}).textContent || '')"); await until(p, "!document.querySelector('.final-share')");
  ok((await note(p)) === want, `${k.toUpperCase()}: the end screen says it in one line ("${await note(p)}")`);
  ok(!(await share(p)), `${k.toUpperCase()}: no SHARE`);
  await p.close();
}
{ // a counted run says nothing of the kind
  const p = await open(); await p.evaluate(o => window.__answer(o), good(PHONE)); await sleep(2500); await until(p, "!!document.querySelector('.final-share')");
  ok((await note(p)) === '' && (await share(p)), 'a COUNTED run: no such line, SHARE there');
  await p.close();
}
// ---- IT READS ON THE PHONE
for (const [w, h] of [[375, 667], [390, 844], [402, 874], [430, 932]]) {
  const p = await open('', { w, h }); await p.evaluate(x => window.__answer(x), REFUSED[1][2]); await until(p, 'document.body.dataset.ready', 60000); await until(p, "!!document.querySelector('.oc-vic-note')"); await sleep(600);
  const R = await p.evaluate(() => { const n = document.querySelector('.oc-vic-note'), r = n ? n.getBoundingClientRect() : null, f = document.querySelector('.final'), s = n ? getComputedStyle(n) : null; return r && { l: Math.round(r.left), r: Math.round(innerWidth - r.right), lines: Math.round(r.height / parseFloat(s.lineHeight)), px: parseFloat(s.fontSize), scroll: f.scrollHeight - f.clientHeight, wide: document.documentElement.scrollWidth - innerWidth }; });
  ok(R && R.l >= 8 && R.r >= 8 && R.lines === 1 && R.px >= 13, `${w} × ${h}: the line fits on one row (${JSON.stringify(R)})`);
  ok(R && R.scroll <= 1 && R.wide <= 0, `${w} × ${h}: nothing scrolls`);
  if (OUT) await p.screenshot({ path: `${OUT}/not-counted-${w}x${h}.png` });
  await p.close();
}
if (OUT) for (const [n, q, o] of [['counted', '', good(3907)], ['nogo', 'nogo=1', null]]) { const p = await open(q); if (o) await p.evaluate(x => window.__answer(x), o); await until(p, 'document.body.dataset.ready', 20000); await sleep(600); await p.screenshot({ path: `${OUT}/${n}-390x844.png` }); await p.close(); }
await b.close();
console.log(`\n${pass} / ${pass + fail} OK`);
process.exit(fail ? 1 : 0);
