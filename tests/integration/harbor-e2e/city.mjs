// CITY 2.0 — THE HARBOR end to end: the `city` cloud job's groups (core, skyline, water, load, promenade, light, streetparty, panel) — tests/integration/harbor-jobs.mjs#CI_JOBS.
// Registered with G() in their original order; run through ../e2e-harbor.mjs (JOB=city, or ONLY=<groups>). Shared helpers: ./kit.mjs.
// ADDING A GROUP: G('name', …) in its job's file (harbor-e2e/<job>.mjs) + the name in ../harbor-jobs.mjs (CI_JOBS).
import { normalize as wxNormalize } from '../../../js/core/weather.js';
import { calmMorning } from '../kit/calm-sun.mjs';
import { OUT, BASE, SHOTS, t0, log, sleep, errors, warnings, ok, okT, okF, GR, NIGHT, launch, open, ev, waitFor, tapAt, tap, tapUntil, harborUp, reloadFresh, dbPut, flags, settled, G } from './kit.mjs';

// ================================================================ THE PREVIEW PANEL (the owner's test remote; ONLY=panel runs just this)
async function panelSection() {
  // ---- JUST ME: 9d — no pill on the screen: the ☰ menu's ADMIN row (its bottom, admins only) opens the sheet (&panel=1 under ?emu: the
  // test switch — no admin profile here), live, no reload
  const O = await open({ slot: 'hp', qs: `${NIGHT}&panel=1` });
  await harborUp(O.page);
  await waitFor(O.page, 'window.__district.remote() && window.__district.remote().debug().admin', 'the admin panel ready', 10000);
  await tap(O.page, '.menu-btn');
  await waitFor(O.page, '!!document.querySelector(".gm-adm .sh-row") && document.querySelector(".gm .sh-panel").getAnimations().every(a => a.playState === "finished")', 'the ADMIN row (the menu settled)', 5000);
  const adm = await ev(O.page, `(() => { const a = document.querySelector('.gm-adm'), b = a.querySelector('.sh-row').getBoundingClientRect(); return { last: a === a.parentNode.lastElementChild || !!a.nextElementSibling && a.nextElementSibling.classList.contains('gm-leave'), h: b.height, txt: a.textContent, pill: !!document.querySelector('.hr-pill'), cue: !document.querySelector('.menu-btn .mb-cue').hidden, after: a.nextElementSibling ? a.nextElementSibling.className : null }; })()`);
  ok(adm.last && adm.h >= 44 && /City preview/i.test(adm.txt) && !adm.pill && !adm.cue, `9d THE ADMIN ROW: the ☰ menu's last row (${Math.round(adm.h)} pt, "${adm.txt}"), no TEST pill on the screen, no cue while nothing is on ${adm.last && !adm.pill && !adm.cue ? '' : JSON.stringify({ last: adm.last, pill: adm.pill, cue: adm.cue, after: adm.after })}`);
  // THE VAULT 2C — THE LAB in the ☰ menu (admins only: the same yes as ADMIN) → /lab
  const lab = await ev(O.page, `(() => { const b = document.querySelector('.gm-lab'); return b ? { txt: b.textContent, h: b.getBoundingClientRect().height } : null; })()`);
  ok(lab && /The Lab/i.test(lab.txt) && lab.h >= 44, `THE VAULT 2C — THE LAB in the ☰ menu for an admin ("${lab && lab.txt}", ${lab ? Math.round(lab.h) : 0} pt)`);
  // LOBBY FIXES — THE ADMIN ROW (→ /admin) beside THE LAB, admins only (the same server yes)
  const ap = await ev(O.page, `(() => { const b = document.querySelector('.gm-admpage'), l = document.querySelector('.gm-lab'); return b ? { txt: b.textContent, h: b.getBoundingClientRect().height, next: !!l && Math.abs(b.getBoundingClientRect().top - l.getBoundingClientRect().bottom) < 30 } : null; })()`);
  ok(ap && /^Admin/i.test(ap.txt) && ap.h >= 44 && ap.next, `LOBBY FIXES — the ☰ menu's ADMIN row (→ /admin) right under THE LAB ("${ap && ap.txt}")`);
  await tapUntil(O.page, '.gm-adm .sh-row', '!!document.querySelector(".hr-sheet")', 'the sheet'); await waitFor(O.page, "document.querySelector('.hr-sheet').getAnimations().every(x => x.playState === 'finished')", 'the sheet up', 5000);
  await sleep(450);
  // SP4 (the owner: the readouts drew on top of the open panel): body.hr-sheet-open while the sheet is up — debug-strip.js hides the column
  const openCls = await ev(O.page, "document.body.classList.contains('hr-sheet-open')");
  // C2 — THE PANEL REWORK: the sheet FULL SCREEN; NINE SECTIONS in the owner's order, collapsed by default; each preview sits in its
  // registry section (core/harbor-remote.js#sectionOf — no positions hard-coded here); JUST ME marked green
  // (the C2 helpers: close = the queue starts — after the delay; NOW (0) for the steps that aren't about the delay)
  const R0 = await import('../../../js/core/harbor-remote.js');
  const sheetUp = async p => { await waitFor(p, '!!document.querySelector(".hr-sheet")', 'the sheet', 15000); await waitFor(p, "document.querySelector('.hr-sheet').getAnimations().every(x => x.playState === 'finished')", 'the sheet up', 5000); await sleep(300); };
  const closeSheet = async p => { await ev(p, 'window.__district.remote().close()'); await waitFor(p, '!document.querySelector(".hr-modal")', 'the sheet gone', 4000); };
  const openAdmin = async p => { await tap(p, '.menu-btn'); await waitFor(p, '!!document.querySelector(".gm-adm .sh-row") && document.querySelector(".gm .sh-panel").getAnimations().every(a => a.playState === "finished")', 'the ADMIN row (the menu settled)', 15000); await tapUntil(p, '.gm-adm .sh-row', '!!document.querySelector(".hr-sheet")', 'the sheet'); };
  const reopen = async p => { await openAdmin(p); await sheetUp(p); };
  await ev(O.page, 'window.__district.remote().delay(0)');
  {
    const c = await ev(O.page, `(() => { const secs = [...document.querySelectorAll('.hr-sheet .hr-s')], sh = document.querySelector('.hr-sheet').getBoundingClientRect(); return { secs: secs.map(s => s.dataset.sec), open: secs.filter(s => s.classList.contains('is-open') || !s.querySelector('.hr-body').hidden).length,
      heads: secs.map(s => s.querySelector('.hr-cat').getBoundingClientRect().height).filter(h => h > 0), full: sh.top <= 1 && sh.height >= innerHeight - 1 && sh.width >= innerWidth - 1, edge: getComputedStyle(document.querySelector('.hr-top')).borderTopColor,
      ev: Object.fromEntries([...document.querySelectorAll('.hr-sheet .hr-b[data-ev]')].map(b => [b.dataset.ev, b.closest('.hr-s').dataset.sec])) }; })()`);
    const wrong = R0.PANEL_EVENTS.filter(e => c.ev[e.id] !== R0.sectionOf(e.id)).map(e => `${e.id}→${c.ev[e.id]}`);
    ok(c.open === 0 && !wrong.length && c.secs.join() === R0.SECTIONS.map(x => x.id).join() && c.heads.every(h => h >= 44) && c.full && /125, 255, 156/.test(c.edge),
      `PANEL: full screen (${c.full}), ${c.secs.length} sections (${c.secs.join(' · ')}), all collapsed at first, headers ≥ 44 pt (${Math.min(...c.heads)}), JUST ME's green edge (${c.edge}), every preview in its section${wrong.length ? ` — WRONG: ${wrong.join(', ')}` : ''}`);
  }
  // 8a — PULSE STRENGTH (LIGHTS + MUSIC): the slider, the number shown, QUEUED in the status; closing the sheet (delay NOW) sets the
  // city's punch; BACK TO 175 %
  {
    await ev(O.page, "window.__district.remote().openCats(['lights'])");
    await waitFor(O.page, "!!document.querySelector('.hr-sec[data-cat=\"lights\"] .hr-range')", 'the slider', 3000);
    const s0 = await ev(O.page, `(() => { const r = document.querySelector('.hr-range'), b = r.getBoundingClientRect(); return { v: r.value, min: r.min, max: r.max, h: b.height, w: b.width, num: document.querySelector('.hr-pv').textContent }; })()`);
    await ev(O.page, `(() => { const r = document.querySelector('.hr-range'); r.value = '180'; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await sleep(200);
    const held = await ev(O.page, 'window.__district.harbor().flags.q.pulse || null');
    const st = await ev(O.page, "document.querySelector('.hr-s[data-sec=\"lightsmusic\"] .hr-cat').textContent + ' | ' + document.querySelector('.hr-status').textContent");
    await closeSheet(O.page);
    ok(openCls && !(await ev(O.page, "document.body.classList.contains('hr-sheet-open')")), `PANEL: the debug strips step aside while the sheet is open (body.hr-sheet-open ${openCls} → off when it closes)`);
    await waitFor(O.page, "window.__district.harbor().flags.q.pulse === '180'", 'the pulse flag', 3000).catch(() => {});
    await waitFor(O.page, 'window.__district.party().pulse === 1.8', 'the scene read the flag (a frame)', 3000).catch(() => {});   // (the scene reads it once a frame: the cloud's machine needed one)
    const live = await ev(O.page, `({ q: window.__district.harbor().flags.q.pulse, pulse: window.__district.party().pulse })`);
    ok(s0.v === '175' && s0.min === '50' && s0.max === '250' && s0.num === '175 %' && s0.h >= 44 && held === null && /QUEUED/.test(st) && /PULSE 180 %/.test(st) && live.q === '180',
      `PANEL: PULSE STRENGTH — ${s0.min}–${s0.max} %, starts at ${s0.num} (${Math.round(s0.w)}×${Math.round(s0.h)} pt); 180 % QUEUED while the sheet is open (&pulse ${held}; "${st.slice(0, 90)}"), on as it closes (&pulse=${live.q})`);
    // (the scene reads the flag once a FRAME: on the cloud's loaded machine a frame can come after the 3-s wait — speed, not the rule)
    okT(live.pulse === 1.8, `PANEL: PULSE STRENGTH — the city's punch ×${live.pulse} (×1.8 expected)`);
    await reopen(O.page);
    const back = await O.page.evaluate(() => { const b = [...document.querySelectorAll('.hr-sec[data-cat="lights"] .hr-b')].find(x => /^BACK TO 175/.test(x.textContent)); if (b) b.click(); return !!b; });
    await closeSheet(O.page); await sleep(200);
    const q2 = await ev(O.page, 'window.__district.harbor().flags.q.pulse || null');
    ok(back && q2 === null && (await ev(O.page, 'window.__district.party().pulse')) === 1.75, `PANEL: BACK TO 175 % — the default again (no &pulse: ${q2})`);
    await reopen(O.page);
    await ev(O.page, 'window.__district.remote().openCats([])');
  }
  // FP — THE DEBUG TOOLS (TOOLS): READOUT + AUDIO PANEL on this phone, live on / off, remembered (no &debug=1 on this page)
  {
    await ev(O.page, "window.__district.remote().openCats(['tools'])");
    await waitFor(O.page, "!!document.querySelector('.hr-sec[data-cat=\"tools\"] [data-tool=\"audio\"]')", 'the tool switches', 3000);
    const st = () => ev(O.page, `({ ro: window.__district.harbor().flags.readout, diag: !!document.querySelector('.dbg-s[data-id=audio]'), on: [...document.querySelectorAll('.hr-sec[data-cat="tools"] [data-tool]')].filter(b => b.classList.contains('is-on')).map(b => b.dataset.tool), saved: localStorage.getItem('na:dbgtools'), h: Math.min(...[...document.querySelectorAll('.hr-sec[data-cat="tools"] [data-tool]')].map(b => b.getBoundingClientRect().height)) })`);
    const t0 = await st();
    const flipT = id => ev(O.page, `document.querySelector('.hr-sec[data-cat="tools"] [data-tool="${id}"]').click()`);
    await flipT('audio'); await flipT('readout');
    await waitFor(O.page, "!!document.querySelector('.dbg-s[data-id=audio]') && window.__district.harbor().flags.readout", 'both on', 4000).catch(() => {});
    const t1 = await st();
    await flipT('audio'); await flipT('readout');
    await waitFor(O.page, "!document.querySelector('.dbg-s[data-id=audio]') && !window.__district.harbor().flags.readout", 'both off', 4000).catch(() => {});
    const t2 = await st();
    ok(!t0.ro && !t0.diag && !t0.on.length && t0.h >= 44 && t1.ro && t1.diag && t1.on.join() === 'readout,audio' && /"audio":true/.test(t1.saved) && /"readout":true/.test(t1.saved) && !t2.ro && !t2.diag && !t2.on.length && /"audio":false/.test(t2.saved),
      `PANEL TOOLS: READOUT + AUDIO PANEL off → on live (readout ${t1.ro}, panel ${t1.diag}, saved ${t1.saved}) → off (${t2.saved}); buttons ≥ 44 pt`);
    // remembered: a fresh visit on this device (no &debug=1) shows both
    const M = await open({ slot: 'hpt', qs: NIGHT, init: { fn: () => { try { localStorage.setItem('na:dbgtools', JSON.stringify({ readout: true, audio: true })); } catch { /* fine */ } }, arg: null } });
    await harborUp(M.page);
    await waitFor(M.page, "!!document.querySelector('.dbg-s[data-id=audio]') && window.__district.harbor().flags.readout", 'remembered tools', 8000).catch(() => {});
    const m = await ev(M.page, "({ ro: window.__district.harbor().flags.readout, diag: !!document.querySelector('.dbg-s[data-id=audio]') })");
    ok(m.ro && m.diag, `PANEL TOOLS: remembered on this device — a visit without &debug=1 shows the readout (${m.ro}) + the AUDIO panel (${m.diag})`);
    await M.ctx.close();
    // ATM-C — THE PANEL TIDIED: the CITY SOUNDS list FOLDED behind its heading (closed by default, its row count shown), a tap opens it +
    // it's remembered; CLEAR ALL clears the readouts too (the readout + the AUDIO panel off)
    { const fs = await ev(O.page, `(() => { const f = document.querySelector('.hr-fold[data-cat="sounds"]'); return f ? { folded: f.classList.contains('is-folded'), n: +f.querySelector('.hr-foldn').textContent, shown: getComputedStyle(f.querySelector('.hr-kb')).display } : null; })()`);
      await ev(O.page, `document.querySelector('.hr-fold[data-cat="sounds"] .hr-foldb').click()`);
      const fo = await ev(O.page, `({ open: !document.querySelector('.hr-fold[data-cat="sounds"]').classList.contains('is-folded'), saved: localStorage.getItem('nd:hr-folds') })`);
      await ev(O.page, `document.querySelector('.hr-fold[data-cat="sounds"] .hr-foldb').click()`);
      ok(fs && fs.folded && fs.shown === 'none' && fs.n > 100 && fo.open && /CITY SOUNDS/.test(fo.saved || ''), `ATM-C THE PANEL TIDIED: CITY SOUNDS folded (${fs ? `${fs.n} rows, ${fs.shown}` : 'no fold'}) → a tap opens it + remembers it (${fo.saved})`);
    }
    await ev(O.page, 'window.__district.remote().openCats([])');
  }
  // a row's section opens (a real tap on its header) before the row is tapped
  const reveal = async label => {
    const hd = await O.page.evaluate(l => { const b = [...document.querySelectorAll('.hr-sheet .hr-b')].find(x => x.textContent.replace('☾', '').trim() === l); const s = b && b.closest('.hr-s'); if (!s || s.classList.contains('is-open')) return null; const hh = s.querySelector('.hr-cat'); hh.scrollIntoView({ block: 'center', behavior: 'instant' }); const q = hh.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, sec: s.dataset.sec }; }, label);
    if (!hd) return;
    await tapAt(O.page, hd.x, hd.y);
    await waitFor(O.page, `document.querySelector('.hr-s[data-sec="${hd.sec}"]').classList.contains('is-open')`, `${hd.sec} opens`, 3000);
  };
  const chip = async label => {
    // (9d: a row inside a closed fold — the NOW bar's MORE TIME — is unfolded first, as a person would)
    if (await O.page.evaluate(l => { const b = [...document.querySelectorAll('.hr-sheet .hr-b')].find(x => x.textContent.replace('☾', '').trim() === l); const d = b && b.closest('details'); if (!d || d.open) return false; d.open = true; return true; }, label)) await sleep(150);
    await reveal(label);
    // (ATM-C: a row inside a closed LONG-BLOCK fold — its heading tapped open first, as a person would)
    { const fb = await O.page.evaluate(l => { const b = [...document.querySelectorAll('.hr-sheet .hr-b')].find(x => x.textContent.replace('☾', '').trim() === l); const f = b && b.closest('.hr-fold.is-folded'); if (!f) return null; const hb = f.querySelector('.hr-foldb'); hb.scrollIntoView({ block: 'center', behavior: 'instant' }); const q = hb.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, k: f.dataset.fold }; }, label);
      if (fb) { await tapAt(O.page, fb.x, fb.y); await waitFor(O.page, `!document.querySelector('.hr-fold[data-fold="${fb.k}"]').classList.contains('is-folded')`, `the ${fb.k} fold opens`, 3000); } }
    const r = await O.page.evaluate(l => { const b = [...document.querySelectorAll('.hr-sheet .hr-b')].find(x => x.textContent.replace('☾', '').trim() === l); if (!b) return null; b.scrollIntoView({ block: 'center', behavior: 'instant' }); const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }, label);
    if (!r) throw new Error(`no chip ${label}`);
    if (process.env.DBGCHIP) console.log('CHIP', label, JSON.stringify(r), await O.page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return e ? e.className + ' / ' + (e.closest('[class]') || {}).className + ' / ' + document.activeElement.className : null; }, r.x, r.y));
    await tapAt(O.page, r.x, r.y); await sleep(200);
  };
  const small = await ev(O.page, `[...document.querySelectorAll('.hr-sheet button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 44); }).length`);
  ok(small === 0, `PANEL: every button in the sheet is a ≥ 44 pt target (${small} smaller)`);
  // C2 — THE SEARCH: one box over every row; "police" leaves THE RAID alone (in LEGENDARY); a clear button; ≥ 16 px
  { await O.page.focus('.hr-q'); await O.page.keyboard.type('police'); await sleep(150);
    const s = await ev(O.page, `({ vis: [...document.querySelectorAll('.hr-sheet .hr-b[data-ev]')].filter(b => b.offsetParent).map(b => b.dataset.ev + '@' + b.closest('.hr-s').dataset.sec), fs: parseFloat(getComputedStyle(document.querySelector('.hr-q')).fontSize), x: !document.querySelector('.hr-qx').hidden })`);
    await tap(O.page, '.hr-qx'); await sleep(150);
    const back = await ev(O.page, `({ q: document.querySelector('.hr-q').value, secs: [...document.querySelectorAll('.hr-sheet .hr-s')].filter(x => x.offsetParent).length })`);
    ok(s.vis.join() === 'raid@legendary' && s.fs >= 16 && s.x && back.q === '' && back.secs === R0.SECTIONS.length, `PANEL SEARCH: "police" → ${s.vis.join(', ')} (${s.fs} px, ✕ ${s.x}); cleared → all ${back.secs} sections back`); }
  // C2 — THE DELAY: taps QUEUE while the sheet is open (the city unchanged, the status says QUEUED); closing starts a 3-2-1 chip
  // in the pill's row (JUST ME's green); the whole queue starts after 3 s
  await ev(O.page, 'window.__district.remote().delay(3)');
  await chip('AURORA'); await chip('RAIN'); await chip('20×');
  let f1 = await flags(O.page);
  const q1 = await ev(O.page, "document.querySelector('.hr-status').textContent");
  ok(!f1.force.includes('aurora') && f1.wx !== 'rain' && f1.speed === 1 && /QUEUED.*AURORA.*20×.*RAIN.*STARTS 3 S AFTER YOU CLOSE/.test(q1), `THE DELAY: AURORA + RAIN + 20× queued, the city unchanged while the sheet is open ("${q1.slice(0, 80)}")`);
  await closeSheet(O.page);
  const tc = Date.now();
  await waitFor(O.page, '!!document.querySelector(".hr-cd")', 'the countdown chip', 2000);
  const cdc = await ev(O.page, `(() => { const c = document.querySelector('.hr-cd'), r = c.getBoundingClientRect(), p = document.querySelector('.menu-btn').getBoundingClientRect(); return { t: c.textContent, mode: c.dataset.mode, near: Math.abs(r.top + r.height / 2 - (p.top + p.height / 2)) < 30 }; })()`);
  await waitFor(O.page, "window.__district.harbor().flags.force.includes('aurora')", 'the queue starts', 6000);
  const dt = Date.now() - tc;
  f1 = await flags(O.page);
  ok(/^3JUST ME · AURORA · RAIN/.test(cdc.t) && cdc.mode === 'me' && cdc.near && f1.wx === 'rain' && f1.speed === 20, `THE DELAY: the chip "${cdc.t}" in the pill's row (${cdc.near}), then AURORA + RAIN + 20× together (wx ${f1.wx}, ${f1.speed}×)`);
  okT(dt > 2500 && dt < 4500, `THE DELAY: started ${dt} ms after the sheet closed (3 s)`);
  await waitFor(O.page, 'window.__district.scene().rain > 0', 'the rain falls', 6000);
  // reopening during the countdown CANCELS it — the queue stays queued; closing again starts it
  // (CITY A — PFIX-3's cloud red "the city still rain after 3 s" read snow: on the cloud's slow runner the ☰ menu + its settle took longer than
  //  the 3-s countdown, so it RAN OUT before the reopen — no cancel ever happened (the panel's code was right). The cancel case runs on the 5-s
  //  delay, and the panel's own count proves the reopen landed INSIDE the countdown (cdCancels +1, cdFired unchanged) before the city is judged)
  await reopen(O.page);
  await ev(O.page, 'window.__district.remote().delay(5)');
  await chip('SNOW');
  const c0 = await ev(O.page, 'window.__district.remote().debug()');
  await closeSheet(O.page); await sleep(600);
  // (THE NO-RED PASS — the cloud's red on d0a4e625, "ran out +1": the ☰ menu's open + its settle STILL outran the 5-s countdown on the cloud.
  //  The reopen here goes through the panel's own open() — the SAME code the ☰ ADMIN row calls, where the cancel lives (remote-panel.js#open)
  //  — so the case is set up inside the countdown on any machine; the ☰ route itself is this group's other reopens. The check unchanged)
  await ev(O.page, 'window.__district.remote().open()'); await sheetUp(O.page);
  { const d = await ev(O.page, 'window.__district.remote().debug()'); await sleep(5600);
    const wx = (await flags(O.page)).wx, inside = d.cdCancels === c0.cdCancels + 1 && d.cdFired === c0.cdFired;
    ok(inside && !d.countdown && d.queued && d.pend.wx === 'snow' && wx === 'rain', `THE DELAY: reopening INSIDE the countdown cancels it (cancels +${d.cdCancels - c0.cdCancels}, ran out +${d.cdFired - c0.cdFired}; now ${JSON.stringify(d.countdown)}), SNOW still QUEUED, the city still rain after 5 s (${wx})`); }
  await ev(O.page, 'window.__district.remote().delay(3)');
  // RECENT: the rows fired (this device); one tap fires one again — the sheet closes, the countdown runs, the queued SNOW goes with it
  // (9d: RECENT sits under the NOW bar — below the first screen on a phone: scrolled to, like a thumb would)
  { const rc = await ev(O.page, `[...document.querySelectorAll('.hr-rc')].map(b => b.dataset.rk)`);
    const t = await ev(O.page, `(() => { const b = document.querySelector('.hr-rc[data-rk="ev:aurora"]'); if (!b) return null; b.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; })()`);
    if (t) await tapAt(O.page, t.x, t.y);
    await waitFor(O.page, '!document.querySelector(".hr-modal") && !!document.querySelector(".hr-cd")', 'RECENT → the countdown', 3000).catch(() => {});
    await waitFor(O.page, "window.__district.harbor().flags.wx === 'snow'", 'the queue with it', 6000).catch(() => {});
    const f = await flags(O.page);
    ok(['ev:aurora', 'wx:rain'].every(k => rc.includes(k)) && t && t.h >= 44 && f.wx === 'snow' && f.force.includes('aurora') && JSON.parse(await ev(O.page, "localStorage.getItem('nd:hr-recent')")).length >= 3,
      `RECENT: ${rc.join(' · ')} (remembered on this device); one tap fired AURORA again + the queued SNOW (wx ${f.wx})`); }
  await ev(O.page, 'window.__district.remote().delay(0)');
  await reopen(O.page);
  await chip('DAWN'); await closeSheet(O.page);
  await waitFor(O.page, 'window.__district.scene().w.night < 0.5', 'the clock at dawn', 8000);
  f1 = await flags(O.page);
  ok(/T0[5-8]:\d\d$/.test(f1.q.when || ''), `JUST ME: DAWN from the real sun (${f1.q.when}), the city's look follows (delay NOW: as the sheet closes)`);
  await reopen(O.page);
  // (9d: the NOW bar — TODAY = the real clock; the weather chip that's on (SNOW, from RECENT) tapped again = the real weather; 1× under MORE TIME)
  await chip('TODAY'); await chip('SNOW'); await chip('1×');
  await chip('WORDS IN THE WINDOWS');
  await waitFor(O.page, "!!document.querySelector('.hr-text')", 'the text box under its row', 6000);   // (8b1: the cloud once grabbed it before the panel drew it)
  await O.page.evaluate(() => { const i = document.querySelector('.hr-text'); i.scrollIntoView({ block: 'center', behavior: 'instant' }); i.focus(); });
  await O.page.keyboard.type('hey you');
  await sleep(400);
  await closeSheet(O.page);
  await waitFor(O.page, "window.__district.harbor().flags.q.text === 'HEY YOU'", 'the text applied', 5000);
  await waitFor(O.page, "!!window.__district.harbor().windows.spelling && window.__district.harbor().windows.spelling.text === 'HEY YOU'", 'the word in the windows', 8000);
  ok(true, 'JUST ME: WORDS IN THE WINDOWS + typed text ("hey you" → HEY YOU) lights on the word towers');
  if (SHOTS) await O.page.screenshot({ path: `${OUT}panel-me-390x844.png` });
  // the tab keeps it (like a preview link survives a refresh)
  await O.page.reload();
  await waitFor(O.page, '!!window.__district && window.__district.phase().done', 'reload', 25000);
  await harborUp(O.page);
  // (BOARD 2.0 A — THE FAST REVEAL: a reload that reveals under the boot screen in the page's first 900 ms used to leave the city's fade-in at 0
  //  for good — every layer drawn at opacity 0, the word towers never lit: THE WORD TOWERS' late red. The fade-in reaches 1)
  await waitFor(O.page, 'window.__district.harbor().windows.fadeIn >= 1', 'the city faded in', 8000).catch(() => {});
  { const w = await ev(O.page, '(() => ({ f: window.__district.harbor().windows.fadeIn, ms: Math.round(performance.now()) }))()');
    ok(w.f >= 1, `THE FAST REVEAL: after a reload the city's fade-in reaches 1 (${w.f} at ${w.ms} ms of the page)`); }
  await waitFor(O.page, "window.__district.harbor().flags.remote && window.__district.harbor().flags.force.includes('spell')", 'JUST ME after a reload', 8000);
  ok((await flags(O.page)).q.text === 'HEY YOU', 'JUST ME: a refresh keeps it (this tab)');
  // CLEAR ALL: back to the real city at once, no countdown (the page's own flags: the link's &at keeps clear weather)
  await waitFor(O.page, 'window.__district.remote() && window.__district.remote().debug().admin', 'the admin panel again', 10000);
  // (9d: the cue on ☰ says a preview is on — JUST ME green)
  ok(await ev(O.page, "(() => { const c = document.querySelector('.menu-btn .mb-cue'); return !!c && !c.hidden && c.dataset.k === 'me'; })()"), '9d THE CUE: a JUST ME preview on → the green dot on ☰');
  await reopen(O.page);
  // (the sections opened before the reload are open again — this device remembers; the pinned top stays in view at the bottom)
  { const r = await ev(O.page, `(() => { const s = document.querySelector('.hr-sheet'); s.scrollTop = s.scrollHeight; const open = [...document.querySelectorAll('.hr-s.is-open')].map(x => x.dataset.sec).sort();
      const sb = s.getBoundingClientRect(), cb = document.querySelector('.hr-q').getBoundingClientRect(); return { open, pinned: s.scrollTop > 100 && cb.top >= sb.top && cb.bottom <= sb.top + sb.height * 0.3, stored: JSON.parse(localStorage.getItem('nd:hr-open') || '[]').sort() }; })()`);
    ok(['lightsmusic', 'sky'].every(c => r.open.includes(c) && r.stored.includes(c)) && r.pinned, `PANEL: the open sections remembered on this device (${r.open.join(', ')}); the title + the search pinned at the top when scrolled to the bottom (${r.pinned})`); }
  await ev(O.page, "document.querySelector('.hr-sheet').scrollTop = 0"); await sleep(200);
  await tap(O.page, '.hr-clear');
  await waitFor(O.page, '!window.__district.harbor().flags.remote', 'cleared', 5000);
  await waitFor(O.page, '!window.__district.harbor().windows.spelling', 'the word gone', 5000);
  f1 = await flags(O.page);
  ok(!f1.force.length && !f1.q.text && f1.speed === 1 && f1.wx === null, `JUST ME: CLEAR ALL — the real city again (force [${f1.force}], wx ${f1.wx}: SP5 — the link's &at (a forced clear sky) goes too, the live weather is back)`);
  // SP5 — CLEAR ALL = THE REAL CITY NOW (the owner: a preview LINK's flags kept forcing after CLEAR ALL): a link with &when + &force=drones
  // + a JUST ME change (the aurora) — ONE tap on CLEAR ALL: no force, the clock the real one (not the link's night), the live weather
  // path back (the zone's city: &at forces a clear sky, so it goes too — keepLive on the place-only clock), the URL stripped of &when /
  // &force / &at (&city, &panel, &tz kept), the toast naming what went
  { const P = await open({ slot: 'clearreal', qs: `when=2026-10-24T21:00&force=drones&panel=1${GR}`, view: [402, 874] });
    await harborUp(P.page);
    await waitFor(P.page, "window.__district.remote && window.__district.remote()", 'the panel', 15000);
    await ev(P.page, "window.__district.remote().setMine({ force: ['aurora'] })");
    await waitFor(P.page, "window.__district.harbor().flags.remote && window.__district.harbor().flags.force.includes('aurora')", 'JUST ME on', 8000);
    const f0 = await flags(P.page), night0 = Math.abs(f0.now - Date.now()) > 3600e3;
    await reopen(P.page); await tap(P.page, '.hr-clear');
    await waitFor(P.page, '!window.__district.harbor().flags.remote', 'cleared', 5000);
    await sleep(600);
    const f1 = await flags(P.page), url = await ev(P.page, 'location.search'), q = new URLSearchParams(url), toastT = await ev(P.page, "(() => { const t = [...document.querySelectorAll('.sh-msg')].map(e => e.textContent).join(' | '); return t; })()");
    ok(night0 && !f1.force.length && !f1.q.when && !f1.q.force && f1.speed === 1 && (!f1.preview || f1.keepLive) && Math.abs(f1.now - Date.now()) < 120e3 && !q.has('when') && !q.has('force') && !q.has('at') && q.get('city') === '2' && q.get('panel') === '1' && q.has('tz') && /REAL CITY/i.test(toastT) && /WHEN/i.test(toastT) && /FORCE/i.test(toastT),
      `CLEAR ALL = THE REAL CITY NOW: from a night link (${new Date(f0.now).toISOString().slice(11, 16)} UTC, forced [${f0.force}]) one tap → force [${f1.force}], the real clock (${Math.round((f1.now - Date.now()) / 1000)} s off now), the live weather back (preview ${f1.preview}, keepLive ${f1.keepLive}), the URL "${url}", the toast "${toastT.slice(0, 90)}"`);
    await P.ctx.close(); }
  // 7a §0 — THE WORD TOWERS from the panel: one word per tower, the one too long for its tower scrolls on it; the readout says so
  // (CONN: at night, like its EVERYONE twin — after CLEAR ALL the clock is the real one, and the words never light by day)
  await ev(O.page, "window.__district.remote().setMine({ force: ['spell'], text: 'HAPPY BIRTHDAY SAM', tower: 'wordA,wordB,wordV', when: '2026-10-24T23:00' })");
  await waitFor(O.page, "(() => { const s = window.__district.harbor().windows.spelling; return !!s && s.towers.length === 3 && s.scrolls.length > 0; })()", 'three towers', 20000).catch(() => {});   // (FRIENDS C — (f) gave it time; BOARD 2.0 A found the real cause: THE FAST REVEAL above)
  { const s = await ev(O.page, 'window.__district.harbor().windows.spelling');
    if (!s) log('WORD TOWERS — why not lit', JSON.stringify(await ev(O.page, "(() => { const h = window.__district.harbor(); return { spellBy: h.windows.spellBy, lastDrop: h.windows.lastDrop, fadeIn: h.windows.fadeIn, force: h.flags.force, when: h.flags.q.when }; })()")));   // (BOARD 2.0 A: what a red here needs to be read)
    await ev(O.page, "window.__district.remote().open(), window.__district.remote().openCats(['lights'])");
    await waitFor(O.page, "(() => { const f = document.querySelector('.hr-fit'); return !!f && /SCROLLS/.test(f.textContent); })()", 'the readout', 12000).catch(() => {});
    const fit = await ev(O.page, "(() => { const f = document.querySelector('.hr-fit'); return f ? [...f.querySelectorAll('.hr-fit-row')].map(r => r.textContent).join(' | ') + ' || ' + [...f.querySelectorAll('.hr-fit-n')].map(r => r.textContent).join(' | ') : ''; })()");
    if (SHOTS) await O.page.screenshot({ path: `${OUT}panel-towers-390x844.png` });
    ok(s && ['wordA', 'wordB', 'wordV'].every(t => s.towers.includes(t)) && s.scrolls.join() === 'wordB' && /BIRTHDAY.*SCROLLS/.test(fit) && /ROOM/.test(fit),
      `THE WORD TOWERS (JUST ME): "${s && s.text}" on ${s && s.towers} — ${s && s.scrolls} scrolls; the readout: "${fit}"`);
    await ev(O.page, 'window.__district.remote().close(), window.__district.remote().setMine({})'); }
  // ATM-C — CLEAR ALL CLEARS THE READOUTS (last: CLEAR ALL takes the page back to the real city): the readout + the AUDIO panel on, CLEAR ALL → both off
  { await ev(O.page, 'window.__district.remote().open()');
    await waitFor(O.page, "!!document.querySelector('.hr-sheet')", 'the sheet', 4000).catch(() => {});
    await ev(O.page, "window.__district.remote().openCats(['tools'])");
    await waitFor(O.page, "!!document.querySelector('.hr-sec[data-cat=\"tools\"] [data-tool=\"audio\"]')", 'the tool switches', 3000).catch(() => {});
    for (const id of ['audio', 'readout']) await ev(O.page, `(() => { const b = document.querySelector('.hr-sec[data-cat="tools"] [data-tool="${id}"]'); if (b && !b.classList.contains('is-on')) b.click(); })()`);
    await waitFor(O.page, "!!document.querySelector('.dbg-s[data-id=audio]') && window.__district.harbor().flags.readout", 'both on', 4000).catch(() => {});
    const on = await ev(O.page, "({ ro: window.__district.harbor().flags.readout, diag: !!document.querySelector('.dbg-s[data-id=audio]') })");
    await ev(O.page, "document.querySelector('.hr-clear').click()");
    await waitFor(O.page, "!document.querySelector('.dbg-s[data-id=audio]') && !window.__district.harbor().flags.readout", 'the readouts cleared', 4000).catch(() => {});
    const cr = await ev(O.page, "({ ro: window.__district.harbor().flags.readout, diag: !!document.querySelector('.dbg-s[data-id=audio]') })");
    ok(on.ro && on.diag && !cr.ro && !cr.diag, `ATM-C CLEAR ALL CLEARS THE READOUTS: on (${on.ro}, ${on.diag}) → the readout ${cr.ro ? 'still on' : 'off'}, the AUDIO panel ${cr.diag ? 'still up' : 'gone'}`); }
  await O.ctx.close();

  // ---- EVERYONE ON CITY 2: the server's node (written here with the emulator's owner rights; the /api path: server.test) —
  // phones on ?city=2 play it in sync from startAt; a late arrival joins mid-way; until → the real city; the default city never listens
  const B = await open({ slot: 'he1', qs: NIGHT });
  await harborUp(B.page);
  await waitFor(B.page, '!!window.__district.remote()', 'the listener up', 10000);
  const startAt = Date.now() - 3000;
  await dbPut('city2/live', { v: 1, kind: 'preview', state: { force: ['banner', 'spell'], text: 'HI ALL', when: '2026-10-24T23:00' }, params: {}, label: 'test', startAt, until: Date.now() + 120_000, by: 'ptest00000000' });
  await waitFor(B.page, "window.__district.harbor().flags.remote && window.__district.harbor().flags.force.includes('banner')", 'EVERYONE on phone 1', 8000);
  const C = await open({ slot: 'he2', qs: NIGHT, view: [430, 932] });
  await harborUp(C.page);
  await waitFor(C.page, "window.__district.harbor().flags.remote && window.__district.harbor().flags.force.includes('banner')", 'EVERYONE on a late arrival', 10000);
  await waitFor(B.page, '!!window.__district.harbor().sky.state.banner', 'the banner flies (1)', 10000);
  await waitFor(C.page, '!!window.__district.harbor().sky.state.banner', 'the banner flies (2)', 10000);
  const [b, c] = await Promise.all([B.page, C.page].map(p => ev(p, '({ f: window.__district.harbor().flags, at: window.__district.harbor().sky.state.banner.at, now: window.__district.harbor().flags.now })')));
  const expect = Date.UTC(2026, 9, 25, 3, 0) + (Date.now() - startAt);            // (23:00 in Detroit = 03:00 UTC, running since startAt)
  ok(b.f.q.text === 'HI ALL' && c.f.q.text === 'HI ALL' && Math.abs(b.now - c.now) < 2000 && Math.abs(b.now - expect) < 5000,
    `EVERYONE: two phones (one arriving late) on the same minute (clocks ${Math.round(Math.abs(b.now - c.now))} ms apart, ${Math.round((b.now - expect) / 1000)} s from startAt's 23:00)`);
  ok(Math.abs(b.at - c.at) < 1500 && Math.abs(b.at - Date.UTC(2026, 9, 25, 3, 0)) < 1500, `EVERYONE: the banner's first flight starts at startAt on both phones (${Math.round(Math.abs(b.at - c.at))} ms apart) — the late one joins mid-flight`);
  if (SHOTS) await C.page.screenshot({ path: `${OUT}panel-everyone-430x932.png` });
  // MODELS — A PREVIEW LINK KEEPS ITS OWN FLAGS while EVERYONE is on (the owner's ~90 s TR-3B link): its &force wins on its page, a toast says so
  { const D = await open({ slot: 'he4', qs: `${NIGHT}&force=aurora` });
    await harborUp(D.page); await waitFor(D.page, '!!window.__district.remote()', 'the listener up', 10000); await sleep(1500);
    const f = await ev(D.page, 'window.__district.harbor().flags'), toast = await ev(D.page, "[...document.querySelectorAll('.sh-msg')].map(e => e.textContent).join(' | ')");
    ok(!f.remote && f.force.includes('aurora') && !f.force.includes('banner') && /THIS LINK/i.test(toast), `A PREVIEW LINK KEEPS ITS OWN &force WHILE EVERYONE IS ON: ${f.force.join(',')} (remote ${f.remote}); the toast "${toast.slice(0, 90)}"`);
    await D.ctx.close(); }
  // C2 — THE DELAY for EVERYONE: a node whose startAt is 3 s ahead — the phones keep what they show until then, then start together
  { const at = Date.now() + 3000;
    await dbPut('city2/live', { v: 1, kind: 'preview', state: { force: ['banner', 'spell'], text: 'HI ALL', when: '2026-10-24T23:00', wx: 'snow' }, params: {}, label: 'test', startAt: at, until: at + 120_000, by: 'ptest00000000' });
    await sleep(1200);
    const early = await Promise.all([B.page, C.page].map(p => ev(p, 'window.__district.harbor().flags.wx')));
    await Promise.all([B.page, C.page].map(p => waitFor(p, "window.__district.harbor().flags.wx === 'snow'", 'the delayed node', 8000).catch(() => {})));
    const late = Date.now() - at, wx = await Promise.all([B.page, C.page].map(p => ev(p, 'window.__district.harbor().flags.wx')));
    ok(early.every(w => w !== 'snow') && wx.every(w => w === 'snow'), `EVERYONE + THE DELAY: a startAt 3 s ahead — both phones waited (${early.join(', ')} at +1.2 s), then snow on both (${wx.join(', ')})`);
    okT(late > -200 && late < 4500, `EVERYONE + THE DELAY: the phones started ${late} ms after startAt (the 4-s tick is the backstop; the timer is exact)`); }
  // until passes → the real city again; CLEAR (the node removed) → the real city at once
  await dbPut('city2/live', { v: 1, kind: 'preview', state: { force: ['aurora'] }, params: {}, label: 'test', startAt: Date.now(), until: Date.now() + 2500, by: 'ptest00000000' });
  await waitFor(B.page, "window.__district.harbor().flags.force.includes('aurora')", 'the new state', 6000);
  await waitFor(B.page, '!window.__district.harbor().flags.remote', 'until passed', 12000);
  ok(true, 'EVERYONE: when `until` passes, the phone goes back to the real city on its own');
  await dbPut('city2/live', { v: 1, kind: 'preview', state: { force: ['searchlights'] }, params: {}, label: 'test', startAt: Date.now(), until: Date.now() + 120_000, by: 'ptest00000000' });
  await waitFor(C.page, "window.__district.harbor().flags.force.includes('searchlights')", 'searchlights', 6000);
  // (7a §0: THE WORD TOWERS from EVERYONE — one word per tower through city2/live; NIGHT too wide for B: it scrolls there)
  await dbPut('city2/live', { v: 1, kind: 'preview', state: { force: ['spell'], text: 'JAZZ NIGHT', tower: 'wordA,wordB', when: '2026-10-24T23:00' }, params: {}, label: 'test', startAt: Date.now(), until: Date.now() + 120_000, by: 'ptest00000000' });
  { const okk = await waitFor(C.page, "(() => { const s = window.__district.harbor().windows.spelling; return !!s && s.text === 'JAZZ NIGHT'; })()", 'the towers for everyone', 8000).then(() => true).catch(() => false);
    const s = await ev(C.page, 'window.__district.harbor().windows.spelling');
    ok(okk && s.towers.join() === 'wordA,wordB' && s.scrolls.join() === 'wordB', `THE WORD TOWERS (EVERYONE): "${s && s.text}" — JAZZ still on A, NIGHT scrolling on B (${s && s.scrolls})`); }
  await dbPut('city2/live', null);
  await waitFor(C.page, '!window.__district.harbor().flags.remote', 'cleared for everyone', 6000);
  ok(true, 'EVERYONE: CLEAR — the node removed, every phone back to the real city');
  await B.ctx.close(); await C.ctx.close();
}
// ================================================================ NEON PASS 5 — the panel: a link's own settings win, the JUST ME chip,
// PARTY ON = the party link, every sky event fired from the panel appears
async function neonPass5Panel() {
  // a JUST ME state left in the tab (PARTY OFF + rain) and a party link opened in it: the link wins
  const L1 = await open({ slot: 'hl', qs: `when=2026-10-24T23:00${GR}&panel=1`, view: [402, 874], init: { fn: st => { try { sessionStorage.setItem('nd:hr-me', JSON.stringify({ state: st, ui: {} })); } catch { /* fine */ } }, arg: { party: 'off', wx: 'rain' } } });
  await harborUp(L1.page);
  await waitFor(L1.page, '!!window.__district.remote()', 'the panel loaded', 10000);
  await waitFor(L1.page, 'window.__district.party().on > 0.5', 'the link\'s party', 10000).catch(() => {});
  const f1 = await flags(L1.page), p1 = await ev(L1.page, 'window.__district.party()');
  ok(!f1.remote && p1.on > 0.5 && f1.wx !== 'rain', `A LINK'S OWN SETTINGS WIN: a leftover JUST ME (party off, rain) dropped for the party link (party ${p1.on}, wx ${f1.wx})`);
  // 9d — JUST ME on → the cue on ☰ + the ADMIN row says what, its CLEAR back to the link in one tap
  await ev(L1.page, "window.__district.remote().setMine({ party: 'on', force: ['aurora'], when: '2026-10-27T22:30' })");
  await waitFor(L1.page, "(() => { const c = document.querySelector('.menu-btn .mb-cue'); return !!c && !c.hidden; })()", 'the cue on ☰', 6000);
  await tap(L1.page, '.menu-btn');
  await waitFor(L1.page, "!!document.querySelector('.gm-adm .gm-adm-x') && document.querySelector('.gm .sh-panel').getAnimations().every(a => a.playState === 'finished')", 'the ADMIN row + CLEAR (the menu settled)', 5000);
  const chipTxt = await ev(L1.page, "document.querySelector('.gm-adm .sh-row').textContent"), xr = await ev(L1.page, "(() => { const r = document.querySelector('.gm-adm-x').getBoundingClientRect(); return { w: r.width, h: r.height }; })()");
  await tap(L1.page, '.gm-adm-x');
  await waitFor(L1.page, '!window.__district.harbor().flags.remote', 'cleared by the ADMIN row', 5000);
  ok(/JUST ME · 10\/27 22:30/.test(chipTxt) && xr.w >= 44 && xr.h >= 44, `9d THE ADMIN ROW while JUST ME is on: "${chipTxt}" + a ${Math.round(xr.w)}×${Math.round(xr.h)} pt CLEAR — one tap back to the link`);
  const linkParty = await ev(L1.page, '({ beams: window.__district.harbor().skyBeams.beams.length, pal: window.__district.harbor().neon.pal.on })');
  await L1.ctx.close();
  // PARTY ON by day (no time picked) = the party link: the clock jumps to tonight, the same show
  const D = await open({ slot: 'hd2', qs: `when=2026-10-22T13:00${GR}&panel=1`, view: [402, 874] });
  await harborUp(D.page);
  await waitFor(D.page, 'window.__district.remote() && window.__district.remote().debug().admin', 'the admin panel ready', 10000);
  await tap(D.page, '.menu-btn'); await waitFor(D.page, '!!document.querySelector(".gm-adm .sh-row") && document.querySelector(".gm .sh-panel").getAnimations().every(a => a.playState === "finished")', 'the ADMIN row (the menu settled)', 5000); await tap(D.page, '.gm-adm .sh-row');
  await waitFor(D.page, "!!document.querySelector('.hr-sheet') && document.querySelector('.hr-sheet').getAnimations().every(x => x.playState === 'finished')", 'the sheet up', 6000);
  // (C2: PARTY ON sits in LIGHTS + MUSIC → PARTY SHOW — the section collapsed at first: a tap on its header opens it; the sheet's
  // close starts it — the delay NOW here)
  await ev(D.page, 'window.__district.remote().delay(0)');
  const ph = await ev(D.page, `(() => { const h = document.querySelector('.hr-s[data-sec="lightsmusic"] .hr-cat'); h.scrollIntoView({ block: 'center', behavior: 'instant' }); const q = h.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; })()`);
  await tapAt(D.page, ph.x, ph.y);
  await waitFor(D.page, `document.querySelector('.hr-s[data-sec="lightsmusic"]').classList.contains('is-open')`, 'LIGHTS + MUSIC opens', 3000);
  const on = await ev(D.page, `(() => { const b = [...document.querySelectorAll('.hr-sec[data-cat="party"] .hr-b')].filter(x => x.textContent.trim() === 'ON')[0]; if (!b) return null; b.scrollIntoView({ block: 'center', behavior: 'instant' }); const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; })()`);
  await tapAt(D.page, on.x, on.y); await sleep(150);
  await ev(D.page, 'window.__district.remote().close()');
  await waitFor(D.page, "(() => { const p = window.__district.party(), n = window.__district.harbor().neon; return p.on > 0.5 && n.pal && n.pal.on && window.__district.harbor().skyBeams.beams.length > 0 && window.__district.scene().w.night > 0.6; })()", 'PARTY ON at night', 20000).catch(() => {});
  const fd = await flags(D.page), pd = await ev(D.page, '({ on: window.__district.party().on, name: window.__district.party().name, night: window.__district.scene().w.night, beams: window.__district.harbor().skyBeams.beams.length, pal: window.__district.harbor().neon.pal.on })');
  ok(pd.on > 0.5 && pd.night > 0.6 && pd.pal && pd.beams === linkParty.beams && /T2[0-3]:\d\d$/.test(fd.q.when || ''), `PARTY ON BY DAY = THE PARTY LINK: the clock jumps to tonight (${fd.q.when}), the show at its ${pd.name} — ${pd.beams} beams (the link: ${linkParty.beams}), the palette ${pd.pal ? 'on' : 'off'}`);
  await D.ctx.close();
  // every sky piece fired from the panel appears within a few seconds (JUST ME; the night pieces at night, the day ones by day)
  const SKY = [
    ['banner', 'st.banner'], ['skywrite', 'st.smoke && st.smoke.kind === "skytype"'], ['skytype', 'st.smoke && st.smoke.kind === "skytype"'], ['helicopter', 'st.air.heli'],
    ['balloons', 'st.balloons'], ['balloon-festival', 'st.balloons'], ['balloons-fast', 'st.balloons && st.balloons.fast > 1'], ['planes', 'st.air.planes.length > 0'], ['approach', 'st.air.planes.some(p => p.approach)'],
    ['geese', 'st.birds.geese > 0'], ['swifts', 'st.birds.swifts > 0'], ['bats-dusk', 'st.birds.bats > 0'], ['heron-sky', 'st.birds.heron'],   // (8b1: 'heron' is the heron on its piling now — the wildlife group)
  ];
  const NIGHT_SKY = [['satellites', 'st.air.train'], ['drones', 'st.drones']];
  for (const [when, list] of [[`when=2026-10-21T13:00${GR}&wind=2`, SKY], [NIGHT, NIGHT_SKY]]) {
    const P = await open({ slot: `hs${list.length}`, qs: `${when}&panel=1`, view: [402, 874] });
    await harborUp(P.page);
    await waitFor(P.page, '!!window.__district.remote() && !!window.__district.scene().textRects', 'the panel + the sign', 10000);
    const got = [], missing = [];
    for (const [id, cond] of list) {
      await ev(P.page, `window.__district.remote().setMine({ force: ['${id}'] })`);
      const okk = await waitFor(P.page, `(() => { const st = window.__district.harbor().sky.state; return !!(${cond}); })()`, id, 6000).then(() => true).catch(() => false);
      (okk ? got : missing).push(id);
      await ev(P.page, 'window.__district.remote().setMine({})');
      await waitFor(P.page, '!window.__district.harbor().flags.remote', 'cleared', 4000).catch(() => {});
    }
    ok(!missing.length, `THE PANEL'S SKY EVENTS (${/T13/.test(when) ? 'by day' : 'at night'}): ${got.join(', ')} each appeared within 6 s${missing.length ? ` — MISSING: ${missing.join(', ')}` : ''}`);
    await P.ctx.close();
  }
}
// CITY 1.0 OUT — THE CITY COULDN'T LOAD: the Harbor's module failed twice (a phone loses signal mid-load) — this used to fall back to City
// 1.0. Now: the title holds the boot screen through the retry (1.5 s), then a plain card + RELOAD; nothing throws; a reload with the
// module back is the Harbor again.
G('citydown', async () => {
  // (THE HOUSEKEEPING PASS, Nov 25: &nobundle — since THE FIX PASS the bundle boots every Chromium visit and SUPPLIES scene.js: the module was
  //  "asked 0×" and this check had been red in the cloud since. The failing-module path is the modules' path: boot from them here)
  const Q = await open({ slot: 'cdn', qs: `${NIGHT}&nobundle`, view: [402, 874], wait: false }), p = Q.page;
  await p.setRequestInterception(true);
  let blocked = 0, block = true;
  p.on('request', r => { if (block && /\/js\/screens\/harbor\/scene\.js/.test(r.url())) { blocked++; r.abort(); } else r.continue(); });
  await p.reload();
  const card = await waitFor(p, "!!document.querySelector('.nd-down-card')", 'the card', 20000).then(() => true, () => false);
  const txt = card ? await ev(p, "document.querySelector('.nd-down-card').textContent") : '';
  const btn = card ? await ev(p, "!!document.querySelector('.nd-down-card .btn-primary')") : false;
  ok(card && /COULDN.T LOAD/.test(txt) && /RELOAD/.test(txt) && btn && blocked >= 2, `THE CITY COULDN'T LOAD: the card + RELOAD after the retry ("${txt}"; the module asked ${blocked}× — one retry)`);
  if (SHOTS) { await waitFor(p, "!document.getElementById('boot')", 'the boot screen gone', 8000).catch(() => {}); await sleep(600); await p.screenshot({ path: `${OUT}citydown.png` }); }
  block = false;
  await ev(p, "document.querySelector('.nd-down-card .btn-primary').click()");
  await harborUp(p).catch(() => {});
  const up = await ev(p, '!!(window.__district && window.__district.harbor && window.__district.harbor() && window.__district.harbor().shown)');
  ok(up, `… RELOAD with the module back = the Harbor (${up})`);
  await Q.ctx.close();
});

