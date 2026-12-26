// THE HOTFIX PASS — THE REFUSED CLEAN-UP (docs/data-model.md "THE WIPE"; /admin, Dec 25: "RULES REFUSED update rooms/* {ocnext, bl}"): every write the host sends between two
// games is one the rules take — with the repo's rules AND with the ones the owner has published (tests/fixtures/rules-live.json). Real pages, on the emulators, never the live site.
//   node tests/integration/wipe-refused.mjs "<chromium>" [--rules=repo,live] [--only=jaywalk,overclock,borderline]      E2E_BASE=http://localhost:5273
// jaywalk = a solo run + PLAY AGAIN twice · overclock = a match of two + a rematch · borderline (the repo's rules only) = a match, its rematch, then two other games.
// It loads rules into the running emulator and puts the repo's back at the end: nothing else may use that emulator meanwhile.
import { readFileSync } from 'node:fs';
import { createHarness } from './kit/harness.mjs';
import { planned } from './kit/planned.mjs';

const opt = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3).split(',');
const RULES = opt('rules', 'repo,live'), ONLY = opt('only', 'jaywalk,overclock,borderline');
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', H0 = { Authorization: 'Bearer owner' };
const get = p => fetch(`${DB}/${p}.json?${NS}`, { headers: H0 }).then(r => r.json());
const put = (p, v) => fetch(`${DB}/${p}.json?${NS}`, { method: 'PUT', headers: H0, body: JSON.stringify(v) }).then(r => { if (!r.ok) throw new Error(`seed ${p}: ${r.status}`); });
const file = { repo: '../../database.rules.json', live: '../fixtures/rules-live.json' };
const load = async k => { const r = await fetch(`${DB}/.settings/rules.json?${NS}`, { method: 'PUT', headers: H0, body: readFileSync(new URL(file[k], import.meta.url), 'utf8') }); if (!r.ok) throw new Error(`the ${k} rules: ${await r.text()}`); console.log(`— ${k === 'repo' ? 'the repo\'s rules' : 'the rules as published'}`); };
const PLAN = { jaywalk: 4, overclock: 4, borderline: 6 }; let made = 0, bad = 0;
planned('wipe-refused', RULES.reduce((n, r) => n + ONLY.filter(g => r === 'repo' || g !== 'borderline').reduce((a, g) => a + PLAN[g], 0), 0), () => made);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, what, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { const v = await f(); if (v) return v; await sleep(120); } throw new Error(`never: ${what}`); };

