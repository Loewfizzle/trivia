// GLOW WORDS ANY TIME — THE STRIP UNDER A SHORT PAGE (the owner, Dec 27 — docs/glow.md "ANY TIME"; js/games/glowany/view.js#paintFoot): an iPhone's home-screen app can end its page one
// status bar short of the screen (812 of 874). What shows below that line is the page's own colour: it must be the foot of what is on the screen — the machine's, or the dark over it.
//   node tests/integration/glowany-foot.mjs "<chromium>" [outDir] [--base=http://localhost:5173] [--looks=night,day]     (glowany-preview.html: the real screen, no emulator)
// 402 x 874 with a window of 812, night + day: a round · between two rounds · the next round · the end of a match, seen coming and after a refresh · a look change on it · REMATCH · a run
// alone at its end · a look change on it · PLAY AGAIN · leaving. Each: the strip = the colour of the screen's last rows (read off the picture) = the machine's foot under the cover's OWN css
// colour; and the page is never stretched to the screen's bottom (that cut buttons off on Dec 23). NO CLAIM about a real iPhone is made here: Chromium is given the numbers of one.
import { mkdirSync } from 'node:fs';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { planned } from './kit/planned.mjs';
const A = process.argv.slice(2), opt = (k, d) => (A.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3), BASE = opt('base', process.env.E2E_BASE || 'http://localhost:5173'), OUT = A[1] && !A[1].startsWith('--') ? A[1] : '', LOOKS = opt('looks', 'night,day').split(',');
const SLOW = Number(process.env.SLOW || 1), W = 402, SCREEN = 874, WIN = 812;
guardUrl(BASE, 'glowany-foot.mjs'); if (OUT) mkdirSync(OUT, { recursive: true });
let bad = 0, n = 0; const ok = (v, what) => { n++; if (!v) bad++; console.log(`  ${v ? 'ok  ' : 'FAIL'} ${what}`); };
planned('glowany-foot', LOOKS.length * 29, () => n);
const sleep = ms => new Promise(r => setTimeout(r, ms)), hex = c => c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--no-sandbox'] });

