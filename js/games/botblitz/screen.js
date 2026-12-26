// BOT BLITZ — THE GAME's SCREEN on the site (P4A — docs/botblitz.md "THE GAME" · "THE PROOF"). THE STAGE is the lab's own (stage.js: one game, no second copy); this file
// gives it the site's half: THE GO (the touch → the server stamps the run + hands out the seed), the names above you (loaded once, as the run starts), the run's kept steps
// (a refresh goes on), THE END (the packed log is written down first, then sent by the queue — never lost, never twice), and the one line the server's answer decides.
// A run the server never stamped still PLAYS, on a seed of its own, and SAYS it is not counted.
import { h } from '../../ui/dom.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { dbRef, set as dbSet, expectRefusal } from '../../firebase.js';
import { isHost, setState, state } from '../../store.js';
import { api, board } from '../../profile/api.js';
import { queueReport, keepParcel, matchKey, onOutcome, outcomeFor } from '../../profile/queue.js';
import { createSfx } from './sfx.js';
import { createSound } from './sound.js';
import { setPlayer } from './cues.js';
import { RULES } from './tuning.js';
import { packLog, unpackLog, unpackPresses, sealOf } from './runlog.js';
import { BOARD, END_BOARD, BEST_KEY, peopleOf, endLine } from './lines.js';
import { createStage, newSeed } from './stage.js';
import { createLoading, tap } from './loading.js';
import { bossAway } from './near.js';
import { feed } from './feed.js';

