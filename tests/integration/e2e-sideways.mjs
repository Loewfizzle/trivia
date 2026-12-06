// SIDEWAYS — THE HIDDEN CARTRIDGE (P4A), end to end on the LOCAL EMULATORS (NEVER THE LIVE SITE): docs/sideways.md "THE GAME" · "THE PROOF"
// · "THE SWITCH" (FREEFALL F4A's e2e is the pattern)
//   1. a STRANGER: SIDEWAYS is a game BEING BUILT — not on the shelf, PLAY NOW refuses it
//   2. THE OWNER'S LIVE TEST (on the emulators testAdmins/{pid}): PLAY NOW → the stage in the console's frame, the title (TAP TO DRIVE)
//   3. THE TAP → GO (the SERVER's time) → the seed = hash(code + matchId + GO) (the title stood on a stand-in), tick 0 = GO + 600 ms; a
//      ghost drives (`&swbot=` — this page only); the proof node fills with server-stamped chunks; OUT → `e` → the console's podium
//      (the DRIFT logo, OFF THE ROAD or HIT A CAR (P4C), the number, CORNERS, N PERFECTS, PLAY AGAIN in the violet) + THE END-SCREEN BOARD's slot
//   4. THE JUDGE (the server's own replay of the node) == the phone's run · THE SWITCH OFF: WOULD COUNT, nothing written outside rooms/
//   5. THE SWITCH ON (the emulators' flip testSidewaysCounts): PLAY AGAIN (a new match, the stage kept warm) → a run → COUNTED: the board row
//   node tests/integration/e2e-sideways.mjs "<chromium>" [outDir]
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { verifyRun } from '../../api/_lib/sideways.js';
import { logFromChunks, chunkTimes, START_LEAD_MS } from '../../js/games/sideways/proof.js';
import { seedOf } from '../../js/games/sideways/logic.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
if (OUT) mkdirSync(OUT, { recursive: true });
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [];
let n = 0;
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); };
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && window.__arcade.state.ready && !!window.__arcade.state.uid';
const S = 'window.__arcade.state', G = 'window.__swGame', ST = 'window.__swStage';

