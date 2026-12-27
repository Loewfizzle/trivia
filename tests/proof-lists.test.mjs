// THE FIX PASS (Nov 22 — THE FABLE REVIEW's M1, before FREEFALL): "proof game" is declared in parallel hand lists — a new proof game that
// missed one shipped host-graded (paid from the host's own game.results — for a solo run, the player's own claim) and NO test went red.
// Now: every VERIFIED_SOLO id has its row in EVERY proof list, and every playable reported game is in exactly one of the THREE trust lists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VERIFIED_SOLO } from '../js/core/proof.js';
import { PROOF_NODES, PROOF_TREES, PROOF_PATHS, FLAT_PROOF, GO_TREES, DROP_GUARD, SOLO_PROOF, SERVER_WRITTEN } from '../api/_lib/trust-lists.js';
import { DEALER_GAMES, REPORT_GAMES, QUICK_SOLO, hasExtra } from '../js/core/match-report.js';
import { PROOF_NODE_LIST, LOCKED_PROOF_NODES, NEW_PLAYER_NODES } from '../js/games/registry.js';
import { GAMES } from '../js/config.js';

const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const listIn = (file, name) => { const m = new RegExp(String.raw`${name} = Object\.freeze\(\[([^\]]*)\]\)`).exec(src(file)); return m ? m[1].split(',').map(x => x.trim().replace(/^'|'$/g, '')).filter(Boolean) : null; };

/** a proof game being built whose run card (SHARE) is not there yet — a named wait; EMPTY since FREEFALL F4B (its card: js/games/freefall/share.js) */
export const RUN_CARD_WAITS = Object.freeze({ glowany: 'GLOW WORDS ANY TIME — no SHARE at all (the owner, Dec 27)', ccsolo: 'COAST CLEAR ANY TIME — no SHARE at all (the owner, Dec 26)', botblitz: 'BOT BLITZ P4A — no share card yet (the owner: the next pass)', overclock: 'OC10 — OVERCLOCK\'s SHARE YOUR RUN is THE PICTURE ON THE PHONE (js/games/overclock/share.js — PRISM DROP\'s way, nothing uploaded); no server run card — not asked for', sideways: 'SIDEWAYS P4A — its SHARE is THE PICTURE ONLY on the phone (js/games/sideways/share.js — FREEFALL F5B\'s way, nothing uploaded); the server\'s run card (api/_lib/share-card.js#RUN_GAMES) is not built — its go-live pass decides' });