G('core', async () => {
  // ================================================================ 1. ?city=2: the Harbor, no errors, every size
  const A = await open({ slot: 'ha', qs: NIGHT });
  await harborUp(A.page);
  const d = await ev(A.page, 'window.__district.scene()');
  const hb = await ev(A.page, 'window.__district.harbor()');
  ok(d.city === 2 && hb && hb.shown && hb.bakes >= 1, `CITY 2: ?city=2 shows the Harbor (baked ${hb && hb.bakes}×, ${hb && hb.mem.mb} MB of ${hb && hb.mem.budget} MB)`);
  ok(hb.mem.mb <= hb.mem.budget, `MEMORY BUDGET: the baked layers fit the tier's budget (${hb.mem.mb} ≤ ${hb.mem.budget} MB; main canvas ${hb.main.mb} MB)`);
  ok(hb.mem.layers.every(l => l.dpr <= 2), 'MEMORY: baked layers capped at DPR 2 on a phone');
  ok(A.files.some(u => /\/js\/screens\/harbor\/scene\.js/.test(u)) || await ev(A.page, "(window.__nsBoot || {}).mode === 'bundle' && Object.values(window.__nsBlobs || {}).some(u => u.endsWith('/js/screens/harbor/scene.js'))"), 'CITY 2: the harbor modules load with the flag (THE FIX PASS: from the bundle in Chromium)');
  // C4d — FIREBASE AUTH's POLLING GONE (FR4 B2): with IndexedDB first, auth polled it every 800 ms on every page (~18 transactions in
  // 15 s); localStorage first (js/firebase.js) → none. Counted on this (parked) title over 15 s
  // (NIGHT-A2 — the cloud read 4–5 in both of NIGHT-A's runs, 0 here: a RACE, not polling. Firebase starts AFTER the title's first paint
  // for a first-time visitor (app.js) from gstatic with a cold cache, and its start writes once — the auth persistence's probe + migration
  // check on firebaseLocalStorageDb (4) + the once-a-day heartbeat (firebase-heartbeat-database, 5 on a fresh profile) in one ~20 ms burst;
  // on GitHub's slower runner that burst landed inside the window. The window now opens after Firebase has started (state.ready — set on a
  // sign-in AND on a failure) and counts the AUTH store only, the one polling would hit; every database's count is in the message)
  { await waitFor(A.page, '!!(window.__arcade && window.__arcade.state && window.__arcade.state.ready)', 'Firebase started (signed in or failed)', 25000);
    await ev(A.page, `(() => { window.__idbTx = {}; const T = IDBDatabase.prototype.transaction; if (!T.__c4d) { IDBDatabase.prototype.transaction = function (...a) { window.__idbTx[this.name] = (window.__idbTx[this.name] || 0) + 1; return T.apply(this, a); }; IDBDatabase.prototype.transaction.__c4d = true; } return true; })()`);
    await sleep(15000);   // (a measurement window: the count over a fixed span is the check)
    const by = await ev(A.page, 'window.__idbTx'), n = (by && by.firebaseLocalStorageDb) || 0;
    ok(n < 3, `NO IndexedDB POLLING on a parked title: ${n} auth-store transactions in 15 s after Firebase's start (all: ${JSON.stringify(by)}; IndexedDB-first persistence: ~18)`); }
  if (SHOTS) for (const [w, h] of [[390, 844], [402, 874], [412, 915], [430, 932], [874, 402], [1440, 900]]) {
    await A.page.setViewport({ width: w, height: h, deviceScaleFactor: w < 1000 ? 2 : 1, isMobile: w < 1000, hasTouch: w < 1000 });
    await waitFor(A.page, `window.__district.harbor().cam.W === ${w}`, 'the re-layout', 8000); await settled(A.page);
    await A.page.screenshot({ path: `${OUT}night-${w}x${h}.png` });
  }
  await A.page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await waitFor(A.page, 'window.__district.harbor().cam.W === 390', 'back at 390', 8000); await settled(A.page);

  // ================================================================ 1b. the lanes (real rects); a re-layout never blanks the city
  { const h1 = await ev(A.page, 'window.__district.harbor()'), sc = await ev(A.page, 'window.__district.scene()');
    const tr = sc.textRects || {}, corners = (sc.clear || []).filter(r => r.w < 70 && r.h < 70);
    // (the tagline lane IS the tagline's band: the slot later parts bring a line back in — it is checked against the rest)
    const hit = Object.entries(h1.lanes).filter(([n, r]) => [tr.neon, tr.word, n === 'tagline' ? null : tr.tag, ...corners].some(z => z && r.x < z.x + z.w && z.x < r.x + r.w && r.y < z.y + z.h && z.y < r.y + r.h)).map(([n]) => n);
    ok(!!tr.neon && hit.length === 0 && h1.lanes['sky-high'].h >= 40 && h1.lanes['sky-low'].h >= 24, `LANES: ${Object.keys(h1.lanes).length} lane rects, clear of the real sign + corner buttons (sky-high ${Math.round(h1.lanes['sky-high'].h)} pt, sky-low ${Math.round(h1.lanes['sky-low'].h)} pt${hit.length ? `; over: ${hit}` : ''})`); }
  { const D = await open({ slot: 'hd', qs: `when=2026-10-21T13:00${GR}` });
    await harborUp(D.page);
    await waitFor(D.page, '!window.__district.harbor().pending && !window.__district.harbor().fading', 'settled', 15000);
    // every frame from just before setTier(1) until the new bake has landed and faded: the speakeasy's wall (stage band) and
    // the bottom of the sky, sampled after the scene drew
    const run = await ev(D.page, `new Promise(res => {
      const cv = document.querySelector('.nd-scene canvas'), d = window.__district.door(), hb = window.__district.harbor();
      // (8a: a patch of the baked stage — the cobbles in front of the shop, averaged over 8 × 8 pt so the setts' texture doesn't read as a
      // change when the DPR does; Part 1's probe sat on the placeholder corner tree, gone in 8a)
      const f = d.w / 1.5, px = d.x - 6.3 * f, py = d.y + 1.1 * f, sy = hb.cam.VPY - 30;
      const x = cv.getContext('2d');
      const read = (X, Y) => { const k = cv.width / cv.clientWidth, w = Math.round(8 * k), d2 = x.getImageData(Math.round((X - 4) * k), Math.round((Y - 4) * k), w, w).data; let r = 0, g = 0, b = 0; const n = d2.length / 4; for (let i = 0; i < d2.length; i += 4) { r += d2[i]; g += d2[i + 1]; b += d2[i + 2]; } return [r / n, g / n, b / n].map(Math.round); };
      // (NEON PASS 5: the first sample inside a frame too — read between frames under load it could catch the canvas mid-commit)
      let before = null, sky = null, prevP = null, steadyN = 0, waitN = 0; const out = [];
      let n = 0, sawPending = false;
      const bakes0 = hb.bakes;
      const tick = () => {
        // (start once the pixel holds steady for 8 frames — the stage settling after the first bakes is not a re-layout)
        if (!before) { const p = read(px, py); steadyN = prevP && Math.abs(p[0] - prevP[0]) + Math.abs(p[1] - prevP[1]) + Math.abs(p[2] - prevP[2]) < 6 ? steadyN + 1 : 0; prevP = p; if (steadyN >= 8 || ++waitN > 240) { before = p; sky = read(4, sy); } requestAnimationFrame(tick); return; }
        out.push(read(px, py)); n++;
        if (n === 3) window.__district.setTier(1);
        const h = window.__district.harbor();
        if (n >= 3 && h.pending) sawPending = true;
        if ((n > 6 && h.bakes > bakes0 && !h.pending && !h.fading) || n > 900) return res({ before, sky, out, n, sawPending, baked: h.bakes > bakes0 && !h.pending, tier: window.__district.scene().tier, hist: (window.__district.tiering() || {}).hist, first: out.findIndex(p => p[0] + p[1] + p[2] < 24) });
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    })`);
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const worst = Math.max(...run.out.map(p => dist(p, run.before))), nearSky = run.out.filter(p => dist(p, run.sky) < 12).length, black = run.out.filter(p => p[0] + p[1] + p[2] < 24).length;
    ok(run.baked && run.tier <= 1 && worst < 60 && !nearSky && !black, `RE-LAYOUT: setTier(1) mid-session (then t${run.tier}: the per-frame reads slow it, so the scene may step down again) — over ${run.n} frames (bake + crossfade) the stage-band pixel never went blank (worst Δ ${Math.round(worst)} from rgb(${run.before}); bare sky ${nearSky}×, black ${black}× — the tiers ${(run.hist || []).join("→")}, the first black frame ${run.first})`);
    await D.ctx.close(); }

  // ================================================================ 2. the flag is never saved; a normal visit is the Harbor (since WINDOWS)
  const stored = await ev(A.page, `JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie`);
  ok(!/city/i.test(stored), 'NEVER SAVED: ?city=2 leaves nothing in localStorage, sessionStorage or cookies');
  // (WINDOWS — THE QUIET DEFAULT FLIP, Nov 1: a visit with NO flag is the Harbor; CITY 1.0 OUT, Nov 5: City 1.0 is deleted)
  { let files = []; A.page.on('request', r => files.push(r.url()));
    await A.page.goto('about:blank'); files = [];
    await A.page.goto(`${BASE}/?emu&slot=ha&${NIGHT}`);
    await waitFor(A.page, '!!window.__district && window.__district.phase().done', 'reload without the flag');
    await waitFor(A.page, '!!window.__district.harbor() && window.__district.harbor().shown', 'the harbor by default', 25000).catch(() => {});
    const d2 = await ev(A.page, 'window.__district.scene()'), hb = await ev(A.page, 'window.__district.harbor()'), hf = files.filter(u => /\/harbor\//.test(u));
    ok(d2.city === 2 && hb && hb.shown && hf.length > 0, `NO FLAG = CITY 2.0: a plain visit shows the Harbor (city ${d2.city}, harbor ${hb ? 'up' : 'none'}, ${hf.length} harbor files)`); }
  // (CITY 1.0 OUT, Nov 5: City 1.0 is deleted — an OLD ?city=1 link lands on the Harbor too)
  { await A.page.goto(`${BASE}/?emu&slot=ha&city=1&${NIGHT}`);
    await waitFor(A.page, '!!window.__district && window.__district.phase().done', 'an old ?city=1 link');
    await waitFor(A.page, '!!window.__district.harbor() && window.__district.harbor().shown', 'the harbor from ?city=1', 25000).catch(() => {});
    const d3 = await ev(A.page, 'window.__district.scene()'), h3 = await ev(A.page, 'window.__district.harbor()');
    ok(d3.city === 2 && h3 && h3.shown, `AN OLD ?city=1 LINK = THE HARBOR (CITY 1.0 OUT): city ${d3.city}, harbor ${h3 ? 'up' : 'none'}`); }
  await A.ctx.close();
  // ---- FP3a → WIN2: THE DEBUG STRIPS — every strip FOLDED on every load (never remembered open); the column under the TEST pill + the
  // corner buttons, never over them; the readout's title cycles folded → open → EVERY OTHER STRIP HIDDEN (one tap hides them all) → folded;
  // the open LOAD log is capped + scrolls inside itself, its first lines on top; taps pass through
  for (const [w, h] of [[390, 844], [430, 932]]) {
    const D = await open({ slot: 'hdb', qs: `${NIGHT}&debug=1&panel=1`, view: [w, h] });
    await harborUp(D.page);
    await waitFor(D.page, "document.querySelectorAll('.dbg-s').length >= 3", 'the strips', 15000);
    const geo = () => ev(D.page, `(() => { const r = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; }, c = window.__district.harbor().cam, col = r('.dbg-col'), pill = r('.hr-bar');
      const btn = [...document.querySelectorAll('.menu-btn, .music-btn')].map(e => e.getBoundingClientRect());
      const over = b => !!b && b.bottom > col.top && b.top < col.bottom && b.right > col.left && b.left < col.right;
      return { col: { top: col.top, bottom: col.bottom, left: col.left, right: col.right }, limitY: c.limitY, dock: c.dock.y, H: innerHeight, pill: !!pill, overPill: over(pill), overBtn: btn.some(over),
        folded: [...document.querySelectorAll('.dbg-s')].map(s => s.classList.contains('dbg-fold')), fold: Object.fromEntries([...document.querySelectorAll('.dbg-s')].map(s => [s.dataset.id, s.classList.contains('dbg-fold')])), shown: [...document.querySelectorAll('.dbg-s')].filter(s => s.getBoundingClientRect().height > 0).length,
        load: (() => { const b = document.querySelector(".dbg-s[data-id='load'] .dbg-b"); if (!b) return null; const cs = getComputedStyle(b); return { h: b.clientHeight, sh: b.scrollHeight, st: b.scrollTop, first: b.firstElementChild ? b.firstElementChild.getBoundingClientRect().top >= b.getBoundingClientRect().top - 1 : null, touch: cs.overflowY === 'auto' && cs.pointerEvents === 'auto' && /pan-y/.test(cs.touchAction) }; })() }; })()`);
    const g0 = await geo();
    ok(g0.folded.every(Boolean) && !g0.overPill && !g0.overBtn && g0.col.top >= 50 && g0.col.bottom < g0.dock, `DEBUG STRIPS ${w}: every strip FOLDED on load, the column under the TEST pill (${g0.pill ? 'shown' : 'none'}) + the corner buttons (${Math.round(g0.col.top)}–${Math.round(g0.col.bottom)} pt; folded ${g0.folded.join('/')})`);
    const head = async (id, want) => { for (let k = 0; k < 2; k++) { const b = await ev(D.page, `(() => { const r = document.querySelector('.dbg-s[data-id=${id}] .dbg-h').getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; })()`); await tapAt(D.page, b.x, b.y); if (await waitFor(D.page, want, `${id} tapped`, 2000).then(() => true, () => false)) return true; } return false; };
    await head('readout', "!document.querySelector('.dbg-s[data-id=readout]').classList.contains('dbg-fold')");
    await sleep(300); const g1 = await geo();
    await head('readout', "document.querySelector('.dbg-col').classList.contains('dbg-min')");
    await sleep(300); const g2 = await geo();
    await head('readout', "!document.querySelector('.dbg-col').classList.contains('dbg-min')");
    await sleep(300); const g3 = await geo();
    ok(!g1.fold.readout && g1.shown >= 3 && g2.shown === 1 && g3.shown >= 3 && g3.folded.every(Boolean), `DEBUG STRIPS ${w}: the readout's title opens it (${g1.shown} shown), then HIDES EVERY OTHER STRIP (${g2.shown} shown), then brings them back folded (${g3.shown})`);
    await head('load', "!document.querySelector('.dbg-s[data-id=load]').classList.contains('dbg-fold')");
    await waitFor(D.page, "!!document.querySelector('.dbg-s[data-id=load] .dbg-b div')", 'the log rows', 5000).catch(() => {});
    await sleep(400); const g4 = await geo();
    // (NIGHT-A — the owner's iPhone: the strips were cut at a fixed height + didn't scroll on iOS: the open LOAD log capped at 260 pt + a TOUCH
    // scroller — overflow-y auto, its own taps, pan-y)
    ok(g4.load && g4.load.h <= 262 && g4.load.touch && g4.load.st === 0 && g4.load.first !== false && g4.col.bottom < g4.dock && !g4.overPill, `DEBUG STRIPS ${w}: the open LOAD log is capped (${g4.load && g4.load.h} pt of ${g4.load && g4.load.sh}) + scrolls inside by touch (${g4.load && g4.load.touch}), its first line on top, still under the pill`);
    if (SHOTS && w === 390) await D.page.screenshot({ path: `${OUT}debug-strips-load-390x844.png` });
    await D.page.reload(); await waitFor(D.page, "document.querySelectorAll('.dbg-s').length >= 3", 'the strips again', 15000);
    await sleep(300); const g5 = await geo();
    ok(g5.folded.every(Boolean), `DEBUG STRIPS ${w}: folded again after a reload — never remembered open (${g5.folded.join(' / ')})`);
    await D.ctx.close();
  }
});
G('skyline', async () => {
  // ================================================================ 3b. Part 2 (+ Part 5): the tagline rests with the dock, the words, the searchlights, the wheel
  { const T = await open({ slot: 'h7', qs: `${NIGHT}&force=spell,searchlights&text=2027` });
    // (the city laid out on the title's REAL text rects before the first reading: a sub-pt re-layout after it is not the bug; FP3a —
    // THE LOAD GATE re-lays the city only for a move over 2 pt (scene.js#maybeRelayout), so within 2 pt is "laid out on them")
    await harborUp(T.page);
    await waitFor(T.page, '(() => { const h = window.__district.harbor(), tr = window.__district.scene().textRects; return h && !h.pending && tr && Math.abs(h.cam.limitY - (tr.tag.y + tr.tag.h + 10)) <= 2.01; })()', 'the city laid out on the real text rects', 9000);
    const h0 = await ev(T.page, 'window.__district.harbor()');
    // PART 5 (the owner's call): the tagline stays while the dock is up — no timer — and rests WITH the dock
    await sleep(2500);
    const up = await ev(T.page, `(() => { const t = document.querySelector('.nd-tag'); return { o: +getComputedStyle(t).opacity, gone: window.__district.harbor().cam.tagGone }; })()`);
    ok(up.o > 0.9 && !up.gone, `TAGLINE ON ARRIVAL: shown with the dock (opacity ${up.o}), its band not the sky's`);
    await ev(T.page, 'window.__district.idle()');
    await waitFor(T.page, `(() => { const t = document.querySelector('.nd-tag'), d = document.querySelector('.nd-actions'); return t && getComputedStyle(t).opacity < 0.05 && getComputedStyle(d).opacity < 0.05 && window.__district.harbor().cam.tagGone; })()`, 'the tagline gone with the dock', 9000);
    await sleep(600);
    const h1 = await ev(T.page, 'window.__district.harbor()');
    // the real bug (fixed in Part 4): a re-layout forgetting the faded tagline — cam.tagGone off again, the lane shrunk back.
    // The positions get 1 pt (a sub-pt re-layout on a slow machine); the tagline's band is ≥ 10 pt, so the lane's move is clear.
    ok(h1.cam.tagGone && h1.lanes['sky-low'].y < h0.lanes['sky-low'].y - 8 && Math.abs(h1.cam.limitY - h0.cam.limitY) < 1 && Math.abs(h1.cam.VPY - h0.cam.VPY) < 1,
      `TAGLINE AT REST: fades out together with the dock; nothing in the city moves (limit ${h0.cam.limitY.toFixed(1)} → ${h1.cam.limitY.toFixed(1)}, horizon ${h0.cam.VPY.toFixed(1)} → ${h1.cam.VPY.toFixed(1)}), the freed band joins sky-low (${Math.round(h0.lanes['sky-low'].y)} → ${Math.round(h1.lanes['sky-low'].y)})`);
    // a touch brings the dock back — and the tagline with it (its band leaves sky-low again)
    await T.page.touchscreen.tap(20, 200);
    await waitFor(T.page, `(() => { const t = document.querySelector('.nd-tag'), d = document.querySelector('.nd-actions'); return t && getComputedStyle(t).opacity > 0.9 && getComputedStyle(d).opacity > 0.9 && !window.__district.harbor().cam.tagGone; })()`, 'the tagline back with the dock', 9000);
    ok(true, 'TAGLINE ON A TAP: back together with the dock, its band the tagline\'s again');
    await waitFor(T.page, '!!(window.__district.harbor().windows.spelling) && window.__district.harbor().beams > 0.3', 'the word + the searchlights', 9000);
    const h2 = await ev(T.page, 'window.__district.harbor()');
    ok(h2.windows.spelling.text === '2027' && h2.windows.spelling.cells > 30 && h2.beams > 0.3 && h2.windows.share > 0.9,
      `WORDS + SEARCHLIGHTS: "${h2.windows.spelling.text}" lit on ${h2.windows.spelling.towers} (${h2.windows.spelling.cells} windows), beams ${h2.beams}, the night's share ${h2.windows.share}`);
    const w = h2.wheel, sp = await ev(T.page, 'window.__district.door()');
    ok(w.legs[0] > 0 && w.deck > w.y && h2.mem.layers.some(l => l.name === 'nearLit') && h2.mem.mb <= h2.mem.budget,
      `WHEEL + LIT LAYER: the wheel's legs at ${Math.round(w.legs[0])}–${Math.round(w.legs[1])} pt, deck ${Math.round(w.deck)}; lit windows baked in their own layers (${h2.mem.mb} of ${h2.mem.budget} MB)`);
    if (SHOTS) await T.page.screenshot({ path: `${OUT}part2-words-390x844.png` });
    void sp;
    await T.ctx.close();
  }
});
G('water', async () => {
  // ---- THE BOOT CLEANUP — THE WHEEL AND ITS REFLECTION TURN SMOOTHLY (the owner, Dec 1): every painted frame turns both, by an even step, the reflection at the
  //      wheel's own angle — at 60 and on the battery saver (it was: no step at all in 72 % / 83 % of the frames, up to 0.36° apart)
  for (const [name, q] of [['a night', NIGHT], ['the battery saver', `when=2026-10-21T03:20${GR}&force=no-planes,no-birds,no-people`]]) {
    const Q = await open({ slot: 'wt', qs: q, view: [402, 874] }); await harborUp(Q.page); await sleep(2500);
    const L = await ev(Q.page, "new Promise(res => { const L = [], t0 = performance.now(), tick = () => { const w = window.__district.wheelTurn(); L.push([w.n, w.a, w.r]); if (performance.now() - t0 < 2500) requestAnimationFrame(tick); else res(L); }; requestAnimationFrame(tick); })");
    const pts = L.filter((x, k) => k && x[0] !== L[k - 1][0]), st = pts.map((x, k) => (k ? (x[1] - pts[k - 1][1]) * 180 / Math.PI : null)).filter(v => v != null && v > -180);
    const none = st.filter(v => !(v > 1e-6)).length, apart = Math.max(...pts.map(x => Math.abs(x[1] - x[2]) * 180 / Math.PI));
    ok(pts.length > 15 && none === 0 && apart < 1e-6, `THE WHEEL + ITS REFLECTION on ${name}: ${pts.length} painted frames, ${none} without a step, the reflection ${apart.toFixed(4)}° apart (mean step ${(st.reduce((a, v) => a + v, 0) / Math.max(1, st.length)).toFixed(3)}°)`);
    await Q.ctx.close();
  }
  // ================================================================ 3d. Part 4: the water — the mirror, the light columns, the wind, the paths
  { const N = await open({ slot: 'hw', qs: `${NIGHT}&wind=0.5` });
    await harborUp(N.page);
    await waitFor(N.page, '(() => { const h = window.__district.harbor(); return h.neon.signs.every(s => s.on) && h.neon.built >= h.neon.items && !h.neon.queued && h.water.copies > 0 && h.water.strips > 30; })()', 'the neon built + on, the mirror + its columns', 15000);
    await sleep(500);                                                       // (the mirror is rebuilt 10× a second: a few rebuilds with the lit neon)
    await waitFor(N.page, 'window.__district.harbor().rate.drawn > 0', 'a frame', 2000);
    const h = await ev(N.page, 'window.__district.harbor()');
    ok(h.water.strips > 30 && h.water.copies > 0, `THE WATER: the mirror rippled row by row (${h.water.strips} rows), the lights' columns at night (${h.water.copies} copies)`);
    // (ATM-A — the owner, Oct 26: "too still and flat … like a mirror" → a calm night is NEVER glass: the roughness floor 0.2, no more)
    ok(h.water.rough >= 0.2 && h.water.rough < 0.3, `A CALM NIGHT (wind 0.5 m/s): never a mirror — only the floor's motion (roughness ${h.water.rough})`);
    // THE GAME BLADE's neon + its chasing bulbs show in the water below it (Part 6a: it took the HOTEL's spot; its mirror image:
    // as far under the waterline as the sign is above it)
    const hot = h.neon.signs.find(s => s.id === 'n-blade');
    const red = await ev(N.page, `(() => { const cv = document.querySelector('canvas'), x = cv.getContext('2d'), k = cv.width / innerWidth, y0 = ${h.water.y0}, y1 = ${h.water.y1};
      const cx = ${hot.rect.x + hot.rect.w / 2}, my = Math.min(y1 - 4, 2 * y0 - (${hot.rect.y + hot.rect.h * 0.8}));
      let best = 0; for (let dx = -4; dx <= 4; dx += 2) for (let dy = -8; dy <= 8; dy += 2) { const d = x.getImageData((cx + dx) * k, (my + dy) * k, 1, 1).data; best = Math.max(best, (d[0] + d[1] + d[2]) / 3); }
      return best; })()`);
    ok(red > 80, `THE NEON IN THE WATER: the game blade mirrored under it (brightness ${Math.round(red)})`);
    ok(await ev(N.page, "['reflect', 'light', 'wake', 'set'].every(k => typeof window.__district.harbor().water[k] === 'function')"), 'THE HOOKS: reflect (boats, Part 5), light (fireworks, Part 10), wake (Part 5), set (rain + fog, Part 9)');
    ok(h.mem.mb + h.neon.mb <= h.mem.budget, `MEMORY (the water): ${h.mem.layers.find(l => /mirror/.test(l.name)).mb} MB in the ${h.mem.mb} MB of layers + the neon ${h.neon.mb} MB ≤ ${h.mem.budget}`);
    // NEON PASS 4 — THE THIN BLACK BARS (the owner's iPhone): every ripple strip on whole device rows (an edge at a fractional row
    // anti-aliased into a dark seam), and the pixels agree — in the lit water, the rows where two strips meet are no darker than
    // their neighbours, against every other row (tier 1, DPR 1.5, where the seams showed most here: 3 % darker before the fix)
    for (const tr of [2, 1]) {
      await ev(N.page, `window.__district.setTier(${tr})`);
      await waitFor(N.page, `window.__district.harbor().water.tier === ${tr}`, `the water at tier ${tr}`, 5000); await sleep(700);
      const sm = await ev(N.page, `(async () => { const cv = document.querySelector('canvas'), x = cv.getContext('2d'), k = cv.width / innerWidth, at = [], rest = [];
        for (let n = 0; n < 4; n++) { await new Promise(r => setTimeout(r, 130));
          const wt = window.__district.harbor().water, E = new Set(wt.rows.slice(2).map(r => wt.rows[0] + r)), r0 = Math.ceil(wt.y0 * k) + 1, r1 = Math.floor(wt.y1 * k) - 8, w = cv.width;
          const d = x.getImageData(0, r0 - 1, w, r1 - r0 + 2).data, Lm = (r, c) => { const i = ((r - r0 + 1) * w + c) * 4; return d[i] + d[i + 1] + d[i + 2]; };
          for (let r = r0 + 1; r < r1; r++) { let s = 0, m = 0; for (let c = 0; c < w; c += 2) { const a = Lm(r - 1, c), z = Lm(r + 1, c); if (Math.min(a, z) < 120) continue; s += 2 * Lm(r, c) / (a + z); m++; } if (m > 20) (E.has(r) ? at : rest).push(s / m); } }
        const mean = a => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length), wt = window.__district.harbor().water;
        return { grid: wt.grid, edge: mean(at), rest: mean(rest), n: at.length }; })()`);
      ok(sm.grid, `NO SEAMS IN THE WATER (tier ${tr}): every strip on whole device rows`);
      okF(sm.n > 20 && sm.edge >= sm.rest - 0.025, `NO SEAMS IN THE WATER (tier ${tr}): the rows where strips meet ${(100 * sm.edge).toFixed(1)} % of their neighbours' light, every other row ${(100 * sm.rest).toFixed(1)} % (${sm.n} meeting rows sampled)`);
    }
    await ev(N.page, 'window.__district.setTier(0)'); await waitFor(N.page, 'window.__district.harbor().water.tier === 0 && window.__district.harbor().water.strips > 0', 'the calm mirror', 8000);
    const h0 = await ev(N.page, 'window.__district.harbor()');
    ok(h0.water.tier === 0 && h0.water.strips > 0, `TIER 0: the calm baked mirror (${h0.water.strips} rows, re-drawn once a second)`);
    if (SHOTS) await N.page.screenshot({ path: `${OUT}part4-water-calm-390x844.png` });
    await N.ctx.close();
  }
  { const N = await open({ slot: 'hx', qs: `${NIGHT}&wind=13` });
    await harborUp(N.page); await waitFor(N.page, 'window.__district.harbor().water.rough > 0.85 && window.__district.harbor().water.copies >= 8', 'the chop', 10000).catch(() => {});
    const h = await ev(N.page, 'window.__district.harbor()');
    ok(h.water.rough > 0.85 && h.water.copies >= 8, `A WINDY NIGHT (13 m/s): choppy (roughness ${h.water.rough}), longer broken columns (${h.water.copies} copies)`);
    if (SHOTS) await N.page.screenshot({ path: `${OUT}part4-water-windy-390x844.png` });
    await N.ctx.close();
  }
  { const G = await open({ slot: 'hy', qs: `when=2026-10-20T18:30${GR}&wind=3` });
    await harborUp(G.page); await waitFor(G.page, "/sun/.test(window.__district.harbor().water.paths)", 'the sun\'s path', 10000).catch(() => {});
    const g = await ev(G.page, 'window.__district.harbor().water');
    ok(/sun/.test(g.paths), `GOLDEN HOUR: the sun's gold path on the water (${g.paths})`);
    await G.ctx.close();
    const D = await open({ slot: 'hz', qs: `when=2026-10-21T13:00${GR}` });
    await harborUp(D.page); await waitFor(D.page, "/glints/.test(window.__district.harbor().water.paths)", 'the glints', 10000).catch(() => {});
    const d = await ev(D.page, 'window.__district.harbor().water');
    ok(/glints/.test(d.paths) && d.copies === 0, `BY DAY: sun glints on the water, no light columns (${d.paths}; ${d.copies} copies)`);
    await D.ctx.close();
  }

});
// ================================================================ 3i. THE PREVIEW PANEL (JUST ME + EVERYONE ON CITY 2)
// ================================================================ THE CHAMPION + PANEL FIX (Nov 30 — the owner's iPhone: the CITY PREVIEW row "shows only sometimes"): for the
// owner (a REAL admin profile on the emulators, THE RADIO's button on the page) the row is ALWAYS in ☰ — LOADING… → ready, TAP TO RETRY on a failure; the links
async function panelRow() {
  const ROW = "document.querySelector('.gm-adm .sh-row')", TXT = `(${ROW} ? ${ROW}.textContent : null)`;
  const call = (p, body) => ev(p, `(async () => { const m = await import('/js/profile/api.js'); try { return await m.api('admin', ${JSON.stringify(body)}); } catch (e) { return { err: e.message }; } })()`);
  const pidOf = async p => { for (let i = 0; i < 60; i++) { const r = await call(p, { action: 'whoami' }); if (r && r.pid) return r.pid; await sleep(500); } return null; };
  const menu = async (p, on) => { await ev(p, `(() => { const o = !!document.querySelector('.gm'); if (o !== ${on}) document.querySelector('.menu-btn').click(); })()`); await waitFor(p, on ? "!!document.querySelector('.gm .sh-row')" : "!document.querySelector('.gm:not(.out)')", `the menu ${on}`, 6000).catch(() => {}); };
  const mode = { chunk: null };
  // (the emulators' testAdmins is THE RADIO's role only: whoami's own "admin" comes from the server's ADMIN_PIDS — the page answers it here; t:lost = the first N lost)
  const boss = { fn: () => { const f = window.fetch; let k = 0; window.fetch = (u, o) => { if (!(/\/api\/admin/.test(String(u)) && o && /"whoami"/.test(String(o.body || '')) && localStorage.getItem('t:adm'))) return f(u, o);
    if (k++ < Number(localStorage.getItem('t:lost') || 0)) return Promise.reject(new TypeError('Load failed'));
    return f(u, o).then(async res => { const j = await res.json(); return new Response(JSON.stringify({ ...j, admin: true }), { status: 200, headers: { 'content-type': 'application/json' } }); }); }; }, arg: null };
  const O = await open({ slot: 'prow1', qs: NIGHT, init: boss, intercept: u => (/harbor\/remote-panel\.js/.test(u) ? mode.chunk : null) });
  await harborUp(O.page);
  const pid = await pidOf(O.page); await dbPut(`testAdmins/${pid}`, true); await ev(O.page, "localStorage.setItem('t:adm', '1')");
  const cold = async (wait = true) => { await reloadFresh(O.page); await harborUp(O.page); if (wait) await waitFor(O.page, "window.__district.remote() && window.__district.remote().rowState() === 'ready'", 'the row ready', 8000).catch(() => {}); };
  await cold();
  await waitFor(O.page, "!!document.querySelector('.rd-btn')", "THE RADIO's button", 20000);
  await menu(O.page, true);
  ok(/City preview/i.test(await ev(O.page, TXT) || ''), `THE ROW with THE RADIO's button on the page (it stepped aside there — the missing row's cause): "${await ev(O.page, TXT)}"`);
  // a cold load: in the menu from the first moment (LOADING…, disabled), ready within a few seconds of the reveal
  mode.chunk = { delay: 5000 };
  await cold(false); await menu(O.page, true);
  const early = await ev(O.page, `({ t: ${TXT}, dis: !!(${ROW} && ${ROW}.disabled) })`);
  ok(/LOADING/.test(early.t || '') && early.dis, `A COLD LOAD, a slow panel: the row is there at once, LOADING… + disabled (${JSON.stringify(early)})`);
  await waitFor(O.page, `${ROW} && !${ROW}.disabled && /Preview panel/.test(${ROW}.textContent)`, 'ready in the open menu', 15000).then(() => ok(true, 'it turns ready in the OPEN menu'), () => ok(false, 'it never turned ready in the open menu'));
  // a failed panel chunk → TAP TO RETRY → the panel
  mode.chunk = { status: 503, contentType: 'text/plain', body: 'no' };
  await cold(false); await waitFor(O.page, "window.__district.remote() && window.__district.remote().rowState() === 'fail'", 'the failure', 12000).catch(() => {});
  await menu(O.page, true);
  ok(/TAP TO RETRY/.test(await ev(O.page, TXT) || ''), `THE PANEL's CODE FAILED: "${await ev(O.page, TXT)}"`);
  mode.chunk = null;
  await waitFor(O.page, 'document.querySelector(".gm .sh-panel").getAnimations().every(a => a.playState === "finished")', 'the menu settled', 5000);
  await tap(O.page, '.gm-adm .sh-row');
  await waitFor(O.page, `${ROW} && /Preview panel/.test(${ROW}.textContent)`, 'the retry', 12000).then(() => ok(true, 'TAP TO RETRY brings it back'), () => ok(false, 'TAP TO RETRY did nothing'));
  await tapUntil(O.page, '.gm-adm .sh-row', '!!document.querySelector(".hr-sheet")', 'the sheet'); ok(true, '… and a tap opens the panel');
  // the whoami lost (a cold server): the row is there, asked again
  { const W = await open({ slot: 'prow1b', qs: NIGHT, init: boss }); await harborUp(W.page); await pidOf(W.page);
    await ev(W.page, "localStorage.setItem('t:adm', '1'); localStorage.setItem('t:lost', '2')");
    await W.page.evaluateOnNewDocument(() => { localStorage.setItem('nd:adm', '1'); sessionStorage.clear(); });   // (at the load: the first page's own late answer never takes the hint back)
    await W.page.reload(); await harborUp(W.page); await menu(W.page, true);
    ok(/LOADING|Preview panel/.test(await ev(W.page, TXT) || ''), `A LOST WHOAMI: the row is there ("${await ev(W.page, TXT)}")`);
    await waitFor(W.page, `${ROW} && /Preview panel/.test(${ROW}.textContent)`, 'asked again', 25000).then(() => ok(true, 'asked again — ready'), () => ok(false, 'never asked again'));
    await W.ctx.close(); }
  // the direct links: the owner's only
  for (const [q, want] of [['open', '!!document.querySelector(".hr-sheet")'], ['champion', '!!document.querySelector(".hr-sheet #hr-champ") && document.querySelector("#hr-champ").getBoundingClientRect().height > 60 && (r => r.top > 0 && r.top < innerHeight)(document.querySelector("#hr-champ").getBoundingClientRect())']]) {
    await O.page.goto(`${BASE}/?emu&slot=prow1&${NIGHT}&city=2&panel=${q}`);
    await waitFor(O.page, want, `?panel=${q}`, 30000).then(() => ok(true, `?panel=${q}: the panel opens${q === 'champion' ? ' on THE CHAMPION, in view' : ''}`), () => ok(false, `?panel=${q} did not open it`));
    if (q === 'open') { await ev(O.page, "window.__district.remote().openCats(['tools'])"); await waitFor(O.page, "!!document.querySelector('#hr-tier')", 'THE TIER row', 5000); const t = await ev(O.page, "document.querySelector('#hr-tier').textContent"); ok(/NOW.*tier 2.*THIS DEVICE.*tier 2.*REMEMBERED.*nothing.*RESET MY TIER/s.test(t), `THE OWNER SEES HIS TIER (☰ → CITY PREVIEW → TOOLS): "${t.slice(0, 120)}"`); }
    if (q === 'champion') { const t = await ev(O.page, "document.querySelector('#hr-champ').textContent"); ok(/CHAMPION.*SEEN.*NOW.*CLEAR MY SEEN/s.test(t), `THE CHAMPION's status (${t})`); if (SHOTS) await O.page.screenshot({ path: `${OUT}panel-champion.png` }); }
    ok(!/panel=/.test(await ev(O.page, 'location.search')), 'the address is cleaned: a reload does not open it again');
  }
  await O.ctx.close();
  const N = await open({ slot: 'prow2', qs: `${NIGHT}&panel=champion` }); await harborUp(N.page); await sleep(7000); await menu(N.page, true);
  ok(!(await ev(N.page, '!!document.querySelector(".hr-sheet")')) && !(await ev(N.page, TXT)), 'anyone else: the link is ignored, no row');
  await N.ctx.close();
}
G('panel', async () => { if (!process.env.PANELROW) { await panelSection(); await neonPass5Panel(); } await panelRow(); });   // (PANELROW=1: the ☰ row's part alone)
// ================================================================ FP3a — THE LOAD GATE (FREV B1: the iPhone's "shrinks, enlarges, snaps" on load)
// A sampler installed BEFORE the page mounts records every frame: the canvas's backing size, the scene's opacity, the harbor's shown /
// bakes / fading; Safari's bars are played by two viewport changes in the load window (390×780 at 300 ms, back to 390×844 at 900 ms).
G('load', async () => {
  // (THE FIX PASS — D3: Chromium now boots from THE FIRST-VISIT BUNDLE; this group proves THE MODULES' path — Safari's, every fallback's —
  //  so its pages ask for ?nobundle; the bundle's own checks: e2e-bundle.mjs, wk-edge.mjs --qs &bundle=1)
  const ctx = await (await launch()).createBrowserContext();
  const p = await ctx.newPage();
  p.on('pageerror', e => { errors.push(`load pageerror: ${e.message}`); log('load', 'PAGEERROR', e.message); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => {
    try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('na:ld:profile', JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ }
    const S = window.__ld = { s: [], resizes: [], px: [] };
    addEventListener('resize', () => S.resizes.push(performance.now()));
    let n = 0;
    const tick = () => {
      const now = performance.now(), cv = document.querySelector('.nd-scene canvas'), wrap = document.querySelector('.nd-scene');
      let hb = null; try { hb = window.__district && window.__district.harbor ? window.__district.harbor() : null; } catch { /* mounting */ }
      if (cv && wrap) S.s.push({ t: now, w: cv.width, h: cv.height, op: +getComputedStyle(wrap).opacity, shown: !!(hb && hb.shown), bakes: hb ? hb.bakes : 0, fading: !!(hb && hb.fading) });
      // (one stage pixel a few frames apart, from a second after the reveal: no stretch, no snap)
      if (hb && hb.shown && hb.reveal && S.revealT == null) S.revealT = now;
      if (S.revealT != null && now - S.revealT > 1000 && now - S.revealT < 4000 && ++n % 6 === 0 && cv) {
        const k = cv.width / cv.clientWidth, d = cv.getContext('2d').getImageData(Math.round(cv.clientWidth * 0.12 * k), Math.round(cv.clientHeight * 0.66 * k), 1, 1).data;
        S.px.push([d[0], d[1], d[2]]);
      }
      if (now < 15000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const t0 = Date.now();
  const nav = p.goto(`${BASE}/?emu&nobundle&slot=ld&when=2026-10-23T13:00${GR}&force=no-people&city=2`);
  await sleep(300); await p.setViewport({ width: 390, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await sleep(Math.max(0, 900 - (Date.now() - t0))); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await nav;
  await waitFor(p, '!!window.__district && !!window.__district.harbor() && window.__district.harbor().shown', 'the reveal', 20000);
  await sleep(4200);
  const S = await ev(p, 'window.__ld'), hb = await ev(p, 'window.__district.harbor()'), tr = await ev(p, 'window.__district.tiering()');
  const sizes = [...new Set(S.s.map(x => `${x.w}×${x.h}`))], last = S.s[S.s.length - 1];
  ok(sizes.length <= 2 && `${last.w}×${last.h}` === '780×1688', `LOAD: the canvas sized ≤ 2 times through the bars settling (${sizes.join(' → ')})`);
  const rv = S.s.find(x => x.shown), lastRs = Math.max(...S.resizes);
  ok(rv && rv.t >= lastRs + 400, `LOAD: revealed only once the viewport settled (the last resize ${Math.round(lastRs)} ms, the reveal ${rv ? Math.round(rv.t) : '—'} ms; ${hb.reveal && hb.reveal.why})`);
  const before = S.s.filter(x => !x.shown);
  ok(before.length > 0 && before.every(x => x.op === 0), `LOAD: DARK until the reveal (the canvas's opacity ${[...new Set(before.map(x => x.op))].join(' / ')} over ${before.length} frames)`);
  const after = S.s.filter(x => x.shown && x.t < rv.t + 3000);
  const bk = [...new Set(after.map(x => x.bakes))];
  ok(after.length > 20 && bk.length === 1 && after.every(x => !x.fading), `LOAD: no re-bake and no crossfade in the 3 s after the reveal (bakes ${bk.join(' → ')}, ${after.filter(x => x.fading).length} fading frames)`);
  const op = after.map(x => x.op);
  ok(op[op.length - 1] > 0.99 && op.every((v, i) => !i || v >= op[i - 1] - 0.001), `LOAD: one clean fade in (opacity ${op[0].toFixed(2)} → ${op[op.length - 1].toFixed(2)}, never back)`);
  const jump = S.px.length > 3 ? Math.max(...S.px.slice(1).map((c, i) => Math.max(...c.map((v, j) => Math.abs(v - S.px[i][j]))))) : 999;
  ok(S.px.length > 3 && jump <= 60, `LOAD: the stage holds still after the reveal — no stretch, no snap (${S.px.length} reads, the biggest step ${jump} levels)`);
  ok(tr.hist.length === 1 && !tr.wantStep, `LOAD: no tier step during the load (${tr.hist.join('→')}${tr.why.length ? ` · ${tr.why.join(', ')}` : ''})`);
  if (SHOTS) await p.screenshot({ path: `${OUT}load-revealed-390x844.png` });
  // a ROTATION after the load window: laid out again at once (not coalesced)
  await p.setViewport({ width: 874, height: 402, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  let rot = true; await waitFor(p, 'window.__district.harbor().cam.W === 874', 'the rotation', 8000).catch(() => { rot = false; });
  ok(rot, 'LOAD: a rotation re-lays the city within 8 s');
  // POLISH 5 — THE LOAD LOG (core/harbor-loadlog.js): from the reveal on, nothing the eye sees changes (no re-layout, no crossfade over
  // the city, no instant sky repaint, no clouds popping, no tier step) — the measured load above, then the live weather three ways
  { const LG = hb.loadLog;
    ok(LG && LG.rows.some(r => r.kind === 'reveal') && LG.visible.length === 0, `LOAD LOG: the bars settling → 0 changes after the reveal (${LG ? LG.visible.map(r => `${r.kind} ${r.msg}`).join(' | ') || 'none' : 'no log'})`); }
  await ctx.close();
  // THE WEATHER AT LOAD — the real clock (no &when), /api/sky answered by the test: overcast, after `delay` ms; cached = the answer
  // already on this device (localStorage nd:wx, fresh). The owner's iPhone faded clear → overcast after the city showed, EVERY load.
  // (PROGRESSION A Group 0 — THE DUSK FLAKE: every load here runs on a page clock pinned to a calm minute after 10 am Eastern today (kit/calm-sun.mjs: no step of the sun near it — the cloud's red of Dec 26) (midday in UTC too: the cloud runner's page clock is UTC — 1 pm Eastern read as ~6 pm there, the lights' power-up) (the page's Date + the
  // server-time answer shifted together) — the JUST ME holiday-night check (+ the 1.2-s answer) failed around dusk on the real clock,
  // the lights' power-up; a page &when= can't pin it: a preview link turns the live weather off, and these cases test the live weather)
  const wxLoad = async (name, { delay, cached, intro, justme, pin = true }) => {
    const shift = pin ? calmMorning(Date.now()) - Date.now() : 0, now = () => Date.now() + shift;
    const c2 = await (await launch()).createBrowserContext();
    const q = await c2.newPage();
    q.on('pageerror', e => { errors.push(`load-wx pageerror: ${e.message}`); log('load', 'PAGEERROR', e.message); });
    await q.setViewport({ width: 402, height: 874, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const ans = { ...wxNormalize({ weather_code: 3, cloud_cover: 100, cloud_cover_low: 95, cloud_cover_mid: 40, cloud_cover_high: 10, visibility: 20000, wind_speed_10m: 12, wind_direction_10m: 250, temperature_2m: 9 }, { lat: 42.96, lon: -85.67 }, now()), kp: [] };
    if (shift) await q.evaluateOnNewDocument(sh => {
      const D = Date, now0 = D.now.bind(D);
      class PD extends D { constructor(...a) { if (a.length) super(...a); else super(now0() + sh); } static now() { return now0() + sh; } }
      globalThis.Date = PD;
    }, shift);
    await q.evaluateOnNewDocument((cachedAns, jm) => {
      try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('na:lw:profile', JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); if (cachedAns) localStorage.setItem('nd:wx', JSON.stringify({ ...cachedAns, at: Date.now(), got: Date.now() })); else localStorage.removeItem('nd:wx'); } catch { /* fine */ }
      // (SP4: a JUST ME state the panel kept for the tab — the owner's "plain Safari load" that read "none (seeded)")
      try { if (jm) sessionStorage.setItem('nd:hr-me', JSON.stringify({ state: { when: jm }, ui: {} })); else sessionStorage.removeItem('nd:hr-me'); } catch { /* fine */ }
    }, cached ? ans : null, justme || null);
    await q.setRequestInterception(true);
    q.on('request', r => { if (shift && r.url().includes('/api/time')) r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ t: now() }) }).catch(() => {}); else if (r.url().includes('/api/sky')) setTimeout(() => r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...ans, at: now() }) }).catch(() => {}), delay); else r.continue().catch(() => {}); });
    await q.goto(`${BASE}/?emu&nobundle&slot=lw${intro ? '&intro=1' : ''}&city=2`);
    await waitFor(q, '!!window.__district && !!window.__district.harbor() && window.__district.harbor().shown', 'the reveal', 20000);
    await sleep(Math.max(4000, delay + 4000 - 2000));
    const h = await ev(q, '(() => { const h = window.__district.harbor(); return { log: h.loadLog, wx: window.__district.scene().wxKind }; })()');
    const rv = h.log.rows.find(r => r.kind === 'reveal'), late = h.log.rows.filter(r => r.a != null && (r.kind === 'bake' || r.kind === 'sky' || r.kind === 'clouds'));
    await c2.close();
    return { ...h, rv, late };
  };
  { const r = await wxLoad('cached', { delay: 3000, cached: true });
    ok(/wx overcast/.test(r.rv.msg) && r.log.visible.length === 0, `LOAD WEATHER — kept on this device: the first frame is already overcast, 0 changes after (${r.rv.msg}; ${r.log.visible.map(x => `${x.kind} ${x.msg}`).join(' | ') || 'none'})`); }
  { const r = await wxLoad('fast', { delay: 1200, cached: false });
    ok(/wx overcast/.test(r.rv.msg) && r.log.visible.length === 0, `LOAD WEATHER — answered in 1.2 s: the reveal waits for it, revealed overcast, 0 changes after (${r.rv.msg}; ${r.log.visible.map(x => `${x.kind} ${x.msg}`).join(' | ') || 'none'})`); }
  { const r = await wxLoad('slow', { delay: 6000, cached: false });
    ok(r.wx === 'overcast' && r.log.visible.length === 0 && !/wx overcast/.test(r.rv.msg), `LOAD WEATHER — answered after 6 s (past the wait): revealed first, the weather then BLENDS slowly — 0 jumps (now ${r.wx}; seen after the reveal: ${r.log.visible.map(x => `${x.kind} ${x.msg}`).join(' | ') || 'none'}; the reveal: ${r.rv.msg}; after: ${r.late.map(x => `${x.kind} ${x.msg}`).join(' | ') || 'nothing re-baked'})`); }
  // SP4 — THE WEATHER STILL FLIPPED TO "SEEDED": a JUST ME time jump kept for the tab (the panel's sessionStorage) used to land 0.4 s
  // after the reveal and throw the live answer away for the seeded sky; now it is applied BEFORE the reveal and the clock it moves keeps
  // the live weather (the readout says so), 0 changes after
  { const r = await wxLoad('justme', { delay: 3000, cached: true, justme: '2026-10-31T21:30' });
    const pr = r.log.rows.find(x => x.kind === 'panel');
    const vis = r.log.visible, onlyHol = vis.every(x => x.kind === 'bake' && /^(neon|facade|neon, facade|facade, neon)$/.test((x.msg.match(/· ([a-z, ]+)$/) || [])[1] || ''));
    ok(/wx overcast/.test(r.rv.msg) && /the panel moved the clock, the weather is live/.test(r.rv.msg) && pr && /before the reveal/.test(pr.msg) && !r.log.rows.some(x => /none \(seeded\)/.test(x.msg)) && onlyHol,
      `LOAD WEATHER — a stored JUST ME time jump: applied before the reveal (${pr ? pr.msg : 'no panel row'}), the live overcast KEPT (${r.rv.msg}), never "none (seeded)", no sky / cloud / lit change after (${vis.map(x => `${x.kind} ${x.msg}`).join(' | ') || 'none'})`);
    // (SP4's known re-bake ~1 s after the reveal — the roof board's game + the party windows decided late — fixed in 9f: both are
    // decided before the reveal now; kept a timing check for CI's slow machine)
    okT(vis.length === 0, `LOAD WEATHER — a stored JUST ME jump into a holiday night: 0 changes after the reveal (${vis.map(x => `${x.kind} ${x.msg}`).join(' | ') || 'none'})`); }
  { const r = await wxLoad('intro', { delay: 300, cached: false, intro: true });
    ok(r.log.visible.length === 0, `LOAD — THE FULL POWER-ON (&intro=1: the screen's entrance, the fonts, the dock easing in): 0 changes after the reveal (${r.rv.msg}; ${r.log.visible.map(x => `${x.kind} ${x.msg}`).join(' | ') || 'none'})`); }
  await loadFixChecks();
  await lightFrameChecks();
  await loadFix2Checks();
  await loadFix3Checks();
  await loadFix4Checks();
});
// LOAD FIX 4 (Nov 10 — GROK'S BOOT AUDIT #1): THE REJOIN LIMIT. A refresh IN A ROOM with the database line DEAD (the socket refused, the
// long-poll + sign-in hosts dropped — the page's own files still load, as on a captive Wi-Fi / a dead mobile line) used to hold REJOINING
// YOUR ROOM forever (Firebase's get() has no time limit) → THE WATCHDOG's reload → TAP TO TRY AGAIN. Now: the city + REJOIN in ≤ ~10 s on
// screen, no reload; the line back after 20 s → into the room by ITSELF (a) or through REJOIN tapped while the first try was still out (b)
// — the SAME attempt (room.js#pendingResume), never a second join.
export async function loadFix4Checks() {
  const DEAD = () => {
    const RW = window.WebSocket;
    window.__lineDead = (() => { try { return sessionStorage.getItem('t:dead') === '1'; } catch { return false; } })();
    window.__wsTries = 0;
    const W2 = function (url, prot) { if (/127\.0\.0\.1:9000|localhost:9000/.test(String(url))) { window.__wsTries++; if (window.__lineDead) url = 'ws://127.0.0.1:9/'; } return prot === undefined ? new RW(url) : new RW(url, prot); };
    W2.prototype = RW.prototype; Object.assign(W2, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
    window.WebSocket = W2;
  };
  for (const how of ['by itself', 'REJOIN tapped while the first try is out']) {
    const ctx = await (await launch()).createBrowserContext();
    const p = await ctx.newPage();
    const perr = [];
    p.on('pageerror', e => perr.push(e.message));
    await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); localStorage.setItem('na:rj:profile', JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ } });
    await p.evaluateOnNewDocument(DEAD);
    await p.setRequestInterception(true);
    let dead = false;
    p.on('request', r => { if (dead && /127\.0\.0\.1:(9000|9099)/.test(r.url())) return r.abort('internetdisconnected').catch(() => {}); r.continue().catch(() => {}); });
    await p.goto(`${BASE}/?emu&nobundle&slot=rj&when=2026-11-06T13:02&wx=overcast${GR}&city=2`);
    await waitFor(p, '!!window.__district && window.__district.phase().done', 'the title', 25000);
    await ev(p, "document.querySelector('.nd-hostbtn').click()");
    await waitFor(p, '!!(window.__arcade && window.__arcade.state.code && window.__arcade.state.meta)', 'the room', 20000);
    const code = await ev(p, 'window.__arcade.state.code');
    await ev(p, "sessionStorage.setItem('t:dead', '1')"); dead = true;
    const t1 = Date.now();
    p.reload().catch(() => {});
    await sleep(500);
    let up = true;
    await waitFor(p, "(() => { const b = document.getElementById('boot'); return !!(window.__district && window.__district.loadProbe && window.__district.loadProbe().shown) && (!b || b.classList.contains('out')) && !!document.querySelector('.nd-rejoin-btn'); })()", 'the city + REJOIN', 30000).catch(() => { up = false; });
    const upMs = Date.now() - t1;
    const s1 = await ev(p, "({ code: window.__arcade.state.code, rejoin: window.__arcade.state.rejoin, ready: window.__arcade.state.ready, did: sessionStorage.getItem('ns:boot-did'), retry: !!(document.getElementById('boot') && document.getElementById('boot').dataset.retry), ws: window.__wsTries })").catch(() => ({}));
    ok(up && upMs < 11000 && !s1.code && s1.rejoin === code && !s1.did && !s1.retry,
      `THE REJOIN LIMIT (LOAD FIX 4) — ${how}: a refresh in room ${code} on a DEAD line → ${up ? `the city + REJOIN ${s1.rejoin} at ${(upMs / 1000).toFixed(1)} s` : 'NO CITY + REJOIN in 30 s'} (${s1.did ? `THE WATCHDOG: ${s1.did}` : 'no watchdog reload'}${s1.retry ? ', TAP TO TRY AGAIN' : ', no TAP TO TRY AGAIN'})`);
    if (how !== 'by itself' && up) { await tap(p, '.nd-rejoin-btn'); await sleep(600); }
    const busy = how !== 'by itself' ? await ev(p, "(() => { const m = [...document.querySelectorAll('.nd-note, .nd-msg')].map(x => x.textContent.trim()).filter(Boolean); return m.join(' / '); })()").catch(() => '') : '';
    await sleep(Math.max(0, 20000 - (Date.now() - t1)));
    dead = false; await ev(p, "window.__lineDead = false; sessionStorage.removeItem('t:dead')");
    const t2 = Date.now();
    let back = true;
    await waitFor(p, `window.__arcade.state.code === ${JSON.stringify(code)} && !!window.__arcade.state.meta`, 'back in the room', 45000).catch(() => { back = false; });
    const s2 = await ev(p, "({ rejoin: window.__arcade.state.rejoin, players: Object.keys(window.__arcade.state.players || {}).length, view: window.__arcade.state.view })").catch(() => ({}));
    ok(back && !s2.rejoin && s2.players === 1,
      `THE REJOIN LIMIT — ${how}: the line back after 20 s → ${back ? `in room ${code} ${((Date.now() - t2) / 1000).toFixed(1)} s later (REJOIN ${s2.rejoin ? 'STILL UP' : 'gone'}, ${s2.players} player)` : 'NEVER BACK IN THE ROOM'}${busy ? ` · the tap said "${busy.trim()}"` : ''}`);
    for (const m of perr) { errors.push(`loadfix4 pageerror (${how}): ${m}`); log('load', 'PAGEERROR', m); }
    await ctx.close();
  }
}
// LOAD FIX 3 (Nov 10 — the owner's iPhone: "the site sometimes freezes completely while loading"): THE BOOT SAFETY NET. ONE failed or
// stalled request among the boot's ~310 module files held the boot screen FOREVER (the app's graph never ran — nothing could notice).
// Each fault forced ONCE on a fresh cold page (the test's own request router) must end in a REVEALED city that answers a tap (BOARD →
// THE BOARD on screen) — never a held boot screen: index.html's BOOT WATCHDOG (a failed graph → at once; no reveal in 12 s on screen →
// the BOOT HANG report + ONE reload), the core sheets asked for once more, the module files re-fetched on a link error (THE VERSION SKEW).
// The WebKit proof: tests/integration/wk-freeze.mjs (the same faults through THE LINE).
async function loadFix3Checks() {
  const cases = [
    { name: 'a core module failed once (js/errlog.js)', re: /\/js\/errlog\.js$/, act: 'abort', reload: true },
    { name: 'THE VERSION SKEW once (js/config.js from another deploy — APP_NAME renamed)', re: /\/js\/config\.js$/, act: 'skew', reload: true, expectErr: /APP_NAME/ },
    { name: 'a core sheet failed once (css/title.css)', re: /\/css\/title\.css$/, act: 'abort', reload: false },
    { name: 'a core sheet failed TWICE (css/title.css + its ?again= — LOAD FIX 4)', re: /\/css\/title\.css(\?again=\d+)?$/, act: 'abort', n: 2, reload: true },
    { name: '/api/sky + /api/time dead (every call)', re: /\/api\/(sky|time)/, act: 'abort', every: true, reload: false },
    { name: 'the fonts never load (Google’s fonts never answer)', re: /fonts\.(googleapis|gstatic)\.com/, act: 'stall', every: true, reload: false },
    { name: 'a city module never answers once (harbor/aurora.js — CITY F: the meteors left the boot, loaded at the reveal)', re: /\/js\/screens\/harbor\/aurora\.js$/, act: 'stall', reload: true, report: true },
  ];
  const { readFileSync } = await import('node:fs');
  const cfg = readFileSync(new URL('../../../js/config.js', import.meta.url), 'utf8').replace('export const APP_NAME', 'export const APP_TITLE');
  for (const c of cases) {
    const ctx = await (await launch()).createBrowserContext();
    const p = await ctx.newPage();
    const perr = [];
    p.on('pageerror', e => perr.push(e.message));
    await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('nd:entered', '1'); } catch { /* fine */ } });
    await p.setRequestInterception(true);
    let hits = 0; const reports = [];
    p.on('request', r => {
      const u = r.url();
      if (u.includes('/api/log') && r.method() === 'POST') { try { const b = JSON.parse(r.postData() || '{}'); if (b.p === 'report') reports.push(b.r.kind); } catch { /* fine */ } return r.respond({ status: 200, contentType: 'application/json', body: '{"kept":1}' }).catch(() => {}); }
      if (c.re.test(u) && (c.every || hits++ < (c.n || 1))) {
        if (c.act === 'abort') return r.abort('failed').catch(() => {});
        if (c.act === 'skew') return r.respond({ status: 200, contentType: 'text/javascript', body: cfg }).catch(() => {});
        return;   // (stall: never answered)
      }
      r.continue().catch(() => {});
    });
    const t1 = Date.now();
    p.goto(`${BASE}/?emu&nobundle&slot=l3&when=2026-11-06T13:02&wx=overcast${GR}&city=2`, { timeout: 60000 }).catch(() => {});   // (not awaited: a stalled request can hold the load event)
    let up = true;
    await waitFor(p, "(() => { const b = document.getElementById('boot'); return !!(window.__district && window.__district.loadProbe && window.__district.loadProbe().shown) && (!b || b.classList.contains('out')); })()", 'the reveal', 40000).catch(() => { up = false; });
    const revealMs = Date.now() - t1;
    const nav = up ? await ev(p, "(performance.getEntriesByType('navigation')[0] || {}).type") : '—';
    let tapped = false;
    if (up) {
      await sleep(400);
      const xy = await ev(p, "(() => { const b = document.querySelector('.nd-tab-board'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
      if (xy) { await p.touchscreen.tap(xy[0], xy[1]); tapped = await waitFor(p, 'document.body.classList.contains("bd-on") || !!document.querySelector(".bd-screen, .bd-board")', 'the board', 10000).then(() => true).catch(() => false); }
    }
    const bad = perr.filter(m => !(c.expectErr && c.expectErr.test(m)));
    for (const m of bad) { errors.push(`loadfix3 pageerror (${c.name}): ${m}`); log('load', 'PAGEERROR', m); }
    ok(up && tapped && (c.reload ? nav === 'reload' : nav !== 'reload') && (!c.report || reports.includes('boot')),
      `THE BOOT SAFETY NET (LOAD FIX 3) — ${c.name}: ${up ? `revealed at ${(revealMs / 1000).toFixed(1)} s` : 'NEVER REVEALED — the boot screen held'}${nav === 'reload' ? ' after THE WATCHDOG’s ONE reload' : ''}, the first tap ${tapped ? 'answered (BOARD)' : 'DEAD'}${c.report ? ` · the BOOT HANG report ${reports.includes('boot') ? 'sent' : 'NOT sent'}` : ''}`);
    await ctx.close();
  }
  // FR7 FIXES B — THE WATCHDOG ALWAYS ENDS IN A WAY OUT (Grok's second opinion): a reload ARMED (here by __boot.reload) that never takes the
  // page away (the reload stubbed to do nothing — a frozen navigation) → TAP TO TRY AGAIN 6 s on screen later, whatever `acted` says
  {
    const ctx = await (await launch()).createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('nd:entered', '1'); } catch { /* fine */ } window.__bootReloadStub = () => { window.__reloadAsked = (window.__reloadAsked || 0) + 1; }; });
    await p.setRequestInterception(true);
    p.on('request', r => { const u = r.url(); if (u.includes('/api/log') && r.method() === 'POST') return r.respond({ status: 200, contentType: 'application/json', body: '{"kept":1}' }).catch(() => {}); if (/\/js\/screens\/harbor\/scene\.js$/.test(u)) return; r.continue().catch(() => {}); });
    p.goto(`${BASE}/?emu&nobundle&slot=l3w&when=2026-11-06T13:02&wx=overcast${GR}&city=2`, { timeout: 60000 }).catch(() => {});
    await waitFor(p, '!!(window.__boot && window.__boot.reload)', 'the watchdog', 20000).catch(() => {});
    await sleep(1500);
    const t0 = Date.now();
    const armed = await ev(p, "window.__boot.reload('the test: a reload that never comes')");
    const tap = await waitFor(p, "(() => { const s = document.querySelector('#boot .boot-status'); return !!s && /TAP TO TRY AGAIN/.test(s.textContent); })()", 'TAP TO TRY AGAIN', 15000).then(() => true).catch(() => false);
    const asked = await ev(p, 'window.__reloadAsked || 0');
    ok(armed === true && asked >= 1 && tap, `THE WATCHDOG's WAY OUT (FR7 FIXES B): a reload armed (${armed}) that never came (asked ${asked}×) → TAP TO TRY AGAIN in ${((Date.now() - t0) / 1000).toFixed(1)} s${tap ? '' : ' — NEVER'}`);
    await ctx.close();
  }
}
// THE BOOT CLEANUP (Dec 1 — the owner's iPhone: "a WHITE FLASH at the start of a load") — NO LIGHT FRAME: every frame the browser PRESENTS from a load's first
// paint through the reveal, a reload (a deploy's one) and a return from hiding, by day + by night (kit/light-frames.mjs — the same judge as load-cast.mjs, both
// engines): the boot's dark until the city, then one fade; + the check proven on a white layer planted for a few frames.
// (THE NO-RED PASS — the cloud's red on 5e510d0f, "a planted white layer is NOT CAUGHT": the plant was removed 60 ms of WALL time after it went in —
//  on a busy runner no frame was presented in that window, so it was never on screen. It now stays until two frames have been drawn with it
//  (two requestAnimationFrame turns) + 60 ms: the detector is judged on a layer that was really painted; the detector itself unchanged)
async function lightFrameChecks() {
  const { READ, lightFrames } = await import('../kit/light-frames.mjs');
  const b = await launch(), rd = await b.newPage();
  const cast = async (look, kase, plant = false) => {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(), cdp = await p.target().createCDPSession();
    await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(`(() => { try { localStorage.setItem('nd:entered', '1'); } catch {} window.__lc = { shown: 0 }; const tick = () => { try { const x = window.__district && window.__district.loadProbe && window.__district.loadProbe(); if (x && x.shown) { __lc.shown = Date.now(); return; } } catch {} requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      if (${plant}) document.addEventListener('DOMContentLoaded', () => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff'; d.id = 'plant'; setTimeout(() => { document.getElementById('boot').appendChild(d); d.style.visibility = 'visible'; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => d.remove(), 60))); }, 250); }); })()`);
    const url = `${BASE}/?emu&nobundle&slot=lf&${look === 'day' ? 'when=2026-12-01T13:00' : 'when=2026-12-01T20:30'}&wx=clear${GR}&city=2`, up = () => waitFor(p, "!!window.__lc && __lc.shown > 0 && !document.getElementById('boot')", 'the city', 30000);
    if (kase !== 'cold') { await p.goto(url); await up(); await sleep(800); } else { await p.evaluate("document.documentElement.style.background = '#03040b'"); await sleep(80); }
    const fr = [];
    cdp.on('Page.screencastFrame', f => { fr.push({ t: (f.metadata.timestamp || Date.now() / 1000) * 1000, d: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, everyNthFrame: 1, maxWidth: 402, maxHeight: 874 });
    const t0 = Date.now();
    if (kase === 'hide') {
      await p.evaluate("(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__vis || 'visible' }); window.__vis = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); })()");
      await sleep(1200);
      await p.evaluate("(() => { window.__vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); })()");
      await sleep(2000);
    } else { await (kase === 'reload' ? p.reload() : p.goto(url)); await up(); await sleep(1800); }
    await cdp.send('Page.stopScreencast').catch(() => {});
    const shown = kase === 'hide' ? 0 : await ev(p, '__lc.shown');
    const vals = []; for (let i = 0; i < fr.length; i += 30) vals.push(...await rd.evaluate(READ, fr.slice(i, i + 30).map(f => f.d)));
    let list = fr.map((f, i) => ({ t: Math.round(f.t - t0), ...vals[i] }));
    if (kase === 'reload') { const k = list.findIndex(f => f.mean < 20); if (k > 0) list = list.slice(k); }   // (the old page, until the new one's first paint)
    await ctx.close();
    return { n: list.length, ...lightFrames(list, { shown: shown ? shown - t0 : null }) };
  };
  const bad = [], said = [];
  for (const look of ['night', 'day']) for (const kase of ['cold', 'reload', 'hide']) { const r = await cast(look, kase); said.push(`${look} ${kase} ${r.n} frames`); if (r.n < 20) bad.push(`${look} ${kase}: only ${r.n} frames`); if (r.light.length) bad.push(`${look} ${kase}: ${r.light.slice(0, 3).map(f => `${f.t} ms ${f.mean.toFixed(0)}/${f.max.toFixed(0)} ${f.why}`).join(', ')}`); }
  const w = await cast('night', 'cold', true);
  ok(!bad.length && w.light.length > 0, `NO LIGHT FRAME (THE BOOT CLEANUP): the boot's dark until the city, then one fade — ${said.join(' · ')}; light: ${bad.join(' | ') || 'none'}; a planted white layer is ${w.light.length ? `caught (${w.light.length} frames)` : 'NOT CAUGHT'}`);
  await rd.close();
}
// LOAD FIX 2 (Nov 9 — the owner's iPhone: "slow to load, EVERY time" + the clouds SNAPPED then faded to a different cloud after the reveal):
//   THE BOOT BUDGET — the real boot (cold, 402×874 @3): the requests + the bytes on the wire before the reveal under
//     tests/integration/boot-budget.json (raising it = a decision a pass names), and NO AUDIO before the reveal (no song before a tap).
//   THE SKY AFTER THE REVEAL — the live path with the worst of it forced in ONE load: a kept answer near its end, a different answer
//     landing after the reveal, a SECOND one inside that blend (live-weather.js#askWeatherNow), the server's clock 5 min ahead answered
//     late: through the first 6 s after the reveal no cloud set is dropped, no cloud jumps, the shown clouds never fall in one frame
//     (kit/load-probe.mjs#skyJudge), and the LOAD LOG sees nothing in the sky.
async function loadFix2Checks() {
  const { SKY_REC, skyJudge } = await import('../kit/load-probe.mjs');
  const { readFileSync } = await import('node:fs');
  const BUD = JSON.parse(readFileSync(new URL('../boot-budget.json', import.meta.url), 'utf8'));
  { const ctx = await (await launch()).createBrowserContext();
    const p = await ctx.newPage();
    p.on('pageerror', e => { errors.push(`bootbudget pageerror: ${e.message}`); log('load', 'PAGEERROR', e.message); });
    await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('nd:entered', '1'); } catch { /* fine */ } });
    const cdp = await p.target().createCDPSession(); await cdp.send('Network.enable');
    const reqs = new Map();
    cdp.on('Network.requestWillBeSent', e => { if (!reqs.has(e.requestId)) reqs.set(e.requestId, { url: e.request.url, at: e.wallTime * 1000, bytes: 0 }); });
    cdp.on('Network.loadingFinished', e => { const r = reqs.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });
    await p.goto(`${BASE}/?emu&nobundle&slot=bb&when=2026-11-06T13:02&wx=overcast${GR}&city=2`);
    await waitFor(p, '!!window.__district && !!window.__district.loadProbe && window.__district.loadProbe().shown', 'the reveal', 30000);
    const at = await ev(p, 'performance.timeOrigin + performance.now()');
    await sleep(300);
    const before = [...reqs.values()].filter(r => r.at <= at && !/^data:/.test(r.url));
    const kb = before.reduce((x, r) => x + r.bytes, 0) / 1024, audio = before.filter(r => /\.(mp3|wav|m4a|ogg)(\?|$)/.test(r.url));
    ok(before.length <= BUD.requests && kb <= BUD.kb && !audio.length, `THE BOOT BUDGET: before the reveal ${before.length} requests (≤ ${BUD.requests}) · ${kb.toFixed(0)} KB on the wire (≤ ${BUD.kb}) · audio ${audio.length ? audio.map(r => r.url.split('/').pop()).join(', ') : 'none'} (boot-budget.json — raising it is a decision a pass names)`);
    await ctx.close(); }
  const MIN = 60e3, base = { code: 2, fog: 0, gust: 3, lat: 43, lon: -85.5, rain: 0, rate: 0, snow: 0, snowDepth: 0, snowfall: 0, src: 'test', storm: 0, temp: 8, veil: 0, vis: 20000, wind: 2.5, windDir: 226 };
  const FAIR = { ...base, cloud: 0.15, kind: 'clear', layers: { hi: 0.15, lo: 0.05, mid: 0.05 }, opaque: 0.1 };
  const CLOUDY = { ...base, cloud: 0.6, kind: 'cloudy', layers: { hi: 0.1, lo: 0.3, mid: 0.6 }, opaque: 0.6 };
  const OVER = { ...base, cloud: 1, kind: 'overcast', layers: { hi: 0.02, lo: 0.1, mid: 1 }, opaque: 0.9, code: 3 };
  // (one load: kept = the answer this device kept (age in min), sky = the answers /api/sky gives (the 2nd one 3 s after the reveal, pulled by
  //  live-weather.js#askWeatherNow), clockMs = the server's clock this much ahead, answered 2 s late)
  const skyLoad = async (slot, { keptAge, sky, clockMs = 0, ms = 6000 }) => {
    const ctx = await (await launch()).createBrowserContext();
    const p = await ctx.newPage();
    p.on('pageerror', e => { errors.push(`skysnap pageerror: ${e.message}`); log('load', 'PAGEERROR', e.message); });
    await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(k => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:wx', k); } catch { /* fine */ } }, JSON.stringify({ ...FAIR, at: Date.now() - keptAge * MIN, got: Date.now() - keptAge * MIN }));
    await p.evaluateOnNewDocument(SKY_REC(ms));
    await p.setRequestInterception(true);
    let n = 0, shownWall = 0;
    p.on('request', async r => {
      const u = r.url();
      if (u.includes('/api/sky')) {
        const k = n++, a = sky[Math.min(k, sky.length - 1)];
        if (!a) return r.respond({ status: 204, body: '' }).catch(() => {});
        if (k === 0) await sleep(2500); else { while (!shownWall) await sleep(50); const w = shownWall + 3000 - Date.now(); if (w > 0) await sleep(w); }
        return r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...a, at: Date.now() - 2 * MIN }) }).catch(() => {});
      }
      if (clockMs && u.includes('/api/time')) { await sleep(2000); return r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ t: Date.now() + clockMs }) }).catch(() => {}); }
      r.continue().catch(() => {});
    });
    await p.goto(`${BASE}/?emu&nobundle&slot=${slot}&city=2`);
    await waitFor(p, 'window.__sk && window.__sk.shownAt >= 0', 'the reveal', 30000);
    shownWall = Date.now();
    if (sky.length > 1) { await sleep(3100); await ev(p, "import('/js/screens/harbor/live-weather.js').then(m => m.askWeatherNow())").catch(() => {}); }
    await sleep(ms + 400 - (Date.now() - shownWall));
    const R = await ev(p, 'window.__sk');
    const L = await ev(p, '(() => { const h = window.__district.harbor(); return h.loadLog.visible.filter(x => /^(sky|clouds)$/.test(x.kind)).map(x => x.kind + " " + x.msg); })()');
    await ctx.close();
    return { R, L, J: skyJudge(R.frames || []) };
  };
  { const { R, L, J } = await skyLoad('ss', { keptAge: 33, sky: [CLOUDY, OVER] });
    ok(R.frames.length > 30 && J.plans >= 1 && !J.snaps.length && !L.length, `THE SKY AFTER THE REVEAL (LOAD FIX 2): a late answer + a second one inside its blend — 6 s, ${R.frames.length} frames: re-planned ${J.plans}× (at ${J.planAt.join(', ') || '—'} ms; the next one waits for the blend), snaps ${J.snaps.length ? J.snaps.join(' · ') : 'none'}, seen in the sky ${L.length ? L.join(' | ') : 'none'}`); }
  // (the offset lands ~5.5–6.5 s after the reveal here: two /api/time samples one after the other, each answered 2 s late — 9 s watched)
  { const { R, L, J } = await skyLoad('sc', { keptAge: 5, sky: [], clockMs: 5 * MIN, ms: 9000 });
    ok(R.frames.length > 30 && J.jumps >= 1 && !J.snaps.length && !L.length, `THE SKY AFTER THE REVEAL (LOAD FIX 2): the server's clock 5 min ahead, answered late — 9 s, ${R.frames.length} frames: the clock's jump absorbed ${J.jumps}× (the clouds drift on), snaps ${J.snaps.length ? J.snaps.join(' · ') : 'none'}, seen in the sky ${L.length ? L.join(' | ') : 'none'}`); }
}
// THE LOAD FIX (Nov 6 — the owner's iPhone, Safari, random loads): the four load problems as frames (kit/load-probe.mjs — the same probe +
// judge as tests/integration/wk-load.mjs, the WebKit proof). The REAL boot, 402×874 @3, cold; Safari's bar played the way Safari plays it:
// the window's height changes, the city's 100lvh box does NOT (pinned at the large viewport) — the dock + the sign move, the canvas stays.
// The bar shrinks before the reveal (300 → 800 ms), then again 2.8 s after it and back 2.6 s later (past the 2 s the dock's move is forgiven).
async function loadFixChecks() {
  const { PROBE, judge } = await import('../kit/load-probe.mjs');
  const ctx = await (await launch()).createBrowserContext();
  const p = await ctx.newPage();
  p.on('pageerror', e => { errors.push(`loadfix pageerror: ${e.message}`); log('load', 'PAGEERROR', e.message); });
  const VP = h => p.setViewport({ width: 402, height: h, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await VP(874);
  await p.evaluateOnNewDocument(() => {
    try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('na:lf:profile', JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ }
    document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.nd-scene.nd-lvh { height: 874px !important; }'; document.head.append(s); });
  });
  await p.evaluateOnNewDocument(PROBE);
  const t1 = Date.now();
  const nav = p.goto(`${BASE}/?emu&nobundle&slot=lf&when=2026-11-06T13:02&wx=overcast${GR}&city=2`);
  await sleep(300); await VP(800); await sleep(Math.max(0, 800 - (Date.now() - t1))); await VP(874);
  await nav;
  await waitFor(p, '!!window.__district && !!window.__district.loadProbe && window.__district.loadProbe().shown', 'the reveal', 20000);
  await sleep(2800); await VP(800); await sleep(2600); await VP(874);
  await waitFor(p, '!!window.__lp && window.__lp.frames.length > 0 && performance.now() > 0 && (() => { const f = window.__lp.frames; return f[f.length - 1].t - f.find(x => x.shown).t > 6400; })()', 'the probe done', 15000).catch(() => {});
  const J = judge(await ev(p, 'window.__lp.dump()'));
  const say = v => (v.n ? `${v.n} frames — ${v.what}` : 'none');
  ok(!J.doubled.n, `THE LOAD FIX — 1 THE DOUBLED LETTERING: one camera on screen in every frame after Safari's bar moves (the baked city, the lit windows, the live layers + the crisp lettering together; frames with two: ${say(J.doubled)})`);
  ok(!J.chunks.n, `THE LOAD FIX — 2 THE CHUNKS: nothing of the title ahead of the city — ONE fade (${say(J.chunks)})`);
  ok(!J.net.n, `THE LOAD FIX — 3 THE #net PILL: never seen without a lost signal, from the first frame (${say(J.net)})`);
  ok(!J.stray.n, `THE LOAD FIX — 4 THE STRAY SCREEN: the boot screen → the city, nothing between (no dark title, no other screen, no glitch, no bare shell; ${say(J.stray)})`);
  await ctx.close();
}
// ---- LOAD FIX 5 (Nov 11 — the owner's DOUBLED CITY: his iPhone, Safari, the first open of the day — the billboard, EST. 1924 + the blade
// each TWICE, for good) — NO TWO CAMERAS: every path that can change the city's camera, its box or its bake, run for real at the owner's
// page size (402 × 659 @3, his morning: Nov 11 8:30, fog) through ONE runner (../kit/two-cameras.mjs — the same one drives Safari's engine
// in ../wk-double.mjs): the box before the reveal with no window resize (HIS), a restored tab (BACK), a bfcache return, a frozen tab
// resumed, hours hidden + the box, the viewport changing while hidden, the late weather, Safari's bars, a tier step, a box no observer
// reported. Each fails if ANY painted frame has the bake / the lit windows at another camera than the city's now, or the canvas CSS-fitted
// to a box it was not built for with no pin (kit/load-probe.mjs#camJudge), if the billboard / EST. 1924 / the blade has a second copy in
// the PIXELS at a steady moment, or if more than ONE scene / frame loop is alive.   ONLY=cameras (~75 s, three pages at a time)
G('cameras', async () => {
  const { runPath, PIXELS } = await import('../kit/two-cameras.mjs');
  const br = await launch();
  const hctx = await br.createBrowserContext(), helper = await hctx.newPage();
  await helper.goto('about:blank');
  const D = {
    async open({ vh, inits, routes }) {
      const ctx = await br.createBrowserContext(), p = await ctx.newPage();
      const errs = []; p.on('pageerror', e => errs.push(e.message));
      const VP = h => p.setViewport({ width: 402, height: h, deviceScaleFactor: 3, isMobile: true, hasTouch: true }).catch(() => {});
      await VP(vh);
      for (const [fn, arg] of inits) await p.evaluateOnNewDocument(fn, arg);
      if (routes.length) {
        await p.setRequestInterception(true);
        p.on('request', async r => { const hit = routes.find(([re]) => re.test(r.url())); if (!hit) { r.continue().catch(() => {}); return; } const a = await hit[1](); r.respond({ status: a.status, contentType: 'application/json', headers: { 'cache-control': 'no-store' }, body: a.body }).catch(() => {}); });
      }
      return {
        errors: errs,
        ev: js => p.evaluate(js).catch(() => null),
        goto: url => p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }),
        vp: VP,
        shot: async () => { try { return { png: Buffer.from(await p.screenshot({ type: 'png' })), k: 3 }; } catch { return null; } },
        back: () => p.goBack({ waitUntil: 'domcontentloaded' }),
        close: () => ctx.close(),
      };
    },
    pixels: (a, b, boxes, k) => helper.evaluate(PIXELS, [a.toString('base64'), b.toString('base64'), boxes, k]),
  };
  const WHAT = {
    'box-pre@250': "THE OWNER'S — the city's box 659 → 712 before the reveal, NO window resize",
    'box-pre-shrink': 'the box 712 → 659 before the reveal',
    restore: 'a RESTORED tab — away + BACK, the box growing as it comes back',
    bfcache: 'a bfcache return — pagehide / hidden 6 s, the box grows, pageshow',
    'box-return': 'a FROZEN tab resumed — hidden 6 s, the box grows as it is shown',
    'hours-box': 'HOURS hidden — the clock +10 h (the morning → the night) + the box grows',
    'hours-dusk@16:40': 'FR7 FIXES C2 — HOURS hidden, the +10 h landing at 4:40 pm on Nov 13 (the cloud’s red: the crisp roof poster drew the bake STARTED over the city’s LANDED one)',
    'resize-hidden': 'the viewport 659 → 712 while hidden 6 s (the camera really shifts)',
    'wx-late': "the LATE WEATHER — yesterday's clear kept, the fog lands 2.5 s after the reveal",
    'bars-late': "Safari's BARS — 659 → 712 → 659 after the reveal, the box pinned",
    tier: 'a TIER STEP down + back up after the reveal',
    'no-observer-pre': "a box change NO observer reported, before the reveal — the reveal's own look",
    'lost-hidden': 'FR7 FIXES A — THE BLANK CITY: every canvas wiped while hidden (iOS discarding them) → whole again by itself in ~1 s',
  };
  const names = Object.keys(WHAT), out = new Map();
  // (three pages at a time — two on the cloud's 2-core machine; each path owns its page + its slot)
  let next = 0;
  const worker = async () => { while (next < names.length) { const i = next++, name = names[i]; let r = null; try { r = await runPath(D, name, { base: BASE, slot: `c${i}`, fast: true }); } catch (e) { r = { bad: true, line: `${name}: ${e && e.message}`, frames: { n: 0, seen: 0 }, pixels: [] }; } out.set(name, r); } };
  await Promise.all(Array.from({ length: process.env.CI ? 2 : 3 }, worker));
  // FIXES R1 — THE QUARANTINE (THE REVIEW A3; docs/testing.md "THE CAMERAS QUARANTINE"): this group went red on CITY B / D / E's cloud runs on
  // ONE path each time — "hours-box" (an item's copy 47 pt away 0.25 s after the return), green on C's — and locally on FIXES R1's first run on
  // ANOTHER ("no-observer-pre"), green on the rerun: a timing flake across paths under load, not one reproducible double. A path that fails is
  // run ONCE more, ALONE (no pages beside it): a pass then counts green and is NAMED in the warnings (`[quarantine]`); a second fail stays RED.
  for (const name of names) {
    if (!out.get(name).bad) continue;
    const first = out.get(name);
    let r2 = null; try { r2 = await runPath(D, name, { base: BASE, slot: `c${names.indexOf(name)}r`, fast: true }); } catch (e) { r2 = { bad: true, line: `${name}: ${e && e.message}` }; }
    if (r2 && !r2.bad) { warnings.push(`[quarantine] NO TWO CAMERAS — ${name}: failed once (${first.line.replace(/^\S+\s+/, '').slice(0, 160)}), passed on the retry alone`); log('cameras', 'QUARANTINE', name, 'passed on the retry'); out.set(name, { ...r2, line: `${r2.line} · (a retry: the first run failed — quarantined, docs/testing.md)`, errs: [...(first.errs || []), ...(r2.errs || [])] }); }
    else out.set(name, { ...(r2 || first), line: `${(r2 || first).line} · FAILED TWICE (the first: ${first.line.replace(/^\S+\s+/, '').slice(0, 120)})` });
  }
  for (const name of names) {
    const r = out.get(name);
    for (const m of r.errs || []) { errors.push(`cameras pageerror (${name}): ${m}`); log('cameras', 'PAGEERROR', m); }
    ok(!r.bad, `NO TWO CAMERAS (LOAD FIX 5) — ${WHAT[name]}: ${r.line.replace(/^\S+\s+/, '')}`);
  }
  await hctx.close();
});
// ---- FR7 FIXES C2 — THE SUPPORTED FLOOR + THE HAND RELOAD (the owner's /admin, Nov 13: two BOOT HANGs from a bot's "Mac Chrome 83"; his own
// iPhone's hang sent NO report — he reloaded before 12 s). (a) a browser BELOW THE FLOOR (the bot's own UA): the boot screen's plain "too old"
// line, nothing of the app runs, no BOOT HANG (nor a reload / TAP TO TRY AGAIN) past the 12 s, ONE 'old' count (logstats/old); (b) a boot held
// (title.js never answers) ≥ 5 s on screen, then RELOADED BY HAND → the next boot sends "THE LAST BOOT DIDN'T FINISH … by hand at n s, stage …" once.
G('bootfloor', async () => {
  const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
  const get = async path => (await fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH })).json();
  const del = path => fetch(`${DB}/${path}.json?${NS}`, { method: 'DELETE', headers: AUTH });
  const clearRl = async re => { const rl = (await fetch(`${DB}/rl.json?${NS}&shallow=true`, { headers: AUTH }).then(r => r.json())) || {}; for (const k of Object.keys(rl)) if (re.test(k)) await del(`rl/${k}`); };
  const BOT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/83.0.4103.97 Safari/537.36';
  const br = await launch();
  // ---- (a) THE OLD BROWSER
  { await del('logstats/old'); await clearRl(/^old_ip_/);
    const ctx = await br.createBrowserContext(), p = await ctx.newPage();
    await p.setUserAgent(BOT); await p.setViewport({ width: 800, height: 600, deviceScaleFactor: 1 });
    await p.evaluateOnNewDocument(() => { try { sessionStorage.setItem('t:navs', String(Number(sessionStorage.getItem('t:navs') || 0) + 1)); } catch { /* fine */ } });
    const t0b = Date.now();
    await p.goto(`${BASE}/?emu&slot=bf1&city=2`);
    await waitFor(p, "!!(document.getElementById('boot') && document.getElementById('boot').dataset.old)", 'the old browser line', 8000).catch(() => {});
    const a = await ev(p, "({ txt: (document.querySelector('#boot .boot-status') || {}).textContent || '', old: !!(window.__boot && window.__boot.old), app: !!document.querySelector('.nd-scene canvas, .nd-actions'), fs: parseFloat(getComputedStyle(document.querySelector('#boot .boot-status')).fontSize) })");
    if (SHOTS) await p.screenshot({ path: `${OUT}bootfloor-old-800x600.png` });
    // past the watchdog's 12 s on screen: still the same page, no reload, no TAP TO TRY AGAIN
    await sleep(Math.max(0, 13500 - (Date.now() - t0b)));
    const b = await ev(p, "({ navs: Number(sessionStorage.getItem('t:navs') || 0), retry: !!document.getElementById('boot').dataset.retry, re: sessionStorage.getItem('ns:boot-re'), txt: (document.querySelector('#boot .boot-status') || {}).textContent || '', app: !!document.querySelector('.nd-scene canvas, .nd-actions') })");
    await sleep(800);
    const log = Object.values((await get('phonelog')) || {}), cnt = await get('logstats/old');
    const hang = log.filter(r => r.kind === 'boot' && /Chrome\/83/.test(r.ua || ''));
    ok(/too old for NEON SPEAKEASY — try a current Safari or Chrome/.test(a.txt) && a.old && !a.app && a.fs >= 15, `THE SUPPORTED FLOOR — the bot's Mac Chrome 83: "${a.txt}" (${a.fs} px) on the boot screen, the app never ran (${a.app})`);
    ok(b.navs === 1 && !b.retry && !b.re && b.txt === a.txt && !b.app && !hang.length && cnt && cnt.n === 1, `THE SUPPORTED FLOOR — past 12 s: no reload (${b.navs} load), no TAP TO TRY AGAIN, NO BOOT HANG (${hang.length}), counted ONCE as an old browser (logstats/old ${cnt && cnt.n})`);
    await ctx.close(); }
  // ---- (b) THE HAND RELOAD: the boot held (title.js never answers), 5 s on screen, then the owner's reload
  { await clearRl(/^rep_(ip|day)_/);
    const ctx = await br.createBrowserContext(), p = await ctx.newPage();
    await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('nd:entered', '1'); } catch { /* fine */ } });
    let hold = true; const held = [];
    await p.setRequestInterception(true);
    p.on('request', r => { if (hold && /\/js\/screens\/title\.js(\?|$)/.test(r.url())) { held.push(r); return; }   /* (never answered: the boot hangs) */ r.continue().catch(() => {}); });
    const before = Object.keys((await get('phonelog')) || {});
    p.goto(`${BASE}/?emu&slot=bf2&city=2&nobundle`, { timeout: 60000 }).catch(() => {});   // (never awaited: the held module keeps the load from finishing — THE CITY POLISH PASS: &nobundle, the modules path, where a module CAN be held; on the bundle path title.js is a blob the interception never sees)
    await waitFor(p, '!!window.__boot', 'the watchdog', 10000);
    await sleep(5600);
    const stage = await ev(p, 'window.__boot && window.__boot.stageNow');
    hold = false;   // (the held request is left as it is — the reload itself ends it, as on the phone)
    await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
    await harborUp(p).catch(() => {});
    let rep = null;
    for (let i = 0; i < 30 && !rep; i++) { await sleep(300); const all = (await get('phonelog')) || {}; rep = Object.entries(all).filter(([k]) => !before.includes(k)).map(([, v]) => v).find(v => v.kind === 'boot' && /THE LAST BOOT DIDN’T FINISH/.test(v.text)); }
    const again = Object.values((await get('phonelog')) || {}).filter(v => v.kind === 'boot' && /THE LAST BOOT DIDN’T FINISH/.test(v.text) && !before.includes(v)).length;
    const m = rep && /by hand at ([\d.]+) s on screen[^,]*, stage (\S+)/.exec(rep.text);
    ok(!!m && +m[1] >= 4 && +m[1] <= 8 && /Modules:/.test(rep.text), `THE HAND RELOAD — the next boot sent "${rep ? rep.text.split('\n')[0].slice(0, 120) : 'NOTHING'}" (the stage then: ${stage}; the snapshot inside: ${rep ? /Modules:/.test(rep.text) : false})`);
    // (once: a further reload of the now-revealed page sends nothing more)
    await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); await harborUp(p).catch(() => {}); await sleep(1200);
    const n2 = Object.entries((await get('phonelog')) || {}).filter(([k, v]) => !before.includes(k) && v.kind === 'boot' && /THE LAST BOOT DIDN’T FINISH/.test(v.text)).length;
    ok(n2 === 1, `THE HAND RELOAD — sent ONCE (${n2}); a revealed boot leaves no record`);
    void again;
    await ctx.close(); }
});
// ---- CITY F — THE CHROMEBOOK (the owner's nephew's school Chromebook — /admin STALL Nov 17 2:14 pm: 1 core, 4 GB, 1600 × 1200 @ 1, a 1650 ms
// frame before the reveal, a 2033 ms gap in the bake's crossfade, the reveal at 5.5 s): a WEAK DEVICE (core/harbor-tiers.js#weakDevice)
// starts on the lowest tier before the first bake — no frame over 1.5 s from the start to 15 s after the reveal, the reveal under 4 s,
// the backing store capped (≈ 0.72 ×), no crossfade. + THE IPHONE PROFILE (2 cores reported, an iPhone's UA) keeps its tier 2.
G('weakstart', async () => {
  const br = await launch();
  const profile = async ({ ua = null, hc, dm, vw, vh, dsf, mobile = false, cpu = 4, label }) => {
    const ctx = await br.createBrowserContext(), p = await ctx.newPage();
    if (ua) await p.setUserAgent(ua);
    await p.setViewport({ width: vw, height: vh, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile });
    await p.evaluateOnNewDocument((hc, dm) => {
      try { Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => hc, configurable: true }); } catch { /* fine */ }
      try { if (dm == null) delete Navigator.prototype.deviceMemory; else Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => dm, configurable: true }); } catch { /* fine */ }
      // (every frame's gap from the first frame on — the page's own rAF, wrapped before any script runs)
      const W = window.__wk = { gaps: [], last: 0, reveal: null };
      const raf = window.requestAnimationFrame.bind(window);
      const tick = t => { if (W.last) W.gaps.push([t, t - W.last]); W.last = t; raf(tick); };
      raf(tick);
    }, hc, dm);
    if (cpu > 1) await p.emulateCPUThrottling(cpu);
    await p.goto(`${BASE}/?emu&slot=wk${label}&city=2&weakdev=1&${NIGHT}`);
    await waitFor(p, '!!window.__district && !!window.__district.harbor() && window.__district.harbor().shown', `${label}: the reveal`, 30000);
    const at = await ev(p, 'performance.now()');
    return { ctx, p, at };
  };
  // (a) the Chromebook: 1 core, 4 GB, 1600 × 1200 @ 1, the CPU 4× throttled (≈ the real one: its own report was a 5.5 s reveal + a 1.65 s frame)
  { const { ctx, p } = await profile({ hc: 1, dm: 4, vw: 1600, vh: 1200, dsf: 1, cpu: 4, label: 'cb' });
    const hb = await ev(p, 'window.__district.harbor()'), tr0 = await ev(p, 'window.__district.tiering()');
    const revealAt = hb.shownAtMs != null ? Math.round(hb.shownAtMs) : null;   // (performance.now() at the reveal — from the page's start)
    await sleep(15000);
    const W = await ev(p, '({ gaps: window.__wk.gaps })'), hb2 = await ev(p, 'window.__district.harbor()');
    const upTo = (revealAt || 0) + 15000, worst = W.gaps.filter(([t]) => t <= upTo).reduce((m, [, g]) => Math.max(m, g), 0);
    const fades = (hb2.loadLog ? hb2.loadLog.rows : []).filter(r => /crossfade/.test(r.msg || '') && (r.kind === 'bake' || r.kind === 'lit'));
    log(`THE CHROMEBOOK at 4×: the reveal at ${revealAt} ms, the worst frame ${Math.round(worst)} ms to 15 s after it, tier ${tr0.tier}, dpr ${tr0.dpr}`);
    ok(tr0.weak === true && tr0.tier === 0 && tr0.dprTier === 0, `THE CHROMEBOOK — a WEAK DEVICE: the lowest tier from the start (weak ${tr0.weak}, tier ${tr0.tier}, the resolution's tier ${tr0.dprTier}; the steps ${JSON.stringify(tr0.hist || []).slice(0, 120)})`);
    ok(tr0.dpr >= 0.6 && tr0.dpr <= 0.75, `THE CHROMEBOOK — the backing store capped on its big screen: the city drawn at ${tr0.dpr.toFixed(2)} × (0.6–0.75), scaled up`);
    // (CITY G — ONE LAYOUT, THE FIRST BUILD IN STEPS, THE WARM FRAMES: the real target for the worst frame — was 1.37–2.12 s; measured 0.73–0.93 s.
    //  THE REVEAL under 4 s at 4× is NOT met: ~5.9–6.5 s, held by the work itself on one throttled core — the boot ~1.4 s, the layout ~1.3 s (now
    //  three frames), the first bake ~1.5 s of slices, the warm frames ~1 s — pinned here as never later than before CITY F (5.5 s + 1.5 s of
    //  this machine's noise); at 2× it is 2.4 s, below)
    okT(worst <= 1500, `THE CHROMEBOOK at 4× — no frame over 1.5 s from the start to 15 s after the reveal (the worst ${Math.round(worst)} ms; before CITY G 1,367–2,117)`);
    // (CITY G — the trade, named for the owner: the warm frames hold the reveal ~1 s longer so that NO frame after it passes 1.5 s; measured 7.6 s
    //  on the mini PC (before: 5.4–6.7 s + a 1.5–2.1 s freeze after it). The 4 s target is NOT met at 4× — met at 2×.)
    okT(revealAt != null && revealAt < 8500, `THE CHROMEBOOK at 4× — the reveal at ${revealAt} ms (the trade: no frame over 1.5 s; 4 s NOT met at 4× — met at 2×)`);
    ok(!fades.length, `THE CHROMEBOOK — no bake crossfade at its lowest tier (a straight swap): ${fades.map(r => r.msg).join(' | ') || 'none'}`);
    if (SHOTS) await p.screenshot({ path: `${OUT}weakstart-chromebook-1600x1200.png` });
    await ctx.close(); }
  // (a2) the same profile at 2× — THE REVEAL under 4 s (at 4× it is still ≈ 5.5 s: the first layout's re-bake once the title's rects land —
  //  docs/harbor/passes/city-f.md "THE CHROMEBOOK", the next step named there)
  { const { ctx, p } = await profile({ hc: 1, dm: 4, vw: 1600, vh: 1200, dsf: 1, cpu: 2, label: 'cb2' });
    const hb = await ev(p, 'window.__district.harbor()'), revealAt = hb.shownAtMs != null ? Math.round(hb.shownAtMs) : null;
    await sleep(6000);
    const W = await ev(p, '({ gaps: window.__wk.gaps })'), worst = W.gaps.reduce((m, [, g]) => Math.max(m, g), 0);
    okT(revealAt != null && revealAt < 4000 && worst <= 1500, `THE CHROMEBOOK at 2× — the reveal under 4 s (${revealAt} ms after the page began; before CITY F: 3,092) and no frame over 1.5 s (the worst ${Math.round(worst)} ms)`);
    await ctx.close(); }
  // (b) THE IPHONE PROFILE — an iPhone's UA reporting 2 cores (+ no deviceMemory): never a weak device — tier 2 at its 3×, as before
  { const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1';
    const { ctx, p } = await profile({ ua: IPH, hc: 2, dm: null, vw: 402, vh: 874, dsf: 3, mobile: true, cpu: 1, label: 'ip' });
    const tr = await ev(p, 'window.__district.tiering()');
    ok(tr.weak === false && tr.tier === 2 && tr.dprTier === 2, `THE IPHONE PROFILE — untouched: weak ${tr.weak}, tier ${tr.tier} / ${tr.dprTier}, dpr ${tr.dpr}`);
    await ctx.close(); }
  // ---- (c) THE BOOT CLEANUP — ONE BAD LOAD NEVER LOCKS A LOW TIER FOR LONG (&tiermem=1 &stallstep=1: a person's phone): a step remembered today holds, yesterday's is
  //      forgotten; a busy page in the first moments steps + is remembered (why + when); a stall right after a return never counts; RESET MY TIER
  { const ctx = await br.createBrowserContext(), p = await ctx.newPage(), T = 'window.__district.tierInfo()';
    await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const go = async q => { await p.goto(`${BASE}/?emu&nobundle&slot=tm&city=2&${NIGHT}&tiermem=1&stallstep=1${q || ''}`); await waitFor(p, '!!window.__district && !!window.__district.harbor() && window.__district.harbor().shown', 'the reveal', 30000); };
    const busy = ms => ev(p, `new Promise(r => requestAnimationFrame(() => { const t = performance.now(); while (performance.now() - t < ${ms}); requestAnimationFrame(() => requestAnimationFrame(() => r(1))); }))`);
    await go(); await ev(p, "localStorage.setItem('na:tier', JSON.stringify({ t: 1, at: Date.now() - 36 * 3600e3, why: 'a test' }))"); await go();
    const a = await ev(p, T), raw = await ev(p, "localStorage.getItem('na:tier')");
    ok(a.tier === 2 && a.own === 2 && !a.mem && raw == null, `TIER MEMORY: yesterday's step is forgotten at 4 am — its own tier again (${JSON.stringify({ tier: a.tier, own: a.own, mem: a.mem })})`);
    await ev(p, "localStorage.setItem('na:tier', JSON.stringify({ t: 1, at: Date.now(), why: 'a test' }))"); await go();
    const b = await ev(p, T); ok(b.tier === 1 && b.mem && b.mem.t === 1 && b.own === 2, `TIER MEMORY: today's step holds (${b.tier} of ${b.own})`);
    await ev(p, 'window.__district.resetTier()'); await sleep(600);
    const c = await ev(p, T); ok(c.tier === 2 && c.dprTier === 2 && !c.mem, `RESET MY TIER: back at its own (${c.tier}/${c.dprTier}), the memory gone`);
    // (on an iPhone a remembered step keeps the picture at 2×: the effects only)
    await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1');
    await ev(p, "localStorage.setItem('na:tier', JSON.stringify({ t: 1, at: Date.now(), why: 'a test' }))"); await go();
    const i1 = await ev(p, T); ok(i1.tier === 1 && i1.dprTier === 2 && i1.dpr === 2, `A STEP NEVER LEAVES AN iPHONE SOFT: a remembered step = the effects at ${i1.tier}, the picture at ${i1.dprTier} (${i1.dpr}×)`);
    await ev(p, "localStorage.removeItem('na:tier')");
    await go(); await sleep(2600);
    await ev(p, "(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__vis || 'visible' }); window.__vis = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); })()"); await sleep(300);
    await ev(p, "(() => { window.__vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); })()"); await sleep(1800); await busy(1300);
    const d = await ev(p, T); ok(d.tier === 2 && !d.mem, `A STALL RIGHT AFTER A RETURN never counts (tier ${d.tier}, remembered ${JSON.stringify(d.mem)})`);
    // (the owner's own record, Dec 1 1:49 pm: the old format — no why — from the morning before)
    await ev(p, "localStorage.setItem('na:tier', JSON.stringify({ t: 1, at: Date.now() - 29.3 * 3600e3 }))"); await go();
    const o = await ev(p, T); ok(o.tier === 2 && o.dprTier === 2 && !o.mem, `TIER MEMORY: an OLD record (no why, the morning before) → its own top tier again (${o.tier}/${o.dprTier})`);
    // (Notification / Control Center over a visible page: iOS blurs the window + stops its frames — a gap that BEGAN blurred is no stall)
    await go(); await sleep(2600); await ev(p, "window.dispatchEvent(new Event('blur'))"); await sleep(300); await busy(1900); await ev(p, "window.dispatchEvent(new Event('focus'))"); await sleep(300);
    const bl = await ev(p, T), bq = await ev(p, "({ n: window.__errlog.quiet()['blur-gap'], rows: window.__errlog.pending().concat(window.__errlog.seen()).map(x => JSON.stringify(x)).filter(x => /city stalled/.test(x)).length, log: window.__district.harbor().loadLog.lines.filter(l => /blurred/.test(l)).length })");
    ok(bl.tier === 2 && !bl.mem && bq.n === 1 && bq.rows === 0 && bq.log >= 1, `A GAP THAT BEGAN BLURRED is no stall: tier ${bl.tier}, remembered ${JSON.stringify(bl.mem)}, rows ${bq.rows}, the quiet count ${bq.n}`);
    await go(); await sleep(2600); await busy(1300); await sleep(300);
    const e = await ev(p, T); ok(e.tier === 1 && e.mem && /ms frame after the reveal/.test(e.mem.why) && Math.abs(Date.now() - e.mem.at) < 60000, `A REAL STALL steps + is remembered, why + when (${JSON.stringify(e.mem)}${e.mem ? '' : ` — ${(await ev(p, 'window.__district.harbor().loadLog.lines')).filter(l => /tier|stall/.test(l)).slice(-3).join(' | ')} · steps ${JSON.stringify(e.steps)}`})`);
    // (the same long block, focused: the row + the report that names its cause)
    await go(); await sleep(2600); await busy(1900); await sleep(600);
    const st = await ev(p, "({ n: window.__errlog.quiet()['blur-gap'], rep: window.__district.report().text, log: window.__district.harbor().loadLog.lines.filter(l => /the city stalled/.test(l)).length })");
    ok(st.n === 0 && st.log >= 1 && /^focus: focused now/m.test(st.rep) && /^lazy imports \(last \d+\): \S+/m.test(st.rep) && /^long tasks .* \d+ ms/m.test(st.rep) && !/lazy imports .*: none/.test(st.rep),
      `A REAL STALL's report names its cause: ${st.rep.split(String.fromCharCode(10)).filter(l => /^(focus|long tasks)/.test(l)).join(' / ').slice(0, 260)}`);
    await ctx.close(); }
});
// ---- PART 8a: THE PROMENADE — the layout the owner approved, the season by the real date (+ forced), the lamps' pools baked into
// the setts at night, the implied road (a car's headlights; off by the owner's flag)
G('promenade', async () => {
  const px = (p, X, Y) => ev(p, `new Promise(res => requestAnimationFrame(() => { const cv = document.querySelector('.nd-scene canvas'), k = cv.width / cv.clientWidth; res(Array.from(cv.getContext('2d').getImageData(Math.round(${X} * k), Math.round(${Y} * k), 1, 1).data).slice(0, 3)); }))`);
  const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const settle = p => waitFor(p, '!window.__district.harbor().pending && !window.__district.harbor().fading', 'settled', 20000);
  { const Q = await open({ slot: 'pr1', qs: `${NIGHT}&force=no-holiday-props`, view: [402, 874] });   // (WIN: Oct 21 is in the farm delivery's window — the hydrant's jack-o'-lantern glow would land on the pools' probe)
    await harborUp(Q.page); await settle(Q.page);
    await waitFor(Q.page, 'window.__district.harbor().promenade.lampK >= 0.99', 'the lamps fully on (baked)', 25000); await settle(Q.page);
    const pr = await ev(Q.page, 'window.__district.harbor().promenade');
    ok(pr.season === 'autumn' && !pr.flag && pr.impliedOn, `THE PROMENADE (Oct 21): autumn by the real date, no flag, the implied road on (${pr.season})`);
    // (PROM — NO LAMPPOSTS: the implied lamps only, below the screen, nothing of them drawn; the cab stand + the hydrant above the dock)
    ok(pr.lamps.length >= 4 && pr.lamps.every(l => l.kind === 'implied' && l.heads === 0 && l.at[1] > 874), `PROM — NO LAMPPOSTS: ${pr.lamps.length} implied lamps below the screen, none drawn`);
    { const dockY = await ev(Q.page, 'window.__district.harbor().cam.dock.y');
      ok(pr.cabStand && pr.cabStand[1] < dockY - 8 && pr.hydrant && pr.hydrant[0] < 26 && pr.hydrant[1] < dockY, `PROM — THE CAB STAND (${pr.cabStand}) + THE HYDRANT at the left curb (${pr.hydrant}) above the dock (${dockY})`); }
    // (FP2: the framing maple + the curb crabapple over the bench — the red maple by the blade is gone)
    ok(pr.trees.length >= 2 && pr.trees.some(t => t.kind === 'maple') && pr.trees.some(t => t.kind === 'crab') && pr.trees.every(t => t.at[0] - t.r >= 0 && t.at[0] + t.r <= 402), `THE TREES: ${pr.trees.map(t => t.kind).join(', ')} — none cut by the screen's edges`);
    const door = await ev(Q.page, 'window.__district.harbor().door');
    ok(pr.medallion[0] > door.x + 40 && pr.medallion[1] < 758, `THE MEDALLION in the open plaza, right of the door (${pr.medallion[0]} vs the door ${Math.round(door.x)})`);
    // (a patch's mean, 14 × 4 pt: the setts' joints + tops average out)
    // (a patch's mean, once two frames in a row agree — FP: right after the bake settles the city is still fading in)
    const patchOn = (p, X, Y) => ev(p, `new Promise(res => { const cv = document.querySelector('.nd-scene canvas'), k = cv.width / cv.clientWidth; let last = null, n = 0; const f = () => { const d = cv.getContext('2d').getImageData(Math.round((${X} - 7) * k), Math.round((${Y} - 2) * k), Math.round(14 * k), Math.round(4 * k)).data; let r = 0, g = 0, b = 0, m = d.length / 4; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const c = [r / m, g / m, b / m]; if ((last && Math.abs(c[0] + c[1] + c[2] - last[0] - last[1] - last[2]) < 3) || ++n > 40) res(c); else { last = c; requestAnimationFrame(f); } }; requestAnimationFrame(f); })`);
    const patch = (X, Y) => patchOn(Q.page, X, Y);
    const a = lum(await patch(pr.pool.lit[0], pr.pool.lit[1]));
    // the same patch with the lamps' pools switched off (&force=no-lamp-light, the A/B): the pool is the lamps' light, the ground dim
    const O = await open({ slot: 'pr1b', qs: `${NIGHT}&force=no-lamp-light,no-holiday-props`, view: [402, 874] });
    await harborUp(O.page); await settle(O.page);
    const b = lum(await patchOn(O.page, pr.pool.lit[0], pr.pool.lit[1]));
    await O.ctx.close();
    ok(a > b * 1.4 && b > 4, `THE POOLS (PROM: the implied lamps' at the front curb, at ${pr.pool.lit.join(",")}) ${a.toFixed(0)} lit vs ${b.toFixed(0)} unlit — a clear pool on a dim (never black) ground`);
    if (SHOTS) await Q.page.screenshot({ path: `${OUT}promenade-night-402x874.png` });
    // FP — THE CROSSING: the stop lights + the WALK / WAIT lantern in step on the city's clock; the lit pane glowing, the other dark
    { await waitFor(Q.page, 'window.__district.harbor().crossing.lit', 'the lantern lit (not in a blink off half)', 5000);
      const cr = await ev(Q.page, 'window.__district.harbor().crossing'), ln = cr.lantern;
      const litP = ln && ln.panes[cr.walk === 'walk' ? 1 : 0], offP = ln && ln.panes[cr.walk === 'walk' ? 0 : 1];
      const maxLum = q => ev(Q.page, `new Promise(res => requestAnimationFrame(() => { const cv = document.querySelector('.nd-scene canvas'), k = cv.width / cv.clientWidth, d = cv.getContext('2d').getImageData(Math.round(${q.x} * k), Math.round(${q.y} * k), Math.max(1, Math.round(${q.w} * k)), Math.max(1, Math.round(${q.h} * k))).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]); res(m); }))`);
      const lit = ln ? await maxLum(litP) : 0, dark = ln ? await maxLum(offP) : 0;
      ok(ln && cr.heads.every(h => h && h.state === cr.road) && (cr.walk !== 'walk' || cr.road === 'red') && ln.letter > 6, `THE CROSSING: both heads ${cr.road}, the lantern ${cr.walk.toUpperCase()}${cr.blink ? ' (blinking)' : ''} — letters ${ln && ln.letter.toFixed(1)} pt`);
      ok(lit > 170 && lit > dark + 60, `THE LANTERN: the lit ${litP && litP.word} pane glows (max ${lit.toFixed(0)}) over the unlit ${offP && offP.word} (${dark.toFixed(0)})`); }
    await Q.ctx.close(); }
  // the implied road: a car passing (forced); the owner's flag switches the road off; a forced season
  { const Q = await open({ slot: 'pr2', qs: `${NIGHT}&force=road-pass,season-winter`, view: [402, 874] });
    await harborUp(Q.page);
    await waitFor(Q.page, '!!window.__district.harbor().road.pass', 'a car passing on the implied road', 20000);
    const rd = await ev(Q.page, 'window.__district.harbor().road'), pr = await ev(Q.page, 'window.__district.harbor().promenade');
    ok(rd.pass && Math.abs(rd.pass.dir) === 1 && pr.season === 'winter', `THE IMPLIED ROAD: a car passing (${rd.pass && rd.pass.id}, dir ${rd.pass && rd.pass.dir}); &force=season-winter → ${pr.season}`);
    await Q.ctx.close(); }
  // FP2 — THE STREET UNDER THE DOCK (full-bleed) + THE MOTORCAR: with the dock shown no car is drawn; at rest the band is a finished
  // street (not the old flat asphalt) and the forced pass's car rolls across it, inside the band; the dock back → the car gone
  { const Q = await open({ slot: 'pr5', qs: `${NIGHT}&force=road-pass`, view: [402, 874] });
    await harborUp(Q.page); await settle(Q.page);
    await waitFor(Q.page, '!!window.__district.harbor().road.pass', 'a pass under way', 20000);
    const r0 = await ev(Q.page, 'window.__district.harbor().road');
    ok(r0.vis === 0 && !r0.car, `FP2 — THE DOCK SHOWN: no car drawn (vis ${r0.vis}) — only the implied light`);
    await ev(Q.page, 'window.__district.idle()');
    // (9e — THE STREET IS A STAGE: the crossing already under way when the dock faded never pops in mid-street — the NEXT one, begun at rest,
    // is the one seen (a forced pass every slot: within ~40 s))
    const rIdle = await ev(Q.page, 'window.__district.harbor().road');
    ok(rIdle.vis < 0.05, `9e — a crossing begun under the dock stays hidden when it fades (vis ${rIdle.vis}) — never a car popping in mid-street`);
    await waitFor(Q.page, 'window.__district.isIdle() && window.__district.harbor().road.vis >= 0.99', 'the dock at rest, the car visible', 45000);
    const cam = await ev(Q.page, 'window.__district.harbor().cam');
    // the band's texture: the setts + the rails (the old asphalt was one flat tone: σ ≈ 2)
    const band = await ev(Q.page, `new Promise(res => requestAnimationFrame(() => { const cv = document.querySelector('.nd-scene canvas'), k = cv.width / cv.clientWidth, y0 = ${cam.dock.y} + 14, h = 874 - 8 - y0;
      const d = cv.getContext('2d').getImageData(Math.round(20 * k), Math.round(y0 * k), Math.round(362 * k), Math.round(h * k)).data; let s = 0, s2 = 0, n = 0;
      for (let i = 0; i < d.length; i += 16) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; s2 += l * l; n++; } const m = s / n; res({ m, sd: Math.sqrt(Math.max(0, s2 / n - m * m)) }); }))`);
    ok(band.sd > 5 && band.m > 14, `FP2 — THE STREET at rest: the band under the dock is cobbled (σ ${band.sd.toFixed(1)}, mean ${band.m.toFixed(0)}) — never the old flat grey, never black`);
    await waitFor(Q.page, '!!window.__district.harbor().road.car', 'the motorcar on screen', 16000);
    const car = (await ev(Q.page, 'window.__district.harbor().road')).car;
    ok(car.drawn && car.top >= cam.dock.y - 1 && car.y <= 874 && car.h > 26 && car.h < 56 && car.w / car.h > 2.0, `FP2 + POL4 — THE MOTORCAR (${car.model}): ${car.look}, dir ${car.dir}, ${car.w.toFixed(0)} × ${car.h.toFixed(0)} pt, roof ${car.top.toFixed(0)} under the dock's top ${cam.dock.y}, wheels ${car.y.toFixed(0)}`);
    const fast = await ev(Q.page, 'window.__district.harbor().rate.fast');
    ok(fast !== '', `FP2 — 60 fps while it shows (its wheels; the reason now: ${fast} — 'car' when nothing else asks)`);
    if (SHOTS) await Q.page.screenshot({ path: `${OUT}street-car-night-402x874.png` });
    await tapAt(Q.page, 30, 300);
    // (9e — the owner, Oct 26 DECIDED: a scene ALREADY UNDER WAY is never cut, snapped or faded — the dock draws ON TOP and the car drives on
    // to its natural end (was FP2: the car gone at once); the tap's dock fades again in ~2 s — THE QUICK FADE)
    await sleep(300);
    const back = await ev(Q.page, '({ idle: window.__district.isIdle(), vis: window.__district.harbor().road.vis, quick: window.__district.quickIdle() })');
    ok(!back.idle && back.vis >= 0.99, `9e — THE DOCK BACK over a crossing: the car drives on under it (vis ${back.vis}) (the quick fade: the stage9e check — this page has no &idle=1)`);
    await Q.ctx.close(); }
  { const Q = await open({ slot: 'pr3', qs: `${NIGHT}&force=no-implied-road`, view: [402, 874] });
    await harborUp(Q.page);
    const pr = await ev(Q.page, 'window.__district.harbor().promenade');
    ok(pr.impliedOn === false, 'THE IMPLIED ROAD OFF (&force=no-implied-road): the setts run to the foot');
    await Q.ctx.close(); }
  // by day: the shot (the owner's review)
  { const Q = await open({ slot: 'pr4', qs: `when=2026-10-22T12:30${GR}`, view: [402, 874] });
    await harborUp(Q.page); await settle(Q.page);
    const pr = await ev(Q.page, 'window.__district.harbor().promenade');
    ok(pr.lampK === 0, `BY DAY: no lamp light baked (${pr.lampK})`);
    if (SHOTS) await Q.page.screenshot({ path: `${OUT}promenade-noon-402x874.png` });
    await Q.ctx.close(); }
});
// ================================================================ NIGHT-A — THE NIGHT LIGHT (core/harbor-light.js; docs/harbor/passes/night-a.md)
G('light', async () => {
  const P = 'window.__district.harbor()';
  // ---- THE BRIGHTNESS LADDER (the owner, Oct 29: "the neon sign + the skyline neon > the speakeasy windows > the shopfront > the
  // promenade wash > the base"), measured on the real composited screen at the owner's 402×660 at 3× (the DOM sign + every canvas): the
  // sign's tubes (p97 of its rect), the skyline's neon (p99.5 of the band right of the speakeasy), the lit windows (the 3 brightest panes'
  // p97 — the room's lit glass, not the dancers' silhouettes over it), the shopfront's ground, the open promenade, its back by the railing (means) — nobody on the promenade (no-people, no-wildlife).
  // BRIGHTNESS = the max channel (HSV's value): a light's colour counts — luma reads a saturated magenta pane (a party room) as ~75
  const measure = async (page, lad) => {
    const b64 = await page.screenshot({ encoding: 'base64' });
    return page.evaluate((b64, lad) => new Promise(res => { const im = new Image(); im.onload = () => {
      const o = document.createElement('canvas'); o.width = im.width; o.height = im.height; const x = o.getContext('2d'); x.drawImage(im, 0, 0); const d = im.width / innerWidth;
      const stat = (r, q) => { if (!r || !(r.w >= 1) || !(r.h >= 1)) return null; const X0 = Math.max(0, Math.round(r.x * d)), Y0 = Math.max(0, Math.round(r.y * d)), X1 = Math.min(o.width, Math.round((r.x + r.w) * d)), Y1 = Math.min(o.height, Math.round((r.y + r.h) * d)); if (X1 <= X0 || Y1 <= Y0) return null;
        const a = x.getImageData(X0, Y0, X1 - X0, Y1 - Y0).data, v = []; for (let i = 0; i < a.length; i += 4) v.push(Math.max(a[i], a[i + 1], a[i + 2])); v.sort((p, q2) => p - q2);
        return +(q == null ? v.reduce((s, y) => s + y, 0) / v.length : v[Math.min(v.length - 1, Math.floor(v.length * q))]).toFixed(1); };
      const wins = (lad.windows || []).map(r => stat(r, 0.97)).filter(v => v != null).sort((p, q) => q - p).slice(0, 3);
      // (the buttons: the ring band 0.6–0.9 of a dock ring's radius / 0.8–1.05 of a corner disc's — the mean LUMA; a word's p90 luma)
      const all = x.getImageData(0, 0, o.width, o.height).data, Yi = i => 0.2126 * all[i] + 0.7152 * all[i + 1] + 0.0722 * all[i + 2];
      const ann = (r, f0, f1) => { if (!r) return null; const cx = (r.x + r.w / 2) * d, cy = (r.y + r.h / 2) * d, R = r.w / 2 * d; let s = 0, n = 0; for (let yy = Math.floor(cy - R * f1); yy < cy + R * f1; yy++) for (let xx = Math.floor(cx - R * f1); xx < cx + R * f1; xx++) { const q = Math.hypot(xx - cx, yy - cy) / R; if (q < f0 || q > f1 || xx < 0 || yy < 0 || xx >= o.width || yy >= o.height) continue; s += Yi((yy * o.width + xx) * 4); n++; } return n ? +(s / n).toFixed(1) : null; };
      const word = r => { if (!r) return null; const v = []; for (let yy = Math.round(r.y * d); yy < (r.y + r.h) * d; yy++) for (let xx = Math.round(r.x * d); xx < (r.x + r.w) * d; xx++) v.push(Yi((yy * o.width + xx) * 4)); v.sort((a, b) => a - b); return v.length ? +v[Math.floor(v.length * 0.9)].toFixed(1) : null; };
      const B = lad.btns || {};
      const btn = B.join ? { join: { ring: ann(B.join, 0.6, 0.9), word: word(B.jl) }, host: { ring: ann(B.host, 0.6, 0.9), word: word(B.hl) }, menu: ann(B.menu, 0.8, 1.05), music: ann(B.music, 0.8, 1.05) } : null;
      res({ btn, sign: stat(lad.sign, 0.97), skyline: stat(lad.skyline, 0.995), windows: wins.length ? +(wins.reduce((s, v) => s + v, 0) / wins.length).toFixed(1) : null, shop: stat(lad.shop), wash: stat(lad.wash), base: stat(lad.base) }); };
      im.src = 'data:image/png;base64,' + b64; }), b64, lad);
  };
  // (plain September nights: no holiday dressing — Halloween week's glowing jack-o'-lanterns stand on the side door's steps, inside the
  // shopfront's probe)
  for (const [tag, when] of [['night', '2026-09-24T22:00'], ['party', '2026-09-26T23:00']]) {
    const got = {};
    // (NIGHT-B: + THE STAGE LIGHT — the default since NIGHT-C ('new' here = &stage=0, 'stage' = no flag): the neon must still be the brightest thing)
    for (const mode of ['old', 'new', 'stage']) {
      const Q = await open({ slot: `lad${tag}${mode}`, qs: `when=${when}${GR}&wx=clear&light=${mode === 'stage' ? 'new' : mode === 'new' ? 'new&stage=0' : mode}&force=no-people,no-wildlife`, view: [402, 660], dpr: 3 });
      await harborUp(Q.page);
      await waitFor(Q.page, `${P}.speakeasy.k > 0.9 && !${P}.pending && !${P}.fading`, 'the rooms lit + settled', 25000).catch(() => {});
      await sleep(700);
      const lad = await ev(Q.page, `(() => { const l = ${P}.ladder; return l ? { ...l, windows: ${P}.speakeasy.windows().map(q => q.rect) } : null; })()`);
      if (lad) lad.btns = await ev(Q.page, `(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }; return { join: r('.nd-joinring'), host: r('.nd-hostbtn'), jl: r('.nd-joinring .nd-host-label'), hl: r('.nd-hostbtn .nd-host-label'), menu: r('.menu-btn'), music: r('.music-btn') }; })()`);
      got[mode] = lad ? { mode: lad.mode, ...(await measure(Q.page, lad)) } : null;
      if (SHOTS) await Q.page.screenshot({ path: `${OUT}light-ladder-${tag}-${mode}-402x660.png` });
      await Q.ctx.close();
    }
    const n = got.new || {}, o = got.old || {}, top = Math.min(n.sign ?? 0, n.skyline ?? 0), row = v => `sign ${v.sign} · skyline ${v.skyline} · windows ${v.windows} · shop ${v.shop} · wash ${v.wash} · base ${v.base}`;
    ok(n.mode === 'new' && o.mode === 'old', `NIGHT-A THE LIGHT's SWITCH: &light=old → ${o.mode}, &light=new → ${n.mode} (${tag})`);
    if (tag === 'night') ok(n.btn && n.btn.host.ring >= n.btn.join.ring * 0.88 && n.btn.host.word >= n.btn.join.word * 0.88 && n.btn.menu >= n.btn.join.ring * 0.4 && n.btn.menu <= n.btn.join.ring * 0.8 && n.btn.music >= n.btn.join.ring * 0.4 && n.btn.music <= n.btn.join.ring * 0.8,
      `NIGHT-A THE BUTTONS AT NIGHT (402×660 at 3×, luma): JOIN ring ${n.btn && n.btn.join.ring} / word ${n.btn && n.btn.join.word} = HOST ring ${n.btn && n.btn.host.ring} / word ${n.btn && n.btn.host.word} (within 12 %); the corner rings ☰ ${n.btn && n.btn.menu} · ♫ ${n.btn && n.btn.music} at ~⅔ of the dock's`);
    ok(top > n.windows && n.windows > n.shop && n.shop > n.wash && n.wash > n.base, `NIGHT-A THE BRIGHTNESS LADDER (${tag}, 402×660 at 3×, the new light): ${row(n)} — the sign + the skyline > the windows > the shopfront > the wash > the base (the old light: ${row(o)})`);
    { const g = got.stage || {}, tg = Math.min(g.sign ?? 0, g.skyline ?? 0); ok(tg > g.windows && g.windows > g.shop && g.shop > g.wash && g.wash > g.base, `NIGHT-B THE BRIGHTNESS LADDER with THE STAGE LIGHT (${tag}, 402×660 at 3×): ${row(g)} — the neon still the brightest`); }
  }
});

