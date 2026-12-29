// /sideways-play — SIDEWAYS, THE TEST PAGE (P4A — docs/sideways.md "THE TEST PAGE"; FREEFALL's /freefall-play is the model): the REAL game
// screen — the title (the DRIFT logo, TAP TO DRIVE), the run (THE STAGE — stage.js, the cartridge's very own), the end screen (the
// cartridge's body: endscreen.js, with its own header + foot) — on the live site, on a phone. UNLISTED (noindex nofollow, linked from
// nowhere), OPEN (no gate). **TEST PAGE — NOTHING COUNTS YET:** ZERO server calls, ZERO database writes — no XP, no boards, no profile, no
// report. YOUR BEST = THIS PHONE only (`sw:play:best`). Its own ☰ (SOUND ON / OFF + HOW TO PLAY). The lab (/sideways-lab) stays the tuning page.
//   SWITCHES (the speed hunt on the owner's iPhone — THE HITCH HUNT): ?fps=1|2 · ?road=static · ?skid=0 · ?fx=0 · ?fire=0 ·
//   ?chase=0 · ?clouds=0 · ?water=0 · ?hud=0|dom · ?gearvol=<dB> · ?enginevol=<dB> (U4 — the engine, −9 … +9) · ?engine=old (U6 — the engine untouched, as before U4) · ?tier= · ?dpr= · ?look=day|night · ?seed=N
//   P4C — ?traffic=0: the same road with no cars (the owner's A/B) · P4D — ?streak=hot|fire|nuclear: HOT STREAK's look held at a level · unstoppable|impossible: a streak of 20 | 30 reached 3 s after GO, then every 8 s, the whole moment (U9)
//   P4B — THE BOT ROOM: ?mode=match&rivals=1..7 (+ &spectate=1) — a match against the sims' bots (botmatch.js), nothing counts
//   7A — ?from=N: start N stages up the road (`?from=3` = straight to the JUMPS)
//   THE WEATHER ZONES — ?district=clear|fog|snow|storm|tunnel: start inside that zone · mouth (U10): two corners before THE TUNNEL CITY
//   U7 — ?sun=0..16: the day's sun held where it stands after N road corners
//   P5B — ?music=0: the old shared music (the whole list: play-keys.js)
import { h } from '../../ui/dom.js';
import { createStage } from './stage.js';
import { BEST_KEY, BEST_M_KEY, cleanBest, hintFor, learnRun, closeLine, ownsFrom, longestStreak, PLAY_STREAK_KEY } from './lines.js';
import { endCard } from './endscreen.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { PAGE_KEYS, mouthTune } from './play-keys.js';

const app = document.getElementById('app');
const Q = new URLSearchParams(location.search);
if (Q.has('debug')) { try { Q.delete('debug'); history.replaceState(null, '', `${location.pathname}${Q.toString() ? `?${Q}` : ''}`); } catch { /* fine */ } }
// THE DOOR (HIGH RISE's + FREEFALL's): NOTHING COUNTS — and nothing is even ASKED: every request to /api/ stops here, before it leaves the phone
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));

// the page's switches = the stage's A/B ones + the look + a fixed road (the lab's tuning switches are never read here)
// (THE WEATHER ZONES — GROUP 0: the list is play-keys.js's — `district`, `from` … were missing from the page's own copy)
const q = new URLSearchParams();
for (const k of PAGE_KEYS) if (Q.has(k)) q.set(k, Q.get(k));
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* a private window forgets */ } } };
const best = { read: () => ({ corners: cleanBest(ls.get(BEST_KEY)), metres: cleanBest(ls.get(BEST_M_KEY)) }), write: (c, m) => { ls.set(BEST_KEY, c); ls.set(BEST_M_KEY, m); } };

