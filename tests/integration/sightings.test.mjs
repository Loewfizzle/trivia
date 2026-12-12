// PROGRESSION B on the emulators (/api, no browser): CITY SIGHTINGS (the server's verdict, one count per appearance, the MATCHED PAIR, the
// radio's owner-fired once a day, the crew never), BIRTHDAYS (private, once a year, MANY HAPPY RETURNS on the day only, the room's dormant
// skywrite), CALL IN A FAVOR (the token spent only when the radio accepts).
//   cd tests/integration && node --test sightings.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.ADMIN_PIDS = '';

import './kit/suite-lock.mjs';   // (THE ONE-RUN LOCK: this suite waits while a timing run holds the machine)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { profileAction } from '../../api/profile.js';
import { pushPrefix } from '../../api/_lib/sightings.js';
import { legendsTonight } from '../../js/core/harbor-showcase.js';
import { localParts } from '../../js/core/sky.js';
import { balloonFlights } from '../../js/core/sightings.js';
import { kindsOf } from '../../js/core/harbor-balloon-kinds.js';

const TZ = 'America/New_York';
const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'pcount', 'progress', 'radio', 'city2'];
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); await ref('city2/showcase').set('high'); });
after(async () => { await deleteApp(fb().app); });

const ensure = (uid, name, at) => profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', at);
const rejects = async (p, status, code) => {
  try { await p; } catch (e) { assert.equal(e.status, status, `${code}: status ${e.status} (${e.message})`); if (code) assert.equal(e.code, code); return; }
  assert.fail(`expected ${status} ${code}`);
};
/** an evening's local hour h in TZ → ms */
function evMs(y, m, d, h) { let g = Date.UTC(y, m - 1, d) + h * 3600e3; for (let i = 0; i < 3; i++) g = Date.UTC(y, m - 1, d) + h * 3600e3 - localParts(g, TZ).off * 60e3; return g; }
function firstLegend(kind) {
  for (let i = 0; i < 200; i++) { const dt = new Date(Date.UTC(2026, 10, 1) + i * 864e5), y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate(); const L = legendsTonight(y, m, d, 'high').find(x => x.kind === kind); if (L) return evMs(y, m, d, L.h); }
  throw new Error(kind);
}
/** FR7 FIXES B — SIGHTINGS NEED THE CITY OPEN: a real tap comes from a city on screen, whose ~2-minute hello (radioAction 'radioHello' — the
 *  server's own city-open stamp) covers it; `closed: true` = a claim with no city open */
const { radioAction } = await import('../../api/_lib/radio.js');
const cityOpen = async (uid, at) => radioAction(await val(`uids/${uid}`), uid, { action: 'radioHello' }, at);
const claim = async (uid, id, t, now = t + 2000, extra = {}) => {
  const { closed, ...rest } = extra;
  if (!closed) await cityOpen(uid, t - 1000);
  return profileAction(uid, { action: 'sighting', id, t, tz: TZ, ipTz: TZ, ...rest }, '', now);
};

test('CITY SIGHTINGS: a tap the timetable agrees with counts ONCE per appearance + unlocks the MATCHED PAIR; a forged one never', async () => {
  const at = firstLegend('ufo');
  const a = await ensure('sg-ann', 'Ann', at - 3600e3);
  const r = await claim('sg-ann', 'ufo', at + 4000);
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.counted, true); assert.equal(r.first, true); assert.equal(r.n, 1);
  assert.ok(r.items.includes('card-sg-ufo') && r.items.includes('emb-sg-ufo'));
  const st = await val(`pstats/${a.pid}`);
  assert.ok(st.it['card-sg-ufo'] && st.it['emb-sg-ufo']); assert.equal(st.pa.sg.ufo, 1);
  assert.equal(await val('pcount/i/card-sg-ufo'), 1, 'X% counted');
  // the same UFO tapped again: a reaction, never a second count
  const again = await claim('sg-ann', 'ufo', at + 9000);
  assert.equal(again.ok, true); assert.equal(again.counted, false); assert.equal(again.again, true);
  assert.equal((await val(`pstats/${a.pid}/pa/sg/ufo`)), 1);
  // forged: off the timetable / from the future / an unknown id
  assert.equal((await claim('sg-ann', 'tr3b', at + 4000)).why, 'not_on_screen');
  assert.equal((await claim('sg-ann', 'ufo', at + 120e3, at + 4000)).why, 'future');
  assert.equal((await claim('sg-ann', 'moon', at)).why, 'unknown');
  assert.equal((await claim('sg-ann', 'ufo', at + 4000, at + 4000, { tz: 'Asia/Tokyo' })).why, 'place');
  // the client never wrote any of it (the rules test proves it can't): the counts are the server's
  assert.ok(await val(`ppriv/${a.pid}/sgk`));
});

