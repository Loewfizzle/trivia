// COAST CLEAR — the daily end to end (CC1 — docs/coastclear.md; the emulators + `DAILY_TEST=1 DAILY_TEST_PAIR=off node scripts/serve.mjs
// <port> --emu` — the pair OFF: on a GLOW WORDS day COAST CLEAR is shut without it; tests/e2e-days.test.mjs):
//   E2E_BASE=http://localhost:<port> node e2e-coastclear.mjs "<browser>" ./shots-coastclear      (env SHOTS=0; FAST=1 = the same path)
// The REAL view (coastclear-daily.html) with THE API JUDGE against the REAL /api/daily: start (the opening, no pills, no glyphs) → a dig (the
// number from the server) → a flood (the whole calm area in one answer) → buoys (the BUOY switch — DAILY A) + a CHORD → a SPOT (+30 s, the lamp lit, play goes
// on) → a REFRESH mid-run resumes (the cells, the light, the buoys) → a PAUSE (THE DAILY MODULE's call) + the screen torn down + rebuilt (the
// view resumes the clock) → every safe cell → COAST CLEAR + the server's score (= its replay) → ONE TRY (a reload lands on the end). A second
// phone on a 150 ms line: the tap's press still instant, the answers pipelined → three lights → CAUGHT. Every /api answer checked: no cell named
// that the record hasn't opened. THE NUMBERS: the dig round trip (p50 / p95) on the emulators + with 150 ms added, the calls + the record's size.
// CC2: THE SWEEP (a beam lands on the light — a tap during it still works; the lamp + the clock jump when it lands) · LOOK FLIPS mid-dig, mid-flood,
// mid-sweep + on the end screen (nothing resets) · THE WIN (COAST CLEAR, the sign steps aside, one big time, the line, the shrunk harbor with
// every light, SHARE, NEXT HARBOR: its day; the board + the switch gone) · RESUME onto the end screen · CAUGHT (three beams converge, no big time) ·
// the lights REVEALED only once a run is over · the share's inputs (no board) + the 1080 × 1350 image · 60 fps through the sweep, the catch +
// the lighthouse (the preview page — real frame timing, also at 4× CPU).
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import { createHarness } from './kit/harness.mjs';
import { endsOf, endsMachine } from './kit/daily-ends.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { party } from './kit/party.mjs';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { buildBoard, unpackBoard } from '../../api/_lib/cc-board.js';
import { dailySecret } from '../../api/_lib/daily-secret.js';
import { countsOf, nbOf, runView, replay, safeCount } from '../../js/games/coastclear/logic.js';
import { streakDay } from '../../js/core/streak.js';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';

// (COAST CLEAR ANY TIME, Dec 26 — in the cloud too now: the kit draws in plain software on Windows only (kit/puppeteer.mjs), so on Linux this browser imitated a graphics chip on the
//  processor and the 60 FPS check read 47–52. The same way of drawing on every machine; the check and its limits are unchanged)
const H = await createHarness({ name: 'coastclear', slot: 'cc', sizes: [[390, 844], [402, 874], [430, 932]], extraArgs: process.env.GPU ? [] : ['--disable-gpu-compositing'] });
planned('e2e-coastclear', 45, () => H.checks.length);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const { log, sleep, ok, shotAll, BASE, browser } = H;
const day = streakDay(Date.now());
const board = buildBoard(day, await dailySecret(day)).board;   // (DM1 ADD-ON: THE DAILY SECRET — never the pepper)
const counts = countsOf(board), L = new Set(board.lights), NB = nbOf(board.w, board.h);
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(p * s.length))]) : null; };

