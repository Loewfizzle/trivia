// SHELL 2.0 B2 — THE GIFT CARDS (the owner, Nov 4 3:52–5:47 pm + Nov 5 12:51 pm). PURE, ids only (their names live on the server:
// api/_lib/catalog.js). THE GIFT TIER: 1-OF-1 cards like the dev cards — the rainbow 1 OF 1 gem + "1 OF 1" on the full card, legendary in
// every rule (the prominence rule, the laser); never earnable, in no reward table; a gift card belongs to ONE profile EVER (the server's
// gifts/{card} lock — api/_lib/gifts.js). Cards only (gift emblems were dropped, Nov 4 5:30 pm).
//   THE GIFT TOOL (/admin → GIFTS): the owner picks a GIFTABLE card + a player's name tag → GIVE — server-granted, audited, refused once
//   the card belongs to anyone. OWNER_GIFTS (the owner's own card, Nov 5): granted by the server to the owner's profile
//   (ADMIN_PIDS) on /api/profile 'me', like the dev cards — NEVER offered in GIFTS, refused to anyone else.
export const GIFT_CARDS = Object.freeze([
  // the nephew's five (the owner picks one in THE LAB — + the parent's OK)
  'card-gift-playerone', 'card-gift-halloffame', 'card-gift-enforcer', 'card-gift-linebacker', 'card-gift-underlights',
  // CAMBRIA (the shiba) — two
  'card-gift-sunsetstrip', 'card-gift-goldenhour',
  // the ADD-ON (Nov 5 12:51 pm): Liam's three + the owner's own
  'card-gift-goldenboot', 'card-gift-youngbuck', 'card-gift-icecold', 'card-gift-anarchist',
  // BUZZED LIGHTYEAR (Nov 6 — the owner's friend; the owner GIVES it in /admin → GIFTS)
  'card-gift-buzzed',
  // THE CARD PASS (Nov 7) — seven more: the noir dispatcher card; the lawyer's two (the punk stencil card, the gig-poster card); the buddy's two wasteland cards
  // (the terminal card, the sunset card); the Mostar friend's two (the flag card, the Old Bridge card) — the owner GIVES each in /admin → GIFTS
  'card-gift-dispatcher', 'card-gift-outoforder', 'card-gift-notguilty', 'card-gift-wastelander', 'card-gift-survivor', 'card-gift-zadomovinu', 'card-gift-starimost',
  // THE TWO GIFTS PASS (Dec 10 2026) — two more: the stall-graffiti selfie (for the player DIMETIME) + the saluting officer (for the player ZACH) —
  // the owner GIVES each in /admin → GIFTS
  'card-gift-paidpooper', 'card-gift-zark',
  // THE TWO MORE GIFTS PASS (Dec 12 2026) — two more, both for the player BILL: the rainy-fence card + the staring-visitor card
  'card-gift-clevergirl', 'card-gift-missingtime',
  // THE DEC 15 GIFT PASS (Dec 15 2026) — one more: the graffiti-smiley card (a flash, a bounce, a wink, fresh paint running)
  'card-gift-cheese',
]);
export const OWNER_GIFTS = Object.freeze(['card-gift-anarchist']);
export const GIFTABLE = Object.freeze(GIFT_CARDS.filter(id => !OWNER_GIFTS.includes(id)));
export const isGiftCard = id => GIFT_CARDS.includes(id);
export const isOwnerGift = id => OWNER_GIFTS.includes(id);
/** a gift card the owner may GIVE (not his own one) */
export const isGiftable = id => GIFTABLE.includes(id);

// THE TRIM + GIFT PASS — THE GIFT CHECK (the owner, Dec 16: he gave a 1-of-1 and could not tell if it was ever seen). A gift's lasting
// RECORD lives on the lock itself — `gifts/{card}` = { pid, at, by, seenAt?, choice?, eq?, again? } (server-written only): `seenAt` + `choice`
// ('worn' = WEAR IT on the reveal · 'kept' = LATER) when its reveal CLOSES BY THE PLAYER; `eq` = the owner's EQUIP FOR THEM (once); `again`
// = SHOW AGAIN's re-queue. PURE (the server's /admin list + the unit tests).
export const GIFT_STATES = Object.freeze(['waiting', 'seen', 'worn', 'kept']);
/** the choice a closed reveal records: 'worn' only when the player said WEAR IT AND wears it now; LATER / an old phone wearing something else
 *  = 'kept'; an old phone (no word) wearing it = 'worn' */
export function giftChoice(said, wearing) {
  if (said === 'worn') return wearing ? 'worn' : 'kept';
  if (said === 'kept') return 'kept';
  return wearing ? 'worn' : 'kept';
}
/** a given gift's STATE: rec = gifts/{card}; queued = its reveal still waits unseen in the player's line (or the old single slot);
 *  qSeen = a stamped line entry's time (a line not yet cleared); worn = their profile wears it NOW (whatever the record says).
 *  A gift given before THE GIFT CHECK has no record: its line gone = SEEN (the moment unknown — at 0). → { st, at, now, again } */
export function giftState(rec, { queued = false, qSeen = 0, worn = false } = {}) {
  const r = rec || {};
  let st = 'seen', at = 0;
  if (queued) st = 'waiting';
  else if (r.seenAt) { st = r.choice === 'worn' ? 'worn' : r.choice === 'kept' ? 'kept' : 'seen'; at = r.seenAt; }
  else at = qSeen || 0;
  return { st, at, now: !!worn, again: !!(queued && r.again) };
}
/** /admin's words for a state (fmt = a time → text): WAITING (not seen yet) · SEEN <when> · SEEN <when> · WORN · SEEN <when> · KEPT (+ WORN NOW) */
export function giftStateLabel(s, fmt = t => new Date(t).toISOString()) {
  const seen = s.at ? `SEEN ${fmt(s.at)}` : 'SEEN (before the record began)';
  const main = s.st === 'waiting' ? (s.again ? 'WAITING — shown again, not seen yet' : 'WAITING — not seen yet')
    : s.st === 'worn' ? `${seen} · WORN` : s.st === 'kept' ? `${seen} · KEPT` : seen;
  return s.now ? `${main} · WORN NOW` : main;
}
