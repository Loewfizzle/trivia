// THE BOUNCER — THE SIM (B1 — docs/bouncer.md "THE SIM"): the bots of js/games/bouncer/bot.js play N seeded nights each.
//   node scripts/bouncer-sim.mjs [--seeds=200] [--skills=ace,sharp,decent,casual,rookie] [--houses=1] [--clock=1] [--family=head|hands|jacket|wrist]
//                                [--<a TUNE name>=<whole number> …] [--json]
// Prints THE CURVE's table (how long each bot lasts: p10 · p50 · p90 seconds, guests, score) and, with --houses=1, every HOUSE RULE's
// median against THE PLAIN NIGHT on the same seeds (a difference over ± 20 % is FLAGGED) + what PAIRS and SAME AS LAST cost.
// Run it after ANY change to tuning.js. No server, no browser: the engine alone.
import { createRun, resetRun, tick, isOver, resultOf, replay, logOf, tuneOf, TUNE, TICK_HZ, MODE_CLOCK, MODE_COUNT } from '../js/games/bouncer/engine.js';
import { createBot, resetBot, botInput, SKILL_IDS } from '../js/games/bouncer/bot.js';
import { FAMILIES, HOUSES, housesFor } from '../js/games/bouncer/night.js';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--([^=]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? '1'] : [a, '1']; }));
const SEEDS = Number(args.seeds || 200), skills = (args.skills || SKILL_IDS.join(',')).split(',');
const over = {}; for (const k of Object.keys(TUNE)) if (args[k] !== undefined) over[k] = Number(args[k]);
const T = tuneOf(over), mode = args.clock ? MODE_CLOCK : MODE_COUNT;
const family = args.family ? FAMILIES.findIndex(f => f.id === args.family) : -1;
const seedOf = n => (Math.imul(n + 1, 2654435761) ^ 0xb0c5) >>> 0;
const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p / 100))];
const R = createRun();

/** one bot, one house rule (−1 = each seed's own night), every seed → the sorted lists */
function play(skill, house, check = false) {
  const B = createBot(skill, 1), secs = [], guests = [], score = [], cause = { wrong: 0, slow: 0 };
  let n = 0, ceiling = 0, bad = 0;
  for (let s = 0; s < SEEDS; s++) {
    const seed = seedOf(s), conf = { T, mode, house, family };
    resetRun(R, seed, conf);
    if (house > 0 && R.N.clash) continue;   // a night the compatibility table never makes
    resetBot(B, seed ^ (skill.length * 7919));
    while (!isOver(R)) tick(R, botInput(B, R));
    const r = resultOf(R);
    secs.push(Math.round(r.endTick * 10 / TICK_HZ) / 10); guests.push(r.guests); score.push(r.score);
    cause.wrong += r.wrongs; cause.slow += r.slows; if (r.cause === 2) ceiling++;
    if (check && s < 20) { const v = replay(seed, logOf(R), conf); if (!v.ok || v.hash !== r.hash || v.score !== r.score) bad++; }
    n++;
  }
  for (const a of [secs, guests, score]) a.sort((x, y) => x - y);
  return { n, secs, guests, score, cause, ceiling, bad };
}
const three = a => `${pct(a, 10)} · **${pct(a, 50)}** · ${pct(a, 90)}`;

const out = { seeds: SEEDS, curve: {}, houses: {} };
console.log(`THE BOUNCER — THE SIM: ${SEEDS} seeds a bot${mode ? ' · THE MATCH CLOCK' : ''}${Object.keys(over).length ? ' · ' + JSON.stringify(over) : ''}\n`);
console.log('| who | lasts p10 · p50 · p90 (s) | guests p10 · p50 · p90 | score p10 · p50 · p90 | strikes: wrong · too slow |');
console.log('| --- | --- | --- | --- | --- |');
for (const k of skills) {
  const r = play(k, -1, true);
  out.curve[k] = { secs: [pct(r.secs, 10), pct(r.secs, 50), pct(r.secs, 90)], guests: [pct(r.guests, 10), pct(r.guests, 50), pct(r.guests, 90)], score: [pct(r.score, 10), pct(r.score, 50), pct(r.score, 90)], ceiling: r.ceiling, bad: r.bad };
  const all = r.cause.wrong + r.cause.slow;
  console.log(`| \`${k}\` | ${three(r.secs)} | ${three(r.guests)} | ${three(r.score)} | ${Math.round(r.cause.wrong * 100 / all)} % · ${Math.round(r.cause.slow * 100 / all)} %${r.ceiling ? ` · ${r.ceiling} reached 30:00` : ''}${r.bad ? ` · ✕ ${r.bad} REPLAY ≠ LIVE` : ''} |`);
}
if (args.houses) {
  const who = (args.hskills || 'sharp,decent,rookie').split(',');
  console.log(`\n| house rule | ${who.map(k => `\`${k}\` p50 s (vs plain)`).join(' | ')} | nights |`);
  console.log(`| --- | ${who.map(() => '---').join(' | ')} | --- |`);
  const plain = {};
  for (const k of who) plain[k] = pct(play(k, 0).secs, 50);
  console.log(`| THE PLAIN NIGHT | ${who.map(k => plain[k]).join(' | ')} | ${SEEDS} |`);
  for (let h = 1; h < HOUSES.length; h++) {
    const cells = []; let n = 0;
    for (const k of who) {
      const r = play(k, h), p50 = pct(r.secs, 50), d = Math.round((p50 - plain[k]) * 100 / plain[k]);
      n = r.n;
      (out.houses[HOUSES[h].id] ||= {})[k] = { p50, d };
      cells.push(`${p50} (${d > 0 ? '+' : ''}${d} %${d > 20 || d < -20 ? ' ⚑' : ''})`);
    }
    console.log(`| ${HOUSES[h].name} | ${cells.join(' | ')} | ${n} |`);
  }
  console.log(`\n(⚑ = over ± 20 % of the plain night. The compatibility table: ${FAMILIES.map((f, i) => `${f.id} → ${housesFor(i).map(h => HOUSES[h].id).join(' ')}`).join(' · ')})`);
}
if (args.json) console.log('\n' + JSON.stringify(out));
