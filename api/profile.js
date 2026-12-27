// POST /api/profile { action, … } — the caller's own profile (Firebase ID token required).
//   ensure  { name, avatar, color }  → { pid, profile, key? (new profiles only), rename? }   (created automatically)
//   me                               → { pid, profile, stats, priv }
//   testLook { s } · testJoin { s }  → { ok, g, in?, tests? } | { ok: false, code: 'off' | 'slow_down' }   BOT BLITZ P4D — THE PRIVATE TEST (api/_lib/gtest.js)
//   ranks   { boards: [id] }         → { ranks: { board: { all: {v, rank}, week: {v, rank}, mine? } }, m, mm }  (exact, server-side; m = counted matches, mm = the board floor;
//                                      BOARD 2.0 A: a points board's `mine` = { avg, days, need } — YOUR average even below 10 days)
//   player  { pid } | { b, bid } | { id }  → { rel, card, band, streak, top, limited? }   BOARD 2.0 A — THE PLAYER PAGE's data (api/_lib/player.js)
//   restore { key }                  → { pid, profile }      links this device to the key's profile
//   regen                            → { key }               a new key; the old one stops working
//   rename  { name }                 → { profile } | 429 { until }
//   show    { on }                   → { priv }              "Show me on global leaderboards"
//   sighting { id, t, tz }           → { ok, counted, n, total, first, items, ach } | { ok: false, why }   (PROGRESSION B — CITY SIGHTINGS)
//   birthday { m, d }                → { bd, until }         month + day (never the year), private, changeable once a year
//   birthdayRoom { room, tz }        → the room's HAPPY BDAY skywrite (dormant until LOBBY 2.0)
//   favor    { jack, room, text?, colour?, show? } → { moment, spent }   CALL IN A FAVOR (a FAVOR token → one crew jack for the room)
//   FRIENDS A (api/_lib/friends.js — docs/profiles.md "FRIENDS"):
//   friends                          → { friends, in, out, blocked, recent, caps }   your own list (nobody else's, ever)
//   friendAdd { pid } | { b, bid } | { code }   → { ok, rel, pid, state }   a REQUEST (they accept); a request from them already → friends at once
//   friendLink → { code } (CITY C — THE ADD-ME LINK; /?add=<code>) · friendLinkGet { code } → { card (no pid), rel } | { self }
//   friendAccept · friendDecline · friendCancel · friendRemove · friendBlock · friendUnblock { pid } → { ok, rel, pid, state }
//   friendInvite { pid, room }       → { ok, sent, until }       a friend into your room: their push + the waiting card
//   inviteCheck                      → { invites }                the waiting invites (on open; never a socket)
//   inviteDismiss { pid }            → { ok }
//   friendPush { op, sub?, endpoint? } → { key, subs, mine }      INVITE NOTIFICATIONS on this phone
//   FRIENDS B — FACE ID / PASSKEYS (api/_lib/passkeys.js — docs/profiles.md "PASSKEYS"; the RP from the request's Origin):
//   pkRegOptions                     → { options }                ADD FACE ID SIGN-IN (your card; a discoverable passkey, Face ID required)
//   pkRegister { response }          → { ok, h, pk }               the browser's answer → stored (pk = ACCOUNT's list)
//   pkAuthOptions                    → { options }                SIGN IN WITH FACE ID (no card needed yet)
//   pkAuth { response }              → { pid, profile, via }      → this device joins the passkey's card (like restore; the same limit)
//   pkRemove { h }                   → { ok, pk, signal }         a passkey off your card
import { withShow } from './_lib/catalog.js';   // (THE VAULT 1B: registers the server-only catalog + names only to owners)
import { route, send, readBody, requireUser, clientIp, ApiError } from './_lib/http.js';
import { roomJoin } from './_lib/room-join.js';
import { callBudget } from './_lib/budget.js';
import { roomOpen } from './_lib/room-open.js';
import { testLook, testJoin, testsOf } from './_lib/gtest.js';   // (BOT BLITZ P4D — THE PRIVATE TEST)
import { ITEM, STARTER, signOf, SIGN_EMBLEMS } from '../js/core/items.js';
import { carryOver, seedStep } from '../js/core/progress.js';
import { provenDays } from './_lib/true-streak.js';
import { TRUE_PROOF } from '../js/core/streak.js';
import { ownerCounts, pctOf, bumpOwners } from './_lib/owners.js';
import { val, ref, adminPids } from './_lib/fb.js';
import { memberNo } from './_lib/members.js';
import { DEV_CARDS, isDevCard } from '../js/core/dev-cards.js';
import { OWNER_GIFTS, isOwnerGift, isGiftCard } from '../js/core/gift-cards.js';
import { giftQueue, giftSeen } from './_lib/gifts.js';
import { overallValues } from '../js/core/overall.js';
import { playerAnswer } from './_lib/player.js';
import { noteSeen } from './_lib/seen.js';
import { ensureProfile, pidOf, publicProfile, restore, newKey, rename, setShown, privateInfo, setPrefs } from './_lib/profiles.js';
import { boardPaths, rankOf } from './_lib/lb.js';
import { boardDef, fromSort } from '../js/core/boards.js';
import { carryIfDue as swCarry, CARRY as SW_CARRY } from './_lib/sw-carry.js';   // (SIDEWAYS — THE OLD BOARD BACK: v14's rows carried into sideways-v13 once)
import { avgOf } from '../js/core/board-avg.js';
import { founderOpen } from './_lib/founder.js';
import { progressEvent } from './_lib/events.js';
import { placeOf, skyFor, kpNow } from './sky.js';
import { claimSighting } from './_lib/sightings.js';
import { setBirthday, birthdayRoom } from './_lib/birthday.js';
import { callFavor } from './_lib/favors.js';
import { weekKey } from '../js/core/week.js';
import { friendsState, friendDo, friendInvite, inviteCheck, inviteDismiss, friendPush, pendingIn, friendLink, friendLinkGet, boardTable } from './_lib/friends.js';
import { regOptions, register, authOptions, authenticate, removePasskey, passkeyList, originOf } from './_lib/passkeys.js';

