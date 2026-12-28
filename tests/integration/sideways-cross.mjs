// SIDEWAYS — CROSS-ENGINE (P1 + P2A + P2B + P2C + P3A — docs/sideways.md "THE PROOFS"): the SAME seeds driven to the end in Node (V8, this process) and in a real
// browser page (Chromium's V8 through its own JIT tiers; + WebKit's JavaScriptCore when Playwright's WebKit is installed — the iPhone's
// engine) must end on the SAME tick · corners · PERFECTS (P3A: judged by the step) · hash — and logs recorded in Node replay to the same
// result in the browser.
//   node tests/integration/sideways-cross.mjs "<chromium>" [--seeds=240]
// A seed = tests/fixtures/sideways-seeds.mjs#playSeed: a ghost bot (THE ACE on three in five, the four skills on the rest) on a road that
// starts in one of THE STAGES (TWO THUMBS — the only steering since P3A), 40 s at the most (a bridge + its GEAR UP
// are crossed), its log replayed. + THE COURSE itself (P2B's retuned one): the stages, the bridges, the speeds, the hairpins + tight links
// and THE CHEVRONS (`pt`) read the same in every engine; + (P2C) THE SCENERY — where the bridge's towers + the towers through the clouds
// stand, and the NEON PAIR of every stage (P3A: a run's first stage wears one of THE TITLE's PAIRS). The page is the local server's
// (scripts/serve.mjs — NEVER THE LIVE SITE).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { playSeed } from '../fixtures/sideways-seeds.mjs';
import { playBot } from '../../js/games/sideways/bot.js';
import { tuneOf } from '../../js/games/sideways/engine.js';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), N = Number((argv.find(a => a.startsWith('--seeds=')) || '').slice(8)) || 240;
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };

const t0 = performance.now(), node = [];
for (let s = 1; s <= N; s++) { const r = playSeed(s); node.push([r.seed, r.tick, r.corners, r.hash, r.st, r.ok ? 1 : 0, r.stage, r.perfects, r.streak]); }
const nodeMs = Math.round(performance.now() - t0);
ok(node.every(r => r[5] === 1), `Node: ${N} runs, each one's log replayed to the same tick · corners · perfects · hash (${nodeMs} ms)`);
ok(node.filter(r => r[4] === 1).length >= N / 12, `Node: real runs — ${node.filter(r => r[4] === 1).length} ended off the road, ${node.reduce((a, r) => a + r[2], 0)} corners cleared, ${node.reduce((a, r) => a + r[6], 0)} GEAR UPs crossed`);
const pfAll = node.reduce((a, r) => a + r[7], 0), corAll = node.reduce((a, r) => a + r[2], 0);
ok(node.reduce((a, r) => a + r[6], 0) >= N / 4 && pfAll > corAll / 4 && pfAll < corAll, `Node: TWO THUMBS (the only steering) — ${pfAll} of ${corAll} corners PERFECT in the sweep`);
// three logs recorded here: from the start · on the hardest road · by another tuning table (the lab's switches + PERFECT's own numbers)
const LOGS = [['first', 12, {}], ['decent', 5, { from: 8 }], ['novice', 31, { turn: 240, grip: 9, assist: 0, speedPct: 110, pfLat: 60, pfOut: 50 }]]
  .map(([skill, seed, over]) => { const r = playBot(skill, seed, tuneOf(over), 20000); return { seed, over, log: r.log, want: [r.st, r.outTick, r.corners, r.distance, r.stage, r.hash, r.perfects, r.streak], ticks: r.ticks }; });