/** a refused write that clears: at the room itself, or at one of the nodes the wipe + the proofs' clean-up own */
const NODES = '(?:ocm|ocnext|jw|hr|ff|sw|ocs|bl)', CLEARS = t => new RegExp(`(?:update|set|remove) at /rooms/\\w+(?:/${NODES}(?:/[^ ]*)?)? failed`).test(t) || new RegExp(`^\\[rules\\](?! a late write).*(?:rooms/\\*(?:/${NODES}\\b| \\{)|\\b(?:ocnext|bl)\\b)`).test(t);
async function scene(name, n, run) {
  const refused = [], H = await createHarness({ name: `wipe-${name}`, slot: `w${name[0]}`, out: './shots-wipe', sizes: [[390, 844]],
    beforeLoad: p => { p.on('console', m => { const t = m.text(); if (/permission_denied|\[rules\]/i.test(t)) refused.push(t.slice(0, 220)); }); } });
  const ok = (c, what) => { made++; if (!c) bad++; H.ok(c, what); };
  try {
    const host = await H.joinAll(n), R = `rooms/${H.code}`, game = () => get(`${R}/game`);
    const on = (id, not) => until(async () => { const g = await game(); return g && g.id === id && g.matchId !== not && g.phase && g.phase !== 'final' && g; }, `${id} begins`);
    const end = () => host.evaluate(c => import('/js/firebase.js').then(f => f.update(f.dbRef(`rooms/${c}/game`), { phase: 'final', phaseEndsAt: null })), H.code);
    await run({ H, host, R, ok, on, end, refused, start: async (id, was = null) => { for (let i = 0; i < 12; i++) { await H.startGame(host, id, {}); const g = await game(); if (g && g.id === id && g.matchId !== was && g.phase !== 'final') return; await sleep(1000); } },   // (a start right behind another one is the SAME start for its first seconds: host.js#starting)
      left: m => put(`${R}/ocnext/${m}/new/${H.uids[0]}`, { u: 'old words', at: Date.now() }) });
    await sleep(1500);
    // (what is judged: every write that clears — at the room itself or at a node of the wipe. On a very slow machine the rules refuse other writes by design: an answer after its round closed, a phone that
    //  would take over from a host that stands still before its own seat is two minutes old, a chat line about it; they are printed, not judged)
    const wrong = refused.filter(CLEARS), other = refused.filter(t => !CLEARS(t)); if (other.length) console.log(`     (not a clean-up, refused by design: ${[...new Set(other.map(t => t.replace(/^\[[^\]]*\]\s+/, '').slice(0, 110)))].slice(0, 6).join(' | ')})`);
    ok(wrong.length === 0, `${name}: not one clean-up write refused${wrong.length ? ` — ${wrong.length}: ${[...new Set(wrong)].slice(0, 3).join(' | ')}` : ''}`);
    if (name !== 'borderline') return;
    await host.evaluate(c => import('/js/firebase.js').then(f => f.update(f.dbRef(`rooms/${c}`), { ocnext: null, bl: null })).catch(() => {}), H.code); await sleep(600);
    ok(refused.filter(CLEARS).length > 0, 'the count works: the old whole-node wipe IS refused');
  } finally { const errs = H.errors.filter(e => /pageerror/.test(e)); if (errs.length) { bad++; console.log('FAIL a page error:', errs.slice(0, 3).join(' | ')); } await H.browser.close().catch(() => {}); }   // (never H.finish: it ends the process)
}
const gone = (R, n) => until(async () => (await get(`${R}/${n}`)) === null, `${n} cleared`, 8000).then(() => true, () => false);
/** what an earlier OVERCLOCK match left is gone (the match being played may have written its own list already: view.js, at its start) */
const oldGone = (R, mine) => until(async () => Object.keys((await get(`${R}/ocnext`)) || {}).every(m => m === mine), 'the old ocnext cleared', 15000).then(() => true, () => false);
const SCENES = {
  jaywalk: () => scene('jaywalk', 1, async ({ host, R, ok, on, end, start, left }) => {
    await start('jaywalk'); let g = await on('jaywalk'); await sleep(2500);
    for (const k of [1, 2]) {
      await left(g.matchId); await end(); await until(async () => (await get(`${R}/game/phase`)) === 'final', 'the end'); await sleep(1200);
      const did = await host.evaluate(() => import('/js/games/kit/again.js').then(m => m.instantAgain())); const was = g.matchId; g = await on('jaywalk', was);
      if (k === 1) ok(did === true, 'PLAY AGAIN starts the next run at once'); else ok(did === true, '… and once more');
      if (k === 2) ok(await gone(R, 'ocnext'), 'what an OVERCLOCK match left in the room is gone (`ocnext`)'); else await gone(R, 'ocnext');
    }
  }),
  overclock: () => scene('overclock', 2, async ({ H, host, R, ok, on, end, start, left }) => {
    await start('overclock'); const a = await on('overclock'); await sleep(1500); await left(a.matchId); await left('old1'); await end(); await sleep(1500);
    await H.rematch(host); const b = await on('overclock', a.matchId); ok(b.matchId !== a.matchId, 'the rematch is its own match'); ok(await oldGone(R, b.matchId), '`ocnext`: nothing of the earlier matches is left');
    await sleep(1200); const g = await get(`${R}/game`); ok(g && g.matchId === b.matchId && g.phase !== 'final', 'the rematch plays on');
  }),
  borderline: () => scene('borderline', 2, async ({ H, host, R, ok, on, end, start, left }) => {
    const mark = m => put(`${R}/bl/${m}/0/${H.uids[0]}`, true), have = async () => Object.keys((await get(`${R}/bl`)) || {}).sort();
    await start('borderline'); const a = await on('borderline'); await mark('old1'); await mark('old2'); await mark(a.matchId); await left('old1'); await end(); await sleep(1500);
    await H.rematch(host); const b = await on('borderline', a.matchId); await mark(b.matchId);
    await until(async () => !(await have()).some(m => m.startsWith('old')), 'the old matches cleared', 8000).catch(() => {}); await sleep(1200); let now = await have();
    ok(!now.includes('old1') && !now.includes('old2'), `a rematch: the old matches are gone (${now.length} left)`); ok(now.includes(b.matchId), 'the match being played keeps its picks'); ok(await gone(R, 'ocnext'), '`ocnext` is gone too');
    await end(); await sleep(1500); await start('overclock'); const c = await on('overclock'); await sleep(1500); await end(); await sleep(1500); await start('overclock', c.matchId); await on('overclock', c.matchId);
    ok(await gone(R, 'bl'), 'then two other games: nothing of BORDERLINE is left (the last match stays one start longer: a late result still finds it)');
  }),
};
try { for (const r of RULES) { await load(r); for (const g of ONLY) if (r === 'repo' || g !== 'borderline') await SCENES[g](); } }
catch (e) { bad++; console.log('FAIL', e.message); }
finally { await load('repo'); }
console.log(bad ? `wipe-refused: FAILED ${bad} of ${made}` : `wipe-refused: all ${made} checks`); process.exit(bad ? 1 : 0);
