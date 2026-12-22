// THE FAST CLOCK of the room rig's party (kit/room-rig/party.mjs): this thread's Date, performance.now and timers run K times faster than the wall — the same in every thread
export const K = Number(process.env.RIG_SPEED) || 6, BASE = Number(process.env.RIG_BASE) || Date.now();
export const realNow = Date.now.bind(Date), realTimeout = globalThis.setTimeout, realInterval = globalThis.setInterval;
const now = () => Math.round(BASE + (realNow() - BASE) * K), RD = Date;
globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } };
const p0 = performance.now.bind(performance); performance.now = () => p0() * K;
globalThis.setTimeout = (f, ms = 0, ...a) => realTimeout(f, ms / K, ...a);
globalThis.setInterval = (f, ms = 0, ...a) => realInterval(f, ms / K, ...a);