/** the IP's zone (Vercel's header; tests: the body's, only without a request) */
const ipTzOf = (req, body) => (req ? (req.headers && req.headers['x-vercel-ip-timezone'] ? decodeURIComponent(String(req.headers['x-vercel-ip-timezone'])) : null) : (body && body.ipTz) || null);

async function mine(uid) {
  const pid = await pidOf(uid);
  if (!pid) throw new ApiError(404, 'no_profile');
  return pid;
}

/** The caller's exact rank on each board — computed from their stats, so it works when they're hidden too. */
export async function myRanks(pid, boards, now = Date.now()) {
  const stats = (await val(`pstats/${pid}`)) || {};
  const paths = boardPaths(pid, stats, { now });
  const wk = weekKey(now);
  const out = {};
  await Promise.all(boards.slice(0, 40).map(async b => {
    const def = boardDef(b);
    if (!def) return;
    const sa = paths[`lb/${b}/all/${pid}`], sw = paths[`lb/${b}/${wk}/${pid}`];
    out[b] = {
      all: sa != null ? { v: fromSort(def, sa), rank: await rankOf(b, 'all', sa, now) } : null,
      week: sw != null ? { v: fromSort(def, sw), rank: await rankOf(b, wk, sw, now) } : null,
    };
    // BOARD 2.0 A — a points board: YOUR average a day + the days played, even below MIN_DAYS (unranked on ALL TIME until then)
    if (def.points) { const v = overallValues(stats, now)[b]; out[b].mine = { avg: v ? v.avg : null, days: v ? v.days : 0, need: def.minDays }; }
    // JT2 — a board with an AVERAGE (core/boards.js `avg`): YOUR average from your own stats (the same pure step the server keeps it by)
    if (def.avg) out[b].av = avgOf(stats.av && stats.av[b], def.avg.min).avg;
  }));
  return out;
}

