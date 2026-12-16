// THE WAKE WITHOUT FRAMES (FREEFALL, Dec 16 — docs/games/passes/freefall-wake.md): a page that is VISIBLE but gets no animation frame,
// as THE LID PASS saw a Chromebook do for ~20 s after the lid opened (and an iPhone can on an unlock).
// `holdFrames(page, true)`: every animation frame goes through a GATE — held, a frame that comes runs NO callback (each waits in a queue);
// the gate is put in first and two real frames are let through, so the frame a loop had ALREADY asked for is gated too (a plain swap of
// requestAnimationFrame let that one frame run — the first try of this kit did). `holdFrames(page, false)`: the waiting callbacks run on the
// next real frame. → { held, queued } (queued: the callbacks that waited — none of them ran while held).
export const holdFrames = (page, on) => page.evaluate(async on => {
  const w = window;
  if (!w.__nsGate) {
    const real = w.requestAnimationFrame.bind(w), G = { held: false, q: [], real };
    w.__nsGate = G;
    w.requestAnimationFrame = cb => real(t => { if (G.held) G.q.push(cb); else cb(t); });
    await new Promise(r => real(() => real(() => real(r))));   // (every running loop has asked again — through the gate now)
  }
  const G = w.__nsGate;
  if (on) { G.held = true; return { held: true, queued: G.q.length }; }
  const q = G.q;
  G.held = false; G.q = [];
  if (q.length) G.real(t => { for (const cb of q) cb(t); });
  return { held: false, queued: q.length };
}, on);
/** the callbacks waiting at the gate (none of them ran) · -1: not held */
export const framesQueued = page => page.evaluate(() => (window.__nsGate && window.__nsGate.held ? window.__nsGate.q.length : -1));
