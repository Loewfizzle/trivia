// OVERCLOCK SOLO's E2E RIG (OC SOLO — BUG HUNT, Dec 22: out of e2e-oc-solo.mjs, shared with e2e-oc-lost.mjs): the browser, one phone, the driver that
// answers each challenge through ITS OWN screen api (view.js — window.__oc.drive), one whole run, the server's answer — and THE LINE: every
// database message + every /api call of a phone goes through `P.line` ({ delay: one way in ms, dead: nothing gets through }). A dead line is the
// weak-signal kind: the page is NOT told (no 'offline' event) — its writes hang, its replies never come; `P.back()` = the signal returns (the
// old sockets break, as a phone's do, and the SDK dials again).
import { testArgs } from './puppeteer.mjs';   // (the cloud's runner has no GPU: its Chrome draws WebGL only with the flag testArgs adds there — JAYWALK's + HIGH RISE's dailies never came up, Dec 23)
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { guardUrl } from './live-guard.mjs';
import { noticeSeen } from './notice-seen.mjs';   // (a new week's notice never covers a test phone)

export async function ocRig({ BASE, BROWSER = 'chromium', results, t0 = Date.now(), gl = false }) {
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pw = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
// (THE CLOUD's WebGL, Dec 27: Chrome switches WebGL off for a browser's whole life once its graphics process has died three times (crashed on purpose here: two are survived, the third is not), and on
//  a runner without a graphics card that came about by luck: JAYWALK and HIGH RISE then never showed a first screen, in four of five suites. So there it draws in software from the start and
//  counts no crashes. CLOUD_GL=1 = the same browser here)
const CLOUD_GL = gl && BROWSER === 'chromium' && (process.env.CLOUD_GL === '1' || (process.platform === 'linux' && !!process.env.CI)) ? ['--disable-gpu', '--enable-unsafe-swiftshader', '--disable-gpu-process-crash-limit'] : [];
const browser = await pw[BROWSER].launch(BROWSER === 'chromium' ? { executablePath: process.env.CHROME || 'C:/Users/benja/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe', args: testArgs([...CLOUD_GL, ...(process.env.CHROME_ARGS || '').split(' ').filter(Boolean)], { realCompositor: true, softGL: gl }) } : {});
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb';
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: { Authorization: 'Bearer owner' } }).then(r => r.json());
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, c ? 'OK  ' : 'FAIL', what); };
const S = 'window.__arcade.state';
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade';

