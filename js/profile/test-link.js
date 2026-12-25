// A FRIEND OPENS THE PRIVATE TEST LINK (BOT BLITZ P4D — docs/botblitz.md "THE PRIVATE TEST"): https://www.neonspeakeasy.com/#test=<secret>. index.html took the secret out of the
// address (window.__nsTest + this tab's session, until it is used); app.js loads this file only then. Everything is THE SHEET, over the boot screen: he never waits for the city.
//   he has a player here   → JOIN AS BILL? · JOIN
//   no player here         → I'M NEW (the usual sign-up, screens/setup.js) or I PLAY HERE ALREADY (the usual BRING YOUR CARD — a link opens in Safari, which doesn't share the Home Screen app's player)
//   → his player is made + the server wrote him down as a tester → YOU'RE IN → the game's own card with PLAY NOW. In already: the card at once. Off, wrong, old, full: one friendly answer.
// Never the sign-up's 'solo' mode: that one starts a run without waiting for the server. Nothing here logs the secret.
import { openSheet } from '../ui/sheet.js';
import { h, HTML } from '../ui/dom.js';
import { tubeButton } from '../ui/components.js';
import { markSvg } from '../ui/mark-svg.js';
import { gameRow } from '../config.js';
import { loadProfile, loadMe } from '../identity.js';
import { state, subscribe } from '../store.js';
import { lazyImport } from '../ui/lazy-import.js';
import { api } from './api.js';

