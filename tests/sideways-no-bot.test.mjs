// SIDEWAYS — THE HOLD + THE CAP, B3 (the server review: "js/games/sideways/bot.js is served to every browser"): THE GHOST BOTS NEVER SHIP TO
// A LIVE PAGE. The bots (bot.js — THE ACE is the look-ahead script THE SIGNATURE measures against) load only on the lab (/sideways-lab), the
// test page's bot room (/sideways-play?mode=match — no server call ever leaves that page) and a LOCAL emulator page's test ghost
// (`&swbot=`); the server's judge imports them itself (api/_lib/sideways.js → signature.js). A live page — the city, the cartridge, its
// match screen, the daily, the share cards — never has bot.js in its static module graph or its preload list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { bootGraph } from '../scripts/boot-bytes.mjs';
import { PRELOAD } from '../js/games/preload-graph.js';
import { graphOf } from '../scripts/build-preload-graph.mjs';

const ROOT = resolve('.');
const STATIC = /(?:^|[\s;}])(?:import|export)\s+(?:[\w*{}\s,$]+\s+from\s+)?['"]([^'"]+)['"]/g;
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
/** every module a file reaches through STATIC imports (what the browser fetches the moment it loads that file) */
function closure(entries) {
  const seen = new Set(), todo = entries.map(f => resolve(ROOT, f));
  while (todo.length) {
    const f = todo.pop();
    if (seen.has(f) || !existsSync(f)) continue;
    seen.add(f);
    for (const m of strip(readFileSync(f, 'utf8')).matchAll(STATIC)) { const s = m[1]; if (s.startsWith('.')) todo.push(resolve(dirname(f), s)); }
  }
  return [...seen].map(f => relative(ROOT, f).split('\\').join('/'));
}
const BOT_ONLY = ['js/games/sideways/bot.js', 'js/games/sideways/signature.js', 'js/games/sideways/matchsim.js', 'js/games/sideways/botmatch.js'];
// (the live pages' SIDEWAYS entries: the cartridge, its match screen (index.js lazyView), the daily's run module + its share card, the share card)
const LIVE = ['js/games/sideways/index.js', 'js/games/sideways/view.js', 'js/games/sideways/screen.js', 'js/games/sideways/daily-run.js', 'js/games/sideways/daily-share.js', 'js/games/sideways/share.js', 'js/games/sideways/stage.js'];

test('B3 — THE BOTS NEVER SHIP: no live page\'s module graph or preload list holds SIDEWAYS\' bot.js (or a module only the bots need)', () => {
  for (const [id, files] of Object.entries(PRELOAD)) for (const b of BOT_ONLY) assert.ok(!files.includes(b), `${id}'s preload list holds ${b}`);
  assert.ok(!graphOf('sideways').files.includes('js/games/sideways/bot.js'), 'the generated graph (build-preload-graph.mjs) agrees');
  const boot = bootGraph().rows.map(r => r.f);
  for (const b of BOT_ONLY) assert.ok(!boot.includes(b), `the city's boot graph holds ${b}`);
  const live = closure(LIVE.filter(f => existsSync(f)));
  for (const b of BOT_ONLY) assert.ok(!live.includes(b), `a live SIDEWAYS page reaches ${b} statically (${LIVE.join(' · ')})`);
  assert.doesNotMatch(strip(readFileSync('js/games/sideways/stage.js', 'utf8')), /import\s*\{[^}]*\}\s*from\s*['"]\.\/bot\.js['"]/, 'stage.js never imports the bots statically');
});

test('B3 — the ghosts still drive where they belong: the lab / a local test ghost load bot.js on demand; the server\'s judge imports it itself', () => {
  const st = readFileSync('js/games/sideways/stage.js', 'utf8');
  assert.match(st, /import\(\s*'\.\/bot\.js'\s*\)/, 'stage.js loads the bots lazily (botMod)');
  assert.match(st, /if \(botName\) \{ try \{ await botMod\(\); \}/, 'a ghost\'s page (the lab\'s ?bot= / a local test ghost) loads them before its first run');
  assert.match(readFileSync('js/games/sideways/screen.js', 'utf8'), /testBot: TEST \?/, 'the cartridge hands a test ghost only on a TEST (local emulator) page');
  assert.match(readFileSync('js/games/sideways/signature.js', 'utf8'), /from '\.\/bot\.js'/, 'THE SIGNATURE (the server\'s) still measures against THE ACE');
  assert.match(readFileSync('api/_lib/sideways.js', 'utf8'), /signature\.js/, 'the server\'s judge imports THE SIGNATURE');
});
