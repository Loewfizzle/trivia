// BORDERLINE — THE END SCREEN, ITS PICKS, SHARE + THE DAY IT IS BACK (DAILY B; docs/borderline.md "THE END SCREEN"): PURE. The real judge, a clock by hand, fixed days only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dealDay, capitalOrder } from '../api/_lib/borderline-deck.js';
import { act, newRun, viewOf, endOf, shareOf, STEPS, FIND_AT } from '../api/_lib/borderline-run.js';
import { farRun, land } from '../js/games/borderline/steps.js';
import { EACH, createRun, start, step, answer, choose, tapState, lockIn } from '../js/games/borderline/stop.js';
import { deal } from '../js/games/borderline/questions.js';
import { endOfRun, linesOf, boxAt, faceOf, turnTo, globePose, radiusOf, sizeOn, nameBeside, homeOf, WIDE } from '../js/games/borderline/end-view.js';
import { dirOf, eyeOf, spot } from '../js/games/borderline/camera.js';
import { clockLine, rowLine, scoreLine } from '../js/games/borderline/meta.js';
import { blInputs, bigOf, statOf, shareLine, fiveLine } from '../js/games/borderline/daily-share.js';
import { ORDER, lookOfDay } from '../js/games/borderline/look.js';
import { ALT_PAIRS, BORDERLINE_SWITCH, altPlays, dayAfter, switchedOn, altPairOf } from '../js/core/alt-pairs.js';
import { backDay, backWord, noTriesLine, playsToday, turnsOn, weekdayOf } from '../js/daily/back-day.js';
import { pairRules, PAIR_RULE_BL } from '../js/daily/week-text.js';
import { weekRule } from '../js/core/weekly.js';
import { TICKET_ART, TICKET_INK, TICKET_PATHS, EARTH } from '../js/daily/ticket-art.js';
import { DAILIES } from '../js/config.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), DAY = 'd20261228', set = dealDay(null, DAY, 'secret'.repeat(8)).set, T0 = 1_800_000_000_000, D = Math.PI / 180;
const rightOf = k => (k < FIND_AT ? set.w[k >> 1].asks[k & 1] : set.s[capitalOrder(set.s)[k - FIND_AT - 1]].ask).right;
/** a whole judged run: `say(k)` = what is answered at step k → the record */
function judged(say, ms = 2000) {
  let rec = newRun(T0), now = T0 + 6000; const mv = (a, b) => { const r = act(a, b, { record: rec, startedAt: T0, now, set }); if (r.record) rec = JSON.parse(JSON.stringify(r.record)); return r.resp; };
  for (let k = 0; k < STEPS; k++) { now += 9000; mv('open', { k }); now += ms; mv('answer', { k, ...say(k) }); } return rec;
}
const good = k => (k === FIND_AT ? { put: set.s.map(s => s.key) } : { i: rightOf(k) }), wrong = k => (rightOf(k) + 1) % 4;
const back = rec => { const r = farRun(0); land(r, { ...viewOf(rec, set), now: T0 }, 0); return endOfRun(r); };

