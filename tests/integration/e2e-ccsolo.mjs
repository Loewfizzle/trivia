// COAST CLEAR ANY TIME, end to end on the LOCAL EMULATORS (NEVER THE LIVE SITE): docs/coastclear.md "ANY TIME".
//   levels   a plain player, as every phone here: PLAY (its place, its lighthouse, no NEW, no TEST) · the pop-up (its words, three equal buttons, no board), HOW TO PLAY → EASY → a clear by real taps → the end screen → PLAY AGAIN (no walk) → BACK TO LEVELS (the best in the small line)
//   expert   24 searchlights, 24 beacon lights, all of them set → a clear with one spotted · three quick wrong digs = TOO SHORT TO COUNT, nothing paid · ☰ → "This run ends here."
//   reload   NORMAL, a reload after 60 s: the same harbor, beacons + clock, one start only · a caught run that counts · a reload on the end screen
//   lost     no signal at the finish: the time at once, NO SIGNAL only after 6 s · BACK TO LEVELS · the signal back: paid ONCE, the best kept · the server refuses: NOT COUNTED
//   daily    THE DAILY MUST NOT MOVE: half a daily, one any-time run, back to the daily: its board, its beacons, its 18 lights, its own end (SHARE + NEXT HARBOR)
//   slow     a phone that comes up after the start's walk is over: the PLAY list never lies over the running game (this game and PRISM DROP)
//   Not one /api/daily call in a whole any-time run (every scene). The server: DAILY_TEST=1 DAILY_TEST_PAIR=off node scripts/serve.mjs <port> --emu
//   node tests/integration/e2e-ccsolo.mjs "<chromium>" [outDir] [--only=levels,expert,reload,lost,daily,slow] [--cpu=4]      (E2E_BASE · E2E_DB = other ports)
//   look     (--only=look, never part of the plain run) every screen at 375 × 667, 375 × 548, 390, 430 + 1440 × 900 by day + night, the longest lines: PNGs + nothing cut off, nothing overlapping
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { planned } from './kit/planned.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';
import { takeRunLock } from './kit/run-lock.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { boardOf, LEVELS } from '../../js/games/ccsolo/logic.js';
import { countsOf } from '../../js/games/coastclear/logic.js';
import { movesOf, caughtMoves } from '../fixtures/ccsolo-play.mjs';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', DB = process.env.E2E_DB || 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(DB)) throw new Error('the emulator only');
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= new URL(DB).host; process.env.GCLOUD_PROJECT ||= 'demo-arcade';   // (the daily scene makes the day's board)
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null, flag = k => (argv.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1] || '';
const PLAN = { levels: 29, expert: 13, reload: 12, lost: 13, daily: 7, slow: 4, look: 53 }, only = flag('only') ? flag('only').split(',') : Object.keys(PLAN).filter(k => k !== 'look'), CPU = Number(flag('cpu')) || 1,
  SLOW = argv.includes('--one') ? 5 : 1;   // (--one: the run is held to ONE processor core — one scene at a time, and a page may take five times as long to come up; no check changes)
if (OUT) mkdirSync(OUT, { recursive: true });
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json()), dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms)), fails = []; let n = 0;
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-ccsolo', only.reduce((s, k) => s + PLAN[k], 0), () => n);
await takeRunLock({ kind: 'suite', label: 'e2e-ccsolo' });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 170000, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', ...(process.env.CI ? ['--no-sandbox'] : [])] });
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && window.__arcade.state.ready && !!window.__arcade.state.uid';
const S = 'window.__arcade.state', C = 'window.__coastclear', HERE = `!!window.__arcade && ${S}.ready && !!${S}.code`;   // (HERE: a reload in the middle of a run: the room, never the city)

