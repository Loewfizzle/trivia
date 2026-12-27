// THE HOST WATCH (THE ROOF SIGNS, Dec 26 — docs/testing.md "WHO TOOK THE ROOM"): who runs a room and how evenly their heartbeat comes, read from the database's
// own stamps (`meta/hostBeat` is the SERVER's clock, so a slow test process adds nothing), + how long each phone's page stood still.
// PURE part: gapsOf(beats) + verdict(…), tests/host-watch.test.mjs. The live part: watchHost({ env, url, code }) on the emulators only.
/** a host silent this long may be replaced (core/room-logic.js#HOST_TIMEOUT_MS) */
export const SILENT_MS = 10_000;
/** [{ host, beat }] in the order they landed → { gaps: { uid: the longest silence, ms }, changes: [{ from, to, silent, at }] }. A change's `silent` = the old host's last beat → the
 *  new host's first one (the claim writes it at once): what the room itself had to go by */
export function gapsOf(beats) {
  const gaps = {}, changes = []; let host = null, last = null, open = null;
  for (const b of beats) {
    if (!b || !b.host) continue;
    if (host && b.host !== host && !open) open = { from: host, to: b.host, last };   // (the claim: hostId first, its beat a moment later)
    host = b.host;
    if (open && b.beat > open.last) { const silent = b.beat - open.last; gaps[open.from] = Math.max(gaps[open.from] || 0, silent); changes.push({ from: open.from, to: b.host, silent, at: b.beat }); open = null; last = b.beat; continue; }
    if (open) continue;
    if (last != null && b.beat > last) gaps[host] = Math.max(gaps[host] || 0, b.beat - last);
    if (typeof b.beat === 'number') last = b.beat;
  }
  if (open) changes.push({ from: open.from, to: open.to, silent: null, at: null });
  return { gaps, changes };
}
/** every silence of `ms` or more: [{ host, silent, status, t }] — `status` = the room's when it ended ('lobby' silences cost nobody the room: there a claim goes by presence), `t` = ms since the watch began */
export const slowOf = (beats, ms = 4000) => beats.flatMap((b, i) => { const a = beats.slice(0, i).reverse().find(x => typeof x.beat === 'number'); return a && b.beat - a.beat >= ms ? [{ host: b.host, silent: b.beat - a.beat, status: `${a.status} → ${b.status}`, t: b.t - beats[0].t }] : []; });
/** may the room have changed hands? Only when EVERY change followed a measured silence of SILENT_MS or more; a change with no such gap is a fault → { ok, why } */
export function verdict({ changes }, nameOf = u => u) {
  const bad = changes.find(c => !(c.silent >= SILENT_MS));
  if (bad) return { ok: false, why: `${nameOf(bad.to)} took the room from ${nameOf(bad.from)} after only ${bad.silent == null ? 'an unmeasured' : `${(bad.silent / 1000).toFixed(1)} s of`} silence` };
  return { ok: true, why: changes.length ? changes.map(c => `${nameOf(c.to)} took it from ${nameOf(c.from)} after ${(c.silent / 1000).toFixed(1)} s without a heartbeat`).join(' · ') : 'nobody took the room' };
}
/** the live watch → { read() → gapsOf(…), beats, stop() }. `env` = @firebase/rules-unit-testing's, `sdk` = firebase/database */
export function watchHost({ env, sdk, url, code }) {
  const beats = []; let stop;
  const until = new Promise(r => { stop = r; });
  const done = env.withSecurityRulesDisabled(async ctx => {
    const off = sdk.onValue(sdk.ref(ctx.database(url), `rooms/${code}/meta`), s => { const m = s.val(); if (m && m.hostId) beats.push({ host: m.hostId, beat: m.hostBeat, status: m.status, t: Date.now() }); }, () => {});
    await until; off();
  }).catch(() => {});
  return { beats, read: () => gapsOf(beats), stop: () => { stop(); return done; } };
}
/** on every page of a phone: its own quarter-second tick; the longest time it did not come, with what the page was doing (window.__still) */
export const stillWatch = page => page.evaluateOnNewDocument(() => {
  let last = performance.now(), off = 0, hid = 0; const S = window.__still = { max: 0, list: [], line: 0, hidden: 0 };   // (line / hidden: the longest time with no line to the database / behind another tab)
  setInterval(() => { const n = performance.now(), g = n - last; last = n; if (g > S.max) S.max = Math.round(g); const a = window.__arcade && window.__arcade.state; off = a && a.code && !a.connected ? off + g : 0; S.line = Math.max(S.line, Math.round(off)); hid = document.hidden ? hid + g : 0; S.hidden = Math.max(S.hidden, Math.round(hid)); if (g > 2000) { const st = (window.__arcade && window.__arcade.state) || {}; const r = { ms: Math.round(g), at: Math.round(n), game: st.game && st.game.phase, screen: document.body && document.body.className.slice(0, 60) }; S.list.push(r); console.info(`STOOD STILL ${JSON.stringify(r)}`); } }, 250);
});
