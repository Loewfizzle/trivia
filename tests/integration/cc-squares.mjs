// COAST CLEAR — THE SQUARE TEST (THE RADAR, the owner, Dec 20: "no square may be smaller — or its gap narrower — than today's at ANY phone
// size"; docs/coastclear.md "THE RADAR"). Measures the board's squares + gaps on the preview (no Firebase — the fake judge, a fixed test board)
// at every size the owner named, in CSS px (= pt):
//   E2E_BASE=http://localhost:<port> node cc-squares.mjs "<browser>" [--write <json>] [--check <json>]
//     --write  records the table (how the BEFORE numbers were made: this script against a worktree of the commit before THE RADAR — the
//              fixture tests/fixtures/cc-squares-before.json)
//     --check  fails any size whose square (width + height) or gap (across + down) is under the fixture's
// The pure side of the same rule: tests/cc-radar.test.mjs (fit.js against the fixture, every size).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

export const SIZES = [[375, 667], [375, 548], [390, 844], [390, 664], [393, 852], [402, 874], [430, 932], [430, 746], [1440, 900]];
const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'] });
const rows = {};
for (const [w, h] of SIZES) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/tests/integration/coastclear-preview.html?toggle=0&state=mid`, 'cc-squares'), { waitUntil: 'load' });
  await p.waitForFunction('window.__coastclear && window.__coastclear.ready()', { timeout: 30000 });
  await p.waitForFunction('document.fonts ? document.fonts.status === "loaded" : true', { timeout: 10000 });
  await new Promise(r => setTimeout(r, 400));   // (the fit's ResizeObserver lands on the next frames — read after it)
  const m = await p.evaluate(() => {
    const c = [...document.querySelectorAll('.cc-cell')].map(e => e.getBoundingClientRect());
    const a = c[0], r = c[1], d = c[9];
    return { cell: Math.min(a.width, a.height), cellW: a.width, cellH: a.height, gapX: r.left - a.right, gapY: d.top - a.bottom,
      top: Math.min(...c.map(x => x.top)), bottom: Math.max(...c.map(x => x.bottom)), left: a.left, right: Math.max(...c.map(x => x.right)) };
  });
  const k = `${w}x${h}`;
  rows[k] = Object.fromEntries(Object.entries(m).map(([n, v]) => [n, Math.round(v * 100) / 100]));
  console.log(k.padEnd(9), `square ${rows[k].cellW.toFixed(2)} x ${rows[k].cellH.toFixed(2)}`, `gap ${rows[k].gapX.toFixed(2)} / ${rows[k].gapY.toFixed(2)}`, `board y ${rows[k].top.toFixed(0)}–${rows[k].bottom.toFixed(0)} of ${h}`);
  await ctx.close();
}
await b.close();
const W = arg('--write');
if (W) { writeFileSync(W, JSON.stringify({ made: 'tests/integration/cc-squares.mjs against the commit before THE RADAR (7b91b928) — the preview, &state=mid, no safe areas', rows }, null, 2) + '\n'); console.log('wrote', W); }
const C = arg('--check');
if (C) {
  const before = JSON.parse(readFileSync(C, 'utf8')).rows;
  let bad = 0;
  console.log('\nsize      today → new square (pt)    today → new gap (pt)');
  for (const [k, n] of Object.entries(rows)) {
    const o = before[k];
    if (!o) { console.log('FAIL', k, 'no BEFORE row'); bad++; continue; }
    const okSq = Math.min(n.cellW, n.cellH) >= Math.min(o.cellW, o.cellH) - 0.01, okGap = Math.min(n.gapX, n.gapY) >= Math.min(o.gapX, o.gapY) - 0.01;
    console.log(`${okSq && okGap ? 'ok  ' : 'FAIL'} ${k.padEnd(9)} ${Math.min(o.cellW, o.cellH).toFixed(2)} → ${Math.min(n.cellW, n.cellH).toFixed(2)}`.padEnd(42), `${Math.min(o.gapX, o.gapY).toFixed(2)} → ${Math.min(n.gapX, n.gapY).toFixed(2)}`);
    if (!okSq || !okGap) bad++;
  }
  console.log(bad ? `\n${bad} size(s) FAIL` : '\nevery size: the square + the gap at least today\'s');
  process.exitCode = bad ? 1 : 0;
}
