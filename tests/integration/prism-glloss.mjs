// CITY FIX PASS 1 — THE LOST CONTEXT (/admin Dec 19, an iPhone mid-PRISM DROP: "Attempted to assign to readonly property" at worlds.js:316 — the
// restore's `buf =` on a const — and "shaderSource … must be an instance of WebGLShader" at worlds.js:322 — a world compiled while the context was
// lost). prism-glloss.html in Chromium AND WebKit: a real WEBGL_lose_context loss → a world switch while lost → restoreContext → no error, the
// NEW world drawn (lit pixels, not black), light.js the same (renders nothing while lost, lights again after).
//   node tests/integration/prism-glloss.mjs "<chromium>"      (scripts/serve.mjs on :5173 — no emulators needed)
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';

const exe = process.argv[2];
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const URL_ = guardUrl(`${BASE}/tests/integration/prism-glloss.html`, 'prism-glloss');
const results = [];
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(c ? 'OK  ' : 'FAIL', what); };
const judge = (eng, r) => {
  const s = r.steps;
  ok(r.done && r.errors.length === 0, `${eng}: no error through the loss, the switch while lost and the restore (${r.errors.length}${r.errors.length ? ` — ${r.errors.slice(0, 3).join(' | ')}` : ''})`);
  ok(s.before > 0.5 && s.after > 0.5, `${eng}: the world drawn before (${(s.before * 100).toFixed(0)} % lit) and AFTER the restore (${(s.after * 100).toFixed(0)} % lit — not black)`);
  ok(s.current && s.current.id === 'nebula' && s.state && s.state.drawable && !s.state.lost && s.whileLost && s.whileLost.lost, `${eng}: the world asked for WHILE LOST is the one drawn after (${JSON.stringify(s.current)}; lost then ${s.whileLost && s.whileLost.lost}, drawable now ${s.state && s.state.drawable})`);
  ok(s.lightBefore === true && s.lightLost === false && s.lightAfter === true && s.lightOk === true, `${eng}: light.js lights before, rests while lost (ok ${s.lightLost}), lights again after (${s.lightAfter}, ok ${s.lightOk})`);
};
// Chromium
{
  const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const p = await browser.newPage();
    p.on('pageerror', e => console.log('pageerror', e.message));
    await p.goto(URL_, { waitUntil: 'load' });
    await p.waitForFunction(() => window.__gl && window.__gl.done, { timeout: 60000 });
    judge('Chromium', await p.evaluate(() => window.__gl));
  } finally { await browser.close(); }
}
// WebKit (Safari's engine — where the two rows came from)
{
  const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
  const browser = await webkit.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 402, height: 874 } })).newPage();
    p.on('pageerror', e => console.log('pageerror', e.message));
    await p.goto(URL_);
    await p.waitForFunction(() => window.__gl && window.__gl.done, null, { timeout: 90000 });
    judge('WebKit', await p.evaluate(() => window.__gl));
  } finally { await browser.close(); }
}
const bad = results.filter(r => !r.ok);
console.log(`\n${results.length - bad.length}/${results.length} passed`);
process.exit(bad.length ? 1 : 0);
