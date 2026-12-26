// BORDERLINE DAILY A — THE DAILY, end to end on the emulators (the REAL dailies screen, the REAL /api, a phone of 390 x 844; docs/borderline.md "THE DAILY"):
//   whole    from the ticket: START → 20 points answered by real taps, some wrong, one left to run out → the end card = the server's record → BACK → the ticket is done → a second START is refused
//   back     a refresh in the middle of a question (its clock went on) · of a reveal (the next step, the marks) · of the five states · of a state's capital
//   tunnel   no signal for 6 s at an answer: a calm wait, the answer kept, counted once · START with no signal
//   second   another device in the middle: it goes on where the run is; the first one catches up at its next answer
//   away     a question handed out and left alone starts its own clock: a miss, and the run goes on there
//   turn     a run over 4 am: it goes on, and counts for the day it began
//   froze    a phone that stands still for 0.9 s on the way to a state: its question has its own piece of the map alone (the fade began late and ran into it)
//   short    a page of 812 on a screen of 874: every button inside what the phone shows
//   slow     slow 3G + a server that takes 1.5 s: the picture never stands still
// The server:  DAILY_TEST=1 DAILY_TEST_OFF=borderline DAILY_TEST_PAIR=off node scripts/serve.mjs <port> --emu      (BORDERLINE's row is off: the emulators' own opener)
//   node tests/integration/e2e-borderline-daily.mjs "<chromium>" --base http://localhost:<port> [--shots <dir>] [--only whole,back,…]
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { dailyTestMode, DAILY_MODE_FIX } from './kit/daily-mode.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { streakDay, dayNum, dayOf, dayStartAt } from '../../js/core/streak.js';
import { capitalOrder } from '../../api/_lib/borderline-deck.js';
import { sumOf, told, viewOf } from '../../api/_lib/borderline-run.js';
import { dailyPoints } from '../../js/core/daily-points.js';

