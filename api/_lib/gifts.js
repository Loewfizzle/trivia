// SHELL 2.0 B2 — THE GIFT TOOL (the owner, Nov 4 5:47 pm): /admin → GIFTS — a GIFTABLE 1-of-1 card + a player's NAME TAG → GIVE. Server-only:
// owner-only (the admin gate in api/admin.js), audited there, and a gift card belongs to ONE profile EVER — `gifts/{card}` = { pid, at, by }
// is taken in a transaction FIRST (a second give of the same card is refused, whoever asks; nothing ever clears it). The grant: the card into
// the player's items (pstats/{pid}/it) and a reveal waiting in THE GIFT QUEUE (below) — NEVER equipped (THE TWO MORE GIFTS PASS, the owner, Dec 12:
// the reveal OFFERS it — EQUIP IT / KEEP MY CARD; the card they wear is theirs to change). The owner's own card (OWNER_GIFTS) is never
// giftable — it is granted on /api/profile 'me' to ADMIN_PIDS (api/profile.js), like the dev cards.
import { ref, val } from './fb.js';
import { ApiError } from './http.js';
import { publicProfile, encodeKey, isPid } from './profiles.js';
import { nameKey } from '../../js/core/names.js';
import { parseTag } from '../../js/core/harbor-radio.js';
import { GIFTABLE, isGiftable, isOwnerGift, giftChoice, giftState } from '../../js/core/gift-cards.js';
import { memberLabel } from '../../js/core/member.js';
import { ITEM } from '../../js/core/items.js';
import './catalog.js';   // (the names: registered into ITEM — the owner's tool shows them)

// THE CARD PASS — THE GIFT QUEUE (the owner, Nov 7 2:34 pm): every gift waits in a LINE — `ppriv/{pid}/gq/{pushKey}` = { id, at, s? }
// (push keys sort by time: the order given). The phone's boot check ('giftCheck') gets the line; the reveal plays ONE CARD AT A TIME
// ("GIFT 1 OF 5") and marks each one seen as it closes ('giftSeen' { k } → s = when) — a refresh mid-line resumes at the next unseen,
// numbered in the same line ("GIFT 3 OF 5"); once every one is seen the line is cleared. The old ONE slot (`ppriv/{pid}/gift`, before
// the queue — a second gift replaced the first's reveal) MIGRATES into the line on the next check. Server-only (ppriv has no client
// rule): no rules change.
const qPath = pid => `ppriv/${pid}/gq`;
function lineOf(q) {
  return Object.entries(q || {}).filter(([, g]) => g && g.id).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, g]) => ({ k, id: String(g.id), at: g.at || 0, s: g.s || 0 }));
}
const nameOf = id => (ITEM[id] || {}).name || id;
const wornBy = async pid => (await val(`profiles/${pid}/cd`)) || null;

/** the waiting line: { gifts: [{ k, id, at }] (unseen, in order), done: n seen already in this line } (+ the old slot migrated) */
export async function giftQueue(pid) {
  const old = await val(`ppriv/${pid}/gift`);
  if (old && old.id) {
    // (MIGRATE: the old single slot → the line FIRST — it is older than any queued gift: '-0old' sorts before every push key; then the slot goes)
    const k = '-0old';
    await ref('/').update({ [`${qPath(pid)}/${k}`]: { id: String(old.id), at: old.at || 0 }, [`ppriv/${pid}/gift`]: null });
  }
  const line = lineOf(await val(qPath(pid)));
  const todo = line.filter(g => !g.s);
  // (THE TRIM + GIFT PASS: + the card's NAME — theirs, they own it: ITEM NAMES ONLY TO OWNERS — for the reveal's big headline, and `on` = they
  //  already wear it — the owner's EQUIP FOR THEM: the reveal opens on EQUIPPED ✓)
  const cd = todo.length ? await wornBy(pid) : null;
  return { gifts: todo.map(({ k, id, at }) => ({ k, id, at, name: nameOf(id), ...(cd === id ? { on: true } : {}) })), done: line.length - todo.length };
}

