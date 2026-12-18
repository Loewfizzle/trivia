// JAYWALK — THE ANTI-CHEAT PASS (Nov 28 — docs/jaywalk.md "THE HOLD" + "THE COPYCAT"; FREEFALL FIX C's S2–S5 for JAYWALK): THE HOLD on the
// sims (human-like players never held, course-reading scripts always) and through the server's judge (solo · match · daily) into the report +
// /admin's HELD LIST + its RELEASE · THE COPYCAT (honest rooms never, a copy always — the LATER node refused, still PLAYED) · S4 A MATCH's
// END-BURST · S5 (JAYWALK has no holds: nothing to cap — proven). The full calibration (1,500 + 750 runs): scripts/jaywalk-hold-sim.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../js/games/jaywalk/tuning.js';
import { createCourse } from '../js/games/jaywalk/course.js';
import { createRun, step, isOver } from '../js/games/jaywalk/engine.js';
import { packLog, clockProblem, judgeRun, END_BURST_MS, logProblem, chunkTimes } from '../js/games/jaywalk/replay.js';
import { seedOf, matchStart } from '../js/games/jaywalk/logic.js';
import { holdStats, tooPerfect, HOLD, HOLD_MIN_LANES } from '../js/games/jaywalk/hold.js';
import { hopsOf, copyScore, isCopy, laterOf, COPY } from '../js/games/jaywalk/copycat.js';
import { jaywalkSolo, jaywalkMatch } from '../api/_lib/jaywalk.js';
import { scoreTry, bestTry, heldDay } from '../api/_lib/jaywalk-tries.js';
import { extractMatch, heldNode } from '../js/core/match-report.js';
import { releaseStep } from '../js/core/progress.js';
import { humanBot, scriptBot, playLog, SKILLS } from '../scripts/jaywalk-humans.mjs';
import { setCv3Switch } from '../js/games/jaywalk/versions.js';
setCv3Switch(Infinity);   // (JAYWALK ENDLESS: these cases are THE HOLD + THE COPYCAT on v2 at a fixed future GO — v3's own: tests/jaywalk-endless.test.mjs)

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const GO = 1_800_000_000_000, CODE = 'HOLD', msOf = tick => Math.ceil(tick * 1000 / T.TICK_HZ);
const play = (seed, mode, bot, ticks = mode === 'solo' ? 60 * 60 * 4 : T.MODES[mode].cap, lanes = 300) => {
  const run = createRun({ seed, mode }), course = createCourse(seed, { cv: 2 });
  const log = playLog(run, course, bot, ticks, lanes);
  while (!isOver(run) && mode !== 'solo') step(run, course, '');
  return { log, lanes: run.best };
};
/** the proof node a phone writes (one chunk a second, stamped `lag` ms after its hops were played; t0 = the run's tick 0) */
function nodeOf(log, go, t0 = go, lag = 120) {
  const c = {};
  let from = 0, k = 0;
  while (from < log.length) {
    const edge = (Math.floor(log[from].t / 60) + 1) * 60;
    let to = from; while (to < log.length && log[to].t < edge) to++;
    c[k++] = { s: packLog(log.slice(0, to), from), at: t0 + msOf(edge) + lag };
    from = to;
  }
  return { go, c, cv: 2 };
}

