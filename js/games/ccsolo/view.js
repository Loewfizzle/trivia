// COAST CLEAR ANY TIME — THE SCREEN (docs/coastclear.md "ANY TIME"): ../coastclear/view.js, mounted with this game's own judge (the phone holds the harbor),
// its hint, its beacon lights and its own end (`state.any`). This file is what stands around it: THE START (the server deals the seed + stamps it), the kept
// run (a reload goes on), THE END (the moves are written down first, then sent by the queue: never lost, never twice) and the two lines the server decides.
import { lazyImport } from '../../ui/lazy-import.js';
import { dbRef, set as dbSet, expectRefusal } from '../../firebase.js';
import { isHost, setState, state as store } from '../../store.js';
import { loadMe } from '../../identity.js';
import { api } from '../../profile/api.js';
import { queueReport, keepParcel, matchKey, onOutcome, outcomeFor, pending } from '../../profile/queue.js';
import { soloXpText } from '../../core/solo-line.js';
import { createView as coastView } from '../coastclear/view.js';
import { HINT, W, H } from '../coastclear/meta.js';
import { emptyView } from '../coastclear/logic.js';
import { createLocalJudge } from './judge.js';
import { LEVELS, RULES, playOf, worth, boardOf, bestLine, clockOf } from './logic.js';
import { anyClear, bestsOf, buoysKey, keepBests, loadRun, saveRun, sweepBuoys } from './keep.js';

/** the clock waits this long at most for the harbor's picture · NO SIGNAL is said only after this · the report waits this long for the room's own end */
export const SHOWN_MS = 4000, QUIET_MS = 6000, REPORT_WAIT_MS = 12_000;
export const SAY = Object.freeze({ short: 'TOO SHORT TO COUNT', quiet: 'NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK', no: 'NOT COUNTED' });
const GAME = 'ccsolo';

