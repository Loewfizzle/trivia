// OVERCLOCK — NO SIDEWAYS SCROLL, EVER (OC3 Group 0 — the owner's phone after OC2: the VICTORY screen slid left, the BEST STREAK chip + the
// XP box cut off). EVERY Overclock screen — each challenge playing + its answer, the round winner, the standings at 8 players, the final
// standings, the victory at 2 / 8 / co-winners / solo — at 390 / 402 / 430 pt wide, on the no-Firebase preview (overclock-preview.html —
// the REAL view; only scripts/serve.mjs needed, no emulators):
//   1. nothing can scroll sideways: the document's scrollWidth ≤ the viewport, and no scroll container (overflow-x auto / scroll — a box
//      that scrolls DOWN scrolls sideways too unless it says otherwise) is wider inside than out — read twice (the victory's rays turn);
//   2. a real sideways finger swipe (CDP touch, an iPhone-sized touch screen) moves nothing: window.scrollX + every element's scrollLeft
//      stay 0.
//   3. (OC9) NOTHING CUT: on the after-challenge screen no piece of THE ANSWER reaches past its scroll box's edges (the owner's iPhone: HIGHER OR
//      LOWER's first streak box was cut), and THE HEADER (01/06 · the challenge) sits whole between the corner buttons.
//   4. (OC9) ONE SCREEN: the match's end screen never scrolls DOWN either (0 px), nothing under the corner buttons.
//   node tests/integration/e2e-oc-sideways.mjs "<browser>"   (ONLY=victory,answer… · SIZES=390x844 · E2E_BASE)
import puppeteer from './kit/puppeteer.mjs';
import { planned } from './kit/planned.mjs';

const BROWSER = process.argv[2];
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const SIZES = (process.env.SIZES || '375x667,390x844,402x874,430x932').split(',').map(s => s.split('x').map(Number));
const TYPES = ['unscramble', 'memory', 'oddone', 'math', 'pattern', 'trivia', 'stroop', 'reflex', 'count', 'truefalse', 'timeline', 'closest', 'rewire',
  'missinglink', 'spellcheck', 'compass', 'sortit', 'higherlower', 'dumbluck'];
