// THE PROOF PASS (Nov 20 — docs/games/passes/proof-pass.md): THE PROOF TREE's shared helpers (js/core/proof.js) + their numbers PINNED to
// database.rules.json (the rules can not import a constant: a test keeps the two the same) + THE LIVE LOCK by the stamp (core/room-logic.js).
// The rules themselves: tests/integration/rules.test.mjs "THE PROOF PASS" (the emulator) · the writer: tests/proof-writer.test.mjs ·
// the server's guards: tests/jaywalk-match.test.mjs + tests/highrise-match.test.mjs "THE PROOF PASS".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GO_WINDOW_MS, LEAF_MS, RS_MS, CALL_UID_MAX, T0_KEY, firstGo, goOf, stampOf, onTime, goUids, inMatch, fullDraw } from '../js/core/proof.js';
import { proofUnlocked, staleProofPaths, proofLockMs, PROOF_LOCK_MS, PROOF_LOCK_SLACK_MS } from '../js/core/room-logic.js';
import * as JW from '../js/games/jaywalk/logic.js';
import * as HR from '../js/games/highrise/logic.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const RULES = JSON.parse(read('database.rules.json')).rules.rooms.$code;

test('THE PROOF TREE (core/proof.js): PURE; THE FIRST GO = the earliest go among the PLAYERS\' nodes (never the stamp, never junk); a GO is on time within the window; a node counts only with its GO', () => {
  assert.doesNotMatch(read('js/core/proof.js'), /^import /m, 'no imports: the phones, the host and the server read it');
  assert.equal(JW.firstGo, firstGo); assert.equal(HR.firstGo, firstGo);
  const tree = { [T0_KEY]: 990, a: { go: 1005 }, b: { go: 1001, c: { 0: { s: 'U0', at: 1100 } } }, c: { c: { 0: { s: 'U0', at: 1100 } } }, d: null, e: 7, f: { go: 'x' }, g: { go: -4 } };
  assert.equal(firstGo(tree), 1001, 'the stamp (990) is not a GO; a node without one, a null, a number, a bad go: skipped');
  assert.equal(firstGo({}), 0); assert.equal(firstGo(null), 0); assert.equal(firstGo({ t0: 5 }), 0);
  assert.equal(stampOf(tree), 990); assert.equal(stampOf({ a: { go: 5 } }), 0); assert.equal(stampOf({ t0: { go: 5 } }), 0, 'a stamp is a NUMBER');
  assert.deepEqual(goUids(tree).sort(), ['a', 'b'], 'the players with a GO — c (chunks alone) proves nobody');
  assert.equal(goOf(tree.a), 1005); assert.equal(goOf(990), 0); assert.equal(goOf(null), 0);
  assert.equal(GO_WINDOW_MS, 5000); assert.equal(LEAF_MS, 3 * 3600 * 1000);
  assert.ok(onTime({ go: 1001 + 5000 }, 1001) && !onTime({ go: 1001 + 5001 }, 1001) && !onTime({}, 1001) && !onTime({ go: 5 }, 0));
  assert.ok(inMatch(tree, 'a', 1001) && !inMatch(tree, 'c', 1001) && !inMatch(tree, 'zz', 1001) && !inMatch(tree, T0_KEY, 1001));
  assert.ok(fullDraw(['a', 'b'], ['a', 'b']) && !fullDraw(['a'], ['a', 'b']) && !fullDraw(['a'], ['a']), 'a full draw = everyone first, in a match of two or more');
  // (the report narrows a GO tree by goUids — api/report.js#provenUids: pinned in tests/jaywalk-match.test.mjs; run in server.test.mjs)
  assert.ok((read('api/report.js') + read('api/_lib/trust-lists.js')).includes("const GO_TREES = new Set(['jaywalk', 'highrise', 'freefall', 'sideways', 'botblitz', 'ccsolo', 'glowany']);"));   // (SIDEWAYS P4A: + its `sw` tree · BOT BLITZ P4A: + `bb`, written by the server alone)
});

