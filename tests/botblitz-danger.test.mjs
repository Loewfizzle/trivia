// BOT BLITZ — THE WARNING (P4C; docs/botblitz.md "THE WARNING"): RED = a hit on him ends the run, BLUE = the army saves him. The rules' own answer, what is shown of it, the heart + the pulse, the one line.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDanger, beatOf, NONE, RED, BLUE, BLUE_LATE, FLIP_GAP, SINK_AT, SINK, BEAT_S, FIRST_S, LINE, SAY_S, SAY_GAP } from '../js/games/botblitz/danger.js';
import { createRun, step, steer, isOver, warnOf } from '../js/games/botblitz/engine.js';
import { createHuman } from '../js/games/botblitz/bot.js';
import { createEars } from '../js/games/botblitz/ears.js';
import { CUES } from '../js/games/botblitz/cues.js';
import { SET } from '../js/games/botblitz/sfx-set.js';
import { DIGIT_RED, DIGIT_BLUE } from '../js/games/botblitz/look.js';
import { SAVE, SHIELD, MEGA, SUB, DIV, STEEL, BY } from '../js/games/botblitz/tuning.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), code = f => read(`js/games/botblitz/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const at = o => ({ cr: 1, saves: 0, count: 120, n0: 0, things: [], sp: 0, sp2: 0, dk: 0, sf: 0, boss: null, ...o });

test('THE RULES\' OWN ANSWER: 199 bots = red, 200 + 201 = blue; one save a run (P4F): once it is used, red whatever he has; whole, a SHIELD, MEGA BOT or a stop = nothing', () => {
  assert.deepEqual([199, 200, 201].map(count => warnOf(at({ count }))), [1, 2, 2]); assert.deepEqual([0, 1].map(saves => warnOf(at({ count: 900, saves }))), [2, 1]); assert.deepEqual([0, 1].map(saves => warnOf(at({ saves }))), [1, 1]);
  for (const o of [{ cr: 0 }, { sp: SHIELD }, { sp2: SHIELD }, { sp: MEGA }, { dk: 5 }]) for (const count of [1, 199, 200, 900]) assert.equal(warnOf(at({ ...o, count })), 0);
  assert.equal(warnOf(at({ count: 190, n0: 230 })), 1, 'by the bots he has NOW: those he had as the tick began save nobody in the next one'); assert.equal(SAVE.need, 200);
});

test('RED FROM THE CRACK ON, in its three seconds of peace too; blue comes at most 0.3 s late and only when it stays, red at once; around 200 nothing flickers', () => {
  const D = createDanger(); assert.equal(D.shown(), NONE); D.tick(at({ sf: 180 })); assert.equal(D.shown(), RED); assert.ok(BLUE_LATE <= 18);
  for (let i = 1; i < BLUE_LATE; i++) { assert.equal(D.tick(at({ count: 200 })), false); assert.equal(D.shown(), RED); } assert.equal(D.tick(at({ count: 200 })), true, 'the one quiet sound'); assert.equal(D.shown(), BLUE);
  D.tick(at({ count: 199 })); assert.equal(D.shown(), RED, 'at once'); let turns = 0, was = RED; for (let i = 0; i < 600; i++) { D.tick(at({ count: 198 + i % 5 })); if (D.shown() !== was) { turns++; was = D.shown(); } } assert.equal(turns, 0, 'a count that jumps round 200 stays red');
  // (the sound + the flash: at most once in five seconds)
  const E = createDanger(); let told = 0; for (let i = 0; i < 1200; i++) if (E.tick(at({ count: i % 60 < 20 ? 150 : 260 }))) told++; assert.ok(told >= 3 && told <= 1200 / FLIP_GAP, `${told}`); assert.ok(FLIP_GAP >= 300);
  // (cracked with enough bots: blue from its first moment)
  const F = createDanger(); F.tick(at({ count: 0, cr: 0 })); F.tick(at({ count: 260 })); assert.equal(F.shown(), BLUE);
});

