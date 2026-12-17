// FREEFALL — MAGMA B: THE 3-BOUNCE CRUMBLE (Dec 17 — docs/freefall.md "MAGMA B"; the owner: docs/games/plan.md "FREEFALL — MAGMA B").
// THE RULES (pure): a NEW row 'magma2' = 'magma' with the crumble on the 3RD bounce past 250 (bounce 1 cracks · bounce 2 cracks MORE · bounce
// 3 breaks — the blind drop stays); 'magma' is never changed in place: THE MAGMA GOLDEN RUNS (written from the engine BEFORE 'magma2' existed
// — crumbles + overdrives among them) replay byte for byte, as do MAGMA A's classic + deep ones · 'magma2' is the default · the daily
// switches to it at MAGMA_DAILY_AT (never 'magma') · a match keeps 'magma' only from a first GO before MAGMA2_MATCH_AT · REPLAY = LIVE ·
// THE HOLD + THE COPYCAT never take an honest run · THE CAP fits its worst run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, stepTo, turn, isOver, floorNow, logOf, resultOf } from '../js/games/freefall/engine.js';
import { RULE_SETS, RULES_DEFAULT, SLICES, BALL, GAP, RED, SAFE, MAX_SPIN, ruleSet } from '../js/games/freefall/tuning.js';
import { kindAtTick, sliceStart, sliceUnder, wrap, angDiff, floorAt } from '../js/games/freefall/tower-gen.js';
import { judgeRun } from '../js/games/freefall/replay.js';
import { makeBot, playBot, BOT_IDS } from '../js/games/freefall/bot.js';
import { MAGMA_DAILY_AT, newTryRules, tryRules } from '../js/games/freefall/legs.js';
import { matchRules, matchStart, MATCH_RULES, MATCH_RULES_OK, MAGMA_MATCH_AT, MAGMA2_MATCH_AT } from '../js/games/freefall/match.js';
import { botRun } from '../js/games/freefall/matchsim.js';
import { openTry } from '../api/_lib/freefall-tries.js';
import { dayStartAt } from '../js/core/streak.js';
import { ffTooPerfect } from '../js/core/match-report.js';
import { freefallMatch, copyScore, COPY } from '../api/_lib/freefall.js';
import { goldenCases, magmaCases, magmaStats, HUNTER, HUMAN_HUNTER } from './fixtures/freefall-golden.mjs';

const M = RULE_SETS.magma, M2 = RULE_SETS.magma2;

// ---- THE SCRIPT (freefall-magma.test.mjs's): before each landing, turn so the slice it WANTS is under the ball AT the landing
const mid = s => Math.floor((sliceStart(s) + sliceStart(s + 1)) / 2);
function flight(run, want, ev) {
  if (run.fl === 'od') { stepTo(run, run.nl, ev); return; }
  const L = run.nl, fl = floorNow(run), w = want(run);
  const ok = typeof w === 'function' ? w : (s, k) => k === (w === 'gap' ? GAP : w === 'red' ? RED : SAFE);
  let best = null;
  for (let s = 0; s < SLICES; s++) {
    if (!ok(s, kindAtTick(fl, s, L, run.R), fl)) continue;
    const d = angDiff(wrap(BALL - mid(s) - fl.twist), run.a);
    if (best === null || Math.abs(d) < Math.abs(best)) best = d;
  }
  let rest = best || 0;
  for (let t = Math.max(run.t + 1, run.ll + 1, run.mt); t < L && rest !== 0 && !isOver(run); t++) rest -= turn(run, t, rest > MAX_SPIN ? MAX_SPIN : rest < -MAX_SPIN ? -MAX_SPIN : rest, ev);
  stepTo(run, L, ev);
}
const play = (run, want, ev, until = () => false) => { for (let k = 0; k < 20000 && !isOver(run) && !until(run); k++) flight(run, want, ev); return run; };