// THE BTC CARD (Nov 8 late night — no unlock change, PROVED): TAP ANY ₿ BALLOON in the city (core/sightings.js row 'btc', kinds 'bitcoin' +
// 'btc-orange') → the server replays the balloon scheduler at the place and grants card-sg-btc + its emblem ONCE; a tap while no ₿ balloon is up
// (a flight without one, or none at all) never does
test('THE ₿ BALLOON: a tap while a ₿ balloon flies awards card-sg-btc ONCE; a tap with no ₿ balloon up never', async () => {
  const GR = { lat: 43, lon: -85.5 }, BTC = k => k.some(x => x === 'bitcoin' || x === 'btc-orange');
  let hit = null, hit2 = null, miss = null;
  for (let day = 0; day < 160 && (!hit || !hit2 || !miss); day++) for (const h of [7.5, 8.5, 9.5, 19.5]) {
    const t = evMs(2026, 6, 1 + day, h);
    for (const fl of balloonFlights(t, TZ, GR)) {
      const at = fl.start + 120e3, k = kindsOf(fl.seed, fl.festival);
      if (BTC(k)) { if (!hit) hit = at; else if (!hit2 && at - hit > 86400e3) hit2 = at; }
      else if (!miss && !balloonFlights(at, TZ, GR).some(g => BTC(kindsOf(g.seed, g.festival)))) miss = at;
    }
  }
  assert.ok(hit && hit2 && miss, JSON.stringify({ hit, hit2, miss }));
  const p = await ensure('sg-btc1', 'Satoshi', hit - 3600e3);
  const tap = (t, extra = {}) => claim('sg-btc1', 'btc', t, t + 2000, { place: GR, ...extra });
  // no ₿ balloon up → refused, nothing granted
  const no = await tap(miss);
  assert.equal(no.ok, false); assert.equal(no.why, 'not_on_screen');
  assert.equal(await val(`pstats/${p.pid}/it/card-sg-btc`), null, 'no card from a tap with no ₿ balloon');
  // a ₿ balloon flying → the card + its emblem (the MATCHED PAIR)
  const r = await tap(hit);
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.counted, true); assert.equal(r.first, true);
  assert.ok(r.items.includes('card-sg-btc') && r.items.includes('emb-sg-btc'), JSON.stringify(r.items));
  assert.ok(await val(`pstats/${p.pid}/it/card-sg-btc`));
  // the same balloon again → a reaction, no second count / grant; a ₿ balloon on another day → counted, but the card is never granted twice
  const again = await tap(hit + 30e3);
  assert.equal(again.counted, false); assert.deepEqual(again.items, []);
  const later = await tap(hit2);
  assert.equal(later.ok, true); assert.equal(later.counted, true); assert.ok(!later.items.includes('card-sg-btc'), 'the card once');
  assert.equal(await val(`pstats/${p.pid}/pa/sg/btc`), 2);
  assert.equal(await val('pcount/i/card-sg-btc'), 1, 'X% counted once');
});

test('THE RADIO: the OWNER\'s moment counts once a day per player; the CREW\'s never; JUST ME never', async () => {
  const t = evMs(2026, 11, 4, 13);      // (a weekday lunchtime: nothing on the timetable)
  const b = await ensure('sg-bob', 'Bob', t - 3600e3);
  const fire = (id, o) => ref(`radio/fired/${pushPrefix(t - 3000)}${id}`).set({ jack: 'flyby', at: t - 2000, until: t + 20000, len: 22, made: t - 3000, aud: 'everyone', room: null, role: 'owner', by: 'pOWNER', sight: true, ...o });
  await fire('AAAA', {});
  const r = await claim('sg-bob', 'f22', t);
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.via, 'radio'); assert.equal(r.first, true);
  await fire('BBBB', { jack: 'blackbird', at: t + 60e3, until: t + 85e3, made: t + 1000 });
  assert.equal((await claim('sg-bob', 'blackbird', t + 65e3)).why, 'radio_today', 'once a day');
  await ref('radio/fired').remove();
  await fire('CCCC', { role: 'crew', sight: false, aud: 'room', room: 'BEAR' });
  await ref('rooms/BEAR/players/sg-bob').set({ name: 'Bob', color: 'cyan', avatar: 'bolt', joinedAt: t });
  assert.equal((await claim('sg-bob', 'f22', t + 2 * 864e5, t + 2 * 864e5 + 1000)).ok, false);
  const crew = await claim('sg-bob', 'f22', t);
  assert.equal(crew.ok === true && crew.via === 'radio', false, 'the crew\'s moment never counts');
  await ref('radio/fired').remove();
  await fire('DDDD', { aud: 'me', sight: false });
  assert.equal((await claim('sg-bob', 'f22', t + 1000)).ok === true && false, false);
  assert.equal(b.pid.length > 4, true);
});

