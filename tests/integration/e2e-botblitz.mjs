// BOT BLITZ — THE HIDDEN GAME (P4A), end to end on the LOCAL EMULATORS (NEVER THE LIVE SITE): docs/botblitz.md "THE GAME" · "THE PROOF" · "THE BOARD".
//   honest   a stranger: no shelf row, no tab · the OWNER (testAdmins on the emulators): the shelf's · TEST row → its card → PLAY NOW → the touch → THE GO (the server's
//            stamp + seed) → a run → the packed log → the server's replay = the phone's score → the row on the board, the tab, YOUR TABLE · PLAY AGAIN = a new course
//   lock     the phone locked in the middle: PAUSED · 3 · 2 · 1, the run goes on, it counts · a refresh in the middle: the run goes on where it was, it counts
//   line     no signal at the start: it plays, NOT COUNTED · NO SIGNAL · no signal at the end: the log is kept, sent when the line is back, counted ONCE
//   rules    another RULES version: the page is loaded again BEFORE the run · the switch off: NOT COUNTED · BOARD CLOSED, nothing written · a held run: YOUR SCORE IS BEING CHECKED
//   press    THE RAMPAGE BUTTON (P4F): full, a refresh while it waits, a real tap, a refresh in the middle of it, the graphics lost, the end: the server's replay with the press = the phone's · PLAY AGAIN starts without it
//   node tests/integration/e2e-botblitz.mjs "<chromium>" [outDir] [--only=honest,lock,line,rules,board,loading,press] [--cpu=4]      (E2E_BASE · E2E_DB = other ports)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { planned } from './kit/planned.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { judge } from '../../api/_lib/botblitz.js';
import { BOARD } from '../../js/games/botblitz/lines.js';
import { weekKey } from '../../js/core/week.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', DB = process.env.E2E_DB || 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(DB)) throw new Error('the emulator only');
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null, flag = k => (argv.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1] || '';
const only = flag('only') ? flag('only').split(',') : ['honest', 'lock', 'line', 'rules', 'board', 'loading', 'press'], CPU = Number(flag('cpu')) || 1;
if (OUT) mkdirSync(OUT, { recursive: true });
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms)), fails = [];
let n = 0;
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); };
const PLAN = { honest: 21, lock: 8, line: 8, rules: 7, board: 12, loading: 12, press: 14 };
planned('e2e-botblitz', only.reduce((s, k) => s + PLAN[k], 0), () => n);
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && window.__arcade.state.ready && !!window.__arcade.state.uid';
const S = 'window.__arcade.state', G = 'window.__bbGame', LINE = "(document.querySelector('.bb-final .bb-fin-best') || {}).textContent || ''";

