// BORDERLINE — WHERE THE ANSWER'S NAME STANDS WHEN SOMEBODY PICKED ANOTHER COUNTRY (docs/borderline.md "THE NAMES ON THE GLOBE"): all 147 countries x their three wrong picks, on the real page. It counts the reveals where a third
// of the name or more lies on the picked country, and the "your pick" labels that found no place. Two pages (--ab): are the places of ALL names the same, byte for byte?
//   node tests/integration/borderline-names.mjs "<chrome>" [--base http://localhost:5273] [--size 402x700] [--qs aside=0] [--ab http://localhost:5274]
import puppeteer from './kit/puppeteer.mjs';
const { STOPS } = await import('../../js/games/borderline/questions.js');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, SIZE = opt('size', '402x700').split('x').map(Number), BASE = opt('base', 'http://localhost:5273');
/** every reveal's places at `base` → { key: { on, size, lies: [share of the name on each pick's land], lost: [pick is in the picture, yet has no label], all: every name's place } } */
export async function places(browser, base, qs = '', size = SIZE, seed = 'near') {
  const list = STOPS.map(s => s.key), out = {}; await Promise.all([0, 1, 2].map(async () => {
    const p = await browser.newPage(); await p.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await p.goto(`${base}/borderline-lab?stops=1&part=world&sound=0&tier=0&seed=${seed}&${qs}`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 }); await p.evaluate(() => document.fonts.ready.then(() => 1)); while (list.length) {
      const k = list.shift(); out[k] = await p.evaluate(async key => {
        const S = window.__bl; await S.visit(key); S.go(0); if (!S.until('q', 0)) return null; S.play(300); const N = S.names(); while (N.job && !N.job.next().done); N.job = null; const o = N.out, G = o.grid, ids = N.wrong.map(n => S.world().country(n).id), b = o.name.b, cells = ids.map(() => 0), seen = ids.map(() => 0); let all = 0;
        G.id.forEach((v, q) => { const x = (q % G.w + 0.5) * 3, y = G.y0 + (Math.floor(q / G.w) + 0.5) * 3, i = ids.indexOf(v); if (i >= 0) seen[i]++; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) { all++; if (i >= 0) cells[i]++; } });
        return { on: o.name.on, size: o.name.size, wrong: N.wrong, lies: cells.map(c => c / Math.max(1, all)), lost: o.picks.map((q, i) => (!q && seen[i] > 6 ? 1 : 0)), all: JSON.stringify([o.name, o.picks, o.near]) };
      }, k);
    } await p.close();
  })); return out;
}
export const counted = R => { const bad = [], lost = []; for (const [k, r] of Object.entries(R)) r.lies.forEach((v, i) => { if (v >= 1 / 3) bad.push(`${k} on ${r.wrong[i]} (${Math.round(v * 100)} %)`); if (r.lost[i]) lost.push(`${k}: ${r.wrong[i]}`); }); return { bad, lost }; };
if (process.argv[1].endsWith('borderline-names.mjs')) {
  const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: [], protocolTimeout: 600000 }), R = await places(b, BASE, opt('qs', '')), C = counted(R); console.log(`${Object.keys(R).length} countries at ${SIZE.join('x')}: ${C.bad.length} of ${Object.keys(R).length * 3} reveals have a third of the name on the picked country: ${C.bad.join(' · ')}\n${C.lost.length} labels lost: ${C.lost.join(' · ')}; size: ${[40, 34, 33, 28].map(s => Object.values(R).filter(r => r.size === s).length).join(' / ')}`);
  if (!/aside=0/.test(opt('qs', ''))) { const fine = Object.keys(R).length === STOPS.length && C.bad.length <= 2 && C.lost.length <= Number(opt('lost', 0)); console.log(`${fine ? 'ok  ' : 'FAIL'} at most 2 names on the picked country, no label lost`); if (!fine) process.exitCode = 1; }
  if (opt('ab', '')) { const Q = await places(b, opt('ab', ''), ''), other = Object.keys(R).filter(k => R[k].all !== Q[k].all); console.log(`${other.length ? 'FAIL' : 'ok  '} the same places as ${opt('ab', '')}: ${Object.keys(R).length - other.length} of ${Object.keys(R).length} ${other.slice(0, 12).join(' ')}`); if (other.length) process.exitCode = 1; }
  await b.close();
}