// THE END SCREEN (the cartridge's body + its own header + foot: PLAY AGAIN in the violet bar · SHARE | ☰'s HOW TO PLAY)
const EC = endCard({ header: 'solo' });
const againBtn = h('button.final-bar.sw-ec-again', { type: 'button' }, h('span.final-bar-t', 'PLAY AGAIN'));
const shareBtn = h('button.sw-ec-link', { type: 'button' }, 'SHARE');
const note = h('p.sw-ec-note', 'TEST PAGE — NOTHING COUNTS YET');
const endEl = h('div.sw-end', { hidden: true, role: 'dialog', 'aria-label': 'The run is over' }, EC.el, h('div.sw-ec-foot', againBtn, h('div.sw-ec-links', shareBtn)), note);
let pic = null, endAt = 0;
// P4B — THE BOT ROOM (`?mode=match&rivals=N`): the match's screen against bots — its own module, loaded alone (never the solo page's graph)
const BOTS = Q.get('mode') === 'match', LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
let S = null;
if (BOTS) {
  const newSeed = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return [...a].map(x => x.toString(36)).join(''); };
  lazyImport(import('./botmatch.js'), './botmatch.js').then(B => {
    const room = B.startBotMatch(app, createStage, { opts: { q, hook: '__swPlay', best, music: 'own', testBot: LOCAL ? (Q.get('bot') || '') : '' }, newSeed }, { rivals: Q.get('rivals') || 3, spectate: Q.get('spectate') === '1', seed: LOCAL ? (Q.get('mseed') || '') : '' });
    S = room.stage(); window.__swBots = room;
  }).catch(() => { app.textContent = 'The bot room could not load.'; });
} else S = createStage(app, {
  q, hook: '__swPlay', best, music: 'own', note: 'TEST PAGE — NOTHING COUNTS YET', tune: q.get('district') === 'mouth' ? mouthTune : null,
  onEnd: r => {
    const k = longestStreak(ls.get(PLAY_STREAK_KEY), r.streak); ls.set(PLAY_STREAK_KEY, k.mark);
    EC.set({ words: r.words, corners: r.corners, perfects: r.perfects, streak: r.streak, longest: k.longest, reached: r.stage + (r.from || 0) });
    EC.best(r.best, r.isNew, null);
    EC.close(closeLine({ corners: r.corners, best: r.best, gems: r.gems, wrecks: r.wrecks, road: r.from ? -1 : r.road, owns: ownsFrom(ls.get('ns:show')) }));   // (U1 — SO CLOSE; a run that began further on: no weather line)
    EC.hint(hintFor({ ticks: r.outTick, store: ls }));   // (FIX B — S20: THE FIRST-PLAY HINT — the test page's own phone memory)
    learnRun(ls, r.corners);
    endEl.hidden = false; endAt = performance.now();
    // THE SHARE CARD: the staged hero frame + the run's numbers — drawn + encoded while the end screen is read (never at the tap)
    pic = null;
    const shot = S.shot(960, 620);
    lazyImport(import('./share.js'), './share.js').then(m => { pic = m.pagePicture({ corners: r.corners, perfects: r.perfects, isNew: r.isNew, look: r.look, stage: r.stage + (r.from || 0) }, shot); pic.warm(); window.__swPlay.share = pic; }).catch(() => {});
  },
});
if (!BOTS) app.append(endEl);
const act = (el, fn) => { el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('pointerup', e => { e.stopPropagation(); fn(); }); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); };
act(againBtn, () => { if (performance.now() - endAt < 450) return; endEl.hidden = true; S.toTitle(); });
act(shareBtn, () => { if (pic) pic.send(); });
// ☰ — SOUND ON / OFF (the site's own setting underneath) + HOW TO PLAY (the shared sheet, lazy)
const menu = h('button.sw-menu', { type: 'button', 'aria-label': 'Menu' }, h('i.sw-menu-i', { 'aria-hidden': 'true' }, h('b'), h('b'), h('b')));
app.append(menu);
act(menu, () => {
  Promise.all([lazyImport(import('../../ui/sheet.js'), '../../ui/sheet.js')]).then(([SH]) => {
    const say = () => `SOUND ${S.sound(false) || 'ON'}`;
    const snd = h('button.sw-sheet-row', { type: 'button' }, say()), help = h('button.sw-sheet-row', { type: 'button' }, 'HOW TO PLAY');
    const sheet = SH.openSheet({ title: 'SIDEWAYS', kicker: 'TEST PAGE — NOTHING COUNTS YET', cls: 'sw-sheet', body: [snd, help] });
    snd.addEventListener('click', () => { S.sound(true); snd.textContent = say(); });
    help.addEventListener('click', () => { sheet.close(); lazyImport(import('../../ui/help-open.js'), '../../ui/help-open.js').then(m => m.openHelp('sideways', { only: true })).catch(() => {}); });
  }).catch(() => {});
});