test('WHOLE RUNS of both players: he NEVER dies of a hit while it shows blue (a gate is a choice, not a hit); every save came out of blue or out of a hit that began with enough bots', () => {
  let ends = 0, blue = 0, red = 0; const bad = [];
  for (const [who, o, n] of [['BEN', { noise: 0.5, late: 5, blind: 0, rate: 150 }, 26], ['human', {}, 26]]) for (let r = 0; r < n; r++) {
    const run = createRun({ seed: `hunt-${r}` }), H = createHuman({ who: '', ...o }), D = createDanger(), ev = [];
    while (!isOver(run) && run.t < 36000) {
      const was = D.shown(); steer(run, H(run)); ev.length = 0; step(run, ev); const out = ev.find(e => e.k === 'out');
      if (out && out.by !== SUB && out.by !== DIV) { ends++; if (was !== RED) bad.push(`${who} ${r}: ended by ${out.by} while it showed ${was}`); } D.tick(run, ev); if (D.shown() === BLUE) blue++; else if (D.shown() === RED) red++;
      if (D.shown() === BLUE && !ev.some(e => e.k === 'save') && run.sf === 0) assert.equal(warnOf(run), 2); if (run.cr && !run.dk && run.sp !== MEGA && run.sp !== SHIELD && run.sp2 !== SHIELD && !isOver(run)) assert.notEqual(D.shown(), NONE, 'cracked: it always says which');
    }
  }
  assert.deepEqual(bad, []); assert.ok(ends > 45 && blue > 3000 && red > 20000, `${ends} ${blue} ${red}`);
});

test('THE HEART + THE PULSE only in red, together: 0.95 s a beat, 20 – 60 % strong, half of it after six seconds, full again when red begins anew; steady with reduced motion; off at the edges while THE BOSS\'s laser warns or burns', () => {
  const D = createDanger(); D.tick(at({ count: 300 })); assert.equal(D.heart(), 0); assert.equal(D.edge(), 0); assert.equal(D.ring(), 0); D.tick(at({ cr: 0 })); assert.equal(D.heart(), 0);
  D.tick(at({})); assert.equal(D.heart(), 1); let lo = 1, hi = 0; const E = []; for (let i = 0; i < 300; i++) { D.tick(at({})); D.frame(1 / 60); const e = D.edge(); E.push(e); lo = Math.min(lo, e); hi = Math.max(hi, e); } assert.ok(lo >= 0.19 && lo < 0.22 && hi > 0.57 && hi <= 0.601, `${lo} ${hi}`);
  const tops = E.map((e, i) => i).filter(i => i && E[i] > 0.55 && E[i] >= E[i - 1] && E[i] > (E[i + 1] || 0)); for (let i = 1; i < tops.length; i++) assert.ok(Math.abs((tops[i] - tops[i - 1]) / 60 - BEAT_S) < 0.02, `${tops}`); assert.ok(tops.length >= 4);
  assert.equal(new Set(Array.from({ length: 90 }, () => { D.frame(1 / 60); return D.edge(true); })).size, 1, 'a steady glow');
  const L = D.edge(true); D.tick(at({ boss: { lz: 1, c1: 0 } })); assert.equal(D.edge(), 0); assert.ok(D.ring() >= 0 && D.heart() > 0); D.tick(at({ boss: { lz: 2, c1: 0 } })); assert.equal(D.edge(true), 0); D.tick(at({})); assert.equal(D.edge(true), L);
  for (let i = 0; i < SINK_AT + SINK; i++) D.tick(at({})); assert.equal(D.heart(), 0.5); assert.equal(D.shown(), RED, 'the digits stay red'); D.tick(at({ cr: 0 })); D.tick(at({})); assert.equal(D.heart(), 1);
  // (the loop itself: two beats of 0.95 s, cut so that the third one comes in time)
  assert.deepEqual(SET['alone-heart'].loop, [0.1, 2 * BEAT_S]); assert.equal(beatOf(0), 0); assert.ok(beatOf(FIRST_S + 0.05) > 0.99); assert.ok(Math.abs(beatOf(FIRST_S + 0.3) - beatOf(FIRST_S + 0.3 + BEAT_S)) < 1e-9);
  // (the ears: the heart is the warning's, whatever else cracks)
  const said = {}, ear = createEars((n, e) => { said[n] = e && e.on; }), run = createRun({ seed: 'ears' }); run.count = 120; const hear = () => ear.hear(run, [], { count: run.count, shots: run.shots }); hear(); assert.equal(said[CUES.HEART], 0); run.cr = 1; hear(); assert.equal(said[CUES.HEART], 1); run.count = 400; for (let i = 0; i <= BLUE_LATE; i++) hear(); assert.equal(said[CUES.HEART], 0); assert.ok(CUES.SAFE in said);
});