export async function profileAction(uid, body, ip = '', now = Date.now(), req = null) {
  // (SIDEWAYS — THE OLD BOARD BACK: YOUR TABLE / a rank on the SIDEWAYS board → v14's rows carried in first, once — api/_lib/sw-carry.js)
  if ((body.action === 'table' && body.b === SW_CARRY.to) || (body.action === 'ranks' && Array.isArray(body.boards) && body.boards.includes(SW_CARRY.to))) await swCarry(now);
  switch (body.action) {
    case 'ensure': { const r = await ensureProfile(uid, { name: body.name, avatar: body.avatar, color: body.color, nokey: body.nokey === true }, now, ip); if (r && r.pid) await noteSeen(r.pid, ip, now); const tests = r && r.pid ? await testsOf(r.pid) : []; return tests.length ? { ...r, tests } : r; }   // (CITY I — SECOND ACCOUNTS: the hashed address noted at the sign-in — api/_lib/seen.js)
    case 'me': {
      const pid = await mine(uid);
      let [profile, stats, priv] = await Promise.all([publicProfile(pid), val(`pstats/${pid}`), privateInfo(pid)]);
      // THE CARRY-OVER (PROGRESSION A): a profile from before levels gets every level reward its XP had earned (once; a transaction)
      const fOpen = await founderOpen(now).catch(() => false);
      if (stats && carryOver(stats, now, { founderOpen: fOpen })) {
        let got = null;
        await ref(`pstats/${pid}`).transaction(cur => { got = carryOver(cur, now, { founderOpen: fOpen }); return got ? got.next : undefined; });
        if (got) { await bumpOwners(got.items, false, got.ach).catch(() => {}); stats = await val(`pstats/${pid}`); if (stats && stats.fd) await ref(`profiles/${pid}/fd`).set(true); }
      }
      // THE LEGENDS PASS — THE TRUE RUN's SEED, "on the first read" (the owner: THE SMOKE TUBE is grandfathered as far as the records PROVE): a
      // streak kept before the deploy takes its true run + best from the records (api/_lib/true-streak.js) — once (st.tg); a proven 30 → UNBROKEN
      // + the tube. (A cold transaction's first pass may see null: handed back as is, never an abort — the server retries on the real value.)
      // THE SMOKE FIX (Dec 10 — the owner's 37 nights): the marker is TRUE_PROOF (2), written only HERE, after the records were looked up — a play
      // before this read (tg 1, its own record only) no longer seals the run short; a FAILED look-up writes nothing (the next read tries again —
      // it was `[]` + the mark, for good); tg 1 from THE LEGENDS PASS's deploy = proven again once, at the next read (THE RE-RUN).
      if (stats && stats.st && stats.st.d && (Number(stats.st.tg) || 0) < TRUE_PROOF) {
        const outage = await import('./_lib/stats.js').then(m => m.outageDays()).catch(() => null);   // (daily.js's lazy read)
        const proven = outage ? await provenDays(pid, stats, outage).catch(() => null) : null;
        let got = null;
        if (proven) await ref(`pstats/${pid}`).transaction(cur => { if (cur == null) return cur; got = seedStep(cur, proven, now, { founderOpen: fOpen, outage }); return got ? got.next : undefined; });
        if (got) { await bumpOwners(got.items, false, got.ach).catch(() => {}); stats = await val(`pstats/${pid}`); }
      }
      // THE VAULT 2B — MEMBER Nº (assigned the first time a profile without one asks) + THE TWO DEV CARDS: granted to the owner's profile
      // (ADMIN_PIDS) only — never earnable, in no reward table; a profile not in ADMIN_PIDS never holds them (taken back if one did)
      if (profile && !profile.mn) { await memberNo(pid, now).catch(() => null); profile = await publicProfile(pid); }
      // (SHELL 2.0 B2 — + THE OWNER's OWN GIFT CARD (core/gift-cards.js#OWNER_GIFTS — the owner's ADD-ON, Nov 5): the same rule, its grant
      //  audited the first time; never in /admin → GIFTS; a profile not in ADMIN_PIDS never holds it)
      const dev = adminPids().includes(pid), it0 = (stats && stats.it) || {}, OWN = [...DEV_CARDS, ...OWNER_GIFTS];
      if (OWN.some(id => !!it0[id] !== dev)) {
        const patch = {};
        for (const id of OWN) patch[`pstats/${pid}/it/${id}`] = dev ? (it0[id] || now) : null;
        if (!dev && (isDevCard(profile && profile.cd) || isOwnerGift(profile && profile.cd))) patch[`profiles/${pid}/cd`] = null;
        if (dev) for (const id of OWNER_GIFTS) if (!it0[id]) patch[`audit/${ref('audit').push().key}`] = { at: now, by: pid, act: 'giftOwner', pid, b: id };
        await ref('/').update(patch);
        stats = await val(`pstats/${pid}`);
        if (!dev) profile = await publicProfile(pid);
      }
      // THE LEGENDS PASS — ✦ PROPRIETOR ✦ ON EVERY CARD THE OWNER WEARS (the owner, Dec 8 10:18 pm): `pr` on the PUBLIC profile = the same
      // server-verified test the dev cards use (ADMIN_PIDS), kept in step on every read; everyone reads it (vault/full.js#foilOf), nobody but the
      // server writes it (profiles/ has no client write rule)
      if (profile && !!profile.pr !== dev) { await ref(`profiles/${pid}/pr`).set(dev || null); profile = await publicProfile(pid); }
      // THE VAULT 2C — ONE EMBLEM SYSTEM: the 12 sign-up shapes, every member's from day one — back-filled into an older profile's items
      if (stats && SIGN_EMBLEMS.some(id => !(stats.it || {})[id])) {
        const patch = {}; for (const id of SIGN_EMBLEMS) if (!(stats.it || {})[id]) patch[`pstats/${pid}/it/${id}`] = (profile && profile.at) || now;
        await ref('/').update(patch); stats = await val(`pstats/${pid}`);
      }
      const s = stats || {};
      const wk = weekKey(now);
      const frIn = await pendingIn(pid, now).catch(() => 0);   // (FRIENDS A: the badge on the profile button)
      const [pk, tests] = await Promise.all([passkeyList(pid).catch(() => []), testsOf(pid)]);   // (FRIENDS B: ACCOUNT's PASSKEYS · BOT BLITZ P4D: the hidden games he tests — nobody else is told anything)
      return { pid, profile, priv, pk, ...(tests.length ? { tests } : {}), fr: { in: frIn }, stats: { xp: s.xp || 0, g: s.g || {}, gw: s.wk === wk ? s.gw || {} : {}, gs: s.wk === wk ? s.gs || {} : {}, b: s.b || {}, wk, st: s.st || null, gd: s.gd || null, it: s.it || {}, ac: s.ac || {}, fv: s.fv || 0, dl: s.dl ? { n: s.dl.n || 0 } : null, sg: (s.pa && s.pa.sg) || {}, sgt: (s.pa && s.pa.sgt) || 0, ...(s.ccb ? { ccb: s.ccb } : {}), ...(s.gwa ? { gwa: s.gwa } : {}) } };
    }
    case 'player': return playerAnswer(uid, body, now);   // (BOARD 2.0 A — THE PLAYER PAGE's data: api/_lib/player.js)
    case 'ranks': {
      const pid = await mine(uid);
      const boards = Array.isArray(body.boards) ? body.boards.map(String) : [];
      // BNAME: + the server's match count and the floor (the pinned row says "N MORE MATCHES" instead of a would-be rank)
      const [ranks, prof] = await Promise.all([myRanks(pid, boards, now), publicProfile(pid)]);
      return { ranks, m: prof ? prof.m : 0, mm: prof ? prof.mm : 3 };
    }
    // SHELL 2.0 B2 — THE GIFT's reveal seen (the phone showed "A gift from the house"): clear the waiting gift
    // (THE CARD PASS — THE GIFT QUEUE: the whole waiting line + how many of it are seen; `gift` = the first, for an old phone)
    case 'giftCheck': { const q = await giftQueue(await mine(uid)); return { ...q, gift: q.gifts[0] ? { id: q.gifts[0].id, at: q.gifts[0].at } : null }; }   // (a light boot check — profile/gift-reveal.js)
    case 'giftSeen': return giftSeen(await mine(uid), body.k ? String(body.k) : '', now, body.c === 'worn' || body.c === 'kept' ? body.c : '');   // (THE TRIM + GIFT PASS: c = WEAR IT 'worn' | LATER 'kept' → the gift's lasting record)
    case 'restore': return restore(uid, body.key, ip, now);
    case 'testLook': return testLook(uid, await pidOf(uid), body, ip, now);   // (BOT BLITZ P4D — THE PRIVATE TEST: is this link on? No player needed · testJoin = this phone's player is let in)
    case 'testJoin': return testJoin(uid, await mine(uid), body, ip, now);
    case 'roomOpen': return roomOpen(uid, body, ip, now);   // (THE HARDENING PASS — B6 THE HOST TICKET: the server picks the code + budgets the open by uid AND address — api/_lib/room-open.js)
    case 'roomJoin': return roomJoin(uid, body, ip, now);   // (THE LOCKDOWN PASS — A2: the server checks the word + writes the room's GRANT; no profile needed — api/_lib/room-join.js)
    case 'regen': return newKey(await mine(uid), { keep: uid, now });   // (THE HARDENING PASS — B14: { key, out } — every OTHER device signed out)
    case 'rename': return { profile: await rename(await mine(uid), body.name, { now }) };
    case 'style': {
      // wear what you OWN (PROGRESSION A): { card?, glow?, tube?, shape? } — an item id you own, or '' to take it off (a card → the default)
      const pid = await mine(uid);
      const owned = (await val(`pstats/${pid}/it`)) || {};
      const patch = {};
      const SLOT = { card: ['card', 'cd'], glow: ['glow', 'g'], tube: ['tube', 'tb'], shape: ['emblem', 'es'] };
      for (const [k, [kind, field]] of Object.entries(SLOT)) {
        if (body[k] == null) continue;
        const id = String(body[k]);
        if (!id) { patch[`profiles/${pid}/${field}`] = null; continue; }
        const it = ITEM[id];
        if (!it || it.kind !== kind || !(owned[id] || STARTER.includes(id))) throw new ApiError(403, 'locked');
        if ((isDevCard(id) || isOwnerGift(id)) && !adminPids().includes(pid)) throw new ApiError(403, 'locked');   // (THE DEV CARDS + the owner's own gift card: his only)
        // (THE VAULT 2C — ONE EMBLEM SYSTEM: a sign-up shape IS the profile's shape — `a` — and takes a worn earned emblem off)
        if (k === 'shape' && signOf(id)) { patch[`profiles/${pid}/a`] = signOf(id); patch[`profiles/${pid}/es`] = null; continue; }
        patch[`profiles/${pid}/${field}`] = id;
      }
      if (patch[`profiles/${pid}/cd`] !== undefined) patch[`profiles/${pid}/f`] = null;   // the old finish id retires with the first pick
      if (Object.keys(patch).length) await ref('/').update(patch);
      return { profile: await publicProfile(pid) };
    }
    case 'pct': {
      // "X% OF PLAYERS HAVE THIS" — for the ids the caller OWNS only (never a list of what exists)
      const pid = await mine(uid);
      const [owned, ach, oc] = await Promise.all([val(`pstats/${pid}/it`), val(`pstats/${pid}/ac`), ownerCounts(now)]);
      const out = { i: {}, a: {} };
      for (const id of Object.keys(owned || {})) out.i[id] = pctOf(oc.i[id], oc.n);
      for (const id of Object.keys(ach || {})) out.a[id] = pctOf(oc.a[id], oc.n);
      return { pct: out, n: oc.n };
    }
    case 'event': return progressEvent(await mine(uid), String(body.ev || ''), { place: req ? placeOf(req) : (body.place || null), skyFor, tz: body.tz || null, ipTz: ipTzOf(req, body) }, now);
    // PROGRESSION B — BIRTHDAYS (month + day, private, once a year) + the room's skywrite (dormant until LOBBY 2.0) + CALL IN A FAVOR
    case 'birthday': return setBirthday(await mine(uid), body, now);
    case 'birthdayRoom': return birthdayRoom(await mine(uid), uid, body, { ipTz: ipTzOf(req, body) }, now);
    case 'favor': return callFavor(await mine(uid), uid, body, now);
    // PROGRESSION B — CITY SIGHTINGS: a tap on a legendary (server-verified: api/_lib/sightings.js)
    case 'sighting': return claimSighting(await mine(uid), uid, body, { req, placeOf, kpNow, place: req ? undefined : (body.place || null), ipTz: req ? undefined : (body.ipTz || null) }, now);
    case 'show': { const pid = await mine(uid); await setShown(pid, !!body.on); return { priv: await privateInfo(pid) }; }
    // (SHELL 2.0 B1 — COLOUR-BLIND on the profile: ppriv/{pid}/cb — private, server-written)
    case 'prefs': { const pid = await mine(uid); await setPrefs(pid, body); return { priv: await privateInfo(pid) }; }
    // FRIENDS A — the friends list, invites that wait, invite notifications (api/_lib/friends.js)
    case 'friends': return friendsState(await mine(uid), now);
    case 'table': return boardTable(await mine(uid), body.b, now);   // (JAYWALK H3 — YOUR TABLE for one record board: you + your friends' bests)
    case 'friendAdd': case 'friendAccept': case 'friendDecline': case 'friendCancel': case 'friendRemove': case 'friendBlock': case 'friendUnblock':
      return friendDo(await mine(uid), body, now);
    case 'friendInvite': return friendInvite(await mine(uid), uid, body, now);
    case 'inviteCheck': return inviteCheck(await mine(uid), now);
    case 'inviteDismiss': return inviteDismiss(await mine(uid), body);
    case 'friendPush': return friendPush(await mine(uid), body, now);
    // CITY C — THE ADD-ME LINK: SHARE MY FRIEND LINK (a short server-made code) + the link's "ADD <NAME>?"
    case 'friendLink': return friendLink(await mine(uid), now);
    case 'friendLinkGet': return friendLinkGet(await mine(uid), body, now);
    case 'pkRegOptions': return regOptions(await mine(uid), uid, { origin: originOf(req, body), now });
    case 'pkRegister': return register(await mine(uid), uid, body.response, { origin: originOf(req, body), ua: req ? req.headers['user-agent'] : body.ua, now });
    case 'pkAuthOptions': return authOptions(uid, { origin: originOf(req, body), now });
    case 'pkAuth': return authenticate(uid, body.response, { origin: originOf(req, body), ip, now });
    case 'pkRemove': return removePasskey(await mine(uid), body.h);
    default: throw new ApiError(400, 'bad_action');
  }
}

// THE HARDENING PASS — B9 (THE SERVER REVIEW: "/api/profile has none" — `me` 4.2 KB, ranks, friends, pkAuthOptions …): a CALL BUDGET by uid +
// address (api/_lib/budget.js) — a busy phone's whole evening (the dock's me, the board's ranks, a room's joins) stays far under it
export const PROFILE_CALLS = { max: 300, windowMs: 10 * 60_000 };
const profileBudget = callBudget('pf', PROFILE_CALLS);
export default route(['POST'], async (req, res) => {
  const uid = await requireUser(req);
  const body = await readBody(req);
  if (!profileBudget(uid, Date.now(), clientIp(req))) throw new ApiError(429, 'slow_down', 'Too many requests — wait a minute.');
  send(res, 200, withShow(await profileAction(uid, body, clientIp(req), Date.now(), req)));
});
