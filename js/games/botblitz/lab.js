// BOT BLITZ — THE LAB (/botblitz-lab; docs/botblitz.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), NEVER COUNTS, ZERO SERVER CALLS —
// no Firebase, no /api: the run lives on this phone and is gone with the tab (YOUR BEST: this browser's localStorage).
//   NO SWITCH = THE REAL GAME: a new course every run, and only such a run can be YOUR BEST (?sound + ?panel aside).
//   SWITCHES   P4J: ?show=barrier (NO WAY BACK a few seconds ahead; &count=50, 200, 800 = the army there · &pick=right, wrong = he goes through that gate by himself, the rest is yours · &n=2 = a later one: close math · &at=gold = a RAMPAGE in hand) · ?zone=1 … 7 (a REAL run from that zone's minute, with a fitting army + the rifle) · ?show=stop|ride (just before the mothership comes) · ?show=storm|ufo|brute|armor (just before the rock storm · THE UFO's first missile · a MINIGUN gate with THE BRUTE behind it · a sure hit on the leader, then a mothership that mends him) · P3E: ?show=avalanche|rampage|door|mega|slam|missiles (the shout · one right pick before the frame is full · the brute with the door · MEGA BOT's pod: with the laser, the ground slam, the missile storm) · P3F: ?show=boss (one beat before his SHIELD pod, about 40 bots) | core (both claws gone, the MEGA LASER next) | overtime (just after a win) | ends (every end card, a tap for the next) · P3G: ?show=wall (THE WALL ahead, the army the course expects there); ?count=N = the army there · P4B: ?show=saved (cracked, 320 bots, a sure hit: YOUR ARMY saves you) | column (150, 300 + 500 bots, one after the other) | pods (the four of them, each beside gray steel) · ?weapon=laser|slam|missiles (with ?pod=mega) · ?count=N (the army at the start) · ?gun=pistol|rifle|minigun · ?pod=rockets|shield|arc|mega (starts with it) · ?enemy=blob|ufo|
//              brute|rogues|rock|steel|laser|avalanche|door|both|wall (a course of only that one; 40 bots + a rifle unless told) · ?seed=<word> (bb-test-2 = the tour, bb-test-1 = P1's) · ?slow=1 ·
//              ?stress=300 | combat (it plays itself for ever) · ?fps=1 (the readout) · ?auto=1 (the careful bot; =worst the wrong gates; =still nobody steers) ·
//              ?rival=1 (a made-up BILL just above you: his countdown in the run, his line on the end card; never YOUR BEST) ·
//              P4E: ?show=loading (the loading picture, slow, over and over; ?at=0 … 100, slow or fail = it stands there) ·
//              ?sound=0 (silent, this visit) · ?tier=0|1|2 · ?dpr=N · ?bloom=0 · ?open=0 · ?panel=1
import { h } from '../../ui/dom.js';
import { installAudio, audioHushed } from '../../audio/engine.js';
import { createSfx } from './sfx.js';
import { createSound } from './sound.js';
import { setPlayer, CUES } from './cues.js';
import { createStage } from './stage.js';
import { createLoading } from './loading.js';
import { pic } from './lab-start.js';
import { feed } from './feed.js';
import { COUNT_MAX, ENEMIES, GUNS, SPECIALS } from './tuning.js';
import { ONLY, TOUR_SEED } from './course.js';
import { ZONES } from './look.js';

const q = new URLSearchParams(location.search), app = document.getElementById('app');
// THE DOOR (the other labs'): a shared module may ask the server for something — on THIS page every request to /api/ stops here
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));

