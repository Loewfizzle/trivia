// FREEFALL GO-LIVE — THE /admin HELD LIST (docs/freefall.md "THE HELD LIST"; the owner, Nov 27). A run THE HOLD kept off (core/match-report.js#
// ffTooPerfect — too perfect for a human: its XP WAS paid; its board row, THE AVERAGE + the cards were not) is kept at ffheld/{id} for the
// owner: RELEASE = the row reaches the board, the average + the cards exactly once (core/progress.js#releaseStep — pstats.rl/{id}), never XP
// or a win; REJECT = off the list (the XP stays). SERVER-ONLY: no client reads or writes ffheld (the rules' root is closed); /admin's two
// buttons go through api/admin.js (owner-only, every one audited). A DURABLE node (api/_lib/backup-pure.js).
import { ref, val } from './fb.js';
import { ApiError } from './http.js';
import { isHidden, mayPlay } from './gtest.js';
import { settled } from './bbrun.js';
import { releaseStep } from '../../js/core/progress.js';
import { heldNode, heldId } from '../../js/core/match-report.js';
import { syncBoards, playCount, minMatches } from './lb.js';
import { founderOpen } from './founder.js';
import { bumpOwners } from './owners.js';
import { NIGHT_POINTS } from '../../js/core/night.js';
import { dayKeyOf } from '../../js/core/daily-release.js';

export const HELD_ID = /^[A-Za-z0-9_-]{4,120}$/;
const BOARD = 'freefall-solo';   // (a row's own `bd` names its board — JAYWALK's jaywalk-solo, HIGH RISE's highrise-solo (its `bv` = the tower's sort number, THE AVERAGE = the floors); none = FREEFALL's)
/** api/report.js#credit — a counted match's held rows → ffheld/{id} (once each: a resend finds its row) */
export async function recordHeld({ key, ex, pids, at, now }) {
  const held = (ex.rejected || []).filter(r => r && r.v === 'held' && pids[r.uid]);
  await Promise.all(held.map(async r => {
    const pid = pids[r.uid], prof = (await val(`profiles/${pid}`)) || {};
    await ref(`ffheld/${heldId(key, pid)}`).transaction(cur => cur || heldNode({ key, pid, name: prof.n, tag: prof.t, r, gid: ex.gid, at, now }));
  }));
  return held.length;
}
/**
 * THE HELD WINNER (FREEFALL WRAP, Nov 30 — match-report.js#heldWinners): the room's game-night record follows the win — the host wrote it from
 * the replay's order (3 for the held first): who took the win = 1st's points, a held first = 2nd's; CALL THE WINNER re-judged against them
 * (`b` + the podium's own list). hw = { w, h, calls }. The podium's ORDER is the replay's, untouched; nothing says "held". A room gone = nothing.
 */
export async function passNight(key, hw) {
  const i = key.indexOf('_'), code = key.slice(0, i), matchId = key.slice(i + 1), b = {};
  for (const [u, c] of Object.entries(hw.calls || {})) if (c && c.bonus > 0) b[u] = c.bonus;
  await ref(`rooms/${code}/night/${matchId}`).transaction(cur => {
    if (!cur || !cur.p) return cur;
    const p = { ...cur.p };
    for (const u of hw.h) if (p[u] >= NIGHT_POINTS[1]) p[u] = NIGHT_POINTS[2];
    for (const u of hw.w) p[u] = NIGHT_POINTS[1];
    return { ...cur, p, b: Object.keys(b).length ? b : null };
  });
  await ref(`rooms/${code}/game`).transaction(cur => (cur && cur.matchId === matchId && cur.phase === 'final' && cur.calls && JSON.stringify(cur.calls) !== JSON.stringify(hw.calls || null) ? { ...cur, calls: hw.calls || null, rescored: (Number(cur.rescored) || 0) + 1 } : cur));   // (`rescored`: each podium's call line is built again — the views' own re-score path)
}
/** the list, newest first (the owner's card) */
export async function heldList() {
  const all = (await val('ffheld')) || {};
  return Object.entries(all).map(([id, x]) => ({ id, ...x })).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 200);
}
/** RELEASE: claimed first (one tap = one release), then the pure step in ONE pstats transaction, the board row from the stats, off the list.
 *  THE RELEASE (the owner, Nov 29): a HELD DAILY run's row (`dly_<game>_<day>_<try>`) puts its DAY back first — api/daily.js#releaseDay: as if it had
 *  never been held; a day that can't be (too old …) is refused with a plain message and the row stays on the list, as it was.
 *  DAILY RUNS COUNT ON THE BOARDS (Dec 7): releaseDay also credits the released try on its game's per-run board (api/_lib/daily-board.js — once). */
