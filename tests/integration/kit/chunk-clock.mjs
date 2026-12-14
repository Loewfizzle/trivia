// THE CHUNK CLOCK, read out of the REAL rules file (SIDEWAYS — THE LOCKDOWN CHECK, Dec 13): `clockOf(rule)` → (index, ms since GO) → may
// it land? · `needOf` → the age an index asks for · `nodeReport` → a proof node's chunks against it (whole? the closest any came?) ·
// `refusalWatch(page)` → EVERY database write a page had REFUSED (the socket's own answers, by CDP — a refused chunk that the writer later got
// in on a retry leaves no trace on the node: only the socket saw it). Node only (node:fs); the unit test (tests/sideways-chunk-clock.test.mjs)
// and the E2E (tests/integration/e2e-sideways-clock.mjs) both read it.
import { readFileSync } from 'node:fs';

export const RULES = JSON.parse(readFileSync(new URL('../../../database.rules.json', import.meta.url), 'utf8')).rules;
export const SW_ROOM_RULE = RULES.rooms.$code.sw.$match.$uid.c.$i['.write'];
export const SW_DAILY_RULE = RULES.dly.sideways.$day.w.$uid.$try.c.$i['.write'];

/** THE CHUNK CLOCK as a rule writes it (the clause from "($i.length === 1 ||") → (index, ms since GO) → true = it may land */
export function clockOf(rule) {
  const at = rule.indexOf('($i.length === 1 ||');
  if (at < 0) throw new Error('the rule carries no CHUNK CLOCK');
  const need = new Map(), re = /\$i\.matches\(\/\^([1-9])\[0-9\]\{(\d)\}\$\/\)(?: && now >= data\.parent\(\)\.parent\(\)\.child\('go'\)\.val\(\) \+ (\d+))?/g;
  const body = rule.slice(at);
  for (let m; (m = re.exec(body));) need.set(`${m[1]}:${Number(m[2]) + 1}`, m[3] ? Number(m[3]) : 0);
  return (i, age) => { const s = String(i); if (s.length === 1) return true; const ms = need.get(`${s[0]}:${s.length}`); return ms != null && age >= ms; };
}
/** the age (ms after GO) an index asks for — the rule's own number for its leading digit + length (Infinity: never) */
export function needOf(allow, i) { if (!allow(i, 1e10)) return Infinity; let lo = 0, hi = 1e10; while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (allow(i, m)) hi = m; else lo = m + 1; } return lo; }

/** a proof node `{ go, c: { i: { s, at } } }` against the clock → { n, whole, early: [chunks that broke it], closest: { i, ms } (the least
 *  time inside the clock of any index that asks for time), crossed: [the digit crossings seen: 10, 100, 1000] } */
export function nodeReport(node, allow) {
  const c = (node && node.c) || {}, go = Number(node && node.go) || 0, keys = Object.keys(c).map(Number).sort((a, b) => a - b);
  const early = [];
  let closest = { i: -1, ms: Infinity };
  for (const i of keys) {
    const age = (Number(c[i] && c[i].at) || 0) - go, need = needOf(allow, i);
    if (!allow(i, age)) early.push({ i, age });
    else if (need > 0 && age - need < closest.ms) closest = { i, ms: age - need };
  }
  return { n: keys.length, whole: keys.every((k, j) => k === j), early, closest, crossed: [10, 100, 1000].filter(x => keys.includes(x - 1) && keys.includes(x)), ageAt: x => (c[x] ? c[x].at - go : null) };
}

/** EVERY write a page had refused, by its socket's own answers (CDP — the database's line is ONE WebSocket; a reload opens a new one, the
 *  session goes on): → { all: [{ path, why, at }], on(re) → the refused writes whose path matches `re` } */
export async function refusalWatch(page) {
  const sent = new Map(), all = [];
  const c = await page.createCDPSession();
  await c.send('Network.enable');
  c.on('Network.webSocketFrameSent', e => {
    try { const m = JSON.parse(e.response.payloadData); if (m && m.t === 'd' && m.d && m.d.r != null && m.d.b && typeof m.d.b.p === 'string') { const d = m.d.b.d; sent.set(`${e.requestId}:${m.d.r}`, { p: m.d.b.p, a: m.d.a, keys: d && typeof d === 'object' ? Object.keys(d).slice(0, 8).join(',') : typeof d, s: d && typeof d === 'object' && typeof d.s === 'string' ? d.s : null }); } } catch { /* a framed piece / not a request */ }
  });
  c.on('Network.webSocketFrameReceived', e => {
    try {
      const m = JSON.parse(e.response.payloadData);
      if (!m || m.t !== 'd' || !m.d || m.d.r == null || !m.d.b || m.d.b.s === 'ok') return;
      const k = `${e.requestId}:${m.d.r}`;
      if (sent.has(k)) { const q = sent.get(k); all.push({ path: q.p, act: q.a, keys: q.keys, s: q.s, why: String(m.d.b.s), at: Date.now() }); }
    } catch { /* a framed piece / not an answer */ }
  });
  return { all, on: re => all.filter(x => re.test(x.path)), detach: () => c.detach().catch(() => {}) };
}