test('MAGMA B — THE ROW: magma2 = magma with the crumble on the 3RD bounce past 250 — everything else the magma row\'s, bit for bit; the default for new runs; magma itself unchanged', () => {
  assert.equal(RULES_DEFAULT, 'magma2'); assert.equal(ruleSet('magma2'), M2);
  assert.deepEqual({ ...M2.crumble }, { from: 250, hits: 3 });
  assert.deepEqual({ ...M.crumble }, { from: 250, hits: 2 }, '\'magma\' is never changed in place');
  const { id: _a, crumble: _b, ...rest2 } = JSON.parse(JSON.stringify(M2)), { id: _c, crumble: _d, ...rest1 } = JSON.parse(JSON.stringify(M));
  assert.deepEqual(rest2, rest1, 'the tower, the darkness, OVERDRIVE, the modes, THE CEILING: the magma row\'s');
  assert.deepEqual([...MATCH_RULES], ['magma2']);
});

test('MAGMA B — THE GOLDEN RUNS: every MAGMA A \'magma\' run (4 bots + an overdrive HUNTER × 3 modes, holds too — crumbled runs + overdrives among them) replays BYTE FOR BYTE; the classic + deep ones too', () => {
  const J = JSON.parse(readFileSync(new URL('./fixtures/freefall-golden.json', import.meta.url), 'utf8'));
  assert.deepEqual(magmaCases(), J.magma, 'the magma runs: events, result, packed log, the judge — as MAGMA A played them');
  assert.deepEqual(goldenCases(), J.cases, 'the classic + deep runs');
  const st = magmaStats();
  assert.ok(st.some(c => c.crumbles >= 2), 'a golden magma run that CRUMBLED (the 2nd-bounce crumble past 250)');
  assert.ok(st.some(c => c.ods >= 1 && /great|human/.test(c.id)), 'a plain bot\'s run with an OVERDRIVE');
  assert.ok(st.some(c => c.ods >= 1 && c.crumbles >= 1), 'a run with both');
  assert.ok(J.magma.length >= 48);
});

test('THE 3-BOUNCE CRUMBLE: past 250 bounce 1 cracks (fb 1) · bounce 2 cracks MORE (fb 2) · bounce 3 breaks it (the floor counts, no bounce) — floor 250 and above never crack', () => {
  let checked = 0;
  for (let s = 0; s < 12 && checked < 4; s++) {
    const run = createRun({ seed: `c3-${s}`, mode: 'solo', rules: 'magma2' }), ev = [];
    play(run, () => 'gap', ev, r => r.floor >= 249 && r.fl !== 'od');
    if (isOver(run)) continue;
    while (run.floor <= M2.crumble.from && !isOver(run)) {
      const f = run.floor;
      if (run.fl === 'od') { stepTo(run, run.nl, ev); continue; }
      const n0 = ev.filter(e => e.e === 'bounce' && e.floor === f).length;
      play(run, () => 'safe', ev, r => r.floor !== f || ev.filter(e => e.e === 'bounce' && e.floor === f).length >= n0 + 4);
      assert.ok(!ev.some(e => e.e === 'crumble' || e.e === 'crack'), `floor ${f}: never cracked, never crumbled`);
      if (run.floor === f) play(run, () => 'gap', ev, r => r.floor !== f);
    }
    while (run.fl === 'od' && !isOver(run)) stepTo(run, run.nl, ev);
    if (isOver(run)) continue;
    play(run, () => 'safe', ev, r => !r.blaze && r.fl === 'fall');   // (spend the blaze: a lit one shatters solid ground)
    if (isOver(run) || run.floor <= M2.crumble.from || run.fl === 'od') continue;
    const f = run.floor, seq = [];
    for (let k = 1; k <= 3 && run.floor === f && !isOver(run); k++) {
      const n = ev.length, b0 = run.bounces;
      flight(run, () => 'safe', ev);
      const got = ev.slice(n).filter(e => (e.e === 'bounce' || e.e === 'crack' || e.e === 'crumble') && e.floor === f).map(e => e.e);
      seq.push(got.join('+'));
      if (k < 3 && run.floor === f) { assert.deepEqual(got, ['bounce', 'crack'], `floor ${f}, bounce ${k}: it cracks`); assert.equal(run.fb, k); assert.equal(run.bounces, b0 + 1); }
      if (k === 3) {
        assert.deepEqual(got, ['crumble'], `floor ${f}, bounce 3: it breaks (${seq.join(' · ')})`);
        assert.equal(run.floor, f + 1, 'the floor counts'); assert.equal(run.bounces, b0, 'the 3rd is no bounce'); assert.equal(run.fb, 0); assert.equal(run.crumbles, 1);
        assert.equal(resultOf(run).crumbles, 1);
        checked++;
      }
    }
  }
  assert.ok(checked >= 2, `${checked} three-bounce crumbles walked through`);
  // the SAME tower on 'magma' gives way on the 2nd
  const run = createRun({ seed: 'c3-0', mode: 'solo', rules: 'magma' }), ev = [];
  play(run, () => 'gap', ev, r => r.floor > 251 && r.fl === 'fall');
  play(run, () => 'safe', ev, r => !r.blaze && r.fl === 'fall');
  const f = run.floor;
  play(run, () => 'safe', ev, r => r.floor !== f);
  assert.ok(isOver(run) || ev.filter(e => e.e === 'bounce' && e.floor === f).length <= 1, '\'magma\': one bounce, then the crumble');
});

