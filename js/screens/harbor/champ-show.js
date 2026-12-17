// THE CHAMPION'S ANNOUNCEMENT (the owner, Nov 29 — docs/harbor.md "THE CHAMPION'S ANNOUNCEMENT"; the rules: core/harbor-champshow.js): the weekly
// champion in the sky. LAZY — loaded a few seconds after the city's reveal (scene.js), never in the boot graph; every piece it plays is the city's own:
//   DAY    smoke.js's five F-22s type three lines (never before the F-22 model is loaded), the message hangs + thins in the wind
//   NIGHT  A: the grand finale's last seconds (scene-fireworks' one-off show, joined at its end) · B: the TR-3B (legends.js) → THE DRONE SHOW (drones.js)
//   THE SIGN fades out for the letters / the drones (the sign-dim hook) and back in once they are gone. NO TRAFFIC during a night show (hold()).
// WAITS for a clear sky; starts only on the bare city (no room, no game, no sheet) — within a few seconds of the reveal (settle 3 s; its pieces warmed while it
// settles — NOTHING STARTS COLD's gate stays). "SEEN" ONCE IT HAS VISIBLY STARTED (the owner, Dec 1 — was: once the name had shown): marked after 5 s of its own
// pieces on a visible page with the city bare — a show held, stopped or covered before that is NOT seen: the next VISIT tries again (a load, a return), at most
// one shown a day; NEVER A SILENT STOP: each hold / stop before it is seen = a `champ-…` quiet count (/admin). Everything runs on the city's
// clock: a show left half-way finishes by itself, or ends quietly if it is over by the return. The owner's previews (&force=champ-day · champ-night-a ·
// champ-night-b, JUST ME only) play at once, never mark anything seen.
//   createChampShow(C) → { tick, fw, hold, debug, destroy }   C = scene.js's own pieces (champCtx)
import { K, nightOf, linesOf, playedKind, SEEN_KEY, OLD_SEEN_KEY, seenOf, due, marked, champNow, framesOf, shapesOf, needOf, droneTl, skyHeld, piecesAt, visibleStep, seenNow, heldKind, stopKind, HELD_S } from '../../core/harbor-champshow.js';
import { loadF22Model, f22Ready } from './f22-model.js';
import { legendsTonight } from '../../core/harbor-showcase.js';
import { eveningOf, TR3B_LEN, BLACK } from '../../core/harbor-legend.js';
import { streakDay } from '../../core/streak.js';
import { todayNow, loadToday } from '../../daily/today.js';
import { weekEndsAt } from '../../core/week.js';
import { state } from '../../store.js';
import { layersOpen } from '../../ui/layers.js';
import { lazyImport } from '../../ui/lazy-import.js';

let mem = null;                  // (a phone whose storage throws: seen for this page at least — else one visit loops the show)
const read = () => { try { return localStorage.getItem(SEEN_KEY) || mem; } catch { return mem; } };
const write = v => { mem = JSON.stringify(v); try { localStorage.setItem(SEEN_KEY, mem); } catch { /* it may play again on the next load — never an error */ } };
try { localStorage.removeItem(OLD_SEEN_KEY); } catch { /* nothing kept */ }