/** THE LINE: the page's sockets to the database + its /api calls, each message `delay` ms late, none while dead */
async function lineOf(ctx, line, { delay = 0 } = {}) {
  line.delay = delay;
  await ctx.routeWebSocket(/127\.0\.0\.1:9000|localhost:9000/, ws => {
    const sock = { ws, broken: false };
    const srv = ws.connectToServer();
    line.socks.add(sock);
    const pass = send => m => { if (line.dead || sock.broken) { sock.broken = true; return; } setTimeout(() => { if (!sock.broken) { try { send(m); } catch { /* closed */ } } }, line.delay); };
    // (line.eat: a message matching it is lost on the way — nothing else is)
    // (line.trap: the signal goes the very moment a message matching it leaves the phone — that message never arrives)
    ws.onMessage(m => { if (line.eat && line.eat.test(String(m))) return undefined; if (line.trap && line.trap.test(String(m))) { line.trap = null; line.dead = true; for (const s of line.socks) s.broken = true; } return pass(x => srv.send(x))(m); });
    srv.onMessage(pass(m => ws.send(m)));
    ws.onClose(() => { sock.broken = true; line.socks.delete(sock); try { srv.close(); } catch { /* closed */ } });
  });
  // (the SDK's fallback when a socket goes quiet: long polling over HTTP — the same line)
  await ctx.route(/(127\.0\.0\.1|localhost):9000\//, async r => { if (line.dead) return r.abort('failed').catch(() => {}); if (line.delay) await sleep(line.delay * 2); return r.continue().catch(() => {}); });
  // (line.lose: { re, n, answer } — the next n /api calls whose body matches are lost: on the way there, or (answer) the SERVER did it and its answer is lost)
  await ctx.route(/\/api\//, async r => { if (line.dead) return r.abort('failed').catch(() => {}); const L = line.lose; if (L && L.n > 0 && L.re.test(r.request().postData() || '')) { L.n--; if (L.answer) await r.fetch().catch(() => {}); return r.abort('failed').catch(() => {}); } if (line.delay) await sleep(line.delay * 2);
    // (line.late: { re, ms } — the server is asked at once, its ANSWER comes `ms` later: a line slow on the way back)
    if (line.late && line.late.re.test(r.request().postData() || '')) { const a = await r.fetch().catch(() => null); await sleep(line.late.ms); return (a && !line.dead ? r.fulfill({ response: a }) : r.abort('failed')).catch(() => {}); }
    return r.continue().catch(() => {}); });
}
/** o: { q: more of the page's query · init: [fn, arg] run before the page's own code } (e2e-phone-*.mjs) */
async function phone(name, wire = null, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: Number(process.env.PHONE_DPR) || 2, isMobile: BROWSER === 'webkit', hasTouch: true });
  const slot = `o${name.slice(0, 2).toLowerCase()}${Date.now() % 100000}`.slice(0, 8);   // (identity.js keeps 8 characters of a slot)
  await ctx.addInitScript(([s, n]) => {
    try {
      localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: n, color: 'magenta', avatar: 'bolt' }));
      // (a regular: every challenge met before — kit/oc-seen.mjs's rule: the rules card is today's 7 s, never the first-timer's wait)
      localStorage.setItem('oc:seen', ['unscramble', 'memory', 'oddone', 'math', 'pattern', 'trivia', 'stroop', 'reflex', 'count', 'truefalse', 'timeline', 'closest', 'rewire', 'missinglink', 'spellcheck', 'compass', 'sortit', 'higherlower', 'dumbluck'].join(' '));
    } catch { /* fine */ }
  }, [slot, name.toUpperCase().slice(0, 8)]);
  if (o.init) await ctx.addInitScript(o.init[0], o.init[1]);
  // (PHONE_DPR=1: a quarter of the pixels — the cloud's phone job, which draws in software and checks what the game DOES, never its look)
  // SLOW_FRAME=700 — every frame of a HIGH RISE screen takes that long (the cloud's runner draws in software: its fifth phone run, Dec 23)
  if (Number(process.env.SLOW_FRAME)) await ctx.addInitScript(ms => { const k = () => { if (document.querySelector('.hi-play')) { const t = performance.now(); while (performance.now() - t < ms); } requestAnimationFrame(k); }; requestAnimationFrame(k); }, Number(process.env.SLOW_FRAME));
  const line = { delay: 0, dead: false, socks: new Set(), trap: null, eat: null };
  if (wire) await lineOf(ctx, line, wire);
  const p = await noticeSeen(await ctx.newPage());
  const errs = [];
  p.on('pageerror', e => { if (!/ResizeObserver loop/i.test(e.message)) errs.push(e.message); });
  if (process.env.OCS_DEBUG) p.on('console', m => console.log(`   [${name} ${m.type()}] ${m.text().slice(0, 240)}`));
  const ev = (js, arg) => p.evaluate(js, arg);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(100); } return false; };
  const url = guardUrl(`${o.base || BASE}/?emu&slot=${slot}&city=2&when=2026-11-10T20:30&conngrace=4000${o.q || ''}`, 'kit/oc-solo-rig.mjs');
  await p.goto(url);
  if (!await waitFor(UP, 60000)) throw new Error(`${name}: the city never came up`);
  if (!await waitFor(`!!(${S}.ready && ${S}.uid)`, 60000)) throw new Error(`${name}: the page was never ready`);
  if (gl && !await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return false; const x = c.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; })) throw new Error(`${name}: this BROWSER has no WebGL (never the game: kit/oc-solo-rig.mjs CLOUD_GL)`);
  await p.evaluate(DRIVER);
  const cut = () => { line.dead = true; for (const s of line.socks) s.broken = true; };
  const back = async () => { line.dead = false; for (const s of [...line.socks]) { if (s.broken) { line.socks.delete(s); await s.ws.close({ code: 4001, reason: 'signal back' }).catch(() => {}); } } };
  return { name, slot, ctx, p, ev, waitFor, errs, line, cut, back, url };
}

