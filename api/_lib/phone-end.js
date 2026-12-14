// THE BOOT HANG PASS — Group 0 (the owner's /admin, Dec 13: RULES REFUSED on a JAYWALK daily chunk — docs/jaywalk.md "THE DAILY"). A daily's
// FINISH from a page ON ITS WAY OUT (pagehide — a refresh, a closed tab: it can't wait, so it goes by keepalive beside its last chunk + `e` on
// the socket) could reach the server FIRST: the close read the node without the last chunk, wrote the node's `e`, and the chunk was refused
// (`!e`) — the run scored without its tail. A live page now sends FINISH only once its `e` is answered (kit/proof-writer.js#settled); for the
// page on its way out the server's FINISH waits up to PHONE_END_MS for the phone's own `e` (everything before it on its one socket has landed).
import { ref } from './fb.js';

export const PHONE_END_MS = 1500;
/** → true once `${node}/e` exists (the phone's own end), false after `ms` (or on a read error) */
export function phoneEnd(node, ms = PHONE_END_MS) {
  return new Promise(res => {
    const r = ref(`${node}/e`);
    let done = false, t = 0;
    const cb = s => { if (s.exists()) fin(true); };
    function fin(v) { if (done) return; done = true; clearTimeout(t); try { r.off('value', cb); } catch { /* fine */ } res(v); }
    t = setTimeout(() => fin(false), ms);
    r.on('value', cb, () => fin(false));
  });
}
