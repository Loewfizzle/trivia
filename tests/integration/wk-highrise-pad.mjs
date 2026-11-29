// HIGH RISE PAD + GO — THE CONTROLLER ON WEBKIT (the engine an iPhone runs; Playwright's WebKit as a phone, 390 × 844) on the LOCAL server +
// the emulators (NEVER THE LIVE SITE): the SAME fake-pad checks e2e-highrise.mjs runs in Chromium (kit/highrise-pad.mjs#padSoloCase) —
// the first press only CONNECTS ("🎮 CONNECTED" once) · A = TAP TO START · A drops, each logged at THE PRESS's OWN TICK (an injected
// timestamp) · a pad on another clock still drops · B / Start / the D-pad do nothing · a touch drops the same · REPLAY = LIVE (the
// server's judge on the proof node) · the podium: A = PLAY AGAIN, B = HOME.
//   node tests/integration/wk-highrise-pad.mjs [--browser webkit|chromium] [--base http://localhost:5173] [--shots <dir>]
//   (exit 0 + "SKIPPED" where ~/wk is not installed: the cloud)
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { guardUrl } from './kit/live-guard.mjs';
import { padSoloCase } from './kit/highrise-pad.mjs';
import { verifyNode } from '../../api/_lib/highrise.js';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = guardUrl(opt('base', 'http://localhost:5173'), 'wk-highrise-pad'), BROWSER = opt('browser', 'webkit'), SHOTS = opt('shots', null);
const at = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
if (!existsSync(at)) { console.log('SKIPPED — Playwright is not installed here (~/wk)'); process.exit(0); }
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const pw = await import(pathToFileURL(at).href);
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [];
let n = 0;
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', `${BROWSER}: ${what}`); };
const S = 'window.__arcade.state';
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && window.__arcade.state.ready && !!window.__arcade.state.uid';

