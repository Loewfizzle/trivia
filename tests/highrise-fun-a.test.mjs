// HIGH RISE — FUN PASS A (Dec 17 — the owner: docs/games/plan.md "HIGH RISE — FUN PASS A"; docs/highrise.md "FUN PASS A"): THE COMEBACK + THE
// TWISTS (GOLD FLOORS · WIDE LOAD · NIGHT SHIFT) as NEW ROWS of the rule-set table — every older row replays to the tick (highrise-rules /
// -endless / -engine pin those) — + where they play (a TWIST MODE match, the daily's day line) + THE BOARDS (a twisted run never on TALLEST TOWER).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../api/_lib/catalog.js';
import { RULE_SETS, RULES_DEFAULT, TWISTS, TWIST_IDS, ruleSet, twistOf, runTicksMax } from '../js/games/highrise/rules.js';
import { createRun, stepTo, tap, isOver, resultOf, isGold, isThin } from '../js/games/highrise/engine.js';
import { judgeRun, replay } from '../js/games/highrise/replay.js';
import { gaussBot, playBot } from '../js/games/highrise/bot.js';
import { matchRow, matchCands, twistPick, isTwistMode, seedOf, matchStart, TWIST_DAY, dayTwist, dayNum } from '../js/games/highrise/logic.js';
import { matchRules, packFrom, CURRENT_ROWS } from '../js/games/highrise/proof.js';
import { dayRules, judgeHeld, CHUNKS_MAX, LEGS_MAX } from '../js/games/highrise/held.js';
import { highriseMatch, highriseSolo, serverRow } from '../api/_lib/highrise.js';
import { extractMatch, dailyRun, loneExtras, heldNode, HR_TWIST_BOARD } from '../js/core/match-report.js';
import { releaseStep } from '../js/core/progress.js';
import { simRow, oracle } from '../scripts/highrise-sim.mjs';
import { TICK_HZ } from '../js/games/highrise/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const mid = r => Math.round(r.s0 + r.S / 2);
/** one drop `dt` ticks off dead-on (0 = a perfect) → the drop's events */
function drop(run, dt) { stepTo(run, run.s0); const ev = []; assert.equal(run.st, 'slide'); assert.ok(tap(run, mid(run) + dt, ev)); return ev; }
const grows = ev => ev.filter(e => e.e === 'grow');
const side = run => Math.min(run.x1 - run.x0, run.z1 - run.z0);

test('THE ROWS: comeback = endless\'s numbers to the unit + the thin line (3,300 — a third of the start) + 3 perfects · the twists = comeback\'s + their one field each · every row its ceiling 1,500 · every older row untouched', () => {
  const E = RULE_SETS.endless, CB = RULE_SETS.comeback, strip = (R, ...k) => { const o = JSON.parse(JSON.stringify(R)); for (const x of ['id', 'cbLine', 'cbStreak', 'twist', 'gold', ...k]) delete o[x]; return o; };
  assert.equal(RULES_DEFAULT, 'comeback');
  assert.deepEqual(strip(CB), strip(E), 'THE COMEBACK changes nothing else');
  assert.deepEqual([CB.cbLine, CB.cbStreak, CB.growStreak, CB.twist, CB.gold], [3300, 3, 6, null, 0]);
  assert.deepEqual(strip(RULE_SETS['tw-gold']), strip(CB)); assert.equal(RULE_SETS['tw-gold'].gold, 10);
  assert.deepEqual(strip(RULE_SETS['tw-night']), strip(CB), 'NIGHT SHIFT is a LOOK: comeback\'s numbers to the unit (its own row so the run records it)');
  const W = RULE_SETS['tw-wide'];
  assert.deepEqual([W.start, W.cbLine, W.perfect, W.thin, W.grow, W.travel, JSON.stringify(W.sweep)], [14000, 4620, 500, 500, 400, 15000, '[[1,120],[120,76]]'], 'WIDE LOAD: 1.4 × the slab, the slide ≈ 14 % faster (the sims)');
  assert.deepEqual(strip(W, 'start', 'sweep', 'sweepMax', 'sweepMin', 'floorTicksMax'), strip(CB, 'start', 'sweep', 'sweepMax', 'sweepMin', 'floorTicksMax'));
  assert.ok(W.travel >= W.start, 'at either end the wide slab is still fully off the tower');
  assert.deepEqual({ ...TWISTS }, { gold: 'tw-gold', wide: 'tw-wide', night: 'tw-night' }); assert.deepEqual([...TWIST_IDS], ['gold', 'wide', 'night']);
  for (const [t, id] of Object.entries(TWISTS)) assert.equal(twistOf(id), t);
  for (const id of ['classic', 'endless', 'comeback', 'zz', null, 7, 'constructor']) assert.equal(twistOf(id), '');
  for (const id of ['comeback', ...Object.values(TWISTS)]) { const R = ruleSet(id); assert.equal(R.ceiling, 1500); assert.ok(Object.isFrozen(R) && R.id.length <= 16 && /^[a-z0-9-]+$/.test(R.id), 'the rules\' `rs` pattern takes it'); }
  assert.equal(runTicksMax(CB), runTicksMax(E)); assert.ok(runTicksMax(W) < runTicksMax(E), 'a faster slide: the longest a wide run can last is shorter — the leg window covers it');
  assert.ok(1500 + LEGS_MAX <= CHUNKS_MAX, 'THE WRITE BOUND (THE SECURITY PASS): a ceiling run on ANY row (one chunk a tap + its hold marks) under 2,000 writes');
  assert.deepEqual([...CURRENT_ROWS], ['comeback', 'tw-gold', 'tw-wide', 'tw-night']);
});

