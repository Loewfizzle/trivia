// THE TICKETS' ICONS STAY PUT (the owner, Dec 30 - tests/ticket-icons.test.mjs says why): every icon in its three homes (a ticket, SCORES, the week's sheet), both looks; then every stylesheet
// of the site is added, as after a night of games: no icon moves, no icon changes its size or its colours.
//   E2E_BASE=http://localhost:5173 node tests/integration/ticket-icons.mjs "<chromium>"
import { readdirSync } from 'node:fs';
import { guardUrl } from './kit/live-guard.mjs';
import puppeteer from './kit/puppeteer.mjs';
const BASE = process.env.E2E_BASE || 'http://localhost:5173', FIRST = ['base', 'components', 'screens', 'title', 'daily'];
const rest = readdirSync(new URL('../../css/', import.meta.url)).filter(f => f.endsWith('.css')).map(f => f.slice(0, -4)).filter(f => !FIRST.includes(f));
const fails = []; let checks = 0; const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const browser = await puppeteer.launch({ executablePath: process.argv[2], headless: true });
try {
  const p = await browser.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.goto(guardUrl(`${BASE}/css/daily.css`, 'ticket-icons.mjs'));
  for (const look of ['night', 'day']) {
    const r = await p.evaluate(async (look, FIRST, rest) => {
      document.head.innerHTML = ''; document.body.innerHTML = ''; document.body.dataset.look = look;
      const add = n => new Promise((res, rej) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `/css/${n}.css`; l.onload = res; l.onerror = () => rej(new Error(n)); document.head.append(l); });
      for (const n of FIRST) await add(n);
      const { TICKET_ART } = await import('/js/daily/ticket-art.js');
      for (const home of ['dy-art', 'dy-sec-art', 'dy-wp-mark']) for (const [k, svg] of Object.entries(TICKET_ART)) { const e = document.createElement('div'); e.className = home; e.dataset.k = `${home} ${k}`; e.style.cssText = 'position:static;width:40px;height:40px;--tk:#ff5ec4;transition:none;animation:none'; e.innerHTML = svg; document.body.append(e); }
      const read = () => Object.fromEntries([...document.querySelectorAll('[data-k]')].map(e => { const at = e.getBoundingClientRect(); return [e.dataset.k, [e.firstElementChild, ...e.firstElementChild.querySelectorAll('*')].map(x => { const b = x.getBoundingClientRect(), c = getComputedStyle(x); return [b.left - at.left, b.top - at.top, b.width, b.height].map(v => Math.round(v * 100) / 100).join(' ') + [c.position, c.display, c.fill, c.stroke, c.strokeWidth, c.opacity, c.filter, c.transform].join('|'); }).join(';')]; }));
      const was = read(), bad = {};
      for (const n of rest) { await add(n); const now = read(); for (const k in was) if (was[k] !== now[k] && !bad[k]) bad[k] = n; }
      const lh = document.querySelector('[data-k="dy-art coastclear"] svg').getBoundingClientRect();
      return { n: Object.keys(was).length, bad, lh: [lh.width, lh.height] };
    }, look, FIRST, rest);
    ok(r.n >= 30 && r.lh[0] > 10 && r.lh[1] > 10, `${look}: ${r.n} icons drawn (the lighthouse ${r.lh.map(v => v.toFixed(0)).join(' x ')})`);
    ok(!Object.keys(r.bad).length, `${look}: ${rest.length} more sheets loaded, no icon moved, resized or recoloured ${JSON.stringify(r.bad)}`);
  }
} finally { await browser.close(); }
console.log(`${checks - fails.length} / ${checks}`); process.exit(fails.length || checks !== 4 ? 1 : 0);
