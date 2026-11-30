// THE CHAMPION'S ANNOUNCEMENT (THE CHAMPION'S WEEK, Nov 29 — js/core/harbor-champshow.js, PURE): who sees what when, the words, the drones' frames, the
// sky's gate, the wiring (lazy, 0 in the boot; the previews never mark seen). Fixed weeks (2026) — never the clock. The city half: e2e-harbor ONLY=champsky.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { K, nightOf, weekLine, linesOf, seenOf, due, marked, champNow, framesOf, shapesOf, needOf, droneTl, crownShape, letters, skyHeld, nameWindow, nameSeen, heldKind, stopKind, playedKind, SEEN_KEY, OLD_SEEN_KEY } from '../js/core/harbor-champshow.js';
import { turnAt } from '../js/core/week.js';
import { weekBack } from '../js/core/weekly.js';
import { EVENTS, cleanRemote } from '../js/core/harbor-remote.js';
import { QUIET_KINDS } from '../js/core/quiet-kinds.js';
import { preloadList } from '../scripts/build-boot-preload.mjs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const WON = 'w20261123', at = (d, h = 6) => turnAt(d) + h * 3600e3;

test('THE WORDS: WEEKLY CHAMPION · the USERNAME · the week’s line by the 4 am day — Monday NEW WEEK STARTS, Tuesday 6 … Sunday 1; every line ≤ 16 letters', () => {
  const days = ['d20261130', 'd20261201', 'd20261202', 'd20261203', 'd20261204', 'd20261205', 'd20261206'];
  assert.deepEqual(days.map(d => weekLine(at(d))), ['NEW WEEK STARTS', '6 DAYS LEFT', '5 DAYS LEFT', '4 DAYS LEFT', '3 DAYS LEFT', '2 DAYS LEFT', '1 DAY LEFT']);
  for (const d of days) { assert.equal(weekLine(turnAt(d)), weekLine(at(d))); assert.equal(weekLine(at(d, 20)), weekLine(at(d)), 'the small hours are still that day (the 4 am line)'); }
  assert.equal(weekLine(turnAt('d20261207') - 1), '1 DAY LEFT', 'Monday 3:59 am'); assert.equal(weekLine(turnAt('d20261102')), 'NEW WEEK STARTS', 'the DST week'); assert.equal(weekLine(turnAt('d20270315')), 'NEW WEEK STARTS');
  assert.deepEqual(linesOf('Maximilianos', at('d20261201')), ['WEEKLY CHAMPION', 'MAXIMILIANOS', '6 DAYS LEFT']);
  for (const d of days) for (const l of linesOf('BARTHOLOMEWS', at(d))) assert.ok(l.length <= 16, l);
});

test('A / B by the week: alternating, the same for everyone', () => {
  let wk = WON; const seq = [];
  for (let i = 0; i < 6; i++) { seq.push(nightOf(wk)); wk = weekBack(wk); }
  assert.ok(seq.every((x, i) => !i || x !== seq[i - 1]), seq.join('')); assert.ok(seq.includes('a') && seq.includes('b'));
});

test('ONE day show + ONE night show a champion week, on DIFFERENT days; a new week starts afresh; broken storage = nothing seen', () => {
  let s = seenOf(null, WON);
  assert.ok(due(s, 'day', 'd20261201') && due(s, 'night', 'd20261201'));
  s = marked(s, 'day', 'd20261201');
  assert.ok(!due(s, 'day', 'd20261201') && !due(s, 'day', 'd20261203'), 'the day show once a week'); assert.ok(!due(s, 'night', 'd20261201'), 'never both on one day'); assert.ok(due(s, 'night', 'd20261202'));
  s = marked(seenOf(JSON.stringify(s), WON), 'night', 'd20261202');
  for (const d of ['d20261202', 'd20261203', 'd20261206']) assert.ok(!due(s, 'day', d) && !due(s, 'night', d));
  assert.deepEqual(seenOf(JSON.stringify(s), 'w20261130'), { w: 'w20261130' }); for (const bad of ['{', 'null', '5', '"x"', undefined]) assert.deepEqual(seenOf(bad, WON), { w: WON });
});