const whole = (k, lo, hi) => { const v = q.get(k); return v != null && /^\d{1,5}$/.test(v) ? Math.max(lo, Math.min(hi, Number(v))) : null; };
const word = (k, list) => { const v = q.get(k); return list.includes(v) ? v : null; };
const enemy = word('enemy', [...ENEMIES.map(e => e.id), 'rock', 'steel', 'laser', 'avalanche', 'door', 'both', 'wall']), gunName = word('gun', GUNS.map(g => g.name.toLowerCase())), podName = word('pod', SPECIALS.filter(Boolean).map(s => s.id));
const opt = {
  zone: whole('zone', 1, 7) || 0, show: word('show', ['stop', 'ride', 'storm', 'ufo', 'brute', 'armor', 'avalanche', 'rampage', 'door', 'mega', 'slam', 'missiles', 'boss', 'core', 'overtime', 'ends', 'wall', 'saved', 'column', 'pods', 'danger', 'claw', 'megalaser', 'lastchance', 'strike', 'lost', 'loading', 'crowd', 'spikes', 'labels', 'target', 'horde', 'flood', 'first', 'gate', 'stream', 'ambush', 'missing', 'barrier', 'giant']), round: q.get('round') === 'eye' ? 4 : whole('round', 1, 3) || 0, n: whole('n', 1, 3) || 0, at: word('at', ['ready', 'dim', 'pink', 'green', 'press', 'hit', 'miss', 'cracked', 'gold', 'blocked']), side: word('side', ['left', 'right']), pick: word('pick', ['right', 'wrong']), weapon: Math.max(0, ['laser', 'slam', 'missiles'].indexOf(q.get('weapon'))), counts: [...q.keys()].every(k => k === 'sound' || k === 'panel'), count: whole('count', 1, COUNT_MAX) || (enemy ? 40 : null), gun: gunName ? GUNS.findIndex(g => g.name.toLowerCase() === gunName) : enemy ? 1 : 0, special: podName ? SPECIALS.findIndex(s => s && s.id === podName) : 0,
  slow: q.get('slow') === '1', stress: q.get('stress') === 'combat' ? 'combat' : q.has('stress') ? whole('stress', 1, COUNT_MAX) || 300 : 0, fps: q.get('fps') === '1',
  auto: word('auto', ['worst', 'still']) || q.get('auto') === '1', seed: enemy ? ONLY + enemy : /^[a-z0-9-]{1,24}$/i.test(q.get('seed') || '') ? q.get('seed') : null, tier: whole('tier', 0, 2), dpr: Number(q.get('dpr')) || 0, bloom: q.get('bloom') !== '0', jump: q.get('open') === '0',
};
/** THE NEXT RIVAL without a server (?rival=1): a table of made-up names, the first one near enough for any run */
const RIVALS = Object.freeze({ best: 2400, friends: [{ n: 'BILL', v: 3000 }, { n: 'KIM', v: 9000 }, { n: 'SAM', v: 26000 }], world: [], alone: false });
if (q.get('rival') === '1') opt.people = () => RIVALS;

// ---- THE SOUND (docs/botblitz.md "THE SOUND"): the site's own engine (the first touch wakes it, its slider + mute rule above this page) + the game's player on it.
// Polish: whatever fails here, the game plays the same, silent
const KEY = 'bb:sound', kept = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
let sfx = null, snd = null, soundOn = q.has('sound') ? q.get('sound') !== '0' : kept() !== '0';
try { installAudio(); sfx = createSfx({ fetchFn: feed.fetch }); sfx.on = soundOn; setPlayer(snd = createSound(sfx)); } catch { sfx = null; }
/** the switch: kept on this phone; off = nothing is loaded, nothing runs */
const soundBtn = h('button.bb-sw', { type: 'button', onclick: () => { soundOn = !soundOn; try { localStorage.setItem(KEY, soundOn ? '1' : '0'); } catch { /* private mode: this visit */ } if (sfx) sfx.on = soundOn; paintSound(); } }), soundMark = h('i.bb-sw-m', { 'aria-hidden': 'true' }), soundWord = h('span'), soundNote = h('p.bb-note');
soundBtn.append(soundMark, soundWord);
/** the jackpot on its own: a red gate shot up through 0 and on, the very same cues a run sends (today's courses hardly ever let one happen) */
let demo = 0;
const jackBtn = h('button.bb-sw', { type: 'button', onclick: () => {
  if (demo || !snd || !soundOn) return; let n = -22; const i = -1 - (Date.now() % 1e6);
  demo = setInterval(() => { n++; if (n === 0) return; if (n === 1) snd.cue(CUES.FLIP, { n, face: true }); else snd.cue(CUES.COUNT, { i, side: 0, n, face: true }); if (n > 26 || !soundOn) { clearInterval(demo); demo = 0; } }, 80);
} }, 'HEAR THE JACKPOT');
function paintSound() {
  soundWord.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF'; soundBtn.classList.toggle('is-on', soundOn); soundBtn.setAttribute('aria-pressed', String(soundOn));
  const site = soundOn && audioHushed(); soundNote.hidden = !site; soundNote.textContent = site ? 'The site’s own sound is off on this phone: turn it on with the button at the top right of the city.' : '';
}

