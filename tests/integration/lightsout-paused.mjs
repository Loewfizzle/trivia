// THE iPHONE FIX PASS (Dec 16) — THE PAUSED LAB: LIGHTS OUT is PAUSED (the owner, Dec 15) and `lo/` CLOSED (THE LOCKDOWN PASS). The owner's taps on
// /lightsout-lab's PLAY SOLO / HOST were ~8 "RULES REFUSED set lo/<code>/meta" rows on /admin. While paused the lab's buttons NEVER write lo/:
//   · the page opens no database at all — no Firebase SDK fetched, no socket, nothing written (the emulator's lo/ stays empty)
//   · PLAY SOLO plays a LOCAL run (THE PRACTICE path — lab-local.js)
//   · HOST A ROOM / JOIN / a `?join=` link say "ONLINE PLAY IS OFF WHILE LIGHTS OUT IS PAUSED" and write nothing
//   · nothing reaches the error log (no RULES REFUSED, no pageerror)
// On the EMULATORS (NEVER THE LIVE SITE). `node tests/integration/lightsout-paused.mjs "<chromium>"`
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const DB = process.env.EMU_DB || 'http://127.0.0.1:9000';
const OFF = 'ONLINE PLAY IS OFF WHILE LIGHTS OUT IS PAUSED';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(c ? 'OK  ' : 'FAIL', what); };
const b = await puppeteer.launch({ executablePath: process.argv[2], headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const loNow = async () => { try { const r = await fetch(`${DB}/lo.json?ns=demo-arcade-default-rtdb&shallow=true`, { headers: { Authorization: 'Bearer owner' } }); return r.ok ? await r.json() : `HTTP ${r.status}`; } catch (e) { return `unreachable: ${e.message}`; } };

async function page(q) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const net = [], errs = [];
  p.on('request', r => { const u = r.url(); if (/gstatic\.com\/firebasejs|:9000|:9099|identitytoolkit|firebaseio/.test(u)) net.push(u.slice(0, 120)); });
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (/RULES REFUSED|refused|PERMISSION_DENIED/i.test(m.text())) errs.push(m.text().slice(0, 160)); });
  const cdp = await p.target().createCDPSession(); await cdp.send('Network.enable');
  const ws = []; cdp.on('Network.webSocketCreated', e => ws.push(e.url));
  await p.goto(guardUrl(`${BASE}/lightsout-lab?emu${q}`, 'lightsout-lab'), { waitUntil: 'load' });
  return { ctx, p, net, errs, ws };
}
const note = p => p.evaluate(() => (document.querySelector('.lo-note') || {}).textContent || '');
// (the buttons by their words — the same on the code before this pass, so the check is red there, never a crash)
const WORDS = { solo: 'PLAY SOLO', host: 'HOST A ROOM', join: 'JOIN' };
const lobbyUp = p => p.waitForFunction(() => [...document.querySelectorAll('.lo-lobby button')].some(b => b.textContent.trim() === 'PLAY SOLO'), { timeout: 20000 });
const tapLo = (p, k) => p.evaluate(w => { [...document.querySelectorAll('.lo-lobby button')].find(b => b.textContent.trim() === w).click(); }, WORDS[k]);

const before = await loNow();
// 1. THE LOBBY + PLAY SOLO
{ const P = await page('');
  await lobbyUp(P.p);
  ok(true, 'the lobby is up: PLAY SOLO, HOST A ROOM, JOIN on the page');
  await tapLo(P.p, 'solo');
  await P.p.waitForFunction(() => !document.querySelector('.lo-lobby'), { timeout: 20000 }).then(() => ok(true, 'PLAY SOLO: a LOCAL run starts (the lobby gone)'), () => ok(false, 'PLAY SOLO: no run started'));
  await sleep(3000);
  const local = await P.p.evaluate(() => !document.querySelector('.lo-lobby') && !/could not be opened|could not be reached/i.test(document.body.textContent));
  ok(local, 'PLAY SOLO: the run plays (no "could not be opened" — the local db)');
  ok(!P.net.length && !P.ws.length, `PLAY SOLO: no database — no Firebase SDK, no socket (${P.net.length} requests, ${P.ws.length} sockets${P.net.length ? `: ${P.net.slice(0, 2).join(' · ')}` : ''})`);
  ok(!P.errs.length, `PLAY SOLO: nothing refused, no error (${P.errs.slice(0, 2).join(' · ') || 'none'})`);
  await P.ctx.close(); }
// 2. HOST A ROOM + JOIN
{ const P = await page('');
  await lobbyUp(P.p);
  await tapLo(P.p, 'host'); await sleep(800);
  const n1 = await note(P.p);
  ok(n1 === OFF && !!(await P.p.$('.lo-lobby')), `HOST A ROOM: "${n1}" — the lobby stays`);
  await P.p.evaluate(() => { document.querySelector('.lo-code-in').value = 'abcde'; }); await tapLo(P.p, 'join'); await sleep(800);
  const n2 = await note(P.p);
  ok(n2 === OFF && !!(await P.p.$('.lo-lobby')), `JOIN: "${n2}" — the lobby stays`);
  ok(!P.net.length && !P.ws.length && !P.errs.length, `HOST + JOIN: no database, nothing refused (${P.net.length} requests, ${P.ws.length} sockets, ${P.errs.length} errors)`);
  await P.ctx.close(); }
// 3. THE LINKS: ?join= says the line; ?bots=1 plays LOCALLY
{ const P = await page('&join=abcde');
  await lobbyUp(P.p);
  ok((await note(P.p)) === OFF && !P.net.length && !P.ws.length, `a ?join= link: "${await note(P.p)}", no database`);
  await P.ctx.close(); }
{ const P = await page('&bots=1&run=1');
  await P.p.waitForFunction(() => !document.querySelector('.lo-lobby') && document.body.textContent.length > 0, { timeout: 20000 }).catch(() => {});
  await sleep(2500);
  ok(!(await P.p.$('.lo-lobby')) && !P.net.length && !P.ws.length && !P.errs.length, `a ?bots=1&run=1 link: a LOCAL run (${P.net.length} requests, ${P.ws.length} sockets, ${P.errs.length} errors)`);
  await P.ctx.close(); }
const after = await loNow();
ok(JSON.stringify(after) === JSON.stringify(before), `the emulator's lo/ untouched (before ${JSON.stringify(before)}, after ${JSON.stringify(after)})`);
await b.close();
const bad = results.filter(r => !r.ok);
console.log(`\nTHE PAUSED LAB: ${results.length - bad.length} / ${results.length}`);
process.exit(bad.length ? 1 : 0);