test('THE COMEBACK: a THIN top slab grows back from the 4th perfect in a row (`cb` on the event) · a WIDE one keeps the 7th · never past the start · ONE grow a drop', () => {
  // (cut the tower down 7 ticks late a floor until its thinner side is under the line — then perfects)
  const run = createRun({ seed: 'cb1', mode: 'solo', rules: 'comeback' });
  while (side(run) >= RULE_SETS.comeback.cbLine) drop(run, 7);
  assert.ok(isThin(run) && !isOver(run), `thin: ${side(run)}`);
  const before = side(run), g = [];
  for (let i = 1; i <= 6 && !isOver(run); i++) { const ev = drop(run, 0); g.push(grows(ev)); assert.ok(ev.some(e => e.e === 'perfect')); }
  assert.deepEqual(g.slice(0, 3).map(x => x.length), [0, 0, 0], 'three perfects: no grow yet');
  assert.equal(g[3].length, 1, 'the 4th perfect in a row grows back'); assert.equal(g[3][0].cb, 1); assert.equal(g[3][0].by, 400);
  assert.ok(g.slice(3).every(x => x.length === 1), 'every further perfect too — one grow each');
  assert.ok(run.cbs >= 1 && side(run) >= before);
  // the same run on ENDLESS (no line): no grow before the 7th
  const e = createRun({ seed: 'cb1', mode: 'solo', rules: 'endless' });
  while (side(e) >= 3300) drop(e, 7);
  const ge = []; for (let i = 0; i < 6; i++) ge.push(grows(drop(e, 0)).length);
  assert.deepEqual(ge, [0, 0, 0, 0, 0, 0], 'endless keeps grow-back from the 7th');
  // a WIDE slab on the comeback row: grow-back from the 7th, as ever (no cb)
  const w = createRun({ seed: 'cb2', mode: 'solo', rules: 'comeback' });
  const gw = []; for (let i = 0; i < 8; i++) gw.push(grows(drop(w, 0)));
  assert.ok(!isThin(w)); assert.deepEqual(gw.map(x => x.length), [0, 0, 0, 0, 0, 0, 0, 0], 'a full slab has nothing to grow');
  const w2 = createRun({ seed: 'cb3', mode: 'solo', rules: 'comeback' });
  drop(w2, 4); drop(w2, 4);   // (cut a little on both axes — still wide)
  assert.ok(!isThin(w2) && side(w2) < 10000);
  const gw2 = []; for (let i = 0; i < 8; i++) gw2.push(grows(drop(w2, 0)));
  assert.deepEqual(gw2.map(x => x.length), [0, 0, 0, 0, 0, 0, 1, 1], 'a WIDE slab keeps today\'s rule: the 7th perfect'); assert.ok(gw2.flat().every(x => !x.cb));
});

