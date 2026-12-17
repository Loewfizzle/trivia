// FREEFALL DAILY A — THE HELD TRY = LEGS (docs/freefall.md "THE DAILY"; the owner's decisions: docs/games/plan.md "THE FREEFALL DAILY"). PURE —
// the phone (daily-run.js), the server (api/_lib/freefall-daily.js + freefall-tries.js) and the unit tests run THIS file. THREE TRIES a day;
// each try is cut into LEGS — leg 0 from START, one more for every HOLD (the page hidden / the phone locked: 3 a try, + THE ROOM WINS' free
// ones). HIGH RISE's HELD RUN = LEGS method (js/games/highrise/held.js), on FREEFALL's own clock + log:
//   A TRY's LEGS (server-only — the record, dly/freefall/{day}/p/{pid}/t/{try}/l/{i}) = { u (the uid that opened it), go (the SERVER's time of
//     the leg's local tick 0), z (its last moment), t (the PLAY tick its local tick 0 is: leg 0 = 0; leg i ≥ 1 = the hold's tick), r? (a free
//     hold — THE ROOM WINS) }
//   THE PROOF NODE (dly/freefall/{day}/w/{uid}/{try}/{i} — the phone appends, database.rules.json): { go, z, p (server-written), c/{k} = { s:
//     the leg's piece of THE PACKED LOG (replay.js#packLog's grammar) in LOCAL ticks — its first gap counted from local −1, its angles from the
//     tower's angle where the leg began (packLeg below) —, at: the SERVER's timestamp }, e? (the phone's own end), x? (the SERVER closed it —
//     a hold's START or the try's end: no chunk lands after) }
// THE HOLD = EXACT RESUME (engine.js#hold): the phone LOGS the hold `!` as its leg's LAST event, the moment the page hides. It COUNTS only when
// that chunk — with every move before it — reached the server within 2 s of the hold (proof.js#clockProblem's PAUSE GAP: the owner's "a hold
// counts only if the moves before it reached the server within 2 s"); then the next START opens leg i + 1 AT the hold's tick (the 3 · 2 · 1
// and the time away are not run time). A hold that did NOT count = the try ENDS there (scored as it stands — the tower then stands still and
// the rules end it, as every CUT in FREEFALL). Each leg passes THE SPEED CHECK on its own clock.
import { createRun, stepTo, turn, hold, isOver, resultOf, angDiff } from './engine.js';
import { judgeRun, isHold, packMove } from './replay.js';
import { logFromChunks, chunkTimes, clockProblem, START_LEAD_MS, CHUNKS_PER_SEC, writeBound, capped } from './proof.js';
import { overChunkCeiling } from '../../core/proof.js';
import { MODES, TICK_HZ, TURN, BOTTOM_FLOOR, HARBOR_FLOOR, RULES_DEFAULT, RULES_LEGACY, ruleSet } from './tuning.js';

export const MODE = 'daily';
const M = MODES[MODE];
/** the player's holds a TRY (the owner: 3) · THE ROOM WINS' free ones · the legs a try can have · the tries a day */
export const HOLDS = M.holds, ROOM_HOLDS = M.roomHolds, LEGS_MAX = 1 + HOLDS + ROOM_HOLDS, TRIES = 3;
/** a leg's GO = the START's server time + this: the 3 · 2 · 1 (not run time — a resumed leg goes on AT its hold's tick) */
export const LEAD_MS = 3000;
/** a leg's chunks' window past the most play it can hold (THE DROPPED SIGNAL's burst lands after a silence of ≤ 75 s — proof.js#CLOCK.drop) */
export const GRACE_MS = 90_000;
/** `today` closes an open try only once it can't be in play: nothing has landed on its open leg for this long (a phone that is playing sends
 *  its moves every 250 ms; the darkness ends a still tower in seconds) */
export const QUIET_MS = 20_000;
/** the proof nodes are pruned past this many days (the tries' results stay in the record) */
export const PROOF_DAYS = 7;
const MS = 1000 / TICK_HZ;
/** ENDLESS (Dec 1): a TRY's rule set — the server writes it on the try at its START (`rs`: RULES_DEFAULT, 'deep' — endless, THE CEILING its only
 *  bound); a try that names none was opened before ENDLESS = classic (THE BOTTOM at 200, the 3:00 cap). Never the phone's word. */
