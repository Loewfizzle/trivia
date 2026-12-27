// GLOW WORDS DAILY B — THE PLAY SCREEN + GO LIVE end to end on the emulators (the REAL dailies screen; docs/glow.md "THE PLAY SCREEN"):
//   1. GOES LIVE BY ITSELF (in-process, the server's own set by the clock): Wed Dec 9 COAST CLEAR · Thu Dec 10 3:59 am still COAST CLEAR · 4:00 am
//      GLOW WORDS (THE PAIR live) · noon Thursday (a deploy after 4 am) still GLOW WORDS · Fri Dec 11 COAST CLEAR · the count the same every day
//   2. a real phone plays GLOW WORDS from its ticket: PLAY → THE RULES CARD (its first visit — nothing started under it) → OK → the 3 · 2 · 1 → REAL
//      SWIPES (mouse pointer events through the tiles' centres): a word with a DIAGONAL step · a WRONG word · a REPEAT (FOUND) · more words →
//      each up on the proof node at once → A REFRESH mid-run → the ticket RESUME → back in at once (no card, the same clock, the words read back)
//      → FINISH → THE END CARD = the SERVER's verdict (its points + words) · SHARE then BACK TO THE DAILIES → the ticket ADMITTED + its points
//   3. SHARE TODAY's inputs = the server's, spoiler-free (no word, no grid) → the own card draws · TAP THE FINISHED TICKET → its end sheet
//   4. THE 60 FPS CHECK: a run's frames under 4× CPU (a mid-range phone) while swiping — the share of long frames (> 20 ms) + p95
//   DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=glow node scripts/serve.mjs <port> --emu   then   node tests/integration/e2e-glow-daily-b.mjs "<browser>" [--base …] [--shots <dir>]
//   (DAILY_TEST_PAIR=off — the emulators' PAIR OFF: both halves every day · DAILY_TEST_OFF=glow — GLOW WORDS open before its go-live day too: this
//   runs on ANY date — TESTS ARE NEVER DATE-BOUND)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.DAILY_TEST = '1';
delete process.env.DAILY_TEST_OFF;
delete process.env.DAILY_TEST_PAIR;   // (THIS process checks the REAL schedule — the server under test keeps both halves)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { endsOf, endsOk } from './kit/daily-ends.mjs';
import { dailyTestMode, DAILY_MODE_FIX } from './kit/daily-mode.mjs';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { openDailies, clearSwitchCache, liveFor, pairLiveOn } from '../../api/_lib/dailies.js';
import { streakDay } from '../../js/core/streak.js';
import { DAILIES } from '../../js/config.js';
import { solve } from '../../api/_lib/glow.js';
import { glowParts, ptsFor, touches, spell } from '../../js/games/glow/rules.js';
import { planned } from './kit/planned.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';

