// BOT BLITZ P4D — A FRIEND OPENS THE PRIVATE TEST LINK, end to end on the LOCAL EMULATORS (NEVER THE LIVE SITE): docs/botblitz.md "THE PRIVATE TEST".
//   player   he has a player here: JOIN AS BILL? → JOIN → YOU'RE IN → the game's card → PLAY NOW → a run → the row on the board, the kept run · the secret left the address at once, and nothing of it stays
//   new      no player: I'M NEW → the usual sign-up → in by itself (written down BEFORE anything says YOU'RE IN) → PLAY NOW · the link again: the card at once · another visit: BOT BLITZ · TEST in the PLAY list + its tab
//   back     no player, but he plays here already: BRING YOUR CARD → his own player joins, no second one
//   off      switched off, wrong, empty: the same friendly words, then the normal site · a stranger's phone asks for nothing new · no signal: his link still works
//   left     a run he leaves half-way (back to the city): kept as LEFT at the second he was at · the phone that can't draw any more: a clear line, back to the game's card, LEFT, nothing counted
//   node tests/integration/e2e-botblitz-friend.mjs "<chromium>" [outDir] [--only=player,new,back,off,left]      (E2E_BASE · E2E_DB = other ports)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { planned } from './kit/planned.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { BOARD } from '../../js/games/botblitz/lines.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', DB = process.env.E2E_DB || 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(DB)) throw new Error('the emulator only');
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null, only = ((argv.find(a => a.startsWith('--only=')) || '').split('=')[1] || 'player,new,back,off,left').split(','); if (OUT) mkdirSync(OUT, { recursive: true });
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json()), dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms)), fails = []; let n = 0; const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); };
const PLAN = { player: 11, new: 10, back: 4, off: 9, left: 8 }; planned('e2e-botblitz-friend', only.reduce((s, k) => s + PLAN[k], 0), () => n);
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && window.__arcade.state.ready && !!window.__arcade.state.uid', S = 'window.__arcade.state', G = 'window.__bbGame';
const link = async (o = {}) => { const s = randomBytes(24).toString('base64url'); await dbPut('gtest/botblitz', { s, k: 1, n: 0, at: Date.now(), ...o }); return s; };
/** what the top sheet says, in one line */
const TOP = "[...document.querySelectorAll('.sh.is-in:not(.is-out)')].slice(-1).map(e => e.innerText.replace(/\\s+/g, ' ')).join('') || ''";

