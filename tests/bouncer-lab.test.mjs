// THE BOUNCER B1 — THE LAB, read as source (bouncer-lab.html · css/bouncer-lab.css · js/games/bouncer/lab.js · view.js — docs/bouncer.md
// "THE LAB"): unlisted, linked from nowhere, ZERO server calls; the input's rules; NIGHT ONLY; NO PILLS; zero garbage as source.
// The browser half (real touches, the request list, the layout at three phones, the shots, 4× CPU, WebKit): tests/integration/bouncer-lab.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const BN = 'js/games/bouncer/';
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('THE PAGE: noindex, linked from nowhere, mapped like Vercel\'s cleanUrls, in THE PAGES LOAD list; its own files only', () => {
  const html = read('bouncer-lab.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /<script type="module" src="js\/games\/bouncer\/lab\.js"/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/, 'no user-scalable=no');
  assert.doesNotMatch(html, /importmap|three/, 'Canvas 2D: no 3D library');
  const urls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('https://fonts.'));
  assert.deepEqual(urls, ['assets/favicon-64.png', 'css/base.css', 'css/components.css', 'css/bouncer-lab.css', 'js/games/bouncer/lab.js'], 'its own files only');
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', 'daychart.html', 'jaywalk-lab.html', 'highrise-play.html', 'freefall-play.html', 'lightsout-lab.html', 'lightsout-models.html', 'sideways-lab.html', 'sideways-play.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json', 'js/config.js', 'js/games/metas.js', 'js/games/registry.js'])
    assert.ok(!/bouncer/i.test(read(f)), `${f} does not name it (linked from nowhere; NOT a game yet: no GAMES row, no meta)`);
  assert.match(read('scripts/serve.mjs'), /path === '\/bouncer-lab'/);
  assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/bouncer-lab', "!!document\.querySelector\('#app \.bn-stage canvas\.bn-line'\)"\]/);
  assert.ok(!read('.vercelignore').split('\n').some(l => /bouncer/.test(l)), 'it ships');
  assert.match(read('CLAUDE.md'), /bouncer-lab\.html/); assert.match(read('CLAUDE.md'), /docs\/bouncer\.md/);
});