test('GOLD FLOORS: every 10th slab is gold (its spawn says so) · PERFECT = a grow-back at once (no streak) · not perfect = an ordinary floor · thin + the streak + gold = ONE grow', () => {
  const R = RULE_SETS['tw-gold'];
  assert.ok(isGold(R, 10) && isGold(R, 200) && !isGold(R, 9) && !isGold(R, 11) && !isGold(RULE_SETS.comeback, 10) && !isGold(RULE_SETS.endless, 10));
  // cut every floor (no streak), then a perfect on floor 10
  const run = createRun({ seed: 'g1', mode: 'solo', rules: 'tw-gold' });
  for (let f = 1; f <= 9; f++) drop(run, f % 2 ? 3 : -3);
  stepTo(run, run.s0); const ev0 = []; stepTo(run, run.s0, ev0);
  const ev = drop(run, 0), gr = grows(ev);
  assert.equal(run.floor, 10); assert.equal(run.streak, 1);
  assert.ok(ev.find(e => e.e === 'perfect').gold === 1);
  assert.equal(gr.length, 1, 'a gold perfect grows back at once'); assert.equal(gr[0].gold, 1); assert.equal(gr[0].by, 400);
  // the spawn of floor 20 says gold
  for (let f = 11; f <= 19; f++) drop(run, f % 2 ? 3 : -3);
  const sp = []; stepTo(run, run.s0, sp);
  assert.equal(sp.find(e => e.e === 'spawn').gold, 1); assert.equal(sp.find(e => e.e === 'spawn').floor, 20);
  // … missed perfect: an ordinary cut floor, no grow
  const cut = drop(run, 3);
  assert.ok(cut.some(e => e.e === 'cut') && !grows(cut).length && run.floor === 20);
  // GOLD + THIN + a streak past 3: ONE grow (by = grow), never two
  const t = createRun({ seed: 'g2', mode: 'solo', rules: 'tw-gold' });
  while (side(t) >= 2200 || (t.floor + 1) % 10 !== 5) drop(t, side(t) >= 2200 ? 5 : 1);   // (well under the line, the next floor an x5: five perfects to the gold x0)
  while ((t.floor + 1) % 10 !== 0) drop(t, 0);
  assert.ok(t.streak >= 4 && isThin(t), `streak ${t.streak}, thin ${side(t)}`);
  const one = grows(drop(t, 0));
  assert.equal(one.length, 1); assert.equal(one[0].by, 400); assert.equal(one[0].gold, 1); assert.equal(one[0].cb, 1, 'both reasons named on the ONE grow');
});

test('NIGHT SHIFT = THE COMEBACK tick for tick (a look) · WIDE LOAD: the 14,000 slab · every row replays live = judge, any bot · an unknown twist row is refused', () => {
  const evOf = (rules, sigma, seed) => { const run = createRun({ seed, mode: 'match', rules }), ev = [], bot = gaussBot({ sigmaMs: sigma, seed }), taps = []; while (!isOver(run)) { stepTo(run, run.s0, ev); if (run.st !== 'slide') break; const t = bot(run); if (!tap(run, t, ev)) break; taps.push(t); } return { ev, taps, run }; };
  for (const [s, seed] of [[10, 'n1'], [25, 'n2'], [40, 'n3']]) {
    const a = evOf('comeback', s, seed), b = evOf('tw-night', s, seed);
    assert.deepEqual(b.ev, a.ev); assert.deepEqual(resultOf(b.run), { ...resultOf(a.run), rules: 'tw-night' });
  }
  const w = createRun({ seed: 'w', mode: 'solo', rules: 'tw-wide' });
  assert.deepEqual([w.x0, w.x1, w.z0, w.z1], [-7000, 7000, -7000, 7000]);
  for (const rules of ['comeback', ...Object.values(TWISTS)]) for (const mode of ['solo', 'match', 'daily']) for (const s of [5, 25, 60]) {
    const seed = `j${rules}${mode}${s}`, run = createRun({ seed, mode, rules }), taps = playBot(run, gaussBot({ sigmaMs: s, seed }));
    const v = judgeRun({ seed, mode, taps, rules });
    assert.ok(v.ok, `${rules} ${mode} σ${s}: ${v.why}`); assert.equal(v.rules, rules); assert.equal(v.floor, run.floor); assert.equal(v.perfects, run.perfects); assert.equal(v.tick, run.at);
    assert.equal(replay({ seed, mode, taps, rules }).floor, run.floor);
    assert.deepEqual(judgeRun({ seed, mode, taps, rules: 'tw-zz' }), { ok: false, why: 'rules' });
  }
});

