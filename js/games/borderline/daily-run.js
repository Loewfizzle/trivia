// BORDERLINE's DAILY — THE PHONE HALF (docs/borderline.md "THE DAILY"; the server's: api/_lib/borderline-daily.js + borderline-run.js). A DAILY RUN module for js/screens/daily.js#openRun (DAILY_RUNS:
// lazy, nothing of it in THE BOOT):  daily.create(…) → the run's shell · createApiJudge() → THE DAILY KIT's judge · createView() → the screen.
// THE GAME IS THE LAB's (stage.js + stop.js, one code): this file only says where its steps come from (`source`), which look the day has, and what the end does. Every call is asked again until it
// is through (js/daily/again.js): a tap in a tunnel is kept, never lost. `finishedEnd`: the same end screen again, from a
// finished ticket (js/daily/end-sheet.js).
import { h } from '../../ui/dom.js';
import { loadSheet } from '../lazy-view.js';
import { createDailyJudge } from '../../daily/judge.js';
import { again } from '../../daily/again.js';
import { todayNow } from '../../daily/today.js';
import { keepFoot, seenHeight } from '../../daily/foot.js';
import { BEING_CHECKED, NOT_COUNTED, COUNTS_FROM_TOMORROW, gatedWhy } from '../../daily/today-logic.js';
import { backWord } from '../../daily/back-day.js';
import { dailyPoints } from '../../core/daily-points.js';
import { toast } from '../../ui/toast.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { createStage } from './stage.js';
import { pageSfx } from './sfx.js';
import { createSound } from './sound.js';
import { cssOf, lookOfDay } from './look.js';
import { FIND_AT } from './steps.js';

export const GAME_ID = 'borderline';
/** THE DAILY'S VIEW, ONE SWITCH (Ben, Dec 26): the wider view (camera.js#WIDE) and the names that keep off what was offered and off the asked state (names.js, pick-spot.js). false = the daily as it was before them; the deals know the names of both (api/_lib/borderline-near.js) */
export const DAILY_VIEW = true;
/** … AND ITS FINGERS, ANOTHER ONE (Ben, Dec 26): the start view of the middle, pinch and drag in a country's question, the hint (camera.js#WIDE, hand.js, hint.js). false = the daily as it was that morning (camera.js#WIDE_WAS: 30 / 12 pt, 2,600 km, its ring) */
export const DAILY_FINGERS = true;
const FONT = 'https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@700;800&display=swap', NO_LINE = 'No signal. Your score is safe, still sending it.';
// (the tests' hook: a local emulator page alone)
const TEST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '');

/** the run's shell (one player, ONE TRY: its questions come from the server, one at a time) */
export const daily = {
  on: false,
  create: ({ date, uid, now, daySet } = {}) => ({ id: GAME_ID, mode: 'daily', matchId: `bld${String((daySet && daySet.day) || date || '').replace(/\D/g, '')}`, day: (daySet && daySet.day) || date, phase: 'play', playAt: 0, startedAt: now, participants: { [uid]: true } }),
};
/** THE DAILY KIT's judge: start · open (question k is on the screen) · answer · pause (THE ROOM WINS: the clocks stand still) · finish */
export function createApiJudge() {
  return createDailyJudge(GAME_ID, { moves: { open: k => ({ k }), answer: (k, x) => ({ k, ...x }), pause: room => (room ? { room } : {}), resume: () => ({}) } });
}

/** WHERE THE STEPS COME FROM (stage.js `source`): each call goes on until it is answered, or refused, or nobody is there any more */
export function createSource(judge, { alive = () => true, onRefused = () => {}, onDone = () => {} } = {}) {
  let lost = false, at = -1, here = false;
  const asked = (call, up) => again(call, { alive: up, onFail: e => { lost = !e || !e.status; } }).then(r => { lost = false; return r; }, e => { lost = false; return { refused: (e && e.code) || 'error' }; });
  return {
    lost: () => lost || (typeof navigator !== 'undefined' && navigator.onLine === false),
    async begin() { at = -1; const r = await asked(() => judge.start(), alive); if (!r) return null; if (r.refused || !r.run) { onRefused(r.refused || 'error'); return null; } if (r.run.done && r.done == null) onDone(r.run); return { ...r.run, now: Number(r.now) || Date.now() }; },
    async open(k) { at = k; const r = await asked(() => judge.open(k), () => alive() && at === k); return r && !r.refused ? r : null; },
    /** the run was played on this page, to its last answer at least: its end counts up (one that was over already stands there at once) */
    here: () => here,
    async answer(k, x) { at = -1; here = true; const r = await asked(() => judge.answer(k, k === FIND_AT ? { put: x.put } : { i: x.i }), alive); return r && !r.refused ? r : null; },
    done: v => onDone(v),
  };
}

