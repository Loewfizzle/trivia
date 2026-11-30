// THE CHAMPION'S ANNOUNCEMENT IN SAFARI'S ENGINE, THE REAL PATH (THE CHAMPION + PANEL FIX, Nov 30 — docs/harbor.md "THE CHAMPION'S ANNOUNCEMENT"):
// Playwright's WebKit as the owner's iPhone (390 × 844 @3, touch, the home-screen app's standalone mode), the REAL `today` answer carrying last week's
// champion (written on the emulators), no force, the real speed. Every phone also starts with the OLD key's mark (nd:champ-seen — written by the code
// before Nov 30 9 am as a show STARTED): it must not hold anything back.
//   day    the day show's NAME on screen; seen written then + counted; a reload the same day = no second show; the next 4 am day by night = the night show
//   night  the night show (A + B by name) → the drones' NAME; the next day by day = the day show
//   node tests/integration/wk-champ.mjs [--only real,day,a,b,rm,down,f22,mod,dailies,toast,away] [--shots dir]      (on the emulators + scripts/serve.mjs --emu)
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { guardUrl } from './kit/live-guard.mjs';
import { weekKey } from '../../js/core/week.js';
import { weekBefore } from '../../js/core/champ.js';

const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const ONLY = String(opt('only', 'real,day,a,b,rm,down,f22,mod,dailies,toast,away')).split(','), SHOTS = opt('shots', '');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const BASE = process.env.E2E_BASE || 'http://localhost:5173', DB = 'http://127.0.0.1:9000';
const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, n = 0;
const ok = (c, what) => { n++; if (!c) fails++; console.log(c ? 'OK  ' : 'FAIL', what); };
const put = (path, v) => fetch(`${DB}/${path}.json?ns=demo-arcade-default-rtdb`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) });
const get = async path => (await fetch(`${DB}/${path}.json?ns=demo-arcade-default-rtdb`, { headers: { Authorization: 'Bearer owner' } })).json();

const NOW = Date.now(), WEEK = weekBefore(weekKey(NOW)), PID = 'pchampzack0000000001';
await put(`profiles/${PID}`, { n: 'Zack', d: '1234', c: 'cyan', a: 'bolt', m: 9, createdAt: NOW - 9e8 });
await put('progress/champion', { pid: PID, pub: { id: 'zackboard01', week: WEEK }, at: NOW });
await sleep(1200);