const SCEN = [
  ...TYPES.map(t => ({ g: 'play', name: `play-${t}`, qs: `type=${t}&at=play` })),
  ...TYPES.map(t => ({ g: 'answer', name: `answer-${t}`, qs: `type=${t}&at=answer&beat=answer&still=1&n=4` })),
  { g: 'typing', name: 'typing-math', qs: 'type=math&at=typing' },
  { g: 'typing', name: 'typing-missinglink', qs: 'type=missinglink&at=typing' },
  // OC9 — the other thirteen demos + the first-time rules card waiting
  ...['trivia', 'truefalse', 'math', 'closest', 'unscramble', 'spellcheck', 'timeline', 'sortit', 'memory', 'stroop', 'oddone', 'count', 'reflex'].map(t => ({ g: 'demo', name: `demo-${t}`, qs: `type=${t}&at=brief&still=1&first=other` })),
  { g: 'demo', name: 'demo-first-solo', qs: 'type=compass&at=brief&still=1&first=me&n=1' },
  { g: 'demo', name: 'demo-first-luck', qs: 'type=dumbluck&at=brief&still=1&first=sent&n=8' },
  { g: 'demo', name: 'demo-pattern', qs: 'type=pattern&at=brief&still=1' },
  { g: 'demo', name: 'demo-missinglink', qs: 'type=missinglink&at=brief&still=1' },
  // OC3B — the card + list challenges: the demo, the right / wrong moments, THE ANSWER's variants
  { g: 'demo', name: 'demo-higherlower', qs: 'type=higherlower&at=brief&still=1' },
  ...['spellcheck', 'higherlower', 'timeline', 'sortit'].flatMap(t => ['right', 'wrong'].map(a => ({ g: 'cards', name: `${a}-${t}`, qs: `type=${t}&at=${a}` }))),
  ...[0, 4, 9].map(s => ({ g: 'answer', name: `answer-higherlower-miss-${s}`, qs: `type=higherlower&at=answer&beat=answer&still=1&n=4&streak=${s}` })),
  { g: 'answer', name: 'answer-higherlower-final', qs: 'type=higherlower&at=answer&beat=answer&still=1&n=4&final=1' },
  { g: 'cards', name: 'answer-higherlower-time', qs: 'type=higherlower&at=answer&beat=answer&still=1&n=4&run=time' },
  { g: 'cards', name: 'answer-higherlower-perfect', qs: 'type=higherlower&at=answer&beat=answer&still=1&n=8&run=perfect' },
  // OC4 — the visual / reflex challenges: the crack on a tile / a card / a node / a cell (its shards fly in the fx layer), right / wrong / close,
  // Odd One Out's four families, the two demos, Signal Lock's GO (the full-screen flash) + EARLY
  ...['memory', 'stroop', 'oddone', 'count', 'reflex', 'compass', 'rewire', 'trivia', 'truefalse'].flatMap(t => ['right', 'wrong'].map(a => ({ g: 'oc4', name: `${a}-${t}`, qs: `type=${t}&at=${a}&tx=0.92` }))),
  { g: 'oc4', name: 'close-count', qs: 'type=count&at=close' },
  ...['0,1,2', '1,2,3', '2,3,0', '3,0,1'].map((f, i) => ({ g: 'oc4', name: `odd-fams-${i}`, qs: `type=oddone&at=play&fams=${f}&item=${i}` })),
  { g: 'oc4', name: 'answer-oddone-fams', qs: 'type=oddone&at=answer&beat=answer&still=1&n=4&fams=1,2,3' },
  { g: 'demo', name: 'demo-rewire', qs: 'type=rewire&at=brief&still=1' },
  { g: 'demo', name: 'demo-compass', qs: 'type=compass&at=brief&still=1' },
  { g: 'oc4', name: 'go-reflex', qs: 'type=reflex&at=play', until: "document.querySelector('.oc-rx[data-mode=go]')" },
  { g: 'results', name: 'banner-8', qs: 'type=trivia&at=answer&beat=banner&still=1&n=8' },
  { g: 'results', name: 'banner-tie', qs: 'type=trivia&at=answer&beat=banner&still=1&n=8&win=tie' },
  { g: 'results', name: 'stand-8', qs: 'type=trivia&at=answer&beat=stand&still=1&n=8&ready=1' },
  { g: 'results', name: 'final-8', qs: 'type=trivia&at=answer&final=1&beat=final&still=1&n=8' },
  { g: 'victory', name: 'victory-2', qs: 'type=trivia&at=answer&final=1&beat=victory&still=1&n=2' },
  { g: 'victory', name: 'victory-8', qs: 'type=trivia&at=answer&final=1&beat=victory&still=1&n=8' },
  { g: 'victory', name: 'victory-cowin', qs: 'type=trivia&at=answer&final=1&beat=victory&still=1&n=8&cowin=1' },
  ...[3, 5].map(n => ({ g: 'victory', name: `victory-${n}`, qs: `type=trivia&at=answer&final=1&beat=victory&still=1&n=${n}` })),
  { g: 'victory', name: 'victory-zero', qs: 'type=trivia&at=answer&final=1&beat=victory&still=1&n=8&zero=1' },
  { g: 'victory', name: 'victory-solo-pb', qs: 'type=trivia&at=answer&final=1&beat=victory&still=1&n=1&pb=new' },
  { g: 'victory', name: 'victory-solo', qs: 'type=trivia&at=answer&final=1&beat=victory&still=1&n=1' },
  // OC5 — DUMB LUCK: the sign, the odds board (no pick · yours · a crowd on one horse), the race (the off · mid-race · the stretch), THE FINISH
  // (a win · LONG SHOT! · THE HOUSE WINS · a photo finish), THE ANSWER, WINNING TICKETS · THE HOUSE WINS, a long shot's standings, the victory's
  // LONG SHOT chip
  { g: 'luck', name: 'dl-sign', qs: 'type=dumbluck&at=brief&still=1&n=4' },
  ...['none', 'mine', 'crowd'].map(p => ({ g: 'luck', name: `dl-board-${p}`, qs: `type=dumbluck&at=play&picks=${p}&n=8&freeze=1` })),
  ...[300, 8000, 14500].map(t => ({ g: 'luck', name: `dl-race-${t}`, qs: `type=dumbluck&at=race&t=${t}&n=8&freeze=1` })),
  ...['', 'long', 'house', 'you'].map(w => ({ g: 'luck', name: `dl-finish-${w || 'win'}`, qs: `type=dumbluck&at=finish&t=2500&n=8&freeze=1${w ? `&win=${w}` : ''}` })),
  { g: 'luck', name: 'dl-finish-photo', qs: 'type=dumbluck&at=finish&t=2500&n=8&freeze=1&photo=1' },
  { g: 'luck', name: 'dl-answer', qs: 'type=dumbluck&at=answer&beat=answer&still=1&n=8' },
  { g: 'luck', name: 'dl-banner', qs: 'type=dumbluck&at=answer&beat=banner&still=1&n=8' },
  { g: 'luck', name: 'dl-banner-house', qs: 'type=dumbluck&at=answer&beat=banner&still=1&n=8&win=house' },
  { g: 'luck', name: 'dl-stand-long', qs: 'type=dumbluck&at=answer&beat=stand&still=1&n=8&win=long' },
];
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const list = ONLY.length ? SCEN.filter(s => ONLY.some(o => s.g === o || s.name.includes(o))) : SCEN;

