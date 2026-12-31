// A REPLACED SOUND NEEDS A NEW ADDRESS (the owner, Dec 31 — docs/audio.md "A REPLACED SOUND"): a phone keeps every /audio file for good under its address (sw.js#audioFetch), the edge for 7 days. NORDHOUSE's
// run B put five new sounds under their old names, and the owner's iPhone went on playing the old ones. tests/fixtures/sfx-addresses.json = every mp3 of audio/sfx/ by the address the phone asks for → its md5.
// A row STAYS when its file goes or gets a new address: what a phone once kept there is never anything else. (password-nordhouse/: its ?v= IS its md5 — tests/password-nordhouse.test.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const ROOT = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, ROOT));
const PG_REV = /\bPG_REV = (\d+)/.exec(read('js/audio/progress-sfx.js').toString())[1];
/** the address a phone asks for (only the progression's sounds have a number: js/audio/progress-sfx.js) */
const addressOf = f => `audio/sfx/${f}${/^pg-/.test(f) ? `?v=${PG_REV}` : ''}`;
/** PURE: what is wrong with { address: md5 } against the kept rows */
const wrong = (now, kept) => Object.entries(now).filter(([a, m]) => kept[a] !== m).map(([a, m]) => (kept[a] ? `${a}: other bytes under the same address: a phone that has it keeps playing the old sound. It needs a new name or new ?v` : `${a} is new: add its row to tests/fixtures/sfx-addresses.json (never change or remove another) → "${a}": "${m}"`));

test('every mp3 in audio/sfx/: the bytes under an address never change', () => {
  const files = readdirSync(new URL('audio/sfx/', ROOT), { recursive: true }).map(f => String(f).replaceAll('\\', '/')).filter(f => f.endsWith('.mp3') && !f.startsWith('password-nordhouse/'));
  assert.ok(files.length >= 80, `${files.length} files`);
  const now = Object.fromEntries(files.sort().map(f => [addressOf(f), createHash('md5').update(read(`audio/sfx/${f}`)).digest('hex')]));
  assert.deepEqual(wrong(now, JSON.parse(read('tests/fixtures/sfx-addresses.json'))), []);
});

test('the guard itself: other bytes = red; a new name or a new ?v = only its row is asked for; a row without a file is fine', () => {
  const kept = { 'a.mp3': '1', 'b.mp3?v=2': '2', 'gone.mp3': '3' };
  assert.deepEqual(wrong({ 'a.mp3': '1', 'b.mp3?v=2': '2' }, kept), []);
  assert.match(wrong({ 'a.mp3': '9' }, kept)[0], /new name or new \?v/);
  assert.match(wrong({ 'b.mp3?v=3': '9' }, kept)[0], /is new: add its row/);
});
