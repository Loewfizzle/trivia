// COAST CLEAR ANY TIME — THE SERVER HALF (docs/coastclear.md "ANY TIME"; BOT BLITZ's path, cut down). PURE: it never imports fb.js (THE UNIT JOB INSTALLS NOTHING). The board is
// made again from the seed the server dealt, by the very file the phone ran, and the moves are played again on it: only what comes out counts. The stamps are the server's alone:
// rooms/{CODE}/cs/{matchId}/{uid} (no database rule names `cs`: no phone can write it, the host neither) — api/report.js#ccStart + #ccEnd.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { RULES, isLevel, boardOf, playOf, secondsOf, MOVES_MAX } from '../../js/games/ccsolo/logic.js';
export { RULES, isLevel };

/** a second start of one match inside this is the same one (its answer was lost on the way); later it is refused */
export const GO_AGAIN_MS = 15_000;
/** the stamps a room keeps: the match being played + the ones whose report may still be on its way */
export const KEEP = 4;
/** THE PHONE's TIME is the one shown and the one that counts, when it fits between the server's own two stamps; two clocks may tick this far apart. A slow line only makes the
 *  server's span longer: it never costs a best */
export const CLOCK_SLACK_MS = 1500;

/** THE START (PURE): `cur` = rooms/{CODE}/cs → { next (undefined = nothing to write), node, again }. Write-once: the first stamp stands */
export function goStep(cur, { m, uid, seed, lv, now, keep = KEEP }) {
  const have = cur && cur[m] && cur[m][uid];
  if (have && have.go > 0) return { next: undefined, node: have, again: true };
  const node = { go: now, sd: seed, lv, rs: RULES }, all = { ...(cur || {}), [m]: { ...((cur && cur[m]) || {}), [uid]: node } };
  const goOf = k => Math.max(0, ...Object.values(all[k]).map(n => Number(n && n.go) || 0));
  for (const k of Object.keys(all).sort((a, b) => goOf(b) - goOf(a)).slice(keep)) delete all[k];
  return { next: all, node, again: false };
}
/** THE END, checked before anything is kept → { l, t } | null */
export function endOf(body) {
  const l = body && body.l, t = body && body.t;
  return typeof l === 'string' && l.length > 1 && l.length <= 4000 && /^[dc][0-9:, dc]*$/.test(l) && l.split(' ').length <= MOVES_MAX && Number.isInteger(t) && t >= 0 && t <= 864e5 ? { l, t } : null;
}
/** THE JUDGE: one node { go, sd, lv, rs, l, t, at } → { ok: true, out, spots, digs, ms (the phone's), srv (the server's own span), s (the seconds shown) } | { ok: false, why } */
export function judge(node) {
  const no = why => ({ ok: false, why });
  if (!node || !(Number(node.go) > 0) || typeof node.sd !== 'string') return no('no go');
  if (node.rs !== RULES) return no('old rules');
  if (!isLevel(node.lv)) return no('no level');
  if (typeof node.l !== 'string' || !(Number(node.at) > 0)) return no('no log');
  const E = endOf(node); if (!E) return no('bad log');
  const srv = Number(node.at) - Number(node.go);
  if (E.t > srv + CLOCK_SLACK_MS) return no('bad clock');
  const P = playOf(boardOf(node.sd, node.lv), E.l.split(' '));
  if (!P) return no('bad moves');
  return { ok: true, ...P, ms: E.t, srv, s: secondsOf(E.t, P.spots) };
}
/** the row a report reads (js/games/ccsolo/logic.js) */
export const serverRow = (v, lv) => (v && v.ok ? { o: v.out, lv, s: v.s, sp: v.spots, d: v.digs, t: v.ms, w: v.srv } : { o: '', lv: String(lv || ''), s: 0, sp: 0, d: 0, t: 0, w: 0, bad: String((v && v.why) || 'refused').slice(0, 24) });
/** THE SERVER'S OWN RESULT: a solo run as a match the report can read — nothing the phone claimed is in it but its time → { game, v } */
export function ccsoloSolo({ matchId, uid, node }) {
  const v = judge(node), lv = node && isLevel(node.lv) ? node.lv : 'normal';
  return { game: { id: 'ccsolo', matchId, phase: 'final', mode: lv, sv: 1, participants: { [uid]: true }, settings: { mode: lv }, results: { [uid]: serverRow(v, lv) } }, v };
}
/** solo only: a "match" of two is never counted */
export const ccsoloMatch = () => ({ game: null, why: 'solo only' });

/** THE TICKET: the server's own stamp, signed, for a run whose room is gone — nothing in it can be changed; the label keeps it apart from every other use of the secret */
export const ticketOf = (secret, { code, m, uid, go, sd, lv, rs }) => createHmac('sha256', String(secret)).update(`ccsolo-go:${code}|${m}|${uid}|${go}|${sd}|${lv}|${rs}`).digest('hex').slice(0, 40);
export function ticketOk(secret, tk, what) {
  const a = Buffer.from(ticketOf(secret, what)), b = Buffer.from(String(tk || '')); return a.length === b.length && timingSafeEqual(a, b);
}