test('THE HOLD on JAYWALK\'s sims: no HUMAN-LIKE player is ever held (5 skills × solo · match · daily × 6 courses); every course-reading SCRIPT with HOLD.from waits is', () => {
  let humans = 0, judged = 0, top = 0, scripts = 0, low = 1;
  for (const mode of ['solo', 'match', 'daily']) for (let k = 0; k < 6; k++) {
    const seed = `${mode === 'daily' ? 'd' : 'g'}t${k}`;
    for (const sk of Object.keys(SKILLS)) {
      const { log } = play(seed, mode, humanBot(sk, { seed: `${seed}:${sk}` }));
      const s = holdStats({ seed, mode, log, cv: 2 });
      humans++;
      if (s.w >= HOLD.from) { judged++; top = Math.max(top, s.m / s.w); }
      assert.ok(!tooPerfect(s), `${sk} on ${seed} (${mode}) held: ${JSON.stringify(s)}`);
    }
    for (const o of [{ look: 22 }, { look: 10 }, { look: 22, offset: 3 }]) {
      const { log } = play(seed, mode, scriptBot({ ...o, seed }));
      const s = holdStats({ seed, mode, log, cv: 2 });
      if (s.w < HOLD.from) continue;
      scripts++; low = Math.min(low, s.m / s.w);
      assert.ok(tooPerfect(s), `a script (${JSON.stringify(o)}) on ${seed} (${mode}) NOT held: ${JSON.stringify(s)}`);
    }
  }
  assert.ok(judged >= 30 && scripts >= 20, `enough long runs judged (${judged} human · ${scripts} script)`);
  assert.ok(top < HOLD.share - 0.1 && low > HOLD.share + 0.1, `the margins: humans ≤ ${(top * 100).toFixed(0)} % · scripts ≥ ${(low * 100).toFixed(0)} % · the line ${HOLD.share * 100} %`);
  assert.deepEqual({ from: HOLD.from, share: HOLD.share, look: HOLD.look, min: HOLD_MIN_LANES }, { from: 20, share: 0.65, look: 6, min: 40 }, 'the line (scripts/jaywalk-hold-sim.mjs calibrated it)');
});

test('THE HOLD through the judge: a SOLO script run → `hh` on the server\'s row → HELD in the report (XP paid: a played row; no best, no splits, no AVERAGE, no cards, no sv) + the /admin row; a human run counts as ever', () => {
  const uid = 'u1', m = 'm1';
  // (the first GO from GO on whose course the script runs long — 30+ waits, well past the line's 20)
  let go = GO, seed, cheat;
  for (let k = 0; k < 40; k++) { go = GO + k * 7; seed = seedOf(CODE, m, go); cheat = play(seed, 'solo', scriptBot({ look: 22, seed })); if (holdStats({ seed, mode: 'solo', log: cheat.log, cv: 2 }).w >= 30) break; }
  assert.ok(cheat.lanes >= HOLD_MIN_LANES, `the script went far (${cheat.lanes})`);
  const J = jaywalkSolo({ code: CODE, matchId: m, uid, node: nodeOf(cheat.log, go) });
  assert.ok(J.v.ok, J.v.why); const r = J.game.results[uid];
  assert.equal(r.hh, 1, `held: ${JSON.stringify(r)}`); assert.ok(r.hw >= HOLD.from && r.hm / r.hw >= HOLD.share);
  const ex = extractMatch(J.game), row = ex.rows[uid];
  assert.deepEqual(row.rec, {}, 'no best'); assert.equal(row.f, undefined, 'no cards'); assert.equal(row.av, undefined, 'no average'); assert.equal(row.sp, undefined, 'no splits'); assert.equal(row.sv, undefined, 'no verified play');
  assert.ok(row.c && row.c.p === 1 && !row.empty, 'a PLAYED row: its XP + the streak are paid');
  const h = ex.rejected.find(x => x.v === 'held');
  assert.deepEqual([h.uid, h.board, h.g, h.f, h.so], [uid, 'jaywalk-solo', 'jaywalk', r.l, 1]);
  const node = heldNode({ key: `${CODE}_${m}`, pid: 'p1', name: 'MIA', r: h, gid: 'jaywalk', at: go, now: go + 9000 });
  assert.equal(node.bd, 'jaywalk-solo'); assert.equal(node.f, r.l); assert.match(node.why, /WAITS WENT \d+ TICKS? AFTER THE GAP OPENED \(THE LINE: 65 % FROM 20\)/);
  // (RELEASE — exactly as if it had counted: YOUR BEST + this week's + THE AVERAGE + a counted play; never twice)
  const rel = releaseStep({ xp: 100 }, { id: 'x1', b: node.bd, v: node.f, solo: true, ft: 'ufo', gid: 'jaywalk', at: GO }, GO + 10_000);
  assert.equal(rel.next.b['jaywalk-solo'].a, r.l); assert.deepEqual(rel.pbs.map(p => p.b), ['jaywalk-solo']); assert.ok(rel.next.av['jaywalk-solo']); assert.equal(rel.next.pa.gf['jaywalk-ufo'], 1);
  assert.equal(releaseStep(rel.next, { id: 'x1', b: node.bd, v: node.f, solo: true, gid: 'jaywalk', at: GO }, GO + 20_000).skip, 'released');
  // an honest (human-like) run on the same course: counted as ever
  const hm = play(seed, 'solo', humanBot('elite', { seed: 'honest' }));
  const H = jaywalkSolo({ code: CODE, matchId: m, uid, node: nodeOf(hm.log, go) }), hx = extractMatch(H.game);
  assert.ok(!H.game.results[uid].hh); assert.equal(hx.rows[uid].rec['jaywalk-solo'], H.game.results[uid].l); assert.equal(hx.rows[uid].sv, 1);
  // a FREEFALL held row is unchanged (its floors · bounces · best run · its own why)
  const ff = heldNode({ key: 'K', pid: 'p', name: 'X', r: { f: 120, b: 3, br: 50, ff: 'harbor', so: 1 }, gid: 'freefall', at: GO, now: GO });
  assert.deepEqual([ff.g, ff.bd, ff.b, ff.br], ['freefall', undefined, 3, 50]); assert.match(ff.why, /NO BOUNCE FOR 50 FLOORS/);
  assert.match(read('api/_lib/held.js'), /b: h\.tw \? '' : h\.bd \|\| BOARD/, 'RELEASE writes the row\'s own board (FUN PASS A: a HIGH RISE twisted row — `tw` — none)');
  assert.match(read('js/admin/admin.js'), /JAYWALK \$\{x\.f\} LN/, '/admin names a JAYWALK row by its lanes + its waits');
});