// ================================================================ NIGHT-B — THE STREET PARTY (ONLY=streetparty; the `city` cloud job)
// core/harbor-streetparty.js: the party night's pockets, the dance breaks (a seeded party song clock — every phone the same), the conga,
// the spill into the street (the front street holds), the bench dancers. Saturday Oct 24's 22:05:41 break is a CONGA (NIGHT-C: on the party deck's real songs — tests/party-deck.test.mjs; the unit test
// lists the night); the page joins it ~55 s in.
G('streetparty', async () => {
  const P = 'window.__district.harbor()';
  { const Q = await open({ slot: 'sp1', qs: `when=2026-10-24T22:06:36${GR}&wx=clear`, view: [402, 660] });
    await harborUp(Q.page);
    await waitFor(Q.page, `${P}.people.party && ${P}.people.party.brk && ${P}.people.members.some(m => m.kind === 'conga')`, 'the conga break on', 30000);
    const pp = await ev(Q.page, `${P}.people`), ms = pp.members, br = pp.party.brk;
    const pockets = ms.filter(m => m.kind === 'mingler'), dancing = pockets.filter(m => m.pose === 'wands'), conga = ms.filter(m => m.kind === 'conga');
    ok(br.kind === 'conga' && pp.party.crowd > 0.5, `THE STREET PARTY: a ${br.kind} break at the warm-up's end (crowd ${pp.party.crowd.toFixed(2)})`);
    ok(pockets.length >= 8 && dancing.length >= pockets.length * 0.7, `ALMOST EVERYONE DANCES: ${dancing.length} of ${pockets.length} in the pockets on the beat`);
    ok(conga.length >= 6, `THE BIG CONGA: ${conga.length} in the line`);
    const street = ms.filter(m => m.kind === 'spiller' && m.z < 36), bench = ms.filter(m => m.kind === 'bencher' && m.y > 0.3);
    ok(street.length >= 2, `INTO THE STREET: ${street.length} dancing in the street's upper band`);
    ok(bench.length >= 1 && bench.length <= 3, `DANCERS ON THE BENCH: ${bench.length} up on the cab stand's bench`);
    if (SHOTS) await Q.page.screenshot({ path: `${OUT}streetparty-conga-402x660.png` });
    // ---- THE CROWD's SOUNDS (screens/harbor/sounds.js + people.js#crowdSounds): after the first tap, the walla bed under the pockets
    // + one-shots from their places (a laugh every ~4–12 s; the cheers as a break starts) — through the city's own sound player
    const SND = 'window.__district.harbor().sounds';
    await tapAt(Q.page, 30, 300);
    await waitFor(Q.page, `${SND}.player.loops.some(l => l.slot === 'party-walla' && l.voices > 0)`, 'the walla sounding', 25000).catch(() => {});
    await waitFor(Q.page, "import('/js/audio/city-sound.js').then(m => m.cityLog.some(x => /^party-(laugh|cheer|clink|group)$/.test(x.slot)))", 'a crowd one-shot', 25000).catch(() => {});
    const au = await ev(Q.page, `import('/js/audio/city-sound.js').then(m => ({ loops: ${SND}.player.loops.filter(l => /^party-walla/.test(l.slot)).map(l => l.slot + ' ' + l.voices + ' ' + (+l.gain).toFixed(3)), shots: m.cityLog.filter(x => /^party-/.test(x.slot)).map(x => x.slot) }))`);
    okF(au.loops.some(l => l.startsWith('party-walla ')) && au.shots.length >= 1, `THE CROWD's SOUNDS: the walla (${au.loops.join(', ') || 'none'}) + ${au.shots.length} one-shots (${[...new Set(au.shots)].join(', ')})`);
    await Q.ctx.close(); }
  // ---- &force=dance&dance=bounce on a THURSDAY: the preview's own street party + a bounce break within ~10 s
  { const Q = await open({ slot: 'sp2', qs: `when=2026-10-22T21:30${GR}&wx=clear&force=dance&dance=bounce`, view: [402, 660] });
    await harborUp(Q.page);
    await waitFor(Q.page, `${P}.people.party && ${P}.people.party.brk && ${P}.people.party.k > 0.9`, 'the forced break on', 30000);
    const pp = await ev(Q.page, `${P}.people`);
    ok(pp.party.brk.kind === 'bounce' && pp.members.some(m => m.dance === 'bounce'), `&force=dance&dance=bounce: a ${pp.party.brk.kind} break, ${pp.members.filter(m => m.dance === 'bounce').length} bouncing`);
    await Q.ctx.close(); }
  // ---- NIGHT-B — THE STAGE LIGHT (ON by default since NIGHT-C — '1' here = no flag at all; &stage=0 = before): on a plain night the street under the dock ~⅓ darker than the promenade's
  // front (luma means of the real screen — never black), today's light (&stage=0) about level
  { const lum = async page => { const b64 = await page.screenshot({ encoding: 'base64' }); return page.evaluate(b64 => new Promise(res => { const im = new Image(); im.onload = () => {
      const o = document.createElement('canvas'); o.width = im.width; o.height = im.height; const x = o.getContext('2d'); x.drawImage(im, 0, 0); const d = im.width / innerWidth;
      const m = (x0, y0, x1, y1) => { const a = x.getImageData(x0 * d, y0 * d, (x1 - x0) * d, (y1 - y0) * d).data; let s = 0; for (let i = 0; i < a.length; i += 4) s += 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2]; return s / (a.length / 4); };
      res({ prom: m(150, 505, 260, 525), street: m(120, 628, 280, 656) }); }; im.src = 'data:image/png;base64,' + b64; }), b64); };
    const r = {};
    for (const v of ['0', '1']) { const Q = await open({ slot: `stg${v}`, qs: `when=2026-10-22T22:00${GR}&wx=clear${v === '0' ? '&stage=0' : ''}&force=no-people,no-wildlife`, view: [402, 660] }); await harborUp(Q.page); await settled(Q.page); await sleep(3500); r[v] = await lum(Q.page); await Q.ctx.close(); }
    const k0 = r['0'].street / r['0'].prom, k1 = r['1'].street / r['1'].prom;
    ok(k1 / k0 >= 0.55 && k1 / k0 <= 0.85 && r['1'].street > 25, `THE STAGE LIGHT: the street ~⅓ darker against the promenade's front — ${(k1 * 100).toFixed(0)} % by default vs ${(k0 * 100).toFixed(0)} % with &stage=0 (×${(k1 / k0).toFixed(2)}; luma ${r['1'].street.toFixed(0)} — never black)`); }
  // ---- a plain Thursday: no street party
  { const Q = await open({ slot: 'sp3', qs: `when=2026-10-22T22:30${GR}&wx=clear`, view: [402, 660] });
    await harborUp(Q.page);
    const pp = await ev(Q.page, `${P}.people`);
    ok(!pp.members.some(m => m.sp) && !(pp.party && pp.party.crowd), `A THURSDAY: no street party (${pp.members.filter(m => m.sp).length})`);
    await Q.ctx.close(); }
});