async function phone(name) {
  const ctx = await b.createBrowserContext(), p = await noticeSeen(await ctx.newPage()), errs = [], slot = `c${name.slice(0, 2).toLowerCase()}${Date.now() % 100000}`.slice(0, 8);
  p.on('pageerror', e => errs.push(String(e.message || e))); if (process.env.CC_DEBUG) p.on('console', m => console.log(`   [${m.type()}] ${m.text().slice(0, 240)}`));
  if (process.env.CC_DEBUG) p.on('response', async r => { if (/\/api\/report/.test(r.url())) console.log('   [api]', name, (r.request().postData() || '').slice(0, 90), '→', r.status(), (await r.text().catch(() => '')).slice(0, 260)); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((s, who) => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: who, color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); } catch { /* fine */ } }, slot, name);
  const line = { dead: null, calls: [], fake: null };   // (what the page asks the server for: lost, or answered by the test)
  await p.setRequestInterception(true);
  p.on('request', q => { const api = /\/api\/(\w+)/.exec(q.url()), body = q.postData() || ''; if (api) line.calls.push({ api: api[1], body });
    if (api && line.dead && line.dead.test(body)) return void q.abort('failed').catch(() => {});
    const f = api && line.fake && line.fake(body); if (f) return void q.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(f) }).catch(() => {});
    q.continue().catch(() => {}); });
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms * SLOW; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(40); } return false; };
  p.setDefaultNavigationTimeout(30000 * SLOW);
  const open = async (up = UP) => { await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2`, 'e2e-ccsolo'), { waitUntil: 'domcontentloaded' }); if (!await waitFor(up, 60000)) throw new Error('the page never came up'); };
  await open(); if (CPU > 1) await p.emulateCPUThrottling(CPU);
  const uid = await p.evaluate(`${S}.uid`); let pid = null; for (const end = Date.now() + 20000 * SLOW; !pid && Date.now() < end;) { pid = await dbGet(`uids/${uid}`); if (!pid) await sleep(250); } if (!pid) throw new Error('no profile on the server');
  const P = { p, uid, pid, slot, errs, line, waitFor, open, ev: js => p.evaluate(js), close: () => ctx.close(), shot: async f => { if (OUT) await p.screenshot({ path: join(OUT, `${f}.png`) }); } };
  /** a real finger on the middle of an element that is really on top there */
  P.tap = async (sel, ms = 5000) => { const end = Date.now() + ms; do { if (await P.tap1(sel)) return true; await sleep(60); } while (Date.now() < end); return false; };   // (once it can be touched: a sheet sliding up …)
  P.tap1 = async sel => { const r = await p.evaluate(async q => { const el = document.querySelector(q); if (!el) return null; const y0 = el.getBoundingClientRect().top; if (el.closest('[role="dialog"]')) { await new Promise(f => setTimeout(f, 90)); if (Math.abs(el.getBoundingClientRect().top - y0) > 0.5) return null; } const x = el.getBoundingClientRect(), cx = x.left + x.width / 2, cy = x.top + x.height / 2, top = document.elementFromPoint(cx, cy); return x.width && top && (top === el || el.contains(top)) ? [cx, cy] : null; }, sel); if (!r) return false; await p.touchscreen.tap(r[0], r[1]); return true; };
  P.card = async () => { await p.evaluate("globalThis.__nsGameCard('ccsolo')"); return waitFor("!!document.querySelector('.nd-card [data-mode=\"expert\"]')", 8000); };
  /** the harbor is up + the run on: → { m, code, key, lv, board } — the board is made from the seed the SERVER dealt */
  P.harbor = async (not = '') => {
    if (!await waitFor(`${S}.game && ${S}.game.id === 'ccsolo' && ${S}.game.phase === 'play' && ${S}.game.matchId !== '${not}' && !!${C} && ${C}.ready() && !document.querySelector('.game-start, .gs-on') && !!JSON.parse(localStorage.getItem('cca:run') || 'null') && JSON.parse(localStorage.getItem('cca:run')).key.endsWith(${S}.game.matchId)`, 40000)) { await P.shot('no-harbor'); console.log('   [state]', name, await p.evaluate(`JSON.stringify({ v: ${S}.view, code: ${S}.code, g: ${S}.game, r: !!${C} && ${C}.state(), run: localStorage.getItem('cca:run') })`)); return null; }
    const r = await p.evaluate(`({ m: ${S}.game.matchId, code: ${S}.code, run: JSON.parse(localStorage.getItem('cca:run')) })`), node = await dbGet(`rooms/${r.code}/cs/${r.m}/${uid}`);
    return { ...r, key: `${r.code}_${r.m}_cs`, lv: node.lv, node, board: boardOf(node.sd, node.lv) };
  };
  P.play = async (lv, not) => { if (!await P.ev("!!document.querySelector('.nd-card [data-mode]')") && !await P.card()) { await P.shot('no-card'); return null; } await sleep(350); if (!await P.tap(`.nd-card [data-mode="${lv}"]`)) { await P.shot('no-tap'); return null; } return P.harbor(not); };
  P.idle = () => waitFor(`${C}.state().pending === 0 && ${C}.state().inflight === 0 && ${C}.state().queued === 0 && ${C}.state().landing === 0`, 15000);
  P.dig = async i => { if (!await P.tap1(`.cc-cell[data-i="${i}"]`)) await p.evaluate(`${C}.tap(${i})`); return P.idle(); };
  P.run = async moves => { for (const m of moves) await P.dig(Number(m.slice(1))); };
  P.end = (ms = 15000) => waitFor(`${C}.state().end && !!document.querySelector('.cc-end[data-armed]')`, ms);
  P.lines = () => p.evaluate(`(() => { const t = q => { const e = document.querySelector('.cc-end ' + q); return e ? e.textContent.replace(/\\u00a0/g, ' ') : null; }; return { t: t('.cc-end-t'), n: t('.cc-end-n'), line: t('.cc-end-line'), best: t('.cc-end-best'), xp: t('.cc-end-xp'), keys: [...document.querySelectorAll('.cc-end-keys button')].map(e => e.getAttribute('aria-label')), text: document.querySelector('.cc-end').innerText }; })()`);
  P.result = async (key, ms = 20000) => { const end = Date.now() + ms * SLOW; let d = null; while (Date.now() < end && !(d && d.st === 'done')) { d = await dbGet(`results/${key}`); await sleep(200); } return d; };
  P.dailyCalls = () => line.calls.filter(c => c.api === 'daily' && /coastclear/.test(c.body)).length;
  P.st = () => p.evaluate(`${C}.state()`);
  return P;
}
const stats = pid => dbGet(`pstats/${pid}`), clockOf = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const scene = {
  async levels() {
    const P = await phone('LEVI');   // (a plain player: this suite never makes a phone the owner's)
    ok(await P.ev("import('/js/config.js').then(c => c.isPlayable('ccsolo') && !c.isOwnerTest('ccsolo'))") && !(await dbGet(`testAdmins/${P.pid}`)) && !(await dbGet('testReportAll')), 'a plain player: it is on, no owner, no test switch on the server');
    ok(/^9 PARTY GAMES · ONE PHONE EACH$/.test((await P.ev("(document.querySelector('.nd-sub') || {}).textContent")) || ''), 'the title counts the games friends can play: 9');
    await P.waitFor("!/coming soon/i.test(document.body.innerText)", 15000); await P.tap('.nd-tab-play'); ok(await P.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row[data-game=\"ccsolo\"]')", 15000), 'PLAY lists COAST CLEAR');
    const L = await P.ev(`(async () => { const C = await import('/js/config.js'), O = await import('/js/core/game-order.js'), M = await import('/js/core/marks.js'), rows = [...document.querySelectorAll('.nd-shelf-row')], e = rows.find(r => r.dataset.game === 'ccsolo'), day = (await import('/js/core/streak.js')).streakDay(Date.now());
      return { got: rows.map(r => r.dataset.game), want: O.shelfOrder(C.GAMES.filter(g => g.playable), O.storedOrder()).map(g => g.id), news: rows.filter(r => r.querySelector('.gm-new')).length, over: C.GAMES.filter(g => g.playable && g.id !== 'ccsolo' && O.isHeld(g.topUntil, O.dayKeyOf(day)) && g.topUntil > C.GAMES.find(x => x.id === 'ccsolo').topUntil).length, held: O.isHeld(C.GAMES.find(g => g.id === 'ccsolo').topUntil, O.dayKeyOf((await import('/js/core/streak.js')).streakDay(Date.now()))), isNew: !!e.querySelector('.gm-new'), text: e.innerText,
        mark: [...e.querySelectorAll('svg.nd-shelf-mark path')].map(p => p.getAttribute('d')).join() === M.MARKS.coastclear.tubes.map(t => t.d).join(), ink: getComputedStyle(e.querySelector('svg.nd-shelf-mark path')).stroke }; })()`);
    ok(L.got.join() === L.want.join() && (!L.held || L.got.indexOf('ccsolo') === L.news + L.over) && !L.isNew && !/TEST|NEW/.test(L.text), `its place: ${L.held ? 'right under the NEW games and those held for longer' : 'by popularity'}, no NEW, no TEST (${L.got.join(' ')})`);
    ok(L.mark && L.ink === 'rgb(156, 255, 122)', `its mark: the ticket's lighthouse, its green (${L.ink})`);
    await sleep(500); await P.shot('shelf'); await P.tap('.nd-shelf-row[data-game="ccsolo"]'); ok(await P.waitFor("!!document.querySelector('.nd-card [data-mode=\"expert\"]')", 8000), 'a tap: its pop-up');
    const c = await P.ev(`(() => { const k = document.querySelector('.nd-card'), B = [...k.querySelectorAll('[data-mode]')]; return { text: (k.closest('[role="dialog"]') || k.parentElement.parentElement).innerText.replace(/\\s+/g, ' '), b: B.map(e => [e.dataset.mode, e.firstChild && e.innerText.replace(/\\s+/g, ' ').trim()]), w: B.map(e => Math.round(e.getBoundingClientRect().height)), cls: [...new Set(B.map(e => e.className))].length }; })()`);
    ok(/THE NIGHT HARBOR/.test(c.text) && /Slip your boat across the harbor past the hidden searchlights\. Mark the ones you find with a beacon\./.test(c.text) && /SOLO · ABOUT 2 MIN/.test(c.text), `the pop-up's words (${c.text.slice(0, 200)})`);
    ok(c.b.length === 3 && c.b.map(x => x[0]).join() === 'easy,normal,expert' && /^EASY 12 LIGHTS$/.test(c.b[0][1]) && /^NORMAL 18 LIGHTS$/.test(c.b[1][1]) && /^EXPERT 24 LIGHTS$/.test(c.b[2][1]) && new Set(c.w).size === 1 && c.cls === 1, `three equal buttons (${JSON.stringify(c.b)} ${c.w})`);
    ok(!/BOARD|TOP 3|LEADER/i.test(c.text.replace('HOW TO PLAY', '')), 'no THE BOARD block'); await P.shot('card');
    await sleep(350); await P.tap('.nd-card-help'); await P.waitFor("/touching that square/.test((document.querySelector('.help-body') || {}).innerText)", 8000); const help = await P.ev("((document.querySelector('.help-body') || {}).innerText || '').replace(/\\s+/g, ' ')"); await sleep(400); await P.shot('help');
    ok(['Each number counts the searchlights touching that square.', 'DIG opens water. BEACON marks a searchlight.', 'Beacons placed? Tap the number to open the rest.', 'Hit a searchlight: +30 seconds. Three and you’re caught.', 'Every harbor can be solved without guessing.'].every(l => help.includes(l)), `HOW TO PLAY: the five lines (${help.slice(0, 60)})`); await P.p.keyboard.press('Escape'); await sleep(500); await P.card();
    await sleep(350); await P.tap('.nd-card [data-mode="easy"]'); const R = await P.harbor(); ok(!!R && R.lv === 'easy' && R.board.lights.length === 12, 'EASY: the harbor of the seed the server dealt, 12 searchlights'); await P.shot('easy');
    const st0 = await P.ev(`({ cores: document.querySelectorAll('.cc-core-d').length, hint: (document.querySelector('.cc-hint') || {}).textContent, open: ${C}.view().open.length })`), cts = countsOf(R.board);
    ok(st0.hint === 'EACH NUMBER = SEARCHLIGHTS TOUCHING THAT SQUARE', `no clear on any level yet: the daily's hint (${st0.hint})`); ok(st0.open === R.board.open.length, 'its opening');
    const M = movesOf(R.board).moves; const t0 = Date.now(); await P.dig(Number(M[0].slice(1))); ok((await P.ev(`${C}.view().open.length`)) > st0.open && (await P.ev(`${C}.view().open.every(([c, k]) => ${JSON.stringify(cts)}[c] === k)`)), 'a dig answered by the phone itself'); ok((await P.st()).hint === false, 'the hint fades at the first number');
    ok(!P.line.calls.some(x => x.api === 'report' && !/ccGo/.test(x.body)), `no server call for a dig (${Date.now() - t0} ms)`);
    await P.run(M.slice(1)); ok(await P.end(), 'the last dig: the end screen');
    const d = await P.result(R.key), E = await (P.waitFor("/XP/.test((document.querySelector('.cc-end-xp') || {}).textContent)", 12000).then(() => P.lines())), s = await stats(P.pid);
    ok(d && d.st === 'done' && s.ccb && s.ccb.e > 0 && s.g.ccsolo.p === 1, `counted once (${JSON.stringify(s && s.ccb)})`); ok(E.t === 'COAST CLEAR' && E.n === clockOf(s.ccb.e) && E.line === 'EASY · 0 SPOTTED', `COAST CLEAR ${E.n} · ${E.line}`);
    ok(E.best === 'YOUR FIRST EASY CLEAR' && E.xp === '+15 XP · SOLO RUN · 1 OF 4 TODAY', `${E.best} | ${E.xp}`); ok(E.keys.join() === 'BACK TO LEVELS,PLAY AGAIN' && !/SHARE|NEXT|#\d/.test(E.text), `two buttons, no SHARE, no NEXT HARBOR (${E.keys})`); await P.shot('clear');
    let walked = false; const watch = setInterval(() => { P.ev("!!document.querySelector('.game-start, .gs-on')").then(w => { walked = walked || w; }).catch(() => {}); }, 30);
    const tA = Date.now(); await P.tap('[data-end="again"]'); const R2 = await P.harbor(R.m); clearInterval(watch); ok(!!R2 && R2.m !== R.m && R2.lv === 'easy' && R2.node.sd !== R.node.sd && R2.code === R.code, 'PLAY AGAIN: the same level, a new harbor, the same room'); ok(!walked, `… at once, no walk through the city (${Date.now() - tA} ms)`);
    ok((await P.ev("document.querySelector('.cc-hint').textContent")) === 'EASY · 12 LIGHTS', 'with a clear: the strip says EASY · 12 LIGHTS'); await P.shot('again');
    await P.run(movesOf(R2.board, { spots: 1 }).moves); await P.end(); await P.result(R2.key); await P.waitFor("/XP/.test((document.querySelector('.cc-end-xp') || {}).textContent)", 12000); const E2 = await P.lines(); ok(E2.line === 'EASY · 1 SPOTTED · +30 s' && E2.best === `BEST ${E.n}`, `a slower one: ${E2.line} | ${E2.best}`);
    await P.tap('[data-end="levels"]'); ok(await P.waitFor(`!${S}.code && ${S}.view === 'title' && !!document.querySelector('.nd-card [data-mode="easy"]')`, 20000), 'BACK TO LEVELS: the city, this pop-up open');
    ok(await P.waitFor(`document.querySelector('.nd-card [data-mode="easy"] .nd-card-sub').textContent === '12 LIGHTS · BEST ${E.n}' && document.querySelector('.nd-card [data-mode="expert"] .nd-card-sub').textContent === '24 LIGHTS'`, 8000), 'the small line: 12 LIGHTS · BEST'); await P.shot('card-best');
    ok(P.dailyCalls() === 0, 'not one /api/daily call for the harbor'); ok(!P.errs.length, `no page error (${P.errs.join(' | ').slice(0, 200)})`); await P.close();
  },
  async expert() {
    const P = await phone('EXPO'); const R = await P.play('expert'); ok(!!R && R.board.lights.length === 24, 'EXPERT: 24 searchlights'); ok((await P.ev("document.querySelectorAll('.cc-core-d').length")) === 24, '24 beacon lights');
    await P.ev(`${C}.setMode('buoy')`); for (const i of R.board.lights) await P.ev(`${C}.tap(${i})`); await P.idle(); const v = await P.ev(`({ n: ${C}.buoys().length, shown: document.querySelectorAll('.cc-core.is-on').length })`); ok(v.n === 24 && v.shown === 24, `all 24 set, all 24 lit (${JSON.stringify(v)})`); await P.shot('expert-24');
    const L0 = R.board.lights[0]; await P.ev(`${C}.tap(${L0})`); await P.ev(`${C}.setMode('dig')`); await P.run([`d${L0}`]); await P.run(movesOf(R.board, { spots: 1 }).moves.slice(1)); ok(await P.end(), 'one spotted, then clear'); await P.waitFor("/XP/.test((document.querySelector('.cc-end-xp') || {}).textContent)", 12000);
    const E = await P.lines(), s = await stats(P.pid); ok(E.line === 'EXPERT · 1 SPOTTED · +30 s' && E.best === 'YOUR FIRST EXPERT CLEAR' && E.n === clockOf(s.ccb.x), `${E.n} · ${E.line} · ${E.best}`); await P.shot('expert-clear');
    await P.tap('[data-end="again"]'); const Q = await P.harbor(R.m); ok(!!Q && Q.lv === 'expert', 'PLAY AGAIN: EXPERT again'); await P.run(Q.board.lights.slice(0, 3).map(i => `d${i}`)); ok(await P.end(), 'three quick wrong digs: caught'); const X = await P.lines(); ok(X.t === 'CAUGHT' && /^EXPERT · 3 SPOTTED · \d:\d\d$/.test(X.line) && X.xp === 'TOO SHORT TO COUNT', `${X.t} · ${X.line} · ${X.xp}`);
    await P.waitFor(`document.querySelector('.cc-end-best').textContent === 'BEST ${E.n}'`, 12000); const X2 = await P.lines(); ok(X2.best === `BEST ${E.n}` && X2.xp === 'TOO SHORT TO COUNT', `its best stays (${X2.best})`); await P.shot('short'); await sleep(1500);
    const s2 = await stats(P.pid); ok(s2.xp === s.xp && s2.g.ccsolo.p === 1 && JSON.stringify(s2.ccb) === JSON.stringify(s.ccb) && JSON.stringify(s2.st) === JSON.stringify(s.st), 'nothing paid, nothing counted');
    await P.tap('[data-end="again"]'); const Z = await P.harbor(Q.m); await P.dig(Number(movesOf(Z.board).moves[0].slice(1))); await P.tap('.menu-btn'); await P.tap('.gm-solo-quit'); ok(await P.waitFor("/This run ends here\\./.test((document.querySelector('.lv-note') || {}).textContent)", 8000), '☰ → LEAVE asks once: This run ends here.');
    await sleep(400); await P.tap('.lv-go'); ok(await P.waitFor(`!${S}.code && ${S}.view === 'title'`, 20000), 'left: the city'); await sleep(1500); ok(!(await dbGet(`results/${Z.key}`)) && (await stats(P.pid)).xp === s.xp && !P.errs.length && P.dailyCalls() === 0, `it pays nothing (${P.errs.join(' | ').slice(0, 200)})`); await P.close();
  },
  async reload() {
    const P = await phone('RELO'); const R = await P.play('normal'); ok(!!R && R.lv === 'normal' && R.board.lights.length === 18, 'NORMAL: 18 searchlights'); const M = movesOf(R.board).moves; await P.run(M.slice(0, 5));
    await P.ev(`${C}.setMode('buoy')`); for (const i of R.board.lights.slice(0, 4)) await P.ev(`${C}.tap(${i})`); await P.idle(); const a = await P.ev(`({ open: ${C}.view().open.map(x => x[0]).sort((x, y) => x - y), b: ${C}.buoys().sort((x, y) => x - y), at: ${C}.view().startedAt })`); await sleep(Math.max(0, R.run.st + 61000 - Date.now()));
    await P.open(HERE); ok(await P.waitFor(`!!${C} && ${C}.ready() && ${S}.game && ${S}.game.matchId === '${R.m}'`, 40000), 'a reload after 60 s: the harbor is back'); const z = await P.ev(`({ open: ${C}.view().open.map(x => x[0]).sort((x, y) => x - y), b: ${C}.buoys().sort((x, y) => x - y), at: ${C}.view().startedAt, clock: ${C}.state().clock, now: Date.now(), hint: ${C}.state().hint })`);
    ok(JSON.stringify(z.open) === JSON.stringify(a.open), `the same squares (${z.open.length})`); ok(z.b.length === 4 && JSON.stringify(z.b) === JSON.stringify(a.b), 'the same beacons'); const [mm, ss] = z.clock.split(':').map(Number); ok(z.at === a.at && Math.abs(mm * 60 + ss - (z.now - R.run.st) / 1000) < 2.5, `the clock ran on (${z.clock})`);
    ok(P.line.calls.filter(c => /ccGo/.test(c.body)).length === 1, 'never a second start'); ok((await dbGet(`rooms/${R.code}/cs/${R.m}/${P.uid}/go`)) === R.node.go, 'the first stamp stands'); await P.ev(`${C}.setMode('dig')`);
    await P.run(M.slice(5)); await P.end(); const d = await P.result(R.key); await P.waitFor("/XP/.test((document.querySelector('.cc-end-xp') || {}).textContent)", 12000); const E = await P.lines(), s = await stats(P.pid); ok(d && d.st === 'done' && s.ccb.n >= 60 && E.n === clockOf(s.ccb.n), `cleared after it: ${E.n}, counted with its minute`);
    await P.open(HERE); ok(await P.end(40000) && (await P.waitFor("/XP|SOLO/.test((document.querySelector('.cc-end-xp') || {}).textContent)", 12000)), 'a reload on the end screen: it stands there again'); const E1 = await P.lines(); ok(E1.n === E.n && E1.xp === E.xp && E1.best === E.best, `the same three lines (${E1.n} | ${E1.best} | ${E1.xp})`);
    await P.tap('[data-end="again"]'); const Q = await P.harbor(R.m); const CM = caughtMoves(Q.board, 11); await P.run(CM.slice(0, -1)); await sleep(Math.max(0, Q.run.st + 21000 - Date.now())); await P.run(CM.slice(-1)); await P.end(); await P.result(Q.key); await P.waitFor("/XP/.test((document.querySelector('.cc-end-xp') || {}).textContent)", 12000); const X = await P.lines();
    ok(X.t === 'CAUGHT' && /^NORMAL · 3 SPOTTED · \d:\d\d$/.test(X.line) && X.best === `BEST ${E.n}` && X.xp === '+15 XP · SOLO RUN · 2 OF 4 TODAY', `a caught run that counts: ${X.line} | ${X.best} | ${X.xp}`); await P.shot('caught'); ok(P.dailyCalls() === 0 && !P.errs.length, `no daily call, no page error (${P.errs.join(' | ').slice(0, 200)})`); await P.close();
  },
  async lost() {
    const P = await phone('LOST'); const R = await P.play('easy'), M = movesOf(R.board).moves; await P.run(M.slice(0, -1)); P.line.dead = /./; await P.p.setOfflineMode(true); const t0 = Date.now(); await P.run(M.slice(-1)); ok(await P.end(), 'no signal at the last dig: the end screen');
    const E = await P.lines(); ok(E.t === 'COAST CLEAR' && /^\d:\d\d$/.test(E.n), `the phone's time at once (${E.n})`); ok(E.best === '' && E.xp === '' && Date.now() - t0 < 6000, 'both lines blank while it waits'); const hgt = await P.ev("document.querySelector('.cc-end-xp').getBoundingClientRect().height"); ok(hgt > 15, `their space kept (${Math.round(hgt)} pt)`);
    ok(await P.waitFor("(document.querySelector('.cc-end-xp') || {}).textContent === 'NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK'", 9000) && Date.now() - t0 > 6000, `NO SIGNAL only after 6 s (${Date.now() - t0} ms)`); ok((await P.lines()).best === '', 'no BEST line'); await P.shot('nosignal');
    await P.tap('[data-end="levels"]'); ok(await P.waitFor(`!${S}.code && ${S}.view === 'title' && !!document.querySelector('.nd-card [data-mode="easy"]')`, 30000), 'BACK TO LEVELS with no signal'); ok(!(await dbGet(`results/${R.key}`)), 'nothing is paid yet');
    await dbPut(`rooms/${R.code}`, null); P.line.dead = null; await P.p.setOfflineMode(false); const d = await P.result(R.key, 90000); ok(d && d.st === 'done', 'the signal back: sent by itself, checked + counted (its room is gone)'); const s = await stats(P.pid); ok(s.g.ccsolo.p === 1 && s.xp > 0 && clockOf(s.ccb.e) === E.n, `paid once, its best kept (${JSON.stringify(s.ccb)})`);
    await P.ev("window.dispatchEvent(new Event('online'))"); await sleep(2500); ok(JSON.stringify(await stats(P.pid)) === JSON.stringify(s), 'the queue asked again: nothing more');
    // the server refuses the run: NOT COUNTED, no BEST
    const Q = await P.play('easy', R.m), W = movesOf(Q.board).moves; P.line.fake = body => (/ccEnd/.test(body) ? { ok: false, code: 'bad_log' } : null); await P.run(W); await P.end(); ok(await P.waitFor("(document.querySelector('.cc-end-xp') || {}).textContent === 'NOT COUNTED'", 60000) && (await P.lines()).best === '', 'the server refuses: NOT COUNTED, no BEST line'); await P.shot('refused'); ok(P.dailyCalls() === 0 && !P.errs.length, `no daily call, no page error (${P.errs.join(' | ').slice(0, 200)})`); await P.close();
  },
  async look() {
    const P = await phone('LOOK'), SIZES = [[375, 667], [375, 548], [390, 844], [430, 932], [1440, 900]], LONG = [['NEW BEST · WAS 10:32', 'TODAY’S SOLO XP DONE · MORE AT 4 AM'], ['YOUR FIRST NORMAL CLEAR', '+15 XP · SOLO RUN · 4 OF 4 TODAY'], ['', 'NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK']];
    /** every size + look: the picture, what is cut off or laid over something else */
    const all = async (tag, check) => { for (const [w, h] of SIZES) { await P.p.setViewport({ width: w, height: h, deviceScaleFactor: w > 1000 ? 1 : 2, isMobile: true, hasTouch: true }); for (const look of ['night', 'day']) { await P.ev(`(() => { localStorage.setItem('ns:look', '${look}'); dispatchEvent(new CustomEvent('ns-look', { detail: '${look}' })); })()`); await sleep(1100); const bad = await P.ev(check); if (await P.ev(`${S}.view !== 'title' && document.body.dataset.look !== '${look}'`)) bad.push('not the look asked for'); ok(!bad.length, `${tag} ${w} × ${h} ${look}${bad.length ? `: ${bad.join(' · ').slice(0, 300)}` : ''}`); await P.shot(`look-${tag}-${w}x${h}-${look}`); } } await P.p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); };
    const BOX = "const bad = [], R = q => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); }, IN = (q, F) => { const e = document.querySelector(q); if (!e) { bad.push(`no ${q}`); return null; } const x = e.getBoundingClientRect(); if (x.left < F.left - 1 || x.right > F.right + 1 || x.top < F.top - 1 || x.bottom > F.bottom + 1) bad.push(`${q} cut off`); const T = document.createRange(); T.selectNodeContents(e); for (const y of T.getClientRects()) if (y.left < x.left - 1 || y.right > x.right + 1 || (y.top + y.bottom) / 2 > x.bottom) { bad.push(`${q}: words past their line`); break; } return x; }, W = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };";
    await P.card(); await sleep(500); await all('card', `(() => { ${BOX} for (const m of ['easy', 'normal', 'expert']) IN(\`.nd-card [data-mode="\${m}"]\`, { ...W, top: -1e4, bottom: 1e4 }); return bad; })()`);
    const R = await P.play('expert'); await sleep(600); await all('play', `(() => { ${BOX} const F = R('.cc-board') || W; IN('.cc-hint', W); if (R('.cc-hint').bottom > R('.cc-mode-b').top + 1) bad.push('the hint over the buttons'); for (const e of document.querySelectorAll('.cc-mode-b')) { const x = e.getBoundingClientRect(); if (x.bottom > innerHeight + 1 || x.height < 44) bad.push('a button cut off / under 44'); } return bad; })()`);
    const END = `(() => { ${BOX} const F = R('.cc-end-face'); const Q = ['.cc-end-head', '.cc-end-line', '.cc-end-map', '.cc-end-best', '.cc-end-xp'].map(q => IN(q, F)); for (let i = 1; i < Q.length; i++) if (Q[i] && Q[i - 1] && Q[i].top < Q[i - 1].bottom - 1) bad.push(\`line \${i} over line \${i - 1}\`); for (const e of document.querySelectorAll('.cc-end-keys button')) { const x = e.getBoundingClientRect(); if (x.bottom > innerHeight + 1 || x.left < 0 || x.right > innerWidth || x.height < 44) bad.push(e.getAttribute('aria-label') + ' cut off'); for (const t of e.querySelectorAll('.cc-gl-t')) { const y = t.getBoundingClientRect(); if (y.left < x.left - 1 || y.right > x.right + 1 || y.top < x.top - 1 || y.bottom > x.bottom + 1) bad.push(e.getAttribute('aria-label') + ' words past the glass'); } } return bad; })()`;
    const say = L => P.ev(`(() => { document.querySelector('.cc-end-best').textContent = ${JSON.stringify(L[0])}; document.querySelector('.cc-end-xp').textContent = ${JSON.stringify(L[1])}; })()`);
    await P.run(movesOf(R.board, { spots: 2 }).moves); await P.end(); await P.result(R.key); await sleep(1500); ok((await P.lines()).line === 'EXPERT · 2 SPOTTED · +60 s', 'the longest result line'); for (const [i, L] of LONG.entries()) { await say(L); if (i < 2) await all(`clear${i + 1}`, END); }
    ok((await P.ev(END)).length === 0, 'the NO SIGNAL line fits at 390'); await P.tap('[data-end="again"]'); const Q = await P.harbor(R.m); await P.run(Q.board.lights.slice(0, 3).map(i => `d${i}`)); await P.end(); await sleep(1500); await say(LONG[2]); await all('caught', END); ok(!P.errs.length, 'no page error'); await P.close();
  },
  async daily() {
    const P = await phone('DAYA'), page = async () => { await P.p.goto(guardUrl(`${BASE}/tests/integration/coastclear-daily.html?emu&slot=${P.slot}&name=DAYA`, 'e2e-ccsolo'), { waitUntil: 'domcontentloaded' }); return P.waitFor(`document.body.dataset.ready === '1' && !!${C} && ${C}.ready()`, 30000); };
    const look = () => P.ev(`({ open: ${C}.view().open.map(x => x[0]).sort((x, y) => x - y), b: ${C}.buoys().sort((x, y) => x - y), cores: document.querySelectorAll('.cc-core-d').length, done: ${C}.view().done })`);
    ok(await page(), 'the daily opens'); const cells = await P.ev(`Array.from({ length: 108 }, (_, i) => i).filter(i => !${C}.view().open.some(x => x[0] === i))`); await P.dig(cells[0]); await P.ev(`${C}.setMode('buoy')`); for (const i of cells.slice(-3)) await P.ev(`${C}.tap(${i})`); await P.idle(); await sleep(400);
    const a = await look(); ok(a.cores === 18 && a.b.length === 3 && !a.done, `half a daily: ${a.open.length} squares, 3 beacons, 18 beacon lights`); const calls = P.line.calls.length; await P.open(); const c0 = P.dailyCalls(), R = await P.play('expert'); await P.run(movesOf(R.board).moves); ok(await P.end(), 'one whole any-time run beside it'); await P.result(R.key); ok(P.dailyCalls() === c0, `not one /api/daily call for the harbor (${P.line.calls.length - calls} calls)`);
    const s = await stats(P.pid), names = JSON.stringify([s.ac || {}, s.it || {}]); ok(!/lighthouse|ghost/i.test(names), 'no LIGHTHOUSE, no GHOST RUN'); await page(); const z = await look(); ok(JSON.stringify(z) === JSON.stringify(a), 'back to the daily: its board + its beacons as they were');
    await P.ev(`${C}.setMode('dig')`); const day = await P.ev(`import('/js/core/streak.js').then(m => m.streakDay(Date.now()))`); const { buildBoard } = await import('../../api/_lib/cc-board.js'), { dailySecret } = await import('../../api/_lib/daily-secret.js'), D = buildBoard(day, await dailySecret(day)).board; for (const m of movesOf(D).moves) if (!(await P.ev(`${C}.view().open.some(x => x[0] === ${m.slice(1)})`)) && !(await P.st()).done) { if ((await P.ev(`${C}.buoys().includes(${m.slice(1)})`))) { await P.ev(`${C}.setMode('buoy')`); await P.ev(`${C}.tap(${m.slice(1)})`); await P.ev(`${C}.setMode('dig')`); } await P.dig(Number(m.slice(1))); }
    await P.end(); const E = await P.ev("({ keys: [...document.querySelectorAll('.cc-end-keys button')].map(e => e.innerText.replace(/\\s+/g, ' ')), any: !!document.querySelector('.cc-end.is-any, .cc-end-best'), next: !!document.querySelector('.cc-end-next') })"); ok(/SHARE/.test(E.keys.join()) && /THE DAILIES/.test(E.keys.join()) && E.next && !E.any, `the daily's own end: ${E.keys.join(' · ')} + NEXT HARBOR`); await P.shot('daily-end'); await P.close();
  },
  async slow() {
    for (const [g, sel] of [['ccsolo', '[data-mode="easy"]'], ['prism', '[data-act="solo"]']]) {
      const P = await phone(g === 'prism' ? 'SLOP' : 'SLOC'); await P.tap('.nd-tab-play', 15000); await P.waitFor(`!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row[data-game="${g}"]')`, 15000); await sleep(400); await P.tap(`.nd-shelf-row[data-game="${g}"]`); await P.waitFor(`!!document.querySelector('.nd-card ${sel}')`, 15000); await sleep(400);
      // (the start's stamp reaches this phone and its clock is 8 s on in the same moment: the whole walk is over before the city draws again)
      await P.ev(`(() => { const s = ${S}, real = Date.now.bind(Date); let v = s.meta, done = false; Object.defineProperty(s, 'meta', { configurable: true, enumerable: true, get: () => v, set(x) { if (x && x.go && !done) { done = true; window.__late = true; Date.now = () => real() + 8000; } v = x; } }); })()`);
      await P.tap(`.nd-card ${sel}`); ok(await P.waitFor(`window.__late === true && ${S}.game && ${S}.game.id === '${g}' && !!document.querySelector('.screen:not(.screen-out)') && !document.querySelector('.rc-going') && ${S}.meta.status === 'playing'`, 40000), `${g}: started, the walk missed`); await sleep(2500);
      const open = await P.ev("[...document.querySelectorAll('.sh:not(.is-out)')].map(x => x.innerText.slice(0, 20).replace(/\\s+/g, ' '))"); ok(open.length === 0, `${g}: no sheet over the running game (${open.join(' | ')})`); await P.close();
    }
  },
};
let died = null; const t0 = Date.now();
const line = [...only].sort((x, y) => (y === 'reload') - (x === 'reload'));   // (two at a time, the longest first: five cities at once in one browser starve each other)
await Promise.all((SLOW > 1 ? [0] : [0, 1]).map(async () => { while (line.length) { const k = line.shift(); await scene[k]().catch(e => { died = e; ok(false, `${k}: ${e && e.stack ? e.stack.slice(0, 400) : e}`); }); } }));
await b.close(); console.log(`${fails.length || died ? 'FAILED' : 'ALL OK'} — ${n} checks, ${fails.length} failed, ${Math.round((Date.now() - t0) / 1000)} s`); for (const f of fails) console.log('  ✗', f);
process.exit(fails.length ? 1 : 0);
