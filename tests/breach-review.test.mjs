// BREACH — THE FABLE REVIEW (Dec 20 2026 — docs/games/passes/breach-review.md; the owner's decisions: docs/games/plan.md "BREACH — THE FABLE REVIEW"):
//   THE LAB NEVER PLAYS A REAL DAY'S CODE   the seed spaces (engine.js): a daily's seed is MARKED by the server; /breach-lab + /breach-test
//                                           refuse every marked seed — `?seed=`, a kept run, their own random draws
//   THE TICKET'S EYE IS AMBER               the iris = BREACH_IRIS (night · day) on the ticket + the share cards; the tubes stay the pair's blue
//   THE LATE GO                             a GO answer that lands after LAYER 01's playback began = the engine's own leave + return — never a blind code
//   THE JUDGE's FLOOR ON THE PHONE          two good taps closer than the server's floor are never written (the server refused the whole log)
//   THE PING                                SIGNAL LOST asks at once, never behind a checkpoint that hangs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONFIG, newRun, start, tap, advance, leave, back, codeOf, lengthOf, roundsOf, playMs, DAILY_SEED_BIT, dailySeedOf, isDailySeed, labSeedOf, labSeed } from '../js/games/breach/engine.js';
import { judgeLog, resultOf, LOG } from '../js/games/breach/daily.js';
import { TICKET_ART, TICKET_PATHS, TICKET_INK, BREACH_IRIS, contrastOf } from '../js/daily/ticket-art.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
/** a small seeded dice for the tests' own draws (never the engine's) */
const dice = seed => { let a = seed >>> 0; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a; }; };
/** a whole perfect run as the phone would log it (a tap every `gap` ms) → its events */
function perfect(seed, gap = 300, t0 = 1000) {
  const ev = [{ t: 'start', at: t0 }];
  let s = start(newRun(seed), t0);
  while (s.phase !== 'granted' && s.phase !== 'locked') {
    if (s.phase !== 'input') { s = advance(s, s.phase === 'line' ? s.at + CONFIG.lineMs : s.phase === 'clear' ? s.at + CONFIG.clearMs : s.at + playMs(lengthOf(s.round))); continue; }
    for (let i = s.idx; i < lengthOf(s.round); i++) { const at = s.last + gap; ev.push({ t: 'tap', k: s.code[i], at }); s = tap(s, s.code[i], at); }
  }
  return ev;
}

