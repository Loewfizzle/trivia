// BOT BLITZ — THE SERVER HALF (P4A — docs/botblitz.md "THE PROOF"). PURE: it never imports fb.js (THE UNIT JOB INSTALLS NOTHING — tests/botblitz-proof.test.mjs runs it in
// Node). It imports the SAME engine the phone runs: the judge's replay IS the phone's run, and only its number counts. The stamps are written by the server alone into
// rooms/{CODE}/bb/{matchId}/{uid} (no database rule names `bb`: no phone can write it, the host neither) — api/report.js#bbStart + #bbEnd.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createRun, steer, press, step, isOver, resultOf } from '../../js/games/botblitz/engine.js';
import { RULES, CEILING, TICK_HZ } from '../../js/games/botblitz/tuning.js';
import { unpackLog, unpackPresses, sealOf, LOG_MAX } from '../../js/games/botblitz/runlog.js';
import { HOLD, BOARD_RULES } from '../../js/games/botblitz/lines.js';
import { createWatch } from './bbrun-pure.js';

/** THE SWITCH: false = every run is still judged, nothing is written (a one-line kill switch) — and WITHOUT a deploy: the database value `switches/botblitz` = false
 *  (api/report.js#botblitzCounts; only the server + the console can write it) */
export const BOTBLITZ_COUNTS = true;

/** a run is never faster than real time (2 s of grace) · late is fine up to 1.25 × its own length + 60 s, later is HELD */
export const CLOCK = Object.freeze({ fast: 2000, lateX: 1.25, late: 60_000 });
/** a second GO for the same match inside this is the same one (its answer was lost on the way); later it is a second start: refused */
export const GO_AGAIN_MS = 15_000;
/** the stamps a room keeps: the match being played + the ones whose report may still be on its way */
export const KEEP = 4;
export const lengthMs = ticks => ticks * 1000 / TICK_HZ;

/**
 * THE GO (PURE): `cur` = rooms/{CODE}/bb as it stands → { next (what to write; undefined = nothing), node, again }. Write-once: the first stamp stands. `again` = it was there before.
 */
export function goStep(cur, { m, uid, seed, now, keep = KEEP }) {
  const have = cur && cur[m] && cur[m][uid];
  if (have && have.go > 0) return { next: undefined, node: have, again: true };
  const node = { go: now, sd: seed, rs: RULES }, all = { ...(cur || {}), [m]: { ...((cur && cur[m]) || {}), [uid]: node } };
  const goOf = k => Math.max(0, ...Object.values(all[k]).map(n => Number(n && n.go) || 0));
  for (const k of Object.keys(all).sort((a, b) => goOf(b) - goOf(a)).slice(keep)) delete all[k];
  return { next: all, node, again: false };
}
/**
 * THE STARTS of one account (PURE): `cur` = { t, n, g: [the server's times of its starts] } → { ok, next }. The same start asked again changes nothing; more than STARTS.max in
 * STARTS.windowMs = no seed. Kept as long as a run that is counted at once can still be on its way (12 minutes × 1.25 + 60 s); a later one is HELD anyway.
 */
export const STARTS = Object.freeze({ max: 40, windowMs: 10 * 60_000, keepMs: 20 * 60_000 });
export function startStep(cur, { go, now }) {
  const g = Object.values((cur && cur.g) || {}).map(Number).filter(x => x > now - STARTS.keepMs);
  if (g.includes(go)) return { ok: true, next: undefined };
  if (g.filter(x => x > now - STARTS.windowMs).length >= STARTS.max) return { ok: false, next: undefined };
  return { ok: true, next: { t: now, n: g.length + 1, g: [...g, go] } };
}
/** did the account take another start while this run was still going? (nobody plays two at once; a run's last two seconds are THE CLOCK's grace) */
export const overlaps = (cur, go, ticks) => Object.values((cur && cur.g) || {}).some(x => Number(x) > go && Number(x) < go + lengthMs(ticks) - CLOCK.fast);
/** the END, checked before anything is kept → { l, t, w } | null (`l` = the steering, then one dot + the presses if there were any: runlog.js) */
export function endOf(body) {
  const l = body && body.l, t = Number(body && body.t), w = String((body && body.w) || '');
  return typeof l === 'string' && l.length <= LOG_MAX && /^[A-Za-z0-9_-]*(?:[.][A-Za-z0-9_-]*)?$/.test(l) && Number.isInteger(t) && t > 0 && t <= CEILING && /^[0-9a-f]{16}$/.test(w) ? { l, t, w } : null;
}

