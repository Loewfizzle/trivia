// LIGHTS OUT — CROSS-ENGINE (P1; P2 added the rollback sweep) (docs/lightsout.md "THE PROOFS"): the SAME seeds played to the end in Node (V8, this process) and in a
// real browser page (Chromium's V8 through its own JIT tiers; + WebKit's JavaScriptCore when Playwright's WebKit is installed — the
// iPhone's engine) must end on the SAME hash, tick and wave — and a log recorded in Node replays to the same result in the browser.
//   node tests/integration/lightsout-cross.mjs "<chromium>" [--seeds=300]
// The page is the local server's (scripts/serve.mjs — NEVER THE LIVE SITE); nothing is written anywhere.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { playSeed } from '../fixtures/lightsout-seeds.mjs';
import { recordRun } from '../fixtures/lightsout-logs.mjs';
import { sweepRollback } from '../fixtures/lightsout-rollback.mjs';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), N = Number((argv.find(a => a.startsWith('--seeds=')) || '').slice(8)) || 300;
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };

const t0 = performance.now(), node = [];
for (let s = 1; s <= N; s++) { const r = playSeed(s); node.push([r.seed, r.tick, r.wave, r.hash, r.ok ? 1 : 0]); }
const nodeMs = Math.round(performance.now() - t0);
const R = recordRun({ seed: 15, seats: 4 }), R2 = recordRun({ seed: 21, seats: 3, skill: [2, 1, 1] });
ok(node.every(r => r[4] === 1), `Node: ${N} whole runs, each replayed on a second instance (${nodeMs} ms)`);
// (P2 — ROLLBACK in every engine: 60 seeds heard late with spikes — the picture's guesses, the rollbacks, the window's freezes come out the SAME)
const RBN = 60, nodeRb = JSON.stringify(sweepRollback(1, RBN + 1));

/** runs IN THE PAGE: the same sweep through the page's own copy of the engine + the two recorded logs through its replay */
const inPage = async ([n, trees, rbn]) => {
  const E = await import('/js/games/lightsout/engine.js'), B = await import('/js/games/lightsout/bot.js'), T = await import('/js/games/lightsout/tuning.js'), RP = await import('/js/games/lightsout/replay.js');
  const A = E.createState(), inp = new Uint8Array(4), out = [];
  for (let seed = 1; seed <= n; seed++) {
    const seats = 1 + (seed % 4), skill = seed % 5 === 0 ? 2 : seed % 5 < 3 ? 1 : 0, mem = [0, 1, 2, 3].map(B.botMemory);
    E.resetState(A, seed, seats);
    while (!A.over) { for (let i = 0; i < seats; i++) inp[i] = B.botInput(A, i, mem[i], skill); E.stepInto(A, inp); }
    out.push([seed, A.tick, A.wave, E.hashOf(A), 1]);
  }
  const replays = trees.map(t => { const v = RP.replayTree(t); return [v.ok, v.over, v.tick, v.wave, v.hash, v.same, v.hashes.bad]; });
  const RB = await import('/tests/fixtures/lightsout-rollback.mjs');
  return { out, replays, rb: JSON.stringify(RB.sweepRollback(1, rbn + 1)), ceiling: T.CEILING_TICKS, ua: navigator.userAgent };
};

async function engine(name, launch) {
  let b;
  try { b = await launch(); } catch (e) { console.log(`SKIP ${name}: ${String(e && e.message || e).split('\n')[0]}`); return; }
  try {
    const p = await (b.newPage ? b.newPage() : (await b.newContext()).newPage());
    await p.goto(guardUrl(`${BASE}/404.html`, 'lightsout-cross'), { waitUntil: 'load' });
    const t = performance.now(), r = await p.evaluate(inPage, [N, [R.tree, R2.tree], RBN]), ms = Math.round(performance.now() - t);
    const diff = r.out.filter((x, i) => x.join() !== node[i].join());
    ok(diff.length === 0, `${name}: ${N} seeds × whole runs end on the SAME tick · wave · hash as Node (${ms} ms)${diff.length ? ` — differs at seed ${diff[0][0]}: ${diff[0].join(' ')} vs ${node[diff[0][0] - 1].join(' ')}` : ''}`);
    ok(JSON.stringify(r.replays) === JSON.stringify([[true, true, R.tick, R.wave, R.hash, true, 0], [true, true, R2.tick, R2.wave, R2.hash, true, 0]]), `${name}: a log recorded in Node (a 30:00 4-player run + a 3-player run) replays to the same result in the page`);
    ok(r.rb === nodeRb && JSON.parse(r.rb).bad.length === 0 && JSON.parse(r.rb).rollbacks > 1000, `${name}: ROLLBACK — ${RBN} seeds heard late end on plain lockstep's hash, with the SAME rollbacks · depths · frozen ticks as Node (${JSON.parse(r.rb).rollbacks} rollbacks)`);
    console.log(`     ${r.ua}`);
  } finally { await b.close(); }
}
await engine('Chromium', () => puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000 }));
// (WebKit through Playwright at ~/wk when it is installed — kit/page-loads.mjs's way; the cloud has none: skipped, named)
const wk = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
if (existsSync(wk)) await engine('WebKit (JavaScriptCore)', async () => { const { webkit } = await import(pathToFileURL(wk).href); return webkit.launch(); });
else console.log('SKIP WebKit: the Playwright WebKit is not installed here');
console.log(`\n${checks - fails.length} / ${checks} checks passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
