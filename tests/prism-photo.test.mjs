// PRISM DROP — THE PHOTO FINISH (ROOMS & MATCHES — BUG HUNT, Dec 22 — docs/games/passes/rooms-bug-hunt.md; js/games/prism/director.js#photoFinish): the last two boards top
// out within a second. The winner = who went out LAST by the server's stamps (PFIX-A, question B) — but the host hears its OWN board at once and a guest's a round
// trip later, so the host was put out first and the guest, already out, was crowned. A fixed clock, a seeded dice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, nextStep } from '../js/games/prism/director.js';
import { standings } from '../js/games/prism/logic.js';

const T = 1_000_000, NAMES = ['H', 'G', 'C', 'D', 'E', 'F', 'I', 'J'];
const apply = (g, p) => { const { $room, ...x } = p; void $room; for (const [k, v] of Object.entries(x)) { const a = k.split('/'); let o = g; for (const q of a.slice(0, -1)) o = (o[q] ??= {}); if (v === null) delete o[a.at(-1)]; else o[a.at(-1)] = v; } };
/** everyone but H (the host) + G went out long before; then G and H `gap` ms apart (+ = H later); the host hears a guest `lag` ms late */
function match(mode, n, lag, gap, r) {
  const uids = NAMES.slice(0, n), participants = Object.fromEntries(uids.map(u => [u, true]));
  const g = createGame({ matchId: 'm', settings: { mode }, participants, now: T, seed: 's', songs: ['a'], sd: [120000], pl0: 0, songStartAt: T, playStartAt: T + 4000 });
  const tg = T + 60_000 + Math.floor(r() * 250), out = { G: tg, H: tg + gap }; uids.slice(2).forEach((u, i) => { out[u] = T + 20_000 + i * 4000; });
  for (let now = T + Math.floor(r() * 250); now < T + 120_000 && g.phase !== 'final'; now += 250) {
    const boards = {};
    for (const u of uids) { const seen = now - (u === 'H' ? 0 : lag); boards[u] = seen >= out[u] ? { st: 'out', at: out[u], b: u === 'G' ? 'H' : '', sc: 1, sv: { st: [50] } } : { st: 'play', at: Math.max(g.playStartAt, Math.min(seen, out[u])), sc: 1, sv: { st: [50] } }; }
    const st = nextStep(g, { now, online: participants, presence: {}, players: {}, live: { boards, calls: {}, queues: {} } }); if (st) apply(g, st);
  }
  return g;
}
for (const mode of ['battle', 'survival']) {
  test(`${mode}: whoever went out LAST wins — 2, 3 and 8 players, the guests 80 / 250 / 900 ms behind, 20 – 1,020 ms apart either way`, () => {
    let s = 7; const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    for (const n of [2, 3, 8]) for (const lag of [80, 250, 900]) for (let i = 0; i < 60; i++) {
      const gap = (i % 2 ? 1 : -1) * (20 + Math.floor(r() * 1000)), g = match(mode, n, lag, gap, r), S = standings(g), want = gap > 0 ? 'H' : 'G';
      assert.equal(g.phase, 'final');
      assert.equal(S.find(x => x.rank === 1).uid, want, `${n} players, lag ${lag}, gap ${gap}`);
      assert.deepEqual(S.map(x => x.rank).sort((a, b) => a - b), Array.from({ length: n }, (_, k) => k + 1), 'every place once');
      assert.equal(g.winner, want); assert.ok(!g.out[want], 'the winner is not on the out list');
    }
  });
}

// THE MATCH WITH NO SONGS (the same pass): the host's phone never got the song list (its line dropped at that moment) → songs: [] + sd: [] — which the database drops.
// The step from the last pile to the podium counts the songs used: it threw, every tick — nobody ever saw a podium.
for (const mode of ['rush', 'battle', 'survival']) test(`${mode}: a match dealt with no songs still reaches its podium`, () => {
  const participants = { H: true, G: true };
  const g0 = createGame({ matchId: 'm', settings: { mode }, participants, now: T, seed: 's', songs: [], sd: [], pl0: 0, songStartAt: T, playStartAt: T + 4000, endAt: mode === 'rush' ? T + 60_000 : null });
  const g = JSON.parse(JSON.stringify(g0)); delete g.songs; delete g.sd;   // (what the phones read back: an empty list is no node)
  for (let now = T; now < T + 180_000 && g.phase !== 'final'; now += 250) {
    const boards = { H: { st: 'play', at: Math.max(T + 4000, now - 100), sc: 50, sv: { st: [50] } }, G: now >= T + 40_000 && mode !== 'rush' ? { st: 'out', at: T + 40_000, sc: 20, sv: { st: [50] } } : { st: 'play', at: Math.max(T + 4000, now - 100), sc: 20, sv: { st: [50] } } };
    const st = nextStep(g, { now, online: participants, presence: {}, players: {}, live: { boards, calls: {}, queues: {} } }); if (st) apply(g, st);
  }
  assert.equal(g.phase, 'final'); assert.equal(standings(g)[0].uid, 'H');
});
