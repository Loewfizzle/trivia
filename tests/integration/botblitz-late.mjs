// BOT BLITZ P4E — EVERY FILE LATE, MISSING, BROKEN (docs/botblitz.md "THE FIRST START"): node botblitz-late.mjs "<browser>" [outDir] [--base http://localhost:PORT] [--only name,name] [--ticks 18230]
// One course, the test player at the wheel, a whole run into THE BOSS's fight — again and again, each time with other files late (they land while their enemy is on the road), missing (every try fails) or
// broken (words instead of a model). The rules may not notice: the same run to the last number, no error, no program compiled after the first frame, and what is missing is named in the run's note.
import { mkdirSync } from 'node:fs';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; }, BASE = arg('base', process.env.E2E_SITE || 'http://localhost:5173'), CH = process.argv[2], OUT = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '', only = (arg('only', '') || '').split(',').filter(Boolean), TICKS = Number(arg('ticks', 18230));
guardUrl(BASE, 'botblitz-late'); if (OUT) mkdirSync(OUT, { recursive: true });
const GLB = ['mothership', 'megabot', 'ufo', 'brute', 'giant', 'boss'], all = v => Object.fromEntries(GLB.map(n => [n, v]));
/** a file's fate: 'missing' · 'broken' · a number = it is held back until that tick of the run */
const CASES = {
  whole: {}, 'mothership missing': { mothership: 'missing' }, 'mothership broken': { mothership: 'broken' }, 'mothership late': { mothership: 1790 }, 'megabot missing': { megabot: 'missing' }, 'megabot broken': { megabot: 'broken' }, 'megabot late': { megabot: 3260 },
  'ufo missing': { ufo: 'missing' }, 'ufo broken': { ufo: 'broken' }, 'ufo late': { ufo: 4400 }, 'brute missing': { brute: 'missing' }, 'brute broken': { brute: 'broken' }, 'brute late': { brute: 5300 }, 'boss missing': { boss: 'missing' }, 'boss broken': { boss: 'broken' }, 'boss late': { boss: 16740 }, 'giant missing': { giant: 'missing' }, 'giant broken': { giant: 'broken' }, 'giant late': { giant: 10700 },
  'all missing': all('missing'), 'all broken': all('broken'), 'all late': all(6000), 'all late + the boss': all(16740), 'every sound missing': { mp3: 'missing' }, 'every sound late': { mp3: 2000 }, 'the next sky late': { blackhole: 2400 }, 'every other sky missing': { blackhole: 'missing', city: 'missing', frozen: 'missing', storm: 'missing', day: 'missing', warp: 'missing' },
};
const names = Object.keys(CASES).filter(n => !only.length || only.includes(n)); let bad = 0; const ok = (v, t) => { console.log(`${v ? '  ✓' : '  ✗ RED'} ${t}`); if (!v) bad++; };
// (a browser a lane: a second tab counts as hidden now and then, and a hidden page draws nothing)
const open = () => puppeteer.launch({ executablePath: CH, headless: 'new', protocolTimeout: 240_000, args: ['--use-angle=d3d11', '--no-sandbox'] });
async function one(name, b) {
  const fate = CASES[name], p = await b.newPage(), errs = []; await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); if (/GL_INVALID|THREE\./.test(m.text())) errs.push(m.text()); });
  await p.evaluateOnNewDocument(f => {
    const real = window.fetch.bind(window), held = window.__held = []; window.__tick = 0; window.__free = t => { window.__tick = t; for (let i = held.length - 1; i >= 0; i--) if (held[i].at <= t) held.splice(i, 1)[0].go(); };
    window.fetch = (u, o) => { const s = String((u && u.url) || u), n = /\/assets\/botblitz\/.*\/([\w-]+)\.(\w+)/.exec(s), k = n && (n[1] in f ? f[n[1]] : f[n[2]]); if (k == null || k === undefined) return real(u, o); if (k === 'missing') return Promise.reject(new TypeError('no such file')); if (k === 'broken') return Promise.resolve(new Response('these are words, not a file')); return (window.__tick >= k ? Promise.resolve() : new Promise(go => held.push({ at: k, go }))).then(() => real(u, o)); };
  }, fate);
  // (the course: THE GIANT rises at 10346, he meets THE BOSS at 16436, THE UFO comes before 4400 + THE BRUTE before 5300, or a file held till then is not late. RULES 21: late-320. A change of the rules asks for a new one)
  await p.goto(`${BASE}/botblitz-lab.html?seed=late-320&auto=1&panel=0`, { waitUntil: 'domcontentloaded' });
  // (a held file never holds the picture for ever: this lab run is a test of what comes AFTER the first frame)
  await p.waitForFunction('window.__bb && window.__bb.arrivals && document.querySelector(".bb-load")', { timeout: 30000 }).catch(() => {});
  const held = Object.values(fate).some(v => typeof v === 'number'); if (held) await p.evaluate(() => { window.__bb.arrivals.short = () => 0; });
  await p.waitForFunction('document.body.dataset.ready === "1"', { timeout: 40000 }); await p.evaluate(() => { window.__bb.hold(true); });
  const shots = OUT && !only.includes('noshots') ? [1900, 3400, 4500, 5500, 11000, 16940] : [];
  const r = await p.evaluate(async (N, at) => {
    const s = window.__bb, prog0 = s.view.programs(), marks = {}; let more = 0, seen = {};
    while (s.run().t < N && s.state() !== 'over') {
      const t = s.run().t; window.__free(t); s.skip(t + 4 <= N ? 4 : 1); const now = s.view.programs(); if (now > prog0) more = now; for (const T of s.run().things) seen[T.k] = 1; if (s.run().boss) seen.boss = 1;
      if ((s.run().t >> 2) % 12 === 0) await new Promise(r => setTimeout(r)); for (const a of at) if (!marks[a] && s.run().t >= a) { marks[a] = document.querySelector('.bb-canvas').toDataURL('image/jpeg', 0.8); await new Promise(r => setTimeout(r)); }
    }
    // (this plays ten times as fast as a phone: a file held back longer than 12 real seconds was given up, and the next ship asks for it again)
    window.__free(1e9); if (s.arrivals.failed().length) s.arrivals.again();
    const R0 = s.run(), R = { ...R0, boss: R0.boss && { ...R0.boss }, log: R0.log.slice() }, score = s.info().score;
    // (who is on the road keeps the picture he has: THE BOSS lands once his fight is over)
    const mid = s.arrivals.here('boss'); for (let i = 0; i < 1500 && s.run().boss && s.arrivals.waiting().length && s.state() !== 'over'; i++) { s.skip(6); if (i % 10 === 0) await new Promise(r => setTimeout(r)); }
    for (let i = 0; i < 600 && s.arrivals.waiting().length; i++) await new Promise(r => setTimeout(r, 100)); let h = 2166136261; for (const [t, x] of R.log) { h = Math.imul(h ^ t, 16777619); h = Math.imul(h ^ x, 16777619); }
    return { mid, state: [R.t, R.count, R.y, R.cx, R.peak, R.saves, score, R.boss ? [R.boss.ph, R.boss.L, R.boss.R, R.boss.C].join('/') : '-', h >>> 0].join(' '), prog0, more, late: s.arrivals.late(), failed: s.arrivals.failed(), here: ['mothership', 'megabot', 'ufo', 'brute', 'giant', 'boss'].filter(n => s.arrivals.here(n)), note: s.note().lt || '', seen: Object.keys(seen), marks, gl: s.view.renderer.getContext().getError() };
  }, TICKS, shots);
  if (OUT) { const { writeFileSync } = await import('node:fs'); for (const [t, d] of Object.entries(r.marks)) writeFileSync(`${OUT}/${name.replace(/ /g, '-')}-${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  await p.close(); return { ...r, errs, name, fate };
}
const b0 = await open(), whole = await one('whole', b0); await b0.close(); console.log(`the run: ${whole.state} · things ${whole.seen.join(' ')} · ${whole.prog0} programs`); ok(whole.seen.includes('boss') && whole.seen.includes('2') && whole.seen.includes('3'), 'THE UFO, THE BRUTE + THE BOSS are all in it'); ok(!whole.errs.length && !whole.more && !whole.late.length && whole.gl === 0, `whole: no error, no new program, nobody late ${whole.errs[0] || ''} ${whole.more || ''} ${whole.late}`);
const rest = names.filter(n => n !== 'whole'); const LANES = 3;
await Promise.all(Array.from({ length: LANES }, async () => {
  const b = await open();
  while (rest.length) {
    const n = rest.shift(), r = await one(n, b).catch(e => ({ state: `stopped: ${e.message}`, errs: [], late: [], here: [], failed: [], fate: CASES[n] })), models = GLB.filter(m => m in r.fate && !(m === 'boss' && r.fate[m] < 16400) && !(m === 'giant' && r.fate[m] < 10300)); const held = Object.values(r.fate).some(v => typeof v === 'number'), first = Object.keys(r.fate)[0], any = first === 'mp3';   // (THE BOSS comes at 4:33 since RULES 21, THE GIANT at 2:52: a file that lands before is not late · they come one after another: who stands behind a held one waits with him)
    ok(r.state === whole.state, `${n}: the same run ${r.state === whole.state ? '' : r.state}`); ok(!r.errs.length && r.gl === 0, `${n}: no error ${r.errs[0] || ''}`); ok(!r.more, `${n}: no program after the first frame ${r.more ? `${r.prog0} → ${r.more}` : ''}`);
    ok(models.every(m => r.late.includes(m)) && r.late.every(m => models.includes(m) || (held && (any || GLB.indexOf(m) > GLB.indexOf(first)))), `${n}: the note names ${models.join(' ') || 'nobody'} (${r.note || '–'})`); if (Object.values(r.fate).some(v => typeof v === 'number')) { ok(r.here.length === GLB.length, `${n}: they came after all`); if (r.fate.boss > 16400) ok(!r.mid, `${n}: THE BOSS's picture never changes in his fight`); } else if (models.length) ok(models.every(m => !r.here.includes(m)), `${n}: they never came`);
  }
  await b.close();
}));
console.log(bad ? `${bad} RED` : `ALL GREEN · ${names.length} runs`); process.exit(bad ? 1 : 0);
