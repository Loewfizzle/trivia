// BORDERLINE — THE CHECKS (docs/borderline.md "THE PROOF"), run by borderline-lab.mjs: a skip at every moment, a page that was hidden, a lost picture, reduced motion, the finger, the
// sizes, the long names, and no server ever asked. The clock is moved by hand but where the real one is the point.
const SIZES = [[390, 844], [402, 874], [430, 932], [375, 667], [1440, 900]];
/** what sticks out of the picture, out of its button, or is too small for a finger */
const FITS = `(() => { const W = innerWidth, H = innerHeight, bad = [], seen = e => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && e.getClientRects().length; };
  for (const b of document.querySelectorAll('.bl-hud button, .bl-tab')) { if (!seen(b)) continue; const r = b.getBoundingClientRect(); if (r.left < -0.5 || r.right > W + 0.5 || r.top < 0 || r.bottom > H + 0.5) bad.push('out: ' + b.textContent); if (r.width < 44 || r.height < 44) bad.push('small: ' + b.textContent + ' ' + r.width + 'x' + r.height);
    const s = b.querySelector('span'); if (s && b.matches('.bl-choice')) { const g = document.createRange(); g.selectNodeContents(s); const t = g.getBoundingClientRect(); if (t.width > r.width - 12 || s.offsetHeight > r.height - 6) bad.push('tight: ' + s.textContent + ' ' + t.width.toFixed(0) + ' x ' + s.offsetHeight + ' in ' + r.width.toFixed(0) + ' x ' + r.height.toFixed(0)); } }
  const q = document.querySelector('.bl-q-b'), n = document.querySelector('.bl-num'); if (seen(q)) { const g = document.createRange(); g.selectNodeContents(q); if (g.getBoundingClientRect().right > n.getBoundingClientRect().left - 4) bad.push('the question meets the clock: ' + q.textContent); }
  return bad; })()`;
/** the names on the map: whole, clear of the panel + of each other */
const TAGS = `(() => { const a = [...document.querySelectorAll('.bl-hud .bl-tag.is-on > span')].map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent, l: r.left, r: r.right, u: r.top, d: r.bottom }; }).filter(b => b.r > 0), bad = [], top = document.querySelector('.bl-panel').offsetTop;
  a.forEach((x, i) => { if (x.l < 0 || x.r > innerWidth || x.d > top + 2 || x.u < 50) bad.push('out: ' + x.t + ' ' + [x.l, x.u, x.r, x.d, top].map(Math.round)); a.slice(i + 1).forEach(y => { if (x.l < y.r - 2 && y.l < x.r - 2 && x.u < y.d - 3 && y.u < x.d - 3) bad.push(x.t + ' over ' + y.t); }); }); return bad; })()`;

