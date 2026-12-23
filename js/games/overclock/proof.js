// OVERCLOCK — THE SOLO PROOF (OC10 — THE SERVER GRADES OVERCLOCK SOLO; the owner, Dec 18; docs/overclock.md "OC10"). PURE: the phone writes
// with it, the server judges with it (api/_lib/overclock.js) — never fb.js, never the DOM.
//
// WHY THE PROOF TREE (docs/match-kit.md "THE PROOF TREE" — JAYWALK's / HIGH RISE's / FREEFALL's / SIDEWAYS' pattern, not the judged daily's): a
// solo run is a ROOM OF ONE whose phone is its own host — everything under rooms/{CODE}/game is the player's own word. The proof tree is the
// pattern built for exactly that: a node only that player can write, every leaf SERVER-STAMPED and write-once, the tree stamped once per match
// id (`t0` + the room's `pt` counter + `pm/{m}` — a match id gets ONE tree, ever), replayed by /api/report at the end. The judged-daily pattern
// (api/daily.js — a server call per guess) was the per-tap judging the owner rejected: a trip per answer.
//
// THE TREE rooms/{CODE}/ocs/{matchId} = { t0, {uid}: { h: { m, pl }, go, c/{ci}: { a, d?, s, o, k?, at } } }
//   t0 — THE STAMP (the server's time, the tree's first write — kit/proof-io.js#stampT0, the shared one)
//   h  — THE HEAD, written WITH the GO (before the seed exists): the mode + the night's played types (the order's night memory, deal.js#playedTypes)
//   go — THE GO: the server's time — THE RUN'S SEED is made of it (ocSeedOf); a match id has ONE GO. (A script can start
//        run after run and keep the challenges it likes — docs/overclock.md "OC SOLO — BUG HUNT"; its answers are graded all the same)
//   c/{ci} — ONE LEAF A CHALLENGE, sealed when it ENDS (write-once, server-stamped `at`): a = the proof value (grade.js#gradeProof), d = the deal
//        the run used for it (THE NIGHT MEMORY's items — validated by generate() against the pools), s = its start (the host's playStartAt),
//        o = the phone's own ok, k = finished (doneAt = `at`: the leaf rides the board's DONE write — one atomic write, one stamp)
// THE HONEST LIMIT (said once — docs/overclock.md): the challenges are still built on the phone, so a scripted bot could play perfectly — the
// server stops FAKED SCORES (a forged total, a forged ok, forged picks against the wrong challenge, a forged clock, a re-rolled seed), not perfect
// play. The same level as JAYWALK / HIGH RISE / FREEFALL / SIDEWAYS.
import { hashString } from '../../core/rng.js';
import { buildOrder, computeResults, levelOf, MODES } from './logic.js';
import { generate, partsFor, SKILL_TYPES, REFLEX_TIMEOUT_MS, hlFromId } from './challenges.js';
import { gradeProof, soloFloorMs, rxMs, RX_FLOOR_MS, RX_LATE_MS, OC_SCRIPT, PICKS_MAX } from './grade.js';
import { BANK_TYPES } from './banks.js';

/** the proof node under rooms/{CODE} (api/_lib/trust-lists.js#PROOF_NODES — the same) */
export const OC_PROOF_NODE = 'ocs';
/** THE RUN'S SEED — made of the SERVER's GO (FREEFALL's / JAYWALK's seedOf pattern): never the phone's pick */
export const ocSeedOf = (code, matchId, go) => `o${hashString(`${code}:${matchId}:${go}`).toString(36)}${hashString(`oc:${go}:${matchId}:${code}`).toString(36)}`;
/** the played types of THE HEAD (the order's night memory): known skill types, each once, sorted — the string the rules + the judge read */
export const plOf = types => [...new Set((types || []).filter(t => SKILL_TYPES.includes(t)))].sort().join(' ');
export const plTypes = pl => (typeof pl === 'string' ? plOf(pl.split(' ')) : '').split(' ').filter(Boolean);
/** THE SOLO ORDER: the run's seed + the mode + THE HEAD's played types — never DUMB LUCK (logic.js#buildOrder's own draw) */
export const soloOrder = (seed, mode, pl) => buildOrder(seed, MODES[mode] || MODES.quick, plTypes(pl), { luck: false });
/** a leaf's longest proof value (PICKS_MAX — the seal's) · its deal · the head's played types (the rules' bounds) */
export const LEAF_A_MAX = PICKS_MAX, LEAF_D_MAX = 600, HEAD_PL_MAX = 200;
/** the chunk clock (the rules, THE CHUNK CLOCK): leaf ci lands no sooner than this × ci after the GO (a challenge's ready ≥ 3.2 s + its after-screen ≥ 3 s) */
export const LEAF_EVERY_MS = 5000;
/** a missing leaf is waited for this long after the match's record (a leaf still in the air when the report comes — then: no count) */
export const LEAF_GRACE_MS = 120_000;
/** the start the leaf names may be the host's clock: at most this past the SERVER's own stamp of it (game/ps/{ci} — regrade.js#PS_SLACK_MS) */
export const PS_SLACK_MS = 1500;
/** SIGNAL LOCK's wall clock (THE SERVER'S CLOCK BOUNDS EVERY TIME): the time between the challenge's start and its leaf that its claimed taps +
 *  its script do NOT explain may be the network + the screen's mount — at most this; the rest is reaction time the phone claimed away (clamped) */