ok(LOGS.every(l => l.want[0] === 1 && l.log.length >= 4) && LOGS[1].log.some(e => e % 4 === 2) && LOGS[1].log.some(e => e % 4 === 3) && LOGS.some(l => l.want[6] > 0), `Node: three recorded runs (${LOGS.map(l => `${l.want[2]} corners · ${l.want[6]} PERFECT / ${l.log.length} events`).join(' · ')}); a log carries left + right`);
// THE COURSE: the stages + the bridges of 6 km of road, folded into one number (the place, the heading, the speed, the width, the stage, the bridge flag, THE CHEVRON of every sample)
const courseSum = async () => {
  const C = await import('../../js/games/sideways/course.js');
  const out = [];
  for (const seed of [3, 44, 505]) { const R = C.resetCourse(C.createCourse(), seed); let h = 0x811c9dc5, bridges = 0, was = 0, signs = 0; for (let k = 0; k < 12000; k++) { C.ensure(R, k); const m = k & C.MASK; for (const f of ['px', 'py', 'ph', 'pc', 'pw', 'pv', 'pg', 'pb', 'pk', 'pt']) h = Math.imul(h ^ R[f][m], 0x01000193) >>> 0; if (R.pb[m] && !was) bridges++; was = R.pb[m]; if (R.pt[m]) signs++; } out.push([h, bridges, signs]); }
  return out;
};
const courseNode = await courseSum();
ok(courseNode.every(c => c[1] >= 8 && c[2] >= 100), `Node: THE COURSE — ${courseNode.map(c => c[1]).join(' · ')} bridges + ${courseNode.map(c => c[2]).join(' · ')} chevron signs in 6 km on three seeds`);
// THE SCENERY (P2C — scenery.js: where the world's pieces stand = f(the course)): every bridge's towers, every tower through the clouds
// (its place, variant, size, tip, tint, neon) of 5.5 km on three seeds, one of them from a later stage — folded into one number. The SAME function runs here and in the page (`base` = where the engine's files are).
const sceneryIn = async base => {
  const C = await import(`${base}course.js`), S = await import(`${base}scenery.js`), E = await import(`${base}engine.js`), out = [], o = new Int32Array(8);
  for (const [seed, from] of [[3, 0], [44, 0], [505, 5]]) {
    const R = C.resetCourse(C.createCourse(), seed, E.tuneOf({ from }));
    let h = 0x811c9dc5, bridges = 0, towers = 0, was = 0;
    const fold = n => { for (let i = 0; i < n; i++) h = Math.imul(h ^ o[i], 0x01000193) >>> 0; };
    for (let k = 0; k < 11000; k++) {
      C.ensure(R, k + 400);
      const m = k & C.MASK;
      if (R.pb[m] && !was && S.bridgeAt(R, k, o)) { bridges++; fold(S.BR.n); }
      was = R.pb[m];
      if (k % S.TOWER_EVERY === 0) for (let side = -1; side <= 1; side += 2) { if (S.towerAt(R, k / S.TOWER_EVERY, side, o)) { towers++; fold(S.TW.n); } else h = Math.imul(h ^ 7, 0x01000193) >>> 0; }
    }
    // (the add-on) THE NEON PALETTES: the pair of each of the run's first 40 stages in both looks — the seed's, the same in every engine (a run
    // that starts in CLEAR opens on one of THE TITLE's PAIRS)
    for (const l of ['night', 'day']) for (let st = from; st < from + 40; st++) h = Math.imul(h ^ S.neonAt(R.sd, st, from, l), 0x01000193) >>> 0;
    out.push([h, bridges, towers, S.neonAt(R.sd, from, from)]);
  }
  return out;
};
const sceneryNode = await sceneryIn('../../js/games/sideways/'), S0 = await import('../../js/games/sideways/scenery.js');
// (7A — v10: a jump stage's one straight is longer: 6 bridges in 5.5 km on the `from` 5 seed — v9 made 7)
ok(sceneryNode.every((c, i) => c[1] >= 6 && c[2] >= 200 && S0.NEON_OK.night[S0.neonRow([0, 0, 5][i])].includes(c[3])), `Node: THE SCENERY — ${sceneryNode.map(c => c[1]).join(' · ')} bridges, ${sceneryNode.map(c => c[2]).join(' · ')} towers through the clouds in 5.5 km on three seeds; their runs open on the pairs ${sceneryNode.map(c => c[3] + 1).join(' · ')}`);