// THE DRIVER (in the page): answers the challenge on screen through its own api, the way its screen does — right, or (`right: false`) wrong;
// never faster than THE SOLO FLOOR (an honest phone can't be: the screens' scripts) · forgeReflex = a modified phone's 60 ms taps
const DRIVER = `window.__ocDrive = async ({ right = true, forgeReflex = false } = {}) => {
  const C = await import('/js/games/overclock/challenges.js'), G = await import('/js/games/overclock/grade.js'), f = await import('/js/firebase.js');
  const game = window.__arcade.state.game;
  return window.__oc.drive(async (api, spec) => {
    const type = spec.type, start = game.playStartAt, floor = G.soloFloorMs(type, spec, spec.parts) + 600;
    const waitFloor = async () => { while (f.serverNow() - start < floor) await new Promise(r => setTimeout(r, 120)); };
    const list = async (items, ansOf, wrongOf) => { for (let i = api.chal.p; i < items.length; i++) { if (i === items.length - 1) await waitFloor(); api.pick(i, right ? ansOf(items[i]) : wrongOf(items[i])); api.part(right); await new Promise(r => setTimeout(r, 60)); } };
    switch (type) {
      case 'trivia': await list(spec.questions, q => q.c, q => (q.c + 1) % 4); break;
      case 'truefalse': await list(spec.items, it => it.truth, it => !it.truth); break;
      case 'math': await list(spec.problems, p => p.ans, p => p.ans + 1); break;
      case 'pattern': await list(spec.seqs, s => s.ans, s => s.ans + 1); break;
      case 'spellcheck': await list(spec.items, it => it.ans, it => (it.ans + 1) % 4); break;
      case 'stroop': await list(spec.items, it => it.color, it => (it.color === 'red' ? 'blue' : 'red')); break;
      case 'oddone': await list(spec.grids, g => g.idx, g => (g.idx + 1) % (g.size * g.size)); break;
      case 'compass': await list(spec.rounds, R => R.ans, R => (R.ans + 1) % 4); break;
      case 'count': for (let i = api.chal.p; i < spec.items.length; i++) { const it = spec.items[i]; if (i === spec.items.length - 1) await waitFloor(); const v = right ? it.ans : it.ans + 2; api.pick(i, v); api.part(v === it.ans ? 1 : 0); } break;
      case 'reflex': for (let i = api.chal.p; i < spec.parts; i++) { const ms = forgeReflex ? 60 : 260 + i * 15; api.pick(i, ms); api.part(C.reflexCredit(ms)); await new Promise(r => setTimeout(r, 80)); } break;
      case 'memory': { await waitFloor(); for (let i = 0; i < spec.seq.length; i++) { const n = right ? spec.seq[i] : (spec.seq[i] + 1) % 9; api.proof(i, n); if (n !== spec.seq[i]) { api.pick(0, { at: i, n }); api.finish(); break; } api.part(true, true); } break; }
      case 'unscramble': { await waitFloor(); const w = right ? spec.word : spec.word.split('').reverse().join(''); api.pick(0, w); if (right) api.part(true); else api.finish(); break; }
      case 'missinglink': for (let i = 0; i < spec.puzzles.length; i++) { if (i === spec.puzzles.length - 1) await waitFloor(); const pz = spec.puzzles[i]; api.pick(i, right ? C.normWord(pz.answer) : 'ZZZQ'); api.part(right, true); } break;
      case 'higherlower': { await waitFloor(); const dir = P => (P.b.v > P.a.v ? 'up' : 'down'); for (let k = 0; k < spec.pairs.length; k++) { const P = spec.pairs[k], d = right ? dir(P) : (dir(P) === 'up' ? 'down' : 'up'); api.pick(k, d); if (d !== dir(P)) { api.step(k, k + 1, 'miss', true, 300); break; } api.step(k + 1, k + 1, 'ok', k + 1 >= spec.pairs.length, 300); } break; }
      case 'timeline': { await waitFloor(); const o = right ? [0, 1, 2, 3].sort((a, b) => spec.shown[a] - spec.shown[b]) : [3, 2, 1, 0]; api.pick(0, o); api.progress(C.timelineCorrect(spec, o), 4, { o: o.join('') }, true, 300); break; }
      case 'closest': { await waitFloor(); const g = right ? spec.answer : spec.answer * 3; api.progress(C.closestCredit(g, spec.answer), 1, { g }, true, 300); break; }
      case 'sortit': { let r = 0, w = 0; for (let i = 0; i < spec.cards.length; i++) { if (i === spec.cards.length - 1) await waitFloor(); const c = spec.cards[i], side = right ? c.s : 1 - c.s; api.pick(i, side); if (side === c.s) r++; else w++; api.step(C.sortOk(r, w), i + 1, side === c.s ? 'ok' : 'miss', i + 1 >= spec.cards.length, 300); } break; }
      case 'rewire': { await waitFloor(); const [p0, p1] = spec.puzzles; if (!right) { api.proof(0, p0.start.join('')); api.progress(C.rewireOk(0, C.rewirePower(p0, p0.start).reach), 0, { rw: p0.start.join('') }, true, 300); break; } api.proof(0, p0.solution.join('')); api.progress(C.rewireOk(1, 0), 1, { rw: '' }); api.proof(1, p1.solution.join('')); api.progress(2, 2, { rw: '' }, true, 300); break; }
      default: return 'unknown ' + type;
    }
    return type;
  });
};`;

