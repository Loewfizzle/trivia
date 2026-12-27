// BORDERLINE — THE SERVER JUDGES A MATCH (docs/borderline.md "WHAT A MATCH PAYS"): PURE, loaded by api/report.js alone (the daily's four files know nothing of it). The host's `final` game says who was right and who was
// first: here it is dealt again from the shared state (match/logic.js, the same file the phones play by) and every player's own sealed picks (seal/{CODE}/bl/{match}/{step}/{uid} = { a, at: the server's own stamp }) are graded anew,
// order and ties included. A result that differs by anything pays nobody.
// WHAT A TAMPERED HOST PAGE STILL HAS IN HAND (as in every host-graded game, docs/match-kit.md "HOST TRUST"; docs/borderline.md "WHAT A MATCH PAYS"): when a question closes, in front of everybody · up to a second a question of the answering time that breaks a tie ·
// and, while the rules let a host clear the seals of a running match, asking its first questions a second time. It cannot say that an answer was another one.
import { FIND_AT, GRACE, LAST_ONE, LAST_OF_TWO, limitOf, choiceIn, deckOf, grade, tellMs, arriveMs } from '../../js/games/borderline/match/logic.js';
import { GROUPS, TIERS } from '../../js/games/borderline/questions.js';
import { landOf } from '../../js/games/borderline/choices.js';
import { LONG } from '../../js/games/borderline/stop.js';

/** THE SWITCH: false = a match is judged and nothing is written, nobody is paid ("would count"). One line, one deploy */
export const BORDERLINE_COUNTS = true;
/** a real answer (a button; at least one state placed) in at least one step of this many: a player who has fewer was not playing. "Nothing" is what a phone seals by itself when the clock runs out */
export const PLAYED_ONE_IN = 3;
/** the database's own bounds for an envelope (database.rules.json, seal/bl): this long before the question opens … after its clock is out */
const EARLY = 1000, LATE = 3000;
/** two clocks: the host's idea of the server's time against the server's own stamps */
const SLACK = 1500;
/** … and where nobody gains by it (the map's clock cut short: only the phone that is still placing sees it): a host whose clock runs seconds behind is an honest host */
const BEHIND = 5000;

const kids = o => (o && typeof o === 'object' ? Object.keys(o).filter(k => o[k] != null) : []);
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
/** do these cards belong to what the host picked: one of every level, no country twice, no state in a round of five countries (THE 50 STATES: five of them, one of every level) */
export function keysOk(game) {
  const C = choiceIn(game), words = w => (typeof w === 'string' && w ? w.split(' ') : []), c = words(game.keys && game.keys.c), s = words(game.keys && game.keys.s), one = (keys, groups) => keys.length === groups.length && groups.every(g => keys.filter(k => g.some(x => x.key === k)).length === 1);
  if (new Set(c).size !== C.places || c.length !== C.places || !(C.kind === 'states' ? one(c, TIERS) : C.kind === 'land' ? c.every(k => landOf(C.id).all.some(x => x.key === k)) : one(c, GROUPS))) return false;
  return C.states ? one(s, TIERS) : !s.length;
}
/** step k's own times as the host kept them ([when it opened, when its clock was out], director.js `tms`) → null, or what is wrong with them */
function timesBad(game, k, seal, T) {
  const t = T[k], all = limitOf(k); if (!t || !Number.isFinite(t[0]) || !Number.isFinite(t[1])) return 'no times'; const [at, ends] = t, stamps = kids(seal[k]).map(u => Number(seal[k][u].at));
  if (ends !== at + all) {      // (THE LAST ONE ON THE MAP: only the five states' clock is ever cut short, and only once somebody else has locked in)
    const most = Object.keys(game.participants).length === 2 ? LAST_OF_TWO : LAST_ONE; if (k !== FIND_AT || !(ends > at && ends < at + all) || !stamps.some(s => s <= ends - most + BEHIND)) return 'another clock';
  }
  if (!stamps.every(s => s >= at - EARLY && s <= ends + LATE)) return 'an answer outside its question';      // (the database took it: so these are not the times it was asked at)
  // an answer that comes to nothing because it was too late: the question cannot have opened before the one in front of it was told
  const late = kids(seal[k]).filter(u => Number(seal[k][u].at) > ends + GRACE + 1000);
  if (!k && late.some(u => Number(seal[k][u].a) >= 0)) return 'an answer that came too late for the first question';      // (nothing stands before the first one to hold it to: a real answer there is never thrown away)
  if (k && late.length) { const before = kids(seal[k - 1]).map(u => Number(seal[k - 1][u].at)), told = k - 1 === FIND_AT ? tellMs(k - 1) : Math.min(LONG.named, LONG.right); if (before.length && at < Math.max(...before) + told + arriveMs(k, choiceIn(game)) - SLACK) return 'a question before its time'; }
  return null;
}
/**
 * game = the room's final game · marks = rooms/{CODE}/bl/{match} ({ step: { uid: true } }) · seal = seal/{CODE}/bl/{match} ({ step: { uid: { a, at } } })
 * → { ok: true, played: the uids that are paid, gave: the uids with at least one real answer (they COUNT as players: a friend who left early was there; that alone pays them nothing) } | { ok: false, why }
 */
export function judgeMatch(game, { marks = null, seal = null } = {}) {
  const no = why => ({ ok: false, why }); if (!game || game.id !== 'borderline' || !game.keys || typeof game.seed !== 'string') return no('no match');
  const C = choiceIn(game), uids = kids(game.participants), res = game.res || {}, T = game.tms || {}, S = seal || {}, M = marks || {}, steps = Array.from({ length: C.last - C.first + 1 }, (_, i) => String(C.first + i));
  if (uids.length < 2) return no('one player'); if (!keysOk(game)) return no('cards that were not dealt'); if (!same(kids(res), steps)) return no('a step is missing'); if (kids(S).some(k => !steps.includes(k))) return no('an answer to no question');
  deckOf(game); const real = Object.fromEntries(uids.map(u => [u, 0]));
  for (const w of steps) {
    const k = Number(w), R = res[k], sealed = S[k] || {}; if (!same(kids(R), uids)) return no(`who played step ${k}`);
    if (kids(sealed).some(u => !uids.includes(u))) return no('a dropped player'); if (kids(M[k]).some(u => !sealed[u])) return no('an answer without its seal');
    const bad = timesBad(game, k, S, T); if (bad) return no(`${bad} (step ${k})`); const g = { ...game, at: T[k][0], ends: T[k][1] };
    for (const u of uids) { const v = grade(g, k, sealed[u]), h = R[u] || {}; if (h.a !== v.a || h.r !== v.r || h.t !== v.t) return no(`step ${k}`); if (k === FIND_AT ? /[A-Z]/.test(v.a) : v.a >= 0) real[u]++; }
  }
  return { ok: true, played: new Set(uids.filter(u => real[u] * PLAYED_ONE_IN >= steps.length)), gave: new Set(uids.filter(u => real[u] > 0)) };
}