/**
 * THE JUDGE: one node { go, sd, rs, l, t, w, at } → { ok: true, R (engine.js#resultOf), moves, held ('' | 'late' | 'high' | 'long'), bossed } | { ok: false, why }.
 * `watch` (P4D — bbrun-pure.js#createWatch) looks on, tick by tick: ONE replay for the count + the record; what it does or fails at changes nothing here.
 * A log that was changed by one step is another run: its word (runlog.js#sealOf — the log + everything the run ended with) no longer fits.
 */
export function judge(node, watch = null) {
  const no = why => ({ ok: false, why });
  if (!node || !(Number(node.go) > 0) || typeof node.sd !== 'string') return no('no go');
  if (node.rs !== RULES) return no('old rules');
  if (typeof node.l !== 'string' || !(Number(node.at) > 0)) return no('no log');
  if (node.ov) return no('two at once');
  if (node.l.indexOf('.') !== node.l.lastIndexOf('.')) return no('bad press');
  const E = endOf(node); if (!E) return no('bad log');
  const took = Number(node.at) - Number(node.go), len = lengthMs(E.t);
  if (took < len - CLOCK.fast) return no('too fast');
  const log = unpackLog(E.l); if (!log || (log.length && log[log.length - 1][0] >= E.t)) return no('bad log');
  // (THE PRESSES, P4F: every one must be one the rules accept, at its own tick, before the end)
  const taps = unpackPresses(E.l); if (!taps || (taps.length && taps[taps.length - 1] >= E.t)) return no('bad press');
  const run = createRun({ seed: node.sd }), ev = []; let i = 0, j = 0, W = watch;
  while (run.t < E.t && !isOver(run)) {
    while (i < log.length && log[i][0] <= run.t) steer(run, log[i++][1]);
    ev.length = 0; if (taps[j] === run.t) { j++; if (!press(run, ev)) return no('bad press'); }
    if (!W) { step(run); continue; }
    step(run, ev); try { W.step(run, ev); } catch (e) { console.warn('botblitz watch', e && e.message); W = null; }
  }
  if (j < taps.length) return no('bad press');
  if (!isOver(run)) return no('not over');
  if (run.t !== E.t) return no('another length');
  const R = resultOf(run);
  if (sealOf(E.l, R) !== E.w) return no('changed');
  const held = took > len * CLOCK.lateX + CLOCK.late ? 'late' : R.score > HOLD.score ? 'high' : E.t > HOLD.ticks ? 'long' : '';
  let seen = null; if (W) try { seen = W.done(run); } catch (e) { console.warn('botblitz watch', e && e.message); }
  return { ok: true, R, moves: log.length, held, ...(seen ? { seen } : {}) };
}

/** the row a report reads (js/games/botblitz/logic.js) */
export const serverRow = v => (v && v.ok
  ? { s: v.R.score, t: v.R.ticks, p: v.R.peak, z: v.R.zone, b: v.R.by, m: v.moves, k: v.R.boss, ...(v.held ? { hd: v.held } : {}) }
  : { s: 0, t: 0, p: 0, z: 0, b: 0, m: 0, k: 0, bad: String((v && v.why) || 'refused').slice(0, 24) });
/** THE SERVER'S OWN RESULT: a solo run as a match the report can read — nothing the host or the phone claimed is in it → { game, v } */
export function botblitzSolo({ matchId, uid, node, kept = false }) {
  let W = null; if (kept) try { W = createWatch(String((node && node.sd) || '')); } catch { W = null; }   // (P4D: while the game is hidden every run is kept — bbrun.js)
  const v = judge(node, W);
  return { game: { id: 'botblitz', matchId, phase: 'final', mode: 'solo', sv: 1, participants: { [uid]: true }, settings: {}, results: { [uid]: serverRow(v) } }, v };
}
/** solo only: a "match" of two is never counted */
export const botblitzMatch = () => ({ game: null, why: 'solo only' });

/**
 * THE TICKET: a log may reach the server when its room is long gone (no signal at the end, the page closed). The phone carries the server's own stamp with it, signed: the
 * room, the match, the player, the time, the seed, the rules — nothing in it can be changed. `secret` = the server's pepper; the label keeps it apart from every other use.
 */
export const ticketOf = (secret, { code, m, uid, go, sd, rs }) => createHmac('sha256', String(secret)).update(`botblitz-go:${code}|${m}|${uid}|${go}|${sd}|${rs}`).digest('hex').slice(0, 40);
export function ticketOk(secret, tk, what) {
  const a = Buffer.from(ticketOf(secret, what)), b = Buffer.from(String(tk || '')); return a.length === b.length && timingSafeEqual(a, b);
}
export { RULES, BOARD_RULES };