test('WHO: only a champion of LAST week with a public name; a past week’s, no record, a nameless (hidden) one = nothing', () => {
  const now = at('d20261130');
  assert.ok(champNow({ id: 'a', week: WON, n: 'BOB' }, now));
  for (const r of [null, undefined, {}, { id: 'a', week: WON }, { id: 'a', week: WON, n: '' }, { id: 'a', week: 'w20261116', n: 'BOB' }, { id: 'a', week: 'w20261130', n: 'BOB' }]) assert.equal(champNow(r, now), null);
  assert.equal(champNow({ id: 'a', week: WON, n: 'BOB' }, turnAt('d20261207')), null, 'the next Monday, 4 am');
  assert.match(read('api/_lib/week.js'), /if \(f && f\.n\) pubIs\.n = f\.n; \}/, 'the PUBLIC name (a rude one = its house nickname), never a pid');
});

test('THE DRONES: four frames held ~4 s, the widest 12-letter name whole; the crown one gold shape; a small fleet falls back to the small font', () => {
  const tl = droneTl(4); assert.equal(tl.shapes.length, 4); for (const s of tl.shapes) assert.equal(s.hold, 4); assert.ok(tl.scatter < tl.home && tl.home < tl.end && tl.end < 75);
  for (const n of ['MMMMWWWWMMWW', 'BARTHOLOMEWS', 'AL', '0123456789AB']) {
    const f = framesOf(['WEEKLY CHAMPION', n, '6 DAYS LEFT']), need = needOf(f); assert.equal(f.length, 4);
    for (const fleet of [200, 280, 360]) { const S = shapesOf(f)(fleet); assert.equal(S.length, 4, `${n} at ${fleet}`); for (const s of S) { assert.ok(s.pts.length > 0 && s.pts.length <= fleet); for (const [x, y] of s.pts) assert.ok(x >= -0.5 && x <= s.w + 0.5 && y >= -0.5 && y <= s.h + 0.5); } }
    if (need <= 280) assert.equal(shapesOf(f)(280)[1].pts.length, letters(f[1]).pts.length, 'one drone a dot');
  }
  assert.equal(letters({ lines: ['BARTHOLOMEWS'], col: [1, 2, 3] }, 10), null);
  const c = crownShape(180); assert.ok(c.pts.length <= 180 && c.pts.length > 120 && c.r > 4); assert.ok(c.pts.filter(p => p[2] > 240 && p[3] > 120).length > c.pts.length * 0.6, 'gold');
});

test('SEEN ONLY ONCE THE NAME HAS SHOWN: the name’s window by day (typed → thinning) + by night (the drones’ second frame), on a visible page with the city bare; nothing before it', () => {
  const D = nameWindow('day', { at: 1000, typed: 20, release: 40 }); assert.deepEqual(D, { t0: 21000, t1: 41000 });
  assert.equal(nameWindow('day', { at: null }), null); assert.equal(nameWindow('day', { at: 5 }), null, 'the smoke’s plan not known yet');
  const tl = droneTl(4), N = nameWindow('b', { at: 100000, tl }); assert.equal(N.t0, 100000 + (tl.shapes[1].t0 + tl.shapes[1].morph) * 1000); assert.equal(N.t1 - N.t0, tl.shapes[1].hold * 1000);
  assert.equal(nameWindow('b', { at: undefined, tl: undefined }), null, 'a TR-3B that never started: no drones, no name — never seen');
  const ok = { visible: true, bare: true };
  for (const w of [D, N]) { assert.ok(!nameSeen(w, w.t0 - 1, ok)); assert.ok(nameSeen(w, w.t0, ok) && nameSeen(w, w.t1, ok)); assert.ok(!nameSeen(w, w.t1 + 1, ok)); assert.ok(!nameSeen(w, w.t0 + 5, { visible: false, bare: true }) && !nameSeen(w, w.t0 + 5, { visible: true, bare: false })); }
  assert.ok(!nameSeen(null, 5, ok));
});

