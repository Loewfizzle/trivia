// BREACH's DAILY — THE PHONE HALF (P4b — docs/breach.md "THE DAILY ON THE PHONE"; the server half: api/_lib/breach-daily.js, P4a). A DAILY RUN
// module for js/screens/daily.js#openRun (DAILY_RUNS — lazy, with the dailies screen: nothing of it in THE BOOT or any game's preload graph):
//   daily.create(…) → the run's shell · createApiJudge() → THE DAILY KIT's judge (start · checkpoint · ended · finish) · createView() → the game
// The view: START (the day's code from the SERVER — the same for everyone; the log so far: a resume REPLAYS it; THE FREE RETURN is the server's —
// a dead page's leave is recorded by START) → THE INTRO the first time a player opens BREACH on a BREACH day (skippable, never in the way) →
// THE GAME (js/games/breach/lab.js in its daily mode: the same code + rules as the lab + the playtest, on the SERVER's clock) → the CHECKPOINTS
// (the whole log at the start, each cleared layer, a leave — keepalive — and the end) → FINISH → `ended` (the SERVER's numbers + THE FILE for a
// judged full crack) → THE LOCKED TERMINAL + the dailies' two buttons (SHARE · BACK TO THE DAILIES) over the dark band under the keys.
// THE TICKET (js/daily/end-sheet.js) opens the same LOCKED TERMINAL from the server's read-back: `lockedTerminal(saved, …)` below.
// A RELEASED FILE (P4a's reviewer note): START names the days whose held crack the owner released since (`unlocked`); the first is read back
// (`ended` on ITS day) and shown once — FILE UNLOCKED on the glass, then the file — before today's run.
import { h } from '../../ui/dom.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { loadSheet } from '../lazy-view.js';
import { api } from '../../profile/api.js';
import { createDailyJudge } from '../../daily/judge.js';
import { endActions, endShare, recordFinish } from '../../daily/end.js';
import { again } from '../../daily/again.js';
import { settings, onSettings } from '../../audio/settings.js';
import { soundRow } from '../../audio/sound-state.js';
import { packLog, parseLog, LOG } from './daily.js';
import { createBreach } from './lab.js';

export const GAME_ID = 'breach';
/** THE INTRO (the owner's approved clip — Downloads\grok\breach\intro\BREACH-intro-final.mp4, re-encoded: 1170 × 1592, 60 fps, 5.1 s, no
 *  sound, H.264 faststart, 1.32 MB): its LAST FRAME is the game's own picture (the master, the screen blank), so it is laid EXACTLY where the
 *  master sits (the game's fit) and its last FADE_MS fade into the live picture */
export const INTRO = Object.freeze({ src: 'assets/breach/intro.mp4?v=p4b1', fadeMs: 300, waitMs: 2500, key: 'br:intro' });
/** the run's shell (one player, ONE TRY — its code comes from START) */
export const daily = {
  on: false,
  create: ({ date, uid, now, daySet } = {}) => ({ id: GAME_ID, mode: 'daily', matchId: `brd${String((daySet && daySet.day) || date || '').replace(/\D/g, '')}`, day: (daySet && daySet.day) || date, phase: 'play', playAt: 0, startedAt: now, participants: { [uid]: true } }),
};
/** THE DAILY KIT's judge: start · checkpoint (the whole log; `fin` closes it; `ka` = keepalive — a leave) · ended (the run's OWN day — a crack
 *  finished just past 4 am still reads its file) · finish */
