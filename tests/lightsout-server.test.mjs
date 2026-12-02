// LIGHTS OUT P1 — THE SERVER HALF, in Node (api/_lib/lightsout.js — PURE: no fb.js, no package; docs/lightsout.md "THE REPLAY"). The wiring
// into /api/report on the emulators (a real token, the real database read, THE CEILING's time): tests/integration/server.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { loVerdict, loMatchId, LIGHTSOUT_COUNTS } from '../api/_lib/lightsout.js';
import { recordRun } from './fixtures/lightsout-logs.mjs';
import { LIVE, DURABLE, SECRET } from '../api/_lib/backup-pure.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('THE VERDICT: the server\'s own wave / tick / hash from the input log — a phone\'s claim is only compared', () => {
  const R = recordRun({ seed: 21, seats: 3, skill: [2, 1, 1] });
  const v = loVerdict({ tree: R.tree, uid: 'bob', clock: () => 5 });
  assert.deepEqual([v.ok, v.lo, v.over, v.tick, v.wave, v.hash, v.seats, v.same, v.counts, v.ms], [true, 1, true, R.tick, R.wave, R.hash, 3, true, false, 0]);
  assert.equal(loVerdict({ tree: R.tree, uid: 'ann' }).hash, R.hash, 'the host is answered too');
  // a phone claims a better end: the answer is unchanged — only `same` says the phones disagree
  const lie = JSON.parse(JSON.stringify(R.tree)); lie.e[1] = { t: R.tick, h: R.hash, w: R.wave + 50 };
  const w = loVerdict({ tree: lie, uid: 'bob' });
  assert.deepEqual([w.wave, w.hash, w.same, w.ends[0].same, w.ends[1].same, w.ends[1].w], [R.wave, R.hash, false, true, false, R.wave + 50]);
  // no end at all (every phone vanished): still scored; `same` needs at least one end
  const none = JSON.parse(JSON.stringify(R.tree)); delete none.e;
  assert.deepEqual([loVerdict({ tree: none, uid: 'bob' }).wave, loVerdict({ tree: none, uid: 'bob' }).same], [R.wave, false]);
});

test('WHO IS ANSWERED: a seat of the match or its host — nobody else; nothing throws', () => {
  const R = recordRun({ seed: 3, seats: 2 });
  assert.deepEqual(loVerdict({ tree: R.tree, uid: 'zed' }), { ok: false, code: 'not_in_match' });
  assert.deepEqual(loVerdict({ tree: R.tree, uid: '' }), { ok: false, code: 'not_in_match' });
  assert.deepEqual(loVerdict({ tree: R.tree }), { ok: false, code: 'not_in_match' });
  assert.deepEqual(loVerdict({ tree: null, uid: 'ann' }), { ok: false, code: 'no_match' });
  assert.deepEqual(loVerdict(), { ok: false, code: 'no_match' });
  assert.deepEqual(loVerdict({ tree: { ...R.tree, t0: null }, uid: 'ann' }), { ok: false, code: 'not_started' });
  assert.deepEqual(loVerdict({ tree: { ...R.tree, meta: { host: 'ann', seed: 'x' } }, uid: 'ann' }), { ok: false, code: 'bad_log', why: 'seed' });
  assert.deepEqual(loVerdict({ tree: { ...R.tree, seat: { ann: '0', bob: '3' } }, uid: 'bob' }).code, 'not_in_match', 'a broken seat table seats nobody');
  assert.deepEqual(loVerdict({ tree: { ...R.tree, seat: { ann: '0', bob: '3' } }, uid: 'ann' }), { ok: false, code: 'bad_log', why: 'seats' }, '… its host is told the log is bad');
  for (const junk of [{ in: 5 }, { in: { 0: 'x' } }, { idle: 'no' }, { h: [1, 2] }, { e: 'x' }, { in: { 0: { 0: { deep: 1 } } } }]) assert.equal(loVerdict({ tree: { ...R.tree, ...junk }, uid: 'ann' }).ok, true, `junk in ${Object.keys(junk)[0]} is dropped, never thrown on`);
  assert.deepEqual([loMatchId('abc12'), loMatchId('ABC'), loMatchId('../x'), loMatchId('ab'), loMatchId(5), loMatchId('a'.repeat(17))], ['abc12', '', '', '', '', '']);
});

test('WIRED INTO /api/report — no new function, nothing written, nothing counts', () => {
  assert.equal(LIGHTSOUT_COUNTS, false, 'P1: judged + shown in the lab only');
  assert.equal(readdirSync(new URL('../api/', import.meta.url)).filter(f => f.endsWith('.js')).length, 8, 'the 8 functions stay 8');
  const rep = read('api/report.js'), lib = read('api/_lib/lightsout.js');
  assert.match(rep, /import \{ loVerdict, loMatchId \} from '\.\/_lib\/lightsout\.js';/);
  const fn = rep.slice(rep.indexOf('export async function lightsoutReplay'), rep.indexOf('export default route'));
  assert.match(fn, /const tree = await val\(`lo\/\$\{m\}`\);\s*return loVerdict\(\{ tree, uid, clock: \(\) => performance\.now\(\) \}\);/, 'ONE read of the tree, then the pure verdict');
  assert.doesNotMatch(fn, /\.(set|update|remove|transaction|push)\(|ref\(/, 'the lo branch writes nothing');
  const route = rep.slice(rep.indexOf('export default route'));
  assert.ok(route.indexOf('body.lo !== undefined') > 0 && route.indexOf('body.lo !== undefined') < route.indexOf('body.holdem'), 'answered before any report work');
  assert.match(route, /if \(!reportBudget\(uid, Date\.now\(\)\)\) \{ send\(res, 200, \{ ok: false, code: 'slow_down'/, 'under the report\'s call budget');
  const imports = [...lib.matchAll(/from '([^']+)'/g)].map(m => m[1]);
  assert.deepEqual(imports, ['../../js/games/lightsout/replay.js', '../../js/games/lightsout/net.js'], 'the server half is PURE (THE UNIT JOB INSTALLS NOTHING) — the SAME replay the phone runs');
  assert.ok(!/process\.env|Date\.now/.test(lib));
  assert.ok(LIVE.includes('lo') && !DURABLE.includes('lo') && !SECRET.includes('lo'), 'lo = a LIVE node (never in the backup)');
});

test('THE CEILING: a 30:00, 4-player log replays in a blink of the function\'s 15 s', () => {
  const C = recordRun({ seed: 15, seats: 4 });
  assert.deepEqual([C.tick, C.over], [36000, true]);
  const t = performance.now(), v = loVerdict({ tree: C.tree, uid: 'ann', clock: () => performance.now() }), all = performance.now() - t;
  assert.deepEqual([v.ok, v.cause, v.tick, v.hash, v.same, v.chunks, v.hashes.bad], [true, 'cap', 36000, C.hash, true, 72000, 0]);
  assert.ok(v.ms < 3000 && all < 3000, `the replay took ${v.ms} ms (the limit: 15,000)`);
  assert.equal(JSON.parse(read('vercel.json')).functions['api/report.js'].maxDuration, 15);
});