const A = process.argv.slice(2), arg = k => { const i = A.indexOf(k); return i < 0 ? null : A[i + 1]; }, BASE = arg('--base') || 'http://localhost:5173', SHOTS = arg('--shots'), ONLY = (arg('--only') || '').split(',').filter(Boolean), want = k => !ONLY.length || ONLY.includes(k);
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)), DAY = streakDay(Date.now()); let n = 0, bad = 0;
const ok = (c, what) => { n++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-borderline-daily', 58, () => n, { part: ONLY.length > 0 });
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'], protocolTimeout: 180000 }), errors = [];

async function phone(name, { w = 390, h = 844 } = {}) {
  const ctx = await browser.createBrowserContext(), p = await noticeSeen(await ctx.newPage()), said = [], slot = `d${(Date.now() % 1679616).toString(36)}${name}`.slice(0, 8);
  p.on('pageerror', e => errors.push(`${name} pageerror: ${e.message}`)); p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|WebGL|GPU stall|status of 4/i.test(m.text())) errors.push(`${name}: ${m.text()}`); });
  p.on('response', async r => { if (r.url().endsWith('/api/daily') && r.request().method() === 'POST') try { const q = JSON.parse(r.request().postData() || '{}'); if (q.game === 'borderline') said.push({ q, a: await r.json(), s: r.status() }); } catch { /* gone */ } });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}`, 'e2e-borderline-daily'));
  await p.evaluate((s, nm) => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: nm, color: 'cyan', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, slot, `BL${name.toUpperCase()}`); await p.reload();
  const t = { p, ctx, said, slot, w, h, cdp: await p.createCDPSession(), close: () => ctx.close() }; await signed(t); if (!(await dailyTestMode(p))) { console.log(`FATAL ${DAILY_MODE_FIX}`); process.exit(2); }
  t.pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot); t.uid = await p.evaluate(() => import('/js/store.js').then(m => m.state.uid)); await ref(`ppriv/${t.pid}/at`).set(Date.now() - 30 * 86_400_000); return t;
}
const signed = t => t.p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 40000 }, t.slot);
/** THE END COUNTS UP: every frame of it from its first one on → what was seen until 400 ms after the number stands */
const counted = t => t.p.evaluate(() => new Promise(done => { const q = s => document.querySelector(`.bl-daily .bl-end ${s}`), got = [], t0 = performance.now(); let end = 0; const f = () => { const now = performance.now(), el = document.querySelector('.bl-daily .bl-end'), on = document.querySelector('.bl-daily .bl-hud').dataset.mode === 'end'; if (on) { const c = el.classList.contains('is-counting'); got.push({ t: now, c, sum: Number(q('.bl-sum').textContent), boxes: document.querySelectorAll('.bl-daily .bl-box.is-right').length, line: Number(getComputedStyle(q('.bl-pts')).opacity), top: q('.bl-pts').offsetTop + q('.bl-end-line').offsetTop, keys: q('.bl-keys').offsetTop, armed: !!q('.bl-keys[data-armed]'), light: !!q('.bl-end-light') && getComputedStyle(q('.bl-end-light')).display !== 'none' }); if (!c && got.some(x => x.c)) end ||= now; } if ((end && now - end > 400) || now - t0 > 60000) done(got); else requestAnimationFrame(f); }; f(); }));
const until = (t, js, ms = 30000) => t.p.waitForFunction(js, { timeout: ms, polling: 100 }).catch(e => { throw new Error(`${js.slice(0, 120)}: ${e.message}`); });
const ST = '(window.__borderlineDaily && window.__borderlineDaily.stage)', st = t => t.p.evaluate(`(s => { if (!s || !s.run()) return null; const r = s.run(); return { phase: r.phase, i: r.i, q: r.q, j: r.j, leg: r.leg, pick: r.pick, ok: r.ok, late: r.late, marks: r.marks, smarks: r.smarks, left: s.state().left, waits: s.waits(), put: r.find.put, mode: document.querySelector('.bl-hud').dataset.mode, small: document.querySelector('.bl-q-s').textContent, where: document.querySelector('.bl-where').classList.contains('is-on') ? document.querySelector('.bl-where').textContent : '' }; })(${ST})`);
const shot = async (t, name) => { if (SHOTS) await t.p.screenshot({ path: join(SHOTS, `${name}.png`) }); };
const TICKET = '.dy-ticket[data-id="borderline"]', screen = t => t.p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
async function open(t) { await screen(t); await until(t, `!!document.querySelector('${TICKET}')`); await t.p.evaluate(s => (document.querySelector(`${s} .dy-play`) || document.querySelector(s)).click(), TICKET); await until(t, `!!${ST} && !!document.querySelector('.bl-daily .bl-stage.is-ready')`, 40000); }
const at = (k, ph = null) => { const p = ph || (k === 10 ? 'find' : 'q'); return `(s => { const r = s && s.run(); if (!r || r.phase !== '${p}') return false; const k = !r.leg ? r.i * 2 + r.q : ['fly', 'fask', 'find', 'fheld', 'show', 'gold'].includes(r.phase) ? 10 : 11 + r.j; return k === ${k}; })(${ST})`; };
const center = (t, sel, i = 0) => t.p.evaluate((s, k) => { const r = document.querySelectorAll(s)[k].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel, i), tap = async (t, sel, i) => t.p.touchscreen.tap(...(await center(t, sel, i)));
const start = async t => { await tap(t, '.bl-open .bl-start'); };
const setOf = () => val(`dly/borderline/${DAY}/b`), recOf = t => val(`dly/borderline/${DAY}/p/${t.pid}`);
/** what is right at step k */
const rightOf = (set, k) => (k < 10 ? set.w[k >> 1].asks[k & 1].right : set.s[capitalOrder(set.s)[k - 11]].ask.right);
/** the five states, put on the map by the page's own tap (which state a tap means: the lab's checks) */
async function places(t, set, wrong = 0) { const keys = set.s.map(s => s.key); if (wrong) [keys[0], keys[1]] = [keys[1], keys[0]]; for (let i = 0; i < 5; i++) await t.p.evaluate(`(s => { s.name(${i}); s.put('${keys[i]}'); })(${ST})`); }
/** one step, by hand · how: 'right' | 'wrong' | 'none' (its time runs out) */
async function play(t, set, k, how = 'right') {
  await until(t, at(k), 60000); await sleep(150);
  if (k === 10) { await places(t, set, how === 'wrong' ? 1 : 0); await tap(t, '.bl-lock'); return; }
  if (how === 'none') return; const r = rightOf(set, k); await tap(t, '.bl-choice', how === 'right' ? r : (r + 1) % 4);
}
/** to step k, the quick way: the reveals tapped on */
async function goTo(t, set, k, from = 0) { for (let i = from; i < k; i++) { await play(t, set, i); await quick(t, i + 1); } }
async function quick(t, next) { await until(t, `(s => ['tell', 'show', 'turn', 'gold', 'hop', 'spin', 'look', 'ask', 'q', 'end'].includes(s.run().phase))(${ST})`); for (let i = 0; i < 30; i++) { if (await t.p.evaluate(at(next))) return; await t.p.evaluate(`(s => s.skip())(${ST})`); await sleep(260); } }
const line = (t, on) => t.cdp.send('Network.emulateNetworkConditions', { offline: !on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
/** the page again · the time it took to load is taken off the server's stamps (a slow machine must not eat a question's clock); from the ticket on, the clock is the real one */
/** a state's capital is asked: which pieces of the map are there but its own (none) */
const alone = t => t.p.evaluate(`(s => { const r = s.run(), S = s.usaInfo().states[r.states[r.order[r.j]].key], own = S.ne ? 'ne' : S.sheet, on = Object.entries(s.show.usa.sees).filter(q => q[1] > 0).map(q => q[0]); return on.join() === own ? [] : ['the pieces ' + on + ', not ' + own]; })(${ST})`);
const reload = async t => { const t0 = Date.now(); await t.p.reload(); await signed(t); await screen(t); await until(t, `!!document.querySelector('${TICKET}')`); const base = `dly/borderline/${DAY}/p/${t.pid}`, r = await val(base), d = Date.now() - t0; if (r && !r.e) await ref(base).update({ h: r.h + d, ...(r.o ? { o: r.o + d } : {}) }); await open(t); };
/** the page's clock against the server's stamp of the question: how far apart they are (ms) */
const apart = async (t, full) => { const r = await recOf(t), [left, now] = await t.p.evaluate(`[${ST}.state().left, Date.now()]`); return Math.abs(full - (now - r.o) - left); };
const marksOf = s => [...s.marks.flat(), ...s.smarks.map(m => m[0]), ...s.smarks.map(m => m[1])];

const SECTIONS = {
  async whole() {
    const t = await phone('a'); await screen(t); await until(t, `!!document.querySelector('${TICKET}')`); await sleep(600); await shot(t, 'whole-0-ticket');
    { const v0 = t.p.viewport(), look0 = await t.p.evaluate(() => document.body.dataset.look || ''), says = [];      // (FIX 2: the ticket says what the game is, on one line at every width, day + night)
      for (const [w, h] of [[375, 667], [402, 700]]) for (const look of ['night', 'day']) { await t.p.setViewport({ ...v0, width: w, height: h }); await t.p.evaluate(l => { document.body.dataset.look = l; }, look); await sleep(400); says.push(await t.p.evaluate(q => { const e = document.querySelector(`${q} .dy-hook`); e.scrollIntoView({ block: 'center' }); const g = document.createRange(); g.selectNodeContents(e); return { t: e.textContent, lines: new Set([...g.getClientRects()].map(r => Math.round(r.top))).size, cut: e.scrollWidth > e.clientWidth + 1 }; }, TICKET)); await sleep(200); await shot(t, `ticket-${w}-${look}`); }
      await t.p.setViewport(v0); await t.p.evaluate(l => { if (l) document.body.dataset.look = l; else delete document.body.dataset.look; }, look0); await sleep(300); ok(says.every(x => x.t === 'Countries, states, capitals.' && x.lines === 1 && !x.cut), `the ticket: "${says[0].t}", one line at 375 + 402, day + night ${JSON.stringify(says.map(x => x.lines))}`); }
    await open(t); await until(t, `${ST}.globe().info().calls > 0`).catch(() => {}); const o = await st(t); ok(o.phase === 'open' && o.mode === 'open', 'the opener: the title, the globe, START; nothing is asked yet'); ok(!t.said.length, 'nothing has started on the server before START'); await shot(t, 'whole-1-opener');
    await start(t); await until(t, at(0, 'spin')); const set = await setOf(), S0 = t.said.find(x => x.q.action === 'start'); ok(S0 && S0.a.run.next.k === 0 && S0.a.run.told.length === 0 && Object.keys(S0.a.run.next).sort().join() === 'c,h,k,key', 'START gives the first country alone: its map and four names');
    const how = k => (k === 1 || k === 10 || k === 12 ? 'wrong' : k === 4 ? 'none' : 'right');
    const left = [], seen = []; for (let k = 0; k < 16; k++) {
      await until(t, at(k), 60000); const on = await t.p.evaluate(`(s => ['burst', 'race', 'limeK', 'crest', 'flash'].filter(c => s.channels[c].v !== 0 || s.channels[c].b !== 0))(${ST})`); if (k > 10) on.push(...await alone(t)); if (k !== 10) seen.push(k); if (on.length) left.push(`question ${k + 1}: ${on.join(' ')}`);
      await play(t, set, k, how(k)); await until(t, `(s => ['tell', 'show'].includes(s.run().phase))(${ST})`, 20000); await sleep(700); const s = await st(t);
      if (k === 0) ok(s.ok && s.marks[0][0] === true, 'right: told as right'); if (k < 2) ok((s.small === 'Tap to go on') === (k === 0), `${k ? 'the second reveal says nothing of it' : 'the first reveal says how to go on'}: "${s.small}"`); if (k === 1) { ok(!s.ok && s.marks[0][1] === false && !s.late, 'a wrong capital: told as missed, with what was right'); await shot(t, 'whole-2-miss'); } if (k === 4) ok(s.late && s.marks[2][0] === false, 'a question nobody answered: a miss');
      if (k === 10) { await until(t, `${ST}.run().phase === 'gold'`, 30000); const g = await st(t); ok(g.smarks.map(m => m[0]).join() === 'false,false,true,true,true', `the five states, judged one by one (${g.smarks.map(m => m[0]).join()})`); }
    }
    const C = await counted(t), first = C.find(x => x.c), last = C.findLast(x => x.c), stands = C.find(x => !x.c && x.t > (last || {}).t), full = C.find(x => x.t > (last || {}).t && x.line > 0.99), took = first && stands ? stands.t - first.t : 0; ok(first && first.sum <= 1 && C.filter(x => x.c).every(x => x.sum === x.boxes) && C.every((x, i) => !i || x.sum >= C[i - 1].sum) && stands.sum === 15 && took > 1200 && took < 2600, `the end counts up with its boxes: from ${first && first.sum} to ${stands && stands.sum} in ${Math.round(took)} ms`);
    ok(C.filter(x => x.c).every(x => x.line === 0) && full && full.t - stands.t < 340 && new Set(C.map(x => `${x.top} ${x.keys}`)).size === 1 && !C.some(x => x.light), `the points are not said before the number stands, then within ${full && Math.round(full.t - stands.t)} ms; nothing shifts ${JSON.stringify([...new Set(C.map(x => `${x.top} ${x.keys}`))])}`);
    ok(seen.length === 15 && !left.length, `no question holds anything of the reveal before it ${left.join(' · ')}`);
    await until(t, `${ST}.run().phase === 'end'`, 30000); const rec = await until(t, 'window.__borderlineDaily.finish() && window.__borderlineDaily.finish().score != null', 15000).then(() => recOf(t)), sum = sumOf(rec, set), fin = await t.p.evaluate(() => window.__borderlineDaily.finish());
    ok(sum.right === 15 && fin.score === 15, `the score is the server's: ${fin.score} right of 20`); const card = await t.p.evaluate(() => ({ sum: document.querySelector('.bl-sum').textContent, pts: document.querySelector('.bl-pts').textContent, btn: [...document.querySelectorAll('.bl-end .bl-keys button')].map(b => b.textContent).join() })); ok(card.sum === '15' && card.pts.startsWith(`${dailyPoints('borderline', 15, DAY)} points · Back `) && card.btn === 'SHARE,BACK TO THE DAILIES', `the end screen says the same: ${card.sum}, ${card.pts}`);
    ok(await val(`dly/borderline/${DAY}/r/${t.pid}`) === 15 && dailyPoints('borderline', 15, DAY) === 79, 'on the day\'s list: 15 right = 79 points'); await sleep(500); await shot(t, 'whole-3-end');
    const early = t.said.filter(x => x.a && x.a.next).every(x => { const raw = JSON.stringify(x.a), k = x.a.next.k; return set.w.every((s, i) => i * 2 <= k || !raw.includes(`"${s.key}"`)); }); ok(early, 'no reply of the whole run holds a later country');
    await until(t, "!!document.querySelector('.bl-end .bl-keys[data-armed]')", 8000); await tap(t, '.bl-end .dy-endback'); await until(t, `!document.querySelector('.bl-daily') && !!document.querySelector('${TICKET}.is-done')`); ok(true, 'BACK TO THE DAILIES: the ticket is done'); await sleep(900); await shot(t, 'whole-4-done');
    const again = await t.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'start', game: 'borderline' }))); ok(again.done === 15 && again.run.done && !again.run.next, 'a second START: the day is played, nothing is handed out'); const no = await t.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'answer', game: 'borderline', k: 1, i: 0 })).then(r => r, e => ({ e: e.code }))); ok(no.e || (no.again && no.right === 15), 'an answer after the end changes nothing'); ok((await recOf(t)).a.length === 16, 'the record stands');
    await t.close();
  },
  async back() {
    const t = await phone('b'); await open(t); await start(t); await until(t, at(0)); const set = await setOf();
    await sleep(1500); await reload(t); await until(t, at(0), 20000); let s = await st(t); const off = await apart(t, 10000); ok(s.left < 8600 && s.left > 0 && off < 800, `a refresh in a question: the same question, its clock went on (${(s.left / 1000).toFixed(1)} s left, ${Math.round(off)} ms from the server's)`); await shot(t, 'back-1-question');
    await play(t, set, 0); await until(t, `${ST}.run().phase === 'tell'`); await sleep(300); await reload(t); await until(t, at(1), 20000); s = await st(t); ok(s.marks[0][0] === true && s.i === 0 && s.q === 1, 'a refresh in a reveal: the next question, the mark is there'); ok((await t.p.evaluate(() => [...document.querySelectorAll('.bl-q-b')].map(e => e.textContent).join())).toUpperCase().includes(set.w[0].name.toUpperCase()), 'the capital question names its country'); await sleep(300); await shot(t, 'back-2-capital');
    await goTo(t, set, 4, 1); await until(t, at(4)); await reload(t); await until(t, at(4), 20000); s = await st(t); ok(marksOf(s).filter(v => v === true).length === 4, 'in the third country: every earlier mark'); await shot(t, 'back-3-country'); ok(await t.p.evaluate(() => getComputedStyle(document.querySelector('.bl-open .bl-start')).pointerEvents) === 'none', '… START, still fading over the answers, takes no tap');
    await goTo(t, set, 10, 4); await until(t, at(10), 30000); await t.p.evaluate(`${ST}.put('${set.s[0].key}')`); const box = () => t.p.evaluate(`${ST}.box()`), touch = async () => { const f = await t.p.evaluate(`${ST}.usa().L.frame`), o = await t.p.evaluate("(e => { const r = e.getBoundingClientRect(); return [r.left, r.top]; })(document.querySelector('.bl-daily .bl-stage'))"); await t.p.touchscreen.tap(o[0] + f.x + f.w * 0.4, o[1] + f.y + f.h * 0.4); await until(t, `${ST}.box().ready`, 5000); };
    await touch(); await sleep(900); await shot(t, 'back-4-box-open'); ok((await box()).ready && await t.p.evaluate(() => getComputedStyle(document.querySelector('.bl-shut')).visibility === 'visible'), 'a tap on the Northeast fills the map with it; the X is there'); await reload(t); await until(t, at(10), 20000); s = await st(t); ok(!(await box()).on && (await box()).open === 0, 'a refresh while the box is open: the whole map again, the box shut'); const far = await apart(t, 45000); ok(s.left < 44000 && far < 800, `a refresh in the five states: the map again, the clock went on (${(s.left / 1000).toFixed(1)} s left, ${Math.round(far)} ms from the server's)`); await sleep(500); await shot(t, 'back-4-states'); await touch(); await tap(t, '.bl-shut'); await until(t, `!${ST}.box().on && ${ST}.box().open === 0`, 5000); ok(true, '… and it opens + shuts again');
    await play(t, set, 10); await until(t, `${ST}.run().phase === 'show'`, 20000); await sleep(500); await reload(t); await until(t, at(11), 25000); s = await st(t); ok(s.smarks.every(m => m[0] === true), 'a refresh in the states\' reveal: the first capital, five marks'); await sleep(300); ok(!(await alone(t)).length, `… only the piece of the map its state stands on ${await alone(t)}`); await shot(t, 'back-5-state-capital');
    await play(t, set, 11); await quick(t, 12); await until(t, at(12)); await reload(t); await until(t, at(12), 20000); await sleep(300); ok(!(await alone(t)).length, `a refresh in a state's capital: its piece alone ${await alone(t)}`); await shot(t, 'back-6-state-capital-2'); await t.p.evaluate(() => { const f = () => { const e = document.querySelector('.bl-daily .bl-end.is-counting .bl-sum'); if (e && Number(e.textContent) >= 8) { window.__half = Number(e.textContent); window.__borderlineDaily.stage.hold(true); } else requestAnimationFrame(f); }; f(); }); await goTo(t, set, 16, 12); await until(t, `${ST}.run().phase === 'end'`, 20000);
    // (a picture of it half-way: the page is held for a moment; then the first tap shows all)
    await until(t, 'window.__half > 0', 10000); await shot(t, 'back-7-counting'); const half = await t.p.evaluate(() => Number(document.querySelector('.bl-daily .bl-sum').textContent)); await tap(t, '.bl-daily .bl-score'); await sleep(260); const all = await t.p.evaluate(() => ({ sum: document.querySelector('.bl-daily .bl-sum').textContent, line: getComputedStyle(document.querySelector('.bl-daily .bl-pts')).opacity })); await t.p.evaluate(() => window.__borderlineDaily.stage.hold(false)); ok(half < 20 && all.sum === '20' && all.line === '1', `a tap shows all at once: ${half}, then ${all.sum} and the points`); await sleep(400); await shot(t, 'back-8-stands');
    ok(sumOf(await recOf(t), set).right === 20, 'the whole run after six ways back: 20 right');
    await until(t, 'window.__borderlineDaily.finish() && window.__borderlineDaily.finish().score != null'); await t.close();
  },
  async tunnel() {
    const t = await phone('c'); await open(t); await line(t, false); await start(t); await sleep(4200); let s = await st(t); ok(/signal/i.test(s.where), `START with no signal: "${s.where}"`); await shot(t, 'tunnel-1-start'); await line(t, true); await until(t, at(0), 30000); const set = await setOf();
    await line(t, false); await tap(t, '.bl-choice', rightOf(set, 0)); await sleep(1000); s = await st(t); ok(s.phase === 'held' && s.waits > 250 && await t.p.evaluate(() => document.querySelector('.bl-panel').classList.contains('is-wait')), 'an answer with no signal: it waits, what was tapped breathes'); const n0 = await t.p.evaluate(() => new Promise(r => { let k = 0; const t0 = performance.now(), f = () => { k++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(k); }; requestAnimationFrame(f); })); ok(n0 > 25, `the picture goes on while it waits (${n0} frames in a second)`);
    await sleep(1800); s = await st(t); ok(s.small === 'No signal. Still sending it.', `then it says so: "${s.small}"`); await shot(t, 'tunnel-2-answer'); await sleep(2200); await line(t, true); await until(t, `${ST}.run().phase === 'tell'`, 12000); s = await st(t); ok(s.ok, 'after 6 s without a line: the answer counts'); const rec = await recOf(t); ok(rec.a.length === 1 && rec.k === 1, 'once');
    await until(t, at(1), 20000); await tap(t, '.bl-choice', rightOf(set, 1)); await until(t, `${ST}.run().phase === 'tell'`, 12000); ok((await recOf(t)).a.length === 2, 'and the run goes on'); await t.close();
  },
  async second() {
    const a = await phone('e'), b = await phone('f'); await open(a); await start(a); await until(a, at(0)); const set = await setOf(); await play(a, set, 0); await until(a, at(1), 20000);
    await ref(`uids/${b.uid}`).set(a.pid); await b.p.evaluate((s, pid) => { const k = `na:${s}:me`, m = JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify({ ...m, pid })); }, b.slot, a.pid); b.pid = a.pid; await b.p.reload(); await signed(b); await open(b); await until(b, `${ST}.run().phase !== 'open' || document.querySelector('.bl-hud').dataset.mode === 'open'`); if ((await st(b)).phase === 'open') await start(b).catch(() => {});
    await until(b, at(1), 20000); let s = await st(b); ok(s.marks[0][0] === true, 'the second device goes on at the same question, with the marks'); await play(b, set, 1); await until(b, at(2), 25000); await play(b, set, 2); await until(b, `${ST}.run().phase === 'tell'`, 12000);
    await until(a, `(s => s && (s.run().i > 0 || s.run().phase === 'open' || s.run().marks[0][1] != null))(${ST})`, 25000); await until(a, at(3), 40000); s = await st(a); ok(s.marks[0][1] === true && s.marks[1][0] === true, 'the first one catches up: the same place, the other device\'s answers counted'); await a.close(); await b.close();
  },
  async away() {
    const t = await phone('g'); await open(t); await start(t); await until(t, at(0)); const set = await setOf(); await play(t, set, 0); await until(t, `${ST}.run().phase === 'tell'`); await t.p.goto('about:blank'); const base = `dly/borderline/${DAY}/p/${t.pid}`, r = await val(base); await ref(`${base}/h`).set(r.h - 50_000);      // (fifty seconds with the app closed)
    await t.p.goto(guardUrl(`${BASE}/?emu&slot=${t.slot}`, 'e2e-borderline-daily')); await signed(t); await open(t); await until(t, at(2), 30000); const s = await st(t); ok(s.marks[0][0] === true && s.marks[0][1] === false, 'a question that was handed out and never opened: a miss, shown as one; the run is at the next'); await sleep(400); await shot(t, 'away-missed'); await t.close();
  },
  async turn() {
    // (a run over 4 am: begun a minute before the day turned: what the server has of it is put on the day before, the page comes back to it)
    const t = await phone('t'); await open(t); await start(t); await until(t, at(0)); const set = await setOf(); await play(t, set, 0); await until(t, at(1), 20000); await play(t, set, 1); await until(t, `${ST}.run().phase === 'tell'`); const was = dayOf(dayNum(DAY) - 1); await t.p.evaluate((d, w) => { for (const k of Object.keys(localStorage)) if (localStorage[k].includes(d)) localStorage[k] = localStorage[k].split(d).join(w); }, DAY, was);      /* (what this phone keeps is the day before's: js/daily/run-day.js) */ await t.p.goto('about:blank'); const a = `dly/borderline/${DAY}`, b = `dly/borderline/${was}`, begun = dayStartAt(DAY) - 60_000;
    await ref('/').update({ [`${b}/b`]: set, [`${b}/s/${t.pid}`]: begun, [`${b}/p/${t.pid}`]: { ...(await val(`${a}/p/${t.pid}`)), h: Date.now(), st: begun }, [`${a}/s/${t.pid}`]: null, [`${a}/p/${t.pid}`]: null });
    await t.p.goto(guardUrl(`${BASE}/?emu&slot=${t.slot}`, 'e2e-borderline-daily')); await signed(t); await open(t); if ((await st(t)).phase === 'open') await start(t); await until(t, at(2), 30000); ok(marksOf(await st(t)).filter(v => v === true).length === 2, 'after 4 am: yesterday\'s run goes on where it was'); await goTo(t, set, 16, 2); await until(t, `${ST}.run().phase === 'end'`, 20000); await until(t, 'window.__borderlineDaily.finish() && window.__borderlineDaily.finish().score != null', 20000);
    ok(await val(`${b}/r/${t.pid}`) === 20 && await val(`${a}/r/${t.pid}`) == null, 'its score is on the day it began'); await sleep(400); await shot(t, 'turn-end'); await t.close();
  },
  async froze() {
    const t = await phone('z'); await screen(t); await until(t, `!!document.querySelector('${TICKET}')`); await open(t); await start(t); await until(t, at(0)); const set = await setOf(); await goTo(t, set, 14); await play(t, set, 14); await until(t, `(s => s.run().phase === 'tell' && !!s.run().told)(${ST})`, 20000);
    const seen = await t.p.evaluate(`(async s => { const { longOf } = await import('/js/games/borderline/stop.js'), f = () => new Promise(r => requestAnimationFrame(r)), r = s.run(), left = () => longOf(r) - (r.last - r.at);
      while (r.phase === 'tell' && left() > 40) await f(); const end = performance.now() + 930; while (performance.now() < end); while (r.phase !== 'q') await f(); return { ...s.show.usa.sees }; })(${ST})`), left = await alone(t);
    ok(!left.length, `a phone that stood still on the way: its question has its own piece of the map alone ${JSON.stringify(seen)} ${left}`);
  },
  async short() {
    const t = await phone('s', { w: 402, h: 812 }); await t.cdp.send('Emulation.setDeviceMetricsOverride', { width: 402, height: 812, deviceScaleFactor: 2, mobile: true, screenWidth: 402, screenHeight: 874 }); await t.p.evaluate(() => { const s = document.createElement('style'); s.textContent = '.dy-overlay { height: 874px !important; bottom: auto !important; }'; document.head.append(s); });
    const inside = () => t.p.evaluate(() => [...document.querySelectorAll('.bl-start, .bl-choice, .bl-name, .bl-lock')].filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width && c.visibility !== 'hidden'; }).map(e => Math.round(e.getBoundingClientRect().bottom))), good = l => l.length > 0 && l.every(v => v <= 812);
    await open(t); let l = await inside(); ok(good(l), `812 of 874: START ends at ${Math.max(...l)}`); await shot(t, 'short-1-opener'); await start(t); await until(t, at(0)); await sleep(500); l = await inside(); ok(l.length === 4 && good(l), `the four answers end at ${Math.max(...l)}`); await shot(t, 'short-2-question');
    const set = await setOf(); await goTo(t, set, 10); await until(t, at(10), 30000); await sleep(500); l = await inside(); ok(l.length === 6 && good(l), `the five names + LOCK IN end at ${Math.max(...l)}`); await shot(t, 'short-3-states'); await goTo(t, set, 16, 10); await until(t, `${ST}.run().phase === 'end'`, 20000); await sleep(600); l = await inside(); ok(good(l), `the end's button ends at ${Math.max(...l)}`); await shot(t, 'short-4-end'); await t.close();
  },
  async slow() {
    const t = await phone('w'); await open(t); await until(t, `!!${ST}.usa()`, 40000); await t.p.setRequestInterception(true); t.p.on('request', async r => { if (/\/api\/daily$/.test(r.url())) await sleep(1500); r.continue().catch(() => {}); }); await t.cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 50_000 });
    await t.p.evaluate(() => { const g = window.__gaps = { last: performance.now(), at: [], n: 0 }; const f = ts => { const d = ts - g.last; if (d > 120) g.at.push([Math.round(d), window.__borderlineDaily ? window.__borderlineDaily.stage.run().phase : '-']); g.last = ts; g.n++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const waits = []; await start(t); let t0 = Date.now(); await until(t, at(0, 'spin'), 30000); waits.push(['START', Date.now() - t0]); await shot(t, 'slow-1'); const set = await setOf();
    for (let k = 0; k < 4; k++) { await until(t, at(k), 40000); const s = await st(t); if (k) ok(s.left > (k & 1 ? 6500 : 8500), `question ${k + 1} has its whole clock on a slow line (${(s.left / 1000).toFixed(1)} s)`); await tap(t, '.bl-choice', rightOf(set, k)); t0 = Date.now(); if (k === 1) { await sleep(1000); await shot(t, 'slow-2-waiting'); } await until(t, `${ST}.run().phase === 'tell'`, 20000); waits.push([`answer ${k + 1}`, Date.now() - t0]); }
    const g = await t.p.evaluate(() => window.__gaps); console.log('     the waits (ms):', waits.map(w => w.join(' ')).join(' · ')); ok(!g.at.some(([d]) => d > 250), `no picture stands still: ${g.n} frames, the longest gaps ${JSON.stringify(g.at.slice(0, 6))}`); const rec = await recOf(t); ok(rec.a.every((l, k) => Number(l.split(',')[1]) < 3500 && told(rec, set, k).ok), `the slow server is not on the player's time (${rec.a.map(l => l.split(',')[1]).join(', ')} ms)`); void viewOf; await t.close();
  },
};
try { for (const [k, f] of Object.entries(SECTIONS)) if (want(k)) { console.log(`== ${k}`); try { await f(); } catch (e) { ok(false, `${k}: ${e.message}`); for (const c of browser.browserContexts()) for (const p of await c.pages()) if (SHOTS) await p.screenshot({ path: join(SHOTS, `broke-${k}-${Math.random().toString(36).slice(2, 5)}.png`) }).catch(() => {}); } } ok(!errors.length, `no page error${errors.length ? `: ${errors.slice(0, 5).join(' | ')}` : ''}`); } finally { await browser.close(); await deleteApp(fb().app); }
console.log(bad ? `${bad} of ${n} FAILED` : `ALL ${n} OK`); process.exitCode = bad ? 1 : 0;
