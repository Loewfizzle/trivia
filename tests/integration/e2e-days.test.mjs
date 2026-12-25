// THE DAILIES' E2Es RUN ON ANY DAY (THE DAILIES — BUG HUNT, Dec 21): since THE PAIRS SWITCH a daily is open every other day, and a suite whose server
// was started the way its OWN HEADER says went red (a mute 30 s timeout) on the other half's days: e2e-coastclear + e2e-daily-release on one half's days,
// e2e-glow-daily + e2e-breach-daily on the other's. Here the header's command itself is read, and the set the server would open is asked for on the next 400 days.
import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { syncDailies, liveFor } from '../../api/_lib/dailies.js';
import { dayNum, dayOf } from '../../js/core/streak.js';
const SUITES = { 'e2e-password': ['password'], 'e2e-coastclear': ['coastclear'], 'e2e-daily': ['password', 'coastclear', 'highrise', 'freefall'], 'e2e-glow-daily': ['glow'],
  'e2e-glow-daily-b': ['glow', 'coastclear'], 'e2e-highrise-daily': ['highrise'], 'e2e-highrise-daily-b': ['highrise'], 'e2e-freefall-daily': ['freefall'],
  'e2e-sideways-daily': ['sideways'], 'e2e-sideways-daily-music': ['sideways'], 'e2e-breach-daily': ['breach'], 'e2e-borderline-daily': ['borderline'], 'e2e-drop': ['drop'], 'e2e-daily-release': ['highrise', 'freefall'],
  'e2e-seven-dailies': ['password', 'coastclear', 'glow', 'drop', 'jaywalk', 'highrise', 'freefall'], 'e2e-jaywalk-daily-clock': ['jaywalk'], 'e2e-jaywalk-daily': ['jaywalk'], 'e2e-jaywalk-clock': ['jaywalk'], 'e2e-jaywalk-daily-run': ['jaywalk', 'drop'] };
const SCHED = { 'e2e-jaywalk-daily-clock': ['jaywalk'], 'e2e-jaywalk-daily': ['jaywalk'], 'e2e-jaywalk-clock': ['jaywalk'], 'e2e-jaywalk-daily-run': ['jaywalk', 'drop'] };   // (the go-lives these set themselves: progress/dlive)
test('the server each dailies E2E asks for in its header opens that suite\'s games on every one of the next 400 days', () => {
  const keep = { ...process.env };
  const clear = () => { for (const k of Object.keys(process.env)) if (/^DAILY_TEST/.test(k)) delete process.env[k]; };
  const days = Array.from({ length: 400 }, (_, i) => dayOf(dayNum('d20261221') + i)), bad = [];
  try {
    for (const [f, games] of Object.entries(SUITES)) {
      const head = readFileSync(new URL(`./${f}.mjs`, import.meta.url), 'utf8').split('\n').slice(0, 30).join(' ').replace(/\s*\/\/\s*/g, ' ');
      const cmd = (head.match(/((?:[A-Z_]+=\S+ )+)node\s+scripts\/serve\.mjs/) || [])[1];
      assert.ok(cmd && /DAILY_TEST=1 /.test(cmd), `${f}: its header says how to start its server`);
      clear(); for (const x of cmd.trim().split(' ')) if (/^DAILY_TEST/.test(x)) { const [k, v] = x.split('='); process.env[k] = v; }
      const shut = days.filter(d => { syncDailies(true, Object.fromEntries((SCHED[f] || []).map(g => [g, { from: 'd20261221' }])), d); const l = liveFor(d); return games.some(g => !l.includes(g)); });
      if (shut.length) bad.push(`${f}: shut on ${shut.length} of ${days.length} days (${shut.slice(0, 3).join(', ')} …)`);
    }
  } finally { clear(); Object.assign(process.env, keep); }
  assert.deepEqual(bad, []);
});