/** one gift's reveal seen → stamped; the last one seen clears the whole line. No k (an old phone's call) = the first unseen.
 *  (THE TRIM + GIFT PASS — THE RECORD: the gift's lock `gifts/{card}` keeps seenAt + choice — 'worn' (WEAR IT) | 'kept' (LATER) — for good:
 *  the line itself is cleared once all are seen, so nothing there lasts. `said` = the phone's word; 'worn' only when they wear it.) */
export async function giftSeen(pid, k, now = Date.now(), said = '') {
  const line = lineOf(await val(qPath(pid)));
  const g = k ? line.find(x => x.k === String(k)) : line.find(x => !x.s);
  if (g && !g.s) {
    await ref(`${qPath(pid)}/${g.k}/s`).set(now);
    const rec = await val(`gifts/${g.id}`);
    if (rec && rec.pid === pid) await ref(`gifts/${g.id}`).update({ seenAt: now, choice: giftChoice(said, (await wornBy(pid)) === g.id) });
  }
  const left = line.filter(x => !x.s && (!g || x.k !== g.k)).length;
  if (!left) await ref(qPath(pid)).remove();
  if (!k) await ref(`ppriv/${pid}/gift`).remove();   // (an old phone that saw the old slot)
  return { ok: true, left };
}

/** THE GIFTS list for /admin: every giftable card, its name + who has it (or null).
 *  (THE TRIM + GIFT PASS — THE GIFT CHECK: a given card says WHO — name#tag + their MEMBER Nº, never a pid — WHEN, and its STATE: WAITING ·
 *  SEEN <when> · WORN · KEPT, + WORN NOW read from their profile; `eq` = the owner's EQUIP FOR THEM (once), `again` = SHOW AGAIN) */
export async function giftList() {
  const got = (await val('gifts')) || {};
  const out = [];
  for (const id of GIFTABLE) {
    const g = got[id] || null;
    if (!g) { out.push({ id, name: nameOf(id), given: null }); continue; }
    const [p, q, old] = g.pid ? await Promise.all([publicProfile(g.pid).catch(() => null), val(qPath(g.pid)), val(`ppriv/${g.pid}/gift`)]) : [null, null, null];
    const mine = lineOf(q).filter(x => x.id === id);
    const queued = mine.some(x => !x.s) || !!(old && String(old.id) === id);
    const qSeen = Math.max(0, ...mine.map(x => x.s || 0));
    const s = giftState(g, { queued, qSeen, worn: !!(p && p.cd === id) });
    out.push({ id, name: nameOf(id), given: {
      at: g.at || 0, who: p ? `${p.n}#${p.t}` : '(a removed profile)', no: p ? memberLabel(p.mn) : null,
      st: s.st, seenAt: s.at, now: s.now, again: s.again, eq: g.eq && g.eq.at ? g.eq.at : 0, gone: !p,
    } });
  }
  return { gifts: out };
}

// THE TRIM + GIFT PASS — the owner's two buttons on a GIVEN gift (owner-only: the admin gate in api/admin.js; audited there). Both name the
// CARD; the player is the lock's own pid (never sent, never shown).
async function givenOf(card) {
  if (!isGiftable(card)) throw new ApiError(400, 'bad_card', 'Pick a gift card.');
  const g = await val(`gifts/${card}`);
  if (!g || !isPid(g.pid)) throw new ApiError(404, 'not_given', 'That card has not been given.');
  const p = await publicProfile(g.pid);
  if (!p) throw new ApiError(404, 'no_profile', 'That player’s profile is gone.');
  return { g, pid: g.pid, p, who: `${p.n}#${p.t}` };
}