const browser = await pw[BROWSER].launch(BROWSER === 'chromium' ? { executablePath: process.env.CHROME || 'C:/Users/benja/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe', args: ['--mute-audio', '--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] } : {});
let fatal = null;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: BROWSER === 'webkit', hasTouch: true, serviceWorkers: 'block' });
  const slot = `hp${Date.now() % 100000}`;
  await ctx.addInitScript(([s]) => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'PADDER', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); localStorage.setItem('ns:look', 'night'); } catch { /* fine */ } }, [slot]);
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => { if (!/ResizeObserver loop/i.test(e.message)) errs.push(e.message); });
  const ev = js => p.evaluate(js);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(80); } return false; };
  const P = { ev, waitFor };
  await p.goto(`${BASE}/?emu&slot=${slot}&city=2&when=2026-11-10T20:30`);
  if (!await waitFor(UP, 90000)) throw new Error('the city never came up');
  // PLAY NOW → HIGH RISE (host.js#playSolo — the card's solo tube calls it)
  await ev("import('/js/host.js').then(h => { h.playSolo('highrise'); })");
  ok(await waitFor(`${S}.game && ${S}.game.id === 'highrise' && ${S}.game.phase === 'play' && !!document.querySelector('.hi-stage.hi-game canvas.hi-canvas') && !!window.__hiGame && window.__hiStage.state().info.warmed > 0`, 60000), 'PLAY NOW → HIGH RISE: the stage in the console\'s frame, at TAP TO START');
  await padSoloCase(P, ok, { sleep, verifyNode, nodeOf: (code, m, uid) => dbGet(`rooms/${code}/hr/${m}/${uid}`), shot: SHOTS ? name => p.screenshot({ path: join(SHOTS, `${BROWSER}-${name}.png`) }) : null });
  ok(errs.length === 0, `no page error (${errs.slice(0, 3).join(' | ') || 'none'})`);
  await ctx.close();

  // HIGH RISE GO FIX — THE SOLO GO ON WEBKIT (the same as e2e-highrise.mjs step 8): the line dead 4.5 s at the START tap → CONNECTING…, no look at the
  // node ever an estimate, PROVEN on the server's GO, COUNTED by the judge · no line at all → NOT COUNTED; PLAY AGAIN: dead = ~3 s · back = a fresh match
  {
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: BROWSER === 'webkit', hasTouch: true, serviceWorkers: 'block' }), slot2 = `hw${Date.now() % 100000}`;
    await ctx2.addInitScript(([s2]) => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s2}:profile`, JSON.stringify({ name: 'GOWK', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); } catch { /* fine */ } }, [slot2]);
    const q = await ctx2.newPage(), errs2 = [], G = 'window.__hiGame', ST = 'window.__hiStage';
    q.on('pageerror', e => { if (!/ResizeObserver loop/i.test(e.message)) errs2.push(e.message); });
    const ev2 = js => q.evaluate(js), wf = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await q.evaluate(js)) return true; } catch { /* navigating */ } await sleep(80); } return false; };
    const net = on => ev2(`import('/js/firebase.js').then(f => f.${on ? 'goOnline' : 'goOffline'}())`);
    const tap = () => ev2("document.querySelector('.hi-play').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', pointerId: 7 }))");
    const drops = k => ev2(   // (≤ 110 ms: a frame here is ~100 ms of software GL — a cut lands a slab too)
      `new Promise(res => { let n = 0; const t0 = performance.now(); (function poll() { const L = window.__hiStage; if (n >= ${k} || L.phase() > 1 || performance.now() - t0 > 30000) return res(n); const m = L.phase() === 1 ? L.soon() : -9999; if (m !== -9999 && m <= 110) { document.querySelector('.hi-play').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', pointerId: 7 })); n++; return setTimeout(poll, 250); } setTimeout(poll, 8); })(); })`);
    await q.goto(`${BASE}/?emu&slot=${slot2}&city=2&when=2026-11-10T20:30`);
    if (!await wf(UP, 90000)) throw new Error('the city never came up');
    await ev2("import('/js/host.js').then(h => { h.playSolo('highrise'); })");
    ok(await wf(`${S}.game && ${S}.game.id === 'highrise' && ${S}.game.phase === 'play' && !!${G} && ${ST}.state().info.warmed > 0`, 60000), 'THE SOLO GO: at TAP TO START');
    const g1 = await ev2(`({ code: ${S}.code, m: ${S}.game.matchId, uid: ${S}.uid })`), nodeOf = m => dbGet(`rooms/${g1.code}/hr/${m}/${g1.uid}`);
    await ev2(`(() => { window.__probe = []; const P = ${S}, f0 = import('/js/firebase.js'); window.__probeIv = setInterval(() => f0.then(f => f.get(f.dbRef('rooms/' + P.code + '/hr/' + P.game.matchId + '/' + P.uid)).then(s => { const v = s.val(); window.__probe.push(v && v.go || 0); }, () => window.__probe.push(0))), 120); })()`);
    await net(false); await tap(); await sleep(1600);
    ok(await ev2(`${ST}.state().connecting && ${ST}.state().starting && getComputedStyle(document.querySelector('.hi-start-conn')).display !== 'none'`), 'CONNECTING… under the dimmed TAP TO START');
    await sleep(2900);
    const dropping = drops(4);   // (armed BEFORE the line is back: WebKit here draws ~10 frames a second — a check in between costs the first slab's fuse)
    await net(true);
    ok(await wf(`${ST}.state().started`, 8000) && await ev2(`${G}.state().proven && !${ST}.state().connecting`), 'the line back at 4.5 s → PROVEN; the word gone');
    const nd = await nodeOf(g1.m), lk = await ev2('(clearInterval(window.__probeIv), window.__probe)');
    ok(nd && nd.go === await ev2(`${G}.state().go`) && lk.length > 10 && lk.every(v => v === 0 || v === nd.go), `THE PROBE: ${lk.length} looks at the node — none an estimate (the server's GO ${nd && nd.go})`);
    const d1 = await dropping;
    ok(d1 >= 3 && await wf(`${S}.game.phase === 'final' && !!document.querySelector('.hi-final .final')`, 60000), `… ${d1} drops, the podium`);
    const V = verifyNode({ code: g1.code, matchId: g1.m, node: await nodeOf(g1.m) });
    ok(V.ok && V.floor >= 1 && !V.cut, `… THE SERVER's replay takes it whole: ${V.ok ? V.floor : V.why} floors`);
    // no line at all, on the next match (PLAY AGAIN's own)
    await ev2("document.querySelector('.hi-final .final-rematch, .hi-final .final-again, .hi-final [data-pad=\"a\"]').click()");
    ok(await wf(`${S}.game.matchId !== ${JSON.stringify(g1.m)} && ${S}.game.phase === 'play' && !!${G} && ${G}.state().matchId === ${S}.game.matchId && ${ST}.state().started`, 30000), 'PLAY AGAIN off a counted run: the next match is on (as ever)');
    ok(await wf(`${S}.game.phase === 'final' && !!document.querySelector('.hi-final .final')`, 60000), '… left to its fuse: its podium');
    const m2 = await ev2(`${S}.game.matchId`);
    await ev2(`Promise.all([import('/js/games/kit/again.js'), import('/js/firebase.js')]).then(([A, f]) => A.instantAgain().then(() => f.goOffline()))`);
    if (!await ev2(`${G}.state().proven`)) {   // (the GO may beat the cut: then there is nothing to wait out)
      ok(await wf(`${ST}.state().started && !${G}.state().proven`, 14000) && await ev2(`${ST}.pad().note === 'NOT COUNTED — NO CONNECTION'`), 'no line at the GO: NOT COUNTED — NO CONNECTION');
      ok(await wf(`${ST}.state().card`, 60000), '… its own card');
      const m3 = await ev2(`${S}.game.matchId`);
      await sleep(900);
      let t0 = Date.now(); await tap();
      ok(await wf(`${ST}.state().started && !${ST}.state().card`, 8000) && Date.now() - t0 < 5500, `PLAY AGAIN, the line dead: starts ${((Date.now() - t0) / 1000).toFixed(1)} s later, NOT COUNTED`);
      await net(true);
      ok(await wf(`${ST}.state().card`, 60000) && await ev2(`${S}.game.matchId === ${JSON.stringify(m3)}`), '… the line back changes nothing under it');
      await sleep(900); t0 = Date.now(); await tap();
      ok(await wf(`${S}.game.matchId !== ${JSON.stringify(m3)} && !!${G} && ${G}.state().matchId === ${S}.game.matchId && ${ST}.state().started && ${G}.state().proven`, 15000), `PLAY AGAIN, the line back: a NEW match, PROVEN (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    } else ok(m2 !== null, 'the GO beat the cut line: proven (nothing to wait out)');
    ok(errs2.length === 0, `no page error (${errs2.slice(0, 3).join(' | ') || 'none'})`);
    await ctx2.close();
  }
} catch (e) { fatal = e; console.log('FATAL', (e && e.stack) || e); }
await browser.close();
console.log(`\n${BROWSER}: ${n - fails.length}/${n} checks passed${fails.length ? `\nFAILED:\n - ${fails.join('\n - ')}` : ''}`);
process.exit(fatal || fails.length ? 1 : 0);
