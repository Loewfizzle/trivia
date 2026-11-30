// OVERCLOCK PASS 9 (OC9 — docs/overclock.md "OC9"): THE FIRST-TIME RULES CARD — the rules (whole-match sims): a newcomer in the room → that
// challenge's card waits for everyone's GOT IT (never before 3 s, at most 15 s in all); all regulars → today's 7 s; a dropped player never
// blocks; stored, so a new host goes on. EVERY other timing unchanged (pinned again here). + a demo for every challenge, the device's memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../js/games/overclock/logic.js';
import { createGame, nextStep } from '../js/games/overclock/director.js';
import { TYPES } from '../js/games/overclock/challenges.js';
import { DL_MS, DL_LOCK_MS, DL_RACE_MS, DL_FINISH_MS, LUCK } from '../js/games/overclock/luck.js';
import * as SEEN from '../js/games/overclock/seen.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
function apply(obj, patch) {
  for (const [k, v] of Object.entries(patch || {})) {
    if (k === '$room') continue;
    const parts = k.split('/');
    let o = obj;
    for (const p of parts.slice(0, -1)) o = o[p] ??= {};
    o[parts.at(-1)] = structuredClone(v);
  }
}
const ORDER = ['trivia', 'stroop', 'rewire', 'memory', 'closest', 'oddone'];
const mk = (uids = ['a', 'b', 'c'], order = ORDER) => createGame({ matchId: 'm', settings: { mode: order.length === 6 ? 'quick' : order.length === 12 ? 'standard' : 'marathon' }, participants: Object.fromEntries(uids.map(u => [u, true])), now: 0, seed: 's', order });
const on = uids => Object.fromEntries(uids.map(u => [u, true]));
const fresh = o => Object.fromEntries(Object.entries(o).map(([u, t]) => [u, { u: t.join(' '), at: 1 }]));
/** run the ready phase from its start, 250 ms a tick (the host's own), until 'play' → { playAt, patches }. taps(t) = the GOT ITs at t; online(t) */
function ready(game, { fresh: F = {}, taps = () => ({}), online }) {
  const t0 = game.phaseStartAt, out = [];
  for (let t = t0; t < t0 + 40_000; t += 250) {
    const p = nextStep(game, { now: t, boards: {}, online: online(t - t0), fresh: F, got: taps(t - t0) });
    if (!p) continue;
    out.push([t - t0, p]);
    apply(game, p);
    if (p.phase === 'play') return { ms: t - t0, out };
  }
  throw new Error('the card never ended');
}

test('ALL REGULARS: nobody new → today\'s card, 7.0 s to the tick, nothing stored (no list in the room = rules older than OC9 = the same)', () => {
  for (const F of [{}, fresh({ a: ['memory'], b: ['closest'] }), { a: { u: '' } }, { a: null }]) {
    const g = mk();
    const r = ready(g, { fresh: F, online: () => on(['a', 'b', 'c']) });
    assert.equal(r.ms, L.BRIEF_MS);
    assert.equal(r.out.length, 1, 'the one step: play');
    assert.equal(g.fw, undefined); assert.equal(g.fg, undefined);
  }
});

test('A NEWCOMER: the card waits for EVERY connected player\'s GOT IT, then 3-2-1; nobody taps → 15 s in all; a tap before 3 s waits for 3 s', () => {
  const all = { a: 1, b: 1, c: 1 }, F = fresh({ c: ['trivia', 'rewire'] }), O = () => on(['a', 'b', 'c']);
  let g = mk();
  let r = ready(g, { fresh: F, online: O });
  assert.equal(r.ms, L.FIRST_MAX_MS, 'the cap'); assert.equal(L.FIRST_MAX_MS, 15_000); assert.equal(g.fw, 0); assert.equal(g.fg, undefined);
  g = mk();
  r = ready(g, { fresh: F, online: O, taps: t => (t >= 9000 ? all : t >= 1000 ? { a: 1, b: 1 } : {}) });
  assert.equal(r.ms, 9000 + L.FIRST_COUNT_MS, 'the last tap at 9 s → the 3-2-1'); assert.equal(g.fg, 0);
  g = mk();
  r = ready(g, { fresh: F, online: O, taps: t => (t >= 500 ? all : {}) });
  assert.equal(r.ms, L.SKIP_MIN_MS + L.FIRST_COUNT_MS, 'everyone at once: never before 3 s on screen');
  g = mk();
  r = ready(g, { fresh: F, online: O, taps: t => (t >= 13_000 ? all : {}) });
  assert.equal(r.ms, L.FIRST_MAX_MS, 'the taps land inside the 3-2-1: it runs on, never restarted');
  g = mk();
  r = ready(g, { fresh: F, online: O, taps: t => (t >= 1000 ? { c: 1 } : {}) });
  assert.equal(r.ms, L.FIRST_MAX_MS, 'the newcomer alone is not enough: everyone connected');
});

