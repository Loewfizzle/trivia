// THE HOST WATCH (THE ROOF SIGNS, Dec 26 — docs/testing.md "WHO TOOK THE ROOM"): who runs a room and how evenly their heartbeat comes, read from the database's
// own stamps (`meta/hostBeat` is the SERVER's clock, so a slow test process adds nothing), + how long each phone's page stood still.
// PURE part: gapsOf(beats) + verdict(…), tests/host-watch.test.mjs. The live part: watchHost({ env, url, code }) on the emulators only.
/** a host silent this long may be replaced (core/room-logic.js#HOST_TIMEOUT_MS) */
export const SILENT_MS = 10_000;
/** [{ host, beat, t }] in the order they landed (`beat` = the server's stamp, `t` = this process's clock) → { n: how many heartbeats, gaps: { uid: the longest silence, ms }, changes: [{ from, to, silent, at }] }.
 *  A change's `silent` = the old host's last beat → the CLAIM: the moment `meta/hostId` changed, not the new host's first beat, which may be seconds later (a claim after 7 s would pass as 10). The claim carries no stamp
 *  of its own: its time is `t` on the server's clock, read from the beat that travelled fastest; never later than the new host's first beat. No beat before it, or no `t`: unmeasured */
export function gapsOf(beats) {
  const gaps = {}, changes = [], rows = beats.filter(b => b && b.host), num = v => typeof v === 'number' && Number.isFinite(v);
  let host = null, last = null, since = null, n = 0, lag = Infinity; const seen = new Set();
  for (const b of rows) if (num(b.beat) && num(b.t) && !seen.has(b.beat)) { seen.add(b.beat); lag = Math.min(lag, b.t - b.beat); }
  for (const [i, b] of rows.entries()) {
    if (host && b.host !== host) {
      const next = rows.slice(i).find(x => x.host === b.host && num(x.beat) && (last == null || x.beat > last)), at = num(b.t) && lag < Infinity ? Math.min(b.t - lag, next ? next.beat : Infinity) : null, silent = at == null || last == null ? null : Math.max(0, at - last);
      if (silent != null) gaps[host] = Math.max(gaps[host] || 0, silent); changes.push({ from: host, to: b.host, silent, at }); since = at;   // (his own silence counts from here)
    } else if (host && last != null && num(b.beat) && b.beat > last) gaps[host] = Math.max(gaps[host] || 0, b.beat - Math.max(last, since || 0));
    host = b.host; if (num(b.beat) && (last == null || b.beat > last)) { last = b.beat; n++; }
  }
  return { n, gaps, changes };
}
/** every silence of `ms` or more: [{ host, silent, status, t }] — `status` = the room's when it ended ('lobby' silences cost nobody the room: there a claim goes by presence), `t` = ms since the watch began */
export const slowOf = (beats, ms = 4000) => beats.flatMap((b, i) => { const a = beats.slice(0, i).reverse().find(x => typeof x.beat === 'number'); return a && b.beat - a.beat >= ms ? [{ host: b.host, silent: b.beat - a.beat, status: `${a.status} → ${b.status}`, t: b.t - beats[0].t }] : []; });
/** may the room have changed hands? Not one heartbeat recorded = the watch saw nothing: red. Otherwise only when EVERY change followed a measured silence of SILENT_MS or more; a change with no such gap is a fault → { ok, why } */
export function verdict({ n, changes }, nameOf = u => u) {
  if (!n) return { ok: false, why: 'not one heartbeat was recorded: nothing was measured' };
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