export const RX_WALL_SLACK_MS = 4000;

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
/** a dealt id is in the pool (TIMELINE: the theme id + its items' ids · HIGHER OR LOWER: "stat|item|item" — challenges.js#hlFromId) */
function dealtIn(type, bank, id) {
  if (type === 'higherlower') return hlFromId(bank, id) != null;
  if (type === 'timeline') return bank.some(t => t && (t.id === id || (Array.isArray(t.items) && t.items.some(it => it && it[3] === id))));
  return bank.some(r => r && r.id === id);
}
const parse = (s, max) => { if (typeof s !== 'string' || s.length > max) return undefined; try { return JSON.parse(s); } catch { return undefined; } };

/** the phone's leaf for challenge ci (the caller adds `at: serverTimestamp()`): → { a, d?, s, o, k? } | null (a proof value too long) */
export function makeLeaf({ pv, deal, start, ok, done }) {
  const a = JSON.stringify(pv === undefined ? null : pv);
  if (a.length > LEAF_A_MAX) return null;
  const d = deal != null ? JSON.stringify(deal) : null;
  return { a, ...(d && d.length <= LEAF_D_MAX ? { d } : {}), s: Math.round(num(start)), o: Math.round(Math.max(0, Math.min(24, num(ok))) * 100) / 100, ...(done ? { k: true } : {}) };
}
/** THE HEAD: { m, pl } (written with the GO) */
export const makeHead = (mode, used) => ({ m: MODES[mode] ? mode : 'quick', pl: plOf(used) });

/** SIGNAL LOCK's taps against the wall clock: `W` = the server's ms from the challenge's start to its leaf. A hit's round takes its wait + the
 *  tap; a miss up to its wait + the timeout — what W leaves over past RX_WALL_SLACK_MS was claimed away: spread back over the hits (clamped) */
export function rxClamp(spec, taps, W) {
  const t = Array.from({ length: spec.parts }, (_, i) => rxMs(taps && taps[i]));
  const hits = t.map((v, i) => (v != null && v >= RX_FLOOR_MS && v <= REFLEX_TIMEOUT_MS + RX_LATE_MS ? i : -1)).filter(i => i >= 0);
  if (!hits.length || !(W > 0)) return t;
  const fixed = OC_SCRIPT.rxFirst + (spec.parts - 1) * OC_SCRIPT.rxNext;
  const explained = fixed + spec.delays.reduce((s, d, i) => s + d + (hits.includes(i) ? t[i] : REFLEX_TIMEOUT_MS), 0);
  const over = W - explained - RX_WALL_SLACK_MS;
  if (over <= 0) return t;
  const each = Math.ceil(over / hits.length);
  return t.map((v, i) => (hits.includes(i) ? v + each : v));
}

/**
 * THE SOLO JUDGE (PURE — the server's, api/_lib/overclock.js): the player's proof node → the run THE SERVER graded.
 * { code, matchId, uid, node: rooms/{CODE}/ocs/{matchId}/{uid}, ps: the room's game/ps (the server's own start stamps — when the room still holds
 *   this match), bank(type) → the pool ({} for a type with none; null = unreadable), answersFor(len), isValid(word), now, nightAt }
 * → { ok: true, mode, seed, order, total, results: { ci: { [uid]: { pts, ok, parts, fl? } } }, score }
 *   | { ok: false, why, wait?: true (a leaf may still be in the air — ask again) }
 * NOTHING the phone claims is a result: every challenge is rebuilt from the GO's seed + the deal it names, graded by grade.js#gradeProof, the
 * phone's own `o` can only LOWER it (min — the host-graded rule), the clock = the server's stamps (the leaf's `at`; the start no later than the
 * server's own ps stamp + PS_SLACK_MS), THE SOLO FLOOR + THE REACTION FLOOR + SIGNAL LOCK's wall clock. A forged total is never read (there is
 * none): the total = the sum the server graded.
 */