const SS = 'nd:test', IN = 'nd:tst', GAME = 'botblitz';
const ls = { get: () => { try { return localStorage.getItem(IN); } catch { return null; } }, set: v => { try { if (v) localStorage.setItem(IN, v); else localStorage.removeItem(IN); } catch { /* fine */ } } };
const wait = ms => new Promise(r => setTimeout(r, ms));
let up = null, cssP = null;
const css = () => (cssP ||= new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/test-link.css'; l.onload = l.onerror = () => res(); setTimeout(res, 2500); document.head.append(l); }));
const shown = async () => { while (!document.documentElement.classList.contains('css-ready')) await wait(40); };
/** the link is used up: nowhere on this phone any more */
const forget = () => { window.__nsTest = null; try { sessionStorage.removeItem(SS); } catch { /* fine */ } };

export async function openTest() {
  const secret = window.__nsTest; if (secret == null) return;
  if (up) { up.close(); up = null; }
  await Promise.all([css(), shown()]);
  while (state.game && state.meta && state.meta.status === 'playing') await wait(700);   // (never over a match)
  if (window.__nsTest !== secret) return;
  run(secret);
}

function run(secret) {
  let gone = false, busy = false, sign = null; const g = gameRow(GAME), box = h('div.tl'), alive = () => !gone;
  const sheet = openSheet({ title: g.name, kicker: 'PRIVATE TEST', label: `${g.name}, private test`, theme: g.theme, cls: 'tl-sheet', body: box, onClose: () => { gone = true; forget(); if (up === sheet) up = null; } }); up = sheet;
  const paint = (cls, ...kids) => { box.className = `tl ${cls}`; box.replaceChildren(h('i.tl-mark', { [HTML]: markSvg(g, 'tl-svg'), 'aria-hidden': 'true' }), ...kids.filter(Boolean)); };
  const under = (b, line) => { b.append(h('small', line)); b.classList.add('has-sub'); return b; };   // (what the button does: nobody makes a second player by mistake)
  const big = (label, onClick, kind = 'main', cls = '') => tubeButton(label, { kind, block: true, onClick, cls: `tl-go ${cls}`.trim() });
  const say = (cls, head, line, ...more) => paint(cls, h('h2.tl-h', { role: 'status' }, head), line ? h('p.tl-p', line) : null, ...more);
  const name = () => { const p = loadProfile(), m = loadMe(); return (p && p.name) || (m && m.profile && m.profile.n) || ''; };
  const wall = off => { ls.set(null); forget(); say('is-off', off ? 'THIS TEST LINK IS OFF' : 'TOO MANY TRIES', off ? 'ASK BEN FOR A NEW ONE.' : 'WAIT A FEW MINUTES, THEN TAP THE LINK AGAIN.', big('OK', () => sheet.close(), 'secondary')); };

  /** the game's own card: the title's (screens/title-taps.js), as soon as it stands */
  async function card() {
    for (let i = 0; i < 300 && alive() && !(globalThis.__nsGameCard && state.view === 'title'); i++) await wait(100);
    if (!alive()) return;
    sheet.close(); if (globalThis.__nsGameCard && globalThis.__nsGameCard(GAME)) lift();   // (this one first: the game's card is nobody's second step)
  }
  /** his player is there → the server writes him down → in. Only the server's yes says YOU'RE IN */
  async function join() {
    if (busy || !alive()) return; busy = true; say('is-busy', 'ONE MOMENT…');
    try {
      const M = await lazyImport(import('./me.js'), './me.js', import.meta.url); if (!M.myPid()) { const r = await M.syncMe(); if (!r) throw new Error('no player'); }
      const r = await api('profile', { action: 'testJoin', s: secret }, { timeout: 15000 }); if (!alive()) return;
      if (!r.ok) { wall(r.code !== 'slow_down'); return; }
      entered(r); say('is-in', 'YOU’RE IN'); await wait(1100); await card();
    } catch (e) { console.info('[test link] later:', (e && e.message) || e); if (alive()) say('is-lost', 'NO CONNECTION', 'YOUR LINK STILL WORKS.', big('TRY AGAIN', () => join())); }
    finally { busy = false; }
  }
  function entered(r) { if (globalThis.__nsTester) globalThis.__nsTester([...new Set([...(r.tests || []), r.g || GAME])]); ls.set('1'); forget(); }

  function known() { const n = name(); paint('is-known', h('p.tl-p', 'A NEW GAME, BEFORE IT IS OUT.'), h('h2.tl-h', 'JOIN AS ', h('b', n.toUpperCase()), '?'), big('JOIN', join)); }
  function stranger() {
    paint('is-new', h('p.tl-p', 'A NEW GAME, BEFORE IT IS OUT.'), h('h2.tl-h', 'HAVE YOU PLAYED ON NEON SPEAKEASY BEFORE?'), under(big('I’M NEW', signUp), 'MAKES A NEW PLAYER'), under(big('I PLAY HERE ALREADY', bring, 'secondary'), 'WITH YOUR KEY OR PASSKEY'));
  }
  async function bring() { const B = await lazyImport(import('./bring.js'), './bring.js', import.meta.url); if (alive()) B.openBring({ onDone: () => join() }); }
  async function signUp() {
    const { createSetup } = await lazyImport(import('../screens/setup.js'), '../screens/setup.js', import.meta.url); if (!alive() || sign) return;
    const at = h('div.tl-sign'); sign = openSheet({ title: 'WHO ARE YOU?', kicker: 'NAME · COLOR · AVATAR', label: 'Sign up', theme: g.theme, cls: 'tl-sheet', body: at, onClose: () => { sign = null; } });
    createSetup().mount(at, { ...state, setupMode: 'test', setupTest: { done: () => { if (sign) sign.close(); join(); } } });
  }

  if (name()) known(); else stranger();
  if (ls.get()) say('is-busy', 'ONE MOMENT…');   // (he was let in on this phone before: the card comes by itself)
  api('profile', { action: 'testLook', s: secret }, { timeout: 15000 }).then(r => {
    if (!alive() || busy) return;
    if (!r.ok) { if (sign) sign.close(); wall(r.code !== 'slow_down'); return; }
    if (r.in) { entered(r); say('is-busy', 'ONE MOMENT…'); card(); return; }
    if (ls.get()) { ls.set(null); if (name()) known(); else stranger(); }
  }).catch(() => { if (alive() && !busy && ls.get()) { ls.set(null); if (name()) known(); else stranger(); } });   // (no answer: JOIN asks again)
}

/** PLAY NOW on the card before the city stands: the boot screen leaves with the first frame of the run, never over it */
function lift() {
  const off = subscribe(() => { if (state.game && state.game.id === GAME) { off(); const go = () => { if (document.getElementById('boot') && !(window.__bootOut && window.__bootOut('test'))) setTimeout(go, 120); }; go(); } });
}