test('WHERE TWISTS PLAY — a match: NORMAL = THE COMEBACK · TWIST MODE = the match\'s own twist (room + match id: every phone the same, known at the start, all three come up) · the match = the row MOST nodes name (a griefer voids only himself)', () => {
  assert.equal(matchRow({}, 'MOON', 'm1'), 'comeback'); assert.equal(matchRow(null, 'MOON', 'm1'), 'comeback'); assert.equal(matchRow({ tw: 'normal' }, 'MOON', 'm1'), 'comeback');
  assert.ok(isTwistMode({ tw: 'twist' }) && !isTwistMode({ tw: 'normal' }) && !isTwistMode(undefined));
  const seen = {};
  for (let i = 0; i < 300; i++) { const r = matchRow({ tw: 'twist' }, 'MOON', `m${i}`); assert.equal(r, matchRow({ tw: 'twist' }, 'MOON', `m${i}`)); assert.equal(r, TWISTS[twistPick('MOON', `m${i}`)]); seen[r] = (seen[r] || 0) + 1; }
  for (const id of Object.values(TWISTS)) assert.ok(seen[id] > 70, `${id}: ${seen[id]} of 300`);
  // THE MATCH's ROW from the nodes
  assert.equal(matchRules({ a: { go: 5, rs: 'tw-gold' }, b: { go: 6, rs: 'tw-gold' }, c: { go: 4, rs: 'comeback' } }), 'tw-gold', 'the most nodes win (the first GO named another)');
  assert.equal(matchRules({ a: { go: 5, rs: 'tw-gold' }, c: { go: 4, rs: 'comeback' } }), 'comeback', 'a tie: the EARLIEST GO\'s row');
  assert.equal(matchRules({ b: { go: 4, rs: 'tw-gold' }, a: { go: 4, rs: 'comeback' } }), 'comeback', 'a tie at one millisecond: the lowest uid');
  assert.equal(matchRules({ a: { go: 3, rs: 'endless' }, b: { go: 5, rs: 'tw-wide' } }), 'tw-wide', 'an old phone (endless) GOing first never voids the new phones');
  assert.equal(matchRules({ a: { go: 3, rs: 'endless' }, b: { go: 5 } }), 'endless', 'an all-old room stays endless');
  assert.equal(matchRules({ a: { go: 2e12 } }, 'tw-night'), 'tw-night', 'no row named yet: the row the phone expects (its own matchRow)');
  assert.equal(matchRules({ a: { go: 1e12 } }), 'endless', 'THE REVIEW #3: a match from before COMEBACK_AT whose nodes name no row = endless (its old phones\' row)');
  // THE REVIEW #1 — a modified phone GOing first (2 s early) can not void the honest one: a TIE goes to the match's OWN row (the host's MODE), never GO order
  assert.equal(matchRules({ honest: { go: 2e12 + 200, rs: 'tw-gold' }, grief: { go: 2e12, rs: 'comeback' } }, 'tw-gold', ['comeback', 'tw-gold']), 'tw-gold');
  assert.equal(matchRules({ honest: { go: 2e12 + 200, rs: 'comeback' }, grief: { go: 2e12, rs: 'tw-gold' } }, 'comeback', ['comeback', 'tw-gold']), 'comeback');
  assert.equal(matchRules({ honest: { go: 2e12 + 200, rs: 'tw-gold' }, grief: { go: 2e12, rs: 'tw-wide' } }, 'tw-gold', ['comeback', 'tw-gold']), 'tw-gold', '… and another twist than the match\'s own counts for nothing');
  assert.equal(matchRules({}, 'tw-night'), 'tw-night');
  // the server: a griefer naming another twist in a twist match is refused — the honest towers stand, every row says its twist
  const CODE = 'MOON', M = 'tw1', GO = 1_800_000_000_000, gos = { a: GO, b: GO + 100, c: GO + 200 }, S = matchStart(CODE, M, Object.fromEntries(Object.entries(gos).map(([u, g]) => [u, { go: g }])));
  const nodeOf = (rules, sigma, uid, rs = rules) => { const run = createRun({ seed: S.seed, mode: 'match', rules }), taps = playBot(run, gaussBot({ sigmaMs: sigma, seed: uid })), c = {}; taps.forEach((t, i) => { c[i] = { s: packFrom(taps, i, i + 1), at: S.playAt + Math.round(t * 1000 / TICK_HZ) + 250 }; }); return { go: gos[uid], c, rs }; };
  const own = TWISTS[twistPick(CODE, M)], other = Object.values(TWISTS).find(r => r !== own);
  assert.deepEqual(matchCands(CODE, M), ['comeback', own]);
  const nodes = { a: nodeOf(other, 30, 'a'), b: nodeOf(own, 25, 'b'), c: nodeOf(own, 40, 'c') };
  const J = highriseMatch({ code: CODE, matchId: M, uids: ['a', 'b', 'c'], nodes });
  assert.equal(J.game.results.a.bad, 'rules', 'the one naming another twist: no tower'); assert.equal(J.game.results.b.tw, twistOf(own)); assert.equal(J.game.results.c.tw, twistOf(own)); assert.ok(J.game.results.b.f > 0);
  // THE REVIEW #1 + #2 at the server: a 2-player TWIST MODE match, the griefer GOing first naming plain → the room's own row wins the tie (the game's settings);
  // no `rs` landed at all → the room's row, never plain (a NIGHT SHIFT run never slips onto TALLEST TOWER)
  const game = { matchId: M, settings: { tw: 'twist' } }, two = { b: nodes.b, a: nodeOf('comeback', 30, 'a') };   // (the griefer's GO is the FIRST — it picked the seed)
  const T2 = highriseMatch({ code: CODE, matchId: M, uids: ['a', 'b'], nodes: two, game });
  assert.equal(T2.game.results.a.bad, 'rules', JSON.stringify(T2.game.results)); assert.ok(!T2.game.results.b.bad && T2.game.results.b.tw === twistOf(own), 'the honest twist tower stands');
  const bare = Object.fromEntries(Object.entries({ a: nodeOf(own, 30, 'a'), b: nodes.b, c: nodes.c }).map(([u, x]) => [u, { ...x, rs: undefined }]));
  const T3 = highriseMatch({ code: CODE, matchId: M, uids: ['a', 'b', 'c'], nodes: bare, meta: { settings: { highrise: { tw: 'twist' } } } });
  assert.ok(['a', 'b', 'c'].every(u => !T3.game.results[u].bad && T3.game.results[u].tw === twistOf(own)), `no rs landed: judged on the room's own twist row (the room's stored pick) ${JSON.stringify(T3.game.results)}`);
});