test('THE 3-BOUNCE CRUMBLE\'s landing is BLIND: the ball drops onto whatever is below — red there is OUT; the judge agrees', () => {
  let found = 0;
  for (let s = 0; s < 60 && found < 3; s++) {
    const run = createRun({ seed: `cb3-${s}`, mode: 'solo', rules: 'magma2' }), ev = [];
    play(run, () => 'gap', ev, r => r.floor > 251 && r.fl === 'fall');
    play(run, () => 'safe', ev, r => !r.blaze && r.fl === 'fall');
    if (isOver(run) || run.floor <= M2.crumble.from || run.fl === 'od') continue;
    const f = run.floor, lower = floorAt(run.h, f + 1, M2);
    // the slice it bounces on three times, with red below it when the 3rd bounce drops it (no move after the 1st: the same slice)
    const deadly = (s1, k, fl) => {
      if (k !== SAFE) return false;
      const a = wrap(BALL - mid(s1) - fl.twist);
      return kindAtTick(lower, sliceUnder(a, lower.twist), run.nl + 2 * M2.bounce + M2.fall, M2) === RED;
    };
    flight(run, () => deadly, ev);
    if (run.floor !== f || isOver(run) || run.fb !== 1) continue;
    stepTo(run, run.nl, ev);
    if (run.fb !== 2 || run.floor !== f) continue;
    const t3 = run.nl; stepTo(run, t3, ev);
    if (!ev.some(e => e.e === 'crumble' && e.floor === f)) continue;
    stepTo(run, t3 + M2.fall, ev);
    assert.equal(run.st, 'out'); assert.equal(run.cause, 'red', `cb3-${s}: crumbled through floor ${f} onto red — OUT`);
    const j = judgeRun({ seed: run.seed, mode: 'solo', log: logOf(run), rules: 'magma2' });
    assert.ok(j.ok && j.cause === 'red' && j.floor === f + 1, 'the judge agrees');
    found++;
  }
  assert.ok(found >= 1, `blind 3rd-bounce landings onto red found: ${found}`);
});