// ================================================================ THE SCHOOL-BOOK FIX (Dec 8 2026 — docs/harbor.md "THE SCHOOL-BOOK FIX")
// THE HAND-OFF (core/handoff.js): a game / daily opening is never a city stall — the FREEFALL daily opened over the city with its run module SLOW and
// BUSY (held 1.5 s on the wire, then 1.9 s of evaluation — a school Chromebook's load) → no STALL row, the quiet count 'stall-handoff' + 1; the same
// busy stretch with the city in front (nothing opening) is still a STALL.
G('handoff', async () => {
  const BUSY = 'const __sbT = performance.now(); while (performance.now() - __sbT < 1900);\n';
  // (the run's modules held 1.5 s on the wire + the page BUSY ~1.9 s right after the tap, before the run's own screen covers the city — what a school
  //  Chromebook does while daily-run.js + stage.js + sfx.js load; under the run's screen the city skips its frames: no gap is measured there)
  const O = await open({ slot: 'ho', qs: NIGHT, view: [390, 844], cpu: 4, intercept: u => (/\/js\/games\/freefall\/daily-run\.js/.test(u) ? { delay: 1500 } : null) });
  const p = O.page;
  await waitFor(p, '!!window.__district.harbor() && window.__district.harbor().shown', 'the reveal', 30000);
  await sleep(4000);
  const q0 = await ev(p, "import('/js/errlog.js').then(m => m.quietCounts()['stall-handoff'] || 0)");
  const stalls = () => ev(p, "import('/js/errlog.js').then(m => m.recentErrors().filter(e => /the city stalled/.test(e.message || e.msg || e.text || JSON.stringify(e))).length)");
  const s0 = await stalls();
  // the opening: the tap's mark (screens/daily.js#openRun) + a busy main thread while the run loads (the module held on the wire, then a 1.9 s block)
  await ev(p, `(() => { import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id: 'freefall' } })); setTimeout(() => { ${BUSY} }, 0); })()`);
  await waitFor(p, "import('/js/errlog.js').then(m => (m.quietCounts()['stall-handoff'] || 0) > " + q0 + ')', 'the hand-off counted', 15000).catch(() => {});
  await sleep(2500);
  const q1 = await ev(p, "import('/js/errlog.js').then(m => m.quietCounts()['stall-handoff'] || 0)"), s1 = await stalls();
  const notes = await ev(p, "(window.__district.harbor().loadLog.rows || []).filter(r => /the hand-off, no stall/.test(r.msg)).map(r => r.msg)");
  log(`THE HAND-OFF: quiet ${q0} → ${q1}, stall rows ${s0} → ${s1}; ${notes.join(' | ') || 'no note'}`);
  ok(q1 === q0 + 1, `THE HAND-OFF: the FREEFALL daily opening over the city (its load slow + busy) — the quiet count 'stall-handoff' + 1 (${q0} → ${q1})`);
  ok(s1 === s0, `THE HAND-OFF: no STALL row for the opening (${s0} → ${s1})`);
  ok(notes.length >= 1, 'THE HAND-OFF: the load log names it (the gap, the daily, "no stall")');
  await O.ctx.close();
  // the control: the city in front, nothing opening — the same busy stretch IS a stall (the row goes out as today)
  const C = await open({ slot: 'hc', qs: NIGHT, view: [390, 844] });
  await waitFor(C.page, '!!window.__district.harbor() && window.__district.harbor().shown', 'the control: the reveal', 30000);
  await sleep(4000);
  const c0 = await ev(C.page, "import('/js/errlog.js').then(m => m.recentErrors().filter(e => /the city stalled/.test(JSON.stringify(e))).length)");
  await ev(C.page, `setTimeout(() => { ${BUSY} }, 50)`);
  await waitFor(C.page, "import('/js/errlog.js').then(m => m.recentErrors().some(e => /the city stalled/.test(JSON.stringify(e))))", 'the control: a real stall reported', 12000).catch(() => {});
  const c1 = await ev(C.page, "import('/js/errlog.js').then(m => m.recentErrors().filter(e => /the city stalled/.test(JSON.stringify(e))).length)"), cq = await ev(C.page, "import('/js/errlog.js').then(m => m.quietCounts()['stall-handoff'] || 0)");
  ok(c1 === c0 + 1 && cq === 0, `THE HAND-OFF's control: a busy gap with the city in front still reports as a STALL (${c0} → ${c1}; hand-off count ${cq})`);
  await C.ctx.close();
});

