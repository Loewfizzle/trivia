// SIDEWAYS — FIX B, THE LOOK (docs/games/passes/sideways-fixb.md): the pure halves + the wiring read off the source.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HINT, hintFor, learnRun } from '../js/games/sideways/lines.js';
import { runOf } from '../js/games/sideways/share.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const mem = (init = {}) => { const m = { ...init }; return { get: k => (k in m ? m[k] : null), set: (k, v) => { m[k] = String(v); }, m }; };

test('S20 — THE FIRST-PLAY HINT: a run over in under 5 s shows ONE line, until 3 runs of 10+ corners on this phone (or an account best of 30+)', () => {
  const s = mem();
  assert.equal(HINT.line, 'HOLD THE SIDE YOU TURN TO');
  assert.equal(hintFor({ ticks: 75, store: s }), HINT.line, 'out in 1.25 s: the line');
  assert.equal(hintFor({ ticks: 5 * 60 - 1, store: s }), HINT.line, 'just under 5 s: the line');
  assert.equal(hintFor({ ticks: 5 * 60, store: s }), '', '5 s and more: none');
  assert.equal(hintFor({ ticks: -1, store: s }), '', 'no out tick: none');
  learnRun(s, 9); assert.equal(hintFor({ ticks: 60, store: s }), HINT.line, 'a 9-corner run is not a learnt one');
  learnRun(s, 10); learnRun(s, 22); assert.equal(hintFor({ ticks: 60, store: s }), HINT.line, 'two real runs: still shown');
  learnRun(s, 14); assert.equal(hintFor({ ticks: 60, store: s }), '', 'the third run of 10+: never again on this phone');
  learnRun(s, 40); assert.equal(s.m[HINT.key], '3', 'the count stops at 3');
  assert.equal(hintFor({ ticks: 60, store: mem(), accountBest: 30 }), '', 'an account whose best is 30+ corners has learnt it (any phone)');
  assert.equal(hintFor({ ticks: 60, store: mem(), accountBest: 29 }), HINT.line);
  assert.equal(hintFor({ ticks: 60, store: null }), HINT.line, 'no storage: the line (never an error)');
});

test('S20 — the wiring: the end card\'s ONE line (cartridge + test page), a real run counted at its out', () => {
  const ec = read('js/games/sideways/endscreen.js');
  assert.match(ec, /hint\(text\) \{ hintL\.textContent = text \|\| ''; reach\(\); \}/);
  assert.match(read('js/games/sideways/final.js'), /EC\.hint\(hintFor\(\{ ticks: r\.e, store: ls, accountBest: cleanBest\(ls\.get\(SRV_BEST_KEY\)\) \}\)\)/);
  assert.match(read('js/games/sideways/screen.js'), /learnRun\(ls, r\.corners\);/);
  assert.match(read('js/games/sideways/play.js'), /EC\.hint\(hintFor\(\{ ticks: r\.outTick, store: ls \}\)\);/);
  assert.match(read('css/sideways.css'), /\.sw-ec-hint:empty \{ display: none; \}/);
});

test('S11 — THE SHARE CARD: a MATCH\'s card says MATCH; NEW BEST only from the server\'s answer (the card drawn again); the hero moment only while its road is in the ring', () => {
  assert.equal(runOf({ mode: 'solo', results: { a: { c: 12, p: 3 } } }, 'a').mode, 'solo');
  assert.equal(runOf({ mode: 'match', results: { a: { c: 12, p: 3 } } }, 'a').mode, 'match');
  assert.equal(runOf({ results: {} }, 'a').mode, 'solo');
  assert.match(read('js/games/sideways/screen.js'), /setShareExtra\(\{ isNew: false, look: r\.look \|\| lookNow\(\) \}\);/, 'the phone never guesses NEW BEST at the out');
  assert.match(read('js/games/sideways/final.js'), /m\.redraw\(game\); m\.warmShare\(game, state, extra\);/);
  const st = read('js/games/sideways/stage.js');
  assert.match(st, /heroIn = k => k - HERO_BACK >= R\.course\.n - \(MASK \+ 1\)/);
  assert.match(st, /const tk = SH\[0\] > 0 && heroIn\(SH\[2\]\) \? SH\[0\] : Math\.max\(1, result\.outTick - 90\)/);
});

