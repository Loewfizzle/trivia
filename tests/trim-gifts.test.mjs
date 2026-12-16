// THE TRIM + GIFT PASS (Dec 16 2026 — docs/harbor/passes/trim-gifts.md): THE GIFT CHECK's pure halves + the gates read from the source.
//   - THE RECORD: a closed reveal's choice ('worn' only when WEAR IT AND worn; LATER = 'kept'); a gift's STATE (WAITING · SEEN · WORN · KEPT,
//     + WORN NOW from the profile; a gift given before the record = SEEN with no date while its line is gone);
//   - the owner's two buttons sit behind the admin gate; the reveal is never SEEN by a FORCED close (a match starting) — it plays next open;
//   - THE NAME CASE: a name made only of symbols (":]") parses, keys, shows on the board.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { giftChoice, giftState, giftStateLabel, GIFT_STATES } from '../js/core/gift-cards.js';
import { nameKey, boardName, isOffensive, cleanBoardName } from '../js/core/names.js';
import { parseTag } from '../js/core/harbor-radio.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const fmt = t => `T${t}`;

test('THE RECORD — the choice a closed reveal keeps: WEAR IT = worn (only when worn), LATER = kept; an old phone by what it wears', () => {
  assert.equal(giftChoice('worn', true), 'worn');
  assert.equal(giftChoice('worn', false), 'kept', 'a phone saying "worn" without wearing it is not believed');
  assert.equal(giftChoice('kept', true), 'kept', 'LATER after the owner equipped it: the player chose LATER');
  assert.equal(giftChoice('kept', false), 'kept');
  assert.equal(giftChoice('', true), 'worn', 'an old phone (no word) wearing it');
  assert.equal(giftChoice(undefined, false), 'kept');
});

test('THE STATES — WAITING · SEEN <when> · WORN · KEPT, + WORN NOW whatever the record says', () => {
  assert.deepEqual(GIFT_STATES, ['waiting', 'seen', 'worn', 'kept']);
  const rec = { pid: 'p', at: 5 };
  assert.deepEqual(giftState(rec, { queued: true }), { st: 'waiting', at: 0, now: false, again: false });
  assert.equal(giftStateLabel(giftState(rec, { queued: true }), fmt), 'WAITING — not seen yet');
  // a gift from before THE GIFT CHECK: no record of its own — the line gone = SEEN, the moment unknown; a stamped line = SEEN <then>
  assert.deepEqual(giftState(rec, {}), { st: 'seen', at: 0, now: false, again: false });
  assert.equal(giftStateLabel(giftState(rec, {}), fmt), 'SEEN (before the record began)');
  assert.equal(giftStateLabel(giftState(rec, { qSeen: 77 }), fmt), 'SEEN T77');
  // the record
  assert.equal(giftStateLabel(giftState({ ...rec, seenAt: 9, choice: 'worn' }, { worn: true }), fmt), 'SEEN T9 · WORN · WORN NOW');
  assert.equal(giftStateLabel(giftState({ ...rec, seenAt: 9, choice: 'worn' }, { worn: false }), fmt), 'SEEN T9 · WORN', 'worn on the reveal, changed since');
  assert.equal(giftStateLabel(giftState({ ...rec, seenAt: 9, choice: 'kept' }, {}), fmt), 'SEEN T9 · KEPT');
  assert.equal(giftStateLabel(giftState({ ...rec, seenAt: 9, choice: 'kept' }, { worn: true }), fmt), 'SEEN T9 · KEPT · WORN NOW', 'EQUIP FOR THEM after a LATER');
  // WAITING wins over an older record (SHOW AGAIN re-queued it) — and says so
  const again = giftState({ ...rec, seenAt: 9, choice: 'kept', again: 12 }, { queued: true });
  assert.equal(again.st, 'waiting'); assert.equal(again.again, true);
  assert.equal(giftStateLabel(again, fmt), 'WAITING — shown again, not seen yet');
  assert.equal(giftState({ ...rec, seenAt: 20, choice: 'kept', again: 12 }, {}).again, false, 'seen again: no longer waiting');
  // WORN NOW while still WAITING (EQUIP FOR THEM before their next open)
  assert.equal(giftStateLabel(giftState(rec, { queued: true, worn: true }), fmt), 'WAITING — not seen yet · WORN NOW');
});