test('THE DAY LINE: before d20261221 every day keeps its row (classic · endless) · from it ONE twist a day — the day picks it, never the same twist on two HIGH RISE days running (THE TWIST REPEAT FIX — tests/highrise-twist-repeat.test.mjs), each one often · the daily\'s judge reads the day\'s row + names the twist', async () => {
  const { altPlays } = await import('../js/core/alt-pairs.js');
  assert.equal(TWIST_DAY, 'd20261221');
  assert.equal(dayRules('d20261202'), 'classic'); assert.equal(dayRules('d20261203'), 'endless'); assert.equal(dayRules('d20261217'), 'endless'); assert.equal(dayRules('d20261220'), 'endless');
  assert.equal(dayTwist('d20261220'), ''); for (const bad of [null, '', 'x', 5, '20261221']) { assert.equal(dayTwist(bad), ''); assert.equal(dayRules(bad), 'classic'); }
  assert.equal(dayNum('d19700101'), 0); assert.equal(dayNum('d20261221'), 20808); assert.equal(dayNum('d20280301') - dayNum('d20280228'), 2, 'a leap year');
  let prev = '', n = {}, d = new Date(Date.UTC(2026, 11, 21));
  for (let i = 0; i < 730; i++, d = new Date(d.getTime() + 864e5)) {
    const day = `d${d.toISOString().slice(0, 10).replace(/-/g, '')}`, t = dayTwist(day);
    assert.ok(TWIST_IDS.includes(t), day); assert.equal(dayRules(day), TWISTS[t]);
    if (altPlays('highrise', day) === false) continue;   // (a BREACH day: its twist is unused — HIGH RISE does not play it)
    assert.notEqual(t, prev, `${day} repeats the previous HIGH RISE day's ${t}`);
    prev = t; n[t] = (n[t] || 0) + 1;
  }
  for (const t of TWIST_IDS) assert.ok(n[t] > 90, `${t}: ${n[t]} of 365 HIGH RISE days`);
  // the judge of a held run names the day's twist
  const day = 'd20261222', rules = dayRules(day), seed = 'hd', run = createRun({ seed, mode: 'daily', rules }), taps = playBot(run, gaussBot({ sigmaMs: 25, seed }));
  const c = {}; taps.forEach((t, i) => { c[i] = { s: packFrom(taps, i, i + 1), at: 1e12 + Math.round(t * 1000 / TICK_HZ) + 250 }; });
  const J = judgeHeld({ seed, record: { l: { 0: { u: 'u', go: 1e12, z: 1e12 + 3e6, t: 0 } }, e: 1 }, nodes: { 0: { c, e: 1e12 + 3e6 } }, rules, markAt: 0 });
  assert.ok(!J.bad, JSON.stringify(J)); assert.equal(J.tw, twistOf(rules)); assert.equal(J.f, run.floor);
});

