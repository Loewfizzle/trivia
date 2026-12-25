// BREACH P4b — THE CONSOLE NOTICE (the owner, Dec 20 8:55 am — js/ui/notice.js; docs/title.md "THE CONSOLE NOTICE"): ONE row, shown ONCE a phone from
// a daily's go-live (the server's clock; now BORDERLINE's, before it BREACH's) for 7 days, on the city only, never over a game / a room / a daily / another sheet; storage that fails = seen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { turnAt } from '../js/core/week.js';
import { BORDERLINE_SWITCH, altPairOf } from '../js/core/alt-pairs.js';
import { DAILIES, isPlayable } from '../js/config.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
// (notice.js reaches the boot's firebase.js + store.js: its PURE rule is read the way the page runs it — its source, its numbers)
const src = read('js/ui/notice.js');
const noticeDue = new Function(`return ${/export const noticeDue = ([^\n]+);/.exec(src)[1]}`)();

test('THE ROW (BORDERLINE DAILY B): one new id, from BORDERLINE\'s go-live line for 7 days; ONE section, the owner\'s words; its claims hold', () => {
  assert.match(src, /from: turnAt\(BORDERLINE_SWITCH\),/); assert.match(src, /until: turnAt\(BORDERLINE_SWITCH\) \+ 7 \* DAY,/);
  assert.match(src, /id: 'borderline-live-1'/, 'a new id: a phone that saw BREACH\'s sees this one, once');
  assert.match(src, /date: 'MON DEC 28'/); assert.match(src, /title: 'NEW THIS WEEK'/);
  assert.deepEqual([...src.matchAll(/\{ b: '([^']+)' \}/g)].map(m => m[1]), ['BORDERLINE IS A NEW DAILY']);
  assert.ok(src.includes('Name the country, find the state, know the capital. 20 questions, one try. It takes turns with JAYWALK, every other day. You can still play JAYWALK itself any time.'));
  // the claims: the date line is the go-live's own · the pair · one try · JAYWALK the game stays open
  const d = new Date(Date.UTC(+BORDERLINE_SWITCH.slice(1, 5), +BORDERLINE_SWITCH.slice(5, 7) - 1, +BORDERLINE_SWITCH.slice(7, 9)));
  assert.equal(d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '').toUpperCase(), 'MON DEC 28');
  assert.deepEqual([...altPairOf('borderline').games], ['borderline', 'jaywalk']); assert.equal(DAILIES.find(r => r.id === 'borderline').tries, undefined, 'one try');
  assert.equal(isPlayable('jaywalk'), true);
});

test('DUE: never before the go-live line, once after it (a seen id = done), gone after 7 days; a storage that fails = seen', () => {
  const from = turnAt(BORDERLINE_SWITCH), row = { id: 'n1', from, until: from + 7 * 864e5 };
  assert.equal(noticeDue(row, from - 1, null), false, '3:59:59 am: not yet');
  assert.equal(noticeDue(row, from, null), true, '4:00 am Monday: due');
  assert.equal(noticeDue(row, from + 3 * 864e5, 'n1'), false, 'seen: never again');
  assert.equal(noticeDue(row, from + 3 * 864e5, 'n0'), true, 'an OLDER notice seen: this one shows (a new id = once more)');
  assert.equal(noticeDue(row, from + 7 * 864e5, null), false, 'a week on: gone');
  assert.equal(noticeDue(row, from + 864e5, undefined), false, 'storage that fails = seen');
});

test('WHERE: a LAZY chunk from the city a moment after its reveal; it waits for a game, a room, a daily or another sheet; the kit\'s WHAT\'S NEW sheet (ONE GOT IT)', () => {
  const title = read('js/screens/title.js');
  assert.match(title, /lazyImport\(import\('\.\.\/ui\/notice\.js'\)/); assert.doesNotMatch(title, /^import [^\n]*notice\.js/m, 'never a boot import');
  // (THE TWIST REPEAT FIX, Dec 21: + a pending INVITE — the notice opened over an invite link and the guest's JOIN tap landed on it: the cloud's e2e-presence)
  assert.match(src, /const blocked = \(\) => !!state\.code \|\| !!state\.invite \|\| state\.view === 'setup' \|\| !!state\.daily \|\| !!document\.querySelector\(KEYPOP_COVERED\) \|\| !!\(busy && busy\(\)\);/);
  assert.match(src, /openWhatsNew\(\{ game: 'console'/);
  assert.match(src, /mark\(row\.id\);/, 'seen as it opens');
});

// OC10 — THE CLOUD's RED (Dec 21): from MONDAY'S NOTICE's 4 am the sheet opened over the city on every fresh harbor page (six jobs red on the
// week's dates alone). A harbor test phone is a REGULAR who has seen this week's notice — its id read from notice.js, never a date; the notice's
// own checks open it directly (openNotice)
test('OC10: the harbor kit\'s test phones have seen THIS week\'s notice (its id from notice.js — TESTS ARE NEVER DATE-BOUND)', async () => {
  const { readFileSync } = await import('node:fs');
  const kit = readFileSync('tests/integration/harbor-e2e/kit.mjs', 'utf8'), src = readFileSync('js/ui/notice.js', 'utf8');
  assert.match(kit, /export const NOTICE_ID = \(\/\\bid: '\(\[\^'\]\+\)'\/\.exec\(readFileSync\(new URL\('\.\.\/\.\.\/\.\.\/js\/ui\/notice\.js'/);
  assert.match(kit, /if \(noticeId && !localStorage\.getItem\('ns:notice'\)\) localStorage\.setItem\('ns:notice', noticeId\);/);
  assert.ok(/\bid: '[^']+'/.test(src), 'notice.js names its id the way the kit reads it');
});
