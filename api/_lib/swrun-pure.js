// SIDEWAYS v12 — KEEP CRASHED RUNS, the PURE half (the owner, Dec 11: "keep the last runs' replay record for a few days, owner-read in /admin"
// — docs/sideways.md "THE LATE GAME (v12)" → KEEP CRASHED RUNS). A judged run → ONE small record (everything a replay needs + what the judge
// found): the code + the match + THE GO (its start time — the solo seed is f(code, match, GO)) + the seed + the rule set + the input log (one
// short string — js/games/sideways/runlink.js) + the result + its out cause. api/_lib/swrun.js keeps each player's last KEEP_N for KEEP_MS.
// No fb.js here (THE UNIT JOB INSTALLS NOTHING — tests/sideways-v12.test.mjs reads this file).
import { encodeLog } from '../../js/games/sideways/runlink.js';

export const KEEP_MS = 7 * 24 * 3600 * 1000, KEEP_N = 10;
const n = v => Math.max(0, Math.floor(Number(v) || 0));
/** a judged run (proof.js#judgeSolo / judgeMatch's answer `v`) → its record · `go` its GO (ms) · `seed` the seed its road came from */
export function runRecord({ code, matchId, go, seed, v, solo, now }) {
  const r = { at: n(now), cd: String(code || '').slice(0, 12), m: String(matchId || '').slice(0, 40), go: n(go), sd: String(seed == null ? '' : seed).slice(0, 40), so: solo ? 1 : 0 };
  if (!v || !v.ok) return { ...r, rs: String((v && v.rules) || '').slice(0, 4), bad: String((v && v.why) || 'refused').slice(0, 24), l: '' };
  return { ...r, rs: String(v.rules || '').slice(0, 4), l: encodeLog(Array.isArray(v.ev) ? v.ev : []), c: n(v.corners), p: n(v.perfects), t: v.outTick > 0 ? n(v.outTick) : -1, w: String(v.cause || '').slice(0, 8), g: n(v.stage), ...(v.cut ? { cut: 1 } : {}) };
}
/** a results key as a database key (it already is one: CODE_matchId — kept safe anyway) */
export const runKey = key => String(key || '').replace(/[.#$/[\]]/g, '_').slice(0, 80);
/** a player's records ({ key: rec }) → the keys to delete: older than KEEP_MS, and past the newest KEEP_N */
export function toDrop(recs, now) {
  const all = Object.entries(recs || {}).filter(([, x]) => x && typeof x === 'object'), drop = [];
  const keep = [];
  for (const [k, x] of all) { if (!(Number(x.at) > now - KEEP_MS)) drop.push(k); else keep.push([k, Number(x.at)]); }
  keep.sort((a, b) => b[1] - a[1]);
  for (const [k] of keep.slice(KEEP_N)) drop.push(k);
  return drop;
}
/** the owner's list row (no log — its size only) */
export const runRow = (pid, key, x) => ({ pid, key, at: n(x.at), cd: x.cd || '', m: x.m || '', so: x.so ? 1 : 0, rs: x.rs || '', c: n(x.c), p: n(x.p), t: Number(x.t) || -1, w: x.w || '', g: n(x.g), ...(x.bad ? { bad: x.bad } : {}), ev: x.l ? x.l.split('.').length : 0, b: JSON.stringify(x).length });
