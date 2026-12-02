// WHERE IT CAME FROM (THE XP SCREEN + THE RACE, Dec 1 — the owner, 8:20 pm: "many items and no idea how I earned them"; the city chat's mockup).
// Every OWNED item says HOW it was earned + HOW RARE: a small second line on its CUSTOMIZE tile ("LEVEL 30 · 12%", "GIFT · 1 OF 1", "STARTER") and a
// panel under the card a HOLD opens (HOW YOU GOT IT · HOW RARE). The words are the SERVER's (`src` on the owned item's display row —
// api/_lib/item-source.js, ONE pure function); the % the server's counts (look.js#pctFor — THE TROPHY CASE's own numbers + words; under 1 % = <1%),
// no new scan, no new poll. ITEM NAMES ONLY TO OWNERS: an item without a row (not owned) gets nothing; never "how to unlock".
//   sourceLine(id) → span | null      sourcePanel(id) → section | null      openSourceSheet(id) — an emblem / glow / tube held (no full card)
import { h } from '../ui/dom.js';
import { ITEM, TIER_NAMES, KINDS } from '../core/items.js';
import { pctFor, pctShort, pctLine } from '../progress/look.js';
import { openSheet } from '../ui/sheet.js';

/** the owned item's source (the server's words) | null */
export const srcOf = id => (id && ITEM[id] && ITEM[id].src) || null;
const oneOf = s => s.kind === 'gift' || s.kind === 'dev';
const pctOf = (P, id) => (P && P.i ? P.i[id] : 0);

/** the tile's second line: LEVEL 30 · 12% · ACHIEVEMENT · 4% · GIFT · 1 OF 1 · STARTER · DEV — the % joins once the counts answer */
export function sourceLine(id) {
  const s = srcOf(id);
  if (!s) return null;
  const el = h('span.vl-dt-src', s.kind === 'gift' ? `${s.label} · 1 OF 1` : s.label);
  if (!oneOf(s) && s.kind !== 'starter') pctFor().then(P => { const v = pctOf(P, id); if (v) el.textContent = `${s.label} · ${pctShort(v)}`; }).catch(() => {});
  return el;
}

/** the held card's panel: HOW YOU GOT IT (the real source) + HOW RARE ("X% of players have this" — the trophy case's words) */
export function sourcePanel(id) {
  const s = srcOf(id);
  if (!s) return null;
  const rare = h('p.vl-src-v.vl-src-rare', oneOf(s) ? '1 OF 1 — the only one there is' : s.kind === 'starter' ? 'Every member has this' : '…');
  if (!oneOf(s) && s.kind !== 'starter') pctFor().then(P => { const v = pctOf(P, id); rare.textContent = v ? pctLine(v) : 'Rare enough — the count is on its way'; }).catch(() => { rare.textContent = ''; });
  return h('section.vl-src', { dataset: { kind: s.kind } },
    h('div.vl-src-row', h('small.vl-src-k', 'HOW YOU GOT IT'), h('p.vl-src-v', s.detail)),
    h('div.vl-src-row', h('small.vl-src-k', 'HOW RARE'), rare));
}

/** an EMBLEM / GLOW / TUBE held (they have no full card): THE SHEET — its name, tier + kind, the same panel */
export function openSourceSheet(id) {
  const it = ITEM[id], panel = sourcePanel(id);
  if (!it || !panel) return null;
  return openSheet({ title: it.name || '', kicker: `${TIER_NAMES[it.tier] || ''} ${KINDS[it.kind] || ''}`.trim(), cls: 'vl-src-sheet', label: `${it.name || 'This item'} — where it came from`, body: [panel] });
}
