// RANDOM ROOM SCRIPTS (ROOMS & MATCHES — BUG HUNT, Dec 22 — docs/testing.md "THE ROOM RIG"): 2, 3 or 8 REAL phones (kit/room-rig/party.mjs) join, drop, freeze, lose the
// line, leave, reload, come back, start, rematch, hand the host over, kick — in any order, by a seed. Then everything is left alone; the room must be whole:
//   one host, seated, and only he thinks so · one seat a phone that is in, none for one that is not · every phone sees the same match · a match always ends ·
//   the podium = everybody's own last board (whose phone was well at the end) · the night's points = the podium, once a match · no tap that never answers
//   node room-scripts.mjs [--seeds=1-20] [--par=3] [--short] [--steps=12] [-v]        (from tests/integration; ≈ 1 min of the wall a seed)
import { createParty } from './kit/room-rig/party.mjs';
import { REPO } from './kit/room-rig/boot.mjs';
const { nightPoints } = await import(REPO + 'js/core/night.js'), { standings } = await import(REPO + 'js/games/prism/logic.js');
const arg = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=')[1], V = process.argv.includes('-v'), SHORT = process.argv.includes('--short'), STEPS = Number(arg('steps', 12));
const seeds = arg('seeds', '1-6').split(',').flatMap(s => { const [a, b] = s.split('-').map(Number); return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i); });
const NAMES = ['ann', 'bob', 'cat', 'dan', 'eve', 'fay', 'gus', 'hal'];
async function script(seed) {
  let x = seed * 7919 + 13; const r = () => { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(r() * a.length)];
  const n = [2, 3, 3, 8][seed % 4], P = createParty({ lat: 60 }), book = [], bad = [], T0 = Date.now(), say = (...a) => { const l = `${((Date.now() - T0) / 1000).toFixed(1).padStart(6)}  ${a.join(' ')}`; book.push(l); if (V) console.log(`[${seed}]`, l); };
  const us = NAMES.slice(0, n), ph = {}, ill = {}, out = new Set(), jobs = [];
  const sick = (u, ms) => { ill[u] = Math.max(ill[u] || 0, Date.now() + ms + 12_000); };
  const act = async (u, what, a) => { const p = ph[u]; const t = Date.now(), v = await p.do(what, a); say(u, what, a ?? '', '→', v.err ? `✗ ${v.err.slice(0, 60)}` : JSON.stringify(v.v), `(${((Date.now() - t) / 1000).toFixed(1)} s)`); if (/NO ANSWER/.test(v.err || '') && !p.hurt) bad.push(`${u}: ${what} never answered`); if (p.broke) bad.push(`${u} CRASHED: ${p.broke}`); return v; };
  for (const u of us) { ph[u] = await P.phone(u); ph[u].lat = pick([40, 80, 200, 900]); }
  const code = (await act('ann', 'create')).v; if (!code) { await P.stop(); return { seed, n, bad: ['no room'], book }; }
  const R = `rooms/${code}`, joins = us.slice(1).map(async (u, i) => { await P.sleep(r() < 0.4 ? 0 : i * 700 * r()); return act(u, 'join', code); }); await Promise.all(joins); for (const u of us) ph[u].was = code;
  // the watcher: every podium, once it has settled, against the boards + the night
  const seen = {}; const judge = (m, g, late) => {
    const S = standings(g), N = P.at(`${R}/night/${m}`), B = P.at(`${R}/prism/${m}`) || {}; if (!N) { if (late) bad.push(`${m}: a podium and no night record`); return; }
    const want = nightPoints(S.map(q => ({ uid: q.uid, rank: q.rank })), { solo: Object.keys(g.participants).length === 1 });
    if (Object.keys(g.participants).length > 1 && JSON.stringify(Object.entries(want).sort()) !== JSON.stringify(Object.entries(N.p || {}).sort())) bad.push(`${m}: the night ${JSON.stringify(N.p)} is not the podium's ${JSON.stringify(want)}`);
    for (const u of Object.keys(g.participants)) if (B[u] && g.results[u] && !((ill[u] || 0) > seen[m].at - 20_000) && B[u].at <= g.endAt && g.results[u].sc !== B[u].sc) bad.push(`${m}: ${u}'s podium ${g.results[u].sc} ≠ its own last board ${B[u].sc}`);
  };
  let live = true; const cut = new Set();
  const watch = (async () => { while (live) { const g = P.at(`${R}/game`);
    // (--short: a song of 15 – 40 s, so a script sees many podiums + rematches)
    if (SHORT && g && g.phase === 'count' && !cut.has(g.matchId)) { cut.add(g.matchId); const e = g.playStartAt + 15_000 + Math.floor(r() * 25_000); P.put(`${R}/game/endAt`, e); }
    if (g && g.phase === 'final' && !seen[g.matchId]) { seen[g.matchId] = { at: Date.now() }; say('PODIUM', g.matchId); const c = structuredClone(g); P.sleep(3000).then(() => { if (!live) return; const now = P.at(`${R}/game`); judge(g.matchId, now && now.matchId === c.matchId ? now : c, true); }); } await P.sleep(200); } })();
  const DO = {
    start: async () => { for (const u of us) if (!ph[u].dead && !ph[u].hurt) { const v = await act(u, 'start'); if (v.v === true) break; } },
    line: async u => { say(u, 'the socket dies'); sick(u, 3000); P.cutLine(ph[u]); },
    gap: async u => { const ms = pick([1500, 6000, 12_000, 30_000, 70_000]); say(u, 'no signal', ms); sick(u, ms); const p = ph[u]; p.gap = true; p.hurt = true; if (ms > 40_000) P.sleep(38_000).then(() => { if (p.gap) P.cutLine(p); }); await P.sleep(ms); p.gap = false; P.sleep(6000).then(() => { p.hurt = false; }); },
    freeze: async u => { const ms = pick([1000, 10_000, 25_000]); say(u, 'locked', ms); sick(u, ms); const p = ph[u]; p.hurt = true; await act(u, 'freeze', ms / (Number(process.env.RIG_SPEED) || 6)); P.sleep(6000).then(() => { p.hurt = false; }); },
    leave: async u => { await act(u, 'leave'); out.add(u); if (r() < 0.6) { await P.sleep(pick([200, 2000, 9000])); await act(u, 'join', code); out.delete(u); } },
    reload: async u => { const L = await act(u, 'look'), was = ph[u]; if (!L.v) return; sick(u, 5000); say(u, 'the page reloads'); was.hurt = true; await P.kill(was); await P.sleep(pick([300, 4000, 14_000])); ph[u] = await P.phone(u, L.v.store); ph[u].lat = was.lat; ph[u].was = code; if (L.v.sess) await act(u, 'resume'); },
    twice: async u => { say(u, 'JOIN tapped twice'); await Promise.all([act(u, 'join', code), act(u, 'join', code)]); out.delete(u); },
    rematch: async () => { for (const u of us) if (!ph[u].dead && !ph[u].hurt) await act(u, 'rematch'); }, back: async () => { for (const u of us) if (!ph[u].dead && !ph[u].hurt) await act(u, 'back'); },
    give: async () => { for (const u of us) if (!ph[u].dead && !ph[u].hurt) { const v = await act(u, 'give'); if (v.v !== 'no') break; } },
    kick: async () => { for (const u of us) if (!ph[u].dead && !ph[u].hurt) { const v = await act(u, 'kick'); if (v.v !== 'no') break; } },
  };
  const bag = ['start', 'line', 'gap', 'gap', 'freeze', 'leave', 'leave', 'reload', 'reload', 'twice', 'give', ...(n > 2 ? ['kick'] : [])];
  await act('ann', 'start');
  for (let i = 0; i < STEPS; i++) {
    const g = P.at(`${R}/game`), u = pick(us); let k = pick(bag);
    if (g && g.phase === 'final' && r() < 0.6) k = pick(['rematch', 'rematch', 'back']); if (!g && r() < 0.5) k = 'start';
    if (['line', 'gap', 'freeze', 'leave', 'reload', 'twice'].includes(k) && (ph[u].busy || ph[u].dead)) k = 'start';
    const p = ph[u]; if (p) p.busy = true; const j = DO[k](u).catch(e => bad.push(`${k}: ${e.message}`)).finally(() => { p.busy = false; if (ph[u]) ph[u].busy = false; }); jobs.push(j);
    // (toward the end of a song now and then: where the podium is decided)
    const end = g && g.phase === 'play' && g.endAt - Date.now(); await P.sleep(end > 20_000 && r() < 0.35 ? end - 4000 : pick([100, 1500, 5000, 14_000]));
  }
  await Promise.all(jobs); for (const u of us) ph[u].gap = false; say('— left alone —'); await P.sleep(30_000);
  for (let i = 0; i < 500 && P.at(`${R}/meta/status`) === 'playing' && (P.at(`${R}/game/phase`)) !== 'final'; i++) await P.sleep(500);
  await P.sleep(6000); live = false; await watch;
  const L = {}; for (const u of us) if (!ph[u].dead) L[u] = (await act(u, 'look')).v || {};
  const meta = P.at(`${R}/meta`), seats = Object.keys(P.at(`${R}/players`) || {}).sort(), inn = us.filter(u => L[u] && L[u].code === code);
  if (us.some(u => L[u] && L[u].code && L[u].code !== code)) bad.push('a phone in another room');
  if (!meta) { if (inn.length) bad.push(`the room is gone, still inside: ${inn}`); } else {
    if (inn.join() !== seats.join()) bad.push(`seats [${seats}] ≠ the phones inside [${inn}]`);
    const hosts = us.filter(u => L[u] && L[u].host); if (inn.length && (hosts.length !== 1 || hosts[0] !== meta.hostId)) bad.push(`the host: ${meta.hostId}, think so: [${hosts}]`);
    const g = P.at(`${R}/game`); if (meta.status === 'playing' && (!g || g.phase !== 'final')) bad.push(`a match that never ended: ${g && g.phase}`);
    for (const u of inn) { if (L[u].status !== meta.status || (g ? g.matchId : undefined) !== (L[u].mid ?? undefined) || (g ? g.phase : undefined) !== (L[u].phase ?? undefined)) bad.push(`${u} sees ${L[u].status}/${L[u].mid}/${L[u].phase}, the room ${meta.status}/${g && g.matchId}/${g && g.phase}`); if (L[u].seats.join() !== seats.join()) bad.push(`${u} sees seats ${L[u].seats}`); }
  }
  const why = P.refused.reduce((o, l) => { const k = l.replace(/^\w+: /, '').replace(/\d+/g, '#').replace(/\/[A-Z]{4}\/|\b(ann|bob|cat|dan|eve|fay|gus|hal)\b/g, '·'); o[k] = (o[k] || 0) + 1; return o; }, {});
  await P.stop(); return { seed, n, bad: [...new Set(bad)], book, podiums: Object.keys(seen).length, why };
}
let k = 0, fails = 0, podiums = 0; const lanes = Array.from({ length: Number(arg('par', 3)) }, async () => { while (k < seeds.length) { const s = seeds[k++]; let q; try { q = await script(s); } catch (e) { q = { seed: s, bad: [`RIG: ${e.stack}`], book: [] }; } podiums += q.podiums || 0; console.log(q.bad.length ? 'FAIL' : 'ok  ', `seed ${s} · ${q.n} phones · ${q.podiums} podiums`, q.bad.length ? `\n     ${q.bad.join('\n     ')}` : '', V || q.bad.length ? JSON.stringify(q.why || {}) : ''); if (q.bad.length) { fails++; if (!V) console.log(q.book.slice(-60).map(l => '       ' + l).join('\n')); } } });
await Promise.all(lanes); console.log(`room-scripts: ${seeds.length - fails}/${seeds.length} seeds whole, ${podiums} podiums`); process.exit(fails || !podiums ? 1 : 0);