export const tryRules = tr => (tr && typeof tr.rs === 'string' && ruleSet(tr.rs) ? tr.rs : RULES_LEGACY);
/**
 * MAGMA A — THE DAILY CUTOVER (the dailies chat, Dec 16): THE FREEFALL DAILY plays 'deep' until MAGMA_DAILY_AT — MON DEC 21 2026, 4 am
 * New York (the week line: js/core/streak.js#dayStartAt('2026-12-21')) — and RULES_DEFAULT from it (MAGMA B: 'magma2' — the 3-bounce crumble;
 * 'magma' is never a daily's set). A try's set follows the START of
 * its DAY (the server's `day`, never the phone's word, never the moment it was opened): a week's RACE + weekly boards never mix the two. The
 * dailies' rescore pass keys on this ONE moment.
 */
export const MAGMA_DAILY_AT = Date.UTC(2026, 11, 21, 9, 0);
/** the rule set a NEW try of the day that starts at `dayAt` (ms — the day's 4 am line) is opened on */
export const newTryRules = dayAt => (Number(dayAt) >= MAGMA_DAILY_AT ? RULES_DEFAULT : 'deep');
const capOf = rs => (ruleSet(rs) || ruleSet(RULES_LEGACY)).modes[MODE].capTicks;
/** a leg's last moment: its GO + the play left to the cap (ENDLESS: THE CEILING) + the grace */
export const legEnd = (go, t, rs = RULES_LEGACY) => go + Math.ceil(Math.max(0, capOf(rs) - t) * MS) + GRACE_MS;

/** THE RANKING (the owner): the most floors, then the EARLIER tick they were reached — ONE number, `better: 'high'` (JAYWALK's layout) */
export const FF_SPAN = 100000;
export const ffScore = (floor, tick) => Math.max(0, Math.floor(floor)) * FF_SPAN + (FF_SPAN - 1 - Math.max(0, Math.min(FF_SPAN - 1, Math.floor(tick))));
export const ffFloors = score => Math.floor(Math.max(0, Number(score) || 0) / FF_SPAN);
export const ffTick = score => FF_SPAN - 1 - (Math.max(0, Math.floor(Number(score) || 0)) % FF_SPAN);

const isNum = v => typeof v === 'number' && Number.isFinite(v);
/** a try's legs in order → [{ i, u, go, z, t, r? }] (a malformed one ends the list) */
export function legsOf(tr) {
  const L = (tr && tr.l) || {}, out = [];
  for (let i = 0; i < LEGS_MAX; i++) {
    const x = L[i];
    if (!x || typeof x !== 'object' || !isNum(x.go) || !isNum(x.z) || !Number.isSafeInteger(x.t) || x.t < 0) break;
    out.push({ i, u: String(x.u || ''), go: x.go, z: x.z, t: x.t, ...(x.r ? { r: 1 } : {}) });
  }
  return out;
}
/** the holds a try used: the player's · the room's */
export const holdsOf = tr => { let h = 0, r = 0; for (const x of legsOf(tr).slice(1)) { if (x.r) r++; else h++; } return { h, r }; };
/** the player's holds left in a try */
export const holdsLeft = tr => Math.max(0, HOLDS - holdsOf(tr).h);
/** can the NEXT start open a leg of this try? (a free one owed by THE ROOM WINS, else one of the 3) → 'room' | 'hold' | null */
export function nextHoldKind(tr) {
  const { h, r } = holdsOf(tr), n = legsOf(tr).length;
  if (!n || n >= LEGS_MAX) return null;
  if (tr && tr.room && r < ROOM_HOLDS) return 'room';
  return h < HOLDS ? 'hold' : null;
}
/** is the open leg possibly in play at `now`? (no `e` on its node, a chunk / its GO within QUIET_MS) */
export function legLive(L, node, now) {
  if (!L || (node && isNum(node.e))) return false;
  if (now >= L.z) return false;
  let last = L.go;
  for (const c of Object.values((node && node.c) || {})) if (c && isNum(c.at) && c.at > last) last = c.at;
  return now - last < QUIET_MS;
}
/** a leg node's chunks up to its window (the rules refuse a chunk past z — the server never reads one either) */
function keptChunks(c, z) {
  if (!c || typeof c !== 'object' || !isNum(z)) return c;
  const kept = {};
  for (const k of Object.keys(c).map(Number).sort((a, b) => a - b)) { const v = c[k]; if (v && isNum(v.at) && v.at > z) break; kept[k] = v; }
  return kept;
}

/**
 * THE TRY's LOG from its legs + their proof nodes (nodes[i] = leg i's node) → { events (PLAY ticks, true angles — the trailing hold of a
 * leg that has a next one carries its `r`), legs: [{ i, t, n }], held? { t, a } (the LAST leg ends in a hold that COUNTED: the try can go on
 * there), cut? { leg, why, tick } (the log ends early: a leg fell behind / a hold that did not count / events past a hold / a leg its hold
 * does not back — every later leg dropped), why? (REFUSED: a hole, a bad chunk, a clock running backwards / ahead — no run at all) }.
 * Each leg's GO + tick are the RECORD's (server-written) — never the node's.
 */
