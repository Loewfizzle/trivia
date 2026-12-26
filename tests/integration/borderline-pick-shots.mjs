// BORDERLINE — "YOUR PICK" ON THE FIVE STATES, LOOKED AT: Arkansas for Louisiana, Indiana for Kentucky, alone (as in the daily and solo) and in a match with everybody's tags. Needs only scripts/serve.mjs.
//   node tests/integration/borderline-pick-shots.mjs "<chrome>" --out <folder> [--base http://localhost:5273] [--sizes 402x700] [--looks ice,hologram] [--pairs LA:AR,KY:IN] [--qs aside=0] [--tag after] [--only solo,match]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRoom } from '../../js/games/borderline/match/room.js';
import { deckOf } from '../../js/games/borderline/match/logic.js';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, list = (k, d) => opt(k, d).split(','), BASE = opt('base', 'http://localhost:5273'), OUT = opt('out', '.'), TAG = opt('tag', 'after'); mkdirSync(OUT, { recursive: true });
/** a room whose five states hold that one → [its seed, which of the five] */
const seedOf = (key, not) => { for (let n = 0; n < 2000; n++) { const r = createRoom({ people: Array.from({ length: 8 }, (_, i) => ({ uid: `p${i}`, name: `P${i}`, color: 'cyan' })), seed: `v${n} 1`, matchId: 'lab1', used: {}, settings: { what: 'full' }, now: 1e12 }), five = deckOf(r.game).states.map(s => s.key), i = five.indexOf(key); if (i >= 0 && !five.includes(not)) return [`v${n}`, i]; } throw new Error(key); };
const b = await puppeteer.launch({ executablePath: A[0], headless: true, protocolTimeout: 300_000 }), jobs = list('sizes', '402x700').flatMap(z => list('looks', 'ice,hologram').flatMap(l => list('pairs', 'LA:AR,KY:IN').flatMap(q => list('only', 'solo,match').map(how => [z, l, q.split(':'), how])))); let bad = 0, n = 0;
await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) {
  const [z, look, [asked, mine], how] = j, [width, height] = z.split('x').map(Number), ctx = await b.createBrowserContext(), p = await ctx.newPage(); p.on('pageerror', e => { bad++; console.log('RED', e.message); }); await p.setViewport({ width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const more = `sound=0&look=${look}&${opt('qs', '')}`;
  if (how === 'match') { const [seed, i] = seedOf(asked, mine); await p.goto(`${BASE}/borderline-lab?room=8&at=states&seed=${seed}&tell=${i}&mine=${mine}&${more}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction("document.body.dataset.ready === '1'", { timeout: 90_000 }); }
  else {
    await p.goto(`${BASE}/borderline-lab?part=america&seed=a&state=${asked}&${more}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction("document.body.dataset.ready === '1' && window.__bl.loaded()", { timeout: 60_000 }); await p.evaluate('document.fonts.ready.then(() => 1)');
    await p.evaluate(async (a, m) => { const s = __bl, { toldAt } = await import('/js/games/borderline/stop.js'); s.play(1); s.go(1); if (!s.until('find')) throw new Error('never at find'); s.play(400); const r = s.run(); r.states.forEach((q, i) => { s.name(i); s.put(q.key === a ? m : q.key); }); s.lock(); if (!s.until('show')) throw new Error('never at show'); s.play(toldAt(r, r.states.findIndex(q => q.key === a)) + 1100); }, asked, mine);
  }
  await p.addStyleTag({ content: '.bl-lab { display: none !important; }' }); await new Promise(r => setTimeout(r, 900)); await p.screenshot({ path: join(OUT, `pick-${asked}-${mine}-${how}-${look}-${z}-${TAG}.png`) }); n++; await ctx.close();
} })); await b.close(); console.log(`${n} pictures`); process.exit(bad ? 1 : 0);
