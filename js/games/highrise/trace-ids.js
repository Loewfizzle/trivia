// HIGH RISE — THE TRACE's NAMES (THE TAP FRAME, Nov 28): the phases + the events the stage's + the scene's `if (TR)` call sites write — the
// only part of the trace in the start bundle (trace.js = `?trace=1`, taplab.js = `?fps=2`: the test page's alone — play.js hands one in).
/** the phases, in the order a frame runs them (+ the touch, between two frames) */
export const PH = Object.freeze({ input: 0, engine: 1, fx: 2, audio: 3, view: 4, flyers: 5, render: 6, bloom: 7, hud: 8, other: 9, cam: 10, upload: 11, call: 12, num: 13, tags: 14 });
/** what happened in a record (a bit each) — the end card names them */
export const EV = Object.freeze({ land: 1, perfect: 2, cut: 4, seam: 8, flyer: 16, grow: 32, out: 64, plate: 128, compile: 256, decode: 512, deferred: 1024, num: 2048, tags: 4096 });
/** S4B — the first-time work a run may do AFTER ITS FIRST TAP (the pre-warm's check): a program compiled · a picture / a model uploaded · a sound decoded */
export const SETUP = Object.freeze({ compile: 0, upload: 1, decode: 2 });
