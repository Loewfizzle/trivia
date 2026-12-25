// BOT BLITZ P4D — /admin's BOT BLITZ TEST card on an iPhone held upright, on the LOCAL EMULATORS (NEVER THE LIVE SITE): docs/botblitz.md "THE PRIVATE TEST". Makes an owner through /api, starts its OWN serve.mjs with
// him in ADMIN_PIDS, restores his card in a browser. MAKE LINK → COPY LINK → two friends in → REMOVE one (asks once; the link is dead) → a line per player → SAVE TEST RUNS (two pages, one file; no secret, pid, uid
// or room in it) → TURN OFF (asks once). The secret stands nowhere on the page.
//   node tests/integration/e2e-botblitz-admin.mjs "<chromium>" [outDir]      (E2E_PORT = the server's port · E2E_ADMIN_BASE = what the browser opens, when a proxy stands before it)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000'; process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099'; process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import puppeteer from './kit/puppeteer.mjs';
import { planned } from './kit/planned.mjs';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { profileAction } from '../../api/profile.js';
import { ref, val } from '../../api/_lib/fb.js';

if (!/^(127\.0\.0\.1|localhost):\d+$/.test(process.env.FIREBASE_DATABASE_EMULATOR_HOST)) throw new Error('the emulator only');
const PORT = Number(process.env.E2E_PORT || 5179), BASE = process.env.E2E_ADMIN_BASE || `http://localhost:${PORT}`, OUT = process.argv.slice(3).find(a => !a.startsWith('--')) || null; if (OUT) mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)), fails = []; let n = 0; const ok = (c, w) => { n++; if (!c) fails.push(w); console.log(c ? 'OK  ' : 'FAIL', w); }; planned('e2e-botblitz-admin', 15, () => n);
const now = Date.now(), tag = now.toString(36), mk = (uid, name) => profileAction(`bba-${uid}-${tag}`, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', now - 9e8);
await ref().update({ gtest: null, bbrun: null }); const ben = await mk('ben', 'BENNO'), bill = await mk('bill', 'BILL'), kim = await mk('kim', 'KIM');
// a few kept runs, BILL's with long logs: more than one page of the server's
const row = (i, who, o = {}) => ({ st: 'counted', n: i, go: now - 864e5 + i * 6e5, en: now - 864e5 + i * 6e5 + 15e4, sd: `bb-seed-${who}-${i}`, rs: 13, cm: 'local', sc: 9000 + i * 100, t: 9000 + i * 60, pk: 200, lb: 0, end: { what: i % 3 ? 'avalanche' : 'ufo', by: 8, left: 0, beat: 40, x: 0 }, ...o }), up = {};
const put = (pid, i, r, l = '') => { const k = `solo_m${i}_${pid}`; up[`bbrun/x/${pid}/${k}`] = r.go; up[`bbrun/r/${pid}/${k}`] = { ...r, lb: l.length }; if (l) up[`bbrun/l/${pid}/${k}`] = l; };
for (let i = 1; i <= 8; i++) put(bill.pid, i, row(i, 'b'), 'x'.repeat(180_000)); for (let i = 1; i <= 9; i++) put(kim.pid, i, i === 9 ? { st: 'left', n: 9, go: now - 4e6, sd: 's', rs: 13, cm: 'local', lt: 900 } : row(i, 'k'), i === 9 ? '' : 'y'.repeat(180_000));
await ref().update({ ...up, [`bbrun/n/${bill.pid}`]: { n: 8, k: 'x', at: now - 9e6 }, [`bbrun/n/${kim.pid}`]: { n: 9, k: 'x', at: now - 8e6 } });
const srv = spawn(process.execPath, ['scripts/serve.mjs', String(PORT), '--emu'], { cwd: resolve(import.meta.dirname, '../..'), env: { ...process.env, ADMIN_PIDS: ben.pid }, stdio: ['ignore', 'pipe', 'pipe'] });
await new Promise(res => { srv.stdout.on('data', d => { if (/serving/.test(String(d))) res(); }); setTimeout(res, 8000); });
const down = mkdtempSync(join(tmpdir(), 'bba-')), b = await puppeteer.launch({ executablePath: process.argv[2], headless: true, args: ['--mute-audio'] });
try {
  const p = await b.newPage(), errs = [], said = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => said.push(m.text())); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: OUT ? 3 : 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => { window.__copied = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.__copied.push(t); } } }); navigator.canShare = undefined; });
  await p.goto(`${BASE}/?emu&slot=adm`); await p.waitForFunction(() => !!window.__arcade && window.__arcade.state.ready && window.__arcade.state.uid, { timeout: 60000 }); await p.evaluate(async k => { const m = await import('/js/profile/me.js'); await m.restoreKey(k); }, ben.key);
  await p.goto(`${BASE}/admin?emu&slot=adm`); await p.waitForSelector('#ad-bbtest .ad-bb-state', { timeout: 40000 });
  const text = () => p.evaluate(() => document.querySelector('#ad-bbtest').innerText.replace(/\s+/g, ' ')), tap = async (re, i = 0) => p.evaluate((s, k) => { const L = [...document.querySelectorAll('#ad-bbtest button')].filter(x => new RegExp(s, 'i').test(x.innerText)); if (!L[k]) return false; L[k].scrollIntoView({ block: 'center' }); L[k].click(); return L[k].getBoundingClientRect().height; }, re.source, i);
  const until = async (f, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await f()) return true; await sleep(100); } return false; }, shot = async f => { if (OUT) { await p.evaluate(() => { document.querySelector('.ad-jump').style.visibility = 'hidden'; document.querySelector('#ad-bbtest').scrollIntoView({ block: 'start' }); }); await sleep(2800); await p.screenshot({ path: join(OUT, f) }); } };
  ok(/NO LINK/.test(await text()) && await tap(/^MAKE LINK$/) >= 44, 'MAKE LINK, big enough for a thumb'); ok(await until(async () => /THE LINK IS ON/.test(await text())), 'the link is on'); const s = await val('gtest/botblitz/s'); ok(typeof s === 'string' && s.length >= 22, 'a long random secret');
  await tap(/^COPY LINK$/); ok((await p.evaluate(() => window.__copied[0])) === `${/localhost/.test(BASE) ? BASE : 'https://www.neonspeakeasy.com'}/#test=${s}`, 'COPY LINK: the whole link');
  await ref('gtest/botblitz').update({ n: 2, in: { [bill.pid]: { at: now - 5e6, k: 1 }, [kim.pid]: { at: now - 4e6, k: 1 } } }); await tap(/^refresh$/i); ok(await until(async () => /BILL.*KIM/.test(await text()) && /6 places left/.test(await text())), `two friends in (${(await text()).slice(0, 260)})`);
  ok(/8 runs · typical 2:3\d · best 2:38 best score 9,800 · ended most by: avalanche \(6\)/.test(await text()) && /1 left early/.test(await text()), 'a line per player'); await shot('admin-1-block.png');
  ok(!(await p.evaluate(() => document.documentElement.outerHTML)).includes(s) && !said.join().includes(s), 'the secret stands nowhere on the page');
  const cdp = await b.target().createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: down });
  await tap(/^SAVE TEST RUNS$/); ok(await until(async () => /SAVE THE FILE · 17 RUNS/.test(await text()), 30000), 'the pages are joined'); await shot('admin-2-save.png'); await tap(/SAVE THE FILE/); ok(await until(() => readdirSync(down).some(f => /^bot-blitz-test-runs-\d{4}-\d\d-\d\d\.json$/.test(f))), 'one .json file');
  const raw = readFileSync(join(down, readdirSync(down)[0]), 'utf8'), J = JSON.parse(raw); ok(J.rows.length === 17 && J.rows.filter(r => r.l.length === 180_000).length === 16 && new Set(J.rows.map(r => r.sd + r.n)).size === 17, 'every row once, with its log'); ok(![s, ben.pid, bill.pid, kim.pid, `bba-bill-${tag}`, 'solo_m'].some(x => raw.includes(x)), 'no secret, pid, uid or match in it');
  await tap(/^REMOVE$/); ok(/BILL/.test(await text()) && !!(await val(`gtest/botblitz/in/${bill.pid}`)), 'REMOVE asks once'); await tap(/TAP AGAIN/); ok(await until(async () => !(await val(`gtest/botblitz/in/${bill.pid}`)) && !(await val('gtest/botblitz/s')) && !!(await val(`gtest/botblitz/in/${kim.pid}`)) && /NO LINK/.test(await text())), 'BILL is out, the link is dead, KIM stays');
  await tap(/^TURN OFF$/); await sleep(200); await tap(/TAP AGAIN/); ok(await until(async () => !(await val('gtest/botblitz/in')) && /Nobody yet/.test(await text())) && !!(await val(`bbrun/r/${kim.pid}`)) && !errs.length, `TURN OFF: nobody is in, the kept runs stay (${errs.slice(0, 2)})`); ok(!/\bnull\b|undefined/.test(await text()), 'no stray word');
} catch (e) { fails.push(e.message); console.log('FAIL', e.message); }
await b.close(); srv.kill(); rmSync(down, { recursive: true, force: true }); console.log(fails.length ? `\n${fails.length} FAILED\n${fails.join('\n')}` : `\nALL ${n} OK`); process.exit(fails.length ? 1 : 0);
