// THE CHAMPION'S ANNOUNCEMENT (the owner, Nov 29 — docs/harbor.md "THE CHAMPION'S ANNOUNCEMENT"; the rules: core/harbor-champshow.js): the weekly
// champion in the sky. LAZY — loaded a few seconds after the city's reveal (scene.js), never in the boot graph; every piece it plays is the city's own:
//   DAY    smoke.js's five F-22s type three lines (never before the F-22 model is loaded), the message hangs + thins in the wind
//   NIGHT  A: the grand finale's last seconds (scene-fireworks' one-off show, joined at its end) · B: the TR-3B (legends.js) → THE DRONE SHOW (drones.js)
//   THE SIGN fades out for the letters / the drones (the sign-dim hook) and back in once they are gone. NO TRAFFIC during a night show (hold()).
// WAITS for a clear sky; starts only on the bare city (no room, no game, no sheet); "seen" is marked as it starts. Everything runs on the city's clock:
// a show left half-way finishes by itself, or ends quietly if it is over by the return. The owner's previews (&force=champ-day · champ-night-a ·
// champ-night-b, JUST ME only) play at once, never mark anything seen.
//   createChampShow(C) → { tick, fw, hold, debug, destroy }   C = scene.js's own pieces (champCtx)
import { K, nightOf, linesOf, SEEN_KEY, seenOf, due, marked, champNow, framesOf, shapesOf, needOf, droneTl, skyHeld } from '../../core/harbor-champshow.js';
import { loadF22Model, f22Ready } from './f22-model.js';
import { legendsTonight } from '../../core/harbor-showcase.js';
import { eveningOf, TR3B_LEN, BLACK } from '../../core/harbor-legend.js';
import { streakDay } from '../../core/streak.js';
import { todayNow } from '../../daily/today.js';
import { state } from '../../store.js';
import { layersOpen } from '../../ui/layers.js';

const read = () => { try { return localStorage.getItem(SEEN_KEY); } catch { return null; } };
const write = v => { try { localStorage.setItem(SEEN_KEY, JSON.stringify(v)); } catch { /* it may play again — never an error */ } };

export function createChampShow(C) {
  let run = null, fw = [], lookAt = -1e9, forcedEnd = -1e9, why = '', asked = false;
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

  function begin(v, lines, forced) {
    run = { v, lines, forced, at: C.clock.now(), stage: 'prep', end: Infinity };
    if (v === 'b') C.warmLegend();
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
        if (!model()) { if (s > 30) stop(); return; }                        // (never the hand-drawn stand-in)
        const at = now + K.day.lead * 1000;
        if (!sky.api.skytype(' ', { at, pages: [R.lines], read: K.day.read, fade: K.day.thin })) { if (s > 10) stop(); return; }
        R.smoke = at; R.end = at + 1000 * (((sky.debug().smoke || {}).end || 80) + 1); R.stage = 'on'; dim(true);
        return;
      }
      if (R.v === 'a') { R.show = now; fw = [{ id: 'champ', kind: 'party', t0: now / 1000, last: K.night.finale }]; R.dronesAt = now + (3.6 + K.night.finale - K.night.over) * 1000; R.stage = 'on'; }
      else if (s >= K.night.warm && C.legends()) { R.show = now; C.legend('tr3b', now); R.dronesAt = now + (TR3B_LEN - K.night.after) * 1000; R.stage = 'on'; }
      else if (s > 40) { stop(); return; }
      if (R.stage === 'on') { R.end = R.dronesAt + (droneTl().end + 7) * 1000; }
      return;
    }
    if (R.v === 'day') { if (now > R.end || (s > 5 && !sky.listen().smoke)) stop(); return; }
    if (R.v === 'b' && !R.dark && now >= R.show + BLACK.on0 * 1000) { R.dark = true; dim(true); }   // (the power comes back to the city — the sign stays out: the sky is the drones')
    if (!R.drones && now >= R.dronesAt) { if (!startDrones(R, R.dronesAt)) { if (now > R.dronesAt + 8000) stop(); return; } dim(true); }
    if (R.drones && !R.back && now > R.drones + (R.tl.home + K.night.clear) * 1000) { R.back = true; dim(false); }   // (the drones out of the sky: the sign comes back)
    if (now > R.end) stop();
  }
  /** over (or let go: the panel, the city's end) — cut: the pieces go too */
  function stop(cut = false) {
    const R = run; run = null; dim(false);
    if (R && R.forced) forcedEnd = performance.now();
    if (cut && R) { C.sky().remote(C.clock.now(), [R.v === 'day' ? 'skytype' : 'drones']); if (R.v === 'b') C.stopLegend(); }
    fw = cut ? [] : fw.filter(f => C.clock.now() / 1000 < f.t0 + 60);
  }
  function tick() {
    const F = flag();
    if (run && run.forced && run.forced !== F) stop(true);
    if (run) { step(); return; }
    if (F) {
      if (!C.shown() || performance.now() - forcedEnd < 6000) return;
      const rec = champNow((todayNow() || {}).champ, C.srv()), text = C.qp().get('text');
      begin(F, linesOf(text || (rec && rec.n) || K.debug, C.srv()), F);
      return;
    }
    if (performance.now() - lookAt < 1000) return;
    lookAt = performance.now();
    if (!C.real()) return;
    const now = C.srv(), rec = champNow((todayNow() || {}).champ, now);
    if (!rec || !bare() || C.sinceShown() < K.settle * 1000) return;
    const look = C.dark() ? 'night' : 'day', today = streakDay(now), seen = seenOf(read(), rec.week);
    if (!due(seen, look, today)) { why = 'seen'; return; }
    if (look === 'day' && !model()) { why = 'the F-22 model'; return; }
    why = held(look === 'day' ? K.day.len : K.night.len);
    if (why) return;
    write(marked(seen, look, today));                                         // (seen as it STARTS: leaving half-way still counts)
    begin(look === 'day' ? 'day' : nightOf(rec.week), linesOf(rec.n, now), null);
  }
  return {
    tick,
    /** the one-off finale (scene-fireworks reads it beside the radio's) */
    fw: () => fw,
    /** NO TRAFFIC through a whole night show (core/harbor-legend.js#trafficHold's fireworks row) */
    hold: () => (run && run.v !== 'day' && run.end < Infinity ? { kind: 'fireworks', t0: run.at / 1000, len: (run.end - run.at) / 1000 } : null),
    debug: () => ({ run: run ? { v: run.v, stage: run.stage, lines: run.lines, forced: !!run.forced, s: +((C.clock.now() - run.at) / 1000).toFixed(1), drones: run.drones ? +((C.clock.now() - run.drones) / 1000).toFixed(1) : null, end: +((run.end - run.at) / 1000).toFixed(1) } : null, why, seen: read(), model: !!f22Ready() }),
    destroy() { run = null; fw = []; dim(false); },
  };
}