/** the seed is waited this long, then the run is the phone's own (NOT COUNTED · NO SIGNAL) · a report waits this long for the room's own end */
export const GO_WAIT_MS = 4000, REPORT_WAIT_MS = 12_000;
/** the names on the board of all players that are looked at */
const WORLD_N = 100;
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');
/** the E2E's own (a local emulator page only): &bbauto=1 | worst = it steers itself · &bbstress=300 = THE SPEED's: that many bots, topped up (never on the site) */
const testOpts = () => { const a = TEST ? new URLSearchParams(location.search).get('bbauto') : null; const n = TEST ? Number(new URLSearchParams(location.search).get('bbstress')) || 0 : 0; return { ...(a ? { auto: a === 'worst' || a === 'still' ? a : true } : {}), ...(n ? { stress: n } : {}) }; };
const ls = { get: (k, S = localStorage) => { try { return JSON.parse(S.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }, del: k => { try { localStorage.removeItem(k); } catch { /* fine */ } } };
/** the run that is on (a refresh goes on from it) · the last one that ended (a refresh on its end card shows it again) */
const RUN_KEY = 'bb:run', END_KEY = 'bb:end';

// THE SCENE STAYS WARM over PLAY AGAIN (the console mounts a fresh view for the next match): the stage is parked 2.5 s
let parked = null, snd = null;
const unpark = () => { if (!parked) return null; clearTimeout(parked.t); const p = parked; parked = null; return p; };
const drop = p => { p.S.dispose(); p.app.remove(); };
const park = (S, app) => { if (parked) { clearTimeout(parked.t); drop(parked); } app.remove(); const p = parked = { S, app, t: setTimeout(() => { if (parked === p) { parked = null; quiet(); drop(p); } }, 2500) }; };
/** the game's sounds: one player for the page; its engine, its slider + its mute are the site's own (the music goes on under them) */
function sound() { try { if (!snd) { const s = createSfx({ fetchFn: feed.fetch }); s.on = true; snd = { s, player: createSound(s) }; } setPlayer(snd.player); return snd.s; } catch { return null; } }   // (its files: arrive.js)
// AT THE TAP (P4E, index.js#atTap): the game is built under its loading picture while the city still makes the room; the match, when it is here, takes it over
let early = null, up = 0;   // (up = matches on the screen)
/** → { off() } · null = the match was here first + has the picture */
export function ahead() {
  const pic = tap.take(); if (!pic) return null; if (up) { pic.off(); return null; } if (early) early.off(); const app = h('div.bb-app.bb-in'), under = h('div', { style: { position: 'fixed', inset: '0', zIndex: '59' } }, app); let bind = null; const bound = new Promise(ok => { bind = ok; }), wait = { people: () => null, city() {}, broke() {} }; document.body.append(under);
  let S = null; try { S = createStage(app, { load: pic, tapped: tap.at, sfx: sound(), bound, game: wait, wait: () => createLoading(), ...testOpts() }); } catch (e) { under.remove(); throw e; }
  const mine = early = { S, app, pic, wait, take() { if (early === mine) early = null; bind(); under.remove(); return mine; }, off() { if (early !== mine) return; early = null; quiet(); S.dispose(); under.remove(); pic.off(); } }; return mine;
}
/** what kind of phone it is, for the kept run's note */
const phoneKind = () => { const u = navigator.userAgent, m = /(iPhone|iPad).*? OS (\d+)[._](\d+)/.exec(u), a = /Android (\d+)/.exec(u); return m ? `${m[1]} ${m[2]}.${m[3]}` : a ? `Android ${a[1]}` : /Macintosh/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'other'; };
const quiet = () => { setPlayer(null); try { if (snd) snd.s.quiet(); } catch { /* polish */ } };

export function createView() {
  let S = null, app = null, st = null, gone = false, code = '', uid = '', matchId = '', key = '', off = null, people = null, stamp = null, net = 'wait', on = false, over = false, spent = false, best0 = 0, sent = 0, leaving = false;
  const dup = () => !!(st && st.dupTab), known = () => Math.max(people ? people.best : 0, Number(ls.get(BEST_KEY)) || 0);
  const report = (msg, kind) => lazyImport(import('../../errlog.js'), '../../errlog.js').then(m => m.reportError(new Error(msg), kind)).catch(() => {});

  /** ANOTHER RULES VERSION: this page is older (or newer) than the server → it is loaded again BEFORE the run, never after; twice in a minute = it plays, uncounted */
  function reload() {
    let at = 0; try { at = Number(sessionStorage.getItem('bb:rl')) || 0; } catch { at = Date.now(); }
    if (Date.now() - at < 60_000) return false;
    try { sessionStorage.setItem('bb:rl', String(Date.now())); } catch { return false; }
    leaving = true; location.reload(); return true;
  }
  /** the names above me — once a run, as it starts */
  function names() {
    const m = matchId; people = null; best0 = known();
    Promise.all([api('profile', { action: 'table', b: BOARD }).then(r => (r && r.rows) || null, () => null), board(BOARD, 'all', { n: WORLD_N }).then(r => (r && r.rows) || null, () => null)]).then(([table, world]) => {
      if (gone || m !== matchId || (!table && !world)) return;
      const P = peopleOf({ table, world }); people = { ...P, best: Math.max(P.best, best0) }; if (!over) best0 = people.best;
    });
  }
  /** THE GO → { seed } (stage.js#ask) · null = the page goes */
  async function go() {
    const m = matchId, own = why => { net = why; stamp = null; return { seed: newSeed() }; };
    over = false; on = true; net = 'wait'; stamp = null; names();
    if (dup()) return own('dup'); if (spent) return own('net');
    const k = ls.get(RUN_KEY), was = k && k.key && k.key !== key ? [String(k.key).slice(String(k.key).indexOf('_') + 1), k.t] : null;   // (P4D: a run he left — the server's row learns how far it came)
    spent = true;
    const until = performance.now() + GO_WAIT_MS, asked = () => api('report', { bbGo: m, code, rs: RULES, ...(was ? { was } : {}) }, { timeout: Math.max(500, until - performance.now()) });
    let r = null;
    const late = new Promise(res => setTimeout(() => res({ late: true }), GO_WAIT_MS));
    try { r = await Promise.race([asked().catch(e => (e && e.status > 0 && e.status < 500 ? { ok: false, code: e.code } : new Promise(res => setTimeout(res, 350)).then(asked))), late]); } catch { r = null; }
    if (gone || m !== matchId) return null;
    if (!r || r.late) return own('net');
    if (r.ok) { stamp = { go: r.go, sd: r.seed, rs: r.rs, tk: r.tk }; net = 'ok'; return { seed: r.seed }; }
    if (r.code === 'old_rules') return reload() ? null : own('old');
    return own(r.code === 'again' ? 'again' : 'no');
  }
  /** what is kept while the page may be gone for good: the steps so far */
  const snap = run => { if (!over && run && !dup()) ls.set(RUN_KEY, { key, net, stamp, seed: run.seed, t: run.t, l: packLog(run.log, run.presses), rs: RULES, best0 }); };
  /** THE END: the log is written down (the queue sends it, then asks for the result) + the room is told that the run is over */
  function ended(run, R) {
    if (over) return; over = true; on = false; ls.del(RUN_KEY);
    if (net === 'ok' && stamp) {
      const l = packLog(run.log, run.presses); keepParcel(key, { bbEnd: matchId, code, l, t: R.ticks, w: sealOf(l, R), ...stamp, ph: { k: phoneKind(), w: innerWidth, h: innerHeight, ...S.note() } });
      const g = st && st.game && st.game.matchId === matchId ? st.game : { id: 'botblitz', matchId };
      queueReport(code, { id: g.id, matchId, mode: 'solo', phase: 'final', participants: { [uid]: true } }, { wait: REPORT_WAIT_MS });
    }
    try { sessionStorage.setItem(END_KEY, JSON.stringify({ key, net, best0, R, aw: bossAway(run) })); } catch { /* fine */ }
    close(R);
  }
  /** the match ends (the director reads it: director.js); a phone that may not say so goes the console's way out */
  function close(R) {
    const g = st && st.game; if (!g || g.matchId !== matchId || g.phase !== 'play' || sent) return;
    sent = 1;
    if (!isHost()) { setTimeout(() => { if (!gone) setState({ quit: matchId }); }, 3000); return; }
    expectRefusal(`rooms/${code}/game`, 'botblitz: the end of a run — this phone is no longer the host', 8000, 'not-host');
    dbSet(dbRef(`rooms/${code}/game/x/${uid}`), { s: R.score, t: R.ticks, p: R.peak, z: R.zone }).catch(() => { sent = 0; });
  }
  /** what the server said about this run → a word of lines.js#NOT · 'ok' */
  function heard(o) {
    if (!o || net !== 'ok') return;
    if (o.hd) net = 'held'; else if (o.would || o.error === 'off') net = 'off'; else if (o.none || o.error || o.skip || (o.rjw && o.rjw.length)) net = 'no'; else net = 'done';
    rec = net === 'done' && (o.pbs || []).some(p => p && p.b === BOARD); const v = Number(o.sc) || 0;
    if (net === 'done') { ls.set(BEST_KEY, Math.max(known(), v)); }
    if (S && over) S.relabel();
  }
  let rec = false;
  const card = d => endLine({ ...d, state: net === 'ok' ? 'wait' : net === 'done' ? 'ok' : net, best: best0, record: rec, people });
  /** PLAY AGAIN: the next match at once (games/kit/again.js) · no line to the room = the next run right here, not counted */
  function again() {
    lazyImport(import('../kit/again.js'), '../kit/again.js').then(A => (A.canInstant() ? A.instantAgain() : false), () => false).then(ok => { if (!ok && !gone && S && S.state() === 'over') { rec = false; S.again(); } });
  }
  function city() { if (leaving) return; leaving = true; const P = globalThis.__nsPlayNow; Promise.resolve(P && P.isSolo && P.isSolo() ? P.leave() : lazyImport(import('../../host.js'), '../../host.js').then(m => m.backToLobby())).catch(() => {}).then(() => { leaving = false; }); }
  /** THE BOARD from the end card: the console's ONE block (ui/end-board.js — GLOBAL TOP 10 · ☐ FRIENDS ONLY = YOUR TABLE, your own row in view) in a sheet: the card keeps its one line */
  let table = null, opening = false;
  function showBoard() {
    if (table || opening) return; opening = true;
    Promise.all([lazyImport(import('../../ui/sheet.js'), '../../ui/sheet.js', import.meta.url), lazyImport(import('../../ui/end-board.js'), '../../ui/end-board.js', import.meta.url)]).then(([Sh, B]) => {
      if (gone || !over) return; const slot = h('div'); let E = null;
      table = Sh.openSheet({ title: 'BEST SCORE', kicker: 'BOT BLITZ', cls: 'bb-board', body: slot, onClose: () => { if (E) E.destroy(); table = null; } }); E = B.mountEndBoard(slot, END_BOARD, { me: uid });
    }).catch(() => {}).then(() => { opening = false; });
  }
  /** the phone can't draw any more (stage.js — LOST GRAPHICS): the run is LEFT, back to the game's card */
  function broke() {
    on = false; city(); let n = 0;
    const show = () => { if ((!globalThis.__nsGameCard || state.code || state.view !== 'title' || !globalThis.__nsGameCard('botblitz')) && n++ < 100) setTimeout(show, 150); }; show();
  }
  /** what the page comes back to, read before anything is built: an end card · a run in the middle · null = a new run */
  let first = null, log0 = null, taps0 = null;
  function comes() {
    const g = st.game, e = ls.get(END_KEY, sessionStorage), k = ls.get(RUN_KEY); if (e && e.key === key && e.R) return { end: { zone: e.R.zone, boss: e.R.boss } }; if (g && g.phase === 'final') { const r = (g.results || {})[uid] || {}; return { end: { zone: r.z || 1, boss: 0 } }; }
    log0 = k && k.key === key && k.rs === RULES ? unpackLog(k.l) : null; taps0 = log0 ? unpackPresses(k.l) : null; if (!taps0) log0 = null; return log0 ? { run: { seed: k.seed, log: log0, presses: taps0, t: k.t } } : null;
  }
  const hooks = { broke, go, over: ended, card, people: () => people, again, city, board: showBoard, snap };

  /** the page was loaded again: on an end card → that card · in the middle of a run → PAUSED · 3 · 2 · 1, it goes on */
  async function back() {
    const g = st.game, e = ls.get(END_KEY, sessionStorage), k = ls.get(RUN_KEY);
    if (e && e.key === key && e.R) {
      spent = over = true; net = e.net; best0 = e.best0 || 0; const o = outcomeFor(key); if (o) heard(o); names(); best0 = e.best0 || 0; close(e.R);
      const R = e.R; await S.stand({ zone: R.zone, by: R.by, score: R.score, ticks: R.ticks, peak: R.peak, boss: R.boss, overtime: R.overtime, fight: null, away: e.aw || 0, R, line: { text: card({ score: R.score, boss: R.boss, overtime: R.overtime }) } }); return true;
    }
    if (g.phase === 'final') { const r = (g.results || {})[uid] || {}; spent = over = true; net = 'no'; const o = outcomeFor(key); if (o && !o.none && !o.hd) { net = 'done'; } else if (o && o.hd) net = 'held'; await S.stand({ zone: r.z || 1, by: r.b || 0, score: r.s || 0, ticks: r.t || 0, peak: r.p || 0, R: { score: r.s || 0, ticks: r.t || 0, boss: 0, overtime: 0 }, line: { text: card({ score: r.s || 0 }) } }); return true; }
    const log = log0; if (!log || !k) return false;
    spent = on = true; over = false; net = k.net; stamp = k.stamp; names(); best0 = Math.max(best0, k.best0 || 0);
    if (await S.resume({ seed: k.seed, log, presses: taps0, t: k.t })) return true;
    net = 'again'; on = false; return false;
  }

  return {
    mount(el, state) {
      st = state; code = state.code; uid = state.uid; matchId = state.game ? state.game.matchId : ''; key = matchKey(code, matchId);
      const had = unpark(), next = !!had && state.game && state.game.phase === 'play', pre = early, mine = tap.take(); up++; sound(); first = comes(); if (had && pre) pre.off(); if (had && mine) mine.off();
      if (had) { S = had.S; app = had.app; el.append(app); S.bind(hooks); }
      else if (pre && !first) { const E = pre.take(); S = E.S; app = E.app; el.append(app); S.bind(hooks); }   // (built since the tap)
      else {
        if (pre) pre.off(); app = h('div.bb-app.bb-in'); el.append(app);
        S = createStage(app, { load: mine || createLoading(app), tapped: mine ? tap.at : 0, sfx: sound(), game: hooks, first, then: first ? () => (gone || on ? null : back().catch(e => { console.warn('botblitz back', e); report(`BOT BLITZ: the run could not go on (${e && e.message})`, 'view'); })) : null, wait: () => createLoading(app), ...testOpts() });
      }
      off = onOutcome((k, o) => { if (k === key && !gone) heard(o); });
      if (TEST) globalThis.__bbGame = { stage: S, state: () => ({ matchId, key, net, stamp, on, over, spent, rec, best0, people }) };
      if (next) { S.again(); return; }
      if (had) S.ready.then(() => { if (!gone && !on) return back(); return null; }).catch(e => { console.warn('botblitz back', e); });
      // HELLO: is this page on the server's rules? (and the server's function is awake for the touch)
      api('report', { bbGo: '', rs: RULES }).then(r => { if (!gone && r && r.code === 'old_rules' && !on && !over) reload(); }, () => {});
      S.ready.catch(e => { console.warn('botblitz start', e); report(`BOT BLITZ: could not start (${e && e.message})`, 'view'); });
    },
    update(state) { st = state; if (over && S) { const e = ls.get(END_KEY, sessionStorage); if (e && e.key === key && !sent && st.game && st.game.phase === 'play' && isHost()) close(e.R); } },
    /** a run that is on is never taken off the screen by the room */
    holdsRun: () => on && !over && !gone && !dup(),
    unmount() {
      up = Math.max(0, up - 1);
      if (S && on && !over) S.keep(); gone = true; if (off) off(); if (table) table.close();
      if (S) { if (performance.now() - (globalThis.__nsAgainAt || -1e9) < 3000) park(S, app); else { quiet(); drop({ S, app }); } }
      S = null;
    },
  };
}