test('THE HOLD on a DAILY try: a script\'s try is held (`hh`) — the day\'s kept try only when EVERY try is held (an honest try wins the day); the finish = a non-counting result, no DAILY BEST, no credit — the /admin row', () => {
  const seed = 'dheldday', go = GO, cheat = play(seed, 'daily', scriptBot({ look: 22, seed }));
  const t = scoreTry({ seed, go, node: nodeOf(cheat.log, go), cv: 2 });
  assert.equal(t.hh, 1, JSON.stringify(t));
  const honest = play(seed, 'daily', humanBot('great', { seed: 'h' })), t2 = scoreTry({ seed, go, node: nodeOf(honest.log, go), cv: 2 });
  assert.ok(!t2.hh);
  const rec = s => ({ st: 1, n: s.length, t: Object.fromEntries(s.map((x, i) => [i, { u: 'u', go, z: go + 1, e: 2, ...x }])) });
  assert.equal(heldDay(rec([t])), true, 'only held tries: the day is held');
  assert.equal(bestTry(rec([t, t2])).i, 1, 'an honest try wins the day (even if the held one went further)');
  assert.equal(heldDay(rec([t, t2])), false);
  assert.match(read('api/_lib/jaywalk-daily.js'), /heldDay: \(\{ record \}\) => heldDay\(record\),/, 'the daily cart names its held day');
  const d = read('api/daily.js');
  assert.ok(d.includes('const counts = countsOn(createdAt, day) && !preReset && !held;') && d.includes('const nb = held ? null : bestStep(') && d.includes('if (closed.hh) {') && d.includes('recordHeld({ key: `dly_${cart.id}_${day}_${closed.i}`'), 'the finish + the credit + the held row');
});