test('NEVER A SILENT STOP: every hold of the sky + every stop of the show is a quiet kind on THE list (counted, shown in /admin)', () => {
  for (const w of ['not revealed', 'a forced moment', 'a legendary', 'a legendary soon', 'a fireworks show', 'a traffic hold', 'a sky message', 'the Blackbird', 'a fired moment', 'the raid', 'the F-22 model', 'not bare', 'no answer yet', 'no champion']) assert.ok(QUIET_KINDS.includes(heldKind(w)), w);
  assert.equal(heldKind(''), null); assert.equal(heldKind('a preview clock'), null, 'a preview page is never counted'); for (const k of ['champ-held:module', stopKind('error')]) assert.ok(QUIET_KINDS.includes(k), k);
  const S = read('js/screens/harbor/champ-show.js'), whys = [...S.matchAll(/stop\((?:now > R\.end \? )?'([\w-]+)'(?: : '([\w-]+)')?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean);
  assert.ok(whys.length >= 7, whys.join()); for (const w of whys) assert.ok(QUIET_KINDS.includes(stopKind(w)), w);
  for (const k of QUIET_KINDS) assert.doesNotMatch(k, /[.#$[\]/\s]/, `${k}: a database key`);
  assert.match(read('api/admin.js'), /QUIET_KINDS\.filter\(k => all\[k\] \|\| !k\.startsWith\('champ-'\)\)/); assert.match(read('js/admin/admin.js'), /champLine\(q, when\)/);
});

test('THE SKY: it WAITS — a legendary (up or soon), the fireworks, a forced / fired moment, another sky message, the Blackbird, the raid; a clear sky plays', () => {
  const clear = { shown: true, legendsIn: [{ in: 900, len: 45 }, { in: -700, len: 45 }] };
  assert.equal(skyHeld(clear, K.night.len), '');
  for (const [p, w] of [[{ shown: false }, 'not revealed'], [{ forced: true }, 'a forced moment'], [{ legend: true }, 'a legendary'], [{ legendsIn: [{ in: 60, len: 45 }] }, 'a legendary soon'], [{ legendsIn: [{ in: -60, len: 45 }] }, 'a legendary soon'], [{ fireworks: true }, 'a fireworks show'], [{ traffic: true }, 'a traffic hold'], [{ sky: true }, 'a sky message'], [{ bird: true }, 'the Blackbird'], [{ radio: true }, 'a fired moment'], [{ raid: true }, 'the raid']]) assert.equal(skyHeld({ ...clear, ...p }, K.night.len), w);
});

test('THE WIRING: lazy (0 in the boot); never before the F-22 model; the sign out + back; no traffic at night; JUST ME previews that mark nothing; the bare city only; seen only once the name has shown', () => {
  const boot = preloadList(); for (const f of ['js/screens/harbor/champ-show.js', 'js/core/harbor-champshow.js', 'js/core/champ.js']) assert.ok(!boot.includes(f), f);
  const S = read('js/screens/harbor/champ-show.js'), scene = read('js/screens/harbor/scene.js');
  assert.match(scene, /lazyImport\(import\('\.\/champ-show\.js'\), '\.\/champ-show\.js'\)/); assert.match(scene, /const trafficLegend = \(\) => \(champ && champ\.hold\(\)\) \|\| legendForPeople\(\) \|\| fwShowNow\(\);/); assert.match(scene, /if \(champ\) champ\.destroy\(\); champ = null;/);
  assert.match(S, /if \(!model\(\)\) \{ if \(s > 30\) stop\('f22'\); return; \}/); assert.match(S, /logo: 0, tag: 0/); assert.match(S, /r\.who === 'all'\) return null/, 'an EVERYONE preview shows nobody the announcement');
  assert.match(S, /state\.view === 'title' && !state\.code && !\(state\.daily && state\.daily\.v\) && !layersOpen\(\)/);
  assert.equal((S.match(/write\(marked/g) || []).length, 1); assert.ok(S.indexOf('write(marked') > S.indexOf('if (!nameSeen('), 'written once the name is up, seen'); assert.match(S, /if \(R\.named \|\| R\.forced \|\| !R\.mark\) return;/, 'never a preview');
  assert.ok(S.indexOf('write(marked') < S.indexOf('function begin('), 'never as it starts'); assert.equal((S.match(/[^.]\bstop\(\)/g) || []).length, 0, 'never a silent stop: every stop names its reason');
  for (const id of ['champ-day', 'champ-night-a', 'champ-night-b']) { const e = EVENTS.find(x => x.id === id); assert.ok(e && e.text === 12, id); assert.deepEqual(cleanRemote({ force: [id], text: 'BOB' }).bad, []); }
  assert.doesNotMatch(read('js/core/harbor-radio.js') + read('js/core/harbor-schedule.js').match(/\{ id: 'champ\.show'[^\n]*\n[^\n]*/)[0], /champ\.show'[^\n]*jack:/, 'no jack: never the crew’s');
  assert.match(read('js/screens/harbor/skyfx.js'), /\|\| smoke\.over\(\);/, 'the letters in front of every weather layer'); assert.match(read('js/screens/harbor/glasswx.js'), /o\.out \? '0' : ''/, 'the sign’s snow goes with it');
});

test('THE CHAMPION + PANEL FIX (Nov 30): the marks the old code wrote AS A SHOW STARTED are ignored + removed; PLAYED is counted the moment seen is written; no way in is silent', () => {
  const S = read('js/screens/harbor/champ-show.js'), scene = read('js/screens/harbor/scene.js'), P = read('js/screens/harbor/remote-panel.js'), A = read('js/admin/admin.js');
  assert.equal(SEEN_KEY, 'nd:champ-seen2'); assert.equal(OLD_SEEN_KEY, 'nd:champ-seen'); assert.match(S, /localStorage\.removeItem\(OLD_SEEN_KEY\)/); assert.doesNotMatch(S + P, /'nd:champ-seen/, 'one key: the core module’s');
  for (const l of ['day', 'night']) assert.ok(QUIET_KINDS.includes(playedKind(l)));
  const i = S.indexOf('write(marked'); assert.ok(S.indexOf('count(playedKind(R.mark.look))') > i && S.indexOf('count(playedKind(R.mark.look))') - i < 260, 'the same moment');
  assert.match(S, /SEEN_KEY\) \|\| mem/, 'broken storage: never a loop in one visit'); assert.match(S, /loadToday\(\{ fresh: true \}\)/, 'the record asked again'); assert.match(S, /try \{ tick0\(\); \} catch/, 'a throw is reported, never silent');
  assert.match(scene, /try \{ radioScene\.tick\(\); \} catch \(e\) \{ console\.warn\('\[harbor\] radio', e\); \}\n\s+champTick\(\);/, 'the radio’s throw never holds it'); assert.match(scene, /countQuiet\('champ-held:module'\)/);
  assert.match(read('js/screens/harbor/f22-model.js'), /loading = null/, 'a failed F-22 load is tried again'); assert.match(A, /played: \$\{champSum\(P\)\} \(day .*night/s); assert.match(A, /not played: \$\{champSum\(W\)\}/);
});

test('CITY PREVIEW is ALWAYS in the owner’s ☰ (Nov 30): never beside-stepped for the radio, LOADING… / TAP TO RETRY, a lost whoami is no “no”; the direct links are the owner’s only', () => {
  const R = read('js/screens/harbor/remote.js');
  assert.doesNotMatch(R, /querySelector\('\.rd-btn'\)/, 'THE RADIO on the page never hides the row'); assert.match(R, /'TAP TO RETRY' : !ready \? 'LOADING…'/); assert.match(R, /reportError\(e, 'CITY PREVIEW panel'\)/);
  assert.match(R, /catch \{ return null; \}/); assert.match(R, /if \(!direct \|\| destroyed \|\| !admin\) return;/);
});