export function judgeOcSolo({ code, matchId, uid, node, ps = null, bank = () => ({}), answersFor = () => null, isValid = null, now = 0, nightAt = 0 } = {}) {
  const go = node && typeof node === 'object' ? num(node.go) : 0;
  if (!(go > 0)) return { ok: false, why: 'no go' };
  const h = node.h && typeof node.h === 'object' ? node.h : null;
  if (!h || !MODES[h.m] || (h.pl != null && (typeof h.pl !== 'string' || h.pl.length > HEAD_PL_MAX))) return { ok: false, why: 'no head' };
  const mode = h.m, total = MODES[mode], seed = ocSeedOf(String(code), String(matchId), go), order = soloOrder(seed, mode, h.pl || '');
  const leaves = node.c && typeof node.c === 'object' ? node.c : {};
  for (const k of Object.keys(leaves)) if (!/^\d+$/.test(k) || Number(k) >= total) return { ok: false, why: 'a leaf past the run' };
  const results = {}, P = { [uid]: true };
  let score = 0;
  for (let ci = 0; ci < total; ci++) {
    const L = leaves[ci];
    if (!L || typeof L !== 'object') return nightAt > 0 && now - nightAt < LEAF_GRACE_MS ? { ok: false, why: 'a leaf still in the air', wait: true } : { ok: false, why: `challenge ${ci + 1} has no leaf` };
    const at = num(L.at);
    if (!(at >= go)) return { ok: false, why: `challenge ${ci + 1}: its stamp` };
    const type = order[ci], level = levelOf(ci, total), occ = order.slice(0, ci).filter(t => t === type).length;
    const deal = L.d != null ? parse(L.d, LEAF_D_MAX) : null;
    if (deal === undefined) return { ok: false, why: `challenge ${ci + 1}: its deal` };
    const deps = {};
    if (BANK_TYPES.includes(type)) {
      const b = bank(type);
      if (!Array.isArray(b)) return { ok: false, why: `challenge ${ci + 1}: the pool` };
      // (THE FRESH-EYES REVIEW, M4: a phone on an older build may have dealt an item this deployment's pool no longer has — the generator would
      //  fall back to another item and grade honest picks against it: refused (never a misgrade); regrade.js's "blind" case, the solo way)
      const ids = Array.isArray(deal) ? deal.filter(x => typeof x === 'string') : [];
      if (ids.some(id => !dealtIn(type, b, id))) return { ok: false, why: `challenge ${ci + 1}: an item this server's pool doesn't have` };
      // (OC SOLO — BUG HUNT, Dec 22: a deal never holds one item twice — deal.js picks distinct ones, a used-up night too; the same pair / word /
      //  puzzle named again and again made a challenge ONE known answer)
      if (new Set(ids).size !== ids.length) return { ok: false, why: `challenge ${ci + 1}: the same item twice` };
      deps[type] = b;
    }
    if (type === 'unscramble') deps.answersFor = answersFor;
    let spec = null;
    try { spec = generate(type, { seed, ci, level, occ, deal: Array.isArray(deal) ? deal : null }, deps); } catch { spec = null; }
    if (!spec) return { ok: false, why: `challenge ${ci + 1}: not rebuilt` };
    const a = parse(L.a, LEAF_A_MAX);
    if (a === undefined) return { ok: false, why: `challenge ${ci + 1}: its picks` };
    // THE CLOCK: the end = the leaf's own server stamp; the start = what the leaf names (the host's playStartAt — the phone's own results read
    // it) but never past the server's own stamp of it + PS_SLACK_MS, never before the GO, never after the end
    const psCi = ps && num(ps[ci]) > 0 ? num(ps[ci]) : 0;
    let start = Math.max(go, num(L.s));
    if (psCi) start = Math.min(start, psCi + PS_SLACK_MS);
    start = Math.min(start, at);
    const parts = partsFor(type, level);
    // (SIGNAL LOCK's wall clock: only a leaf that rode the FINISH — its stamp is the last tap's; a challenge the clock closed (a phone asleep
    //  mid-challenge) has a late stamp: its taps get THE REACTION FLOOR + their windows only)
    const done = L.k === true;
    const graded = gradeProof(type, spec, type === 'reflex' && done ? rxClamp(spec, a, at - start) : a, { isValid });
    if (graded == null) return { ok: false, why: `challenge ${ci + 1}: not graded` };
    const own = L.o == null ? graded : Math.max(0, num(L.o));
    const g = { id: 'overclock', order, total, ci, participants: P, playStartAt: start };
    // the phone's own `o` can only LOWER the server's grade (min — the host-graded rule); THE SOLO FLOOR (script + human) as THE HUMAN FLOOR's rule
    const R = computeResults(g, { [uid]: { ok: Math.min(own, graded), done, ...(done ? { doneAt: at } : {}) } }, { [uid]: graded }, { floorMs: soloFloorMs(type, spec, parts) })[uid];
    results[ci] = { [uid]: R };
    score += num(R.pts);
  }
  return { ok: true, mode, seed, order, total, results, score };
}