test('ONE LINE AT A TIME: DON\'T GET HIT! for two seconds as red begins, at most once in ten, gone at once when he turns blue; then SAFE AT 200 BOTS (only while the save is left) · NO SAVES LEFT · 1 SAVE LEFT; a loss, BOTS SAVED YOU! + THE BOSS\'s words go first', () => {
  const D = createDanger(), go = (o, s, busy = false) => { const L = []; for (let i = 0; i < s * 60; i++) { D.tick(at(o)); D.frame(1 / 60); L.push(D.line(1 / 60, busy)); } return L; }, only = L => [...new Set(L)];
  const a = go({}, 3); assert.deepEqual(only(a), [LINE.HIT, LINE.SAFE]); assert.ok(Math.abs(a.filter(i => i === LINE.HIT).length / 60 - SAY_S) < 0.05); assert.deepEqual(only(go({ count: 300 }, 0.5).slice(BLUE_LATE + 1)), [LINE.ONE]); assert.deepEqual(only(go({ count: 300, saves: 1 }, 0.2)), [LINE.OUT], 'used: 300 bots save nobody'); go({ count: 300 }, 0.5);
  assert.deepEqual(only(go({}, 1)), [LINE.SAFE], 'not again within ten seconds'); go({ cr: 0 }, SAY_GAP); assert.equal(go({ cr: 0 }, 0.1)[0], -1); assert.deepEqual(only(go({ saves: 1, count: 900 }, 3)), [LINE.HIT, LINE.OUT]); go({ cr: 0 }, SAY_GAP);
  assert.deepEqual(only(go({}, 1, true)), [-1], 'something else is being said'); assert.equal(go({}, 0.1)[0], LINE.HIT, 'then it comes'); go({ count: 300 }, 0.3); assert.deepEqual(only(go({ count: 300 }, 0.1)), [LINE.ONE], 'blue: gone at once'); go({ cr: 0 }, SAY_GAP); go({}, 4, true); assert.deepEqual(only(go({}, 0.2)), [LINE.SAFE], 'too late to be of use');
  assert.match(code('view.js'), /labels\.line\(danger && s\.run \? danger\.line\(dt, labels\.busy\(\) \|\| sv\.on \|\| !!s\.said \|\| saidT < 1\.7/); assert.match(code('stage.js'), /F\.said = shoutAt > 0/);
  const A = code('atlas.js'), say = new Function('SAVE', `return ${A.match(/SAY = (\[.*?\)\]), sayAt/)[1]}`); assert.deepEqual(say(SAVE), ['DON’T GET HIT!', 'SAFE AT 200 BOTS', 'NO SAVES LEFT', '1 SAVE LEFT']); assert.deepEqual(say({ need: 200, most: 2 }).slice(3), ['1 SAVE LEFT', '2 SAVES LEFT'], 'the words follow the rules'); assert.deepEqual([say(SAVE)[LINE.HIT], say(SAVE)[LINE.SAFE], say(SAVE)[LINE.OUT], say(SAVE)[LINE.ONE]], say(SAVE));
  // (every line has a place of its own on the picture of signs)
  const tall = Number(A.match(/TALL = (\d+)/)[1]), word = Number(A.match(/WORD_Y = (\d+)/)[1]), C = [0, 1, 2, 3, 4].map(i => (i < 2 ? [520, word + 2 + i * 98] : [(i % 2) * 512 + 8, word + 100 + (i >> 1) * 98])); assert.ok(A.includes('(i < 2 ? [4 * CW + 8, WORD_Y + 2 + i * 98] : [(i % 2) * 512 + 8, WORD_Y + 2 + (i >> 1) * 98 + 98])'));
  C.forEach(([x, y], i) => { assert.ok(x + 496 <= 1024 && y + 88 <= tall); if (i > 1) assert.ok(y >= word + 192, 'under the word BOTS'); C.forEach(([u, v], j) => { if (j < i) assert.ok(Math.abs(u - x) >= 496 || Math.abs(v - y) >= 88, `${i} on ${j}`); }); });
});

test('THE COUNT\'S COLOUR IS THE WARNING\'S ALONE: no loss + no gain ever tints the digits or the frame; both colours read on the dark plate; the cracks are filled dark', () => {
  const v = code('view.js'), h = v.slice(v.indexOf('broke = over > 0'), v.indexOf('hud.special(sp')); assert.doesNotMatch(v, /\btint\b/); assert.match(h, /n = warn === SAVED \? DIGIT_BLUE : warn === DEADLY \|\| over > 0 \? DIGIT_RED : WHITE/); assert.match(h, /e = warn === SAVED \? SAVE_C : warn === DEADLY \|\| over > 0 \? RED : TEAM/);
  assert.match(v, /function count\(from, to\) \{[^}]*if \(to > from\) bump = 1; else tagT = Math\.max\(tagT, 0\.8\);/, 'a gain bumps it, a loss shakes it');
  const lum = c => c.map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0), con = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05); for (const c of [DIGIT_RED, DIGIT_BLUE]) assert.ok(con(c, [0.03, 0.04, 0.12]) > 4.5);
  assert.match(code('hudgl.js'), /c = mix\(c, vec4\(uInk \* 0\.5, 1\.0\), cr \* out1\)/); assert.match(v, /edge\.renderOrder = 4\.9/, 'under the gates (5) + every number'); assert.equal(BY + STEEL > 0, true);
});
