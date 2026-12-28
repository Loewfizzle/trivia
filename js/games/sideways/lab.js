// SIDEWAYS — THE FEEL LAB (P1 + P2A + P3A + P3B — /sideways-lab; docs/sideways.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere),
// ZERO SERVER CALLS — no Firebase, no /api: the run lives on this phone and is gone with the tab (the best score + distance: this browser's
// localStorage). P4A: THE RUN IS THE SHARED STAGE (stage.js — the input, the loop, the HUD, the crash: the test page + the cartridge run the
// very same); this page adds THE PANEL (the LAB tab — THE FEEL METER, THE STUTTER METER, THE SOUND line + switch, the switches, THE REPLAY
// LINE, the credits) and its own OUT card (DRIVE AGAIN).
//   SWITCHES    ?seed=N · ?look=day|night · ?cam=calm (THE CALM CAMERA) · ?stage=1..4 (pins a sky stage) · ?from=N (start N stages up) ·
//               ?car=box · ?paint=<hex> · ?turn=N · ?grip=N · ?assist=N · ?speed=<percent> · ?tier=0|1|2 · ?dpr=N · ?aa=0|1 ·
//               ?glow=p2a (THE GHOSTING as P2A shipped it) · ?glow=flat (the glow with no occluders) — P2B's A/B ·
//               ?world=0 (P2C's A/B: no bridge, no towers) · ?gear=soft (the GEAR UP wave's front as soft as P2C had it) ·
//               ?fire=0 (THE FIRE off — P3A's A/B: P2C's picture; P3A called it ?fx=0) · ?chase=0 (the chase lights alone off) ·
//               ?neon=1..8 (THE NEON PALETTES: pins one pair) · ?bot=ace|great|decent|first|novice · ?panel=1 · ?live=1 · ?lead=300 (P6B: the cars laid as if you were 300 ticks AHEAD of the pace — Bill's moment) · ?line=0&anchor=0 (v7's way: no SEE LINE, the pace clock's timing) ·
//               (P3B) ?crash=b · ?soft=0|1|2 · ?gpu=p3a · ?road=whole ·
//               (P4A — THE HITCH HUNT) ?fps=1|2 (THE BREAKDOWN + THE UPLOADS) · ?road=static · ?skid=0 · ?trails=0 · ?fx=0 (the sprites) ·
//               ?clouds=0 · ?water=0 · ?hud=0 · ?gear=shift|shift-b|blowoff|none (GEAR UP's sound)
import { h } from '../../ui/dom.js';
import { createStage } from './stage.js';
import { TICK_HZ } from './tuning.js';
import { SKY } from './sky-data.js';
import { NEONS } from './world.js';
import { DRAWN } from './view.js';
import { MUSIC_CREDITS } from './drive-music.js';

const q = new URLSearchParams(location.search);
// THE DOOR (P3B — HIGH RISE's + FREEFALL's test pages'): ZERO SERVER CALLS. The page runs the site's shared audio engine (the unlock at
// the first tap, the sound setting, the music), and a shared module may call the server from wherever it runs (the engine COUNTS a leave
// once, site-wide — one anonymous beacon to /api/log; it reports a cut on a link that says &debug=1): on THIS page every request to /api/
// stops here, before it leaves the phone — and the debug flag is dropped from the address before the engine is ever asked for.
if (q.has('debug')) { try { q.delete('debug'); history.replaceState(null, '', `${location.pathname}${q.toString() ? `?${q}` : ''}`); } catch { /* fine */ } }
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));
const app = document.getElementById('app');
const LIVE = q.get('live') === '1', GPU_OLD = q.get('gpu') === 'p3a', pinSoft = /^[0-2]$/.test(q.get('soft') || '') ? Number(q.get('soft')) : -1, pinTier = /^[0-2]$/.test(q.get('tier') || '') ? Number(q.get('tier')) : -1, pinDpr = Number(q.get('dpr')) || 0, pinStage = /^[1-4]$/.test(q.get('stage') || '') ? Number(q.get('stage')) - 1 : -1;
const pinNeon = /^[1-9]$/.test(q.get('neon') || '') && Number(q.get('neon')) <= NEONS.length ? Number(q.get('neon')) - 1 : -1, fixedSeed = q.get('seed') != null && /^\d{1,9}$/.test(q.get('seed')), botName = q.get('bot') || '';
// YOUR BEST (this browser's): the best score + the furthest a run has come (metres — the next run's gold line)
const BEST_KEY = 'sw:lab:bestm';
const best = {
  read() { try { return { corners: Number(localStorage.getItem('sw:lab:best')) || 0, metres: Math.floor(Number(localStorage.getItem(BEST_KEY)) || 0) }; } catch { return { corners: 0, metres: 0 }; } },
  write(c, m) { try { localStorage.setItem('sw:lab:best', String(c)); localStorage.setItem(BEST_KEY, String(m)); } catch { /* private mode */ } },
};

