// LIGHTS OUT — MEASURE (P1; P2 added rollback, the spikes and the wait classes) (docs/lightsout.md "THE NUMBERS"): N bots — each its own anonymous connection in a Web Worker — play measured
// sessions through the lab page (/lightsout-lab?bots=N&watch=1&mins=M): stalls a minute, the round trip p50 / p95, desyncs, the replay
// match, writes a second, megabytes an hour → the free plan's room count.
//   node tests/integration/lightsout-measure.mjs "<chromium>" [--players=2,3,4] [--mins=10] [--delay=N] [--rollback=N] [--spike=N] [--out=<file.json>] [--live]
// P2, NET FEEL: --rollback=0 = plain lockstep (P1) · --rollback=N the window (default: tuning's) · --spike=N hangs N in 1,000 chunk writes of
//   every bot 150 … 600 ms (seeded) · --delay=1 … 8 (default: tuning's; a delay under the rules' 2 is each bot's own — the log does not care).
//   Printed + kept a session: FREEZES a minute (the picture's world a whole tick or more behind the clock — without rollback, every
//   wait) · ROLLBACKS a minute, the deepest, p50 / p95 depth · what a re-run cost · every WAIT of the confirmed world by its class.
//   (default)  the EMULATORS: the code path + the byte counts (a local round trip is ~5 ms: its stall numbers say nothing about the internet)
//   --live     THE REAL DATABASE (asked for by the owner in the P1 prompt): the page from the LOCAL server, the sockets to the real
//              project. Needs LIVE=1 in the environment (on purpose — never by accident) and the lo/ rules PUBLISHED. It opens no room
//              of the city, makes no profile; each bot is a fresh anonymous sign-in; every match it wrote is removed when its run is read.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { writeFileSync } from 'node:fs';
import { NET } from '../../js/games/lightsout/tuning.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), arg = (k, d) => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const LIVE = argv.includes('--live'), PLAYERS = arg('players', '2,3,4').split(',').map(Number), MINS = Number(arg('mins', '10')), DELAY = Number(arg('delay', String(NET.delay))), OUT = arg('out', '');
const ROLLBACK = Number(arg('rollback', String(NET.rollback))), SPIKE = Number(arg('spike', '0'));
if (LIVE && process.env.LIVE !== '1') { console.error('--live writes to the REAL database: set LIVE=1 to say so on purpose.'); process.exit(2); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000 });
const rows = [];
for (const n of PLAYERS) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), logs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.text().slice(0, 200)); });
  p.on('pageerror', e => logs.push(`pageerror: ${String(e.message || e).slice(0, 200)}`));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  const t0 = Date.now();
  await p.goto(guardUrl(`${BASE}/lightsout-lab?${LIVE ? '' : 'emu&online=1&'}bots=${n}&watch=1&mins=${MINS}&delay=${DELAY}&rollback=${ROLLBACK}&spike=${SPIKE}&skill=2`, 'lightsout-measure'), { waitUntil: 'load' });
  let r = null, note = '';
  for (let last = 0; !r && Date.now() - t0 < (MINS + 8) * 60000;) {
    await sleep(1000);
    const s = await p.evaluate(() => ({ r: window.__lo && window.__lo.result, note: (document.querySelector('.lo-note') || {}).textContent || '', runs: window.__lo ? window.__lo.session.runs.length : 0, tick: window.__lo && window.__lo.net ? window.__lo.net.stats.tick : -1, state: window.__lo && window.__lo.net ? window.__lo.net.stats.state : '' })).catch(() => null);
    if (!s) continue;
    if (s.note) { note = s.note; break; }
    r = s.r;
    if (Date.now() - last > 60000) { last = Date.now(); console.log(`  … ${n} players: ${Math.round((Date.now() - t0) / 1000)} s, run ${s.runs + 1}, ${s.state} tick ${s.tick}`); }
  }
  if (!r) { console.log(`${n} players: NO RESULT${note ? ` — ${note}` : ''}${logs.length ? `\n  ${logs.slice(0, 4).join('\n  ')}` : ''}`); rows.push({ players: n, failed: note || 'timeout' }); await ctx.close(); if (note) break; continue; }
  rows.push(r);
  // (the session's last match is removed too — P1 left it in the database: only its host can, and its host is this page)
  r.cleaned = await p.evaluate(() => (window.__lo.clean ? window.__lo.clean() : false)).catch(() => false);
  console.log(`${n} players · delay ${r.delay} · rollback ${r.rollback || 'OFF'}${r.spike ? ` · spike ${r.spike}/1000 (${r.spikes} hangs)` : ''} · ${r.runs} runs · ${Math.round(r.playedSec / 6) / 10} min played: FREEZES/min mean ${r.freezesPerMin.mean} worst ${r.freezesPerMin.worst} (longest ${r.longestMs} ms; late ${r.lates.join('+')}) · ROLLBACKS/min ${r.rollbacks.perMin} (deepest ${r.rollbacks.deepest}, p50 ${r.rollbacks.p50}, p95 ${r.rollbacks.p95} ticks; a re-run avg ${r.rollbacks.resimAvgMs} worst ${r.rollbacks.resimWorstMs} ms) · WAITS own ack ${r.waits.own} remote ${r.waits.remote} throttled ${r.waits.throttled} (longest ${r.waits.longestMs} ms; under a tick ${r.waits.short}; timers late ${r.throttles}×) · round trip p50 ${r.rtt.p50} p95 ${r.rtt.p95} ms (over 2 s: ${r.rtt.over2s}) · ack p50 ${r.ack.p50} p95 ${r.ack.p95} · desyncs ${r.desyncs} (hashes ${r.hashOk} ok, ${r.hashBad} bad) · replay = live ${r.replaySame}/${r.runs} (server ${r.serverSame}/${r.runs}) · ${r.writesPerSec} writes/s · ${r.downMBperHour} MB down/h (${r.upMBperHour} up)`);
  if (logs.length) console.log(`  console: ${logs.slice(0, 3).join(' | ')}`);
  await ctx.close();
}
await b.close();
if (OUT) writeFileSync(OUT, JSON.stringify({ live: LIVE, at: new Date().toISOString(), delay: DELAY, rollback: ROLLBACK, spike: SPIKE, rows }, null, 1));
const bad = rows.some(r => r.failed || r.desyncs || r.hashBad || r.replaySame !== r.runs || !r.allAgree);
console.log(bad ? '\nNOT CLEAN (a failed session, a desync or a replay that differs — see above)' : '\nCLEAN: 0 desyncs, every replay = its live run');
process.exit(bad ? 1 : 0);