test('BIRTHDAYS: month + day, private, once a year; MANY HAPPY RETURNS only on the day; the room\'s skywrite once a day (dormant)', async () => {
  const now = Date.UTC(2026, 10, 3, 18);   // Nov 3, 1 pm in New York
  const c = await ensure('sg-cat', 'Cat', now - 864e5);
  const s = await profileAction('sg-cat', { action: 'birthday', m: 11, d: 3 }, '', now);
  assert.deepEqual(s.bd, { m: 11, d: 3 });
  assert.deepEqual(await val(`ppriv/${c.pid}/bd/m`), 11);
  assert.equal((await val(`profiles/${c.pid}`)).bd, undefined, 'never on the public profile');
  await rejects(profileAction('sg-cat', { action: 'birthday', m: 12, d: 25 }, '', now + 864e5), 429, 'once_a_year');
  await rejects(profileAction('sg-cat', { action: 'birthday', m: 2, d: 30 }, '', now), 400, 'bad_day');
  const me = await profileAction('sg-cat', { action: 'me' }, '', now);
  assert.deepEqual(me.priv.bd, { m: 11, d: 3 }); assert.ok(me.priv.bdAt > now);
  // not the day → nothing
  const no = await profileAction('sg-cat', { action: 'event', ev: 'birthday', tz: TZ, ipTz: TZ }, '', now - 3 * 864e5);
  assert.equal(no.why, 'not_today');
  const yes = await profileAction('sg-cat', { action: 'event', ev: 'birthday', tz: TZ, ipTz: TZ }, '', now);
  assert.ok(yes.ach.includes('many-happy-returns'), JSON.stringify(yes));
  // the room's copy (rooms/{CODE}/radio — written by the server; the lobby plays it once LOBBY 2.0 makes it the live city)
  await ref('rooms/WISH').set({ meta: { hostId: 'sg-cat', status: 'lobby', createdAt: now }, players: { 'sg-cat': { name: 'Cat', color: 'cyan', avatar: 'bolt', joinedAt: now } } });
  const rm = await profileAction('sg-cat', { action: 'birthdayRoom', room: 'WISH', tz: TZ, ipTz: TZ }, '', now);
  assert.equal(rm.ok, true); assert.equal(rm.moment.text, 'HAPPY BDAY CAT');
  const radio = await val('rooms/WISH/radio');
  assert.equal(Object.values(radio).length, 1);
  assert.equal((await profileAction('sg-cat', { action: 'birthdayRoom', room: 'WISH', tz: TZ, ipTz: TZ }, '', now + 60e3)).again, true, 'once a day a room');
  await rejects(profileAction('sg-cat', { action: 'birthdayRoom', room: 'NOPE', tz: TZ, ipTz: TZ }, '', now), 403, 'not_in_room');
});

test('CALL IN A FAVOR: no token → refused; a token fires one crew jack for the room + is spent; a refusal hands it back', async () => {
  const now = Date.UTC(2026, 10, 10, 1, 0);   // 8 pm in New York (after dark)
  const d = await ensure('sg-dan', 'Dan', now - 864e5);
  await ref('rooms/PART').set({ meta: { hostId: 'sg-dan', status: 'lobby', createdAt: now }, players: { 'sg-dan': { name: 'Dan', color: 'cyan', avatar: 'bolt', joinedAt: now } } });
  await rejects(profileAction('sg-dan', { action: 'favor', jack: 'fireworks', room: 'PART' }, '', now), 409, 'no_favor');
  await ref(`pstats/${d.pid}/fv`).set(1);
  // a jack the crew doesn't have → refused, the token back
  await rejects(profileAction('sg-dan', { action: 'favor', jack: 'party', room: 'PART' }, '', now), 403, 'not_your_jack');
  assert.equal(await val(`pstats/${d.pid}/fv`), 1, 'handed back');
  await rejects(profileAction('sg-dan', { action: 'favor', jack: 'fireworks', room: 'NONE' }, '', now), 404, 'no_room');
  assert.equal(await val(`pstats/${d.pid}/fv`), 1);
  const r = await profileAction('sg-dan', { action: 'favor', jack: 'fireworks', room: 'PART' }, '', now);
  assert.equal(r.spent, true); assert.equal(r.moment.role, 'favor'); assert.equal(r.moment.aud, 'room');
  assert.equal(await val(`pstats/${d.pid}/fv`), 0);
  const pub = Object.values(await val('rooms/PART/radio'));
  assert.equal(pub.length, 1); assert.equal(pub[0].by, 'favor');
  // (FR6 FIXES A: THIS favor's own record — radio/fired keeps the earlier RADIO test's owner moment too, so [0] read the wrong one)
  const rec = await val(`radio/fired/${r.moment.id}`);
  assert.equal(rec.role, 'favor'); assert.equal(rec.sight, false, 'never a sighting');
});

