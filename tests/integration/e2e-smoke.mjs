// Quick smoke test on NORMAL phone tabs (no ?slot= — the other E2E suites all use test slots, which once hid a lobby bug
// that printed "null" only on a regular phone).
//   node e2e-smoke.mjs "<browser path>" ./shots
// Two plain tabs (separate browser contexts = two players): title → create / join → lobby → HOW TO PLAY → each PLAYABLE
// game started from the lobby, watched through its opening screens → back to the lobby. Fails on any visible "null",
// "undefined", "NaN" or "[object Object]", on page errors, and on console errors. Takes about two minutes.
import { seenAll } from './kit/oc-seen.mjs';
import puppeteer from './kit/puppeteer.mjs'; // (+ --mute-audio, the 60 fps fix: kit/puppeteer.mjs)
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromiumPages, webkitPages } from './kit/page-loads.mjs';
import { BOOT_WAIT_MS } from './kit/harness.mjs';   // (THE PROOF PASS: the boot wait's named allowance for the cloud runner's speed)
import { noticeSeen } from './kit/notice-seen.mjs';   // (a new week's notice never covers a test phone)
import { planned } from './kit/planned.mjs';
planned('e2e-smoke', 28, () => checks.length, { part: !!process.env.GAMES || !!process.env.PAGES || !!process.env.NOGL || !!process.env.MENU || !!process.env.SIZE });   // (BUG HUNT, Dec 22: an early end is a failure; + 15 pages where WebKit is installed)

const BROWSER = process.argv[2];
const OUT = (process.argv[3] || './shots').replace(/\/?$/, '/');
mkdirSync(OUT, { recursive: true });
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
// (PERF-B — FR5 D1: 14 → 8 s a game — every game's opening screens show within it; −78 s a cloud run)
const WATCH_MS = Number(process.env.WATCH_MS || 8000);
// quick settings so each game reaches real play fast (DOUBLE AGENT needs 4 players — e2e-agent.mjs covers it)
// (GAMES=cipher,pulse: only those — the one-game smoke check a City 2.0 pass runs when it touches a shared file; plan.md TESTING SCOPE)
const ONLY_GAMES = (process.env.GAMES || '').split(',').filter(Boolean);
// (SIZE=402x874: the phones' size, default 390x844; MENU=1: one more shot of each game with its ☰ menu open — the corner's look)
const [VW, VH] = String(process.env.SIZE || '390x844').split('x').map(Number);
const SFX = process.env.SIZE ? `-${VW}x${VH}` : '';
// (WINDOWS, Nov 1 → HE10, Nov 11 — THREE GAMES PLAYABLE: PRISM DROP + OVERCLOCK + HOLD'EM; the other ten are hidden + frozen, their smoke rows
// gone — host.js refuses to start a hidden game. A game coming back adds its row here again.)
const ALL_GAMES = [
  ['overclock', { mode: 'quick' }],
  ['prism', { mode: 'battle' }],
  ['holdem', { mode: 'tournament', speed: 'turbo' }],   // (HE10: ON for everyone — started here by a REGULAR host, no owner gate)
  ['jaywalk', {}],   // (THE GO-LIVE PASS: ON for everyone — started here by a REGULAR host, like the three)
  ['highrise', {}],  // (HIGH RISE's GO-LIVE, Nov 20: ON for everyone — started here by a REGULAR host, like the four)
  ['freefall', {}],  // (FREEFALL's GO-LIVE, Nov 28: ON for everyone — started here by a REGULAR host, like the five)
  ['sideways', {}],  // (SIDEWAYS's GO-LIVE, Dec 6 — P5: ON for everyone — started here by a REGULAR host, like the six)
  ['borderline', { what: 'europe' }],   // (BORDERLINE MULTIPLAYER 2B, Dec 26: ON for everyone — started here by a REGULAR host, like the seven)
  ['glowany', {}],   // (GLOW WORDS ANY TIME, Dec 27: ON for everyone — started here by a REGULAR host, like the eight)
];
const GAMES = ONLY_GAMES.length ? ALL_GAMES.filter(([id]) => ONLY_GAMES.includes(id)) : ALL_GAMES;
// (FR7 FIXES B — FR7-A F: `GAMES=cipher` — the docs' old example — started NOTHING and passed. A filter that names no playable game is a
//  mistake: say which ids exist and stop RED, never a green run that proved nothing)
const unknown = ONLY_GAMES.filter(id => !ALL_GAMES.some(([g]) => g === id));
if (ONLY_GAMES.length && (!GAMES.length || unknown.length)) {
  console.error(`e2e-smoke: GAMES=${ONLY_GAMES.join(',')} — ${unknown.join(', ') || 'nothing'} isn't a playable game here (${ALL_GAMES.map(([g]) => g).join(' · ')}): nothing would start`);
  process.exit(2);
}
const BAD = /\bnull\b|\bundefined\b|\bNaN\b|\[object Object\]/;
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
const checks = [];
const ok = (cond, what) => { checks.push({ what, ok: !!cond }); log(cond ? 'OK  ' : 'FAIL', what); if (!cond) errors.push(`check failed: ${what}`); };