export function logOf(tr, nodes) {
  const legs = legsOf(tr), events = [], out = [];
  const no = why => ({ events: [], legs: [], why });
  // (THE CAP — a NEW try only (its legs' GO at / after CAP_AT): every leg's chunks, the try counted WHOLE — before anything is read)
  for (let n = 0, nc = 0; n < legs.length; n++) {
    const L = legs[n], node = nodes && nodes[L.i], c = node && node.c;
    if (!c || !capped(L.go) || (node.go != null && Number(node.go) !== Number(L.go))) continue;   // (another profile's node: 'other leg', below)
    const over = writeBound(c, nc);
    if (over) return no(over);
    nc += Object.keys(c).length;
  }
  let A = 0;
  for (let n = 0; n < legs.length; n++) {
    const L = legs[n], node = nodes && nodes[L.i], next = legs[n + 1];
    // (another profile's node at this path (the same phone's uid, a restore key) — never read as this try's moves)
    if (node && node.go != null && Number(node.go) !== Number(L.go)) return no('other leg');
    if (node && overChunkCeiling({ go: L.go, c: node.c }, CHUNKS_PER_SEC)) return no('too many chunks');
    const c = keptChunks(node && node.c, L.z), P = logFromChunks(c), times = chunkTimes(c, P);
    if (!P || !times) return no('chunks');
    // (AN EMPTY LEG — nothing landed on it: hidden / left in its 3 · 2 · 1, a START whose answer was lost — the run stands at its start: a
    //  later leg at the SAME tick goes on from there; the last one = held there (the next START spends a hold — HIGH RISE's "a hide in the count"))
    if (!P.log.length) {
      out.push({ i: L.i, t: L.t, n: 0 });
      if (next) { if (next.t !== L.t) return { events, legs: out, cut: { leg: L.i, why: 'leg', tick: next.t } }; continue; }
      return { events, legs: out, held: { t: L.t, a: A } };
    }
    let local = P.log, cut = null;
    const ht = [];
    for (const e of local) if (isHold(e)) ht.push(e.t);
    const p = clockProblem(L.go - START_LEAD_MS, times, ht, [], 0);
    if (p && p.why !== 'behind' && p.why !== 'pause' && p.why !== 'hold') return no(p.why === 'ahead' ? 'ahead of the clock' : p.why === 'clock' ? 'the chunks\' clock' : p.why);
    if (p && p.why === 'hold') { let m = 0; while (m < local.length && !isHold(local[m])) m++; local = local.slice(0, m + 1); cut = { leg: L.i, why: 'hold', tick: L.t + p.tick }; }
    else if (p) { local = local.slice(0, p.events); cut = { leg: L.i, why: p.why, tick: L.t + p.tick }; }
    const last = local.length ? local[local.length - 1] : null, endsHeld = !!last && isHold(last);
    // (the leg's angles count from where it began — `base`, the tower's TRUE angle there; the next leg's base = its last move's)
    const base = A;
    for (const e of local) {
      if (isHold(e)) { const t = e.t + L.t; events.push(e === last && next && next.r && next.t === t ? { k: 'hold', t, r: 1 } : { k: 'hold', t }); continue; }
      A = (e.a + base) % TURN;
      events.push({ t: e.t + L.t, a: A });
    }
    out.push({ i: L.i, t: L.t, n: local.length });
    if (cut) return { events, legs: out, cut };
    if (next) {
      // (a later leg is backed ONLY by this leg's trailing hold at its own tick — else the log ends here)
      if (!endsHeld || last.t + L.t !== next.t) return { events, legs: out, cut: { leg: L.i, why: 'leg', tick: next.t } };
    } else if (endsHeld) return { events, legs: out, held: { t: last.t + L.t, a: A } };
  }
  return { events, legs: out };
}
/** the log THE JUDGE replays: a TRAILING hold (no leg after it — the try ended while held) dropped — a hold never changes the run (EXACT
 *  RESUME: a log with its holds taken out replays to the SAME run), and a room hold the server never opened is not one of the 3 */
export const judgedLog = events => (events.length && isHold(events[events.length - 1]) ? events.slice(0, -1) : events);