// ================================================================ THE LAB NEVER PLAYS A REAL DAY'S CODE
test('THE SEED SPACES: a daily\'s seed always carries the mark, a lab seed never — the two can not meet', () => {
  assert.equal(DAILY_SEED_BIT, 0x80000000);
  const next = dice(20261221);
  for (let i = 0; i < 5000; i++) {
    const raw = i < 8 ? [0, 1, 0x7fffffff, 0x80000000, 0xffffffff, 20261218, 2 ** 31 - 1, 12345][i] : next();
    const d = dailySeedOf(raw), l = labSeedOf(raw);
    assert.ok(Number.isInteger(d) && d >= 0x80000000 && d <= 0xffffffff && isDailySeed(d), `a day's seed is marked (${raw} → ${d})`);
    assert.ok(Number.isInteger(l) && l >= 0 && l < 0x80000000 && !isDailySeed(l), `a lab seed is never a daily's (${raw} → ${l})`);
    assert.equal(dailySeedOf(d), d, 'marking twice changes nothing');
    assert.notEqual(d, l);
  }
});
test('THE LAB REFUSES A DAY\'S SEED: `?seed=` on any marked seed — as it is, negative, wrapped past 2^32, as hex or a float — plays the lab\'s OWN random code instead', () => {
  const next = dice(7);
  for (let i = 0; i < 3000; i++) {
    const day = dailySeedOf(next()), own = next();
    for (const asked of [String(day), String(day - 2 ** 32), String(day + 2 ** 32), String(day + 3 * 2 ** 32), `0x${day.toString(16)}`, `${day}.0`, ` ${day} `]) {
      const r = labSeed(asked, own);
      assert.equal(r.refused, true, `?seed=${asked} (a day's code) is refused`);
      assert.ok(!isDailySeed(r.seed) && r.seed === labSeedOf(own), 'what plays instead is the lab\'s own draw');
      assert.notDeepEqual(codeOf(r.seed), codeOf(day), 'never the day\'s code');
    }
  }
  // the lab's own seeds still play: the checks' fixed one, 0, text that is no number (as before: seed 0), the top of its space
  assert.deepEqual(labSeed('20261218', 5), { seed: 20261218, refused: false });
  assert.deepEqual(labSeed('0', 5), { seed: 0, refused: false });
  assert.deepEqual(labSeed('abc', 5), { seed: 0, refused: false });
  assert.deepEqual(labSeed(String(0x7fffffff), 5), { seed: 0x7fffffff, refused: false });
  // no `?seed=`: the page's own random draw — never a daily's, whatever the dice give
  for (const raw of [0, 0x80000000, 0xffffffff, 0xdeadbeef]) { const r = labSeed(null, raw); assert.equal(r.refused, false); assert.ok(!isDailySeed(r.seed)); }
});
test('THE SERVER MARKS EVERY DAY IT MAKES, and the lab + the playtest take a seed only through the gate (as source)', () => {
  const srv = read('api/_lib/breach-daily.js'), lab = read('js/games/breach/lab.js');
  assert.match(srv, /const made = \{ v: DAILY_V, seed: dailySeedOf\(await dailySeed\(GAME, day\)\) \};/, 'the day\'s seed is made MARKED');
  assert.equal((srv.match(/await dailySeed\(/g) || []).length, 1, 'the day\'s seed is made in ONE place');
  assert.match(srv, /import \{ dailySeedOf \} from '\.\.\/\.\.\/js\/games\/breach\/engine\.js';/);
  // the lab: `?seed=` only through labSeed; the random draw through labSeed; a kept run on a marked seed is never replayed
  assert.equal((lab.match(/q\.get\('seed'\)/g) || []).length, 1, 'the page reads ?seed= in ONE place');
  assert.match(lab, /const ASKED = q\.has\('seed'\) \? labSeed\(q\.get\('seed'\), 0\) : null, FIXED = ASKED && !ASKED\.refused \? ASKED\.seed : null;/);
  assert.match(lab, /const freshSeed = \(\) => \(DAILY \? D\.seed >>> 0 : FIXED \?\? labSeed\(null, crypto\.getRandomValues\(new Uint32Array\(1\)\)\[0\]\)\.seed\);/);
  assert.match(lab, /if \(!r \|\| !Number\.isInteger\(r\.seed\) \|\| isDailySeed\(r\.seed\) \|\| !Array\.isArray\(r\.ev\) \|\| !r\.ev\.length\) return false;/, 'a planted kept run on a day\'s seed is dropped');
  assert.match(lab, /if \(ASKED && ASKED\.refused\) stage\.dataset\.seed = 'refused';/);
  // the page's query is never read in the daily (its seed is the server's)
  assert.match(lab, /const q = new URLSearchParams\(DAILY \? '' : location\.search\)/);
});
test('a MARKED seed is judged like any other: a whole perfect run on a day\'s seed = ACCESS GRANTED, 100 points', () => {
  for (const raw of [1, 20261221, 0x7fffffff]) {
    const seed = dailySeedOf(raw), j = judgeLog(seed, perfect(seed));
    assert.equal(j.ok, true); assert.equal(j.good, 150);
    assert.deepEqual([resultOf(j.state).granted, resultOf(j.state).points, resultOf(j.state).layer], [true, 100, roundsOf()]);
  }
});

// ================================================================ THE TICKET'S EYE IS AMBER
test('THE TICKET\'S EYE: the iris is AMBER (night · a deeper amber by day), the triangle + the lids stay the pair\'s blue ink, the slit stays dark', () => {
  const art = TICKET_ART.breach, css = read('css/daily.css'), share = read('js/games/breach/daily-share.js');
  assert.match(BREACH_IRIS.night, /^#[0-9a-f]{6}$/); assert.match(BREACH_IRIS.day, /^#[0-9a-f]{6}$/);
  assert.ok(art.includes(`<g class="br-iris"><circle cx="12" cy="14.9" r="2.15" style="fill:var(--br-iris, ${BREACH_IRIS.night});stroke:none"/>`), 'the iris: its own amber, never the ticket\'s ink');
  assert.ok(!/br-iris[^]*fill:var\(--tk\)/.test(art), 'the iris no longer takes the ink');
  assert.ok(art.includes('<path d="M12 13.45v2.9" style="stroke:#04121a;stroke-width:0.95"/>'), 'the slit: dark, over the iris');
  assert.ok(art.indexOf('<circle') < art.indexOf('M12 13.45'), 'the slit is drawn AFTER the iris (on top)');
  // the tubes (the triangle + the lids) are the house tubes in the ticket's ink — nothing of the iris in them
  assert.equal(TICKET_PATHS.breach, '<path d="M12 2.9l9.5 16.9H2.5z"/><path d="M6.4 14.9c3.5-4.3 7.7-4.3 11.2 0-3.5 4.3-7.7 4.3-11.2 0z"/>');
  assert.deepEqual(TICKET_INK.breach, TICKET_INK.highrise, 'the pair rule: HIGH RISE\'s blue');
  // the sheet carries the same two ambers (night the default, the day one under body[data-look="day"])
  assert.ok(css.includes(`.br-iris { --br-iris: ${BREACH_IRIS.night}; }`), 'css: the night amber');
  assert.ok(css.includes(`body[data-look="day"] .dy-art .br-iris, body[data-look="day"] .dy-sec-art .br-iris { --br-iris: ${BREACH_IRIS.day}; }`), 'css: the day amber — on the paper tickets only (the week sheet is dark in both looks: its mark keeps the night amber)');
  assert.ok(!/body\[data-look="day"\] \.br-iris \{/.test(css), 'never an unscoped day re-ink');
  // it reads: an amber hue (red > green > blue), clearly not the blue ink; by day ≥ 3 : 1 on the cream paper with the slit still darker on it
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  for (const c of [BREACH_IRIS.night, BREACH_IRIS.day]) { const [r, g, b] = rgb(c); assert.ok(r > g && g > b && r - b > 100, `${c} is amber`); }
  assert.ok(contrastOf(BREACH_IRIS.day, '#f4ecda') >= 3, 'the day amber reads on the cream paper');
  assert.ok(contrastOf(BREACH_IRIS.day, '#04121a') >= 4, 'the slit is still dark on the day amber');
  assert.ok(contrastOf(BREACH_IRIS.night, '#1b1331') >= 7, 'the night amber is bright on the night ticket');
  assert.ok(contrastOf(BREACH_IRIS.night, '#04121a') >= 7, 'the slit is the darkest thing in the eye');
  // SHARE TODAY's section + BREACH's own card draw the same iris
  assert.match(share, /import \{ inkOf, nameInkOf, BREACH_IRIS \} from '\.\.\/\.\.\/daily\/ticket-art\.js';/);
  assert.match(share, /const iris = day \? BREACH_IRIS\.day : BREACH_IRIS\.night;/);
  assert.match(share, /c\.fillStyle = iris; c\.beginPath\(\); c\.arc\(12, 14\.9, 2\.15, 0, Math\.PI \* 2\); c\.fill\(\);/);
  assert.ok(share.indexOf('c.fillStyle = iris') < share.indexOf("c.strokeStyle = '#04121a'"), 'the card\'s slit over its iris');
});

// ================================================================ THE LATE GO
test('THE LATE GO: an answer that lands after LAYER 01\'s playback began is the engine\'s own leave (from the start) + return — the judge takes it, LAYER 01 plays whole, the free return is used', () => {
  const seed = dailySeedOf(42), T = 5000;
  const s0 = start(newRun(seed), T);
  // on time (the boot, the line): nothing to do
  for (const late of [0, 400, CONFIG.bootMs + CONFIG.lineMs - 1]) assert.equal(advance(s0, T + late).phase, 'line', `${late} ms late: still before the code`);
  // late: the playback already runs — and past the tap clock the run would be LOCKED OUT before LAYER 01 was ever seen (the bug)
  assert.equal(advance(s0, T + CONFIG.bootMs + CONFIG.lineMs).phase, 'play');
  const gone = advance(s0, T + CONFIG.bootMs + CONFIG.lineMs + playMs(lengthOf(0)) + CONFIG.tapMs + 1);
  assert.deepEqual([gone.phase, gone.end], ['locked', 'clock'], 'a GO answered ~9.1 s late used to end the run by the clock, unseen');
  for (const late of [2400, 4000, 9500, 60_000]) {
    const now = T + late;
    let s = leave(s0, s0.t); assert.equal(s.phase, 'away');
    s = back(s, Math.max(s.t, now));
    assert.deepEqual([s.phase, s.round, s.at, s.returns], ['line', 0, now, 1], 'LAYER 01 from its line, NOW');
    const j = judgeLog(seed, [{ t: 'start', at: T }, { t: 'leave', at: T }, { t: 'back', at: now }], { elapsed: late + T });
    assert.equal(j.ok, true, 'the server\'s judge takes the log');
    assert.deepEqual([j.state.phase, j.state.round, j.state.returns], ['line', 0, 1]);
  }
  const lab = read('js/games/breach/lab.js');
  assert.match(lab, /if \(!document\.hidden && advance\(s0, now\)\.phase === 'line'\) set\(s0, now\);\n\s*else \{ push\(\{ t: 'leave', at: s0\.t \}, true\); set\(leave\(s0, s0\.t\), now\); returned\(\); \}/, 'late — or answered while the page is hidden: the leave from the start, the return once the page is seen');
  // NEVER BACK WHILE HIDDEN: a background tab, the signal back or a GO answered while the app is away — the round would replay unseen
  const ret = lab.slice(lab.indexOf('function returned() {'), lab.indexOf('const onVis ='));
  assert.match(ret, /if \(document\.hidden\) return;/, 'returned() waits for the page to be seen');
  assert.ok(ret.indexOf('if (document.hidden) return;') < ret.indexOf("push({ t: 'back', at }, true)"), '… before the return is written');
});

// ================================================================ THE JUDGE's FLOOR ON THE PHONE
test('THE JUDGE\'s FLOOR ON THE PHONE: two good taps closer than the server\'s floor are refused by the judge — dated the floor apart (what the phone now writes) the same run is taken', () => {
  const seed = dailySeedOf(9), code = codeOf(seed), t0 = 1000;
  const inputAt = t0 + CONFIG.bootMs + CONFIG.lineMs + playMs(lengthOf(0));
  const two = gap => [{ t: 'start', at: t0 }, { t: 'tap', k: code[0], at: inputAt + 400 }, { t: 'tap', k: code[1], at: inputAt + 400 + gap }];
  assert.deepEqual(judgeLog(seed, two(LOG.minGapMs - 10)), { ok: false, why: 'too_fast' }, 'two thumbs 30 ms apart: the server refuses the log');
  const j = judgeLog(seed, two(LOG.minGapMs));
  assert.equal(j.ok, true); assert.equal(j.good, 2);
  // a WRONG key right after a good one is never moved (the judge has no floor for it): the run ends there, as it must
  const w = judgeLog(seed, [{ t: 'start', at: t0 }, { t: 'tap', k: code[0], at: inputAt + 400 }, { t: 'tap', k: (code[1] + 1) % CONFIG.keys, at: inputAt + 405 }]);
  assert.equal(w.ok, true); assert.equal(w.state.end, 'wrong');
  const lab = read('js/games/breach/lab.js'), run = read('js/games/breach/daily-run.js');
  assert.match(lab, /if \(DAILY && D\.minGap > 0 && next\.end !== 'wrong' && t - lastGood < D\.minGap\) \{ t = lastGood \+ D\.minGap; next = tap\(s, k, t\); \}\n\s*if \(next\.end !== 'wrong'\) lastGood = t;\n\s*push\(\{ t: 'tap', k, at: t \}\);/);
  assert.match(lab, /lastGood = -1e15; dark\(\);/, 'a new run starts with no last tap');
  assert.match(run, /minGap: LOG\.minGapMs \}/, 'the floor is the judge\'s own number');
});

// ================================================================ THE PING
test('THE PING (SIGNAL LOST): asked at once and capped — never queued behind a checkpoint in flight; a refusal still counts as heard', () => {
  const run = read('js/games/breach/daily-run.js');
  const send = run.slice(run.indexOf('function send(evs, kind)'), run.indexOf('function run(job0)'));
  assert.ok(send.indexOf("if (kind === 'ping') return capped(ctx.judge.checkpoint(add), PING_MS)") > 0, 'the ping goes out by itself');
  // … and SUPERSEDES the try in flight (the reviewer: else the next cleared layer's checkpoint queued behind the hanging one — the gate shut again on a healthy line)
  assert.match(send, /sentLog = add; if \(pinged\) pinged\(add\); return true;/);
  const loop = run.slice(run.indexOf('function run(job0)'), run.indexOf('/** the run ended'));
  assert.match(loop, /const over = new Promise\(res => \{ pinged = log => \{ if \(log === job\.add \|\| log\.startsWith\(`\$\{job\.add\},`\)\) res\('ping'\); \}; \}\);/, 'a ping whose log holds the try\'s ends it');
  assert.match(loop, /const how = await Promise\.race\(\[done, over\]\);/);
  // (PHONE BEHAVIOUR — BUG HUNT, Dec 23: the END never stands in that queue — it is OWED until the server answers it; e2e-phone-dailies.mjs end- / left- / gone-breach)
  assert.ok(send.indexOf("if (kind === 'end')") > 0 && send.indexOf("if (kind === 'end')") < send.indexOf('if (sending) { queued = job; return; }'), 'the end goes out by itself');
  assert.match(send, /owe\(\{ uid: ctx\.uid, day, add, at: Date\.now\(\) \}\);\s*return landOwed\(ctx\.uid\)/);
  // A RESYNC IS A NEW GENERATION: an older run's late answer is ignored — never two restarts, never a stale out_of_step closing the new game
  assert.match(loop, /function resync\(\) \{ gen\+\+; queued = null; pinged = null;/);
  assert.match(loop, /if \(job\.gen !== gen\) break;/);
  assert.match(send, /if \(g0 !== gen\) return false;/);
  assert.ok(send.indexOf("if (kind === 'ping')") < send.indexOf('if (sending) { queued = job; return; }'), '… before the queue');
  assert.match(run, /const PING_MS = 4000;/);
  assert.match(run, /const heard = e => !!e && e\.status >= 400 && e\.status < 500;/);
  assert.match(run, /if \(heard\(e\)\) \{ console\.warn\('\[breach daily\] checkpoint refused', c\); ok = true; break; \}/);
});
