// BORDERLINE — WHERE THE FRIENDS' TAGS STAND ON THE FIVE STATES (js/games/borderline/match/picks.js; docs/borderline.md "A MATCH"), on the real map: the lab's room of eight stands at a state that is being told, and hundreds of made-up answers are put on it.
// Two rows of tags never touch · no line goes over the asked state, no tag stands on it · a row whose middle is not on its own state has a line (unless it covers all of that state) · nobody's own tag.
//   node tests/integration/borderline-tags-checks.mjs "<chrome>" [--base http://localhost:5273] [--seeds a,b,…] [--times 60] [--jobs 5]
import puppeteer from './kit/puppeteer.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, BASE = opt('base', 'http://localhost:5273'), TIMES = Number(opt('times', 60)), jobs = [];
for (const size of ['375x667', '402x700']) for (const seed of opt('seeds', 'a,b,c').split(',')) for (let tell = 0; tell < 5; tell++) jobs.push({ size, seed, tell });
const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] }); let bad = 0, laid = 0, groups = 0, lines = 0, slow = 0, ms = 0, pages = 0; const kinds = {}, all = jobs.length;
/** in the page: made-up answers of seven people, near the asked state as people are, put on the map by the match's own code */
const work = times => {
  const { M, R } = window.__blRoom, s = M.stage, r = s.run(), t = s.clock(), P = M.picks(), usa = s.usa(), info = s.usaInfo().states, five = r.states.map(q => q.key), out = { laid: 0, groups: 0, lines: 0, slow: 0, ms: 0, wrong: [] };
  const i = [0, 1, 2, 3, 4].findLast(q => t - r.at >= q * 2000 && document.querySelector('.bl-stands')) ?? 0, asked = five[i]; let x = 99; const dice = () => (x = (x * 48271) % 2147483647) / 2147483647, near = Object.keys(info).filter(k => k !== asked).sort((a, c) => Math.hypot(info[a].label[0] - info[asked].label[0], info[a].label[1] - info[asked].label[1]) - Math.hypot(info[c].label[0] - info[asked].label[0], info[c].label[1] - info[asked].label[1]));
  for (let n = 0; n < times; n++) {
    const wide = [3, 6, 12, 47][n % 4], res = {}; for (const u of R.people.map(p => p.uid)) { const put = ['', '', '', '', '']; put[i] = near[Math.floor(dice() * wide)]; res[u] = { a: put.join(), r: 0 }; }
    const g = { ...R.game, matchId: `made ${n}`, res: { ...R.game.res, 10: res } }, t0 = performance.now(); P.paint(g, r, t); P.paint(g, r, t); const took = performance.now() - t0; out.ms += took; out.slow = Math.max(out.slow, took);
    const box = P.ground, G = [...box.querySelectorAll('.bl-stand')].map(e => { const [, X, Y] = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(e.style.transform), c = e.children.length, w = parseFloat(e.style.width), rows = Math.ceil(c / 4), H = rows * 17 + (rows - 1) * 2; return { key: e.dataset.key, x: +X, y: +Y, w, h: H, say: e.textContent }; }), L = [...box.querySelectorAll('.bl-stand-line')].map(e => { const [, X, Y] = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(e.style.transform), a = Number(/rotate\((-?[\d.]+)rad/.exec(e.style.transform)[1]); return { key: e.dataset.key, x: +X, y: +Y, a, w: parseFloat(e.style.width) }; });
    if (!G.length) continue; out.laid++; out.groups += G.length; out.lines += L.length; const say = (what, q) => out.wrong.push([what, asked, q.key, n, Math.round(q.x), Math.round(q.y), G.length].join(' '));
    for (const q of G) {
      if (/YOU/.test(q.say)) say('mine', q); for (const o of G) if (o !== q && q.x < o.x + o.w + 1 && o.x < q.x + q.w + 1 && q.y < o.y + o.h + 1 && o.y < q.y + q.h + 1) { say('touch', q); break; }
      let on = false; for (let a = 0; a <= 12; a++) for (let c = 0; c <= 4; c++) if (usa.isOn(asked, q.x + q.w * a / 12, q.y + q.h * c / 4)) on = true; if (on) say('on-asked', q);
      const l = L.find(o => o.key === q.key); if (!l && ![[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].some(([a, c]) => usa.isOn(q.key, q.x + q.w / 2 + a, q.y + q.h / 2 + c))) say('no-line', q); if (l && [[-1, 0], [1, 0], [0, -1], [0, 1]].every(([a, c]) => usa.isOn(q.key, q.x + q.w / 2 + a, q.y + q.h / 2 + c))) say('needless', q);
      if (l) { const ex = l.x + Math.cos(l.a) * l.w, ey = l.y + Math.sin(l.a) * l.w; if (ex > q.x && ex < q.x + q.w && ey > q.y && ey < q.y + q.h) say('hidden-line', q); if (l.w < 3) say('no-length', q); for (let d = 0; d <= l.w; d += 2) { const px = l.x + Math.cos(l.a) * d, py = l.y + Math.sin(l.a) * d; if (px > q.x && px < q.x + q.w && py > q.y && py < q.y + q.h) continue; if (usa.isOn(asked, px, py)) { say('line-over', q); break; } } }
    }
  }
  return out;
};
async function one({ size, seed, tell }) {
  const [width, height] = size.split('x').map(Number), ctx = await b.createBrowserContext(), p = await ctx.newPage(); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', e.message); }); await p.setViewport({ width, height, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.goto(`${BASE}/borderline-lab?seed=${seed}&room=8&at=states&tell=${tell}&sound=0`); await p.waitForFunction('document.body.dataset.ready === "1"', { timeout: 90000, polling: 50 }); await new Promise(r => setTimeout(r, 300)); const o = await p.evaluate(work, TIMES); await ctx.close(); pages++;
  laid += o.laid; groups += o.groups; lines += o.lines; slow = Math.max(slow, o.slow); ms += o.ms; if (!o.laid) { bad++; console.log('NOTHING LAID', size, seed, tell); } for (const w of o.wrong) { const k = w.split(' ')[0]; kinds[k] = (kinds[k] || 0) + 1; bad++; if (kinds[k] <= 6) console.log(size, seed, tell, w); }
}
await Promise.all(Array.from({ length: Number(opt('jobs', 5)) }, async () => { for (let j; (j = jobs.shift());) await one(j).catch(e => { bad++; console.log(JSON.stringify(j), e.message); }); })); await b.close();
console.log(`${pages} of ${all} pages, ${laid} times laid, ${groups} rows of tags, ${lines} lines, ${(ms / Math.max(1, laid)).toFixed(1)} ms each, the slowest ${slow.toFixed(1)} ${JSON.stringify(kinds)}`); console.log(bad ? `${bad} RED` : 'ALL OK'); process.exit(bad || pages < all ? 1 : 0);
