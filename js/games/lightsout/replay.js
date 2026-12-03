// LIGHTS OUT — THE REPLAY (P1 — docs/lightsout.md "THE REPLAY"). PURE: a match's tree as the database holds it (lo/{match}) → the run, by
// feeding its input log through THE SAME lockstep + engine the phones ran. THE SERVER counts only this (api/_lib/lightsout.js); the lab
// runs it on the phone too ("REPLAY = LIVE"). Nothing a phone CLAIMS is read to score: `e` (a phone's own end) and `h` (its hashes) are
// only COMPARED with the replay's — they are the proof the phones and the replay agree.
import { createLockstep, runAll, slotTick, labOfMeta, CHUNK_RE } from './lockstep.js';
import { causeName, awardsOf, cardsOf } from './engine.js';
import { HASH_EVERY, NET, CEILING_TICKS } from './tuning.js';

/** the seats of a tree, in seat order: { uid: '0' … '3' } → [uid, …] (a hole or a doubled seat = no roster) */
export function rosterOf(seat) {
  const out = [];
  if (!seat || typeof seat !== 'object') return out;
  for (const uid of Object.keys(seat)) {
    const i = typeof seat[uid] === 'string' && /^[0-3]$/.test(seat[uid]) ? Number(seat[uid]) : -1;
    if (i < 0 || out[i] !== undefined) return [];
    out[i] = uid;
  }
  for (let i = 0; i < out.length; i++) if (out[i] === undefined) return [];
  return out.slice(0, NET.maxSeats);
}
/** a database list ({ key: value } — or the ARRAY Firebase makes of whole-number keys) → each (key, value) that is there */
function each(node, fn) {
  if (!node || typeof node !== 'object') return;
  for (const k in node) { const v = node[k]; if (v !== null && v !== undefined) fn(k, v); }
}
/** the match's log → a lockstep that has taken every chunk + idle marker (not yet run) */
export function loadLog(tree, ceiling = CEILING_TICKS) {
  const roster = rosterOf(tree && tree.seat), meta = tree && tree.meta;
  if (!roster.length) return { ok: false, why: 'seats' };
  if (!meta || !Number.isInteger(meta.seed) || meta.seed < 0 || meta.seed > 0xffffffff) return { ok: false, why: 'seed' };
  if (typeof tree.t0 !== 'number') return { ok: false, why: 'no start' };
  const L = createLockstep({ seats: roster.length, seed: meta.seed, ceiling, lab: labOfMeta(meta) });
  let chunks = 0, bad = 0;
  for (let s = 0; s < roster.length; s++) {
    each(tree.in && tree.in[s], (k, v) => { if (slotTick(k, ceiling) >= 0 && typeof v === 'string' && CHUNK_RE.test(v) && L.addChunk(s, k, v)) chunks++; else bad++; });
    each(tree.idle && tree.idle[s], k => { L.addIdle(s, k); });
  }
  return { ok: true, L, roster, chunks, bad, lab: labOfMeta(meta) };
}

/**
 * replayTree(tree) → { ok: true, seats, tick, wave, over, cause, kills, hash, idle: [the tick each seat went idle, −1 = never], wakes, chunks,
 *                      ends: { seat: { t, h, w, same } }, same, hashes: { n, bad, first } } | { ok: false, why }
 *   tick / wave / hash = THE SERVER'S OWN (the run as its log plays; `over` false = the log stops before the run does — scored as it stands)
 *   ends = each phone's own end as it wrote it, `same` = it is exactly the replay's (tick + hash + wave) · same = every end there agrees (and
 *   there is at least one) · hashes = the phones' hash logs against the replay's (bad = how many differ, first = the earliest such tick)
 *   P4: won / wonAt (LIGHTS ON) · awards · troopers[] (gun, kills, revives, hurt, state, cards) · lab · byteAt (the log's bytes: the hold's + the copycat's)
 */
export function replayTree(tree, ceiling = CEILING_TICKS) {
  const got = loadLog(tree, ceiling);
  if (!got.ok) return got;
  const { L, roster, chunks, lab } = got, S = runAll(L).S, hash = L.hash();
  const ends = {};
  let same = true, any = false;
  for (let s = 0; s < roster.length; s++) {
    const e = tree.e && tree.e[s];
    if (!e || typeof e !== 'object') continue;
    const ok = S.over === 1 && e.t === S.tick && e.h === hash && e.w === S.wave;
    ends[s] = { t: Number(e.t) || 0, h: Number(e.h) || 0, w: Number(e.w) || 0, same: ok };
    any = true; if (!ok) same = false;
  }
  let n = 0, bad = 0, first = -1;
  for (let s = 0; s < roster.length; s++) each(tree.h && tree.h[s], (k, v) => {
    const i = /^(0|[1-9][0-9]{0,4})$/.test(String(k)) ? Number(k) : -1;
    if (i < 0 || i * HASH_EVERY > S.tick) return;
    n++;
    if (v !== L.hashes[i]) { bad++; if (first < 0 || i * HASH_EVERY < first) first = i * HASH_EVERY; }
  });
  return {
    ok: true, seats: roster.length, tick: S.tick, wave: S.wave, over: S.over === 1, cause: causeName(S.cause), kills: S.kills, hash,
    idle: Array.from(L.idleFrom), wakes: L.wakes, chunks, ends, same: any && same, hashes: { n, bad, first },
    // (P4 — THE RUN as the rules scored it: LIGHTS ON, the podium's awards, each seat's own numbers; `lab` = THE LAB's switches were on: never a board run)
    won: S.won > 0, wonAt: S.won > 0 ? S.won - 1 : 0, lab, awards: awardsOf(S),
    troopers: roster.map((_, i) => ({ gun: S.tgun[i], kills: S.tkl[i], revives: S.trvs[i], hurt: S.tdt[i], state: S.tst[i], cards: cardsOf(S, i) })),
    byteAt: L.byteAt,
  };
}
