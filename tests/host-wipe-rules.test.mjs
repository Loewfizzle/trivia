// THE HOTFIX PASS (Dec 26) — THE WIPE BETWEEN TWO GAMES: one update for every node on its lists. ONE node the rules won't let a host delete whole takes the whole update down
// (/admin, Dec 25: `bl` in it, so `ocnext` stayed). Every node it really sends has a host delete rule at its own level — in the repo's rules and in the published ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALL_PLAYER_NODES, NEW_PLAYER_NODES, PROOF_NODE_LIST } from '../js/games/registry.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const wiped = NEW_PLAYER_NODES.filter(n => !PROOF_NODE_LIST.includes(n));
const rooms = f => JSON.parse(read(f)).rules.rooms.$code;
const HOST = /root\.child\('rooms\/' \+ \$code \+ '\/meta\/hostId'\)\.val\(\) === auth\.uid/;

test('what the wipe really sends (the new nodes without the proof nodes, + the older ones with the start) = a host delete rule at that very level', () => {
  assert.ok(wiped.includes('ocnext') && !wiped.includes('bl'), wiped.join(' '));
  for (const f of ['database.rules.json', 'tests/fixtures/rules-live.json']) for (const n of [...wiped, ...ALL_PLAYER_NODES.filter(x => !PROOF_NODE_LIST.includes(x))]) {
    const w = (rooms(f)[n] || {})['.write'] || rooms(f)['.write'] || ''; assert.match(w, HOST, `${f}: rooms/{CODE}/${n} — the host's`); assert.match(w, /!newData\.exists\(\)/, `${f}: rooms/{CODE}/${n} — a delete`);
  }
});
test('BORDERLINE\'s old matches: cleared one at a time, only the ones that are there; a run of another game never asks about them', async () => {
  const host = read('js/host.js'), at = host.indexOf('async function pruneProofs('), prune = host.slice(at, host.indexOf('\n}\n', at));
  assert.match(prune, /for \(const p of bl\) remove\(dbRef\(`rooms\/\$\{code\}\/\$\{p\}`\)\)\.catch\(\(\) => \{\}\);/); assert.match(prune, /if \(Object\.keys\(rest\)\.length\) await update\(/, 'the other games\' trees: without it');
  const again = read('js/games/kit/again.js'), nodesOf = new Function(`${/export (const nodesOf = [^\n]+)/.exec(again)[1]}; return nodesOf;`)();
  assert.deepEqual(nodesOf(['jw', 'bl'], false), ['jw']); assert.deepEqual(nodesOf(['jw', 'bl'], true), ['jw', 'bl']);
  assert.match(again, /for \(const n of nodesOf\(PROOF_NODE_LIST, blRuns\.delete\(old\)\)\) remove\(/); assert.match(again, /if \(g\.id === 'borderline'\) blRuns\.add\(g\.matchId\);/);
});
