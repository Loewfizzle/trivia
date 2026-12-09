// SIDEWAYS — THE BOT ROOM (P4B — FREEFALL F4B's matchsim.js: the test page's `?mode=match&rivals=N`, the speed test with 7 ghosts, the unit
// tests' 8-player sims + the match E2E's referee; NEVER in the cartridge: nothing here writes or counts). Each bot's whole run on the match's
// ONE seed (bot.js — the sims' players, each with its own dice) is turned into what its PHONE would have sent: its input events in chunks
// (proof.js#finalCount · packRange — the cartridge's own writer's rule), each with the tick it ARRIVES at (the flush + the line), then its
// end. `reveal(tick)` hands the stage the proof nodes as the room would hold them at that tick — the ghosts are fed exactly as in a match. PURE.
import { createRun, resetRun, tick, resultOf, logOf, ST_RUN } from './engine.js';
import { createBot } from './bot.js';
import { finalCount, packRange, RULES } from './proof.js';
import { MATCH_CAP_TICKS, RULE_SETS } from './tuning.js';
import { causeOf } from './logic.js';

/** a bot's phone sends its new events every this many ticks (250 ms) · they arrive this many ticks later (the line: 200 ms) */
export const SIM_FLUSH_TICKS = 15, SIM_LAG_TICKS = 12;
export const SIM_NAMES = Object.freeze(['MIA', 'LIAM', 'CHARLIE', 'ZOE', 'NOAH', 'AVA', 'KAI', 'RUBY']);
/** the bots' hands, seat by seat (a room of mixed players) */
export const SIM_SKILLS = Object.freeze(['great', 'decent', 'first', 'decent', 'great', 'first', 'novice', 'decent']);

/** ONE bot's run on `seed` as its phone sends it → { uid, name, skill, chunks: [{ at, s }], end: { at, e }, result, log } */
export function botRun(seed, k, { skill = SIM_SKILLS[k % SIM_SKILLS.length], flush = SIM_FLUSH_TICKS, lag = SIM_LAG_TICKS, cap = MATCH_CAP_TICKS, rules = RULES } = {}) {
  const R = createRun(); resetRun(R, seed, RULE_SETS[rules]);
  const bot = createBot(skill, 7919 * (k + 1) + 13), chunks = [];
  let sent = 0;
  const send = T => { const n = finalCount(R, []); if (n > sent) { chunks.push({ at: T + lag, s: packRange(R, [], sent, n) }); sent = n; } };
  while (R.car.st === ST_RUN && R.car.t < cap) { tick(R, bot.held(R)); if (R.car.t % flush === 0) send(R.car.t); }
  send(R.car.t);
  const r = resultOf(R), capped = R.car.st === ST_RUN;
  return { uid: `bot${k}`, name: SIM_NAMES[k % SIM_NAMES.length], skill, chunks, end: { at: R.car.t + lag + 2, e: { c: r.corners, t: capped ? cap : r.outTick, w: capped ? 'cap' : causeOf(r.why) } }, result: { ...r, cause: capped ? 'cap' : causeOf(r.why), end: capped ? cap : r.outTick }, log: logOf(R) };
}
/**
 * a ROOM of `n` bots on `seed` → { players, nodes: { uid: node }, reveal(tick) → nodes (the SAME objects, grown in place: a chunk / an end is
 * there once its tick has come), runs }. `o.skills` = the bots' hands in order · `o.cap` (a check keeps the runs short)
 */
export function createSim(seed, n, o = {}) {
  const runs = [], nodes = {}, next = [];
  for (let k = 0; k < n; k++) { const B = botRun(seed, k, { ...o, skill: o.skills ? o.skills[k % o.skills.length] : undefined }); runs.push(B); nodes[B.uid] = { go: 1, c: {}, rs: o.rules || RULES }; next.push(0); }
  return {
    players: runs.map(B => ({ uid: B.uid, name: B.name })), nodes, runs,
    reveal(t) {
      for (let k = 0; k < runs.length; k++) {
        const B = runs[k], node = nodes[B.uid];
        while (next[k] < B.chunks.length && B.chunks[next[k]].at <= t) { node.c[next[k]] = B.chunks[next[k]]; next[k]++; }
        if (!node.e && next[k] >= B.chunks.length && B.end.at <= t) node.e = B.end.e;
      }
      return nodes;
    },
  };
}