test('THE ADMIN GATE — giftEquipFor + giftShowAgain answer only past the owner check; audited; never a pid on screen', () => {
  const a = read('api/admin.js');
  const gate = a.indexOf("if (!admin) throw new ApiError(403, 'not_admin'");
  assert.ok(gate > 0);
  for (const act of ['giftList', 'giftGive', 'giftEquipFor', 'giftShowAgain']) {
    const at = a.indexOf(`case '${act}':`);
    assert.ok(at > gate, `${act} sits behind the admin gate`);
  }
  assert.match(a, /case 'giftEquipFor': \{ const r = await giftEquipFor\(me, body, now\); await audit\(me, 'giftEquipFor'/);
  assert.match(a, /case 'giftShowAgain': \{ const r = await giftShowAgain\(me, body, now\); await audit\(me, 'giftShowAgain'/);
  const ui = read('js/admin/admin.js');
  const row = ui.slice(ui.indexOf('function givenRow'), ui.indexOf('async function giftConfirm'));
  assert.ok(row.length > 200 && !/\.pid\b/.test(row), 'the given row never prints a pid');
  assert.match(row, /MEMBER Nº/);
  const conf = ui.slice(ui.indexOf('async function giftConfirm'), ui.indexOf('async function giveGift'));
  assert.match(conf, /openSheet\(/, 'the confirm is THE SHEET (never a pop-up a phone can lose)');
  const g = read('api/_lib/gifts.js');
  const eq = g.slice(g.indexOf('export async function giftEquipFor'), g.indexOf('export async function giftShowAgain'));
  assert.match(eq, /pstats\/\$\{pid\}\/it\/\$\{card\}/, 'EQUIP FOR THEM: only a card that player owns');
  assert.match(eq, /'done_once'/, 'once');
  assert.match(eq, /profiles\/\$\{pid\}\/cd`\]: card, \[`profiles\/\$\{pid\}\/f`\]: null/, 'the same write as their own EQUIP IT (api/profile.js style)');
});

test('THE REVEAL — WEAR IT + LATER; a FORCED close (a match starting) is never SEEN: the gift plays again next open', () => {
  const r = read('js/profile/gift-reveal.js');
  assert.match(r, /'YOU GOT A GIFT'/);
  assert.match(r, /tubeButton\(worn \? 'EQUIPPED ✓' : 'WEAR IT', \{ kind: 'main'/, 'ONE big WEAR IT — the pink main');
  assert.match(r, /closeWord: worn \? \(more \? 'NEXT GIFT ›' : 'DONE'\) : 'LATER'/, 'a small LATER (the sheet\'s quiet close)');
  const close = r.slice(r.indexOf('const onClose = why =>'), r.indexOf('// WEAR IT'));
  assert.ok(close.indexOf("why === 'forced'") >= 0 && close.indexOf("why === 'forced'") < close.indexOf('giftSeen'), 'forced → returns before giftSeen');
  assert.match(close, /c: worn \? 'worn' : 'kept'/, 'the choice goes to the record');
  const full = read('js/vault/full.js');
  assert.match(full, /onCloseAll\(\(\) => \{ if \(open\) open\.close\('forced'\); \}\)/, 'closeAll (a match starting — room-city.js) closes it FORCED');
  assert.match(full, /if \(open\) open\.close\('replaced'\);/);
  assert.match(full, /onclick: \(\) => close\(\) \}, who\.closeWord/, 'the player\'s own close is not forced (never passes the click event as a reason)');
  assert.match(read('js/screens/room-city.js'), /closeAll\(\);   \/\/ \(FR6 FIXES A — B1: EVERY sheet \+ overlay on every phone/, 'the match start still closes every sheet');
});

test('THE NAME CASE — a name made only of symbols (":]#5061") parses, keys, shows', () => {
  assert.deepEqual(parseTag(':]#5061'), { name: ':]', tag: '5061' });
  assert.deepEqual(parseTag(' :] # 5061 '), { name: ':]', tag: '5061' });
  assert.equal(nameKey(':]'), ':]');
  assert.equal(cleanBoardName(':]'), ':]');
  assert.equal(isOffensive(':]'), false);
  assert.equal(boardName(':]'), ':]', 'the board shows it as typed (not "Player")');
  // the tag key the server looks under: api/_lib/profiles.js#encodeKey (a firebase-admin module — its rule read from the source)
  const enc = /export const encodeKey = s => (.+);\n/.exec(read('api/_lib/profiles.js'));
  assert.ok(enc);
  const encodeKey = new Function('s', `return ${enc[1]};`);
  assert.equal(encodeKey(':]'), ':%5d', '"]" is escaped: tags/:%5d/5061 is a legal database key');
  assert.ok(!/[.#$[\]/]/.test(encodeKey(':]#[.$/')));
});
