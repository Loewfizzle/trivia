// THE SERVER-REVIEW PASS — A SEVENTH DAILY (the owner, Dec 15: "the phone's counts follow the day's own list of dailies, never a fixed six"):
// a day of SEVEN on a real phone (390 × 844) — the dock's count, THE GAUNTLET meter (one segment a daily, the 7th counted), SHARE TODAY (its card:
// a section a finished daily; its line "6 of 7" → GAUNTLET CLEARED) — and the server's GAUNTLET = all seven. THIS SUITE's OWN DAY, on any date:
//   DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=drop,jaywalk DAILY_TEST_SET=password,coastclear,glow,drop,jaywalk,highrise,freefall node scripts/serve.mjs <port> --emu
//   node tests/integration/e2e-seven-dailies.mjs "<browser>" [--base http://localhost:<port>] [--shots <dir>]
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { ref, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { streakDay } from '../../js/core/streak.js';
import { hrScore } from '../../js/games/highrise/held.js';
import { ffScore } from '../../js/games/freefall/legs.js';
import { glowScore } from '../../js/games/glow/rules.js';
import { planned } from './kit/planned.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';

const argv = process.argv.slice(2), exe = argv[0];
const BASE = (i => (i < 0 ? 'http://localhost:5173' : argv[i + 1]))(argv.indexOf('--base'));
const SHOTS = (i => (i < 0 ? join(process.cwd(), 'shots-seven-dailies') : argv[i + 1]))(argv.indexOf('--shots'));
mkdirSync(SHOTS, { recursive: true });
let bad = 0, n = 0;
const ok = (c, what) => { n++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-seven-dailies', 10, () => n);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const SET = ['password', 'coastclear', 'glow', 'drop', 'jaywalk', 'highrise', 'freefall'];
const SCORE = { password: 9, coastclear: 138, glow: glowScore(31, 24, 53), drop: 1589017, jaywalk: 143 * 1e5 + 95000, highrise: hrScore(42, 12, 6000), freefall: ffScore(36, 4000) };
const day = streakDay(Date.now());
const done = async (pid, g) => { await ref(`dly/${g}/${day}/s/${pid}`).set(Date.now() - 60_000); await ref(`dly/${g}/${day}/r/${pid}`).set(SCORE[g]); };

const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
try {
  const p = await noticeSeen(await (await browser.createBrowserContext()).newPage());
  p.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|WebGL|GPU stall/i.test(m.text())) errors.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const slot = `s7${Date.now() % 100000}`;
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}`, 'e2e-seven-dailies'));
  await p.evaluate(s => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'SEVEN', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, slot);
  await p.reload();
  await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 40000 }, slot);
  // (no dailyTestMode probe: it looks for THE TEST DAILY, which this day's set leaves out — the list check below names the fix)
  const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
  await ref(`ppriv/${pid}/at`).set(Date.now() - 30 * 864e5);   // (a counting profile)
  const api = body => p.evaluate(b => import('/js/profile/api.js').then(m => m.api('daily', b)), body);
  const t0 = await api({ action: 'today' });
  const LIVE = (t0.dailies || []).map(d => d.id).filter(id => id !== 'test');
  if (LIVE.join() !== SET.join()) { console.log(`FATAL the server's day is [${LIVE.join(', ')}] — restart it: DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=drop,jaywalk DAILY_TEST_SET=${SET.join(',')} node scripts/serve.mjs <port> --emu`); process.exit(2); }
  ok(LIVE.length === 7, `the server's day: SEVEN dailies (${LIVE.join(' · ')})`);
  // six of seven finished (the server's rows)
  for (const g of SET.slice(0, 6)) await done(pid, g);
  const fresh = () => p.evaluate(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true })));
  await fresh();
  // THE DOCK: its count from the day's list — 1 left (was: the 7th never counted → ALL DONE with one to play)
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: null })));
  await p.waitForFunction(() => { const t = document.querySelector('.nd-tab-daily'); return t && !t.hidden && t.dataset.state; }, { timeout: 20000 }).catch(() => null);
  const dock = await p.evaluate(() => { const t = document.querySelector('.nd-tab-daily'); return t ? { state: t.dataset.state, n: (t.querySelector('.nd-dy-n') || {}).textContent, aria: t.getAttribute('aria-label') } : null; });
  ok(dock && dock.state === 'waiting' && dock.n === '1', `THE DOCK: WAITING · 1 — the seventh still to play (${JSON.stringify(dock)})`);
  // THE DAILY SCREEN: 7 tickets, 7 segments, 6 lit, THE GAUNTLET
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
  await p.waitForFunction(() => document.querySelectorAll('.dy-seg').length > 0 && document.querySelectorAll('.dy-ticket').length > 0, { timeout: 20000 });
  const meter = () => p.evaluate(() => ({ tickets: document.querySelectorAll('.dy-ticket').length, segs: document.querySelectorAll('.dy-seg').length, lit: document.querySelectorAll('.dy-seg.is-done').length, label: document.querySelector('.dy-sweep-l').textContent, aria: document.querySelector('.dy-sweep').getAttribute('aria-label'),
    widths: [...document.querySelectorAll('.dy-seg')].map(s => Math.round(s.getBoundingClientRect().width)), share: !!document.querySelector('.dy-today .dy-share') }));
  const m6 = await meter();
  ok(m6.tickets === 7 && m6.segs === 7 && m6.lit === 6 && m6.label === 'THE GAUNTLET' && /6 of 7/.test(m6.aria), `THE GAUNTLET meter: 7 segments, 6 lit, "${m6.aria}" (${m6.tickets} tickets)`);
  ok(m6.widths.every(w => w >= 20), `each segment reads at 390 (${m6.widths.join(' · ')} px)`);
  ok(m6.share, 'SHARE TODAY is up');
  await p.evaluate(() => document.querySelector('.dy-sweep').scrollIntoView({ block: 'start' }));
  await p.screenshot({ path: join(SHOTS, 'meter-6of7-390.png') });
  const draw = async tag => {
    const r = await p.evaluate(async () => {
      const [T, C, D, L] = await Promise.all([import('/js/daily/today.js'), import('/js/daily/contract.js'), import('/js/daily/share-today.js'), import('/js/daily/today-logic.js')]);
      const t = await T.loadToday({ fresh: true }), s = await C.dailyShare(), share = (s && s.share) || {};
      const { lineOf } = await import('/js/screens/daily.js');
      const cv = await D.drawToday(t, lineOf, 'night', { streak: 0, share });
      const plan = D.planToday(t, share);
      return { sections: (cv.sections || []).length, last: cv.sections && cv.sections.length ? cv.sections[cv.sections.length - 1] : null, notYet: plan.notYet, line: L.shareTodayLine(t, lineOf), png: cv.toDataURL('image/png').split(',')[1] };
    });
    writeFileSync(join(SHOTS, `share-${tag}.png`), Buffer.from(r.png, 'base64'));
    return r;
  };
  const s6 = await draw('6of7');
  ok(s6.sections === 6 && s6.notYet.length === 1 && / · 6 of 7 · /.test(s6.line), `SHARE TODAY: 6 sections + NOT YET (${s6.notYet.join(' · ')}) · the line says 6 of 7 ("${s6.line.slice(0, 60)}…")`);
  // the seventh → THE GAUNTLET CLEARED everywhere
  await done(pid, SET[6]);
  await fresh();
  await p.waitForFunction(() => document.querySelectorAll('.dy-seg.is-done').length === 7, { timeout: 20000 }).catch(() => null);
  const m7 = await meter();
  ok(m7.segs === 7 && m7.lit === 7 && m7.label === 'GAUNTLET CLEARED', `all seven → GAUNTLET CLEARED (${m7.lit} of ${m7.segs})`);
  await p.evaluate(() => document.querySelector('.dy-sweep').scrollIntoView({ block: 'start' }));
  await p.screenshot({ path: join(SHOTS, 'meter-7of7-390.png') });
  const s7 = await draw('7of7');
  ok(s7.sections === 7 && !s7.notYet.length && /GAUNTLET CLEARED/.test(s7.line) && s7.last && s7.last.y + s7.last.h * s7.last.s <= 1200 + 1, `SHARE TODAY: 7 sections, inside the card (the last ends at ${s7.last && Math.round(s7.last.y + s7.last.h * s7.last.s)} of 1200) · the line: GAUNTLET CLEARED`);
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: null })));
  await p.waitForFunction(() => { const t = document.querySelector('.nd-tab-daily'); return t && t.dataset.state === 'done'; }, { timeout: 20000 }).catch(() => null);
  ok(await p.evaluate(() => (document.querySelector('.nd-tab-daily') || {}).dataset.state === 'done'), 'THE DOCK: ALL DONE only now');
  ok(!errors.length, `no page errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
} finally {
  await browser.close();
  await deleteApp(fb().app).catch(() => {});
}
console.log(`\n${n - bad}/${n} checks passed → shots in ${SHOTS}`);
process.exit(bad ? 1 : 0);