const sleep = ms => new Promise(r => setTimeout(r, ms));
// every box that would let a finger scroll it sideways: wider inside than out + overflow-x auto / scroll (the document counts too)
const PROBE = () => {
  const vw = window.innerWidth, bad = [];
  const de = document.documentElement;
  if (de.scrollWidth > vw + 1) bad.push(`document ${de.scrollWidth} > ${vw}`);
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (!/(auto|scroll)/.test(cs.overflowX)) continue;
    if (el.scrollWidth > el.clientWidth + 1) bad.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${el.scrollWidth} > ${el.clientWidth}`);
  }
  return bad;
};
const CUT = () => {
  const bad = [], R = el => el.getBoundingClientRect();
  const beat = document.querySelector('.oc-beat.is-on');
  for (const box of beat ? beat.querySelectorAll('.oc-st-scroll') : []) {
    const b = R(box);
    for (const el of box.querySelectorAll('*')) {
      const r = R(el), cs = getComputedStyle(el);
      if (r.width < 1 || r.height < 1 || cs.visibility === 'hidden' || cs.opacity === '0') continue;
      if (el.closest('svg, .oc-hl-crack, .oc-gc, [class*=glow]') || el.parentElement.closest('[class*=scroll] [class*=strip]')) continue;   // (a burst / a glow may bleed)
      if (r.left < b.left - 0.5 || r.right > b.right + 0.5) bad.push(`cut: ${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${Math.round(r.left)}…${Math.round(r.right)} in ${Math.round(b.left)}…${Math.round(b.right)}`);
    }
  }
  const ah = document.querySelector('.oc-ah');
  if (document.querySelector('.oc-st-body')) {
    if (!ah) bad.push('no after-challenge header');
    else if (getComputedStyle(ah).opacity === '1') {
      const l = R(document.querySelector('.menu-btn')), m = R(document.querySelector('.music-btn'));
      for (const c of ah.children) { if (c.hidden) continue; const r = R(c); if (r.left < l.right || r.right > m.left || r.top < l.top - 2 || r.bottom > l.bottom + 2) bad.push(`header ${c.className} ${Math.round(r.left)}…${Math.round(r.right)} outside ${Math.round(l.right)}…${Math.round(m.left)}`); }
      const nm = ah.querySelector('.oc-head-name'); if (nm.scrollWidth > nm.clientWidth + 1) bad.push('the header name is clipped');
    }
  }
  // (OC9 — the rules card: whole on the screen, its GOT IT too, nothing under a corner button, no demo text past its box)
  const slam = document.querySelector('.gk-slam');
  if (slam) {
    const cs = [...document.querySelectorAll('.menu-btn, .music-btn')].map(R);
    for (const el of slam.querySelectorAll('.gk-slam-kicker, .gk-slam-card, .gk-slam-rules li, .oc-demo, .oc-first-btn, .oc-first-who')) { const r = R(el); if (r.left < -1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight) bad.push(`${el.className} off the screen`); if (cs.some(c => r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top)) bad.push(`${el.className} under a corner button`); }
    const d = slam.querySelector('.oc-demo');
    if (d) { const b = R(d); for (const el of d.querySelectorAll('b, small, .oc-demo-cap, .oc-dm-q')) { if (el.closest('.oc-dm-card, .oc-demo-cp-cards')) continue; const r = R(el); if (r.width && (r.left < b.left || r.right > b.right || r.bottom > b.bottom + 1)) bad.push(`demo text past its box: ${el.textContent}`); } }
  }
  const fin = document.querySelector('.final');
  if (fin) {
    if (fin.scrollHeight > fin.clientHeight + 1) bad.push(`the end screen scrolls ${fin.scrollHeight - fin.clientHeight} px`);
    const corners = [...document.querySelectorAll('.menu-btn, .music-btn')].map(R);
    for (const el of fin.querySelectorAll('.fn-kick *, .oc-vic-title, .oc-vic-stamp, .oc-sign-ch, .eb-k, .eb-list li')) { const r = R(el); if (r.width && corners.some(c => r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top)) bad.push(`${el.className} under a corner button`); }
  }
  return bad;
};
const MOVED = () => {
  const out = [];
  if (window.scrollX) out.push(`window scrollX ${window.scrollX}`);
  for (const el of document.querySelectorAll('*')) if (el.scrollLeft) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} scrollLeft ${el.scrollLeft}`);
  return out;
};

