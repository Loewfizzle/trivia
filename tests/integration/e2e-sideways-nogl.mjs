// SIDEWAYS — THE RED CLOUD (Dec 16 — docs/games/passes/sideways-red-cloud.md): A PHONE WITH NO WebGL ALWAYS FOLLOWS ITS HOST back to the room.
//   node e2e-sideways-nogl.mjs "<browser path>" [./shots]      (ROUNDS=20 — the pass's proof loop; the cloud job runs ROUNDS=3)
// Two regular phone tabs in ONE browser launched WITHOUT WebGL (--disable-3d-apis — the cloud runner's own condition: "This browser can't
// draw the game (no WebGL)"). Each round: the host starts SIDEWAYS (a 2-phone MATCH), both phones go through the count INTO the play phase
// and past THE FIRST GO (the moment the cloud's smoke red sat in: the guest had asked its GO, its stage could never drive the run, and THE RUN
// HOLD kept it on SIDEWAYS for good), then the host sends the room back → the guest must be in the room within the smoke's own 15 s.
// Also checked every round: the guest's screen holds no run (`holds` false) and its proof node has no GO — or a GO already ENDED (`e`).
// A red round prints the guest's own state (the screen's run flags + THE RUN HOLD) — the proof of WHY it stayed.
import { seenAll } from './kit/oc-seen.mjs';
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
import { BOOT_WAIT_MS } from './kit/harness.mjs';
import { planned } from './kit/planned.mjs';
import { settle } from './kit/settle.mjs';
planned('e2e-sideways-nogl', Math.max(1, Number(process.env.ROUNDS || 20)), () => pass + fail);   // (one check a round)

const BROWSER = process.argv[2];
const OUT = (process.argv[3] || './shots').replace(/\/?$/, '/');
mkdirSync(OUT, { recursive: true });
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const ROUNDS = Number(process.env.ROUNDS || 20);
const BACK_MS = 15000;   // (the smoke's own wait: e2e-smoke.mjs — never longer)
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
const NAMES = ['HOSTY', 'GUEST'];
const pages = [];

const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-3d-apis'] });
async function open(i, qs = '') {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await seenAll(page);
  page.on('pageerror', e => { errors.push(`${NAMES[i]} pageerror: ${e.message}`); log(NAMES[i], 'PAGEERROR', e.message); });
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(`${BASE}/?emu${qs}`);
  pages[i] = page;
  return page;
}
const evalIn = (page, fn, arg) => page.evaluate(`(async () => { const s = window.__arcade.state; return (${fn})(s, ${JSON.stringify(arg ?? null)}); })()`);
async function waitFor(page, fn, what, timeout = 30000, arg) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { try { if (await evalIn(page, fn, arg)) return; } catch { /* busy */ } await sleep(150); }
  throw new Error(`timeout: ${what}`);
}
const tap = async (page, sel) => { const el = await page.waitForSelector(sel, { timeout: BOOT_WAIT_MS }); await el.tap(); };
const amHost = page => evalIn(page, s => !!(s.meta && s.uid && s.meta.hostId === s.uid)).catch(() => false);
async function hostNow() {
  for (let k = 0; k < 75; k++) { for (const p of pages) if (await amHost(p)) return p; await sleep(200); }
  return pages[0];
}
const inRoom = page => page.evaluate(() => !!document.querySelector('.lobby-screen, .title-screen.is-room')).catch(() => false);
/** the guest's own story: the screen's run flags (screen.js — TEST pages) + THE RUN HOLD (app.js) + the room */
const guestDiag = g => g.evaluate(() => {
  const S = globalThis.__swGame, RH = globalThis.__nsRunHold, st = window.__arcade && window.__arcade.state;
  let sw = null; try { sw = S ? S.state() : null; } catch (e) { sw = String(e); }
  return { sw: sw && { proven: sw.proven, started: sw.started, adopted: sw.adopted, haveGo: sw.haveGo, holds: sw.holds, blind: sw.blind, out: sw.out, missed: sw.missed, stage: S && S.stage ? S.stage.state() : '' }, hold: RH ? { on: RH.on, wait: RH.wait, held: RH.held() } : null, room: st && st.meta ? st.meta.status : '', game: st && st.game ? `${st.game.id}:${st.game.phase}` : null, nogl: !!document.querySelector('.sw-nogl') };
}).catch(e => ({ err: e.message }));

