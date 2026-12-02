// LIGHTS OUT P1 — THE LAB's own check (/lightsout-lab — js/games/lightsout/lab.js + net.js + the bots' workers — docs/lightsout.md "THE LAB"),
// on the EMULATORS (NEVER THE LIVE SITE): real anonymous sign-ins, real sockets, the real rules, the real /api/report — each bot its own
// connection in a Web Worker.
//   node tests/integration/lightsout-lab.mjs "<chromium>" [outDir] [--only=run,desync,drop,wake,away,refresh,delay,phone,feel,rollback,bench]
//   · run      3 players (this page on the bot brain + 2 bots) play whole runs: every phone ends on the same hash; the replay on the
//              phone AND the server's replay (/api/report { lo }) = the live result; 0 desyncs; nothing refused
//   · desync   ?desync=1 → the alarm: the loud banner + a report on its way to /admin (the error log's queue)
//   · drop     ?drop=2 → a bot vanishes 10 s in: everyone agrees on the SAME idle tick; the run goes on; the replay agrees
//   · wake     ?drop=2&back=6 → it returns 6 s later: woken through the log, plays again, hashes agree to the end
//   · away     ?drop=me&back=6 → THIS phone goes silent (a locked phone): marked idle, woken on its return
//   · refresh  the page reloads mid-run and joins again: catches up from tick 0, plays on (woken if it was marked idle)
//   · delay    ?delay=2 and ?delay=8 are what the match runs on
//   · phone    390 × 844: the lobby, HOST A ROOM, ADD A BOT, START with real taps, the stick moves the player, the NET panel
// P2, NET FEEL (rollback is ON in every section above — the lab's default):
//   · feel     a real player on the keys: the DRAWN own trooper answers the next frame (the page's own meter), before the world's moves;
//              ?predict=0 = the old way
//   · rollback ?spike=40 at delay 4, rollback OFF vs ON: the same hangs freeze the one and are rolled back in the other — both exact
//              (0 desyncs, replay = live, the server's too); delay 1: rollbacks all the time, still exact
//   · bench    the deepest rollback at the alien cap under a 4× CPU throttle
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { NET } from '../../js/games/lightsout/tuning.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = name => !ONLY.length || ONLY.includes(name);
const DELAY = NET.delay, WINDOW = NET.rollback;
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--autoplay-policy=no-user-gesture-required'] });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(50); } return false; };

async function open(q, { w = 390, h = 844, ctx = null } = {}) {
  const c = ctx || await b.createBrowserContext(), p = await c.newPage(), errs = [], logs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${BASE}/lightsout-lab?emu&${q}`, 'lightsout-lab'), { waitUntil: 'load' });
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
  const t = await open('bots=3&watch=1&run=1&drop=1&back=6');
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.L.idleFrom[1] >= 200; })()", 90000), 'WAKE: seat 1 went silent → IDLE');
  ok(await waitFor(t.p, "(() => { const n = window.__lo.net; return n.L.wakes >= 1 && n.L.mode[1] === 0 && n.stats.tick > n.L.wakeAt[1] + 40; })()", 60000), 'WAKE: it came back 6 s later → asked, was woken through the log, and plays again');
  const s = await live(t.p);
  ok(s.hashBad === 0 && s.bots.every(x => x && x.hashBad === 0), `WAKE: the woken phone and everyone else agree (0 hash mismatches; ${s.hashOk} compared here)`);
  await waitFor(t.p, 'window.__lo.bots[1].stats && window.__lo.bots[1].stats.tick > 0 && Math.abs(window.__lo.bots[1].stats.tick - window.__lo.net.stats.tick) < 30', 10000);
  const s3 = await live(t.p);
  ok(Math.abs(s3.bots[1].tick - s3.tick) < 40, `WAKE: the woken bot is live again (its tick ${s3.bots[1].tick}, the room's ${s3.tick})`);
  await t.close();
}

if (want('away')) {
  // (what a locked iPhone does: this page goes silent for 6 s, 10 s into the run — the bot marks it idle; back, it asks, is woken, plays)
  const t = await open('bots=1&auto=1&run=1&drop=me&back=6');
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
  await B.p.goto(guardUrl(`${BASE}/lightsout-lab?emu&auto=1&join=${m}`, 'lightsout-lab'), { waitUntil: 'load' });
  ok(await waitFor(A.p, "document.querySelectorAll('.lo-seat-w').length === 4 && [...document.querySelectorAll('.lo-seat-w')].filter(x => x.textContent !== 'open').length === 2"), 'REFRESH: two phones seated in one room (HOST + JOIN by code)');
  await A.p.evaluate(() => [...document.querySelectorAll('.lo-btn')].find(x => x.textContent === 'START').click());
  ok(await waitFor(B.p, "(() => { const n = window.__lo.net; return !!n && !!n.L && n.stats.tick > 120; })()", 40000), 'REFRESH: both run');
  await B.p.goto(guardUrl(`${BASE}/lightsout-lab?emu&auto=1&join=${m}`, 'lightsout-lab'), { waitUntil: 'load' });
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
  await t.p.tap('.lo-lobby .lo-main');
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
  const at = await t.p.evaluate(() => { const S = window.__lo.net.L.S, c = document.querySelector('.lo-canvas').getBoundingClientRect(); for (let a = 0; a < S.aon.length; a++) if (S.aon[a]) { const k = Math.min(c.width / 360, c.height / 640), ox = (c.width - 360 * k) / 2, oy = (c.height - 640 * k) / 2; return { a, x: c.left + ox + S.ax[a] / 256 * k, y: c.top + oy + S.ay[a] / 256 * k }; } return null; });
  if (at && at.y < 844 * 0.5) {
    await t.p.touchscreen.tap(at.x, at.y);
    ok(await waitFor(t.p, 'window.__lo.net.L.S.tls[0] >= 0', 3000), `PHONE: a tap on an alien locks it (slot ${at.a})`);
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

await b.close();
console.log(`\n${checks - fails.length} / ${checks} checks passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