test('A DROPPED PLAYER never blocks: the newcomer gone before the card = 7 s; a player who drops mid-wait stops counting; nobody connected = the cap', () => {
  const F = fresh({ c: ['trivia'] });
  let g = mk();
  assert.equal(ready(g, { fresh: F, online: () => on(['a', 'b']) }).ms, L.BRIEF_MS, 'the newcomer is not here');
  g = mk();
  assert.equal(ready(g, { fresh: F, online: t => on(t < 6000 ? ['a', 'b', 'c'] : ['a', 'c']), taps: t => (t >= 4000 ? { a: 1, c: 1 } : {}) }).ms, 6000 + L.FIRST_COUNT_MS, 'b drops at 6 s: the rest had tapped');
  g = mk();
  assert.equal(ready(g, { fresh: F, online: t => on(t < 5000 ? ['a', 'b', 'c'] : ['a', 'b']), taps: t => (t >= 4000 ? { a: 1, b: 1 } : {}) }).ms, 5000 + L.FIRST_COUNT_MS, 'the newcomer drops: the regulars\' taps');
  g = mk();
  assert.equal(ready(g, { fresh: F, online: t => on(t < 1000 ? ['a', 'b', 'c'] : []) }).ms, L.FIRST_MAX_MS);
  g = mk(['a']);
  assert.equal(ready(g, { fresh: fresh({ a: ['trivia'] }), online: () => on(['a']), taps: t => (t >= 4500 ? { a: 1 } : {}) }).ms, 4500 + L.FIRST_COUNT_MS, 'SOLO: your own tap');
});

test('THE 3-2-1 IS NEVER TAKEN BACK: a list that lands after it began = today\'s card; one that lands before it = the wait', () => {
  let g = mk();
  const late = { a: 1 };
  const t = ms => nextStep(g, { now: ms, boards: {}, online: on(['a', 'b', 'c']), fresh: fresh({ a: ['trivia'] }), got: {} });
  assert.equal(t(L.BRIEF_MS - L.FIRST_COUNT_MS), null, 'at 3.0 s left: the 3 is up');
  assert.equal(t(L.BRIEF_MS).phase, 'play');
  assert.deepEqual(t(L.BRIEF_MS - L.FIRST_COUNT_MS - 1), { fw: 0, phaseEndsAt: L.FIRST_MAX_MS });
  void late;
  // a card that isn't one (the type was shown this match already) never waits
  g = mk(); g.brief = false; g.phaseEndsAt = L.READY_MS;
  assert.equal(ready(g, { fresh: fresh({ a: ['trivia'] }), online: () => on(['a', 'b', 'c']) }).ms, 3250, 'READY_MS on the 250-ms tick');
});

