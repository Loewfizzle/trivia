// THE BOUNCER B1 — THE LAB, read as source (bouncer-lab.html · css/bouncer-lab.css · js/games/bouncer/lab.js · view.js — docs/bouncer.md
// "THE LAB"): unlisted, linked from nowhere, ZERO server calls; the input's rules; NIGHT ONLY; NO PILLS; zero garbage as source.
// B2a: THE SPRITE VIEW (view.js) + the grey boxes kept (view-grey.js) + THE GUESTS' PACK (sprites.js · assets/bouncer/guests.json: every
// key the view asks for is in it, every atlas it names is there) + THE READABILITY TEST (lab-read.js).
// The browser half (real touches, the request list, the layout at three phones, the shots, 4× CPU, WebKit): tests/integration/bouncer-lab.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { PROPS, BODIES, BAN, BAN_T, TRAITS, TRAIT_KEYS, WIDE, PAIR_WIDE, SL_TORSO } from '../js/games/bouncer/tuning.js';
import { checkFit, pairs } from './bouncer-fit.mjs';
import { FRAME_KEYS, PROP_KEYS, ATLAS_KEYS, OUTFIT_KEYS, OUTFIT_FRAMES, layerKey, TINT_MAX, NF, NK, K_GLOW_L, K_PHONE_L, K_TRAIT, F_ROPE, F_WALK, F_AWAY, F_IN } from '../js/games/bouncer/sprites.js';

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

/** a module's static graph (every file it reaches by import … from) */
function graphOf(entry) {
  const seen = new Set(), todo = [entry];
  while (todo.length) {
    const f = todo.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    for (const m of read(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+'(\.[^']+)'/gm))
      todo.push(new URL(m[1], new URL(`../${f}`, import.meta.url)).href.slice(new URL('../', import.meta.url).href.length));
  }
  return seen;
}
// (THE PACKAGE, PART 1 — THE SOUND: + the SITE's audio engine (engine.js · its settings · THE SOUND TABLE · the shared effects' kit ·
//  the lazy-import helper the engine carries) and the game's own three sound files: thirteen → twenty)
const LAB_GRAPH = ['js/audio/engine.js', 'js/audio/settings.js', 'js/audio/sfx-kit.js', 'js/audio/sound-state.js', 'js/games/bouncer/bot.js', 'js/games/bouncer/credits.js', 'js/games/bouncer/engine.js', 'js/games/bouncer/lab-read.js', 'js/games/bouncer/lab.js', 'js/games/bouncer/night.js',
  'js/games/bouncer/sfx.js', 'js/games/bouncer/sound-data.js', 'js/games/bouncer/sound.js', 'js/games/bouncer/sprites.js', 'js/games/bouncer/tuning.js', 'js/games/bouncer/view-grey.js', 'js/games/bouncer/view.js', 'js/games/lightsout/rng.js', 'js/ui/dom.js', 'js/ui/lazy-import.js'];

test('ZERO SERVER CALLS: the lab\'s whole module graph is twenty files — no database, no /api, no room, no report; its fetches are the guests\' pack + the sounds (static files); the shared audio engine\'s beacons stop at the page; this browser keeps two keys', () => {
  const seen = graphOf(`${BN}lab.js`);
  assert.deepEqual([...seen].sort(), LAB_GRAPH, 'twenty modules: the engine, the two views, the pack\'s loader, THE READABILITY TEST, the credits, the shell\'s element helper, the dice — and THE SOUND: the site\'s audio engine (+ its settings, THE SOUND TABLE, the effects\' kit, its lazy-import helper), the game\'s cues, player and generated table');
  // THE ART'S CREDITS are ON the page (CC BY): every line of credits.js, in the panel — as text (the page links to nothing)
  assert.match(code(`${BN}lab.js`), /BOUNCER_CREDITS\.map\(c => h\('p\.bn-line-p', `\$\{c\.title\} — \$\{c\.by\} — \$\{c\.licence\} — \$\{c\.link\}`\)\)/);
  // THE DOOR STAYS SHUT (THE PACKAGE, PART 1): the shared audio engine may call the server from wherever it runs (it counts a leave
  // once, site-wide) — on THIS page every request to /api/ stops before it leaves the phone, and the debug flag is dropped first.
  // The guard is the first thing the page does, and the ONLY place a bouncer file names the server.
  const GUARD = /if \(q\.has\('debug'\)\) \{ try \{ q\.delete\('debug'\); history\.replaceState\(null, '', `\$\{location\.pathname\}\$\{q\.toString\(\) \? `\?\$\{q\}` : ''\}`\); \} catch \{[^}]*\} \}\s*const toServer = u => \{ try \{ return new URL\(String\(\(u && u\.url\) \|\| u\), location\.href\)\.pathname\.startsWith\('\/api\/'\); \} catch \{ return false; \} \};\s*const pageFetch = window\.fetch\.bind\(window\), pageBeacon = navigator\.sendBeacon \? navigator\.sendBeacon\.bind\(navigator\) : null;\s*window\.fetch = \(u, o\) => \(toServer\(u\) \? Promise\.reject\(new TypeError\('this page never calls the server'\)\) : pageFetch\(u, o\)\);\s*if \(pageBeacon\) navigator\.sendBeacon = \(u, d\) => \(toServer\(u\) \? true : pageBeacon\(u, d\)\);/;
  const lab0 = code(`${BN}lab.js`);
  assert.match(lab0, GUARD, 'the guard: /api/ is unreachable from this page');
  assert.ok(lab0.search(GUARD) < lab0.indexOf('const app = document.getElementById'), '… before the page does anything else');
  for (const f of [...seen].filter(x => x.startsWith(BN))) {
    const src = f === `${BN}lab.js` ? code(f).replace(GUARD, '') : code(f);
    assert.doesNotMatch(src, /initFirebase|firebase|profile\/api|\/api\/|sendBeacon|XMLHttpRequest|WebSocket|EventSource|reportError|errlog/, `${f}: no database, no /api, no report`);
    assert.doesNotMatch(src, /method:\s*'POST'/, `${f}: nothing posted`);
    const fetches = [...src.matchAll(/[^a-zA-Z.]fetch\(([^)]*)\)/g)].map(m => m[1]), later = [...src.matchAll(/[^a-zA-Z.]import\(([^)]*)\)/g)].map(m => m[1]);
    assert.deepEqual(fetches, f === `${BN}sprites.js` ? ['PACK_URL + name'] : f === `${BN}sfx.js` ? ['u, o'] : [], `${f}: no fetch — but the pack's loader's ONE and the sounds' ONE (GET, this site's own static files)`);
    assert.deepEqual(later, [], `${f}: nothing loaded later (a lazy module would need THE SKEW WRAPPER, whose check asks /api/time)`);
  }
  assert.match(code(`${BN}sprites.js`), /export const PACK_URL = '\/assets\/bouncer\/';/, 'the pack lives under /assets/bouncer/ (an absolute path of this site: cached like every asset)');
  assert.match(code(`${BN}lab.js`), /if \(READ\) startRead\(app, q\);\s*else boot\(\);/, 'THE READABILITY TEST: the same page, another start');
  const lab = code(`${BN}lab.js`), keys = [...lab.matchAll(/localStorage\.(?:get|set)Item\(([^,)]+)/g)].map(m => m[1].trim());
  assert.deepEqual([...new Set(keys)].sort(), ['BEST_KEY', 'HOW_KEY']);
  assert.match(lab, /const HOW_KEY = 'bn:how:off', BEST_KEY = 'bn:lab:best';/);
  for (const m of lab.matchAll(/localStorage\.[a-zA-Z]+\(/g)) assert.match(lab.slice(Math.max(0, m.index - 160), m.index), /try \{[^}]*$/, 'every read / write of the device\'s store is inside a try (private mode)');
  assert.match(lab, /let seed = fixedSeed \? Number\(q\.get\('seed'\)\) : 1 \+ Math\.floor\(Math\.random\(\) \* 999999\);/, 'the LAB picks a night — the one Math.random on the page, never the engine\'s');
  assert.equal([...(code(`${BN}lab.js`) + code(`${BN}view.js`) + code(`${BN}view-grey.js`) + code(`${BN}sprites.js`)).matchAll(/Math\.random/g)].length, 1);
});