test('THE BOARDS (fairness, AT THE SERVER): a twisted run never counts on TALLEST TOWER — no record, no week, no AVERAGE, no height card — in a match, a lone room, a daily day, a HELD run\'s release; its XP + the match\'s result as ever; a plain run unchanged', () => {
  const base = { id: 'highrise', matchId: 'b1', phase: 'final', mode: 'match', sv: 1, participants: { a: true, b: true }, settings: {} };
  const row = (f, tw) => ({ f, t: 100 * f, w: 'miss', e: 100 * f + 50, p: f >> 1, s: 9, ft: f >= 60 ? 'reachedClouds' : '', ...(tw ? { tw } : {}) });
  const tw = extractMatch({ ...base, results: { a: row(80, 'gold'), b: row(40, 'gold') } }), pl = extractMatch({ ...base, results: { a: row(80), b: row(40) } });
  assert.equal(tw.rows.a.rank, 1); assert.equal(tw.rows.a.win, true, 'the podium as ever'); assert.equal(tw.rows.a.c.p, 1, 'a counted play (XP, the streak)');
  assert.deepEqual(tw.rows.a.rec, {}); assert.equal(tw.rows.a.f, undefined); assert.equal(tw.rows.a.av, undefined);
  assert.ok(pl.rows.a.rec['highrise-solo'] > 0 && pl.rows.a.f.clouds === 1, 'a plain match run: TALLEST TOWER + the card, as ever');
  // a solo (one-player) room whose node named a twist row (a modified phone — SOLO stays plain): judged on that row, never on the board
  const solo = extractMatch({ ...base, mode: 'solo', participants: { a: true }, results: { a: row(80, 'wide') } });
  assert.deepEqual(solo.rows.a.rec, {}); assert.equal(solo.rows.a.av, undefined);
  assert.equal(loneExtras('highrise', { sv: 1, rec: { 'highrise-solo': 5 } }, row(80, 'night')), null, 'A RUN ALONE IN A ROOM: no per-run board for a twisted run');
  assert.ok(loneExtras('highrise', { sv: 1, rec: { 'highrise-solo': 5 } }, row(80)));
  // HELD: the /admin row names no board + no card; its RELEASE writes none
  const held = extractMatch({ ...base, results: { a: { ...row(250, 'gold'), hh: 1, hy: 'exact', hn: 200, hm: 230 }, b: row(40, 'gold') } });
  const h = held.rejected.find(x => x.uid === 'a');
  assert.equal(h.v, 'held'); assert.equal(h.board, HR_TWIST_BOARD); assert.equal(h.ff, ''); assert.equal(h.tw, 'gold');
  const node = heldNode({ key: 'k', pid: 'p', name: 'X', r: h, gid: 'highrise', at: 1, now: 2 });
  assert.equal(node.bd, HR_TWIST_BOARD); assert.equal(node.tw, 'gold'); assert.equal(node.ff, '');
  const rel = releaseStep({}, { id: 'x', b: '', v: node.bv, a: node.f, solo: false, ft: '', gid: 'highrise', at: 1 }, 2);
  assert.ok(!rel.skip && !(rel.next.b && Object.keys(rel.next.b).length) && !rel.next.av, 'the release (api/_lib/held.js: `tw` → no board) writes no board, no AVERAGE');
  assert.match(read('api/_lib/held.js'), /b: h\.tw \? '' : h\.bd \|\| BOARD/, 'the release names no board for a twisted row — never FREEFALL\'s fallback');
  // THE DAILY: the day's twist keeps its run off highrise-solo (the daily's own board + points + ticket elsewhere, as ever)
  const dr = { f: 120, p: 60, k: 9000, ft: 'reachedClouds' };
  assert.equal(dailyRun('highrise', dr, 'd20261222'), null); assert.equal(dailyRun('highrise', { ...dr, tw: 'gold' }), null);
  assert.ok(dailyRun('highrise', dr, 'd20261220')); assert.ok(dailyRun('highrise', dr), 'no day named, no twist: credited (every caller before this pass)');
  assert.ok(dailyRun('freefall', { f: 50, ft: '' }, 'd20261222'), 'another game\'s daily is untouched');
  assert.match(read('api/_lib/daily-board.js'), /dailyRun\(game, run, day\)/, 'creditRun hands the day in');
  // the server's own rows
  assert.equal(serverRow({ ok: true, rules: 'tw-gold', floor: 3, tick: 1, cause: 'miss', end: 2, perfects: 1, maxStreak: 1, feats: {} }).tw, 'gold');
  assert.equal(serverRow({ ok: true, rules: 'comeback', floor: 3, tick: 1, cause: 'miss', end: 2, perfects: 1, maxStreak: 1, feats: {} }).tw, undefined);
  const GO = 1_800_000_000_000, sd = seedOf('MOON', 's1', GO), run = createRun({ seed: sd, mode: 'solo', rules: 'tw-gold' }), taps = playBot(run, gaussBot({ sigmaMs: 25, seed: 's' })), c = {};
  taps.forEach((t, i) => { c[i] = { s: packFrom(taps, i, i + 1), at: GO + Math.round(t * 1000 / TICK_HZ) + 250 }; });
  const sv = highriseSolo({ code: 'MOON', matchId: 's1', uid: 'u', node: { go: GO, c, rs: 'tw-gold' } });
  assert.equal(sv.game.results.u.tw, 'gold'); assert.deepEqual(extractMatch(sv.game).rows.u.rec, {});
});