async function phone(slot, bot = 'decent') {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  if (process.env.SW_DEBUG) p.on('console', m => console.log(`   [${m.type()}] ${m.text().slice(0, 240)}`));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'DRIFTER', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true, sfxOff: true })); } catch { /* fine */ } }, slot);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(60); } return false; };
  const open = async () => { await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2&when=2026-11-10T20:30&swbot=${bot}`, 'e2e-sideways.mjs'), { waitUntil: 'domcontentloaded' }); if (!await waitFor(UP, 60000)) throw new Error('the city never came up'); };
  await open();
  const shot = async name => { if (OUT) await p.screenshot({ path: join(OUT, name) }); };
  return { p, ev: js => p.evaluate(js), waitFor, open, shot, errs, close: () => ctx.close() };
}
const pidOf = async P => { const uid = await P.ev(`${S}.uid`); for (let i = 0; i < 60; i++) { const pid = await dbGet(`uids/${uid}`); if (pid) return { uid, pid }; await sleep(250); } return { uid, pid: null }; };
const snap = async pid => JSON.stringify([await dbGet(`pstats/${pid}`), await dbGet(`profiles/${pid}`), await dbGet('lb/sideways-solo'), await dbGet(`ppriv/${pid}`)]);
const toFinal = (P, ms = 60000) => P.waitFor(`${S}.game && ${S}.game.phase === 'final' && !!document.querySelector('.sw-final .sw-fin .sw-ec-n')`, ms);

try {
  await dbPut('testSidewaysCounts', null);
  // ---- 1. a STRANGER
  const P = await phone(`sw${Date.now() % 100000}`);
  const { uid, pid } = await pidOf(P);
  ok(!!pid, 'the phone has its profile');
  ok(await P.ev("import('/js/config.js').then(c => !c.isPlayable('sideways') && !c.isOwnerTest('sideways') && c.GAMES.some(g => g.id === 'sideways' && g.preview && !g.playable))"), 'a stranger: SIDEWAYS is a game BEING BUILT — not playable, never a TEST');
  ok(await P.ev("import('/js/host.js').then(m => m.playSolo('sideways'))") === false && !(await P.ev(`${S}.code`)), '… PLAY NOW refuses it: nobody else can start it');
  // ---- 2. THE OWNER
  await dbPut(`testAdmins/${pid}`, true);
  await P.ev('sessionStorage.clear()');
  await P.open();
  ok(await P.waitFor("import('/js/config.js').then(c => c.isOwnerTest('sideways'))", 20000), 'THE OWNER\'s phone: the server\'s yes → SIDEWAYS is his to test');
  ok(await P.ev("import('/js/host.js').then(m => m.playSolo('sideways'))") !== false, 'the owner\'s PLAY NOW starts it');
  ok(await P.waitFor(`${S}.game && ${S}.game.id === 'sideways' && !!document.querySelector('.sw-game canvas.sw-canvas') && !!${G} && !!${ST}`, 40000), 'PLAY NOW → the game\'s own screen: the stage in the console\'s frame');
  const g = await P.ev(`({ code: ${S}.code, m: ${S}.game.matchId, mode: ${S}.game.mode, phase: ${S}.game.phase })`);
  ok(g.mode === 'solo' && g.phase === 'play', `a SOLO run, playing (match ${g.m})`);
  const before = await snap(pid);
  // ---- 3. THE TAP (the ghost's start) → GO → the run
  ok(await P.waitFor(`${G}.state().proven && ${G}.state().go > 0`, 30000), 'the start → GO: the run is PROVEN');
  const gs = await P.ev(`${G}.state()`);
  let node = await dbGet(`rooms/${g.code}/sw/${g.m}/${uid}`);
  ok(node && node.go === gs.go, 'GO = the SERVER\'s time in the proof node (rooms/{CODE}/sw/{matchId}/{uid}/go)');
  const seed = seedOf(g.code, g.m, node.go);
  ok(await P.waitFor(`${ST}.seed() === '${seed}'`, 5000), `the run's seed = hash(code + matchId + GO) — picked AFTER the tap, laid behind THE DIP (${seed})`);
  await P.shot('p4a-cartridge-run.png');
  ok(await P.waitFor(`${ST}.state() === 'end' || ${ST}.state() === 'crash'`, 240000), 'the ghost drives to its OUT');
  const res = await P.ev(`${ST}.result()`);
  ok(await toFinal(P), 'OUT → `e` → the host\'s step → the console\'s podium with SIDEWAYS\'s body');
  node = await dbGet(`rooms/${g.code}/sw/${g.m}/${uid}`);
  const L = logFromChunks(node.c), T = chunkTimes(node.c);
  ok(L && T && T.length >= 1 && node.e && node.e.c === res.corners, `THE PROOF: ${T ? T.length : 0} server-stamped chunks, ${L ? L.log.length : 0} events, then the end (e.c ${node.e && node.e.c})`);
  if (T && T.length) { const lag = T.map(k => k.at - (node.go + START_LEAD_MS + k.t1 * 1000 / 60)); ok(Math.max(...lag) < 2500, `… each chunk on the clock (its last event at most ${Math.round(Math.max(...lag))} ms before its arrival)`); }
  const v = verifyRun({ code: g.code, matchId: g.m, node });
  ok(v.ok && v.corners === res.corners && v.perfects === res.perfects && v.outTick === res.outTick && v.hash === res.hash, `THE JUDGE == the phone's run: ${v.corners} corners · ${v.perfects} perfects · out at ${v.outTick}${v.ok ? '' : ` — refused: ${v.why}`}`);
  // P4D — HOT STREAK: the host's judged row carries BEST STREAK (`s` = the judge's replay = the phone's own), the podium says it from 3
  {
    const row = await P.ev(`(${S}.game.results || {})['${uid}'] || null`), sk = await P.ev("(document.querySelector('.sw-fin .sw-ec-sk') || {}).textContent || ''");
    const want = res.streak >= 3 ? `BEST STREAK ${res.streak}` : '';
    ok(v.streak === res.streak && (row && (row.s || 0)) === res.streak && sk === want, `HOT STREAK: the judge's ${v.streak} = the phone's ${res.streak} = the row's s ${row && row.s} → the podium "${sk || '(hidden under 3)'}"`);
  }
  const fin = await P.ev("({ t: document.querySelector('.sw-fin .sw-ec-cause').textContent, n: document.querySelector('.sw-fin .sw-ec-n').textContent, pf: document.querySelector('.sw-fin .sw-ec-pf').textContent, logo: !!document.querySelector('.sw-final .sw-kick .sw-ec-logo-img'), bar: (document.querySelector('.sw-final .final-bar') || {}).textContent || '', eb: !!document.querySelector('.sw-final .eb') })");
  ok((fin.t === 'OFF THE ROAD' || fin.t === 'HIT A CAR') && fin.n === String(res.corners) && /^\d+ PERFECTS?$/.test(fin.pf) && fin.logo && /PLAY AGAIN/.test(fin.bar), `the podium: the DRIFT logo · ${fin.t} · ${fin.n} · ${fin.pf} · ${fin.bar.trim()}`);
  ok(fin.eb, 'THE END-SCREEN BOARD\'s block is in the frame (END_BOARD)');
  await P.shot('p4a-cartridge-end.png');
  // ---- 4. THE SWITCH OFF
  if (res.corners > 0) {
    ok(await P.waitFor("/^WOULD (NOT )?COUNT/.test(document.querySelector('.sw-fin .sw-ec-would').textContent)", 25000), 'the server\'s answer arrives: the would-be line');
    const would = await P.ev("document.querySelector('.sw-fin .sw-ec-would').textContent");
    ok(new RegExp(`^WOULD COUNT · ${res.corners} CORNERS · \\+\\d+ XP`).test(would), `THE SWITCH is OFF: "${would}" — the server's own corners = the phone's`);
    await sleep(1500);
    ok(await snap(pid) === before, 'nothing written: pstats, the profile, the board, the private node unchanged');
  }
  // ---- 5. THE SWITCH ON (the emulators' flip): PLAY AGAIN → a run → COUNTED
  await dbPut('testSidewaysCounts', true);
  await P.ev("(() => { const b = document.querySelector('.sw-final .final-bar') || [...document.querySelectorAll('.sw-final button')].find(x => /PLAY AGAIN/.test(x.textContent)); b.click(); })()");
  ok(await P.waitFor(`${S}.game && ${S}.game.matchId !== '${g.m}' && ${S}.game.phase === 'play' && ${ST}.state() === 'ready'`, 30000), 'PLAY AGAIN → a NEW match, back on the title (the stage kept warm)');
  const m2 = await P.ev(`${S}.game.matchId`);
  await P.ev(`${ST}.start()`);
  ok(await P.waitFor(`${ST}.state() === 'end'`, 240000) && await toFinal(P), 'the second run → its podium');
  const res2 = await P.ev(`${ST}.result()`);
  if (res2.corners > 0) {
    // (THE BOARD lists a player from the 3rd COUNTED PLAY — so a first counted run shows in the player's own record + the server's answer)
    let rec = null;
    for (let i = 0; i < 60 && !rec; i++) { const st = await dbGet(`pstats/${pid}`); if (st && JSON.stringify(st).includes('sideways-solo')) rec = st; else await sleep(500); }
    ok(!!rec && await snap(pid) !== before, `THE SWITCH ON: the run is COUNTED — the player's record holds sideways-solo (match ${m2}, ${res2.corners} corners)`);
    ok(await P.waitFor("/^(NEW BEST|YOUR BEST [0-9])/.test(document.querySelector('.sw-fin .sw-ec-best').textContent) && !document.querySelector('.sw-fin .sw-ec-would').textContent", 25000), `… the end screen says ${await P.ev("document.querySelector('.sw-fin .sw-ec-best').textContent")} — no WOULD COUNT line`);
  }
  ok(!P.errs.length, `no page error (${P.errs.slice(0, 2).join(' | ')})`);
  await P.close();
} catch (e) { ok(false, `the run threw: ${(e && e.stack) || e}`); }
await dbPut('testSidewaysCounts', null);
await b.close();
console.log(`\n${n - fails.length} / ${n} checks passed${fails.length ? ` — ${fails.length} FAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