async function open(query, look) {
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage(); p.on('pageerror', e => ok(false, `an error on the page: ${e.message}`));
  await p.setViewport({ width: W, height: WIN, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const cdp = await p.createCDPSession(); await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: WIN, deviceScaleFactor: 2, mobile: true, screenWidth: W, screenHeight: SCREEN });
  await p.goto(`${BASE}/tests/integration/glowany-preview.html?look=${look}&safe=1&${query}`, { waitUntil: 'load' }); await p.waitForFunction('window.__ready && window.__glowAny', { timeout: 40000 * SLOW }); return { p, ctx };
}
const rgba = c => { const m = c.match(/[\d.]+/g).map(Number); return m.length > 3 ? m : [...m, 1]; };
/** the strip (the page's own colour), the picture's last rows, the cover's own css colour, the page's height */
async function read(p) {
  const x = await p.evaluate(() => { const c = document.querySelector('.ga-final') || document.querySelector('.gl-end'), bg = e => getComputedStyle(e).backgroundColor; return { strip: bg(document.body), html: bg(document.documentElement), cover: c ? bg(c) : '', tall: Math.max(...[document.documentElement, document.body, document.querySelector('.ga-host')].filter(Boolean).map(e => e.getBoundingClientRect().bottom)), win: innerHeight }; });
  const png = await p.screenshot({ encoding: 'base64' });
  x.rows = await p.evaluate(async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); const h = 28, d = g.getImageData(0, i.height - h, i.width, h).data, t = [0, 0, 0]; for (let k = 0; k < d.length; k += 4) for (let j = 0; j < 3; j++) t[j] += d[k + j]; return t.map(v => v / (d.length / 4)); }, png);
  return x;
}
const machine = {};   // look → the strip while a round is on
async function check(p, what, look, cover, shot) {
  await p.waitForFunction(c => (c ? !!document.querySelector(c) && document.querySelector(c).getAnimations().every(a => a.playState === 'finished') : !document.querySelector('.ga-final, .gl-end')), { timeout: 30000 * SLOW, polling: 100 }, cover).catch(() => {});
  await sleep(700); const x = await read(p), at = rgba(x.strip).slice(0, 3); if (OUT && shot) await p.screenshot({ path: `${OUT}/${shot}-${look}.png` });
  if (!cover) { if (!machine[look]) machine[look] = at; ok(far(at, machine[look]) === 0 && !x.cover, `${look} ${what}: the strip is the machine's own foot (#${hex(at)})`); }
  else { const [r, g, b, a] = rgba(x.cover || 'rgb(0,0,0)'), want = [r, g, b].map((v, i) => v * a + machine[look][i] * (1 - a)); ok(!!x.cover && far(at, want) <= 1, `${look} ${what}: the strip is the machine under ${x.cover}: #${hex(at)}, wanted #${hex(want)}`); }
  ok(far(at, x.rows) <= 16, `${look} ${what}: … and the colour of the screen's last rows (#${hex(x.rows)}: ${far(at, x.rows).toFixed(0)} levels apart)`);
  ok(x.tall <= WIN + 0.5 && x.win === WIN, `${look} ${what}: the page ends at the window (${x.tall} of ${WIN}), never stretched to the screen's bottom`);
}
const look2 = l => (l === 'day' ? 'night' : 'day'), setLook = (p, l) => p.evaluate(v => { document.body.dataset.look = v; }, l);
async function run(look) {
  // (the machine's own foot of both looks first: what every covered screen is measured against)
  { const { p, ctx } = await open('view=play&n=3', look); await p.waitForFunction("window.__glowAny.T.state() === 'live'", { timeout: 30000 * SLOW }); await check(p, 'a round', look, '', 'play'); const o = look2(look); await setLook(p, o); await sleep(900); if (!machine[o]) machine[o] = rgba((await read(p)).strip).slice(0, 3); await ctx.close(); }
  { const { p, ctx } = await open('view=stand&n=3&r=0&at=2600', look); await check(p, 'between two rounds', look, '.ga-stand', 'stand'); await p.evaluate(() => window.__next(Date.now() + 1500)); await p.waitForFunction("!document.querySelector('.gl-end')", { timeout: 20000 * SLOW }); await check(p, 'the next round', look, ''); await ctx.close(); }
  { const { p, ctx } = await open('view=end&n=3', look); await check(p, 'the end of a match', look, '.ga-final', 'end'); const o = look2(look); await setLook(p, o); await check(p, `the look changed on it (from ${look})`, o, '.ga-final'); await setLook(p, look); await sleep(400);
    await p.evaluate(() => window.__mount('play')); await check(p, 'REMATCH', look, ''); await p.evaluate(() => window.__leave()); await sleep(300); const left = await read(p); ok(left.strip === 'rgb(4, 5, 15)' || left.strip === 'rgba(0, 0, 0, 0)', `${look} leaving: the page has its own colour again (${left.strip})`); await ctx.close(); }
  { const { p, ctx } = await open('view=solo', look); await check(p, 'a run alone, its end', look, '.gl-end', 'solo'); await p.evaluate(() => window.__mount('play')); await check(p, 'PLAY AGAIN', look, ''); await ctx.close(); }
  { const { p, ctx } = await open('view=end&n=3&all=1', look); const x = await p.waitForSelector('.ga-final', { timeout: 20000 * SLOW }).then(() => 1, () => 0); await sleep(900); const s = rgba((await read(p)).strip).slice(0, 3); ok(x && far(s, [4, 6, 14]) <= 6, `${look} the end after a refresh: dark at once (#${hex(s)})`);
    await p.evaluate(() => window.__mount('solo')); await check(p, 'a run alone after it', look, '.gl-end'); await ctx.close(); }
}
const wd = setTimeout(() => { console.log('FAIL: still running after 4 minutes'); process.exit(1); }, 240000 * SLOW);
await Promise.all(LOOKS.map(run));
clearTimeout(wd); await browser.close(); console.log(bad ? `FAILED: ${bad} of ${n}` : `ALL GREEN (${n})`); process.exit(bad ? 1 : 0);