test('REPLAY = LIVE on magma2: every bot + the hunter in every mode — the judge\'s answer = the phone\'s run (crumbles + overdrives among them)', () => {
  let ods = 0, crumbles = 0;
  for (const mode of ['solo', 'match', 'daily']) for (const id of [...BOT_IDS, 'hunter']) for (let i = 0; i < 20; i++) {
    const seed = `rl2-${mode}-${id}-${i}`, run = createRun({ seed, mode, rules: 'magma2' });
    playBot(run, makeBot(id === 'hunter' ? HUNTER : id, seed));
    const r = resultOf(run), j = judgeRun({ seed, mode, log: logOf(run), rules: 'magma2' });
    assert.ok(j.ok, `${seed}: ${j.why}`);
    for (const k of ['floor', 'tick', 'end', 'cause', 'bounces', 'shatters', 'blazes', 'bestRun', 'moves']) assert.equal(j[k], r[k], `${seed} ${k}`);
    assert.equal(j.rules, 'magma2'); assert.equal(j.ods || 0, r.ods || 0); assert.equal(j.crumbles || 0, r.crumbles || 0);
    ods += r.ods || 0; crumbles += r.crumbles || 0;
  }
  assert.ok(ods > 20 && crumbles >= 3, `${ods} overdrives · ${crumbles} crumbles in 300 runs`);
});

test('THE DAILY: \'deep\' until MAGMA_DAILY_AT, then \'magma2\' — never \'magma\'; the server writes the DAY\'s set at START', () => {
  for (const [day, rs] of [['d20261217', 'deep'], ['d20261220', 'deep'], ['d20261221', 'magma2'], ['d20270104', 'magma2']]) {
    assert.equal(newTryRules(dayStartAt(day)), rs, `${day} → ${rs}`);
    const now = dayStartAt(day) + 3_600_000, r = openTry(null, { uid: 'u1', now, startedAt: now, dayAt: dayStartAt(day) });
    assert.equal(r.record.t[0].rs, rs); assert.equal(tryRules(r.record.t[0]), rs);
  }
  assert.equal(newTryRules(MAGMA_DAILY_AT - 1), 'deep'); assert.equal(newTryRules(MAGMA_DAILY_AT), 'magma2');
});

test('THE MATCH: magma2 for every new match; a first GO before MAGMA2_MATCH_AT naming magma keeps it (a match running at the deploy); after it a phone naming magma is refused like deep — never the match', () => {
  assert.ok(MAGMA2_MATCH_AT > MAGMA_MATCH_AT && MAGMA2_MATCH_AT <= Date.UTC(2026, 11, 18, 6), 'the switch: this deploy + a margin');
  const before = MAGMA2_MATCH_AT - 60_000, after = MAGMA2_MATCH_AT + 60_000;
  assert.equal(matchRules({ A: { go: before, rs: 'magma' }, B: { go: before + 9, rs: 'magma2' } }), 'magma', 'running at the deploy: keeps magma');
  assert.equal(matchRules({ A: { go: after, rs: 'magma' }, B: { go: after + 9, rs: 'magma2' } }), 'magma2', 'a new match: magma2, whoever went first');
  assert.equal(matchRules({ A: { go: before, rs: 'magma2' } }), 'magma2');
  assert.equal(matchRules({ A: { go: after, rs: 'deep' } }), 'magma2');
  assert.ok(MATCH_RULES_OK('magma2') && MATCH_RULES_OK('magma', before) && !MATCH_RULES_OK('magma', after) && !MATCH_RULES_OK('magma'));
  // a magma2 match's node on an old phone's 'magma' set is ITS refusal ('rules'), never the match's
  const S = matchStart('MB2', 'mm', { A: { go: after, rs: 'magma2' } });
  assert.equal(S.rs, 'magma2');
});