let pass = 0, fail = 0;
try {
  const host = await open(0);
  await host.waitForSelector('.nd-host', { timeout: BOOT_WAIT_MS });
  await host.waitForFunction(() => !document.getElementById('boot'), { timeout: BOOT_WAIT_MS });
  for (let k = 0; k < 5 && !(await host.$('.setup-screen input.input')); k++) {
    await tap(host, '.nd-host').catch(() => {});
    await host.waitForSelector('.setup-screen input.input', { timeout: 6000 }).catch(() => {});
  }
  await host.type('.setup-screen input.input', NAMES[0]);
  await tap(host, '.form-cta .btn-primary');
  await host.waitForSelector('.lobby-screen .room-code, .title-screen.is-room .rdk-dock', { timeout: BOOT_WAIT_MS });
  const code = await evalIn(host, s => s.code);
  log('room', code);
  const guest = await open(1, `&room=${code}`);
  await guest.waitForSelector('.nd-go', { timeout: BOOT_WAIT_MS });
  await guest.waitForFunction(() => !document.getElementById('boot'), { timeout: BOOT_WAIT_MS });
  await tap(guest, '.nd-go');
  await guest.waitForSelector('.input-code');
  await guest.type('.setup-screen input.input:not(.input-code)', NAMES[1]);
  await tap(guest, '.form-cta .btn-primary');
  await guest.waitForSelector('.lobby-screen, .title-screen.is-room', { timeout: BOOT_WAIT_MS });
  await waitFor(host, s => Object.keys(s.players).length === 2, 'two players', BOOT_WAIT_MS);
  const gl = await guest.evaluate(() => { try { return !!document.createElement('canvas').getContext('webgl'); } catch { return false; } });
  if (gl) throw new Error('the guest\'s browser HAS WebGL — this check needs a browser without it (--disable-3d-apis)');
  log('the guest has no WebGL (as the cloud runner)');

  for (let n = 1; n <= ROUNDS; n++) {
    const hp = await hostNow();
    await hp.evaluate(() => import('/js/host.js').then(m => m.startGame('sideways', {})));
    await waitFor(guest, s => s.game && s.game.id === 'sideways', `round ${n}: SIDEWAYS on the guest`, BOOT_WAIT_MS);
    // into the play phase on the guest, then past THE FIRST GO (written in the count's last 2 s) + its adopt on the guest's screen
    await waitFor(guest, s => s.game && s.game.id === 'sideways' && s.game.phase === 'play', `round ${n}: the play phase on the guest`, 60000);
    await sleep(2500);
    const before = await settle(() => guestDiag(guest), d => d && d.sw && d.sw.adopted);   // (past its adopt: 2.5 s is not that on a slow machine)
    const mid = await evalIn(guest, s => s.game && s.game.matchId), guid = await evalIn(guest, s => s.uid);
    const node = await evalIn(pages[0], (s, a) => import('/js/firebase.js').then(F => F.get(F.dbRef(`rooms/${s.code}/sw/${a[0]}/${a[1]}`))).then(sn => { const v = sn.val(); return v ? { go: !!v.go, e: v.e || null } : null; }), [mid, guid]).catch(e => ({ err: e.message }));
    const back = await hostNow();
    await back.evaluate(() => import('/js/host.js').then(m => m.backToLobby()));
    await waitFor(guest, s => !s.game || (s.meta && s.meta.status === 'lobby'), `round ${n}: the room's state back on the guest`, 30000);
    const end = Date.now() + BACK_MS;
    let ok = false;
    while (Date.now() < end) { if (await inRoom(guest)) { ok = true; break; } await sleep(150); }
    const after = await guestDiag(guest);
    const heldNever = !(before.sw && before.sw.holds);
    // (no GO asked for a run it can not drive — or, a GO that landed before the page knew, ended at once: the room never waits on it)
    const nodeOk = !!node && !node.err ? !node.go || !!node.e : node === null;
    if (ok && heldNever && nodeOk) { pass++; log(`OK   round ${n}: the guest in the room ${((Date.now() - (end - BACK_MS)) / 1000).toFixed(1)} s after the room's move · before ${JSON.stringify(before.sw)} · guest node ${JSON.stringify(node)}`); }
    else {
      fail++;
      log(`FAIL round ${n}: ${!ok ? `the guest still on SIDEWAYS ${BACK_MS / 1000} s after the room moved` : !heldNever ? 'back, but its screen HELD a run it can not drive' : 'back, but its proof node holds a GO with no end'}`);
      log('       before the move:', JSON.stringify(before));
      log('       after the wait :', JSON.stringify(after));
      log('       the guest\'s proof node:', JSON.stringify(node));
      errors.push(`round ${n}: the no-WebGL guest ${!ok ? 'never left SIDEWAYS' : !heldNever ? 'held a run' : 'left a GO with no end'}`);
      await guest.screenshot({ path: `${OUT}nogl-fail-${n}.png` }).catch(() => {});
      if (!ok) { await guest.reload(); await guest.waitForSelector('.lobby-screen, .title-screen.is-room', { timeout: 30000 }).catch(() => {}); }
    }
    await sleep(800);
  }
  log('rounds', `${pass}/${ROUNDS} passed`);
} catch (e) {
  log('FAILED', e.message);
  errors.push(e.message);
  for (let i = 0; i < pages.length; i++) await pages[i]?.screenshot({ path: `${OUT}nogl-error-${i}.png` }).catch(() => {});
} finally {
  await browser.close().catch(() => {});
}
if (errors.length || fail) { console.error('errors', errors); process.exit(1); }
log('ALL PASSED');
process.exit(0);