/** EQUIP FOR THEM — THE OWNER's OVERRIDE (the owner, Dec 16 — his button only; "OFFERED, never equipped" stands for everything else): the card
 *  on as that player's worn card, ONCE — exactly what their own EQUIP IT does ('style': profiles/{pid}/cd + the old finish id retired), so
 *  their next load wears it (the slim card, the full card, the stills); they change it any time in CUSTOMIZE YOUR CARD. Refused: not theirs
 *  (not in their items), already worn, or done once already. A waiting reveal still plays — it opens on EQUIPPED ✓ (giftQueue's `on`). */
export async function giftEquipFor(by, body, now = Date.now()) {
  const card = String(body.card || '');
  const { g, pid, p, who } = await givenOf(card);
  if (!(await val(`pstats/${pid}/it/${card}`))) throw new ApiError(409, 'not_owned', `${who} does not own that card.`);
  if (g.eq && g.eq.at) throw new ApiError(409, 'done_once', `You already equipped it for ${who} — once; what they wear now is theirs to pick.`);
  if (p.cd === card) throw new ApiError(409, 'worn', `${who} is already wearing it.`);
  await ref('/').update({ [`profiles/${pid}/cd`]: card, [`profiles/${pid}/f`]: null, [`gifts/${card}/eq`]: { at: now, by } });
  return { gift: { id: card, name: nameOf(card), who, pid, at: now } };
}

/** SHOW AGAIN: a SEEN gift's reveal queued for that player once more (their next open plays it, as a new gift does). Refused while it still waits. */
export async function giftShowAgain(by, body, now = Date.now()) {
  const card = String(body.card || '');
  const { pid, who } = await givenOf(card);
  const [q, old] = await Promise.all([val(qPath(pid)), val(`ppriv/${pid}/gift`)]);
  if (lineOf(q).some(x => x.id === card && !x.s) || (old && String(old.id) === card)) throw new ApiError(409, 'waiting', `${who} has not seen it yet — it already waits for their next open.`);
  await ref('/').update({
    [`${qPath(pid)}/${ref(qPath(pid)).push().key}`]: { id: card, at: now, again: true },
    [`gifts/${card}/again`]: now,
  });
  return { gift: { id: card, name: nameOf(card), who, pid, at: now } };
}

/** GIVE: { card, tag: "NAME#1234" } → { gift: { id, name, who, at } } — or a refusal */
export async function giftGive(by, body, now = Date.now()) {
  const card = String(body.card || '');
  if (isOwnerGift(card)) throw new ApiError(403, 'not_giftable', 'That card is yours — it is never given.');
  if (!isGiftable(card)) throw new ApiError(400, 'bad_card', 'Pick a gift card.');
  const t = parseTag(body.tag);
  if (!t) throw new ApiError(400, 'bad_tag', 'Type a name tag like MIKE#4821.');
  const pid = await val(`tags/${encodeKey(nameKey(t.name))}/${t.tag}`);
  if (!isPid(pid)) throw new ApiError(404, 'no_tag', 'No player with that name tag.');
  const prof = await publicProfile(pid);
  if (!prof) throw new ApiError(404, 'no_tag', 'No player with that name tag.');
  // ONE PROFILE EVER: the lock first (a transaction — two GIVE taps at once can't both win)
  const lock = await ref(`gifts/${card}`).transaction(cur => (cur ? undefined : { pid, at: now, by }));
  if (!lock.committed) {
    const g = lock.snapshot.val() || {}, p = g.pid ? await publicProfile(g.pid).catch(() => null) : null;
    throw new ApiError(409, 'taken', `That card already belongs to ${p ? `${p.n}#${p.t}` : 'someone'} — a gift card is one of one.`);
  }
  await ref('/').update({
    [`pstats/${pid}/it/${card}`]: now,   // (owned — NOT equipped: the reveal offers EQUIP IT)
    [`${qPath(pid)}/${ref(qPath(pid)).push().key}`]: { id: card, at: now },   // (THE GIFT QUEUE: the reveal waits in line for their next open)
  });
  return { gift: { id: card, name: nameOf(card), who: `${prof.n}#${prof.t}`, pid, at: now } };
}
