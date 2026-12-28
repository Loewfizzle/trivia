// SIDEWAYS — THE CARTRIDGE (P4A → P5 GO-LIVE, Dec 6), end to end on the LOCAL EMULATORS (NEVER THE LIVE SITE): docs/sideways.md "THE GAME"
// · "THE PROOF" · "GO-LIVE (P5)" (FREEFALL's GO-LIVE e2e is the pattern)
//   1. a STRANGER (no owner, no flag): SIDEWAYS is PLAYABLE — the dock's PLAY → THE GAMES SHELF lists it (never · TEST; NEW on top its first
//      14 days) → its card → PLAY NOW → the stage in the console's frame, the title (TAP TO DRIVE)
//   3. THE TAP → GO (the SERVER's time) → the seed = hash(code + matchId + GO) (the title stood on a stand-in), tick 0 = GO + 600 ms; a
//      ghost drives (`&swbot=` — this page only); the proof node fills with server-stamped chunks; OUT → `e` → the console's podium
//      (the DRIFT logo, OFF THE ROAD or HIT A CAR (P4C), the number, CORNERS, N PERFECTS, PLAY AGAIN in the violet) + THE END-SCREEN BOARD's slot
//   4. THE JUDGE (the server's own replay of the node) == the phone's run · THE SWITCH ON (the code's own — THE GO-LIVE): COUNTED — results/
//      done, XP, the best on sideways-v13 = the server's replay, THE AVERAGE's day row, the streak day; the end screen's real lines
//   5. THE KILL SWITCH (the emulators' two-way flip testSidewaysCounts = false): PLAY AGAIN → a run → WOULD COUNT, nothing written
//   node tests/integration/e2e-sideways.mjs "<chromium>" [outDir]
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { verifyRun } from '../../api/_lib/sideways.js';
import { logFromChunks, chunkTimes, START_LEAD_MS } from '../../js/games/sideways/proof.js';
import { seedOf } from '../../js/games/sideways/logic.js';
import { isNew, dayKeyOf } from '../../js/core/game-order.js';
import { streakDay } from '../../js/core/streak.js';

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
  const tap = async sel => { const r = await p.evaluate(q => { const el = document.querySelector(q); if (!el) return null; const x = el.getBoundingClientRect(); return [x.left + x.width / 2, x.top + x.height / 2]; }, sel); if (!r) return null; await p.touchscreen.tap(r[0], r[1]); return r; };
  return { p, ev: js => p.evaluate(js), waitFor, open, shot, tap, errs, close: () => ctx.close() };
}
const pidOf = async P => { const uid = await P.ev(`${S}.uid`); for (let i = 0; i < 60; i++) { const pid = await dbGet(`uids/${uid}`); if (pid) return { uid, pid }; await sleep(250); } return { uid, pid: null }; };
const snap = async pid => JSON.stringify([await dbGet(`pstats/${pid}`), await dbGet(`profiles/${pid}`), await dbGet('lb/sideways-v13'), await dbGet(`ppriv/${pid}`)]);
const toFinal = (P, ms = 60000) => P.waitFor(`${S}.game && ${S}.game.phase === 'final' && !!document.querySelector('.sw-final .sw-fin .sw-ec-n')`, ms);

