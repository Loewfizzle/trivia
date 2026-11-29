// HIGH RISE's TEST PAGE — `?empty=1` (HIGH RISE GO FIX, Nov 28 — docs/highrise.md "THE HUD MEASURE"): THE CONTROL — the same page, a canvas of the
// game's own size + pixel ratio, a bare WebGL context that only CLEARS, the same frame loop + the same hitch rule as `?fps=2`; NO game, no
// three.js, no HTML layer while it counts. 30 s, then the line (a tap = again). If THIS hitches at the game's rate, the hitches are iPhone
// Safari's own frame pacing — not our picture, not our page. Lab only: play.js loads it alone; never in the cartridge.
const RUN_MS = 30000, HITCH_MS = 33, HITCH_X = 1.5, TICK_MS = 1000 / 60;

export function startEmpty(app, o = {}) {
  const box = document.createElement('div');
  box.className = 'hi-stage hi-empty';
  const play = document.createElement('div'); play.className = 'hi-play';
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
  const line = document.createElement('div');
  line.style.cssText = 'position:absolute;left:8px;right:8px;top:30%;display:none;text-align:center;font:700 14px/1.45 var(--font-mono, monospace);color:#f4f2ff;white-space:pre-line';
  play.append(canvas); box.append(play, line); app.replaceChildren(box);
  const devDpr = Math.min(window.devicePixelRatio || 1, 3), dpr = Math.min(devDpr, o.dpr > 0 ? o.dpr : 3);
  const gl = canvas.getContext('webgl2', { antialias: devDpr < 2, powerPreference: 'high-performance' }) || canvas.getContext('webgl');
  if (!gl) { line.textContent = 'NO WEBGL HERE'; line.style.display = 'block'; return { state: () => ({ done: true, line: line.textContent }), stop() {} }; }
  let w = 0, hh = 0;
  const size = () => { const r = box.getBoundingClientRect(); if (r.width === w && r.height === hh) return; w = r.width; hh = r.height; canvas.width = Math.round(w * dpr); canvas.height = Math.round(hh * dpr); gl.viewport(0, 0, canvas.width, canvas.height); };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(size) : null; if (ro) ro.observe(box); size();
  gl.clearColor(0.03, 0.016, 0.06, 1);
  // THE METER = stage.js's own rule: a frame over 33 ms AND over 1.5 × the phone's usual frame (Low Power Mode draws at 30), after the first second
  // (THE TAP FRAME: tap it while it counts — THE CONTROL WITH A FINGER: a hitch in a gap that held a touch is told apart)
  let t0 = 0, last = 0, frames = 0, hitches = 0, worst = 0, usual = TICK_MS, done = false, raf = 0, taps = 0, tapped = false, tapHits = 0, doneAt = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (document.visibilityState === 'hidden') { last = 0; return; }
    if (!t0) t0 = now;
    const gap = last ? now - last : TICK_MS; last = now;
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (done) return;
    if (now - t0 > 1000) { frames++; if (gap > worst) worst = gap; if (gap > HITCH_MS && gap > usual * HITCH_X) { hitches++; if (tapped) tapHits++; } }
    tapped = false;
    usual += (Math.min(gap, 100) - usual) * 0.05;
    if (now - t0 >= RUN_MS + 1000) {
      done = true; doneAt = now;
      line.textContent = `EMPTY (the control: a clear, nothing else) · ${(RUN_MS / 1000).toFixed(0)} s\nHITCHES ${hitches} / FRAMES ${frames}\n${(frames * 1000 / RUN_MS).toFixed(0)} fps · worst ${worst.toFixed(0)} ms\n${Math.round(w)}×${Math.round(hh)} @${dpr}\nTAPS ${taps} · HITCHES WITH A TAP ${tapHits}\n\nTAP = AGAIN`;
      line.style.display = 'block';
    }
  }
  box.addEventListener('pointerdown', () => { if (done) return; taps++; tapped = true; });
  box.addEventListener('pointerup', () => { if (!done || performance.now() - doneAt < 1200) return; done = false; t0 = 0; last = 0; frames = hitches = worst = taps = tapHits = 0; line.style.display = 'none'; });
  raf = requestAnimationFrame(frame);
  return { state: () => ({ done, frames, hitches, taps, tapHits, worst, dpr, w, h: hh, line: line.textContent }), stop() { cancelAnimationFrame(raf); if (ro) ro.disconnect(); } };
}