/** runs IN THE PAGE: the same fixture through the page's own copy of the engine + the bots, then the three recorded logs through its replay */
const inPage = async ([n, logs]) => {
  const SD = await import('/tests/fixtures/sideways-seeds.mjs'), E = await import('/js/games/sideways/engine.js'), T = await import('/js/games/sideways/tables.js');
  const out = [];
  for (let seed = 1; seed <= n; seed++) { const r = SD.playSeed(seed); out.push([r.seed, r.tick, r.corners, r.hash, r.st, r.ok ? 1 : 0, r.stage, r.perfects, r.streak]); }
  const replays = logs.map(l => { const v = E.replay(l.seed, l.log, E.tuneOf(l.over)); return [v.st, v.outTick, v.corners, v.distance, v.stage, v.hash, v.perfects, v.streak]; });
  const C = await import('/js/games/sideways/course.js'), course = [];
  for (const seed of [3, 44, 505]) { const R = C.resetCourse(C.createCourse(), seed); let h = 0x811c9dc5, bridges = 0, was = 0, signs = 0; for (let k = 0; k < 12000; k++) { C.ensure(R, k); const m = k & C.MASK; for (const f of ['px', 'py', 'ph', 'pc', 'pw', 'pv', 'pg', 'pb', 'pk', 'pt']) h = Math.imul(h ^ R[f][m], 0x01000193) >>> 0; if (R.pb[m] && !was) bridges++; was = R.pb[m]; if (R.pt[m]) signs++; } course.push([h, bridges, signs]); }
  let tab = 0; for (let a = 0; a < 65536; a += 16) tab = (Math.imul(tab ^ T.sinA(a), 0x01000193) + T.cosA(a)) >>> 0;
  return { out, replays, tab, course, ua: navigator.userAgent };
};
// P6B — THE SEE LINE (v8): the inside-line driver (tests/fixtures/sideways-drivers.mjs — AHEAD of the pace: the one whose cars THE SEE LINE
// keeps off the road) on three seeds × 150 s — every car's word (on · never) + the place it first stood on the road, hashed: Node = the page
async function seeLineIn(base) {
  const D = await import(`${base}tests/fixtures/sideways-drivers.mjs`), Tr = await import(`${base}js/games/sideways/traffic.js`), Tu = await import(`${base}js/games/sideways/tuning.js`);
  const out = [];
  for (const seed of [12, 40, 154]) {   // (12 + 40: cars THE SEE LINE kept off within 150 s — the driver 3.8 s ahead of the pace)
    let h = 0x811c9dc5, on = 0, never = 0;
    const seen = new Set();
    // (the add-on: THE PLAYER'S ANCHOR keeps every driver on the pace at the bridge — `paceLag` 300 times each stage as if the car were 5 s ahead, so
    //  THE SEE LINE has real 'never' words to agree on)
    D.driveRoad('fast', seed, Object.freeze({ ...Tu.TUNE, paceLag: 300 }), 150 * Tu.TICK_HZ, (C, K) => {
      for (let s = 0; s < Tr.TRAFFIC_SLOTS; s++) {
        if (C.tsK[s] < 0) continue;
        for (let j = 0; j < C.tsN[s]; j++) {
          const q = s * Tr.TRAFFIC_MAX + j, key = C.tsK[s] * 64 + j;
          if (seen.has(key) || !C.tlv[q]) continue;
          seen.add(key);
          if (C.tlv[q] > 0) on++; else never++;
          h = Math.imul(h ^ (C.tlv[q] * 7 + key) ^ K.al ^ K.t, 0x01000193) >>> 0;
        }
      }
    });
    out.push([seed, on, never, h]);
  }
  return out;
}
const seeNode = await seeLineIn(new URL('../../', import.meta.url).href);
ok(seeNode.reduce((a, r) => a + r[2], 0) > 0 && seeNode.reduce((a, r) => a + r[1], 0) > 50, `Node: THE SEE LINE (P6B) — the inside-line driver on three seeds: ${seeNode.map(r => `${r[1]} on · ${r[2]} never`).join(' | ')}`);
// v12 — THE SHAKE: the shaker (THE SIM's skill) on two seeds whose run WRECKS a cop (from stage 10, 200 s) — the wreck's tick, the car he hit,
// the escapes, the out + the hash: Node = the page (the seeded die is the run's — the judge's replay is the phone's)
async function shakeIn(base) {
  const E = await import(`${base}js/games/sideways/engine.js`), B = await import(`${base}js/games/sideways/bot.js`), Tu = await import(`${base}js/games/sideways/tuning.js`);
  const out = [];
  for (const seed of [10, 38]) {
    const R = E.resetRun(E.createRun(), seed, Object.freeze({ ...Tu.RULE_SETS.v12, from: 9 })), b = B.createBot('shaker', seed), K = R.car;
    while (K.st === 0 && K.t < 200 * 60) E.tick(R, b.held(R));
    const r = E.resultOf(R);
    out.push([seed, r.wrecks, K.cwt, K.cwid, r.escapes, r.chases, r.outTick, r.corners, r.hash]);
  }
  return out;
}
const shakeNode = await shakeIn(new URL('../../', import.meta.url).href);
ok(shakeNode.every(r => r[1] >= 1), `Node: THE SHAKE (v12) — the shaker wrecks a cop on both seeds: ${shakeNode.map(r => `seed ${r[0]}: ${r[1]} wreck(s), the first at tick ${r[2]} into car ${r[3]}`).join(' · ')}`);
const T = await import('../../js/games/sideways/tables.js');
let tabNode = 0; for (let a = 0; a < 65536; a += 16) tabNode = (Math.imul(tabNode ^ T.sinA(a), 0x01000193) + T.cosA(a)) >>> 0;