const answers = [];   // every /api/daily answer the phones got: { name, body, req }
const rttA = [];      // ALICE's round trips, gathered before each reload / tear-down (a mount starts its own list)
const grab = async page => { rttA.push(...(await page.evaluate(() => window.__coastclear ? window.__coastclear.rtts() : []))); };
const openPhone = async (slot, name, { latency = 0, before = null } = {}) => {
  const ctx = await browser.createBrowserContext();
  const page = await noticeSeen(await ctx.newPage());
  page.on('pageerror', e => H.errors.push(`${name} pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource/i.test(m.text())) H.errors.push(`${name}: ${m.text()}`); });
  page.on('response', async r => { if (r.url().endsWith('/api/daily') && r.request().method() === 'POST') { try { answers.push({ name, body: await r.json(), req: JSON.parse(r.request().postData() || '{}') }); } catch { /* fine */ } } });
  await page.setViewport(H.VIEW);
  if (latency) { const cdp = await page.createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: -1, uploadThroughput: -1 }); }
  if (before) await before(page);
  await page.goto(guardUrl(`${BASE}/tests/integration/coastclear-daily.html?emu&slot=${slot}&name=${name}`, 'e2e-coastclear'));
  await ready(page);
  return page;
};
const ready = page => page.waitForFunction(() => document.body.dataset.ready === '1' && window.__coastclear && window.__coastclear.ready(), { timeout: 30000 });
const S = page => page.evaluate(() => window.__coastclear.state());
const V = page => page.evaluate(() => window.__coastclear.view());
const cellSel = i => `.cc-cell[data-i="${i}"]`;
const tap = (page, i) => page.click(cellSel(i));
const idle = page => page.waitForFunction(() => window.__coastclear.state().pending === 0 && window.__coastclear.state().inflight === 0, { timeout: 20000 });
/** CC2 — every beam landed + gone (a spot's sweep is ~0.7 s + its hold / fade) */
const calm = page => page.waitForFunction(() => window.__coastclear.state().landing === 0 && window.__coastclear.state().beams === 0, { timeout: 10000 });
/** CC2 — flip the look (the console sets body[data-look]) and wait for the REAL end of the crossfade (the look's painted layer fully in, no CSS
 *  transition still running inside the screen) — never a fixed sleep (CC2 Group 0) */
const flipLook = async (page, look) => {
  await page.evaluate(l => { document.body.dataset.look = l; }, look);
  await page.waitForFunction(l => document.body.dataset.look === l && getComputedStyle(document.querySelector('.cc-screen'), '::after').opacity === (l === 'day' ? '1' : '0'), { timeout: 5000, polling: 'raf' }, look);
  await page.waitForFunction(() => { const scr = document.querySelector('.cc-screen'); return !document.getAnimations().some(a => a.constructor.name === 'CSSTransition' && a.playState === 'running' && (!a.effect || !a.effect.target || scr.contains(a.effect.target))); }, { timeout: 5000, polling: 'raf' });
};
const cellLook = (page, i) => page.$eval(`.cc-cell[data-i="${i}"]`, e => getComputedStyle(e).backgroundImage + '|' + getComputedStyle(e).boxShadow);
/** real frame timing in a page for ms (rAF intervals): fps, p95, frames over 25 ms */
const frames = (page, ms) => page.evaluate(ms => new Promise(res => { const t = []; let last = performance.now(); const t0 = last; const f = now => { t.push(now - last); last = now; if (now - t0 < ms) requestAnimationFrame(f); else { const s = t.slice(1).sort((a, b) => a - b); res({ fps: Math.round(10 * (t.length - 1) / ((now - t0) / 1000)) / 10, p95: Math.round(10 * s[Math.floor(s.length * 0.95)]) / 10, long: s.filter(x => x > 25).length }); } }; requestAnimationFrame(f); }), ms);
const openSet = v => new Set(v.open.map(c => c[0]));
const pidOf = page => page.evaluate(() => window.__daily.pid);
/** CC2 — the sounds that actually STARTED on the audio context (js/games/coastclear/sfx.js#ccSfxPlayed — after the console's unlock-on-tap) */
const played = page => page.evaluate(() => import('/js/games/coastclear/sfx.js').then(m => m.ccSfxPlayed().map(x => x.name)));
const recOf = async page => val(`dly/coastclear/${day}/p/${await pidOf(page)}`);

await H.run(async () => {
  await ref(`dly/coastclear/${day}`).remove();   // a fresh day on the emulator (the board itself is the pepper's: rebuilt the same)
  const p = await openPhone('cc0', 'ALICE');
  // ---- START: the opening only; plain type + drawn objects (no pills, no glyph icons, no emoji, no dev text)
  let v = await V(p);
  ok(v.open.length === board.open.length && v.open.every(([c, n]) => counts[c] === n) && v.lit.length === 0, `START: the pre-opened safe area exactly (${v.open.length} cells, every number the server's), nothing else`);
  const look = await p.evaluate(() => ({
    pill: [...document.querySelectorAll('.cc-screen *')].some(e => parseFloat(getComputedStyle(e).borderRadius) >= 100),
    glyph: /[⌫✓✕]|\p{Extended_Pictographic}/u.test(document.querySelector('.cc-screen').innerText),
    text: document.querySelector('.cc-screen').innerText.replace(/\s+/g, ' ').trim(),
    lamps: document.querySelectorAll('.cc-spot').length, buoy: !!document.querySelector('.cc-ctr canvas.cc-lc') && !!document.querySelector('.cc-led canvas.cc-lc') && /^the time \d+:\d\d$/.test(document.querySelector('.cc-led').getAttribute('aria-label')), mode: document.querySelector('.cc-mode-b.is-on').dataset.m,
    words: [...document.querySelectorAll('.cc-mode-b .cc-gl-t')].map(e => e.textContent),
    cell: document.querySelector('.cc-cell').getBoundingClientRect().width,
  }));
  ok(!look.pill && !look.glyph && look.lamps === 3 && look.buoy && look.mode === 'dig' && look.words.includes('BEACON') && !look.words.includes('BUOY') && !/undefined|null|NaN|error|buoy/i.test(look.text), `THE RADAR: the three warning lamps, the time + the beacons in their windows, DIG on, BEACON (never BUOY) — no capsule, no glyph icon, no dev text ("${look.text.slice(0, 60)}…")`);
  ok(look.cell >= 36 && look.cell <= 40, `the cells ~38 pt at 390 wide (${look.cell.toFixed(1)})`);
  await shotAll(p, 'cc-01-opening');

  // ---- a DIG: a numbered cell beside the opening → its number from the server
  const opening = new Set(board.open);
  const num = [...Array(108).keys()].find(i => !opening.has(i) && counts[i] > 0 && NB[i].some(j => opening.has(j)));
  // (DFIX5 — THE SONAR PING: the rings are on the cell IN THE SAME pointerdown event, before any answer; the tapped number SURFACES — no delay)
  const pressNow = await p.evaluate(sel => { const el = document.querySelector(sel); const r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.x + 4, clientY: r.y + 4, pointerId: 3, button: 0 })); const now = el.classList.contains('is-press'); const ping = el.classList.contains('is-ping') && [...document.querySelectorAll('.cc-pg')].some(g => g.dataset.i === el.dataset.i && g.firstChild.getAnimations().length > 0); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: r.x + 4, clientY: r.y + 4, pointerId: 3, button: 0 })); return now && ping; }, cellSel(num));
  await idle(p);
  v = await V(p);
  ok(pressNow && openSet(v).has(num) && new Map(v.open).get(num) === counts[num], `a DIG: the tile pressed + THE SONAR PING on it in the same event (DFIX5), the number (${counts[num]}) from the server`);
  { const surf = await p.$eval(cellSel(num), e => ({ n: e.dataset.n, rings: e.classList.contains('is-ping') ? 2 : 0 }));   // (THE RADAR: the digit = a glyph-sheet frame — data-n; the rings are the square's own)
    await p.waitForFunction(sel => !document.querySelector(sel).classList.contains('is-ping'), { timeout: 2000 }, cellSel(num));
    ok(surf.n === String(counts[num]), `the number SURFACED the moment it landed ("${surf.n}"); the rings go by themselves (${surf.rings} still out then)`); }
  // CC2 — THE LOOK FLIP mid-dig: the tap fires, the look flips while it's in flight → the answer still lands, the tile re-themes, the switch kept
  {
    const nxt = [...Array(108).keys()].find(i => !openSet(v).has(i) && !L.has(i) && counts[i] > 0 && NB[i].some(j => openSet(v).has(j)));
    const night = await cellLook(p, nxt);
    const fired = await p.evaluate(i => { window.__coastclear.tap(i); return window.__coastclear.state().pending; }, nxt);
    await flipLook(p, 'day');
    await idle(p);
    const day = await cellLook(p, nxt);
    const vv = await V(p);
    const pic = await p.waitForFunction(() => window.__coastclear.pic() === 'day', { timeout: 6000 }).then(() => 'day', () => 'night');
    // (THE RADAR: the CRT is the SAME by day — the stills; only the painted console changes with the look)
    ok(fired === 1 && new Map(vv.open).get(nxt) === counts[nxt] && day === night && pic === 'day' && (await S(p)).mode === 'dig', `LOOK FLIP mid-dig → DAY: the dig in flight still landed (its number), the painted console turned to DAY (the radar screen the same), the switch kept on DIG [${pic}]`);
    await flipLook(p, 'night');
    v = vv;
  }

  // ---- DFIX3 ADD-ON — THE FADE ON LEAVING (audio/engine.js): the page leaves → the master ramps on the audio clock, THEN the context suspends;
  // back → it resumes and ramps up from 0 (the log's order; the master back at 1; the sounds still play after)
  {
    { const vp = p.viewport(); await p.mouse.click(Math.round(vp.width / 2), 30); }   // (a real tap — on the painted name plate: the engine unlocks + makes its context — the page had only scripted taps so far)
    await p.waitForFunction(() => import('/js/audio/engine.js').then(E => E.audioHealth().state === 'running'), { timeout: 5000 }).catch(() => {});
    const aud = await p.evaluate(async () => {
      const E = await import('/js/audio/engine.js');
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const n0 = E.audioEvents().length;
      const before = E.audioHealth();
      E.simulateVisible(false);
      const mid = E.audioHealth();                 // (right after: the ramp is scheduled, the context still runs)
      await wait(E.FADE.suspendMs + 250);
      const hidden = E.audioHealth();
      E.simulateVisible(true);
      await wait(E.FADE.inS * 1000 + 350);
      const back = E.audioHealth();
      const log = E.audioEvents().slice(n0).map(e => e.m);
      const idx = k => log.findIndex(m => m.startsWith(k));
      return { before: before.state, mid: mid.state, hidden: hidden.state, back: back.state, master: back.master, log, order: [idx('fade out'), idx('suspended after the fade'), idx('fade in')] };
    });
    const ordered = aud.order.every(i => i >= 0) && aud.order[0] < aud.order[1] && aud.order[1] < aud.order[2];
    ok(aud.before === 'running' && aud.mid === 'running' && aud.hidden === 'suspended' && aud.back === 'running' && ordered && aud.master > 0.95,
      `THE FADE ON LEAVING: running → fade out (still running: the ramp first) → suspended → back: fade in → running, the master back at ${aud.master} (${aud.log.join(' · ')})`);
  }

  // ---- a FLOOD: a 0 outside what's open → its whole calm area in ONE answer
  const zero = [...Array(108).keys()].find(i => !openSet(v).has(i) && counts[i] === 0);
  if (zero != null) {
    const n0 = answers.length;
    const clockF = await p.evaluate(() => window.__coastclear.state().clock);
    await tap(p, zero);
    await flipLook(p, 'day');                         // CC2 — THE LOOK FLIP mid-flood (the dig in flight / the ripple running)
    await idle(p);
    v = await V(p);
    const a = answers.slice(n0).find(x => x.req.action === 'dig' && x.req.cell === zero);
    ok(a && a.body.cells.length > 1 && a.body.cells.every(([c]) => openSet(v).has(c)), `a FLOOD: the 0 opened ${a && a.body.cells.length} cells in one answer`);
    const secs0 = t => t.split(':').reduce((m, x) => m * 60 + Number(x), 0);
    ok(await p.$eval(cellSel(zero), e => e.classList.contains('is-open')) && secs0(await p.evaluate(() => window.__coastclear.state().clock)) >= secs0(clockF), 'LOOK FLIP mid-flood → DAY: the flood still opened, the clock carried on (nothing reset)');
    await shotAll(p, 'cc-01b-day', [[390, 844]]);
    await flipLook(p, 'night');
  } else log('(no 0 left outside the opening on today\'s board)');

  // ---- BUOYS (long-press) + a CHORD: an open number with exactly its lights buoyed → its other neighbours open
  v = await V(p);
  let chorded = false;
  for (const [c, n] of v.open) {
    if (n <= 0) continue;
    const unk = NB[c].filter(j => !openSet(v).has(j));
    const lights = unk.filter(j => L.has(j)), safe = unk.filter(j => !L.has(j));
    if (!lights.length || !safe.length || lights.length !== n) continue;
    const pg0 = await p.evaluate(() => window.__coastclear.pings()), n00 = answers.length;
    // (DAILY A — CC_DIG_ON 'down', the default: buoys come from the BUOY switch only — a tap in BUOY mode lays it on the touch-down; the 'up'
    //  setting's long-press buoy is proven in kit/cc-touch.mjs)
    await p.click('.cc-mode-b[data-m="buoy"]');
    for (const j of lights) await tap(p, j);
    await p.click('.cc-mode-b[data-m="dig"]');
    const bu = await p.evaluate(() => window.__coastclear.buoys());
    const pg1 = await p.evaluate(() => window.__coastclear.pings());
    ok(lights.every(j => bu.includes(j)) && (await S(p)).pending === 0 && answers.length === n00 && pg1 === pg0, `BUOYS by the BUOY switch: ${lights.length} placed on the phone on the touch-down (no server call, no ping — never a dig)`);
    const n0 = answers.length;
    await tap(p, c); await idle(p);
    v = await V(p);
    const a = answers.slice(n0).find(x => x.req.action === 'chord');
    ok(a && safe.every(j => openSet(v).has(j)) && a.body.lit.length === 0, `a CHORD on the ${n}: ${safe.length} neighbour(s) opened in one call`);
    chorded = true;
    break;
  }
  ok(chorded, 'a chordable number was found on today\'s board');
  // CC2 — the switch's click (trusted taps on the two halves)
  await p.click('.cc-mode-b[data-m="buoy"]'); await p.click('.cc-mode-b[data-m="dig"]');

  // ---- a SPOT: dig a light → +30 s, the lamp lit, the light stays, play goes on
  const clock0 = await p.evaluate(() => window.__coastclear.state().clock);
  v = await V(p);
  const bu0 = new Set(await p.evaluate(() => window.__coastclear.buoys()));
  const light = board.lights.find(c => !bu0.has(c));
  // CC2 — THE SWEEP: the beam is in the air (the cell not lit yet, the lamp + the clock not jumped), a tap DURING it still works, a look flip mid-sweep
  // changes nothing; then it lands: the cell lit, one lamp, +30 s
  await tap(p, light);
  await p.waitForFunction(() => window.__coastclear.state().beams > 0, { timeout: 5000 });
  const mid = await p.evaluate(sel => ({ lit: document.querySelector(sel).classList.contains('is-lit'), lamps: document.querySelectorAll('.cc-spot.is-on').length, st: window.__coastclear.state() }), cellSel(light));
  const openNow = openSet(await V(p));
  const during = [...Array(108).keys()].find(i => !L.has(i) && !openNow.has(i) && !bu0.has(i));
  if (during != null) await p.evaluate(i => window.__coastclear.tap(i), during);
  await flipLook(p, 'day');
  await calm(p); await idle(p);
  const s1 = await S(p);
  ok(!mid.lit && mid.lamps === 0 && mid.st.spots === 1 && mid.st.shown === 0, 'THE SWEEP: the beam in the air — the light not painted yet, no lamp lit, the clock not jumped (the server already counted it)');
  ok(during == null || openSet(await V(p)).has(during), 'a tap DURING the sweep still dug (play never stops)');
  ok(s1.spots === 1 && s1.shown === 1 && s1.beams === 0, 'a LOOK FLIP mid-sweep: the beam still landed (one lamp lit, the spot counted)');
  await shotAll(p, 'cc-02b-spotted-day', [[390, 844]]);
  const snd = await played(p);
  ok(['dig', 'flood', 'buoy', 'mode', 'spotted'].every(n => snd.includes(n)), `THE SOUNDS start on the audio context after the first tap's unlock: ${[...new Set(snd)].join(' · ')}`);
  await flipLook(p, 'night');
  const secs = t => t.split(':').reduce((m, x) => m * 60 + Number(x), 0);
  ok(s1.spots === 1 && !s1.done && (await p.$eval(cellSel(light), e => e.classList.contains('is-lit'))) && (await p.$$eval('.cc-spot.is-on', e => e.length)) === 1 && secs(s1.clock) - secs(clock0) >= 30,
    `SPOTTED: one lamp lit, the light stays in its cell, the clock +30 s (${clock0} → ${s1.clock}), play goes on`);
  await shotAll(p, 'cc-02-spotted', [[390, 844]]);

  // ---- a REFRESH mid-run resumes: the cells, the light, the buoys (the phone's own, kept)
  const before = await V(p), buB = (await p.evaluate(() => window.__coastclear.buoys())).sort();
  await grab(p);
  await p.reload(); await ready(p);
  const after = await V(p), buA = (await p.evaluate(() => window.__coastclear.buoys())).sort();
  ok(after.open.length === before.open.length && after.lit.join() === before.lit.join() && after.spots === 1 && buA.join() === buB.join(), `REFRESH → the run resumes from the server (${after.open.length} cells, 1 light) + the buoys come back`);

  // ---- a PAUSE (THE DAILY MODULE calls it when the room starts a game) + the screen torn down → rebuilt: the clock goes on by itself
  // (DM1 — THE ROOM WINS: the server pauses only for a room that really started a game, with this phone in it)
  const pUid = await p.evaluate(() => window.__daily.uid);
  // (DFIX2 — THE ROOM WINS needs 2+ players: a second player in the room, else a room of one can't stop the clock)
  // (THE FIX PASS S6: the game start's stamp + ANOTHER player with a COUNTED profile — this fixture predated it)
  await ref('ppriv/pccee2ebob22/at').set(Date.now() - 7 * 86_400_000);
  await ref('rooms/CCEE').set({ meta: { hostId: pUid, status: 'playing', createdAt: Date.now(), go: { m: 'gccee', at: Date.now(), g: 'overclock' } }, players: { [pUid]: { name: 'ALICE', pid: await pidOf(p) }, 'cc-e2e-bob': { name: 'BOB', pid: 'pccee2ebob22' } } });
  await party('CCEE');   // (THE HARDENING PASS — D2: a REAL party — every player online + its own seat naming the room; this fixture predated it — red found by THE SERVER-REVIEW PASS's local run)
  await p.evaluate(() => window.__api({ action: 'pause', room: 'CCEE' }));
  await grab(p);
  await p.evaluate(() => window.__suspend());
  await sleep(2500);
  const recP = await recOf(p);
  ok(recP.p && recP.p.n === 1 && recP.p.at, 'PAUSED on the server (the clock stopped)');
  await p.evaluate(() => window.__resume());
  await ready(p);
  await p.waitForFunction(() => !window.__coastclear.state().paused, { timeout: 10000 });
  const recR = await recOf(p);
  ok(recR.p.n === 1 && recR.p.at == null && recR.p.ms >= 2400 && (await S(p)).pauses === 1, `RESUMED by the screen coming back: the pause closed on the server (${recR.p.ms} ms stopped, +15 s)`);

  // ---- every safe cell (taps fired fast — pipelined) → COAST CLEAR + the server's score
  for (let round = 0; round < 4; round++) {
    v = await V(p);
    const left = [...Array(108).keys()].filter(i => !L.has(i) && !openSet(v).has(i));
    if (!left.length) break;
    const bu = new Set(await p.evaluate(() => window.__coastclear.buoys()));
    for (const i of left) { if (bu.has(i)) await p.evaluate(k => window.__coastclear.long(k), i); await tap(p, i); }   // (a stray buoy lifted first — DAILY A: no long-press buoy by default)
    await idle(p);
  }
  await p.waitForFunction(() => window.__coastclear.state().end, { timeout: 15000 });
  await p.waitForFunction(() => window.__coastclear.finished() === 'RECORDED', { timeout: 15000 });
  const fin = await recOf(p), rep = replay(fin, board);
  const score = await p.evaluate(() => window.__coastclear.score());
  const endOf = page => page.evaluate(() => ({
    t: document.querySelector('.cc-end-t').textContent, n: (document.querySelector('.cc-end-n') || {}).textContent, line: document.querySelector('.cc-end-line').textContent.replace(/\u00a0/g, ' '),   // (CITY A: the screen keeps each number with its unit — no-break spaces)
    buoys: window.__coastclear.buoys().length, text: document.querySelector('.cc-screen').innerText,
    gone: !document.querySelector('.cc-play:not([hidden])') && !document.querySelector('.cc-mode:not([hidden])'),
    sign: getComputedStyle(document.querySelector('.cc-sign')).opacity, lh: document.querySelector('.cc-screen').classList.contains('is-wash') && !!document.querySelector('.cc-wash-t'),
    inFace: (() => { const t = document.querySelector('.cc-end-t').getBoundingClientRect(), f = document.querySelector('.cc-end-face').getBoundingClientRect(); return t.top >= f.top - 1 && t.bottom <= f.bottom + 1; })(),
    map: [...document.querySelectorAll('.cc-mc')].map(c => c.className.replace('cc-mc ', '')),
    share: !!document.querySelector('.cc-end .cc-mode-b.cc-share:not(.is-on)') && !!document.querySelector('.cc-end .cc-mode-b.dy-endback.is-on') && !document.querySelector('.cc-end .btn'), next: document.querySelector('.cc-end-next').getAttribute('aria-label') || '',
    still: document.querySelector('.cc-end').classList.contains('is-still'),
    pill: [...document.querySelectorAll('.cc-screen *')].some(e => parseFloat(getComputedStyle(e).borderRadius) >= 100 && e.getBoundingClientRect().width > e.getBoundingClientRect().height * 1.6),
    top: document.querySelector('.cc-end-t').getBoundingClientRect().top, foot: innerHeight - Math.max(...[...document.querySelectorAll('.cc-end [data-end]')].map(b => b.getBoundingClientRect().bottom)),
  }));
  const end = await endOf(p);
  ok(fin.o === 'clear' && rep && score === rep.score && end.t === 'COAST CLEAR' && end.line === '1 SPOTTED · +30 s · 1 PAUSE · +15 s' && end.n === `${Math.floor(score / 60)}:${String(score % 60).padStart(2, '0')}`, `COAST CLEAR: the server's score ${score} = its replay = the big time (${end.n}) — "${end.line}"`);
  ok(end.gone && end.inFace && end.lh && end.share && /^NEXT HARBOR: (SUN|MON|TUES|WEDNES|THURS|FRI|SATUR)DAY$/.test(end.next) && !end.pill, `THE WIN SCREEN (THE RADAR): the green COAST CLEAR wash swept the board, then the board + the glass gone, the result ON THE SCREEN FACE, SHARE, ${end.next} — no capsule${end.gone && end.inFace && end.lh && end.share && !end.pill ? '' : ` [${JSON.stringify({ gone: end.gone, inFace: end.inFace, lh: end.lh, share: end.share, pill: end.pill })}]`}`);
  { const E = await endsOf(p, '.cc-end'); ok(endsMachine(E, 'glass'), `THE END: SHARE + BACK TO THE DAILIES = the two wells' glass (${JSON.stringify(E && [E.s, E.k])})`); }
  const kinds = k => end.map.filter(c => c.includes(`is-${k}`)).length;
  ok(end.map.length === 108 && kinds('spot') === 1 && kinds('buoy') === 17 && kinds('open') === 108 - 18 && end.buoys === 17 && !/null|undefined/.test(end.text), `THE FINISHED HARBOR shrunk: 90 open (numbers), 1 gold light, 17 buoys — every light shown (deduced on a clear)`);
  ok(end.foot >= 0, `the end's two glass buttons on screen, in the wells (${Math.round(end.foot)} pt to spare)`);
  const inputs = await p.evaluate(() => window.__coastclear.shareInputs());
  const img = await p.evaluate(async () => { const S = await import('/js/games/coastclear/share.js'); const cv = S.renderShare({ inputs: window.__coastclear.shareInputs(), look: 'night' }); return [cv.width, cv.height]; });
  ok(JSON.stringify(Object.keys(inputs).sort()) === JSON.stringify(['caught', 'dayNo', 'head', 'line', 'site', 'spots', 'time']) && inputs.spots === 1 && img.join() === '1080,1350' && /^COAST CLEAR #\d+ · \d+:\d\d · 1 spotted · neonspeakeasy\.com$/.test(await p.evaluate(() => window.__coastclear.shareLine())), `THE SHARE: the card's inputs (no board — head / time / line / lamps / day / site), a 1080 × 1350 image, the one line`);
  await shotAll(p, 'cc-03-clear');
  ok((await played(p)).some(n => /^win-(night|day)$/.test(n)), 'the WIN sting (the look\'s) with the green COAST CLEAR wash');
  await flipLook(p, 'day');
  ok((await endOf(p)).t === 'COAST CLEAR' && !!(await p.$('.cc-end.is-in')), 'a LOOK FLIP on the end screen: it stands');
  await shotAll(p, 'cc-03-clear-day', [[390, 844]]);
  await flipLook(p, 'night');
  // ---- ONE TRY: a reload lands on the end; the server keeps the first score
  await grab(p);
  await p.reload(); await ready(p);
  await p.waitForFunction(() => window.__coastclear.state().end, { timeout: 10000 });
  const endR = await endOf(p);
  ok(endR.still && endR.gone && endR.t === 'COAST CLEAR' && endR.map.length === 108, 'RESUME onto the end screen: lands on it at once (no motion replayed), the harbor drawn');
  await p.evaluate(() => window.__suspend()); await p.evaluate(() => window.__resume()); await ready(p);
  await p.waitForFunction(() => window.__coastclear.state().end, { timeout: 10000 });
  ok((await endOf(p)).still, 'torn down + rebuilt on the end screen: the same clean landing');
  const again = await p.evaluate(() => window.__api({ action: 'finish' }));
  const dig2 = await p.evaluate(() => window.__api({ action: 'dig', cell: 0 }).then(() => 'ok', e => e.code));
  ok(again.again === true && again.score === score && dig2 === 'finished', 'ONE TRY: a reload shows the end, a second finish gets the stored score back, a dig after the end is refused');
  const calls = answers.filter(a => a.name === 'ALICE');

  // ---- a SECOND PHONE on a 150 ms line: the press still instant, the taps pipelined; three lights → CAUGHT
  const q = await openPhone('cc1', 'BOB', { latency: 150 });
  // (THE SERVER-REVIEW PASS — THE ANSWER GATE: BOB is a COUNTING profile (made a week ago), so CAUGHT reveals the board; a same-day profile's
  //  CAUGHT doesn't — checked below)
  await ref(`ppriv/${await pidOf(q)}/at`).set(Date.now() - 7 * 86_400_000);
  const qv = await V(q);
  const safeQ = [...Array(108).keys()].filter(i => !L.has(i) && !openSet(qv).has(i)).slice(0, 6);
  const t0 = Date.now();
  const press = await q.evaluate(sels => sels.map(sel => { const el = document.querySelector(sel); const r = el.getBoundingClientRect(); const t = performance.now(); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.x + 4, clientY: r.y + 4, pointerId: 9, button: 0 })); const ok = el.classList.contains('is-press'); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: r.x + 4, clientY: r.y + 4, pointerId: 9, button: 0 })); return { ok, ms: performance.now() - t }; }), safeQ.map(cellSel));
  // DFIX3 — COALESCED MOVES: the first tap's call flies at once, the five behind it QUEUE and go out together in the next call (2 calls for 6 taps)
  const peak = await q.evaluate(() => { const s = window.__coastclear.state(); return { inflight: s.inflight, queued: s.queued, calls: s.calls }; });
  await idle(q);
  const all = Date.now() - t0;
  const callsNow = await q.evaluate(() => window.__coastclear.state().calls);
  const made = callsNow - peak.calls + 1;   // (the first call was already counted in `peak`)
  ok(press.every(x => x.ok && x.ms < 16) && peak.inflight === 1 && peak.queued >= 3 && made <= 3, `150 ms LINE: every press shows in the same event (${Math.max(...press.map(x => x.ms)).toFixed(1)} ms max), ${peak.queued} taps queued behind the one in flight, six taps in ${made} call${made === 1 ? '' : 's'} (coalesced), all answered in ${all} ms`);
  const tapsB = await q.evaluate(() => window.__coastclear.taps());
  ok(tapsB.length >= 6 && tapsB.every(t => t.ms > 0) && tapsB.some(t => t.server && 'tx' in t.server), `the dev timing: ${tapsB.length} taps timed (tap → number ${tapsB.map(t => t.ms).join(' / ')} ms), Server-Timing read (${JSON.stringify(tapsB.find(t => t.server) && tapsB.find(t => t.server).server)})`);
  // DFIX5 — THE PING NEVER HOLDS A NUMBER BACK: the first tap's number was on screen within a frame of its answer (the tap → number time less
  // the call's own network time, from the browser's resource entry)
  { const lag = await q.evaluate(t0 => { const e = performance.getEntriesByType('resource').filter(x => /\/api\/daily$/.test(x.name) && x.startTime >= t0 - 5)[0]; const t = window.__coastclear.taps()[0]; return e && t ? Math.round(t.ms - (e.responseEnd - e.startTime)) : null; }, await q.evaluate(() => performance.now()) - (Date.now() - t0) - 50);
    ok(lag != null && lag < 40, `the number lands the moment its answer does — never held for the ping (tap → number minus the call: ${lag} ms)`); }
  // NO READOUT, THE FIRST ROW CLEAR (Ben, Dec 23): BOB made the owner on the emulators (testAdmins — ADMIN_PIDS on the live site), a fresh start
  // says so (the server's flag stays), a dig is timed (`taps()`) — and nothing lies on the first row: every square of it is its own top element
  {
    const bobPid = await pidOf(q);
    await ref(`testAdmins/${bobPid}`).set(true);
    const said = await q.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'start', game: 'coastclear' })).then(r => r.owner === true, e => String(e.message || e)));
    await q.evaluate(() => window.__coastclear.resync());
    const before = await q.evaluate(() => window.__coastclear.taps().length), v2 = await V(q), c2 = [...Array(108).keys()].find(i => !L.has(i) && !openSet(v2).has(i));
    await tap(q, c2); await idle(q); await calm(q);
    const d = await q.evaluate(() => { const cells = [...document.querySelectorAll('.cc-cell')].slice(0, 9), face = document.querySelector('.cc-face'); const over = [...face.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(), f = cells[0].getBoundingClientRect(); return e.textContent.trim() && !e.closest('.cc-board, .cc-hint') && getComputedStyle(e).opacity !== '0' && getComputedStyle(e).display !== 'none' && r.width > 0 && r.top < f.bottom && r.bottom > f.top && !e.closest('.cc-wash'); }).map(e => e.className);
      return { diag: !!document.querySelector('.cc-diag'), over, text: /\bMEDIAN\b|\bNET \d/.test(document.querySelector('.cc-screen').textContent), top: cells.filter(c => { const r = c.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + 3); return e === c || c.contains(e); }).length, taps: window.__coastclear.taps().length }; });
    await ref(`testAdmins/${bobPid}`).remove();
    ok(said === true && d.taps > before && !d.diag && !d.text && !d.over.length && d.top === 9, `NO READOUT on the owner's own phone (the server still says owner: ${said}): the first row's nine squares lie open (${d.top} of 9)${d.over.length ? `, over it: ${d.over}` : ''}; the dig was timed all the same`);
    await shotAll(q, 'cc-02b-owner-no-readout');
  }
  for (const c of board.lights.slice(0, 2)) { await tap(q, c); await calm(q); }
  await tap(q, board.lights[2]);
  const conv = await q.waitForFunction(() => window.__coastclear.state().beams >= 3, { timeout: 8000, polling: 'raf' }).then(() => true, () => false);
  await q.waitForFunction(() => window.__coastclear.state().end, { timeout: 15000 });
  const qs = await S(q);
  const qEnd = await q.$eval('.cc-end-t', e => e.textContent);
  const qLook = await q.evaluate(() => ({ n: !!document.querySelector('.cc-end-n'), line: document.querySelector('.cc-end-line').textContent.replace(/\u00a0/g, ' '), sign: getComputedStyle(document.querySelector('.cc-sign')).opacity, lh: !!document.querySelector('.cc-lh-beam'), dim: getComputedStyle(document.querySelector('.cc-end-map')).opacity, light: document.querySelectorAll('.cc-mc.is-light, .cc-mc.is-buoy').length + document.querySelectorAll('.cc-mc.is-spot').length }));
  ok((await played(q)).includes('caught') && !(await played(q)).some(n => /^win/.test(n)), 'the CAUGHT sound with the converging spotlights (no win sound)');
  ok(conv && !qLook.n && /^3 SPOTTED · \d+:\d\d$/.test(qLook.line) && qLook.sign === '1' && !qLook.lh && Number(qLook.dim) < 1 && qLook.light === 18, `CAUGHT: three beams converged, then CAUGHT — no big time, one line (${qLook.line}), the sign stays, no lighthouse, the harbor dimmed with EVERY light revealed (18)${conv && !qLook.n && qLook.sign === '1' && !qLook.lh && Number(qLook.dim) < 1 && qLook.light === 18 ? '' : ` [${JSON.stringify({ conv, ...qLook })}]`}`);
  await q.waitForFunction(() => window.__coastclear.finished() === 'RECORDED', { timeout: 15000 });
  const qRec = await recOf(q);
  ok(qs.out === 'caught' && qs.spots === 3 && qEnd === 'CAUGHT' && replay(qRec, board).score > 9999, `CAUGHT: the third light ends the run (score ${replay(qRec, board).score} — below every finished run)`);
  await shotAll(q, 'cc-04-caught', [[390, 844]]);
  let calRec = null;
  { // THE ANSWER GATE on the real screen: CAL, a profile made today, caught → the dimmed harbor shows only the three lights that found CAL, never the board
    const r3 = await openPhone('cc3', 'CAL'), seen = [];
    r3.on('response', async r => { if (r.url().includes('/api/daily')) { try { if ((await r.text()).includes('"reveal"')) seen.push(1); } catch { /* */ } } });
    for (const c of board.lights.slice(0, 2)) { await tap(r3, c); await calm(r3); }
    await tap(r3, board.lights[2]);
    await r3.waitForFunction(() => window.__coastclear.state().end, { timeout: 15000 });
    const lit3 = await r3.evaluate(() => ({ spot: document.querySelectorAll('.cc-mc.is-spot').length, light: document.querySelectorAll('.cc-mc.is-light').length }));
    await r3.waitForFunction(() => window.__coastclear.finished() === 'RECORDED', { timeout: 15000 });
    calRec = await recOf(r3);
    ok(lit3.spot === 3 && lit3.light === 0 && !seen.length, `THE ANSWER GATE: a same-day profile CAUGHT — its 3 spots, no other light revealed, no board in any answer (${JSON.stringify(lit3)})`);
    await r3.browserContext().close();
  }
  const rttB = await q.evaluate(() => window.__coastclear.rtts());

  // ---- NO LEAK: every answer names only cells its player's record has opened / lights it has spotted; no board, no record
  const finals = { ALICE: runView(fin, board), BOB: runView(qRec, board), CAL: runView(calRec, board) };
  let bad = 0;
  for (const a of answers) for (const b of (a.body && a.body.answers ? a.body.answers : [a.body])) {   // (DFIX3: a coalesced call's slots, each checked)
    const f = finals[a.name], open = new Map(f.open), lit = new Set(f.lit);
    if (!b || b.refused) continue;
    for (const [c, n] of [...(b.cells || []), ...((b.run && b.run.open) || [])]) if (open.get(c) !== n) bad++;
    for (const c of [...(b.lit || []), ...((b.run && b.run.lit) || [])]) if (!lit.has(c)) bad++;
    if ((b.reveal && !b.done) || (b.run && b.run.reveal && !b.run.done)) bad++;      // (CC2: the lights revealed only once the run is over)
    if (/"(l|mv|board|counts)"/.test(JSON.stringify(b))) bad++;
  }
  ok(bad === 0 && answers.length > 40, `NO LEAK: ${answers.length} answers, every cell named was opened by its own player, no board / record in any`);

  // ---- CITY A — item 32, THE END LINE NEVER WRAPS A UNIT: 390 / 402 / 430 × both looks × 0–3 pauses × 0–2 spots on the preview's end screen —
  //      the line breaks only at a " · " (never "+15" | "s"), and the letter-spacing tightens a touch before any wrap
  { const bad = [], seen = new Set();
    for (const [w, hh] of [[390, 844], [402, 874], [430, 932]]) for (const look of ['night', 'day']) {
      const pg = await noticeSeen(await browser.newPage());
      await pg.setViewport({ width: w, height: hh, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await pg.goto(guardUrl(`${BASE}/tests/integration/coastclear-preview.html?end=clear&still=1&look=${look}&toggle=0`, 'e2e-coastclear'));
      await pg.waitForFunction(() => !!document.querySelector('.cc-end-line') && !!(window.__coastclear && window.__coastclear.endLineFor), { timeout: 30000 });
      for (let pauses = 0; pauses <= 3; pauses++) for (let spots = 0; spots <= 2; spots++) {
        const r = await pg.evaluate(async v => {
          const out = await window.__coastclear.endLineFor(v), el = document.querySelector('.cc-end-line'), t = el.firstChild, txt = t ? t.textContent : '';
          // where each line box begins: a char whose rect top moved down = a break before it
          const breaks = []; let top = null;
          for (let i = 0; i < txt.length; i++) { const rg = document.createRange(); rg.setStart(t, i); rg.setEnd(t, i + 1); const q = rg.getClientRects()[0]; if (!q) continue; if (top != null && q.top > top + 4) breaks.push(i); top = q.top; }
          return { ...out, breaks: breaks.map(i => txt.slice(Math.max(0, i - 3), i) + '|' + txt.slice(i, i + 4)), wrong: breaks.filter(i => !txt.slice(0, i).trimEnd().endsWith('·')).length };
        }, { out: 'clear', pauses, spots });
        seen.add(r.ls);
        if (r.wrong) bad.push(`${w} ${look} ${pauses}p ${spots}s: "${r.text.replace(/\u00a0/g, '_')}" breaks ${r.breaks.join(' , ')}`);
      }
      await pg.close();
    }
    ok(bad.length === 0, `THE END LINE: every number stays with its unit — 3 sizes × 2 looks × 0–3 pauses × 0–2 spots break only at " · " (letter-spacing used: ${[...seen].join(', ')})${bad.length ? ` · WRAPPED: ${bad.slice(0, 4).join(' · ')}` : ''}`); }

  // ---- CC2 — 60 FPS: real frame timing (rAF) through the sweep, the catch + the lighthouse, on the preview page (no network in the way), + at 4× CPU
  const perf = [];
  for (const [label, qs, ms] of [['the sweep', 'sweep=1', 1400], ['the catch', 'end=caught', 1700], ['the lighthouse', 'end=clear', 3200]]) {
    for (const cpu of [1, 4]) {
      const pg = await noticeSeen(await browser.newPage());
      await pg.setViewport(H.VIEW);
      if (cpu > 1) { const cdp = await pg.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu }); }
      await pg.goto(guardUrl(`${BASE}/tests/integration/coastclear-preview.html?${qs}&fdelay=50&toggle=0`, 'e2e-coastclear'));
      await pg.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 30000 });
      await pg.waitForFunction(() => window.__coastclear.state().beams > 0 || window.__coastclear.state().done, { timeout: 8000, polling: 'raf' });
      perf.push({ label, cpu, ...(await frames(pg, ms)) });
      await pg.close();
    }
  }
  log(`60 FPS — ${perf.map(x => `${x.label} ${x.cpu}×: ${x.fps} fps (p95 ${x.p95} ms, ${x.long} > 25 ms)`).join(' · ')}`);
  ok(perf.filter(x => x.cpu === 1).every(x => x.fps >= 55 && x.p95 <= 20), `60 FPS through the sweep, the catch + the lighthouse (${perf.filter(x => x.cpu === 1).map(x => `${x.fps}`).join(' / ')} fps)`);

  // ---- CC2 — THE FIRST-TAP CATCH (iOS: a tap's pointerup comes BEFORE the touchend that unlocks the audio): a buoy's sound asked for with NO
  // gesture yet, then a real tap 120 ms later unlocks it → the held sound still plays; asked for with no tap at all → it never plays
  {
    const pg = await noticeSeen(await browser.newPage());
    await pg.setViewport(H.VIEW);
    await pg.goto(guardUrl(`${BASE}/tests/integration/coastclear-preview.html?state=opening&toggle=0`, 'e2e-coastclear'));
    await pg.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 30000 });
    const free = await pg.evaluate(() => { const v = window.__coastclear.view(), open = new Set(v.open.map(c => c[0])); return [...Array(108).keys()].filter(i => !open.has(i)).slice(0, 2); });
    await pg.evaluate(i => { window.__coastclear.long(i); }, free[0]);          // (no gesture: the sound is held)
    await sleep(120);
    await pg.mouse.click(4, 400);                                               // a real tap on the screen → the console's unlock
    await pg.waitForFunction(() => import('/js/games/coastclear/sfx.js').then(m => m.ccSfxPlayed().some(x => x.name === 'buoy')), { timeout: 3000, polling: 100 }).catch(() => {});
    const got = await played(pg);
    await pg.evaluate(i => { window.__coastclear.long(i); }, free[1]);          // unlocked now: plays at once
    await sleep(150);
    const got2 = await played(pg);
    ok(got.includes('buoy') && got2.filter(n => n === 'unbuoy' || n === 'buoy').length >= 2, `THE FIRST-TAP CATCH: a sound asked for before the unlock plays once the tap unlocks the audio (${got2.join(' · ')})`);
    await pg.close();
    const pg2 = await noticeSeen(await browser.newPage());
    await pg2.goto(guardUrl(`${BASE}/tests/integration/coastclear-preview.html?state=opening&toggle=0`, 'e2e-coastclear'));
    await pg2.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 30000 });
    await pg2.evaluate(() => { const v = window.__coastclear.view(), open = new Set(v.open.map(c => c[0])); window.__coastclear.long([...Array(108).keys()].find(i => !open.has(i))); });
    await sleep(700);
    ok((await played(pg2)).length === 0, 'with no tap at all, nothing plays (never a sound without a gesture)');
    await pg2.close();
  }

  // ---- BEN'S ANSWERS (Dec 21) — A SLOW SERVER START: the answer took 6 s of the SERVER's work (`took`), its clock starts at the answer → the LED opens at 0:00
  {
    const slow = await openPhone('cc7', 'SLOW', { before: pg => pg.evaluateOnNewDocument(() => {
      const real = window.fetch.bind(window);
      window.fetch = async (u, o) => {
        if (!(/\/api\/daily$/.test(String(u)) && o && /"action":"start"/.test(String(o.body)))) return real(u, o);
        await new Promise(r => setTimeout(r, 6000));
        const a = await real(u, o), j = await a.json();
        window.__took = j.took; j.took = (j.took || 0) + 6000;
        return new Response(JSON.stringify(j), { status: a.status, headers: { 'content-type': 'application/json' } });
      };
    }) });
    const at = await slow.evaluate(() => ({ led: document.querySelector('.cc-led').getAttribute('aria-label') || '', ran: Date.now() + window.__coastclear.offset() - window.__coastclear.view().startedAt, took: window.__took }));
    ok(Number.isFinite(at.took) && /0:0[01]$/.test(at.led) && at.ran < 1500, `A SLOW SERVER START (6 s): the clock opens at zero — ${at.led}, ${Math.round(at.ran)} ms run (was half the wait)`);
    await slow.browserContext().close();
  }

  // ---- THE NUMBERS
  const digs = calls.filter(a => a.req.action === 'dig' || a.req.action === 'chord').length;
  log(`THE NUMBERS — ALICE: ${calls.length} /api/daily calls (${digs} digs + chords), the record ${JSON.stringify(fin).length} bytes, the board ${JSON.stringify(await val(`dly/coastclear/${day}/b`)).length} bytes`);
  log(`  the dig round trip on the emulators: p50 ${pct(rttA, 0.5)} ms · p95 ${pct(rttA, 0.95)} ms (${rttA.length} answers)`);
  { const tt = tapsB.filter(t => t.server), ph = k => pct(tt.map(t => Number(t.server[k]) || 0), 0.5);
    if (tt.length) log(`  the server's phases (Server-Timing, p50 on the emulators): auth ${ph('auth')} · pre ${ph('pre')} · load ${ph('load')} · tx ${ph('tx')} · total ${ph('total')} ms — tx attempts ${[...new Set(tt.map(t => String(t.server.tx_)))].join('/')}`); }
  log(`  with 150 ms added each way-ish (CDP latency 150): p50 ${pct(rttB, 0.5)} ms · p95 ${pct(rttB, 0.95)} ms — the press itself ${Math.max(...press.map(x => x.ms)).toFixed(1)} ms`);
  void safeCount; void unpackBoard;
});
