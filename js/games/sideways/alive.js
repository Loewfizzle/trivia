// SIDEWAYS U8 — THE LIVING SKY (docs/sideways.md "U8"): each time NUCLEAR is reached the painted strokes flow and the colours deepen, by day the sunset melts into
// its painted version. PURE: no three.js, no clock of its own (tests/sideways-starry.test.mjs reads it); the look is view.js'.
/** s after the ignition: it starts as the dark lifts · fully alive · till here · still again — `back` = how fast it lets go when something cuts it · `flow` = laps of the strokes a second */
export const ALIVE = Object.freeze({ from: 0.4, full: 0.7, hold: 2.4, end: 3, back: 0.3, flow: 0.75 });
const soft = t => t * t * (3 - 2 * t);
export const aliveAt = u => (u <= ALIVE.from || u >= ALIVE.end ? 0 : u < ALIVE.full ? soft((u - ALIVE.from) / (ALIVE.full - ALIVE.from)) : u <= ALIVE.hold ? 1 : soft((ALIVE.end - u) / (ALIVE.end - ALIVE.hold)));
/** its record: [0] how alive now, 0 … 1 · [1] lit at (s; −1 not) · [2] the strokes' phase 0 … 1 · [3] the GEAR UPs seen */
export const aliveNew = () => { const A = new Float64Array(4); A[1] = -1; return A; };
/** NUCLEAR: anew, also while it still is alive (it lets go under the dark beat, then rises again: no jump) */
export const aliveLight = (A, now) => { A[1] = now; };
/** a crash, a restart, another rival watched: back within `back` s */
export const aliveCut = A => { A[1] = -1; };
/** ONE FRAME. A GEAR UP cuts it once it lives; before that the new sky is simply the one that wakes */
export function aliveStep(A, now, dt, gears) {
  if (gears > A[3] && A[0] > 0) A[1] = -1;
  A[3] = gears;
  const u = A[1] < 0 ? -1 : now - A[1], to = u < 0 ? 0 : aliveAt(u), least = A[0] - dt / ALIVE.back;
  if (u >= ALIVE.end) A[1] = -1;
  A[0] = to > least ? to : least;
  if (A[0] > 0) { A[2] += dt * ALIVE.flow; if (A[2] >= 1) A[2] -= 1; }
}
