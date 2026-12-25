// BORDERLINE — THE SPIN, COUNTED ON THE PICTURE (docs/borderline.md "THE CASINO SPIN"): the real page, its clock by hand; every 100 ms the frame is drawn twice, with the spin's lights and
// without, and read back from the canvas: a country is CLEARLY LIT when it has a light of its own (not a neighbour's glow) and most of its own pixels differ strongly between the two.
//   node tests/integration/borderline-spin.mjs "<chrome>" [--base http://localhost:5273] [--looks a,b] [--seeds a,b,c] [--kinds first,hop,last] [--out <folder>: one picture every 100 ms] [--json <file>] [--what africa,asia,europe,americas: a CONTINENT's spins, which fill the page (OPTIONS 1): never more of the land lit than casino.js allows on the whole globe, never more of the page than a tenth]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
const BASE = opt('base', 'http://localhost:5273'), OUT = opt('out', ''), LOOKS = opt('looks', 'hologram,aurora,candy,blackout,sunrise,ice').split(','), SEEDS = opt('seeds', 'a,b').split(','), KINDS = opt('kinds', 'first,hop,last').split(','), WHAT = opt('what', '').split(',').filter(Boolean);
if (OUT) mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: [] });
const mine = u => /^(data|blob|about):/.test(u) || (u.startsWith(BASE) && !/\/api\//.test(u) && new URL(u).pathname !== '/') || /^https:\/\/(cdn\.jsdelivr\.net\/npm\/three@|fonts\.(googleapis|gstatic)\.com\/)/.test(u);

/** in the page: what the picture shows now → { n: countries clearly lit, share: how much of the visible land, land: how much of the globe's face is land } */
const COUNT = `(() => {
  const s = window.__bl, G = s.globe(), P = G.palette, gl = G.renderer.getContext(), W = G.canvas.width, H = G.canvas.height, v = s.view(), k = W / v.w;
  if (!window.__cells) { const w = s.world(), c = []; for (let la = -84; la < 84; la += 1) for (let lo = -180; lo < 180; lo += 1 / Math.max(0.2, Math.cos(la * Math.PI / 180))) { const o = (lo + 0.5) * Math.PI / 180, l = (la + 0.5) * Math.PI / 180, id = w.who(o, l); c.push([id, Math.cos(l) * Math.sin(o), Math.sin(l), Math.cos(l) * Math.cos(o)]); } window.__cells = c; }
  const by_ = () => Array.from({ length: 255 }, (_, i) => i + 1);
  const read = () => { const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
  s.draw(); const on = read(), keep = P.slice(), its = id => P[1024 + id * 4 + 3] > 100, lights = new Set([...by_()].filter(its)); P.fill(0); G.paint(); s.draw(); const off = read(); P.set(keep); G.paint(); s.draw();
  const by = new Map(); let land = 0, all = 0;
  for (const [id, x, y, z] of window.__cells) { const q = G.at([x, y, z]); if (!q || q[0] < 1 || q[0] > v.w - 1 || q[1] < 1 || q[1] > v.h - 1) continue; const e = G.eye().C, f = (x * e[0] + y * e[1] + z * e[2] - 1) / (Math.hypot(...e) - 1); if (f < 0.18) continue; all++; if (!id) continue; land++;
    const i = ((H - 1 - Math.round(q[1] * k)) * W + Math.round(q[0] * k)) * 4, d = Math.hypot(on[i] - off[i], on[i + 1] - off[i + 1], on[i + 2] - off[i + 2]); let r = by.get(id); if (!r) by.set(id, r = [0, 0]); r[0]++; if (d > 95) r[1]++; }
  let n = 0, lit = 0; const ids = []; for (const [id, [a, b]] of by) { lit += b; if (b / a >= 0.5 && lights.has(id)) { n++; ids.push(id); } } let px = 0; for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) { const i = (y * W + x) * 4; if (Math.hypot(on[i] - off[i], on[i + 1] - off[i + 1], on[i + 2] - off[i + 2]) > 95) px++; } return { n, page: px * 36 / (W * H), share: land ? lit / land : 0, land: all ? land / all : 0, seen: by.size, ids };
})()`;

const rows = {}, jobs = (WHAT.length ? WHAT : ['']).flatMap(w => LOOKS.flatMap(l => SEEDS.map(s => [l, s, w])));
async function one([look, seed, what]) {
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGE', String(e)));
  await p.setRequestInterception(true); p.on('request', r => (mine(r.url()) ? r.continue() : r.abort())); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(`${BASE}/borderline-lab?look=${look}&${what ? `solo=1&what=${what}&sound=0` : 'part=world'}&seed=${seed}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction("document.body.dataset.ready === '1' && window.__bl.loaded()", { timeout: 40000 });
  await p.evaluate(() => { window.__bl.play(1); window.__bl.go(0); });
  for (let i = 0; i < 5; i++) {
    const kind = i === 0 ? 'first' : i === 4 && !what ? 'last' : 'hop'; await p.evaluate(() => window.__bl.until('spin')); if (await p.evaluate(() => window.__bl.run().i) !== i) throw new Error(`stop ${i}`);
    if (KINDS.includes(kind) && !(kind === 'hop' && i > 2)) {
      const ms = { first: 3500, hop: what ? 1700 : 1900, last: 2800 }[kind], id = `${what ? `${what}/` : ''}${look} ${kind}`; let ids = new Set(); rows[id] ||= [];
      const row = []; for (let t = 100; t < ms; t += 100) { await p.evaluate(T => { const r = window.__bl.run(), d = r.at + T - r.last; if (d > 1) window.__bl.play(d); }, t); const r = await p.evaluate(COUNT); const fresh = r.ids.filter(x => !ids.has(x)).length; ids = new Set(r.ids); row.push({ t, n: r.n, page: r.page, share: r.share, land: r.land, seen: r.seen, fresh }); if (OUT && seed === SEEDS[0] && i !== 2) await p.screenshot({ path: join(OUT, `${look}-${kind}-${String(t).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 85, clip: { x: 0, y: 100, width: 390, height: 460 } }); }
      rows[id].push({ seed, i, row }); if (OUT && seed === SEEDS[0] && i !== 2) for (const [j, w] of [60, 100, 200].entries()) { await p.evaluate(() => window.__bl.until('look')); await p.evaluate(m => window.__bl.play(m), w); await p.screenshot({ path: join(OUT, `${look}-${kind}-land${j}.jpg`), type: 'jpeg', quality: 85, clip: { x: 0, y: 100, width: 390, height: 460 } }); }
    }
    for (const q of [0, 1]) { await p.evaluate(k => { window.__bl.until('q', k); window.__bl.answer(window.__bl.ask().right); }, q); }
  }
  await ctx.close();
}
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
await browser.close();
if (WHAT.length) {
  let over = 0; console.log('continent / look      spin | clearly lit, storm: least middle most | of the land, most | of the page, most');
  for (const id of Object.keys(rows).sort()) { const kind = id.split(' ')[1], all = rows[id].flatMap(r => r.row.filter(x => x.t >= 200)), n = all.filter(x => (kind === 'first' ? x.t >= 100 && x.t <= 1550 : x.t >= 600 && x.t <= 800)).map(x => x.n).sort((a, b) => a - b), land = Math.max(...all.map(x => x.share)), page = Math.max(...all.map(x => x.page)); if (land > 0.4 || page > 0.1) over++; console.log(`${id.padEnd(28)} | ${String(n[0]).padStart(12)} ${String(n[n.length >> 1]).padStart(6)} ${String(n.at(-1)).padStart(4)} | ${(land * 100).toFixed(0).padStart(10)} % | ${(page * 100).toFixed(1).padStart(8)} %`); }
  if (opt('json', '')) writeFileSync(opt('json'), JSON.stringify(rows)); console.log(over ? `FAIL: ${over} spins over the limits` : 'ok: under 40 % of the land and a tenth of the page at every moment'); process.exit(over ? 1 : 0);
}
const STORM = { first: 1550, hop: 800, last: 1200 }, FROM = { first: 100, hop: 300, last: 300 }; let bad = 0;      // (the full storm: casino.js FULL; a middle or last spin begins close to the last stop, the globe is on the page after 0.3 s)
console.log('look / spin        storm: least  middle  most | lit land most | land in view least | under 12');
for (const id of Object.keys(rows).sort()) {
  const kind = id.split(' ')[1], storm = rows[id].flatMap(r => r.row.filter(x => x.t >= FROM[kind] && x.t <= STORM[kind])), n = storm.map(x => x.n).sort((a, b) => a - b), low = storm.filter(x => x.n < 12).length; if (low) bad++;
  console.log(`${id.padEnd(18)} ${String(n[0]).padStart(12)} ${String(n[n.length >> 1]).padStart(7)} ${String(n.at(-1)).padStart(5)} | ${(Math.max(...rows[id].flatMap(r => r.row.map(x => x.share))) * 100).toFixed(0).padStart(9)} % | ${(Math.min(...storm.map(x => x.land)) * 100).toFixed(0).padStart(14)} % | ${low} of ${storm.length}`);
  if (A.includes('--every')) for (const r of rows[id]) console.log(`   ${r.seed}${r.i}: ${r.row.map(x => x.n).join(' ')}`);
}
if (opt('json', '')) writeFileSync(opt('json'), JSON.stringify(rows));
console.log(bad ? `FAIL: ${bad} spins fall under 12` : 'ok: at least 12 clearly lit at every moment of every storm'); process.exit(bad ? 1 : 0);
