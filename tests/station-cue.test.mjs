// THE DIRECT PATH's CUE (THE NO-RED PASS, Dec 10 2026 — docs/testing.md "NO RED IS EVER CARRIED"; the cloud's red on ded51c4d, harbor `wild` /
// stations "A CALL": the direct path 3.7 s AHEAD of the station). core/party-deck.js#cueOn — PURE: the song this phone's own player starts on a
// station / party timeline at t is the TIMELINE's song at ITS place — never the next song started early (the old last-6-s rule pre-started it
// at 0, before its turn on the clock: a phone whose direct path took over there played that whole song up to 6 s off every other phone).
import test from 'node:test';
import assert from 'node:assert/strict';
import { deckSongAt, cueOn, XF_S } from '../js/core/party-deck.js';

const deck = { ids: ['a', 'b', 'c', 'd'], dur: { a: 136.05, b: 120, c: 150, d: 128 }, bpm: { a: 120, b: 120, c: 120, d: 120 }, sig: 'test' };
const ANCHOR = 1_000_000, SEED = 7;

test('at any moment — the last seconds of a song included — the cue is the timeline\'s own song at its own place', () => {
  for (let t = ANCHOR + 1; t < ANCHOR + 2000; t += 0.37) {
    const s = deckSongAt(deck, ANCHOR, SEED, t), c = cueOn(deck, ANCHOR, SEED, t);
    assert.equal(c.id, s.id, `t ${t.toFixed(2)}: the timeline's song`);
    assert.ok(Math.abs(c.at - (t - s.t0)) < 1e-9, `t ${t.toFixed(2)}: at its place (${c.at} vs ${t - s.t0})`);
  }
});

test('THE CALL in a song\'s last 3.7 s (the cloud\'s case): in step — never the next song started ahead of its turn', () => {
  const s = deckSongAt(deck, ANCHOR, SEED, ANCHOR + 500), t = s.t1 - 3.7, c = cueOn(deck, ANCHOR, SEED, t);
  assert.equal(c.id, s.id); assert.ok(Math.abs(c.at - (t - s.t0)) < 1e-9);
  // its file runs XF_S past t1 (the crossfade tail), so the tail is real audio: the element ends ~XF_S after the next song's turn, and the
  // next cue (prev = the ended song) lands that song AT ITS PLACE
  const t2 = s.t1 + XF_S, n = cueOn(deck, ANCHOR, SEED, t2, s.id), ns = deckSongAt(deck, ANCHOR, SEED, t2);
  assert.equal(n.id, ns.id); assert.notEqual(n.id, s.id); assert.ok(Math.abs(n.at - (t2 - ns.t0)) < 1e-9, `the next one at its place (${n.at})`);
});

test('the song that just ended HERE is never started again (prev) — the next one', () => {
  const s = deckSongAt(deck, ANCHOR, SEED, ANCHOR + 900), t = s.t1 - 0.5, c = cueOn(deck, ANCHOR, SEED, t, s.id);
  assert.notEqual(c.id, s.id);
  assert.equal(c.id, deckSongAt(deck, ANCHOR, SEED, s.t1 + 0.01).id);
});