export function createApiJudge() {
  return createDailyJudge(GAME_ID, { moves: { checkpoint: (add, { fin = false, ka = false, go = false } = {}) => ({ add, ...(fin ? { fin: 1 } : {}), ...(go ? { go: 1 } : {}), ...(ka ? { $ka: true } : {}) }), ended: () => ({}) } });   // (`ended` goes with the run's OWN day — run-day.js stamps it: a crack past 4 am reads its file · `go` — THE GO: the server records the start, then hands the code)
}
// (the E2E's + the look preview's hook — a local emulator page, or a preview; never the live site)
const TEST = typeof location !== 'undefined' && ((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '')) || !!globalThis.__breachPreview);
const muted = () => !soundRow(settings).effects;
const lookNow = () => (document.body && document.body.dataset.look === 'day' ? 'day' : 'night');
// THE END THAT IS OWED (PHONE BEHAVIOUR — BUG HUNT, Dec 23): the run's last checkpoint (its whole log, `fin`) used to be asked four times in ~4 s — a
// signal gone longer lost the END: the phone showed its own numbers, the server held a run still going (a loss played again on the next open, a full
// crack gone). Now it is kept until THE SERVER has it: asked for as long as the page lives — also once its screen is left — and, a page the phone
// threw away, before the next START (that START would record a LEAVE instead). The server judges it as any checkpoint: only what extends its log counts
const OWED = 'br:owed', OWED_MS = 30 * 60_000;
let owedMem = null, landing = null, sayFail = null;
function owedOf(uid) { let o = null; try { o = JSON.parse(localStorage.getItem(OWED) || 'null'); } catch { /* the memory copy */ } o = o || owedMem; return o && o.uid === uid && typeof o.add === 'string' ? o : null; }
function owe(o) { owedMem = o; try { localStorage.setItem(OWED, JSON.stringify(o)); } catch { /* private mode: this page alone keeps it */ } }
function unowe(o) { if (owedMem && owedMem.add === o.add) owedMem = null; try { const v = JSON.parse(localStorage.getItem(OWED) || 'null'); if (v && v.add === o.add && v.uid === o.uid) localStorage.removeItem(OWED); } catch { /* fine */ } }
/** a refusal of the END itself (the run is over, another log, a day gone) — never one of the phone's calls (429 slow_down, signed out, no card): that end stays owed */
const aboutRun = e => !!e && (e.status === 400 || e.status === 409 || e.status === 422) && e.code !== 'signed_out' && e.code !== 'busy';
/** the owed end sent until it is answered → Promise<{ refused? } | null> (null: none owed, or given up — it stays owed) */
export function landOwed(uid) {
  const o = owedOf(uid);
  if (!o) return Promise.resolve(null);
  if (landing && landing.add === o.add) return landing.p;
  const t0 = Date.now(), mine = { add: o.add, p: null };
  mine.p = again(() => api('daily', { action: 'checkpoint', game: GAME_ID, day: o.day, add: o.add, fin: 1 }, { keepalive: true }), { alive: () => !!owedOf(uid) && Date.now() - t0 < OWED_MS, onFail: () => { if (sayFail) sayFail(); } })
    .then(r => { if (r) unowe(o); return r && {}; }, e => { if (!aboutRun(e)) return null; unowe(o); return { refused: (e && e.code) || 'refused' }; })
    .finally(() => { if (landing === mine) landing = null; });
  landing = mine;
  return mine.p;
}

/** the SAVED RESULT the locked terminal draws from — the server's `ended` answer (`run`), its numbers only (+ THE FILE) */
export function savedOf(run, day = null) {
  if (!run || !run.end) return null;
  const f = run.file && typeof run.file.img === 'string' && Array.isArray(run.file.coords) ? { n: Number(run.file.n) || 1, of: Number(run.file.of) || 6, coords: run.file.coords.map(String), img: run.file.img } : null;
  return { end: run.granted ? 'granted' : String(run.end), layer: Number(run.layer) || 1, points: Number(run.points) || 0, at: Number(run.at) || 0, ...(f ? { file: f } : {}), ...(run.held ? { held: true } : {}), ...(day ? { day } : {}) };
}
/** the share card's inputs (docs/games/plan.md "BREACH — P4b": BREACH, LAYER NN · NN POINTS or ACCESS GRANTED · 100, the day — nothing else) */
export const shareInputsOf = (saved, day) => (saved ? { layer: saved.layer, points: saved.points, granted: saved.end === 'granted', day } : null);

/**
 * THE LOCKED TERMINAL with the dailies' two buttons (the run's end AND the ticket's sheet): the game mounted on `host` in its daily mode on a
 * SAVED result; SHARE (the card built before the tap) + BACK TO THE DAILIES laid over the dark band under the keys (fit.js#underKeys).
 * → { game, el, close() }
 */
export function lockedTerminal(host, saved, { day, onBack, offset = () => 0 } = {}) {
  return mountGame(host, { saved, day, onBack, offset });
}

