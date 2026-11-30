// THE CHAMPION LOOK (Nov 29 — docs/vault.md "THE CHAMPION LOOK"): who wears it (PURE), the seal's place, only transform + opacity move, the wiring (built
// once in the shared card code; a live slot first; no read of its own). Fixed weeks (2026) — never the clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weekBefore, isLastWeek, isChampion, noteChampion, champOf, crownsOf, setChampClock, forgetChampion } from '../js/core/champ.js';
import { sealAt, SEAL, SEAL_MIN, CORNER, rosette, grain } from '../js/vault/champ-art.js';
import { weekBack, crownStep, crownLogStep, crownCount } from '../js/core/weekly.js';
import { turnAt, weekKey } from '../js/core/week.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const WON = 'w20261123', NOW = turnAt('d20261130') + 3600e3;   // (Monday Nov 30, 5 am Eastern: the crown of Nov 23 – 29)

test('LAST WEEK: calendar days — the same as the server’s own; Monday 4 am → the next Monday 4 am, DST weeks too', () => {
  for (const wk of ['w20261123', 'w20261102', 'w20270104', 'w20260309']) assert.equal(weekBefore(wk), weekBack(wk));
  assert.equal(weekBefore('x'), null);
  for (const mon of ['d20261130', 'd20261102', 'd20270315']) { const t = turnAt(mon), won = weekBefore(`w${mon.slice(1)}`); assert.equal(isLastWeek(won, t), true); assert.equal(isLastWeek(won, t - 1), false, 'a minute before: not yet crowned'); assert.equal(isLastWeek(won, t + 6.9 * 864e5), true); assert.equal(isLastWeek(won, t + 7.1 * 864e5), false, 'the next Monday: over'); }
  assert.equal(weekKey(NOW), 'w20261130');
});

test('WHO: a board row / a friend by the BOARD ID, a room’s player by the server’s mark; a past week, no record, a pid or another id = nobody', () => {
  const rec = { id: 'ab12', week: WON };
  for (const p of [{ id: 'ab12' }, { bid: 'ab12' }, { ch: WON }]) assert.equal(isChampion(p, rec, NOW), true, JSON.stringify(p));
  assert.equal(isChampion({ ch: WON }, null, NOW), true, 'the mark needs no record');
  for (const p of [null, undefined, {}, { id: 'ff' }, { pid: 'ab12' }, { ch: 'w20261116' }, { ch: 1 }, { id: undefined }]) assert.equal(isChampion(p, rec, NOW), false, JSON.stringify(p));
  assert.equal(isChampion({ id: 'ab12' }, { id: 'ab12', week: 'w20261116' }, NOW), false, 'a past week’s record'); assert.equal(isChampion({ id: 'ab12' }, null, NOW), false); assert.equal(isChampion({}, { week: WON }, NOW), false, 'a record with no id matches nobody');
  setChampClock(() => NOW); forgetChampion(); assert.equal(champOf({ id: 'ab12' }), false);
  noteChampion(rec); noteChampion(undefined); noteChampion({ id: 5, week: WON }); noteChampion({ id: 'zz', week: 'soon' }); assert.equal(champOf({ id: 'ab12' }), true, 'kept for the session; a call without one changes nothing'); forgetChampion();
});

test('THE SEAL: 34 pt in its band, smaller to fit (never under 26), then the card’s corner — never over the name or the face', () => {
  for (let band = 0; band < 200; band += 3) { const P = sealAt(170, 170 + band);
    if (P.corner) { assert.equal(P.s, CORNER); assert.ok(band - 8 < SEAL_MIN, `band ${band}`); } else { assert.ok(P.s <= SEAL && P.s >= SEAL_MIN); assert.ok(P.x - P.s / 2 >= 170 && P.x + P.s / 2 <= 170 + band, `band ${band}: ${JSON.stringify(P)}`); } }
  assert.equal(sealAt(100, 200).s, 34); assert.deepEqual(grain(), grain(), 'the same strike on every phone'); assert.match(rosette(), /^M[\d. -]+L.*Z$/s);
});