test('THE INPUT (THE PACKAGE, PART 1): a TAP on a half or a SWIPE — pointer events (never click on a plain area), non-passive + prevented; one gesture = at most ONE call; a gesture that starts in a beat / a pause is dead; a call only AT THE ROPE — a tap in plain view of the walk waits, a pause drops it', () => {
  const lab = code(`${BN}lab.js`), css = read('css/bouncer-lab.css');
  // the four pointer events on the stage — the down one non-passive + prevented
  assert.match(lab, /stage\.addEventListener\('pointerdown', ptDown, \{ passive: false \}\);\s*stage\.addEventListener\('pointermove', ptMove, \{ passive: true \}\);\s*stage\.addEventListener\('pointerup', ptUp, \{ passive: true \}\);\s*stage\.addEventListener\('pointercancel', ptCancel, \{ passive: true \}\);/);
  assert.match(lab, /function ptDown\(e\) \{\s*e\.preventDefault\(\);\s*if \(pId !== -1\) return;/, 'one finger at a time');
  assert.match(lab, /const SWIPE = Object\.freeze\(\{ slop: 10, commit: 0\.25, flickV: 0\.5, flickMin: 28, tapMs: 500 \}\);/, 'a tap moves under 10 px and lifts within 0.5 s; a swipe commits at a quarter of the width, or on a flick');
  // A TAP = the half it went DOWN on, at its lift: the LEFT half = TURN AWAY · the RIGHT half = LET IN
  assert.match(lab, /if \(now - PT\[P_T0\] <= SWIPE\.tapMs\) press\(PT\[P_X0\] < view\.G\.W \/ 2 \? IN_AWAY : IN_LET, e\);/, 'a tap: the LEFT half = TURN AWAY · the RIGHT half = LET IN');
  // A SWIPE: RIGHT = LET IN · LEFT = TURN AWAY (the same sides); the guest follows; past the threshold the call commits AT ONCE
  assert.match(lab, /if \(view\.drag\) view\.drag\(pI, dx\);\s*arm\(dx > 0 \? IN_LET : IN_AWAY\);\s*if \(dx >= SWIPE\.commit \* view\.G\.W \|\| dx <= -SWIPE\.commit \* view\.G\.W\) \{ pDone = true; swipes\+\+; arm\(0\); press\(dx > 0 \? IN_LET : IN_AWAY, e\); \}/, 'past a quarter of the width: the call, in the drag\'s direction');
  assert.match(lab, /if \(\(dx >= SWIPE\.flickMin && v >= SWIPE\.flickV\) \|\| \(dx <= -SWIPE\.flickMin && v <= -SWIPE\.flickV\)\) \{ pDone = true; swipes\+\+; press\(dx > 0 \? IN_LET : IN_AWAY, e\); return; \}\s*if \(view\.release\) view\.release\(now - NUM\[HELD\]\);/, 'a fast flick commits; anything else snaps back with no call');
  assert.match(lab, /function arm\(side\) \{ if \(side === armed\) return; armed = side; halfA\.classList\.toggle\('is-arm', side === IN_AWAY\); halfL\.classList\.toggle\('is-arm', side === IN_LET\); \}/, 'the half a drag heads for lights up (written only when it changes)');
  assert.match(css, /\.bn-half\.is-arm \.bn-ghost \{ opacity: 1; transform: scale\(1\.18\); \}/);
  // NEVER A DOUBLE CALL: a committed gesture is spent (its moves + its lift do nothing more)
  assert.match(lab, /if \(e\.pointerId !== pId \|\| pDead \|\| pDone\) return;/); assert.match(lab, /if \(pDead \|\| pDone\) return;/);
  assert.equal([...lab.matchAll(/press\((?:dx > 0 \? IN_LET : IN_AWAY|PT\[P_X0\] < view\.G\.W \/ 2 \? IN_AWAY : IN_LET), e\)/g)].length, 3, 'three places make a call from a gesture — each ends it');
  // A GESTURE THAT STARTS IN A BEAT / A PAUSE DOES NOTHING
  assert.match(lab, /pDead = state !== 'run' \|\| !!bot \|\| !\(R\.ph === PH_WAIT \|\| R\.ph === PH_WALK\);/, 'dead from its start: off a run, a rule\'s beat, a miss\'s pause');
  assert.match(lab, /if \(R\.i !== pI \|\| state !== 'run'\) \{ pDead = true; arm\(0\); if \(view\.release\) view\.release\(now - NUM\[HELD\]\); return; \}/, 'the guest went under the finger: it holds nobody');
  // a wrong call by a swipe, or one the queue drops: the guest springs back
  assert.match(lab, /if \(isBan\) view\.banPic\(buzzPic, [^\n]*\n\s*if \(view\.release\) view\.release\(now\);/, 'a wrong call by a swipe: the guest stays and springs back');
  assert.match(lab, /function ptCancel\(e\) \{ if \(e\.pointerId !== pId\) return; pId = -1; arm\(0\); if \(!pDead && pDrag && !pDone && view\.release\) view\.release\(performance\.now\(\) - NUM\[HELD\]\); \}/, 'a cancelled touch calls nothing');
  assert.match(lab, /for \(const n of \['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart'\]\) stage\.addEventListener\(n, e => \{ if \(e\.cancelable\) e\.preventDefault\(\); \}, \{ passive: false \}\);/);
  assert.doesNotMatch(lab, /stage\.addEventListener\('click'/, 'never a click on a plain area (iOS sends none)');
  assert.deepEqual([...lab.matchAll(/(\w+)\.addEventListener\('click'/g)].map(m => m[1]).sort(), ['banGo', 'eGo', 'howOk', 'lineGo', 'nGo', 'sndBtn', 'tab'], 'click only on REAL buttons');
  // THE PRESS QUEUE: every tap queued in order; a tick takes the head once the door takes calls
  assert.match(lab, /if \(qN < 8\) \{ Q\[\(qH \+ qN\) & 7\] = side; qN\+\+; \}/);
  // (B2a-FIX 2: a call is taken only AT THE ROPE — the shift clock runs only there; a tap made while the party walks up in plain view
  //  waits for the rope; one made while the line still clears (a double tap), in the intro, a rule's beat or a miss is dropped)
  assert.match(lab, /if \(canCall\(R\)\) \{ inp = Q\[qH\]; mine = true; \}/, 'at the rope: the call');
  assert.match(lab, /else if \(R\.ph === PH_WALK && R\.walk - R\.wk >= clearOf\(T\) \+ T\.lock\) \{/, 'walking up in plain view: the tap waits');
  assert.match(lab, /else \{ qN = 0; pPending = 0; if \(view\.release\) view\.release\(now\); \}/, 'a beat, a miss, the line still clearing: a call there is dropped (a swiped guest springs back)');
  assert.match(lab, /if \(state !== 'run' \|\| bot\) return;/, 'no call outside a run');
  assert.match(lab, /window\.addEventListener\('blur', \(\) => \{ qN = 0; \}\);/);
  // a press is drawn in the next frame; a long stall never bursts
  assert.match(lab, /if \(!ran && qN && !paused && state === 'run' && NUM\[ACC\] > -TICK_MS \/ 2\) \{ NUM\[ACC\] -= TICK_MS; oneTick\(vnow\); \}/);
  assert.match(lab, /if \(NUM\[ACC\] > TICK_MS \* 6\) NUM\[ACC\] = TICK_MS;/);
  for (const rule of ['touch-action: none', '-webkit-touch-callout: none', '-webkit-user-select: none', 'user-select: none']) {
    assert.ok(css.match(/\.bn-stage \{[^}]*\}/)[0].includes(rule), `.bn-stage: ${rule}`);
    assert.ok(css.match(/\.bn-lab-on \{[^}]*\}/g).join(' ').includes(rule), `the body: ${rule}`);
  }
  assert.match(css, /\.bn-half \{[^}]*pointer-events: none;/); assert.match(css, /\.bn-hud \{[^}]*pointer-events: none;/); assert.match(css, /\.bn-sign \{[^}]*pointer-events: none;/);
});

test('THE SCREEN: the HUD (score · STREAK ×n + its meter · THE SHIFT CLOCK · three strike marks by SHAPE · the level), the sign, A RULE\'S BEAT, the halves, the cards — and NIGHT ONLY', () => {
  const lab = code(`${BN}lab.js`), view = code(`${BN}view.js`), grey = code(`${BN}view-grey.js`), css = read('css/bouncer-lab.css');
  assert.match(lab, /strikeEls = \[h\('span\.bn-strike'\), h\('span\.bn-strike'\), h\('span\.bn-strike'\)\]/);
  assert.match(css, /\.bn-strike \{[^}]*border: 2px solid #fff;/); assert.match(css, /\.bn-strike\.is-on::before, \.bn-strike\.is-on::after \{/, 'filled = used: a filled box WITH a cross — never the colour alone');
  assert.match(lab, /h\('span', 'STREAK'\), multEl, h\('div\.bn-meter', meterI\)/); assert.match(lab, /h\('div\.bn-speed', speedT\)/); assert.doesNotMatch(lab, /bn-speed-bar/, 'no speed bar: the time a guest gets never shrinks');
  // THE SHIFT CLOCK (B2a-FIX 2): top centre, whole seconds, under 10 s it pulses red; +1 / +2 / −5 beside it — the sign says it, never the colour alone
  assert.match(lab, /clockEl = h\('div\.bn-clock', \{ role: 'timer'/); assert.match(lab, /const sec = Math\.ceil\(R\.clk \/ TICK_HZ\);\s*if \(sec === clockShown\) return;/, 'written only when the number changes');
  assert.match(lab, /const low = sec < 10;/); assert.match(lab, /clockD\.textContent = d > 0 \? `\+\$\{Math\.round\(d \/ TICK_HZ\)\}` : `−\$\{Math\.round\(-d \/ TICK_HZ\)\}`;/);
  assert.match(css, /\.bn-clock \{ position: absolute; left: 50%;/); assert.match(css, /\.bn-clock\.is-low \.bn-clock-n \{ color: #ff6b7c; animation: bn-pulse/);
  // A RULE'S BEAT: the sign dark, the new rule BIG in the middle (FLIPPED when it turns the last one round), then the sign lights
  assert.match(lab, /sign\.classList\.add\('is-beat'\); paintSign\(\); showBeat\(\(ev & EV_START\) !== 0\);/); assert.match(lab, /beatEl\.hidden = true; sign\.classList\.remove\('is-beat'\);/);
  assert.match(lab, /beatF\.hidden = !R\.flip;/); assert.match(css, /\.bn-sign\.is-beat \.bn-sign-c, \.bn-sign\.is-beat \.bn-sign-w, \.bn-sign\.is-beat \.bn-sign-w2 \{ opacity: 0; \}/);
  assert.match(lab, /h\('span\.bn-sign-h', 'TONIGHT AT THE DOOR'\), signM, signC, signW, signW2/); assert.match(lab, /signM\.textContent = R\.N\.house \? HOUSES\[R\.N\.house\]\.mark : '';/, 'the house rule\'s mark on the sign, all run');
  assert.match(lab, /h\('span\.bn-lab', 'TURN AWAY'\)/); assert.match(lab, /h\('span\.bn-lab', 'LET IN'\)/); assert.match(css, /\.bn-ghost \{[^}]*opacity: 0\.55;/, 'a faint ✕ / ✓ ghosted on each half (faint — never so dim it looks switched off: the fresh-eyes review)');
  // HOW TO PLAY: four pictures, OK + "Don't show again"
  for (const s of ['TAP A HALF', 'THE SIGN IS THE RULE', 'THE GOLD STAR', 'REMEMBER THE TROUBLEMAKER', 'THE CLOCK: 60 s. It runs while a guest waits at the rope. Right call +1 s (a pair +2 s). Wrong call: a STRIKE and −5 s.', '3 STRIKES, or the clock at 0, end the night.', 'Don’t show again']) assert.ok(read(`${BN}lab.js`).includes(s), `HOW TO PLAY says: ${s}`);
  assert.doesNotMatch(read(`${BN}lab.js`), /too slow/i, 'no TOO SLOW: the shift clock replaced the window a guest had');
  assert.match(lab, /howOk\.addEventListener\('click', \(\) => \{ if \(howBox\.checked\) \{ howOff = true; try \{ localStorage\.setItem\(HOW_KEY, '1'\); \}/);
  assert.match(lab, /else if \(!howOff \|\| q\.get\('how'\) === '1'\) setState\('how'\); else showNight\(\);/, 'before the first-ever run');
  // BANNED TONIGHT: only in its 2 s (never behind a card, never again in the run)
  // (THE PACKAGE, PART 1: the troublemaker's card is the PAGE's — `ban` — up until GOT HIM; the engine's own intro is one tick)
  for (const v of [view, grey]) assert.match(v, /if \(ban \|\| \(R\.ph === PH_INTRO && live\)\) \{ bannedBig\(R\); return; \}/);
  assert.match(lab, /if \(ev & EV_START\) \{ banned\.hidden = true; sign\.classList\.remove\('is-wait'\); \}/);
  // THE FRESH-EYES FIXES: only the rope guest + the NEXT guest are in colour (a far guest's bright prop is never mistaken for the rope
  // guest's) · a pair at the rope says BOTH MUST PASS · the dark sign says the last rule still counts · each troublemaker's traits under them
  assert.match(grey, /if \(k >= 2\) party\(i, xi, si, k === SLOTS - 1 \? p256 : 256, true\);/); assert.match(grey, /const FAR = 31;/);
  assert.match(grey, /else if \(k === 1\) \{ if \(p256 < 256\) party\(i, xi, si, 256, true\); if \(p256 > 0\) party\(i, xi, si, p256, false\); \}/, 'stepping into "next": the colours come up');
  // … the sprite view keeps the rule: from the third spot back = the pack's grey silhouettes (`far`), never a sprite in colour
  assert.match(view, /if \(k >= 2\) party\(i, xi, si, k === SLOTS - 1 \? p256 : 256, true, M_IDLE, 0\);/);
  // (B2a-FIX 1: THE NEXT GUEST IS IN COLOUR ONLY WHEN WHAT THEY CARRY IS CLEAR OF THE ROPE PARTY — else a grey silhouette, without
  //  their props: a back guest's prop never sits on or beside the guest you judge)
  assert.match(view, /else if \(clearV && p256 > 0\) \{ if \(p256 < 256\) party\(i, xi, si, 256, true, M_IDLE, 0\); party\(i, xi, si, p256, false, M_IDLE, 0\); \}\s*else party\(i, xi, si, 256, true, M_IDLE, 0\);/);
  assert.match(view, /if \(clearFor !== R\.i\) \{ wasClear = clearFor === R\.i - 1 \? clearV : 0; clearFor = R\.i; clearV = NEXT_ALL \? 1 : nextClear\(R\.i\); \}/);
  assert.match(view, /return \(z < fL - pad \|\| a > fR \+ pad\) && a >= G\.W \/ 2 - half && z <= G\.W \/ 2 \+ half \? 1 : 0;/, 'clear = beside the rope party AND inside the doorway');
  // THE LEAVERS walk off BEHIND the party at the front: the queue → the leavers → the front party → the rope → its glow → the ring
  const ord = ['for (let k = SLOTS - 1; k >= 1; k--)', 'for (let j = 0; j < L.length; j++)', 'fit(R.i);\n    {', 'ropeAcross(rq < 1', 'glow(lv, ', 'if (ringN) {'].map(x => view.indexOf(x, view.indexOf('function frame(R, part, now, live, ban)')));
  assert.ok(ord.every(x => x > 0) && ord.join() === [...ord].sort((a, b) => a - b).join(), `the frame's order (${ord})`);
  // THE FIT: the party at the rope is inside the doorway (0.78 m), a pair side by side with a clear gap, never over 0.7 ×, nobody under 0.5 ×
  assert.match(view, /const OPEN_M = 0\.78, PAIR_GAP_M = 0\.04, PAIR_MAX = 0\.7, FIT_MIN = 0\.5, CLEAR_W = 0\.02;/);
  assert.match(view, /let s = \(A - gap\) \/ tot; if \(s > PAIR_MAX\) s = PAIR_MAX; if \(s < FIT_MIN\) s = FIT_MIN;/); assert.match(view, /let s = A \/ \(eL \+ eR\); if \(s > 1\) s = 1; if \(s < FIT_MIN\) s = FIT_MIN;/);
  // THE ROPE'S GLOW = THE STREAK YOU FEEL (THE PACKAGE, PART 1 — never a per-guest drain): its level is the streak's multiplier — each
  // level another colour AND wider (a clear step at phone size), a flare as a level is reached, and on a strike the hot glow dies down
  assert.match(view, /const lv = live \? multOf\(R\.T, R\.streak\) - 1 : 0;\s*if \(lv > gLv\) gUpAt = rq < 1 \? ropeAt \+ ROPE_MS : now; else if \(lv < gLv\) \{ gDieAt = now; gDieLv = gLv; \}/, 'the level = the multiplier; up = a flare (once the rope is shut), down = it dies');
  assert.match(view, /if \(live && P\.RL\[4\] !== P\.RL\[0\] && rq >= 1\) \{/, 'never while the rope swings open: the glow is the CLOSED rope\'s (the review: "a cyan arc left hanging in mid-air")');
  assert.match(view, /if \(die > 0\) glow\(gDieLv, die, 0, now\);\s*if \(R\.ph === PH_WAIT \|\| R\.ph === PH_WALK\) glow\(lv, 256 - die, /, 'lit while the line moves; the miss\'s pause shows only the glow dying');
  assert.match(view, /const GLOW_CORE = \['#27e0ff', '#ffe94d', '#ffc2ee', '#ffffff'\], GLOW_HALO = \['#27e0ff', '#ffd23a', '#ff2fb4', '#ff7ad6'\];[^;]*?const GLOW_W = \[3, 8, 17, 30\], GLOW_HW = \[10, 30, 64, 112\];/, 'a flame\'s scale — ×1 cold cyan · ×2 yellow · ×3 hot pink · ×4 white-hot — each MUCH wider than the last (the size carries the order)');
  { const W = [3, 8, 17, 30], HW = [10, 30, 64, 112]; for (let i = 1; i < 4; i++) assert.ok(W[i] >= W[i - 1] * 1.75 && HW[i] >= HW[i - 1] * 1.75, 'every level\'s line + halo: about TWICE the last'); }
  assert.match(view, /if \(a256 >= 256 && f256 === 0\) C\.globalAlpha = pass \? 1 : lv === 0 \? 0\.3 : lv === 1 \? 0\.55 : lv === 2 \? 0\.6 : 0\.68;/, 'a steady glow hands the canvas LITERALS (nothing boxed a frame)');
  assert.match(css, /\.bn-hud\[data-lv='2'\] \.bn-mult \{ color: #fff27a; \}/); assert.match(css, /\.bn-hud\[data-lv='3'\] \.bn-mult \{ color: #ff7ad2; \}/); assert.match(css, /\.bn-hud\[data-lv='4'\] \.bn-mult \{ color: #fff; \}/);
  assert.match(lab, /if \(m !== multShown\) \{ hud\.dataset\.lv = String\(m\); if \(m > multShown && multShown > 0\) flip\(multEl\); multShown = m; \}/, 'the HUD\'s ×n takes the rope\'s colour and jumps as a level is reached');
  assert.match(css, /@keyframes bn-up-a \{ 0% \{ transform: scale\(2\.1\); \} 100% \{ transform: scale\(1\); \} \}/, '… by transform alone');
  assert.doesNotMatch(view, /R\.wn|R\.win\b/);
  // SWIPE (THE PACKAGE, PART 1): the front party follows the finger a little and LEANS about its own feet; let go, it springs back; a
  // guest called mid-swipe leaves from where the finger had them
  assert.match(view, /const DRAG_FOLLOW = 0\.4, DRAG_TILT = 0\.28, TILT_MAX = 0\.16, SPRING_MS = 170;/);
  assert.match(view, /function drag\(i, dx\) \{\s*DR\.i = i; DR\.relAt = 0; DR\.x = dx \* DRAG_FOLLOW;\s*const a = dx \/ G\.W \* DRAG_TILT; DR\.a = a > TILT_MAX \? TILT_MAX : a < -TILT_MAX \? -TILT_MAX : a;\s*\}/);
  assert.match(view, /if \(DR\.i >= 0\) \{ if \(DR\.i !== i\) \{ DR\.i = -1; DR\.x = 0; DR\.a = 0; DR\.relAt = 0; \} else \{ const dx = dragX\(now\); x0 \+= dx; x1 \+= dx; lean\(dragA\(now\)\); \} \}/, 'only the party the finger went down on is moved');
  assert.match(view, /if \(tS !== 0\) C\.setTransform\(tC \* sx, tS \* sx, -tS \* S, tC \* S, gx, gy\); else C\.setTransform\(sx, 0, 0, S, gx, gy\);/, 'upright = the plain transform: nothing computed');
  assert.match(view, /if \(DR\.i === i\) \{ const x = dragX\(now\); l\.x0 \+= x; l\.x1 \+= x; l\.a = dragA\(now\); DR\.i = -1;/, 'called mid-swipe: they leave from where the finger had them');
  // THE FLOATING WRISTBAND (THE PACKAGE, PART 1): a guest who shows a raised arm leaves on their STANDING frame — a band / a held thing
  // (rendered once, for the raised wrist) never rides a bone onto the exit frames; the view counts any such draw (the E2E holds it at 0)
  assert.match(view, /if \(dressed\) f = -1;\s*else if \(mode >= M_AWAY && arm === 0\) \{/, 'the exit frames only for a guest whose arms are down');
  assert.match(view, /if \(k >= P_UMBRELLA && k !== P_PARROT && k < K_TRAIT\) offRef\+\+;/);
  // THE TROUBLEMAKER'S CARD (THE PACKAGE, PART 1): up until GOT HIM, the button after 1.5 s; the run's first tick only after the tap
  assert.match(lab, /const GOT_MS = 1500;/);
  assert.match(lab, /if \(state === 'ban' && !banReady && now - banAt >= GOT_MS\) \{ banReady = true; banBar\.parentNode\.hidden = true; banGo\.hidden = false; if \(bot \|\| ghost \|\| auto\) gotHim\(\); \}/, 'GOT HIM appears after 1.5 s; a bot taps it then');
  assert.match(lab, /function gotHim\(\) \{\s*if \(state !== 'ban' \|\| !banReady\) return;\s*go\(\);\s*\}/, 'never before the minimum');
  assert.match(lab, /view\.frame\(R, playing && !paused && NUM\[ACC\] > 0 \? NUM\[ACC\] \/ TICK_MS : 0, vnow, playing, state === 'ban'\);/, 'the card is the PAGE\'s: no tick runs under it (the clock and the line start after the tap)');
  assert.match(lab, /banGo\.addEventListener\('pointerup', e => \{ e\.stopPropagation\(\); gotHim\(\); \}\);/, 'inside the stage a touch makes no click: the button acts on its own lift');
  // … its SLOT is there from the first frame (the card never jumps): the bar counts the 1.5 s in INSIDE it, then the button takes its place
  assert.match(css, /\.bn-got-slot \{ position: relative; height: 54px; margin-top: 8px; \}/); assert.match(css, /\.bn-banned \.bn-got \{ pointer-events: auto; position: absolute; inset: 0; width: 100%; min-height: 54px;/);
  assert.match(lab, /h\('div\.bn-got-slot', h\('div\.bn-banned-bar', banWait, banBar\), banGo\)/);
  // THE VIEW's CLOCK STANDS STILL UNDER A HOLD: a held picture is one moment (a leaver's 0.25 s is the wall clock's)
  assert.match(lab, /if \(paused && NUM\[LAST\] > 0\) NUM\[HELD\] \+= now - NUM\[LAST\];\s*const vnow = now - NUM\[HELD\];/);
  // … and a troublemaker LET IN: the miss card shows THEIR PICTURE from the start, beside BANNED TONIGHT
  assert.match(lab, /const isBan = x\.why === WHY_BANNED && !!view\.banPic;\s*buzzPic\.hidden = !isBan; buzz\.classList\.toggle\('is-ban', isBan\);\s*if \(isBan\) view\.banPic\(buzzPic, \(\(R\.N\.gF\[g & LM\] & F_BAN_M\) >> F_BAN_SH\) - 1\);/);
  assert.match(lab, /if \(x\.why === WHY_BANNED\) return `BANNED TONIGHT → \$\{call\}`;/);
  assert.match(view, /function banPic\(canvas, k\) \{/); assert.match(css, /\.bn-buzz-pic \{ display: block; flex: none; width: 84px; height: 84px;/);
  assert.match(lab, /const x = explain\(R\.N, g, R\.rule\);\s*lastStrike = 'WRONG CALL'; lastWhy = callWords\(x, R\.rule\); missRule = R\.rule;/, 'the card\'s words: made ONCE, at the miss, from the rule it was judged by');
  // THE LINE MOVES CLEAN: the next party waits `clear` ticks (the leaver goes first, in 0.25 s), then walks up as a grey silhouette and
  // takes its colours only inside the doorway; a rule's beat: nobody at the rope
  assert.match(view, /const LEAVE_MS = 250, ROPE_MS = 420, LEAVE_DX = 0\.22, IN_AT = 0\.5, IN_SPAN = 0\.08;/);
  assert.match(view, /const lin = R\.ph === PH_WALK \? Math\.max\(0, Math\.min\(1, \(R\.walk - R\.wk \+ part - cl\) \/ \(R\.walk - cl\)\)\) : R\.ph === PH_WAIT \|\| R\.ph === PH_BUZZ \? 1 : 0/);
  assert.match(view, /else if \(!NEXT_ALL && lin < IN_AT \+ IN_SPAN\) a = lin <= IN_AT \? 0 : /);
  // THE WRIST IS PRESENTED on WRISTBAND NIGHT; A MISS: nothing moves behind the card, the rain neither
  assert.match(view, /const armIn = p => \(present \? \(p & RAISED \? armOf\(p\) : 1\) : armOf\(p & ~CUFFS\)\);/, 'on WRISTBAND NIGHT the wrist is presented; on any other night a colour band stays down with the arm'); assert.match(view, /if \(!\(live && R\.ph === PH_BUZZ\)\) rainNo\+\+;/);
  assert.doesNotMatch(read(`${BN}lab.js`), /match the sign \(/, 'never "they don\'t match the sign"');
  assert.match(css, /\.bn-buzz-box \{ position: absolute; left: 50%; top: calc\(env\(safe-area-inset-top, 0px\) \+ 211px\);/, 'THE MISS CARD: a slim card right under the sign — off the guest');
  assert.match(css, /\.bn-pair \{[^}]*\}/); assert.doesNotMatch(css.match(/\.bn-pair \{[^}]*\}/)[0], /border|background|#ffe9a8/, 'A PAIR: BOTH MUST PASS is a foil text line: no box, no frame, never gold');
  assert.match(view, /if \(far\) \{\s*if \(SIL\[b\] === null\) return;\s*if \(tS !== 0\) C\.setTransform\(tC \* sx, tS \* sx, -tS \* S, tC \* S, gx, gy\); else C\.setTransform\(sx, 0, 0, S, gx, gy\);\s*C\.drawImage\(SIL\[b\], /, 'a far guest = ONE drawImage of their silhouette');
  assert.match(lab, /pairEl = h\('span\.bn-pair', \{ hidden: true \}, 'A PAIR: BOTH MUST PASS'\)/); assert.match(lab, /h\('span', 'the last rule still counts'\)/);
  assert.match(lab, /banW\.classList\.toggle\('is-two', two\);/); assert.ok(read(`${BN}lab.js`).includes('Two at the rope together? BOTH must pass.'));
  // the buzzer stands exactly as long as the line does
  assert.match(lab, /buzz\.classList\.add\('is-on'\);/); assert.match(lab, /if \(held >= 0\) \{ view\.gone\(held, now\); held = -1; buzz\.classList\.remove\('is-on'\); \}/);
  // the end card
  for (const s of ['THREE STRIKES', 'TIME’S UP', 'Guests let in', 'Turned away', 'Best streak', 'PLAY AGAIN']) assert.ok(lab.includes(s), `the end card: ${s}`);
  assert.match(lab, /eCause\.textContent = `\$\{r\.wrongs\} wrong call/); assert.match(lab, /eWhy\.textContent = lastStrike \? `The last strike: \$\{lastStrike\} — \$\{lastWhy\} \(the sign said /);
  // NIGHT ONLY: the page never reads THE GAME LOOK
  assert.doesNotMatch(lab + view + grey + code(`${BN}sprites.js`) + code(`${BN}lab-read.js`), /kit\/look|currentLook|data-look|dataset\.look|ns:look|sunUp/, 'the game ignores THE GAME LOOK (the owner\'s deliberate exception)');
  // motion: transform + opacity only; reduced motion respected
  for (const k of css.matchAll(/@keyframes [\w-]+ \{((?:[^{}]*\{[^{}]*\})+)\s*\}/g)) for (const d of k[1].matchAll(/\{([^}]*)\}/g)) for (const p of d[1].split(';').map(x => x.trim()).filter(Boolean)) assert.match(p, /^(opacity|transform):/, `a keyframe animates ${p}`);
  for (const t of css.matchAll(/transition: ([^;]+);/g)) assert.match(t[1], /^(none$|(transform|opacity)[ ,])/, `a transition of ${t[1]}`);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{/); for (const v of [view, grey]) assert.match(v, /reduced = matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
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
  const view = code(`${BN}view.js`), grey = code(`${BN}view-grey.js`), lab = code(`${BN}lab.js`);
  const cut = (src, from, to) => { const a = src.indexOf(from), b = src.indexOf(to, a + 1); assert.ok(a >= 0 && b > a, `${from} … ${to}`); return src.slice(a, b); };
  const fig = cut(grey, 'function drawFigure(', 'const MAIN_OF ='), rope = cut(grey, 'function drawRope(', 'function paintSign('), party = cut(grey, 'function party(', 'const ease ='), frame = cut(grey, 'function frame(', 'function sign(rule'), loop = cut(lab, 'function loop(now)', 'function press(side, e)'), one = cut(lab, 'function oneTick(now)', 'function loop(now)');
  // THE SPRITE VIEW: one thing worn + one guest · a party · the rope + the frame + the troublemaker
  const sGuest = cut(view, 'function worn(k)', 'function party('), sParty = cut(view, 'function party(', 'const ease ='), sFrame = cut(view, 'function ropeAcross(open)', 'function fitOf(i)');
  for (const [name, src] of [['drawFigure', fig], ['the drawn rope', rope], ['a party (grey)', party], ['the frame (grey)', frame], ['a guest', sGuest], ['a party', sParty], ['the frame', sFrame], ['the loop', loop.replace(/if \(!panel\.hidden[^\n]*\n/, '')], ['a tick', one]]) {
    assert.doesNotMatch(src, /=>/, `${name}: no closure`);
    assert.doesNotMatch(src, /`/, `${name}: no built string`);
    assert.doesNotMatch(src, /\[\s*\.\.\.|\.map\(|\.filter\(|\.slice\(|new [A-Z]|= \{ |= \[|\(\{/, `${name}: no array, no object`);
    assert.doesNotMatch(src, /getBoundingClientRect|clientWidth|clientHeight|offsetWidth|getComputedStyle/, `${name}: never reads layout`);
  }
  assert.match(grey, /let fP = 0, fOnly = -1;/, 'the figure\'s scratch is the module\'s');
  assert.match(view, /let cB = 0, cF = 0, cX = 0, cY = 0, cS = 1, cSX = 1, cMoved = 0;/, 'the guest being drawn: scratch numbers, never an object');
  // a sprite goes to the canvas as WHOLE numbers read from the pack's tables: one transform a guest, one drawImage a thing
  assert.match(view, /C\.drawImage\(IMG\[SP\[o\]\], SP\[o \+ 1\], SP\[o \+ 2\], SP\[o \+ 3\], SP\[o \+ 4\], SP\[o \+ 5\], SP\[o \+ 6\], SP\[o \+ 7\], SP\[o \+ 8\]\);/);
  assert.match(view, /C\.drawImage\(IMG\[slot\], PR\[o \+ 1\], PR\[o \+ 2\], PR\[o \+ 3\], PR\[o \+ 4\], PR\[o \+ 5\], PR\[o \+ 6\], PR\[o \+ 7\], PR\[o \+ 8\]\);/);
  const sprites = code(`${BN}sprites.js`);
  assert.match(sprites, /SP: new Int32Array\(NB \* NF \* SPN\)\.fill\(-1\), PR: new Int32Array\(NB \* NK \* PRN\)\.fill\(-1\), RK: new Int8Array\(NB \* NK \* NF\), RM: new Float32Array\(NB \* NK \* NF \* 4\),/, 'the pack = flat typed tables, made once');
  assert.match(sprites, /function silhouettes\(P\) \{/); assert.match(sprites, /c\.globalCompositeOperation = 'source-in'; c\.fillStyle = SIL_COL;/, 'ONE grey silhouette a guest, made at load');
  assert.doesNotMatch(sGuest + sParty + sFrame, /createElement|getContext|source-in/, 'never a bitmap made in a frame');
  assert.match(lab, /const NUM = new Float64Array\(5\), ACC = 0, LAST = 1, PANEL_AT = 2, HELD = 3;/, 'the clocks live in a typed array');
  assert.match(lab, /const Q = new Int8Array\(8\); let qH = 0, qN = 0;/);
  // the three canvases: the street once a night, the sign once a rule, the line every frame
  assert.match(grey, /function night\(n\) \{ N = n; weather = n\.weather; for \(const l of L\) l\.on = 0; ropeAt = -1e9; paintStreet\(B, G, N\.seed, weather\); \}/);
  assert.match(view, /function night\(n\) \{ N = n; weather = n\.weather; present = FAMILIES\[n\.family\]\.slot === SL_WRIST && !OLD \? 1 : 0; READ = readMask\(n\.family\); for \(const l of L\) l\.on = 0; ropeAt = -1e9; ringN = 0; fitFor = -1; clearFor = -1; wasClear = 0; gLv = 0; gUpAt = -1e9; gDieAt = -1e9; DR\.i = -1; DR\.x = 0; DR\.a = 0; DR\.relAt = 0; paintBg\(\); \}/);
  assert.match(view, /if \(P\.door\) \{ D\.setTransform\(1, 0, 0, 1, 0, 0\); D\.clearRect\(0, 0, door\.width, door\.height\); D\.drawImage\(P\.door, 0, 0, door\.width, door\.height\); \}/, 'the doorway: painted at a resize, its own layer');
  assert.equal([...view.matchAll(/D\.drawImage/g)].length, 1, '… never in a frame');
  assert.equal([...lab.matchAll(/view\.sign\(/g)].length, 3, 'the sign is painted at a rule change, a resize and — under SAME AS LAST only — as a guest steps up; never a frame');
  assert.match(lab, /if \(ruleSame\(R\.rule\)\) view\.sign\(R\.rule, lastProp\(\)\);/, 'SAME AS LAST: the sign shows the last guest\'s prop');
  for (const v of [view, grey]) assert.match(v, /G\.dpr = Math\.min\(opts\.dpr \|\| 2, Math\.max\(1, window\.devicePixelRatio \|\| 1\)\);/, 'the canvases draw at 2× at most');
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
  for (const k of ['?grey', '?read']) assert.ok(read(`${BN}lab.js`).includes(k), `the header names ${k}`);
  assert.match(lab, /THE GUESTS: \$\{p\.guests\.length\} of 7 in the pack/, 'the panel: the pack — who is in it, the first load\'s size + time');
  assert.match(lab, /the first load: \$\{p\.firstFiles\} files · \$\{mb\(p\.firstBytes\)\} MB · \$\{p\.firstMs\} ms/);
  for (const s of ['FORCE A HOUSE RULE', 'FORCE A PROP FAMILY', 'JUMP TO A RULE LAYER', 'SPEED ×', 'THE FEEL METER', 'THE REPLAY LINE', 'PRESS → DRAWN']) assert.ok(lab.includes(s), `the panel: ${s}`);
});

// ---- THE GUESTS' PACK (B2a): assets/bouncer/guests.json + its atlases against what the view asks for
const PACK = 'assets/bouncer/';
const manifest = () => JSON.parse(read(`${PACK}guests.json`));
/** a WebP's size from its header (VP8X · VP8 · VP8L) */
function webpSize(file) {
  const b = readFileSync(new URL(`../${file}`, import.meta.url));
  assert.equal(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12), 'RIFFWEBP', `${file} is a WebP`);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  assert.fail(`${file}: an unknown WebP (${kind})`);
}

test('THE PACK\'S KEYS: the view\'s numbers ARE the manifest\'s names — 26 body frames, the engine\'s props by their own index, the nine traits', () => {
  assert.equal(FRAME_KEYS.length, NF); assert.equal(PROP_KEYS.length, NK);
  assert.deepEqual(FRAME_KEYS.slice(0, 6), ['n-idle', 'r-idle', 'rl-idle', 'n-idle@r', 'r-idle@r', 'rl-idle@r'], 'an arm state\'s idle, then the same at THE ROPE\'s size');
  assert.equal(FRAME_KEYS[F_ROPE], 'n-idle@r'); assert.equal(FRAME_KEYS[F_WALK], 'n-walk0'); assert.equal(FRAME_KEYS[F_WALK + 5], 'n-walk5'); assert.equal(FRAME_KEYS[F_AWAY], 'away0'); assert.equal(FRAME_KEYS[F_AWAY + 6], 'away6'); assert.equal(FRAME_KEYS[F_IN], 'in0'); assert.equal(FRAME_KEYS[F_IN + 6], 'in6');
  // a prop's sprite number = its engine index; the four OUTFITS are not prop sprites: they are OVERLAYS of the body's frame
  PROPS.forEach((p, i) => assert.equal(PROP_KEYS[i], p.slot === SL_TORSO ? '' : p.id, `prop ${i} (${p.id})`));
  assert.equal(PROP_KEYS[K_GLOW_L], 'glow-l'); assert.equal(PROP_KEYS[K_PHONE_L], 'phone-l');
  assert.deepEqual(PROP_KEYS.slice(K_TRAIT), ['mohawk', 'bandana', '', 'roundglasses', 'moustache', '', 'scarf', 'bowtie', ''], 'the traits: 23 + area × 3 + trait − 1 (tuning.js TRAITS\' order; B2a-FIX 1: six traits, two an area)');
  assert.deepEqual(PROP_KEYS.slice(K_TRAIT), TRAIT_KEYS); assert.deepEqual(TRAITS, [['MOHAWK', 'BANDANA'], ['ROUND GLASSES', 'MOUSTACHE'], ['SCARF', 'BOW TIE']]);
  assert.deepEqual(ATLAS_KEYS, ['a', 'rl', 'p', 'ph', 'o', 't'], 'the body · both arms up · the props · the hand things · the outfits · the tint layer');
  // THE OUTFITS (engine props 4–7, in that order) = overlays '<frame>+<outfit>' for the two idle frames (+ '@r'); THE TINT LAYER = '<frame>+<key>'
  assert.deepEqual(OUTFIT_KEYS, PROPS.filter(p => p.slot === SL_TORSO).map(p => p.id)); assert.deepEqual(OUTFIT_FRAMES, ['n-idle', 'r-idle', 'n-idle@r', 'r-idle@r']);
  assert.equal(layerKey('n-idle', 'hoodie'), 'n-idle+hoodie'); assert.equal(layerKey('r-idle@r', 'hoodie'), 'r-idle+hoodie@r'); assert.equal(layerKey('away3', 'tee'), 'away3+tee'); assert.equal(TINT_MAX, 2);
  const view = code(`${BN}view.js`), sprites = code(`${BN}sprites.js`);
  // the draw order over the body: its tint (the guest's colour: colours[hue % n]) → the outfit's overlay → what they wear
  const order = ['C.drawImage(IMG[SP[o]],', 'C.drawImage(TINT[b * TINT_MAX + ((look >> 3) & 7) % NT[b]],', 'C.drawImage(IMG[OV[ov]],', 'if (neckT) worn('].map(x => view.indexOf(x));
  assert.ok(order.every(x => x > 0) && order.join() === [...order].sort((a, b) => a - b).join(), 'the body → the tint layer → the outfit → the props');
  // a guest in an outfit has the idle frames only: the walk up + the way out are the idle (+ the bob)
  assert.match(view, /const dressed = fit >= 0 && arm < 2 && OV\[\(\(b \* NO \+ fit\) \* NF \+ arm\) \* SPN\] >= 0;\s*if \(dressed\) f = -1;\s*else if \(mode >= M_AWAY && arm === 0\) \{/);
  assert.match(view, /if \(mode === M_WALK && \(arm > 0 \|\| dressed\) && !reduced\) gy -=/);
  // the tinted copies: made at LOAD (multiply, then the atlas's own alpha back), at most TINT_MAX a guest — never in a frame
  assert.match(sprites, /c\.globalCompositeOperation = 'multiply'; c\.fillStyle = col; c\.fillRect\(0, 0, w, h\);\s*c\.globalCompositeOperation = 'destination-in'; c\.drawImage\(atlas, 0, 0\);/);
  assert.match(sprites, /if \(out\.length >= TINT_MAX \|\| /); assert.doesNotMatch(view, /multiply|destination-in|createElement\('canvas'\)[^;]*;[^\n]*fillStyle = col/);
  // a night's own atlases: HANDS NIGHT's both-arms frames + hand things · JACKET NIGHT's outfits — fetched on that night only
  assert.match(sprites, /export const NEED_HANDS = 1, NEED_JACKET = 2, NEED_ALL = 3;\s*const NEED_OF = \[0, NEED_HANDS, 0, NEED_HANDS, NEED_JACKET, 0\];/);
  assert.match(sprites, /if \(at\[ATLAS_KEYS\[a\]\] && \(need & NEED_OF\[a\]\) === NEED_OF\[a\]\) want\.push\(at\[ATLAS_KEYS\[a\]\]\);/);
  assert.match(code(`${BN}lab.js`), /const fam = FAMILIES\[R\.N\.family\]\.id, need = fam === 'hands' \? NEED_HANDS : fam === 'jacket' \? NEED_JACKET : 0;/);
});

test('THE PACK ON DISK: every atlas the manifest names is there; every sprite lies inside its atlas; every prop has its bone on the frame it was rendered on', () => {
  const man = manifest(), names = Object.keys(man.guests);
  assert.ok(man.pxm > 0 && man.eye > 0 && names.length >= 1, 'a pack: pxm, eye, guests');
  for (const n of names) assert.ok(BODIES.includes(n), `${n} is one of the cast`);
  const sizes = new Map(), sizeOf = f => { if (!sizes.has(f)) sizes.set(f, webpSize(PACK + f)); return sizes.get(f); };
  const inside = (v, at, what) => { const [w, h] = sizeOf(at); assert.ok(v[1] >= 0 && v[2] >= 0 && v[3] > 0 && v[4] > 0 && v[1] + v[3] <= w && v[2] + v[4] <= h && v[7] > 0 && v[7] <= 1000, `${what}: [${v.slice(1, 5)}] inside ${at} (${w} × ${h})`); };
  for (const n of names) {
    const g = man.guests[n];
    assert.ok(g.tall > 1 && g.tall < 2.2, `${n}: tall ${g.tall} m`);
    for (const a of Object.keys(g.atlas)) { assert.ok(ATLAS_KEYS.includes(a), `${n}: atlas key ${a}`); assert.ok(existsSync(new URL(`../${PACK}${g.atlas[a]}`, import.meta.url)), `${n}: ${g.atlas[a]} is there`); assert.ok(statSync(new URL(`../${PACK}${g.atlas[a]}`, import.meta.url)).size > 1000); }
    const frames = Object.keys(g.sprites).filter(k => !k.includes('+'));
    for (const [key, v] of Object.entries(g.sprites)) {
      assert.ok(g.atlas[v[0]], `${n} ${key}: its atlas '${v[0]}' is named`); inside(v, g.atlas[v[0]], `${n} ${key}`);
      if (!key.includes('+')) { assert.equal(v[0], key.startsWith('rl-') ? 'rl' : 'a', `${n} ${key}: a body frame — the both-arms ones (and only they) in HANDS NIGHT's atlas`); continue; }
      // a LAYER over a body frame: an OUTFIT's overlay ('<frame>+<outfit>', atlas 'o', the idle frames only) or the TINT layer ('<frame>+<key>', atlas 't')
      const [frame, rest] = key.split('+'), layer = rest.replace('@r', ''), base = frame + (rest.endsWith('@r') ? '@r' : '');
      assert.ok(frames.includes(base), `${n} ${key}: a layer of a body frame that is there (${base})`);
      if (OUTFIT_KEYS.includes(layer)) { assert.equal(v[0], 'o', `${n} ${key}: an outfit → JACKET NIGHT's atlas`); assert.ok(OUTFIT_FRAMES.includes(base), `${n} ${key}: outfits are rendered for the idle frames only`); }
      else { assert.ok(g.tint && g.tint.key === layer, `${n} ${key}: a layer that is an outfit or the guest's tint`); assert.equal(v[0], 't', `${n} ${key}: the tint layer → its own atlas`); }
    }
    // a guest whose outfits are packed has all sixteen: four outfits × n-idle / r-idle × the line's size / the rope's
    // THE BAN TABLE and the pack agree: an outfit a body never wears is NOT packed (scripts/bouncer-render/bn_common.py#OUTFIT_SKIP),
    // every other one is there whole — n-idle / r-idle × the line's key / the rope's
    const bi = BODIES.indexOf(n), TOP_BIT = { leather: 4, hoodie: 5, hawaiian: 6, tracksuit: 7 };
    for (const o of OUTFIT_KEYS) {
      const banned = (BAN[bi] >> TOP_BIT[o]) & 1, have = OUTFIT_FRAMES.filter(f => g.sprites[layerKey(f, o)]).length;
      if (banned) assert.equal(have, 0, `${n} never wears ${o} (THE BAN TABLE): it is not in the pack`);
      else if (g.atlas.o) assert.equal(have, OUTFIT_FRAMES.length, `${n}: every sprite of ${o} (${OUTFIT_FRAMES.map(f => layerKey(f, o)).join(' · ')})`);
    }
    if (!g.atlas.o) assert.ok(!Object.keys(g.sprites).some(k => OUTFIT_KEYS.includes(k.split('+')[1]?.replace('@r', ''))), `${n}: no outfit sprite without its atlas`);
    // a guest with a TINT (a plain garment the game colours): its colours, its atlas, and the layer on EVERY body frame they have
    if (g.tint) {
      assert.ok(typeof g.tint.key === 'string' && /^[a-z]+$/.test(g.tint.key) && !OUTFIT_KEYS.includes(g.tint.key), `${n}: the tint's key`);
      assert.ok(Array.isArray(g.tint.colours) && g.tint.colours.length >= 1 && g.tint.colours.every(c => /^#[0-9a-f]{6}$/i.test(c)), `${n}: the tint's colours (#rrggbb)`);
      assert.ok(g.atlas.t, `${n}: the tint's atlas ('t') is named`);
      for (const f of frames) assert.ok(g.sprites[layerKey(f, g.tint.key)], `${n}: the tint layer of ${f} (${layerKey(f, g.tint.key)})`);
    }
    for (const [key, p] of Object.entries(g.props)) {
      assert.ok(g.atlas[p.s[0]], `${n} ${key}: its atlas '${p.s[0]}' is named`); inside(p.s, g.atlas[p.s[0]], `${n} ${key}`);
      assert.ok(['n-idle', 'r-idle', 'rl-idle'].includes(p.ref), `${n} ${key}: rendered on ${p.ref}`);
      const A = g.anchors[p.ref] && g.anchors[p.ref][p.bone];
      assert.ok(Array.isArray(A) && A.length === 4 && A[3] > 0, `${n} ${key}: its bone ${p.bone} has an anchor on ${p.ref}`);
      // what a night that is NOT hands night shows must be in the atlases that night loads
      const hands = ['umbrella', 'skateboard', 'balloon', 'boombox', 'glow', 'phone', 'glow-l', 'phone-l'].includes(key);
      assert.equal(p.s[0], hands ? 'ph' : 'p', `${n} ${key}: ${hands ? 'a hand thing → HANDS NIGHT\'s atlas' : 'in the props atlas every night loads'}`);
    }
  }
  if (man.front) for (const part of ['street', 'door', 'rope']) if (man.front[part]) assert.ok(existsSync(new URL(`../${PACK}${man.front[part].file}`, import.meta.url)), `THE FRONT: ${man.front[part].file} is there`);
});

test('THE PACK IS COMPLETE: for every guest in the manifest — every body frame, every prop + trait sprite the view asks for, and a bone to ride on every frame', () => {
  const man = manifest(), miss = [];
  for (const n of Object.keys(man.guests)) {
    const g = man.guests[n], gone = [];
    for (const key of FRAME_KEYS) { if (!g.sprites[key]) gone.push(key); else if (g.tint && !g.sprites[layerKey(key, g.tint.key)]) gone.push(layerKey(key, g.tint.key)); }
    // (B2a-FIX 1: a prop / a trait THE BAN TABLE bans on this body need not be in the pack — the rig refuses a pair it can not fit)
    const bi = BODIES.indexOf(n), banned = key => { const k = PROPS.findIndex(q => q.id === key.replace(/-l$/, '')), t = TRAIT_KEYS.indexOf(key); return k >= 0 ? (BAN[bi] >> k) & 1 : t >= 0 ? (BAN_T[bi] >> t) & 1 : 0; };
    for (const key of PROP_KEYS) if (key && !g.props[key] && !banned(key)) gone.push(`prop ${key}`);
    const bones = [...new Set(Object.values(g.props).map(p => p.bone))];
    for (const key of FRAME_KEYS.filter(k => !k.includes('@r'))) { const a = g.anchors[key]; if (g.sprites[key] && (!a || bones.some(b => !a[b]))) gone.push(`anchors of ${key}`); }
    if (gone.length) miss.push(`${n}: ${gone.join(' · ')}`);
  }
  assert.equal(miss.length, 0, `the pack is missing —\n  ${miss.join('\n  ')}`);
});

// ---- THE AUTOMATIC CHECK (B2a-FIX 1: FAIR TO JUDGE — tests/bouncer-fit.mjs): every prop on every body that may carry it — REAL SIZE,
// ON ITS PART (measured WITHOUT hair), NO MORE THAN ITS SHARE OF THE FACE — or the pair is banned. B2a's pack fails it 60-odd ways
// (docs/games/passes/bouncer-b2a-fix1.md "THE AUTOMATIC CHECK, RED FIRST").
test('THE AUTOMATIC CHECK: per body × prop — the prop\'s solid box against the body\'s own part: real size, on the right part, its share of the face; what does not fit is BANNED', () => {
  const man = manifest(), { fails, n } = checkFit(man);
  for (const g of Object.values(man.guests)) {
    assert.ok(g.parts && g.parts['n-idle'] && g.parts['r-idle'] && g.parts['rl-idle'], 'the body parts, next to the anchors, on the three standing frames');
    for (const k of ['face', 'eyes', 'top', 'brow', 'band', 'ears', 'nose', 'sub', 'lip', 'mouth', 'chin', 'neck', 'shR', 'shL', 'handR', 'wristR', 'handL', 'wristL']) assert.ok(Array.isArray(g.parts['r-idle'][k]), `a part: ${k}`);
    for (const k of ['face_w', 'ear_w', 'band_w', 'eye_z', 'lip_room', 'hand', 'wrist_c', 'hs', 'hd']) assert.ok(g.m[k] > 0 || k === 'lip_room', `a measure: ${k}`);
    assert.ok(Array.isArray(g.nofit));
  }
  // THE PAIR'S WIDTH: the engine's table IS the pack's (a body's standing sprite — arms down or one raised, the wider —, cm at the rope), and a pair it allows fits the doorway at 0.6 × or more
  BODIES.forEach((n, b) => { const cm = Math.max(...['n-idle', 'r-idle'].map(f => { const v = man.guests[n].sprites[f]; return v[3] * 1000 / v[7] / man.pxm * 100; })); assert.ok(Math.abs(cm - WIDE[b]) <= 3, `${n} stands ${cm.toFixed(0)} cm wide (tuning.js WIDE: ${WIDE[b]})`); });
  assert.ok((78 - 4) / PAIR_WIDE >= 0.59 && WIDE.filter(w => w + Math.min(...WIDE) <= PAIR_WIDE).length >= 4, 'a pair fits at 0.6 × — and four bodies can stand in one');
  assert.equal(fails.length, 0, `THE AUTOMATIC CHECK —\n  ${fails.join('\n  ')}`);
  assert.ok(n >= 120, `${n} body × prop pairs checked`);
  // THE LINE KEEPS ITS VARIETY: every prop + trait is still carried by at least THREE bodies (a rule about a thing only one guest ever
  // wears is a rule about that guest), every body by at least nine things. (Until the review's round 5 this was a bare total, 120 pairs:
  // two more bans — Ellie's bow tie + her boombox — left 119; the count that matters is per prop.)
  { const by = new Map(), per = new Map();
    for (const [body, key] of pairs()) { by.set(key, (by.get(key) || 0) + 1); per.set(body, (per.get(body) || 0) + 1); }
    for (const [key, c] of by) assert.ok(c >= 3, `${key} is carried by ${c} bodies only`);
    assert.equal(by.size, PROPS.filter(q => q.slot !== SL_TORSO).length + TRAIT_KEYS.filter(Boolean).length, 'no prop + no trait is banned on every body');
    for (const b of BODIES) assert.ok(per.get(b) >= 9, `${b} carries ${per.get(b)} things only`);
    PROPS.forEach((q, k) => { if (q.slot === SL_TORSO) assert.ok(BODIES.filter((_, bi) => !((BAN[bi] >> k) & 1)).length >= 3, `${q.id} is worn by fewer than three bodies`); }); }
  // … and the checker itself is not blind: a pack with a prop moved / blown up / a banned pair missing its ban is RED
  const twist = (body, key, f) => { const m2 = structuredClone(man); f(m2.guests[body].props[key], m2.guests[body]); return checkFit(m2).fails.filter(x => x.startsWith(`${body} · ${key}`)); };
  const big = b => { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; return [cx - (cx - b[0]) * 2.2, cy - (cy - b[1]) * 2.2, cx + (b[2] - cx) * 2.2, cy + (b[3] - cy) * 2.2]; };
  assert.ok(twist('snow', 'cowboy', p => { p.b = p.b.map((v, i) => (i & 1 ? v - 140 : v)); }).some(x => /floats/.test(x)), 'a hat lifted off the skull floats');
  assert.ok(twist('snow', 'cowboy', p => { p.b = big(p.b); }).length > 0, 'a giant hat');
  assert.ok(twist('snow', 'sunglasses', p => { p.b = p.b.map((v, i) => (i & 1 ? v - 60 : v)); }).some(x => /not ON the eyes/.test(x)), 'shades on the forehead');
  assert.ok(twist('rain', 'moustache', p => { p.b = p.b.map((v, i) => (i & 1 ? v - 70 : v)); }).length > 0, 'a moustache over the eyes');
  assert.ok(twist('snow', 'green', p => { p.b = big(p.b); }).some(x => /wrist-sized/.test(x)), 'a giant wristband');
  assert.ok(twist('snow', 'phone', p => { p.fc = 400; }).some(x => /of the face/.test(x)), 'a phone in front of the face');
  assert.ok(twist('snow', 'phone', p => { p.b = big(p.b); }).some(x => /real size/.test(x)), 'a head-sized phone');
  assert.ok(twist('snow', 'boombox', p => { p.b = p.b.map((v, i) => (i & 1 ? v : v - 500)); }).length > 0, 'a boombox floating beside the body');
  assert.ok(twist('snow', 'ticket', (p, g) => { g.nofit = ['ticket']; }).some(x => /BAN TABLE must ban/.test(x)), 'a pair the rig could not fit must be banned');
});

test('THE READABILITY TEST (/bouncer-lab?read): ONE guest + ONE prop flashed, real buttons, a mark with every colour, never a banned pair; the tally on this phone', () => {
  const src = code(`${BN}lab-read.js`), css = read('css/bouncer-lab.css');
  assert.match(src, /const KEY = 'bn:read:v1', LOW = 70,/, 'the tally\'s key; a cell under 70 % is marked');
  assert.match(src, /ANSWERS = PROPS\.map\(\(_, i\) => i\)\.filter\(i => bodies\.some\(b => can\(i, b\)\)\)\.concat\(-1\);/, 'every rule prop some guest of the pack can show (the 17 — and the outfits once they are packed) + NOTHING');
  assert.match(src, /const has = \(prop, body\) => \(PROPS\[prop\]\.slot === SL_TORSO \? pack\.OV\[\(body \* NO \+ prop - P_LEATHER\) \* NF \* SPN\] : pack\.PR\[\(body \* NK \+ prop\) \* PRN\]\) >= 0;\s*const can = \(prop, body\) => prop < 0 \|\| \(!\(BAN\[body\] & \(1 << prop\)\) && has\(prop, body\)\);/, 'never a pair THE BAN TABLE forbids, never a prop with no sprite');
  assert.match(src, /ms = msQ != null && \/\^\\d\{2,4\}\$\/\.test\(msQ\) \? Math\.min\(2000, Math\.max\(50, Number\(msQ\)\)\) : 250;/, '?ms= (250 by default)');
  assert.match(src, /const MODES = \[\['rope', 'AT THE ROPE'\], \['next', 'AS THE NEXT GUEST'\]\];/);
  // real buttons + click (a plain area would need pointerdown: there is none here)
  assert.deepEqual([...new Set([...src.matchAll(/(\w+)\.addEventListener\('(\w+)'/g)].map(m => m[2]))], ['click']);
  assert.match(src, /ansBtns = ANSWERS\.map\(i => h\(`button\.bn-ans\$\{i < 0 \? '\.is-none' : ''\}`, \{ type: 'button', 'data-k': ID\(i\) \}, WORD\(i\)\)\);/);
  for (const m of src.matchAll(/localStorage\.[a-zA-Z]+\(/g)) assert.match(src.slice(Math.max(0, m.index - 80), m.index), /try \{[^}]*$/, 'the device\'s store only inside a try (private mode)');
  // right = green + ✓ · wrong = red + ✕: the MARK says it
  assert.match(css, /\.bn-ans\.is-right::after \{ content: ' ✓';/); assert.match(css, /\.bn-ans\.is-wrong::after \{ content: ' ✕';/);
  assert.match(css, /\.bn-ans \{[^}]*min-height: 48px;/); assert.match(css, /\.bn-read-mode, \.bn-read-tool \{ min-height: 44px;/);
  assert.match(css, /\.bn-read-table td\.is-low \{ border: 2px solid var\(--bad\);/); assert.match(src, /c\[1\] \* 100 < LOW \* c\[0\] \? '!' : ''/, 'a low cell: framed + "!"');
  // the top box sits where the rule sign does in play: the guest is the game's size
  const box = sel => css.match(new RegExp(`\\${sel} \\{[^}]*\\}`))[0], geo = r => ['top', 'width', 'height'].map(k => new RegExp(`[ {]${k}: ([^;]+);`).exec(r)[1]).join(' | ');
  assert.equal(geo(box('.bn-read-top')), geo(box('.bn-sign')), 'the same place + size as the sign');
  assert.match(src, /function relayout\(\) \{ view\.layout\(top\.getBoundingClientRect\(\)\.bottom\);/);
});

// ---- THE PER-GAME BUDGET (tests/integration/game-budget.json → `bouncer`): what the guests COST a phone. THE BOUNCER has no cartridge
// yet (no preload graph: game-budget.test reads only PRELOAD's games), so its lines are the art's own — the bytes on the wire and,
// the one that bites on a phone, the DECODED size (every px of an atlas is 4 bytes once it is a bitmap). RAISING ANY NUMBER IS A
// DECISION a pass names in its summary.
test('THE PER-GAME BUDGET: the pack on the wire (all of it · an ordinary night\'s first load) and DECODED (an ordinary night · HANDS NIGHT · JACKET NIGHT) stay under their lines', () => {
  const budget = JSON.parse(read('tests/integration/game-budget.json')).games.bouncer, man = manifest();
  assert.ok(budget && budget.assetsKb > 0 && budget.firstKb > 0 && budget.decodedMb > 0 && budget.handsMb > 0 && budget.jacketMb > 0, 'the bouncer lines: assetsKb · firstKb · decodedMb · handsMb · jacketMb');
  const kb = f => statSync(new URL(`../${PACK}${f}`, import.meta.url)).size / 1024, mb = f => { const [w, h] = webpSize(PACK + f); return w * h * 4 / 1e6; };
  const always = [], hands = [], jacket = [];
  for (const g of Object.values(man.guests)) for (const [k, f] of Object.entries(g.atlas)) (k === 'rl' || k === 'ph' ? hands : k === 'o' ? jacket : always).push(f);
  const front = man.front ? ['street', 'door', 'rope'].filter(p => man.front[p]).map(p => man.front[p].file) : [];
  const sum = (list, of) => list.reduce((s, f) => s + of(f), 0);
  const all = sum([...always, ...hands, ...jacket, ...front], kb) + kb('guests.json'), first = sum([...always, ...front], kb) + kb('guests.json');
  // (the tint copies are whole decoded atlases too: at most TINT_MAX a guest that has one)
  const tints = Object.values(man.guests).filter(g => g.tint && g.atlas.t).reduce((s, g) => s + mb(g.atlas.t) * (Math.min(TINT_MAX, g.tint.colours.length) - 1), 0);   // (the copies; the near-white source is closed once they are made)
  const dec = sum([...always, ...front], mb) + tints, decH = dec + sum(hands, mb), decJ = dec + sum(jacket, mb);
  console.log(`     THE BOUNCER's pack: ${(all / 1024).toFixed(2)} MB on the wire (an ordinary night's first load ${(first / 1024).toFixed(2)} MB) · decoded ${dec.toFixed(0)} MB (HANDS NIGHT ${decH.toFixed(0)} · JACKET NIGHT ${decJ.toFixed(0)})`);
  assert.ok(all <= budget.assetsKb, `assets/bouncer is ${all.toFixed(0)} KB (the line: ${budget.assetsKb})`);
  assert.ok(first <= budget.firstKb, `an ordinary night's first load is ${first.toFixed(0)} KB (the line: ${budget.firstKb})`);
  assert.ok(dec <= budget.decodedMb, `an ordinary night decodes to ${dec.toFixed(0)} MB (the line: ${budget.decodedMb})`);
  assert.ok(decH <= budget.handsMb, `HANDS NIGHT decodes to ${decH.toFixed(0)} MB (the line: ${budget.handsMb})`);
  assert.ok(decJ <= budget.jacketMb, `JACKET NIGHT decodes to ${decJ.toFixed(0)} MB (the line: ${budget.jacketMb})`);
});

// THE PACKAGE, PART 1 — THE SOUND's lines: every sound file on the wire (`soundKb`), the calls' sounds the page loads up front
// (`soundFirstKb`), what the buffers hold decoded (`soundDecodedMb` — a loop at its own lower rate: sfx.js#LOOP_RATE) — and THE OWNER'S
// TARGET for the whole game on the wire, art + sound: 12 MB (`wireKb`). If the music ever pushes it over: stream it after the first
// guest rather than raise the line.
test('THE PER-GAME BUDGET, the sound: every .m4a on the wire, the calls up front, the decoded buffers — and the whole game (the pack + the sound) inside the owner\'s 12 MB', async () => {
  const budget = JSON.parse(read('tests/integration/game-budget.json')).games.bouncer;
  const { SOUND_DATA, SOUND_KB } = await import('../js/games/bouncer/sound-data.js'), { SHOTS, LOOPS, CORE, UNWIRED } = await import('../js/games/bouncer/sound.js'), { LOOP_RATE } = await import('../js/games/bouncer/sfx.js');
  assert.ok(budget.soundKb > 0 && budget.soundFirstKb > 0 && budget.soundDecodedMb > 0 && budget.wireKb === 12000, 'the bouncer\'s sound lines: soundKb · soundFirstKb · soundDecodedMb · wireKb (the owner\'s 12 MB)');
  const file = id => new URL(id === 'music' ? '../audio/bouncer/space-city.m4a' : `../assets/bouncer/audio/${id}.m4a`, import.meta.url);
  const kb = id => statSync(file(id)).size / 1024, all = [...SHOTS, ...LOOPS].reduce((a, id) => a + kb(id), 0), first = CORE.reduce((a, id) => a + kb(id), 0);
  // decoded: a one-shot mono at 44.1 kHz, a loop stereo at its own rate — 4 bytes a sample (what sfx.js#state reports in the page)
  const dec = [...SHOTS.filter(id => !UNWIRED.includes(id)).map(id => SOUND_DATA[id].s * 44100 * 4), ...LOOPS.map(id => SOUND_DATA[id].s * LOOP_RATE[id] * 2 * 4)].reduce((a, b) => a + b, 0) / 1e6;
  const man = manifest(), packKb = [...new Set([...Object.values(man.guests).flatMap(g => Object.values(g.atlas)), ...['street', 'door', 'rope'].filter(p => man.front && man.front[p]).map(p => man.front[p].file), 'guests.json'])].reduce((a, f) => a + statSync(new URL(`../${PACK}${f}`, import.meta.url)).size / 1024, 0);
  console.log(`     THE BOUNCER's sound: ${(all / 1024).toFixed(2)} MB on the wire (the calls, up front: ${first.toFixed(0)} KB) · ≈ ${dec.toFixed(0)} MB decoded · the whole game on the wire: ${((packKb + all) / 1024).toFixed(2)} MB (the owner's target: 12)`);
  assert.ok(all <= budget.soundKb, `the sound is ${all.toFixed(0)} KB (the line: ${budget.soundKb})`);
  assert.ok(first <= budget.soundFirstKb, `the calls' sounds are ${first.toFixed(0)} KB (the line: ${budget.soundFirstKb})`);
  assert.ok(dec <= budget.soundDecodedMb, `the sound decodes to ${dec.toFixed(0)} MB (the line: ${budget.soundDecodedMb})`);
  assert.ok(packKb + all <= budget.wireKb, `the whole game is ${((packKb + all) / 1024).toFixed(2)} MB on the wire (THE OWNER'S TARGET: 12 MB)`);
  assert.ok(Math.abs(SOUND_KB.all - all) < 2 && Math.abs(SOUND_KB.first - first) < 2, 'the generated table\'s totals are the files\'');
});
