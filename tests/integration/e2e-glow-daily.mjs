// GLOW WORDS DAILY A — THE OWNER'S TEST PAGE in a browser (tests/integration/glow-daily.html — docs/glow.md "THE OWNER'S TEST PAGE"):
//   1. THE LOCAL JUDGE (no ?emu — the owner's :5190 link): the how-to card first (the clock never runs under it) → OK → the grid → a REAL SWIPE
//      (touch) spells a word, green; a non-word red; a repeat ALREADY → more words → FINISH → the server's verdict per word = the phone's words
//   2. THE REAL PATH (?emu): START → words up to the proof node (the database's own timestamps) → a REFRESH mid-run RESUMES (the words back, the
//      clock still running) → FINISH → /api's score + `today` · a second START refused
//   DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=glow node scripts/serve.mjs <port> --emu   then   node tests/integration/e2e-glow-daily.mjs "<browser>" [--base …] [--shots <dir>]
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { solve } from '../../api/_lib/glow.js';
import { ptsFor } from '../../js/games/glow/rules.js';
import { planned } from './kit/planned.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';

const argv = process.argv.slice(2), exe = argv[0];
const opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('--base', 'http://localhost:5173'), SHOTS = opt('--shots', join(homedir(), 'Downloads', 'NEON', 'glow-daily-a', 'page'));
mkdirSync(SHOTS, { recursive: true });
let bad = 0, n = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = (c, what) => { n++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-glow-daily', 20, () => n);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const errors = [];
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
const page = async (query, w = 390, h = 844) => {
  const ctx = await browser.createBrowserContext(), p = await noticeSeen(await ctx.newPage());
  p.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|Failed to load resource/i.test(m.text())) errors.push(m.text()); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${BASE}/tests/integration/glow-daily.html${query}`, 'e2e-glow-daily'));
  await p.waitForFunction(() => !!window.__gw && document.getElementById('gw-mode').textContent !== '…', { timeout: 60000 });
  await p.waitForFunction(() => /·/.test(document.getElementById('gw-day').textContent) || /done|RESUME|couldn/.test(document.body.innerText), { timeout: 30000 }).catch(() => {});
  return { p, close: () => ctx.close() };
};
const tap = async (p, sel) => { const b = await p.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await p.touchscreen.tap(b.x, b.y); };
const begin = async p => {
  await tap(p, '#gw-start');
  await p.waitForFunction(() => !document.getElementById('gw-card').hidden, { timeout: 5000 });
  const st = await p.evaluate(() => window.__gw.state);
  await tap(p, '#gw-ok');
  await p.waitForFunction(() => window.__gw.state && window.__gw.state.now >= window.__gw.state.go + 600, { timeout: 15000 });
  return st;
};
/** a REAL swipe along a path (touch: down on the first tile, moves through each centre, up) */
const swipe = async (p, path) => {
  const box = await p.$eval('#gw-board', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; });
  const c = i => ({ x: box.x + ((i & 3) + 0.5) * box.w / 4, y: box.y + ((i >> 2) + 0.5) * box.w / 4 });
  const cdp = await p.createCDPSession(), pt = i => [{ x: c(i).x, y: c(i).y, id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(path[0]) });
  for (const i of path.slice(1)) { const a = c(i); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x, y: a.y, id: 1 }] }); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
};
try {
  // ================================================================ 1. THE LOCAL JUDGE
  const L = await page('');
  ok(/LOCAL JUDGE/.test(await L.p.$eval('#gw-mode', e => e.textContent)), 'no ?emu: THE LOCAL JUDGE');
  ok((await L.p.evaluate(() => window.__gw.state)) === null, 'nothing started before the card\'s OK');
  await tap(L.p, '#gw-start');
  await new Promise(r => setTimeout(r, 1200));
  ok((await L.p.evaluate(() => window.__gw.state)) === null && !(await L.p.$eval('#gw-card', e => e.hidden)), 'the how-to card is up — and the clock has NOT started under it');
  await L.p.screenshot({ path: join(SHOTS, '1-card-390.png') });
  await tap(L.p, '#gw-ok');
  await L.p.waitForFunction(() => window.__gw.state && window.__gw.state.now >= window.__gw.state.go + 600, { timeout: 15000 });
  const grid = (await L.p.evaluate(() => window.__gw.state)).grid, words = [...solve(grid).entries()];
  const [w0, p0] = words.find(([w]) => w.length >= 4) || words[0];
  await swipe(L.p, p0);
  await L.p.waitForFunction(w => window.__gw.state.found.includes(w), { timeout: 5000 }, w0).catch(() => {});
  ok((await L.p.evaluate(() => window.__gw.state.found)).includes(w0) && /is-good/.test(await L.p.$eval('#gw-word', e => e.className)), `a REAL swipe spelled ${w0} — green`);
  await L.p.screenshot({ path: join(SHOTS, '1-green-390.png') });
  ok((await L.p.evaluate(p => window.__gw.trace(p), p0)) === 'again', 'the same word again: ALREADY');
  const non = [0, 1, 2]; const nonW = grid.slice(0, 3);
  if (!solve(grid).has(nonW)) ok((await L.p.evaluate(p => window.__gw.trace(p), non)) === 'bad' && /is-bad/.test(await L.p.$eval('#gw-word', e => e.className)), `${nonW}: red, NOT A WORD`);
  const more = words.filter(([w]) => w !== w0).slice(0, 7);
  for (const [, path] of more) { await sleep(900); await L.p.evaluate(p => window.__gw.trace(p), path); }   // (a thumb's pace — THE HOLD holds a burst)
  await L.p.waitForFunction(() => window.__gw.state.pending === 0, { timeout: 8000 });
  const mine = [w0, ...more.map(([w]) => w)], pts = mine.reduce((a, w) => a + ptsFor(w.length), 0);
  ok((await L.p.$eval('#gw-pts', e => e.textContent)) === String(pts), `the phone's points: ${pts}`);
  await tap(L.p, '#gw-finish');
  await L.p.waitForFunction(() => /THE SERVER/.test(window.__gw.msg()), { timeout: 10000 });
  const list = await L.p.evaluate(() => window.__gw.list());
  ok(list.length === 8 && list.every(x => /\+\d+$/.test(x)), `the server's verdict per word: ${list.join(' · ')}`);
  ok(!/HELD/.test(await L.p.evaluate(() => window.__gw.msg())) && new RegExp(`THE SERVER: ${pts} POINTS · 8 WORDS · DAILY POINTS \\d+`).test(await L.p.evaluate(() => window.__gw.msg())), `the score + the DAILY POINTS: "${await L.p.evaluate(() => window.__gw.msg())}"`);
  await L.p.screenshot({ path: join(SHOTS, '1-verdict-390.png'), fullPage: true });
  await L.close();
  for (const [w, h] of [[402, 874], [430, 932], [1440, 900]]) {
    const V = await page('', w, h); await begin(V.p);
    await V.p.screenshot({ path: join(SHOTS, `1-grid-${w}.png`) });
    const fit = await V.p.$eval('#gw-board', e => { const r = e.getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight && r.width >= Math.min(300, innerWidth * 0.8); });
    ok(fit, `${w}: the grid fits the screen, big`);
    await V.close();
  }

  // ================================================================ 2. THE REAL PATH (?emu)
  const slot = `gw${Date.now() % 100000}`, E = await page(`?emu&slot=${slot}`);
  ok(/REAL PATH/.test(await E.p.$eval('#gw-mode', e => e.textContent)), '?emu: THE REAL PATH');
  await begin(E.p);
  const g2 = (await E.p.evaluate(() => window.__gw.state)).grid, w2 = [...solve(g2).entries()].slice(0, 6);
  for (const [, path] of w2.slice(0, 3)) { await E.p.evaluate(p => window.__gw.trace(p), path); await E.p.waitForFunction(() => window.__gw.state.pending === 0, { timeout: 10000 }); await sleep(900); }
  const k1 = await E.p.evaluate(() => window.__gw.state.k);
  ok(k1 === 3, `three words up, one chunk each (k ${k1}) — msg "${await E.p.evaluate(() => window.__gw.msg())}"`);
  // A REFRESH: the run RESUMES (its words back from the server, the clock still running)
  await E.p.reload(); await E.p.waitForFunction(() => !!window.__gw && /RESUME/.test(document.getElementById('gw-start').textContent), { timeout: 30000 });
  ok(true, 'after a refresh: RESUME');
  await tap(E.p, '#gw-start'); await tap(E.p, '#gw-ok');
  await E.p.waitForFunction(() => window.__gw.state && window.__gw.state.found.length === 3, { timeout: 15000 });
  ok((await E.p.evaluate(() => window.__gw.state.k)) === k1, `the words already up came back (3), the next chunk ${k1}`);
  for (const [, path] of w2.slice(3)) { await sleep(900); await E.p.evaluate(p => window.__gw.trace(p), path); }
  await E.p.waitForFunction(() => window.__gw.state.pending === 0, { timeout: 10000 });
  await E.p.screenshot({ path: join(SHOTS, '2-emu-grid-390.png') });
  await tap(E.p, '#gw-finish');
  await E.p.waitForFunction(() => /THE SERVER/.test(window.__gw.msg()), { timeout: 15000 });
  const m2 = await E.p.evaluate(() => window.__gw.msg());
  ok(/ · 6 WORDS · /.test(m2), `the real /api judged 6 words: "${m2}"`);
  await E.p.screenshot({ path: join(SHOTS, '2-emu-verdict-390.png'), fullPage: true });
  const td = await E.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'today' })));
  ok(td.mine.glow != null && td.dailies.some(d => d.id === 'glow'), '`today`: the run is in');
  let again = null; try { await E.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'start', game: 'glow' }))); } catch { again = 'refused'; }
  if (!again) again = await E.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'start', game: 'glow' })).then(() => 'ok', e => e.code || 'refused'));
  ok(again !== 'ok', `a second START: refused (${again})`);
  await E.close();
  ok(!errors.length, `no page errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
} catch (e) { bad++; console.log('FAIL', e && (e.stack || e.message)); } finally { await browser.close(); }
console.log(bad ? `\n${bad} FAILED of ${n}` : `\nALL ${n} PASSED`);
process.exit(bad ? 1 : 0);
