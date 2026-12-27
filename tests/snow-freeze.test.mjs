// THE SNOW FREEZE (Ben's iPhone, Dec 26, 10:34 pm: "harbor frame: undefined is not an object (evaluating 'p.ty')", then a STALL). The NEON sign is laid out anew when the page changes its
// size; a flake sitting on the old, bigger sign melted into a bead whose place no longer existed, and every frame threw. The REAL module runs here on a canvas that draws nothing.
import test from 'node:test';
import assert from 'node:assert/strict';

/** a canvas context: every method is a no-op, a gradient takes its stops, a picture has its bytes */
const ctx2d = cv => new Proxy({ canvas: cv }, {
  get(t, k) {
    if (k in t) return t[k];
    if (k === 'createImageData' || k === 'getImageData') return (a, b, w, h) => { const W = Math.max(1, w || a), H = Math.max(1, h || b); return { width: W, height: H, data: new Uint8ClampedArray(W * H * 4) }; };
    if (String(k).startsWith('create')) return () => ({ addColorStop() {} });
    if (k === 'measureText') return () => ({ width: 1 });
    return () => {};
  },
  set(t, k, v) { t[k] = v; return true; },
});
function canvas() { const c = { width: 1, height: 1, style: {}, className: '', setAttribute() {}, remove() {}, append() {}, isConnected: true }; let x = null; c.getContext = () => x || (x = ctx2d(c)); return c; }

test('snow on a lit sign that shrinks by 15 and by 30 percent: no frame throws, and the flakes of the old sign are gone', async () => {
  const had = globalThis.document; globalThis.document = { createElement: canvas, body: { append() {} } };
  try {
    const { createGlassWeather } = await import('../js/screens/harbor/glasswx.js');
    for (const cut of [0.85, 0.7]) {
      const W = createGlassWeather(), big = { x: 40, y: 90, w: 300, h: 90 };
      const frame = t => W.frame({ rain: 0, drip: 0, ice: 0, cold: 0, glassWet: 0, lit: 1, letters: [1, 1, 1, 1], signCol: [255, 60, 190], day: 0, amb: 0, t, dt: 33, motion: true, tier: 2, dpr: 2, shown: true, snow: { lie: 0.6, falling: 1, cold: false } });
      W.setSign(big);
      let t = 0, melted = 0;
      for (let size = 0; size < 12; size++) {
        for (let i = 0; i < 400 && W.debug().sitting < 3; i++) frame(t += 33);
        assert.ok(W.debug().sitting >= 3, 'flakes are sitting on the sign');
        const k = size % 2 ? 1 : cut; W.setSign({ x: 40, y: 90, w: big.w * k, h: big.h * k });
        const D = W.debug(); assert.equal(D.landers + D.passers + D.beads + D.drips, 0, 'nothing is left of the old sign');
        for (let i = 0; i < 60; i++) { frame(t += 33); melted += W.debug().beads; }   // (two seconds: a flake on a lit tube sits about one, then melts)
      }
      assert.ok(melted > 0, 'the snow does melt into beads here');
      W.destroy();
    }
  } finally { if (had === undefined) delete globalThis.document; else globalThis.document = had; }
});