test('S4 — WATCH THE LEADER: a switch ADOPTS the watched car\'s totals (no false moments); the watch path never shows MY near miss; a rebuild mid-run adopts too (N4)', () => {
  const fx = read('js/games/sideways/fx.js'), st = read('js/games/sideways/stage.js');
  assert.match(fx, /reset\(course, adopt = false\) \{\n      C = course; ADOPT\[0\] = adopt \? 1 : 0;/);
  assert.match(fx, /I\[9\] = d\[DR\.pf\]; I\[10\] = d\[DR\.gears\]; I\[20\] = d\[DR\.nm\]; I\[11\] = run;/);
  assert.match(st, /view\.fx\.reset\(R\.course, true\)/);
  assert.match(st, /D\[DRAWN\.nm\] = 0; D\[DRAWN\.nms\] = 0;/);
  assert.match(st, /if \(state === 'run' \|\| state === 'held' \|\| watchI >= 0\) nv\.fx\.adopt\(\);/);
});

test('S13 · S15 · S14 · THE SOLO STING', () => {
  const sc = read('js/games/sideways/screen.js');
  assert.match(sc, /S\.runLine\(proven \? NO_SIGNAL : notCounted\(whyNot\)\)/, 'S13: the line on the run\'s own note (the title\'s note is hidden in a run)');
  assert.match(read('js/games/sideways/stage.js'), /runLine\(t\) \{ clearTimeout\(padT\); runNote\.textContent = t \|\| ''; runNote\.hidden = !t; \}/);
  assert.match(sc, /PLAIN_AFTER_MS = 3000/); assert.match(sc, /F\.el\.querySelector\('\.eb\.has-rows'\)/);
  const help = read('js/ui/help.js'), blk = help.slice(help.indexOf('RULES.sideways = {'), help.indexOf('RULES.sideways.pics = ['));
  assert.doesNotMatch(blk, /straightens/, 'S14: THE STRAIGHTEN went in P4B');
  for (const w of [/LET GO to stop turning/, /TRAFFIC/, /PERFECTS, near misses, clean jumps \+ escapes = HOT STREAK \(just for show\)/, /A MATCH: the most corners wins/, /never pauses/, /KEYBOARD/]) assert.match(blk, w);
  const lines = [...blk.matchAll(/^      '([^']+)',$/gm)].map(m => m[1]);
  assert.equal(lines.length, 20); assert.deepEqual(lines.filter(l => l.length > 52), ['PERFECTS, near misses, clean jumps + escapes = HOT STREAK (just for show).'], 'short lines (≤ 52) — U11: but this ONE, the owner\'s words (three rows at 375)');   // (v13: + the blinker · the braking semi · the gems · 7A: + JUMPS · 7B: + THE COP CHASE's two · v12: + THE SHAKE)
  assert.match(blk, /Thread a car close: he may WRECK into it!/, 'v12: THE SHAKE');
  assert.match(blk, /COPS: one may chase you\. Reach the bridge = ESCAPED\./, '7B — v11: the chase');
  assert.match(blk, /JUMPS: hit the RAMP to fly the gap\. Miss = OUT\./, '7A — v10: the line of the jump');
  const pics = help.slice(help.indexOf('RULES.sideways.pics = ['), help.indexOf('// HIGH RISE — THE GO-LIVE'));
  assert.equal((pics.match(/svg\('/g) || []).length, 20, 'one drawing a line');
  assert.match(blk, /GOLD GEMS: touch one = \+1 CORNER\./, 'v13: the gems'); assert.match(blk, /BLINKERS: that car is changing lanes!/, 'v13: the lane change'); assert.match(blk, /FLASHING AMBER is about to BRAKE/, 'v13: the brake');
  assert.match(read('js/games/metas.js'), /OWN_VICTORY_SOUND: false, SOLO_STING: false, ACCENT: '#7614f5'/);
  assert.match(read('js/ui/final.js'), /const quiet = solo && !!mod && mod\.SOLO_STING === false;\n    if \(!\(mod && mod\.OWN_VICTORY_SOUND\) && !quiet\) pgSfx\('victory'\);/);
});

test('YOUR BEST FROM THE ACCOUNT: the cartridge asks THE BOARD\'s table at the mount; by corners = the gold line at the first sample that BEATS it; the phone\'s distance only the fallback', () => {
  const sc = read('js/games/sideways/screen.js'), st = read('js/games/sideways/stage.js');
  assert.match(sc, /A\.api\('profile', \{ action: 'table', b: BOARD \}\)/);
  assert.match(sc, /return srv \? \{ corners: srv, metres: 0, by: 'corners' \} : \{ corners: cleanBest\(ls\.get\(BEST_KEY\)\), metres: cleanBest\(ls\.get\(BEST_M_KEY\)\) \};/);
  assert.match(st, /for \(; i < n; i\+\+\) if \(C\.pk\[i & MASK\] > bestByC\) \{ bestK = i; view\.best\(i\); break; \}/);
  assert.match(st, /bestByC = b && b\.by === 'corners' \? best : 0;/);
  assert.match(st, /if \(bestOwed\) \{ bestOwed = false; readBest\(\); \}/, 'a best that lands mid-run waits for the next run');
  assert.doesNotMatch(st, /view\.best\(bestM >= BEST_MIN/, 'every line through bestLine()');
});