test('THE END IS ONE THING: what a run taken up again says of itself = what the server hands a finished ticket, field by field', () => {
  const other = ['TX', 'CA', 'FL', 'WA', 'ME'].find(k => !set.s.some(s => s.key === k)), says = [good, k => (k === FIND_AT ? { put: [set.s[0].key, other, null, set.s[3].key, set.s[4].key] } : k % 3 ? good(k) : { i: wrong(k) }), k => (k === FIND_AT ? { put: [null, null, null, null, null] } : { i: k % 2 ? -1 : wrong(k) })];
  for (const say of says) {
    const rec = judged(say), A = endOf(rec, set), B = back(rec); const { v, ...rest } = A; assert.equal(v, 1); assert.deepEqual(B, rest); assert.equal(B.rows.flat().filter(Boolean).length, B.right); assert.equal(B.of, 20); assert.deepEqual(B.rows.map(r => r.length), [5, 5, 5, 5]);
  }
  assert.equal(back(judged(good)).right, 20); assert.equal(back(judged(says[2])).right, 0);
});
test('THE PICKS ARE KEPT IN THE RUN, right and wrong, for every question (a run that is over after 4 am still has them)', () => {
  const rec = judged(k => (k === FIND_AT ? good(k) : { i: wrong(k) })), r = farRun(0); land(r, { ...viewOf(rec, set), now: T0 }, 0);
  for (let k = 0; k < FIND_AT; k++) assert.equal(r.picks[k >> 1][k & 1], wrong(k), `step ${k}`); assert.ok(r.spicks.every(p => p >= 0)); for (const q of endOfRun(r).list) assert.ok(q.said[0] && q.said[1] && q.said[0] !== q.name && q.said[1] !== q.capital);
  // the lab's own run (nobody judges it elsewhere): the same, through stop.js
  const L = createRun(deal('a', {}), 0); let t = 0; start(L, 0); for (let n = 0; n < 40000 && L.phase !== 'end'; n++) { t += 50; step(L, t, () => true, () => true); if (L.phase === 'q') answer(L, 0, t); if (L.phase === 'find') { L.states.forEach((s, i) => { choose(L, i, t); tapState(L, s.key, t); }); lockIn(L, t); } }
  assert.equal(L.phase, 'end'); assert.deepEqual(L.picks, Array.from({ length: 5 }, () => [0, 0])); assert.deepEqual([...L.spicks], [0, 0, 0, 0, 0]); const E = endOfRun(L); assert.deepEqual(E.rows[2], [true, true, true, true, true]); assert.equal(E.right, E.rows.flat().filter(Boolean).length);
});
test('THE TWO LINES: the answer, then what was done — a wrong pick by its name, a wrong state by its name (never its key), no time, left empty', () => {
  const E = { right: 3, of: 20, rows: [[true, false, false], [false, true, false], [true, false, false], [false, false, true]], list: [{ name: 'Mali', capital: 'Bamako', said: ['Mali', 'Niamey'] }, { name: 'Chad', capital: 'N’Djamena', said: ['Niger', 'N’Djamena'] }, { name: 'Laos', capital: 'Vientiane', said: [null, null] }], states: [{ key: 'KS', name: 'Kansas', capital: 'Topeka', put: 'KS', said: null }, { key: 'IA', name: 'Iowa', capital: 'Des Moines', put: 'MO', said: 'Boise' }, { key: 'OH', name: 'Ohio', capital: 'Columbus', put: null, said: 'Columbus' }] };
  assert.deepEqual(linesOf(E, 0, 0), ['MALI. Capital: BAMAKO.', 'You got it.']); assert.deepEqual(linesOf(E, 1, 0), ['MALI. Capital: BAMAKO.', 'You picked NIAMEY.']); assert.deepEqual(linesOf(E, 0, 1), ['CHAD. Capital: N’DJAMENA.', 'You picked NIGER.']); assert.deepEqual(linesOf(E, 0, 2)[1], 'You ran out of time.');
  assert.deepEqual(linesOf(E, 2, 1), ['IOWA. Capital: DES MOINES.', 'You tapped MISSOURI.']); assert.equal(linesOf(E, 2, 2)[1], 'You left it empty.'); assert.equal(linesOf(E, 3, 0)[1], 'You ran out of time.'); assert.equal(linesOf(E, 3, 1)[1], 'You picked BOISE.'); assert.equal(linesOf(E, 3, 2)[1], 'You got it.');
});
test('A FINGER ON THE SMALL BOXES: the nearest one counts, no dead ground between them, 10 pt outside them all none', () => {
  const R = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) R.push({ x: 200 + i * 34, y: 400 + r * 37, w: 28, h: 28 });
  for (let x = 191; x <= 200 + 4 * 34 + 28 + 9; x++) for (let y = 392; y <= 400 + 3 * 37 + 28 + 8; y += 3) assert.ok(boxAt(R, x, y) >= 0 || Math.hypot(Math.max(200 - x, x - 364, 0), Math.max(400 - y, y - 539, 0)) > 10, `${x}, ${y}`);
  R.forEach((q, k) => assert.equal(boxAt(R, q.x + 14, q.y + 14), k)); assert.equal(boxAt(R, 188, 414), -1); assert.equal(boxAt(R, 214, 389), -1); assert.equal(boxAt(R, 192, 414), 0); assert.equal(boxAt([], 1, 1), -1);
});
test('THE GLOBE: 0.655 of the width, its lower edge where the page says; it begins where most of the right ones are seen; a tapped country comes to the middle of its room', () => {
  for (const [w, h, edge] of [[402, 700, 383], [390, 844, 470], [375, 667, 350], [430, 932, 560]]) {
    const view = { w, h }, P = globePose(view, edge, 0.3, 0.4), f = h / 2 / Math.tan(P.fov / 2), R = f * Math.tan(Math.asin(1 / (P.dist + 1))); assert.ok(Math.abs(R - w * WIDE) < 1 && Math.abs(P.sy * h - (edge - R)) < 1, `${w}: ${R}`); assert.equal(radiusOf(w, edge), w * WIDE);
    for (const [lon, lat] of [[-4, 17], [172, -41], [18, 65], [-68, -17], [103, 18]]) { const v = dirOf(lon * D, lat * D), y = (edge - 90) / 2, p = turnTo(view, edge, v, y), q = spot(v, eyeOf(p), p, w, h); assert.ok(Math.abs(q[0] - w / 2) < 1 && Math.abs(q[1] - y) < 1.5, `${lon}, ${lat} at ${q}`); }
    const africa = [[-4, 17], [18, 15], [30, 27], [38, 9], [24, -29]].map(([o, a]) => dirOf(o * D, a * D)), at = faceOf(africa, null, view, edge, edge - 50), p = globePose(view, edge, ...at), n = africa.filter(v => { const e = eyeOf(p), q = v[0] * e.C[0] + v[1] * e.C[1] + v[2] * e.C[2] > 1.02 && spot(v, e, p, w, h); return q && q[0] > 0 && q[0] < w && q[1] < edge - 50; }).length; assert.ok(n >= 4, `${w} x ${h}: ${n} of five on the page`);
  }
  const v = dirOf(20 * D, 10 * D), a = faceOf([], v, { w: 402, h: 700 }, 383, 333), b = faceOf([v], null, { w: 402, h: 700 }, 383, 333); assert.deepEqual(a, b, 'none right: the first country');
  const s = sizeOn([[19, 9], [21, 11]].map(q => dirOf(q[0] * D, q[1] * D)), globePose({ w: 402, h: 700 }, 383, 20 * D, 10 * D), { w: 402, h: 700 }); assert.ok(s.w > 6 && s.w < 24, `two degrees: ${s.w}`); assert.equal(nameBeside({ x: 201, y: 150, w: 20, h: 20 }, 80, 28, { w: 402 }, 330)[2], false); assert.equal(nameBeside({ x: 201, y: 150, w: 380, h: 300 }, 80, 28, { w: 402 }, 330)[2], true);
});
test('A COUNTRY\'S HOME is its main land: what lies far off is left out', () => {
  const grid = new Uint8Array(360 * 180); for (let y = 40; y < 48; y++) for (let x = 180; x < 190; x++) grid[y * 360 + x] = 7; for (let y = 80; y < 86; y++) for (let x = 120; x < 126; x++) grid[y * 360 + x] = 7;
  const pts = [[0.5, 49.5], [9.5, 49.5], [0.5, 42.5], [9.5, 42.5], [-59.5, 9.5], [-54.5, 5.5]], P = [], I = []; for (const [o, a] of pts) { P.push(...dirOf(o * D, a * D).map(n => n * 32767), 0); I.push(7, 0, 0, 0); } const H = homeOf(grid, P, I, 7, 5, 46); assert.equal(H.points.length, 4, 'the land over the sea is not its home'); const c = dirOf(5 * D, 46 * D); assert.ok(H.at[0] * c[0] + H.at[1] * c[1] + H.at[2] * c[2] > 0.999);
});
test('THE TIME, rounded once: never 0:60, never 1:60.0', () => {
  assert.equal(clockLine(59950), '1:00'); assert.equal(clockLine(59950, true), '1:00.0'); assert.equal(clockLine(119960), '2:00'); assert.equal(clockLine(119960, true), '2:00.0'); assert.equal(clockLine(59940, true), '0:59.9'); assert.equal(clockLine(81200, true), '1:21.2'); assert.equal(clockLine(81200), '1:21'); assert.equal(clockLine(0, true), '0:00.0');
  for (let ms = 0; ms < 200000; ms += 7) { assert.match(clockLine(ms), /^\d:[0-5]\d$/); assert.match(clockLine(ms, true), /^\d:[0-5]\d\.\d$/); }
  assert.equal(rowLine(14, 81200), '14 OF 20 · 1:21.2'); assert.equal(rowLine(14, null), scoreLine(14));
});
test('SHARE GIVES NOTHING AWAY: whatever comes in, the card reads the count, the time, the boxes and the day; no key, no name, no capital, no place', () => {
  const E = endOf(judged(k => (k % 4 ? good(k) : k === FIND_AT ? good(k) : { i: wrong(k) })), set), I = blInputs({ ...E, day: DAY, look: 'x', at: [1, 2] }); assert.deepEqual(Object.keys(I).sort(), ['day', 'ms', 'right', 'rows']); assert.equal(I.right, E.right); assert.ok(I.rows.length === 4 && I.rows.every(r => r.length === 5 && r.every(b => typeof b === 'boolean')));
  const server = shareOf(judged(good), set); assert.deepEqual(Object.keys(server).sort(), ['ms', 'of', 'right', 'rows']); const all = JSON.stringify([server, I]).toLowerCase(); for (const s of [...set.w, ...set.s]) for (const w of [s.name, s.capital, `"${s.key}"`]) assert.ok(!all.includes(w.toLowerCase()), w);
  assert.deepEqual(blInputs({ right: 'x', rows: [['Mali', 1, true]], ms: 'q', day: 'soon' }), { right: 0, ms: null, day: null, rows: [[false, false, true, false, false], ...Array.from({ length: 3 }, () => [false, false, false, false, false])] }); assert.equal(blInputs(null).right, 0);
  assert.equal(bigOf(I), `${I.right} OF 20`); assert.equal(statOf(blInputs({ right: 16, ms: 81200 })), 'ANSWERED IN 1:21'); assert.equal(shareLine({ right: 16 }), 'BORDERLINE · 16 OF 20 · neonspeakeasy.com'); assert.deepEqual(fiveLine({ inputs: { right: 16, ms: 81200 } }), { big: '16 OF 20', stat: 'ANSWERED IN 1:21' });
  const s = read('js/games/borderline/daily-share.js').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ''); assert.doesNotMatch(s, /\.key\b|\.capital\b|\.list\b|\.states\b|\.said\b/); assert.match(read('js/daily/share-today.js'), /borderline: \{ load:/);
});
test('THE DAY EACH DAILY IS REALLY BACK: every pair, over two weeks, from the run\'s own day; a daily outside a running pair: the next day', () => {
  const days = [DAY]; while (days.length < 14) days.push(dayAfter(days[days.length - 1]));
  for (const p of ALT_PAIRS) for (const id of p.games) for (const d of days) { const b = backDay(id, d); assert.ok(b > d, `${id} ${d}`); assert.equal(altPlays(id, b), true, `${id} plays on ${b}`); for (let x = dayAfter(d); x < b; x = dayAfter(x)) assert.equal(altPlays(id, x), false, `${id}: ${x} was sooner`); if (altPlays(id, d)) assert.equal(b, dayAfter(dayAfter(d))); }
  for (const id of ['password', 'freefall']) for (const d of days) { assert.equal(backDay(id, d), dayAfter(d)); assert.equal(turnsOn(id, d), false); }
  assert.equal(backWord('borderline', 'd20261228'), 'Wednesday'); assert.equal(backWord('borderline', 'd20261230'), 'Friday', 'from the day the run began, also after 4 am'); assert.equal(backWord('coastclear', 'd20261224'), 'Saturday'); assert.equal(backWord('jaywalk', 'd20261227'), 'Tuesday', 'the last day before the pair turns'); assert.equal(backWord('jaywalk', 'd20261226'), 'Sunday');
  assert.equal(noTriesLine('jaywalk', 'd20261227'), 'NO TRIES LEFT TODAY — BACK TUESDAY'); assert.equal(noTriesLine('jaywalk', 'd20261226'), 'NO TRIES LEFT TODAY — THEY COME BACK AT 4 AM'); assert.equal(noTriesLine('sideways', 'd20261229'), 'NO TRIES LEFT TODAY — BACK THURSDAY'); assert.equal(playsToday('coastclear', 'd20261227'), false); assert.equal(playsToday('password', DAY), true); assert.equal(weekdayOf('d20270101'), 'Friday');
  assert.match(read('js/games/coastclear/view.js'), /tickBack\(el, \{ id: 'coastclear'/); for (const g of ['jaywalk', 'sideways']) { const s = read(`js/games/${g}/daily-run.js`); assert.match(s, /noTriesLine\(GAME_ID/); assert.doesNotMatch(s, /THEY COME BACK AT 4 AM/); }
});
test('THE GO-LIVE: one day for the row, the pair, the notice and the looks; the week of Dec 28 counts the best 3, ranked from 2; the week\'s help names the pair', () => {
  const row = DAILIES.find(d => d.id === 'borderline'), jw = DAILIES.find(d => d.id === 'jaywalk'); assert.equal(row.liveFrom, BORDERLINE_SWITCH); assert.equal(row.liveFrom, 'd20261228'); assert.equal(DAILIES.indexOf(row), DAILIES.indexOf(jw) + 1); assert.equal(row.order, jw.order); assert.equal(row.ownMusic, undefined, 'the console\'s own mood music');
  assert.equal(lookOfDay(BORDERLINE_SWITCH).id, ORDER[0].id || ORDER[0]); assert.equal(switchedOn(altPairOf('jaywalk'), 'd20261227'), false); assert.equal(altPlays('borderline', 'd20261228'), true); assert.equal(altPlays('jaywalk', 'd20261229'), true); assert.equal(altPlays('borderline', 'd20261230'), true);
  for (const id of ['borderline', 'jaywalk']) { assert.deepEqual({ ...weekRule(id, 'w20261228') }, { best: 3, rank: 2 }); } assert.notDeepEqual({ ...weekRule('jaywalk', 'w20261221') }, { best: 3, rank: 2 }, 'the week before: as it was');
  assert.deepEqual(pairRules({ pairs: [['borderline', 'jaywalk']] }), [PAIR_RULE_BL]); assert.match(PAIR_RULE_BL, /^\*BORDERLINE\* and \*JAYWALK\* take turns/); assert.equal(pairRules({ pairs: ALT_PAIRS.map(p => [...p.games]) }).length, 4);
  assert.deepEqual(TICKET_INK.borderline, { night: '#ff4058', day: '#d01f35' }); for (const v of [EARTH.ring.night, EARTH.land.night]) assert.ok(TICKET_ART.borderline.includes(v), v); assert.ok(TICKET_PATHS.borderline); const css = read('css/daily.css'); for (const v of [EARTH.ring.day, EARTH.land.day]) assert.ok(css.includes(v), `${v}: the day's, in the css`); assert.doesNotMatch(TICKET_ART.borderline, /--tk|ff4058/);
  assert.equal(EACH.miss, 2000);
});

test('A MISSED COUNTRY IS AN OUTLINE, tapped or not (Ben, Dec 25): 3 pt outside its border, 2 where it is narrower than 14, the tapped one 5; every border line knows which side is outside, and two neighbours agree', async () => {
  const { parseBin, segments } = await import('../js/games/borderline/maps.js'), { sideOf, breadthOf, homeOf, EDGE, NARROW } = await import('../js/games/borderline/end-view.js'), { readFileSync } = await import('node:fs');
  assert.deepEqual([EDGE.wide, EDGE.thin, EDGE.told, NARROW], [3, 2, 5, 14]);
  const f = readFileSync(new URL('../assets/borderline/world.bin', import.meta.url)), b = parseBin(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)), L = segments(b.part('p', Int16Array), b.part('a', Uint16Array)), maps = JSON.parse(readFileSync(new URL('../assets/borderline/maps.json', import.meta.url), 'utf8'));
  const said = new Uint8Array(L.n); let two = 0, clash = 0; for (const [id] of Object.values(maps.countries)) { for (let i = 0; i < L.n; i++) L.I[i * 4 + 2] = 0; sideOf(L.P, L.I, id); for (let i = 0; i < L.n; i++) { const z = L.I[i * 4 + 2]; if (z && said[i]) { two++; if (z !== said[i]) clash++; } if (z) said[i] = z; } }
  assert.ok(said.every(Boolean), 'a border line without a side'); assert.ok(two > 5000 && clash / two < 0.01, `${clash} of ${two} shared points where two neighbours do not agree`);
  // (a square turned by 30°: its least breadth is its side, not its box)
  const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const c = Math.cos(0.5236), s = Math.sin(0.5236), X = (x * c - y * s) * 0.01, Y = (x * s + y * c) * 0.01; return [X, Y, Math.sqrt(1 - X * X - Y * Y)]; }); assert.ok(Math.abs(breadthOf(sq, [0, 0, 1]) - 0.02) < 1e-4);
  const grid = new Uint8Array(360 * 180); maps.grid.forEach((row, y) => { let x = 0; for (let i = 0; i < row.length; i += 2) { grid.fill(row[i + 1], y * 360 + x, y * 360 + x + row[i]); x += row[i]; } });
  const wide = name => { const [id, , lat, lon] = Object.values(maps.countries).find(q => q[1] === name), H = homeOf(grid, L.P, L.I, id, lon, lat); return breadthOf(H.points, H.at) * 0.655 * 402; }; for (const n of ['France', 'Colombia', 'Mongolia']) assert.ok(wide(n) > NARROW, `${n} ${wide(n)}`); for (const n of ['Costa Rica', 'Malawi']) assert.ok(wide(n) < NARROW, `${n} ${wide(n)}`);
});
