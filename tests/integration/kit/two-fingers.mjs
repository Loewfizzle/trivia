// REAL TOUCHES, SEVERAL AT ONCE, over CDP (a finger is a number; the browser makes the pointer events, the captures, the clicks). `touchEnd` lists the fingers that LIFT.
//   const T = await fingers(page); await T.down(1, x, y); await T.move({ 1: [x, y], 2: [x, y] }); await T.up(1); await T.go(ms, u => ({ 1: [x, y] })); await T.pinch(x, y, a, b, ms); await T.drag(x0, y0, x1, y1, ms)
export async function fingers(page) {
  const c = await page.createCDPSession(), on = new Map(), pts = ids => ids.map(id => ({ id, x: on.get(id)[0], y: on.get(id)[1], radiusX: 6, radiusY: 6 })), send = (type, ids) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts(ids) }), sleep = ms => new Promise(r => setTimeout(r, ms));
  const T = {
    async down(id, x, y) { on.set(id, [x, y]); await send('touchStart', [...on.keys()]); },
    async move(to) { for (const [id, p] of Object.entries(to)) on.set(Number(id), p); await send('touchMove', [...on.keys()]); },
    async up(...ids) { for (const id of ids.length ? ids : [...on.keys()]) { await send('touchEnd', [id]); on.delete(id); } },
    /** the phone takes every finger away (a call, its own gesture) */
    async cancel() { await c.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); on.clear(); },
    /** `f(u)` for u = 0 … 1 over `ms`, on the wall clock */
    async go(ms, f) { const t0 = performance.now(); for (let u = 0; u < 1;) { u = Math.min(1, (performance.now() - t0) / ms); await T.move(f(u)); await sleep(8); } },
    /** two fingers `a` apart go to `b` apart round x, y, and stay down */
    async pinch(x, y, a, b, ms = 300) { const at = r => ({ 1: [x - r / 2, y], 2: [x + r / 2, y] }), p = at(a); await T.down(1, ...p[1]); await T.down(2, ...p[2]); await T.go(ms, u => at(a * (b / a) ** u)); },
    async drag(x0, y0, x1, y1, ms = 300) { await T.down(1, x0, y0); await T.go(ms, u => ({ 1: [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u] })); },
    get on() { return [...on.keys()]; }, close: () => c.detach().catch(() => {}),
  };
  return T;
}