export async function heldRelease(id, now = Date.now()) {
  if (!HELD_ID.test(String(id))) throw new ApiError(400, 'bad_id');
  // (a transaction's first pass may see NO cached value: null is kept as null — the server then runs it again on the real row; undefined would abort)
  // (BOT BLITZ P4D: THE DOOR — a tester who was taken out, or a test that is off: his held run is not counted any more)
  { const w = await val(`ffheld/${id}`); if (w && w.g === 'botblitz' && isHidden('botblitz') && !(await mayPlay('botblitz', w.pid))) throw new ApiError(409, 'not_reportable', 'He is not in the test any more: this run can’t be counted.'); }
  const claim = await ref(`ffheld/${id}`).transaction(cur => (cur == null ? null : cur.st === 'busy' && now - (cur.bt || 0) < 60_000 ? undefined : { ...cur, st: 'busy', bt: now }));
  if (!claim.committed || !claim.snapshot.val()) throw new ApiError(409, 'gone', 'Already handled.');
  const h = claim.snapshot.val(), fo = await founderOpen(now).catch(() => false), dk = dayKeyOf(h.key);
  let day = null;
  if (dk) {
    try { const { releaseDay } = await import('../daily.js'); day = await releaseDay({ pid: h.pid, ...dk, now }); }
    catch (e) { await ref(`ffheld/${id}`).update({ st: null, bt: null }).catch(() => {}); throw e; }
  }
  let res = null;
  // (FUN PASS A: a held TWISTED run — `tw` — names no board + no card: a RELEASE writes none, never FREEFALL's fallback)
  const tx = await ref(`pstats/${h.pid}`).transaction(cur => { res = releaseStep(cur, { id, b: h.tw ? '' : h.bd || BOARD, v: h.bv || h.f, a: h.f, solo: !!h.so, ft: h.tw ? '' : h.ff, gid: h.g || 'freefall', at: h.at }, now, { founderOpen: fo }); return res.skip ? undefined : res.next; });
  let all = false;
  if (res && !res.skip) {
    const played = playCount(tx.snapshot.val());
    all = playCount(res.prevStats) < minMatches() && played >= minMatches();   // (this release is the play that LISTS them: every game's boards up at once — stats.js's rule)
    const patch = { [`profiles/${h.pid}/m`]: played };
    for (const [b, v] of Object.entries(res.av || {})) patch[`profiles/${h.pid}/av/${b}`] = v == null ? null : v;
    if (Object.keys(patch).length) await ref('/').update(patch);
    await bumpOwners(res.items, false, res.ach).catch(e => console.warn('owners', e && e.message));
  }
  await syncBoards(h.pid, { now, only: all ? null : h.g || 'freefall' });   // (the board rows from the stats — the same rows a counted run writes)
  await ref(`ffheld/${id}`).remove();
  if (h.g === 'botblitz') await settled({ pid: h.pid, key: h.key });
  return { id, pid: h.pid, ...(day ? { day } : {}), skip: (res && res.skip) || null, pbs: [...((day && day.pbs) || []), ...((res && res.pbs) || [])], ach: (res && res.ach) || [], items: (res && res.items) || [] };
}
/** REJECT: off the list — nothing else moves (the XP it was paid stays). GLOW WORDS DAILY A — a HELD DAILY day's row also marks the day
 *  REJECTED (dly/{game}/{day}/rj/{pid} = the time — server-only): `today` then says why = 'rejected' → the ticket's NOT COUNTED TODAY */
export async function heldReject(id, now = Date.now()) {
  if (!HELD_ID.test(String(id))) throw new ApiError(400, 'bad_id');
  const cur = await val(`ffheld/${id}`);
  if (!cur || (cur.st === 'busy' && Date.now() - (cur.bt || 0) < 60_000)) throw new ApiError(409, 'gone', 'Already handled.');   // (a RELEASE in flight — never REJECTED under it)
  const dk = dayKeyOf(cur.key);
  if (dk && cur.pid) await ref(`dly/${dk.game}/${dk.day}/rj/${cur.pid}`).set(now);
  await ref(`ffheld/${id}`).remove();
  if (cur.g === 'botblitz') await settled({ pid: cur.pid, key: cur.key, st: 'refused' });   // (BOT BLITZ P4D: the kept run says so)
  return { id, pid: cur.pid };
}