/** one solo run on this phone (already started): every challenge answered as it opens, the after-screen skipped (the player's own tap);
 *  `wrong(ci)` = answer that one wrong · `forgeReflex` · `forgeTotal` (9,999 written over challenge 1's points — the host's own write) */
async function playRun(P, { onPlay = null, wrong = () => false, forgeReflex = false, forgeTotal = false } = {}) {
  const done = new Set(), skipped = new Set();
  let forged = false, forgedWas = null;
  const until = Date.now() + 12 * 60_000;
  while (Date.now() < until) {
    const g = await P.ev(`(() => { const g = ${S}.game; return g && g.id === 'overclock' ? { m: g.matchId, ci: g.ci, ph: g.phase, total: g.total, pv: g.pv || 0, type: g.order[g.ci], order: g.order } : null; })()`).catch(() => null);
    if (!g) { await sleep(200); continue; }
    if (g.ph === 'final') return { ...g, forgedWas };
    if (g.ph === 'play' && !done.has(g.ci)) {
      const ready = await P.ev(`(() => { const s = window.__oc && window.__oc.state(); return !!s && s.type === ${JSON.stringify(g.type)} && !s.done; })()`).catch(() => false);
      if (ready && onPlay && await onPlay(g)) continue;   // (the story did something else with it: a refresh — the loop meets the challenge again)
      if (ready) { done.add(g.ci); const t = await P.ev(o => window.__ocDrive(o), { right: !wrong(g.ci), forgeReflex }).catch(e => `error ${e.message}`); if (t !== g.type) console.log(`   ${P.name}: challenge ${g.ci + 1} (${g.type}) → ${t}`); }
    }
    if (g.ph === 'standings' && !skipped.has(g.ci)) {
      skipped.add(g.ci);
      if (forgeTotal && !forged) { forged = true; forgedWas = await P.ev(`(async () => { const s = ${S}, f = await import('/js/firebase.js'), was = s.game.results[s.game.ci][s.uid].pts; await f.update(f.dbRef('rooms/' + s.code + '/game/results/' + s.game.ci + '/' + s.uid), { pts: 9999 }); return { ci: s.game.ci, pts: was }; })()`); }
      await sleep(3200);   // (THE AFTER-CHALLENGE SKIP: never before its 3 s — then this phone's own tap)
      await P.ev(`(async () => { const s = ${S}, f = await import('/js/firebase.js'); await f.update(f.dbRef('rooms/' + s.code + '/ocnext/' + s.game.matchId + '/' + s.game.ci + '/' + s.uid), { at: f.serverTimestamp() }); })()`).catch(() => {});
    }
    await sleep(150);
  }
  throw new Error(`${P.name}: the run never reached its end`);
}
/** the solo podium's answer from THE SERVER (profile/queue.js) */
const outcome = (P, code, m) => P.ev(([c, mm]) => import('/js/profile/queue.js').then(Q => Q.outcomeFor(Q.matchKey(c, mm))), [code, m]);
async function waitOutcome(P, code, m, ms = 90_000) { const end = Date.now() + ms; while (Date.now() < end) { const o = await outcome(P, code, m).catch(() => null); if (o) return o; await sleep(500); } return null; }
const startSolo = async (P, mode, id = 'overclock') => {
  const r = await P.ev(([md, g]) => import('/js/host.js').then(H => H.playSolo(g, md ? { settings: { mode: md } } : {})).then(v => String(v), e => `threw ${e && e.message}`), [mode, id]);
  if (r !== 'true') console.log(`   ${P.name}: playSolo → ${r} · toast "${await P.ev("[...document.querySelectorAll('.toast, .tst, [class*=toast]')].map(e => e.textContent).join(' | ')").catch(() => '')}" · route ${await P.ev('window.__arcade.route()').catch(() => '?')}`);
  return r;
};
// (the account is made by a call of its own after the page is ready: WAITED for, ≤ 60 s — read once, a slow line's was null and its plays read as 0: the cloud's red, Dec 22)
const pidOf = async P => { const uid = await P.ev(`${S}.uid`); for (let i = 0; i < 240; i++) { const pid = await dbGet(`uids/${uid}`); if (pid) return pid; await sleep(250); } throw new Error(`${P.name}: no account after 60 s`); };
/** the proof tree of a finished run: a GO, its head, a leaf a challenge — each stamped after the GO */
async function checkTree(P, code, m, total, tag) {
  const uid = await P.ev(`${S}.uid`), node = await dbGet(`rooms/${code}/ocs/${m}/${uid}`);
  const list = node && node.c ? Object.values(node.c).filter(Boolean) : [];   // (Firebase hands `c` back as an ARRAY when its keys run 0…n — a hole = null)
  const starts = list.map(L => L.s);
  ok(node && node.go > 0 && node.h && node.h.m && list.length === total && list.every(L => L.at >= node.go && typeof L.a === 'string' && L.at >= L.s) && new Set(starts).size === total, `${tag}: the proof tree — THE GO (the server's time), the head (${node && node.h && node.h.m}), ${list.length} / ${total} leaves sealed after it, each its own challenge's start`);
  ok(list.filter(L => L.k === true).length === total, `${tag}: every leaf rode its challenge's DONE write (k: ${list.map(L => (L.k ? 1 : 0)).join('')})`);
  return node;
}
const vicScore = P => P.ev("(document.querySelector('.oc-vic-solo-n') || {}).textContent || ''");
const fmt = n => Number(n).toLocaleString('en-US');

return { browser, sleep, dbGet, ok, S, UP, DRIVER, phone, playRun, outcome, waitOutcome, startSolo, pidOf, checkTree, vicScore, fmt };
}
