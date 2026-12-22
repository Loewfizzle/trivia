// THE BOOT CLEANUP (Dec 1 2026) — A LATE ROUND WRITE end to end: a phone that froze mid-OVERCLOCK writes its board after the round has closed → the rules refuse it,
// rightly → the quiet 'late-round' count, never a "RULES REFUSED … re-publish" row. And the alarm is kept: a refused write whose round is still on = the row.
//   node e2e-oc-late.mjs "<browser path>"
import { seenAll } from './kit/oc-seen.mjs';
import puppeteer from './kit/puppeteer.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';   // (a new week's notice never covers a test phone)
import { planned } from './kit/planned.mjs';
planned('e2e-oc-late', 4, () => n);
const BASE = process.env.E2E_BASE || 'http://localhost:5173', sleep = ms => new Promise(r => setTimeout(r, ms));
let n = 0;
const errors = [], ok = (c, w) => { n++; console.log(c ? 'OK  ' : 'FAIL', w); if (!c) errors.push(w); };
const browser = await puppeteer.launch({ executablePath: process.argv[2], headless: true, args: ['--mute-audio'] });
const evalIn = (p, fn, a) => p.evaluate(`(async () => { const s = window.__arcade.state; return (${fn})(s, ${JSON.stringify(a ?? null)}); })()`);
const waitFor = async (p, fn, what, ms = 30000, a) => { for (const e = Date.now() + ms; Date.now() < e;) { try { if (await evalIn(p, fn, a)) return; } catch { /* busy */ } await sleep(120); } throw new Error(`timeout: ${what}`); };
const tap = async (p, sel) => (await p.waitForSelector(sel, { timeout: 20000 })).tap();
const open = async qs => { const p = await noticeSeen(await (await browser.createBrowserContext()).newPage()); await seenAll(p); p.on('console', m => { if (/\[rules\]/.test(m.text())) console.log('   ', m.text().slice(0, 160)); }); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await p.goto(`${BASE}/?emu${qs}`); return p; };
const look = p => p.evaluate(() => import('/js/firebase.js').then(F => ({ late: window.__errlog.quiet()['late-round'] || 0, rows: F.refusals() })));
try {
  const A = await open('&slot=la'); await A.waitForSelector('.nd-host', { timeout: 20000 });
  for (let k = 0; k < 5 && !(await A.$('.setup-screen input.input')); k++) { await tap(A, '.nd-host').catch(() => {}); await A.waitForSelector('.setup-screen input.input', { timeout: 6000 }).catch(() => {}); }
  await A.type('.setup-screen input.input', 'ALICE'); await tap(A, '.form-cta .btn-primary'); await A.waitForSelector('.title-screen.is-room .rdk-dock', { timeout: 20000 });
  const code = await evalIn(A, s => s.code), B = await open(`&slot=lb&room=${code}`);
  await B.waitForSelector('.nd-go', { timeout: 20000 }); await B.waitForFunction(() => !document.getElementById('boot'), { timeout: 15000 });
  await tap(B, '.nd-go'); await B.waitForSelector('.input-code'); await B.type('.setup-screen input.input:not(.input-code)', 'BOB'); await tap(B, '.form-cta .btn-primary');
  await waitFor(A, s => Object.keys(s.players).length === 2, 'two players');
  await A.evaluate(() => import('/js/host.js').then(m => m.startGame('overclock', { mode: 'standard' })));
  await waitFor(B, s => s.game && s.game.id === 'overclock' && s.game.phase === 'play' && s.game.ci === 0, 'the round is on', 60000);
  await sleep(1500);
  // 1. the round still on: a write today's rules refuse (n over 12) as THE SAME root update the view sends = a real lag's shape → the row stays
  const write = (p, n) => p.evaluate(n => import('/js/firebase.js').then(async F => { const s = window.__arcade.state, g = window.__late || s.game; return F.update(F.dbRef(), { [`rooms/${s.code}/oc/${g.matchId}/${g.ci}/${s.uid}`]: { p: n, ok: 0, n, done: false, at: F.serverTimestamp() } }).then(() => 'taken', e => String(e.code || e.message)); }), n);
  ok(/denied/i.test(await write(A, 13)), 'ALICE: a write of the live round the rules refuse'); await sleep(3200);
  { const l = await look(A); ok(l.rows.some(x => /oc\//.test(x)) && l.late === 0, `THE ALARM IS KEPT: the round is still on → the RULES REFUSED row (${l.rows.join(' · ')}), no late count`); }
  // 2. BOB's phone freezes: his line off, his answer queued on the phone, the round closes without him; back → refused → the count, no row
  await B.evaluate(() => { window.__late = { matchId: window.__arcade.state.game.matchId, ci: window.__arcade.state.game.ci }; return import('/js/firebase.js').then(F => F.goOffline()); });
  const p = write(B, 3);
  await waitFor(A, s => s.game.phase !== 'play' || s.game.ci > 0, 'the round closed', 90000);
  await B.evaluate(() => import('/js/firebase.js').then(F => F.goOnline()));
  ok(/denied/i.test(await p), 'BOB: back on line, his late answer is refused (the phase gate)'); await sleep(4500);
  { const l = await look(B); ok(l.late >= 1 && !l.rows.some(x => /oc\//.test(x)), `A LATE ROUND WRITE: counted 'late-round' ×${l.late}, no RULES REFUSED row (${l.rows.join(' · ') || 'none'})`); }
} catch (e) { errors.push(String(e.message || e)); console.log('FAIL', e.message); }
await browser.close();
console.log(errors.length ? `${errors.length} FAILED` : 'all green'); process.exit(errors.length ? 1 : 0);
