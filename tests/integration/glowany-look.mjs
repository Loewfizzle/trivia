// GLOW WORDS ANY TIME — THE LOOK of a match (docs/glow.md "ANY TIME"), on tests/integration/glowany-preview.html: the real screen, real slim cards, made-up rooms; no emulator.
//   node tests/integration/glowany-look.mjs "<chromium>" <outDir> [--base=http://localhost:5173] [--only=squares,stand,end] [--sizes=375x667,…] [--looks=night,day]
// The pictures for the eye, and what an eye misses: the end's rows never move when the cards come, eight stand at 402 x 874, only the list scrolls, your glow is inside the box that scrolls,
// the names are whole, the last line between rounds stands inside the card and never counts up.
import { mkdirSync } from 'node:fs';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
const A = process.argv.slice(2), opt = (k, d) => (A.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3), BASE = opt('base', 'http://localhost:5173'), OUT = A[1] && !A[1].startsWith('--') ? A[1] : './shots-glowany-look', ONLY = opt('only', 'squares,stand,end').split(','), LOOKS = opt('looks', 'night,day').split(',');
guardUrl(BASE, 'glowany-look.mjs'); mkdirSync(OUT, { recursive: true });
// (the phones upright · the iPhone's home-screen app with its safe areas · Safari with its toolbars · the desk)
const SIZES = [['375x667', 375, 667], ['390x844', 390, 844], ['402x874', 402, 874], ['430x932', 430, 932], ['402x874-app', 402, 874, 1], ['390x664-safari', 390, 664], ['402x700-safari', 402, 700], ['1440x900', 1440, 900]].filter(s => opt('sizes', '') === '' || opt('sizes', '').split(',').includes(s[0]));
const sleep = ms => new Promise(r => setTimeout(r, ms)); let bad = 0, n = 0; const ok = (v, what) => { n++; if (!v) bad++; console.log(`  ${v ? '✓' : '✗ FAILED:'} ${what}`); };
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--no-sandbox', '--enable-gpu'] });
/** cards = how long the slim cards' own code is on its way (ms), or 'never' */
async function open(query, [, w, h, safe], look, cards = 0) {
  const p = await browser.newPage(); if (cards) { await p.setRequestInterception(true); p.on('request', async r => { if (/\/js\/ui\/strip-board\.js/.test(r.url())) { if (cards === 'never') { r.abort(); return; } await sleep(cards); } r.continue(); }); } p.on('pageerror', e => ok(false, `an error on the page: ${e.message}`)); await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: w < 1000, hasTouch: w < 1000 });
  await p.goto(`${BASE}/tests/integration/glowany-preview.html?labmarks=all&look=${look}&${query}${safe ? '&safe=1' : ''}`, { waitUntil: 'load' }); await p.waitForFunction('window.__ready && window.__glowAny', { timeout: 30000 }); return p;
}
const shot = (p, name) => p.screenshot({ path: `${OUT}/${name}.png` });
const PARTS = {
  /** every colour at its height: the squares one after the other, each held in the middle of its half second */
  async squares(S, look) {
    const p = await open('view=play&n=8&me=0', S, look); await p.waitForFunction("window.__glowAny.T.state() === 'live'", { timeout: 20000 }); await sleep(700);
    const hold = () => p.evaluate(() => { for (const a of document.getAnimations()) if (a.effect && a.effect.target && /ga-sq/.test(a.effect.target.className)) { a.pause(); a.currentTime = 230; } });
    await p.evaluate(() => { window.__word(1); }); await sleep(600); await shot(p, `squares-dark-${look}-${S[0]}`);
    for (const i of [2, 0, 5]) await p.evaluate(k => window.__word(k), i); await hold(); await shot(p, `squares-three-${look}-${S[0]}`);
    await p.evaluate(() => { for (let i = 0; i < 8; i++) window.__word(i); }); await hold(); await sleep(150); await shot(p, `squares-all-${look}-${S[0]}`);
    const f = await p.evaluate(() => { const q = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect()), a = q('.ga-sq'), c = q('.menu-btn, .music-btn'); return { w: a.map(r => Math.round(r.width * 10) / 10), top: Math.min(...a.map(r => r.top)), hit: a.some(r => c.some(k => r.right > k.left && r.left < k.right && r.bottom > k.top && r.top < k.bottom)), on: [...document.querySelectorAll('.ga-sq-on')].map(e => getComputedStyle(e).opacity) }; });
    ok(f.w.every(w => w > 30) && f.on.every(o => o === '1') && f.top >= 0 && !f.hit, `${S[0]} ${look}: every square 1.2 times its size in its own colour, clear of the two buttons (${f.w[0]} pt)`); await p.close();
  },
  async stand(S, look) {
    const p = await open('view=stand&n=8&long=1&r=1&at=2600', S, look); await p.waitForFunction("(document.querySelector('.ga-stand') || {dataset:{}}).dataset.told === '1'", { timeout: 20000 }); await sleep(900); await shot(p, `stand-${look}-${S[0]}`);
    const f = await p.evaluate(() => { const c = document.querySelector('.ga-in').getBoundingClientRect(), k = [...document.querySelectorAll('.ga-st-h, .ga-st, .ga-bw, .ga-next')].map(e => e.getBoundingClientRect()), w = [...document.querySelectorAll('.ga-st-w')]; return { in: k.every(r => r.top >= c.top + 4 && r.bottom <= c.bottom - 4 && r.left >= c.left && r.right <= c.right), rows: k.length - 3, h: k[1].height, cut: w.filter(e => e.scrollWidth > e.clientWidth + 1).length, over: k[k.length - 1].top - k[k.length - 2].bottom, t: document.querySelector('.ga-next').textContent, b: document.querySelector('.ga-bw').innerText.replace(/\s+/g, ' ') }; });
    ok(f.in && f.rows === 8 && !f.cut && f.over >= 0, `${S[0]} ${look}: eight rows, the best word and the last line inside the card (${JSON.stringify(f)})`);
    if (S[0] === '390x844' && look === LOOKS[0]) {
      // (the count: every number once, downwards; the next board comes late, its 3 · 2 · 1 later than the ten seconds: GET READY stays, no number comes back)
      const seen = await p.evaluate(async () => { const out = [], e = document.querySelector('.ga-next'), until = performance.now() + 16000; let told = false; while (performance.now() < until) { const t = e.textContent; if (out[out.length - 1] !== t) out.push(t); if (t === 'GET READY' && !told) { told = true; window.__next(Date.now() + 5500); } await new Promise(r => setTimeout(r, 40)); if (!document.querySelector('.ga-stand')) break; } return out; }), nums = seen.map(t => Number((/\d+$/.exec(t) || [0])[0]));
      ok(nums.every((v, i) => !i || v === nums[i - 1] - 1) && seen[seen.length - 1] === 'GET READY', `it counts down one by one, never up: ${seen.join(' · ')}`);
    }
    await p.close();
    const q = await open('view=stand&n=2&r=0&at=2600', S, look); await q.waitForFunction("(document.querySelector('.ga-stand') || {dataset:{}}).dataset.told === '1'", { timeout: 20000 }); await sleep(900); await shot(q, `stand2-${look}-${S[0]}`); await q.close();
  },
  async end(S, look) {
    for (const [name, query] of [['end8', 'view=end&n=8&long=1&gone=1'], ['end2', 'view=end&n=2&long=1'], ['end5', 'view=end&n=5&me=0']]) {
      const p = await open(query, S, look, 1200); await p.waitForSelector('.ga-pod', { timeout: 20000 }); await sleep(250); const at = () => p.evaluate(() => [...document.querySelectorAll('.ga-pod, .ga-pod .eb-card, .ga-pod .eb-v')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10).join(); }).join('|')), a = await at(), plain = await p.evaluate(() => document.querySelectorAll('.ga-plain').length);
      await p.waitForSelector('.ga-pods[data-cards="1"]', { timeout: 20000 }); const b = await at(); if (name === 'end8') await sleep(500), await shot(p, `${name}-early-${look}-${S[0]}`); const early = await p.evaluate(() => { const f = document.querySelector('.ga-pod.is-first'), won = document.querySelector('.final.crowned'); return won ? 'late' : getComputedStyle(f.querySelector('.eb-card')).opacity; });
      await p.waitForSelector('.final.crowned', { timeout: 20000 }); await sleep(1500); await shot(p, `${name}-${look}-${S[0]}`);
      const f = await p.evaluate(() => { const box = document.querySelector('.ga-pod-body'), R = e => e.getBoundingClientRect(), B = R(box), rows = [...document.querySelectorAll('.ga-pod')].map(R), foot = R(document.querySelector('.final-actions')), win = R(document.querySelector('.winner')), me = R(document.querySelector('.sb-me')), fin = document.querySelector('.final');
        return { n: rows.length, h: Math.round(rows[0].height * 10) / 10, cards: document.querySelectorAll('.ga-pod .vl-strip').length, scroll: box.scrollHeight - box.clientHeight, fin: fin.scrollHeight - fin.clientHeight, foot: innerHeight - foot.bottom, win: win.top >= 0 && win.bottom <= B.top + 1, side: Math.min(me.left - B.left, B.right - me.right), top: rows[0].top - B.top, names: [...document.querySelectorAll('.ga-pod .vl-name')].filter(e => e.classList.contains('fit-cut')).map(e => e.textContent), px: Math.min(...[...document.querySelectorAll('.ga-pod .vl-name')].map(e => parseFloat(getComputedStyle(e).fontSize))), ghost: /GHOST/.test(document.body.innerText), big: parseFloat(getComputedStyle(document.querySelector('.winner-name')).fontSize) }; });
      ok(plain === f.n && a === b, `${S[0]} ${look} ${name}: the plain rows stand first, and nothing moves when the cards come`); ok(early === '0' || early === 'late', `${S[0]} ${look} ${name}: the winner is not told early (${early})`);
      ok(f.cards === f.n && f.h >= 46 && f.h <= 60 && f.fin <= 1 && Math.abs(f.foot) <= 1 && f.win && f.side >= 12 && f.top >= 11 && !f.names.length && !f.ghost && f.big >= 20, `${S[0]} ${look} ${name}: ${JSON.stringify(f)}`);
      if (['402x874', '430x932', '1440x900'].includes(S[0])) ok(f.scroll <= 0, `${S[0]} ${look} ${name}: all of them stand without scrolling`);
      if (f.scroll > 0) { const arrow = () => p.evaluate(() => +getComputedStyle(document.querySelector('.ga-more')).opacity); ok(await arrow() === 1, `${S[0]} ${look} ${name}: a small arrow says that more rows stand below`); const e = await p.evaluate(() => { const box = document.querySelector('.ga-pod-body'), foot = document.querySelector('.final-actions').getBoundingClientRect().top; box.scrollTop = 9999; const l = [...document.querySelectorAll('.ga-pod')].pop().getBoundingClientRect(); return { l: l.bottom, foot, foot2: document.querySelector('.final-actions').getBoundingClientRect().top }; }); ok(e.l <= e.foot - 8 && e.foot === e.foot2, `${S[0]} ${look} ${name}: scrolled, the last one stands clear of the buttons, which stay put`); await p.waitForFunction(() => +getComputedStyle(document.querySelector('.ga-more')).opacity === 0, { timeout: 3000 }).then(() => ok(true, `${S[0]} ${look} ${name}: at the end of the list the arrow is gone`), () => ok(false, `${S[0]} ${look} ${name}: at the end of the list the arrow is gone`)); await shot(p, `${name}-down-${look}-${S[0]}`); }
      await p.close();
    }
    if (S[0] === '390x844' && look === LOOKS[0]) { const p = await open('view=end&n=8&long=1&me=2', S, look, 'never'); await p.waitForSelector('.final.crowned', { timeout: 20000 }); await sleep(1200); await shot(p, `end8-plain-${look}-${S[0]}`); const f = await p.evaluate(() => [...document.querySelectorAll('.ga-plain > span')].map(e => [e.textContent, e.scrollWidth <= e.clientWidth + 1])); ok(f.length === 8 && f.every(x => x[1] && x[0].length > 2), 'the cards never come: the plain rows stay, every name whole'); await p.close(); }
  },
};
for (const k of ONLY) for (const S of SIZES) for (const look of S[0] === '1440x900' ? LOOKS.slice(0, 1) : LOOKS) await PARTS[k](S, look);
await browser.close(); console.log(bad ? `FAILED: ${bad} of ${n}` : `ALL GREEN (${n})`); process.exit(bad ? 1 : 0);