test('THE HOLD + THE COPYCAT on honest magma2: no bot is ever held (4 bots + a human-paced overdrive hunter × solo / match / daily); honest rooms of 8 are never a copy', () => {
  // (the HUNTER — always looking ahead, daring any gap a third of a turn off — plays like THE PERFECT SCRIPT: it may cross the 40 line, as
  //  any script does; the HUMAN hunter is MAGMA A's human-paced what-if)
  let n = 0;
  for (const mode of ['solo', 'match', 'daily']) for (const id of [...BOT_IDS, 'hhunter']) for (let i = 0; i < 30; i++) {
    const run = createRun({ seed: `mh2-${mode}-${id}-${i}`, mode, rules: 'magma2' });
    playBot(run, makeBot(id === 'hhunter' ? HUMAN_HUNTER : id, `m2${i}`));
    const r = resultOf(run), row = { f: r.floor, b: r.bounces, br: r.bestRun, od: r.ods, sb: r.slamBounces };
    assert.equal(ffTooPerfect(row), false, `${mode} ${id} #${i}: ${JSON.stringify(row)}`);
    n++;
  }
  assert.equal(n, 450);
  const G0 = MAGMA2_MATCH_AT + 86_400_000;
  for (let m = 0; m < 6; m++) {
    const matchId = `h2${m}`, S = matchStart('MB2C', matchId, { b0: { go: G0, rs: 'magma2' } }), nodes = {}, uids = [];
    assert.equal(S.rs, 'magma2');
    for (let k = 0; k < 8; k++) {
      const B = botRun(S.seed, k, { bot: ['great', 'great', 'good', 'human', 'great', 'good', 'human', 'sloppy'][k], rules: 'magma2' });
      nodes[B.uid] = { go: G0 + k, rs: 'magma2', c: Object.fromEntries(B.chunks.map((ch, i) => [i, { s: ch.s, at: Math.round(S.playAt + ch.at * 1000 / 60) }])), e: B.end.e }; uids.push(B.uid);
    }
    const R = freefallMatch({ code: 'MB2C', matchId, uids, nodes });
    for (const u of uids) assert.notEqual(R.game.results[u].bad, 'copy', `room ${m}: ${u} is never a copy`);
  }
  assert.deepEqual(COPY, { run: 30, tol: 24, min: 60, share: 0.9 }, 'the lines unchanged'); assert.equal(typeof copyScore, 'function');
});

test('THE CAP on magma2: the worst honest run (30:00, a move every tick it is allowed) as a phone sends it fits 8,000 chunks × 200 characters, and the judge takes it', async () => {
  const { worstRun, cutsFlush, chunksOf, shapeOf } = await import('./integration/kit/ff-cap.mjs');
  const { judgeMatch, CLOCK } = await import('../js/games/freefall/proof.js');
  const g0 = MAGMA2_MATCH_AT + 86_400_000, S = matchStart('CAPM2', 'mg2', { A: { go: g0, rs: 'magma2' } });
  assert.equal(S.rs, 'magma2');
  const run = worstRun(S.seed, 'match', 'magma2'), c = chunksOf(run, cutsFlush(run), S.playAt), sh = shapeOf(c);
  assert.equal(run.st, 'cap');
  assert.ok(sh.n <= CLOCK.chunks && sh.longest <= CLOCK.chunkMax, JSON.stringify(sh));
  const v = judgeMatch({ seed: S.seed, node: { go: g0, rs: 'magma2', c }, playAt: S.playAt, rules: S.rs });
  assert.ok(v.ok && v.floor === run.floor, JSON.stringify(v));
  console.log(`[magma2 cap] the worst magma2 run: ${run.lt.length} moves · floor ${run.floor} · ${run.ods} overdrives · ${run.crumbles || 0} crumbles · ${sh.n} chunks · longest ${sh.longest} characters (THE CAP: ${CLOCK.chunks} × ${CLOCK.chunkMax})`);
});