test('ZERO SERVER CALLS: the lab\'s whole module graph is nine files — no database, no /api, no room, no report; this browser keeps two keys', () => {
  const seen = new Set(), todo = [`${BN}lab.js`];
  while (todo.length) {
    const f = todo.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    for (const m of read(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+'(\.[^']+)'/gm))
      todo.push(new URL(m[1], new URL(`../${f}`, import.meta.url)).href.slice(new URL('../', import.meta.url).href.length));
  }
  assert.deepEqual([...seen].sort(), ['js/audio/settings.js', 'js/games/bouncer/bot.js', 'js/games/bouncer/engine.js', 'js/games/bouncer/lab.js', 'js/games/bouncer/night.js', 'js/games/bouncer/tuning.js',
    'js/games/bouncer/view.js', 'js/games/lightsout/rng.js', 'js/ui/dom.js'], 'nine modules: the engine, the view, the shell\'s element helper (+ the settings it reads) and the dice');
  for (const f of [...seen].filter(x => x.startsWith(BN))) {
    const src = code(f);
    assert.doesNotMatch(src, /initFirebase|firebase|profile\/api|\/api\/|sendBeacon|XMLHttpRequest|WebSocket|EventSource|reportError|errlog|[^a-zA-Z.]fetch\(|import\(/, `${f}: no database, no /api, no report, no fetch, nothing loaded later`);
    assert.doesNotMatch(src, /method:\s*'POST'/, `${f}: nothing posted`);
  }
  const lab = code(`${BN}lab.js`), keys = [...lab.matchAll(/localStorage\.(?:get|set)Item\(([^,)]+)/g)].map(m => m[1].trim());
  assert.deepEqual([...new Set(keys)].sort(), ['BEST_KEY', 'HOW_KEY']);
  assert.match(lab, /const HOW_KEY = 'bn:how:off', BEST_KEY = 'bn:lab:best';/);
  for (const m of lab.matchAll(/localStorage\.[a-zA-Z]+\(/g)) assert.match(lab.slice(Math.max(0, m.index - 160), m.index), /try \{[^}]*$/, 'every read / write of the device\'s store is inside a try (private mode)');
  assert.match(lab, /let seed = fixedSeed \? Number\(q\.get\('seed'\)\) : 1 \+ Math\.floor\(Math\.random\(\) \* 999999\);/, 'the LAB picks a night — the one Math.random on the page, never the engine\'s');
  assert.equal([...(code(`${BN}lab.js`) + code(`${BN}view.js`)).matchAll(/Math\.random/g)].length, 1);
});

test('THE INPUT: the two halves by pointerdown (never click on a plain area), non-passive + prevented; THE LOCK holds a tap, a pause drops it', () => {
  const lab = code(`${BN}lab.js`), css = read('css/bouncer-lab.css');
  assert.match(lab, /stage\.addEventListener\('pointerdown', e => \{ e\.preventDefault\(\); press\(e\.clientX < view\.G\.W \/ 2 \? IN_AWAY : IN_LET, e\); \}, \{ passive: false \}\);/, 'the LEFT half = TURN AWAY · the RIGHT half = LET IN');
  assert.match(lab, /for \(const n of \['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart'\]\) stage\.addEventListener\(n, e => \{ if \(e\.cancelable\) e\.preventDefault\(\); \}, \{ passive: false \}\);/);
  assert.doesNotMatch(lab, /stage\.addEventListener\('click'/, 'never a click on a plain area (iOS sends none)');
  assert.deepEqual([...lab.matchAll(/(\w+)\.addEventListener\('click'/g)].map(m => m[1]).sort(), ['eGo', 'howOk', 'lineGo', 'nGo', 'tab'], 'click only on REAL buttons');
  assert.doesNotMatch(lab, /swipe|pointermove|touchmove', e => \{[^}]*press/, 'tap, not swipe');
  // THE PRESS QUEUE: every tap queued in order; a tick takes the head once the door takes calls
  assert.match(lab, /if \(qN < 8\) \{ Q\[\(qH \+ qN\) & 7\] = side; qN\+\+; \}/);
  assert.match(lab, /if \(R\.ph === PH_WALK \|\| R\.ph === PH_WAIT\) \{ if \(canCall\(R\)\) \{ inp = Q\[qH\]; mine = true; \} \}/, 'inside THE LOCK the tap WAITS (a tap is allowed while the front guest is still walking up)');
  assert.match(lab, /else \{ qN = 0; pPending = 0; \}/, 'the intro, the buzzer, the flicker: a tap there is dropped');
  assert.match(lab, /if \(state !== 'run' \|\| bot\) return;/, 'no call outside a run');
  assert.match(lab, /window\.addEventListener\('blur', \(\) => \{ qN = 0; \}\);/);
  // a press is drawn in the next frame; a long stall never bursts
  assert.match(lab, /if \(!ran && qN && !paused && state === 'run' && NUM\[ACC\] > -TICK_MS \/ 2\) \{ NUM\[ACC\] -= TICK_MS; oneTick\(now\); \}/);
  assert.match(lab, /if \(NUM\[ACC\] > TICK_MS \* 6\) NUM\[ACC\] = TICK_MS;/);
  for (const rule of ['touch-action: none', '-webkit-touch-callout: none', '-webkit-user-select: none', 'user-select: none']) {
    assert.ok(css.match(/\.bn-stage \{[^}]*\}/)[0].includes(rule), `.bn-stage: ${rule}`);
    assert.ok(css.match(/\.bn-lab-on \{[^}]*\}/g).join(' ').includes(rule), `the body: ${rule}`);
  }
  assert.match(css, /\.bn-half \{[^}]*pointer-events: none;/); assert.match(css, /\.bn-hud \{[^}]*pointer-events: none;/); assert.match(css, /\.bn-sign \{[^}]*pointer-events: none;/);
});

test('THE SCREEN: the HUD (score · STREAK ×n + its meter · three strike marks by SHAPE · the speed bar), the sign, the halves, the cards — and NIGHT ONLY', () => {
  const lab = code(`${BN}lab.js`), view = code(`${BN}view.js`), css = read('css/bouncer-lab.css');
  assert.match(lab, /strikeEls = \[h\('span\.bn-strike'\), h\('span\.bn-strike'\), h\('span\.bn-strike'\)\]/);
  assert.match(css, /\.bn-strike \{[^}]*border: 2px solid #fff;/); assert.match(css, /\.bn-strike\.is-on::before, \.bn-strike\.is-on::after \{/, 'filled = used: a filled box WITH a cross — never the colour alone');
  assert.match(lab, /h\('span', 'STREAK'\), multEl, h\('div\.bn-meter', meterI\)/); assert.match(lab, /h\('div\.bn-speed', h\('div\.bn-speed-bar', speedI\), speedT\)/);
  assert.doesNotMatch(lab, /countdown|timeLeft/, 'no clock: endless');
  assert.match(lab, /h\('span\.bn-sign-h', 'TONIGHT AT THE DOOR'\), signM, signC, signW, signW2/); assert.match(lab, /signM\.textContent = R\.N\.house \? HOUSES\[R\.N\.house\]\.mark : '';/, 'the house rule\'s mark on the sign, all run');
  assert.match(lab, /h\('span\.bn-lab', 'TURN AWAY'\)/); assert.match(lab, /h\('span\.bn-lab', 'LET IN'\)/); assert.match(css, /\.bn-ghost \{[^}]*opacity: 0\.55;/, 'a faint ✕ / ✓ ghosted on each half (faint — never so dim it looks switched off: the fresh-eyes review)');
  // HOW TO PLAY: four pictures, OK + "Don't show again"
  for (const s of ['TAP A HALF', 'THE SIGN IS THE RULE', 'THE GOLD STAR', 'REMEMBER THE TROUBLEMAKER', '3 STRIKES end the night: a wrong call, or too slow.', 'Don’t show again']) assert.ok(read(`${BN}lab.js`).includes(s), `HOW TO PLAY says: ${s}`);
  assert.match(lab, /howOk\.addEventListener\('click', \(\) => \{ if \(howBox\.checked\) \{ howOff = true; try \{ localStorage\.setItem\(HOW_KEY, '1'\); \}/);
  assert.match(lab, /else if \(!howOff \|\| q\.get\('how'\) === '1'\) setState\('how'\); else showNight\(\);/, 'before the first-ever run');
  // BANNED TONIGHT: only in its 2 s (never behind a card, never again in the run)
  assert.match(view, /if \(R\.ph === PH_INTRO && live\) \{ bannedBig\(R\); return; \}/); assert.match(lab, /if \(ev & EV_START\) \{ banned\.hidden = true; sign\.classList\.remove\('is-wait'\); \}/);
  // THE FRESH-EYES FIXES: only the rope guest + the NEXT guest are in colour (a far guest's bright prop is never mistaken for the rope
  // guest's) · a pair at the rope says BOTH MUST PASS · the dark sign says the last rule still counts · each troublemaker's traits under them
  assert.match(view, /if \(k >= 2\) party\(i, xi, si, k === SLOTS - 1 \? p256 : 256, true\);/); assert.match(view, /const FAR = 31;/);
  assert.match(view, /else if \(k === 1\) \{ if \(p256 < 256\) party\(i, xi, si, 256, true\); if \(p256 > 0\) party\(i, xi, si, p256, false\); \}/, 'stepping into "next": the colours come up');
  assert.match(lab, /pairEl = h\('span\.bn-pair', \{ hidden: true \}, 'A PAIR: BOTH MUST PASS'\)/); assert.match(lab, /h\('span', 'the last rule still counts'\)/);
  assert.match(lab, /banW\.classList\.toggle\('is-two', two\);/); assert.ok(read(`${BN}lab.js`).includes('Two at the rope together? BOTH must pass.'));
  // the buzzer stands exactly as long as the line does
  assert.match(lab, /buzz\.classList\.add\('is-on'\);/); assert.match(lab, /if \(held >= 0\) \{ view\.gone\(held, now\); held = -1; buzz\.classList\.remove\('is-on'\); \}/);
  // the end card
  for (const s of ['THREE STRIKES', 'Guests let in', 'Turned away', 'Best streak', 'PLAY AGAIN']) assert.ok(lab.includes(s), `the end card: ${s}`);
  assert.match(lab, /eCause\.textContent = `\$\{r\.wrongs\} wrong call/); assert.match(lab, /eWhy\.textContent = `The last strike: \$\{lastStrike\}\. \$\{lastWhy\}`;/);
  // NIGHT ONLY: the page never reads THE GAME LOOK
  assert.doesNotMatch(lab + view, /kit\/look|currentLook|data-look|dataset\.look|ns:look|sunUp/, 'the game ignores THE GAME LOOK (the owner\'s deliberate exception)');
  // motion: transform + opacity only; reduced motion respected
  for (const k of css.matchAll(/@keyframes [\w-]+ \{((?:[^{}]*\{[^{}]*\})+)\s*\}/g)) for (const d of k[1].matchAll(/\{([^}]*)\}/g)) for (const p of d[1].split(';').map(x => x.trim()).filter(Boolean)) assert.match(p, /^(opacity|transform):/, `a keyframe animates ${p}`);
  for (const t of css.matchAll(/transition: ([^;]+);/g)) assert.match(t[1], /^(none$|(transform|opacity)[ ,])/, `a transition of ${t[1]}`);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{/); assert.match(view, /reduced = matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
  assert.doesNotMatch(css, /:hover/, 'no hover style on a touch page');
});

test('NO PILLS: every button is the shell\'s end-screen BAR (a rounded rectangle); every radius on the page\'s own sheet is a few px', () => {
  const lab = code(`${BN}lab.js`), css = read('css/bouncer-lab.css'), shell = read('css/components.css');
  assert.match(lab, /const bar = label => h\('button\.final-bar', \{ type: 'button' \}, h\('span\.final-bar-t', label\)\);/);
  assert.doesNotMatch(lab, /tubeButton|btn-primary/, 'never the neon tube (a capsule)');
  assert.match(shell, /\.final-bar \{[\s\S]{0,400}border-radius: 12px;/, 'the bar: 12 px corners');
  const radii = [...css.matchAll(/border-radius: ([^;]+);/g)].map(m => m[1]);
  assert.ok(radii.length >= 12 && radii.every(r => /^\d+px$/.test(r) && parseInt(r, 10) <= 12), `the page's radii: ${[...new Set(radii)].join(' · ')}`);
  assert.doesNotMatch(css, /^\.btn/m, 'no button style of its own'); assert.doesNotMatch(css, /999px|50%;?\s*\}/, 'no capsule, no circle box');
  // text sizes: nothing under 10 px; every input ≥ 16 px
  for (const m of css.matchAll(/font-size: ([\d.]+)px/g)) assert.ok(Number(m[1]) >= 10, `font-size ${m[1]}`);
  assert.match(css, /\.bn-line-in \{[^}]*font-size: 16px;/); assert.match(css, /\.bn-how-skip \{[^}]*min-height: 44px;[^}]*font-size: 16px;/);
  assert.match(css, /\.bn-tab \{[^}]*width: 48px; height: 48px;/, 'the LAB tab: a 48 pt corner');
});

test('ZERO GARBAGE IN PLAY, as source: the frame, the figure and the loop build no array, no object, no closure, no string', () => {
  const view = code(`${BN}view.js`), lab = code(`${BN}lab.js`);
  const cut = (src, from, to) => { const a = src.indexOf(from), b = src.indexOf(to, a + 1); assert.ok(a >= 0 && b > a, `${from} … ${to}`); return src.slice(a, b); };
  const fig = cut(view, 'function drawFigure(', 'export function createView('), party = cut(view, 'function party(', 'const ease ='), frame = cut(view, 'function frame(', 'function sign(rule'), loop = cut(lab, 'function loop(now)', 'function press(side, e)'), one = cut(lab, 'function oneTick(now)', 'function loop(now)');
  for (const [name, src] of [['drawFigure', fig], ['a party', party], ['the frame', frame], ['the loop', loop.replace(/if \(!panel\.hidden[^\n]*\n/, '')], ['a tick', one]]) {
    assert.doesNotMatch(src, /=>/, `${name}: no closure`);
    assert.doesNotMatch(src, /`/, `${name}: no built string`);
    assert.doesNotMatch(src, /\[\s*\.\.\.|\.map\(|\.filter\(|\.slice\(|new [A-Z]|= \{ |= \[|\(\{/, `${name}: no array, no object`);
    assert.doesNotMatch(src, /getBoundingClientRect|clientWidth|clientHeight|offsetWidth|getComputedStyle/, `${name}: never reads layout`);
  }
  assert.match(view, /let fP = 0, fOnly = -1;/, 'the figure\'s scratch is the module\'s');
  assert.match(lab, /const NUM = new Float64Array\(4\), ACC = 0, LAST = 1, PANEL_AT = 2;/, 'the clocks live in a typed array');
  assert.match(lab, /const Q = new Int8Array\(8\); let qH = 0, qN = 0;/);
  // the three canvases: the street once a night, the sign once a rule, the line every frame
  assert.match(view, /function night\(n\) \{ N = n; weather = n\.weather; for \(const l of L\) l\.on = 0; ropeAt = -1e9; paintStreet\(\); \}/);
  assert.equal([...lab.matchAll(/view\.sign\(/g)].length, 3, 'the sign is painted at a rule change, a resize and — under SAME AS LAST only — as a guest steps up; never a frame');
  assert.match(lab, /if \(ruleSame\(R\.rule\)\) view\.sign\(R\.rule, lastProp\(\)\);/, 'SAME AS LAST: the sign shows the last guest\'s prop');
  assert.match(view, /G\.dpr = Math\.min\(opts\.dpr \|\| 2, Math\.max\(1, window\.devicePixelRatio \|\| 1\)\);/, 'the canvases draw at 2× at most');
});

test('THE REPLAY LINE + THE PANEL: after every run replay(seed, calls, conf) is compared with the live run; a difference is RED and opens the panel', () => {
  const lab = code(`${BN}lab.js`);
  assert.match(lab, /const r = resultOf\(R\), log = logOf\(R\), v = replay\(seed, log, conf\);/);
  assert.match(lab, /const same = v\.ok && v\.score === r\.score && v\.hash === r\.hash && v\.endTick === r\.endTick && v\.guests === r\.guests;/);
  assert.match(lab, /\? `✓ REPLAY = LIVE —/); assert.match(lab, /: `✕ REPLAY ≠ LIVE —/);
  assert.match(lab, /mReplay\.classList\.toggle\('is-same', same\); mReplay\.classList\.toggle\('is-diff', !same\);/); assert.match(lab, /if \(!same\) toggle\(true\);/);
  assert.match(lab, /const line = `bn1\.\$\{seed\.toString\(36\)\}\.f\$\{family < 0 \? 'x' : family\}h\$\{house < 0 \? 'x' : house\}m\$\{mode\}r\$\{T\.from\.toString\(36\)\}s\$\{T\.speedPct\.toString\(36\)\}\.\$\{packLog\(log\)\}`;/, 'a run as ONE string');
  assert.match(lab, /const panel = h\('div\.bn-panel', \{ id: 'bn-panel', hidden: true \}/, 'closed by default');
  for (const k of ['seed', 'house', 'family', 'layer', 'speed', 'clock', 'bot', 'auto', 'how', 'panel', 'dpr']) assert.ok(read(`${BN}lab.js`).includes(`?${k}=`), `the header names ?${k}=`);
  for (const s of ['FORCE A HOUSE RULE', 'FORCE A PROP FAMILY', 'JUMP TO A RULE LAYER', 'SPEED ×', 'THE FEEL METER', 'THE REPLAY LINE', 'PRESS → DRAWN']) assert.ok(lab.includes(s), `the panel: ${s}`);
});