async function phone(name, { slot = `f${Math.random().toString(36).slice(2, 7)}` } = {}) {
  const ctx = await b.createBrowserContext(), p = await noticeSeen(await ctx.newPage()), errs = [], said = [], calls = [], urls = []; let dead = null;
  p.on('pageerror', e => errs.push(String(e.message || e))); p.on('console', m => said.push(m.text()));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: OUT ? 3 : 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((s, who) => { try { localStorage.setItem('nd:entered', '1'); if (who && !localStorage.getItem(`na:${s}:profile`)) localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: who, color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true, sfxOff: true })); } catch { /* fine */ } }, slot, name);
  await p.setRequestInterception(true); p.on('request', q => { urls.push(q.url().split('#')[0] + JSON.stringify(q.headers()));   // (what stands behind the # is never sent)
     const body = q.postData() || ''; if (/\/api\//.test(q.url())) calls.push(body); if (dead && dead.test(body)) return void q.abort('failed').catch(() => {}); q.continue().catch(() => {}); });
  const waitFor = async (js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(50); } return false; };
  const P = { p, errs, said, calls, urls, waitFor, slot, ev: js => p.evaluate(js), lose: re => { dead = re; }, close: () => ctx.close(), shot: async f => { if (OUT) { await sleep(450); await p.screenshot({ path: join(OUT, f) }); } } };
  P.open = async (hash = '') => { await p.goto('about:blank'); await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2&bbauto=worst${hash}`, 'e2e-botblitz-friend.mjs'), { waitUntil: 'domcontentloaded' }); };
  P.tap = async (re, sel = 'button') => { const where = () => p.evaluate((src, q) => { const t = [...document.querySelectorAll('.sh.is-in:not(.is-out)')].slice(-1)[0] || document, el = [...t.querySelectorAll(q)].find(x => new RegExp(src).test(x.innerText)); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const c = el.getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2, c.height]; }, re.source, sel); let r = await where(); if (!r) return 0; for (let i = 0, still = 0; i < 40 && still < 3; i++) { await sleep(120); const n = await where(); if (!n) return 0; still = n[1] === r[1] ? still + 1 : 0; r = n; }   /* (a card still sliding in: its button is not where it was) */ await p.touchscreen.tap(r[0], r[1]); return r[2]; };
  P.says = (re, ms) => waitFor(`${re}.test(${TOP})`, ms); P.top = () => p.evaluate(TOP);
  P.pid = async () => dbGet(`uids/${await p.evaluate(`${S}.uid`)}`); P.players = async () => Object.keys((await dbGet('profiles')) || {}).length;
  P.play = async () => { const h = await P.tap(/PLAY NOW/); const at = await waitFor(`!!${G} && ${G}.stage.state() === 'open' && !document.querySelector('.game-start, .gs-on') && !document.getElementById('boot')`, 60000); return h && at; };
  P.run = async () => { for (let i = 0; i < 40; i++) { await p.touchscreen.tap(195, 560); if (await waitFor(`${G} && ${G}.stage.state() !== 'open'`, 700)) break; } return waitFor(`${G} && ${G}.state().over && ${G}.stage.shown()`, 300000); };
  /** the secret: in the address, in this phone's storage, in what the page said or asked for (but for the three calls that carry it to the server) */
  P.leaks = async s => { const at = await p.evaluate(k => ({ url: location.href, hist: history.state ? JSON.stringify(history.state) : '', ls: JSON.stringify({ ...localStorage }), ss: JSON.stringify({ ...sessionStorage }), dom: document.documentElement.outerHTML, k }), s); return [...Object.entries(at).filter(([k, v]) => k !== 'k' && String(v).includes(s)).map(x => x[0]), ...(said.some(x => x.includes(s)) ? ['console'] : []), ...(urls.some(x => x.includes(s)) ? ['a request'] : []), ...(calls.filter(x => x.includes(s) && !/"action":"test(Look|Join)"/.test(x)).length ? ['a call'] : [])]; };
  return P;
}

const scene = {
  async player() {
    const X = await phone('BILL'); await X.open(); await X.waitFor(UP, 60000); let pid = null; for (let i = 0; i < 60 && !pid; i++) { pid = await X.pid(); await sleep(200); }
    const s = await link(), t0 = Date.now(); await X.open(`#test=${s}`); ok(await X.says(/BOT BLITZ PRIVATE TEST/), 'the card stands'); const early = await X.ev("!!document.getElementById('boot') || !(window.__district && window.__district.harbor() && window.__district.harbor().shown)"); console.log(`     the card after ${Date.now() - t0} ms, before the city: ${early}`);
    ok(!(await X.ev('location.href')).includes('test='), 'the secret left the address bar at once'); ok(/JOIN AS BILL\?/.test(await X.top()), 'JOIN AS BILL?'); await X.shot('friend-1-join-as.png');
    const h = await X.tap(/^JOIN$/); ok(h >= 52, `JOIN is ${h} px high`); ok(await X.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", 40000), 'BOT BLITZ’s own card with PLAY NOW'); ok(!!(await dbGet(`gtest/botblitz/in/${pid}`)), 'the server wrote him down'); ok(/YOUR TEST RUNS ARE SAVED FOR 30 DAYS\s*SO BEN CAN MAKE THE GAME BETTER/.test(await X.top()), 'what happens to his runs'); await X.shot('friend-3-card.png');
    ok((await X.leaks(s)).length === 0, `nothing of the secret stays on the phone (${await X.leaks(s)})`); ok(await X.play(), 'PLAY NOW → the game'); await X.shot('friend-4-game.png'); await X.run();
    let row = null, kept = null; for (let i = 0; i < 80 && !(row && kept && kept.st === 'counted'); i++) { row = await dbGet(`pstats/${pid}/b/${BOARD}`); kept = Object.values((await dbGet(`bbrun/r/${pid}`)) || {})[0]; await sleep(250); }
    ok(!!row && !!kept && kept.st === 'counted' && kept.sc === row.a, `the row on the board + the kept run (${row && row.a} · ${kept && kept.st})`); ok(X.errs.length === 0, `no page error (${X.errs.slice(0, 2)})`); await X.close();
  },
  async new() {
    const s = await link(), X = await phone(''); const before = await X.players(); await X.open(`#test=${s}`); ok(await X.says(/HAVE YOU PLAYED ON NEON SPEAKEASY BEFORE\?/), 'no player here: he is asked first'); await X.shot('friend-new-1-ask.png');
    await X.tap(/I’M NEW/); ok(await X.says(/CALLSIGN/), 'I’M NEW: the usual sign-up'); await X.shot('friend-new-2-signup.png'); await X.p.type('.tl-sign .input-name', 'KIM'); await X.p.evaluate(() => document.activeElement.blur()); let first = 0; X.lose(/testJoin/); await X.tap(/JOIN THE TEST/);
    ok(await X.says(/NO CONNECTION/), 'the server didn’t answer: never YOU’RE IN'); ok(!(await X.ev("!!document.querySelector('.nd-card-sheet')")), 'and no PLAY NOW'); await X.shot('friend-no-connection.png'); X.lose(null); await X.tap(/TRY AGAIN/); ok(await X.says(/YOU’RE IN/), 'YOU’RE IN'); first = Object.keys((await dbGet('gtest/botblitz/in')) || {}).length; ok(first === 1, 'written down already'); await X.shot('friend-2-youre-in.png');
    ok(await X.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", 40000), 'the card with PLAY NOW'); ok(await X.players() === before + 1, 'one new player, not two');
    const joins = () => X.calls.filter(c => /testJoin/.test(c)).length, was = joins(); await X.open(`#test=${s}`); ok(await X.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", 40000) && joins() === was, 'the link again: simply the card');
    await X.open(); await X.waitFor(UP, 60000); await X.waitFor("import('/js/config.js').then(c => c.isOwnerTest('botblitz'))", 20000); await X.p.evaluate(() => document.querySelector('.nd-tab-play').click()); ok(await X.waitFor("/BOT BLITZ · TEST/.test((document.querySelector('.nd-shelf-row[data-game=\"botblitz\"]') || {}).innerText)", 15000), 'the next visit: BOT BLITZ · TEST in the PLAY list'); await X.shot('play-list.png');
    await X.close();
  },
  async back() {
    const A = await phone('REGULAR'); await A.open(); await A.waitFor(UP, 60000); let pid = null; for (let i = 0; i < 60 && !pid; i++) { pid = await A.pid(); await sleep(200); } await A.waitFor(`!!localStorage.getItem('na:${A.slot}:pkey')`, 15000); const key = await A.ev(`JSON.parse(localStorage.getItem('na:${A.slot}:pkey'))`); await A.close();
    const s = await link(), X = await phone(''), before = await X.players(); await X.open(`#test=${s}`); await X.says(/I PLAY HERE ALREADY/); await X.tap(/I PLAY HERE ALREADY/); ok(await X.waitFor("!!document.querySelector('.byc-bring.is-in .byc-in')"), 'BRING YOUR CARD'); await X.shot('friend-back-2-bring.png');
    await X.p.type('.byc-bring .byc-in', String(key)); await X.tap(/BRING MY CARD/); ok(await X.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", 40000), 'then it goes on by itself, to PLAY NOW'); ok(!!(await dbGet(`gtest/botblitz/in/${pid}`)), 'his own player is the tester'); ok(await X.players() === before, 'no second player'); await X.close();
  },
  async off() {
    const s = await link(), X = await phone('SAM'); await dbPut('gtest/botblitz', { k: 1, n: 0, at: Date.now(), left: Date.now() });
    for (const [bad, why] of [[s, 'switched off'], [s.replace(/.$/, c => (c === 'A' ? 'B' : 'A')), 'wrong'], ['', 'empty']]) { await X.open(`#test=${bad}`); ok(await X.says(/THIS TEST LINK IS OFF ASK BEN FOR A NEW ONE\./), `${why}: THIS TEST LINK IS OFF. ASK BEN FOR A NEW ONE.`); if (bad === s) await X.shot('friend-off.png'); }
    await X.tap(/^OK$/); ok(await X.waitFor(`${UP} && !document.querySelector('.sh') && !document.getElementById('boot')`, 60000), 'then the normal site'); ok((await X.leaks(s)).length === 0, 'the old secret stays nowhere');
    await X.open(); ok(await X.waitFor(UP, 60000) && !(await X.ev("!!document.querySelector('.tl-sheet')")), 'the next visit: no card');
    const Y = await phone('STRANGER'); await Y.open(); await Y.waitFor(UP, 60000); await sleep(2500); await Y.p.evaluate(() => document.querySelector('.nd-tab-play').click()); await Y.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row')", 15000);
    ok(!(await Y.ev("!!document.querySelector('.nd-shelf-row[data-game=\"botblitz\"]') || /BOT BLITZ/.test(document.body.innerText)")), 'a STRANGER: no row'); await Y.p.evaluate(() => { document.querySelector('.sh-x').click(); }); await Y.ev("import('/js/store.js').then(m => m.setState({ view: 'board' }))"); await Y.waitFor("!!document.querySelector('.board-screen, .bd-screen, [class*=nt-tab]')", 20000); await sleep(800);
    ok(!(await Y.ev('/BOT BLITZ/.test(document.body.innerText)')), 'no tab'); ok(!Y.urls.some(u => /test-link|\/botblitz\//.test(u.slice(0, 200))) && !Y.calls.some(c => /testLook|testJoin|bbGo/.test(c)), 'and his phone asks for nothing new'); await X.close(); await Y.close();
  },
  async left() {
    const X = await phone('LEO'); await X.open(); await X.waitFor(UP, 60000); let pid = null; for (let i = 0; i < 60 && !pid; i++) { pid = await X.pid(); await sleep(200); }
    await dbPut('gtest/botblitz', { k: 1, n: 1, at: Date.now(), in: { [pid]: { at: Date.now(), k: 1 } } }); const rows = async () => Object.values((await dbGet(`bbrun/r/${pid}`)) || {}).sort((a, c) => a.n - c.n);
    const CARD = "!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", card = async () => { await X.waitFor("import('/js/config.js').then(c => c.isOwnerTest('botblitz'))", 20000); await X.waitFor("!!window.__nsGameCard && window.__nsGameCard('botblitz')", 20000); return X.waitFor(CARD, 20000); };
    const go = async () => { await X.waitFor("!!document.querySelector('.nd-card-sheet .nd-top3, .nd-card-sheet .nd-pv-top, .nd-card-sheet .nd-card-help')", 5000); await sleep(1500); await X.play();   // (the top three has come in: the card has its size)
      for (let i = 0; i < 20; i++) { await X.p.touchscreen.tap(195, 560); if (await X.waitFor(`${G} && ${G}.stage.state() === 'run' && ${G}.stage.run().t > 60`, 2500)) return true; } return false; };
    await X.open(); await X.waitFor(UP, 60000); ok(await card() && await go(), 'a run goes'); const t = await X.ev(`${G}.stage.run().t`); let R = []; for (let i = 0; i < 40 && !R.length; i++) { R = await rows(); await sleep(250); } ok(R.length === 1 && R[0].st === 'open', 'its row is open');
    await X.ev("import('/js/room.js').then(m => { m.leaveRoom(); return 1; })"); await X.waitFor(`!${S}.code && ${UP}`, 30000);
    ok(await card() && await go(), 'he leaves half-way, a new run goes'); for (let i = 0; i < 40; i++) { R = await rows(); if (R.length === 2 && R[0].st === 'left') break; await sleep(250); } ok(R.length === 2 && R[0].st === 'left' && Math.abs((R[0].lt || 0) - t) < 400, `the first is LEFT, at the second he was at (${R[0] && R[0].st} · tick ${R[0] && R[0].lt} · ${t})`);
    await X.ev("(() => { HTMLCanvasElement.prototype.getContext = function () { return null; }; document.querySelector('.bb-canvas').dispatchEvent(new Event('webglcontextlost', { cancelable: true })); return 1; })()");
    ok(await X.waitFor("/STOPPED DRAWING/.test((document.querySelector('.bb-broke') || {}).innerText)", 40000), 'no graphics any more: a clear line'); await X.shot('lost-for-good.png'); await X.tap(/^BACK$/, '.bb-broke button'); ok(await X.waitFor(CARD, 40000), 'back to the game’s card');
    ok(!(await dbGet(`pstats/${pid}/b/${BOARD}`)) && (await rows()).every(x => x.st === 'left' || x.st === 'open'), 'nothing is counted'); ok(X.errs.length === 0, `no page error (${X.errs.slice(0, 2)})`); await X.close();
  },
};
let bad = 0; for (const k of only) { console.log(`— ${k}`); try { await scene[k](); } catch (e) { bad++; fails.push(`${k}: ${e.message}`); console.log('FAIL', k, e.message); } }
await b.close(); console.log(fails.length ? `\n${fails.length} FAILED\n${fails.join('\n')}` : `\nALL ${n} OK`); process.exit(fails.length || bad ? 1 : 0);
