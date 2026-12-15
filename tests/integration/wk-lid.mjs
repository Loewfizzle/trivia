// THE LID PASS — THE LID TEST in Safari's engine (Playwright's WebKit — ~/wk/node_modules/playwright, or WK_PLAYWRIGHT). WebKit has no CDP
// page freeze, so THE LID here is as close as it allows: the context OFFLINE + the SDK's line off (the radio), the page HIDDEN
// (visibilitychange), its main thread BLOCKED for LID_S seconds (timers + frames stop — the page can't run a line of its own), then THE WAKE:
// unblocked + visible while THE SLOW RADIO keeps the line down RADIO_S more seconds (past THE WAKE HOLD's 30-s window), then up.
//   W1 the HOST's lid mid-FREEFALL (a room of two — the guest awake claims the host): woken, a guest now, no RULES REFUSED row — not the beat,
//      not a chat system line (G1 + G3's shapes)
//   W2 the GUEST's lid: two chat messages typed under the slow radio — both land, no row (G3)
//   node tests/integration/wk-lid.mjs [--only=w1,w2]   (on the emulators + serve.mjs --emu)
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { guardUrl } from './kit/live-guard.mjs';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const ONLY = ((process.argv.find(a => a.startsWith('--only=')) || '').slice(7) || 'w1,w2').split(',');
const LID_S = Number(process.env.LID_S || 25), RADIO_S = Number(process.env.RADIO_S || 35);
const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const browser = await webkit.launch();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const checks = [];
const ok = (c, what) => { checks.push({ c: !!c, what }); console.log(c ? 'OK  ' : 'FAIL', what); return !!c; };
const wf = (p, js, ms = 20000) => p.waitForFunction(js, null, { timeout: ms }).then(() => true, () => false);
const until = async (fn, ms = 30000, step = 200) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };

async function phone(slot, qs = '') {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(([s]) => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: s.toUpperCase(), color: s.endsWith('a') ? 'magenta' : 'cyan', avatar: 'bolt' })); } catch { /* fine */ } }, [slot]);
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log(`[${slot}] PAGEERROR`, e.message));
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}${qs}`, 'wk-lid.mjs'));
  await p.waitForFunction(() => !!(window.__district && window.__district.phase && window.__district.phase().done && window.__district.harbor() && window.__district.harbor().shown), null, { timeout: 60000 });
  return { ctx, p };
}
const look = p => p.evaluate(() => import('/js/firebase.js').then(F => {
  const s = window.__arcade.state, E = window.__errlog, q = (E && E.quiet && E.quiet()) || {};
  return { code: s.code || null, host: !!(s.meta && s.meta.hostId === s.uid), phase: s.game ? s.game.phase : null, alarm: F.refusals(), q: Object.fromEntries(['gone', 'not-host', 'seat-lost'].map(k => [k, q[k] || 0])) };
})).catch(e => ({ err: String(e && e.message), alarm: [] }));
const lineOf = (p, on) => p.evaluate(o => import('/js/firebase.js').then(F => (o ? F.goOnline() : F.goOffline())), on);
const hide = (p, hd) => p.evaluate(h => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hd);
async function lid(P, { during } = {}) {
  await lineOf(P.p, false); await P.ctx.setOffline(true);
  await hide(P.p, true);
  await P.p.evaluate(ms => { const end = Date.now() + ms; while (Date.now() < end) { /* the lid: nothing of the page runs */ } }, LID_S * 1000);
  await hide(P.p, false);
  const t = Date.now();
  if (during) await during();
  const left = RADIO_S * 1000 - (Date.now() - t);
  if (left > 0) await sleep(left);
  await P.ctx.setOffline(false); await lineOf(P.p, true);
}
async function room(tag) {
  const A = await phone(`wl${tag}a`);
  await A.p.evaluate(() => document.querySelector('.nd-hostbtn').click());
  await wf(A.p, 'window.__arcade.state.code && window.__district.room()', 30000);
  const code = await A.p.evaluate('window.__arcade.state.code');
  const B = await phone(`wl${tag}b`, `&room=${code}`);
  await B.p.evaluate(() => { const b = document.querySelector('.nd-go'); if (b) b.click(); });
  await wf(B.p, `window.__arcade.state.code === '${code}'`, 30000);
  await wf(A.p, 'Object.keys(window.__arcade.state.players || {}).length === 2', 30000);
  await A.p.evaluate(() => { window.__nsPreview = true; return import('/js/host.js').then(m => m.startGame('freefall', {})); });
  const on = await Promise.all([A.p, B.p].map(x => wf(x, "window.__arcade.state.game && window.__arcade.state.game.phase === 'play'", 60000)));
  await until(async () => (await Promise.all([A.p, B.p].map(x => x.evaluate(() => { if (!window.__ffStage) return false; window.__ffStage.auto = 'safe'; return true; })))).every(Boolean), 30000);
  await Promise.all([A.p, B.p].map(x => x.evaluate(() => import('/js/chat/chat.js'))));
  await sleep(6000);
  ok(on.every(Boolean), `[${tag}] a FREEFALL room of two in play in WebKit (${code})`);
  return { A, B, code };
}

try {
  if (ONLY.includes('w1')) {
    const { A, B, code } = await room('w1');
    const claim = until(async () => ((await look(B.p)).host ? true : null), LID_S * 1000 + 20000);
    await lid(A);
    ok(!!(await claim), '[w1] the guest claimed the host while the host\'s lid was shut');
    await sleep(9000);
    const a = await look(A.p), b = await look(B.p);
    ok(a.code === code && !a.host, `[w1] the host woke: still in the room, a guest now (${a.code}, host ${a.host}, ${a.phase})`);
    ok(!a.alarm.length && !b.alarm.length, `[w1] no RULES REFUSED row (host: ${a.alarm.join(' | ') || 'none'} — quiet ${JSON.stringify(a.q)}; guest: ${b.alarm.join(' | ') || 'none'})`);
    await A.ctx.close(); await B.ctx.close();
  }
  if (ONLY.includes('w2')) {
    const { A, B } = await room('w2');
    const sent = [];
    await lid(B, { during: async () => { await sleep(1500); sent.push(await B.p.evaluate(t => window.__chat.rawSend(t), 'wk back from the lid')); await sleep(1200); sent.push(await B.p.evaluate(t => window.__chat.rawSend(t), 'wk second one')); } });
    const got = await until(async () => { const m = await A.p.evaluate(() => (window.__chat ? window.__chat.msgs() : [])); return m.some(x => x.t === 'wk back from the lid') && m.some(x => x.t === 'wk second one'); }, 25000);
    await sleep(4000);
    const b = await look(B.p);
    ok(!!got, `[w2] both messages typed under the slow radio landed (${sent.join(', ')})`);
    ok(!b.alarm.length, `[w2] no RULES REFUSED row (${b.alarm.join(' | ') || 'none'})`);
    await A.ctx.close(); await B.ctx.close();
  }
} catch (e) { ok(false, `FATAL ${e && (e.stack || e.message)}`); }
await browser.close();
const bad = checks.filter(x => !x.c);
console.log(`wk-lid: ${checks.length - bad.length}/${checks.length} checks`);
process.exit(bad.length ? 1 : 0);
