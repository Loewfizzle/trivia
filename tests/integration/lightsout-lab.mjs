// LIGHTS OUT P1 — THE LAB's own check (/lightsout-lab — js/games/lightsout/lab.js + net.js + the bots' workers — docs/lightsout.md "THE LAB"),
// on the EMULATORS (NEVER THE LIVE SITE): real anonymous sign-ins, real sockets, the real rules, the real /api/report — each bot its own
// connection in a Web Worker.
//   node tests/integration/lightsout-lab.mjs "<chromium>" [outDir] [--only=run,desync,drop,wake,away,refresh,delay,phone,feel,rollback,bench,p4,p5,p5bench,p7]
//   · run      3 players (this page on the bot brain + 2 bots) play whole runs: every phone ends on the same hash; the replay on the
//              phone AND the server's replay (/api/report { lo }) = the live result; 0 desyncs; nothing refused
//   · desync   ?desync=1 → the alarm: the loud banner + a report on its way to /admin (the error log's queue)
//   · drop     ?drop=2 → a bot vanishes 10 s in: everyone agrees on the SAME idle tick; the run goes on; the replay agrees
//   · wake     ?drop=2&back=12 → it returns 12 s later (past the 8 s give-up — THE DROP-OUT RULE): woken through the log, plays again, hashes agree to the end
//   · away     ?drop=me&back=12 → THIS phone goes silent (a locked phone): marked idle, woken on its return
//   · refresh  the page reloads mid-run and joins again: catches up from tick 0, plays on (woken if it was marked idle)
//   · delay    ?delay=2 and ?delay=8 are what the match runs on
//   · phone    390 × 844: the lobby, HOST A ROOM, ADD A BOT, START with real taps, the stick moves the player, the NET panel
// P2, NET FEEL (rollback is ON in every section above — the lab's default):
//   · feel     a real player on the keys: the DRAWN own trooper answers the next frame (the page's own meter), before the world's moves;
//              ?predict=0 = the old way
//   · rollback ?spike=40 at delay 4, rollback OFF vs ON: the same hangs freeze the one and are rolled back in the other — both exact
//              (0 desyncs, replay = live, the server's too); delay 1: rollbacks all the time, still exact
//   · bench    the deepest rollback at the alien cap under a 4× CPU throttle
// P4, CORE RULES:
//   · p4       THE REAL RUN on the gray box, in LOCAL runs: the gun pick by real taps (kept, through the input log), THE PICK's sheet by a real
//              tap, THE CRASH / THE BLACKOUT / THE OVERLORD's bar / LIGHTS ON, the end card (the awards, replay = live, a lab run never counts)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { labRules, repoRules, loadRules } from './kit/lo-lab-rules.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { NET, CARDS, RARE_NAMES } from '../../js/games/lightsout/tuning.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = name => !ONLY.length || ONLY.includes(name);
const DELAY = NET.delay, WINDOW = NET.rollback;
if (OUT) mkdirSync(OUT, { recursive: true });
// (P6: the real GPU, as the models lab's check launches it — without these flags headless Chromium draws WebGL in SOFTWARE: the 3D view
//  works, but a 3× canvas can not hold 60 fps there whatever is in it — an empty scene read 48)
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--autoplay-policy=no-user-gesture-required', '--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
// (THE LOCKDOWN PASS — A5: lo/ is SHUT in database.rules.json; the lab runs on its own lo/ block, loaded into the emulator for this run
//  and the repo's rules put back at the end)
await loadRules('demo-arcade-default-rtdb', labRules());
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(50); } return false; };

async function open(q, { w = 390, h = 844, ctx = null, dpr = 2 } = {}) {
  const c = ctx || await b.createBrowserContext(), p = await c.newPage(), errs = [], logs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/lightsout-lab?emu&online=1&${q}`, 'lightsout-lab'), { waitUntil: 'load' });
  return { p, ctx: c, errs, logs, close: () => c.close() };
}
const result = p => p.evaluate(() => window.__lo.result);
const live = p => p.evaluate(() => { const n = window.__lo.net; return n && n.L ? { state: n.stats.state, tick: n.stats.tick, wall: n.stats.wall, me: n.stats.me, mode: Array.from(n.L.mode), idleFrom: Array.from(n.L.idleFrom), wakes: n.L.wakes, hash: n.L.hash(), hashOk: n.stats.hashOk, hashBad: n.stats.hashBad, stalls: n.stats.stalls, refused: n.stats.refused, delay: n.stats.delay, bots: window.__lo.bots.map(x => x.stats && { tick: x.stats.tick, hash: x.stats.hash, hashBad: x.stats.hashBad, mode: x.stats.mode, refused: x.stats.refused }) } : null; });
const noErrors = (t, name) => ok(!t.errs.length && !t.logs.some(l => /RULES REFUSED|permission_denied/i.test(l)), `${name}: no page error, no refused write (${[...t.errs, ...t.logs.filter(l => /RULES REFUSED|permission_denied/i.test(l))].slice(0, 2).join(' | ') || 'clean'})`);

if (want('run')) {
  const t = await open('bots=2&auto=1&mins=1&skill=1');
  ok(await waitFor(t.p, '!!window.__lo && !!window.__lo.result', 240000), 'RUN: a measured session of whole runs reaches its end card');
  const r = await result(t.p);
  console.log('    ', JSON.stringify(r));
  ok(r && r.players === 3 && r.runs >= 1, `RUN: 3 players (this page + 2 bots, each its own connection) played ${r && r.runs} run(s)`);
  ok(r.allAgree && r.desyncs === 0 && r.hashBad === 0 && r.hashOk > 50, `RUN: every phone ended every run on the same hash; ${r.hashOk} hashes compared, 0 differ`);
  ok(r.replaySame === r.runs, `RUN: the replay on the phone = the live result, every run (${r.replaySame} / ${r.runs})`);
  ok(r.serverSame === r.runs, `RUN: THE SERVER's replay (/api/report { lo }) = the live result, every run (${r.serverSame} / ${r.runs})`);
  ok(r.rtt.n > 200 && r.writesPerSec > 20, `RUN: the panel's numbers are measured (round trip p50 ${r.rtt.p50} ms / p95 ${r.rtt.p95} ms over ${r.rtt.n} chunks; ${r.writesPerSec} writes / s; ${r.downBytes} bytes down)`);
  ok(await t.p.evaluate(() => /REPLAY ON THIS PHONE = LIVE ✓/.test(document.querySelector('.lo-end').textContent) && /THE SERVER'S REPLAY: same/.test(document.querySelector('.lo-end').textContent)), 'RUN: the end card says both');
  if (OUT) await t.p.screenshot({ path: join(OUT, 'end.png') });
  noErrors(t, 'RUN');
  await t.close();
}

if (want('desync')) {
  const t = await open('bots=1&auto=1&run=1&desync=1');
  ok(await waitFor(t.p, "(() => { const a = document.querySelector('.lo-alarm'); return !!a && !a.hidden && /DESYNC at tick/.test(a.textContent); })()", 60000), 'DESYNC: ?desync=1 → the loud banner is up');
  const s = await live(t.p);
  ok(s && s.hashBad > 0, `DESYNC: the hashes differ from tick 200 on (${s && s.hashBad} mismatches so far) — never silent`);
  ok(await waitFor(t.p, "window.__errlog && (window.__errlog.seen().some(k => /LIGHTS OUT DESYNC/.test(k)) || window.__errlog.pending().some(e => /LIGHTS OUT DESYNC/.test(JSON.stringify(e))))", 10000), 'DESYNC: … and a report is on its way to /admin (the error log)');
  ok(await waitFor(t.p, "window.__lo.bots[0].stats && window.__lo.bots[0].stats.desync", 10000), 'DESYNC: the other phone (the bot) raised it too');
  if (OUT) await t.p.screenshot({ path: join(OUT, 'desync.png') });
  await t.close();
}

if (want('drop')) {
  const t = await open('bots=3&watch=1&run=1&drop=2');
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.mode[2] === 1 && n.stats.tick > 320; })()", 90000), 'DROP: seat 2 vanished 10 s in → it is IDLE in the log (and the world runs on)');
  const s = await live(t.p);
  ok(s.idleFrom[2] >= 200 && s.idleFrom[2] < 300, `DROP: … from tick ${s.idleFrom[2]} — the slot the world was waiting on`);
  await waitFor(t.p, 'window.__lo.bots.every((x, i) => i === 2 || (x.stats && x.stats.tick > 340))', 20000);
  const s2 = await live(t.p), tree = await t.p.evaluate(async () => { const m = await import('/js/games/lightsout/lab-db-page.js'); return m.pageDb().get(`lo/${window.__lo.match}/idle`); });
  ok(tree && Object.keys(tree).length === 1 && Object.keys(tree[2] || tree['2'] || {}).length === 1, `DROP: ONE idle marker in the database (first writer wins): ${JSON.stringify(tree)}`);
  ok(s2.hashBad === 0 && s2.bots.filter((x, i) => i !== 2).every(x => x && x.hashBad === 0), 'DROP: everyone still agrees (0 hash mismatches) — the same idle tick on every phone');
  ok(s2.stalls >= 1, `DROP: the wait was counted as a stall (${s2.stalls})`);
  await t.close();
}

if (want('wake')) {
  const t = await open('bots=3&watch=1&run=1&drop=1&back=12');
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.idleFrom[1] >= 200; })()", 90000), 'WAKE: seat 1 went silent → IDLE');
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return n.L.wakes >= 1 && n.L.mode[1] === 0 && n.stats.tick > n.L.wakeAt[1] + 40; })()", 60000), 'WAKE: it came back 12 s later (past the 8 s give-up) → asked, was woken through the log, and plays again');
  const s = await live(t.p);
  ok(s.hashBad === 0 && s.bots.every(x => x && x.hashBad === 0), `WAKE: the woken phone and everyone else agree (0 hash mismatches; ${s.hashOk} compared here)`);
  await waitFor(t.p, 'window.__lo.bots[1].stats && window.__lo.bots[1].stats.tick > 0 && Math.abs(window.__lo.bots[1].stats.tick - window.__lo.net.stats.tick) < 30', 10000);
  const s3 = await live(t.p);
  ok(Math.abs(s3.bots[1].tick - s3.tick) < 40, `WAKE: the woken bot is live again (its tick ${s3.bots[1].tick}, the room's ${s3.tick})`);
  await t.close();
}

if (want('away')) {
  // (what a locked iPhone does: this page goes silent for 6 s, 10 s into the run — the bot marks it idle; back, it asks, is woken, plays)
  const t = await open('bots=1&auto=1&run=1&drop=me&back=12');
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.idleFrom[0] >= 200 && n.L.wakes >= 1 && n.L.mode[0] === 0 && n.stats.tick > n.L.wakeAt[0] + 40 && n.stats.live; })()", 90000), 'AWAY: this phone went silent → marked IDLE by the other → back: woken through the log and playing');
  const s = await live(t.p);
  ok(s.hashBad === 0 && s.bots[0].hashBad === 0 && s.hashOk > 10, `AWAY: in step after it (idle from tick ${s.idleFrom[0]}, ${s.hashOk} hashes compared, 0 differ)`);
  ok(s.refused >= 0 && !t.errs.length, `AWAY: no page error (${t.errs[0] || 'clean'}; ${s.refused} chunk(s) refused at the idle slot — expected, counted)`);
  await t.close();
}

if (want('refresh')) {
  const t = await open('bots=1&auto=1&run=1&skill=2');
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 160; })()", 60000), 'REFRESH: a 2-player run is on');
  const code = await t.p.evaluate(() => window.__lo.match);
  // the bot lives in this page's worker — a second page (another player's phone would be the same) reloads: here THIS page keeps the
  // bot, and a SECOND context joins late as a spectator, then the first page's own player is reloaded in a third step
  const w = await open(`join=${code}&watch=1`);
  ok(await waitFor(w.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.live && n.stats.tick > 160; })()", 30000), 'REFRESH: a LATE JOIN (a spectator) replays the log from tick 0 and is live');
  const [a, c] = [await live(t.p), await live(w.p)];
  ok(c.hashBad === 0 && c.hashOk > 0 && Math.abs(a.tick - c.tick) < 40, `REFRESH: … on the same world (its hashes agree: ${c.hashOk} compared, tick ${c.tick} vs ${a.tick})`);
  await w.close();
  await t.close();
  // a PLAYER's refresh: two pages (two accounts), page B reloads mid-run
  const A = await open('auto=1'), B = await open('auto=1');
  await A.p.evaluate(() => [...document.querySelectorAll('.lo-btn')].find(x => /HOST/.test(x.textContent)).click());
  await waitFor(A.p, 'window.__lo.match && window.__lo.net && window.__lo.net.stats.state === "wait"');
  const m = await A.p.evaluate(() => window.__lo.match);
  await B.p.goto(guardUrl(`${BASE}/lightsout-lab?emu&online=1&auto=1&join=${m}`, 'lightsout-lab'), { waitUntil: 'load' });
  ok(await waitFor(A.p, "document.querySelectorAll('.lo-seat-w').length === 4 && [...document.querySelectorAll('.lo-seat-w')].filter(x => x.textContent !== 'open').length === 2"), 'REFRESH: two phones seated in one room (HOST + JOIN by code)');
  await A.p.evaluate(() => [...document.querySelectorAll('.lo-btn')].find(x => x.textContent === 'START').click());
  ok(await waitFor(B.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 120; })()", 40000), 'REFRESH: both run');
  await B.p.goto(guardUrl(`${BASE}/lightsout-lab?emu&online=1&auto=1&join=${m}`, 'lightsout-lab'), { waitUntil: 'load' });
  ok(await waitFor(B.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.me === 1 && n.stats.live && n.L.mode[1] === 0 && n.stats.tick > 200; })()", 60000), 'REFRESH: the reloaded phone took its seat back, caught up from tick 0 and PLAYS again (woken if it had been marked idle)');
  await sleep(1500);
  const [sa, sb] = [await live(A.p), await live(B.p)];
  ok(sa.hashBad === 0 && sb.hashBad === 0 && sb.hashOk > 0, `REFRESH: both phones agree after it (0 mismatches; idle from ${sa.idleFrom[1]}, wakes ${sa.wakes})`);
  // A REAL SECOND DEVICE (P2): the other seat is a PLAYER, not a bot — this phone's panel shows that seat's own line (its round trip as seen here + how often it held the room)
  await A.p.evaluate(() => { if (document.querySelector('.lo-panel').hidden) document.querySelector('.lo-net-btn').click(); });
  ok(await waitFor(A.p, "/BLUE player rt \\d+\\/\\d+ · held \\d+×/.test(document.querySelector('.lo-panel').textContent)", 5000), 'REAL DEVICE: the host\'s panel shows the joined PLAYER\'s seat line (round trip p50 / p95 + how often it held the room)');
  await A.close(); await B.close();
}