test('THE SIMS (the fast version — the full table: node scripts/highrise-sim.mjs --fun): THE COMEBACK lifts a good player\'s comebacks without making runs endless · WIDE LOAD plays fair (a good player even, faster) · GOLD a little taller · the machine stays far under THE CEILING', () => {
  const N = 200, good = r => simRow(25, r, N, `ts${r}`), E = good('endless'), CB = good('comeback'), G = good('tw-gold'), W = good('tw-wide');
  assert.ok(CB.floors[1] >= E.floors[1] && CB.back > E.back * 2, `comeback: ${JSON.stringify(CB)} vs endless ${JSON.stringify(E)}`);
  assert.ok(G.floors[1] >= CB.floors[1], `gold ${G.floors[1]} ≥ ${CB.floors[1]}`);
  assert.ok(Math.abs(W.floors[1] - CB.floors[1]) <= CB.floors[1] * 0.12 && W.mins[1] < CB.mins[1], `wide ${JSON.stringify(W)} vs ${JSON.stringify(CB)}`);
  const sloppyW = simRow(60, 'tw-wide', N, 'tsw'), sloppy = simRow(60, 'comeback', N, 'tsc');
  assert.ok(sloppyW.floors[1] >= sloppy.floors[1], 'the big slab forgives a sloppy player');
  for (const r of ['comeback', ...Object.values(TWISTS)]) { const M = simRow(oracle, r, 60, `to${r}`); assert.ok(M.floors[3] < RULE_SETS[r].ceiling, `${r}: the machine's best ${M.floors[3]}`); }
});