async function phone(name, { auto = 'worst', cpu = CPU } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], slot = `b${name.slice(0, 2).toLowerCase()}${Date.now() % 100000}`.slice(0, 8);
  p.on('pageerror', e => errs.push(String(e.message || e))); if (process.env.BB_DEBUG) p.on('console', m => console.log(`   [${m.type()}] ${m.text().slice(0, 240)}`));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: OUT ? 3 : 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((s, who) => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: who, color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true, sfxOff: true })); } catch { /* fine */ } }, slot, name);
  // THE LINE: what the page asks the server for can be lost (dead) or answered by the test (`fake`)
  const line = { dead: null, calls: [], fake: null, hold: null, held: [] };   // (hold: the files that hang until free())
  line.free = () => { line.hold = null; line.held.splice(0).forEach(q => q.continue().catch(() => {})); };
  await p.setRequestInterception(true);
  p.on('request', q => {
    const api = /\/api\/(\w+)/.exec(q.url()), body = q.postData() || ''; if (api) line.calls.push({ api: api[1], body });
    if (api && line.dead && line.dead.test(body)) return void q.abort('failed').catch(() => {});
    const f = api && line.fake && line.fake(body); if (f) return void q.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(f) }).catch(() => {});
    if (line.hold && line.hold.test(q.url())) return void line.held.push(q);
    q.continue().catch(() => {});
  });
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(60); } return false; };
  const open = async (up = UP) => { await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2&bbauto=${auto}`, 'e2e-botblitz.mjs'), { waitUntil: 'domcontentloaded' }); if (!await waitFor(up, 60000)) throw new Error('the page never came up'); };
  await open(); if (cpu > 1) await p.emulateCPUThrottling(cpu);
  const uid = await p.evaluate(`${S}.uid`); let pid = null; for (let i = 0; i < 80 && !pid; i++) { pid = await dbGet(`uids/${uid}`); if (!pid) await sleep(250); }
  const tap = async sel => { const r = await p.evaluate(q => { const el = document.querySelector(q); if (!el) return null; const x = el.getBoundingClientRect(); return [x.left + x.width / 2, x.top + x.height / 2]; }, sel); if (!r) return false; await p.touchscreen.tap(r[0], r[1]); return true; };
  const P = { p, uid, pid, ev: js => p.evaluate(js), waitFor, open, tap, errs, line, shot: async f => { if (OUT) await p.screenshot({ path: join(OUT, f) }); }, close: () => ctx.close() };
  /** the phone's visibility, as a lock + an unlock make it */
  P.hide = on => p.evaluate(v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (v ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); }, on);
  P.owner = async () => { await dbPut(`testAdmins/${pid}`, true); await p.evaluate("import('/js/config.js').then(c => c.setOwnerPhone(true))"); };
  /** PLAY NOW through the console's own solo start → the game's screen stands there */
  P.play = async () => { await p.evaluate("import('/js/config.js').then(c => c.setOwnerPhone(true)).then(() => import('/js/host.js')).then(H => H.playSolo('botblitz'))"); return P.ready(); };
  P.ready = () => waitFor(`!!${G} && ${S}.game && ${S}.game.id === 'botblitz' && ${G}.state().matchId === ${S}.game.matchId && ${G}.stage.state() === 'open' && document.querySelector('.bb-app canvas') && !document.querySelector('.game-start, .gs-on')`, 60000);
  P.st = () => p.evaluate(`(() => { const s = ${G}.state(), r = ${G}.stage.run(); return { ...s, people: s.people && s.people.friends.length, t: r.t, seed: r.seed, rows: r.rows.length, stage: ${G}.stage.state() }; })()`);
  /** the thumb goes down → the run is on */
  P.touch = async () => { for (let i = 0; i < 40; i++) { await p.touchscreen.tap(195, 560); if (await waitFor(`${G} && ${G}.stage.state() !== 'open'`, 700)) return true; } return false; };
  P.over = (ms = 300000) => waitFor(`${G} && ${G}.state().over && ${G}.stage.shown()`, ms);
  P.node = async s => { const code = await p.evaluate(`${S}.code`); return { code, node: await dbGet(`rooms/${code}/bb/${s.matchId}/${uid}`) }; };
  P.result = async (key, ms = 30000) => { const end = Date.now() + ms; let d = null; while (Date.now() < end && !(d && d.st === 'done')) { d = await dbGet(`results/${key}_bb`); await sleep(250); } return d; };
  P.says = (re, ms = 30000) => waitFor(`${re}.test(${LINE})`, ms);
  P.text = () => p.evaluate(LINE);
  return P;
}
const plays = async pid => { const s = await dbGet(`pstats/${pid}`); return (s && s.g && s.g.botblitz && s.g.botblitz.p) || 0; };

const scene = {
  async honest() {
    const X = await phone('STRANGER');
    await X.tap('.nd-tab-play'); await X.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row')", 15000);
    ok(!(await X.ev("!!document.querySelector('.nd-shelf-row[data-game=\"botblitz\"]')")), 'a STRANGER: the shelf has no BOT BLITZ');
    ok((await X.ev("import('/js/config.js').then(c => !c.isPlayable('botblitz') && !c.isOwnerTest('botblitz'))")), 'a stranger can’t start it');
    ok((await X.ev("import('/js/host.js').then(H => H.playSolo('botblitz')).then(v => v === false, () => true)")), 'playSolo refuses it');
    await X.close();
    const P = await phone('BENNO'); ok(!!P.pid, 'the owner’s phone has its profile'); await P.owner();
    await P.tap('.nd-tab-play');
    ok(await P.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row[data-game=\"botblitz\"]')", 15000), 'THE OWNER: PLAY → THE GAMES SHELF lists BOT BLITZ'); await sleep(500); await P.shot('p4a-shelf.png');
    await P.tap('.nd-shelf-row[data-game="botblitz"]');
    ok(await P.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game=\"botblitz\"] .nd-card-solo')", 15000), 'its card: PLAY NOW'); await sleep(700); await P.shot('p4a-card.png');
    ok(!(await P.ev("/START A ROOM|MAKE A ROOM|WITH FRIENDS/.test(document.querySelector('.nd-card[data-game=\"botblitz\"]').textContent)")), 'no room is offered: SOLO only');
    if (OUT) { await P.ev("[...document.querySelectorAll('.nd-card[data-game=\"botblitz\"] button')].find(b => /HOW TO PLAY/.test(b.textContent)).click()"); await P.waitFor("[...document.querySelectorAll('.sh.is-in')].some(x => /HOW TO PLAY/.test(x.textContent) && /DRAG/i.test(x.textContent))", 10000); await sleep(900); await P.shot('p4a-help.png'); await P.ev("[...document.querySelectorAll('.sh.is-in .sh-back')].pop().click()"); await sleep(600); if (!(await P.ev("!!document.querySelector('.nd-card-sheet.is-in')"))) await P.tap('.nd-shelf-row[data-game="botblitz"]'); await P.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", 10000); await sleep(600); }
    await P.tap('.nd-card-solo');
    ok(await P.ready(), 'PLAY NOW → the game’s own screen, the title'); await P.waitFor("!!document.querySelector('.bb-stage.is-ready')", 20000); await sleep(900); await P.shot('p4a-start.png'); ok(await P.ev("![...document.querySelectorAll('.sh, .pf-overlay')].some(x => x.isConnected && getComputedStyle(x).visibility !== 'hidden' && x.classList.contains('is-in')) && !!document.elementFromPoint(195, 560).closest('.bb-app')"), 'nothing lies over it: the shelf + the card are gone');
    ok(await P.touch() && await P.waitFor(`${G}.state().net === 'ok'`, 8000), 'the touch → THE GO: the server stamped the run');
    const s = await P.st(), at = await P.node(s); ok(at.node && at.node.sd === s.stamp.sd && s.seed === at.node.sd && at.node.go === s.stamp.go, `the course = the SERVER’s seed (${at.node && at.node.sd})`);
    await sleep(2500); await P.shot('p4a-run.png');
    ok(await P.over(), 'the run ends → the end card');
    ok(await P.says('/FIRST SCORE · NOW BEAT IT|PASSED/'), `the server’s answer: “${await P.text()}”`); await sleep(500); await P.shot('p4a-end.png');
    const key = `${at.code}_${s.matchId}`, D = await P.result(key), done = await P.node(s), J = judge(done.node), o = D && D.o && D.o[P.pid], shown = await P.ev(`${G}.stage.run && document.querySelector('.bb-final').textContent`);
    ok(J.ok && J.held === '' && o && o.sc === J.R.score, `THE JUDGE == the phone’s run: ${J.ok ? J.R.score : J.why} points, ${J.ok ? (J.R.ticks / 60).toFixed(1) : '?'} s, a log of ${done.node.l.length} letters`);
    ok(shown.replace(/\D/g, '').includes(String(J.R.score)), 'the card shows that number');
    const row = await dbGet(`lb/${BOARD}`), all = JSON.stringify(row || {}); ok(all.includes(String(J.R.score)) || (await dbGet(`pstats/${P.pid}/b/${BOARD}`)), 'the best is on the server’s board'); ok(o && o.xp && o.xp.gain > 0, `XP +${o && o.xp && o.xp.gain}, as for every solo run`);
    // PLAY AGAIN: at once, a new course
    const t0 = Date.now(); await P.tap('.bb-final .final-bar'); ok(await P.waitFor(`${G} && ${G}.state().matchId !== '${s.matchId}' && ${G}.stage.state() === 'run'`, 15000), `PLAY AGAIN → the next run (${Date.now() - t0} ms)`);
    ok(await P.waitFor(`${G}.state().net === 'ok'`, 8000) && (await P.st()).seed !== s.seed, 'a new match, a new course, stamped again');
    ok(await P.over() && (await plays(P.pid)) >= 1, 'the second run ends too');
    ok(!P.errs.length, `no page error${P.errs.length ? `: ${P.errs.join(' | ').slice(0, 300)}` : ''}`);
    await P.close();
  },
  /** P4E: everything but the sky + the leader hangs. The run starts, survives a refresh, ends, starts again, and what comes late lands in it */
  async loading() {
    const T = await phone('TAPPER'); await T.owner(); T.line.hold = /\/api\/(board|profile)/;   // THE TAP ON PLAY NOW: the board's rows land under the finger
    await T.ev("window.__nsGameCard('botblitz')"); await T.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", 15000); await sleep(1200); const box = "(() => { const c = document.querySelector('.nd-card-solo').getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2, c.height]; })()", at = await T.ev(box);
    T.line.free(); ok(await T.waitFor("/PLAYER\\d+|\\bYOU\\b/.test(document.querySelector('.nd-card-sheet').innerText)", 15000) && (await sleep(700), Math.abs((await T.ev(box))[1] - at[1]) < 1), 'THE BOARD’s rows land: PLAY NOW stays where it is (the hotfix pass, Dec 26; it jumped before)'); await T.p.touchscreen.tap(at[0], at[1]);
    ok(await T.waitFor("!!document.querySelector('.bb-load, .bb-app')", 1500), 'the tap where it just stood is PLAY NOW all the same'); await T.ready(); ok(await T.ev("document.querySelectorAll('.bb-app').length === 1 && !document.querySelector('.sh.is-in')"), 'one start, nothing else opened'); await T.close();
    const P = await phone('LOADER', { auto: 'worst' }); await P.owner(); P.line.hold = /botblitz\/(sound\/|models\/(megabot|ufo|brute|giant|boss))/; const A = `${G}.stage.arrivals`;
    await P.ev("import('/js/games/registry.js').then(R => R.loadGame('botblitz')).then(() => 1)"); ok(await P.play(), 'PLAY NOW: the title stands there, though every sound and five models hang'); await P.touch(); ok(await P.waitFor(`${G}.stage.run().t > 200`, 30000), 'the run is on'); ok(!(await P.ev(`${A}.here('megabot')`)), 'MEGA BOT is not here'); const s = await P.ev(`${G}.stage.note().s || 0`); ok(s > 200 && s < 60000, `the run's note knows how long the first start took (${s} ms)`);
    const r0 = await P.st(); await P.open('true'); ok(await P.waitFor(`!!${G} && ${G}.stage.state() === 'run'`, 60000), 'loaded again in the middle: the run is there again'); const r1 = await P.st(); ok(r1.seed === r0.seed && r1.t >= r0.t, `the same course, where it was (tick ${r0.t} → ${r1.t})`);
    await P.over(); await P.tap('.bb-final .final-bar'); ok(await P.waitFor(`${G} && ${G}.stage.state() === 'run' && ${G}.stage.run().t > 60 && ${G}.stage.run().seed !== '${r0.seed}'`, 30000), 'PLAY AGAIN with them still hanging: a new course, at once');
    P.line.free(); ok(await P.waitFor(`['mothership', 'megabot', 'ufo', 'brute', 'giant', 'boss'].every(n => ${A}.here(n))`, 90000), 'then they come'); ok(!P.errs.length, `no page error${P.errs.length ? `: ${P.errs.join(' | ').slice(0, 300)}` : ''}`); await P.close();
  },
  async lock() {
    const P = await phone('LOCKER', { auto: 'worst' }); await P.owner(); await P.play(); await P.touch(); await P.waitFor(`${G}.state().net === 'ok' && ${G}.stage.run().t > 150`, 30000);
    await P.hide(true); await sleep(250); const a = await P.st(); await sleep(4000); const c = await P.st();
    ok(a.t === c.t && c.stage === 'run', `the phone is locked in the middle: the run stands still (tick ${a.t})`);
    await P.hide(false); await sleep(300); ok(await P.ev("document.querySelector('.bb-hold').classList.contains('is-on')"), 'back: PAUSED · 3 · 2 · 1'); await P.shot('p4a-paused.png');
    ok(await P.waitFor(`${G}.stage.run().t > ${a.t + 30}`, 12000), 'then the run goes on'); ok(await P.over() && await P.says('/FIRST SCORE|PASSED/', 40000), `it counts: “${await P.text()}”`);
    // A REFRESH in the middle
    await P.tap('.bb-final .final-bar'); await P.waitFor(`${G} && ${G}.stage.state() === 'run' && ${G}.state().net === 'ok' && ${G}.stage.run().t > 200`, 30000); const r0 = await P.st(); await P.open('true');
    ok(await P.waitFor(`!!${G} && ${G}.stage.state() === 'run'`, 60000), 'the page is loaded again in the middle: the run is there again'); const r1 = await P.st(); ok(r1.seed === r0.seed && r1.t >= r0.t, `the same course, where it was (tick ${r0.t} → ${r1.t})`);
    ok(await P.over() && await P.waitFor(`['done', 'held'].includes(${G}.state().net)`, 40000), `it counts: “${await P.text()}”`);
    ok(!P.errs.length, `no page error${P.errs.length ? `: ${P.errs.join(' | ').slice(0, 300)}` : ''}`); await P.close();
  },
  async line() {
    const P = await phone('OFFLINE'); await P.owner(); await P.play(); P.line.dead = /bbGo/; await P.touch();
    ok(await P.waitFor(`${G}.state().net === 'net'`, 9000), 'no signal at the start: the run plays'); ok(await P.over() && await P.says('/^NOT COUNTED · NO SIGNAL$/', 5000), `it says so: “${await P.text()}”`); await P.shot('p4a-nosignal.png');
    const s = await P.st(), k0 = await P.ev(`${G}.state().key`); await sleep(1500); ok(!(await dbGet(`results/${k0}_bb`)) && (await plays(P.pid)) === 0, 'nothing is counted'); P.line.dead = null;
    // no signal at the END
    await P.tap('.bb-final .final-bar'); await P.waitFor(`${G} && ${G}.state().matchId !== '${s.matchId}' && ${G}.state().net === 'ok'`, 30000); P.line.dead = /./; ok(await P.over(), 'the line dies in the middle: the run ends as ever');
    const e = await P.st(); await sleep(1500); ok(await P.ev(`!!localStorage.getItem('parcel:${e.key}')`) && !(await dbGet(`results/${e.key}_bb`)), `the log is kept on the phone · the card: “${await P.text()}”`);
    P.line.dead = null; await P.ev("window.dispatchEvent(new Event('online'))"); const D = await P.result(e.key, 60000); ok(D && D.st === 'done', 'the line is back: it is sent and counted');
    await P.waitFor(`!localStorage.getItem('parcel:${e.key}')`, 15000); const before = JSON.stringify(await dbGet(`pstats/${P.pid}`));
    const twice = await P.ev(`import('/js/profile/api.js').then(async A => { const s = ${G}.state(), c = '${e.key}'.slice(0, 4), m = '${e.matchId}'; const a = await A.api('report', { bbEnd: m, code: c, l: 'AA', t: 5, w: '0000000000000000', ...s.stamp }).catch(e => ({ e: e.code })); const b = await A.api('report', { code: c, matchId: m }).catch(e => ({ e: e.code })); return [a, b]; })`);
    await sleep(1200); ok(JSON.stringify(await dbGet(`pstats/${P.pid}`)) === before && (await plays(P.pid)) === 1, `the same run sent again: nothing moves (${JSON.stringify(twice).slice(0, 90)})`);
    ok(!P.errs.length, `no page error${P.errs.length ? `: ${P.errs.join(' | ').slice(0, 300)}` : ''}`); await P.close();
  },
  async press() {
    const P = await phone('PRESSER', { auto: '1' }); await P.owner(); const R = `${G}.stage.run()`, on = "document.querySelector('.bb-rage').classList.contains('is-on')", mine = () => P.ev(`${G}.stage.hands(false)`), st = () => P.ev(`(() => { const r = ${R}; return { t: r.t, rg: r.rg, rt: r.rt, rams: r.rams, p: [...r.presses], x2: r.x2, seed: r.seed, count: r.count, stage: ${G}.stage.state() }; })()`);
    // (seven right picks in a row: about a minute; a course where he falls before that → the next one)
    await P.play(); await mine(); await P.touch(); let full = false; for (let k = 0; k < 5 && !full; k++) { await P.waitFor(`${on} || ${G}.stage.shown()`, 240000); full = await P.ev(on); if (!full) { await P.tap('.bb-final .final-bar'); await P.waitFor(`${G}.stage.state() === 'run'`, 20000); } }
    const a = await st(); ok(full && a.rg === 7 && a.p.length === 0, `seven right gates: the button is there, nothing started by itself (tick ${a.t})`); ok(await P.ev("(() => { const b = document.querySelector('.bb-rage').getBoundingClientRect(); return b.width === 88 && b.height === 88 && (b.left === 12 || Math.round(innerWidth - b.right) === 12) && Math.round(innerHeight - b.bottom) === (innerHeight < 740 ? 44 : 90); })()"), '88 × 88, 12 px from its side, 90 px over the bottom (44 on a short screen)'); await P.shot('p4f-button.png');
    await P.open('true'); ok(await P.waitFor(`!!${G} && ${G}.stage.state() === 'run'`, 60000), 'a refresh while it waits: the run is there again'); await mine(); const c = await st(); ok(c.seed === a.seed && c.rg === 7 && c.p.length === 0 && c.t >= a.t && await P.ev(on), 'the button waits as before');
    await P.waitFor(`${R}.t > ${c.t + 40}`, 20000); let hit = false; for (let k = 0; k < 90 && !hit; k++) { if (await P.waitFor(`${on} && !document.querySelector('.bb-rage').classList.contains('is-dim')`, 20000)) await P.tap('.bb-rage'); hit = await P.waitFor(`${R}.presses.length === 1`, 500); }
    const d = await st(); ok(hit && d.rams === 1 && d.rt > 0, `A TAP: RAMPAGE, written down once (tick ${d.p})`); ok(!(await P.ev(on)), 'the button is gone'); await P.shot('p4f-rampage.png');
    await P.open('true'); await P.waitFor(`!!${G} && ${G}.stage.state() === 'run'`, 60000); await mine(); const e = await st(); ok(e.p.join() === d.p.join() && e.rams === 1, 'a refresh in the middle of it: the same press, not one more'); ok(e.rt > 0 || e.t > d.p[0] + 300, `it runs on where it was (${e.rt} ticks left)`);
    await P.waitFor(`${R}.t > ${e.t + 20}`, 20000); const f = await st(); ok(await P.ev(`${G}.stage.drop()`), 'the graphics are lost'); ok(await P.waitFor(`${G}.stage.gl().back > 0 && ${R}.t > ${f.t + 60}`, 60000), 'they come back, the run goes on'); ok((await st()).p.join() === d.p.join(), 'with the same press');
    const s = await P.st(), at = await P.node(s); await P.ev(`${G}.stage.hands(true, 'worst')`); await P.over(); await P.says('/FIRST SCORE|PASSED|RECORD|TO GO|COUNTED|CHECKED/', 40000); const D = await P.result(`${at.code}_${s.matchId}`), done = await P.node(s), J = judge(done.node), o = D && D.o && D.o[P.pid];
    ok(done.node.l.split('.').length === 2 && J.ok && J.held === '' && o && o.sc === J.R.score, `THE JUDGE replays the press: ${J.ok ? J.R.score : J.why} points = the phone's`);
    await P.tap('.bb-final .final-bar'); await P.waitFor(`${G}.state().matchId !== '${s.matchId}' && ${G}.stage.state() === 'run'`, 20000); const g = await st(); ok(g.p.length === 0 && g.rg < 7 && !(await P.ev(on)), 'PLAY AGAIN: no button, no press'); ok(!P.errs.length, `no page error${P.errs.length ? `: ${P.errs.join(' | ').slice(0, 300)}` : ''}`); await P.close();
  },
  async board() {
    const P = await phone('BENNO'); await P.owner(); const now = Date.now(), T = 'abcdefghijkmnpqrstuvwxyz', wk = weekKey(now);
    // forty players on the board of all, three of them friends (a test's own names, on the emulator)
    const seedOf = async (i, name, v, friend) => { const pid = `pbbt${T[Math.floor(i / 24)]}${T[i % 24]}${'q'.repeat(6)}`; await dbPut(`profiles/${pid}`, { n: name, a: ['bolt', 'cat', 'ghost', 'moon'][i % 4], c: ['cyan', 'pink', 'gold', 'green'][i % 4], m: 9, x: 400 * i }); await dbPut(`lb/${BOARD}/all/${pid}`, v); await dbPut(`lb/${BOARD}/${wk}/${pid}`, v); await dbPut(`pstats/${pid}`, { b: { [BOARD]: { a: v } } }); if (friend) await dbPut(`pfr/${P.pid}/f/${pid}`, now - i * 1000); };
    await dbPut(`lb/${BOARD}`, null); await dbPut(`pstats/${P.pid}/g/prism`, { p: 5 });   // (listed: a player from before)
    // (P4I-2: the course is the server's, a new one every time; whoever always takes the worse gate scored 1,714 to 17,227 on 120 of them: BILL + the dozen stand below all of that, everybody else far above it)
    const [LOW, MID, TOP] = [1100, 60000, 160000]; await Promise.all([seedOf(0, 'BILL', LOW, true), seedOf(1, 'MAXIMILIANNA', MID, true), seedOf(2, 'KIM', TOP, true), ...Array.from({ length: 37 }, (_, i) => seedOf(3 + i, `PLAYER${i + 1}`, i < 12 ? 400 + i * 50 : MID + i * 1300, false))]);
    await sleep(500); await P.play(); await P.touch(); const W = `[...document.querySelectorAll('.bb-app .is-rival')].map(x => x.textContent).join('')`;
    ok(await P.waitFor(`/^BILL · [\\d,]+ TO GO$/.test(${W})`, 60000), `during the run, in the place of SCORE: “${await P.ev(W)}”`); await P.shot('p4a-countdown.png');
    ok(P.line.calls.filter(c => c.api === 'profile' && /"table"/.test(c.body)).length === 1, 'the names were asked ONCE, as the run starts');
    ok(await P.waitFor(`${W} === 'PASSED BILL'`, 60000), 'then PASSED BILL'); await P.shot('p4a-passed.png');
    ok(await P.over() && await P.says('/^NEW RECORD · PASSED BILL$/', 40000), `the card, once the server agrees: “${await P.text()}”`); await sleep(400); await P.shot('p4a-end-passed.png'); const mine = (await dbGet(`pstats/${P.pid}`)).b[BOARD].a;
    // YOUR TABLE from the end card
    await P.tap('.bb-fin-board'); ok(await P.waitFor("document.querySelectorAll('.bb-board .eb-list li').length === 10", 15000), 'BOARD on the end card → GLOBAL TOP 10'); await sleep(500); await P.shot('p4a-global.png');
    await P.tap('.bb-board .eb-tick'); ok(await P.waitFor("document.querySelector('.bb-board .eb-k').textContent === 'YOUR FRIENDS' && document.querySelectorAll('.bb-board .eb-list li').length === 4", 15000), 'FRIENDS ONLY → YOUR TABLE: the three friends + you'); await sleep(500); await P.shot('p4a-table.png');
    const tb = await P.ev("[...document.querySelectorAll('.bb-board .eb-list li')].map(l => [l.className, l.querySelector('.eb-v').textContent])"); ok(tb.map(x => Number(x[1].replace(/\D/g, ''))).join() === `${TOP},${MID},${mine},${LOW}` && tb[2][0] === 'is-me', `in their order, my own row marked (${tb.map(x => x[1]).join(' · ')})`);
    await P.tap('.bb-board .sh-x'); await sleep(500); await P.tap('.bb-final .bb-fin-city'); ok(await P.waitFor(`!${S}.code && ${UP}`, 30000), 'CITY → the city');
    // THE BOARD: its tab, on my own row
    await P.ev(`import('/js/store.js').then(m => m.setState({ view: 'board', boardGame: 'botblitz', boardBoard: null, boardPeriod: null }))`); ok(await P.waitFor("!!document.querySelector('.bd-row.is-me')", 20000), 'THE BOARD has the tab, my row is on it'); await sleep(1800); await P.shot('p4a-board.png');
    const seen = await P.ev(`(() => { const R = [...document.querySelectorAll('.bd-row')], i = R.findIndex(r => r.classList.contains('is-me')), box = e => { const r = e.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!x && (e === x || e.contains(x)); }; return { i, me: box(R[i]), up: i > 0 && box(R[i - 1]) }; })()`); ok(seen.i > 10 && seen.me && seen.up, `it opens on my own row (the ${seen.i + 1}th), the player above me in sight`);
    const Q = await phone('STRANGER'); await Q.ev(`import('/js/store.js').then(m => m.setState({ view: 'board', boardGame: 'botblitz', boardBoard: null, boardPeriod: null }))`); await Q.waitFor("!!document.querySelector('.nt-tab')", 20000); await sleep(800); ok(!(await Q.ev("/BOT BLITZ/i.test(document.body.innerText)")), 'a stranger has no such tab'); await Q.close();
    ok(!P.errs.length, `no page error${P.errs.length ? `: ${P.errs.join(' | ').slice(0, 300)}` : ''}`); await P.close();
  },
  async rules() {
    const P = await phone('RULER'); await P.owner(); let asked = 0; P.line.fake = body => (/"bbGo":""/.test(body) && !asked++ ? { ok: false, code: 'old_rules', rs: 99 } : null);
    const from = await P.ev('performance.timeOrigin'); await P.ev("import('/js/config.js').then(c => c.setOwnerPhone(true)).then(() => import('/js/host.js')).then(H => { H.playSolo('botblitz'); })");
    ok(await P.waitFor(`performance.timeOrigin !== ${from} && !!window.__arcade`, 60000), 'ANOTHER RULES VERSION: the page is loaded again BEFORE the run'); P.line.fake = null; await P.ev("import('/js/config.js').then(c => c.setOwnerPhone(true))");
    ok(await P.ready(), '… and the game stands there again, on its title, not a step played');
    // THE SWITCH OFF
    await dbPut('testBotblitzCounts', false); await P.touch(); ok(await P.over() && await P.says('/^NOT COUNTED · BOARD CLOSED$/', 40000), `THE SWITCH OFF: “${await P.text()}”`); ok((await plays(P.pid)) === 0 && !(await dbGet(`pstats/${P.pid}/b/${BOARD}`)), 'nothing is written'); await dbPut('testBotblitzCounts', null);
    // HELD: the stamp is an hour old when the log arrives
    const s = await P.st(); await P.tap('.bb-final .final-bar'); await P.waitFor(`${G} && ${G}.state().matchId !== '${s.matchId}' && ${G}.state().net === 'ok'`, 30000); const h = await P.st(), at = await P.node(h); await dbPut(`rooms/${at.code}/bb/${h.matchId}/${P.uid}/go`, at.node.go - 3_600_000);
    ok(await P.over() && await P.says('/^YOUR SCORE IS BEING CHECKED$/', 40000), `LATE: held, never refused: “${await P.text()}”`); await P.shot('p4a-held.png');
    const held = Object.values((await dbGet('ffheld')) || {}).find(x => x.pid === P.pid); ok(held && held.g === 'botblitz' && held.f > 0, `the owner’s HELD LIST has it: ${held && held.f} points, ${held && held.why}`); await dbPut('ffheld', null);
    ok(!P.errs.length, `no page error${P.errs.length ? `: ${P.errs.join(' | ').slice(0, 300)}` : ''}`); await P.close();
  },
};
await dbPut('testBotblitzCounts', null);   // (a run stopped half-way may have left THE SWITCH off; `rules` + `line` never run at the same time on one database)
try { for (const k of only) { console.log(`— ${k}`); await scene[k](); } } catch (e) { fails.push(`stopped: ${e && e.stack}`); console.log('FAIL', e); } finally { await b.close(); }
console.log(fails.length ? `FAILED ${fails.length} of ${n}\n${fails.join('\n')}` : `ALL ${n} OK`); process.exitCode = fails.length ? 1 : 0;
