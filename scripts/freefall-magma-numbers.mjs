// FREEFALL — MAGMA B: THE BOT NUMBERS TABLE (for the dailies chat). Every bot plays the DAILY on `days` towers, three tries a tower (the
// day's three tries — one tower, the bot's own dice each try), on each rule set: one run (median / p90) and the day's BEST OF 3 (median /
// p90), with the overdrives + crumbles a run.
//   node scripts/freefall-magma-numbers.mjs [days = 1000] [sets = deep,magma,magma2]
import { createRun, resultOf } from '../js/games/freefall/engine.js';
import { makeBot, playBot, BOTS } from '../js/games/freefall/bot.js';

const days = Number(process.argv[2]) || 1000, sets = (process.argv[3] || 'deep,magma,magma2').split(',');
const PLAYERS = {
  great: BOTS.great,
  'human-paced': BOTS.human,
  sloppy: BOTS.sloppy,
  'great chasing OVERDRIVE (dare 1400, always ahead)': { ...BOTS.great, ahead: 1, dare: 1400 },
  'human-paced chasing OVERDRIVE (dare 900, ahead 0.6)': { ...BOTS.human, ahead: 0.6, dare: 900 },
};
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const out = {};
for (const [name, P] of Object.entries(PLAYERS)) {
  out[name] = {};
  for (const rs of sets) {
    const one = [], best = []; let ods = 0, cr = 0, n = 0;
    for (let d = 0; d < days; d++) {
      let b = 0;
      for (let t = 0; t < 3; t++) {
        const seed = `mbn-${d}`, run = createRun({ seed, mode: 'daily', rules: rs });
        playBot(run, makeBot(P, `${name}:${d}:${t}`));
        const r = resultOf(run);
        one.push(r.floor); if (r.floor > b) b = r.floor;
        ods += r.ods || 0; cr += r.crumbles || 0; n++;
      }
      best.push(b);
    }
    out[name][rs] = { one: [q(one, 0.5), q(one, 0.9)], best: [q(best, 0.5), q(best, 0.9)], ods: +(ods / n).toFixed(2), cr: +(cr / n).toFixed(2) };
  }
}
console.log(JSON.stringify({ days, tries: 3, out }, null, 1));
const f = ([m, p]) => `${m} / ${p}`;
console.log(`\n| bot | ${sets.map(s => `${s}: a run`).join(' | ')} | ${sets.map(s => `${s}: best of 3`).join(' | ')} | ${sets.filter(s => s !== 'deep').map(s => `${s}: overdrives · crumbles a run`).join(' | ')} |`);
console.log(`| --- |${sets.map(() => ' --- |').join('')}${sets.map(() => ' --- |').join('')}${sets.filter(s => s !== 'deep').map(() => ' --- |').join('')}`);
for (const [name, row] of Object.entries(out)) console.log(`| ${name} | ${sets.map(s => f(row[s].one)).join(' | ')} | ${sets.map(s => f(row[s].best)).join(' | ')} | ${sets.filter(s => s !== 'deep').map(s => `${row[s].ods} · ${row[s].cr}`).join(' | ')} |`);
