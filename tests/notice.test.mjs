// BREACH P4b — THE CONSOLE NOTICE (the owner, Dec 20 8:55 am — js/ui/notice.js; docs/title.md "THE CONSOLE NOTICE"): ONE row, shown ONCE a phone from
// BREACH's go-live (the server's clock) for 7 days, on the city only, never over a game / a room / a daily / another sheet; storage that fails = seen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { turnAt } from '../js/core/week.js';
import { BREACH_SWITCH, ALT_PAIRS } from '../js/core/alt-pairs.js';
import { RESCORE_DAY, PLACE_FROM, PLACE_BONUS } from '../js/core/daily-points.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
// (notice.js reaches the boot's firebase.js + store.js: its PURE rule is read the way the page runs it — its source, its numbers)
const src = read('js/ui/notice.js');
const noticeDue = new Function(`return ${/export const noticeDue = ([^\n]+);/.exec(src)[1]}`)();

test('THE ROW: one id, from BREACH\'s go-live line for 7 days; the text\'s claims hold (the switch, the place bonus + the no-cap day are the same Monday)', () => {
  assert.match(src, /from: turnAt\(BREACH_SWITCH\),/); assert.match(src, /until: turnAt\(BREACH_SWITCH\) \+ 7 \* DAY,/);
  assert.match(src, /title: 'NEW THIS WEEK'/);
  for (const t of ['BREACH IS NOW A DAILY', 'It takes turns with HIGH RISE', 'HOW THE DAILIES SCORE', '+15 for 1st, +10 for 2nd, +5 for 3rd', 'COMING SOON']) assert.ok(src.includes(t), t);
  assert.equal(BREACH_SWITCH, RESCORE_DAY, '"From today" — the place bonus + the no-cap curves start on the go-live Monday');
  assert.equal(PLACE_FROM, RESCORE_DAY); assert.deepEqual([...PLACE_BONUS], [15, 10, 5]);
});

// CITY FIX PASS 1 (the inbox, Dec 20 5:32 pm): + HIGH RISE's twist + A NEW LOOK, in the owner's order; the twist line's names are the code's
test('THE ROW (Dec 20 5:32 pm): five sections in order; HIGH RISE\'s twist names = the code\'s; never "a new one each time" (the daily days repeat)', async () => {
  const L = await import('../js/games/highrise/logic.js');
  const order = ['BREACH IS NOW A DAILY', 'HIGH RISE GETS A DAILY TWIST', 'HOW THE DAILIES SCORE', 'A NEW LOOK', 'COMING SOON'].map(t => src.indexOf(`b: '${t}'`));
  assert.ok(order.every(i => i > 0) && order.every((i, k) => !k || i > order[k - 1]), String(order));
  assert.match(src, /GOLD FLOORS, WIDE LOAD or NIGHT SHIFT/);
  assert.deepEqual(['gold', 'wide', 'night'].map(L.twistName), ['GOLD FLOORS', 'WIDE LOAD', 'NIGHT SHIFT']);
  assert.equal(L.TWIST_DAY, 'd20261221');
  assert.ok(!/new one each time/i.test(src));
  // (why it was cut: two HIGH RISE dailies in a row could share a twist — Dec 22 + Dec 24 both GOLD FLOORS; HIGH RISE — THE TWIST REPEAT FIX (Dec 21)
  //  made the day avoid the PREVIOUS HIGH RISE DAY's twist, so the shorter line stays true — tests/highrise-twist-repeat.test.mjs)
  assert.notEqual(L.dayTwist('d20261222'), L.dayTwist('d20261224'), 'THE TWIST REPEAT FIX: two HIGH RISE dailies in a row never share a twist');
  assert.match(src, /id: 'breach-live-1'/, 'the id kept — nobody sees it before Monday 4 am');
  // CITY PASS 2 — ONE RULE FOR EVERY PAIR: the BREACH line says every paired daily takes turns from today — true: every pair's switch IS the go-live
  assert.match(src, /from today every paired daily takes turns, every other day/);
  // COAST CLEAR — THE RADAR (Dec 20–21): its new look is on main (it ships with this line) — A NEW LOOK names THE PASSWORD + COAST CLEAR, exactly
  assert.ok(src.includes(`[{ b: 'A NEW LOOK' }, ' — THE PASSWORD and COAST CLEAR both have a whole new look. Take a look.'],`), 'A NEW LOOK: both, the owner\'s words');
  assert.ok(existsSync(new URL('../js/games/coastclear/fit.js', import.meta.url)) && /^export const UPSCALE = "Real-ESRGAN /m.test(read('js/games/coastclear/art.js')), 'COAST CLEAR\'s new look (THE RADAR) is in the code that ships');
  for (const p of ALT_PAIRS) assert.equal(p.from, BREACH_SWITCH, `"from today every paired daily": ${p.games} switches on the go-live Monday`);
});

test('DUE: never before the go-live line, once after it (a seen id = done), gone after 7 days; a storage that fails = seen', () => {
  const from = turnAt(BREACH_SWITCH), row = { id: 'n1', from, until: from + 7 * 864e5 };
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