// (SIDEWAYS — THE RED CLOUD: NOGL=1 = the cloud runner's own browser — no WebGL at all (--disable-3d-apis) — run here on purpose)
const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', ...(process.env.NOGL === '1' ? ['--disable-3d-apis'] : [])] });
const NAMES = ['HOSTY', 'GUEST'];
// SIDEWAYS — THE RED CLOUD: a browser with NO WebGL (the cloud runner's lost its own once — "BindToCurrentSequence failed") makes three.js
// say so on the console when a game's view will not build — the app's own no-WebGL path ("This browser can't draw the game") is what runs then,
// and this smoke still checks every screen of it (stray text, the room's return). Such a line is an ERROR only while the page CAN still make a
// WebGL context (then a context broke that should not have); with none to make it is COUNTED + named in the summary — never silent
const GL_FAIL = /^THREE\.WebGLRenderer: (A WebGL context could not be created|Error creating WebGL context)/;
const hasGl = page => page.evaluate(() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }).catch(() => true);
const glAsked = [];
let glNotes = 0;
const pages = [];
async function open(i, qs = '') {
  const ctx = await browser.createBrowserContext();
  const page = await noticeSeen(await ctx.newPage());
  await seenAll(page);   // (OC9: no first-time card waits here)
  page.on('console', m => { if (m.type() === 'warning' && /game view/.test(m.text())) errors.push(`game view failed to load: ${m.text()}`); });
  page.on('console', m => { if (m.type() === 'warning' && /^lobby\b/.test(m.text())) log(NAMES[i], 'NOTE backToLobby\'s write failed:', m.text()); });   // (host.js#backToLobby warns 'lobby', e)
  page.on('pageerror', e => { errors.push(`${NAMES[i]} pageerror: ${e.message}`); log(NAMES[i], 'PAGEERROR', e.message); });
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' && GL_FAIL.test(t)) { glAsked.push(hasGl(page).then(gl => { if (gl) { errors.push(`${NAMES[i]}: ${t}`); log(NAMES[i], 'console.error (WebGL IS there)', t); } else glNotes++; })); return; } if (m.type() === 'error' && !/ERR_|Failed to load resource|favicon|permission_denied|PERMISSION_DENIED|TOO LATE/i.test(t) && !/blocked by CORS policy/i.test(t) /* an outside site (the trivia APIs) refusing a request: not ours */) { errors.push(`${NAMES[i]}: ${t}`); log(NAMES[i], 'console.error', t); } });
  await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(`${BASE}/?emu${qs}`); // no &slot= : a regular phone
  pages[i] = page;
  return page;
}
const evalIn = (page, fn, arg) => page.evaluate(`(async () => { const s = window.__arcade.state; return (${fn})(s, ${JSON.stringify(arg ?? null)}); })()`);
async function waitFor(page, fn, what, timeout = 30000, arg) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { try { if (await evalIn(page, fn, arg)) return; } catch { /* busy */ } await sleep(150); }
  throw new Error(`timeout: ${what}`);
}
// every visible piece of text (innerText skips hidden elements), plus attributes people can see or hear
const scan = page => page.evaluate(() => {
  const txt = document.body.innerText;
  const attrs = [...document.querySelectorAll('[aria-label],[placeholder],[title]')].map(e => [e.getAttribute('aria-label'), e.getAttribute('placeholder'), e.getAttribute('title')].join(' '));
  return `${txt}\n${attrs.join('\n')}`;
});
const seen = new Set();
async function check(where) {
  for (let i = 0; i < pages.length; i++) {
    const text = await scan(pages[i]).catch(() => '');
    const m = text.match(BAD);
    if (m) {
      const at = text.indexOf(m[0]);
      const key = `${where}|${m[0]}`;
      if (!seen.has(key)) {
        seen.add(key);
        const ctx = text.slice(Math.max(0, at - 50), at + 30).replace(/\s+/g, ' ');
        errors.push(`${NAMES[i]} @ ${where}: "${m[0]}" in "…${ctx}…"`);
        log('FAIL', `${NAMES[i]} @ ${where}: stray "${m[0]}" — …${ctx}…`);
        await pages[i].screenshot({ path: `${OUT}smoke-bad-${where.replace(/\W+/g, '_')}-${i}.png` }).catch(() => {});
      }
    }
  }
}
async function watch(where, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { await check(where); await sleep(400); }
}
const tap = async (page, sel) => { const el = await page.waitForSelector(sel, { timeout: BOOT_WAIT_MS }); await el.tap(); };
// THE HOST NOW (Oct 24, section 0 n — the "golf: back to lobby" timeouts on GitHub): NEON PAR is three.js on software WebGL there, two
// tabs on a 2-core machine — a tab's 2-s host beat can go 10 s stale, the OTHER phone takes over as host (as designed), and
// backToLobby() / startGame() on the old host are silent no-ops (isHost() false) — the failed runs' screenshots: both phones still on
// hole 1 after the 60-s wait. So the commands go to whichever phone is the host NOW, and back-to-lobby is retried from the current host.
const amHost = page => evalIn(page, s => !!(s.meta && s.uid && s.meta.hostId === s.uid)).catch(() => false);
async function hostNow(what) {
  for (let k = 0; k < 75; k++) {   // (≤ 15 s: a claim in flight has no host for a moment)
    for (let i = 0; i < pages.length; i++) if (pages[i] && await amHost(pages[i])) { if (i !== 0) log('NOTE', `${NAMES[i]} is the host now (${what}) — the host moved, the commands follow it`); return pages[i]; }
    await sleep(200);
  }
  log('NOTE', `no phone is the host (${what}) — trying ${NAMES[0]}`);
  return pages[0];
}
async function backToLobbyNow(id) {
  const back = s => !s.game || s.meta.status === 'lobby', guest = pages[1];
  for (let attempt = 1; attempt <= 3; attempt++) {
    const hp = await hostNow(`${id}: back to lobby`);
    // (THE BEFORE-LAUNCH PASS — THE TABLE IS NEVER TAKEN AWAY: a seated HOLD'EM guest stays at a live table through a moved-on room — the honest
    //  host ends the table through the dealer first, ☰ END GAME, as the menu does)
    if (id === 'holdem' && attempt === 1) { await hp.evaluate(() => Promise.all([import('/js/games/holdem/index.js'), import('/js/store.js')]).then(([m, st]) => m.endGame({ code: st.state.code }))).catch(e => log('NOTE', `endGame threw: ${e.message}`)); await waitFor(guest, s => !!(s.live && s.live.table && s.live.table.m && /"ended":true|ended/.test(JSON.stringify(s.live.table.m))), 'the dealer ended the table', 15000).catch(() => {}); }
    await hp.evaluate(() => import('/js/host.js').then(m => m.backToLobby())).catch(e => log('NOTE', `backToLobby threw: ${e.message}`));
    try { await waitFor(guest, back, `${id}: back to lobby`, 30000); if (attempt > 1) log('NOTE', `${id}: back in the lobby on attempt ${attempt}`); return; }
    catch {
      const diag = [];
      for (let i = 0; i < pages.length; i++) diag.push(`${NAMES[i]} ${JSON.stringify(await evalIn(pages[i], s => ({ uid: s.uid, host: s.meta && s.meta.hostId, status: s.meta && s.meta.status, game: s.game && s.game.id, phase: s.game && s.game.phase })).catch(e => e.message))}`);
      log('NOTE', `${id}: not back in the lobby after 30 s (attempt ${attempt}) — ${diag.join(' · ')}`);
    }
  }
  throw new Error(`timeout: ${id}: back to lobby (3 tries from the current host)`);
}