function mountGame(host, { saved = null, seed = 0, events = [], day = null, onBack = null, offset = () => 0, checkpoint = null, go = null, ping = null, result = null, onReady = null, onFail = null } = {}) {
  let dock = null, share = null, gone = false, shareFor = '', recEl = null, note = '';
  const bar = h('div.br-dock', { hidden: true });
  // THE WAIT LINE STAYS (THE FABLE REVIEW): while the machine's pictures load (seconds on a slow line) the glass said nothing — a black screen —
  // and a picture that failed had nowhere to say so. The game takes the line away the moment it is ready, and writes its "can't load" there
  if (!host.querySelector('.br-wait')) host.prepend(h('p.br-wait', 'Powering up…'));
  host.append(bar);
  // A STUCK LOAD NAMES ITS STEP (THE LOAD FIX): 20 s on screen and not ready = ONE row in /admin's errors, with the step it stands at
  const onStall = step => lazyImport(import('../../errlog.js'), '../../errlog.js', import.meta.url).then(m => m.reportError(new Error(`BREACH not ready after 20 s, waiting at ${step}`), 'breach load')).catch(() => {});
  const share0 = () => (share ? share.send() : null);
  /** the buttons over the dark band (the dailies' endActions: SHARE secondary, BACK TO THE DAILIES main — no pills, gold never a button) */
  function onLocked(d, r) {
    if (gone) return;
    if (!d || !r) { bar.hidden = true; return; }
    dock = d;
    if (!bar.firstChild) {
      const A = endActions('br', { onShare: share0, onBack: onBack ? () => onBack(true) : null });
      A.next.remove(); recEl = A.rec;
      bar.append(A.el);
    }
    if (recEl && (note || r.rec) && (note || !recEl.textContent)) recEl.textContent = note || r.rec;   // (a same-day profile / a held day: the dailies' quiet line)
    const key = JSON.stringify([r.end, r.layer, r.points, day, lookNow()]);
    if (key !== shareFor) {
      shareFor = key;
      const inputs = shareInputsOf(r, day);
      share = endShare(async () => { const S = await lazyImport(import('./daily-share.js'), './daily-share.js'); return { cv: S.renderShare({ inputs, look: lookNow() }), name: 'breach-daily.png', line: S.shareLine(inputs) }; },
        () => `BREACH · ${r.end === 'granted' ? 'ACCESS GRANTED · 100 POINTS' : `LAYER ${String(r.layer).padStart(2, '0')} · ${r.points} POINTS`} · neonspeakeasy.com`, lookNow);
      share.warm();
    }
    // (laid from the visible bottom up: the band under the keys, and over the machine's dark foot where the band is shorter than the row)
    bar.style.bottom = `${Math.max(0, window.innerHeight - d.bottom)}px`;
    bar.hidden = false;
  }
  const game = createBreach(host, { mode: 'daily', daily: { seed, events, saved, offset, checkpoint, go, ping, result, muted, minGap: LOG.minGapMs }, onLocked, onReady, onFail, onStall });
  const off = onSettings(() => { if (!gone) game.setMuted(muted()); });
  if (TEST) window.__breachDaily = { ...(window.__breachDaily || {}), game: () => game, hook: () => game.hook, bar: () => bar };
  return {
    game, bar,
    /** one quiet line under the result (no signal: still trying) — '' = the line goes */
    say(t) { if (t === note) return; if (recEl && (t || recEl.textContent === note)) recEl.textContent = t; note = t; },
    close() { if (gone) return; gone = true; try { if (typeof off === 'function') off(); } catch { /* fine */ } game.unmount(); bar.remove(); },
  };
}

