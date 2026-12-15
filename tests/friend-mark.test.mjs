// "· FRIEND" OFF EVERY SLIM CARD (THE PLAYERS' PASS — the owner, Dec 15: "the card marks nothing; the FRIENDS box is how you find friends"). THE TWO
// GIFTS PASS (Dec 10) took the words off the plate but kept a `friend` option every dailies list still passed; this pass took the option out of
// the builders themselves, so no list can bring it back. The screens' own check: tests/integration/e2e-week-points.mjs (every list's sub-lines).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, ROOT), 'utf8');
const walk = d => readdirSync(new URL(d, ROOT)).flatMap(f => { const p = join(d, f).replace(/\\/g, '/'); return statSync(new URL(p, ROOT)).isDirectory() ? walk(p + '/') : p.endsWith('.js') ? [p] : []; });
const code = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');   // (comments out: a comment may name the old rule)

test('the slim card builders take NO friend option (vault/strip.js#stripEl · ui/strip-board.js#stripFor)', () => {
  const S = code(read('js/vault/strip.js')), B = code(read('js/ui/strip-board.js'));
  const sig = /export function stripEl\(\{([^}]*)\}\)/.exec(S);
  assert.ok(sig && !/\bfriend\b/.test(sig[1]), `stripEl's options: ${sig && sig[1]}`);
  const body = B.slice(B.indexOf('export function stripFor'), B.indexOf('export function stripFx'));
  assert.doesNotMatch(body, /\bfriend\b/, 'stripFor passes no friend');
});

test('no screen passes a friend mark to a slim card, and no screen writes "· FRIEND" on one', () => {
  const bad = [];
  for (const f of walk('js/')) {
    const s = code(read(f));
    if (/stripFor\([^)]*\bfriend\s*:/.test(s) || /stripEl\(\{[^)]*\bfriend\s*[:,}]/.test(s)) bad.push(`${f}: a friend option`);
    if (/['"`][^'"`\n]*·\s*FRIEND\b/.test(s)) bad.push(`${f}: "· FRIEND" in a string`);
  }
  assert.deepEqual(bad, []);
});
