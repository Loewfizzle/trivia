// THE TRIM + GIFT PASS — THE GIFT CHECK, end to end (docs/vault.md "THE GIFT CHECK"; the pass log docs/harbor/passes/trim-gifts.md) — on the
// LOCAL EMULATORS only (NEVER THE LIVE SITE): makes an owner + three players through /api (one named ":]" — THE NAME CASE), starts its OWN
// serve.mjs (:5186, --emu, ADMIN_PIDS = the owner), restores each profile's key in its own browser context, then:
//   G1  /admin → GIFTS: give SAY CHEESE to ":]#<tag>" (typed, GIVE twice) → the row: TO :]#… · MEMBER Nº · GIVEN … · WAITING
//   G2  CAN'T BE MISSED: /api down at the open (giftCheck refused) → no reveal, still WAITING; a match's closeAll over the reveal (the match
//       start's own call — room-city.js) → NOT seen, still WAITING; the next open plays it again
//   G3  THE REVEAL: YOU GOT A GIFT + SAY CHEESE big + WEAR IT + LATER (+ the player's ":]" on the card) — shots at 390 / 402 / 430 / 1440;
//       WEAR IT → EQUIPPED ✓ + DONE → the record WORN; /admin: SEEN … · WORN · WORN NOW
//   G4  LATER → KEPT; /admin EQUIP FOR THEM → THE SHEET → WEAR IT FOR … → WORN NOW + EQUIPPED FOR THEM ✓ (once); her next load wears it
//   G5  EQUIP FOR THEM before the open → the reveal opens on EQUIPPED ✓ + DONE
//   G6  SHOW AGAIN (THE SHEET) → WAITING — shown again → the next open plays it; a non-owner's call refused (403)
//   node tests/integration/e2e-gifts.mjs "<chromium>" [outDir]       (the emulators up)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import puppeteer from './kit/puppeteer.mjs';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { profileAction } from '../../api/profile.js';
import { adminAction } from '../../api/admin.js';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { guardUrl } from './kit/live-guard.mjs';