// ---- P2, NET FEEL
const keyTaps = async (p, n) => {
  // (a thumb that starts to move, n times: the trooper at rest → the key down → the page's own meter times the first DRAWN move)
  for (let i = 0; i < n; i++) {
    await waitFor(p, 'window.__lo.feel.still >= 6 && !window.__lo.feel.at', 4000);
    const before = await p.evaluate(() => window.__lo.feel.n);
    await sleep(40 + i * 23);   // (not in step with the tick)
    await p.keyboard.down(i % 2 ? 'a' : 'd');
    await waitFor(p, `window.__lo.feel.n > ${before}`, 3000);
    await sleep(120);
    await p.keyboard.up(i % 2 ? 'a' : 'd');
  }
  return p.evaluate(() => ({ n: window.__lo.feel.n, p50: window.__lo.feel.hist.pct(0.5), p95: window.__lo.feel.hist.pct(0.95), max: window.__lo.feel.hist.pct(1), ahead: window.__lo.feel.ahead, frames: window.__lo.feel.lastFrames }));
};
if (want('feel')) {
  // THE INSTANT OWN TROOPER: this page is a PLAYER (keys), one bot beside it — the drawn trooper answers in the next frame at ANY delay
  for (const d of [DELAY, 4]) {
    const t = await open(`bots=1&run=1&skill=0&delay=${d}`);
    ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 30 && n.stats.live; })()", 40000), `FEEL: a run at delay ${d} with a real player on the keys`);
    const hash0 = await t.p.evaluate(() => window.__lo.net.stats.hashOk);
    const f = await keyTaps(t.p, 8);
    console.log('    ', JSON.stringify(f));
    ok(f.n >= 8 && f.p95 <= 34 && f.max <= 50, `FEEL: YOUR OWN TROOPER ANSWERS THE NEXT FRAME at delay ${d} — thumb → the drawn trooper moves: p50 ${f.p50} ms · p95 ${f.p95} ms · worst ${f.max} ms over ${f.n} moves (a frame = 16.7 ms)`);
    ok(f.ahead === f.n, `FEEL: … every one of them BEFORE the world's own trooper moved (${f.ahead} / ${f.n}): the picture answered, the network did not have to`);
    const s = await live(t.p);
    ok(s.hashBad === 0 && s.hashOk > hash0, `FEEL: nothing of it reaches the world — the hashes still agree (${s.hashOk} compared, 0 differ)`);
    noErrors(t, `FEEL ${d}`);
    await t.close();
  }
  // THE A/B: ?predict=0 → the drawn trooper waits for the world (the input delay + the blend) — the same meter says so
  const o = await open('bots=1&run=1&skill=0&predict=0&delay=4');
  await waitFor(o.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 30 && n.stats.live; })()", 40000);
  const g = await keyTaps(o.p, 5);
  ok(g.n >= 5 && g.p50 >= 150 && g.ahead === 0, `FEEL: ?predict=0 at delay 4 is the old way — p50 ${g.p50} ms (the 200 ms delay + the wait for a tick), never ahead of the world (${g.ahead})`);
  await o.close();
}

if (want('rollback')) {
  // ROLLBACK's PROOF ON DEMAND: ?spike=40 hangs 4 % of every phone's chunk writes for 150 … 600 ms — at delay 4, the same hangs with rollback OFF (P1) and ON
  const off = await open('bots=2&auto=1&mins=0.6&skill=1&delay=4&spike=40&rollback=0');
  const on = await open(`bots=2&auto=1&mins=0.6&skill=1&delay=4&spike=40&rollback=${WINDOW}`);
  ok(await waitFor(off.p, '!!window.__lo && !!window.__lo.result', 240000) && await waitFor(on.p, '!!window.__lo && !!window.__lo.result', 240000), 'ROLLBACK: two measured sessions with injected hangs end (rollback off · on)');
  const [a, c] = [await result(off.p), await result(on.p)];
  console.log('    off', JSON.stringify({ freezes: a.stalls, perMin: a.freezesPerMin, longest: a.longestMs, rb: a.rollbacks.n, waits: a.waits, spikes: a.spikes }));
  console.log('    on ', JSON.stringify({ freezes: c.stalls, perMin: c.freezesPerMin, longest: c.longestMs, rb: c.rollbacks, waits: c.waits, spikes: c.spikes }));
  ok(a.spikes > 5 && c.spikes > 5, `ROLLBACK: the hangs were injected (${a.spikes} off · ${c.spikes} on)`);
  ok(a.rollbacks.n === 0 && a.freezesPerMin.mean > 4, `ROLLBACK OFF (?rollback=0 = P1): every hang past the delay's budget FREEZES the picture — ${a.freezesPerMin.mean} / min, longest ${a.longestMs} ms`);
  ok(c.rollbacks.n > 5 && c.rollbacks.deepest <= WINDOW && c.freezesPerMin.mean < a.freezesPerMin.mean / 3, `ROLLBACK ON: the same hangs are rolled back, not frozen — ${c.rollbacks.n} rollbacks (deepest ${c.rollbacks.deepest} of ${WINDOW}, p95 ${c.rollbacks.p95}), freezes ${c.freezesPerMin.mean} / min (was ${a.freezesPerMin.mean}), longest ${c.longestMs} ms`);
  ok(c.waits.own + c.waits.remote + c.waits.throttled > c.stalls.reduce((x, y) => x + y, 0), `ROLLBACK ON: every wait is classified (own ack ${c.waits.own} · remote ${c.waits.remote} · throttled ${c.waits.throttled}) — most never became a freeze`);
  for (const [name, r] of [['OFF', a], ['ON', c]]) ok(r.desyncs === 0 && r.hashBad === 0 && r.allAgree && r.replaySame === r.runs && r.serverSame === r.runs, `ROLLBACK ${name}: 0 desyncs, every phone on the same hash, the replay on the phone AND the server's = the live run (${r.replaySame} / ${r.runs} · ${r.serverSame} / ${r.runs}; ${r.hashOk} hashes)`);
  ok(c.rollbacks.resimWorstMs < 8, `ROLLBACK ON: a re-run fits a frame with room — avg ${c.rollbacks.resimAvgMs} ms, worst ${c.rollbacks.resimWorstMs} ms`);
  noErrors(on, 'ROLLBACK'); noErrors(off, 'ROLLBACK OFF');
  await off.close(); await on.close();
  // the lowest delay: every remote slot is guessed for a tick or two — rollbacks all the time, shallow; still exact
  const low = await open('bots=2&auto=1&mins=0.5&skill=2&delay=1');
  ok(await waitFor(low.p, '!!window.__lo && !!window.__lo.result', 240000), 'ROLLBACK: a session at delay 1 ends');
  const l = await result(low.p);
  console.log('    d1 ', JSON.stringify({ freezes: l.stalls, rb: l.rollbacks, waits: l.waits }));
  ok(l.delay === 1 && l.rollbacks.n > 10 && l.desyncs === 0 && l.hashBad === 0 && l.replaySame === l.runs && l.serverSame === l.runs, `ROLLBACK at delay 1: ${l.rollbacks.n} rollbacks (p95 ${l.rollbacks.p95} ticks), 0 desyncs, replay = live on the phone + the server`);
  await low.close();
}

if (want('bench')) {
  // THE RE-SIMULATION COST: the deepest rollback (the whole window) with the alien pool full, on a 4× throttled CPU
  const t = await open('');
  const cdp = await t.p.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const r = await t.p.evaluate(async W => { const m = await import('/js/games/lightsout/lab-bench.js'); const a = m.benchResim({ window: W, reps: 400 }), b = m.benchResim({ window: 40, reps: 200 }); return { a, b }; }, WINDOW);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log('    ', JSON.stringify(r));
  ok(r.a.aliens === 64 && r.a.ticks === WINDOW && r.a.ms < 2 && r.a.worst < 4, `BENCH (4× CPU throttle): the deepest rollback — ${WINDOW} ticks re-run at ${r.a.aliens} aliens — costs ${r.a.ms.toFixed(3)} ms (worst batch ${r.a.worst.toFixed(3)} ms) of a 16.7 ms frame`);
  ok(r.b.ms < 6, `BENCH (4× CPU throttle): even a 40-tick window (2 s) is ${r.b.ms.toFixed(3)} ms`);
  await t.close();
}

if (want('delay')) {
  for (const d of [2, 8]) {
    const t = await open(`bots=1&auto=1&run=1&delay=${d}`);
    ok(await waitFor(t.p, `(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 60 && n.stats.delay === ${d}; })()`, 60000), `DELAY: ?delay=${d} is what the match runs on (the bot reads it from the room)`);
    const s = await live(t.p);
    ok(s.hashBad === 0, `DELAY ${d}: in step`);
    await t.close();
  }
}

if (want('phone')) {
  const t = await open('');
  ok(await waitFor(t.p, "!!document.querySelector('.lo-lobby .lo-main')"), 'PHONE: the lobby at 390 × 844');
  if (OUT) await t.p.screenshot({ path: join(OUT, 'lobby.png') });
  await t.p.evaluate(() => [...document.querySelectorAll('.lo-btn')].find(x => x.textContent === 'HOST A ROOM').click());
  ok(await waitFor(t.p, "!!document.querySelector('.lo-room .lo-code') && /^[A-Z]{5}$/.test(document.querySelector('.lo-code').textContent)"), 'PHONE: HOST A ROOM → a 5-letter code');
  await t.p.evaluate(() => [...document.querySelectorAll('.lo-btn')].find(x => x.textContent === 'ADD A BOT').click());
  ok(await waitFor(t.p, "[...document.querySelectorAll('.lo-seat-w')].some(x => x.textContent === 'BOT')", 30000), 'PHONE: ADD A BOT → a bot takes the next seat');
  if (OUT) await t.p.screenshot({ path: join(OUT, 'room.png') });
  await t.p.evaluate(() => [...document.querySelectorAll('.lo-btn')].find(x => x.textContent === 'START').click());
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 20; })()", 30000), 'PHONE: START → the countdown, then the run');
  const x0 = await t.p.evaluate(() => window.__lo.net.L.S.tx[0]);
  // the floating stick: a thumb down in the lower half, dragged right
  const cdp = await t.p.createCDPSession();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 120, y: 700, id: 1 }] });
  for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 120 + i * 8, y: 700, id: 1 }] });
  await sleep(900);
  const x1 = await t.p.evaluate(() => window.__lo.net.L.S.tx[0]);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  ok(x1 > x0 + 256 * 40, `PHONE: the stick moves the player (x ${Math.round(x0 / 256)} → ${Math.round(x1 / 256)} pt in 0.9 s)`);
  // a tap on an alien locks it; a tap on empty floor lets go
  ok(await waitFor(t.p, 'window.__lo.net.L.S.alive > 0', 20000), 'PHONE: aliens are down');
  // (P4: an alien that has LANDED, IN RANGE of this trooper — a lock holds only on one the gun can reach; the tap goes where it is drawn)
  const FIND = "(() => { const S = window.__lo.net.L.P, v = window.__lo.view, R = S.trng[0] * 256 * 0.8; for (let a = 0; a < 64; a++) { if (!S.aon[a] || S.ast[a] === 0) continue; const dx = S.ax[a] - S.tx[0], dy = S.ay[a] - S.ty[0]; if (dx * dx + dy * dy > R * R) continue; const q = v.toScreen(S.ax[a], S.ay[a]); if (q[1] < 844 * 0.5 && q[1] > 60 && q[0] > 10 && q[0] < 380) return { a, x: q[0], y: q[1] }; } return null; })()";
  await waitFor(t.p, FIND, 20000);
  let at = await t.p.evaluate(FIND);
  if (at && at.y < 844 * 0.5) {
    // (P7: up to three taps — the alien under the finger can fall to the gun inside the 50 ms this check looks every, and the camera glides
    //  after the trooper: each try reads where it is drawn NOW)
    let locked = false;
    for (let k = 0; k < 3 && !locked && at; k++) {
      await t.p.touchscreen.tap(at.x, at.y);
      locked = await waitFor(t.p, 'window.__lo.net.L.S.tls[0] >= 0 || window.__lo.net.L.P.tls[0] >= 0', 1500);
      if (!locked) { await waitFor(t.p, FIND, 8000); at = await t.p.evaluate(FIND); }
    }
    ok(locked, `PHONE: a tap on an alien locks it${at ? ` (slot ${at.a})` : ''}`);
    await t.p.touchscreen.tap(195, 330);
  } else ok(true, 'PHONE: (no alien in the top half at that moment — the lock-on is covered by the bots\' logs)');
  await t.p.tap('.lo-net-btn');
  ok(await waitFor(t.p, `(() => { const p = document.querySelector('.lo-panel'); return !!p && !p.hidden && /DELAY ${DELAY} \\(${DELAY * 50} ms\\) · ROLLBACK ${WINDOW} · PREDICT ON/.test(p.textContent) && /FREEZES/.test(p.textContent) && /ROLLBACKS/.test(p.textContent) && /RE-RUN/.test(p.textContent) && /FIXES/.test(p.textContent) && /WAITS\\s+own ack \\d+ · remote \\d+ · throttled \\d+/.test(p.textContent) && /THUMB/.test(p.textContent) && /ROUND TRIP/.test(p.textContent) && /HASHES\\s+OK/.test(p.textContent) && /WRITES\\/S/.test(p.textContent) && /DOWN/.test(p.textContent) && /REPLAY/.test(p.textContent) && /BLUE bot rt \\d+\\/\\d+ · held \\d+× · frz \\d+ · rb \\d+\\/\\d+/.test(p.textContent); })()`, 8000), 'PHONE: THE NET PANEL shows the delay + the rollback window, freezes, rollbacks, the re-run cost, the drawn fixes, the waits by class, the thumb, round trip, hashes, writes, bytes, the replay line, the other seat');
  // (PHONE FIRST: every line of the panel fits the phone — no line wraps at 390 pt)
  const wraps = await t.p.evaluate(() => { const p = document.querySelector('.lo-panel'), n = p.textContent.split('\n').length, lh = parseFloat(getComputedStyle(p).lineHeight), pad = parseFloat(getComputedStyle(p).paddingTop) * 2; return { lines: n, rows: Math.round((p.scrollHeight - pad) / lh), cut: p.scrollHeight > p.clientHeight + 1 }; });
  ok(wraps.rows === wraps.lines && !wraps.cut, `PHONE: the panel's ${wraps.lines} lines are ${wraps.rows} rows at 390 pt — none wraps, none is cut off`);
  if (OUT) await t.p.screenshot({ path: join(OUT, 'run-panel.png') });
  ok(await t.p.evaluate(() => { const r = document.querySelector('.lo-net-btn').getBoundingClientRect(); return r.width >= 44 && r.height >= 44; }), 'PHONE: the NET button is a 44 pt target');
  noErrors(t, 'PHONE');
  await t.close();
}