export function createChampShow(C) {
  let run = null, fw = [], lookAt = -1e9, forcedEnd = -1e9, why = '', asked = false;
  let tried = false, heldAt = 0, heldWhy = '', lastStop = '', lastRec = null, askN = 0, askAt = performance.now(), broke = 0, shown = '';      // (tried: this visit's show ended before its name — the next visit tries again)
  const counted = new Set();
  const count = kind => { if (!kind || counted.has(kind)) return; counted.add(kind); lazyImport(import('../../errlog.js'), '../../errlog.js', import.meta.url).then(m => m.countQuiet && m.countQuiet(kind)).catch(() => {}); };
  const goneHeld = () => { if (heldWhy && !run) count(heldKind(heldWhy)); };
  const onVis = () => { if (document.visibilityState === 'hidden') { goneHeld(); if (run) run.away = true; } else { tried = false; heldWhy = ''; askN = 0; askAt = performance.now(); if (run) run.away = false; } };
  const onClear = () => { mem = null; try { localStorage.removeItem(SEEN_KEY); } catch { /* nothing kept */ } tried = false; counted.clear(); lastStop = ''; why = ''; };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('nd-champ-clear', onClear);                               // (the owner's panel: CLEAR MY SEEN)
  const holdNow = w => { why = w; const t = performance.now(); if (w !== heldWhy) { heldWhy = w; heldAt = t; } else if (w && t - heldAt > HELD_S * 1000) count(heldKind(w)); };
  const dim = on => C.dim.set('champ', on ? { logo: 0, tag: 0, ms: K.fade * 1000 } : null);
  const flag = () => { const r = C.remote(); if (r && r.who === 'all') return null; const f = C.clock.force; return f.has('champ-day') ? 'day' : f.has('champ-night-a') ? 'a' : f.has('champ-night-b') ? 'b' : null; };
  const model = () => { if (!asked) { asked = true; loadF22Model().catch(() => { asked = false; }); } return !!f22Ready(); };
  /** what holds the sky now (skyHeld's input) */
  function held(len) {
    const lc = C.LK() && C.LK().local, now = C.clock.now(), nowS = now / 1000;
    let legendsIn = [];
    if (lc) try { const ev = eveningOf(lc); legendsIn = legendsTonight(ev.y, ev.m, ev.d).map(L => ({ in: (L.h - ev.hr) * 3600, len: L.len || TR3B_LEN })); } catch { /* none */ }
    const sky = C.sky(), st = sky.listen(), raid = C.raid(), fs = C.fwState;
    return skyHeld({ shown: C.shown(), forced: C.clock.force.size > 0, legend: !!(C.legends() && C.legends().active()), legendsIn, fireworks: !!(fs.on || C.fwHold(nowS - 20, nowS + len)),
      traffic: !!(C.traffic() && C.traffic().on), sky: !!(st.banner || st.smoke || st.drones || st.jets || sky.heavies().length), bird: C.bird(), radio: C.radio().moments.some(m => m.played === 'on'),
      raid: !!(raid && nowS + len > raid.t0 - 30 && nowS < raid.tEnd + 30) }, len);
  }
  /** the bare city: the title on screen — no room, no game, no sheet, no pop-up */
  const bare = () => state.view === 'title' && !state.code && !(state.daily && state.daily.v) && !layersOpen() && document.visibilityState === 'visible';
  /** SEEN once its own pieces have been visibly on screen 5 s (the bare city, a visible page): marked then (never a preview) */
  function seenTick(R) {
    if (R.named || R.forced || !R.mark) return;
    const t = performance.now(), dt = R.lastT ? t - R.lastT : 0, at = piecesAt(R);
    R.lastT = t;
    R.vis = visibleStep(R.vis || 0, dt, { visible: document.visibilityState === 'visible', bare: bare(), on: at != null && C.clock.now() >= at });
    if (!seenNow(R.vis)) return;
    R.named = true; why = 'seen'; lastStop = ''; shown = R.v;
    write(marked(seenOf(read(), R.mark.week), R.mark.look, R.mark.today));
    C.log(`seen (${R.mark.look})`);
    count(playedKind(R.mark.look));                                           // (/admin: “played” — the same moment as seen)
  }

  function begin(v, lines, forced, mark = null) {
    run = { v, lines, forced, mark, at: C.clock.now(), t: performance.now(), stage: 'prep', end: Infinity };
    heldWhy = '';
    C.log(`${v} ${lines.join(' / ')}${forced ? ' (forced)' : ''}`);
  }
  const startDrones = (R, at) => {
    const frames = framesOf(R.lines);
    R.tl = droneTl(frames.length); R.drones = at; R.end = at + (R.tl.end + 7) * 1000;
    return C.sky().api.drones(frames, { at, whole: true, tl: R.tl, shapes: shapesOf(frames), need: needOf(frames), seed: 7 });
  };
  function step() {
    const R = run, now = C.clock.now(), s = (now - R.at) / 1000, sky = C.sky();
    if (R.stage === 'prep') {
      if (R.v === 'day') {
        if (!model()) { if (s > 30) stop('f22'); return; }                        // (never the hand-drawn stand-in)
        const at = now + K.day.lead * 1000;
        if (!sky.api.skytype(' ', { at, pages: [R.lines], read: K.day.read, fade: K.day.thin })) { if (s > 10) stop('smoke'); return; }
        R.smoke = at; R.end = at + 1000 * (((sky.debug().smoke || {}).end || 80) + 1); R.stage = 'on'; dim(true);
        return;
      }
      // (THE BOOT CLEANUP — NOTHING STARTS COLD: every piece of the night ready BEFORE its first frame. The old warm-up asked ONCE, as the show began —
      //  with the legends' code not loaded yet that call only fetched it, and the craft, the dark city, the jets + the sounds were all made in the
      //  run's first seconds: a player's stall 3 s into the TR-3B. Now asked every look until it is ready; the crowd + the traffic know 5 s ahead)
      if (R.v === 'b') {
        C.warmLegend();
        const ok = C.legendReady() || (C.legends() && performance.now() - R.t > 25000);
        if (!R.show) { if (ok && performance.now() - R.t > (K.night.warm - 5) * 1000) { R.show = now + 5000; R.dronesAt = R.show + (TR3B_LEN - K.night.after) * 1000; R.end = R.dronesAt + (droneTl().end + 7) * 1000; } else if (s > 40) stop('tr3b'); return; }
        if (now < R.show) return;
        C.legend('tr3b', R.show); R.stage = 'on';
        return;
      }
      if (!C.fwWarm() && performance.now() - R.t < 8000) return;
      if (R.v === 'a') { R.show = now; fw = [{ id: 'champ', kind: 'party', t0: now / 1000, last: K.night.finale }]; R.dronesAt = now + (3.6 + K.night.finale - K.night.over) * 1000; R.stage = 'on'; }
      if (R.stage === 'on') { R.end = R.dronesAt + (droneTl().end + 7) * 1000; }
      return;
    }
    if (R.v === 'day') { if (now > R.end || (s > 5 && !sky.listen().smoke)) stop(now > R.end ? 'covered' : 'short'); return; }
    if (R.v === 'b' && !R.dark && now >= R.show + BLACK.on0 * 1000) { R.dark = true; dim(true); }   // (the power comes back to the city — the sign stays out: the sky is the drones')
    if (!R.drones && now >= R.dronesAt) { if (!startDrones(R, R.dronesAt)) { if (now > R.dronesAt + 8000) stop('drones'); return; } dim(true); }
    if (R.drones && !R.back && now > R.drones + (R.tl.home + K.night.clear) * 1000) { R.back = true; dim(false); }   // (the drones out of the sky: the sign comes back)
    if (now > R.end) stop('covered');
  }
  /** over (or let go: the panel, the city's end) — cut: the pieces go too */
  function stop(reason = '', cut = false) {
    const R = run; run = null; dim(false);
    if (R && !R.forced && !R.named) { tried = true; lastStop = cut || R.away ? 'left' : reason || 'left'; why = `stopped: ${lastStop}`; count(stopKind(lastStop)); }
    if (R && R.forced) forcedEnd = performance.now();
    if (cut && R) { C.sky().remote(C.clock.now(), [R.v === 'day' ? 'skytype' : 'drones']); if (R.v === 'b') C.stopLegend(); }
    fw = cut ? [] : fw.filter(f => C.clock.now() / 1000 < f.t0 + 60);
  }
  /** THE RECORD MAY NEVER HAVE COME (the dock asks for `today` once): /api down at the load, or an answer from before the Monday crown — asked again here,
   *  a few times a visit only; an answer that carries no champion is asked once more, in the week's first hours (the crown is made by the first call) */
  function askRec() {
    const t = todayNow(), down = !t || t.down, waits = down ? K.ask.down : C.srv() - (weekEndsAt(C.srv()) - 7 * 864e5) < K.ask.fresh * 3600e3 ? K.ask.none : [];
    if (askN >= waits.length || performance.now() - askAt < waits[askN] * 1000 || document.visibilityState !== 'visible') return down;
    askN++; askAt = performance.now();
    loadToday({ fresh: true }).catch(() => {});
    return down;
  }
  /** a throw in here must never be a silent city: reported once, counted, the show let go (three strikes = quiet for this visit) */
  function tick() {
    if (broke > 2) return;
    try { tick0(); } catch (e) {
      broke++; const R = run; run = null; tried = true; lastStop = why = 'error'; count(stopKind('error')); try { if (R) dim(false); } catch { /* the sign's own */ }
      lazyImport(import('../../errlog.js'), '../../errlog.js', import.meta.url).then(m => m.reportError(e, 'THE CHAMPION’S ANNOUNCEMENT')).catch(() => {});
    }
  }
  function tick0() {
    const F = flag();
    if (run && run.forced && run.forced !== F) stop('left', true);
    if (run) { seenTick(run); step(); return; }
    if (F) {
      if (!C.shown() || performance.now() - forcedEnd < 6000) return;
      const rec = champNow((todayNow() || {}).champ, C.srv()), text = C.qp().get('text');
      begin(F, linesOf(text || (rec && rec.n) || K.debug, C.srv()), F);
      return;
    }
    if (performance.now() - lookAt < 1000) return;
    lookAt = performance.now();
    if (!C.real()) { holdNow('a preview clock'); return; }                     // (said in the panel, never counted)
    const now = C.srv(), rec = champNow((todayNow() || {}).champ, now);
    lastRec = rec;
    if (!rec) { holdNow(askRec() ? 'no answer yet' : 'no champion'); return; }
    const look = C.dark() ? 'night' : 'day', today = streakDay(now), seen = seenOf(read(), rec.week);
    if (!due(seen, look, today)) { why = 'seen'; heldWhy = ''; return; }
    if (tried) return;                                                        // (it stopped before it was seen: the next visit)
    if (!bare()) { holdNow('not bare'); return; }
    // (START QUICK — the owner, Dec 1: the pieces warm WHILE it settles — the F-22 model by day, the TR-3B / the finale's engine by night — so the ready gate is
    //  usually open by the time the settle is over; nothing else adds wait)
    const nv = look === 'day' ? 'day' : nightOf(rec.week);
    if (nv === 'day') model(); else if (nv === 'b') C.warmLegend(); else C.fwWarm();
    if (C.sinceShown() < K.settle * 1000) return;
    if (look === 'day' && !model()) { holdNow('the F-22 model'); return; }
    holdNow(held(look === 'day' ? K.day.len : K.night.len));
    if (why) return;
    const tv = C.qp().get('champ') === '1' ? C.qp().get('champnight') : null;  // (tests: the night show by name)
    begin(look === 'day' ? 'day' : tv === 'a' || tv === 'b' ? tv : nightOf(rec.week), linesOf(rec.n, now), null, { week: rec.week, look, today });
  }
  return {
    tick,
    /** the one-off finale (scene-fireworks reads it beside the radio's) */
    fw: () => fw,
    /** NO TRAFFIC through a whole night show (core/harbor-legend.js#trafficHold's fireworks row) */
    legend: () => (run && run.v === 'b' && run.stage === 'prep' && run.show ? { kind: 'tr3b', t0: Math.round(run.show / 500) / 2 } : null),
    hold: () => (run && run.v !== 'day' && run.end < Infinity ? { kind: 'fireworks', t0: run.at / 1000, len: (run.end - run.at) / 1000 } : null),
    debug: () => ({ run: run ? { v: run.v, stage: run.stage, lines: run.lines, forced: !!run.forced, s: +((C.clock.now() - run.at) / 1000).toFixed(1), vis: +((run.vis || 0) / 1000).toFixed(2), seen: !!run.named, drones: run.drones ? +((C.clock.now() - run.drones) / 1000).toFixed(1) : null, end: +((run.end - run.at) / 1000).toFixed(1) } : null, why, stop: lastStop, shown, asked: askN, tried, counted: [...counted], rec: lastRec ? { week: lastRec.week, n: lastRec.n } : null, seen: read(), model: !!f22Ready() }),
    destroy() { goneHeld(); if (run && !run.forced && !run.named) count(stopKind('left')); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('nd-champ-clear', onClear); run = null; fw = []; dim(false); },
  };
}
