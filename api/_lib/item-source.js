// WHERE IT CAME FROM (THE XP SCREEN + THE RACE, Dec 1 — the owner, 8:20 pm: "many items and no idea how I earned them"). SERVER ONLY, PURE: every
// item in the catalog → HOW it is earned, from the tables that already decide it (the level rewards, the streak milestones, the achievements' items,
// the seasonal emblems, the sightings' pairs, the gift cards, FOUNDING MEMBER, the dev cards, the starter set) — never a second table.
// It reaches a phone ONLY inside an OWNED item's display row (catalog.js#displayOf → `src`), so ITEM NAMES ONLY TO OWNERS holds: nothing about an
// item you don't own, no "how to unlock" (collections show only what you own). tests/item-source.test.mjs walks EVERY catalog item — none unknown.
//   itemSource(id) → { kind, label, detail } | null
//     kind    starter · level · streak · achievement · season · sighting · gift · founder · dev
//     label   the tile's short line (small caps): STARTER · LEVEL 30 · STREAK 7 · ACHIEVEMENT · HALLOWEEN · SIGHTING · GIFT · FOUNDER · DEV
//     detail  the held card's HOW YOU GOT IT line
import { ITEM_ROWS, ACH_ROWS, LEVEL_REWARD_ROWS, MILESTONE_ITEMS, SEASONAL_ITEMS } from './catalog.js';
import { STARTER, signOf } from '../../js/core/items.js';
import { SIGHTINGS } from '../../js/core/sightings.js';
import { isDevCard } from '../../js/core/dev-cards.js';

// (built at the first call — catalog.js imports this module for displayOf, so its tables are read only once both have loaded)
let T = null;
function tables() {
  if (T) return T;
  const LEVEL = new Map(), STREAK = new Map(), ACH = new Map();
  for (const r of LEVEL_REWARD_ROWS) if (!LEVEL.has(r.item)) LEVEL.set(r.item, r.lvl);
  for (const [n, ids] of Object.entries(MILESTONE_ITEMS)) for (const id of ids) STREAK.set(id, Number(n));
  for (const a of ACH_ROWS) if (a.item && !ACH.has(a.item)) ACH.set(a.item, a);
  // (THE NO-RED PASS — an achievement's TWIN items (`also` — UNBROKEN → THE SMOKE GLOW): the tile reads its streak, STREAK 30, like AFTERGLOW's STREAK 7)
  const ALSO = new Map();
  for (const a of ACH_ROWS) for (const id of a.also || []) if (!ALSO.has(id)) ALSO.set(id, a);
  T = { ROW: Object.fromEntries(ITEM_ROWS.map(x => [x.id, x])), LEVEL, STREAK, ACH, ALSO, SEASON: new Map(Object.entries(SEASONAL_ITEMS).map(([h, id]) => [id, h])) };
  return T;
}
const HOLIDAY = { halloween: 'HALLOWEEN', thanksgiving: 'THANKSGIVING', christmas: 'CHRISTMAS', nye: 'NEW YEAR’S EVE' };
const SIGHT = Object.fromEntries(SIGHTINGS.map(s => [s.id, s]));
const OWNERS_OWN = 'card-gift-anarchist';   // (THE ANARCHIST — the owner's own gift card, granted to ADMIN_PIDS)

export function itemSource(id) {
  const { ROW, LEVEL, STREAK, ACH, ALSO, SEASON } = tables(), x = ROW[id];
  // the starter set — every member's from day one: THE ORIGINAL GILDED + the twelve sign-up shapes
  if (STARTER.includes(id)) return { kind: 'starter', label: 'STARTER', detail: signOf(id) ? 'Every member owns all twelve sign-up shapes from day one.' : 'Every member’s first card — yours from the day you joined.' };
  if (!x) return null;
  if (isDevCard(id) || x.dev) return { kind: 'dev', label: 'DEV', detail: 'THE OWNER’S DEV CARD · 1 OF 1' };
  if (x.gift) return { kind: 'gift', label: 'GIFT', detail: id === OWNERS_OWN ? 'THE OWNER’S OWN · 1 OF 1' : 'A GIFT FROM THE OWNER · 1 OF 1' };
  if (id === 'card-founder') return { kind: 'founder', label: 'FOUNDER', detail: 'A FOUNDING MEMBER — you played here before the doors opened.' };
  if (x.sg) { const s = SIGHT[x.sg]; return { kind: 'sighting', label: 'SIGHTING', detail: `You spotted ${s ? s.what : 'it'} over the city.` }; }
  if (SEASON.has(id)) { const hd = HOLIDAY[SEASON.get(id)] || String(SEASON.get(id)).toUpperCase(); return { kind: 'season', label: hd, detail: `A counted match on ${hd}.` }; }
  if (ALSO.has(id)) { const a = ALSO.get(id), main = ROW[a.item]; return a.streak ? { kind: 'streak', label: `STREAK ${a.streak}`, detail: `${a.name} — ${a.line} It came with ${main ? `THE ${main.name}` : 'its twin'}.` } : { kind: 'achievement', label: 'ACHIEVEMENT', detail: `${a.name} — ${a.line}` }; }
  if (ACH.has(id)) { const a = ACH.get(id); return { kind: 'achievement', label: 'ACHIEVEMENT', detail: `${a.name} — ${a.line}` }; }
  if (STREAK.has(id)) { const n = STREAK.get(id); return { kind: 'streak', label: `STREAK ${n}`, detail: `A ${n}-NIGHT STREAK.` }; }
  if (LEVEL.has(id)) { const l = LEVEL.get(id); return { kind: 'level', label: `LEVEL ${l}`, detail: `Reached LEVEL ${l}.` }; }
  return null;
}