test('THE MAGMA RUMBLE plays ONLY in HEAR THE HARBOR (the music off, the beds on) from floor 250 — never MUSIC ON, never ALL OFF, never before 250 or off a live run', async () => {
  const { magmaBedOn, MAGMA_BED, SOUNDS } = await import('../js/games/freefall/sounds.js');
  const { SOUND_TABLE, soundRow } = await import('../js/audio/sound-state.js');
  assert.equal(MAGMA_BED.from, 250);
  assert.equal(magmaBedOn(SOUND_TABLE.music, 250), true, 'HEAR THE HARBOR, floor 250');
  assert.equal(magmaBedOn(SOUND_TABLE.music, 400), true);
  assert.equal(magmaBedOn(SOUND_TABLE.on, 300), false, 'never with MUSIC ON');
  assert.equal(magmaBedOn(SOUND_TABLE.all, 300), false, 'never ALL OFF');
  assert.equal(magmaBedOn(SOUND_TABLE.music, 249), false, 'not before the core');
  assert.equal(magmaBedOn(SOUND_TABLE.music, 300, false), false, 'not off a live run (held, over, watching)');
  assert.equal(magmaBedOn(soundRow({ musicOff: true }), 260), true); assert.equal(magmaBedOn(soundRow({ musicOff: true, sfxOff: true }), 260), false); assert.equal(magmaBedOn(soundRow({ muted: true }), 260), false); assert.equal(magmaBedOn(soundRow({}), 260), false);
  // the two files are LATE (fetched once a run is deep — never at the game's start) and ship
  assert.deepEqual(SOUNDS.filter(s => s.late).map(s => s.id), ['seabed-crack', 'magma-rumble']);
  const sfx = readFileSync(new URL('../js/games/freefall/sfx.js', import.meta.url), 'utf8');
  assert.match(sfx, /const EARLY = SOUNDS\.filter\(s => !s\.late\)/); assert.match(sfx, /export function fetchSounds\(list = EARLY\)/);
  assert.match(sfx, /!pageQuiet\(\) && magmaBedOn\(soundRow\(settings\), floor, live === true\)/, 'a page that holds the music off itself never plays it');
  assert.match(sfx, /src\.loopStart = MAGMA_BED\.at; src\.loopEnd = MAGMA_BED\.at \+ MAGMA_BED\.loop;/, 'the seamless 12 s window');
});

test('THE CUES: the crust\'s crack once as the ball reaches 250 (it takes the arrival\'s place) · a 3-bounce floor\'s 2nd crack is its own (louder, lower)', async () => {
  const { cuesOf } = await import('../js/games/freefall/sounds.js');
  const ids = ev => cuesOf(ev).map(c => c.id);
  assert.deepEqual(ids([{ e: 'fall', floor: 250, clean: 0, t: 1 }]), ['seabed-crack', 'whoosh']);
  assert.deepEqual(ids([{ e: 'fall', floor: 250, clean: 0, t: 1, od: 1 }]), ['seabed-crack'], 'a slam through 250: the crack, no whoosh');
  assert.deepEqual(ids([{ e: 'fall', floor: 251, clean: 0, t: 1 }]), ['whoosh']);
  const c1 = cuesOf([{ e: 'crack', floor: 260, t: 1, n: 1 }])[0], c2 = cuesOf([{ e: 'crack', floor: 260, t: 1, n: 2 }])[0], c0 = cuesOf([{ e: 'crack', floor: 260, t: 1 }])[0];
  assert.ok(c2.vol > c1.vol && c2.rate < c1.rate && c0 === c1, 'the 2nd crack: louder + lower; a magma crack (no n) = the 1st');
});