test('THE NUMBERS ARE THE RULES\' (database.rules.json `jw` + `hr`): the GO window, the leaves\' 3 h, the 10-min lock — each pinned equal; the same rule text for both nodes but the game\'s name', () => {
  // (HIGH RISE GO FIX: the old-code phones' grace closed Nov 27 09:00 UTC, as designed — its branch is out: no date anywhere, a GO needs THE STAMP)
  assert.doesNotMatch(read('database.rules.json'), /now < 1\d{12}/, 'no date in the rules');
  assert.doesNotMatch(read('js/core/proof.js') + read('js/games/kit/proof-io.js') + read('js/games/jaywalk/versions.js'), /T0_SUNSET|CV_GRACE_END/);
  for (const [node, gid] of [['jw', 'jaywalk'], ['hr', 'highrise']]) {
    const M = RULES[node].$match, U = M.$uid, tree = `root.child('rooms/' + $code + '/${node}/' + $match`, go = `${tree} + '/' + $uid + '/go')`;
    assert.ok(U.go['.write'].endsWith(` && ${tree} + '/t0').isNumber() && now <= ${tree} + '/t0').val() + ${GO_WINDOW_MS}`), `${node}: a GO only in a STAMPED tree, within GO_WINDOW_MS of the stamp`);
    assert.ok(U.go['.write'].includes("$match.matches(/^[a-z0-9]{3,16}$/)") && M.t0['.write'].includes("$match.matches(/^[a-z0-9]{3,16}$/)"), `${node}: only under a real match id (api/report.js takes the same shape)`);
    assert.equal(M.t0['.validate'], 'newData.isNumber() && newData.val() === now', `${node}: the stamp = the server's time`);
    assert.ok(M.t0['.write'].includes(`newData.exists() && !${tree}).exists() && `), `${node}: the stamp only while the tree is EMPTY, never deleted by its writer`);
    assert.ok(M.t0['.write'].endsWith(`.child('pt/g').val() === '${node}'`), `${node}: THE CONSOLE FIX — the stamp only WITH the room's tree counter (THE TREE CAP — tests/console-fix.test.mjs)`);
    assert.ok(M.t0['.write'].includes(`/game/id').val() === '${gid}'`) && M.t0['.write'].includes("/game/participants/' + auth.uid).exists()") && M.t0['.write'].includes("/kicked/' + auth.uid).exists()"), `${node}: by a seated, un-kicked player of this game's match`);
    const own = `${go}.isNumber() && now < ${go}.val() + ${LEAF_MS}`;
    for (const [leaf, rule] of [['c/$i', U.c.$i['.write']], ['e', U.e['.write']], ['k', U.k['.write']], ...(U.rs ? [['rs', U.rs['.write']]] : [])]) {
      assert.ok(rule.includes(leaf === 'rs' ? `${go}.isNumber() && now < ${go}.val() + ${RS_MS}` : own), `${node}/${leaf}: on its player's OWN go + ${leaf === 'rs' ? 'RS_MS (10 s — the review)' : 'LEAF_MS'}`);
      assert.doesNotMatch(rule, /game\/|\/players\/|\/kicked\/|meta\//, `${node}/${leaf}: reads NOTHING the host writes (hole a)`);
      assert.ok(rule.startsWith('auth != null && auth.uid === $uid && '), `${node}/${leaf}: its own player only`);
    }
    assert.doesNotMatch(U.k.w['.validate'], /game\//, `${node}/k/w: the named player by THEIR OWN go — not the host's list`);
    assert.ok(U.k.w['.validate'].startsWith(`newData.isString() && newData.val().length <= ${CALL_UID_MAX} && newData.val().matches(/^[A-Za-z0-9]+$/) && `), `${node}/k/w: a uid's shape, bounded (THE FRESH-EYES REVIEW: it had no bound)`);
    const L = proofLockMs(node);   // (JAYWALK — THE LOCKDOWN, B4: `jw` 35 min — past THE CEILING's 30:00)
    assert.ok(M['.write'].endsWith(`(!data.exists() || (data.child('t0').isNumber() ? data.child('t0').val() < now - ${L} : (data.child(auth.uid).child('go').isNumber() && data.child(auth.uid).child('go').val() < now - ${L})))`), `${node}: THE LOCK — by the stamp's age; a tree without one by the host's own GO, as before`);
  }
  const same = s => JSON.stringify(s).split('highrise').join('G').split('jaywalk').join('G').split("/hr/'").join("/N/'").split("/jw/'").join("/N/'").split("=== 'jw'").join("=== 'N'").split("=== 'hr'").join("=== 'N'");   // (THE CONSOLE FIX: + the tree counter's node name)
  const jw = RULES.jw.$match, hr = RULES.hr.$match;
  assert.equal(same(jw.t0), same(hr.t0)); assert.equal(same(jw.$uid.go), same(hr.$uid.go)); assert.equal(same(jw['.write']).split('2100000').join('600000'), same(hr['.write']), 'the same lock but its length (jw 35 min — THE LOCKDOWN, B4)'); assert.equal(same(jw.$uid.k), same(hr.$uid.k)); assert.equal(same(jw.$uid.e['.write']), same(hr.$uid.e['.write']));
  // (THE LOCKDOWN PASS — A4: each chunk rule ends with THE CHUNK CLOCK at its own game's rate — compared without it)
  const noClock = w => w.slice(0, w.indexOf(' && ($i.length === 1 ||'));
  assert.equal(same(noClock(hr.$uid.c.$i['.write'])), same(noClock(jw.$uid.c.$i['.write'])), 'both: nothing after its own end (jw since THE LOCKDOWN, C2 — the review\'s drift)');
  // the file Ben publishes = the repo's (the pass saves it: Downloads\NEON\database.rules.nov20-proof.json)
  assert.ok(Object.keys(RULES.jw.$match).includes('t0') && Object.keys(RULES.hr.$match).includes('t0'));
});

test('THE LIVE LOCK reads the stamp (core/room-logic.js#proofUnlocked — the host\'s prune asks only for what the rules allow): a stamped tree unlocks by ITS STAMP, whoever the host is; a tree without one by the host\'s own GO', () => {
  const now = 1_800_000_000_000, OLD = now - PROOF_LOCK_MS - PROOF_LOCK_SLACK_MS - 1, YOUNG = now - PROOF_LOCK_MS + 1000;
  assert.equal(PROOF_LOCK_MS, 600_000);
  assert.equal(proofUnlocked({ t0: OLD, p2: { go: OLD + 100 } }, 'host', now), true, 'stamped 10.5 min ago: it goes — no GO of the host\'s needed');
  assert.equal(proofUnlocked({ t0: YOUNG, host: { go: OLD } }, 'host', now), false, 'a young stamp holds the tree whatever the host\'s own go says (THE PRE-DATED GO)');
  assert.equal(proofUnlocked({ host: { go: OLD }, p2: { go: now } }, 'host', now), true, 'no stamp (before the re-publish / an old phone): the host\'s own GO, as before');
  assert.equal(proofUnlocked({ host: { go: YOUNG } }, 'host', now), false); assert.equal(proofUnlocked({ p2: { go: OLD } }, 'host', now), false); assert.equal(proofUnlocked(null, 'host', now), false);
  assert.equal(proofUnlocked({ t0: 'x', host: { go: OLD } }, 'host', now), true, 'a stamp is a NUMBER — junk falls back to the GO (the rules: isNumber)');
  // (JAYWALK — THE LOCKDOWN, B4: a `jw` tree 10.5 min old is HELD now — its lock is 35 min; 35.5 min → it goes)
  const JOLD = now - proofLockMs('jw') - PROOF_LOCK_SLACK_MS - 1;
  const trees = { jw: { keep1: { t0: now }, old1: { t0: OLD, p2: { go: OLD } }, gone1: { t0: JOLD, p2: { go: JOLD } }, live1: { t0: YOUNG, host: { go: YOUNG } } }, hr: { old2: { host: { go: OLD } }, mine: { p2: { go: 1 } } }, prism: { p1: { a: 1 } } };
  assert.deepEqual(Object.keys(staleProofPaths(trees, ['keep1'], { nodes: ['jw', 'hr'], uid: 'host', now })).sort(), ['hr/old2', 'jw/gone1', 'prism/p1'], 'the prune: only what the rules will take');
});