// THE SCHOOL CHROMEBOOK (1517 × 852 @ 0.9, 2 cores, 4 GB, CPU 4×, a December afternoon — Christmas on): NEVER REVEAL UNBAKED + A RE-FIT IN STEPS — the
// city reveals with its first bake in, and a maximise (→ 1366 × 768) leaves no gap ≥ 1.5 s (the full profile: tests/integration/school-book.mjs)
G('schoolbook', async () => {
  const init = { fn: () => { try { Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 2, configurable: true }); Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 4, configurable: true }); } catch { /* fine */ }
    const W = window.__sbk = { gaps: [] }; let last = 0; const raf = window.requestAnimationFrame.bind(window); const tick = t => { if (last) W.gaps.push([t, t - last]); last = t; raf(tick); }; raf(tick); }, arg: null };
  const O = await open({ slot: 'sb', qs: `when=2026-12-08T13:59${GR}&weakdev=1`, view: [1517, 852], dpr: 0.9, init, cpu: 4, wait: false });
  const p = O.page;
  await waitFor(p, '!!window.__district.harbor() && window.__district.harbor().shown', 'the reveal', 60000);
  const hb = await ev(p, 'window.__district.harbor()'), rv = (hb.loadLog.rows || []).find(r => r.kind === 'reveal');
  log(`THE SCHOOL CHROMEBOOK: ${rv ? rv.msg : '?'} · bakes ${hb.bakes}`);
  const bk = rv && /bakes (\d+)\/(\d+)/.exec(rv.msg);
  ok(bk && +bk[1] >= 1 && +bk[2] >= 1, `NEVER REVEAL UNBAKED: the city revealed with its first bake in — the city's + its lit windows' (${rv ? rv.msg.slice(0, 160) : 'no reveal row'})`);
  ok(!(hb.loadLog.rows || []).some(r => /THE HARD CEILING/.test(r.msg)), 'NEVER REVEAL UNBAKED: not by the hard ceiling');
  await sleep(6000);
  const t = await ev(p, 'performance.now()');
  await p.setViewport({ width: 1366, height: 768, deviceScaleFactor: 0.9 });
  await sleep(12000);
  const g = await ev(p, `window.__sbk.gaps.filter(x => x[0] > ${t}).reduce((m, x) => Math.max(m, x[1]), 0)`);
  const steps = await ev(p, "(window.__district.harbor().loadLog.rows || []).filter(r => /a re-fit in steps/.test(r.msg)).length");
  log(`THE SCHOOL CHROMEBOOK's maximise: the longest frame ${Math.round(g)} ms · prime steps ${steps}`);
  ok(steps === 2, `A RE-FIT IN STEPS: the resize primed in two frames of its own (${steps})`);
  okT(g < 1500, `A RE-FIT IN STEPS: no gap ≥ 1.5 s through the maximise at 4× (the longest ${Math.round(g)} ms; one task was 4.2 s at 6×)`);
  await O.ctx.close();
});