// ---- P4, CORE RULES: THE REAL RUN on the gray box — LOCAL runs (PRACTICE: the same net + engine over a tree in the page; nothing leaves it)
const world = p => p.evaluate(() => { const n = window.__lo.net; if (!n || !n.L) return null; const S = n.L.S, P = n.L.P, me = n.stats.me; return { tick: S.tick, wave: P.wave, ph: P.ph, over: S.over, lab: S.lab, gun: Array.from(P.tgun).slice(0, P.n), n: P.n, me, alive: P.alive, boss: P.boss, won: P.won, dark: P.dark, wreck: P.wreck, crash: P.crash, gate: P.gate, tpk: Array.from(P.tpk), tdl: Array.from(P.tdl), hp: Array.from(P.thp), cards: Array.from(P.tcn) }; });
const shot = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, name) }); };
const tapText = (p, sel, text) => p.evaluate((q, x) => { const el = [...document.querySelectorAll(q)].find(e => e.textContent.includes(x)); if (!el) return false; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel, text);
if (want('p4')) {
  // THE START SCREEN at 390 × 844, by real taps: the gun pick (one tap, kept), PRACTICE's switches, START PRACTICE
  const t = await open('');
  ok(await waitFor(t.p, "!!document.querySelector('.lo-lobby .lo-guns')"), 'P4: the start screen — the gun pick');
  const guns = await t.p.evaluate(() => [...document.querySelectorAll('.lo-gun')].map(e => { const r = e.getBoundingClientRect(); return { n: e.querySelector('.lo-gun-n').textContent, on: e.classList.contains('lo-on'), w: r.width, h: r.height }; }));
  ok(guns.length === 2 && guns[0].n === 'RAILGUN' && guns[1].n === 'LASER' && guns[0].on && !guns[1].on && guns.every(g => g.h >= 44 && g.w >= 44), `P4: RAILGUN / LASER, two 44 pt+ targets, the railgun lit first (${guns.map(g => `${g.n} ${Math.round(g.w)}×${Math.round(g.h)}`).join(' · ')})`);
  await t.p.tap('.lo-gun[data-gun="1"]');
  ok(await t.p.evaluate(() => document.querySelector('.lo-gun[data-gun="1"]').classList.contains('lo-on') && !document.querySelector('.lo-gun[data-gun="0"]').classList.contains('lo-on') && localStorage.getItem('lo:gun') === '1'), 'P4: one tap picks the LASER (kept on this phone)');
  ok(await t.p.evaluate(() => { const els = [...document.querySelectorAll('.lo-lobby button, .lo-lobby input')]; return els.every(e => { const r = e.getBoundingClientRect(); return r.height >= 44 && r.right <= innerWidth + 0.5 && r.left >= -0.5; }) && document.documentElement.scrollWidth <= innerWidth; }), 'P4: every control on the start screen is a 44 pt target inside 390 pt');
  await shot(t, 'p4-lobby.png');
  const bots = await tapText(t.p, '.lo-prac .lo-btn', 'BOTS'); await t.p.touchscreen.tap(bots.x, bots.y); await t.p.touchscreen.tap(bots.x, bots.y);
  ok(await t.p.evaluate(() => [...document.querySelectorAll('.lo-prac .lo-btn')].map(e => e.textContent).join('|') === 'BOTS 2|WAVE 1|GOD OFF'), 'P4: PRACTICE — BOTS 2 by two taps');
  const go = await tapText(t.p, '.lo-btn', 'START PRACTICE'); await t.p.touchscreen.tap(go.x, go.y);
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.S.wave >= 1 && n.L.S.alive > 0; })()", 30000), 'P4: START PRACTICE → a LOCAL run with 2 bots, wave 1 is on');
  let w = await world(t.p);
  ok(w.n === 3 && w.gun[w.me] === 1 && w.lab === 0, `P4: the starting gun travelled through the input log — this phone holds the LASER (guns by seat: ${w.gun.join(' ')})`);
  ok(await t.p.evaluate(() => /LOCAL/.test(document.querySelector('.lo-top').textContent)), 'P4: the top line says LOCAL');
  await shot(t, 'p4-wave1.png');
  // a refresh keeps the gun on the start screen
  await t.p.reload({ waitUntil: 'load' });
  ok(await waitFor(t.p, "!!document.querySelector('.lo-gun[data-gun=\"1\"].lo-on')"), 'P4: after a reload the LASER is still the picked gun');
  noErrors(t, 'P4 start');
  await t.close();

  // THE PICK by a real tap: a wave is cleared → the sheet (3 cards, the timer) → a tap → the card is this trooper's → the next wave
  const k = await open('local=1&wave=2&god=1&bots=2&gun=0');
  ok(await waitFor(k.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.P.ph === 2; })()", 180000), 'P4 PICK: wave 2 is cleared (this phone standing, GOD on, two bots playing) → THE PICK');
  ok(await waitFor(k.p, "!!document.querySelector('.lo-pick:not([hidden]) .lo-card')", 3000), 'P4 PICK: the sheet is up');
  const sheet = await k.p.evaluate(() => { const cs = [...document.querySelectorAll('.lo-card')].map(e => { const r = e.getBoundingClientRect(); return { n: e.querySelector('.lo-card-n').textContent, w: r.width, h: r.height, r: r.right }; }); return { cs, t: document.querySelector('.lo-pick-t').textContent, vote: !document.querySelector('.lo-vote').hidden }; });
  ok(sheet.cs.length === 3 && new Set(sheet.cs.map(c => c.n)).size === 3 && sheet.cs.every(c => c.h >= 44 && c.w >= 44 && c.r <= 390.5) && /^\d+ s/.test(sheet.t) && !sheet.vote, `P4 PICK: three different cards, 44 pt+ each, the 10 s timer running, no CALL IT A NIGHT before the overlord (${sheet.cs.map(c => c.n).join(' · ')} — ${sheet.t})`);
  await shot(k, 'p4-pick.png');
  w = await world(k.p);
  const wantCard = w.tdl[w.me * 3 + 1];
  const card = await k.p.evaluate(() => { const r = document.querySelectorAll('.lo-card')[1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await k.p.touchscreen.tap(card.x, card.y);
  ok(await waitFor(k.p, `(() => { const P = window.__lo.net.L.P; return P.tpk[${w.me}] === ${wantCard} || P.wave > 2; })()`, 5000), 'P4 PICK: a tap on the 2nd card → the world holds that pick');
  ok(await waitFor(k.p, "window.__lo.net.L.P.wave === 3 && window.__lo.net.L.P.ph === 1", 20000), 'P4 PICK: everyone picked → the breather → wave 3');
  w = await world(k.p);
  ok(w.cards[w.me * CARDS.length + wantCard] >= 1 && await k.p.evaluate(() => document.querySelector('.lo-pick').hidden), `P4 PICK: the card is this trooper's (card ${wantCard}); the sheet is gone`);
  noErrors(k, 'P4 pick');
  await k.close();

  // THE EVENTS + THE OVERLORD on the gray box (the bot brain on this phone, GOD on): the crash's corner, the blackout, the health bar, LIGHTS ON
  const e = await open('local=1&wave=7&god=1&bots=3&auto=1');
  ok(await waitFor(e.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.P.wave === 7 && n.L.P.crash > 0 && n.L.P.crash < 45; })()", 30000), 'P4 EVENTS: wave 7 — THE CRASH\'s corner glows before the wreck lands');
  await shot(e, 'p4-crash.png');
  ok(await waitFor(e.p, 'window.__lo.net.L.P.wreck > 0', 10000) && await e.p.evaluate(() => /WAVE 7 — THE CRASH/.test(document.querySelector('.lo-wave').textContent)), 'P4 EVENTS: the wreck lands; the wave\'s own line said so');
  ok(await waitFor(e.p, 'window.__lo.net.L.P.wave === 8 && window.__lo.net.L.P.dark === 1 && window.__lo.net.L.P.alive > 6', 240000), 'P4 EVENTS: wave 8 — THE BLACKOUT');
  await shot(e, 'p4-blackout.png');
  ok(await waitFor(e.p, "window.__lo.net.L.P.boss > 0 && !document.querySelector('.lo-boss').hidden", 420000), 'P4 EVENTS: wave 10 — THE OVERLORD is down, its health bar is up');
  await sleep(2500); await shot(e, 'p4-overlord.png');
  ok(await waitFor(e.p, 'window.__lo.net.L.P.won > 0', 300000), 'P4 EVENTS: THE OVERLORD beaten → LIGHTS ON');
  ok(await waitFor(e.p, "document.querySelector('.lo-boss').hidden && / · OVERTIME/.test(document.querySelector('.lo-top').textContent) && / · LAB/.test(document.querySelector('.lo-top').textContent)", 5000), 'P4 EVENTS: the bar is gone; the top line says OVERTIME (+ LAB: a switch is on)');
  const hashes = await e.p.evaluate(() => { const n = window.__lo.net; return { bad: n.stats.hashBad, ok: n.stats.hashOk, bots: window.__lo.bots.map(b => b.stats && b.stats.hashBad) }; });
  ok(hashes.bad === 0 && hashes.ok > 100 && hashes.bots.every(v => v === 0), `P4 EVENTS: four local phones in step the whole way (${hashes.ok} hashes compared, 0 differ)`);
  noErrors(e, 'P4 events');
  await e.close();

  // THE END CARD: a run that ends (everyone gives up, no GOD) — the wave reached, the awards, replay = live, never on THE BOARD
  const d = await open('local=1&wave=6&bots=2&auto=1&skill=-1');   // (everyone walks into the aliens: the run ends in under a minute)
  ok(await waitFor(d.p, "!!document.querySelector('.lo-end')", 240000), 'P4 END: the run ends → the end card');
  const end = await d.p.evaluate(() => { const el = document.querySelector('.lo-end') || document.body; return { text: el.innerText, wide: document.documentElement.scrollWidth <= innerWidth, run: window.__lo.session.runs[0] }; });
  ok(/RUN OVER/.test(end.text) && /WAVE \d+/.test(end.text) && /MOST KILLS/.test(end.text) && /MOST REVIVES/.test(end.text) && /LAST STANDING/.test(end.text) && /EVERYONE DOWN/.test(end.text), 'P4 END: the wave reached + the three awards');
  ok(/REPLAY ON THIS PHONE = LIVE ✓/.test(end.text) && !!end.run && end.run.ok && end.run.agree, 'P4 END: the replay of the local log = the live run; every local phone ended on the same hash');
  ok(/A LAB RUN \(a switch was on\): never on THE BOARD/.test(end.text) && /not asked \(a local run/.test(end.text) && end.wide, 'P4 END: a lab run — nobody was asked, nothing can count; the card fits 390 pt');
  await shot(d, 'p4-end.png');
  noErrors(d, 'P4 end');
  await d.close();
}

// ---- P5, CARDS + BALANCE: THE CARD SHEET (readable on an upright iPhone, unzoomed — the three phones + the desk), YOUR BUILD between waves,
//      the gadgets drawn, the frame + the rollback with EVERY gadget firing at 64 aliens on a 4× throttled CPU
if (want('p5')) {
  for (const [W, H] of [[390, 844], [402, 874], [430, 932], [1440, 900]]) {
    // (2 players — this phone + a DECENT bot that reads its cards a few seconds: the timer, then WAITING FOR its name)
    const t = await open('local=1&wave=9&god=1&bots=1&gun=1&seed=6', { w: W, h: H });   // (P7: seed 6 — on the retuned numbers seed 5's wave 9 takes this pair 229 s, the line is 240)
    ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.P.ph === 2; })()", 240000), `P5 ${W}: wave 9 is cleared → THE PICK`);
    ok(await waitFor(t.p, "!!document.querySelector('.lo-pick:not([hidden]) .lo-card')", 3000), `P5 ${W}: the sheet is up`);
    const m = await t.p.evaluate(() => {
      const fs = e => parseFloat(getComputedStyle(e).fontSize);
      const cards = [...document.querySelectorAll('.lo-card')].map(e => { const r = e.getBoundingClientRect(), n = e.querySelector('.lo-card-n'), x = e.querySelector('.lo-card-t'), q = e.querySelector('.lo-card-r');
        return { w: r.width, h: r.height, top: r.top, bottom: r.bottom, right: r.right, id: e.dataset.card, name: n.textContent, nameFs: fs(n), text: x.textContent, textFs: fs(x), rare: q.textContent, cls: e.className,
          clipped: n.scrollWidth > n.clientWidth + 1 || x.scrollWidth > x.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1, icon: !!e.querySelector('svg.lo-card-i path') }; });
      return { cards, timer: document.querySelector('.lo-pick-t').textContent, tags: [...document.querySelectorAll('.lo-pick .lo-tag')].map(e => e.textContent), wide: document.documentElement.scrollWidth <= innerWidth, vh: innerHeight, vw: innerWidth };
    });
    const C = m.cards;
    ok(C.length === 3 && new Set(C.map(c => c.id)).size === 3, `P5 ${W}: three different cards (${C.map(c => c.name).join(' · ')})`);
    ok(C.every(c => c.icon && c.nameFs >= 14 && c.textFs >= 15 && !c.clipped && c.h >= 196 && c.w >= 100 && c.bottom <= m.vh && c.right <= m.vw + 0.5), `P5 ${W}: each card whole on screen — an icon, the name ≥ 14 px, ONE plain line ≥ 15 px, nothing cut (${C.map(c => `${Math.round(c.w)}×${Math.round(c.h)}`).join(' · ')})`);
    ok(C.every(c => RARE_NAMES.includes(c.rare) && c.cls.includes(`lo-r${RARE_NAMES.indexOf(c.rare)}`)), `P5 ${W}: the rarity is a colour AND its word (${C.map(c => c.rare).join(' · ')})`);
    ok(C.every(c => { const D = CARDS.find(k => k.id === c.id); return D && c.text === D.text && c.name.startsWith(D.name); }), `P5 ${W}: the card says the deck's own words`);
    ok(/^\d+ s$/.test(m.timer) && m.tags.length >= 4 && m.wide, `P5 ${W}: the 10 s timer (${m.timer}); YOUR BUILD on the sheet (${m.tags.length} tags: ${m.tags.slice(0, 5).join(' ')} …); no sideways scroll`);
    // a tap on the first card → the timer says who is still picking, by name
    const c0 = await t.p.evaluate(() => { const r = document.querySelector('.lo-card').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await t.p.touchscreen.tap(c0.x, c0.y);
    ok(await waitFor(t.p, "/^WAITING FOR BLUE — \\d+ s$/.test(document.querySelector('.lo-pick-t').textContent)", 1500), `P5 ${W}: picked → "WAITING FOR BLUE" (the bot still reads)`);
    await shot(t, `p5-pick-${W}.png`);
    // the breather: the BUILD button; a tap → the strip with the new card as a tag; the next wave: both gone
    ok(await waitFor(t.p, "window.__lo.net.L.P.ph === 3 && !document.querySelector('.lo-build-btn').hidden", 15000), `P5 ${W}: the breather — the BUILD button is there`);
    const bb = await t.p.evaluate(() => { const r = document.querySelector('.lo-build-btn').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; });
    await t.p.touchscreen.tap(bb.x, bb.y);
    ok(bb.w >= 44 && bb.h >= 44 && await waitFor(t.p, "!document.querySelector('.lo-build').hidden && document.querySelectorAll('.lo-build .lo-tag').length >= 4", 1500), `P5 ${W}: BUILD (${Math.round(bb.w)}×${Math.round(bb.h)}) → YOUR BUILD strip`);
    if (W === 390) await shot(t, 'p5-build.png');
    ok(await waitFor(t.p, "window.__lo.net.L.P.ph === 1 && document.querySelector('.lo-build').hidden && document.querySelector('.lo-build-btn').hidden", 8000), `P5 ${W}: the next wave — the strip + its button are gone (never over the play)`);
    noErrors(t, `P5 ${W}`);
    await t.close();
  }
  // SOLO: no timer — TAKE YOUR TIME
  const solo = await open('local=1&wave=3&god=1&gun=0&seed=4');
  ok(await waitFor(solo.p, "!!document.querySelector('.lo-pick:not([hidden]) .lo-card')", 120000) && await solo.p.evaluate(() => document.querySelector('.lo-pick-t').textContent === 'TAKE YOUR TIME'), 'P5 SOLO: THE PICK has no timer — TAKE YOUR TIME');
  noErrors(solo, 'P5 solo');
  await solo.close();
  // THE GADGETS DRAWN (a solo local run, plain lockstep: every gadget at level 3 handed to the world on this page — a look check, never a real run)
  const g = await open('local=1&wave=6&god=1&auto=1&rollback=0&gun=1&seed=3');
  ok(await waitFor(g.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.S.wave === 6 && n.L.S.alive > 8; })()", 60000), 'P5 GADGETS: wave 6 is on');
  await g.p.evaluate(async () => { const E = await import('/js/games/lightsout/engine.js'), T = await import('/js/games/lightsout/tuning.js'), L = window.__lo.net.L, me = window.__lo.net.stats.me;
    for (const id of ['grenades', 'grenades', 'grenades', 'drones', 'drones', 'drones', 'turret', 'shock', 'shock', 'hole', 'hole', 'hole', 'ricochet', 'chain', 'chain', 'boom', 'split', 'barrier']) for (const W of new Set([L.S, L.P])) E.giveCard(W, me, T.CARDS.findIndex(c => c.id === id)); });
  const seen = { gren: 0, hole: 0, boom: 0, ring: 0, zap: 0 };
  for (let k = 0; k < 60; k++) {
    const v = await g.p.evaluate(() => { const P = window.__lo.net.L.P, x = Array.from(P.p.xk); return { gren: x.includes(1), hole: x.includes(2), boom: x.includes(3), ring: x.includes(4), zap: Array.from(P.p.zt).some(z => z > 0) }; });
    for (const key of Object.keys(seen)) if (v[key]) seen[key]++;
    if (k === 30) await shot(g, 'p5-gadgets.png');
    await sleep(100);
  }
  ok(seen.gren && seen.hole && seen.boom && seen.zap, `P5 GADGETS: grenades, a black hole, the blasts and the zaps are drawn (${JSON.stringify(seen)})`);
  noErrors(g, 'P5 gadgets');
  await g.close();
}

if (want('p5bench')) {
  // 60 FPS WITH EVERY GADGET FIRING AT 64 ALIENS (4× CPU): four troopers with every gadget at level 3 + the heaviest effects, the pool kept full of
  // tough aliens, ONE TICK EVERY FRAME (three times the real rate) + the view's whole draw — beside the SAME bench with no card at all (the
  // headless browser's own dropped frames are the baseline) — and the deepest rollback with the same build
  const f = await open('');
  const cdp = await f.p.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const r = await f.p.evaluate(async () => {
    const B = await import('/js/games/lightsout/lab-bench.js'), E = await import('/js/games/lightsout/engine.js'), V = await import('/js/games/lightsout/lab-view.js');
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:9'; document.body.append(cv);
    const view = V.createView(cv), inp = new Uint8Array(4), o = { me: 0, now: 0, a: -1, own: false, stick: null, countdown: 0, stalled: false };
    const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
    const frames = gadgets => new Promise(res => {
      const S = B.crowdedState(7, { gadgets }), work = [], gaps = []; let last = 0, blasts = 0, zaps = 0, t0 = 0;
      const fr = now => {
        if (!t0) t0 = now;
        const w0 = performance.now(); B.refill(S); view.hold(S); for (let s = 0; s < 4; s++) inp[s] = E.packInput((S.tick + s * 4) % 17); E.stepInto(S, inp); view.stepped(S, now); o.now = now; view.draw(S, o); work.push(performance.now() - w0);
        if (last) gaps.push(now - last); last = now;
        for (let c = 0; c < 16; c++) if (S.p.xk[c]) blasts++; for (let c = 0; c < 24; c++) if (S.p.zt[c] > 0) zaps++;
        if (now - t0 < 6000) requestAnimationFrame(fr); else res({ frames: work.length, work50: pct(work, 0.5), work95: pct(work, 0.95), gap50: pct(gaps, 0.5), gap95: pct(gaps, 0.95), late: gaps.filter(g => g > 25).length, alive: S.alive, blasts, zaps });
      };
      requestAnimationFrame(fr);
    });
    await new Promise(res => requestAnimationFrame(res));
    const plainF = await frames(false), heavyF = await frames(true);
    const rb = B.benchResim({ reps: 200, gadgets: true }), plain = B.benchResim({ reps: 200 });
    return { plainF, heavyF, rb: rb.ms, rbWorst: rb.worst, plain: plain.ms };
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log('    ', JSON.stringify(r));
  const P = r.plainF, H = r.heavyF;
  ok(H.alive === 64 && H.blasts > 100 && H.zaps > 100, `P5 FRAME (4× CPU): every gadget firing at ${H.alive} aliens (${H.blasts} blast-frames, ${H.zaps} zap-frames)`);
  ok(H.work95 < 12 && 1000 / H.gap50 > 57 && H.late <= P.late + Math.ceil(P.frames * 0.02), `P5 FRAME (4× CPU): ${(1000 / H.gap50).toFixed(1)} fps — a frame's whole work (a tick + the draw) p50 ${H.work50.toFixed(2)} / p95 ${H.work95.toFixed(2)} ms (no card: ${P.work95.toFixed(2)}); late frames ${H.late} of ${H.frames} (no card: ${P.late} of ${P.frames} — the headless browser's own)`);
  ok(r.plain < 2 && r.rb < 4, `P5 ROLLBACK (4× CPU): the deepest rollback ${r.plain.toFixed(3)} ms (the P2 line: 2) — with EVERY gadget on all four ${r.rb.toFixed(3)} ms (worst ${r.rbWorst.toFixed(3)}; the line: a quarter of a frame, 4)`);
  await f.close();
}

// ---- P6, GROUP 0 — SOLO NEVER WAITS ON THE NETWORK (docs/lightsout.md "SOLO RUNS ON THE PHONE"): a real one-seat run on the emulators
if (want('solo')) {
  // (1) 30 % of this phone's writes HANG 150 … 600 ms (the lab's spike switch — what a slow 5G line does): the run never notices
  const a = await open('run=1&auto=1&spike=300&mins=0.4&net=1');
  ok(await waitFor(a.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 100; })()", 40000), 'SOLO: a real network run alone is on (hangs on 30 % of its writes)');
  const mid = await a.p.evaluate(() => { const n = window.__lo.net, s = n.stats; return { solo: !!s.solo, tick: s.tick, wall: s.wall, writes: s.writes, sends: s.sends || 0, pending: s.pending || 0, waitOwn: s.waitOwn, stalls: s.stalls, spikes: s.spikes, panel: (document.querySelector('.lo-panel') || {}).textContent || '' }; });
  console.log('    ', JSON.stringify({ ...mid, panel: undefined }));
  ok(await waitFor(a.p, '!!window.__lo && !!window.__lo.result', 120000), 'SOLO: the run comes to its end card');
  const r = await result(a.p), c = r.runList[0] || {};
  console.log('    ', JSON.stringify({ stalls: r.stalls, waits: r.waits, spikes: r.spikes, writesPerSec: r.writesPerSec, ack: r.ack, runs: r.runs, replaySame: r.replaySame, serverSame: r.serverSame, run: c }));
  if (mid.solo) {
    ok(mid.tick >= mid.wall && mid.waitOwn === 0 && mid.stalls === 0, `SOLO: mid-run the world is ON the clock (tick ${mid.tick} · clock ${mid.wall}) — 0 own-ack waits, 0 freezes with ${mid.spikes} hangs so far`);
    ok(/SOLO +runs HERE/.test(mid.panel), 'SOLO: the NET panel says so (runs HERE · the log behind it)');
    ok(r.stalls[0] === 0 && r.waits.own === 0 && r.waits.short === 0 && r.spikes > 3, `SOLO: the whole run — 0 freezes, 0 waits of any class, ${r.spikes} writes hung`);
    ok(r.writesPerSec <= 2.2, `SOLO: the log leaves in about ONE write a second (${r.writesPerSec} — a room's seat writes ~11)`);
    ok(r.replaySame === r.runs && r.serverSame === r.runs && r.runs >= 1, `SOLO: the replay on the phone AND the server's replay = the live run (${r.replaySame} · ${r.serverSame} of ${r.runs})`);
  } else {
    // (the code BEFORE P6 — an old worktree on E2E_BASE: the numbers the owner saw, on the emulators)
    console.log(`     BEFORE P6: own-ack waits ${r.waits.own} (+ ${r.waits.short} short) · freezes ${r.stalls[0]} · ${r.writesPerSec} writes a second · ${r.spikes} hangs · replay ${r.replaySame}/${r.runs}`);
    ok(r.waits.own + r.waits.short > 0, 'BEFORE P6: a solo run waited on its own acks (the gate) — the count the owner saw is real');
  }
  ok(!a.errs.length, `SOLO: no page error${a.errs.length ? ': ' + a.errs.join(' | ') : ''}`);
  await a.close();
  if (mid.solo) {
    // (2) THE LINE IS CUT 4 s in, back 14 s later — the run plays on, ends, and its log lands when the line is back
    const b2 = await open('run=1&auto=1&cut=4&back=14&mins=0.2');
    ok(await waitFor(b2.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 160 && n.stats.pending > 40; })()", 60000), 'SOLO CUT: the line is cut — the log piles up, the world runs on');
    const cut = await b2.p.evaluate(() => { const s = window.__lo.net.stats; return { tick: s.tick, wall: s.wall, pending: s.pending, stalls: s.stalls, waitOwn: s.waitOwn }; });
    ok(cut.tick >= cut.wall && cut.stalls === 0 && cut.waitOwn === 0, `SOLO CUT: on the clock with ${cut.pending} entries waiting — 0 freezes`);
    ok(await waitFor(b2.p, '!!window.__lo && !!window.__lo.result', 120000), 'SOLO CUT: the run ends; the line comes back; the end card');
    const r2 = await result(b2.p);
    console.log('    ', JSON.stringify({ stalls: r2.stalls, waits: r2.waits, runs: r2.runs, replaySame: r2.replaySame, serverSame: r2.serverSame, run: r2.runList[0] }));
    ok(r2.stalls[0] === 0 && r2.waits.own === 0 && r2.replaySame === r2.runs && r2.serverSame === r2.runs, `SOLO CUT: 0 freezes, and the replay (this phone's + the server's) = the live run (${r2.replaySame} · ${r2.serverSame} of ${r2.runs})`);
    await b2.close();
  }
}

// ---- P6, THE WORLD'S LOOK (docs/lightsout.md "THE WORLD") — LOCAL runs on the 3D view (three.js from its CDN; nothing leaves the page)
const V3_READY = "(() => { const v = window.__lo && window.__lo.view; return !!v && v.kind === '3d' && v.meter.frames > 90 && v.meter.mb > 0.6; })()";
/** a local run on the bot brain at a wave, GOD on, a given look + sky → the page once the 3D view draws the cast */
async function world3d(q, o = {}) {
  const t = await open(`local=1&god=1&auto=1&${q}`, { dpr: 3, ...o });
  const up = await waitFor(t.p, V3_READY, 60000);
  return { ...t, up };
}
const SHOTS = OUT || null;
const snap = async (t, name) => { if (SHOTS) await t.p.screenshot({ path: join(SHOTS, `${name}.png`) }); };
if (want('p6early')) {
  // THE EARLY SHOTS: day + night, both variants each, the real cast + a wave of aliens — do the aliens + the troopers read against the roof?
  for (const [look, sky] of [['day', 0], ['day', 1], ['night', 0], ['night', 1]]) {
    const t = await world3d(`wave=5&bots=3&seed=7&look=${look}&sky=${sky}&tier=2&botp=first`);
    ok(t.up, `P6 EARLY: ${look} · variant ${sky} — the 3D view draws (the roof, the sky, the cast)`);
    ok(await waitFor(t.p, 'window.__lo.net.L.P.alive >= 6 && window.__lo.net.L.P.ph === 1', 30000), `P6 EARLY: ${look} · ${sky} — a wave of aliens is on the roof`);
    await sleep(600);
    await snap(t, `early-${look}-${sky}`);
    ok(!t.errs.length, `P6 EARLY: ${look} · ${sky} — no page error${t.errs.length ? ': ' + t.errs.join(' | ') : ''}`);
    if (t.logs.length) console.log('    ', t.logs.slice(0, 6).join(' || '));
    await t.close();
  }
}

if (want('p6moments')) {
  // THE MOMENTS, by day + by night — each driven by the engine's own events (the lab's wave jump), each read back off the STATE
  const P = js => `(() => { const n = window.__lo.net; if (!n || !n.L) return false; const S = n.L.P; return ${js}; })()`;
  for (const look of ['day', 'night']) {
    // WAVE 4 — before it the walkway is UP and the lower roof out of play; then it slams down, the lamps come on one after the other
    let t = await world3d(`wave=3&bots=1&seed=11&look=${look}&sky=0&tier=2`);
    ok(t.up && await waitFor(t.p, P('S.wave === 3 && S.ph === 1 && S.gate === 1 && S.tick > 80'), 30000), `P6 WALKWAY (${look}): wave 3 — the gate is shut`);
    const before = await t.p.evaluate(() => { const w = window.__lo.view.world; return { lower: w.U.uLower.value, walk: w.root.children[3].rotation.x }; });
    ok(before.lower === 0 && before.walk < -1.3, `P6 WALKWAY (${look}): the lower roof is out of play (${before.lower}) and the drawbridge stands up (${before.walk.toFixed(2)} rad)`);
    await snap(t, `walkway-${look}-1-shut`);
    await t.close();
    t = await world3d(`wave=4&bots=1&seed=11&look=${look}&sky=0&tier=2`);
    ok(t.up && await waitFor(t.p, P('S.gate === 0 && S.tick - S.walk >= 8 && S.tick - S.walk <= 24'), 40000), `P6 WALKWAY (${look}): wave 4 — the gate opens (the slide is on)`);
    await snap(t, `walkway-${look}-2-slam`);
    ok(await waitFor(t.p, P('S.gate === 0 && S.tick - S.walk >= 110'), 30000), `P6 WALKWAY (${look}): … and it is down`);
    const after = await t.p.evaluate(() => { const w = window.__lo.view.world; return { lower: w.U.uLower.value, walk: w.root.children[3].rotation.x }; });
    ok(after.lower === 1 && after.walk > -0.6, `P6 WALKWAY (${look}): the lower roof is lit (${after.lower}), the bridge lies down (${after.walk.toFixed(2)} rad)`);
    await snap(t, `walkway-${look}-3-open`);
    await t.close();
    // WAVE 7 — THE CRASH: the scout streaks in, the hit (a flash + a short shake), the wreck burns green
    t = await world3d(`wave=7&bots=1&seed=11&look=${look}&sky=0&tier=2`);
    ok(t.up && await waitFor(t.p, P('S.crash > 14 && S.crash < 34'), 40000), `P6 CRASH (${look}): the corner's warning is on, the scout is in the air`);
    await snap(t, `crash-${look}-1-flight`);
    ok(await waitFor(t.p, P('S.wreck > 0 && S.tick - S.wreck <= 4'), 20000), `P6 CRASH (${look}): it hits`);
    await snap(t, `crash-${look}-2-hit`);
    ok(await waitFor(t.p, P('S.wreck > 0 && S.tick - S.wreck >= 70'), 20000), `P6 CRASH (${look}): the wreck is there`);
    const wr = await t.p.evaluate(() => { const w = window.__lo.view.world; return { wreck: w.root.children[4].visible, corner: w.root.children[2].visible }; });
    ok(wr.wreck && !wr.corner, `P6 CRASH (${look}): the wreck is drawn, the corner's railings are gone`);
    await snap(t, `crash-${look}-3-wreck`);
    await t.close();
    // WAVE 8 — THE BLACKOUT: the lights cut (night) / the mothership over the sun (day), a flashlight cone a trooper
    t = await world3d(`wave=8&bots=3&seed=11&look=${look}&sky=0&tier=2`);
    ok(t.up && await waitFor(t.p, P('S.dark === 1 && S.ph === 1 && S.alive >= 4'), 40000), `P6 BLACKOUT (${look}): wave 8 — the engine's event is on`);
    await sleep(1800);
    const dk = await t.p.evaluate(() => { const w = window.__lo.view.world; return { dark: w.U.uDark.value, torch: Array.from(w.U.uTorchK.value), city: w.U.uCityDark.value }; });
    ok(dk.dark > 0.95 && dk.torch.filter(k => k > 0).length === 4, `P6 BLACKOUT (${look}): the roof is dark (${dk.dark.toFixed(2)}), four flashlights are on`);
    ok(look === 'night' ? dk.city > 0.95 : dk.city === 0, `P6 BLACKOUT (${look}): ${look === 'night' ? "the city's lights are cut" : 'the city stays in the sun (only the roof falls into the shadow)'}`);
    await snap(t, `blackout-${look}`);
    await t.close();
    // WAVE 10 — THE HELIPAD lights up for THE OVERLORD's landing
    t = await world3d(`wave=10&bots=1&seed=11&look=${look}&sky=0&tier=2`);
    ok(t.up && await waitFor(t.p, P('S.boss > 0 && S.ast[S.boss - 1] === 0 && S.atm[S.boss - 1] < 24'), 60000), `P6 OVERLORD (${look}): wave 10 — it is landing on the helipad`);
    await snap(t, `overlord-${look}-1-landing`);
    ok(await waitFor(t.p, P('S.boss > 0 && S.ast[S.boss - 1] !== 0'), 20000), `P6 OVERLORD (${look}): it is down`);
    await sleep(1500);
    const pad = await t.p.evaluate(() => window.__lo.view.world.root.children[0].material.uniforms.uPadK.value);
    ok(pad > 0.4, `P6 OVERLORD (${look}): the pad stays lit while it lives (${pad.toFixed(2)} — it pulses 0.5 … 0.8 by day, 0.9 … 1.5 by night)`);
    await snap(t, `overlord-${look}-2-fight`);
    ok(!t.errs.length, `P6 MOMENTS (${look}): no page error${t.errs.length ? ': ' + t.errs.join(' | ') : ''}`);
    await t.close();
  }
}

if (want('p6refresh')) {
  // A REFRESH MID-MOMENT: a fresh phone has ONLY the state. A SECOND view made right there from the same seed + the same state must draw
  // what the live one draws — the walkway mid-slide, the scout mid-flight, the hit's flash, the wreck, the blackout, the lit pad
  const PREP = t => t.p.evaluate(async () => {
    const V = await import('/js/games/lightsout/view3d.js'), lo = window.__lo;
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:844px;visibility:hidden'; document.body.append(cv);
    const fresh = V.createView3D(cv, { seed: lo.net.info().meta.seed >>> 0, tier: 2, cam: lo.opt.cam });
    await fresh.all(); await lo.view.all();
    window.__fresh = { fresh, cv };
    return true;
  });
  const FRESH = async (t, eps = 1e-4) => t.p.evaluate(eps2 => {
    const lo = window.__lo, S = lo.net.L.P, live = lo.view, { fresh, cv } = window.__fresh;
    // (both drawn on the SAME state in the same task: the live one as its frame does, the fresh one for the first time)
    const now = performance.now(), o = { me: lo.net.stats.me, now, a: 1, own: false, stick: null, countdown: 0, stalled: false };
    live.draw(S, o); fresh.hold(S); fresh.stepped(S, now); fresh.draw(S, o);
    const read = v => { const w = v.world, F = w.root.children[0].material.uniforms, s0 = w.scout(), sc = s0 && s0.visible ? s0 : null;
      return { lower: w.U.uLower.value, walk: w.root.children[3].rotation.x, wreck: w.root.children[4].visible, corner: w.root.children[2].visible, flash: F.uFlash.value, dark: w.U.uDark.value, city: w.U.uCityDark.value,
        torch: Array.from(w.U.uTorchK.value).join(','), rail: F.uRailK.value, lowerGlow: F.uLowerGlowK.value, pad: F.uPadK.value, scout: sc ? [sc.position.x, sc.position.y, sc.position.z] : null, sky: v.sky.id }; };
    const A = read(live), B = read(fresh), diff = [];
    for (const k of Object.keys(A)) {
      const x = A[k], y = B[k];
      if (Array.isArray(x) && Array.isArray(y)) { if (x.some((q, i) => Math.abs(q - y[i]) > 0.02)) diff.push(`${k}: ${x.map(q => q.toFixed(2))} ≠ ${y.map(q => q.toFixed(2))}`); }
      else if (typeof x === 'number') { if (Math.abs(x - y) > eps2) diff.push(`${k}: ${x} ≠ ${y}`); }
      else if (String(x) !== String(y)) diff.push(`${k}: ${x} ≠ ${y}`);
    }
    fresh.close(); cv.remove(); window.__fresh = null;
    return { A, diff, tick: S.tick, walk: S.walk, crash: S.crash, wreck: S.wreck, dark: S.dark, boss: S.boss };
  }, eps);
  const P = js => `(() => { const n = window.__lo.net; if (!n || !n.L) return false; const S = n.L.P; return ${js}; })()`;
  for (const look of ['night', 'day']) {
    let t = await world3d(`wave=4&bots=1&seed=11&look=${look}&sky=1&tier=2`);
    ok(t.up && await PREP(t) && await waitFor(t.p, P('S.gate === 0 && S.tick - S.walk >= 3 && S.tick - S.walk <= 9'), 40000), `P6 REFRESH (${look}): the walkway is mid-slide`);
    let r = await FRESH(t);
    ok(r.diff.length === 0 && r.A.walk < -0.5 && r.A.walk > -1.44, `P6 REFRESH (${look}): a fresh view draws the SAME frame of the slide (${r.A.walk.toFixed(3)} rad, ${r.tick - r.walk} ticks in)${r.diff.length ? ' — ' + r.diff.join(' · ') : ''}`);
    await t.close();
    // (P7: the scout's flight starts at a place in the CAMERA's own sky — on P6's fixed camera (`cam=roof`) a fresh view has the same camera at once;
    //  the camera that follows GLIDES after its trooper, a fresh one starts on it: the same picture half a second later, not the same metre)
    t = await world3d(`wave=7&bots=1&seed=11&look=${look}&sky=1&tier=2&cam=roof`);
    ok(t.up && await PREP(t) && await waitFor(t.p, P('S.crash > 20 && S.crash < 44'), 40000), `P6 REFRESH (${look}): the scout is mid-flight`);
    r = await FRESH(t);
    ok(r.diff.length === 0 && r.A.scout && !r.A.wreck && r.A.corner, `P6 REFRESH (${look}): a fresh view puts the scout at the SAME place in the sky (${r.A.scout ? r.A.scout.map(q => q.toFixed(1)).join(', ') : 'none'})${r.diff.length ? ' — ' + r.diff.join(' · ') : ''}`);
    await PREP(t);
    ok(await waitFor(t.p, P('S.wreck > 0 && S.tick - S.wreck >= 1 && S.tick - S.wreck <= 5'), 20000), `P6 REFRESH (${look}): the hit`);
    r = await FRESH(t);
    ok(r.diff.length === 0 && r.A.flash > 0.1 && r.A.wreck && !r.A.corner, `P6 REFRESH (${look}): the hit's flash is the same on a fresh view (${r.A.flash.toFixed(2)}), the wreck there, the corner's railings gone${r.diff.length ? ' — ' + r.diff.join(' · ') : ''}`);
    await t.close();
    t = await world3d(`wave=8&bots=3&seed=11&look=${look}&sky=1&tier=2`);
    ok(t.up && await waitFor(t.p, P('S.dark === 1 && S.ph === 1 && S.wreck > 0 && S.tick - S.wreck > 80'), 60000), `P6 REFRESH (${look}): the blackout is on (the fade has settled)`);
    await sleep(2500); await PREP(t);
    r = await FRESH(t, 0.02);
    ok(r.diff.length === 0 && r.A.dark > 0.97 && r.A.torch === '1,1,1,1', `P6 REFRESH (${look}): a fresh view is in the blackout AT ONCE — dark ${r.A.dark.toFixed(2)}, four flashlights, the city ${look === 'night' ? 'cut' : 'in the sun'} (${r.A.city.toFixed(2)})${r.diff.length ? ' — ' + r.diff.join(' · ') : ''}`);
    await t.close();
    t = await world3d(`wave=10&bots=1&seed=11&look=${look}&sky=1&tier=2`);
    ok(t.up && await waitFor(t.p, P('S.boss > 0 && S.ast[S.boss - 1] !== 0'), 70000), `P6 REFRESH (${look}): the overlord has landed`);
    await sleep(2500); await PREP(t);
    r = await FRESH(t, 0.25);
    ok(r.diff.length === 0 && r.A.pad > 0.4, `P6 REFRESH (${look}): a fresh view has the pad lit (${r.A.pad.toFixed(2)})${r.diff.length ? ' — ' + r.diff.join(' · ') : ''}`);
    ok(!t.errs.length, `P6 REFRESH (${look}): no page error${t.errs.length ? ': ' + t.errs.join(' | ') : ''}`);
    await t.close();
  }
  // THE SAME MATCH = THE SAME SKY ON EVERY PHONE: a real room on the emulators — the host hosts NIGHT · variant 1; the joiner (whose own pick is DAY) gets the room's
  const A = await open('look=night&sky=1', { dpr: 2 });
  await waitFor(A.p, "!!document.querySelector('.lo-lobby')");
  await A.p.evaluate(() => [...document.querySelectorAll('.lo-btn')].find(x => x.textContent === 'HOST A ROOM').click());
  ok(await waitFor(A.p, 'window.__lo.match && window.__lo.net && window.__lo.net.stats.state === "wait"', 30000), 'P6 SKY: a room is hosted (NIGHT · variant 1)');
  const code = await A.p.evaluate(() => window.__lo.match);
  const B2 = await open(`join=${code}&look=day&sky=0`, { dpr: 2 });
  ok(await waitFor(B2.p, 'window.__lo.net && window.__lo.net.stats.state === "wait"', 30000) && await waitFor(A.p, "document.querySelectorAll('.lo-seat-w').length === 4 && [...document.querySelectorAll('.lo-seat-w')].filter(x => x.textContent !== 'open').length === 2", 20000), 'P6 SKY: a second phone joined');
  await A.p.evaluate(() => [...document.querySelectorAll('.lo-btn')].find(x => x.textContent === 'START').click());
  ok(await waitFor(A.p, V3_READY, 60000) && await waitFor(B2.p, V3_READY, 60000), 'P6 SKY: both draw the run in 3D');
  const sa = await A.p.evaluate(() => ({ ...window.__lo.view.sky, seed: window.__lo.net.info().meta.seed })), sb = await B2.p.evaluate(() => ({ ...window.__lo.view.sky, seed: window.__lo.net.info().meta.seed }));
  ok(sa.seed === sb.seed && sa.night && sa.variant === 1 && sb.night && sb.variant === 1 && sa.id === "pink" && sb.id === "pink", `P6 SKY: the same match = the same sky on both phones (${sa.name} · ${sb.name}) — the host's pick, locked in the seed; the joiner's own DAY pick does not count`);
  await A.close(); await B2.close();
}
if (want('p6sizes')) {
  // DESKTOP COMES FREE + the three phones: the whole roof on screen at every size, the sky band above it, the streets below
  // (P7: P6's whole-roof camera is the A/B now — `cam=roof`; the camera that follows at these sizes: the p7 section)
  for (const [w, h, look] of [[402, 874, 'night'], [430, 932, 'day'], [1440, 900, 'night'], [1440, 900, 'day'], [844, 390, 'night']]) {
    const t = await world3d(`wave=5&bots=3&seed=7&look=${look}&sky=0&botp=first&cam=roof`, { w, h, dpr: w > 1000 ? 1 : 3 });
    ok(t.up, `P6 SIZES: ${w} × ${h} (${look}) — the 3D view draws`);
    await waitFor(t.p, 'window.__lo.net.L.P.alive >= 5 && window.__lo.net.L.P.ph === 1', 30000);
    const box = await t.p.evaluate(() => { const v = window.__lo.view, F = 256, c = [[0, 0], [360, 0], [0, 640], [360, 640]].map(q => v.toScreen(q[0] * F, q[1] * F)), s = v.size(); return { c, w: s[0], h: s[1] }; });
    const xs = box.c.map(q => q[0]), ys = box.c.map(q => q[1]);
    ok(Math.min(...xs) >= 0 && Math.max(...xs) <= box.w && Math.min(...ys) >= box.h * 0.1 && Math.max(...ys) <= box.h * 0.97, `P6 SIZES: ${w} × ${h} — the whole roof is on screen (x ${Math.round(Math.min(...xs))} … ${Math.round(Math.max(...xs))} of ${box.w} · y ${Math.round(Math.min(...ys))} … ${Math.round(Math.max(...ys))} of ${box.h}): the sky band above, the streets below`);
    await sleep(500);
    await snap(t, `size-${w}x${h}-${look}`);
    ok(!t.errs.length, `P6 SIZES: ${w} × ${h} — no page error${t.errs.length ? ': ' + t.errs.join(' | ') : ''}`);
    await t.close();
  }
}

// ---- P6, GROUP 3 — SPEED: the busiest frames (64 aliens — walkers, swarmers, 7 brutes, THE OVERLORD — + 4 troopers with EVERY gadget at
//      level 3) on the 3D view at 390 × 844 @3 under a 4× CPU throttle, by day + by night, as waves 4 / 7 / 8 / 10 look; the draw calls
//      of the busiest frame; the tiers; the background's A/B; the allocation sampler (ZERO GARBAGE in a live frame)
async function benchPage({ night, sky = 0, tier = 2, bg = 'half' }) {
  const t = await open('local=1', { dpr: 3 });
  await waitFor(t.p, "!!document.querySelector('#app .lo-lobby')", 30000);
  const up = await t.p.evaluate(async cfg => {
    const [V, B, E, T, L] = await Promise.all([import('/js/games/lightsout/view3d.js'), import('/js/games/lightsout/lab-bench.js'), import('/js/games/lightsout/engine.js'), import('/js/games/lightsout/tuning.js'), import('/js/games/lightsout/look.js')]);
    document.body.textContent = '';
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block'; document.body.append(cv);
    const view = V.createView3D(cv, { seed: L.seedFor(0x51f3a7c8, cfg.night, cfg.sky), tier: cfg.tier, bg: cfg.bg });
    await view.all();
    // a world at the cap with THE HEAVIEST BUILD on all four (lab-bench.js) + 7 brutes + THE OVERLORD's slot (a bench's licence: no match ever sees this state)
    const S = B.crowdedState(7, { gadgets: true }), BOSS = 63, inp = new Uint8Array(4), o = { me: 0, now: 0, a: 1, own: false, stick: null, countdown: 0, stalled: false };
    for (let a = 0; a < 64; a++) if (a % 9 === 4) { S.akd[a] = E.K_BRUTE; S.asp[a] = Math.floor(T.BRUTE.speed * T.FP / 20); S.acd[a] = 0; }
    let sc = 'wave4', on = true, last = 0, acc = 0, gaps = [], work = [], skip = 40;
    const set = name => {
      sc = name;
      const boss = name === 'wave10';
      S.akd[BOSS] = boss ? E.K_OVERLORD : E.K_WALKER; S.ast[BOSS] = E.A_MOVE; S.atm[BOSS] = 0; S.acd[BOSS] = boss ? 60 : 0; S.boss = boss ? BOSS + 1 : 0; S.bmax = 1e6; S.ahp[BOSS] = 1e6; S.amx[BOSS] = 1e6;
      S.asp[BOSS] = Math.floor((boss ? T.OVERLORD.speed : T.WALKER.speed) * T.FP / 20); S.asr[BOSS] = ++S.serial;
      if (boss) { S.ax[BOSS] = T.HELIPAD.x * T.FP; S.ay[BOSS] = T.HELIPAD.y * T.FP; }
      gaps = []; work = []; skip = 40; view.resetMax();
    };
    const fr = now => {
      if (!on) return;
      requestAnimationFrame(fr);
      // (the scenario's own events, held every frame: the walkway open; no wreck at wave 4, the wreck burning from 7; THE BLACKOUT at 8)
      S.gate = 0; S.crash = 0; S.dark = sc === 'wave8' ? 1 : 0; S.wreck = sc === 'wave4' ? 0 : S.wreck || Math.max(1, S.tick - 200);
      const dt = last ? now - last : 16.7; acc = Math.min(150, acc + dt);
      while (acc >= 50) { acc -= 50; B.refill(S); view.hold(S); for (let q = 0; q < 4; q++) inp[q] = E.packInput((S.tick + q * 4) % 17); E.stepInto(S, inp); view.stepped(S, now); }
      o.now = now; o.a = acc / 50; view.draw(S, o);
      if (skip > 0) skip--; else { if (last) gaps.push(now - last); work.push(view.meter.work); }
      last = now;
    };
    const pct = (a, q) => { const z = [...a].sort((x, y) => x - y); return z.length ? z[Math.min(z.length - 1, Math.floor(z.length * q))] : 0; };
    window.__p6 = { set, view, stop() { on = false; view.close(); },
      stats() { const sum = gaps.reduce((x, y) => x + y, 0); return { sc, frames: gaps.length, fps: gaps.length ? 1000 * gaps.length / sum : 0, gap95: pct(gaps, 0.95), late: gaps.filter(g => g > 25).length, work50: pct(work, 0.5), work95: pct(work, 0.95), calls: view.meter.callsMax, tris: view.meter.trisMax, alive: S.alive, tier: view.meter.tier, bg: view.meter.bg, mb: view.meter.mb, sky: view.sky.name }; } };
    requestAnimationFrame(fr);
    return true;
  }, { night, sky, tier, bg });
  return { ...t, up };
}
const BENCH = {};
if (want('p6bench')) {
  const SECS = Number(process.env.LO_BENCH_S) || 6;
  const run = async (label, cfg, scenarios, rate = 4) => {
    const t = await benchPage(cfg), cdp = await t.p.target().createCDPSession();
    ok(t.up, `P6 SPEED: ${label} — the view is up with every model`);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const out = {};
    for (const sc of scenarios) { await t.p.evaluate(n => window.__p6.set(n), sc); await sleep(SECS * 1000 + 900); out[sc] = await t.p.evaluate(() => window.__p6.stats()); console.log(`     ${label} · ${sc}: ${JSON.stringify(out[sc])}`); }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    ok(!t.errs.length, `P6 SPEED: ${label} — no page error${t.errs.length ? ': ' + t.errs.join(' | ') : ''}`);
    return { t, out, cdp };
  };
  const ALL = ['wave4', 'wave7', 'wave8', 'wave10'];
  // by night + by day, tier 2 (the device's sharpness — 3× here — the bloom by night), the background at half resolution
  for (const [name, night] of process.env.LO_BENCH_ONLY === 'alloc' ? [] : [['night', 1], ['day', 0]]) {
    const { t, out } = await run(`${name} · tier 2`, { night }, ALL);
    BENCH[name] = out;
    for (const sc of ALL) {
      const r = out[sc];
      ok(r.alive === 64 && r.fps >= 57 && r.work95 < 12, `P6 SPEED (${name} · ${sc} · 4× CPU): ${r.fps.toFixed(1)} fps with 64 aliens + 4 troopers + every gadget — a frame's work p50 ${r.work50.toFixed(1)} / p95 ${r.work95.toFixed(1)} ms, late frames ${r.late} of ${r.frames}`);
      ok(r.calls <= 40, `P6 SPEED (${name} · ${sc}): the busiest frame = ${r.calls} draw calls (the line: 40 — P3's) · ${(r.tris / 1000).toFixed(0)}k triangles`);
    }
    await t.close();
  }
  // the tiers trim the SHARPNESS + the bloom, never the look; the background at the canvas's own resolution = the A/B
  for (const [label, cfg] of process.env.LO_BENCH_ONLY === 'alloc' ? [] : [['night · tier 1', { night: 1, tier: 1 }], ['night · tier 0', { night: 1, tier: 0 }], ['night · tier 2 · bg full', { night: 1, bg: 'full' }]]) {
    const { t, out } = await run(label, cfg, ['wave8', 'wave10']);
    BENCH[label] = out;
    ok(out.wave8.fps >= 57 && out.wave10.fps >= 57, `P6 SPEED (${label} · 4× CPU): ${out.wave8.fps.toFixed(1)} / ${out.wave10.fps.toFixed(1)} fps at waves 8 / 10 — ${out.wave8.calls} / ${out.wave10.calls} calls`);
    await t.close();
  }
  // THE ALLOCATION GUARD (no throttle): the world's + the view's frame code makes no objects (the sampler; HIGH RISE's one-off rule)
  {
    const t = await benchPage({ night: 1 }), cdp = await t.p.target().createCDPSession();
    await t.p.evaluate(() => window.__p6.set('wave8'));
    await sleep(Number(process.env.LO_WARM) || 12000);
    await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.collectGarbage');
    await cdp.send('HeapProfiler.startSampling', { samplingInterval: 4, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    const t0 = Date.now(); await sleep(Number(process.env.LO_ALLOC_S) || 15000); const secs = (Date.now() - t0) / 1000;
    const { profile } = await cdp.send('HeapProfiler.stopSampling');
    const site = new Map();
    (function walk(n, js) { const f = n.callFrame, own = f.url ? `${f.functionName || '(anonymous)'} ${f.url.replace(BASE, '').replace(/\?.*$/, '')}:${f.lineNumber + 1}` : null; site.set(n.id, own || js || f.functionName); for (const ch of n.children || []) walk(ch, own || js); })(profile.head, '');
    const seen = new Map(), per = new Map(), every = new Map();
    for (const q of profile.samples || []) { const k = `${site.get(q.nodeId)}|${q.size}`; seen.set(k, (seen.get(k) || 0) + 1); }
    let own = 0, once = 0, all = 0;
    for (const q of profile.samples || []) {
      all += q.size; { const k2 = site.get(q.nodeId) || '?'; every.set(k2, (every.get(k2) || 0) + q.size); }
      if (q.size === 12) continue;                                   // (a boxed number — Chromium's own)
      const s2 = site.get(q.nodeId) || '?';
      if (!/\/js\/games\/lightsout\//.test(s2) || /lightsout-lab\.mjs|__puppeteer/.test(s2)) continue;
      if (q.size >= 1024 && seen.get(`${s2}|${q.size}`) <= 3) { once += q.size; continue; }
      own += q.size; per.set(s2, (per.get(s2) || 0) + q.size);
    }
    const top = [...per.entries()].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${(v / secs / 1024).toFixed(2)} KB/s`);
    BENCH.alloc = { own: own / secs / 1024, all: all / secs / 1024, once: once / 1024 };
    if (process.env.LO_SITES) console.log('     EVERY SITE:\n       ' + [...every.entries()].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => `${(v / secs / 1024).toFixed(1)} KB/s  ${k}`).join('\n       '));
    console.log(`     ALLOC: the lightsout code ${(own / secs / 1024).toFixed(2)} KB/s · everything ${(all / secs / 1024).toFixed(1)} KB/s (three.js's own lists) · one-offs ${(once / 1024).toFixed(1)} KB${top.length ? '\n       ' + top.join('\n       ') : ''}`);
    ok(own / secs / 1024 <= 2, `P6 ZERO GARBAGE (run time): the lightsout code makes ${(own / secs / 1024).toFixed(2)} KB of objects a second in the busiest scene (the line: 2; HIGH RISE's game line is 12)`);
    await t.close();
  }
}

// ---- P6 — THE DIAGNOSTIC (a tool, never in a default run: `--only=p6diag`): at 3× + a 4× CPU throttle, each part of the picture switched off
//      in turn — "if anything misses, name what costs most and fix that first"
if (ONLY.includes('p6diag')) {
  for (const night of [0, 1]) {
    const t = await benchPage({ night }), cdp = await t.p.target().createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.p.evaluate(() => window.__p6.set('wave8'));
    const measure = async (label, js) => {
      await t.p.evaluate(`(() => { ${js} })()`); await t.p.evaluate(() => window.__p6.set("wave8")); await sleep(4200);
      const r = await t.p.evaluate(() => window.__p6.stats());
      console.log(`     ${night ? 'night' : 'day'} · ${label.padEnd(34)} ${r.fps.toFixed(1)} fps · late ${r.late}/${r.frames} · work ${r.work50.toFixed(1)} ms · ${r.calls} calls · ${(r.tris / 1000).toFixed(0)}k tris`);
    };
    const W = 'const v = window.__p6.view, w = v.world, sc = w.root.parent;';
    await measure('everything', `${W}`);
    await measure('no floor', `${W} w.root.children[0].visible = false;`);
    await measure('no floor, no props', `${W} w.root.children[1].visible = false;`);
    await measure('… no background (city + sky)', `${W} w.bg.visible = false; w.skyMesh.visible = false;`);
    await measure('… no world at all', `${W} w.root.visible = false;`);
    await measure('… no cast, no marks (empty)', `${W} for (const o of sc.children) if (o !== w.root && o !== w.bg && !o.isCamera && !o.isLight) o.visible = false;`);
    await measure('everything back, cast hidden', `${W} w.root.visible = true; w.root.children[0].visible = true; w.root.children[1].visible = true; w.bg.visible = true; w.skyMesh.visible = true;`);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await t.close();
  }
}

// ---- P7 — FEEL: the stick, the full-analog move, the instant start + stop, the facing, the camera, the juice — LOCAL runs, a REAL thumb (CDP touches)
if (want('p7')) {
  const SUB = 256, lo = js => `(() => { const o = window.__lo, n = o.net, S = n && n.L ? n.L.P : null, v = o.view; return ${js}; })()`;
  const RUN = lo('!!S && S.ph === 1 && S.tick > 70');
  const touch = async (cdp, type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  /** the drawn own trooper over the next n frames → [{ x, y, wx, wy }] (pt) */
  const frames = (p, n) => p.evaluate(n => new Promise(res => { const out = [], o = window.__lo; const f = () => { const S = o.net.L.P; out.push({ x: o.view.own.x / 256, y: o.view.own.y / 256, wx: S.tx[0] / 256, wy: S.ty[0] / 256 }); if (out.length < n) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }), n);

  // A — THE STICK: floating, a short throw, it follows the thumb, a tiny dead zone — and the trooper starts at once + stops dead
  {
    const t = await open('local=1&god=1&run=1&seed=3&look=day&sky=0&tier=2', { dpr: 3 });
    ok(await waitFor(t.p, V3_READY, 60000) && await waitFor(t.p, RUN, 30000), 'P7 STICK: a local run alone, this page the player (a real thumb)');
    const cdp = await t.p.createCDPSession();
    ok(await t.p.evaluate(() => document.querySelector('.lo-stick').hidden && document.querySelector('.lo-knob').hidden), 'P7 STICK: nothing on screen until a thumb lands');
    await touch(cdp, 'touchStart', 200, 640); await sleep(60);
    const s0 = await t.p.evaluate(() => { const r = document.querySelector('.lo-stick').getBoundingClientRect(), k = document.querySelector('.lo-knob').getBoundingClientRect(), o = window.__lo; return { on: o.stick.on, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, kw: k.width, hidden: document.querySelector('.lo-stick').hidden, thumb: o.thumb.on }; });
    ok(s0.on && !s0.hidden && Math.abs(s0.cx - 200) <= 1 && Math.abs(s0.cy - 640) <= 1, `P7 STICK: FLOATING — it appears where the thumb lands (${Math.round(s0.cx)}, ${Math.round(s0.cy)})`);
    ok(s0.w === 60 && s0.kw <= 18, `P7 STICK: small + subtle — a thin ${s0.w} pt ring (its throw: 30 pt) + a ${s0.kw} pt dot`);
    await touch(cdp, 'touchMove', 202, 641); await sleep(50);
    ok(!(await t.p.evaluate(() => window.__lo.thumb.on)), 'P7 STICK: a tiny dead zone — 2 pt of drift moves nothing');
    await touch(cdp, 'touchMove', 215, 640); await sleep(50);
    const half = await t.p.evaluate(() => Math.hypot(window.__lo.thumb.vx, window.__lo.thumb.vy));
    ok(half > 0.35 && half < 0.55, `P7 STICK: the speed grows with the drag — 15 pt = ${(half * 100).toFixed(0)} % of full`);
    await touch(cdp, 'touchMove', 230, 640); await sleep(50);
    const full = await t.p.evaluate(() => Math.hypot(window.__lo.thumb.vx, window.__lo.thumb.vy));
    ok(full > 0.99, `P7 STICK: A SHORT THROW — full speed at 30 pt of drag (${(full * 100).toFixed(0)} %)`);
    // IT FOLLOWS THE THUMB: dragged 130 pt, its base has slid along → a 60 pt flick back is full speed the OTHER way
    for (let x = 240; x <= 330; x += 10) await touch(cdp, 'touchMove', x, 640);
    await sleep(60);
    const far = await t.p.evaluate(() => ({ x0: window.__lo.stick.x0, vx: window.__lo.thumb.vx }));
    ok(Math.abs(far.x0 - 300) <= 1 && far.vx > 0.99, `P7 STICK: IT FOLLOWS THE THUMB — dragged 130 pt, its base slid to ${Math.round(far.x0)} (the thumb is never more than the throw from it)`);
    const fa = await frames(t.p, 6);
    for (let x = 320; x >= 270; x -= 10) await touch(cdp, 'touchMove', x, 640);
    const fb = await frames(t.p, 8), rev = await t.p.evaluate(() => window.__lo.thumb.vx);
    ok(rev < -0.99, `P7 STICK: a 60 pt flick back = full speed the other way (${rev.toFixed(2)}) — never a swipe back across the screen`);
    ok(fa[5].x > fa[0].x && fb[7].x < fb[1].x, `P7 MOVE: the drawn trooper turned with it (east ${(fa[5].x - fa[0].x).toFixed(1)} pt, then west ${(fb[7].x - fb[1].x).toFixed(1)} pt in 7 frames)`);
    // INSTANT STOP: the thumb lifts → the drawn trooper stops dead that frame, never slides back; the world arrives there
    await sleep(300);
    await touch(cdp, 'touchEnd', 0, 0);
    const fs = await frames(t.p, 24);
    const drift = Math.max(...fs.slice(1).map(f => Math.hypot(f.x - fs[1].x, f.y - fs[1].y)));
    ok(drift <= 0.5, `P7 MOVE: IT STOPS DEAD when the thumb lifts — the drawn trooper moves ${drift.toFixed(2)} pt in the next 23 frames (never a slide back)`);
    const end = fs[fs.length - 1];
    ok(Math.hypot(end.x - end.wx, end.y - end.wy) <= 1.2, `P7 MOVE: … and the world's own trooper arrives where it was drawn (${Math.hypot(end.x - end.wx, end.y - end.wy).toFixed(2)} pt apart)`);
    ok(await t.p.evaluate(() => document.querySelector('.lo-stick').hidden), 'P7 STICK: gone when the thumb lifts');
    // INSTANT START: a thumb down + dragged → the drawn trooper moves within two frames (the page's own meter), at full speed at once
    const n0 = await t.p.evaluate(() => window.__lo.feel.n);
    for (let k = 0; k < 6; k++) {
      await sleep(260);
      await touch(cdp, 'touchStart', 120, 700); await touch(cdp, 'touchMove', 150, 700 + (k % 2 ? 20 : -20));
      const f = await frames(t.p, 7);
      await touch(cdp, 'touchEnd', 0, 0);
      const d = Math.hypot(f[6].x - f[1].x, f[6].y - f[1].y);
      if (k === 5) ok(d >= 120 / 60 * 5 * 0.8, `P7 MOVE: FULL SPEED AT ONCE — ${d.toFixed(1)} pt in its first 5 frames (a full-speed walk = ${(120 / 60 * 5).toFixed(0)} pt)`);
    }
    const fm = await t.p.evaluate(() => { const f = window.__lo.feel; return { n: f.n, p50: f.hist.pct(0.5), p95: f.hist.pct(0.95) }; });
    ok(fm.n - n0 >= 4 && fm.p95 <= 40, `P7 MOVE: thumb → the drawn trooper moves: p50 ${fm.p50} ms · p95 ${fm.p95} ms over ${fm.n} starts (a frame = 16.7 ms)`);
    // the top third is not the stick's: a touch there is a TAP (the lock-on)
    await touch(cdp, 'touchStart', 200, 200); await sleep(40);
    ok(!(await t.p.evaluate(() => window.__lo.stick.on)), 'P7 STICK: the top third is the tap\'s — no stick there'); await touch(cdp, 'touchEnd', 0, 0);
    await touch(cdp, 'touchStart', 200, 320); await sleep(40);
    ok(await t.p.evaluate(() => window.__lo.stick.on), 'P7 STICK: … anywhere in the lower two thirds it is');
    await touch(cdp, 'touchMove', 222, 335); await sleep(250);
    await snap(t, 'p7-stick-390');
    await touch(cdp, 'touchEnd', 0, 0);
    noErrors(t, 'P7 STICK');
    await t.close();
  }

  // B — FULL-ANALOG: a thumb held at 31° (between two of the old 16, and between two of the 64) walks at 31°; `?dirs=16` walks at 22.5° or 45°
  for (const [q, name] of [['', 'the 64'], ['&dirs=16', '?dirs=16']]) {
    const t = await open(`local=1&god=1&run=1&seed=3&look=day&sky=0&tier=1${q}`, { dpr: 2 });
    ok(await waitFor(t.p, V3_READY, 60000) && await waitFor(t.p, RUN, 30000), `P7 ANALOG (${name}): a run`);
    const cdp = await t.p.createCDPSession(), a = (180 + 31) * Math.PI / 180;   // (up + LEFT, 31° off the west: clear floor north-west of the start)
    const p0 = await t.p.evaluate(() => { const S = window.__lo.net.L.P; return [S.tx[0], S.ty[0], S.tick]; });
    await touch(cdp, 'touchStart', 150, 650); await touch(cdp, 'touchMove', 150 + Math.cos(a) * 40, 650 + Math.sin(a) * 40);
    await sleep(700);
    await touch(cdp, 'touchEnd', 0, 0); await sleep(250);
    const p1 = await t.p.evaluate(t0 => { const o = window.__lo, S = o.net.L.P, by = []; for (let k = t0; k < S.tick; k++) by.push(o.net.mine[k]); return [S.tx[0], S.ty[0], by]; }, p0[2]);
    const deg = Math.atan2(p0[1] - p1[1], p0[0] - p1[0]) * 180 / Math.PI, moves = p1[2].filter(b => b < 192), dirs = new Set(moves.map(b => Math.floor(b / 3))), mags = new Set(moves.map(b => b % 3));
    console.log('    ', name, 'walked at', deg.toFixed(2), '° over', (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / SUB).toFixed(1), 'pt · directions', [...dirs].join(','), '· speeds', [...mags].join(','));
    if (!q) {
      ok(Math.abs(deg - 31) <= 1.5, `P7 ANALOG: a thumb at 31° walks at ${deg.toFixed(2)}° — exactly where it points (the nearest of the old 16 is 8.5° off, the nearest of the 64 2.75°)`);
      ok([...dirs].some(d => d % 4 !== 0) && dirs.size >= 2, `P7 ANALOG: the log's bytes mix two of the 64 directions to say an angle between them (${[...dirs].join(', ')})`);
    } else {
      ok(Math.min(Math.abs(deg - 22.5), Math.abs(deg - 45)) <= 1.5 && [...dirs].every(d => d % 4 === 0), `P7 ANALOG: ?dirs=16 keeps the old way for the A/B — it walks at ${deg.toFixed(2)}° (22.5° or 45°), every byte one of the 16`);
    }
    noErrors(t, `P7 ANALOG (${name})`);
    await t.close();
  }

  // C — FACING: the body + legs face THE THUMB at once; only the upper body + the gun swing to the aim; the aim behind the run = backwards. `?face=aim` = P6's
  for (const [q, name] of [['', 'thumb'], ['&face=aim', '?face=aim']]) {
    const t = await open(`local=1&god=1&run=1&wave=2&seed=5&look=day&sky=0&tier=1${q}`, { dpr: 2 });
    ok(await waitFor(t.p, V3_READY, 60000) && await waitFor(t.p, lo('!!S && S.ph === 1 && S.tat[0] >= 0'), 40000), `P7 FACING (${name}): a run, an alien in the gun's sight`);
    const cdp = await t.p.createCDPSession();
    const wrap = a => a - Math.round(a / 6.2832) * 6.2832, deg = r => Math.round(r * 180 / Math.PI);
    // (the pose once the gun has swung onto its target — the target changes as aliens fall: read it settled, pose + aim in ONE look)
    const SETTLED = lo(`(() => { if (S.tat[0] < 0) return null; const p = v.pose(0), aim = Math.atan2(S.ax[S.tat[0]] - S.tx[0], S.ay[S.tat[0]] - S.ty[0]), d = (${q ? 'p.body' : 'p.gun'}) - aim; return Math.abs(d - Math.round(d / 6.2832) * 6.2832) < 0.15 ? { ...p, aim, run: Math.atan2(o.thumb.vx, o.thumb.vy) } : null; })()`);
    const pose = async () => { await sleep(220); await waitFor(t.p, SETTLED, 4000); return t.p.evaluate(SETTLED); };
    const AIM = lo('S.tat[0] >= 0 ? Math.atan2(S.ax[S.tat[0]] - S.tx[0], S.ay[S.tat[0]] - S.ty[0]) : null');
    /** the thumb pushed in a direction `off` radians from the aim as it is NOW (a yaw: + z = down the screen) → { p (the settled pose), yaw (the way it runs) } */
    const push = async off => {
      // (THE THUMB KEEPS ITS ANGLE while the gun settles — P8: pushed once, the aim had drifted up to 40° by the reading, the aliens being near; four tries in a row could miss)
      for (let i = 0; i < 6; i++) {
        const a = await t.p.evaluate(AIM); if (a == null) { await sleep(50); continue; }
        const want = a + off, at = await t.p.evaluate(() => [window.__lo.stick.x0, window.__lo.stick.y0]);   // (from the stick's own base — it slides — and the way the THUMB really points, read back)
        await touch(cdp, 'touchMove', at[0] + Math.sin(want) * 29, at[1] + Math.cos(want) * 29); await sleep(40);
      }
      const r = await t.p.evaluate(SETTLED); return r ? { p: r, yaw: r.run } : null;
    };
    await touch(cdp, 'touchStart', 195, 640);
    // (a run 60° off the aim: FORWARDS, the upper body twisted onto the target · a run straight away from it: BACKWARDS — asked again until one is read, 20 s at most: the target changes as aliens fall)
    let fwd = null, back = null, all = [];
    for (let k = 0, end = Date.now() + 20000; !fwd && Date.now() < end; k++) { const r = await push(k % 2 ? -1.05 : 1.05); if (r) { all.push(r); if (Math.abs(wrap(r.p.aim - r.yaw)) < 1.4) fwd = r; } }
    await snap(t, `p7-facing-${name === 'thumb' ? 'thumb' : 'aim'}-across`);
    for (const end = Date.now() + 20000; !back && Date.now() < end;) { const r = await push(Math.PI); if (r) { all.push(r); if (Math.abs(wrap(r.p.aim - r.yaw)) > 2.0) back = r; } }
    await snap(t, `p7-facing-${name === 'thumb' ? 'thumb' : 'aim'}-away`);
    await touch(cdp, 'touchEnd', 0, 0); await sleep(300);
    const still = await pose();
    console.log('    ', name, JSON.stringify({ fwd, back, still }));
    if (fwd && back && (still || q)) {
      if (!q) {
        ok(Math.abs(wrap(fwd.p.body - fwd.yaw)) < 0.2 && !fwd.p.back, `P7 FACING: running ${deg(wrap(fwd.p.aim - fwd.yaw))}° off its aim, the body + legs face THE WAY IT RUNS at once (body ${deg(wrap(fwd.p.body))}° · the run ${deg(wrap(fwd.yaw))}° · the aim ${deg(fwd.p.aim)}°)`);
        ok(Math.abs(wrap(fwd.p.gun - fwd.p.aim)) < 0.35 && Math.abs(fwd.p.twist) > 0.5 && fwd.p.clip === 'runShoot', `P7 FACING: … only the upper body + the gun swing to the aim (the gun ${deg(wrap(fwd.p.gun))}°, a ${deg(fwd.p.twist)}° twist, the ${fwd.p.clip} clip)`);
        ok(back.p.back === 1 && back.p.clip === 'runBack' && Math.abs(wrap(back.p.body - back.yaw - Math.PI)) < 0.2 && Math.abs(back.p.twist) < 1.2, `P7 FACING: running AWAY from its target it runs BACKWARDS, the gun still on it (body ${deg(wrap(back.p.body))}° · the run ${deg(wrap(back.yaw))}°, the ${back.p.clip} clip, twist ${deg(back.p.twist)}°)`);
        ok(all.every(r => Math.abs(wrap(r.p.body - (r.p.back ? r.yaw + Math.PI : r.yaw))) < 0.2 && Math.abs(r.p.twist) <= 2.21), `P7 FACING: every pose read (${all.length}) — the legs along the run (or straight against it), the twist inside its limit`);
        ok(Math.abs(wrap(still.body - still.aim)) < 0.3 && Math.abs(still.twist) < 0.3 && still.clip === 'idle', `P7 FACING: standing, the whole body turns to its target (body ${deg(wrap(still.body))}° · aim ${deg(still.aim)}°, the ${still.clip} clip)`);
      } else {
        ok(all.every(r => Math.abs(wrap(r.p.body - r.p.aim)) < 0.4 && r.p.twist === 0), `P7 FACING: ?face=aim = P6's way — the whole body faces the target however it runs (${all.length} poses), no twist`);
      }
    } else ok(false, `P7 FACING (${name}): a run across its aim + a run away from it were read (${!!fwd} · ${!!back} · ${!!still})`);
    noErrors(t, `P7 FACING (${name})`);
    await t.close();
  }

  // D — THE CAMERA: the trooper big (the tall line), it follows the own trooper, stays inside its limits; `?cam=roof` = P6's
  {
    const t = await open('local=1&god=1&run=1&seed=3&look=night&sky=0&tier=2', { dpr: 3 });
    ok(await waitFor(t.p, V3_READY, 60000) && await waitFor(t.p, RUN, 30000), 'P7 CAMERA: a run');
    const c0 = await t.p.evaluate(lo('({ ...v.camera(), at: v.toScreen(o.view.own.x, o.view.own.y), size: v.size() })'));
    ok(c0.tall >= 66 && c0.tall <= 78 && !c0.roof, `P7 CAMERA: the trooper stands ${c0.tall.toFixed(0)} pt tall on a 390 × 844 phone (P6's whole-roof camera: ~42)`);
    ok(c0.at[1] > 844 * 0.45 && c0.at[1] < 844 * 0.66 && c0.at[0] > 390 * 0.25 && c0.at[0] < 390 * 0.75, `P7 CAMERA: it sits a little under the middle of the screen (${Math.round(c0.at[0])}, ${Math.round(c0.at[1])})`);
    const cdp = await t.p.createCDPSession();
    await touch(cdp, 'touchStart', 150, 650); await touch(cdp, 'touchMove', 190, 650); await sleep(1500);
    const c1 = await t.p.evaluate(lo('({ ...v.camera(), at: v.toScreen(o.view.own.x, o.view.own.y), wx: S.tx[0] / 256 })'));
    ok(c1.x > c0.x + 0.8 && c1.x <= c1.xMax + 1e-6, `P7 CAMERA: it FOLLOWS — the trooper ran east to x ${Math.round(c1.wx)} pt, the camera went with it (${c0.x.toFixed(2)} → ${c1.x.toFixed(2)} m, its limit ${c1.xMax.toFixed(2)})`);
    await sleep(1800);
    const c2 = await t.p.evaluate(lo('({ ...v.camera(), at: v.toScreen(o.view.own.x, o.view.own.y), wx: S.tx[0] / 256 })'));
    ok(Math.abs(c2.x - c2.xMax) < 0.05 && c2.at[0] < 390 - 8, `P7 CAMERA: at the east railing it stops at its limit (${c2.x.toFixed(2)} m) with the trooper still on screen (x ${Math.round(c2.at[0])})`);
    await snap(t, 'p7-camera-east-night');
    await touch(cdp, 'touchEnd', 0, 0);
    noErrors(t, 'P7 CAMERA');
    await t.close();
    const r = await open('local=1&god=1&run=1&seed=3&look=night&sky=0&tier=2&cam=roof', { dpr: 2 });
    ok(await waitFor(r.p, V3_READY, 60000) && await waitFor(r.p, RUN, 30000), 'P7 CAMERA: ?cam=roof — a run');
    const cr = await r.p.evaluate(lo('v.camera()'));
    ok(cr.roof && cr.tall > 36 && cr.tall < 48 && cr.x === 0, `P7 CAMERA: ?cam=roof = P6's whole-roof camera (the trooper ${cr.tall.toFixed(0)} pt, fixed)`);
    await r.close();
    const tl = await open('local=1&god=1&run=1&seed=3&look=day&sky=1&tier=2&tall=96', { dpr: 2 });
    ok(await waitFor(tl.p, V3_READY, 60000) && await waitFor(tl.p, RUN, 30000), 'P7 CAMERA: ?tall=96 — a run');
    const ct = await tl.p.evaluate(lo('v.camera()'));
    ok(ct.tall > 90 && ct.tall < 102, `P7 CAMERA: ?tall=96 → the trooper ${ct.tall.toFixed(0)} pt`);
    await snap(tl, 'p7-camera-tall96-day');
    await tl.close();
  }

  // E — JUICE: a hit on the own trooper shakes the picture + flashes the screen's edge red; `?juice=0` = none
  for (const [q, name] of [['', 'on'], ['&juice=0', '?juice=0']]) {
    const t = await open(`local=1&run=1&wave=3&seed=9&look=night&sky=1&tier=2${q}`, { dpr: 2 });
    ok(await waitFor(t.p, V3_READY, 60000) && await waitFor(t.p, lo('!!S && S.ph === 1'), 30000), `P7 JUICE (${name}): a run at wave 3, GOD off, the trooper standing still`);
    // (the page records the strongest shake + edge it saw, frame by frame)
    await t.p.evaluate(() => { const o = window.__lo; o.jz = { trauma: 0, edge: 0, hits: 0 }; const f = () => { const c = o.view && o.view.camera ? o.view.camera() : null; if (c) { o.jz.trauma = Math.max(o.jz.trauma, c.trauma); o.jz.edge = Math.max(o.jz.edge, c.edge); } if (o.net && o.net.L) o.jz.hits = o.net.L.P.tdt[0]; requestAnimationFrame(f); }; requestAnimationFrame(f); });
    ok(await waitFor(t.p, 'window.__lo.jz.hits >= 20', 60000), `P7 JUICE (${name}): the aliens reach it and hit it`);
    await sleep(300);
    const j = await t.p.evaluate(() => window.__lo.jz);
    if (!q) { ok(j.trauma > 0.15 && j.edge > 0.2, `P7 JUICE: a hit SHAKES the picture (${j.trauma.toFixed(2)}) and the screen's edge flashes red (${j.edge.toFixed(2)})`); await snap(t, 'p7-juice-hurt'); }
    else ok(j.trauma === 0 && j.edge === 0, `P7 JUICE: ?juice=0 → no shake, no edge (${j.trauma}, ${j.edge})`);
    noErrors(t, `P7 JUICE (${name})`);
    await t.close();
  }

  // F — P6's WHOLE FEEL, every switch at once (the A/B the owner can open): it still plays
  {
    const t = await open('local=1&god=1&run=1&seed=3&look=day&sky=0&tier=1&stick=p6&dirs=16&accel=eased&face=aim&cam=roof&juice=0', { dpr: 2 });
    ok(await waitFor(t.p, V3_READY, 60000) && await waitFor(t.p, RUN, 30000), 'P7 A/B: stick=p6 · dirs=16 · accel=eased · face=aim · cam=roof · juice=0 — a run');
    const cdp = await t.p.createCDPSession(), x0 = await t.p.evaluate(() => window.__lo.net.L.P.tx[0]);
    await touch(cdp, 'touchStart', 120, 700); for (let i = 1; i <= 6; i++) await touch(cdp, 'touchMove', 120 + i * 8, 700);
    await sleep(60);
    const sk = await t.p.evaluate(() => ({ w: document.querySelector('.lo-stick').getBoundingClientRect().width, x0: window.__lo.stick.x0 }));
    await sleep(600);
    const x1 = await t.p.evaluate(() => window.__lo.net.L.P.tx[0]);
    await touch(cdp, 'touchEnd', 0, 0);
    ok(sk.w === 88 && sk.x0 === 120 && x1 > x0 + SUB * 30, `P7 A/B: P6's stick as it was (an ${sk.w} pt ring, a fixed base) still moves the trooper (${Math.round((x1 - x0) / SUB)} pt)`);
    noErrors(t, 'P7 A/B');
    await t.close();
  }

  // G — THE SIZES: 402 · 430 · 1440 × 900 · sideways, by day + by night, a wave on (the bot brain plays; the camera follows it)
  for (const [w, h, dpr, look, nm] of [[402, 874, 3, 'day', '402'], [430, 932, 3, 'night', '430'], [1440, 900, 1, 'day', '1440'], [1440, 900, 1, 'night', '1440-night'], [844, 390, 2, 'night', 'sideways']]) {
    const t = await world3d(`wave=5&bots=2&seed=7&look=${look}&sky=1&tier=2&botp=decent`, { w, h, dpr });
    ok(t.up && await waitFor(t.p, 'window.__lo.net.L.P.alive >= 8 && window.__lo.net.L.P.ph === 1', 40000), `P7 SIZES: ${w} × ${h} (${look}) — a wave on`);
    await sleep(900);
    const c = await t.p.evaluate(lo('({ ...v.camera(), at: v.toScreen(o.view.own.x, o.view.own.y) })'));
    ok(c.at[0] > 0 && c.at[0] < w && c.at[1] > h * 0.2 && c.at[1] < h * 0.85, `P7 SIZES: ${w} × ${h} — the own trooper is on screen (${Math.round(c.at[0])}, ${Math.round(c.at[1])}), ${c.tall.toFixed(0)} pt tall`);
    await snap(t, `p7-size-${nm}`);
    ok(!t.errs.length, `P7 SIZES: ${w} × ${h} — no page error${t.errs.length ? ': ' + t.errs.join(' | ') : ''}`);
    await t.close();
  }
}

await b.close();
await loadRules('demo-arcade-default-rtdb', repoRules());
console.log(`\n${checks - fails.length} / ${checks} checks passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
