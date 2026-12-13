// THE STEERING HOTFIX (Dec 10) — SIDEWAYS's two thumbs + FREEFALL's drag on REAL WEBKIT TOUCH, as an iPhone (isMobile, hasTouch, DPR 3).
// The owner, Justin, Bill on iPhones after SIDEWAYS 7A: "steering is 100% broken — literally nothing". 7A's ghost-thumb cure dropped
// fingers that were really on the glass; this suite holds the input to ONE rule — a finger on the glass is never dropped — on the engine
// the phones run (never Chromium alone: it passed there).
//   node tests/integration/e2e-steer-touch.mjs [<base url> = http://localhost:5173]      (a plain serve.mjs — no emulators: the test pages)
// REAL TOUCH (kit/wk-touch.mjs — WebKit's own Input.dispatchTouchEvent: its touch events AND the pointer events it makes from them):
//   hold left · hold right · two thumbs (the newest speaks; the other lifts first → the one still down speaks) · tap-tap · a hold across the
//   run's start (the starting thumb is no drift; its lift + the next press steer) · FREEFALL: a real drag turns the ring.
// iOS's OWN DELIVERIES (the page's handlers fed what iOS may do — its touch path is closed source; each one dropped a held finger under 7A):
//   A. a lostpointercapture (touch) right after the pointerdown, the finger still down
//   B. the touchstart BEFORE its pointerdown, and the newer thumb's touchend BEFORE its pointerup (two thumbs: the older one still held)
//   C. a touchstart whose touch list does not hold the new finger yet + touch coordinates 60 px off the pointer's (the bars)
//   and 7A's own cure still holds: D. a pointerdown iOS never lifts, then a touchend with NO finger left → nothing held.
// No WebKit (~/wk — the cloud): every row SKIPPED, said so, exit 0.
// SIDEWAYS DAILY B — `--daily <base>` (a DAILY_TEST=1 DAILY_TEST_OFF=sideways serve.mjs on the emulators): THE DAILY TRY on real WebKit touch —
//   THE HOW-TO's OK (a real tap) starts the try · HOLD LEFT / HOLD RIGHT steer it · hidden → PAUSED, back → the way back, the run goes on · the crash →
//   the end card · PLAY AGAIN (a real tap) → the start line → a tap → try 2.
import { wkTouch } from './kit/wk-touch.mjs';

const BASE = (process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'http://localhost:5173').replace(/\/$/, '');
const DBASE = (i => (i > 0 ? String(process.argv[i + 1] || '').replace(/\/$/, '') : ''))(process.argv.indexOf('--daily'));
const SHOTS = (i => (i > 0 ? String(process.argv[i + 1] || '') : ''))(process.argv.indexOf('--shots'));   // (THE INPUT LOG's pictures — a folder OUTSIDE the repo)
const rows = [];
const ok = (c, m) => { rows.push([!!c, m]); console.log(`${c ? 'PASS' : 'FAIL'} ${m}`); };
const W = await wkTouch();
if (!W) { console.log('SKIP — no WebKit here (~/wk/node_modules/playwright): the steering touch suite runs on the build machine'); process.exit(0); }

