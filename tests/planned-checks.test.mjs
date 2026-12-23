// THE PLANNED COUNT (THE DAILIES — BUG HUNT, Dec 21): tests/integration/kit/planned.mjs turns every early end into a red, and every dailies E2E uses it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
const kit = new URL('./integration/kit/planned.mjs', import.meta.url).href;
const run = body => { const r = spawnSync(process.execPath, ['--input-type=module', '-e', `import { planned } from ${JSON.stringify(kit)}; let n = 0; ${body}`], { encoding: 'utf8', timeout: 20000 }); return { code: r.status, out: r.stdout }; };

test('a suite that ends early is red, whichever way it ends: exit(0), nothing left to do, an await that never comes; a whole run is green', () => {
  for (const body of ['planned("x", 3, () => n); n = 2; process.exit(0);', 'planned("x", 3, () => n); n = 2;', 'planned("x", 3, () => n); n = 2; await new Promise(() => {});']) {
    const r = run(body); assert.notEqual(r.code, 0, body); assert.match(r.out, /ended after 2 of its 3 planned checks/, body);
  }
  assert.equal(run('planned("x", 3, () => n); n = 3; process.exit(0);').code, 0);
  assert.equal(run('planned("x", 3, () => n); n = 4;').code, 0);
  assert.equal(run('planned("x", 3, () => n); n = 3; process.exit(2);').code, 2, 'a red stays the red it was');
  assert.equal(run('planned("x", 3, () => n, { part: true }); n = 1;').code, 0);
  assert.notEqual(run('planned("x", 3, () => n, { part: true });').code, 0, 'a part that checked nothing');
});

test('every dailies E2E says its planned number of checks', () => {
  const dir = new URL('./integration/', import.meta.url);
  const all = readdirSync(dir).filter(f => /^e2e-(.*dail.*|password|coastclear|drop|week-points)\.mjs$/.test(f));
  assert.ok(all.length >= 18, String(all.length));
  for (const f of [...all, 'gl-look.mjs', 'cc-look.mjs', 'password-look.mjs']) assert.match(readFileSync(new URL(f, dir), 'utf8'), /^planned\('[\w-]+', \d+, /m, f);
});

// ROOMS & MATCHES — BUG HUNT (Dec 22): every suite that plays a ROOM or a MATCH. A new one goes on this list; the dead ones are gone or named in docs/testing.md.
const ROOMS = ['close-twice', 'conn', 'console-fix', 'endboard', 'fix-pass', 'freefall-match', 'gone', 'highrise-hold', 'highrise-match', 'holdem', 'hush', 'idle', 'jaywalk-clock',
  'jaywalk-match', 'lid', 'oc-2', 'oc-late', 'oc-luck', 'oc-new', 'oc-sideways', 'oc-slow', 'oc-solo', 'oc-lost', 'oc-end', 'phone-dailies', 'phone-hands', 'phone-solo', 'phone-sound', 'phone-update', 'play-bounce', 'playnow', 'presence', 'prism', 'prism-leak', 'profiles', 'rematch',
  'room-doors', 'room-gone', 'sideways-clock', 'sideways-frames', 'sideways-match', 'sideways-nogl', 'sideways-rematch', 'smoke', 'stall-host', 'votes'];
test('every room + match E2E says its planned number of checks; none calls a run that checked nothing a pass', () => {
  const dir = new URL('./integration/', import.meta.url);
  for (const f of ROOMS) {
    const s = readFileSync(new URL(`e2e-${f}.mjs`, dir), 'utf8');
    assert.match(s, /^planned\('e2e-[\w-]+', /m, f);
    assert.doesNotMatch(s, /SKIPPED[^\n]*process\.exit\(0\)/, `${f}: a suite that can not run is not green`);
  }
});
// THE BOOT SCREEN's OWN CEILING (Dec 22 — the cloud's red, run 51222631118: e2e-prism's second phone still showed it after 15 s, on a machine drawing two
// cities at once; a page slowed 12 × holds it 15.1 s, then JOIN answers). app.js#holdBoot keeps it up to 22 s while the city's first bake is coming, on
// purpose: a suite that gives up on it sooner calls a phone that is only slow broken
test('no suite gives up on the boot screen before the app does (app.js#holdBoot: 22 s)', () => {
  const at = new URL('../', import.meta.url), app = readFileSync(new URL('js/app.js', at), 'utf8');
  const m = /onScreenWait\((\d+)\)\.then\(function more\(n = 0\) \{ return cityBaking\(\) && n < (\d+) \? onScreenWait\((\d+)\)/.exec(app);
  assert.ok(m, 'app.js#holdBoot'); const ceiling = +m[1] + m[2] * m[3];
  assert.equal(ceiling, 22_000);
  let seen = 0;
  for (const f of readdirSync(new URL('tests/integration/', at)).filter(x => /^e2e-.*\.mjs$/.test(x)))
    for (const [, ms] of readFileSync(new URL(`tests/integration/${f}`, at), 'utf8').matchAll(/waitForFunction\(\(\) => !document\.getElementById\('boot'\)[^\n]*?\{ timeout: (\d+) \}/g)) { seen++; assert.ok(+ms > ceiling, `${f}: ${ms} ms`); }
  assert.ok(seen >= 10, `${seen} waits read`);
});