async function engine(name, launch) {
  let b;
  try { b = await launch(); } catch (e) { console.log(`SKIP ${name}: ${String(e && e.message || e).split('\n')[0]}`); return; }
  try {
    const p = await (b.newPage ? b.newPage() : (await b.newContext()).newPage());
    await p.goto(guardUrl(`${BASE}/404.html`, 'sideways-cross'), { waitUntil: 'load' });
    const t = performance.now(), r = await p.evaluate(inPage, [N, LOGS]), ms = Math.round(performance.now() - t);
    const diff = r.out.filter((x, i) => x.join() !== node[i].join());
    ok(diff.length === 0, `${name}: ${N} seeds (the ace + four ranks × every stage) end on the SAME tick · corners · GEAR UPs · PERFECTS · hash · BEST STREAK (P4D) as Node (${ms} ms)${diff.length ? ` — differs at seed ${diff[0][0]}: ${diff[0].join(' ')} vs ${node[diff[0][0] - 1].join(' ')}` : ''}`);
    ok(JSON.stringify(r.replays) === JSON.stringify(LOGS.map(l => l.want)), `${name}: three logs recorded in Node replay to the same result in the page, perfects and all — from the start · on the hardest road · by another tuning table`);
    ok(JSON.stringify(r.course) === JSON.stringify(courseNode), `${name}: THE COURSE — the stages, the bridges, the speeds, the meaner corners + THE CHEVRONS of 6 km on three seeds are Node's, sample for sample`);
    ok(r.tab === tabNode, `${name}: the direction table reads the same at every step of the circle`);
    const sc = await p.evaluate(sceneryIn, '/js/games/sideways/');
    ok(JSON.stringify(sc) === JSON.stringify(sceneryNode), `${name}: THE SCENERY (P2C) — the bridges' towers + the towers through the clouds of 5.5 km on three seeds stand where Node's do — and the NEON PAIR of each of the first 40 stages is the same — number for number`);
    const sl = await p.evaluate(seeLineIn, '/');
    ok(JSON.stringify(sl) === JSON.stringify(seeNode), `${name}: THE SEE LINE (P6B, v8) — every car's word (on · never) for the inside-line driver ahead of the pace, and the tick + place it was given, = Node's (${sl.map(r => r[3].toString(16)).join(' · ')})`);
    const sh = await p.evaluate(shakeIn, '/');
    ok(JSON.stringify(sh) === JSON.stringify(shakeNode), `${name}: THE SHAKE (v12) — the wreck's tick + the car he hit + the escapes + the out + the hash = Node's (${sh.map(r => `${r[2]} · ${(r[8] >>> 0).toString(16)}`).join(' | ')})`);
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
