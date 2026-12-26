// BORDERLINE — THE VIEW, LOOKED AT (docs/borderline.md "THE CAMERA"): a country's question, its reveal (a wrong pick) and its capital, on the lab's page at a real phone's size, each country opened by its own link (after the lab's `visit()` the far
// borders are missing). Needs only scripts/serve.mjs. `--qs wide=0` = the view before it.
//   node tests/integration/borderline-view-shots.mjs "<chrome>" --out <folder> [--base http://localhost:5273] [--sizes 402x700,375x667] [--countries a,b] [--shots q,wrong,right,cap,drop] [--looks hologram] [--qs wide=0] [--tag after] [--dsf 2]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, list = (k, d) => opt(k, d).split(',').filter(Boolean), BASE = opt('base', 'http://localhost:5273'), OUT = opt('out', '.'), TAG = opt('tag', 'after'), SHOTS = list('shots', 'q,wrong,cap'); mkdirSync(OUT, { recursive: true });
export const TWELVE = 'qatar,slovenia,lebanon,rwanda,togo,montenegro,kuwait,gambia,elsalvador,lesotho,belgium,armenia';
const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: [], protocolTimeout: 300_000 }), jobs = list('sizes', '402x700').flatMap(z => list('looks', 'hologram').flatMap(l => list('countries', TWELVE).map(c => [z, l, c]))); let n = 0, bad = 0;
await Promise.all([0, 1, 2].map(async () => {
  while (jobs.length) {
    const [z, look, c] = jobs.shift(), [w, h] = z.split('x').map(Number), ctx = await b.createBrowserContext(), p = await ctx.newPage(), ev = f => p.evaluate(f); p.on('pageerror', e => { bad++; console.log('RED', c, e.message); }); await p.setViewport({ width: w, height: h, deviceScaleFactor: Number(opt('dsf', 2)), isMobile: true, hasTouch: true });
    await p.goto(`${BASE}/borderline-lab?country=${c}&part=world&stops=1&seed=a&sound=0&look=${look}&${opt('qs', '')}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction("document.body.dataset.ready === '1' && window.__bl.loaded() && !document.querySelector('.bl-warm')", { timeout: 60_000 }); await ev('document.fonts.ready.then(() => 1)'); await p.addStyleTag({ content: '.bl-lab { display: none !important; }' });
    const shot = async k => { await new Promise(r => setTimeout(r, 750)); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => { window.__bl.draw(); r(); }))); await p.screenshot({ path: join(OUT, `${c}-${k}-${z}${look === 'hologram' ? '' : `-${look}`}-${TAG}.png`) }); n++; }, to = (ph, q, ms) => p.evaluate((a, q_, m) => { if (!__bl.until(a, q_)) throw new Error(`never at ${a}`); if (m) __bl.play(m); }, ph, q, ms);
    await ev('__bl.play(1); __bl.go(1)'); if (SHOTS.includes('drop')) for (const at of [300, 900, 1300, 1700]) { await to('drop', null, at === 300 ? 300 : 0); if (at > 300) await p.evaluate(m => { const r = __bl.run(); __bl.play(Math.max(1, m - (__bl.clock() - r.at))); }, at); await shot(`drop${at}`); }
    await to('q', 0, 1200); if (SHOTS.includes('q')) await shot('1q'); const right = SHOTS.includes('right'); await p.evaluate(r => { const a = __bl.ask(); __bl.answer(r ? a.right : (a.right + 1) % 4); }, right); await to('tell', 0, 1500); if (right || SHOTS.includes('wrong')) await shot(right ? '2right' : '2wrong');
    if (SHOTS.includes('cap')) { await to('q', 1, 900); await shot('3cap'); } await ctx.close();
  }
})); await b.close(); console.log(`${n} pictures in ${OUT}${bad ? `, ${bad} RED` : ''}`); process.exit(bad ? 1 : 0);