test('THE COPYCAT: honest players on ONE course are never a copy; a copy (exact, or each hop ±1–2 ticks where it still lives) always is — and in jaywalkMatch the LATER node is refused `copy`, still PLAYED', () => {
  const seed = 'gcopyt', lists = [];
  for (const sk of ['great', 'elite', 'robotic']) for (const rep of [0, 1]) lists.push(hopsOf({ seed, mode: 'match', log: play(seed, 'match', humanBot(sk, { seed: `${sk}${rep}` })).log, cv: 2 }));
  let row = 0, sh = 0;
  for (let i = 0; i < lists.length; i++) for (let j = i + 1; j < lists.length; j++) { const s = copyScore(lists[i], lists[j]); row = Math.max(row, s.row); if (s.m >= COPY.min) sh = Math.max(sh, s.shared); assert.ok(!isCopy(s), `honest pair ${i}/${j}: ${JSON.stringify(s)}`); }
  assert.ok(row < COPY.run && sh < COPY.share, `honest: ${row} alike · ${(sh * 100).toFixed(0)} % shared`);
  assert.deepEqual([COPY.run, COPY.min, COPY.share, COPY.tick], [30, 80, 0.8, 2]);
  // THE MATCH: a leader, an honest rival, a copy of the leader's hops whose chunks arrive 400 ms behind his (a tie for first, by copying)
  const gos = { a: GO + 1000, b: GO + 1100, c: GO + 1200 }, S = matchStart(CODE, 'mc', Object.fromEntries(Object.entries(gos).map(([u, g]) => [u, { go: g }])));
  const A = play(S.seed, 'match', humanBot('elite', { seed: 'lead' })), B = play(S.seed, 'match', humanBot('great', { seed: 'riv' }));
  const Ccopy = A.log.slice();
  const nodes = { a: nodeOf(A.log, gos.a, S.playAt), b: nodeOf(B.log, gos.b, S.playAt), c: nodeOf(Ccopy, gos.c, S.playAt, 520) };
  const J = jaywalkMatch({ code: CODE, matchId: 'mc', uids: ['a', 'b', 'c'], nodes });
  assert.equal(J.game.results.c.bad, 'copy', `the copy refused: ${JSON.stringify(J.game.results.c)}`);
  assert.ok(!J.game.results.a.bad && !J.game.results.b.bad, 'the leader + the honest rival untouched');
  assert.ok(J.played.includes('c'), 'the copy still PLAYED (the count + the winner\'s pay never shrink)');
  // WHO CAME LATER: per shared hop (the median) — a leader whose LAST chunks came in a late burst is still not the copy
  const ha = hopsOf({ seed: S.seed, log: A.log, cv: 2 }), hc = hopsOf({ seed: S.seed, log: Ccopy, cv: 2 });
  const TA = chunkTimes(nodes.a.c), TC = chunkTimes(nodes.c.c);
  assert.equal(laterOf(TA, TC, ha, hc), 'b', 'the copy is the later one');
  const n = TA.length, burst = TA.map((x, i) => (i >= n - Math.floor(n / 4) ? { ...x, at: x.at + 5000 } : x));
  assert.equal(laterOf(burst, TC, ha, hc), 'b', 'the leader\'s late burst (his last quarter 5 s late) never makes HIM the copy');
});

test('S4 A MATCH\'s END-BURST (JAYWALK): a run that ENDS inside a dropped-signal burst takes it after ≤ 20 s of silence, is CUT where the silence\'s play began after more — the honest tail before the silence kept; a solo / the daily keep the old rule', () => {
  assert.equal(END_BURST_MS, 20000);
  const go = GO, hop = (t, at) => ({ at, n: 1, t0: t, t1: t });
  // hops every second on the clock to tick 600 (10 s), then the phone goes quiet `gap` s; the queued chunks land together: the TAIL played just
  // before the silence (ticks 620 + 650), then hops played DURING it (ticks 600 + gap × 10 × k — still behind the clock: the run ends INSIDE that burst)
  const times = gap => {
    const out = [];
    for (let t = 60; t <= 600; t += 60) out.push(hop(t, go + msOf(t) + 120));
    const back = go + msOf(600) + gap * 1000;
    out.push(hop(620, back), hop(650, back + 3));
    for (let k = 1; k <= 4; k++) out.push(hop(600 + gap * 10 * k, back + 3 + k * 3));
    return out;
  };
  assert.equal(clockProblem(go, times(14), { endBurst: END_BURST_MS }), null, '14 s of silence: the whole burst');
  const c = clockProblem(go, times(40), { endBurst: END_BURST_MS });
  assert.equal(c.why, 'behind'); assert.deepEqual([c.hops, c.tick], [13, 1400], 'cut at the first hop PLAYED during the silence (past its start + 8 s): the 10 on-clock hops, the tail (620 + 650) and tick 1000 kept');
  assert.equal(clockProblem(go, times(40)), null, 'solo / the daily: the old rule (a dropped signal is never held against the run)');
  assert.match(read('js/games/jaywalk/replay.js'), /clockProblem\(go, times, \{ from, endBurst: mode === 'match' \? END_BURST_MS : 0 \}\)/, 'only a MATCH gets it (judgeRun)');
});