test('SMOOTH: every keyframe of the look moves transform + opacity alone; motion only in a live slot (or a full card); reduced motion = still; no pill, no emoji', () => {
  const css = read('css/vault.css'), a = css.indexOf('THE CHAMPION LOOK (Nov 29'), b = css.indexOf('CARD STILLS (GENERATED'), C = css.slice(a, b);
  const kf = [...C.matchAll(/@keyframes (vl-ch-[a-z]+) \{((?:[^{}]*\{[^{}]*\})+)\s*\}/g)]; assert.deepEqual(kf.map(k => k[1]).sort(), ['vl-ch-breathe', 'vl-ch-gleam', 'vl-ch-glint']);
  for (const [, n, body] of kf) for (const m of body.matchAll(/([a-z-]+):/g)) assert.ok(['opacity', 'transform'].includes(m[1]), `${n}: ${m[1]}`);
  for (const m of C.matchAll(/([^{}]+)\{[^{}]*animation: vl-ch-/g)) assert.ok(/\.ch-live/.test(m[1]) && /\.is-champ-full/.test(m[1]), m[1].trim());
  assert.match(C, /prefers-reduced-motion: reduce\) \{ \.is-champ \.vl-ch-glow/); assert.match(C, /body\.reduced-fx \.is-champ/); assert.doesNotMatch(C, /border-radius: 999/);
  assert.match(C, /body\[data-look="day"\] \.is-champ \{ --ch-a:/, 'by day a deeper, warmer gold');
});

test('THE WIRING: built ONCE in the shared card code; THE LIVE LANE gives the champion the first slot; the record rides on answers (no database read, no socket, never in the boot)', () => {
  const sb = read('js/ui/strip-board.js'), lane = read('js/ui/live-lane.js'), full = read('js/vault/full.js'), strip = read('js/vault/strip.js');
  assert.match(sb, /const champ = champOf\(pub\);\n  const el = K\.V\.stripEl\(\{ champ, crowns: crownsOf\(pub\),/); assert.match(strip, /if \(champ\) champDress\(el, \{ n: crowns \}\);/); assert.match(full, /if \(champ\) champDress\(el, \{ full: true, n: crowns \}\);/); assert.match(read('js/progress/card.js'), /champDress\(el, \{ full: true, n: crowns \}\)/);
  assert.match(lane, /const prioOf = r => \(champ\(r\) \? 2 :/); assert.match(lane, /CAP = 3/);
  for (const f of ['js/core/champ.js', 'js/vault/champ-art.js']) assert.doesNotMatch(read(f), /firebase|onValue|dbRef|fetch\(|setInterval/, f);
  for (const g of ['jaywalk', 'highrise', 'freefall', 'prism', 'overclock', 'holdem']) assert.doesNotMatch(read(`js/games/${g}/view.js`), /is-champ|champOf/, `${g}: no per-game work`);
  assert.match(read('js/games/preload.js') + read('index.html'), /./); assert.doesNotMatch(read('index.html'), /champ-art/);
  const week = read('api/_lib/week.js'); assert.match(week, /\? \{ id: c\.pub\.id, week: c\.pub\.week \} : null;/, 'a board id + the week — never a pid'); assert.match(week, /!nc\.has\(c\.pid\)/, 'DON’T COUNT at read');
});

test('☰’s rows act on their own press + lift (e2e-taps’ red: the browser sends no click for a row that moved under the finger)', () => {
  assert.match(read('js/ui/settings-panel.js'), /for \(const r of rows\) if \(r && r\.matches && r\.matches\('\.sh-row'\)\) r\.dataset\.press = '';\n  menuPanel = openSheet/);
});

test('THE FRIENDS FIX: every "your own face" a list draws from this phone keeps the board id + the mark (THE BOARD’s own row dropped both); STATS → WHO carries the mark', () => {
  const V = read('js/board/view.js'), pub = V.slice(V.indexOf('const myPub = '), V.indexOf('function skeleton'));
  assert.ok(pub.includes('id: p.bid') && pub.includes('ch: p.ch'), pub);
  assert.ok(read('api/admin.js').includes('const face = p => (p ? { ...(p.ch ? { ch: p.ch } : {})'));
});

// ---- THE CROWN COUNT (THE CHAMPION'S WEEK, Nov 29)
test('THE CROWN COUNT: the ledger moves in the crowning’s own transaction — a second crown adds one, a re-crown / UNDO moves it, never twice; the old weeks stay; the record before the ledger seeds it', () => {
  const A = { pid: 'pa', id: 'aaaa', t: 400 }, B = { pid: 'pb', id: 'bbbb', t: 380 };
  const r0 = { pid: 'pa', pub: { id: 'aaaa', week: 'w20261116', pts: 300, at: 1 } };   // (a crown from before the ledger — the owner's)
  const r1 = crownStep(r0, { wk: 'w20261123', win: A, now: 2 });
  assert.deepEqual(r1.log, { w20261116: 'pa', w20261123: 'pa' }); assert.equal(crownCount(r1, 'pa'), 2);
  assert.equal(crownStep(r1, { wk: 'w20261123', win: A, now: 3 }), undefined, 'two phones = one');
  const flag = crownStep(r1, { wk: 'w20261123', win: B, now: 4, force: true });
  assert.deepEqual([crownCount(flag, 'pa'), crownCount(flag, 'pb')], [1, 1], 'DON’T COUNT: the crown moves');
  const undo = crownStep(flag, { wk: 'w20261123', win: A, now: 5, force: true });
  assert.deepEqual([crownCount(undo, 'pa'), crownCount(undo, 'pb')], [2, 0], 'UNDO: it moves back');
  const none = crownStep(undo, { wk: 'w20261130', win: null, now: 6 });
  assert.deepEqual(none, { log: { w20261116: 'pa', w20261123: 'pa' } }, 'nobody played: no record, the crowns kept');
  assert.deepEqual(crownStep(none, { wk: 'w20261207', win: B, now: 7 }).log, { w20261116: 'pa', w20261123: 'pa', w20261207: 'pb' });
  assert.deepEqual(crownStep(flag, { wk: 'w20261123', win: null, now: 8, force: true }), { log: { w20261116: 'pa' } }, 'the only one flagged: that week’s crown goes');
  // the back-fill
  assert.deepEqual(crownLogStep(r0).log, { w20261116: 'pa' }); assert.equal(crownLogStep(crownLogStep(r0)), undefined, 'twice = once'); assert.equal(crownLogStep(null), undefined);
  assert.deepEqual(crownLogStep({ pid: 'pb', pub: { id: 'b', week: 'w20261123', pts: 1, at: 1 } }, { w20261116: 'pa' }).log, { w20261116: 'pa', w20261123: 'pb' }, 'a week crowned before the ledger (its race still kept)');
  assert.equal(crownLogStep(undo, { w20261116: 'pz' }), undefined, 'a week in the ledger is never changed');
});

test('THE CROWN COUNT: public as a number on the face alone (`cw` — never a pid); the champion’s seal wears ×N, a past winner a small plain crown — one colour, no gold, no glow, no seal, no motion', () => {
  assert.equal(crownsOf({ cw: 3 }), 3); for (const p of [null, {}, { cw: 0 }, { cw: 'x' }, { cw: -2 }]) assert.equal(crownsOf(p), 0);
  const lb = read('api/_lib/lb.js'), week = read('api/_lib/week.js'); assert.match(lb, /\.\.\.\(p\.cw \? \{ cw: p\.cw \} : \{\}\) \};/); assert.match(read('api/board.js'), /'av', 'cw'\]/);
  assert.match(week, /\.set\(n \|\| null\)/); assert.doesNotMatch(read('js/core/champ.js'), /\.log\b/, 'the ledger never reaches a phone');
  assert.deepEqual(JSON.parse(read('database.rules.json')).rules.progress, { champion: { pub: { '.read': 'auth != null', '.write': false } } }, 'the ledger has no rule: server-only (RE-PUBLISH: nothing)');
  const css = read('css/vault.css'), C = css.slice(css.indexOf('---- THE CROWN COUNT (Nov 29)'), css.indexOf('.pg-card-lv > .vl-ch-w')); assert.doesNotMatch(C, /animation|box-shadow|filter|gradient/);
  const art = read('js/vault/champ-art.js'), fn = art.slice(art.indexOf('export function crownMark')); assert.doesNotMatch(fn.slice(0, fn.indexOf('\n}')), /gold|glint|seal|#[0-9a-f]{3}/i); assert.match(art, /n > 1 \? h\('b\.vl-ch-n', `×\$\{n\}`\) : null/);
  for (const f of ['js/vault/picker.js', 'js/vault/lab-views.js']) assert.doesNotMatch(read(f), /crowns/, `${f}: left out, as THE CHAMPION LOOK is`);
  for (const f of ['js/ui/strip-board.js', 'js/screens/room-guests.js', 'js/vault/dress.js', 'js/vault/full.js', 'js/progress/card.js']) assert.match(read(f), /crownsOf\(/, f);
});