test('THE BREAKTHROUGH + THE MAGMA CORE are a VIEW only: the engine\'s events never change (THE MAGMA CORE is no rules area) — the look never writes the run', () => {
  const br = readFileSync(new URL('../js/games/freefall/breaks.js', import.meta.url), 'utf8');
  assert.doesNotMatch(br, /\brun\.[a-zA-Z_]+\s*(=(?!=)|\+\+|--|\+=|-=)/, 'breaks.js never writes the run');
  assert.doesNotMatch(br, /from '\.\/engine\.js'|from '\.\/tuning\.js'/, 'the breakthroughs import no rules');
  const lg = readFileSync(new URL('../js/games/freefall/logic.js', import.meta.url), 'utf8');
  assert.match(lg, /export const areaIndex = floor => indexIn\(AREAS, floor\);/, 'the rules\' area index never holds THE MAGMA CORE');
  assert.match(readFileSync(new URL('../js/games/freefall/engine.js', import.meta.url), 'utf8'), /import \{ areaIndex \} from '\.\/logic\.js';/);
  // the shaders: the crumble's two crack stages + the dim veins (bright + wide + pulsing vs dim + thin)
  const fx = readFileSync(new URL('../js/games/freefall/night-fx.js', import.meta.url), 'utf8'), dfx = readFileSync(new URL('../js/games/freefall/day-fx.js', import.meta.url), 'utf8');
  assert.match(fx, /amb2 = step\(2\.5, vF\.z\)/); assert.match(dfx, /amb2 = step\(2\.5, vF\.z\)/);
  assert.match(fx, /col = mix\(col, rimHue \* 0\.5, vein \* 0\.5 \* \(1\.0 - step\(1\.5, vF\.z\)\)\);/, 'the veins dim, under the cracks');
  assert.match(fx, /float mg = step\(vW\.y, uMagY\) \* \(1\.0 - red\);/, 'obsidian never on red');
});

test('WHAT\'S NEW — THE KIT\'s sheet, reusable: seen PER GAME + UPDATE ID (a new id shows it once more), safe when storage fails; FREEFALL\'s: "UPDATED · DEC 17", OVERDRIVE only, its memory everywhere it is asked', async () => {
  const { wnSeen, wnMark, wnMemory } = await import('../js/games/kit/whats-new.js');
  const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
  const S = mem();
  assert.equal(wnSeen('freefall', 'magma-b', S), false);
  assert.equal(wnMark('freefall', 'magma-b', S), true); assert.equal(wnSeen('freefall', 'magma-b', S), true);
  assert.equal(wnSeen('freefall', 'magma-c', S), false, 'a NEW update id shows it once more');
  assert.equal(wnSeen('sideways', 'magma-b', S), false, 'per GAME');
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.equal(wnSeen('freefall', 'x', broken), true, 'storage that fails = seen (never a sheet every visit)'); assert.equal(wnMark('freefall', 'x', broken), false);
  assert.equal(wnSeen('freefall', 'x', null), true);
  const M = wnMemory('freefall', 'magma-b', S); assert.equal(M.seen(), true);
  const W = await import('../js/games/freefall/whatsnew.js');
  assert.equal(W.WN_ID, 'magma-b'); assert.equal(W.WN_DATE, 'DEC 17');
  const words = JSON.stringify(W.WN_LINES);
  assert.match(words, /10 FLOORS/); assert.match(words, /5 FLOORS/); assert.doesNotMatch(words, /250|crumbl|magma|core/i, 'nothing of floor 250 / the core / the crumbling');
  for (const f of ['js/games/freefall/view.js', 'js/games/freefall/daily-run.js']) assert.match(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), /localStorage\.getItem\('ns:wn:freefall'\) === 'magma-b'/, `${f}: the memory is the kit's key + this update's id`);
  assert.match(readFileSync(new URL('./integration/kit/puppeteer.mjs', import.meta.url), 'utf8'), /localStorage\.setItem\('ns:wn:freefall', 'magma-b'\)/, 'every test phone has seen it');
  const src = readFileSync(new URL('../js/games/freefall/whatsnew.js', import.meta.url), 'utf8');
  assert.match(src, /prefers-reduced-motion: reduce/); assert.match(src, /cancelAnimationFrame\(raf\)/); assert.match(src, /new ResizeObserver/);
  assert.doesNotMatch(src.slice(src.indexOf('function draw')), /getBoundingClientRect|clientWidth|offsetWidth/, 'no layout read in the frame');
});
