// THE PRIVATE TEST — the database half (BOT BLITZ P4D — docs/botblitz.md "THE PRIVATE TEST"; the steps: gtest-pure.js). gtest/{game} is written HERE alone: no database rule names it
// (no client reads or writes it). The secret never goes into a log, an audit line or an error: only to the owner's /admin, and it comes back from a friend's phone.
import { ref, val, fb, adminPids, emulated } from './fb.js';
import { take } from './limit.js';
import { addrHash } from './seen-pure.js';
import { ApiError } from './http.js';
import { TEST_GAMES, TRIES, LINK_MAX, newSecret, makeStep, offStep, removeStep, joinStep, opens, isIn } from './gtest-pure.js';
import { GAMES } from '../../js/config.js';

/** still hidden? (live = everybody plays it: no tester, no link, nothing kept) */
export const isHidden = gid => GAMES.some(g => g.id === gid && g.preview && !g.playable);
const game = gid => { if (!TEST_GAMES.includes(gid)) throw new ApiError(400, 'bad_game'); return `gtest/${gid}`; };
const keyOf = s => String(s).replace(/[.#$[\]/]/g, '_');

/** may this player play this hidden game as a TESTER? (never the owner's or the crew's role) */
export const isTester = async (gid, pid) => !!pid && TEST_GAMES.includes(gid) && isHidden(gid) && (await val(`gtest/${gid}/in/${keyOf(pid)}`)) != null;
/** what his phone is told with his profile: the hidden games he tests (usually none) */
export async function testsOf(pid) { const on = await Promise.all(TEST_GAMES.map(g => isTester(g, pid).catch(() => false))); return TEST_GAMES.filter((g, i) => on[i]); }
const isOwner = async pid => !!pid && (adminPids().includes(pid) || (emulated() && !!(await val(`testAdmins/${pid}`))));

/** may this player's run of the hidden game be counted? (the owner · its testers — asked by pid: a held run's release) */
export const mayPlay = async (gid, pid) => (await isOwner(pid)) || (await isTester(gid, pid)) || (emulated() && !!(await val('testReportAll')));

/** a live game pays everybody; a hidden one only who may play it — asked for the account that is PAID, not only the one the phone wears as it asks */
export const mayBePaid = async (gid, pid) => !isHidden(gid) || (await mayPlay(gid, pid));

/** a wrong one costs a try — too many: slow down, whatever the next one is */
async function tooMany(uid, ip, now) {
  const h = addrHash(ip, fb().pepper), [u, a] = await Promise.all([val(`rl/gtu_${keyOf(uid)}`), h ? val(`rl/gta_${h}`) : null]);
  const over = (r, L) => !!(r && now - r.t < L.windowMs && r.n >= L.max); return over(u, TRIES.uid) || over(a, TRIES.addr);
}
async function wrong(uid, ip, now) {
  const h = addrHash(ip, fb().pepper); await Promise.all([take(`gtu_${keyOf(uid)}`, TRIES.uid.max, TRIES.uid.windowMs, now), h ? take(`gta_${h}`, TRIES.addr.max, TRIES.addr.windowMs, now) : null]);
  return { ok: false, code: 'off' };
}
/** the secret a phone sent, as plain letters BEFORE any transaction sees it */
const saidOf = body => (body && typeof body.s === 'string' ? body.s.slice(0, 64) : '');
/** which game a phone asks for: only one has a link now */
const gameOf = body => { const g = (body && body.g) || TEST_GAMES[0]; return TEST_GAMES.includes(g) && isHidden(g) ? g : null; };
/** /api/profile testLook { s }: is this link on? (before anybody signs up) — no profile needed, nothing written */
export async function testLook(uid, pid, body, ip, now) {
  if (await tooMany(uid, ip, now)) return { ok: false, code: 'slow_down', retryAfter: 60_000 };
  const g = gameOf(body), cur = g && (await val(`gtest/${g}`)); if (!g) return { ok: false, code: 'off' };
  if (isIn(cur, pid) || (await isOwner(pid))) return { ok: true, g, in: 1 };
  return opens(cur, saidOf(body)) ? { ok: true, g } : wrong(uid, ip, now);
}
/** /api/profile testJoin { s }: the player of this phone is written down as a tester */
export async function testJoin(uid, pid, body, ip, now) {
  if (await tooMany(uid, ip, now)) return { ok: false, code: 'slow_down', retryAfter: 60_000 };
  const g = gameOf(body); if (!g) return { ok: false, code: 'off' };
  if (await isOwner(pid)) return { ok: true, g, tests: await testsOf(pid) };
  let R = null; const s = saidOf(body), t = await ref(`gtest/${g}`).transaction(cur => { if (cur == null) { R = { ok: false }; return null; } R = joinStep(cur, { s, pid, now }); return R.next; });
  if (!R || !R.ok || (R.next && !t.committed)) return wrong(uid, ip, now);
  return { ok: true, g, tests: await testsOf(pid) };
}

// ---- THE OWNER's (/admin — api/admin.js asks who he is)
/** → { link: the secret | null, left: how many it still lets in, friends: [{ pid, at, nm }] } */
export async function testState(gid) {
  const cur = (await val(game(gid))) || {}, L = Object.entries(cur.in || {}).sort((a, b) => a[1].at - b[1].at);
  const friends = await Promise.all(L.map(async ([pid, x]) => ({ pid, at: Number(x && x.at) || 0, nm: String((await val(`profiles/${pid}/n`)) || '?').slice(0, 24) })));
  return { g: gid, link: cur.s || null, left: cur.s ? Math.max(0, LINK_MAX - (Number(cur.n) || 0)) : 0, at: cur.at || 0, friends };
}
export async function testMake(gid, now) { const secret = newSecret(); await ref(game(gid)).transaction(cur => makeStep(cur, { secret, now })); return testState(gid); }
export async function testOff(gid, now) { await ref(game(gid)).transaction(cur => offStep(cur, { now })); return testState(gid); }
export async function testRemove(gid, pid, now) { await ref(game(gid)).transaction(cur => (cur == null ? null : removeStep(cur, { pid: keyOf(pid), now }))); return testState(gid); }