// ---- THE PANEL (the LAB tab, the top-left corner, 44 pt of touch — CLOSED by default; `?panel=1` opens it)
const tab = h('button.sw-tab', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'sw-panel' }, h('span', 'LAB'));
// (P4A — THE SOUND SWITCH, the panel's first control: the game's sound ON / OFF without leaving the lab — the site's setting stays the default)
const mSound = h('p.sw-line.sw-snd', 'SOUND: opening'), soundBtn = h('button.sw-sw.sw-snd-btn', { type: 'button', 'aria-pressed': 'false' }, 'SOUND — opening');
const mFps = h('p.sw-line'), mPress = h('p.sw-line'), mStut = h('p.sw-line.sw-stut'), mGpu = h('p.sw-line'), mMode = h('p.sw-line'), mSeed = h('p.sw-line'), mReplay = h('p.sw-line.sw-replay', 'THE REPLAY LINE: after a run');
// a switch = a link to this page with one thing changed; the one that is ON now says so (a mark + its frame — never the colour alone)
const link = (label, params) => {
  const u = new URLSearchParams(location.search);
  let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== (v == null ? null : String(v))) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  u.set('panel', '1');
  return h(`a.sw-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, on ? `● ${label}` : label);
};
const panel = h('div.sw-panel', { id: 'sw-panel', hidden: true }, h('h3.sw-panel-h', 'THE FEEL METER'), soundBtn, mFps, mPress, mStut, mSound, mGpu, mMode, mSeed, mReplay);
const S = createStage(app, { q, lab: true, hook: '__sw', best, music: 'own', onTick: () => { if (!panel.hidden) paintPanel(); }, onPaint: r => paint(r) });
const switches = h('div.sw-sws',
  h('span.sw-sw-h', 'GEAR UP (its sound — P4B: OVER the engine, the engine dips, THE BIG BANG on the shift)'), link('the upshift + the blow-off (the default)', { gear: null }), link('the other upshift', { gear: 'shift-b' }), link('the blow-off', { gear: 'blowoff' }), link('none', { gear: 'none' }),
  h('span.sw-sw-h', 'GEAR UP LEVEL (?gearvol=, dB on the whole moment FROM THE DEFAULT — P5: the default = P4B’s +6; −6 = P4B’s level)'), link('−6 (P4B’s)', { gearvol: -6 }), link('−3', { gearvol: -3 }), link('0 (the default)', { gearvol: null }), link('+3', { gearvol: 3 }), link('+6', { gearvol: 6 }),
  h('span.sw-sw-h', 'THE HITCH HUNT (P4A — ?fps=2: THE BREAKDOWN + THE UPLOADS)'), link('fps 2', { fps: 2 }), link('fps off', { fps: null }), link('road static', { road: 'static' }), link('road slices', { road: null }), link('skid 0', { skid: 0 }), link('trails 0', { trails: 0 }), link('fx 0 (the sprites)', { fx: 0 }), link('fire 0 (THE FIRE whole)', { fire: 0 }), link('clouds 0', { clouds: 0 }), link('water 0', { water: 0 }), link('hud 0', { hud: 0 }), link('all on', { road: null, skid: null, trails: null, fx: null, fire: null, chase: null, clouds: null, water: null, hud: null }),
  h('span.sw-sw-h', 'THE MUSIC (P5B · P6 — the owner kept the picks)'), link('the picks (night-drive · day-drive)', { music: null }), link('the old shared music', { music: '0' }),
  h('span.sw-sw-h', 'THE CRASH (its glass)'), link('FREEFALL’s shatter', { crash: null }), link('sfx-crash', { crash: 'b' }),
  h('span.sw-sw-h', 'CAMERA'), link('normal', { cam: null }), link('calm', { cam: 'calm' }),
  h('span.sw-sw-h', 'GLOW'), link('fixed', { glow: null }), link('P2A (the ghosting)', { glow: 'p2a' }),
  h('span.sw-sw-h', 'NEON (the pair of colours)'), link('the seed’s own: a new pair a GEAR UP', { neon: null }), ...NEONS.map((n, i) => link(n.name.toLowerCase(), { neon: i + 1 })),
  h('span.sw-sw-h', 'THE FIRE (the effects)'), link('on', { fire: null }), link('off (P2C’s picture)', { fire: 0 }), link('the chase lights off', { chase: 0 }),
  h('span.sw-sw-h', 'THE WORLD'), link('on', { world: null }), link('off (P2B’s roadside)', { world: 0 }), link('the GEAR UP’s wave soft (P2C’s)', { gear: 'soft' }),
  h('span.sw-sw-h', 'LOOK'), link('auto', { look: null }), link('day', { look: 'day' }), link('night', { look: 'night' }),
  h('span.sw-sw-h', 'SKY STAGE'), link('by GEAR UP', { stage: null }), link('1', { stage: 1 }), link('2', { stage: 2 }), link('3', { stage: 3 }), link('4', { stage: 4 }),
  h('span.sw-sw-h', `FROM stage ${S.T.from + 1}`), link('the start', { from: null }), link('stage 3', { from: 2 }), link('stage 5', { from: 4 }), link('stage 9 (the hardest)', { from: 8 }),
  h('span.sw-sw-h', 'CAR'), link('real', { car: null }), link('box', { car: 'box' }),
  h('span.sw-sw-h', 'PAINT'), link('pink', { paint: null }), link('cyan', { paint: '19e3ff' }), link('gold', { paint: 'ffc233' }), link('white', { paint: 'f4f1ea' }),
  h('span.sw-sw-h', `TURN ${S.T.turn}`), link('slower', { turn: Math.round(S.T.turn * 0.85) }), link('table', { turn: null }), link('faster', { turn: Math.round(S.T.turn * 1.15) }),
  h('span.sw-sw-h', `GRIP ${S.T.grip}`), link('looser', { grip: Math.max(4, S.T.grip - 3) }), link('table', { grip: null }), link('tighter', { grip: S.T.grip + 4 }),
  h('span.sw-sw-h', `STRAIGHTEN ${S.T.assist ? 'ON (P4A’s — the A/B)' : 'OFF (P4B: removed)'}`), link('off (the game)', { assist: null }), link('P4A’s (20)', { assist: 20 }),
  h('span.sw-sw-h', `TRAFFIC ${S.T.traffic ? 'ON (P6B — rule set v8: FAIR TRAFFIC + THE SEE LINE)' : 'OFF (the A/B)'}`), link('on (the game)', { traffic: null }), link('off', { traffic: 0 }),
  h('span.sw-sw-h', `SPEED ${S.T.speedPct} %`), link('85', { speed: 85 }), link('100', { speed: null }), link('115', { speed: 115 }),
  h('span.sw-sw-h', 'SHARPNESS'), link('auto', { tier: null }), link('full', { tier: 2 }), link('2×', { tier: 1 }), link('1.5×', { tier: 0 }),
  h('span.sw-sw-h', 'THE SOFT PASS + THE GLOW (their size)'), link('auto', { soft: null }), link('full', { soft: 2 }), link('lower', { soft: 1 }), link('lowest', { soft: 0 }),
  h('span.sw-sw-h', 'THE STUTTERS (the A/B)'), link('now', { gpu: null, road: null }), link('the passes as P3A drew them', { gpu: 'p3a', road: null }), link('the road as P3A built it', { road: 'whole', gpu: null }), link('both as P3A', { gpu: 'p3a', road: 'whole' }),
  h('span.sw-sw-h', 'SEED'), link('a new road each run', { seed: null }), link('keep this road', { seed: String(S.seed()) }),
);
// THE CAR's CREDIT, on the page that serves the car (CC BY: the attribution goes where the work goes — assets/…/CREDITS.md is the repo's copy,
// and a .md never ships: .vercelignore)
const ext = (href, label) => h('a.sw-ext', { href, target: '_blank', rel: 'noopener noreferrer' }, label);
const credit = h('p.sw-credit', 'THE CAR + THE POLICE CAR: made with Meshy from Grok pictures, for this game. THE POP-UP HEADLIGHTS (+ the old car, ?car=old): ', ext('https://poly.pizza/m/7tPSW5UYD20', '“80s Car” by Nick Ladd'), ', licensed under ', ext('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0'), ', via Poly Pizza — recoloured, scaled, its lamps lit. THE SKIES + THE CLOUDS: made with Grok for this game. THE ROAD: Asphalt 023 S + Concrete 034 by ambientCG.com (CC0). THE LAMPS + THE SIGNS’ FRAMES: Kenney (www.kenney.nl), CC0 — the chevrons are the game’s own. THE FIRE’s SPRITES: Particle Pack by Kenney (www.kenney.nl), CC0. THE TITLE: made with Grok for this game. THE BRIDGE + THE TOWERS: built in code to the owner’s paintings (bridge concept art made with Grok for this game).');
// THE SOUNDS' CREDITS (P3B — two are CC BY 4.0: the attribution goes where the sound goes; assets/sideways/audio/CREDITS.md is the repo's copy)
const BY4 = 'https://creativecommons.org/licenses/by/4.0/';
const credit2 = h('p.sw-credit', 'THE SOUNDS: THE POP-UP HEADLIGHTS — ', ext('https://freesound.org/people/TurboTheSergal/sounds/523355/', '“Pop up headlights.mp3” by TurboTheSergal'), ', licensed under ', ext(BY4, 'CC BY 4.0'), ' — trimmed, levelled. A BACKFIRE POP — ',
  ext('https://freesound.org/people/klankbeeld/sounds/873008/', '“car pass by - afterfire crackle-tune crackle map anti-lag street - Chr. Huygensweg ‘s-Hertogenbosch -Netherlands 1025 am 261002_00036” by klankbeeld'), ', licensed under ', ext(BY4, 'CC BY 4.0'), ' — cut to one pop, levelled. 7A — THE JUMP’s TOUCHDOWN, take B (`?landing=b`) — ', ext('https://freesound.org/people/JustInvoke/sounds/446135/', '“Car Land/Hit” by JustInvoke'), ', licensed under ', ext(BY4, 'CC BY 4.0'), ' — trimmed, levelled. ',
  'v13 — the gem’s chime, take B (`?gem=b`) — ', ext('https://freesound.org/s/885421/', '“UI Reward Sparkle V02” by zenosounds'), ', licensed under ', ext(BY4, 'CC BY 4.0'), ' — trimmed and level-adjusted. A semi’s AIR BRAKE — ', ext('https://freesound.org/s/511853/', '“Truck, air release.” by SoundLover16'), ', licensed under ', ext(BY4, 'CC BY 4.0'), ' — trimmed, high-pass filtered and level-adjusted. ',
  'CC0 (Freesound): the gem’s chime — “Gem Sparkle” by Qvantor · the other air brake — “VEHCnst_Street Construction Cement Mixer Truck Air Brake_Usi Pro AB_RambleRecordings_001” by buzkill · the engine — “car rev.wav” by erik90 · the tyre squeal — “Chrysler LHS tire squeal 04” by audible-edge · the grip chirp — “tire_skid_02” by loganzsound · the backfires — “S012_Engine_Backfire_Mono.wav” by Pól, “BACKFIRE.ogg” by CeebFrack, “Car Antilag (No cleanup, 32float)” by modusmogulus · the scrape + the rail hit — “S023_Metal_Rail_Scrape_Mono.wav” + “S021_Metal_Impact_Mono.wav” by Pól · the fall — “FallingWhoosh3” by Huglex · 7A — the jump’s touchdown — “S019_Landing_Impact_Mono.wav” by Pól · the splash — “Big Water Splash” by qubodup · the crash’s other glass — “car crash long 1” by Logicogonist. GEAR UP — the upshift: “G13.2-02-Sports Cars Race.wav” by craigsmith · the other upshift: “Car Acceleration Drive By.wav” by alexftw123 · the turbo blow-off: “Turbo Spooling and Blow Off.WAV” by EwanPenman11. The corner’s note: made for this game. TRAFFIC (P4C) — HIT A CAR: “Car Crash_EXT.wav” by PauliusI · the near miss: “Whoosh - Weighted string - Airy whistle” by Sadiquecat (FREEFALL’s whoosh, re-cut) · the horns: “JM_TRANSPORT_EXT_Horn-01A-Car_Short_Mini-Countryman” by Julien_Matthey + “Truck Horn” by Pierre SIBANARCO (BigSoundBank — JAYWALK’s, re-cut) · the cars: the Kenney Car Kit (kenney.nl) + “18 Wheeler” by Teh_Bucket (opengameart.org) — CC0, JAYWALK’s. THE COP CHASE (7B): the whoop + the siren + its fade — “MISC_Police_Siren_Various_Stationary_001.wav” · “MISC_Police_Siren_Wailer_Static_001.wav” · “MISC_Police_Siren_Start_Away_001.wav” by conleec + “police2.wav” by guitarguy1985 (`?whoop=b`) — CC0. THE WRECK (v12): “Car Crash” by squareal + “sfx_exp_medium5” (`?wreck=b`: “sfx_exp_short_hard5”) by Juhani Junkala, 512 Sound Effects (8-bit style) — CC0. The crash’s glass + YOUR BEST: FREEFALL’s + JAYWALK’s own sounds (their credits ride with those games).');
// THE CARDS PASS — THE BACKFIRES' line (the owner's): ElevenLabs takes, a commercial licence
const creditBf = h('p.sw-credit', 'Backfires — made with ElevenLabs sound effects (commercial licence)');
// P5B — THE MUSIC's credits (the owner's exact lines — js/games/sideways/drive-music.js MUSIC_CREDITS, from the build's music-data.js)
const credit3 = h('p.sw-credit', 'THE MUSIC: ', ...Object.values(MUSIC_CREDITS).flatMap((t, i) => (i ? [' · ', t] : [t])));
// THE DISTRICTS (Dec 16) — the storm's rain + its backup thunder are CC BY 4.0: their REQUIRED lines, on the page that plays them
const credit4 = h('p.sw-credit', 'THE DISTRICTS: THE STORM’s RAIN — ', ext('https://freesound.org/s/321173/', '"Ambience, Rain, Heavy, A.wav" by InspectorJ (www.jshaw.co.uk) of Freesound.org'), ', licensed under ', ext(BY4, 'CC BY 4.0'), '. Trimmed and looped. THE BACKUP THUNDER (`?thunder=b`) — ',
  ext('https://freesound.org/s/101948/', '"Dry Thunder3.wav" by juskiddink (freesound.org/s/101948)'), ', licensed under ', ext(BY4, 'CC BY 4.0'), '. Trimmed, faded and normalised. CC0: the thunder — “Heavy Thunder Strike - no Rain - QUADRO.wav” by BlueDelta · the backup rain (`?rain=b`) — “R22-21-Rain on Hard Surface.wav” by craigsmith · the skies of the docks, the desert + the storm — pure-sky HDRIs by Greg Zaal + Jarod Guest (Poly Haven) and Lennart Demes (ambientCG), cropped + graded.');
panel.append(switches, credit, credit2, credit3, credit4, creditBf);
app.append(tab, panel);

function paintPanel() {
  const m = S.readMeter(), view = S.view, i = view ? view.info() : null, K = S.R.car, T = S.T, D = S.D;
  mFps.textContent = S.state() === 'run' && !LIVE ? 'driving — the numbers paint at OUT (the page is not written while the car is driven; ?live=1 paints them live)' : `fps ${m.fps.toFixed(1)} · frame p95 ${m.p95.toFixed(1)} · p99 ${m.p99.toFixed(1)} ms · over 20 ms: ${m.runSpikes} this run`;
  mPress.textContent = m.pn ? `PRESS → DRAWN  p50 ${m.frP50} fr / ${m.pressP50.toFixed(0)} ms · p95 ${m.frP95} fr / ${m.pressP95.toFixed(0)} ms (${Math.min(m.pn, 64)} presses) · from the touch's own stamp: p50 ${m.evP50.toFixed(0)} · p95 ${m.evP95.toFixed(0)} ms` : 'PRESS → DRAWN  (hold to drift: it is timed)';
  mStut.textContent = `${S.stutterLine()}${S.uploads() ? ` · ${S.fpsLine().split('\n').slice(1).join(' · ')}` : ''}`;
  mSound.textContent = S.soundLine();
  const sf = S.soft();
  if (i) mGpu.textContent = `${i.calls} draw calls · ${(i.tris / 1000).toFixed(1)}k triangles · ${i.w} × ${i.h} @${i.dpr} (the soft pass ${i.softW} × ${i.softH}) · sharpness ${pinDpr ? `?dpr=${pinDpr}` : `tier ${S.tiers.get()}${pinTier >= 0 ? ' (pinned)' : ' (auto)'}`} · soft level ${i.soft}${GPU_OLD ? ' (?gpu=p3a)' : pinSoft >= 0 ? ' (pinned)' : ` (auto${sf.steps ? `: ${sf.steps} step${sf.steps === 1 ? '' : 's'} down` : ''})`} · ${i.look}${q.get('car') === 'box' ? ' · box car' : ''}`;
  const sky = SKY[i ? i.look : 'night'][(((D[DRAWN.stage] % 4) + 4) % 4)];
  mMode.textContent = `STEERING: TWO THUMBS — the left half turns left, the right half right · stage ${K.stage + T.from + 1}${K.bridge ? ' · ON A BRIDGE' : ''} · GEAR UPs ${K.stage} · sky ${(((D[DRAWN.stage] % 4) + 4) % 4) + 1} (${sky.name})${pinStage >= 0 ? ' (?stage=)' : ''}${i ? ` · neon ${i.neonName}${pinNeon >= 0 ? ' (?neon=)' : ' (the seed’s)'}` : ''}`;
  mSeed.textContent = `seed ${S.seed()}${fixedSeed ? ' (?seed=)' : ''} · turn ${T.turn} · grip ${T.grip} · straighten ${T.assist} · speed ${T.speedPct} %${T.from ? ` · from stage ${T.from + 1}` : ''}${botName ? ` · bot: ${botName}` : ''}`;
}
/** THE REPLAY LINE (after every run): replay(seed, log) = the live run — the stage checked it; the panel says it (✓ / ✕ + the words) */
function paint(r) {
  if (r) {
    const v = r.replay;
    mReplay.textContent = r.same
      ? `✓ REPLAY = LIVE — seed ${r.seed}: ${r.corners} corners · ${r.perfects} PERFECT · ${r.distance} m · ${r.stage} GEAR UP${r.stage === 1 ? '' : 'S'} · out at tick ${r.outTick} · ${r.log.length} input events · hash ${r.hash.toString(16)}`
      : `✕ REPLAY ≠ LIVE — seed ${r.seed}: live ${r.corners} / ${r.perfects} / ${r.outTick} / ${r.hash.toString(16)} · replay ${v.ok ? `${v.corners} / ${v.perfects} / ${v.outTick} / ${v.hash.toString(16)}` : `refused (${v.why})`}`;
    mReplay.classList.toggle('is-same', r.same); mReplay.classList.toggle('is-diff', !r.same);
    if (!r.same) toggle(true);
    void TICK_HZ;
  }
  if (!panel.hidden) paintPanel();
}
const toggle = open => { panel.hidden = !open; tab.setAttribute('aria-expanded', String(open)); if (open) paintPanel(); };
tab.addEventListener('pointerdown', e => e.stopPropagation());
tab.addEventListener('pointerup', e => { e.stopPropagation(); toggle(panel.hidden); });
tab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); toggle(panel.hidden); } });
panel.addEventListener('pointerdown', e => e.stopPropagation());
// the panel's sound switch = THE SITE's sound setting (the three-way rule: sound on → the music off → all off)
soundBtn.addEventListener('pointerdown', e => e.stopPropagation());
const sayBtn = now => { if (now) soundBtn.textContent = `SOUND ${now} — tap for ${now === 'ON' ? 'OFF' : 'ON'}`; soundBtn.setAttribute('aria-pressed', String(now === 'ON')); };
soundBtn.addEventListener('pointerup', e => { e.stopPropagation(); sayBtn(S.sound(true)); paintPanel(); });
S.ready.then(() => { sayBtn(S.sound(false)); if (q.get('panel') === '1') toggle(true); });
