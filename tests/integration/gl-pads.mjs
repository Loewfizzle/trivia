// GLOW WORDS — THE PAD TEST (THE PAD MACHINE, the owner, Dec 21: "no pad smaller — and no gap narrower — than today's tiles at ANY phone
// size"; docs/glow.md "THE PAD MACHINE"). Measures the 16 pads + their gaps on the preview (no Firebase — the server's pure judge in the page,
// the fixed test grid) at every size the owner named, in CSS px (= pt):
//   E2E_BASE=http://localhost:<port> node gl-pads.mjs "<browser>" [--write <json>] [--check <json>] [--look day]
//     --write  records the table (how the BEFORE numbers were made: this script against a worktree of the commit before THE PAD MACHINE —
//              the fixture tests/fixtures/gl-pads-before.json; the tiles there = `.gl-face`, the same class the pads keep)
//     --check  fails any size whose pad (width + height) or gap (across + down) is under the fixture's
// The pure side of the same rule: tests/glow-pad.test.mjs (fit.js against the fixture, every size).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

export const SIZES = [[375, 667], [375, 548], [390, 844], [390, 664], [393, 852], [402, 874], [430, 932], [430, 746], [1440, 900]];
const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const LOOKS = arg('--look') ? [arg('--look')] : ['night', 'day'];
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'] });
const rows = {};
for (const look of LOOKS) for (const [w, h] of SIZES) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/tests/integration/glow-preview.html?view=run&found=3&look=${look}`, 'gl-pads'), { waitUntil: 'load' });
  await p.waitForFunction('document.body.dataset.ready', { timeout: 30000 });
  await new Promise(r => setTimeout(r, 300));   // (a fit's ResizeObserver lands on the next frames — read after it)
  const m = await p.evaluate(() => {
    const c = [...document.querySelectorAll('.gl-face')].map(e => e.getBoundingClientRect());
    const a = c[0], r = c[1], d = c[4];
    const xs = c.map(x => x.width), ys = c.map(x => x.height);
    const gx = [], gy = [];
    for (let i = 0; i < 16; i++) { if (i % 4 < 3) gx.push(c[i + 1].left - c[i].right); if (i < 12) gy.push(c[i + 4].top - c[i].bottom); }
    return { cellW: Math.min(...xs), cellH: Math.min(...ys), gapX: Math.min(...gx), gapY: Math.min(...gy),
      top: Math.min(...c.map(x => x.top)), bottom: Math.max(...c.map(x => x.bottom)), left: a.left, right: Math.max(...c.map(x => x.right)),
      scroll: document.scrollingElement.scrollHeight > innerHeight + 1, r, d };
  });
  delete m.r; delete m.d;
  const k = `${w}x${h}`;
  const row = Object.fromEntries(Object.entries(m).map(([n, v]) => [n, typeof v === 'number' ? Math.round(v * 100) / 100 : v]));
  rows[look] = rows[look] || {};
  rows[look][k] = row;
  console.log(look.padEnd(6), k.padEnd(9), `pad ${row.cellW.toFixed(2)} x ${row.cellH.toFixed(2)}`, `gap ${row.gapX.toFixed(2)} / ${row.gapY.toFixed(2)}`, `pads y ${row.top.toFixed(0)}–${row.bottom.toFixed(0)} of ${h}`);
  await ctx.close();
}
await b.close();
const W = arg('--write');
if (W) { writeFileSync(W, JSON.stringify({ made: 'tests/integration/gl-pads.mjs against the commit before THE PAD MACHINE (16973427) — the preview, &view=run, no safe areas', rows }, null, 2) + '\n'); console.log('wrote', W); }
const C = arg('--check');
if (C) {
  const before = JSON.parse(readFileSync(C, 'utf8')).rows;
  let bad = 0;
  console.log('\nlook   size      today → new pad (pt)       today → new gap (pt)');
  for (const [look, R] of Object.entries(rows)) for (const [k, n] of Object.entries(R)) {
    const o = (before[look] || before.night || {})[k];
    if (!o) { console.log('FAIL', look, k, 'no BEFORE row'); bad++; continue; }
    const okSq = Math.min(n.cellW, n.cellH) >= Math.min(o.cellW, o.cellH) - 0.01, okGap = Math.min(n.gapX, n.gapY) >= Math.min(o.gapX, o.gapY) - 0.01;
    console.log(`${okSq && okGap ? 'ok  ' : 'FAIL'} ${look.padEnd(6)} ${k.padEnd(9)} ${Math.min(o.cellW, o.cellH).toFixed(2)} → ${Math.min(n.cellW, n.cellH).toFixed(2)}`.padEnd(48), `${Math.min(o.gapX, o.gapY).toFixed(2)} → ${Math.min(n.gapX, n.gapY).toFixed(2)}`, n.scroll ? 'SCROLLS' : '');
    if (!okSq || !okGap || n.scroll) bad++;
  }
  console.log(bad ? `\n${bad} size(s) FAIL` : '\nevery size: the pad + the gap at least today\'s, no page scroll');
  process.exitCode = bad ? 1 : 0;
}
