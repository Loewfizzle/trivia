// BORDERLINE — PICTURES OF WHAT FRIENDS PICKED + THE SCOREBOARD (docs/borderline.md "A MATCH"): the lab's room standing where it is asked to (/borderline-lab?room=N&at=reveal|states|final, no server).
//   node tests/integration/borderline-picks-shots.mjs "<chrome>" --out <folder> [--base http://localhost:5273] [--sizes 402x700,375x667] [--looks hologram,…] [--only "room=4&at=reveal,room=8&at=states&seed=x"] [--jobs 3] [--wait 900]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, list = (k, d) => opt(k, d).split(',').filter(Boolean), BASE = opt('base', 'http://localhost:5273'), OUT = opt('out', '');
const SCENES = list('only', 'room=2&at=reveal,room=4&at=reveal,room=8&at=reveal,room=8&at=reveal&picks=one,room=4&at=states,room=8&at=states,room=2&at=final,room=8&at=final,room=4&at=final&picks=tie,room=4&at=final&gone=1,room=8&at=final&picks=none'), jobs = [];
if (!OUT) { console.error('--out <folder>'); process.exit(2); } mkdirSync(OUT, { recursive: true });
for (const size of list('sizes', '402x700')) for (const look of list('looks', 'hologram')) for (const s of SCENES) jobs.push({ size, look, s });
const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] }); let bad = 0;
async function one({ size, look, s }) {
  const [width, height] = size.split('x').map(Number), ctx = await b.createBrowserContext(), p = await ctx.newPage(), name = `${s.replace(/seed=/, '').replace(/(room|at|picks|tell)=/g, '').replace(/gone=1/, 'left').replace(/&/g, '-')}-${look}-${size}`; p.on('pageerror', e => { bad++; console.log(name, 'PAGE ERROR', e.message); });
  await p.setViewport({ width, height, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); await p.goto(`${BASE}/borderline-lab?${/seed=/.test(s) ? '' : 'seed=a&'}${s}&look=${look}&sound=0`); await p.waitForFunction('document.body.dataset.ready === "1"', { timeout: 90000, polling: 50 }); await new Promise(r => setTimeout(r, s.includes('final') ? 3400 : Number(opt('wait', 900)))); await p.screenshot({ path: `${OUT}/${name}.png` }); await ctx.close();
}
await Promise.all(Array.from({ length: Number(opt('jobs', 3)) }, async () => { for (let j; (j = jobs.shift());) await one(j).catch(e => { bad++; console.log(JSON.stringify(j), e.message); }); })); await b.close(); console.log(bad ? `${bad} WRONG` : 'ALL TAKEN'); process.exit(bad ? 1 : 0);
