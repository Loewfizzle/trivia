// BORDERLINE — which neighbours' names each country's reveal writes on the map, read off the REAL page at three phone sizes (the lab, on this PC). The ones that a deal does not keep apart anyway (questions.js#clash) =
// api/_lib/borderline-near.js (docs/borderline.md "THE DAILY"). Run it after a change to names.js, to the camera or to the country list; it JOINS what it reads with what stands there (a phone may still have the old page):
//   node scripts/serve.mjs 5273   +   node tests/integration/borderline-near.mjs "<browser>" [--base http://localhost:5273] [--qs wide=0] [--write 1] [--new 1 (without what stands there)] [--json <file>]
import puppeteer from './kit/puppeteer.mjs';
import fs from 'node:fs';
const { STOPS, clash } = await import('../../js/games/borderline/questions.js'), { NAMED } = await import('../../api/_lib/borderline-near.js'), FILE = new URL('../../api/_lib/borderline-near.js', import.meta.url);
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, BASE = opt('base', 'http://localhost:5273'), b = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'], protocolTimeout: 600000 }), read = {}; let bad = 0;
await Promise.all([[390, 844], [430, 932], [375, 667]].map(async ([w, h]) => {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.goto(`${BASE}/borderline-lab.html?stops=1&part=world&sound=0&tier=0&seed=near&${opt('qs', '')}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 }); await p.evaluate('document.fonts.ready.then(() => 1)');
  for (const s of STOPS) {
    const r = await p.evaluate(async k => { const S = window.__bl; await S.visit(k); S.go(0); if (!S.until('q', 0)) return null; S.play(2500); const n = S.names(); return n && n.out ? n.out.near.flat().filter(Boolean).map(x => x.name) : null; }, s.key).catch(e => String(e).slice(0, 80));
    if (!Array.isArray(r)) { bad++; console.log('RED', w, s.key, r); continue; } for (const n of r) (read[s.key] ||= new Set()).add(n);
  }
  await ctx.close(); console.log(w, 'done');
})); await b.close();
const by = new Map(STOPS.map(s => [s.name, s])), of = s => [...(read[s.key] || [])].map(n => by.get(n)).filter(x => x && !clash(s, x) && !clash(x, s)).map(x => x.key), count = L => Object.values(L).reduce((n, l) => n + l.length, 0), now = Object.fromEntries(Object.entries(NAMED).map(([k, l]) => [k, l.split(' ')])), fresh = {}, all = {};
for (const s of STOPS) { const f = of(s).sort(), j = [...new Set([...(opt('new', '') ? [] : now[s.key] || []), ...f])].sort(); if (f.length) fresh[s.key] = f; if (j.length) all[s.key] = j; }
console.log(`there now ${count(now)} pairs · read ${count(fresh)} · together ${count(all)}`); if (opt('json', '')) fs.writeFileSync(opt('json'), JSON.stringify(all));
if (opt('write', '') && !bad) {
  const src = fs.readFileSync(FILE, 'utf8'), head = src.slice(0, src.indexOf('export const NAMED')), keys = [...Object.keys(NAMED), ...STOPS.map(s => s.key)].filter((k, i, l) => all[k] && l.indexOf(k) === i), rows = ['']; for (const k of keys) { const t = `${k}: '${all[k].join(' ')}',`; if (rows[rows.length - 1].length + t.length > 176) rows.push(''); rows[rows.length - 1] += `${rows[rows.length - 1] ? ' ' : '  '}${t}`; }
  fs.writeFileSync(FILE, `${head}export const NAMED = Object.freeze({\n${rows.join('\n')}\n});\n`); console.log('written');
}
process.exit(bad ? 1 : 0);
