// PRISM WRAP — SHARE AT THE TAP (docs/games/passes/prism-wrap.md): the card is BUILT BEFORE THE TAP (kit/share-run.js#prepRunCard, warmed by ui/final.js; THE
// DROP's by its end card): PRISM DROP's + OVERCLOCK's podium SHARE + THE DROP's — a phone that shares files (the sheet within 60 ms of the tap, the tap's
// activation still live, one PNG), one that can't (YOUR CARD — PRESS AND HOLD TO SAVE), one that refuses (the same sheet + a SHARE tube). No Firebase.
//   node tests/integration/share-tap.mjs "<chromium>"      (E2E_BASE=http://localhost:5173)
import puppeteer from './kit/puppeteer.mjs';
const B = `${process.env.E2E_BASE || 'http://localhost:5173'}/tests/integration/`;
const browser = await puppeteer.launch({ executablePath: process.argv[2], headless: true, args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let bad = 0, n = 0;
const ok = (c, what) => { n++; if (!c) bad++; console.log(`${c ? 'OK  ' : 'FAIL'} ${what}`); };
for (const [name, url, sel] of [['prism', 'endboard-preview.html?game=prism&mode=solo&case=out', '.final-share'], ['overclock', 'endboard-preview.html?game=overclock&mode=solo&case=out&look=day', '.final-share'], ['drop', 'daily-preview.html?view=drop&end=1', '.dr-share']])
  for (const mode of ['ok', 'none', 'refused']) {
    const p = await browser.newPage(); p.on('pageerror', e => ok(false, `${name}: ${e.message}`));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(m => { window.__sh = []; if (m === 'none') { navigator.share = undefined; navigator.canShare = undefined; } else { navigator.canShare = () => true; navigator.share = async o => { window.__sh.push({ t: performance.now(), files: (o.files || []).map(f => [f.name, f.size]), text: o.text, live: navigator.userActivation.isActive }); if (m === 'refused') throw new DOMException('no', 'NotAllowedError'); }; } }, mode);
    await p.goto(B + url, { waitUntil: 'load' }); await p.waitForSelector(sel); await new Promise(r => setTimeout(r, 6000));
    const box = await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); window.__t0 = 0; document.querySelector(s).addEventListener('click', () => { window.__t0 = performance.now(); }, true); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
    await p.touchscreen.tap(...box); await new Promise(r => setTimeout(r, 1200));
    const o = await p.evaluate(() => ({ t0: window.__t0, sh: window.__sh, sheet: (document.querySelector('.shr-sheet') || {}).innerText }));
    if (mode !== 'none') { const x = o.sh[0]; ok(o.sh.length === 1 && x.t - o.t0 < 60 && x.live && x.files.length === 1 && x.files[0][1] > 20000 && /neonspeakeasy\.com/.test(x.text), `${name} · ${mode}: the share sheet ${x ? (x.t - o.t0).toFixed(1) : '—'} ms after the tap, its activation live, one PNG (${x ? JSON.stringify(x.files) : ''})`); }
    if (mode === 'ok') ok(!o.sheet, `${name}: no sheet of ours over the phone's`);
    else ok(/YOUR CARD/.test(o.sheet || '') && /PRESS AND HOLD TO SAVE/.test(o.sheet) && (mode === 'none' ? o.sh.length === 0 : /SHARE/.test(o.sheet)), `${name} · ${mode}: YOUR CARD, PRESS AND HOLD TO SAVE${mode === 'refused' ? ' + SHARE' : ''}`);
    await p.close();
  }
await browser.close();
console.log(`checks ${n - bad}/${n} passed`);
process.exit(bad ? 1 : 0);