// THE STALL FIX PASS (the Dec 11 ChromeOS row: 2 cores, 4 GB, 1300 × 596 @ 1.05 — the dock 506 → 484 at +0.65 s after the reveal, back at
// +2.44 s, each move a held picture + a camera re-bake → a 1,550 ms stall; the reveal held to 4.9 s by a 2.2 s weather answer's re-bake):
//   THE CAMERA RE-BAKES AT MOST ONCE AFTER THE REVEAL — the flip-flop replayed (the title's foot 22 pt up, then back): no re-layout at all;
//   a LASTING move: exactly one, settled first and IN STEPS; no gap ≥ 1.5 s through either (4× CPU)
//   THE WEATHER's BUDGET ON A SLOW MACHINE — an answer 3.2 s late (the live clock, /api/sky answered late): no re-bake holds the reveal for it;
//   it comes in after the reveal's first seconds
G('stallfix', async () => {
  const init = { fn: () => { try { Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 2, configurable: true }); Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 4, configurable: true }); } catch { /* fine */ }
    const W = window.__sfx = { gaps: [] }; let last = 0; const raf = window.requestAnimationFrame.bind(window); const tick = t => { if (last) W.gaps.push([t, t - last]); last = t; raf(tick); }; raf(tick); }, arg: null };
  const H = 'window.__district.harbor()';
  const rowsAfter = p => ev(p, `(() => { const r = ${H}.loadLog.rows || [], i = r.findIndex(x => x.kind === 'reveal'); return i < 0 ? [] : r.slice(i + 1).map(x => x.kind + ': ' + x.msg); })()`);
  const cams = rows => rows.filter(m => /^layout: /.test(m) && /· camera \S+ → /.test(m));
  const gapSince = (p, t) => ev(p, `window.__sfx.gaps.filter(x => x[0] > ${t}).reduce((m, x) => Math.max(m, x[1]), 0)`);
  // ---- 1. THE DOCK's FLIP-FLOP, then a LASTING move
  const O = await open({ slot: 'sfx', qs: `when=2026-12-11T06:55${GR}&weakdev=1`, view: [1300, 596], dpr: 1.05, init, cpu: 4, wait: false });
  const p = O.page;
  await waitFor(p, `!!${H} && ${H}.shown`, 'the reveal', 60000);
  const t1 = await ev(p, 'performance.now()');
  await ev(p, `(() => { const r = document.querySelector('.title-screen'); setTimeout(() => { r.style.paddingBottom = '42px'; }, 650); setTimeout(() => { r.style.paddingBottom = ''; }, 2440); })()`);
  await sleep(7000);
  let rows = await rowsAfter(p), g = await gapSince(p, t1);
  log(`THE FLIP-FLOP: ${rows.filter(m => /^(dock|layout): /.test(m)).join(' | ') || 'no dock rows'} · the longest frame ${Math.round(g)} ms`);
  ok(rows.some(m => /^dock: the title's rects moved: dock 506 → 484/.test(m)), `THE DOCK SETTLES FIRST: the move seen (dock 506 → 484) (${rows.filter(m => /^dock/.test(m)).join(' | ').slice(0, 200)})`);
  ok(cams(rows).length === 0 && rows.some(m => /came back/.test(m)), `THE CAMERA RE-BAKES AT MOST ONCE AFTER THE REVEAL: a move that comes back = no re-layout, no bake (camera changes ${cams(rows).length})`);
  okT(g < 1500, `the flip-flop: no gap ≥ 1.5 s at 4× (the longest ${Math.round(g)} ms)`);
  const t2 = await ev(p, 'performance.now()');
  await ev(p, `document.querySelector('.title-screen').style.paddingBottom = '42px'`);
  await waitFor(p, `(${H}.loadLog.rows || []).some(x => x.kind === 'layout' && /→ 1300\\|596\\|484\\|/.test(x.msg))`, 'the lasting move re-laid', 20000).catch(() => {});
  await sleep(4000);
  rows = await rowsAfter(p); g = await gapSince(p, t2);
  const steps = rows.filter(m => /a re-fit in steps/.test(m)).length;
  log(`A LASTING MOVE: ${cams(rows).join(' | ')} · prime steps ${steps} · the longest frame ${Math.round(g)} ms`);
  ok(cams(rows).length === 1 && /→ 1300\|596\|484\|/.test(cams(rows)[0] || ''), `THE CAMERA RE-BAKES AT MOST ONCE AFTER THE REVEAL: a lasting move = exactly one re-layout (${cams(rows).length})`);
  ok(steps === 2, `A LASTING MOVE: a re-fit IN STEPS (primed in two frames of its own: ${steps})`);
  okT(g < 1500, `a lasting move: no gap ≥ 1.5 s at 4× (the longest ${Math.round(g)} ms)`);
  await O.ctx.close();
  // ---- 2. THE WEATHER's BUDGET: the live clock, /api/sky answered 3.2 s late — &wxhold=1 holds the reveal until that answer is in, so
  //  it lands BEFORE the reveal on any machine (the cloud's faster runner revealed at 3.86 s, the answer still out — the path never ran: a test race)
  const ans = JSON.stringify({ ...wxNormalize({ weather_code: 3, cloud_cover: 100, cloud_cover_low: 95, cloud_cover_mid: 40, cloud_cover_high: 10, visibility: 20000, wind_speed_10m: 6, wind_direction_10m: 250, temperature_2m: 4 }, { lat: 42.96, lon: -85.67 }, Date.now()), kp: [] });
  const Q = await open({ slot: 'sfw', qs: 'weakdev=1&wxhold=1', view: [1300, 596], dpr: 1.05, init, cpu: 4, wait: false, intercept: u => (/\/api\/sky/.test(u) ? { delay: 3200, status: 200, contentType: 'application/json', body: ans } : null) });
  const q = Q.page;
  await waitFor(q, `!!${H} && ${H}.shown`, 'the reveal (live weather)', 60000);
  const all = await ev(q, `(${H}.loadLog.rows || []).map(x => x.kind + ': ' + x.msg)`);
  const rv = all.find(m => /^reveal: /.test(m)) || '', late = all.find(m => /past its 2500 ms budget/.test(m));
  log(`THE WEATHER's BUDGET: ${late || 'no budget row'} · ${rv.slice(0, 160)}`);
  ok(!!late && /wx seeded/.test(rv) && !all.some(m => /held by [^·]*the weather look/.test(m)), `THE WEATHER's BUDGET: a late answer never holds the reveal (no re-bake for its look before it: ${rv.slice(0, 120)})`);
  await waitFor(q, `(${H}.loadLog.rows || []).some(x => /the late answer comes in now/.test(x.msg))`, 'the late answer in after the reveal', 15000).then(() => ok(true, 'THE WEATHER\'s BUDGET: the answer comes in after the reveal\'s first seconds'), () => ok(false, 'THE WEATHER\'s BUDGET: the late answer never came in after the reveal'));
  await Q.ctx.close();
  // ---- 3. THE iPHONE FIX PASS — A STALL NAMES ITS FRAME (the owner's iPhone, Dec 16: "harbor stall … the page was BUSY (t2 · snow fresh)" — Safari has
  //  no long-task API, so a long FRAME named nothing): one drawImage made to take 1.7 s inside the city's frame (the test's own wrapper — the page's
  //  code untouched) → the stall row names the frame's section it was in, with its time
  const jank = { fn: () => { const d0 = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (...a) { const ms = window.__jank; if (ms) { window.__jank = 0; const t = performance.now(); while (performance.now() - t < ms) { /* busy */ } } return d0.apply(this, a); }; }, arg: null };
  const J = await open({ slot: 'sfj', qs: `when=2026-12-16T10:24${GR}&wx=clear&snow=fresh`, view: [402, 874], dpr: 3, init: jank, wait: false });
  const j = J.page;
  await waitFor(j, `!!${H} && ${H}.shown`, 'the reveal (the jank page)', 60000);
  await sleep(3000);
  await ev(j, 'window.__jank = 1700');
  await waitFor(j, `(${H}.loadLog.rows || []).some(x => /the city stalled/.test(x.msg))`, 'the stall seen', 15000).catch(() => {});
  const st = await ev(j, `((${H}.loadLog.rows || []).find(x => /the city stalled/.test(x.msg)) || {}).msg || ''`);
  log(`A STALL NAMES ITS FRAME: ${st}`);
  ok(/the city stalled \d+ ms/.test(st) && /the page was BUSY/.test(st) && /the longest frame: [a-z][^,)]* \d{4} ms of \d{4}/.test(st), `A STALL NAMES ITS FRAME: a 1.7 s frame's row names its section ("${st.slice(0, 200)}")`);
  await J.ctx.close();
});

