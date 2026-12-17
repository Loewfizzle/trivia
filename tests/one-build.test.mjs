// PLAY NOW — Group 0a: ONE BUILD PER PAGE — a phone never runs two deploys' code at once (C2: the owner's iPhone ran an OLD cached
// js/audio/music.js beside the NEW radio-ledger.js). The worker pins every page to the build it booted on; these pin the shape so a later
// pass can't drift it back. The behaviour itself: tests/integration/wk-onebuild.mjs (WebKit + Chromium, a deploy under an open page).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { goneAnswer, reloadAtReturn } from '../js/ui/lazy-import.js';

const sw = fs.readFileSync('sw.js', 'utf8');

test('the page\'s answer to ns:build-gone (CITY A — item 10): keep going on the live files, the ONE reload QUEUED for the next return; never a loop', () => {
  assert.deepEqual(goneAnswer({ reloadedFor: null, live: 'b' }), { mix: true, reload: true }, 'mid-tap / any screen: the file served, the reload waits for a return');
  assert.deepEqual(goneAnswer({ reloadedFor: 'b', live: 'b' }), { mix: true, reload: false }, 'already reloaded for b: never again');
  assert.deepEqual(goneAnswer({ reloadedFor: undefined, live: 'b' }), { mix: true, reload: false }, 'no session storage: no reload (no loop guard)');
  assert.deepEqual(goneAnswer({ reloadedFor: 'a', live: 'b' }), { mix: true, reload: true }, 'a reload for an older deploy doesn\'t count');
  // the gate: only at a RETURN, never mid-match, never with a sheet open / a finger down
  assert.equal(reloadAtReturn({ returning: true, holding: false, gated: false }), true);
  assert.equal(reloadAtReturn({ returning: false, holding: false, gated: false }), false, 'never mid-tap: a tap is not a return');
  assert.equal(reloadAtReturn({ returning: true, holding: true, gated: false }), false, 'never mid-match');
  assert.equal(reloadAtReturn({ returning: true, holding: false, gated: true }), false, 'never with a sheet open');
  // (FIXES R1 — THE SHARE HOLD: a return within 60 s of a share's start / end — the share sheet, Messages — is no return)
  assert.equal(reloadAtReturn({ returning: true, holding: false, gated: false, sharedAgo: 2000 }), false, 'never right after a share');
  assert.equal(reloadAtReturn({ returning: true, holding: false, gated: false, sharedAgo: 59_000 }), false);
  assert.equal(reloadAtReturn({ returning: true, holding: false, gated: false, sharedAgo: 61_000 }), true, 'a later return still reloads');
  assert.equal(reloadAtReturn({ returning: true, holding: false, gated: false, sharedAgo: Infinity }), true, 'no share = the old rule');
  const L = fs.readFileSync('js/ui/lazy-import.js', 'utf8');
  assert.doesNotMatch(L.slice(L.indexOf('function checkSkew'), L.indexOf('function queueReload')), /location\.reload\(\)/, 'a failed import never reloads on the spot');
  assert.match(L, /kind: 'reload', text/, 'each one logged to /admin');
  assert.match(fs.readFileSync('js/app.js', 'utf8'), /gate: \(\) => \{ try \{ return layersOpen\(\) > 0 \|\| !!\(window\.__tapwatch && window\.__tapwatch\.pressing\(\)\)/);
});

test('the worker: every page pinned (in memory + META), a miss reaches the network only while it is that build, a build\'s cache kept under its pages', () => {
  assert.ok(sw.includes(String.raw`const CODE_RE = /^\/((js|css)\/|boot-bundle\.json$)/;`), '/js + /css are the code (+ THE FIX PASS — P6: the boot bundle, one build file)');
  assert.match(sw, /modes\.set\(id, modeP\); modeP\.then\(M => pin\(id, M\)\)/, 'a page load pins its client');
  assert.match(sw, /caches\.open\(META\)\.then\(c => c\.put\('\/__pins'/, 'the pins persisted (a restarted worker still knows)');
  assert.match(sw, /const live = await liveBuild\(\);\s*if \(live && live !== M\.v\) \{[\s\S]{0,900}if \(!await askPage\(cid, M\.v, live\)\) stats\.refused\+\+;/, 'the build is gone: ask the page — never refused (THE SAY CHEESE PASS: A FILE IS NEVER REFUSED WHILE THE NETWORK WORKS — its NO is counted)');
  assert.match(sw, /else if \(!live\) keepIt = false;/, 'an unchecked build: never kept as this build\'s');
  assert.match(sw, /event\.waitUntil\(kept\.then\(\(\) => noteKept\(M, key\)\)\)/, 'each burst of misses checked again once it settles');
  assert.match(sw, /if \(live && live !== b\.v\) \{[\s\S]{0,200}for \(const k of b\.keys\) await c\.delete\(k\);\s*await tellGone\(b\.v, live\);/, 'a deploy mid-burst: copies dropped, pages told');
  assert.match(sw, /k\.startsWith\(BUILD_PREFIX\) && k !== name && !keepC\.has\(k\)/, 'a build\'s cache stays while a page is on it');
  assert.match(sw, /M\.mode === 'build' && code \? null : await within\(caches\.match\(req/, 'offline: a page\'s code only from its own build, never another build\'s copy');
  assert.match(sw, /LIVE_FRESH_MS = 3e3/);
});

test('the edge header on the code revalidates (an uncontrolled load never boots on the HTTP cache\'s older copy)', () => {
  const cfg = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  for (const d of ['js', 'css']) {
    const r = cfg.headers.find(x => x.source === `/${d}/(.*)`);
    assert.equal(r.headers.find(h => h.key === 'Cache-Control').value, 'public, max-age=0, must-revalidate', 'asked again every time: never another deploy\'s copy (THE BOOT HANG PASS — wk-nosw.mjs; was 5 min fresh)');
  }
});

test('the page asks the worker for its build at boot (the truest — the build its files come from)', () => {
  const li = fs.readFileSync('js/ui/lazy-import.js', 'utf8');
  assert.match(li, /sw\.controller\.postMessage\(\{ t: 'ns:build\?' \}\)/);
  assert.match(li, /if \(d\.t === 'ns:build'\) \{ if \(d\.v\) \{ workerV = String\(d\.v\);/);
  assert.match(sw, /if \(d\.t === 'ns:build\?'\)/);
});

// THE TWO GIFTS PASS (Dec 10 — /admin's "'./engine.js' does not provide an export named 'jumpNear'", ChromeOS): two ways a page took a NEW
// deploy's module beside an OLD one, both closed (tests/integration/wk-onebuild.mjs step 7 = the adopted page, live, WebKit + Chromium):
test('THE ADOPTED PAGE: a page the worker never saw boot is ASKED its boot build before it is pinned — never the live build by default', () => {
  assert.match(sw, /const own = adoptBuild\(await askBoot\(clientId\), v\);\s*const M = \{ mode: 'build', cache: BUILD_PREFIX \+ own, v: own, adopted: true \};/);
  assert.match(sw, /c\.postMessage\(\{ t: 'ns:boot\?' \}\)/);
  assert.match(sw, /if \(d\.t === 'ns:boot'\) \{ const f = boots\.get\(src\.id\); if \(f\) f\(d\.v\); return; \}/);
  const adopt = new Function(`${sw.match(/function adoptBuild\(own, live\) \{[^\n]+\}/)[0]}; return adoptBuild;`)();
  assert.equal(adopt('aaaa1111', 'bbbb2222'), 'aaaa1111', 'an older boot build = pinned to IT (a miss → THE BUILD IS GONE\'s flow)');
  assert.equal(adopt(null, 'bbbb2222'), 'bbbb2222', 'it can\'t say (it booted just now) = the live build');
  assert.equal(adopt('bbbb2222', 'bbbb2222'), 'bbbb2222');
  assert.equal(adopt('<script>', 'bbbb2222'), 'bbbb2222', 'only a build id is believed');
  const L = fs.readFileSync('js/ui/lazy-import.js', 'utf8');
  assert.match(L, /if \(d\.t === 'ns:boot\?'\) \{ try \{ if \(ev\.source\) ev\.source\.postMessage\(\{ t: 'ns:boot', v: bootOwn == null \? null : bootOwn \}\);/, 'the page answers with the build it BOOTED on');
  assert.match(L, /if \(bootOwn === undefined\) bootOwn = bootV;/, '… set once, by its own first /api/time answer — never a worker\'s');
});

test('THE WHOLE CARTRIDGE PRELOADED: the match screen a cartridge\'s lazyView loads (+ its static graph) is in its preload graph', async () => {
  const { PRELOAD } = await import('../js/games/preload-graph.js');
  const G = await import('../scripts/build-preload-graph.mjs');
  for (const id of G.CARTRIDGES) for (const f of G.lazyOf(id)) {
    const rel = f.replace(/\\/g, '/').replace(/^.*?\/(js\/games\/)/, '$1');
    assert.ok(PRELOAD[id].includes(rel) || !rel.startsWith('js/games/'), `${id}: ${rel} preloaded`);
  }
  // (SIDEWAYS' match screen is screen.js — lazyView(() => import('./screen.js')) — not its view.js; its stage + the engine. THE HOLD + THE CAP
  //  (B3): bot.js is NO LONGER in a live page's graph — stage.js loads it lazily on a ghost's page only (the lab, a local test ghost), so it is
  //  never preloaded (tests/sideways-no-bot.test.mjs) and a live page never fetches it at all)
  for (const f of ['screen.js', 'stage.js', 'engine.js']) assert.ok(PRELOAD.sideways.includes(`js/games/sideways/${f}`), `sideways: ${f}`);
  assert.ok(!PRELOAD.sideways.includes('js/games/sideways/bot.js'), 'sideways: bot.js never preloaded (B3)');
});

// THE TWO GIFTS PASS — /admin's second row (Dec 9 9:17 pm, an iPhone: six RULES REFUSED rows, remove fleets/* · spy/* · rrsec/* · glsonar/* · rrp/* ·
// hsbet/*): a room's side nodes are cleared only by the phone the rules allow, a refusal is a quiet count, the frozen games' nodes are the server's
test('THE ROOM CLOSE CLEANUP: only the allowed phone clears a room\'s side nodes; a refusal is quiet; the frozen games\' nodes left to the server', async () => {
  const RL = await import('../js/core/room-logic.js'), { FROZEN_IDS } = await import('../js/config.js');
  const phone = RL.phoneSideNodes(FROZEN_IDS);
  assert.deepEqual(phone.filter(n => RL.SIDE_NODE_GAME[n]), [], 'no frozen game\'s node on a phone (DOUBLE AGENT, GRIDLOCK, HIGH STAKES, RUMRUNNER)');
  for (const n of ['chats', 'seal']) assert.ok(phone.includes(n), `${n} still cleared`);
  assert.deepEqual([...RL.ROOM_SIDE_NODES].sort(), ['chats', 'fleets', 'glsonar', 'hsbet', 'rrp', 'rrsec', 'seal', 'spy'], 'the server\'s sweep: every node');
  assert.equal(RL.mayClearSide(null, 'u1'), true, 'the room gone → anyone');
  assert.equal(RL.mayClearSide({ hostId: 'u1' }, 'u1'), true, 'its host');
  assert.equal(RL.mayClearSide({ hostId: 'u2' }, 'u1'), false, 'another phone hosts it now (a KEPT room closed later) → no write');
  assert.equal(RL.mayClearSide(undefined, 'u1'), false, 'unread → no write');
  const room = fs.readFileSync('js/room.js', 'utf8');
  assert.match(room, /if \(mayClearSide\(meta, state\.uid\)\) await clearSideNodes\(code\);\s*else lazyImport\(import\('\.\/errlog\.js'\), '\.\/errlog\.js'(?:, import\.meta\.url)?\)\.then\(m => m\.countQuiet && m\.countQuiet\('not-host'\)\)/);
  assert.match(room, /expectRefusal\(`\$\{n\}\/\$\{code\}`, 'a side node of a room this phone no longer hosts', 8000, 'not-host'\)/);
  assert.ok((await import('../js/core/quiet-kinds.js')).QUIET_KINDS.includes('not-host'));
});