test('M1: every VERIFIED_SOLO id has its row in every proof list (the server, the registry, the report extract, the run card)', () => {
  const runGames = listIn('api/_lib/share-card.js', 'RUN_GAMES');
  assert.ok(runGames, 'share-card.js#RUN_GAMES found');
  for (const id of VERIFIED_SOLO) {
    const node = PROOF_NODES[id];
    assert.ok(node, `${id}: PROOF_NODES (report.js#PROOF_GAMES builds on it)`);
    assert.ok(PROOF_TREES[id], `${id}: PROOF_TREES`);
    // (BOT BLITZ P4A: a node ONLY THE SERVER writes is in NONE of the console's wipe lists — the rules don't know it: a host's write naming it would be refused whole)
    if (SERVER_WRITTEN[id]) { assert.equal(SERVER_WRITTEN[id], node); for (const list of [PROOF_NODE_LIST, LOCKED_PROOF_NODES, NEW_PLAYER_NODES]) assert.ok(!list.includes(node), `${id}: '${node}' is the server's`); const room = JSON.parse(src('database.rules.json')).rules.rooms.$code; assert.ok(!(node in room) && !Object.keys(room).some(k => k[0] === '$'), `${id}: no database rule names '${node}' (nobody but the server can write it)`); }
    else for (const [name, list] of [['PROOF_NODE_LIST', PROOF_NODE_LIST], ['LOCKED_PROOF_NODES', LOCKED_PROOF_NODES], ['NEW_PLAYER_NODES', NEW_PLAYER_NODES]]) assert.ok(list.includes(node), `${id}: its node '${node}' in registry.js#${name}`);
    assert.ok(hasExtra(id), `${id}: match-report.js#EXTRA (a missed one threw on every report)`);
    if (RUN_CARD_WAITS[id]) assert.ok(!runGames.includes(id), `${id}: its run card is there now — take it off RUN_CARD_WAITS (${RUN_CARD_WAITS[id]})`);
    else assert.ok(runGames.includes(id), `${id}: share-card.js#RUN_GAMES`);
    assert.ok(!DEALER_GAMES.includes(id), `${id}: a proof game is never dealt`);
    if (SOLO_PROOF[id]) {
      // OC10 — THE HYBRID (OVERCLOCK): its SOLO runs are proof-tree runs (a GO tree of its own, its node = PROOF_NODES), its ROOM matches stay
      // HOST-GRADED (DROP_GUARD + a leaver's PROOF_PATHS + its non-flat boards) — exactly: the solo tree rides PROOF_TREES' `go` list
      assert.equal(SOLO_PROOF[id]('m'), `${node}/m`, `${id}: its solo tree IS its PROOF_NODES node`);
      assert.deepEqual(PROOF_TREES[id]('m').go, [`${node}/m`], `${id}: the solo tree read as a GO tree (report.js#provenUids)`);
      assert.ok(DROP_GUARD.includes(id) && PROOF_PATHS[id] && !FLAT_PROOF.has(id) && !GO_TREES.has(id), `${id}: its room matches host-graded, as before`);
      assert.ok(!QUICK_SOLO[id], `${id}: a solo run of minutes keeps the 45 s gap (never QUICK_SOLO)`);
      continue;
    }
    assert.ok(FLAT_PROOF.has(id), `${id}: FLAT_PROOF`); assert.ok(GO_TREES.has(id), `${id}: GO_TREES`);
    assert.ok(!PROOF_PATHS[id], `${id}: never a leaver's PROOF_PATHS (its tree IS the proof)`);
    assert.ok(QUICK_SOLO[id], `${id}: match-report.js#QUICK_SOLO`);
    assert.ok(!DROP_GUARD.includes(id), `${id}: a proof game is never host-graded`);
  }
  for (const id of Object.keys(SOLO_PROOF)) assert.ok(VERIFIED_SOLO.includes(id), `${id}: a SOLO_PROOF game is a VERIFIED_SOLO one`);
  assert.match(src('api/report.js'), /for \(const id of VERIFIED_SOLO\) if \(!PROOF_GAMES\[id\] \|\| !PROOF_TREES\[id\] \|\| !\(GO_TREES\.has\(id\) \|\| \(SOLO_PROOF\[id\] && /, 'report.js refuses to load with a proof game missing');
  for (const id of VERIFIED_SOLO) assert.match(src('api/report.js'), new RegExp(String.raw`${id}: Object\.freeze\(\{ node: PROOF_NODES\.${id},`), `${id}: report.js#PROOF_GAMES`);
});

test('M1: every PLAYABLE reported game is in ONE of the three trust lists — proof (PROOF_NODES), host-graded (DROP_GUARD), dealt (DEALER_GAMES)', () => {
  const playable = GAMES.filter(g => g.playable).map(g => g.id);
  assert.ok(playable.length >= 5);
  for (const id of playable) {
    const trust = [PROOF_NODES[id] ? 'proof' : null, DROP_GUARD.includes(id) ? 'host-graded' : null, DEALER_GAMES.includes(id) ? 'dealt' : null].filter(Boolean);
    // (OC10 — THE HYBRID: a SOLO_PROOF game is proof (its solo runs) AND host-graded (its room matches) — that pair, and only through SOLO_PROOF)
    if (SOLO_PROOF[id]) assert.deepEqual(trust, ['proof', 'host-graded'], `${id}: its solo runs proven, its matches host-graded`);
    else assert.equal(trust.length, 1, `${id}: in exactly one trust list (${trust.join(', ') || 'none — it would be paid from the host’s own result'})`);
    if (!DEALER_GAMES.includes(id)) assert.ok(REPORT_GAMES.includes(id), `${id}: reported`);
  }
});
