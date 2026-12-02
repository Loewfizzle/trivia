// WHERE IT CAME FROM (THE XP SCREEN + THE RACE, Dec 1 — the owner, 8:20 pm): every item in the catalog says how it is earned — ONE pure function
// (api/_lib/item-source.js#itemSource), from the tables that already decide it; it rides ONLY on an OWNED item's display row (catalog.js#displayOf),
// never a row for an item a response doesn't carry (ITEM NAMES ONLY TO OWNERS — tests/vault-names.test.mjs stays green beside it).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ITEM_ROWS, ACH_ROWS, LEVEL_REWARD_ROWS, MILESTONE_ITEMS, SEASONAL_ITEMS, displayOf, withShow } from '../api/_lib/catalog.js';
import { itemSource } from '../api/_lib/item-source.js';
import { STARTER, SIGN_EMBLEMS } from '../js/core/items.js';
import { pctShort } from '../js/core/pct.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const KINDS = ['starter', 'level', 'streak', 'achievement', 'season', 'sighting', 'gift', 'founder', 'dev'];

test('EVERY item in the catalog has a source — none unknown; the label + detail are words, the kind one of the nine', () => {
  const unknown = [], seen = new Set();
  for (const id of [...ITEM_ROWS.map(x => x.id), ...STARTER]) {
    const s = itemSource(id);
    if (!s) { unknown.push(id); continue; }
    assert.ok(KINDS.includes(s.kind), `${id}: ${s.kind}`);
    assert.ok(typeof s.label === 'string' && s.label.length >= 3 && s.label.length <= 16 && s.label === s.label.toUpperCase(), `${id}: the tile's label "${s.label}" (short caps)`);
    assert.ok(typeof s.detail === 'string' && s.detail.length >= 8, `${id}: the detail`);
    seen.add(s.kind);
  }
  assert.deepEqual(unknown, [], `${unknown.length} items with no source`);
  assert.deepEqual([...seen].sort(), [...KINDS].sort(), 'every kind is used');
  assert.equal(itemSource('card-nope'), null, 'an unknown id: nothing');
});

test('THE SOURCES follow the tables: the level, the streak night, the achievement (its name + line), the holiday, the sighting, a gift / dev 1 OF 1, FOUNDER, the starter set', () => {
  for (const r of LEVEL_REWARD_ROWS) if (!STARTER.includes(r.item)) { const s = itemSource(r.item); if (s.kind === 'level') assert.equal(s.label, `LEVEL ${LEVEL_REWARD_ROWS.find(x => x.item === r.item).lvl}`); }
  assert.deepEqual(itemSource('card-champagne'), { kind: 'level', label: 'LEVEL 25', detail: 'Reached LEVEL 25.' });
  for (const [n, ids] of Object.entries(MILESTONE_ITEMS)) for (const id of ids) assert.equal(itemSource(id).label, `STREAK ${n}`, id);
  for (const a of ACH_ROWS) if (a.item) { const s = itemSource(a.item); assert.equal(s.kind, 'achievement', a.item); assert.ok(s.detail.startsWith(`${ACH_ROWS.find(x => x.item === a.item).name} — `), s.detail); }
  for (const id of Object.values(SEASONAL_ITEMS)) assert.equal(itemSource(id).kind, 'season', id);
  assert.equal(itemSource('emb-hw').label, 'HALLOWEEN');
  for (const x of ITEM_ROWS.filter(r => r.sg)) assert.match(itemSource(x.id).detail, /^You spotted THE .+ over the city\.$/, x.id);
  for (const x of ITEM_ROWS.filter(r => r.gift)) assert.match(itemSource(x.id).detail, /1 OF 1$/, x.id);
  assert.deepEqual([itemSource('card-dev-source').label, itemSource('card-founder').label], ['DEV', 'FOUNDER']);
  for (const id of [...SIGN_EMBLEMS, 'card-gilded']) assert.equal(itemSource(id).label, 'STARTER', id);
});

test('ONLY TO OWNERS: `src` rides on an owned item\'s display row — never a row for an id the response does not carry', () => {
  const d = displayOf(['card-champagne', 'emb-sign-bolt']);
  assert.deepEqual(Object.keys(d).sort(), ['card-champagne', 'emb-sign-bolt']);
  assert.deepEqual(d['card-champagne'].src, itemSource('card-champagne')); assert.equal(d['emb-sign-bolt'].src.label, 'STARTER');
  const r = withShow({ items: ['card-champagne'] });
  assert.deepEqual(Object.keys(r.show.items), ['card-champagne'], 'an outcome: its own items only');
  const me = withShow({ stats: { it: { 'card-velvet': 1 }, ac: {} } });
  assert.deepEqual(Object.keys(me.show.items).sort(), ['card-velvet', ...STARTER].sort(), 'the profile: what it owns + the starter set (public)');
  const dump = JSON.stringify(me.show);
  for (const x of ITEM_ROWS.filter(y => y.id !== 'card-velvet' && !STARTER.includes(y.id))) assert.ok(!dump.includes(`"${x.name}"`) || ['GILDED'].includes(x.name), `no other item's name: ${x.name}`);
});

test('HOW RARE: the trophy case\'s own words; under 1 % = <1%; CUSTOMIZE + the held card read the same', () => {
  assert.equal(pctShort(12), '12%'); assert.equal(pctShort(0.4), '<1%'); assert.equal(pctShort(0), ''); assert.match(read('js/progress/look.js'), /export const pctLine = p => \(p \? `\$\{pctShort\(p\)\} of players have this` : ''\);/, 'the trophy case’s words, under 1 % = <1%');
  assert.match(read('api/_lib/owners.js'), /p < 0\.95 \? Math\.max\(0\.1, Math\.round\(p \* 10\) \/ 10\)/, 'the server keeps a decimal under 1 %');
  const dress = read('js/vault/dress.js'), full = read('js/vault/full.js'), src = read('js/vault/source.js');
  assert.match(src, /pctShort/); assert.match(src, /pctLine/); assert.match(dress, /sourceLine\(/); assert.match(src, /export function sourcePanel/);
  assert.match(dress + full, /sourcePanel\(/, 'the held card shows HOW YOU GOT IT');
});
