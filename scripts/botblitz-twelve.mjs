// BOT BLITZ — RE-RECORDS THE 12-MINUTE RUN (tests/fixtures/botblitz-twelve.json; tests/botblitz-proof.test.mjs): a real run far past every bot, for the server's check of the longest logs. Only after the rules were
// changed ON PURPOSE. The careful autopilot plays, three seconds at a time: from
// the best few places so far it tries some detours each, and goes on from the ones with the most bots (their number by its logarithm since P4I: the pink squads of the late minutes need a big army, 70 were enough before; P4J: up to 1,500 count) and a whole armour (a beam search).
//   node scripts/botblitz-twelve.mjs [seed]
import { writeFileSync } from 'node:fs';
import { createRun, step, steer, press, canPress, isOver, resultOf, replay, hashOf } from '../js/games/botblitz/engine.js';
import { autopilot, createPress } from '../js/games/botblitz/bot.js';
import { RULES, STEEL, ROGUES, SAVE, RG } from '../js/games/botblitz/tuning.js';
import { packLog, sealOf } from '../js/games/botblitz/runlog.js';

const GOAL = 12.05 * 3600, SEG = 180, WIDE = 26, TRY = 24, seed = process.argv[2] || 'twelve-k';
let r = 7; const rnd = n => { r = (r * 1103515245 + 12345) & 0x7fffffff; return (r >> 8) % n; };
/** a copy of a run that shares its log so far (a chain of pieces: a run of 12 minutes has thousands of steps) */
const copy = n => { const { log, presses } = n.run; n.run.log = []; n.run.presses = []; const run = structuredClone(n.run); n.run.log = log; n.run.presses = presses; return run; };
const worth = run => 30 * Math.log2(1 + Math.min(run.count, 1500)) * (run.cr ? 0.75 : 1) + (run.cr ? 0 : 60) + 40 * (SAVE.most - run.saves) - 10 * run.mends + (run.rg >= RG.need ? 90 : 10 * run.rg), whole = (n, k) => { const L = []; for (; n; n = n.from) L.unshift(n[k]); return L.flat(); };
/** he presses RAMPAGE as a crowd of 60 comes into reach; every third try keeps it for later */
const thumb = createPress('crowd', 0);
/** … or not before a squad is there that he can't beat (P4J) */
const big = run => canPress(run) && run.things.some(T => T.k === ROGUES && T.st < 9 && T.n > run.count * 0.6 && T.y - run.y < 16000);
/** half of the tries weave through gray steel: to the free half of the next row, as near to the middle as it goes */
const weave = run => { let T = null; for (const q of run.things) if (q.k === STEEL && q.st < 9 && q.y - run.y > -1300 && (!T || q.y < T.y)) T = q; return T && T.y - run.y < 9000 ? (T.x > 0 ? -1 : 1) * (run.count > 60 ? 1000 : 700) : autopilot(run); };
let beam = [{ run: createRun({ seed }), log: [], presses: [], from: null }];
while (beam[0].run.t < GOAL) {
  const next = [];
  for (const n of beam) for (let q = 0; q < TRY; q++) {
    const run = copy(n), a = rnd(SEG), len = q ? 20 + rnd(120) : 0, off = rnd(5600) - 2800; run.log = []; run.presses = [];
    for (let i = 0; i < SEG && !isOver(run); i++) { steer(run, i >= a && i < a + len ? off : q % 2 ? weave(run) : autopilot(run)); if (q % 3 !== 2 && (q % 3 ? thumb(run) : big(run))) press(run); step(run); }
    if (!isOver(run)) next.push({ run, log: run.log, presses: run.presses, from: n, v: worth(run) });
  }
  if (!next.length) throw new Error(`nobody lives at ${(beam[0].run.t / 3600).toFixed(2)} min: another seed`);
  beam = next.sort((p, q) => q.v - p.v).slice(0, WIDE);
}
const run = beam[0].run; run.log = whole(beam[0], 'log').map(e => [...e]); run.presses = whole(beam[0], 'presses'); while (!isOver(run)) { steer(run, 0); step(run); }
const R = resultOf(run), l = packLog(run.log, run.presses), again = replay({ seed, log: run.log, presses: run.presses, until: R.ticks }); if (hashOf(again) !== hashOf(run)) throw new Error('the replay is another run');
writeFileSync(new URL('../tests/fixtures/botblitz-twelve.json', import.meta.url), `${JSON.stringify({ about: 'BOT BLITZ: a real run of more than 12 minutes (node scripts/botblitz-twelve.mjs — re-recorded when the rules change on purpose)', rules: RULES, seed, t: R.ticks, score: R.score, w: sealOf(l, R), l })}\n`);
console.log(seed, R, `${run.log.length} changes, ${run.presses.length} presses`);