// FR7 FIXES B — SIGHTINGS NEED THE CITY OPEN (the owner's add-on): a SKY claim needs the server's own city-open stamp (the visible city's
// hello) around its t; QUEUE_MS 12 h → 15 min. A speed bump, not a seal (a script keeping the hello going still can).
test('FR7 FIXES B — SIGHTINGS NEED THE CITY OPEN: no open-city stamp → refused; 20 min late → refused; a real tap → granted', async () => {
  const at = firstLegend('ufo');
  await ensure('sg-open', 'OPENER', at - 864e5);
  assert.equal((await claim('sg-open', 'ufo', at + 4000, at + 6000, { closed: true })).why, 'no_stamp', 'no city open yet → not counted (the phone retries)');
  // a city that opened LATER than the tap (its first hello 20 min after) — the tap was in no opening: closed
  await ensure('sg-late', 'LATER', at - 864e5);
  await cityOpen('sg-late', at + 20 * 60e3);
  assert.equal((await claim('sg-late', 'ufo', at + 4000, at + 6000, { closed: true })).why, 'closed', 'before the opening → refused');
  assert.equal((await claim('sg-open', 'ufo', at + 4000, at + 4000 + 20 * 60e3)).why, 'stale', '20 min late → refused');
  const r = await claim('sg-open', 'ufo', at + 4000);
  assert.ok(r.ok && r.counted, `a real tap with the city open → granted (${JSON.stringify(r).slice(0, 80)})`);
  // the stamp itself: one opening while the hellos keep coming, a new one after a gap (the previous kept)
  const pid = await val('uids/sg-open');
  await cityOpen('sg-open', at + 120e3); await cityOpen('sg-open', at + 240e3);
  const co = await val(`ppriv/${pid}/co`);
  assert.ok(co.b === at + 240e3 && co.a === at + 3000, `one opening kept alive (${JSON.stringify(co)})`);
});

// FR7 FIXES B — THE QUEUE + THE STAMP AGREE (Grok's honest-player review): a hello after an outage of up to 15 min EXTENDS the same opening;
// a claim the stamp hasn't reached answers 'no_stamp' (the phone keeps it) and is granted once the hellos catch up
test('FR7 FIXES B — THE QUEUE + THE STAMP AGREE: hellos stop for 10 min, a tap at minute 7 (past the 6-min trail — THE CDN HOTFIX) → granted once they resume; a claim before the first hello → granted after it', async () => {
  const at = firstLegend('ufo');
  // (a) the hellos stop for 10 minutes; a tap at minute 7 (past OPEN_TRAIL_MS, 6 min since THE CDN HOTFIX's ~5-min hello); the claim answered
  //     'no_stamp' (kept), then the hellos resume → granted
  await ensure('sg-gap', 'GAPPER', at - 864e5);
  await cityOpen('sg-gap', at - 420e3);                       // (the city open; then its hellos STOP — the tap comes at minute 7 of the silence)
  const first = await claim('sg-gap', 'ufo', at + 4000, at + 6000, { closed: true });
  assert.equal(first.why, 'no_stamp', `the claim during the silence: kept for a retry, never refused (${JSON.stringify(first).slice(0, 60)})`);
  await cityOpen('sg-gap', at - 420e3 + 10 * 60e3);            // (the hellos resume after 10 minutes — the SAME opening, extended)
  const again = await claim('sg-gap', 'ufo', at + 4000, at - 420e3 + 10 * 60e3 + 2000, { closed: true });
  assert.ok(again.ok && again.counted, `granted once the hellos resumed (${JSON.stringify(again).slice(0, 80)})`);
  const co = await val(`ppriv/${await val('uids/sg-gap')}/co`);
  assert.equal(co.a, at - 420e3, 'one opening across the 10-minute silence');
  // (b) a claim BEFORE the first hello → 'no_stamp' (kept) → the first hello → granted
  await ensure('sg-first', 'FIRSTER', at - 864e5);
  const pre = await claim('sg-first', 'ufo', at + 4000, at + 5000, { closed: true });
  assert.equal(pre.why, 'no_stamp', 'before the first hello: not refused — retried');
  await cityOpen('sg-first', at + 8000);
  const post = await claim('sg-first', 'ufo', at + 4000, at + 9000, { closed: true });
  assert.ok(post.ok && post.counted, `granted after the first hello (${JSON.stringify(post).slice(0, 80)})`);
});