/** the line under the score: "84 points · Back Wednesday" (the points without a place's bonus; the day it is really back, from the run's OWN day) */
export const endLineOf = (right, day) => { const p = dailyPoints(GAME_ID, right, day); return `${p} ${p === 1 ? 'point' : 'points'} · Back ${backWord(GAME_ID, day)}`; };
/** SHARE: its card is drawn while the end screen stands there (daily-share.js) → a tap's work */
function sharer(E, day) {
  const inputs = { right: E.right, ms: E.ms, rows: E.rows, day }, M = lazyImport(import('./daily-share.js'), './daily-share.js', import.meta.url).then(m => m.prepEnd({ inputs })).catch(() => null);
  return async () => { const P = await M, how = P ? await P.send() : 'failed'; if (how === 'copied') toast('Copied. Paste it anywhere.'); else if (how === 'failed') toast('That didn’t work. Try again.', 'warn'); };
}
/** A FINISHED TICKET (js/daily/end-sheet.js): the end screen from the server's `ended` → { close } */
export function finishedEnd(host, r, { onBack }) {
  const day = r.day, look = lookOfDay(day), E = r.run, why = gatedWhy(todayNow(), GAME_ID), rec = why === 'held' ? BEING_CHECKED : why === 'rejected' ? NOT_COUNTED : why ? COUNTS_FROM_TOMORROW : '', send = sharer(E, day), vv = globalThis.visualViewport;
  if (!document.querySelector('link[data-bl-font]')) document.head.append(h('link', { rel: 'stylesheet', href: FONT, 'data-bl-font': '1' }));
  const size = () => { const v = seenHeight({ layer: host.offsetHeight, inner: innerHeight, visual: vv ? vv.height * (vv.scale || 1) : NaN }); host.style.maxHeight = v ? `${v}px` : ''; };
  size(); addEventListener('resize', size); const stage = createStage(host, { look, wider: DAILY_VIEW, aside: DAILY_VIEW, fingers: DAILY_FINGERS, paintOn: host.closest('.sh') || host, ended: E, endLine: e => endLineOf(e.right, day), onShare: send, onHome: () => onBack() }); if (rec) stage.hud().last.rec.textContent = rec; if (TEST) window.__borderlineSheet = { stage };
  return { close() { removeEventListener('resize', size); stage.dispose(); if (TEST) delete window.__borderlineSheet; } };
}

const WHY = { no_daily: 'BORDERLINE isn’t on today.', signed_out: 'Your card has to sign in again.', no_profile: 'You need a card to play the dailies.' };

export function createView() {
  let host = null, ctx = null, gone = false, stage = null, sfx = null, foot = null, vars = null, score = null, send = null;
  async function open() {
    const t = todayNow(), before = t && t.startedDay && t.startedDay[GAME_ID], day = before || (ctx.game && ctx.game.day) || (t && t.day), look = lookOfDay(day), body = document.body, fail = h('p.bl-fail', { role: 'status' });
    if (!document.querySelector('link[data-bl-font]')) document.head.append(h('link', { rel: 'stylesheet', href: FONT, 'data-bl-font': '1' }));
    try { sfx = pageSfx(); } catch { sfx = null; }
    foot = keepFoot(host); vars = Object.keys(cssOf(look));
    const source = createSource(ctx.judge, { alive: () => !gone, onRefused: c => { fail.textContent = WHY[c] || 'The questions couldn’t load. Try again.'; }, onDone: () => finish() });
    stage = createStage(host, { look, wider: DAILY_VIEW, aside: DAILY_VIEW, fingers: DAILY_FINGERS, paintOn: body, source, sound: sfx ? createSound(sfx) : null, goesOn: !!(before || (t && t.started && t.started[GAME_ID])), count: () => source.here(), endLine: E => { send = send || sharer(E, day); return endLineOf(E.right, day); }, onShare: () => send && send(), onGold: (on, l) => { body.classList.toggle('bl-gold', on); if (foot) foot.paint((on ? l.b : l.a).ink); }, onHome: stamp => { if (ctx.onBack) ctx.onBack(!!stamp); } });
    foot.paint(look.a.ink); body.classList.add('bl-day'); stage.el.append(fail); if (TEST) window.__borderlineDaily = { stage, day: () => day, finish: () => score };
  }
  /** the run is over: its score is the server's, from its own record */
  async function finish() {
    const say = w => { const el = host && host.querySelector('.bl-end-rec'); if (el && (w || el.textContent === NO_LINE)) el.textContent = w; }, t0 = Date.now(), judge = ctx.judge; if (score) return; score = {};
    const r = await again(() => judge.finish(), { alive: () => !gone || Date.now() - t0 < 60_000, onFail: () => say(NO_LINE) }).catch(() => null); if (r) score = r; if (!gone && r) say(r.held ? BEING_CHECKED : '');      // (left meanwhile: a minute more, then the server scores the ended run itself)
  }
  return {
    mount(el, st) { host = h('div.bl-app.bl-daily'); el.append(host); ctx = st; loadSheet('borderline').then(() => { if (!gone) open(); }); },
    update() {},
    /** THE ROOM WINS: the run is on the server, its clocks are stopped there (js/screens/daily.js asks for the pause) */
    playing: () => { const p = stage && stage.run() && stage.run().phase; return !!p && p !== 'open' && p !== 'end'; },
    unmount() {
      gone = true; if (stage) stage.dispose(); if (sfx) sfx.quiet(); if (foot) foot.off(); const b = document.body; b.classList.remove('bl-gold', 'bl-day'); for (const k of vars || []) b.style.removeProperty(k); if (host) host.remove(); if (TEST) delete window.__borderlineDaily;
    },
  };
}
