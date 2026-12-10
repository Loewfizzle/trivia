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
import { wkTouch } from './kit/wk-touch.mjs';

const BASE = (process.argv[2] || 'http://localhost:5173').replace(/\/$/, '');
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
    ok(!errs.length, `FREEFALL: no page error${errs.length ? ` — ${errs[0]}` : ''}`);
    await close();
  }
} catch (e) { ok(false, `the suite threw: ${e && e.stack || e}`); }
await W.close();
const bad = rows.filter(r => !r[0]).length;
console.log(`\nSTEER TOUCH (WebKit, iPhone 13): ${rows.length - bad} / ${rows.length}`);
process.exit(bad ? 1 : 0);