const argv = process.argv.slice(2);
const exe = argv[0];
const BASE = (i => (i < 0 ? 'http://localhost:5173' : argv[i + 1]))(argv.indexOf('--base'));
const SHOTS = (i => (i < 0 ? join(process.cwd(), 'shots-glow-daily-b') : argv[i + 1]))(argv.indexOf('--shots'));
mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0, n = 0;
const ok = (c, what) => { n++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-glow-daily-b', 28, () => n);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const day = streakDay(Date.now());
const ROW = DAILIES.find(d => d.id === 'glow');
const WEEK_AGO = Date.now() - 30 * 86_400_000;

// ================================================================ 1. GOES LIVE BY ITSELF (the server's own set, by the clock — in-process)
{
  const at = (d, hm) => Date.parse(`2026-12-${d}T${hm}:00-05:00`);
  const setAt = async t => { clearSwitchCache(); await openDailies(t); return liveFor(streakDay(t)); };
  const s9 = await setAt(at('09', '12:00')), s359 = await setAt(at('10', '03:59')), s4 = await setAt(at('10', '04:00')), sNoon = await setAt(at('10', '12:00')), s11 = await setAt(at('11', '12:00'));
  ok(ROW.liveFrom === 'd20261210', `the go-live in code: liveFrom ${ROW.liveFrom} (Thu Dec 10)`);
  ok(s9.includes('coastclear') && !s9.includes('glow') && !pairLiveOn('d20261209'), `Wed Dec 9: ${s9.join(' · ')}`);
  ok(s359.includes('coastclear') && !s359.includes('glow'), `3:59 am Thu (still Wednesday's day): ${s359.join(' · ')}`);
  ok(s4.includes('glow') && !s4.includes('coastclear') && pairLiveOn('d20261210'), `4:00 am Thu: ${s4.join(' · ')} (THE PAIR live)`);
  ok(sNoon.includes('glow') && !sNoon.includes('coastclear'), `a deploy after 4 am (noon Thu): still GLOW WORDS — ${sNoon.join(' · ')}`);
  ok(s11.includes('coastclear') && !s11.includes('glow') && s11.length === s4.length, `Fri Dec 11: COAST CLEAR, the same count (${s11.length})`);
  await openDailies(Date.now());
}

const browser = await puppeteer.launch({ executablePath: exe, headless: true, timing: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });   // (timing: its frame check is only true on a quiet PC: kit/run-lock.mjs)
const errors = [];
try {
  const ctx = await browser.createBrowserContext();
  const p = await noticeSeen(await ctx.newPage());
  p.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|WebGL|GPU stall/i.test(m.text())) errors.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const slot = `gb${Date.now() % 100000}`;
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}`, 'e2e-glow-daily-b'));
  await p.evaluate(s => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'GBTEST', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); localStorage.removeItem('gl:visits'); }, slot);
  await p.reload();
  await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 40000 }, slot);
  if (!(await dailyTestMode(p))) { console.log(`FATAL ${DAILY_MODE_FIX}`); process.exit(2); }
  const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
  await ref(`ppriv/${pid}/at`).set(WEEK_AGO);
  const api = body => p.evaluate(b => import('/js/profile/api.js').then(m => m.api('daily', b)), body);
  const ids = async () => ((await api({ action: 'today' })).dailies || []).map(d => d.id);
  const screen = () => p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
  const fresh = () => p.evaluate(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true })));
  const gwTicket = () => p.evaluate(() => { const t = document.querySelector('.dy-ticket[data-id="glow"]'); return t ? { st: (t.className.match(/is-(waiting|progress|done)/) || [])[1], text: t.innerText.replace(/\s+/g, ' ').trim(), act: ((t.querySelector('.dy-play') || {}).innerText || '').trim(), stamp: !!t.querySelector('.dy-stamp') } : null; });
  const R = () => p.evaluate(() => (window.__glowRun && window.__glowRun.R ? window.__glowRun.R() : null));
  const runState = () => p.evaluate(() => (window.__glowRun ? window.__glowRun.state() : null));

  // ================================================================ 2. THE TICKET → THE RULES CARD → OK
  let got = [];
  for (let i = 0; i < 45 && !got.includes('glow'); i++) { got = await ids(); if (!got.includes('glow')) await sleep(1000); }
  ok(got.includes('glow') && got.includes('coastclear'), `the server's list (the emulators' PAIR OFF — both halves): ${got.filter(x => x !== 'test').join(' · ')}`);
  await screen();
  await p.waitForFunction(() => !!document.querySelector('.dy-ticket[data-id="glow"] .dy-play'), { timeout: 30000 });
  await sleep(500);
  // THE SLOT ORDER (Dec 10 — tests/glow-slot-order.test.mjs): TODAY's tickets in the server's order; the pair (both halves here — THE PAIR off)
  // side by side right under THE PASSWORD, COAST CLEAR then GLOW WORDS (one order, the array breaks the tie)
  const tix = await p.evaluate(() => [...document.querySelectorAll('.dy-ticket[data-id]')].map(t => t.dataset.id));
  ok(tix.slice(0, 3).join() === 'password,coastclear,glow' && tix.join() === got.filter(id => tix.includes(id)).join(), `TODAY's tickets in the slot order: ${tix.join(' · ')}`);
  const t0 = await gwTicket();
  ok(t0 && t0.st === 'waiting' && /80 seconds\. One run\./.test(t0.text) && /PLAY/.test(t0.act), `GLOW WORDS' ticket: 80 seconds. One run. + PLAY (${t0 && t0.text})`);
  await p.evaluate(() => document.querySelector('.dy-ticket[data-id="glow"] .dy-play').click());
  await p.waitForFunction(() => !!document.querySelector('.dy-run .gl-rules .gl-ok'), { timeout: 30000 });
  await sleep(1500);
  const card = await p.evaluate(() => document.querySelector('.gl-rules').innerText.replace(/\s+/g, ' '));
  ok(/HOW TO PLAY/.test(card) && /SWIPE through letters that touch — sideways, up, down or diagonal\./.test(card) && /3–4 LETTERS = 1 POINT · 8\+ LETTERS = 11/.test(card) && /OK · LET’S GO/.test(card) && /THE CLOCK STARTS WHEN YOU TAP OK/.test(card), `THE RULES CARD on the first visit: "${card.slice(0, 80)}…"`);
  const before = await api({ action: 'today' });
  ok(!(before.tries && before.tries.glow && before.tries.glow.tries.length) && !(before.started && before.started.glow), 'nothing started under the card (no START, no clock)');
  await p.screenshot({ path: join(SHOTS, 'gb-01-rules-night.png') });
  await p.evaluate(() => { document.body.dataset.look = 'day'; }); await sleep(400);
  await p.screenshot({ path: join(SHOTS, 'gb-01-rules-day.png') });
  await p.evaluate(() => { document.body.dataset.look = 'night'; });
  await p.evaluate(() => document.querySelector('.dy-run .gl-ok').click());
  await p.waitForFunction(() => window.__glowRun && window.__glowRun.state() === 'count', { timeout: 20000 });
  ok(true, 'OK → START → the 3 · 2 · 1');
  await p.waitForFunction(() => window.__glowRun.state() === 'live', { timeout: 10000 });
  const r0 = await R();
  ok(/^[A-Z]{16}$/.test(r0.grid) && r0.found.length === 0, `the run: the day's grid from START (${r0.grid}), 0 words`);
  const words = [...solve(r0.grid).entries()];

  // ---- REAL SWIPES (mouse pointer events — the board's own hit zones + path code)
  const box = await p.evaluate(() => { const r = document.querySelector('.gl-board').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const ctr = i => [box.x + ((i % 4) + 0.5) * box.w / 4, box.y + (Math.floor(i / 4) + 0.5) * box.h / 4];
  async function swipe(path, { hold = false } = {}) {
    const [x0, y0] = ctr(path[0]);
    await p.mouse.move(x0, y0); await p.mouse.down();
    for (let k = 1; k < path.length; k++) {
      const [a, b] = ctr(path[k - 1]), [c, d] = ctr(path[k]);
      for (let s = 1; s <= 4; s++) await p.mouse.move(a + (c - a) * s / 4, b + (d - b) * s / 4);
    }
    if (!hold) await p.mouse.up();
  }
  const diag = words.find(([, path]) => path.length >= 3 && path.some((t, i) => i && Math.abs((t % 4) - (path[i - 1] % 4)) === 1 && Math.abs((t >> 2) - (path[i - 1] >> 2)) === 1));
  await swipe(diag[1]);
  await sleep(250);
  let r1 = await R();
  ok(r1.found.includes(diag[0]), `a REAL SWIPE with a DIAGONAL step spells ${diag[0]} (path ${diag[1].join('-')}) → found, +${ptsFor(diag[0].length)}`);
  // a WRONG word: three touching tiles that spell nothing
  const valid = new Set(words.map(([w]) => w));
  let wrong = null;
  for (let a = 0; a < 16 && !wrong; a++) for (const b of [a + 1, a + 4, a + 5]) for (const c of [b + 1, b + 4, b + 3]) { const q = [a, b, c]; if (c < 16 && b < 16 && touches(a, b) && touches(b, c) && a !== c && !valid.has(spell(r0.grid, q))) { wrong = q; break; } }
  await swipe(wrong);
  await sleep(120);
  const wrongSeen = await p.evaluate(() => { const w = document.querySelector('.gl-lcd-w'); return { text: w.dataset.word, bad: w.dataset.kind === 'bad' }; });   // (THE PAD MACHINE: the LCD is a canvas — its word + kind ride on it)
  r1 = await R();
  ok(wrongSeen.bad && !r1.found.includes(spell(r0.grid, wrong)), `a WRONG word (${spell(r0.grid, wrong)}): red, never found — "${wrongSeen.text}"`);
  await sleep(500);
  await p.screenshot({ path: join(SHOTS, 'gb-02-wrong-night.png') });
  // a REPEAT
  await swipe(diag[1]);
  await sleep(120);
  const again = await p.evaluate(() => ({ again: document.querySelector('.gl-lcd-w').dataset.kind === 'again', plus: document.querySelector('.gl-lcd-i').dataset.plus }));
  r1 = await R();
  ok(again.again && again.plus === 'FOUND' && r1.found.filter(w => w === diag[0]).length === 1, `a REPEAT: "${diag[0]} · FOUND", no point twice`);
  // more words (the hook: the same verdict + moment + chunk path)
  const more = words.filter(([w]) => w !== diag[0]).sort((a, b) => b[0].length - a[0].length).slice(0, 2).concat(words.filter(([w]) => w !== diag[0] && w.length <= 4).slice(0, 4));
  for (const [, path] of more) { await p.evaluate(pth => window.__glowRun.trace(pth), path); await sleep(700); }   // (a thumb's pace — quicker trips THE HOLD's SWIPE bar)
  await sleep(300);
  // MID-SWIPE (held, not lifted) for the shot — both looks
  const mid = words.find(([w]) => w.length >= 5 && !more.some(m => m[0] === w) && w !== diag[0]) || words[words.length - 1];
  await swipe(mid[1].slice(0, Math.min(4, mid[1].length)), { hold: true });
  await sleep(200);
  await p.screenshot({ path: join(SHOTS, 'gb-03-midswipe-night.png') });
  await p.evaluate(() => { document.body.dataset.look = 'day'; }); await sleep(300);
  await p.screenshot({ path: join(SHOTS, 'gb-03-midswipe-day.png') });
  await p.evaluate(() => { document.body.dataset.look = 'night'; });
  await p.mouse.up();
  await sleep(600);
  const r2 = await R();
  await p.waitForFunction(() => window.__glowRun.R().pending === 0, { timeout: 10000 }).catch(() => {});
  const chunks = (await val(`${r2.path}/c`)) || {};
  const upWords = Object.values(chunks).flatMap(c => String(c.s).split(',').map(x => x.split('.')[0]));
  ok(r2.found.length >= 5 && r2.found.every(w => upWords.includes(w)), `every found word is up on the proof node at once (${r2.found.length} words, ${Object.keys(chunks).length} chunks)`);

  // ---- A REFRESH mid-run → the ticket RESUME → back in at once
  const go0 = r2.go;
  await p.reload();
  await p.waitForFunction(() => !document.getElementById('boot') && !!window.__arcade, { timeout: 40000 });
  await screen();
  await fresh();
  await p.waitForFunction(() => /RESUME/.test(((document.querySelector('.dy-ticket[data-id="glow"] .dy-play') || {}).innerText || '')), { timeout: 30000 }).catch(() => {});
  const t1 = await gwTicket();
  ok(t1 && t1.st === 'progress' && /RESUME/.test(t1.act), `after a refresh mid-run: the ticket IN PROGRESS + RESUME (${t1 && t1.text})`);
  await p.evaluate(() => document.querySelector('.dy-ticket[data-id="glow"] .dy-play').click());
  await p.waitForFunction(() => window.__glowRun && window.__glowRun.R && window.__glowRun.R() && (window.__glowRun.state() === 'live' || window.__glowRun.state() === 'done'), { timeout: 30000 });
  const r3 = await R();
  const noCard = await p.evaluate(() => !document.querySelector('.gl-rules'));
  ok(noCard && r3.go === go0 && r2.found.every(w => r3.found.includes(w)), `RESUME: back in at once (no card), the SAME clock (GO ${r3.go === go0 ? 'kept' : 'moved'}), the ${r3.found.length} words read back from the server`);
  if ((await runState()) === 'live') { const extra = words.find(([w]) => !r3.found.includes(w)); if (extra) await p.evaluate(pth => window.__glowRun.trace(pth), extra[1]); await sleep(500); }

  // ---- FINISH → THE END CARD = the SERVER's verdict
  if ((await runState()) === 'live') await p.evaluate(() => window.__glowRun.finish());
  await p.waitForFunction(() => { const c = document.querySelector('.dy-run .gl-end'); return c && c.dataset.points != null && !!c.querySelector('.dy-stamp'); }, { timeout: 30000 });
  await sleep(800);
  const end = await p.evaluate(() => { const c = document.querySelector('.dy-run .gl-end'); return { p: Number(c.dataset.points), n: Number(c.dataset.words), text: `${c.querySelector('.gl-end-big').getAttribute('aria-label')} ${c.innerText.replace(/\s+/g, ' ')}`, list: [...c.querySelectorAll('.gl-end-w')].map(x => x.innerText.replace(/\s+/g, ' ')), share: !!c.querySelector('.gl-share') }; });
  const rs = await val(`dly/glow/${day}/r/${pid}`), P = glowParts(rs);
  const phone = (await R()).found;
  ok(end.p === P.p && end.n === P.n && end.n === phone.length && new RegExp(`${P.p} POINTS?`).test(end.text) && /GLOW WORDS · ONE RUN/.test(end.text), `THE END CARD = the SERVER's verdict: ${P.p} points · ${P.n} words (the phone had ${phone.length}) — "${end.text.slice(0, 90)}"`);
  ok(end.list.length >= P.n && phone.every(w => end.list.some(x => x.startsWith(w + ' '))), `your words as the server judged them, in the card (${end.list.slice(0, 4).join(' | ')} …)`);
  { const E = await endsOf(p, '.dy-run .gl-end'); ok(endsOk(E), `THE END: SHARE, then BACK TO THE DAILIES, the same place + size (${JSON.stringify(E && [E.s && E.s.t, E.k && E.k.t])})`); }
  const fit = await p.evaluate(() => { const c = document.querySelector('.dy-run .gl-end'), l = c.querySelector('.gl-end-list'), f = c.querySelector('.dy-jw-foot').getBoundingClientRect(); return { foot: f.bottom, vh: innerHeight, listScroll: getComputedStyle(l).overflowY }; });
  ok(fit.foot <= fit.vh && fit.listScroll === 'auto', `the card fits the screen (foot at ${Math.round(fit.foot)} of ${fit.vh}); the word list scrolls inside the card only`);
  await p.screenshot({ path: join(SHOTS, 'gb-04-end-night.png') });
  await p.evaluate(() => { document.body.dataset.look = 'day'; }); await sleep(400);
  await p.screenshot({ path: join(SHOTS, 'gb-04-end-day.png') });
  await p.evaluate(() => { document.body.dataset.look = 'night'; });

  // ================================================================ 3. SHARE TODAY's inputs + the own card · BACK → ADMITTED · TAP THE TICKET
  const sh = await p.evaluate(async () => { const C = await import('/js/daily/contract.js'); const s = await C.dailyShare(); const I = s && s.share && s.share.glow; if (!I) return null; const M = await import('/js/games/glow/daily-share.js'); const cv = M.renderShare({ inputs: I, look: 'night' }); return { keys: Object.keys(I).sort().join(','), p: I.p, n: I.n, line: M.shareLine(I), w: cv.width, h: cv.height }; });
  ok(sh && sh.p === P.p && sh.n === P.n && sh.keys === 'day,lc,lg,n,nb,p' && sh.w === 1080 && sh.h === 1350 && sh.line === `GLOW WORDS · ${P.p} POINT${P.p === 1 ? '' : 'S'} · ${P.n} WORD${P.n === 1 ? '' : 'S'} · neonspeakeasy.com`, `SHARE TODAY: the server's spoiler-free inputs (${sh && sh.keys}) → the own card 1080 × 1350 · "${sh && sh.line}"`);
  await p.evaluate(() => [...document.querySelectorAll('.gl-end .btn')].find(b => /BACK TO THE DAILIES/.test(b.textContent)).click());
  await p.waitForFunction(() => !!document.querySelector('.dy-ticket[data-id="glow"].is-done .dy-stamp'), { timeout: 20000 });
  const t2 = await gwTicket();
  ok(t2.st === 'done' && t2.stamp && new RegExp(`${P.p} POINTS?`).test(t2.text), `the ticket: ADMITTED — ${t2.text}`);
  await sleep(700);
  await p.screenshot({ path: join(SHOTS, 'gb-05-ticket-done-night.png') });
  const at = await p.evaluate(() => { const r = document.querySelector('.dy-ticket[data-id="glow"]').getBoundingClientRect(); return { x: r.left + r.width * 0.45, y: r.top + r.height / 2 }; });
  await p.touchscreen.tap(at.x, at.y);
  const st = await p.waitForFunction(() => { const b = document.querySelector('.dy-end-body[data-game="glow"]'), i = b && b.querySelector('img.dy-end-drop'); return b && (b.dataset.state === 'error' ? 'error' : b.dataset.state === 'end' && i && i.complete && i.naturalWidth ? 'end' : null); }, { timeout: 20000 }).then(h => h.jsonValue()).catch(() => 'timeout');
  const sheet = await p.evaluate(() => (document.querySelector('.dy-end-body') || {}).innerText || '');
  ok(st === 'end' && phone.some(w => sheet.includes(w)), `TAP THE FINISHED TICKET: its end sheet — the day's card + your words (${sheet.replace(/\s+/g, ' ').slice(0, 60)})`);
  await p.screenshot({ path: join(SHOTS, 'gb-06-end-sheet-night.png') });
  await p.keyboard.press('Escape');

  // ================================================================ 4. THE 60 FPS CHECK — a run's frames under 4× CPU while swiping (the preview's run, nothing counts)
  {
    await p.goto('about:blank');   // (Chrome's trace is browser-wide: the dailies screen's own ticking clock would count as this run's Layout)
    const q = await noticeSeen(await ctx.newPage());
    await q.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await q.goto(`${BASE}/tests/integration/glow-preview.html?view=run&found=6`);
    await q.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 30000 });
    const cdp = await q.target().createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const fb2 = await q.evaluate(() => { const r = document.querySelector('.gl-board').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; });
    const c2 = i => [fb2.x + ((i % 4) + 0.5) * fb2.w / 4, fb2.y + (Math.floor(i / 4) + 0.5) * fb2.w / 4];
    await q.evaluate(() => { window.__ft = []; let last = performance.now(); const f = t => { window.__ft.push(t - last); last = t; if (window.__ft.length < 2000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await q.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.invalidationTracking'] });   // (THE PAD MACHINE: + Layout 0, image decodes 0)
    const t00 = Date.now();
    const paths = [[0, 1, 2, 3], [4, 5, 6, 7, 11], [12, 9, 6, 3], [15, 10, 5, 0], [8, 9, 13, 14, 10], [1, 5, 9, 13], [2, 6, 10, 14, 15, 11, 7]];
    while (Date.now() - t00 < 7000) for (const path of paths) {
      const [x, y] = c2(path[0]); await q.mouse.move(x, y); await q.mouse.down();
      for (let k = 1; k < path.length; k++) { const [a, b] = c2(path[k - 1]), [c, d] = c2(path[k]); for (let s = 1; s <= 5; s++) await q.mouse.move(a + (c - a) * s / 5, b + (d - b) * s / 5); }
      await q.mouse.up();
    }
    const tr = JSON.parse(new TextDecoder().decode(await q.tracing.stop())), ev = tr.traceEvents || tr;
    const layouts = ev.filter(e => e.name === 'Layout').length, decodes = ev.filter(e => /^(Decode Image|ImageDecodeTask|Decode LazyPixelRef)$/.test(e.name)).length;
    const ft = (await q.evaluate(() => window.__ft)).slice(10).sort((a, b) => a - b);
    const long = ft.filter(x => x > 20).length, p95 = ft[Math.floor(ft.length * 0.95)], p50 = ft[Math.floor(ft.length / 2)];
    const line = `THE 60 FPS CHECK (390 × 844 @3, 4× CPU, swiping 7 s): ${ft.length} frames · p50 ${p50.toFixed(1)} ms · p95 ${p95.toFixed(1)} ms · ${long} over 20 ms (${(100 * long / ft.length).toFixed(1)} %) · Layout ${layouts} · image decodes ${decodes}`;
    if (layouts) for (const e of ev.filter(x => x.name === 'LayoutInvalidationTracking').slice(0, 6)) console.log('     (a layout: invalidated by', JSON.stringify(e.args.data && [e.args.data.reason, e.args.data.nodeName]), ')');
    writeFileSync(join(SHOTS, 'fps.txt'), line + '\n');
    ok(p95 <= 20 && long / ft.length <= 0.05 && layouts === 0 && decodes === 0, line);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await q.close();
  }
} catch (e) { console.log('FAIL (threw)', e && e.stack || e); bad++; }
finally {
  ok(!errors.length, `no page errors (${errors.slice(0, 3).join(' | ')})`);
  await browser.close();
  await deleteApp(fb().app).catch(() => {});
}
console.log(bad ? `\n${bad} OF ${n} FAILED` : `\nALL GREEN — ${n} checks`);
process.exit(bad ? 1 : 0);