export function createView() {
  let host = null, ctx = null, gone = false, G = null, startedAt = 0, offset = 0, day = null, R = null;
  let sending = null, queued = null;
  const wait = ms => new Promise(res => setTimeout(res, ms));

  /** START → the run (a new one, a resume, or the day already played: THE LOCKED TERMINAL from the read-back) */
  async function go() {
    let r;
    const t0 = Date.now();
    // (an end this phone still owes goes first: a START would record a LEAVE in its place)
    if (owedOf(ctx.uid)) { await Promise.race([landOwed(ctx.uid), wait(8000)]); if (gone) return; if (owedOf(ctx.uid)) { fail(null); return; } }
    try { r = await ctx.judge.start(); } catch (e) { if (!gone) fail(e); return; }
    if (gone) return;
    const t1 = Date.now();
    offset = Number.isFinite(Number(r.now)) ? Number(r.now) - (t0 + t1) / 2 : 0;
    day = r.day || (ctx.game && ctx.game.day) || null;
    startedAt = Number(r.startedAt) || 0;
    R = r.run || null;
    // (the day already played — or ended by THIS start: a second leave recorded by the server = LOCKED OUT, not scored yet → FINISH first)
    const unl = R && Array.isArray(R.unlocked) && R.unlocked.length ? R.unlocked[0] : null;
    if (r.done == null && R && R.done) await recordFinish(() => ctx.judge.finish(), { wait, alive: () => !gone });
    if (r.done != null || (R && R.done)) { await lockedFromServer(); if (unl) released(unl, null); return; }
    const evs = R ? parseLog(R.ev || '') || [] : null;
    // (a run not started yet comes WITHOUT the day's code — it is handed with THE GO, once the server has recorded the start: the review)
    if (!R || !evs || (evs.length && !Number.isInteger(R.seed))) { fail(null); return; }
    const events = evs.map(e => ({ ...e, at: e.at + startedAt }));
    const fresh = !events.length;
    const intro = fresh && !introSeen(day) ? playIntro() : null;
    mount({ seed: fresh ? 0 : R.seed, events, intro });
    if (unl) released(unl, intro);
  }
  /** THE GO (the first touch): the server records the start on ITS clock and hands the day's code → { seed, events (absolute) } | null */
  async function goRun() {
    const t0 = Date.now();
    const r = await ctx.judge.checkpoint('', { go: true });
    if (Number(r && r.now) > 0) offset = Number(r.now) - (t0 + Date.now()) / 2;
    const ev = r && typeof r.ev === 'string' ? parseLog(r.ev) : null;
    if (!r || !Number.isInteger(r.seed) || !ev || !ev.length) return null;
    return { seed: r.seed, events: ev.map(e => ({ ...e, at: e.at + startedAt })) };
  }
  function mount({ seed, events, intro = null, saved = null }) {
    G = mountGame(host, {
      saved, seed, events, day, offset: () => offset,
      onBack: ctx.onBack ? stamp => ctx.onBack(stamp) : null,
      checkpoint: (evs, { kind }) => send(evs, kind),
      go: () => goRun(),
      ping: evs => send(evs, 'ping'),
      result: () => result(),
      onReady: () => { if (intro) intro.ready(G.game.hook.fit()); },
      onFail: () => { if (intro) intro.skip(); },
    });
    if (intro) intro.place(G.game.hook.fit());
    if (TEST) window.__breachDaily = { game: () => G && G.game, hook: () => G && G.game.hook, offset: () => offset, startedAt: () => startedAt, day: () => day, sent: () => sentLog, intro: () => !!host.querySelector('.br-intro'), bar: () => G && G.bar };
  }
  async function lockedFromServer() {
    let e = null;
    for (let i = 0; i < 3 && !e && !gone; i++) { e = await ctx.judge.ended().catch(() => null); if (!e) await wait(700 * (i + 1)); }
    if (gone) return;
    const saved = savedOf(e && e.run, day);
    if (!saved) { fail(null); return; }
    mount({ seed: 0, events: [], saved });
  }

  // ---- THE CHECKPOINTS: the WHOLE log each time (the server keeps it only when it EXTENDS what it holds); one in flight, the newest after it
  // (THE FABLE REVIEW's own reviewer: `gen` — a resync starts a NEW run of checkpoints: an older one's late answer is ignored, so the phone never
  //  starts again twice, and a stale `out_of_step` never closes the game that replaced it · `pinged` — tells the try in flight that a ping landed)
  let sentLog = '', gen = 0, pinged = null;
  const PING_MS = 4000;
  /** the server ANSWERED and refused (heard — it judges what it holds: the gate opens, as before) · false = lost: no answer, or its own trouble */
  const heard = e => !!e && e.status >= 400 && e.status < 500;
  const capped = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej({ status: 0, code: 'offline' }), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });
  /** → Promise<boolean>: the server HAS this log (true) · it can't be told now (false — a lost signal: THE SIGNAL GATE waits on it) */
  function send(evs, kind) {
    const add = packLog(evs.map(e => ({ ...e, at: Math.max(0, Math.round(e.at - startedAt)) }))), g0 = gen;
    if (kind === 'leave') { sentLog = add; return ctx.judge.checkpoint(add, { ka: true }).then(() => true, () => false); }   // (the page may be going: keepalive, never waited on)
    // THE PING (SIGNAL LOST — THE FABLE REVIEW): asked at once, NEVER behind the checkpoint in flight — that one may be hanging on the dead line for
    // its whole limit, four tries long (≈ 40 s of SIGNAL LOST after a 2 s hiccup) — and capped, so a ping that hangs never holds the next one up.
    // The server takes the two in any order (each is the whole log: the longer one is kept). A ping that lands SUPERSEDES the try in flight
    // (`pinged` — its log holds that one's): else the NEXT cleared layer's checkpoint would queue behind the hanging one, the gate shut again, and
    // a healthy line cost the second leave — LOCKED OUT (the reviewer)
    if (kind === 'ping') return capped(ctx.judge.checkpoint(add), PING_MS).then(() => { if (g0 !== gen) return false; sentLog = add; if (pinged) pinged(add); return true; },
      e => { if (g0 !== gen) return false; if (e && e.code === 'out_of_step' && !gone) { resync(); return false; } const ok = heard(e); if (ok && pinged) pinged(add); return ok; });
    if (kind === 'end') {   // (THE END THAT IS OWED, above — never behind the checkpoint in flight: each is the whole log, the server takes them in any order)
      owe({ uid: ctx.uid, day, add, at: Date.now() });
      return landOwed(ctx.uid).then(r => { if (!r) return false; sentLog = add; if (r.refused === 'out_of_step' && !gone && g0 === gen) resync(); return true; });
    }
    return new Promise(res => {
      const job = { add, tries: 4, gen: g0, waiters: [res] };
      if (queued) { job.waiters.push(...queued.waiters); }
      if (sending) { queued = job; return; }
      run(job);
    });
  }
  function run(job0) {
    sending = (async () => {
      let j = job0;
      while (j) {
        let ok = false;
        for (let t = 0; t < j.tries && !gone && j.gen === gen; t++) {
          const job = j, done = ctx.judge.checkpoint(job.add).then(() => 'ok');
          // (a ping whose log holds this one's has landed: this try is over, whatever the hanging call answers later)
          const over = new Promise(res => { pinged = log => { if (log === job.add || log.startsWith(`${job.add},`)) res('ping'); }; });
          try {
            const how = await Promise.race([done, over]);
            pinged = null;
            if (how === 'ping') done.catch(() => {}); else if (job.gen === gen) sentLog = job.add;
            ok = true; break;
          } catch (e) {
            pinged = null;
            if (job.gen !== gen) break;                 // (an older run's late answer: nothing of it counts)
            const c = e && e.code;
            if (c === 'out_of_step' && !gone) { resync(); break; }   // (another device played on: START again — the server's log wins)
            if (heard(e)) { console.warn('[breach daily] checkpoint refused', c); ok = true; break; }   // (refused, not lost: the gate opens — the server judges what it holds)
            if (t + 1 < job.tries) await wait(600 * (t + 1));
          }
        }
        j.waiters.forEach(w => w(ok && j.gen === gen));
        j = queued; queued = null;
      }
    })().finally(() => { sending = null; pinged = null; });
  }
  function resync() { gen++; queued = null; pinged = null; if (G) { G.close(); G = null; } host.replaceChildren(h('p.br-wait', 'Powering up…')); go(); }

  /** the run ended: the last checkpoint landed (fin), FINISH (heard by the dailies screen — the stamp, the sweep), then `ended` on the run's OWN day */
  async function result() {
    const say = t => { if (!gone && G) G.say(t); }, lost = () => say('NO SIGNAL — STILL TRYING TO SCORE IT'), g0 = gen, judge = ctx.judge;
    sayFail = lost;
    await landOwed(ctx.uid);
    if (sayFail === lost) sayFail = null;
    if (g0 !== gen) return null;   // (another device's log won: the run started again)
    // (left meanwhile: a minute more — then the server scores the ended run itself, at this player's next `today`)
    const t0 = Date.now(), up = () => !gone || Date.now() - t0 < 60_000;
    const fin = { resp: await again(() => judge.finish(), { alive: up, onFail: lost }).catch(() => null) };
    if (gone) return null;
    const e = await again(() => judge.ended(), { alive: () => !gone, onFail: lost }).catch(() => null);
    if (gone) return null;
    say('');
    if (e && Number(e.now) > 0) offset = Number(e.now) - Date.now();
    const saved = savedOf(e && e.run, day);
    if (saved && fin.resp && fin.resp.counted === false) saved.rec = fin.resp.held ? 'YOUR SCORE IS BEING CHECKED' : 'COUNTS FROM TOMORROW';
    return saved;
  }

  /** A RELEASED FILE (once): its own day read back → FILE UNLOCKED on the glass, then the file */
  async function released(d, intro = null) {
    const e = await api('daily', { action: 'ended', game: GAME_ID, day: d }).catch(() => null);   // (ITS day — the judge would stamp today's run's own)
    const s = savedOf(e && e.run, d);
    if (!s || !s.file || gone) return;
    // (never under THE INTRO, never mid-run — the tap clock runs on: idle, or the locked screen; then the server takes its mark off — once SHOWN)
    const show = () => {
      if (gone) return;
      if (G && G.game.canUnlock() && (!intro || intro.done()) && G.game.unlocked(s.file)) { api('daily', { action: 'ended', game: GAME_ID, day: d, seen: 1 }).catch(() => {}); return; }
      setTimeout(show, 400);
    };
    show();
  }

  // ---- THE INTRO (the first open on a BREACH day, per player — never a refresh, the free return or the locked terminal)
  function introSeen(d) {
    const k = `${(ctx && ctx.uid) || ''}|${d || ''}`;
    try { if (localStorage.getItem(INTRO.key) === k) return true; localStorage.setItem(INTRO.key, k); } catch { /* private mode: it plays each open */ }
    return false;
  }
  function playIntro() {
    const v = h('video.br-intro', { muted: '', playsinline: '', 'webkit-playsinline': '', preload: 'auto', 'aria-hidden': 'true', disablepictureinpicture: '' });
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    const veil = h('div.br-intro-veil', h('p.br-intro-skip', 'TAP TO SKIP'));
    let done = false, ended = false, ready = false, placed = false;
    const finish = () => {
      if (done) return; done = true;
      veil.classList.add('is-out'); v.classList.add('is-out');
      setTimeout(() => { v.remove(); veil.remove(); try { v.removeAttribute('src'); v.load(); } catch { /* fine */ } }, INTRO.fadeMs + 60);
    };
    const maybeEnd = () => { if (ended && ready) finish(); };
    veil.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); finish(); });
    v.addEventListener('timeupdate', () => { if (!ended && v.duration && v.currentTime >= v.duration - INTRO.fadeMs / 1000) { ended = true; maybeEnd(); } });
    v.addEventListener('ended', () => { ended = true; maybeEnd(); });
    v.addEventListener('error', finish);
    const slow = setTimeout(() => { if (!done && (v.readyState < 3 || v.paused)) finish(); }, INTRO.waitMs);   // (slow or refused: never in the way — the picture instead)
    v.addEventListener('playing', () => clearTimeout(slow), { once: true });
    host.append(v, veil);
    v.src = INTRO.src;
    const p = v.play(); if (p && p.catch) p.catch(finish);
    const fitTo = f => { if (!f || !f.w) return; placed = true; Object.assign(v.style, { left: `${f.left.toFixed(2)}px`, top: `${f.top.toFixed(2)}px`, width: `${f.w.toFixed(2)}px`, height: `${f.h.toFixed(2)}px` }); };
    return { place: fitTo, ready(f) { fitTo(f); ready = true; maybeEnd(); }, skip: finish, placed: () => placed, done: () => done };
  }

  function fail(e) {
    if (gone) return;
    if (G) { G.close(); G = null; }
    const why = e && e.code === 'busy' ? 'ONE MOMENT — TRY AGAIN' : e && e.code === 'no_daily' ? 'BREACH ISN’T ON TODAY' : 'THE TERMINAL COULDN’T START — CHECK YOUR SIGNAL';
    host.replaceChildren(h('div.br-fail', h('p.br-fail-t', why), h('div.br-fail-foot', endActions('br', { onShare: () => {}, onBack: ctx.onBack ? () => ctx.onBack(false) : null }).el)));
    host.querySelector('.br-share')?.remove();
    host.querySelector('.br-end-next')?.remove();
  }

  return {
    mount(el, st) {
      host = h('div.br-app.br-daily');
      host.append(h('p.br-wait', 'Powering up…'));
      el.append(host); ctx = st;
      loadSheet('breach-lab').then(() => { if (!gone) go(); });
    },
    update() {},
    /** a run in play on this phone (THE ROOM WINS reads it) */
    playing: () => { const s = G && G.game.hook.state(); return !!(s && G.game.mode() === 'run' && /^(line|play|input|clear)$/.test(s.phase)); },
    left: () => 0,
    /** THE ROOM WINS: a room's game takes the phone — the run's LEAVE (the engine's own rule: one free return) is told as the view closes */
    roomWon() {},
    unmount() { gone = true; queued = null; if (G) { G.close(); G = null; } if (host) host.remove(); },
  };
}
