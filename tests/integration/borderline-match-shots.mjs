// BORDERLINE — PICTURES OF A MATCH (docs/borderline.md "A MATCH"): the lab's room (/borderline-lab?room=N, no server) walked through by hand, one page a look, several pages at once.
//   node tests/integration/borderline-match-shots.mjs "<chrome>" --out <folder> [--base http://localhost:5273] [--sizes 402x700,390x844,375x667] [--looks hologram,…] [--players 2,8] [--scenes think,mid,tell,gold,find,box,hurry,count,end,solo] [--seed a] [--jobs 4]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, list = (k, d) => opt(k, d).split(',').filter(Boolean);
const BASE = opt('base', 'http://localhost:5273'), OUT = opt('out', ''), SEED = opt('seed', 'a'), SCENES = list('scenes', 'think,mid,tell,gold,find,box,hurry,count,end,solo'), jobs = [];
if (!OUT) { console.error('--out <folder>'); process.exit(2); } mkdirSync(OUT, { recursive: true });
for (const size of list('sizes', '402x700')) for (const look of list('looks', 'hologram,aurora,candy,blackout,sunrise,ice')) { for (const n of list('players', '2,8')) if (SCENES.some(s => s !== 'solo')) jobs.push({ size, look, n }); if (SCENES.includes('solo')) jobs.push({ size, look, n: 'solo' }); }
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] }); let bad = 0;
async function one({ size, look, n }) {
  const [width, height] = size.split('x').map(Number), ctx = await browser.createBrowserContext(), p = await ctx.newPage(), tag = `${size}-${look}-${n}`; p.on('pageerror', e => { bad++; console.log(tag, 'PAGE ERROR', e.message); });
  await p.setViewport({ width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await p.goto(`${BASE}/borderline-lab?${n === 'solo' ? 'solo=1' : `room=${n}`}&look=${look}&seed=${SEED}&sound=0`); await p.waitForFunction('document.body.dataset.ready === "1" && window.__bl.here()', { timeout: 60000, polling: 50 });      // (every map first: the hand-driven clock leaves the page no moment to fetch one)
  await p.evaluate(() => { window.seek = (f, most = 120000) => { const s = window.__bl; for (let t = 0; t < most; t += 100) { if (f()) return true; s.play(100); } return false; }; window.G = () => window.__blRoom.R.game; window.P = () => window.__bl.run().phase; window.right = () => window.__bl.answer(window.__bl.ask().right); });
  const shot = async name => { await new Promise(r => setTimeout(r, 420)); await p.screenshot({ path: `${OUT}/${tag}-${name}.png` }); }, want = s => SCENES.includes(s), go = async (what, f, ...x) => { if (!await p.evaluate(f, ...x)) { bad++; console.log(tag, what, 'NEVER CAME', JSON.stringify(await p.evaluate(() => window.__bl.state()))); } };
  if (n === 'solo') {
    await p.evaluate(() => { window.__bl.play(20); document.querySelector('.bl-open .bl-start').click(); });      // (solo opens on its START screen)
    await go('the end', () => { const s = window.__bl; return window.seek(() => { const r = s.run(); if (r.phase === 'q') s.answer((r.i + r.q + r.j) % 3 ? s.ask().right : 0); if (r.phase === 'find') { for (const q of r.states.slice(0, 5)) if (r.find.put.includes(null)) s.put(q.key); s.lock(); } return r.phase === 'end'; }, 400000); }); await p.evaluate(() => window.__bl.play(1500)); await shot('solo-end'); await ctx.close(); return;
  }
  if (want('think')) { await go('think', () => window.seek(() => window.P() === 'q') && !!window.__bl.play(1000)); await shot('1-think'); }
  if (want('mid')) { await go('mid', () => window.seek(() => window.P() === 'q') && window.right() && !!window.__bl.play(1500)); await shot('2-mid'); }
  if (want('tell')) { await go('tell', () => window.seek(() => window.P() === 'q' && window.right(), 9000) || window.P() !== 'q'); await go('tell', () => window.seek(() => window.P() === 'tell') && !!window.__bl.play(1300)); await shot('3-tell'); }
  if (want('gold')) { await go('gold', () => window.seek(() => window.P() === 'q' && window.__bl.run().q === 1) && window.__bl.answer(0) && !!window.__bl.play(1800)); await shot('4-gold-wait'); await go('gold tell', () => window.seek(() => window.P() === 'tell') && !!window.__bl.play(1200)); await shot('5-gold-tell'); }
  if (want('find') || want('box') || want('hurry') || want('count')) {
    await go('the map', () => window.seek(() => { if (window.P() === 'q') window.right(); return window.P() === 'find'; }, 300000)); await p.evaluate(() => { const s = window.__bl, r = s.run(); s.play(4000); for (const q of r.states.slice(0, 3)) s.put(q.key); s.play(600); }); if (want('find')) await shot('6-find');
    if (want('box')) { await p.evaluate(() => { window.__bl.openBox(true); window.__bl.play(900); }); await shot('7-box'); await p.evaluate(() => { window.__bl.openBox(false); window.__bl.play(900); }); }
    if (want('hurry')) { await go('hurry', () => window.seek(() => window.G().last === 'p0', 60000) && !!window.__bl.play(1200)); await shot('8-hurry'); }
    if (want('count')) { await p.evaluate(() => { const s = window.__bl, r = s.run(); for (const q of r.states.slice(3)) s.put(q.key); s.play(200); s.lock(); s.play(200); }); await shot('9-map-wait'); await go('a state', () => window.seek(() => window.P() === 'show') && !!window.__bl.play(1300)); await shot('10-state-told'); await go('the counts', () => window.seek(() => /\/5/.test(document.querySelector('.bl-who').textContent)) && !!window.__bl.play(200)); await shot('11-counts'); }
  }
  if (want('end')) { await go('the end', () => window.seek(() => { if (window.P() === 'q') window.right(); if (window.P() === 'find') window.__bl.lock(); return window.G().phase === 'final'; }, 400000) && !!window.__bl.play(300)); await shot('12-end'); }
  await ctx.close();
}
const t0 = Date.now(); await Promise.all(Array.from({ length: Number(opt('jobs', 4)) }, async () => { for (let j; (j = jobs.shift());) await one(j).catch(e => { bad++; console.log(JSON.stringify(j), e.message); }); }));
await browser.close(); console.log(`${bad ? `${bad} WRONG` : 'ALL TAKEN'} in ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(bad ? 1 : 0);