function phone() {
  try { Object.defineProperty(navigator, 'standalone', { get: () => true, configurable: true }); } catch { /* fine */ }
  const mm = window.matchMedia.bind(window);
  window.matchMedia = q => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false } : mm(q));
  let vis = 'visible';
  Object.defineProperty(document, 'visibilityState', { get: () => vis, configurable: true });
  Object.defineProperty(document, 'hidden', { get: () => vis === 'hidden', configurable: true });
  window.__setVis = v => { vis = v; document.dispatchEvent(new Event('visibilitychange')); };
}
const browser = await webkit.launch();
const C = '((window.__district && window.__district.harbor && window.__district.harbor().champ) || {})';
async function open(slot, qs, { old = true, rm = false, route = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, timezoneId: 'America/Detroit', serviceWorkers: 'block', ...(rm ? { reducedMotion: 'reduce' } : {}) });
  if (route) await ctx.route(route[0], route[1]);
  await ctx.addInitScript(phone);
  await ctx.addInitScript(([s, w, o]) => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: s.toUpperCase(), color: 'cyan', avatar: 'bolt' })); if (o && !localStorage.getItem('t:once')) { localStorage.setItem('t:once', '1'); localStorage.setItem('nd:champ-seen', JSON.stringify({ w, night: o })); } } catch { /* fine */ } }, [slot, WEEK, old ? 'd' + new Date(NOW - 4 * 3600e3 - 5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '') : '']);
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log(`[${slot}] PAGEERROR`, e.message));
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}${qs}`, 'wk-champ.mjs'));
  return { ctx, p };
}
const until = async (p, js, ms, every) => { const t0 = Date.now(); let last = ''; while (Date.now() - t0 < ms) { if (await p.evaluate(js).catch(() => false)) return (Date.now() - t0) / 1000; if (every) { const s = JSON.stringify(await p.evaluate(`(() => { const c = ${C}; return { v: c.run && c.run.v, st: c.run && c.run.stage, why: c.why, stop: c.stop }; })()`).catch(() => null)); if (s !== last) { last = s; console.log('     ', ((Date.now() - t0) / 1000).toFixed(1), s); } } await sleep(300); } return null; };
const shown = p => until(p, '!!(window.__district && window.__district.harbor && window.__district.harbor().shown)', 60000);
const SEEN = "(localStorage.getItem('nd:champ-seen2') || null)";

const DAY = 'when=2026-11-30T10:00&tz=America/Detroit', NIGHT = 'when=2026-11-30T06:50&tz=America/Detroit';
const seenNow = p => p.evaluate(SEEN).catch(() => null);
const go = async (id, qs, o = {}) => { const P = await open(`wkc${id}`, qs, o); const up = await shown(P.p); ok(up != null, `${id}: the city up`); return P; };
const named = async (id, p, ms = 150000) => { const at = await until(p, SEEN, ms, true); ok(at != null, `${id}: the NAME on screen → seen ${at == null ? '— NEVER' : `${at.toFixed(0)} s after the reveal`} (${JSON.stringify(await seenNow(p))})`); if (SHOTS) await p.screenshot({ path: join(SHOTS, `wk-${id}.png`) }); return at; };
const quiet = async k => ((await get(`logstats/champ-${k}`)) || {}).n || 0;
const want = x => ONLY.includes(x);

if (want('real')) {   // the plain link at the real time, nothing forced, nothing moved: what the owner's phone does
  const { ctx, p } = await go('real', '');
  await named('real', p); await ctx.close();
}
if (want('day')) {
  const was = await quiet('played:day');
  const { ctx, p } = await go('day', `&champ=1&${DAY}`);
  const at = await named('day', p); ok(at != null && at < 62, `day: within ~60 s (${at && at.toFixed(0)})`);
  ok(!(await p.evaluate("localStorage.getItem('nd:champ-seen')")), 'the old mark is ignored + removed');
  await sleep(2500); ok((await quiet('played:day')) > was, `/admin: played (day) counted (${was} → ${await quiet('played:day')})`);
  await p.reload(); await shown(p); await sleep(16000);
  const c = await p.evaluate(C); ok(!c.run && c.why === 'seen', `day: a reload the same day = no second show (${c.why})`);
  // THE NEXT DAY, the other look: the phone's record says the day show was yesterday's
  await p.evaluate(`localStorage.setItem('nd:champ-seen2', JSON.stringify({ w: '${WEEK}', day: 'd20261129' }))`);
  await p.goto(guardUrl(`${BASE}/?emu&slot=wkcday&champ=1&${NIGHT}`, 'wk-champ.mjs')); await shown(p);
  const nx = await until(p, `${C}.run && ${C}.run.v !== 'day'`, 40000); ok(nx != null, `the next day by night: the night show starts (${nx && nx.toFixed(0)} s)`);
  await ctx.close();
}
for (const v of ['a', 'b']) if (want(v)) {
  const { ctx, p } = await go(v, `&champ=1&champnight=${v}&${NIGHT}`);
  const at = await named(v, p); ok(at != null && at < 92, `night ${v}: within ~90 s (${at && at.toFixed(0)})`);
  await ctx.close();
}
if (want('rm')) {   // Reduce Motion on
  const { ctx, p } = await go('rm', `&champ=1&${DAY}`, { rm: true });
  await named('rm', p); await ctx.close();
}
if (want('down')) {   // `today` never answers at the load (a cold server) → asked again → the show
  const { ctx, p } = await go('down', `&champ=1&${DAY}`, { route: (() => { let n = 0; return [/\/api\/daily/, r => (n++ < 2 ? r.abort() : r.continue())]; })() });
  await named('today down at the load', p); await ctx.close();
}
if (want('f22')) {   // one failed F-22 picture → loaded again → the show
  const { ctx, p } = await go('f22', `&champ=1&${DAY}`, { route: (() => { let n = 0; return [/assets\/city\/f22\/f22\.json/, r => (n++ < 1 ? r.abort() : r.continue())]; })() });
  await named('the F-22 failed once', p); await ctx.close();
}
if (want('mod')) {   // the show's own code failed once → loaded again
  const { ctx, p } = await go('mod', `&champ=1&${DAY}`, { route: (() => { let n = 0; return [/harbor\/champ-show\.js/, r => (n++ < 1 ? r.abort() : r.continue())]; })() });
  await named('the code failed once', p); await ctx.close();
}
if (want('dailies')) {   // THE DAILIES opened before it + closed: nothing stays "covering" the city
  const { ctx, p } = await go('dailies', `&champ=1&${DAY}`);
  await p.evaluate("import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } }))"); await sleep(9000);
  ok(!(await p.evaluate(C)).run, 'under THE DAILIES: it waits');
  await p.evaluate("import('/js/store.js').then(m => m.setState({ daily: null }))");
  await named('after THE DAILIES', p); await ctx.close();
}
if (want('toast')) {   // a message, the ☰ menu opened + closed, a screen at rest: none of them holds it
  const { ctx, p } = await go('toast', `&champ=1&${DAY}`);
  await p.evaluate("import('/js/ui/toast.js').then(m => m.toast('HELLO', 'info', { ms: 60000 }))");
  await p.evaluate("document.querySelector('.menu-btn').click()"); await sleep(1200); await p.evaluate("document.querySelector('.gm .sh-x, .gm [aria-label=Close]')?.click()"); await sleep(800);
  ok(await p.evaluate("import('/js/ui/layers.js').then(m => m.layersOpen() === 0)"), 'the menu closed: no layer kept');
  await named('with a message up', p); await ctx.close();
}
if (want('away')) {   // the app left before the name + back: not seen, then it plays
  const { ctx, p } = await go('away', `&champ=1&${DAY}`);
  await until(p, `${C}.run`, 30000); await p.evaluate("window.__setVis('hidden')"); await sleep(1000); ok(!(await seenNow(p)), 'left before the name: not seen');
  await sleep(1500); await p.evaluate("window.__setVis('visible')");
  await named('back', p, 200000); await ctx.close();
}
await browser.close();
await put('progress/champion', null); await put(`profiles/${PID}`, null);   // (the emulators are shared: no champion left behind)
console.log(`${n - fails} / ${n}`);
process.exit(fails ? 1 : 0);