const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'] });
let pass = 0, fail = 0;
const t0 = Date.now();
planned('e2e-oc-sideways', Math.max(1, list.length * SIZES.length), () => pass + fail);
for (const [w, h] of SIZES) {
  const p = await browser.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const cdp = await p.target().createCDPSession();
  for (const s of list) {
    errs.length = 0;
    let lost = '';   // (BUG HUNT, Dec 22: a screen that never came up measured an empty page — nothing scrolls there — and passed)
    await p.goto(`${BASE}/tests/integration/overclock-preview.html?${s.qs}`);
    await p.waitForFunction(() => document.body && document.body.dataset.ready, { timeout: 30000 }).catch(() => { lost = 'the screen never came up'; });
    // (OC4: a moment that comes by itself — Signal Lock's GO — is waited for, then read at once)
    if (s.until) await p.waitForFunction(s.until, { timeout: 8000, polling: 10 }).catch(() => { lost = lost || `its moment never came (${s.until})`; });
    else await sleep(s.g === 'victory' ? 2600 : s.g === 'answer' || s.g === 'results' ? 1200 : s.g === 'oc4' ? 250 : 500);
    const a = await p.evaluate(PROBE);
    await sleep(700);
    const b = await p.evaluate(PROBE);
    // a real finger: a sideways swipe right → left across the middle of the screen (then left → right) — Chromium's own touch gesture
    const y = Math.round(h * 0.45);
    let moved1 = null;
    for (const yy of [y, Math.round(h * 0.2), Math.round(h * 0.75)]) {
      await cdp.send('Input.synthesizeScrollGesture', { x: Math.round(w / 2), y: yy, xDistance: -(w - 80), yDistance: 0, gestureSourceType: 'touch', speed: 1600, preventFling: true }).catch(() => {});
      // + a sideways trackpad / wheel swipe at the same spot (Chromium's touch gesture skips a box a child takes the touch for)
      await p.mouse.move(Math.round(w / 2), yy); await p.mouse.wheel({ deltaX: 300 });
      await sleep(200);
      const m = await p.evaluate(MOVED);
      if (m.length) { moved1 = m; break; }
    }
    const moved = moved1 || await p.evaluate(MOVED);
    const bad = [...new Set([...a, ...b, ...await p.evaluate(CUT)])];
    const label = `${s.name} ${w}x${h}`;
    if (!lost && !(await p.evaluate(() => document.body.innerText.trim().length + document.querySelectorAll('canvas, svg').length))) lost = 'an empty page';
    if (!lost && !errs.length && !bad.length && !moved.length) { pass++; console.log(`  ✓ ${label}`); }
    else { fail++; console.log(`  ✗ ${label}${lost ? ` — ${lost}` : ''}${bad.length ? ` — wider: ${bad.join(' · ')}` : ''}${moved.length ? ` — the swipe moved: ${moved.join(' · ')}` : ''}`); }
    if (errs.length) console.log(`    (page errors: ${errs.slice(0, 2).join(' | ')})`);
  }
  await p.close();
}
await browser.close();
console.log(`\nNO SIDEWAYS SCROLL: ${pass}/${pass + fail} in ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(fail ? 1 : 0);