// ---- THE PANEL (the LAB tab, top-left)
const link = (label, params) => {
  const u = new URLSearchParams(location.search); let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== v) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  return h(`a.bb-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, h('i.bb-sw-m', { 'aria-hidden': 'true' }), label);
};
const group = (name, ...links) => h('div.bb-sw-g', h('h3', name), h('div.bb-sw-row', ...links));
const panel = h('div.bb-panel', { id: 'bb-panel', hidden: q.get('panel') !== '1' },
  group('SOUND', soundBtn, jackBtn), soundNote,
  group('THE GAME', h('a.bb-sw', { href: '?' }, h('i.bb-sw-m', { 'aria-hidden': 'true' }), 'A REAL RUN')),
  group('START IN A ZONE', ...Object.keys(ZONES).map(z => link(`${z} ${ZONES[z].name}`, { zone: z, seed: null, enemy: null, stress: null, show: null }))),
  group('NEW: THE GIANT', ...['30', '200', '1000'].map(count => link(`${count} BOTS`, { show: 'giant', round: null, pick: null, n: null, at: null, zone: null, count, seed: null, enemy: null, stress: null })), ...[['ROUND 1', '1'], ['ROUND 2', '2'], ['ROUND 3', '3'], ['THE EYE', 'eye']].map(([t, round]) => link(t, { show: 'giant', round, pick: null, n: null, at: null, zone: null, count: '200', seed: null, enemy: null, stress: null }))),
  group('NEW: THE FLOOD', ...['30', '200', '1000'].flatMap(count => [link(`${count} BOTS`, { show: 'flood', pick: null, n: null, at: null, zone: null, count, seed: null, enemy: null, stress: null }), link(`${count} + RAMPAGE`, { show: 'flood', pick: null, n: null, at: 'gold', zone: null, count, seed: null, enemy: null, stress: null })])),
  group('NEW: NO WAY BACK', ...['50', '200', '800'].map(count => link(`${count} BOTS`, { show: 'barrier', pick: null, n: null, at: null, zone: null, count, seed: null, enemy: null, stress: null })), link('RIGHT PICK', { show: 'barrier', pick: 'right', n: '2', at: null, zone: null, count: '200', seed: null, enemy: null, stress: null }), link('WRONG PICK', { show: 'barrier', pick: 'wrong', n: '2', at: null, zone: null, count: '200', seed: null, enemy: null, stress: null })),
  group('NEW: THE STREAM', link('PINK KEEPS COMING', { show: 'stream', at: null, n: null, zone: null, count: null, seed: null, enemy: null, stress: null }), link('500 BOTS', { show: 'stream', at: null, n: null, zone: null, count: '500', seed: null, enemy: null, stress: null }), link('UFO SHOT IN A FIGHT', { show: 'missing', at: null, n: null, zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('NEW: THE FAST AVALANCHE', ...[['THE FIRST', '1', '2'], ['THE SECOND', '2', '3'], ['THE THIRD', '3', '4']].map(([t, n, zone]) => link(t, { show: 'avalanche', n, zone, at: null, count: null, seed: null, enemy: null, stress: null }))),
  group('NEW: THE AMBUSH', ...['50', '200', '800'].map(count => link(`${count} BOTS`, { show: 'ambush', n: null, at: null, zone: null, count, seed: null, enemy: null, stress: null }))),
  group('NEW: THE FIRST TIME', link('SLOW MOTION + TAP!', { show: 'first', at: null, side: null, zone: null, count: null, seed: null, enemy: null, stress: null }), link('MIDDLE NOT FREE', { show: 'rampage', at: 'blocked', side: null, zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('NEW: THE FIRST RED GATE', ...['10', '60', '150'].map(count => link(`${count} BOTS`, { show: 'gate', at: null, count, zone: null, seed: null, enemy: null, stress: null }))),
  group('NEW: THE GOLD GUN', ...[['LEFT + RIGHT', null, null], ['LEFT', 'ready', 'left'], ['RIGHT', 'ready', 'right'], ['TAP!', 'pink', 'right'], ['PRESSED', 'press', null]].map(([n, at, side]) => link(n, { show: 'rampage', at, side, zone: null, count: null, seed: null, enemy: null, stress: null }))),
  group('NEW: THE RED TARGET', ...[['SPACE', '1'], ['MARS', '2'], ['ICE', '3']].map(([n, zone]) => link(n, { show: 'target', at: null, zone, count: null, seed: null, enemy: null, stress: null })), link('500 BOTS', { show: 'target', at: null, zone: null, count: '500', seed: null, enemy: null, stress: null })),
  group('THE BUTTON', link('RAMPAGE', { show: 'rampage', at: null, zone: null, count: null, seed: null, enemy: null, stress: null }), link('READY', { show: 'rampage', at: 'ready', zone: null, count: null, seed: null, enemy: null, stress: null }), link('NOT NOW', { show: 'rampage', at: 'dim', zone: null, count: null, seed: null, enemy: null, stress: null }), link('340 PINK', { show: 'rampage', at: 'pink', zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('NEW: SHOOT THEM', link('60, 200, 500 BOTS', { show: 'crowd', at: null, zone: null, count: null, seed: null, enemy: null, stress: null }), link('SPIKES', { show: 'spikes', at: null, zone: null, count: null, seed: null, enemy: null, stress: null }), link('LABELS', { show: 'labels', at: null, zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('THE FIRST START', link('LOADING PICTURE', { show: 'loading', zone: null, count: null, seed: null, enemy: null, stress: null }), link('END CARDS', { show: 'ends', zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('NEW: THE WARNING', link('RED OR BLUE', { show: 'danger', zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('NEW: HIS LASERS', link('CLAW LASER', { show: 'claw', zone: null, count: null, seed: null, enemy: null, stress: null }), link('CLAW, 400 BOTS', { show: 'claw', zone: null, count: '400', seed: null, enemy: null, stress: null }), link('MEGA LASER', { show: 'megalaser', zone: null, count: null, seed: null, enemy: null, stress: null }), link('MEGA, 400 BOTS', { show: 'megalaser', zone: null, count: '400', seed: null, enemy: null, stress: null }), link('GETTING AWAY', { show: 'lastchance', zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('NEW: LOST GRAPHICS', link('AFTER 3 SECONDS', { show: 'lost', count: null, seed: null, enemy: null, stress: null })),
  group('NEW: LIGHTNING', link('STORM WORLD', { show: 'strike', zone: '5', count: null, seed: null, enemy: null, stress: null })),
  group('YOUR ARMY', link('IT SAVES YOU', { show: 'saved', zone: null, count: null, seed: null, enemy: null, stress: null }), link('THE COLUMN', { show: 'column', zone: null, count: null, seed: null, enemy: null, stress: null }), link('THE PODS', { show: 'pods', zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('THE MOTHERSHIP', link('A STOP', { show: 'stop', seed: null, enemy: null, stress: null }), link('A RIDE', { show: 'ride', seed: null, enemy: null, stress: null })),
  group('THE LEADER', link('CRACK + REPAIR', { show: 'armor', count: null, seed: null, enemy: null, stress: null }), link('WITH 300 BOTS', { show: 'armor', count: '300', seed: null, enemy: null, stress: null })),
  group('THE HUNTERS', link('THE UFO', { show: 'ufo', count: null, seed: null, enemy: null, stress: null }), link('UFO, 200 BOTS', { show: 'ufo', count: '200', seed: null, enemy: null, stress: null }), link('THE BRUTE', { show: 'brute', count: null, seed: null, enemy: null, stress: null })),
  group('THE WALL', link('THE WALL', { show: 'wall', zone: null, count: null, seed: null, enemy: null, stress: null }), link('WALL, 400 BOTS', { show: 'wall', zone: null, count: '400', seed: null, enemy: null, stress: null }), link('ONLY WALLS', { enemy: 'wall', show: null, zone: null, count: null, seed: null, stress: null })),
  group('THE BOSS', link('THE BOSS', { show: 'boss', zone: null, count: null, seed: null, enemy: null, stress: null }), link('BOSS, 400 BOTS', { show: 'boss', zone: null, count: '400', seed: null, enemy: null, stress: null }), link('HIS CORE', { show: 'core', zone: null, count: null, seed: null, enemy: null, stress: null }), link('OVERTIME', { show: 'overtime', zone: null, count: null, seed: null, enemy: null, stress: null }), link('END CARDS', { show: 'ends', zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('THE AVALANCHE', link('AVALANCHE', { show: 'avalanche', zone: null, count: null, seed: null, enemy: null, stress: null }), link('THE DOOR', { show: 'door', zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('MEGA BOT', link('LASER', { show: 'mega', zone: null, count: null, seed: null, enemy: null, stress: null }), link('GROUND SLAM', { show: 'slam', zone: null, count: null, seed: null, enemy: null, stress: null }), link('MISSILE STORM', { show: 'missiles', zone: null, count: null, seed: null, enemy: null, stress: null })),
  group('NEW: THE RIVAL', link('BILL AHEAD', { rival: '1', show: null }), link('NOBODY', { rival: null }), link('END CARDS', { show: 'ends', rival: null })),
  group('THE HUNT', link('ROCK STORM', { show: 'storm', count: null, seed: null, enemy: null, stress: null }), link('STORM, 500 BOTS', { show: 'storm', count: '500', seed: null, enemy: null, stress: null })),
  group('COURSE', link('RANDOM', { seed: null, enemy: null }), link('THE TOUR', { seed: TOUR_SEED, enemy: null, zone: null, show: null }), link('GATES ONLY', { seed: 'bb-test-1', enemy: null, zone: null, show: null })),
  group('ONE THING', ...ENEMIES.map((e, i) => link(['GREEN', 'UFO', 'BRUTE', 'MAGENTA'][i], { enemy: e.id, seed: null })), link('ROCKS', { enemy: 'rock', seed: null }), link('GRAY ROCKS', { enemy: 'steel', seed: null }), link('LASER GATES', { enemy: 'laser', seed: null })),
  group('START WITH', link('1', { count: null, stress: null }), link('10', { count: '10', stress: null }), link('300', { count: '300', stress: null }), link('500', { count: '500', stress: null }), link('MAX', { count: '1999', stress: null })),
  group('GUN', ...GUNS.map((g, i) => link(g.name, { gun: i ? g.name.toLowerCase() : null }))),
  group('SPECIAL', link('NONE', { pod: null }), ...SPECIALS.filter(Boolean).map((s, i) => link(['ROCKETS', 'SHIELD', 'ARC LASER', 'MEGA BOT'][i], { pod: s.id }))),
  group('SPEED', link('NORMAL', { slow: null }), link('SLOW', { slow: '1' })),
  group('WHO PLAYS', link('YOU', { auto: null }), link('IT PLAYS', { auto: '1' }), link('PLAYS BADLY', { auto: 'worst' })),
  group('SPEED PROOF', link('OFF', { stress: null, fps: null }), link('COMBAT + FPS', { stress: 'combat', fps: '1' }), link('MEGA BOT + FPS', { stress: 'combat', fps: '1', pod: 'mega' }), link('SLAM + FPS', { stress: 'combat', fps: '1', pod: 'mega', weapon: 'slam' }), link('MISSILES + FPS', { stress: 'combat', fps: '1', pod: 'mega', weapon: 'missiles' }), link('300 BOTS + FPS', { stress: '300', fps: '1' }), link('FPS ONLY', { stress: null, fps: '1' })),
  h('p.bb-credits', 'Hero bot, UFO, brute, mothership, MEGA BOT and the boss: 3D models generated with Meshy (the boss repainted here). The seven skies and the lightning: made with Grok for this game. The sounds and the announcer: generated with ElevenLabs. Lab page: nothing here counts.'));
paintSound();
const tab = h('button.bb-tab', { type: 'button', 'aria-expanded': String(!panel.hidden), 'aria-controls': 'bb-panel', onclick: () => { panel.hidden = !panel.hidden; paintSound(); tab.setAttribute('aria-expanded', String(!panel.hidden)); } }, h('span', 'LAB'));

/** ?show=loading (P4E): THE LOADING PICTURE, slow, over and over: a slow line, a line that stops for a while, one that never comes back (TRY AGAIN) · ?at=0 … 100 = it stands there */
async function slowly() {
  const wait = ms => new Promise(r => setTimeout(r, ms)), at = whole('at', 0, 100), stop = word('at', ['slow', 'fail']); app.style.background = '#1b2750'; document.body.dataset.ready = '1';
  if (at != null || stop) { pic.off(); const pic1 = createLoading(app), k = at == null ? 0.38 : at / 100; for (const p of ['files', 'code', 'match', 'shaders']) pic1.set(p, k); if (at === 100) { await wait(900); pic1.ready(); } if (stop === 'fail') pic1.fail(() => location.reload()); return; }
  for (let n = 0, P = pic; ; n = (n + 1) % 3) {
    for (let i = 0; i <= 100; i++) { const k = i / 100; P.set('code', Math.min(1, k * 4)); P.set('match', k > 0.3 ? 1 : 0); P.set('files', Math.min(1, k * 1.4)); P.set('shaders', Math.max(0, k * 2 - 1)); await wait(70); if (n === 1 && i === 45) await wait(9000); if (n === 2 && i === 45) await P.fail(() => location.reload()); }
    P.ready(); await wait(1800); P = createLoading(app);
  }
}
(async () => {
  document.body.dataset.zone = String(opt.zone || 1);
  if (opt.show === 'loading') { app.append(tab, panel); return slowly(); }
  const stage = createStage(app, { ...opt, sfx, load: pic, wait: () => createLoading(app) });
  app.append(tab, panel);
  window.__bb = stage; stage.sfx = sfx;
  await stage.ready;
  document.body.dataset.ready = '1';
})();