export async function checks({ open, ok, part = null }) {
  const all = [], page = async (...a) => { const g = await open(...a); all.push(g); return g; }, is = g => g.ev('window.__bl.state()'), sleep = ms => new Promise(r => setTimeout(r, ms)), landed = g => g.ev("Promise.all(document.querySelector('.bl-hud').getAnimations({ subtree: true }).map(a => a.finished.catch(() => 0))).then(() => 1)");
  const J = {
    async sizes() {
      for (const size of SIZES) {
        const g = await page('country=qatar&stops=1&seed=a', size, { dsf: 1 }), at = size.join('x'), bad = [], panel = await g.ev("document.querySelector('.bl-panel').offsetTop"); bad.push(...await g.ev(FITS)); await g.start(); await g.until('q', 0, 600); await landed(g); bad.push(...await g.ev(FITS)); await g.pick(false); await g.until('tell', 0, 1200); await landed(g); bad.push(...await g.ev(TAGS)); await g.until('q', 1, 500); await landed(g); bad.push(...await g.ev(FITS)); await g.pick(false); await g.until('tell', 1, 1500); await landed(g); bad.push(...await g.ev(TAGS)); await g.until('end', null, 400); await landed(g); bad.push(...await g.ev(FITS));
        ok(panel === await g.ev("document.querySelector('.bl-panel').offsetTop"), `${at}: the room for the country is measured right from the start (${panel})`); ok(!bad.length, `${at}: everything whole, in its place, big enough for a finger ${bad.join(' · ')}`); await g.close();
      }
    },
    async names() {
      const { STOPS } = await import('../../js/games/borderline/questions.js'), words = [...new Set(STOPS.flatMap(s => [...s.countries, ...s.cities]))], asks = STOPS.map(s => `${s.name.toLocaleUpperCase('en')}?`);
      for (const size of SIZES.slice(0, 4)) {
        const g = await page('country=australia&stops=1&seed=a', size, { dsf: 1 }); await g.start(); await g.until('q', 0, 600); await landed(g);
        const bad = await g.p.evaluate((ws, qs, fits) => { const out = [], b = [...document.querySelectorAll('.bl-hud .bl-choice')], q = document.querySelector('.bl-q-b'); for (let i = 0; i < Math.max(ws.length, qs.length); i++) { const w = ws[i % ws.length].toLocaleUpperCase('en'), x = b[i % 4]; x.firstChild.textContent = w; x.classList.toggle('is-long', w.length > 12); q.textContent = qs[i % qs.length]; out.push(...(0, eval)(fits)); } return [...new Set(out)]; }, words, asks, FITS);
        ok(!bad.length, `${size.join('x')}: all ${words.length} names fit their buttons (UNITED ARAB EMIRATES, PAPUA NEW GUINEA) ${bad.join(' · ')}`); await g.close();
      }
    },
    async tags() {
      const { STOPS } = await import('../../js/games/borderline/questions.js'), bad = [];
      await Promise.all([0, 1, 2].map(async part => { for (const s of STOPS.filter((_, i) => i % 3 === part)) { const g = await page(`country=${s.key}&stops=1&seed=a`, [375, 667], { dsf: 1 }); await g.start(); for (const q of [0, 1]) { await g.until('q', q, 300); await g.pick(false); await g.until('tell', q, 1500); await landed(g); for (const b of await g.ev(TAGS)) bad.push(`${s.key}: ${b}`); } await g.close(); } }));
      ok(!bad.length, `the twelve countries' wrong reveals at 375x667: every name whole, none over another ${bad.join(' · ')}`);
    },
    async skips() {
      const g = await page('country=japan&stops=5&seed=b', [390, 844], { dsf: 1 }); await g.start(); let steps = 0, last = '', asked = 0;
      // (a tap every 210 ms, whatever is on — only the reveals + the changes may listen)
      while (last !== 'end' && steps++ < 900) { last = await g.ev(`(() => { const s = __bl; for (let i = 0; i < 6; i++) { const r = s.run(); if (r.phase === 'q') { const a = r.stops[r.i].asks[r.q]; s.answer((r.i + r.q) % 2 ? a.right : (a.right + 1) % 4); } s.skip(); s.play(70); s.play(70); s.play(70); } return s.run().phase; })()`); } asked = await g.ev('__bl.run().marks.flat().filter(m => m != null).length');
      const c = await g.ev('({ fill: __bl.channels.fill.b, stop: !!__bl.globe().stop(), used: __bl.run().used.flat().length })'); ok(last === 'end' && asked === 10 && !c.stop, `a skip at every moment: ten questions asked, the run ends on the globe (${last}, ${asked})`);
      const h = await page('country=chad&stops=1&seed=b', [390, 844], { dsf: 1 }); await h.start(); await h.until('q', 0, 400); await h.pick(true); await h.until('turn', null, 0);
      await h.play(230); await h.ev('__bl.skip()'); await h.play(700); const s = await h.ev('({ wave: __bl.show.wave, mood: __bl.show.mood, fill: __bl.show.fill, crest: __bl.show.crest, phase: __bl.run().phase })'); ok(s.wave > 0.5 && s.mood === 1 && s.fill === 0 && s.crest === 0 && s.phase === 'q', `a skipped change is simply done: dark + gold, the block hollow (${JSON.stringify(s)})`); await g.close(); await h.close();
    },
    async hidden() {
      const g = await page('country=nepal&stops=1&seed=a', [390, 844], { dsf: 1 }); await g.ev('__bl.go(1)'); await g.p.waitForFunction("__bl.run().phase === 'q'", { timeout: 20000 }); await g.ev('__bl.hold(true)'); await sleep(2600); await g.ev('__bl.hold(false)'); await sleep(250); const a = await is(g); ok(a.phase === 'q' && a.left < 5600 && a.left > 3000, `away 2.6 s in a question: the clock kept running (${Math.round(a.left)} ms left)`);
      await g.ev('__bl.hold(true)'); await sleep(a.left + 1500); await g.ev('__bl.hold(false)'); await g.p.waitForFunction("__bl.run().phase === 'tell'", { timeout: 6000 }); const b = await is(g); ok(b.marks[0][0] === false && b.q === 0, 'away past its end: a miss, told now');
      await g.ev('__bl.hold(true)'); await sleep(5200); await g.ev('__bl.hold(false)'); await sleep(200); const c = await is(g); ok(c.phase === 'tell', `away in a reveal: it waits where it was (${c.phase})`); await g.close();
    },
    async context() {
      const g = await page('country=brazil&stops=1&seed=a', [390, 844], { dsf: 1 }); await g.start(); await g.until('q', 0, 900);
      const mean = () => g.ev(`(() => { __bl.draw(); const c = document.querySelector('.bl-canvas'), k = document.createElement('canvas'); k.width = 60; k.height = 120; const x = k.getContext('2d'); x.drawImage(c, 0, 0, 60, 120); const d = x.getImageData(0, 0, 60, 60).data; let lime = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 150 && d[i + 2] < 110) lime++; return lime; })()`);
      const before = await mean(); await g.ev("(() => { const c = document.querySelector('.bl-canvas'), x = (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context'); window.__x = x; x.loseContext(); })()"); await sleep(300); await g.play(300); const lost = await g.ev("document.querySelector('.bl-stage').classList.contains('is-lost')"); await g.ev('__x.restoreContext()'); await sleep(700); await g.play(300); const after = await mean(), s = await is(g);
      ok(lost && before > 200 && Math.abs(after - before) < before * 0.1, `a lost picture comes back the same (${before} lime points, then ${after})`); ok(s.phase === 'q', `the question went on under it (${s.phase})`); await g.close();
    },
    async calm() {
      const g = await page('country=slovenia&stops=1&seed=a', [390, 844], { dsf: 1, calm: true }); await g.start(); const seen = []; for (let i = 0; i < 90; i++) { await g.play(50); seen.push(await g.ev('({ d: __bl.pose().dist, spin: __bl.show.spin, p: __bl.run().phase })')); }
      const dists = new Set(seen.map(s => s.d.toFixed(3))); ok(dists.size <= 3 && seen.every(s => s.spin === 0), `reduced motion: a cut behind a short fade, no whip, no swoop (${dists.size} places)`); await g.until('q', 0, 200); const at = await g.ev('__bl.show.lift'); ok(at === 1, 'the block is up'); await g.pick(true); await g.until('end', null, 300); await g.close();
    },
    async finger() {
      const g = await page('country=chile&stops=1&seed=a', [390, 844], { dsf: 1 }), lon = () => g.ev('__bl.pose().lon'), t = g.p.touchscreen, drag = async (x0, x1, ms, n) => { await t.touchStart(x0, 380); for (let i = 1; i <= n; i++) { await t.touchMove(x0 + (x1 - x0) * i / n, 380); if (ms) await sleep(ms); } if (ms) await sleep(150); await t.touchEnd(); };
      const a = await lon(); await drag(120, 260, 22, 12); const b = await lon(); await sleep(200); ok(a - b > 0.4 && (await is(g)).phase === 'open', `a slow finger turns the globe and starts nothing (${(a - b).toFixed(2)})`);
      // (the flick in the page itself, 8 ms a step: through the driver a busy machine makes it a slow drag)
      await g.ev("(() => { const e = document.querySelector('.bl-canvas'), f = (t, x) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: 380 })), w = () => { const a = performance.now(); while (performance.now() - a < 8); }; f('pointerdown', 300); for (let i = 1; i <= 5; i++) { w(); f('pointermove', 300 - i * 30); } f('pointerup', 150); })()"); await g.p.waitForFunction("__bl.run().phase !== 'open'", { timeout: 6000 }).catch(() => {}); ok((await is(g)).phase !== 'open', 'a flick starts the run');
      await g.p.click('.bl-back'); await sleep(1500); const c = await g.ev("({ phase: __bl.run().phase, mode: document.querySelector('.bl-hud').dataset.mode, stop: !!__bl.globe().stop() })"); ok(c.phase === 'open' && c.mode === 'open' && !c.stop, 'BACK: the opener again'); await g.p.tap('.bl-start'); await g.p.waitForFunction("__bl.run().phase === 'spin'", { timeout: 5000 }); ok(true, 'START starts it');
      await g.until('q', 0, 300); await g.p.tap('.bl-choice:nth-child(3)'); const d = await g.ev('({ p: __bl.run().phase, k: __bl.run().pick })'); ok(d.p === 'held' && d.k === 2, 'a tap answers, at once'); await g.until('tell', 0, 400); await g.p.touchscreen.tap(195, 300); ok((await is(g)).phase === 'turn', 'a tap on the picture skips the reveal');
      await g.until('end', null, 700); await landed(g); await g.p.tap('.bl-end .bl-start'); await g.play(50); await g.ev('(async () => { for (let i = 0; i < 100 && __bl.run().phase === "open"; i++) { await new Promise(r => setTimeout(r, 50)); __bl.play(1); } })()'); const e = await is(g); ok(e.phase === 'spin' && e.marks.flat().every(m => m == null), 'AGAIN: a new run, its marks empty'); await g.close();
    },
    async late() {
      const g = await page('seed=late', [390, 844], { dsf: 1, fail: /\/c\/[a-z]+\.bin/, fails: 5 }); await g.p.waitForFunction("__bl.run() && __bl.globe()", { timeout: 9000 }); await g.start(); ok((await is(g)).phase === 'spin', 'a map file that failed five times is asked for again: START still starts'); await g.close();
    },
  };
  const q = Object.entries(J).filter(([k]) => !part || part.includes(k)); await Promise.all([0, 1, 2].map(async () => { while (q.length) { const [k, f] = q.shift(); try { await f(); } catch (e) { ok(false, `${k}: ${e.message}`); } } }));
  const errs = all.flatMap(g => g.errs), out = [...new Set(all.flatMap(g => g.asked))].filter(u => /\/api\/|firebase|googleapis\.com\/(?!css|.*font)|identitytoolkit/i.test(u)); const real = errs.filter(e => !/ERR_FAILED/.test(e)); ok(!real.length, `no error on any of ${all.length} pages ${[...new Set(real)].slice(0, 4).join(' · ')}`); ok(!out.length, `the server was never asked ${out.join(' ')}`);
  const hosts = [...new Set(all.flatMap(g => g.asked).filter(u => /^http/.test(u)).map(u => new URL(u).host))]; console.log(`     hosts: ${hosts.join(', ')}`);
}
