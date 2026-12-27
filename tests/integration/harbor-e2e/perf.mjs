// CITY 2.0 — THE HARBOR end to end: the `perf` cloud job's groups (tower, perf) — tests/integration/harbor-jobs.mjs#CI_JOBS.
// Registered with G() in their original order; run through ../e2e-harbor.mjs (JOB=perf, or ONLY=<groups>). Shared helpers: ./kit.mjs.
// ADDING A GROUP: G('name', …) in its job's file (harbor-e2e/<job>.mjs) + the name in ../harbor-jobs.mjs (CI_JOBS).
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { OUT, SHOTS, CPU, BUDGET_MS, log, sleep, ok, okT, ON_CI, skipCI, warnings, GR, GUARD_SCENES, NIGHT, open, ev, waitFor, tapAt, harborUp, settled, heapNoCode, heapGrowth, G, launchReal, closeReal, displayFps } from './kit.mjs';

G('perf', async () => {
  // ---- WIN2 — THE QUALITY STEP: a CALM LOAD on a mid phone profile (2x CPU) — 30 s after the reveal, NO tier step: nothing is judged in
  // the first 15 s, in a bake, the crossfade or the sign's surge, and only SUSTAINED slowness steps (the effects first, live — never the
  // full-city crossfade the owner saw ~9.5 s after the reveal); what the judge measured is in tiering().judge + the readout's tier line
  // (DESKTOP Group 2 — the premise fixed: "calm" = a moment with nothing special on. Thursday 9:30 pm WAS calm until WINDOWS made it the
  //  evening's busiest stretch (the juggler's pull, the Charleston, the boxer, the boss's TV) — it failed on this machine on the code before
  //  WINDOWS too. A plain Thursday afternoon (no scenes, no party, the clear sky); the busy evening's own cost: title-perf np-windows + the bench.
  //  AND MEASURED ON THE REAL COMPOSITOR (kit.mjs#launchReal): on this machine the test browser's software compositing pinned the frames at
  //  50 ms under 2× CPU while the city's own work was 21 ms — a presentation cost a phone's GPU never pays (the real compositor: tier 2, no
  //  step). If the display itself can't give ~60 fps (the TV back at 30 Hz) the check can't be answered here: said so, never a failure.
  if (process.env.PERF_GUARD !== 'only' && !ON_CI) { const fps = await displayFps(await launchReal());
    if (fps < 55) { skipCI('A CALM LOAD STEPS NOTHING', `this machine's display gives ${fps.toFixed(0)} fps to the real compositor (the TV at 30 Hz?) — the check needs 60`); await closeReal(); } }
  if (process.env.PERF_GUARD !== 'only' && (ON_CI || await displayFps(await launchReal()) >= 55)) { const C2 = await open({ slot: 'calm', qs: `when=2026-10-22T15:30${GR}&wx=clear&debug=1`, view: [402, 874], real: !ON_CI });
    await C2.page.bringToFront();
    const cd = await C2.page.target().createCDPSession(); await cd.send('Emulation.setCPUThrottlingRate', { rate: 2 });
    await harborUp(C2.page);
    await waitFor(C2.page, '(window.__district.tiering().sinceReveal || 0) >= 30', '30 s after the reveal', 60000).catch(() => {});
    const ti = await ev(C2.page, 'window.__district.tiering()');
    const calm = ti.hist.length === 1 && ti.why.length === 0 && ti.tier === 2 && ti.dprTier === 2;
    const machine = !!(ti.judge && ti.judge.p75 > 28);   // (this machine itself can't hold 60 fps here: a timing check, not the city's)
    if (ON_CI) { ok(ti.grace >= 15000, `A CALM LOAD: nothing judged in the first ${ti.grace / 1000} s (≥ 15)`); skipCI('A CALM LOAD STEPS NOTHING', `the runner's p75 ${ti.judge ? ti.judge.p75 : '?'} ms can't hold 60 fps`); }
    else (machine ? okT : ok)(calm && ti.grace >= 15000, `A CALM LOAD STEPS NOTHING (2x CPU, 30 s): tier ${ti.tier}/${ti.dprTier}, steps ${ti.hist.join('->')}${ti.why.length ? ` (${ti.why.join(' | ')})` : ''}, judged from ${ti.grace / 1000} s${ti.judge ? `; the judge: ${ti.judge.text}` : ''}`);
    await cd.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await C2.ctx.close(); await closeReal(); }
  // ---- HOTFIX Oct 29 — THE BASELINE GUARD (the owner's iPhone: &force=bus at 5 fps, 200 ms of work a frame — the people's plan cache
  // re-planned the whole promenade every frame; no check saw it, C4d's "slow headless departure" was this): the mean scene work a frame
  // on a plain night + the forced-event links, at tier 0 and CPU× throttle, divided by a fixed JS loop timed in the same page (the
  // machine's speed: one baseline serves the laptop + the runner) — it FAILS above 2× tests/integration/perf-baseline.json (on CI with
  // no runner baseline of its own: a warning from 2×, a failure from 4× — the laptop's ratio of draw to JS isn't the runner's).
  // A pass that changes the cost ON PURPOSE re-writes the file at its end: PERF_BASELINE=write PERF_GUARD=only ONLY=perf.
  { const file = new URL('../perf-baseline.json', import.meta.url), BL = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { scenes: {} }, got = {};
    const own = ON_CI ? BL.ci : null; let base = own || BL.scenes;
    const CAL = `(() => { const cal = []; for (let k = 0; k < 5; k++) { const t0 = performance.now(); let x = 0; for (let i = 0; i < 2e6; i++) x += Math.sin(i * 0.001) * (i & 7); window.__calSink = x; cal.push(performance.now() - t0); } cal.sort((a, b) => a - b); return cal[2]; })()`;
    for (const [id, sc] of Object.entries(GUARD_SCENES)) {
      const G2 = await open({ slot: `pg-${id}`, qs: `${sc.qs}${GR}`, view: [402, 660] });
      await G2.page.bringToFront();
      const cd = await G2.page.target().createCDPSession(); await cd.send('Emulation.setCPUThrottlingRate', { rate: CPU });
      await harborUp(G2.page);
      await ev(G2.page, 'window.__district.setTier(0)');
      await waitFor(G2.page, '!window.__district.harbor().pending && !window.__district.harbor().fading', 'settled', 30000).catch(() => log(`perf guard: ${id} — not settled in 30 s; measured anyway`));
      if (sc.wait) await waitFor(G2.page, sc.wait, sc.waitWhat, 60000).catch(() => log(`perf guard: ${id} — ${sc.waitWhat} not seen; measured anyway`));
      await sleep(4000);   // (the measuring window: cost() keeps the last 90 frames)
      const r = await ev(G2.page, '(() => { const c = window.__district.cost(); return { work: c.reduce((a, b) => a + b, 0) / Math.max(1, c.length), n: c.length }; })()');
      const cal = await ev(G2.page, CAL);
      got[id] = { work: +r.work.toFixed(2), cal: +cal.toFixed(1), norm: +(r.work / cal).toFixed(4), frames: r.n };
      await cd.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await G2.ctx.close();
    }
    if (process.env.PERF_BASELINE === 'write') {
      const out = ON_CI ? { ...BL, ci: got } : { ...BL, scenes: got, at: new Date().toISOString().slice(0, 10), cpu: CPU };
      writeFileSync(file, JSON.stringify(out, null, 1) + '\n'); log('perf guard: the baseline written', JSON.stringify(got)); base = got;
    }
    for (const [id, g] of Object.entries(got)) {
      const b = base[id], k = b ? g.norm / b.norm : 0, txt = `THE BASELINE GUARD — ${GUARD_SCENES[id].label}: work ${g.work} ms a frame (${g.frames} frames, the machine's loop ${g.cal} ms) = ${k ? `${k.toFixed(2)}× the baseline` : 'no baseline'} (≤ 2×)`;
      if (!b) okT(false, `${txt} — run PERF_BASELINE=write ONLY=perf`);
      else if (ON_CI && !own) (k > 4 ? ok : okT)(k <= 2, `${txt} (the laptop's baseline on the runner)`);
      else ok(k <= 2, txt);
    }
  }
  if (process.env.PERF_GUARD === 'only') return;   // (PERF_GUARD=only ONLY=perf: just the guard, ~1.5 min — a baseline re-write, a quick check)
  // ================================================================ 5. frame pacing at 4× CPU, memory over 20 cycles, a hidden tab
  const Q = await open({ slot: 'hq', qs: `when=2026-10-24T23:00${GR}` });   // a Saturday at the party's peak
  await harborUp(Q.page);
  await Q.page.bringToFront();
  const cdp = await Q.page.target().createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const perf = [];
  // (PERF-B — FR5 D1: the pacing loop is WARNINGS only (the A/B + the phone decide) — three re-bakes + 6-s windows at 4× CPU, ~1.5 billed
  //  minutes a cloud run; it runs locally, the cloud skips it)
  const PACING = !ON_CI;
  if (!PACING) log('perf: the frame-pacing loop (warnings only) skipped on CI — it runs on the mini PC');
  for (const t of PACING ? [2, 1, 0] : []) {
    // (one plain-value read; a page torn down under 4× throttle + GC once lost a pending evaluate: "Promise was collected" — retried)
    for (let k = 0; k < 2; k++) {
      try {
        await ev(Q.page, `window.__district.setTier(${t})`);
        // (FP2: 30 s — at 4× CPU without a GPU a frame costs ~110 ms here and the bake runs a step a frame; FP2's smaller night steps
        // (the setts two rows a step, the street, the neon's depth plan) pushed the re-bake past 15 s — the commit before missed it too on
        // its first try)
        await waitBake(Q.page, 're-bake');
        await sleep(6000);   // (the measuring window)
        const r = await ev(Q.page, '(() => { const d = window.__district, c = d.cost(), f = [...d.frames()].sort((a, b) => a - b); return { now: d.scene().tier, cost: c.reduce((a, b) => a + b, 0) / Math.max(1, c.length), p50: f.length ? f[Math.floor(f.length / 2)] : 0 }; })()');
        perf.push({ tier: t, now: r.now, cost: +r.cost.toFixed(2), p50: +r.p50.toFixed(1) });
        break;
      } catch (e) {
        // (FP2: say WHAT is still pending — the bake, the windows' light key, a fade — before retrying / failing)
        const st = await ev(Q.page, '(() => { const h = window.__district.harbor(), w = h.windows || {}; return JSON.stringify({ tier: window.__district.scene().tier, pending: h.pending, fading: h.fading, bakes: h.bakes, key: h.key, win: { key: w.key, pending: w.pending, bakes: w.bakes } }); })()').catch(x => x.message);
        log('perf: state', st);
        if (k) throw e; log('perf: retrying tier', t, e.message); }
    }
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  writeFileSync(`${OUT}perf.json`, JSON.stringify(perf, null, 1));
  // C1.5 (the owner's decision): absolute numbers on this laptop are WARNINGS — the gate is the relative A/B in one run
  // (title-perf.mjs --ab) and her iPhone (&debug=1's session line). Headless Chrome without a GPU is raster-bound on a party
  // night (frames 33–100 ms at 4× on the commit before C1.5 too, the tier stepping down): the check is that it measured.
  if (PACING) ok(perf.length === 3 && perf.every(p => p.cost > 0), `PERF (city 2, party peak, ${CPU}× CPU) measured: ${perf.map(p => `t${p.tier}${p.now !== p.tier ? `→${p.now}` : ''}: p50 ${p.p50} ms, work ${p.cost} ms`).join(' · ')}`);
  for (const p of perf) {
    if (p.cost > BUDGET_MS[p.tier]) log(`WARN  PERF: t${p.tier} scene work ${p.cost} ms > the ${BUDGET_MS[p.tier]} ms budget on this laptop (a warning — the A/B + the phone decide)`);
    if (p.p50 > 18 || (p.tier > 0 && p.now === 0)) log(`WARN  PERF: t${p.tier} frames p50 ${p.p50} ms${p.now === 0 && p.tier > 0 ? ', fell to tier 0' : ''} (a warning on this laptop)`);
  }
  // (MEMORY at tier 0: it can't step lower — a party night on this laptop steps 2 → 1 on its own, and memory scales with the tier)
  await setTierBack();
  async function setTierBack() { await ev(Q.page, 'window.__district.setTier(0)'); await waitBake(Q.page, 're-bake'); }
  // (THE STALL FIX PASS — the pacing loop's red, the old code's too: a tier-2 re-bake at the party's peak at 4× CPU takes ~33 s on the mini PC
  //  (the city ~25 s + its lit windows ~8 s, a step a frame — measured, never stuck), past FP2's fixed 30 s. The wait is now for the bake to be
  //  DONE while it MOVES: a step baked, a bake finished, a fade begun or ended — it fails only after STILL_MS with nothing moving (a stuck bake),
  //  BAKE_CAP the outer safety)
  async function waitBake(pg, what, STILL_MS = 15000, BAKE_CAP = 150000) {
    const end = Date.now() + BAKE_CAP; let last = '', at = Date.now();
    while (Date.now() < end) {
      const s = await ev(pg, '(() => { const h = window.__district.harbor(); return { done: !h.pending && !h.fading, mark: [h.bakeLeft, h.bakes, h.fading, h.cams && h.cams.lit].join("|") }; })()').catch(() => null);
      if (s && s.done) return true;
      if (s && s.mark !== last) { last = s.mark; at = Date.now(); }
      if (Date.now() - at > STILL_MS) throw new Error(`timeout: ${what} — nothing moved for ${STILL_MS / 1000} s (${last})`);
      await sleep(250);
    }
    throw new Error(`timeout: ${what} — still baking after ${BAKE_CAP / 1000} s (${last})`);
  }
  const memH0 = await ev(Q.page, 'window.__district.harbor()'), mem0 = memH0.mem.mb;
  // (C4d — the laptop's "Protocol error (Runtime.callFunctionOn): Promise was collected" (Chromium 149): each cycle AWAITED a dynamic
  // import() inside page.evaluate right after a forced GC — CDP lost the pending promise. The store is imported ONCE, before the GC, and
  // the cycles call it synchronously; the screens are waited for as before)
  await Q.page.evaluate(() => import('/js/store.js').then(m => { window.__e2eStore = m; return true; }));
  const q0 = await heapNoCode(cdp);   // (ATM-A: the heap without V8's compiled code — kit.mjs#heapNoCode)
  for (let i = 0; i < 20; i++) {
    await Q.page.evaluate(() => { window.__e2eStore.setState({ view: 'setup', setupMode: 'host' }); return true; });
    await waitFor(Q.page, "!!document.querySelector('.setup-screen') && !window.__district", 'the setup screen', 8000).catch(() => {});
    await Q.page.evaluate(() => { window.__e2eStore.setState({ view: 'title' }); return true; });
    await waitFor(Q.page, '!!window.__district && !!window.__district.harbor() && window.__district.harbor().shown', 'the title again', 10000);
  }
  await waitFor(Q.page, '!!window.__district && !!window.__district.harbor() && window.__district.harbor().shown', 'back on the title', 15000);
  await sleep(800);
  await waitFor(Q.page, '!window.__district.harbor().pending && !window.__district.harbor().fading', 'settled (the memory is read between crossfades)', 15000);
  // (the same tier as the first reading: a loaded laptop may probe a tier down — NEON PASS 5's tiering — and memory scales with the tier)
  if ((await ev(Q.page, 'window.__district.harbor().mem.tier')) !== memH0.mem.tier) { await ev(Q.page, `window.__district.setTier(${memH0.mem.tier})`); await settled(Q.page, 'the same tier again'); }
  const q1 = await heapNoCode(cdp);
  const mem1 = (await ev(Q.page, 'window.__district.harbor()')).mem.mb;
  const scenes = await ev(Q.page, `document.querySelectorAll('.nd-scene').length`);
  const lay = h => h.mem.layers.map(l => `${l.name.split(' ')[0]}:${l.mb}`).join(' ');
  const hq0 = memH0, hq1 = await ev(Q.page, 'window.__district.harbor()');
  ok(scenes === 1 && q1.rest - q0.rest < 6e6 && Math.abs(mem1 - mem0) < 0.05, `MEMORY: 20 title↔setup cycles leave one city, heap ${Math.round((q1.rest - q0.rest) / 1e5) / 10} MB${q1.rest - q0.rest >= 6e6 ? ` [grew: ${heapGrowth(q0, q1)}]` : ''} (+ V8's compiled code ${Math.round((q1.code - q0.code) / 1e5) / 10} MB, not counted), offscreen ${mem0} → ${mem1} MB${Math.abs(mem1 - mem0) >= 0.05 ? ` (tier ${hq0.mem.tier} → ${hq1.mem.tier}; ${lay(hq0)} → ${lay(hq1)})` : ''}`);
  await Q.page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(300);
  ok((await ev(Q.page, 'window.__district.scene()')).running === false, 'HIDDEN TAB (city 2): the Harbor stops rendering');
  await Q.page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(300);
  ok((await ev(Q.page, 'window.__district.scene()')).running === true, 'VISIBLE AGAIN: it resumes');

  // ================================================================ 5b. BATTERY (cleanup pass 1): a calm night draws every other frame; a hidden page draws none
  // (SKY-B: a TUESDAY — Wednesday's NIGHT has the shadowboxer moving in his window: motion, 60 fps — the saver is tested on a still night)
  // (PART 10: he trains EVERY NIGHT 7 → 11 now — the still night is a Tuesday at 11:40 pm, after his last set)
  // (WINDOWS: the window scenes work till midnight (the crate guy) + the bookie some nights till ~2:30 — the still night is 3:20 am now, the TV off)
  { const C = await open({ slot: 'hc', qs: `when=2026-10-21T03:20${GR}&force=no-planes,no-birds,no-people` });   // (PEO: anyone walking keeps 60 fps now — the saver is tested on an empty promenade)
    await C.page.bringToFront();   // (C4d: the group's perf page stays open — behind it, Chromium 149's headless tab got no animation frames: 0 drawn)
    await harborUp(C.page);
    await waitFor(C.page, '!window.__district.harbor().pending && !window.__district.harbor().fading', 'settled', 15000);
    await waitFor(C.page, "window.__district.harbor().rate.fast === ''", 'the city calm (the neon booted)', 20000);   // (the boot's sputters count as motion)
    // (a 3 s window with nothing fast in it — a loaded laptop may re-bake mid-window (the tier's probe): then the next window, ≤ 4)
    let r0, r1;
    for (let k = 0; k < 4; k++) {
      await waitFor(C.page, "window.__district.harbor().rate.fast === ''", 'calm again', 20000).catch(() => {});
      await sleep(500);
      r0 = await ev(C.page, 'window.__district.harbor().rate'); await sleep(3000); r1 = await ev(C.page, 'window.__district.harbor().rate');
      if (r1.fast === '') break;
    }
    const fps = (r1.drawn - r0.drawn) / 3;
    if (ON_CI) skipCI('BATTERY: a calm night draws every other frame', `the runner drew ${fps.toFixed(0)} a second`); else okT(r1.fast === '' && fps > 22 && fps < 40, `BATTERY: a calm night draws ${fps.toFixed(0)} frames a second (every other rAF; fast: '${r1.fast || 'calm'}')`);
    await C.page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await sleep(400); const h0 = await ev(C.page, 'window.__district.harbor().rate'); await sleep(600); const h1 = await ev(C.page, 'window.__district.harbor().rate');
    ok(h1.drawn === h0.drawn && h1.running === false, `BATTERY: hidden, nothing is drawn (${h0.drawn} → ${h1.drawn})`);
    // (THE STALL FIX PASS — the wake judged by the city's OWN frames: every animation frame drawn (calm draws every other one), counted against the
    //  page's rAFs in the same 0.6 s — "> 20 drawn in 0.6 s" read the machine's load (18 in a full local run, 23–25 alone, the old code the same:
    //  a return's first frames are its re-fit, 100 – 117 ms each))
    await C.page.evaluate(() => { window.__wakeRaf = 0; const f = () => { window.__wakeRaf++; if (window.__wakeRaf < 400) requestAnimationFrame(f); }; requestAnimationFrame(f); Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await sleep(600); const v = await ev(C.page, 'window.__district.harbor().rate'), rafs = await ev(C.page, 'window.__wakeRaf');
    ok(v.running && v.fast !== '', `BATTERY: visible again, it resumes (fast: ${v.fast})`);
    if (ON_CI) skipCI('BATTERY: visible again, at 60 fps for a moment', `${v.drawn - h1.drawn} drawn of ${rafs} frames in 0.6 s on the runner`); else okT(rafs >= 8 && v.drawn - h1.drawn >= rafs - 2, `BATTERY: visible again, at 60 fps for a moment — every frame drawn (${v.drawn - h1.drawn} drawn of ${rafs} animation frames in 0.6 s; calm draws every other one)`);
    await C.ctx.close(); }
  await Q.ctx.close();
});
// ================================================================ 9e — THE CONSTRUCTION TOWER (ONLY=tower; the `city` cloud job)
// THE SUN MUST NOT BREAK: the sun's arch the same at every stage (the envelope keeps the slot full height); the frame + the crane while it
// rises; the empty lot after the implosion; the implosion itself running (the old building live, then the dust)
G('tower', async () => {
  const A = {}, P = 'window.__district.harbor()';
  for (const st of ['standing', 'rubble', 'rising', 'finished']) {
    const Q = await open({ slot: `tw-${st}`, qs: `when=2026-09-16T10:00${GR}&wx=clear&build=${st}`, view: [402, 874] });
    await harborUp(Q.page);
    if (st === 'rising') await waitFor(Q.page, `${P}.tower.fx.crane === 'model'`, 'the crane model', 10000).catch(() => {});
    A[st] = await ev(Q.page, `({ arch: ${P}.arch, tower: ${P}.tower })`);
    A[st].craneFetched = A[st].tower.fx.crane !== 'not asked';
    await Q.ctx.close();
  }
  // (BNAME — THE CRANE FROM J-TOASTIE's MODEL: baked sprites, fetched only while the crane is up; &crane=classic = the hand-drawn one)
  ok(A.rising.tower.fx.crane === 'model' && A.rising.craneFetched && !A.standing.craneFetched && !A.finished.craneFetched,
    `BNAME THE CRANE: the model while the frame rises (${A.rising.tower.fx.crane}), its sprites fetched only then (rising ${A.rising.craneFetched} · standing ${A.standing.craneFetched} · finished ${A.finished.craneFetched})`);
  { const Q = await open({ slot: 'tw-classic', qs: `when=2026-09-16T10:00${GR}&wx=clear&build=rising&crane=classic`, view: [402, 874] });
    await harborUp(Q.page);
    const t = await ev(Q.page, `${P}.tower`);
    ok(t.fx.crane === 'classic', `BNAME &crane=classic: the hand-drawn crane (${t.fx.crane})`);
    await Q.ctx.close(); }
  // (9f: within 0.01 pt — the arch's apex is measured from the NEON logo's DOM rect, which can differ by ~1e-5 px between page loads)
  const near = (a, b) => !!a && !!b && ['peak', 'low', 'top'].every(k => Math.abs((a[k] ?? 0) - (b[k] ?? 0)) < 0.01);
  const same = ['rubble', 'rising', 'finished'].every(st => near(A[st].arch, A.standing.arch));
  ok(same, `9e THE SUN MUST NOT BREAK: the arch at every stage = today's (${JSON.stringify(A.standing.arch)} · ${['rubble', 'rising', 'finished'].map(st => JSON.stringify(A[st].arch)).join(' · ')})`);
  ok(A.rising.tower.fx.works === 'frame' && A.rising.tower.st.crane && A.rubble.tower.fx.works === 'gone' && !A.standing.tower.fx.works && A.finished.tower.st.design !== A.standing.tower.st.design,
    `9e THE TOWER's stages: rising = a frame + the crane (${A.rising.tower.fx.works}, ${A.rising.tower.st.crane}), the lot after (${A.rubble.tower.fx.works}), a new design when finished (${A.finished.tower.st.design} vs ${A.standing.tower.st.design})`);
  // ---- THE TOWER MOVE (Dec 12): the slot = the far-left EMPIRE; a finished NEW design's tip LEVEL with the SPEAKEASY line on the real title
  // (its "——◇", measured by the title) — beside it, never in its glow — its beacon STEADY beside the sign; THE TWIN: a word on wordV lights on
  // the new tower too (and today's EMPIRE carries none)
  { const Q = await open({ slot: 'tw-tall', qs: `when=2026-09-16T22:00${GR}&wx=clear&build=finished&force=spell&text=JOY&style=steady`, view: [390, 844] });
    await harborUp(Q.page);
    await waitFor(Q.page, `!!${P}.windows.spelling && ${P}.windows.spelling.towers.length >= 2`, 'the word on both towers', 15000).catch(() => {});
    const r = await ev(Q.page, `(() => { const h = ${P}, w = document.querySelector('.nd-sign .nd-word'), g = document.querySelector('.nd-sign .nd-word-g'), fs = parseFloat(getComputedStyle(w).fontSize), wr = w.getBoundingClientRect(), gr = g.getBoundingClientRect();
      return { design: h.tower.st && h.tower.st.design, sp: h.windows.spelling, faces: Object.keys(h.windows.faces), line: wr.top + wr.height / 2, ornX0: gr.left - 3.25 * fs, b: h.beacons.find(b => b.id === 'empire') }; })()`);
    ok(r.design === 'THE BEACON' && r.b && Math.abs(r.b.y - 0.4 - r.line) < 2 && r.b.x < r.ornX0 - 4 && r.b.steady,
      `THE TOWER MOVE — THE TALLEST: ${r.design}'s tip at ${r.b && (r.b.y - 0.4).toFixed(1)} beside the SPEAKEASY line at ${r.line.toFixed(1)} (x ${r.b && r.b.x.toFixed(1)} < the ornament's ${r.ornX0.toFixed(1)}), its beacon steady (${r.b && r.b.steady})`);
    ok(r.sp && ['wordV', 'empire'].every(t => r.sp.towers.includes(t)) && r.faces.includes('empire'), `THE TOWER MOVE — THE TWIN: "${r.sp && r.sp.text}" on ${r.sp && r.sp.towers} (faces ${r.faces})`);
    await Q.ctx.close(); }
  // (the bake's NEAR band starts over the new tower's tip — it used to stop at the tagline's limit and cut the top off: by day its top tier
  //  is STONE, never the sky's blue)
  { const Q = await open({ slot: 'tw-tallday', qs: `when=2026-09-16T12:00${GR}&wx=clear&build=finished&force=no-planes,no-birds`, view: [390, 844] });
    await harborUp(Q.page); await settled(Q.page);
    const px = await ev(Q.page, `new Promise(res => requestAnimationFrame(() => { const cv = document.querySelector('.nd-scene canvas'), k = cv.width / cv.clientWidth, f = ${P}.tower.fx, d = cv.getContext('2d').getImageData(Math.round((f.x - 1) * k), Math.round((f.frameTop + 5) * k), Math.round(2 * k), Math.round(2 * k)).data; let r = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; b += d[i + 2]; } const n = d.length / 4; res({ r: Math.round(r / n), b: Math.round(b / n), top: f.frameTop, lim: ${P}.cam ? ${P}.cam.limitY : null }); }))`);
    ok(px.b - px.r < 50, `THE TOWER MOVE — THE WHOLE TOWER BAKED: its top tier by day at y ${px.top} (the limit ${px.lim}) is stone (r ${px.r} · b ${px.b}), not the sky`);
    await Q.ctx.close(); }
  { const Q = await open({ slot: 'tw-today', qs: `when=2026-12-12T22:00${GR}&wx=clear&force=spell&text=JOY&style=steady`, view: [390, 844] });
    await harborUp(Q.page);
    await waitFor(Q.page, `!!${P}.windows.spelling`, 'the word', 15000).catch(() => {});
    const r = await ev(Q.page, `({ st: ${P}.tower.st, sp: ${P}.windows.spelling, faces: Object.keys(${P}.windows.faces) })`);
    ok(r.st && r.st.stage === 'standing' && r.st.design === 'THE EMPIRE' && r.sp && r.sp.towers.join() === 'wordV' && !r.faces.includes('empire'),
      `THE TOWER MOVE — TODAY (Dec 12 2026): the EMPIRE stands (${r.st && r.st.design}), the word on wordV alone (${r.sp && r.sp.towers})`);
    await Q.ctx.close(); }
  { const Q = await open({ slot: 'tw-imp', qs: `when=2026-09-16T10:00${GR}&wx=clear&build=implosion&builds=6`, view: [402, 874] });
    await harborUp(Q.page);
    await waitFor(Q.page, `${P}.tower && ${P}.tower.fx && ${P}.tower.fx.old`, "the old building's sprite (made on the first draw after the fade-in)", 15000).catch(() => {});   // (C4d: the cloud read it before that draw)
    const t = await ev(Q.page, `${P}.tower`);
    ok(t.st.stage === 'implosion' && Math.abs(t.st.s - 6) < 0.01 && t.fx.works === 'gone', `9e THE IMPLOSION at 6 s: drawn live (${t.st.stage}, s ${t.st.s}), the slot empty in the bake (${t.fx.works})`);
    // (9f — THE REAL TOWER IMPLODES: the slot's original block baked into its own sprite with the skyline's skyBlock — the same building)
    ok(t.fx.old && t.fx.old.w > 10 && t.fx.old.h > 60 && t.fx.old.form && t.fx.old.form !== 'block', `9f THE REAL BUILDING comes down: its own sprite (${t.fx.old ? `${t.fx.old.w}×${t.fx.old.h} pt, form ${t.fx.old.form}` : 'none — the plain block'})`);
    await Q.ctx.close(); }
  // (9f — THE SITE AT NIGHT: the bulb strings, the floods, the obstruction lights — drawn on a night the frame rises; a party night's
  // work-light beam from the deck)
  { const Q = await open({ slot: 'tw-night', qs: `when=2026-09-16T22:00${GR}&wx=clear&build=rising&force=beams`, view: [402, 874] });
    await harborUp(Q.page);
    await waitFor(Q.page, `${P}.tower.fx.bulbs`, 'the bulb strings', 8000).catch(() => {});
    const t = await ev(Q.page, `${P}.tower`), lum = await ev(Q.page, `new Promise(res => requestAnimationFrame(() => { const cv = document.querySelector('.nd-scene canvas'), k = cv.width / cv.clientWidth, f = ${P}.tower.fx, x = cv.getContext('2d').getImageData(Math.round((f.x - 8) * k), Math.round((f.frameTop + 2) * k), Math.round(16 * k), Math.round(6 * k)).data; let m = 0; for (let i = 0; i < x.length; i += 4) m = Math.max(m, 0.2126 * x[i] + 0.7152 * x[i + 1] + 0.0722 * x[i + 2]); res(Math.round(m)); }))`);
    ok(t.fx.bulbs && lum > 150, `9f THE SITE AT NIGHT: the bulb strings + the floods light the rising frame (the brightest in its top floors ${lum})`);
    await Q.ctx.close(); }
  // ---- 9g — THE IMPLOSION HEARD (&speed=4): the siren once (the music dipped under it), THREE horn blasts on HORN B (PROM: the
  // default — the old warning horn), ONE rumble (the take now one crash + the settling: core/… importer). PROM — THE NEW TIMELINE (the
  // owner: "it takes way too long"): 10 s after the siren ENDS the horns, 5 s after the last blast ENDS the fall (÷ 4 at &speed=4)
  { const Q = await open({ slot: 'tw-snd', qs: `when=2026-09-16T10:00${GR}&wx=clear&force=implosion&speed=4`, view: [402, 874] });
    await harborUp(Q.page);
    await tapAt(Q.page, 201, 420);
    await waitFor(Q.page, `${P}.tower.st && ${P}.tower.st.s > 6`, 'the implosion fell', 60000);
    const raw = await ev(Q.page, `import('/js/audio/city-sound.js').then(m => m.cityLog.filter(x => /^tower-|^implosion/.test(x.slot)).map(x => ({ k: x.slot + ':' + x.f, at: x.at + (x.wait || 0) * 1000 })))`);
    const log = raw.map(x => x.k), n = re => log.filter(x => re.test(x)).length;
    ok(n(/^tower-siren:/) === 1 && n(/^tower-horn:warning-horn\.mp3/) === 3 && n(/^tower-horn:/) === 3 && n(/^implosion-rumble:/) === 1,
      `9g THE IMPLOSION HEARD: the siren ×${n(/^tower-siren:/)}, HORN B (PROM's default) ×${n(/^tower-horn:warning-horn/)} (of ${n(/^tower-horn:/)}), ONE rumble ×${n(/^implosion-rumble:/)} — ${log.join(', ')}`);
    const at = re => (raw.find(x => re.test(x.k)) || {}).at, horns = raw.filter(x => /^tower-horn:/.test(x.k)).map(x => x.at);
    const g1 = (horns[0] - at(/^tower-siren:/)) / 1000 * 4, g2 = (at(/^implosion-rumble:/) - horns[2]) / 1000 * 4;
    okT(Math.abs(g1 - 20.5) < 4 && Math.abs(g2 - 12.1) < 3, `PROM THE NEW TIMELINE: the siren → the first horn ${g1.toFixed(1)} s (want 20.5: its 10.5 s + 10 s), the last horn → the rumble ${g2.toFixed(1)} s (want 12.1: its 4.65 s + 5 s + the fall's start)`);
    await Q.ctx.close(); }
  // ---- 9g — THE RIVET GUN as SHORT BURSTS (the owner: "it almost sounds like a bug"): by day on the rising site, after the tap, a burst
  // (a one-shot take of 1.5–4 s) — never a loop
  { const Q = await open({ slot: 'tw-rivet', qs: `when=2026-09-16T10:00${GR}&wx=clear&build=rising`, view: [402, 874] });
    await harborUp(Q.page);
    await tapAt(Q.page, 201, 420);
    await waitFor(Q.page, `import('/js/audio/city-sound.js').then(m => m.cityLog.some(x => x.slot === 'rivet-gun'))`, 'a rivet burst', 30000).catch(() => {});
    const r = await ev(Q.page, `import('/js/audio/city-sound.js').then(m => ({ shots: m.cityLog.filter(x => x.slot === 'rivet-gun').map(x => x.f), loop: ${P}.sounds.player.loops.some(l => l.slot === 'rivet-gun') }))`);
    ok(r.shots.length >= 1 && r.shots.every(f => /^rivet-gun-\d\.mp3$/.test(f)) && !r.loop, `9g THE RIVET: a short burst (${r.shots.join(', ') || 'none in 30 s'}), no loop`);
    await Q.ctx.close(); }
  // ---- 9g — THE CRANE NEVER PULSES BY DAY (the owner: "it almost looks like it's pulsing … something crawling around in that code"):
  // BNAME laid the next slew frame over the current one at the blend — the lattice thickened through each 3° step + snapped back.
  // Now the nearest of 133 frames (1° a step) is drawn whole: frame by frame at an iPhone's DPR, the lattice's ink (its yellow over the
  // sky) never jumps against its own slow trend
  { const Q = await open({ slot: 'tw-pulse', qs: `when=2026-09-16T11:00${GR}&wx=clear&build=rising&force=no-planes,no-birds,no-people&cranet=36`, view: [402, 874], dpr: 3, cpu: Number(process.env.TW_PULSE_CPU) || 0 });
    await harborUp(Q.page);
    await waitFor(Q.page, `${P}.tower.fx.crane === 'model' && !!${P}.tower.fx.craneAt`, 'the crane model drawn', 15000);
    await settled(Q.page); await sleep(1500);   // (past the reveal's own fade-in)
    const ink = await ev(Q.page, `new Promise(res => {
      const cv = document.querySelector('canvas'), k = cv.width / cv.clientWidth, x = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const a0 = ${P}.tower.fx.craneAt, J = a0.J, R = { x: Math.floor((a0.mx - J * 1.9) * k), y: Math.floor((a0.ay - J * 0.9) * k), w: Math.ceil(J * 3.8 * k), h: Math.ceil(J * 1.3 * k) };
      x.canvas.width = R.w; x.canvas.height = R.h; const out = [], deg = [];
      const f = () => { x.clearRect(0, 0, R.w, R.h); x.drawImage(cv, R.x, R.y, R.w, R.h, 0, 0, R.w, R.h); const d = x.getImageData(0, 0, R.w, R.h).data; let n = 0;
        for (let i = 0; i < d.length; i += 4) n += Math.max(0, d[i] - d[i + 2] - 10);
        out.push(n); deg.push(${P}.tower.fx.craneAt.deg); if (out.length < 240) requestAnimationFrame(f); else res({ out, deg }); };
      requestAnimationFrame(f); })`);
    // (THE BOUNCER B1's cloud run — NO RED IS EVER CARRIED: this check read each frame against a 31-FRAME RUNNING MEDIAN, which is the
    //  frame's own step only while a 1° step lasts ≥ 16 frames — 60 fps. The cloud drew slower for a moment: one step lasted 14 frames,
    //  the median became its NEIGHBOURS' ink and the honest difference between two baked frames (61,400 vs 62,203 = 1.29 %) was read
    //  as a pulse — on 14 of 240 frames, over the 5 % the p95 allows. A slow machine, not a pulsing crane. What "never pulses" MEANS is
    //  measured directly now, at any frame rate: the ink is CONSTANT while one baked frame is up — it changes only when the crane steps
    //  to its next frame (BNAME's blend moved it through every step: 1.2 %). So: per baked frame, its samples' ink within 0.3 %; the
    //  crane does move (≥ 3 frames, the lattice in the box); no step frame to frame is a flash. TW_PULSE_CPU=4 = the cloud's slow frames.)
    // one baked frame a degree (crane.json top.slews; the nearest is drawn): a sample's frame = its slew rounded — a sample within
    // 0.03° of a half (the page reports the slew to 0.01°) could be either frame, so it is left out, never guessed
    const by = new Map();
    ink.out.forEach((v, i) => { const d = ink.deg[i], fr = Math.abs(d - Math.floor(d) - 0.5); if (fr < 0.03) return; const k = Math.round(d); if (!by.has(k)) by.set(k, []); by.get(k).push(v); });
    const mid = a => { const q = [...a].sort((p, r) => p - r); return q[q.length >> 1]; };
    let within = 0, jump = 0, last = 0, judged = 0;
    for (const k of [...by.keys()].sort((p, r) => p - r)) {
      const a = by.get(k), m = mid(a); judged += a.length;
      within = Math.max(within, (Math.max(...a) - Math.min(...a)) / Math.max(1, m));   // (the pulse: the ink moving while ONE frame is up)
      if (last) jump = Math.max(jump, Math.abs(m - last) / last);                      // (frame to frame: an honest step, never a flash)
      last = m;
    }
    const lit = Math.min(...ink.out);
    const med = (a, i) => { const q = a.slice(Math.max(0, i - 15), i + 16).sort((p, r) => p - r); return q[q.length >> 1]; };
    const dev = ink.out.map((v, i) => Math.abs(v - med(ink.out, i)) / Math.max(1, med(ink.out, i))).sort((a, b) => a - b);
    const p95 = dev[Math.floor(dev.length * 0.95)];
    const good = lit > 5000 && by.size >= 3 && judged >= 200 && within < 0.003 && jump < 0.04;
    if (!good) log('tw-pulse', 'ink', ink.out.slice(0, 80).join(' '), '· deg', ink.deg.slice(0, 80).join(' '));
    ok(good, `9g THE CRANE NEVER PULSES: while ONE baked frame is up the lattice's ink moves ${(within * 100).toFixed(2)} % at most (BNAME's blend: 1.2 %; the line 0.3 %) — ${by.size} frames over ${Math.abs(ink.deg[ink.deg.length - 1] - ink.deg[0]).toFixed(1)}° of the swing, ${judged} of ${ink.out.length} samples judged, the biggest step frame to frame ${(jump * 100).toFixed(2)} % (a flash would be 4 %+), ink ≥ ${lit} (the old running-median reading: ${(p95 * 100).toFixed(2)} % — true only at 60 fps)`);
    await Q.ctx.close(); }
});

// ---- THE CITY's LONG NIGHT (Nov 12 night — docs/harbor/passes/jaywalk-cards.md Group 4): the city is destroyed + rebuilt on every room / game /
// menu trip (THE CITY PAUSE) — what its teardown missed grew over a long night. Chromium's twin of `wk-longnight.mjs` (WebKit — 30 + 10 trips, the
// pass log's before → after): 8 trips city → game → room (the host's startGame + backToLobby) + 6 trips title → YOUR CARD → title — the memory
// guard's live canvases never pile up (the night's PEAK ≤ 1.25 × the first trips'), the MB flat, the live GPU contexts flat; and the title going
// away STOPS the city at once — NOT ONE city frame drawn after the unmount (the scene's own rAF callback counted).
const GL_COUNT = { fn: () => {
  const made = []; const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...r) { const c = orig.call(this, type, ...r); if (c && /webgl/.test(String(type)) && !made.some(x => x.deref() === c)) made.push(new WeakRef(c)); return c; };
  window.__glLive = () => made.filter(x => { const c = x.deref(); return c && !c.isContextLost(); }).length;
  window.__cityFrames = 0; const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(t => { if (cb && cb.name === 'frame' && /LOADLOG/.test(String(cb))) window.__cityFrames++; cb(t); });
}, arg: null };
G('longnight', async () => {
  const L2 = await import('./lobby2.mjs');
  const { Q: A, p, code } = await L2.hostRoom('lna', [402, 874], { init: GL_COUNT });
  const { Q: B } = await L2.joinRoom('lnb', code);
  await L2.settledRoom(p, 2, 40000).catch(() => {}); await sleep(2000);
  // (THE CLOUD's RED, Dec 26 — 252 … 333, then 262 by itself on the last trip; the same code read 252 … 265 an hour before: canvases already let
  //  go, waiting for the browser's garbage collector, which runs when it likes. "Piling up" = what is still HELD: collected first, then counted;
  //  `raw` = the count before it, said in the line)
  const gc = new Map();
  const sample = async x => {
    if (!gc.has(x)) gc.set(x, await x.createCDPSession());
    const read = () => ev(x, "import('/js/ui/canvas-safe.js').then(m => { const c = m.canvasMb(); return { n: c.n, mb: +c.mb.toFixed(1), gl: window.__glLive ? window.__glLive() : -1 }; })");
    const raw = (await read()).n; await gc.get(x).send('HeapProfiler.collectGarbage');
    return { ...await read(), raw };
  };
  const S = [await sample(p)], after = [];
  for (let i = 1; i <= 8; i++) {
    await L2.startOC(p);
    await waitFor(p, `!(${L2.onTitle})`, `trip ${i}: the game`, 12000);
    const f0 = await ev(p, 'window.__cityFrames'); await sleep(900); after.push((await ev(p, 'window.__cityFrames')) - f0);   // (the title's 420-ms fade is over by now)
    await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
    await waitFor(p, L2.onTitle, `trip ${i}: back`, 12000); await harborUp(p); await sleep(1800);
    S.push(await sample(p));
  }
  const med = xs => { const v = [...xs].sort((a, b) => a - b); return v[v.length >> 1]; };
  const n0 = med(S.slice(1, 4).map(s => s.n)), peak = Math.max(...S.slice(1).map(s => s.n)), mb0 = Math.min(...S.slice(1, 4).map(s => s.mb)), mb1 = Math.min(...S.slice(-3).map(s => s.mb));   // (the MB FLOOR: a sample swings ~10 MB as a bake's crossfade holds two layers — a leak raises the floor)
  // (the MB floor is SAID, not judged — measured Nov 13: in Chromium it never told the fix from no fix (the pre-pass code 64.1 → 64.5, the fix 64.2 →
  //  66.1) and the cloud's 2-core runner drifted 59.8 → 64.4 on the fixed code; the WebKit run is the MB proof — wk-longnight.mjs: 79 → 62 at the peak)
  if (mb1 - mb0 > 4) { warnings.push(`[warning] THE LONG NIGHT's MB floor rose ${mb0} → ${mb1} over 8 trips (said, not judged — wk-longnight.mjs is the MB proof)`); log('WARN', `the long night's MB floor ${mb0} → ${mb1}`); }
  ok(peak <= n0 * 1.25 && S.at(-1).gl <= S[1].gl, `THE LONG NIGHT — 8 trips city → game → room: the live canvases never pile up (the first trips ${n0}, the peak ${peak}; the MB floor ${mb0} → ${mb1}), the GPU contexts flat (${S[1].gl} → ${S.at(-1).gl}) — ${S.map(s => s.n).join(' ')} (before a collection ${S.map(s => s.raw).join(' ')})`);
  ok(after.every(n => n === 0), `…and NO CITY FRAME after the unmount — the title going away stops the city at once (the frames drawn after each game start: ${after.join(' ')})`);
  await A.ctx.close(); await B.ctx.close();
  // the menus: title → YOUR CARD → title
  const C = await open({ slot: 'lnc', qs: `${NIGHT}&wx=clear`, view: [402, 874], init: GL_COUNT }), q = C.page;
  await harborUp(q); await sleep(1500);
  const M = [await sample(q)];
  for (let i = 1; i <= 6; i++) {
    await ev(q, "import('/js/store.js').then(m => m.setState({ view: 'profile' }))"); await waitFor(q, "!document.querySelector('.nd-scene')", `menu ${i}`, 10000); await sleep(600);
    await ev(q, "import('/js/store.js').then(m => m.setState({ view: 'title' }))"); await harborUp(q); await sleep(1500);
    M.push(await sample(q));
  }
  const m0 = med(M.slice(1, 4).map(s => s.n)), mpeak = Math.max(...M.slice(1).map(s => s.n));
  ok(mpeak <= m0 * 1.25 && M.at(-1).gl <= M[1].gl, `THE LONG NIGHT — 6 trips title → YOUR CARD → title: canvases ${M.map(s => s.n).join(' ')} (peak ${mpeak} vs ${m0}; before a collection ${M.map(s => s.raw).join(' ')}), GPU contexts ${M[1].gl} → ${M.at(-1).gl}`);
  log('longnight', `trips ${JSON.stringify(S)} · menus ${JSON.stringify(M)}`);
  await C.ctx.close();
});

// ---- CITY G Group 4 — THE RETURN FROM A MATCH + WHAT A MATCH KEEPS (the owner's iPhone, a family match night: "harbor stall ≥ 1.5 s — a frame
// gap (t1)" + "the loop restarted (watchdog)" right after the room came back). THE IPHONE PROFILE (402 × 874 @3, an iPhone UA reporting 2 cores),
// a real room + a real start, 3 full matches (the start → the host's own game node at its final → back to the room) with the CPU 4× throttled from
// the start to 10 s after the return: the worst frame from the return to +10 s, the canvases + the JS heap DURING each match (the city should hold
// ~nothing there), no growth across the 3, and the hidden page's kept MB. Every canvas is tagged by the module that took its context (OWNERS).
const MR_INIT = { fn: () => {
  try { Object.defineProperty(Navigator.prototype, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1', configurable: true }); } catch { /* fine */ }
  try { Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 2, configurable: true }); } catch { /* fine */ }
  const all = [], own = new WeakMap(), orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...r) {
    if (!own.has(this)) { const st = String(new Error().stack || '').split('\n').map(l => (l.match(/\/js\/([\w/.-]+?)\.js/) || [])[1]).filter(f => f && !/canvas-safe/.test(f)); own.set(this, st.slice(0, 2).join(' < ') || '?'); all.push(new WeakRef(this)); }
    return orig.call(this, type, ...r);
  };
  window.__own = (top = 14) => { const g = {}; let tot = 0; for (const r of all) { const c = r.deref(); if (!c) continue; const px = (c.width || 0) * (c.height || 0); if (px <= 1) continue; const k = own.get(c); g[k] = (g[k] || 0) + px * 4; tot += px * 4; } return { mb: +(tot / 1e6).toFixed(1), top: Object.entries(g).sort((a, b) => b[1] - a[1]).slice(0, top).map(([k, b]) => `${k} ${(b / 1e6).toFixed(1)}`) }; };
  const W = window.__wk = { gaps: [], last: 0 }, raf = window.requestAnimationFrame.bind(window);
  const tick = t => { if (W.last) W.gaps.push([t, t - W.last]); W.last = t; if (W.gaps.length > 4000) W.gaps.splice(0, 2000); raf(tick); };
  raf(tick);
}, arg: null };
G('matchreturn', async () => {
  const L2 = await import('./lobby2.mjs');
  const { Q, p, code } = await L2.hostRoom('mra', [402, 874], { init: MR_INIT, dpr: 3 });
  await L2.fakeGuests(code, 1); await sleep(2500);
  const cdp = await p.target().createCDPSession();
  const mem = async () => ({ ...(await ev(p, "import('/js/ui/canvas-safe.js').then(m => m.canvasMb())")), own: await ev(p, 'window.__own()'), heap: +((await heapNoCode(cdp)).rest / 1e6).toFixed(1) });
  const VIS = v => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (v ? 'visible' : 'hidden') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => !v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  const home = await mem();
  log('matchreturn', `on the city: ${home.mb} MB (${home.n}) heap ${home.heap} MB · ${home.own.top.join(' · ')}`);
  const T = [];
  for (let i = 1; i <= 3; i++) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await L2.startOC(p);
    await waitFor(p, `!(${L2.onTitle})`, `match ${i}: the game`, 20000); await sleep(2500);
    await p.evaluate(c => import('/js/firebase.js').then(fb => fb.update(fb.dbRef(`rooms/${c}/game`), { phase: 'final', phaseEndsAt: window.__arcade.serverNow() + 600000, phaseStartAt: window.__arcade.serverNow() - 120000 })), code);
    await sleep(3000);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const during = await mem();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t0 = await ev(p, 'performance.now()');
    await ev(p, "import('/js/host.js').then(m => m.backToLobby())");
    // (the return: THE HOLD from the title's first frame — the last picture shown at once over the city being built, never the dark)
    const held = await waitFor(p, "(() => { const w = document.querySelector('.nd-scene'), h = w && w.querySelector('.hc-hold'); return !!(w && h && h.style.display !== 'none' && getComputedStyle(w).opacity === '1' && !window.__district.harbor()?.shown); })()", `match ${i}: the held picture`, 15000).then(() => true, () => false);
    if (SHOTS && held && i === 1) await p.screenshot({ path: `${OUT}matchreturn-held-402.png` });
    await waitFor(p, '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown)', `match ${i}: the city back`, 20000);
    if (SHOTS && i === 1) await p.screenshot({ path: `${OUT}matchreturn-live-402.png` });
    const shownMs = Math.round((await ev(p, 'performance.now()')) - t0);
    await sleep(Math.max(0, 10000 - shownMs));
    const gaps = await ev(p, `window.__wk.gaps.filter(([t]) => t >= ${t0} && t <= ${t0} + 10000)`);
    const worst = gaps.reduce((m, [, g]) => Math.max(m, g), 0), worstAt = (gaps.find(([, g]) => g === worst) || [0])[0] - t0;
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await sleep(1500);
    T.push({ during, worst: Math.round(worst), worstAt: Math.round(worstAt), shownMs, held });
    log('matchreturn', `match ${i}: DURING ${during.mb} MB (${during.n}) heap ${during.heap} · ${during.own.top.slice(0, 6).join(' · ')}`);
    log('matchreturn', `match ${i}: the return — held ${held}, the city shown ${shownMs} ms, the worst frame ${Math.round(worst)} ms at +${Math.round(worstAt)} ms (${gaps.length} frames in 10 s)`);
  }
  const on = await mem();
  await VIS(false); await sleep(400);
  const aw = await ev(p, 'window.__district.away()'), hid = await mem();
  log('matchreturn', `HIDDEN: ${hid.mb} MB (${hid.n}) of ${on.mb} · away ${JSON.stringify(aw)} · ${hid.own.top.join(' · ')}`);
  await VIS(true); await sleep(1500);
  ok(T.every(t => t.held), `THE RETURN UNDER THE HOLD — every return from a match shows the last picture at once over the city being built (${T.map(t => t.held).join(' ')})`);
  okT(T.every(t => t.worst <= 1500), `THE RETURN at 4× CPU (the iPhone profile, 402 × 874 @3) — no frame over 1.5 s from the return to +10 s: ${T.map(t => `${t.worst} ms at +${t.worstAt}`).join(' · ')} (the city shown ${T.map(t => t.shownMs).join(' / ')} ms)`);
  ok(T.every(t => t.during.mb <= 10), `DURING A MATCH the city holds ~nothing — the page's canvases ${T.map(t => t.during.mb).join(' / ')} MB (≤ 10: the held picture + the menus' still + the game's own)`);
  ok(T[2].during.mb - T[0].during.mb <= 1.5 && T[2].during.heap - T[0].during.heap <= 4, `NO GROWTH over 3 matches — canvases ${T.map(t => t.during.mb).join(' → ')} MB, the JS heap (no code) ${T.map(t => t.during.heap).join(' → ')} MB`);
  ok(aw && aw.keptMb <= on.mb * 0.35, `HIDDEN after the matches: ${aw && aw.keptMb} MB kept of ${on.mb} (≤ 35 %; the half-size picture + the small art)`);
  await Q.ctx.close();
});
