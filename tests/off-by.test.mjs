// The daily suites' "off by N" (tests/integration/kit/off-by.mjs): exactly N off at EVERY target — the cloud's red of Dec 24 was a wrap past 999.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { offBy, missOf } from './integration/kit/off-by.mjs';

test('OFF BY N: exactly N away and a legal guess at every target 0 – 999, for every N the daily suites use; no suite wraps its guess', () => {
  for (const off of [0, 1, 3, 4, 300, 500]) for (let t = 0; t < 1000; t++) { const g = offBy(t, off); assert.equal(Math.abs(g - t), off, `${t} off ${off}`); assert.ok(g >= 0 && g < 1000, `${t} off ${off}: ${g}`); }
  for (const f of ['daily-module', 'progression']) assert.doesNotMatch(readFileSync(new URL(`./integration/${f}.test.mjs`, import.meta.url), 'utf8'), /guess: \([^\n]{0,60}\) % 1000/, f);
});

test('A WRONG WORD on any day: letter-free when there is one, else another answer, never undefined; no suite looks for one without that way out', () => {
  const L = ['AUDIO', 'TENOR', 'STERN', 'LYMPH', 'PIANO']; assert.equal(missOf(L, ['AUDIO', 'TENOR']), 'LYMPH'); assert.equal(missOf(L.filter(w => w !== 'LYMPH'), ['AUDIO', 'TENOR']), 'STERN');
  for (const f of ['daily-module.test.mjs', 'daily-tickets.mjs', 'e2e-password.mjs']) { const s = readFileSync(new URL(`./integration/${f}`, import.meta.url), 'utf8'); assert.match(s, /missOf\(pwLists\(\)\.answers/, f); assert.doesNotMatch(s, /size === 5 && !/, f); }
});