const wait = (p, ms) => p.waitForTimeout(ms);
try {
  // ======== SIDEWAYS — the test page (the same stage.js as the cartridge)
  {
    const { page, close } = await W.phone(`${BASE}/sideways-play.html?seed=4242`);
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.waitForFunction(() => window.__swPlay && window.__swPlay.state() === 'ready', null, { timeout: 90000 });
    const st = () => page.evaluate(() => { const s = window.__swPlay; return { st: s.state(), car: s.R.car.inp, ...s.thumbs() }; });
    const T = (type, pts) => W.touch(page, type, pts);
    const vw = page.viewportSize(), L = { x: vw.width * 0.2, y: vw.height * 0.75 }, R = { x: vw.width * 0.8, y: vw.height * 0.75 };
    // (a car can crash mid-suite: each pattern starts on a FRESH run — back to the title, one tap starts it, its lift arms it)
    let tid = 100;
    const fresh = async () => {
      if ((await st()).st === 'run') return;
      await page.evaluate(() => window.__swPlay.toTitle());
      await page.waitForFunction(() => window.__swPlay.state() === 'ready', null, { timeout: 10000 });
      const id = ++tid; await T('touchStart', [{ id, x: vw.width / 2, y: vw.height / 2 }]); await wait(page, 40); await T('touchEnd', [{ id, x: vw.width / 2, y: vw.height / 2 }]); await wait(page, 60);
    };
    // a hold across the run's start: the tap that starts the run is no drift — held 400 ms, nothing steers; its lift arms the run
    await T('touchStart', [{ id: 1, ...L }]); await wait(page, 400);
    let s = await st();
    ok(s.st === 'run' && s.input === 0, `SIDEWAYS: a hold across the run's start — the run goes, the starting thumb is no drift (input ${s.input})`);
    await T('touchEnd', [{ id: 1, ...L }]); await wait(page, 80);
    // (each pattern on a run that stays alive through it: a car that crashed mid-pattern let every thumb go — RIGHTLY — so that try is
    //  run again on a fresh run, up to 3 tries; the row says how many)
    const pattern = async (name, fn) => {
      let r = null, n = 0;
      for (n = 1; n <= 3; n++) { await fresh(); r = await fn(); if (r.samples.every(x => x.st === 'run')) break; }
      ok(r.pass(r.samples), `${name}${r.msg(r.samples)}${r.samples.every(x => x.st === 'run') ? '' : ' [the run ended in every try]'}${n > 1 ? ` (try ${Math.min(n, 3)} — the car crashed in the try before)` : ''}`);
    };
    // HOLD LEFT (a finger jitters: moves) + its lift
    await pattern('SIDEWAYS: HOLD LEFT steers left the whole hold, its lift lets go', async () => {
      const S = [];
      await T('touchStart', [{ id: 2, ...L }]); await wait(page, 120); S.push(await st());
      await T('touchMove', [{ id: 2, x: L.x + 1, y: L.y + 1 }]); await wait(page, 200);
      await T('touchMove', [{ id: 2, x: L.x + 2, y: L.y }]); await wait(page, 200); S.push(await st());
      await T('touchEnd', [{ id: 2, x: L.x + 2, y: L.y }]); await wait(page, 80); S.push(await st());
      return { samples: S, pass: s => s[0].input === 2 && s[1].input === 2 && s[1].car === 2 && s[2].input === 0 && s[2].ids.every(x => x < 0), msg: s => ` (input ${s[0].input} → ${s[1].input}, the car's ${s[1].car}; after the lift ${s[2].input}, thumbs ${s[2].ids.join(' ')})` };
    });
    // HOLD RIGHT
    await pattern('SIDEWAYS: HOLD RIGHT steers right', async () => {
      const S = [];
      await T('touchStart', [{ id: 3, ...R }]); await wait(page, 350); S.push(await st());
      await T('touchEnd', [{ id: 3, ...R }]); await wait(page, 80); S.push(await st());
      return { samples: S, pass: s => s[0].input === 3 && s[0].car === 3 && s[1].input === 0, msg: s => ` (input ${s[0].input}, the car's ${s[0].car}; after ${s[1].input})` };
    });
    // TWO THUMBS: left held, right comes → the newest speaks; both lift → nothing. (The protocol's touchStart names EVERY finger down —
    // WebKit re-presses the held one first, then the new one: the new one is the newest. Its touchEnd can't leave a finger behind (it lists
    // no stationary finger: e.touches comes out empty) — "the other lifts first" is iOS B's row, its own touch lists.)
    await pattern('SIDEWAYS: TWO THUMBS — left, the right one comes and speaks, both lift → nothing', async () => {
      const S = [];
      await T('touchStart', [{ id: 4, ...L }]); await wait(page, 120); S.push(await st());
      await T('touchStart', [{ id: 4, ...L }, { id: 5, ...R }]); await wait(page, 120); S.push(await st());
      await T('touchEnd', [{ id: 4, ...L }, { id: 5, ...R }]); await wait(page, 80); S.push(await st());
      return { samples: S, pass: s => s[0].input === 2 && s[1].input === 3 && s[2].input === 0, msg: s => ` (${s[0].input} · ${s[1].input} · ${s[2].input})` };
    });
    // TAP-TAP: two quick taps, each one a press the run hears
    await pattern('SIDEWAYS: TAP-TAP — left, right, nothing after', async () => {
      const S = [];
      await T('touchStart', [{ id: 6, ...L }]); await wait(page, 40); S.push(await st()); await T('touchEnd', [{ id: 6, ...L }]); await wait(page, 40);
      await T('touchStart', [{ id: 7, ...R }]); await wait(page, 40); S.push(await st()); await T('touchEnd', [{ id: 7, ...R }]); await wait(page, 60);
      S.push(await st());
      return { samples: S, pass: s => s[0].input === 2 && s[1].input === 3 && s[2].input === 0, msg: s => ` (${s[0].input} · ${s[1].input} · ${s[2].input})` };
    });

    // ---- iOS's OWN DELIVERIES: the page's handlers fed each one (synthetic events at the stage's canvas — the page's own listeners)
    const feed = (steps) => page.evaluate(steps => {
      const cv = document.querySelector('.sw-canvas');
      const tl = list => list.map(t => ({ identifier: t.id, clientX: t.x, clientY: t.y, target: cv }));
      for (const s of steps) {
        if (s.p) cv.dispatchEvent(new PointerEvent(s.p, { pointerId: s.id, pointerType: 'touch', isPrimary: !!s.prim, clientX: s.x, clientY: s.y, bubbles: true, cancelable: true, composed: true }));
        else { const e = new Event(s.t, { bubbles: true, cancelable: s.t !== 'touchcancel' }); Object.defineProperty(e, 'touches', { value: tl(s.touches) }); Object.defineProperty(e, 'changedTouches', { value: tl(s.changed) }); cv.dispatchEvent(e); }
      }
    }, steps);
    await feed([{ t: 'touchend', touches: [], changed: [] }]); await wait(page, 30);
    const sm = s => `input ${s.input}, thumbs ${s.ids.join(' ')}, ${s.st}`;
    // A. lostpointercapture right after the pointerdown — the finger still down
    await pattern('iOS A: a lostpointercapture right after the pointerdown, the finger still down → still steering', async () => {
      await feed([{ p: 'pointerdown', id: 901, x: L.x, y: L.y, prim: true }, { t: 'touchstart', touches: [{ id: 41, ...L }], changed: [{ id: 41, ...L }] }, { p: 'lostpointercapture', id: 901, x: L.x, y: L.y }]);
      await wait(page, 60); const S = [await st()];
      await feed([{ p: 'pointerup', id: 901, x: L.x, y: L.y }, { t: 'touchend', touches: [], changed: [{ id: 41, ...L }] }]); await wait(page, 30);
      return { samples: S, pass: s => s[0].input === 2 && s[0].ids.includes(901), msg: s => ` (${sm(s[0])})` };
    });
    // B. touchstart before pointerdown; the newer thumb's touchend before its pointerup — the older one still held
    await pattern('iOS B: touchstart before pointerdown, the newer thumb\'s touchend before its pointerup → the older thumb still held still steers', async () => {
      await feed([
        { t: 'touchstart', touches: [{ id: 51, ...L }], changed: [{ id: 51, ...L }] }, { p: 'pointerdown', id: 911, x: L.x, y: L.y, prim: true },
        { t: 'touchstart', touches: [{ id: 51, ...L }, { id: 52, ...R }], changed: [{ id: 52, ...R }] }, { p: 'pointerdown', id: 912, x: R.x, y: R.y },
        { t: 'touchend', touches: [{ id: 51, ...L }], changed: [{ id: 52, ...R }] }, { p: 'pointerup', id: 912, x: R.x, y: R.y },
      ]);
      await wait(page, 60); const S = [await st()];
      await feed([{ p: 'pointerup', id: 911, x: L.x, y: L.y }, { t: 'touchend', touches: [], changed: [{ id: 51, ...L }] }]); await wait(page, 30);
      return { samples: S, pass: s => s[0].input === 2 && s[0].ids.includes(911), msg: s => ` (${sm(s[0])})` };
    });
    // C. a touchstart whose touch list lacks the new finger + touch coordinates 60 px off the pointer's
    await pattern('iOS C: a touchstart without the new finger in its list, coordinates 60 px off → still steering', async () => {
      await feed([{ p: 'pointerdown', id: 921, x: R.x, y: R.y, prim: true }, { t: 'touchstart', touches: [], changed: [{ id: 61, x: R.x, y: R.y }] },
        { t: 'touchstart', touches: [{ id: 61, x: R.x, y: R.y - 60 }], changed: [{ id: 61, x: R.x, y: R.y - 60 }] }]);
      await wait(page, 60); const S = [await st()];
      await feed([{ p: 'pointerup', id: 921, x: R.x, y: R.y }, { t: 'touchend', touches: [], changed: [{ id: 61, ...R }] }]); await wait(page, 30);
      return { samples: S, pass: s => s[0].input === 3 && s[0].ids.includes(921), msg: s => ` (${sm(s[0])})` };
    });
    // D. 7A's ghost: a pointerdown iOS never lifts, then a touchend with NO finger left → nothing held; and a REAL finger after it steers
    await pattern('7A GHOST: a pointerdown never lifted + a touchend with no finger left → nothing held; a REAL hold after it steers', async () => {
      await feed([{ p: 'pointerdown', id: 931, x: R.x, y: R.y, prim: true }, { t: 'touchstart', touches: [{ id: 71, ...R }], changed: [{ id: 71, ...R }] }]);
      await wait(page, 40); const S = [await st()];
      await feed([{ t: 'touchend', touches: [], changed: [{ id: 71, ...R }] }]);
      await wait(page, 60); S.push(await st());
      await T('touchStart', [{ id: 8, ...L }]); await wait(page, 200); S.push(await st());
      await T('touchEnd', [{ id: 8, ...L }]); await wait(page, 30);
      return { samples: S, pass: s => s[0].input === 3 && s[1].input === 0 && s[1].ids.every(x => x < 0) && s[2].input === 2, msg: s => ` (${s[0].input} → ${s[1].input}, thumbs ${s[1].ids.join(' ')}; the real hold ${s[2].input})` };
    });
    ok(!errs.length, `SIDEWAYS: no page error${errs.length ? ` — ${errs[0]}` : ''}`);
    await close();
  }

  // ======== SIDEWAYS — THE QUICK-TAPS HOTFIX (Dec 11 — Bill: "it doesn't register, especially with a lot of immediate lefts and rights"):
  // EVERY PRESS THE PLAYER MAKES TURNS THE CAR — at least one tick, in order, never dropped. Each row: every press made vs every input change
  // the ENGINE logged (its own log — the judge's input), each press its own change to its side, in order. The lab page (the same stage.js):
  // a slow car (`speed=30`, no traffic, no chase) + THE LAB's ghost between rows (the car lives; its last changes out of THE THUMB cap's
  // second before a row starts). Real touch: WebKit's own Input.dispatchTouchEvent. Overlap (the next thumb down before the last lifts) is
  // iOS-SHAPED (the page's handlers fed iOS's lists — the protocol's touchEnd can't name a finger that stays: it empties the glass).
  {
    const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
    const { page, close } = await W.phone(`${BASE}/sideways-lab.html?seed=4242&traffic=0&chase=0&speed=30`, { ua: UA });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.waitForFunction(() => window.__sw && window.__sw.state() === 'ready', null, { timeout: 90000 });
    const vw = page.viewportSize(), L = { x: vw.width * 0.2, y: vw.height * 0.75 }, R = { x: vw.width * 0.8, y: vw.height * 0.75 };
    const T = (type, pts) => W.touch(page, type, pts);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    let tid = 1000;
    const fresh = async () => {
      if (await page.evaluate(() => window.__sw.state() !== 'run' || window.__sw.R.car.st !== 0)) {
        await page.evaluate(() => window.__sw.toTitle());
        await page.waitForFunction(() => window.__sw.state() === 'ready', null, { timeout: 10000 });
        const id = ++tid; await T('touchStart', [{ id, x: vw.width / 2, y: vw.height / 2 }]); await sleep(40); await T('touchEnd', [{ id, x: vw.width / 2, y: vw.height / 2 }]); await sleep(150);
      }
      await page.evaluate(() => window.__sw.driver('ace')); await sleep(1200);
      await page.evaluate(() => window.__sw.driver(null)); await sleep(1100);   // (the ghost's last changes out of THE THUMB cap's second)
    };
    const feed = steps => page.evaluate(steps => {
      const cv = document.querySelector('.sw-canvas');
      const tl = list => list.map(t => ({ identifier: t.id, clientX: t.x, clientY: t.y, target: cv }));
      for (const s of steps) {
        if (s.p) cv.dispatchEvent(new PointerEvent(s.p, { pointerId: s.id, pointerType: 'touch', isPrimary: !!s.prim, clientX: s.x, clientY: s.y, bubbles: true, cancelable: true, composed: true }));
        else { const e = new Event(s.t, { bubbles: true, cancelable: s.t !== 'touchcancel' }); Object.defineProperty(e, 'touches', { value: tl(s.touches) }); Object.defineProperty(e, 'changedTouches', { value: tl(s.changed) }); cv.dispatchEvent(e); }
      }
    }, steps);
    // presses (a side each) vs the engine's changes since the mark: each press its own change TO its side, in order
    const turned = (presses, log) => { const ch = log.map(e => e % 4); let j = 0, hit = 0; for (const p of presses) { let k = j; while (k < ch.length && ch[k] !== p) k++; if (k < ch.length) { hit++; j = k + 1; } } return hit; };
    // steps: [atMs, 'down' | 'up' | 'tap0' | 'jank' | 'iosdown' | 'iosup', side (jank: its ms), id]
    const pattern = async (name, steps, tail = 400) => {
      let r = null;
      for (let a = 1; a <= 3; a++) {
        await fresh();
        const m = await page.evaluate(() => ({ n: window.__sw.R.n, t: window.__sw.R.car.t, st: window.__sw.inputStats ? window.__sw.inputStats() : { wait: 0, merged: 0 } }));   // (the old stage has no counts: the BEFORE column)
        const t0 = Date.now(), held = new Map(), ios = new Map();
        for (const [at, type, side, id] of steps) {
          const w = at - (Date.now() - t0); if (w > 1) await sleep(w);
          const p = side === 2 ? L : R;
          if (type === 'down') { held.set(id, p); await T('touchStart', [...held].map(([i, q]) => ({ id: i, ...q }))); }
          else if (type === 'up') { await T('touchEnd', [{ id, ...held.get(id) }]); held.delete(id); }
          else if (type === 'tap0') { await Promise.all([T('touchStart', [{ id, ...p }]), T('touchEnd', [{ id, ...p }])]); }
          else if (type === 'jank') await page.evaluate(ms => setTimeout(() => { const t = performance.now(); while (performance.now() - t < ms) { /* a slow frame */ } }, 0), side);
          else if (type === 'iosdown') { ios.set(id, p); const all = [...ios].map(([i, q]) => ({ id: i, ...q })); await feed([{ t: 'touchstart', touches: all, changed: [{ id, ...p }] }, { p: 'pointerdown', id: 700 + id, ...p, prim: ios.size === 1 }]); }
          else if (type === 'iosup') { ios.delete(id); const all = [...ios].map(([i, q]) => ({ id: i, ...q })); await feed([{ p: 'pointerup', id: 700 + id, ...p }, { t: 'touchend', touches: all, changed: [{ id, ...p }] }]); }
        }
        await sleep(tail);
        const e = await page.evaluate(m => { const s = window.__sw, Rr = s.R, st = s.inputStats ? s.inputStats() : { wait: 0, merged: 0 }; return { log: Array.from(Rr.log.subarray(m.n, Rr.n)), alive: Rr.car.st === 0 && Rr.car.t > m.t && Rr.n >= m.n && s.state() === 'run', st: { wait: st.wait - m.st.wait, merged: st.merged - m.st.merged, longest: st.longest || 0 } }; }, m);
        const presses = steps.filter(s => s[1] === 'down' || s[1] === 'tap0' || s[1] === 'iosdown').map(s => s[2]);
        r = { presses: presses.length, hit: turned(presses, e.log), changes: e.log.length, alive: e.alive, st: e.st, tries: a };
        if (r.alive) break;
      }
      ok(r.alive && r.hit === r.presses, `QUICK TAPS: ${name} — ${r.hit} of ${r.presses} presses turned the car (${r.changes} changes · the cap held presses ${r.st.wait} ticks (the run's longest wait ${r.st.longest}) · lifts merged ${r.st.merged})${r.alive ? '' : ' [the car crashed in every try]'}${r.tries > 1 ? ` (try ${r.tries})` : ''}`);
    };
    const alt = (rate, hold, n, o = {}) => {
      const P = 1000 / rate, s = [], dn = o.ios ? 'iosdown' : 'down', up = o.ios ? 'iosup' : 'up';
      for (let i = 0; i < n; i++) { const side = o.same ? 2 : i % 2 ? 3 : 2, id = o.one ? 1 : 2000 + i; s.push([Math.round(i * P), dn, side, id], [Math.round(i * P + hold * P), up, side, id]); }
      return s.sort((a, b) => a[0] - b[0] || (a[1].endsWith('up') ? -1 : 1));
    };
    for (const r of [6, 10, 15]) await pattern(`alternating L / R at ${r} a second, a gap between (real touch)`, alt(r, 0.45, 12), r === 15 ? 1200 : 400);
    for (const r of [6, 10, 15]) await pattern(`alternating L / R at ${r} a second, OVERLAPPING — the next thumb down before the last lifts (iOS-shaped)`, alt(r, 1.5, 12, { ios: true }), r === 15 ? 1200 : 400);
    await pattern('ONE finger L-R-L-R in the same two spots at 8 a second (real touch)', alt(8, 0.4, 12, { one: true }));
    await pattern('the SAME spot again and again at 8 a second (L L L L — a double-tap shape, real touch)', alt(8, 0.4, 6, { same: true }));
    { const s = []; for (let i = 0; i < 6; i++) s.push([i * 120, 'tap0', i % 2 ? 3 : 2, 3000 + i]); await pattern('a tap SHORTER THAN ONE TICK (its press + lift back to back) ×6 (real touch)', s); }
    await pattern('a burst over THE THUMB cap — 24 taps at 15 a second with gaps, 48 changes in 1.6 s (real touch): every press waits its turn, none dropped', alt(15, 0.45, 24), 2000);
    await pattern('a 45 ms tap inside a 90 ms SLOW FRAME ×2 (real touch)', [[0, 'jank', 90, 0], [10, 'down', 2, 4001], [55, 'up', 2, 4001], [220, 'jank', 90, 0], [230, 'down', 3, 4002], [275, 'up', 3, 4002]]);
    // iOS-SHAPED CANCELS: a cancel lets go of ONLY the finger it names — a finger still on the glass keeps steering
    const cancelRow = async (name, stepsList, want) => {
      let s = null, a = 0;
      for (a = 1; a <= 3; a++) {   // (a car that went out mid-row let every thumb go — RIGHTLY: that try again, on a fresh run)
        await fresh();
        const t0 = await page.evaluate(() => window.__sw.R.car.t);
        for (const st of stepsList) { await feed(st); await sleep(120); }
        s = await page.evaluate(t0 => ({ ...window.__sw.thumbs(), car: window.__sw.R.car.inp, on: window.__sw.state() === 'run' && window.__sw.R.car.st === 0 && window.__sw.R.car.t > t0 }), t0);
        await feed([{ t: 'touchend', touches: [], changed: [] }]);
        await page.evaluate(() => window.__sw.driver('ace'));
        if (s.on) break;
      }
      ok(s.on && s.input === want && s.car === want, `QUICK TAPS iOS: ${name} → still steering (input ${s.input}, the car's ${s.car}, want ${want}; thumbs ${s.ids.join(' ')})${s.on ? '' : ' [the car went out in every try]'}${a > 1 ? ` (try ${Math.min(a, 3)})` : ''}`);
    };
    await cancelRow('a touchcancel of the NEWER thumb mid-hold (the older still listed)', [
      [{ t: 'touchstart', touches: [{ id: 1, ...L }], changed: [{ id: 1, ...L }] }, { p: 'pointerdown', id: 801, ...L, prim: true }],
      [{ t: 'touchstart', touches: [{ id: 1, ...L }, { id: 2, ...R }], changed: [{ id: 2, ...R }] }, { p: 'pointerdown', id: 802, ...R }],
      [{ p: 'pointercancel', id: 802, ...R }, { t: 'touchcancel', touches: [{ id: 1, ...L }], changed: [{ id: 2, ...R }] }]], 2);
    await cancelRow('a touchcancel right after a FRESH touchstart (the new finger cancelled)', [
      [{ t: 'touchstart', touches: [{ id: 3, ...R }], changed: [{ id: 3, ...R }] }, { p: 'pointerdown', id: 811, ...R, prim: true }],
      [{ t: 'touchstart', touches: [{ id: 3, ...R }, { id: 4, ...L }], changed: [{ id: 4, ...L }] }, { p: 'pointerdown', id: 812, ...L }, { t: 'touchcancel', touches: [{ id: 3, ...R }], changed: [{ id: 4, ...L }] }, { p: 'pointercancel', id: 812, ...L }]], 3);
    await cancelRow('a pointercancel with NO touchcancel (the finger it names goes, the other stays)', [
      [{ t: 'touchstart', touches: [{ id: 5, ...L }], changed: [{ id: 5, ...L }] }, { p: 'pointerdown', id: 821, ...L, prim: true }],
      [{ t: 'touchstart', touches: [{ id: 5, ...L }, { id: 6, ...R }], changed: [{ id: 6, ...R }] }, { p: 'pointerdown', id: 822, ...R }],
      [{ p: 'pointercancel', id: 822, ...R }]], 2);
    // THE GLASS: over a run, every point a thumb can land on is the stage (nothing above it catches a thumb but the lab's own tab)
    // (SIDEWAYS — THE LOCKDOWN CHECK: fresh() ends with 1.1 s of nobody steering — on a bend the car goes OUT and its card covers the glass
    //  (red once under the pass's load: "caught by sw-out"). The glass is sampled while the ace holds the car on the road, and only from a run
    //  that is live in that same instant — the cancel rows' own retry)
    let glassHits = null;
    for (let a = 1; a <= 3; a++) {
      await fresh();
      await page.evaluate(() => window.__sw.driver('ace')); await sleep(300);
      glassHits = await page.evaluate(() => { let bad = []; const w = innerWidth, hh = innerHeight; for (let i = 0; i < 12; i++) for (let j = 2; j < 20; j++) { const e = document.elementFromPoint((i + 0.5) * w / 12, (j + 0.5) * hh / 20); if (!e || !e.closest('.sw-stage')) bad.push(e ? e.className || e.nodeName : 'none'); } const ta = getComputedStyle(document.querySelector('.sw-stage')).touchAction + '/' + getComputedStyle(document.querySelector('.sw-canvas')).touchAction; return { bad, ta, on: window.__sw.state() === 'run' && window.__sw.R.car.st === 0 }; });
      await page.evaluate(() => window.__sw.driver(null));
      if (glassHits.on) break;
    }
    ok(glassHits.on && !glassHits.bad.length && glassHits.ta === 'none/none', `QUICK TAPS: THE GLASS — every point below the top bar lands on the stage, touch-action ${glassHits.ta}${glassHits.bad.length ? ` — caught by ${glassHits.bad.slice(0, 4).join(', ')}` : ''}`);
    ok(!errs.length, `QUICK TAPS: no page error${errs.length ? ` — ${errs[0]}` : ''}`);
    await close();
  }

  // ======== THE INPUT LOG (THE QUICK-TAPS HOTFIX — `?inputlog=1`): OFF THE ROAD while you drive (recorded quietly), shown ONLY once the run
  // is over (the test page's end screen · the lab's OUT card): the count line + the thumbs + the last events, in ONE phone screen.
  // `--shots <dir>`: its picture at 390 + 430 (the review's).
  for (const [dev, page0] of [['iPhone 13', 'sideways-play.html'], ['iPhone 14 Pro Max', 'sideways-play.html'], ['iPhone 13', 'sideways-lab.html']]) {
    if (!W.devices[dev]) { ok(false, `THE INPUT LOG: no ${dev} in this Playwright`); continue; }
    const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
    const { page, close } = await W.phone(`${BASE}/${page0}?seed=4242&inputlog=1`, { ua: UA, device: dev });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    const hook = page0.includes('lab') ? '__sw' : '__swPlay', vw = page.viewportSize();
    await page.waitForFunction(h => window[h] && window[h].state() === 'ready', hook, { timeout: 90000 });
    const L = { x: vw.width * 0.2, y: vw.height * 0.75 }, R = { x: vw.width * 0.8, y: vw.height * 0.75 };
    await W.touch(page, 'touchStart', [{ id: 1, x: vw.width / 2, y: vw.height / 2 }]); await wait(page, 40); await W.touch(page, 'touchEnd', [{ id: 1, x: vw.width / 2, y: vw.height / 2 }]); await wait(page, 300);
    for (let i = 0; i < 6; i++) { const p = i % 2 ? R : L; await W.touch(page, 'touchStart', [{ id: 10 + i, ...p }]); await wait(page, 40); await W.touch(page, 'touchEnd', [{ id: 10 + i, ...p }]); await wait(page, 50); }
    const during = await page.evaluate(h => { const b = document.querySelector('.sw-inputlog'); return { st: window[h].state(), shown: !!b && !b.hidden && b.offsetHeight > 0 }; }, hook);
    const over = await page.waitForFunction(h => ['end', 'out'].includes(window[h].state()), hook, { timeout: 90000 }).then(() => true, () => false);
    await wait(page, 700);
    const after = await page.evaluate(() => { const b = document.querySelector('.sw-inputlog'); if (!b || b.hidden) return null; const r = b.getBoundingClientRect(); return { text: b.textContent, top: r.top, bottom: r.bottom, h: innerHeight, lines: b.textContent.split('\n').length, wide: b.scrollWidth - b.clientWidth }; });   // (wide: no line cut at the edge)
    const pm = after && /PRESSES (\d+) · CHANGES (\d+)/.exec(after.text);
    ok(during.st === 'run' && !during.shown, `THE INPUT LOG (${dev}, ${page0}): OFF THE ROAD while the run is driven (state ${during.st}, shown ${during.shown})`);
    ok(over && !!after && !!pm && Number(pm[1]) >= 6 && /THUMBS/.test(after.text) && after.bottom <= after.h && after.lines <= 45 && after.wide <= 1,
      `THE INPUT LOG (${dev}, ${page0}): on the ${page0.includes('lab') ? 'OUT card' : 'end screen'} — ${pm ? `PRESSES ${pm[1]} · CHANGES ${pm[2]}` : 'no count line'}, ${after ? `${after.lines} lines, ${Math.round(after.top)} → ${Math.round(after.bottom)} of ${after.h} px` : 'not shown'}`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/inputlog-${vw.width}-${page0.includes('lab') ? 'lab-out' : 'end'}.png` });
    ok(!errs.length, `THE INPUT LOG (${dev}, ${page0}): no page error${errs.length ? ` — ${errs[0]}` : ''}`);
    await close();
  }

  // ======== FREEFALL — the test page: a real drag turns the ring (its moves land in the run's log as turns)
  {
    const { page, close } = await W.phone(`${BASE}/freefall-play.html?seed=4242`);
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.waitForFunction(() => window.__ffPlay && window.__ffPlay.view, null, { timeout: 90000 }).catch(() => {});
    await page.waitForFunction(() => window.__ffPlay && typeof window.__ffPlay.events === 'function', null, { timeout: 30000 });
    await wait(page, 1500);   // (the page's restart guard)
    const vw = page.viewportSize(), y = vw.height * 0.6;
    await page.evaluate(() => window.addEventListener('pointerdown', e => { window.__ffPid = e.pointerId; }, true));
    const drag = async (id, x0, dx, steps) => {
      await W.touch(page, 'touchStart', [{ id, x: x0, y }]); await wait(page, 60);
      for (let i = 1; i <= steps; i++) { await W.touch(page, 'touchMove', [{ id, x: x0 + dx * i / steps, y }]); await wait(page, 30); }
    };
    // (the first touch on a fresh page STARTS the run — a tap, then the drag)
    await W.touch(page, 'touchStart', [{ id: 9, x: vw.width / 2, y }]); await wait(page, 60); await W.touch(page, 'touchEnd', [{ id: 9, x: vw.width / 2, y }]); await wait(page, 400);
    const n0 = await page.evaluate(() => window.__ffPlay.log().filter(x => x.k !== 'hold').length);
    await drag(1, vw.width * 0.3, vw.width * 0.4, 10);
    const n1 = await page.evaluate(() => window.__ffPlay.log().filter(x => x.k !== 'hold').length);
    await W.touch(page, 'touchEnd', [{ id: 1, x: vw.width * 0.7, y }]); await wait(page, 100);
    ok(n1 > n0, `FREEFALL: a real touch drag turns the ring (the run's turns ${n0} → ${n1})`);
    // iOS A on FREEFALL: a lostpointercapture (touch) right after the pointerdown — the drag keeps going
    await drag(2, vw.width * 0.7, 0, 1);
    // (the REAL finger's pointer id — WebKit's own, not the touch's)
    await page.evaluate(() => { const a = document.querySelector('canvas'); a.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: window.__ffPid, pointerType: 'touch', bubbles: true })); });
    await wait(page, 600);   // (the last drag's owed turn settles first: only THIS drag's moves count)
    const m0 = await page.evaluate(() => window.__ffPlay.log().filter(x => x.k !== 'hold').length);
    for (let i = 1; i <= 8; i++) { await W.touch(page, 'touchMove', [{ id: 2, x: vw.width * (0.7 - 0.05 * i), y }]); await wait(page, 30); }
    const m1 = await page.evaluate(() => window.__ffPlay.log().filter(x => x.k !== 'hold').length);
    await W.touch(page, 'touchEnd', [{ id: 2, x: vw.width * 0.3, y }]); await wait(page, 60);
    ok(m1 > m0, `FREEFALL iOS A: a lostpointercapture right after the pointerdown — the drag still turns the ring (the run's turns ${m0} → ${m1})`);
    // THE QUICK-TAPS HOTFIX — FREEFALL's drag against the same iOS-shaped CANCELS: a second finger comes and is cancelled — the drag's finger,
    // still on the glass, keeps turning the ring (a cancel lets go of ONLY the finger it names)
    const ffCancel = async (name, id, steps) => {
      await drag(id, vw.width * 0.7, 0, 1);
      await page.evaluate(steps => {
        const cv = document.querySelector('canvas');
        const tl = list => list.map(t => ({ identifier: t.id, clientX: t.x, clientY: t.y, target: cv }));
        for (const s of steps) {
          if (s.p) cv.dispatchEvent(new PointerEvent(s.p, { pointerId: s.id, pointerType: 'touch', clientX: s.x, clientY: s.y, bubbles: true, cancelable: true }));
          else { const e = new Event(s.t, { bubbles: true, cancelable: s.t !== 'touchcancel' }); Object.defineProperty(e, 'touches', { value: tl(s.touches) }); Object.defineProperty(e, 'changedTouches', { value: tl(s.changed) }); cv.dispatchEvent(e); }
        }
      }, steps.map(s => ({ ...s, x: s.x || 40, y: s.y || y })));
      await wait(page, 600);
      const c0 = await page.evaluate(() => window.__ffPlay.log().filter(x => x.k !== 'hold').length);
      for (let i = 1; i <= 8; i++) { await W.touch(page, 'touchMove', [{ id, x: vw.width * (0.7 - 0.05 * i), y }]); await wait(page, 30); }
      const c1 = await page.evaluate(() => window.__ffPlay.log().filter(x => x.k !== 'hold').length);
      await W.touch(page, 'touchEnd', [{ id, x: vw.width * 0.3, y }]); await wait(page, 60);
      ok(c1 > c0, `FREEFALL iOS: ${name} — the drag still turns the ring (the run's turns ${c0} → ${c1})`);
    };
    const held = { id: 99, x: vw.width * 0.7, y };
    await ffCancel('a second finger\'s touchcancel mid-drag (the drag\'s finger still listed)', 3, [{ t: 'touchstart', touches: [held, { id: 98 }], changed: [{ id: 98 }] }, { p: 'pointerdown', id: 950 }, { p: 'pointercancel', id: 950 }, { t: 'touchcancel', touches: [held], changed: [{ id: 98 }] }]);
    await ffCancel('a touchcancel right after a second finger\'s fresh touchstart', 4, [{ t: 'touchstart', touches: [held, { id: 97 }], changed: [{ id: 97 }] }, { t: 'touchcancel', touches: [held], changed: [{ id: 97 }] }, { p: 'pointerdown', id: 951 }, { p: 'pointercancel', id: 951 }]);
    await ffCancel('a second finger\'s pointercancel with NO touchcancel', 5, [{ t: 'touchstart', touches: [held, { id: 96 }], changed: [{ id: 96 }] }, { p: 'pointerdown', id: 952 }, { p: 'pointercancel', id: 952 }]);
    ok(!errs.length, `FREEFALL: no page error${errs.length ? ` — ${errs[0]}` : ''}`);
    await close();
  }
  // ======== SIDEWAYS DAILY B — THE DAILY TRY (the REAL app on the emulators: the dailies' run → daily-run.js → the stage)
  if (DBASE) {
    const slot = `wkd${Date.now() % 100000}`;
    const { page, close } = await W.phone(`${DBASE}/?emu&slot=${slot}`, { ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', init: s2 => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s2}:profile`, JSON.stringify({ name: 'WKDAILY', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); localStorage.setItem('ns:look', 'night'); } catch { /* fine */ } }, initArg: slot });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    const vw = page.viewportSize(), L = { x: vw.width * 0.2, y: vw.height * 0.75 }, R = { x: vw.width * 0.8, y: vw.height * 0.75 };
    const T = (type, pts) => W.touch(page, type, pts);
    const tapAt = async (p, id) => { await T('touchStart', [{ id, ...p }]); await wait(page, 60); await T('touchEnd', [{ id, ...p }]); await wait(page, 120); };
    const tapEl = async (sel, id) => { const b = await page.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel); await tapAt(b, id); };
    const until = (fn, arg, ms = 30000) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
    const D = () => page.evaluate(() => { const r = window.__swDailyRun, s = window.__swDailyStage; return { run: r ? r.state() : '', st: s ? s.state() : '', t: s && s.run() ? s.run().car.t : -1, car: s && s.run() ? s.run().car.inp : -1, leg: r && r.leg() ? r.leg().path : '' }; });
    await until(s2 => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s2}:me`) || 'null') || {}).pid, slot, 90000);
    await page.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id: 'sideways' } })));
    const howUp = await until(() => !!document.querySelector('.dy-run .dy-sw-how .dy-sw-ok') && !!window.__swDailyStage && window.__swDailyStage.state() === 'ready', null, 90000);
    const where = howUp ? '' : await page.evaluate(() => JSON.stringify({ boot: !!document.getElementById('boot'), arcade: !!window.__arcade, run: !!document.querySelector('.dy-run'), how: !!document.querySelector('.dy-sw-how'), st: window.__swDailyStage ? window.__swDailyStage.state() : null, dr: window.__swDailyRun ? window.__swDailyRun.state() : null, txt: (document.querySelector('.dy-run') || document.body).innerText.slice(0, 160) }));
    ok(howUp, `THE DAILY (WebKit): the first visit — THE HOW-TO up over the stage${where ? ` — ${where}` : ''}`);
    if (!howUp) throw new Error('THE DAILY: never opened');
    await tapEl('.dy-run .dy-sw-ok', 41);
    ok(await until(() => window.__swDailyRun.state() === 'live' && window.__swDailyStage.state() === 'run' && window.__swDailyStage.run().car.t > 60, null, 30000), `THE DAILY: OK (a real tap) → START → the try drives (${JSON.stringify(await D())})`);
    await T('touchStart', [{ id: 42, ...L }]); await wait(page, 250); const dl = await D(); await T('touchEnd', [{ id: 42, ...L }]); await wait(page, 80);
    await T('touchStart', [{ id: 43, ...R }]); await wait(page, 250); const dr = await D(); await T('touchEnd', [{ id: 43, ...R }]); await wait(page, 80);
    ok(dl.car === 2 && dr.car === 3, `THE DAILY: HOLD LEFT / HOLD RIGHT steer the try (the car's ${dl.car} · ${dr.car})`);
    const vis = h => page.evaluate(x => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (x ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => x }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    if ((await D()).st === 'run') {
      await vis(true);
      ok(await until(() => window.__swDailyStage.state() === 'held' && window.__swDailyRun.state() === 'held', null, 5000), 'THE DAILY: hidden → PAUSED (a pause spent, the hold up)');
      const tH = (await D()).t;
      await wait(page, 1500); await vis(false);
      ok(await until(t => window.__swDailyStage.state() === 'run' && window.__swDailyStage.run().car.t > t + 30, tH, 25000), `THE DAILY: back → the way back (the server's stamp), the run goes on from tick ${tH}`);
    } else ok(false, `THE DAILY: the car crashed before the pause (${JSON.stringify(await D())})`);
    // THE QUICK-TAPS HOTFIX through a DAILY TRY (the clocked stage — the cartridge's own loop; after the way back: the road ends this try next
    // anyway): 8 quick alternating taps + 4 taps under one tick — every press made while the car was ON THE ROAD is its own change in the
    // try's log, in order (the log the server's judge replays). (The daily's course is the day's: the car may go out mid-taps — a press
    // after the out, or in its last 2 ticks, is owed nothing.)
    if ((await D()).st === 'run') {
      await page.evaluate(() => { window.__qt = []; window.addEventListener('pointerdown', () => { const r = window.__swDailyStage.run(); window.__qt.push(r.car.st === 0 ? r.car.t : -1); }, true); });
      const m0 = await page.evaluate(() => window.__swDailyStage.run().n), P = [];
      for (let i = 0; i < 8; i++) { const p = i % 2 ? R : L; P.push(i % 2 ? 3 : 2); await T('touchStart', [{ id: 60 + i, ...p }]); await wait(page, 35); await T('touchEnd', [{ id: 60 + i, ...p }]); await wait(page, 45); }
      for (let i = 0; i < 4; i++) { const p = i % 2 ? R : L; P.push(i % 2 ? 3 : 2); await Promise.all([T('touchStart', [{ id: 70 + i, ...p }]), T('touchEnd', [{ id: 70 + i, ...p }])]); await wait(page, 110); }
      await wait(page, 300);
      const g = await page.evaluate(m => { const r = window.__swDailyStage.run(); return { log: Array.from(r.log.subarray(m, r.n)), out: r.car.st === 0 ? -1 : r.car.outTick, at: window.__qt.slice(0, 12) }; }, m0);
      const owed = P.filter((p, i) => g.at[i] >= 0 && (g.out < 0 || g.at[i] < g.out - 2));
      const ch = g.log.map(e => e % 4); let j = 0, hit = 0;
      for (const p of owed) { let k = j; while (k < ch.length && ch[k] !== p) k++; if (k < ch.length) { hit++; j = k + 1; } }
      ok(owed.length > 0 && hit === owed.length, `THE DAILY: QUICK TAPS — ${hit} of ${owed.length} quick presses made on the road (of 12: 8 alternating · 4 under one tick) turned the try's car${g.out < 0 ? '' : ` (the car went out at tick ${g.out})`}`);
    } else ok(false, `THE DAILY: the car crashed before the quick taps (${JSON.stringify(await D())})`);
    // no hands: the road ends the try → the end card
    ok(await until(() => { const c = document.querySelector('.dy-run .dy-sw-end'); return !!c && c.dataset.corners != null && !!c.querySelector('.dy-sw-again'); }, null, 120000), 'THE DAILY: the crash → the end card (PLAY AGAIN)');
    await tapEl('.dy-run .dy-sw-again', 44);
    ok(await until(() => window.__swDailyStage.state() === 'ready' && !document.querySelector('.dy-sw-end'), null, 10000), 'THE DAILY: PLAY AGAIN (a real tap) → the start line');
    await tapAt({ x: vw.width / 2, y: vw.height / 2 }, 45);
    ok(await until(() => window.__swDailyRun.state() === 'live' && /\/1$/.test((window.__swDailyRun.leg() || {}).path || ''), null, 30000), `THE DAILY: a tap → try 2 (${(await D()).leg})`);
    ok(!errs.length, `THE DAILY: no page error${errs.length ? ` — ${errs[0]}` : ''}`);
    await close();
  }
} catch (e) { ok(false, `the suite threw: ${e && e.stack || e}`); }
await W.close();
const bad = rows.filter(r => !r[0]).length;
console.log(`\nSTEER TOUCH (WebKit, iPhone 13): ${rows.length - bad} / ${rows.length}`);
process.exit(bad ? 1 : 0);