test('A NEW HOST: fw / fg are in the game — the next host goes on from the stored card, the same end whoever steps it (pure + deterministic)', () => {
  const F = fresh({ b: ['trivia'] }), O = on(['a', 'b', 'c']);
  const g = mk();
  apply(g, nextStep(g, { now: 250, boards: {}, online: O, fresh: F, got: {} }));
  assert.equal(g.phaseEndsAt, 15_000);
  const copy = structuredClone(g);
  const ctx = { now: 8000, boards: {}, online: O, fresh: {}, got: { a: 1, b: 1, c: 1 } };   // (the new host's mirror lost the list: the card still waits on taps)
  assert.deepEqual(nextStep(g, ctx), { fg: 0, phaseEndsAt: 11_000 });
  assert.deepEqual(nextStep(copy, structuredClone(ctx)), { fg: 0, phaseEndsAt: 11_000 });
  apply(g, nextStep(g, ctx));
  assert.equal(nextStep(g, { ...ctx, now: 9000 }), null, 'said once');
  assert.equal(nextStep(g, { ...ctx, now: 11_000 }).phase, 'play');
});

/** a whole match: everyone plays at once (done at 4 s), the standings run out; every phase's length, by kind */
function whole({ uids, order, F, taps, online = () => on(uids) }) {
  const g = mk(uids, order);
  const seen = { brief: [], ready: [], play: [], standings: [] };
  let t = 0, guard = 0;
  while (g.phase !== 'final' && guard++ < 400_000) {
    t += 250;
    const ci = g.ci, type = g.order[ci], ph = g.phase, st = g.phaseStartAt;
    const since = t - st;
    const boards = ph === 'play' && since >= 4000 ? Object.fromEntries(uids.map(u => [u, { p: 1, ok: 1, n: 1, done: true, doneAt: st + 4000 }])) : {};
    const p = nextStep(g, { now: t, boards, online: online(t), fresh: F, got: ph === 'ready' ? taps(ci, since) : {}, next: {} });
    if (!p) continue;
    apply(g, p);
    if (p.phase && p.phase !== ph) (ph === 'ready' ? (g.fw === ci ? seen.brief : g.seen && (seen.ready)) : seen[ph]).push([type, since]);
  }
  assert.equal(g.phase, 'final');
  return { g, seen };
}
test('WHOLE MATCHES: quick / standard / marathon, 1–8 players — a newcomer\'s unseen types wait (once each), every other card 7.0 s / 3.2 s, every play + standings length as ever', () => {
  for (const [total, uids] of [[6, ['a']], [6, ['a', 'b', 'c']], [12, ['a', 'b', 'c', 'd', 'e']], [24, 'abcdefgh'.split('')]]) {
    const order = L.buildOrder(`s${total}`, total, [], { luck: uids.length > 1 });
    const news = [...new Set(order)].filter((_, i) => i % 2 === 0);
    const F = fresh({ [uids[uids.length - 1]]: news });
    const { g, seen } = whole({ uids, order, F, taps: (ci, ms) => (ms >= 8000 ? Object.fromEntries(uids.map(u => [u, 1])) : {}) });
    assert.deepEqual(seen.brief.map(x => x[0]).sort(), [...news].sort(), `${total} / ${uids.length}: each unseen type's card waits once`);
    for (const [type, ms] of seen.brief) assert.equal(ms, 11_000, `${type}: the tap at 8 s + the 3-2-1`);
    const had = new Set();
    for (const type of order) { if (news.includes(type) && !had.has(type)) { had.add(type); continue; } had.add(type); }
    for (const [type, ms] of seen.ready) assert.ok(ms === L.BRIEF_MS || ms === 3250, `${type}: ${ms}`);
    for (const [type, ms] of seen.play) assert.equal(ms, type === LUCK ? Math.ceil((DL_LOCK_MS + DL_RACE_MS + DL_FINISH_MS) / 250) * 250 : 4000, `${type}: play ${ms}`);
    for (const [type, ms] of seen.standings) assert.equal(ms, L.standingsMs(type), `${type}: standings`);
    // the regulars' match: the very same lengths with no list at all
    const old = whole({ uids, order, F: {}, taps: () => ({}) });
    assert.equal(old.seen.brief.length, 0);
    for (const [type, ms] of old.seen.ready) assert.ok(ms === L.BRIEF_MS || ms === 3250, `${type}: ${ms}`);
    assert.deepEqual(old.seen.play, seen.play); assert.deepEqual(old.seen.standings, seen.standings);
    assert.deepEqual(old.g.results, g.results, 'the scoring never knows about the card');
  }
});

