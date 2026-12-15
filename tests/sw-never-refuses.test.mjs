// THE SAY CHEESE PASS — GROUP 2: A FILE IS NEVER REFUSED WHILE THE NETWORK WORKS (the owner's /admin, Dec 14 12:17 AM ET: an iPhone on build
// 338306b, the worker in control — every one of the 306 boot modulepreloads "failed to load" at 140 ms, FATAL, no deploy in flight). The
// browser proof is tests/integration/wk-swfail.mjs (WebKit + Chromium: E1–E9 — E7 the row's shape on 338306b's worker, E9 red on this pass's
// starting worker). This pins the worker's source: the only Response.error() left for a page's file comes AFTER the network itself failed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const fetchH = sw.slice(sw.indexOf("self.addEventListener('fetch'"), sw.indexOf('// CITY A — item 14: /audio BY VERSION'));

test('A FILE IS NEVER REFUSED: a page whose build is gone is asked, never refused (whatever it answers: the network\'s file)', () => {
  assert.ok(fetchH.length > 1000, 'the fetch handler is there');
  assert.match(fetchH, /if \(!await askPage\(cid, M\.v, live\)\) stats\.refused\+\+;/, 'the answer is counted, never a Response.error()');
  assert.doesNotMatch(fetchH, /askPage\([^\n]*return Response\.error\(\)/, 'no refusal on the page\'s answer');
  // (THE BOOT HANG PASS: silence / no client = the live files — kept)
  const ask = sw.slice(sw.indexOf('async function askPage('), sw.indexOf('/** tell every page pinned'));
  assert.match(ask, /setTimeout\(\(\) => r\(true\), ASK_MS\)/);
  assert.match(ask, /if \(c\) c\.postMessage\(\{ t: 'ns:build-gone', v, live \}\); else r\(true\);/);
  assert.match(ask, /catch \{ r\(true\); \}/);
});

test('A FILE IS NEVER REFUSED: a page\'s file waits for a cold radio (patient tries + the page\'s own request); anything unforeseen = the network', () => {
  assert.match(fetchH, /for \(const gap of \[0, 250, 500, 1000, 1500\]\) \{/, 'a page\'s file: asked again 250 → 500 → 1000 → 1500 ms apart (THE COLD RADIO — wk-swfail E8)');
  assert.match(fetchH, /catch \(e\) \{ if \(gap && Date\.now\(\) - t > 2000\) throw e; \}/, '… only while each try fails FAST (a stall stops the waiting)');
  assert.match(fetchH, /return fetch\(req\);\n      \};/, '… then the page\'s own request as it came');
  assert.match(fetchH, /const res = req\.mode === 'navigate' \? await net\(\)\.catch\(\(\) => wait\(250\)\.then\(net\)\) : await patient\(\);/, 'a page load as before (its offline fallback not slowed)');
  assert.match(fetchH, /\}\)\(\)\.catch\(\(\) => fetch\(req\)\)\);/, 'the handler\'s own failure = the network\'s answer');
  // (every Response.error() left in the handler sits in the catch that runs only once the network itself has failed)
  const errs = [...fetchH.matchAll(/Response\.error\(\)/g)].map(m => m.index);
  const netFailed = fetchH.indexOf('} catch {\n      const cached');
  assert.ok(netFailed > 0 && errs.length > 0 && errs.every(i => i > netFailed), `every Response.error() after the network failed (${errs.length})`);
});
