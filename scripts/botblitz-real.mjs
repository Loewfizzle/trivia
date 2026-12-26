// BOT BLITZ — THE REAL RUNS beside the test players (P4D — docs/botblitz.md "THE KEPT RUNS"): reads the file of /admin's SAVE TEST RUNS, replays the runs of its own RULES version and compares them with what the server
// stored, takes the others from the stored result, and prints one table: Ben, every friend (his runs 1 to 3 apart: he is still learning), and the hunt's two test players on the friends' own courses.
//   node scripts/botblitz-real.mjs <the .json file> [--bots 1] (times each test player plays each course) [--names] (the friends' names instead of A, B, C, D: never into a public doc)
// The file has names in it: it is never committed.
import { readFileSync } from 'node:fs';
import { createWatch } from '../api/_lib/bbrun-pure.js';
import { createRun, step, steer, press, isOver, resultOf } from '../js/games/botblitz/engine.js';
import { RULES, CEILING } from '../js/games/botblitz/tuning.js';
import { unpackLog, unpackPresses } from '../js/games/botblitz/runlog.js';
import { createHuman, createPress, BEN } from '../js/games/botblitz/bot.js';

const LEARN = 3, clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`, q = (L, p) => { const S = [...L].sort((a, b) => a - b); return S.length ? S[Math.min(S.length - 1, Math.floor(S.length * p))] : 0; }, sum = L => L.reduce((a, b) => a + b, 0), pc = (a, b) => `${Math.round(100 * a / Math.max(1, b))} %`;
const most = (L, k = 4) => { const o = {}; for (const x of L) o[x] = (o[x] || 0) + 1; return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([w, n]) => `${w} ${pc(n, L.length)}`).join(' · '); };

/** one kept run played again by the engine here → its row, or why not */
export function again(r) {
  const log = unpackLog(r.l), taps = unpackPresses(r.l); if (!log || !taps) return { why: 'no log' };
  const run = createRun({ seed: r.sd }), W = createWatch(r.sd), ev = []; let i = 0, j = 0; while (run.t < CEILING && !isOver(run)) { while (i < log.length && log[i][0] <= run.t) steer(run, log[i++][1]); ev.length = 0; if (taps[j] === run.t) { j++; press(run, ev); } step(run, ev); W.step(run, ev); }
  const R = resultOf(run); return { sc: R.score, t: R.ticks, pk: R.peak, ...W.done(run) };
}
/** (the database hands an object's keys back in its own order) */
const flat = v => JSON.stringify(v ?? null, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort((a, b) => (a[0] < b[0] ? -1 : 1))) : x));
/** what differs between the stored row and the replay */
export const differs = (r, a) => ['sc', 't', 'pk', 'army', 'gates', 'right', 'rams', 'press', 'saves', 'cracks', 'order', 'end', 'red', 'loss', 'boss'].filter(k => flat(r[k]) !== flat(a[k]) && !(Array.isArray(a[k]) && !a[k].length && r[k] == null));
/** a test player on this course */
export function bot(seed, opt, who) { const run = createRun({ seed }), h = createHuman({ who, ...opt }), thumb = createPress('crowd'), W = createWatch(seed), ev = []; while (!isOver(run) && run.t < 54000) { steer(run, h(run)); ev.length = 0; if (thumb(run)) press(run, ev); step(run, ev); W.step(run, ev); } const R = resultOf(run); return { sc: R.score, t: R.ticks, pk: R.peak, ...W.done(run) }; }

export function table(name, L, left = 0) {
  const T = L.map(r => r.t / 60), out = [], add = s => out.push(`${(out.length ? '' : name).padEnd(20)} ${s}`); if (!L.length) { add(`no finished run${left ? ` · ${left} left early` : ''}`); return out; }
  add(`${L.length} runs${left ? ` + ${left} left early` : ''} · median ${clock(q(T, 0.5))} · middle half ${clock(q(T, 0.25))} – ${clock(q(T, 0.75))} · the longest ${clock(Math.max(...T))} · dead before 1:00 ${pc(T.filter(t => t < 60).length, L.length)} · score ${q(L.map(r => r.sc), 0.5)}, the best ${Math.max(...L.map(r => r.sc))}`);
  add(`ended by ${most(L.map(r => r.end.what), 6)}`);
  add(`army at 1:00 / 2:00 / 3:00 / 4:00 ${[0, 1, 2, 3].map(j => { const M = L.filter(r => (r.army || []).length > j); return M.length ? q(M.map(r => r.army[j]), 0.5) : '–'; }).join(' / ')} · the biggest ${q(L.map(r => r.pk), 0.5)} · gates right ${pc(sum(L.map(r => r.right)), sum(L.map(r => r.gates)))} of ${sum(L.map(r => r.gates))}`);
  { const K = L.flatMap(r => r.press || []); if (K.length) add(`RAMPAGE: ${K.length} pressed, the first at ${clock(q(L.filter(r => r.press).map(r => r.press[0][0]), 0.5))} · each shot down ${(sum(K.map(k => k[1])) / K.length).toFixed(1)} green, ${(sum(K.map(k => k[2])) / K.length).toFixed(1)} pink, ${(sum(K.map(k => k[3])) / K.length).toFixed(1)} others · nothing at all ${pc(K.filter(k => !(k[1] + k[2] + k[3] + k[4])).length, K.length)} · on THE BOSS ${K.filter(k => k[4]).length}`); }
  add(`rampages ${(sum(L.map(r => r.rams)) / L.length).toFixed(1)} a run · saves ${(sum(L.map(r => r.saves)) / L.length).toFixed(1)} · cracks ${(sum(L.map(r => r.cracks)) / L.length).toFixed(1)} · red ${pc(sum(L.map(r => r.red[0])), sum(T))} of the time, ${q(L.map(r => r.red[1]), 0.5)} s before the end`);
  const Z = L.filter(r => r.loss), B = L.filter(r => r.boss); if (Z.length) add(`the biggest loss: ${q(Z.map(r => 100 * (r.loss.from - r.loss.to) / Math.max(1, r.loss.from)), 0.5).toFixed(0)} % of the army within 15 s, at ${clock(q(Z.map(r => r.loss.at), 0.5))} · mostly ${most(Z.map(r => (r.loss.by[0] || ['?'])[0]))}`);
  add(`THE BOSS: ${B.length} met him${B.length ? ` with ${q(B.map(r => r.boss.n), 0.5)} bots · beaten ${B.filter(r => r.boss.st === 'beaten').length} · got away ${B.filter(r => r.boss.st === 'away').length}` : ''} · the first big thing: ${most(L.map(r => (r.order && r.order[0] ? r.order[0][0] : 'none')))}`);
  return out;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const A = process.argv.slice(2), file = A.find((a, i) => !a.startsWith('--') && A[i - 1] !== '--bots'); if (!file) { console.log('node scripts/botblitz-real.mjs <the .json file of /admin’s SAVE TEST RUNS> [--bots 1] [--names]'); process.exit(1); }
  const J = JSON.parse(readFileSync(file, 'utf8')), times = Number((A.includes('--bots') && A[A.indexOf('--bots') + 1]) || 1), names = A.includes('--names'), rows = J.rows || [], other = {}, bad = []; let same = 0, now = 0;
  const done = rows.filter(r => r.t > 0 && r.end); for (const r of done) { if (r.rs !== RULES || !r.l) { other[r.rs] = (other[r.rs] || 0) + 1; continue; } now++; const a = again(r), d = a.why ? [a.why] : differs(r, a); if (d.length) bad.push(`${r.who} run ${r.n}: ${d.join(', ')}`); else same++; }
  console.log(`${rows.length} rows saved ${new Date(J.at).toISOString().slice(0, 10)} · ${done.length} finished · ${rows.filter(r => r.st === 'left').length} left early · ${rows.filter(r => r.st === 'refused').length} refused · ${rows.filter(r => r.st === 'held').length} held\nplayed again (rules ${RULES}): ${same} of ${now} the same as stored${bad.length ? `\n  NOT THE SAME: ${bad.join('\n  ')}` : ''}${Object.keys(other).length ? ` · from the stored result alone: ${Object.entries(other).map(([k, n]) => `${n} of rules ${k}`).join(', ')}` : ''}\n`);
  const ids = [...new Set(rows.map(r => r.who))].sort((a, b) => (a === 'BEN' ? -1 : b === 'BEN' ? 1 : a < b ? -1 : 1)), of = f => [done.filter(f), rows.filter(r => r.st === 'left' && f(r)).length], print = (n, [L, k]) => console.log(`${table(n, L, k).join('\n')}\n`);
  for (const id of ids) { const nm = names ? `${id} ${(rows.find(r => r.who === id) || {}).nm}` : id; if (id === 'BEN') { print(nm, of(r => r.who === id)); continue; } print(`${nm}, runs 1–${LEARN}`, of(r => r.who === id && r.n <= LEARN)); print(`${nm}, from run ${LEARN + 1}`, of(r => r.who === id && r.n > LEARN)); }
  const F = of(r => r.who !== 'BEN' && r.n > LEARN); if (ids.length > 2) print('ALL FRIENDS, from 4', F);
  // (the test players: the friends' own courses; none yet = Ben's)
  const seeds = [...new Set((done.some(r => r.who !== 'BEN') ? done.filter(r => r.who !== 'BEN') : done).map(r => r.sd))]; for (const [n, o] of [['TEST PLAYER "BEN"', BEN], ['TEST PLAYER "HUMAN"', {}]]) print(n, [seeds.flatMap(s => Array.from({ length: times }, (_, i) => bot(s, o, i ? `t${i}` : ''))), 0]);
}