test('THE TICKET names the day\'s twist (the server\'s `today.tw` — HIGH RISE\'s cartridge `twist(day)`): "GOLD FLOORS · ONE SHOT" before the run (over DAILY BEST), "FLOOR 47 · GOLD FLOORS" held; a plain day as ever', async () => {
  const { ticketState, progLine, twistLine } = await import('../js/daily/today-logic.js');
  // (the cartridge's `twist(day)` = twistName(twistOf(dayRs(day))) — api/_lib/highrise-daily.js reaches fb.js: THE UNIT JOB INSTALLS NOTHING, so its PURE halves here + its source)
  const { twistName } = await import('../js/games/highrise/logic.js');
  const d = { id: 'highrise', hook: 'One shot.', measure: 'floors' }, tw = day => twistName(twistOf(dayRules(day)));
  assert.equal(tw('d20261220'), ''); assert.equal(tw('d20261222'), 'GOLD FLOORS');
  for (const day of ['d20261221', 'd20261223', 'd20270105']) assert.ok(['GOLD FLOORS', 'WIDE LOAD', 'NIGHT SHIFT'].includes(tw(day)));
  assert.match(read('api/_lib/highrise-daily.js'), /twist: day => twistName\(twistOf\(dayRs\(day\)\)\),/);
  assert.equal(twistLine('GOLD FLOORS', 'One shot.'), 'GOLD FLOORS · ONE SHOT'); assert.equal(twistLine('WIDE LOAD', ''), 'WIDE LOAD');
  assert.deepEqual(ticketState({ day: 'd20261222', tw: { highrise: 'GOLD FLOORS' } }, d).line, { text: 'GOLD FLOORS · ONE SHOT' });
  const withBest = { day: 'd20261222', tw: { highrise: 'GOLD FLOORS' }, best: { highrise: { best: { day: 'd20261201', s: 5e9 } } } };
  assert.deepEqual(ticketState(withBest, d).line, { text: 'GOLD FLOORS · ONE SHOT' }, 'the twist is today\'s news: over DAILY BEST');
  assert.equal(ticketState({ ...withBest, tw: undefined }, d).line.best, true, 'a plain day: DAILY BEST as ever');
  assert.equal(progLine(d, { f: 47 }, 'GOLD FLOORS'), 'FLOOR 47 · GOLD FLOORS'); assert.equal(progLine(d, { f: 47 }), 'FLOOR 47 · ONE SHOT');
  assert.match(read('api/daily.js'), /typeof C\.twist === 'function' \? C\.twist\(day\)/); assert.match(read('api/daily.js'), /\{ tw: twOf \}/);
});

test('THE END CARD + SHARE TODAY + THE BIG FIVE name the day\'s twist (the server\'s share inputs carry `tw`; the day\'s own pick else); a plain day says ONE SHOT as ever', async () => {
  const { statOf, shareLine, fiveLine, hrInputs, twistOfDay } = await import('../js/games/highrise/daily-share.js');
  const base = { f: 84, p: 32, w: [], x: [], pf: [] };
  assert.equal(statOf(hrInputs({ ...base, day: 'd20261217' })), 'ONE SHOT · 32 PERFECTS');
  assert.equal(statOf(hrInputs({ ...base, day: 'd20261222' })), 'GOLD FLOORS · 32 PERFECTS', 'the day\'s own pick');
  assert.equal(statOf(hrInputs({ ...base, day: 'd20261217', tw: 'wide' })), 'WIDE LOAD · 32 PERFECTS', 'the server\'s word first');
  assert.equal(hrInputs({ ...base, tw: 'zz' }).tw, '', 'an unknown twist is dropped');
  assert.match(shareLine({ ...base, day: 'd20261222' }), /^HIGH RISE · GOLD FLOORS · 84 FLOORS · /);
  assert.deepEqual(fiveLine({ inputs: { ...base, tw: 'night' } }), { big: '84 FLOORS', stat: 'NIGHT SHIFT · 32 PERFECTS' });
  assert.equal(twistOfDay(hrInputs(base)), '');
  assert.match(read('js/games/highrise/daily-share.js'), /mode: I\.chk \? BEING_CHECKED : twistOfDay\(I\) \? `DAILY · \$\{twistOfDay\(I\)\}` : DAILY_TAG/, 'the own card\'s tag: DAILY · GOLD FLOORS');
  assert.match(read('js/games/highrise/daily-run.js'), /C\.kick\.textContent = tn \? `HIGH RISE · \$\{tn\}` : 'HIGH RISE · ONE SHOT'/, 'the end card\'s kick');
  assert.match(read('api/_lib/highrise-daily.js'), /\.\.\.\(twistOf\(dayRs\(day\)\) \? \{ tw: twistOf\(dayRs\(day\)\) \} : \{\}\)/, 'the server\'s share inputs carry the twist');
  assert.match(read('api/_lib/highrise-daily.js'), /emulated\(\) \? process\.env\.HR_TWIST : ''/, 'HR_TWIST: the emulators only');
});