const OUT = (process.argv[3] || './shots-gifts').replace(/\/?$/, '/'), PORT = 5186, BASE = `http://localhost:${PORT}`;
guardUrl(BASE);
mkdirSync(OUT, { recursive: true });
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const checks = [];
const ok = (c, what) => { checks.push({ ok: !!c, what }); log(c ? 'OK  ' : 'FAIL', what); return !!c; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CH = 'card-gift-cheese', P1 = 'card-gift-playerone', HF = 'card-gift-halloffame';

const run = Date.now().toString(36);
const mk = name => profileAction(`e2g-${name.replace(/\W/g, 'x')}-${run}`, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', Date.now());
const owner = await mk('Ben'), kid = await mk(':]'), maya = await mk('MAYA'), pat = await mk('PAT');
const tagOf = p => `${p.profile.n}#${p.profile.t}`;
ok(kid.profile.n === ':]', `a name made only of symbols kept as typed (${tagOf(kid)})`);
for (const c of [CH, P1, HF]) await ref(`gifts/${c}`).remove();   // (this script's three cards free on the emulators)
process.env.ADMIN_PIDS = owner.pid;

const srv = spawn(process.execPath, ['scripts/serve.mjs', String(PORT), '--emu'], { cwd: new URL('../../', import.meta.url), env: { ...process.env, ADMIN_PIDS: owner.pid }, stdio: ['ignore', 'pipe', 'pipe'] });
await new Promise(res => { srv.stdout.on('data', d => { if (/serving/.test(String(d))) res(); }); setTimeout(res, 6000); });
const browser = await puppeteer.launch({ executablePath: process.argv[2], headless: true, args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
async function as(p, slot) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport(PHONE);
  page.on('pageerror', e => { errors.push(`${slot}: ${e.message}`); log(slot, 'PAGEERROR', e.message); });
  await page.goto(`${BASE}/?emu&slot=${slot}`);
  await page.waitForFunction(() => !!window.__arcade, { timeout: 45000 });
  const pid = await page.evaluate(async k => { const m = await import('/js/profile/me.js'); const r = await m.restoreKey(k); return r && r.pid; }, p.key);
  ok(pid === p.pid, `${slot}: restored as its profile`);
  return { page, ctx, slot };
}
const reveal = (P, ms = 40000) => P.page.waitForSelector('.vl-full .vl-gift-head', { timeout: ms }).then(() => true, () => false);
const revealInfo = P => P.page.evaluate(() => {
  const f = document.querySelector('.vl-full'); if (!f) return null;
  const q = s => (f.querySelector(s) || {}).textContent || '';
  return { hl: q('.vl-gift-hl'), name: q('.vl-gift-name'), wear: q('.vl-gift-equip'), on: !!f.querySelector('.vl-gift-equip.is-on'), later: q('.vl-full-x'), text: f.innerText };
});
const openHome = async P => { await P.page.goto(`${BASE}/?emu&slot=${P.slot}`); await P.page.waitForFunction(() => !!window.__arcade, { timeout: 45000 }); };
const rowOf = (A, id) => A.page.evaluate(i => { const r = document.querySelector(`#ad-gift-list .ad-gift-row[data-id="${i}"]`); return r ? { text: r.innerText.replace(/\s+/g, ' '), st: r.dataset.st, now: r.dataset.now, eq: (r.querySelector('.ad-gift-eq') || {}).disabled, again: (r.querySelector('.ad-gift-again') || {}).disabled } : null; }, id);
const openAdmin = async A => {
  await A.page.evaluate(() => { try { localStorage.setItem('ad:open:ad-gifts', '1'); } catch { /* fine */ } });
  await A.page.goto(`${BASE}/admin?emu&slot=${A.slot}`);
  await A.page.waitForFunction(() => !!document.querySelector('#ad-gift-list .ad-gift-row'), { timeout: 45000 });
};
const shootRow = async (A, id, name) => {
  for (const [w, h, tag] of [[390, 844, '390'], [402, 874, '402'], [430, 932, '430'], [1440, 900, 'desk']]) {
    const ph = tag !== 'desk';
    await A.page.setViewport({ ...PHONE, width: w, height: h, deviceScaleFactor: ph ? 2 : 1 });   // (isMobile / hasTouch never flip: puppeteer would reload the page)
    await A.page.waitForFunction(i => !!document.querySelector(`#ad-gift-list .ad-gift-row[data-id="${i}"]`), { timeout: 30000 }, id);
    await A.page.evaluate(i => document.querySelector(`#ad-gift-list .ad-gift-row[data-id="${i}"]`).scrollIntoView({ block: 'center' }), id);
    await sleep(300);
    await A.page.screenshot({ path: `${OUT}${name}-${tag}.png` });
  }
  await A.page.setViewport(PHONE);
};
const tapIn = (page, sel, text) => page.evaluate((s, t) => { const b = [...document.querySelectorAll(s)].find(x => !t || x.textContent.includes(t)); if (!b) return false; b.click(); return true; }, sel, text);

try {
  // ---------------------------------------------------------------- G1 — GIVE to ":]#tag" from /admin
  const A = await as(owner, 'adm');
  await openAdmin(A);
  await A.page.evaluate(i => { const r = document.querySelector(`#ad-gift-list .ad-gift-row[data-id="${i}"] input`); r.click(); }, CH);
  await A.page.type('#ad-gift-tag', tagOf(kid));
  await tapIn(A.page, '.ad-gift-go'); await sleep(400); await tapIn(A.page, '.ad-gift-go');
  await A.page.waitForFunction(i => !!document.querySelector(`#ad-gift-list .ad-gift-row.is-given[data-id="${i}"]`), { timeout: 15000 }, CH).catch(() => {});
  let row = await rowOf(A, CH);
  ok(row && row.st === 'waiting' && row.text.includes(`TO ${tagOf(kid)}`) && /MEMBER Nº \d{4}/.test(row.text) && /GIVEN /.test(row.text) && row.text.includes('WAITING — not seen yet'), `G1 /admin: SAY CHEESE → ${row && row.text}`);
  ok(row && !row.text.includes(kid.pid), 'G1 no pid on screen');
  await shootRow(A, CH, 'admin-gift-waiting');

  // ---------------------------------------------------------------- G2 — CAN'T BE MISSED
  const K = await as(kid, 'kid');
  await K.page.setRequestInterception(true);
  let downs = 0;
  const down = req => { if (req.method() === 'POST' && /\/api\/profile$/.test(req.url()) && /giftCheck/.test(req.postData() || '')) { downs++; return req.respond({ status: 503, contentType: 'application/json', body: '{"error":"down"}' }); } return req.continue(); };
  K.page.on('request', down);
  await openHome(K);
  ok(!(await reveal(K, 14000)) && downs >= 1, `G2 /api down at the open: giftCheck refused (${downs}×) → no reveal`);
  K.page.off('request', down); await K.page.setRequestInterception(false);
  ok((await val(`gifts/${CH}`)).seenAt == null, 'G2 … still WAITING');
  await openHome(K);
  ok(await reveal(K), 'G2 the next open plays it');
  await sleep(1600);
  await K.page.evaluate(async () => { const m = await import('/js/ui/layers.js'); m.closeAll(); });   // (a match starting: room-city.js's closeAll)
  await sleep(1500);
  ok(!(await K.page.$('.vl-full')), 'G2 the match start closed the reveal');
  const q2 = await val(`ppriv/${kid.pid}/gq`);
  ok((await val(`gifts/${CH}`)).seenAt == null && q2 && Object.values(q2).some(g => g.id === CH && !g.s), 'G2 … NOT seen: it still waits');

  // ---------------------------------------------------------------- G3 — THE REVEAL: WEAR IT
  await openHome(K);
  ok(await reveal(K), 'G3 the open after the match plays it again');
  await sleep(1800);
  let ri = await revealInfo(K);
  ok(ri && ri.hl === 'YOU GOT A GIFT' && ri.name === 'SAY CHEESE' && ri.wear === 'WEAR IT' && ri.later === 'LATER', `G3 the reveal: ${JSON.stringify(ri && { hl: ri.hl, name: ri.name, wear: ri.wear, later: ri.later })}`);
  ok(ri && ri.text.includes(':]'), 'G3 the ":]" name on the card');
  for (const [w, h, tag] of [[390, 844, '390'], [402, 874, '402'], [430, 932, '430'], [1440, 900, 'desk']]) {
    const ph = tag !== 'desk';
    await K.page.setViewport({ ...PHONE, width: w, height: h, deviceScaleFactor: ph ? 2 : 1 });
    await sleep(700);
    const fit = await K.page.evaluate(() => { const r = e => e && e.getBoundingClientRect(); const a = r(document.querySelector('.vl-gift-hl')), b = r(document.querySelector('.vl-gift-equip')), c = r(document.querySelector('.vl-full-x')); return { hl: a && a.top >= 0, wear: b && b.bottom <= innerHeight + 1 && b.height >= 44, later: c && c.height >= 44 }; });
    ok(fit.hl && fit.wear && fit.later, `G3 ${tag}: the headline, WEAR IT and LATER all on screen (${JSON.stringify(fit)})`);
    await K.page.screenshot({ path: `${OUT}reveal-${tag}.png` });
  }
  await K.page.setViewport(PHONE); await sleep(500);
  await tapIn(K.page, '.vl-gift-equip');
  await K.page.waitForFunction(() => /EQUIPPED/.test((document.querySelector('.vl-gift-equip') || {}).textContent || ''), { timeout: 15000 }).catch(() => {});
  ri = await revealInfo(K);
  ok(ri && ri.on && ri.wear === 'EQUIPPED ✓' && ri.later === 'DONE', `G3 WEAR IT → ${ri && ri.wear} + ${ri && ri.later}`);
  await K.page.screenshot({ path: `${OUT}reveal-equipped-390.png` });
  await tapIn(K.page, '.vl-full-x');
  await sleep(1500);
  let rec = await val(`gifts/${CH}`);
  ok(rec.choice === 'worn' && rec.seenAt > 0 && (await val(`profiles/${kid.pid}/cd`)) === CH, `G3 the record: ${rec.choice} at ${rec.seenAt}; worn`);
  await openAdmin(A);
  row = await rowOf(A, CH);
  ok(row && row.st === 'worn' && row.now === '1' && /SEEN .+ · WORN WORN NOW/.test(row.text) && row.eq === true, `G3 /admin: ${row && row.text}`);
  await shootRow(A, CH, 'admin-gift-worn');

  // ---------------------------------------------------------------- G4 — LATER → KEPT; EQUIP FOR THEM (THE SHEET)
  await adminAction(`e2g-Ben-${run}`, { action: 'giftGive', card: P1, tag: tagOf(maya) });
  const M = await as(maya, 'maya');
  await openHome(M);
  ok(await reveal(M), 'G4 MAYA\'s reveal');
  await sleep(1800);
  await tapIn(M.page, '.vl-full-x', 'LATER');
  await sleep(1500);
  ok((await val(`gifts/${P1}`)).choice === 'kept' && (await val(`profiles/${maya.pid}/cd`)) == null, 'G4 LATER → KEPT, nothing worn');
  await openAdmin(A);
  row = await rowOf(A, P1);
  ok(row && row.st === 'kept' && row.text.includes('· KEPT') && !row.text.includes('WORN NOW') && row.eq === false, `G4 /admin: ${row && row.text}`);
  await shootRow(A, P1, 'admin-gift-kept');
  await A.page.evaluate(i => document.querySelector(`#ad-gift-list .ad-gift-row[data-id="${i}"] .ad-gift-eq`).click(), P1);
  await A.page.waitForSelector('.sh .ad-gift-yes', { timeout: 10000 });
  await sleep(600);
  const sheet = await A.page.evaluate(() => document.querySelector('.sh').innerText.replace(/\s+/g, ' '));
  ok(/EQUIP FOR THEM\?/.test(sheet) && sheet.includes(`as ${tagOf(maya)}’s card`) && /YES, EQUIP IT/.test(sheet) && /CANCEL/.test(sheet), `G4 THE SHEET: ${sheet.slice(0, 160)}`);
  for (const [w, h, tag] of [[390, 844, '390'], [1440, 900, 'desk']]) { const ph = tag !== 'desk'; await A.page.setViewport({ ...PHONE, width: w, height: h, deviceScaleFactor: ph ? 2 : 1 }); await sleep(400); await A.page.screenshot({ path: `${OUT}admin-equip-sheet-${tag}.png` }); }
  await A.page.setViewport(PHONE); await sleep(400);
  await tapIn(A.page, '.sh .ad-gift-yes');
  await A.page.waitForFunction(i => (document.querySelector(`#ad-gift-list .ad-gift-row[data-id="${i}"]`) || {}).dataset?.now === '1', { timeout: 15000 }, P1).catch(() => {});
  row = await rowOf(A, P1);
  ok(row && row.now === '1' && row.text.includes('WORN NOW') && row.text.includes('EQUIPPED ✓') && row.eq === true && /YOU EQUIPPED IT FOR THEM/.test(row.text), `G4 EQUIP FOR THEM → ${row && row.text}`);
  ok(!(await A.page.$('.sh.is-in')), 'G4 the sheet closed');
  await shootRow(A, P1, 'admin-gift-equipped-for');
  await openHome(M);
  await M.page.waitForFunction(c => { const s = window.__arcade.state; return !!(s.me && s.me.profile && s.me.profile.cd === c); }, { timeout: 30000 }, P1).catch(() => {});
  ok(await M.page.evaluate(c => { const s = window.__arcade.state; return !!(s.me && s.me.profile && s.me.profile.cd === c); }, P1), 'G4 her next load wears PLAYER ONE');
  let refused = null;
  try { await adminAction(`e2g-Ben-${run}`, { action: 'giftEquipFor', card: P1 }); } catch (e) { refused = e.code; }
  ok(refused === 'done_once', `G4 once (${refused})`);

  // ---------------------------------------------------------------- G5 — EQUIP FOR THEM before the open
  await adminAction(`e2g-Ben-${run}`, { action: 'giftGive', card: HF, tag: tagOf(pat) });
  await adminAction(`e2g-Ben-${run}`, { action: 'giftEquipFor', card: HF });
  const T = await as(pat, 'pat');
  await openHome(T);
  ok(await reveal(T), 'G5 PAT\'s reveal');
  await sleep(1800);
  ri = await revealInfo(T);
  ok(ri && ri.on && ri.wear === 'EQUIPPED ✓' && ri.later === 'DONE', `G5 opens on ${ri && ri.wear} + ${ri && ri.later}`);
  await T.page.screenshot({ path: `${OUT}reveal-pre-equipped-390.png` });
  await tapIn(T.page, '.vl-full-x'); await sleep(1500);
  ok((await val(`gifts/${HF}`)).choice === 'worn', 'G5 the record: WORN');

  // ---------------------------------------------------------------- G6 — SHOW AGAIN + a non-owner refused
  await openAdmin(A);
  await A.page.evaluate(i => document.querySelector(`#ad-gift-list .ad-gift-row[data-id="${i}"] .ad-gift-again`).click(), CH);
  await A.page.waitForSelector('.sh .ad-gift-yes', { timeout: 10000 }); await sleep(600);
  await A.page.screenshot({ path: `${OUT}admin-again-sheet-390.png` });
  await tapIn(A.page, '.sh .ad-gift-yes');
  await A.page.waitForFunction(i => (document.querySelector(`#ad-gift-list .ad-gift-row[data-id="${i}"]`) || {}).dataset?.st === 'waiting', { timeout: 15000 }, CH).catch(() => {});
  row = await rowOf(A, CH);
  ok(row && row.st === 'waiting' && row.text.includes('WAITING — shown again, not seen yet WORN NOW') && row.now === '1' && row.again === true, `G6 SHOW AGAIN → ${row && row.text}`);
  await openHome(K);
  ok(await reveal(K), 'G6 the next open plays SAY CHEESE again');
  await sleep(1800);
  ri = await revealInfo(K);
  ok(ri && ri.name === 'SAY CHEESE' && ri.on, `G6 … on EQUIPPED ✓ (worn): ${ri && ri.wear}`);
  await tapIn(K.page, '.vl-full-x'); await sleep(1500);
  const no = await K.page.evaluate(async c => { const { api } = await import('/js/profile/api.js'); try { await api('admin', { action: 'giftEquipFor', card: c }); return 'answered'; } catch (e) { return `${e.status || ''} ${e.code || e.message}`; } }, P1);
  ok(/403|not_admin/.test(no), `G6 a non-owner's EQUIP FOR THEM refused (${no})`);
  ok(!errors.length, `no page errors (${errors.join(' | ')})`);
} catch (e) {
  ok(false, `threw: ${e.stack || e}`);
} finally {
  await browser.close().catch(() => {});
  srv.kill();
  for (const c of [CH, P1, HF]) await ref(`gifts/${c}`).remove().catch(() => {});
  await deleteApp(fb().app).catch(() => {});
}
const bad = checks.filter(c => !c.ok);
console.log(`\ne2e-gifts: ${checks.length - bad.length}/${checks.length} checks${bad.length ? ` — FAILED: ${bad.map(b => b.what).join(' · ')}` : ''}`);
process.exit(bad.length ? 1 : 0);
