// LOAD FIX 4 — THE SKEW WRAPPER (Grok's boot audit #7 + #8): every module loaded AFTER the boot goes through js/ui/lazy-import.js, which
// reloads ONCE onto a new deploy when a lazy import can't link (never mid-match, never a loop); the city's graph (title.js#tryHarbor)
// treats a link error as SKEW at once (no retries) → the watchdog's skew path. The E2E proof: tests/integration/wk-skew.mjs (WebKit,
// THE LINE's deploy switch).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { maySkew, skewVerdict, lazyImport } from '../js/ui/lazy-import.js';
import { GAMES, FROZEN_IDS } from '../js/config.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(join(ROOT, f), 'utf8');
const files = [];
const scan = d => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) scan(p); else if (n.endsWith('.js')) files.push(relative(ROOT, p).split('\\').join('/')); } };
scan(join(ROOT, 'js'));
// the code without its comments (block comments; full-line // comments; a trailing "// " comment after code)
const code = t => t.replace(/\/\*[\s\S]*?\*\//g, ' ').split('\n').map(l => l.replace(/^\s*\/\/.*$/, '').replace(/(^|[\s;,{}()])\/\/ .*$/, '$1')).join('\n');

// THE ALLOW-LIST — the boot's own dynamic imports that skip the wrapper, each for a reason:
const FROZEN = FROZEN_IDS.map(id => `js/games/${id}/`);   // (FIXES R2 — B1: config.js#FROZEN_IDS, the ONE list — never loaded, their code untouched)
const ALLOWED = [
  { file: 'js/firebase.js', re: /^import\(`\$\{SDK\}\//, why: 'the gstatic SDK — another host, no deploy skew (THE REJOIN LIMIT bounds its wait)' },
  { file: 'js/screens/title.js', re: /^import\('\.\/harbor\/scene\.js'\)/, why: "the city's graph — title.js#tryHarbor's own skew path (#7)" },
  { file: 'js/games/registry.js', re: /^import\('\.\/\w+\/index\.js'\)/, why: 'the cartridges — wrapped where they load (loadGame)' },
  { file: 'js/games/lightsout/lab-bot.worker.js', re: /^import\(`\$\{SDK\}\//, why: 'LIGHTS OUT P1 — the gstatic SDK of a lab bot, inside its own Web Worker (another host, no deploy skew; a worker has no page to reload)' },
];

test('THE SKEW WRAPPER: every dynamic import in js/ goes through lazyImport (the boot\'s own on the allow-list)', () => {
  const strays = [];
  let wrapped = 0;
  for (const f of files) {
    if (FROZEN.some(p => f.startsWith(p)) || f === 'js/ui/lazy-import.js') continue;
    const t = code(read(f));
    const re = /(?<![\w$.])import\(/g;
    let m;
    while ((m = re.exec(t))) {
      if (t.slice(Math.max(0, m.index - 11), m.index) === 'lazyImport(') { wrapped++; continue; }
      const rest = t.slice(m.index, m.index + 80);
      if (ALLOWED.some(a => a.file === f && a.re.test(rest))) continue;
      strays.push(`${f}: ${rest.split('\n')[0]}`);
    }
  }
  assert.deepEqual(strays, [], 'a dynamic import outside the wrapper: write it as lazyImport(import(\'./x.js\'), \'x\') (js/ui/lazy-import.js)');
  assert.ok(wrapped > 250, `the wrapped imports (${wrapped})`);
  assert.match(read('js/games/registry.js'), /lazyImport\(LOADERS\[id\]\(\)/, 'the cartridges load through the wrapper (loadGame)');
});

test('maySkew: link / parse errors + failed fetches may be skew (the deploy id decides); other errors are not', () => {
  assert.ok(maySkew(new SyntaxError("The requested module './dom.js' does not provide an export named 'x'")));
  assert.ok(maySkew(Object.assign(new Error("Importing binding name 'x' is not found."), { name: 'SyntaxError' })));   // (Safari)
  assert.ok(maySkew(new TypeError('Failed to fetch dynamically imported module: http://x/a.js')));
  assert.ok(maySkew(new TypeError('Importing a module script failed.')));   // (Safari's failed fetch)
  assert.ok(!maySkew(new RangeError('x')));
  assert.ok(!maySkew(null));
});

test('skewVerdict: ONE reload per new deploy, never a loop, never without both ids', () => {
  assert.equal(skewVerdict('a1', 'b2', null), 'reload');
  assert.equal(skewVerdict('a1', 'b2', 'b2'), 'done', 'already reloaded for this deploy this session');
  assert.equal(skewVerdict('a1', 'a1', null), 'same', 'the same deploy: the caller reports it as before');
  assert.equal(skewVerdict(null, 'b2', null), 'unknown', 'this page never learned its deploy (local dev / no answer)');
  assert.equal(skewVerdict('a1', null, null), 'unknown', 'no answer now (offline)');
  assert.equal(skewVerdict('b2', 'c3', 'b2'), 'reload', 'a LATER deploy in the same tab gets its own one reload');
});

test('lazyImport passes the import through unchanged (a value in, the same error out)', async () => {
  assert.equal((await lazyImport(Promise.resolve({ x: 1 }), 't')).x, 1);
  const e = new RangeError('boom');
  await assert.rejects(lazyImport(Promise.reject(e), 't'), err => err === e);
});

test("the deploy's id: /api/time answers it (Vercel's commit, none locally); the first answer is the page's (firebase.js#syncTimeNoSocket)", async () => {
  assert.match(read('api/time.js'), /VERCEL_GIT_COMMIT_SHA/);
  assert.doesNotMatch(read('api/time.js'), /^import /m, 'still no imports (a cold start in a few ms)');
  assert.match(read('js/firebase.js'), /noteDeploy\(j && j\.v\)/);
  const prev = process.env.VERCEL_GIT_COMMIT_SHA;
  process.env.VERCEL_GIT_COMMIT_SHA = 'abcdef1234567890';
  const { default: h } = await import(`../api/time.js?v=${Date.now()}`);
  let body = '', heads = {};
  h({ method: 'GET' }, { setHeader: (k, v) => { heads[k] = v; }, end: b => { body = b; } });
  if (prev === undefined) delete process.env.VERCEL_GIT_COMMIT_SHA; else process.env.VERCEL_GIT_COMMIT_SHA = prev;
  const j = JSON.parse(body);
  assert.equal(j.v, 'abcdef123456');
  assert.ok(j.t > 0);
  assert.match(heads['Cache-Control'], /no-store/);
});

test("#7 — the city's graph: a LINK error skips the retries → the watchdog's skew path (the boot's files asked for afresh, then ONE reload)", () => {
  const t = read('js/screens/title.js'), ix = read('index.html');
  assert.match(t, /if \(n >= 3 \|\| linkError\(e\)\) throw e;/);
  assert.match(t, /window\.__boot\.reload\([^;]*\{ skew \}\)/);
  assert.match(ix, /reload: function \(why, o\) \{[^\n]*if \(o && o\.skew\) \{[^\n]*refresh\(\)\.then\(reloadOnce\)/);
  assert.match(ix, /refresh: refresh,/);
});

test('never mid-match: app.js holds the skew reload while a match is on screen (until the room or the podium)', () => {
  assert.match(read('js/app.js'), /holdSkewReload\(\(\) => roomGameOn\(state\) && state\.game\.phase !== 'final' && !!GAME_MODULES\[state\.game\.id\], \{/);
  // (CITY A — item 10: the reload is QUEUED for a return; at the return it still waits while a match is on — hold() — or a sheet is open)
  assert.match(read('js/ui/lazy-import.js'), /holding = !!hold\(\); gated = !!gate\(\);/);
});

// THE iPHONE FIX PASS (Dec 16 — /admin: "TypeError: Importing a module script failed." ×1, iPhone Safari, the title, 8 minutes after a deploy,
// NO file / line): a failed lazy import NAMES ITS MODULE, is asked ONCE MORE under a new address (SAFARI KEEPS A FAILED import()), and one nobody
// catches is a quiet count ('lazy-fail'), never an uncaught row. The browser proof: tests/integration/wk-lazyfail.mjs.
const SAFARI_FAIL = () => new TypeError('Importing a module script failed.');
test('A FAILED LAZY IMPORT IS ASKED ONCE MORE under a new address (the caller\'s base + ?again=1) — a fetch failure only, never a link error', async () => {
  const { lazyImport: L } = await import(`../js/ui/lazy-import.js?t=${Date.now()}`);
  const asked = [];
  const load = u => { asked.push(u); return Promise.resolve({ ok: 1 }); };
  const m = await L(Promise.reject(SAFARI_FAIL()), './b.js', 'http://x/js/ui/a.js', { load, wait: 0 });
  assert.equal(m.ok, 1, 'the second ask\'s module');
  assert.deepEqual(asked, ['http://x/js/ui/b.js?again=1'], 'ONE more ask, at a new address beside the caller');
  const asked2 = [];
  await assert.rejects(L(Promise.reject(new SyntaxError("The requested module './c.js' does not provide an export named 'x'")), './b.js', 'http://x/js/ui/a.js', { load: u => { asked2.push(u); return Promise.resolve({}); }, wait: 0 }),
    e => e.nsModule === './b.js', 'a LINK error: no second ask (a new address links the same) — it names its module');
  assert.deepEqual(asked2, []);
  await assert.rejects(L(Promise.reject(SAFARI_FAIL()), './b.js', 'http://x/js/ui/a.js', { load: () => Promise.reject(SAFARI_FAIL()), wait: 0 }),
    e => e.nsModule === './b.js' && /Importing a module script failed/.test(e.message), 'the second ask fails too: the error out, its module named');
  await assert.rejects(L(Promise.reject(SAFARI_FAIL()), './b.js'), e => e.nsModule === './b.js', 'no base: no second ask, the module named');
});
test('THE PLACE: a lazy failure with no file / line is reported AT ITS MODULE (errlog.js#normalizeError) — one nobody caught is the quiet \'lazy-fail\'', async () => {
  const { normalizeError, lazyQuiet } = await import('../js/errlog.js');
  const e = Object.defineProperty(SAFARI_FAIL(), 'nsModule', { value: '../ui/settings-panel.js' });
  const n = normalizeError({ reason: e }, 'http://x');
  assert.equal(n.s, 'lazy ../ui/settings-panel.js', `the row's place: ${n.s}`);
  assert.equal(normalizeError({ reason: SAFARI_FAIL() }, 'http://x').s, '', 'an import that never went through lazyImport keeps its own place');
  assert.ok(lazyQuiet(e), 'a lazy import nobody caught: counted, never a row');
  assert.ok(!lazyQuiet(SAFARI_FAIL()), 'a module failure outside lazyImport stays a row (the gap it shows is real)');
  assert.ok(!lazyQuiet(Object.defineProperty(new RangeError('x'), 'nsModule', { value: './x.js' })), 'a lazy module\'s own bug is a row');
  const { QUIET_KINDS } = await import('../js/core/quiet-kinds.js');
  assert.ok(QUIET_KINDS.includes('lazy-fail') && QUIET_KINDS.includes('lo-closed'), 'the quiet kinds: lazy-fail + lo-closed (ONE list — the server reads it too)');
});
test('EVERY lazy import outside js/games/ gives its base (import.meta.url) — the second ask needs the caller\'s address', () => {
  const bare = [];
  for (const f of files) {
    if (!f.startsWith('js/') || f.startsWith('js/games/') || f === 'js/ui/lazy-import.js') continue;
    const t = code(read(f));
    const re = /lazyImport\(import\((['"])(\.{1,2}\/[^'"`]+)\1\),\s*(['"])[^'"]*\3\)/g;
    let m; while ((m = re.exec(t))) bare.push(`${f}: ${m[0].slice(0, 90)}`);
  }
  assert.deepEqual(bare, [], 'write it as lazyImport(import(\'./x.js\'), \'./x.js\', import.meta.url)');
});
// THE CLOUD'S REDS (Dec 17): a caller's OWN retry (TAP TO RETRY, an engine's next try) asked `./x.js?again=${n}` — the very address lazyImport's
// second ask had just used (and Safari keeps a failed one): the tap would ask a dead address. `?again=` is lazyImport's alone; a caller's own
// retry is `?retry=${n}` and gives its base (its own failure gets lazyImport's next ?again= too)
test("a caller's own retry never asks lazyImport's address: ?retry=${n} + its base, never ?again=", () => {
  const bad = [];
  for (const f of files) {
    if (!f.startsWith('js/') || f === 'js/ui/lazy-import.js') continue;
    const t = code(read(f));
    for (const m of t.matchAll(/lazyImport\(import\(`[^`]*\?again=[^`]*`\)/g)) bad.push(`${f}: ${m[0].slice(0, 90)}`);
    for (const m of t.matchAll(/lazyImport\(import\(`[^`]*\?retry=\$\{\w+\}`\),\s*'[^']*'\)/g)) bad.push(`${f} (no base): ${m[0].slice(0, 90)}`);
  }
  assert.deepEqual(bad, [], "write it as lazyImport(import(`./x.js?retry=${n}`), './x.js', import.meta.url)");
  assert.ok(files.filter(f => f.startsWith('js/')).some(f => /\?retry=\$\{/.test(read(f))), 'the retries are still there (help-open.js, the radio faces, the panel, the champion, the fireworks)');
});
