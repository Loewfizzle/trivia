// THE BOOT CLEANUP (Dec 1 2026) — A LATE ROUND WRITE is counted, never a "re-publish the rules" row; a gap that began while the window was blurred is no
// stall; the STALL report names its cause; an old tier record comes back at the phone's own top tier.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { roundOfPath, roundMoved, pathShape } from '../js/core/rules-lag.js';
import { QUIET_KINDS } from '../js/core/quiet-kinds.js';
import { tierHeld } from '../js/core/harbor-tiers.js';
import { blurredAt, causeLines, causeState, focusMark, lazyMark, listen, longTask } from '../js/ui/long-tasks.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const P = 'rooms/ABCD/oc/m1/2/u1', R = roundOfPath(P), live = { matchId: 'm1', ck: '2', phase: 'play' };

test('the path: OVERCLOCK only — the owner\'s row is its shape', () => {
  assert.deepEqual(R, { code: 'ABCD', node: 'oc', mid: 'm1', c: '2' });
  assert.deepEqual(roundOfPath('/rooms/ABCD/ocnext/m1/new/u1'), { code: 'ABCD', node: 'ocnext', mid: 'm1', c: 'new' });
  for (const p of ['rooms/ABCD/meta/go', 'rooms/ABCD/game', 'rooms/ABCD/jw/m1/u1/c/1', 'chats/ABCD/x', 'rooms/ABCD/occ/m1/2/u1', '/']) assert.equal(roundOfPath(p), null, p);
  assert.equal(pathShape('rooms/ABCD/oc/m1xxxxxxxxxxxx/2/uid4444444444'), 'rooms/*/oc/*/*/*');
});
test('late = the match, the round or the phase moved on; a write the rules would still take stays the alarm', () => {
  assert.equal(roundMoved(R, live), false, 'the round is live: a real rules-lag');
  for (const g of [undefined, null, { ...live, matchId: 'm2' }, { ...live, ck: '3' }, { ...live, phase: 'results' }, { ...live, phase: 'final' }, { ...live, unseal: { oc: '2' } }]) assert.equal(roundMoved(R, g), true, JSON.stringify(g));
  assert.equal(roundMoved(roundOfPath('rooms/ABCD/ocm/m1/2/u1'), { ...live, phase: 'results' }), false, 'the marks are written in the results: their round is still on');
  assert.equal(roundMoved(null, live), false);
});
test('the kinds are on the one list and on /admin\'s counted line', () => {
  const ad = read('js/admin/admin.js');
  for (const k of ['late-round', 'blur-gap']) { assert.ok(QUIET_KINDS.includes(k)); assert.ok(ad.includes(`q['${k}']`), k); }
  assert.match(ad, /late writes after the round closed/);
});
test('THE BLUR RULE: a gap that BEGAN blurred is no stall; one before the blur, or after the focus, still is', () => {
  const l = [{ kind: 'blur', at: 1000 }, { kind: 'focus', at: 5000 }];
  assert.equal(blurredAt(900, l), true, 'the blur a beat after the last frame');
  assert.equal(blurredAt(3000, l), true); assert.equal(blurredAt(5100, l), false); assert.equal(blurredAt(400, l), false); assert.equal(blurredAt(3000, []), false);
  assert.equal(blurredAt(4900, l), true, 'the focus ends it only from its own moment');
});
test('THE REPORT names its cause: the focus, the last lazy imports, the long tasks (name · when · ms)', async () => {
  focusMark('blur', performance.now() - 900); focusMark('focus', performance.now() - 100);
  const done = lazyMark('./x.js'); lazyMark('./slow.js'); done();
  longTask('timer 300: warm', performance.now() - 500, 220); longTask('short', 0, 12);
  const t = causeLines(performance.now(), performance.now() - 800).join('\n');
  assert.match(t, /BLURRED as the gap began/); assert.match(t, /\.\/x\.js .* ms/); assert.match(t, /\.\/slow\.js .*STILL LOADING/); assert.match(t, /timer 300: warm 0\.5 s ago 220 ms/); assert.ok(!/short/.test(t));
});
test('Safari (no long-task observer): a timer\'s callback is timed and named, its id / arguments / this kept', async () => {
  const win = { addEventListener() {}, PerformanceObserver: { supportedEntryTypes: [] }, setTimeout: (f, ms, ...a) => setTimeout(f, ms, ...a), setInterval: (f, ms, ...a) => setInterval(f, ms, ...a) };
  listen(win);
  const got = await new Promise(res => { const id = win.setTimeout(function warmUp(a) { const t = performance.now(); while (performance.now() - t < 80); res(a); }, 1, 'arg'); assert.ok(id); });
  assert.equal(got, 'arg'); await new Promise(r => setTimeout(r, 5));
  assert.ok(causeState().tasks.some(x => /^timer 1: warmUp/.test(x.name) && x.ms >= 60));
});
test('A FRESH BAKE IS NEVER READ BACK by the once-a-second look — as the window blurs only', () => {
  const s = read('js/screens/harbor/scene.js');
  const wd = s.split('const watchdog = setInterval(')[1].split('\n')[0];
  assert.ok(!/pickSentinel|getImageData/.test(wd), 'the look reads no pixels');
  assert.match(s, /onBlur = \(\) => \{ if \(document\.visibilityState === 'visible'\) pickSentinel\(\); \}/);
  assert.match(s, /if \(blurGap\(ms, performance\.now\(\)\)\) return;/); assert.match(s, /\|\| blurredAt\(now - ms\)\) return;/);
});
test('THE OWNER\'S RECORD (Dec 1 1:49 pm: the city started at t1, no why): the old na:tier {t:1, at: Nov 30 8:30 am} no longer holds', () => {
  const at = Date.parse('2026-11-30T08:30:00-05:00'), then = Date.parse('2026-12-01T13:49:00-05:00');
  assert.equal(tierHeld({ t: 1, at }, then), null, 'its own top tier again');
  assert.deepEqual(tierHeld({ t: 1, at }, Date.parse('2026-11-30T23:00:00-05:00')), { t: 1, at }, '(the same day it held)');
});
// CITY FIX PASS 1 (/admin Dec 18 3:59 pm — "RULES REFUSED update rooms/*/prism/*/* {p, sc, ln, lv}" at PRISM DROP's END): a player's own stats
// write that landed after the host had flipped THAT match to 'end' is late — counted ('late-round'), never a re-publish row; during play it stays the alarm
test('PRISM DROP: a refused stats write in the SAME match\'s END = late; in play = the alarm; another match = late', () => {
  const r = roundOfPath('rooms/ABCD/prism/iuvlug/uid1');
  assert.deepEqual(r, { code: 'ABCD', node: 'prism', mid: 'iuvlug', c: 'uid1' });
  for (const n of ['prismq', 'prismcall']) assert.equal(roundOfPath(`rooms/ABCD/${n}/iuvlug/uid1`).node, n);
  assert.equal(pathShape('rooms/ABCD/prism/iuvlug/uid4444444444'), 'rooms/*/prism/iuvlug/*', "the owner's row is this shape");
  const g = { id: 'prism', matchId: 'iuvlug', phase: 'play' };
  assert.equal(roundMoved(r, g), false, 'in play: a real rules-lag');
  assert.equal(roundMoved(r, { ...g, phase: 'count' }), false);
  assert.equal(roundMoved(r, { ...g, phase: 'end' }), true, "the match's END: the phone answered after the host closed it");
  assert.equal(roundMoved(r, { ...g, phase: 'final' }), true);
  assert.equal(roundMoved(r, { ...g, matchId: 'zzzzzz' }), true);
  // (firebase.js#refused runs every room refusal through roundOfPath + roundMoved — ONE place)
  const fb = read('js/firebase.js');
  assert.match(fb, /const rd = roundOfPath\(rp\); if \(rd && roundMoved\(rd, safeGame\(rd\.code\)\)\) \{ quietFor\(\{ kind: 'late-round' \}\)/);
});