export function createView() {
  const V = coastView();
  let st = null, any = null, judge = null, gone = false, code = '', uid = '', matchId = '', key = '', lv = 'normal', on = false, ended = false, sent = false, leaving = false, off = null, quietT = 0, net = 'wait', told = null, short = false;
  let shownOk = null; const shown = new Promise(res => { shownOk = res; });
  const pid = () => { const m = loadMe(); return (m && m.pid) || ''; };

  const later = why => Object.assign(new Error(why), { status: 503 });
  /** THE START → the run: the one kept on this phone, or a new one from the server (its seed, its stamp, the signed ticket) */
  async function begin() {
    const kept = loadRun(key);
    if (kept && kept.rs === RULES) { on = !kept.e; return kept; }
    let r = null;
    try { r = await api('report', { ccGo: matchId, code, lv, rs: RULES }, { timeout: 5000 }); } catch (e) { if (e && e.status > 0 && e.status < 500) { if ([401, 408, 425, 429].includes(e.status)) throw later(e.code); refused(); } throw e; }   // (no line: the screen says RECONNECTING and asks again — daily/retry.js#retryable)
    if (gone) throw new Error('gone');
    if (!r || !r.ok) { if (r && r.retry) throw later(r.code); refused(); throw Object.assign(new Error((r && r.code) || 'refused'), { status: 409 }); }
    // the clock starts when the harbor is on the screen, never while its picture is still on its way
    await Promise.race([shown, new Promise(res => setTimeout(res, SHOWN_MS))]);
    if (gone) throw new Error('gone');
    const run = { key, seed: r.seed, lv, rs: r.rs, go: r.go, tk: r.tk, st: Date.now(), mv: [] };
    sweepBuoys(key); saveRun(run); on = true;
    return run;
  }
  /** the server deals no harbor here (a second start of one match, an old page) → back to the levels */
  function refused() { if (!gone) setTimeout(() => { if (!gone) levels(); }, 1200); }

  /** THE END, at the last dig: the moves are written down (the queue sends them, then asks for the result) + the room hears that the run is over */
  function over(run) {
    if (ended) return; ended = true; on = false;
    const ms = run.e - run.st, P = playOf(boardOf(run.seed, run.lv), run.mv);
    short = !!P && !worth({ ...P, ms });
    keepParcel(key, { ccEnd: matchId, code, l: run.mv.join(' '), t: ms, lv: run.lv, go: run.go, sd: run.seed, rs: run.rs, tk: run.tk });
    queueReport(code, { id: GAME, matchId, mode: run.lv, phase: 'final', participants: { [uid]: true } }, { wait: REPORT_WAIT_MS });
    listen(); close(run);
  }
  /** a reload on the end screen: what was heard, or what is still on its way */
  function again0(run) { const P = playOf(boardOf(run.seed, run.lv), run.mv); ended = true; on = false; short = !!P && !worth({ ...P, ms: run.e - run.st }); listen(); close(run); }
  function listen() {
    const o = outcomeFor(key); if (o) { heard(o); return; }
    clearTimeout(quietT); if (pending(key)) quietT = setTimeout(() => { if (!gone && net === 'wait') { net = 'quiet'; say(); } }, QUIET_MS);
  }
  function close(run) {
    const g = st && st.game; if (sent || !g || g.matchId !== matchId || g.phase !== 'play') return;
    sent = true;
    if (!isHost()) { setTimeout(() => { if (!gone) setState({ quit: matchId }); }, 3000); return; }
    expectRefusal(`rooms/${code}/game`, 'coast clear any time: the end of a run — this phone is no longer the host', 8000, 'not-host');
    dbSet(dbRef(`rooms/${code}/game/x/${uid}`), { o: run.o }).catch(() => { sent = false; });
  }
  function heard(o) {
    clearTimeout(quietT); told = o;
    net = o.skip === 'empty' ? 'short' : o.none || o.error || o.skip ? 'no' : 'ok';
    if (net === 'ok' && o.cb && o.cb.lv && o.cb.best) keepBests(pid(), { ...bestsOf(pid()), [LEVELS[o.cb.lv].k]: o.cb.best });
    say();
  }
  /** the end screen's two lines: blank (their space kept) until the server answered */
  function lines() {
    const mine = () => { const b = Number(bestsOf(pid())[LEVELS[lv].k]) || 0; return b ? `BEST ${clockOf(b)}` : ''; };
    if (short) return { best: net === 'quiet' || net === 'no' ? '' : net === 'wait' ? '' : mine(), xp: SAY.short };
    if (net === 'ok') return { best: bestLine(told.cb), xp: soloXpText(told) || '' };
    return { best: '', xp: net === 'quiet' ? SAY.quiet : net === 'no' || net === 'short' ? SAY.no : '' };
  }
  const say = () => { if (!gone && V.endLines) V.endLines(lines()); };

  /** PLAY AGAIN: the next harbor of this level at once (games/kit/again.js); the room may still be writing the last one's end */
  let busy = false;
  async function again() {
    if (busy || leaving) return; busy = true;
    try {
      const A = await lazyImport(import('../kit/again.js'), '../kit/again.js');
      for (let i = 0; i < 40 && !gone; i++) { if (A.canInstant()) { if (await A.instantAgain()) return; } await new Promise(r => setTimeout(r, 100)); }
      if (!gone) levels();
    } catch { if (!gone) levels(); } finally { busy = false; }
  }
  /** BACK TO LEVELS: the room closes, the city, this game's pop-up open */
  function levels() {
    if (leaving) return; leaving = true;
    const P = globalThis.__nsPlayNow; Promise.resolve(P && P.isSolo && P.isSolo() ? P.leave() : null).catch(() => {}).then(() => { leaving = false; });
    let n = 0; const show = () => { if ((!globalThis.__nsGameCard || store.code || store.view !== 'title' || !globalThis.__nsGameCard(GAME)) && n++ < 100) setTimeout(show, 150); }; show();
  }

  const wrap = s => ({ ...s, judge, hint: any.hint, any });
  return {
    mount(el, state) {
      st = state; code = state.code; uid = state.uid; matchId = state.game ? state.game.matchId : ''; key = matchKey(code, matchId);
      const m = state.game && state.game.settings && state.game.settings.mode; lv = LEVELS[m] ? m : 'normal';
      const L = LEVELS[lv], kept = loadRun(key);
      judge = createLocalJudge({ begin, kept: saveRun, over });
      any = { level: L.name, buoys: buoysKey(key), hint: anyClear(bestsOf(pid())) ? `${L.name} · ${L.lights} LIGHTS` : HINT, lines, again, levels, onShown: () => shownOk() };
      off = onOutcome((k, o) => { if (k === key && !gone) heard(o); });
      if (kept && kept.e) again0(kept);
      V.mount(el, wrap({ ...state, game: { ...state.game, run: emptyView({ w: W, h: H, lights: L.lights }) } }));
    },
    update(state) { st = state; V.update(wrap(state)); if (ended && !sent) { const r = loadRun(key); if (r && r.e) close(r); } },
    /** a run that is on is never taken off the screen by the room */
    holdsRun: () => on && !ended && !gone && !(st && st.dupTab),
    unmount() { gone = true; clearTimeout(quietT); if (off) off(); V.unmount(); },
  };
}