test('THE TIMINGS: the first-time card is the ONLY new one; every other number is the owner\'s', () => {
  assert.deepEqual([L.CHALLENGE_MS, L.READY_MS, L.BRIEF_MS, L.STANDINGS_MS, L.REVEAL_STANDINGS_MS, L.OVERALL_STAGE_MS, L.FINAL_MS, L.PLAY_GRACE_MS, L.SKIP_MIN_MS, L.BANNER_BEAT_MS, L.STANDINGS_BEAT_MS, L.FINAL_STANDINGS_MS],
    [30_000, 3_200, 7_000, 8_000, 12_000, 4_400, 120_000, 700, 3_000, 1_300, 3_700, 9_000]);
  assert.equal(L.FIRST_MAX_MS, 15_000); assert.equal(L.FIRST_COUNT_MS, 3_000);
  assert.equal(DL_MS, 27_700);
});

test('firstTimers: connected participants whose list names THIS challenge — a whole word, never a part of one; a stranger\'s list never counts', () => {
  const g = mk(['a', 'b', 'c']);
  assert.deepEqual(L.firstTimers(g, fresh({ a: ['trivia'], c: ['stroop', 'trivia'], z: ['trivia'] }), on(['a', 'b', 'c', 'z'])), ['a', 'c']);
  assert.deepEqual(L.firstTimers(g, fresh({ a: ['trivi'], b: ['triviax'] }), on(['a', 'b'])), []);
  assert.deepEqual(L.firstTimers(g, fresh({ a: ['trivia'] }), on(['b'])), []);
  assert.deepEqual(L.firstTimers(g, null, null), []);
});

test('THE DEVICE\'s MEMORY (seen.js): localStorage in try / catch; blocked storage = everything new, this page\'s own memory kept; the list in match order, each type once, and what the rules accept', () => {
  const had = globalThis.localStorage;
  const store = {};
  const set = v => Object.defineProperty(globalThis, 'localStorage', { value: v, configurable: true, writable: true });
  try {
    set({ getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } });
    const order = ['trivia', 'stroop', 'trivia', 'memory'];
    assert.equal(SEEN.unseenOf(order), 'trivia stroop memory');
    SEEN.markSeen('stroop');
    assert.equal(SEEN.unseenOf(order), 'trivia memory'); assert.equal(store['oc:seen'], 'stroop');
    store['oc:seen'] = 'stroop memory';
    assert.equal(SEEN.unseenOf(order), 'trivia', 'another visit\'s memory');
    set({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } });
    assert.equal(SEEN.unseenOf(order), 'trivia memory', 'blocked: only what this page itself has shown');
    SEEN.markSeen('trivia');
    assert.equal(SEEN.unseenOf(order), 'memory');
    const rule = JSON.parse(read('database.rules.json')).rules.rooms.$code.ocnext.$match.new.$uid.u['.validate'].match(/matches\(\/(.*)\/\)/)[1];
    assert.ok(new RegExp(rule).test(TYPES.join(' ')), 'every type at once fits the rule');
  } finally { if (had === undefined) delete globalThis.localStorage; else set(had); }
});

test('A DEMO FOR EVERY CHALLENGE (the odds board explains DUMB LUCK itself): demos.js has one for each of the eighteen; transform + opacity only', () => {
  const src = read('js/games/overclock/demos.js');
  const map = src.slice(src.indexOf('const DEMOS'));
  for (const t of TYPES.filter(x => x !== LUCK)) assert.match(map, new RegExp(`\\b${t}:`), t);
  const code = src.split('\n').filter(l => !l.trim().startsWith('//') && !l.trim().startsWith('/*') && !l.trim().startsWith('*')).join('\n');
  for (const m of code.matchAll(/\{ ?(opacity|transform)[^}]*\}/g)) assert.doesNotMatch(m[0], /width|height|left|top|filter|color|shadow/);
  assert.doesNotMatch(code, /\bink\b/i);
});