try {
  await dbPut('testSidewaysCounts', null);
  // ---- 1. a STRANGER: SIDEWAYS is PLAYABLE — on the shelf, its card, PLAY NOW (THE GO-LIVE, Dec 6)
  const P = await phone(`sw${Date.now() % 100000}`);
  const { uid, pid } = await pidOf(P);
  ok(!!pid, 'the phone has its profile');
  ok(await P.ev("import('/js/config.js').then(c => c.isPlayable('sideways') && !c.isOwnerTest('sideways') && c.GAMES.some(g => g.id === 'sideways' && g.playable && !g.preview && g.live === '2026-12-06'))"), 'a stranger: SIDEWAYS is PLAYABLE — no owner, no TEST (THE GO-LIVE)');
  await P.tap('.nd-tab-play');
  ok(await P.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row[data-game=\"sideways\"]')", 6000), 'a stranger: the dock\'s PLAY → THE GAMES SHELF lists SIDEWAYS');
  const row1 = await P.ev("(() => { const r = [...document.querySelectorAll('.nd-shelf-row')]; const f = document.querySelector('.nd-shelf-row[data-game=\"sideways\"]'); return { first: r[0] === f, text: f.textContent, n: r.length, isNew: !!f.querySelector('.gm-new') }; })()");
  const nPlay = await P.ev("import('/js/config.js').then(c => c.GAMES.filter(g => g.playable).length)");   // (never a number of its own: every new game made it red)
  ok(row1.n === nPlay && !/TEST/.test(row1.text), `… every playable game (${row1.n} of ${nPlay}) — SIDEWAYS never · TEST ("${row1.text.replace(/\s+/g, ' ').trim()}")`);
  const freshNow = isNew('2026-12-06', dayKeyOf(streakDay(Date.now())));
  if (freshNow) ok(row1.first && row1.isNew, `… on TOP with NEW (its first 14 days from its go-live, Dec 6)${row1.isNew ? ' · NEW' : ''}`);
  else ok(!row1.isNew, `… not NEW yet / any more: the streak day is ${dayKeyOf(streakDay(Date.now()))} (NEW from the 4 am line of Dec 6 for 14 days)`);
  await P.shot('golive-stranger-shelf.png');
  await sleep(450);   // (the shelf sheet's first moment drops a tap)
  await P.tap('.nd-shelf-row[data-game="sideways"]');
  ok(await P.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game=\"sideways\"] .nd-card-solo')", 8000), 'its row → THE GAME CARD with PLAY NOW');
  ok(await P.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game=\"sideways\"] .nd-pv-art svg')", 6000), 'its card shows THE TILE (P5B: the CHEVRONS mark — ui/game-art.js)');
  await P.shot('golive-stranger-card.png');
  await sleep(450);
  await P.tap('.nd-card-solo');
  ok(await P.waitFor(`${S}.game && ${S}.game.id === 'sideways' && !!document.querySelector('.sw-game canvas.sw-canvas') && !!${G} && !!${ST}`, 40000), 'PLAY NOW → the game\'s own screen: the stage in the console\'s frame');
  const g = await P.ev(`({ code: ${S}.code, m: ${S}.game.matchId, mode: ${S}.game.mode, phase: ${S}.game.phase })`);
  ok(g.mode === 'solo' && g.phase === 'play', `a SOLO run, playing (match ${g.m})`);
  // ---- 3. THE TAP (the ghost's start) → GO → the run
  ok(await P.waitFor(`${G}.state().proven && ${G}.state().go > 0`, 30000), 'the start → GO: the run is PROVEN');
  const gs = await P.ev(`${G}.state()`);
  let node = await dbGet(`rooms/${g.code}/sw/${g.m}/${uid}`);
  ok(node && node.go === gs.go, 'GO = the SERVER\'s time in the proof node (rooms/{CODE}/sw/{matchId}/{uid}/go)');
  const seed = seedOf(g.code, g.m, node.go);
  ok(await P.waitFor(`${ST}.seed() === '${seed}'`, 5000), `the run's seed = hash(code + matchId + GO) — picked AFTER the tap, laid behind THE DIP (${seed})`);
  await P.shot('p4a-cartridge-run.png');
  // P5B — THE MUSIC in the cartridge: the game's own player (drive-music.js), the console plays nothing over it (ownMusic); this phone's
  // MUSIC is OFF (its settings) → the song is never even fetched
  {
    const m = await P.ev(`(async () => ({ drive: !!${ST}.drive, st: ${ST}.drive ? ${ST}.drive.state() : null, songs: performance.getEntriesByType('resource').filter(r => /\\/audio\\/sideways\\/[^/]+\\.mp3/.test(r.name)).length, own: await import('/js/games/registry.js').then(R => { const c = R.metaOf('sideways'); return !!(c && c.ownMusic && c.ownMusic(${S}.game)); }) }))()`);
    ok(m.drive && m.st && !m.st.fetched && !m.st.playing && m.songs === 0 && m.own, `THE MUSIC: the game's own player, the console silent (ownMusic ${m.own}) — the phone's MUSIC OFF: the song never fetched (${m.songs})`);
  }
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
    const want = res.streak >= 3 ? `STREAK ${res.streak}` : '';
    ok(v.streak === res.streak && (row && (row.s || 0)) === res.streak && sk === want, `HOT STREAK: the judge's ${v.streak} = the phone's ${res.streak} = the row's s ${row && row.s} → the podium "${sk || '(hidden under 3)'}"`);
  }
  const fin = await P.ev("({ t: document.querySelector('.sw-fin .sw-ec-cause').textContent, n: document.querySelector('.sw-fin .sw-ec-n').textContent, pf: document.querySelector('.sw-fin .sw-ec-pf').textContent, logo: !!document.querySelector('.sw-final .sw-kick .sw-ec-logo-img'), bar: (document.querySelector('.sw-final .final-bar') || {}).textContent || '', eb: !!document.querySelector('.sw-final .eb') })");
  // (every way out the rules name — logic.js's words: 7A's MISSED THE JUMP + 7B's BUSTED too; a bot that reaches a jump stage can miss it)
  ok(['OFF THE ROAD', 'HIT A CAR', 'MISSED THE JUMP', 'BUSTED'].includes(fin.t) && fin.n === String(res.corners) && /^\d+ PERFECTS?$/.test(fin.pf) && fin.logo && /PLAY AGAIN/.test(fin.bar), `the podium: the DRIFT logo · ${fin.t} · ${fin.n} · ${fin.pf} · ${fin.bar.trim()}`);
  // (U5: the block is a LAZY chunk — asked for with the podium, in the frame a moment later: wait for it, never read it in the podium's own frame)
  const eb0 = Date.now(), eb = fin.eb || await P.ev("new Promise(r => { const t0 = performance.now(), f = () => { const e = !!document.querySelector('.sw-final .eb'); if (e || performance.now() - t0 > 3000) r(e); else requestAnimationFrame(f); }; f(); })");
  ok(eb, `THE END-SCREEN BOARD's block is in the frame (END_BOARD — ${Date.now() - eb0} ms after the podium was read)`);
  await P.shot('p4a-cartridge-end.png');
  // ---- 4. THE SWITCH IS ON (the code's own — THE GO-LIVE): COUNTED — a stranger's, with no flip
  const counted = async (code, m, ms = 30000) => { const end = Date.now() + ms; let d = null; while (Date.now() < end && !(d && d.st === 'done')) { d = await dbGet(`results/${code}_${m}`); await sleep(250); } return d; };
  if (res.corners > 0) {
    const done1 = await counted(g.code, g.m), stats1 = await dbGet(`pstats/${pid}`), o1 = done1 && done1.o && done1.o[pid];
    ok(done1 && done1.st === 'done' && done1.g === 'sideways', 'THE SWITCH ON: the run is COUNTED (results/ done) — a stranger\'s, with no flip');
    ok(o1 && o1.xp && o1.xp.gain > 0 && stats1.xp === o1.xp.to, `… XP +${o1 && o1.xp && o1.xp.gain} (the server's)`);
    ok(stats1 && stats1.b && stats1.b['sideways-v13'] && stats1.b['sideways-v13'].a === res.corners, `… the best: ${res.corners} corners on the board sideways-v13 (the server's replay)`);
    ok(stats1 && stats1.av && stats1.av['sideways-v13'] && stats1.st && stats1.st.n >= 1, '… the day row of THE AVERAGE (pstats.av/sideways-v13) + THE ONE DAILY STREAK\'s day');
    ok(await P.waitFor("/^(NEW BEST|YOUR BEST [0-9])/.test(document.querySelector('.sw-fin .sw-ec-best').textContent) && !document.querySelector('.sw-fin .sw-ec-would').textContent", 25000), `… the end screen's real line: "${await P.ev("document.querySelector('.sw-fin .sw-ec-best').textContent")}" — no WOULD COUNT line`);
    await P.shot('golive-counted-end.png');
  }
  // ---- 5. THE KILL SWITCH (SIDEWAYS_COUNTS = false — here the emulators' two-way flip): judged, WOULD COUNT, NOTHING written
  await dbPut('testSidewaysCounts', false);
  await sleep(1500);
  const before5 = await snap(pid);
  // (FIX B — YOUR BEST FROM THE ACCOUNT: this phone forgets the server's last word — a NEW PHONE — and the next mount asks THE BOARD itself)
  await P.ev("localStorage.removeItem('sw:best13')");
  await P.ev("(() => { const b = document.querySelector('.sw-final .final-bar') || [...document.querySelectorAll('.sw-final button')].find(x => /PLAY AGAIN/.test(x.textContent)); b.click(); })()");
  ok(await P.waitFor(`${S}.game && ${S}.game.matchId !== '${g.m}' && ${S}.game.phase === 'play' && ${ST}.state() === 'ready'`, 30000), 'PLAY AGAIN → a NEW match, back on the title (the stage kept warm)');
  {
    const firstC = typeof res !== 'undefined' && res ? res.corners : 0;
    const got = await P.waitFor(`(() => { const b = ${ST}.best(); return b.by === 'corners' && b.corners === ${firstC}; })()`, 20000);
    const b = await P.ev(`${ST}.best()`);
    ok(!firstC || got, `YOUR BEST FROM THE ACCOUNT (FIX B): a phone with no memory of it asks THE BOARD at the mount → the gold line by CORNERS at ${b.corners} (by ${b.by}; the first run's ${firstC})`);
  }
  await P.ev(`${ST}.start()`);
  ok(await P.waitFor(`${ST}.state() === 'end'`, 240000) && await toFinal(P), 'THE KILL SWITCH OFF: the second run → its podium');
  { const b = await P.ev(`${ST}.best()`), r2 = await P.ev(`${ST}.result()`); ok(b.by !== 'corners' || b.corners < 1 || r2.corners <= b.corners || b.line > 0, r2.corners > b.corners ? `… a run past the account's best laid its line on the road (sample ${b.line}; ${r2.corners} corners against ${b.corners})` : `… the second run stopped short of the account's best (${r2.corners} against ${b.corners}) — no line to pass, nothing to check`); }
  const res2 = await P.ev(`${ST}.result()`);
  if (res2.corners > 0) {
    ok(await P.waitFor("/^WOULD (NOT )?COUNT/.test(document.querySelector('.sw-fin .sw-ec-would').textContent)", 25000), 'the server\'s answer arrives: the would-be line');
    const would = await P.ev("document.querySelector('.sw-fin .sw-ec-would').textContent");
    ok(new RegExp(`^WOULD COUNT · ${res2.corners} CORNERS · \\+\\d+ XP`).test(would), `THE KILL SWITCH OFF: "${would}" — the server's own corners = the phone's`);
    await sleep(1500);
    ok(await snap(pid) === before5, '… and NOTHING was written: pstats, the profile, the board, the private node unchanged');
  }
  ok(!P.errs.length, `no page error (${P.errs.slice(0, 2).join(' | ')})`);
  await P.close();
} catch (e) { ok(false, `the run threw: ${(e && e.stack) || e}`); }
await dbPut('testSidewaysCounts', null);
await b.close();
console.log(`\n${n - fails.length} / ${n} checks passed${fails.length ? ` — ${fails.length} FAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