test('S5 A HOLD\'s LONGEST: JAYWALK has NO holds — a run never pauses (no hold entry in the log\'s grammar, the daily has no pause move), so there is nothing to cap', () => {
  assert.deepEqual([...T.DIRS].sort(), ['d', 'l', 'r', 'u'], 'a log entry is a hop — u · l · r · d — and nothing else');
  assert.equal(logProblem([{ t: 10, d: 'h' }], 'solo'), 'entry', 'a "hold" entry is refused');
  assert.equal(judgeRun({ seed: 'x', mode: 'match', log: [{ t: 10, d: 'p' }] }).why, 'entry');
  assert.match(read('api/_lib/jaywalk-daily.js'), /moves: \[\],/, 'the daily: no pause move');
});

test('"MIA LEFT" (the owner, Nov 28): a rival who LEAVES gets the OUT banner in its LEFT form — "MIA LEFT · 87 LANES · 3 LEFT", merged "MIA + LIAM LEFT", a mix = OUT; no gravestone; HEAD TO HEAD + LAST ONE STANDING react as to an out; the list row says LEFT', async () => {
  const { createMoments, stepMoments, bannerWords } = await import('../js/games/jaywalk/moments.js');
  assert.deepEqual(bannerWords([{ name: 'MIA', l: 87, gone: true }], 3), { head: 'MIA LEFT', sub: '87 LANES · 3 LEFT' });
  assert.deepEqual(bannerWords([{ name: 'MIA', l: 87, gone: true }, { name: 'LIAM', l: 40, gone: true }], 2), { head: 'MIA + LIAM LEFT', sub: '2 LEFT' });
  assert.deepEqual(bannerWords([{ name: 'MIA', l: 87, gone: true }, { name: 'LIAM', l: 40 }], 2).head, 'MIA + LIAM OUT', 'a mix = OUT');
  assert.deepEqual(bannerWords([{ name: 'MIA', l: 87 }], 3).head, 'MIA IS OUT', 'an out is as ever');
  // 5 players: MIA leaves (4 left) · then two out → HEAD TO HEAD · then the other leaves → LAST ONE STANDING (me)
  const M = createMoments(), ids = ['me', 'mia', 'b', 'c', 'd'], lanes = { me: 50, mia: 87, b: 20, c: 30, d: 40 };
  stepMoments(M, { ids, me: 'me', ends: {}, lanes });
  let s = stepMoments(M, { ids, me: 'me', ends: { mia: { l: 87, w: 'left' } }, lanes });
  assert.deepEqual(s.events, [{ k: 'left', uid: 'mia', l: 87, left: 4 }]);
  s = stepMoments(M, { ids, me: 'me', ends: { mia: { l: 87, w: 'left' }, b: { l: 20, w: 'car' }, c: { l: 30, w: 'car' } }, lanes });
  assert.deepEqual(s.events.map(e => e.k), ['out', 'out', 'h2h']);
  s = stepMoments(M, { ids, me: 'me', ends: { mia: { l: 87, w: 'left' }, b: { l: 20, w: 'car' }, c: { l: 30, w: 'car' }, d: { l: 40, w: 'left' } }, lanes });
  assert.deepEqual(s.events, [{ k: 'left', uid: 'd', l: 40, left: 1 }, { k: 'last', lead: -37 }], 'the last rival LEFT → LAST ONE STANDING, as for an out');
  const v = read('js/games/jaywalk/moments-view.js'), w = read('js/games/jaywalk/view.js'), c = read('css/jaywalk.css');
  assert.match(v, /e\.k === 'out' \|\| e\.k === 'left'/, 'the same banner + sound (showBanner)');
  assert.match(v, /if \(e\.k === 'out'\) pendingX\.set\(e\.uid, now\); else count\.left\+\+;/, 'no gravestone X for a leaver');
  assert.match(w, /const left = !me && !!e && e\.w === 'left';/); assert.match(w, /r\.left \? 'is-left' : ''/);
  assert.match(c, /\.jw-order li\.is-left \.jw-order-dot \{ background: none; box-shadow: none; border: 2px solid var\(--c\)/, 'a hollow ring — a shape, never the OUT cross');
});

test('THE DOCKS HITCH (the owner\'s meter: one ~110–150 ms frame at lane 50): the next sky picture STAGED on the hidden layer once decoded · the first gate\'s sign drawn at the start line · the banner\'s REAL entrance warmed (after the fonts too) and no forced layout at a gate · the rig: jaywalk-lab.mjs --docks', () => {
  const n = read('js/games/jaywalk/night.js'), a = read('js/games/jaywalk/arrival.js'), c = read('css/jaywalk.css');
  assert.match(n, /function skyStage\(f\) \{/); assert.match(n, /if \(plan\.next && fresh !== true\) skyGet\(plan\.next\)\.ok\.then\(ok => \{ if \(ok\) skyStage\(plan\.next\); \}\)/);
  assert.match(n, /if \(el === skyOver\) \{ skyOver\.style\.transition = 'none'; skyOver\.style\.opacity = '0\.001'; \}/, 'a hidden top layer holds 0.001 — never painted as 0');
  assert.match(n, /if \(!gateSeen && run\.t === 0\) \{ const k = `\$\{day \? 'd' : 'n'\}`; if \(gatePre !== k\) \{ gatePre = k; writeGate\(gateName\(STRETCH\), LOOKS\[0\]\.accent, LOOKS\[0\]\.paint\); \} \}/);
  assert.match(a, /document\.fonts\.ready\.then\(\(\) => \{ if \(el\.isConnected\) warm\(\); \}/);
  assert.match(a, /if \(was\) \{ el\.classList\.remove\('is-on'\); void el\.offsetWidth; \}/, 'the forced layout only for a banner still on');
  assert.match(c, /\.jw-arrive\.is-warm-anim \.jw-arrive-board \{ opacity: 0\.004; \}/);
  assert.match(read('tests/integration/jaywalk-lab.mjs'), /--docks/);
});

test('"MIA LEFT" names the leaver: a player who LEFT is gone from players/ — the view keeps the name + colour last seen (never "GHOST")', () => {
  const v = read('js/games/jaywalk/view.js');
  assert.match(v, /const playerOf = u => \{ const p = st\.players && st\.players\[u\]; if \(p && p\.name\) seenP\.set\(u, p\); return p \|\| seenP\.get\(u\) \|\| \{\}; \};/);
  assert.match(v, /const nameOf = u => String\(playerOf\(u\)\.name \|\| 'GHOST'\)\.toUpperCase\(\);/);
  assert.match(v, /colorOf: u => colorHex\(playerOf\(u\)\.color\)/);
});

test('LAST ONE STANDING takes HEAD TO HEAD\'s place (seen in the "BOB LEFT" shot: a leave 2 s after an out put both big cards on screen at once)', () => {
  assert.match(read('js/games/jaywalk/moments-view.js'), /function showLast\(lead, now\) \{\n    if \(last\) last\.remove\(\);\n    if \(h2h\) \{ h2h\.remove\(\); h2h = null; \}/);
});