/** the run AS IT STANDS right after its last event (no step past it — what a hold goes on from; the phone's adopt) */
export function standAfter(seed, events, rs = RULES_LEGACY) {
  const run = createRun({ seed: String(seed), mode: MODE, rules: rs });
  for (const x of events) {
    if (isOver(run)) break;
    if (isHold(x)) { if (!hold(run, x.t, null, x.r === 1)) break; continue; }
    const d = angDiff(x.a, run.a);
    if (!d || turn(run, x.t, d) !== d) break;
  }
  return run;
}
/** the floor a try stands on after its events (a held try's ticket: "FLOOR 47 · 2 HOLDS LEFT") */
export const floorsAfter = (seed, events, rs = RULES_LEGACY) => resultOf(standAfter(seed, events, rs)).floor;
/** may the try go on at the hold `held` (its tick)? null = yes, else why not ('over' — the run ended before it · 'cap') */
export function resumeProblem(seed, events, held, rs = RULES_LEGACY) {
  if (!held) return 'gone';
  if (held.t >= capOf(rs)) return 'cap';
  const run = standAfter(seed, events, rs);
  if (isOver(run) || run.t > held.t) return 'over';
  return null;
}

/** the feats a judged try earned (the board's words — docs/freefall.md "THE JUDGE ON THE SERVER") */
const featsOf = v => [v.floor >= HARBOR_FLOOR ? 'harbor' : '', v.feats && v.feats.terminal ? 'terminal' : '', v.floor >= BOTTOM_FLOOR ? 'bottom' : ''].filter(Boolean).join(' ');
/**
 * THE JUDGE OF A TRY (the server's score — never the phone's word): the log (logOf) replayed by FREEFALL's own judge (replay.js#judgeRun) on the
 * day's seed, mode 'daily' (THE BOTTOM at 200, the 3:00 cap). A refused log = no run (`bad`) — 0 floors.
 * → { f, k, s, w, h, rh, b, br, sh, bl, ft, made?, cut?, bad? }
 */
export function judgeTry({ seed, tr, nodes }) {
  const L = logOf(tr, nodes);
  const bad = why => ({ f: 0, k: 0, s: 0, w: '',   // (a REFUSED try scores 0 — never above an honest 0-floor try)
    h: 0, rh: 0, b: 0, br: 0, sh: 0, bl: 0, ft: '', bad: String(why || 'refused').slice(0, 24) });
  if (L.why) return bad(L.why);
  const v = judgeRun({ seed: String(seed), mode: MODE, log: judgedLog(L.events), rules: tryRules(tr) });   // (ENDLESS: the try's own rule set)
  if (!v.ok) return bad(v.why);
  return { f: v.floor, k: v.tick, s: ffScore(v.floor, v.tick), w: v.cause || '', h: v.holds || 0, rh: v.rh || 0, b: v.bounces, br: v.bestRun, ...(v.ods ? { od: v.ods } : {}), ...(v.slamBounces ? { sb: v.slamBounces } : {}), sh: v.shatters, bl: v.blazes, ft: featsOf(v), ...(v.made ? { made: 1 } : {}), ...(L.cut ? { cut: 1 } : {}) };
}

/**
 * THE PHONE's WRITER: the run's log events [base + a, base + b) — the leg's own (base = the events before the leg) — as ONE chunk's text in the
 * leg's LOCAL ticks (tick T0 = local 0: the leg's first event counts its gap from local −1) and its angles from where the leg began (the
 * tower's angle at the hold — the run's own last move before it). The chunks of a leg, joined, are logFromChunks' canonical text.
 */
export function packLeg(run, base, T0, a, b) {
  const n = run.lt.length, H = run.ht.length;
  let s = '', pt = -1, pa = 0, i = 0, k = 0, idx = 0;
  while (idx < base + b && (i < n || k < H)) {
    const hd = k < H && (i >= n || run.ht[k] < run.lt[i]), t = hd ? run.ht[k] : run.lt[i];
    if (idx === base) pt = T0 - 1;
    if (idx >= base + a) s += hd ? `!${(t - pt).toString(36)}` : packMove(pt, pa, t, run.la[i]);
    pt = t;
    if (hd) k++; else { pa = run.la[i]; i++; }
    idx++;
  }
  return s;
}
/** the run's log events before tick T (the events a leg starting at T counts from) — moves at or before T + every hold up to T */
export function eventsBefore(run, T) {
  let n = 0;
  for (let i = 0; i < run.lt.length; i++) if (run.lt[i] <= T) n++;
  for (let k = 0; k < run.ht.length; k++) if (run.ht[k] <= T) n++;
  return n;
}
/** what the phone's run plays the same way the judge does: stepTo up to a tick (a re-export for the phone — one import) */
export { stepTo };