try {
  // ---- 0. FIXES R1 (THE REVIEW A1) — THE PAGES LOAD: the app, /admin, /board, /lab, /daychart with no page error and their script run, in
  //      Chromium + WebKit (WebKit only where Playwright's is installed: the mini PC — the cloud says so). PAGES=0 skips it.
  if (process.env.PAGES !== '0') {
    const rows = [...await chromiumPages(browser, BASE), ...(await webkitPages(BASE) || [])];
    if (!rows.some(r => r.engine === 'webkit')) log('NOTE', 'THE PAGES LOAD: WebKit not installed here — Chromium only');
    for (const r of rows) ok(r.ok, `THE PAGES LOAD: ${r.engine} ${r.path}${r.why ? ' — ' + r.why : ''}`);
  }
  // ---- title + create (host) — a brand-new phone
  const host = await open(0);
  await host.waitForSelector('.nd-host', { timeout: BOOT_WAIT_MS });
  await host.waitForFunction(() => !document.getElementById('boot'), { timeout: BOOT_WAIT_MS });
  ok(await host.evaluate(() => !/[?&]slot=/.test(location.search)), 'host is a regular phone tab (no test slot)');
  await check('title');
  for (let k = 0; k < 5 && !(await host.$('.setup-screen input.input')); k++) {
    await tap(host, '.nd-host').catch(() => {});
    await host.waitForSelector('.setup-screen input.input', { timeout: 6000 }).catch(() => {});
  }
  await check('setup');
  await host.type('.setup-screen input.input', NAMES[0]);
  await tap(host, '.form-cta .btn-primary');
  await host.waitForSelector('.lobby-screen .room-code, .title-screen.is-room .rdk-dock', { timeout: BOOT_WAIT_MS });
  const code = await evalIn(host, s => s.code);
  log('room', code);

  // ---- join (guest) through the invite link, also a regular phone
  const guest = await open(1, `&room=${code}`);
  await guest.waitForSelector('.nd-go', { timeout: BOOT_WAIT_MS });
  await guest.waitForFunction(() => !document.getElementById('boot'), { timeout: BOOT_WAIT_MS });
  await check('invite');
  await tap(guest, '.nd-go');
  await guest.waitForSelector('.input-code');
  await guest.type('.setup-screen input.input:not(.input-code)', NAMES[1]);
  await tap(guest, '.form-cta .btn-primary');
  await guest.waitForSelector('.lobby-screen, .title-screen.is-room', { timeout: BOOT_WAIT_MS });
  await waitFor(host, s => Object.keys(s.players).length === 2, 'two players', BOOT_WAIT_MS);
  await sleep(1500); // chat strip + lobby art load lazily
  await watch('lobby', 2000);
  await host.screenshot({ path: `${OUT}smoke-lobby${SFX}.png`, fullPage: true });
  ok(true, 'lobby on two regular phones');

  // ---- HOW TO PLAY sheet (every game's rules)
  // (LOBBY 2.0 A: the room in the city has no game cards — HOW TO PLAY opens the same sheet)
  await host.evaluate(() => { const b = document.querySelector('.gc-help'); if (b) b.click(); else return import('/js/ui/help.js').then(m => m.openHelp('prism')); });
  // (its chunk is LAZY: waited for — read once after 700 ms, a slow machine found 0 tabs and looked at none of them, in silence)
  await host.waitForSelector('.help-tab, [role="tab"]', { timeout: BOOT_WAIT_MS });
  await sleep(700);
  const tabs = await host.$$eval('.help-tab, [role="tab"]', els => els.length);
  for (let k = 0; k < tabs; k++) {
    const tid = await host.evaluate(n => { const t = document.querySelectorAll('.help-tab, [role="tab"]')[n]; if (t) t.click(); return t && t.dataset.id; }, k);
    await sleep(250);
    if (tid === 'holdem') await host.screenshot({ path: `${OUT}smoke-help-holdem${SFX}.png` });   // (HE10 add-on: HOLD'EM's tile in HOW TO PLAY's tabs)
    await check(`help-${k}`);
  }
  await host.keyboard.press('Escape');
  await host.evaluate(() => { const c = document.querySelector('.sh:not(.is-out) .sh-x'); if (c) c.click(); });
  await sleep(500);

  // ---- WINDOWS — ONLY TWO GAMES PLAYABLE: a hidden game can never start (host.js#startGame refuses it — a rematch, an invite or a
  // stale link all go through it); the lobby shows only the playable cards
  { const ids = await host.evaluate(() => import('/js/config.js').then(c => c.GAMES.filter(g => !g.playable).map(g => g.id)));
    const res = [];
    for (const id of ids) res.push(await host.evaluate(g => import('/js/host.js').then(m => m.startGame(g, {})), id));
    await sleep(600);
    const g = await evalIn(host, s => s.game ? s.game.id : null);
    // (HE10: HOLD'EM is playable now — the ten frozen games stay hidden; THE GO-LIVE PASS: JAYWALK playable too)
    // (FREEFALL F4A: + FREEFALL — BEING BUILT, hidden — 11; FREEFALL's GO-LIVE, Nov 28: playable — the ten frozen games stay hidden)
    // (SIDEWAYS P4A: + SIDEWAYS — BEING BUILT, hidden (the owner's live test only) — 11: this host is no owner, so it can not start it either)
    // (SIDEWAYS's GO-LIVE, Dec 6: playable — the ten frozen games stay hidden)
    // (BOT BLITZ P4A: + BOT BLITZ — hidden (the owner's phone only) until its go-live — 11: this host is no owner)
    // (COAST CLEAR ANY TIME: playable since THE SWITCH-ON, Dec 26 — solo only, so never on this room's list below · GLOW WORDS ANY TIME, Dec 27: with friends — nine)
    ok(ids.length === 11 && ids.includes('botblitz') && !ids.includes('ccsolo') && !ids.includes('borderline') && !ids.includes('sideways') && !ids.includes('freefall') && !ids.includes('highrise') && !ids.includes('jaywalk') && !ids.includes('holdem') && res.every(r => r === false) && g === null,   // (HIGH RISE's GO-LIVE: playable — the ten frozen games stay hidden)
      `HIDDEN GAMES: none of the ${ids.length} hidden games starts (${res.filter(r => r !== false).length} started; game ${g})`);
    // (LOBBY 2.0 A: in City 2.0 the room is the live city — its GAMES sheet lists the games; City 1.0's lobby keeps its cards)
    let cards = await host.$$eval('.lobby-screen .game-card', els => els.map(e => e.dataset.theme));
    if (!cards.length && await host.$('.rdk-games')) { await host.evaluate(() => document.querySelector('.rdk-games').click()); await host.waitForSelector('.rc-games-sheet .rc-game', { timeout: BOOT_WAIT_MS }); await sleep(600); await host.evaluate(() => document.querySelectorAll('.sh-msgs, [class*="toast"]').forEach(e => e.remove())); await host.screenshot({ path: `${OUT}smoke-games${SFX}.png` }); /* (HE10 add-on: the three tiles — the hidden games' COMING SOON message cleared first) */ cards =await host.$$eval('.rc-games-sheet .rc-game', els => els.map(e => e.dataset.game)); await host.evaluate(() => document.querySelector('.rc-games-sheet .sh-back').click()); await sleep(400); }
    ok(cards.length === 9 && ['glowany', 'borderline', 'prism', 'overclock', 'holdem', 'jaywalk', 'highrise', 'freefall', 'sideways'].every(x => cards.includes(x)), `THE LOBBY: only the nine games a room can play, never the solo-only COAST CLEAR (${cards.join(', ')}) — HOLD'EM + JAYWALK + HIGH RISE + FREEFALL + SIDEWAYS + BORDERLINE + GLOW WORDS with no TEST tag`);
    ok(!(await host.evaluate(() => [...document.querySelectorAll('.rc-game')].some(e => /\bTEST\b/.test(e.textContent)))), 'no TEST tag anywhere'); }

  // ---- each game: start, watch its opening screens on both phones, back to the lobby
  for (const [id, settings] of GAMES) {
    await (await hostNow(`${id} start`)).evaluate(([g, s]) => import('/js/host.js').then(m => m.startGame(g, s)), [id, settings]);
    await waitFor(host, (s, g) => s.game && s.game.id === g, `${id} started`, BOOT_WAIT_MS, id);
    await waitFor(guest, (s, g) => s.game && s.game.id === g, `${id} on the guest`, BOOT_WAIT_MS, id);
    await watch(id, WATCH_MS);
    // (SIDEWAYS — THE RED CLOUD: the watch used to end in the count OR in play by the runner's speed — only a room moved AFTER the guest's GO
    //  met the no-WebGL hold, once in 40 cloud runs. Now always after it: the room's move meets a run the guest took, live or never drawn)
    if (id === 'sideways') { await waitFor(guest, s => s.game && s.game.id === 'sideways' && s.game.phase === 'play', 'sideways: the play phase on the guest', 60000); await sleep(2500); }
    await guest.screenshot({ path: `${OUT}smoke-${id}${SFX}.png` });
    if (process.env.MENU === '1') { await guest.click('.menu-btn'); await guest.waitForSelector('.gm .sh-panel'); await sleep(350); await guest.screenshot({ path: `${OUT}smoke-${id}${SFX}-menu.png` }); await guest.click('.menu-btn'); await sleep(300); }
    const phase = await evalIn(guest, s => s.game && s.game.phase);
    ok(true, `${id}: watched to phase "${phase}" with no stray text`);
    await backToLobbyNow(id);
    await guest.waitForSelector('.lobby-screen, .title-screen.is-room', { timeout: 15000 });
    await sleep(800);
    await check(`lobby after ${id}`);
  }

  log('checks', `${checks.filter(c => c.ok).length}/${checks.length} passed`);
} catch (e) {
  log('FAILED', e.message);
  errors.push(e.message);
  for (let i = 0; i < pages.length; i++) await pages[i]?.screenshot({ path: `${OUT}smoke-fail-${i}.png` }).catch(() => {});
} finally {
  await Promise.all(glAsked);
  if (glNotes) log('NOTE', `this browser has NO WebGL: three.js said so ${glNotes} times — every game ran its no-WebGL path (checked as above)`);
  log('errors', errors.length ? errors : 'none');
  if (errors.length) process.exitCode = 1;
  writeFileSync(`${OUT}smoke-report.json`, JSON.stringify({ checks, errors }, null, 2));
  await browser.close();
}