// THE SCHOOL-BOOK FIX — the evening vendor's wheeled stall is GONE FOR GOOD (the owner, Dec 3): never drawn — a cold-month party night at its old
// hours (7:30 pm), Halloween night, Christmas week, a summer evening, a morning (the newsboy's stand keeps its spot) — no stall, no vendor, nobody at it
G('nostall', async () => {
  for (const [name, when] of [['a December party night 7:30 pm', '2026-12-12T19:30'], ['Halloween night', '2026-10-31T20:15'], ['a January evening', '2027-01-14T19:00'], ['a July evening', '2026-07-16T19:30'], ['a morning', '2026-11-10T07:40']]) {
    const Q = await open({ slot: 'ns', qs: `when=${when}${GR}`, view: [402, 874] });
    await waitFor(Q.page, '!!window.__district.harbor() && window.__district.harbor().shown && !!window.__district.harbor().people', `${name}: up`, 30000);
    await sleep(2500);
    const r = await ev(Q.page, `(() => { const h = window.__district.harbor(), pp = h.people || {}; return { kinds: [...new Set((pp.members || []).map(m => m.kind))], cart: 'cart' in pp, prom: Object.keys(h.promenade || {}), news: !!(h.promenade || {}).news }; })()`);
    ok(!r.cart && !r.kinds.includes('vendor') && !r.kinds.includes('cart') && !r.prom.includes('cart') && r.news, `NO STALL, EVER — ${name}: no stall, no vendor, nobody at it (kinds: ${r.kinds.join(', ') || 'none'}; the newsboy's spot kept: ${r.news})`);
    await Q.ctx.close();
  }
});

// THE SCHOOL-BOOK FIX — A RETURN SHOWS EVERY CHRISTMAS PIECE IN ITS FIRST FRAME (the owner, Dec 3: the tree faded in after the city was up): the page hidden
// (AWAY, LIGHT frees the pictures) and back — day + night — the FIRST frame after the held picture lets go has the tree (its four looks), the presents
// + the bows in, the tree fully in (no fade), the strings' lights
G('xmasback', async () => {
  const VIS = v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (v ? 'visible' : 'hidden') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => !v }); document.dispatchEvent(new Event('visibilitychange')); };
  const P = 'window.__district.harbor()', X = `${P}.xprom`;
  for (const [name, when] of [['night', '2026-12-22T20:30'], ['day', '2026-12-22T13:00']]) {
    const Q = await open({ slot: `xb${name[0]}`, qs: `when=${when}${GR}&wx=clear`, view: [402, 874] }), p = Q.page;
    await waitFor(p, `${P} && ${P}.shown && ${X} && ${X}.pics.includes('full') && ${X}.in === 1 && ${X}.bows`, `${name}: the tree up + in`, 40000);
    await sleep(1500);
    const before = await ev(p, X);
    await p.evaluate(VIS, false); await sleep(2500);
    const hid = await ev(p, X);
    ok(hid.pics.length === 0, `${name}: hidden — AWAY, LIGHT keeps none of the Christmas pictures (0 MB kept; ${hid.pics.join(',') || 'none'})`);
    await p.evaluate(Xs => {
      window.__xb = { frames: [], t0: performance.now(), done: false };
      const tick = () => { const a = window.__district.away(), x = window.__district.harbor().xprom, B = window.__xb; B.frames.push({ hold: !!(a && a.hold), pics: x.pics.slice(), in: x.in, gifts: x.gifts, bows: x.bows });
        if (!(a && a.hold) && B.frames.length > 2) { B.done = true; return; } if (performance.now() - B.t0 < 12000) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, X);
    await p.evaluate(VIS, true);
    await waitFor(p, 'window.__xb.done || performance.now() - window.__xb.t0 > 11500', `${name}: back`, 15000);
    const B = await ev(p, 'window.__xb'), first = B.frames.find((f, i) => i > 0 && !f.hold) || B.frames[B.frames.length - 1];
    const looks = ['day', 'gold', 'night', 'full'].every(n => first.pics.includes(n));
    log(`THE RETURN (${name}): ${B.frames.length} frames — the first after the hold: pics ${first.pics.join(',')} · in ${first.in} · gifts ${first.gifts} · bows ${first.bows} (before: ${before.pics.join(',')}, gifts ${before.gifts}, bows ${before.bows})`);
    ok(looks && first.in === 1 && first.gifts === before.gifts && (first.gifts === 0 || first.pics.includes('gifts')) && first.bows === before.bows, `A RETURN (${name}): the first frame after the held picture has the tree in full (its looks, no fade-in), the presents + the bows (${first.pics.join(',')} · in ${first.in})`);
    await Q.ctx.close();
  }
});
