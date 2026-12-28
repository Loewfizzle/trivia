// Entry point: boot Firebase, restore session, route state -> screen.
import { setErrorContext, markScreen, countQuiet, reportError } from './errlog.js';   // first: errors from phones (it also sees errors while the app boots)
import { installTapWatch } from './ui/tapwatch.js';   // (CITY FIXES: THE TAP WATCH — a lost first tap → /admin, + THE RESCUE)
import { h, $ } from './ui/dom.js';
import { watchLayers, layersOpen, closeAll } from './ui/layers.js';
import { toast } from './ui/toast.js';
import { APP_NAME, GAMES, DAILIES, gameRow } from './config.js';
import { state, setState, subscribe } from './store.js';
import { initFirebase, isConfigured, serverNow, lineInfo } from './firebase.js';
import { inviteCode, watchDuplicateTabs, slot, loadSession } from './identity.js';
import { resumeSession, armPresence, roomExists, soloRejoin, leaveRoom, exitRoom, runHoldDone } from './room.js';
import { startHostLoop, movedByMe, tapMod, soloStarting } from './host.js';
import { isSoloMeta } from './core/room-logic.js';
import { keepAwake } from './wakelock.js';
import { GAME_MODULES, GAME_IDS, loadGame, metaOf } from './games/registry.js';
import { lookLockOf } from './games/cartridge.js';
import { createTitle, harborReady, harborPending, harborRemote, cityShown, cityBaking } from './screens/title.js';
import { onScreenWait } from './ui/onscreen.js';
import { createSetup } from './screens/setup.js';
import { installAudio, onUnlock, onResume } from './audio/engine.js';
import { playMusic, musicDebug, musicSeek, registerTracks, setListProvider, switchNow, nowPlaying, cueMusic } from './audio/music.js';
import { partyMusicTick, partyCue, partyMusicDebug, partyClaims, stationCue } from './audio/party-music.js';
import { cityClock } from './core/city.js';
import { loadMoodMusic, moodNow, fixedMood, songsFor, nextForDevice, MOODS } from './audio/mood.js';
import { lobbyMusicTick, lobbyMusicDebug } from './audio/lobby-music.js';
import { beatSource } from './audio/beat.js';
import { sfx } from './audio/sfx.js';
import { installSettingsPanel } from './ui/settings-panel.js';
import { showBackdrop } from './screens/backdrop.js';
import { settings, onSettings, PAGE_SILENT, setPageQuiet } from './audio/settings.js';
import { lazyView } from './games/lazy-view.js';
import { startShow } from './core/room-show.js';
import { debugTool, onDebugTools } from './ui/debug-tools.js';
import { lazyImport, holdSkewReload, skewDebug } from './ui/lazy-import.js';
// (FR7 FIXES C2 — THE SUPPORTED FLOOR: a browser below it keeps the boot screen's plain "too old" line — index.html's watchdog; the app stops
//  HERE, before anything renders or listens: a below-floor engine that still parsed the code would otherwise half-run under that line)
if (window.__boot && window.__boot.old) throw new Error('NEON SPEAKEASY: this browser is below the supported floor — the boot screen says so');
// (LOAD FIX 3 — THE BOOT WATCHDOG, index.html: the app's whole static graph is in + running)
if (window.__boot) window.__boot.stage('app');
// (SHELL 2.0 B1: declared before anything can render — routeKey / paintLook run from the first render on; B2: + paintLook's + paintCrew's)
const wanting = new Set();
let lookMod = null, lookSun = null, lookSunAt = -1e9, lookOnNow = false, lookHooked = false, lookLock = null, lookFrom = null;
let radioGate = null, crewSeen;

// THE BOARD and the profile load only when opened (they're behind the title's buttons)
const createBoardScreen = lazyView(() => lazyImport(import('./board/screen.js'), './board/screen.js', import.meta.url));
const createProfileScreen = lazyView(() => lazyImport(import('./screens/profile.js'), './screens/profile.js', import.meta.url));
// profiles + the results queue: loaded once Firebase is up (never on the first paint)
let profileMods = null;
let diagLoaded = false;            // (the AUDIO panel's module: loaded once it was ever on — FP's live switch)
const withProfile = () => (profileMods ||= Promise.all([lazyImport(import('./profile/me.js'), './profile/me.js', import.meta.url), lazyImport(import('./profile/queue.js'), './profile/queue.js', import.meta.url)]).then(([me, queue]) => ({ me, queue })));

document.title = APP_NAME;
const stage = $('#stage');
const netBadge = $('#net');
let current = null; // { key, screen, el }

// Players with a saved room wait on the boot screen while we reconnect them; everyone else
// gets the title screen straight away (it doesn't need Firebase until they tap HOST/JOIN).
// (ROOMS & MATCHES — BUG HUNT, Dec 22: an INVITE LINK to ANOTHER room wins over the room this phone still remembers — the resume threw the invite away)
const newInvite = !!(loadSession() && loadSession().code && inviteCode() && inviteCode() !== loadSession().code);
const resuming = !newInvite && !!(loadSession() && loadSession().code);
const UPLINK_WAIT_MS = 8000;   // (LOAD FIX 4 — THE REJOIN LIMIT: the boot's wait for Firebase + the room, ON SCREEN — boot() below)
if (resuming) { const s = document.querySelector('#boot .boot-status'); if (s) s.textContent = 'REJOINING YOUR ROOM'; }

function routeKey(st) {
  if (!st.ready && (resuming || st.code)) return 'boot';
  if (!st.code && harborPending()) return 'boot';   // ?city=2: the Harbor's module is still loading (title.js#harborReady)
  if (!st.code) return st.view === 'setup' ? `setup:${st.setupMode}` : st.view === 'board' ? 'board' : st.view === 'profile' ? 'profile' : 'title';
  // (LOBBY FIXES — THE DESKTOP HOST's FLASH: between HOST and the room's meta arriving (one round trip) this said 'boot' — the title unmounted,
  //  the boot screen faded in, then the title + its whole city came back. In City 2.0 the room IS the city: the title stays while the meta loads)
  if (!st.meta) return !harborPending() && current && current.key === 'title' ? 'title' : 'boot';
  // (LOBBY 2.0 B — THE GAME START: in City 2.0 the city stays up for the walk inside (core/room-show.js, ≤ 2.6 s from the host's tap, the
  //  same on every phone — a refresh / a late joiner past it goes straight to the game); a timer re-routes the moment it ends)
  // (SHELL 2.0 B1 — THE LAZY LOGIC: a match on, its cartridge not here yet (a refresh / a late joiner — the walk inside loads it on every
  //  phone): the walk inside goes on, else the screen as it is (or the boot screen) — render() runs again the moment it lands)
  if (st.meta.status === 'playing' && st.game && st.quit !== st.game.matchId && !GAME_MODULES[st.game.id] && GAME_IDS.includes(st.game.id)) {
    wantGame(st.game.id);
    if (!harborPending() && startShow(st.meta, st.game, serverNow()).on) { goTimer(st); return 'title'; }
    return current && current.key === 'title' ? 'title' : 'boot';
  }
  if (st.meta.status === 'playing' && st.game && GAME_MODULES[st.game.id] && st.quit !== st.game.matchId) {
    if (!harborPending() && startShow(st.meta, st.game, serverNow()).on) { goTimer(st); return 'title'; }
    return `game:${st.game.id}:${st.game.matchId}`;
  }
  // LOBBY 2.0 A — THE ROOM IN THE CITY: a room's waiting part IS the live city — the title screen stays (its city never reloads) and
  // turns into the room (screens/room-city.js); the profile from YOU opens over it. (CITY 1.0 OUT: the old lobby screen is gone.)
  // (FIXES R2 — THE BOARD IN A ROOM: the room dock's BOARD tab opens THE BOARD's own screen while the room waits; a match starting is routed above)
  if (st.view === 'board') return 'board';
  return harborPending() ? 'boot' : 'title';   // (a refresh in a room waits for City 2.0's module, like the title does)
}

// THE GAME LOOK on the body (SHELL 2.0 B2 — games/kit/look.js): EVERY match on screen (solo or not — it only changes this screen) wears this
// device's choice from ☰ → Settings, resolved LIVE: a change mid-game re-themes at once ('ns-look'); AUTO follows the real sun (re-read each
// minute). Games READ body[data-look]; nothing outside a match.
// (OC1 — THE LOOKS: a game with ONE look — cartridge.js#lookLockOf, its meta's LOOKS — ALWAYS plays in it, whatever the setting says)
function paintLook(st) {
  const g = st.game;
  lookOnNow = !!(g && st.meta && st.meta.status === 'playing' && st.quit !== g.matchId);
  // (DM2 — THE DAILY SCREEN + a daily run wear THE GAME LOOK too (night = neon, day = the dailies' clear morning sky), live from Settings)
  // (BREACH P4b — a daily row with ONE look (`look: 'night'` — BREACH's terminal) wears it while its RUN is on screen, whatever the setting says)
  // (THE EARLY DAY — the owner, Dec 27: a row's `dayFrom` (THE PASSWORD: 4) = by AUTO its RUN is DAY from that hour on this phone's clock; TODAY + every other game: the real sun)
  lookFrom = null;
  if (!lookOnNow && dailyOn(st)) { lookOnNow = true; const dr = st.daily.v === 'run' ? DAILIES.find(d => d.id === st.daily.id) : null; lookLock = (dr && dr.look) || null; lookFrom = dr && dr.dayFrom ? dr.dayFrom : null; if (lookLock) { if (document.body.dataset.look !== lookLock) document.body.dataset.look = lookLock; return; } applyLook(); return; }
  if (!lookOnNow) { lookLock = null; if (document.body.dataset.look) delete document.body.dataset.look; return; }
  lookLock = lookLockOf(metaOf(g.id));
  if (lookLock) { if (document.body.dataset.look !== lookLock) document.body.dataset.look = lookLock; return; }
  applyLook();
}
async function applyLook() {
  if (!lookMod) { try { lookMod = await lazyImport(import('./games/kit/look.js'), './games/kit/look.js', import.meta.url); } catch { return; } }
  if (!lookHooked) { lookHooked = true; window.addEventListener(lookMod.LOOK_EVENT, () => { if (lookOnNow) applyLook(); }); setInterval(() => { if (lookOnNow) applyLook(); }, 60000); }
  if (lookLock) return;
  const choice = lookMod.currentLook();
  const early = () => choice === 'auto' && lookFrom !== null && lookMod.earlyDay(serverNow(), lookFrom);   // (decided at once, before any wait for the sun: the run opens in its day)
  if (choice === 'auto' && performance.now() - lookSunAt > 55000) {
    lookSunAt = performance.now();
    const sun = lookMod.sunUpNow(serverNow()).then(up => { lookSun = up; });
    if (early()) sun.then(() => { if (lookOnNow) applyLook(); }); else await sun;                          // (…the sun is still read behind it: leaving the run, TODAY has its own look at once)
  }
  if (!lookOnNow || lookLock) return;
  const v = early() ? 'day' : lookMod.resolveLook(choice, lookSun !== false);
  if (document.body.dataset.look !== v) {
    document.body.dataset.look = v;
    render(state);   // (PW2 — a game whose music follows the look (THE PASSWORD's musicFor) gets its station re-read + crossfaded)
  }
}
// SHELL 2.0 B2 — THE CREW SWITCH LIVE: the owner flips this player's CREW on their card → the server stamps rooms/{CODE}/radioCrew/role/{uid}
// → this phone loads (ON) or drops (OFF) its radio at once — no reload, no rejoin. The stamp already there when the room opens is history.
function paintCrew(st) {
  const r = st && st.code && st.radioCrew && st.radioCrew.role ? st.radioCrew.role[st.uid] : null, k = r ? `${r.on ? 1 : 0}:${r.at}` : '';
  if (crewSeen === undefined || !radioGate) { crewSeen = k; return; }
  if (k === crewSeen) return;
  crewSeen = k;
  if (!r) return;
  if (r.on) radioGate.fresh(); else radioGate.drop();
}
// CITY I — THE FROZEN-GAME HANG (e2e-profiles' CIPHER podium, red since JAYWALK H2): a room playing a game that can NEVER load here (a FROZEN
// id — registry.js#loadGame answers null at once — or a game this build doesn't have) re-rendered → wantGame → null → re-rendered … a
// microtask loop that never yielded: the page froze. Now that id is remembered and the phone leaves for the city ONCE (NEVER A DEAD SCREEN —
// counted 'dead'); a load that THROWS (the network) is retried by the next state change, as before.
const unloadable = new Set();
function wantGame(id) {
  if (wanting.has(id) || unloadable.has(id)) return;
  wanting.add(id);
  loadGame(id).then(m => {
    wanting.delete(id);
    if (!m) { unloadable.add(id); console.warn('[app] this game can’t load here', id); dead(); return; }
    render(state);
  }, e => { wanting.delete(id); console.warn('[app] the game didn’t load', e); });
}
let goT = 0, goM = '';
function goTimer(st) {
  const s = startShow(st.meta, st.game, serverNow());
  if (goM === st.game.matchId && goT) return;
  goM = st.game.matchId; clearTimeout(goT);
  goT = setTimeout(() => { goT = 0; render(state); }, Math.max(0, (s.on ? s.len - s.age : 0)) + 20);
}

function makeScreen(key) {
  if (key === 'title') return createTitle();
  if (key.startsWith('setup')) return createSetup();
  if (key === 'board') return createBoardScreen();
  if (key === 'profile') return createProfileScreen();
  if (key.startsWith('game:')) return GAME_MODULES[key.split(':')[1]].createView();
  return { mount(el) { el.classList.add('boot-screen'); }, update() {} }; // the inline #boot overlay covers this
}

// MOOD MUSIC (docs/audio.md): every menu screen follows the time of day — this phone's clock outside a room, the host's in a
// lobby (the room hears one synced song: audio/lobby-music.js). 'mood' is a provider list: the next song is chosen from the
// mood at that moment, so a mood change waits for the song to end. CLASSIC (settings) keeps the old menu playlist.
const moodOn = () => settings.menuMusic !== 'classic';
loadMoodMusic().then(d => {
  if (!d) return;
  registerTracks(Object.fromEntries(Object.keys(d.songs).map(id => [`m:${id}`, id])));
  setListProvider('mood', prev => {
    // (NIGHT-C — THE PARTY SONG IN SYNC: on the party's timeline this phone's own player starts the song EVERY phone hears, at its place)
    // (SKY-B — RADIO STATIONS: every City 2.0 mood is a station on the server clock — its song started at its place; partyCue on the server clock)
    const m = moodNow(), c = moodOn() && (!state.code || soloWalk(state)) ? partyCue(prev && prev.replace(/^m:/, '')) : null;
    // (SKY-A: …unless the synced player claims it — loading, it plays in a moment: nothing started here, no wasted download, no AbortError)
    if (c && partyClaims()) return null;
    if (c) { cueMusic(`m:${c.id}`, c.at); return `m:${c.id}`; }
    const id = nextForDevice(m, prev && prev.replace(/^m:/, '')); return id ? `m:${id}` : null;
  });
  // SHELL 2.0 B1 — MUSIC BY MOOD (THE CONTRACT — docs/cartridge.md): a cartridge's `MUSIC: 'mood:<mood>'` plays THAT mood's STATION on
  // the server clock (every phone in the room the same song, at its place); the unlock-on-tap + the one mute are the console's as ever
  for (const md of MOODS) setListProvider(`mood:${md}`, prev => {
    const c = stationCue(md, prev && prev.replace(/^m:/, ''));
    if (c) { cueMusic(`m:${c.id}`, c.at); return `m:${c.id}`; }
    const id = nextForDevice(md, prev && prev.replace(/^m:/, '')); return id ? `m:${id}` : null;
  });
  moodWatch();            // (the baseline reading now, not 2 s later: a mood picked in the first seconds still counts as a change)
  render(state);
});
// A FORCED change of mood — the listener picked one (MUSIC MOOD, the preview panel) or City 2.0's party starts — doesn't wait for the song to
// end: it crossfades to the new mood's next song over 4 s (music.js#switchNow). A natural change (evening → late night) never does: the
// song finishes and the next comes from the new mood. A song that is also in the new mood's deck (shared songs) just plays on.
let moodSeen = null, choiceSeen = null;
function moodWatch() {
  if (!moodOn()) { moodSeen = null; return; }
  const m = moodNow(), c = fixedMood();
  if (moodSeen !== null && m !== moodSeen && !lobbySynced && !partySynced && (c !== choiceSeen || m === 'party')) {
    const np = nowPlaying();
    // (APP FIXES — Grok 3.7: never while a STATION's timeline runs — the station's own change (party-music.js) places the song)
    if (!(np && songsFor(m).includes(np.id)) && !partyCue()) switchNow(4);
  }
  moodSeen = m; choiceSeen = c;
}
setInterval(moodWatch, 2000);
let lobbySynced = false, partySynced = false;
const inLobby = st => !!(st.code && st.meta && (st.meta.status !== 'playing' || !st.game || st.quit === st.game.matchId));
// (LOAD FIX 3 — THE MUSIC ON THE TAP: the city on screen ≥ 1.5 s → the station's song may be decoded ahead of a tap — party-music.js#warmAhead)
let cityUpAt = 0;
cityShown().then(() => { cityUpAt = performance.now(); });
/** THE SOLO WALK (THE HOTFIX PASS): PLAY NOW's own room before its match (+ after it, on the way out). Nobody else is ever in it, so there is no lobby song to
 *  share (a whole song nobody heard, 2 to 3 MB, near its end two): the city's own music simply plays on. A room with friends: never. (BOT BLITZ's own picture at the tap: tapMod.) */
const soloWalk = st => !!st.code && !tapMod() && !roomGameOn(st) && (st.meta ? isSoloMeta(st.meta) : soloStarting());
function musicTick() {
  // (TWO SONGS AT ONCE — docs/audio.md: a daily RUN rests both synced players; the host's duty to the room's queue goes on — the third argument)
  const run = inDailyRun(state);
  const was = lobbySynced, wasP = partySynced, solo = soloWalk(state); const lob = inLobby(state) && state.ready && !solo; lobbySynced = lobbyMusicTick(state, moodOn() && lob && !run && !tapMod(), lob);
  // NIGHT-C — THE PARTY SONG IN SYNC (audio/party-music.js): City 2.0's menus outside a room, the PARTY mood — the party's timeline on the
  // server clock (a legendary's tape stop holds it on this phone's own player: the city clock's musicHold)
  const cc = cityClock();
  // (HE4 — THE WARM-UP, part 2: never with the music OFF or muted — nothing is warmed for a phone that won't play it; switching the music
  //  back on warms at the next tick)
  const warm = !!cityUpAt && performance.now() - cityUpAt > 1500 && document.visibilityState === 'visible' && !state.code && !run && !settings.musicOff && !settings.muted;
  partySynced = partyMusicTick(!!cc && moodOn() && (!state.code || solo) && !run, !!(cc && cc.musicHold && cc.musicHold()), warm);   // (SKY-B: every mood a station)
  if (was !== lobbySynced || wasP !== partySynced) render(state);
}
setInterval(musicTick, 250);
// (LOAD FIX 3: the first tap starts the music IN the tap — not at the next 250-ms tick — and again the moment the graph runs: the synced
//  player starts a voice only on a running clock, so the song stays on the server clock)
onUnlock(() => { try { musicTick(); } catch (e) { console.warn('music', e); } });
onResume(() => { try { musicTick(); } catch (e) { console.warn('music', e); } });

// DM2 — THE DAILY SCREENS (screens/daily.js — overlays over the city, driven by state.daily): loaded on the first ask
const roomGameOn = st => !!(st.code && st.meta && st.meta.status === 'playing' && st.game && st.quit !== st.game.matchId);
// (LOAD FIX 4 — THE SKEW WRAPPER's reload never lands in a match being PLAYED here: it waits for the room or the podium — ui/lazy-import.js; the
//  rejoin brings the phone back. A match whose own cartridge couldn't load is no match on this phone — it would stay blank to the end — so that
//  one reloads at once: the rejoin walks it back INTO the match.)
// (CITY A — item 10: the catch-up reload runs only at a RETURN, and never with a match on, a pop-up / sheet open or a finger down — logged to /admin)
holdSkewReload(() => roomGameOn(state) && state.game.phase !== 'final' && !!GAME_MODULES[state.game.id], {
  gate: () => { try { return layersOpen() > 0 || !!(window.__tapwatch && window.__tapwatch.pressing()); } catch { return true; } },
  where: () => whereNow(),
});
// CITY E — THE TAPPABLE SHARE CARD: a shared link's page sends a person to /?daily=1 → the DAILY screen opens once the city is up (the flag
// dropped from the address at once; nothing opens in a room; ≤ 30 s of checks on that one landing — no network). THE BOARD TIDY (Dec 2): /?daily=scores
// → its SCORES tab (where /board sends an old link to its DAILIES tab)
if (/[?&]daily=(1|scores)(?:&|$)/.test(location.search)) {
  const dTab = /[?&]daily=scores(?:&|$)/.test(location.search) ? 'scores' : 'today';
  try { const u = new URL(location.href); u.searchParams.delete('daily'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch { /* fine */ }
  const t0 = Date.now(), tick = setInterval(() => {
    const d = window.__district, up = state.view === 'title' && d && typeof d.phase === 'function' && d.phase().done;
    if (up && !state.daily && !state.code) setState({ daily: { v: 'screen', tab: dTab } });
    if (up || Date.now() - t0 > 30000) clearInterval(tick);
  }, 400);
}
const dailyOn = st => !!(st.daily && !roomGameOn(st));
// TWO SONGS AT ONCE (Nov 26 — docs/audio.md): a daily RUN rests the synced radio + the room's song (the PICKER keeps them)
const inDailyRun = st => !!(dailyOn(st) && st.daily.v === 'run');
let dailyMod = null;
function paintDaily(st) {
  if (dailyMod) { dailyMod.syncDaily(st); return; }
  if (!st.daily) return;
  lazyImport(import('./screens/daily.js'), './screens/daily.js', import.meta.url).then(m => { dailyMod = m; m.syncDaily(state); }).catch(e => console.warn('[app] the dailies didn’t load', e));
}

// Which music track a state should hear. [track, fallbackIfMissing]
function musicFor(st) {
  // (DM2 — a daily RUN: THE MUSIC FOLLOWS THE LOOK, as on its own (daily/end.js#lookMusic) — the day deck by day, the evening deck by night)
  // (THE DROP B: a row with `ownMusic` — THE DROP — plays its game's own songs in its view: the console's music stays silent)
  if (dailyOn(st) && st.daily.v === 'run') return (DAILIES.find(d => d.id === st.daily.id) || gameRow(st.daily.id) || {}).ownMusic ? [null] : [document.body.dataset.look === 'day' ? 'mood:day' : 'mood:evening', 'menu'];
  if (moodOn() && !roomGameOn(st)) {   // (BEFORE-LAUNCH — REVIEW B3 F3: the ONE rule)
    if (lobbySynced && inLobby(st)) return [null];          // the room's synced song is playing (lobby-music.js)
    if (partySynced && (!st.code || soloWalk(st))) return [null];             // (NIGHT-C) the party's synced song is playing (party-music.js)
    return ['mood', 'menu'];
  }
  if (!st.code && st.view === 'board') return ['menu3', 'menu'];     // THE BOARD's hall: menu3.mp3
  if (!st.code && st.view === 'profile') return ['menu1', 'menu'];   // the membership card: menu.mp3
  if (!st.code || !st.meta || st.meta.status !== 'playing' || !st.game || st.quit === st.game.matchId) return ['menu'];
  const mod = metaOf(st.game.id);   // (SHELL 2.0 B1: the meta carries MUSIC; the loaded cartridge its musicFor)
  // (SIDEWAYS P5B — a cartridge that plays its OWN music (ownMusic): the console plays nothing, its podium included — THE DROP's ownMusic, for a game)
  if (mod && typeof mod.ownMusic === 'function' && mod.ownMusic(st.game)) return [null];
  // MUSIC: null = no music during the match (PULSE: the song is the music; menu music fades out)
  // musicFor(game): a track that changes during the match (NEON PAR: one per zone) -> [track, fallback]
  // (FRIENDS B — B2: the podium's music starts with the podium FRAME on screen (ui/final.js sets state.podium) — never during a last round's
  //  answer screen inside 'final' (OVERCLOCK's beats); until then the game's own track keeps playing)
  const podium = st.game.phase === 'final' && st.podium === st.game.matchId;
  if (mod && mod.musicFor && !podium) return mod.musicFor(st.game);
  const track = mod && mod.musicFor ? mod.musicFor(st.game)[0] : mod && 'MUSIC' in mod ? mod.MUSIC : 'menu';
  // FINAL_MUSIC: a game's own podium music (HIGH STAKES: victory.mp3, never the other fanfares)
  // (SHELL 2.0 B1: a mood station — 'mood:evening' — falls back to the menu song until the mood decks have loaded)
  return podium ? [(mod && mod.FINAL_MUSIC) || 'victory', track] : [track, typeof track === 'string' && track.startsWith('mood:') ? 'menu' : undefined].filter(x => x !== undefined);
}

// THE CONSOLE FIX — THE RUN HOLD (Nov 20 — docs/match-kit.md "A LIVE PROVEN RUN IS NEVER TAKEN AWAY BY THE HOST"): a MODIFIED host moved
// the room on mid-match (a new match id, a REMATCH, a new game, the room back to its lobby) — every honest phone left its LIVE run, he played
// on and won. Now a game screen that says it holds a live PROVEN run of its own (`screen.holdsRun()` — the cartridge's: its GO landed, its
// run not over, or its end not yet acknowledged) STAYS: it is given the state it was playing in (frozen at the last render of its own route;
// the room's people + presence + signal kept fresh), plays the run to its own end, writes it, THEN the router follows the room — the
// screen asks for that itself (`__nsRunHold.check()`). Never against this phone's OWN way out: a LEAVE (no room), a QUIT (st.quit changed),
// a move this phone made (host.js#movedByMe). A kick / a lost seat waits the same way (room.js#runHoldDone).
let heldSt = null, heldQuit = null, lastGame = null, lastLive = null, lastLiveKey = null, lastMeta = null, lastNight = null;
const RUN_HOLD = { on: false, wait: false, check: () => { if (RUN_HOLD.wait && !RUN_HOLD.held()) runHoldDone(); render(state); }, held: () => !!(current && current.key.startsWith('game:') && screenHolds()) };
globalThis.__nsRunHold = RUN_HOLD;   // (the hub a cartridge + room.js read — THE STALE-MODULE RULE)
function screenHolds() { try { return !!(current.screen.holdsRun && current.screen.holdsRun()); } catch { return false; } }
function holdFor(st, key) {
  if (!current || current.key === key || !current.key.startsWith('game:')) return false;
  if (!st.code || movedByMe()) return false;
  if (heldSt ? st.quit !== heldQuit : st.quit && current.key.endsWith(`:${st.quit}`)) return false;
  return screenHolds();
}
function render(st0) {
  let st = st0, key = routeKey(st0);
  // (THE SCHOOL-BOOK FIX — THE HAND-OFF, core/handoff.js: is the city the screen in front? the moment it stops being (a daily run, a game) the hand-off
  //  starts here too — the opener's own mark (host.js, daily.js#openRun) may come later, after the screen's own module loaded)
  { const front = (key === 'title' || key === 'boot') && !(dailyOn(st0) && st0.daily.v === 'run'), H = globalThis.__nsHandoff;   // ('boot' = the city's own load: never a hand-off)
    if (!front && globalThis.__nsFront === true && !(H && performance.now() - H.at < 12000)) globalThis.__nsHandoff = { at: performance.now(), why: dailyOn(st0) ? `daily ${st0.daily.id || ''}` : `the ${key} screen` };
    globalThis.__nsFront = front; }
  if (holdFor(st0, key)) {
    if (!heldSt) { heldSt = { ...st0, game: lastGame, live: lastLive, liveKey: lastLiveKey, meta: lastMeta, night: lastNight }; heldQuit = st0.quit; }
    heldSt.players = st0.players; heldSt.presence = st0.presence; heldSt.kicked = st0.kicked; heldSt.connected = st0.connected; heldSt.net = st0.net;
    st = heldSt; key = current.key; RUN_HOLD.on = true;
  } else {
    if (heldSt) {
      // (the run played out in a room that moved on: THIS phone reports its own match — the server counts it once no run is live; the
      //  host's phone never saw that match's podium, so it may never report it)
      const g = heldSt.game, code = heldSt.code;
      if (code && g && g.matchId && g.participants && g.participants[st0.uid]) withProfile().then(m => m.queue.queueReport(code, g)).catch(() => {});
      heldSt = null; heldQuit = null; RUN_HOLD.on = false; runHoldDone();
    }
    if (key.startsWith('game:')) { lastGame = st0.game; lastLive = st0.live; lastLiveKey = st0.liveKey; lastMeta = st0.meta; lastNight = st0.night; }
  }
  if (!(st.ready && st.code && !st.meta)) { clearTimeout(deadT); deadT = 0; } else if (!deadT) deadT = setTimeout(() => { deadT = 0; if (state.ready && state.code && !state.meta) dead(); }, UPLINK_WAIT_MS);
  // (TWO SONGS AT ONCE: a synced player still sounding stops NOW, not at the next tick)
  if (inDailyRun(st)) { if (partySynced) partySynced = partyMusicTick(false, false, false); if (lobbySynced) lobbySynced = lobbyMusicTick(st, false, false); }
  if (st.ready || !st.code) { const T = st.code && tapMod(), [track, fallback] = T && T.musicFor ? T.musicFor(st.game || {}) : musicFor(st); playMusic(track, fallback); }
  // theme follows the active game
  const theme = roomGameOn(st) ? (GAMES.find(g => g.id === st.game.id) || {}).theme : '';
  document.body.dataset.theme = theme || (dailyOn(st) && st.daily.v === 'run' ? st.daily.id : '') || '';   // (DM2: a daily run wears its game's theme)
  paintLook(st);
  paintDaily(st);
  paintCrew(st);
  keepAwake(!!(st.code && st.meta && st.meta.status === 'playing') || !!(dailyOn(st) && st.daily.v === 'run'));   // (PHONE BEHAVIOUR: a daily's run too — it narrows it itself: START … the finish, screens/daily.js)
  renderConnection(st0);
  // the menus (setup, the profile) sit on glass over a still of the city, like the title
  const glass = key.startsWith('setup') || key === 'profile';
  if (document.body.classList.contains('nd-glass') !== glass) { document.body.classList.toggle('nd-glass', glass); showBackdrop(glass); }

  if (current && current.key === key) { try { current.screen.update && current.screen.update(st); } catch (e) { console.warn('update', key, e); reportError(e, 'screen update'); } return; }   // (THE FIX PASS — P8)
  const old = current;
  const el = h('section.screen');
  // (a phone too slow for the start's walk never saw room-city.js#startFx close the sheets: the PLAY list lay over the running game)
  if (old && key.startsWith('game:') && !/^(boot$|game:)/.test(old.key)) closeAll();
  let screen = makeScreen(key);
  current = { key, screen, el };
  stage.append(el);
  try { screen.mount(el, st); } catch (e) { if (key === 'title') throw e; console.warn('mount', key, e); screen = current.screen = makeScreen('boot'); screen.mount(el, st); dead(); }
  if (old) {
    old.screen.unmount && old.screen.unmount();
    old.el.classList.add('screen-out');
    old.el.setAttribute('aria-hidden', 'true');
    // (FRIENDS B — THE SCREEN CHANGE is a calm 150 ms cross-fade (base.css .screen): the blue / pink GLITCH on every route change is gone;
    //  reduced motion = an instant cut. LOBBY 2.0 B's room ↔ game keeps its own push through the door + the walk back out)
    setTimeout(() => old.el.remove(), 220);
  }
  requestAnimationFrame(() => el.classList.add('screen-in'));
}

// CITY H2 — NEVER A DEAD SCREEN (the 3:52 pm entry): a route with nothing to render — a screen whose mount threw, a room's wait for its meta past
// THE REJOIN LIMIT on any route (a closed room, a solo room after its QUIT) — goes to the city at once + is COUNTED (quiet kind 'dead' → /admin's errors)
let deadT = 0;
function dead() {
  countQuiet('dead');
  const p = globalThis.__nsPlayNow;
  if (state.code) Promise.resolve(p && p.isSolo() ? p.leave() : leaveRoom()).catch(() => {}).then(() => { if (state.code) exitRoom(null); });
  else setState({ view: 'title' });
}
subscribe(render);
// error reports say which screen was up — never the room code or match id
const whereNow = () => {
  const k = routeKey(state);
  if (k.startsWith('game:')) return `game:${k.split(':')[1]}${state.game && state.game.phase ? `/${state.game.phase}` : ''}`;
  return k;
};
setErrorContext(whereNow);
// (CITY FIXES — THE TAP WATCH: the screen + the top sheet's title — never a code or a name)
const screenNow = () => { const sh = document.querySelector('.sh.is-in:last-of-type .sh-t b'); const ov = document.querySelector('.vl-full') ? ' + a full card' : document.querySelector('.vl-dress') ? ' + CUSTOMIZE' : document.querySelector('.rd-modal') ? ' + the radio' : ''; return `${whereNow()}${sh ? ` › ${sh.textContent.slice(0, 30)}` : ''}${ov}${state.daily ? ` · daily ${state.daily.v || ''}` : ''}`; };
installTapWatch({ where: screenNow });
// (CITY D — 1, THE KILLED-PAGE MARKER — js/errlog.js#markScreen: the screen this page is on, kept while it's on screen; the dailies' tab +
//  TODAY / ALL TIME say where on SCORES. Checked every 2 s while visible — a session-storage write only when it changes)
const markNow = () => { try { const t = document.querySelector('.dy-tab.is-on'), sc = document.querySelector('.dy-scope-b.is-on'); const sk = skewDebug(); markScreen(`${screenNow()}${t ? ` › ${t.textContent}` : ''}${sc ? ` › ${sc.textContent}` : ''}`, sk.page || sk.worker || 'local'); } catch { /* polish */ } };
setInterval(() => { if (document.visibilityState !== 'hidden') markNow(); }, 2000);
setTimeout(markNow, 0);
// A finished match goes to the global boards: every phone in it queues one report when the podium appears
// (the server counts it once and answers each phone with its own outcome). Back in the lobby, the key reminder.
let reportedKey = '';
subscribe(st => {
  const g = st.game;
  // (THE CONSOLE FIX: … or a phone whose OWN proof node has its GO — the host may have left it off the list; the server's tree says who played)
  const ownNode = st.live && st.live.runs && st.live.runs[st.uid];
  if (!st.code || !g || g.phase !== 'final' || (metaOf(g.id) || {}).UNCOUNTED || !((g.participants && g.participants[st.uid]) || (ownNode && ownNode.go > 0))) return;
  const k = `${st.code}_${g.matchId}`;
  if (k === reportedKey) return;
  reportedKey = k;
  withProfile().then(m => m.queue.queueReport(st.code, g)).catch(() => {});
});
let lastStatus = '';
subscribe(st => {
  const s = st.code && st.meta ? st.meta.status : '';
  if (s === lastStatus) return;
  const back = lastStatus === 'playing' && s === 'lobby';
  lastStatus = s;
  // (LOBBY 2.0 A — THE SAVE-YOUR-KEY POP-UP: back from a counted match — a new player's first — profile/keypop.js; it waits while anything is up)
  if (back) lazyImport(import('./profile/keypop.js'), './profile/keypop.js', import.meta.url).then(k => setTimeout(() => k.maybeKeyPop({ why: 'match' }), 1400)).catch(() => {});
});
// THE CARTRIDGE PLUG (LOBBY 2.0 B — docs/cartridge.md): a game's own quick replies on the chat's chips row while it's on screen
let chipsFor = '';
subscribe(st => {
  const k = routeKey(st), id = k.startsWith('game:') ? k.split(':')[1] : '';
  if (id === chipsFor) return;
  chipsFor = id;
  lazyImport(import('./games/cartridge.js'), './games/cartridge.js', import.meta.url).then(C => lazyImport(import('./chat/ui.js'), './chat/ui.js', import.meta.url).then(m => m.setGameChips(C.chipsOf(metaOf(id))))).catch(() => {});
});
// Room chat loads the first time we're in a room (never on the first paint): the in-game chat button.
let chatInstalled = false;
subscribe(st => {
  if (chatInstalled || !st.code) return;
  chatInstalled = true;
  lazyImport(import('./chat/ui.js'), './chat/ui.js', import.meta.url).then(m => m.installChatFab()).catch(e => { chatInstalled = false; console.warn('chat', e); });
});

// ---- connection banner: "reconnecting…" while our own socket is down, "back online" when it returns ----
// CONN: a PARKED database (no room, nothing wanted it — firebase.js#want) is not "offline": no banner. st.net: 'parked' · 'waking'
// (opening; never warned, as before the first connection) · 'online' · 'lost' (it was up and the network dropped it)
// CITY D — A SILENT RECONNECT STAYS SILENT (the owner: SIGNAL RESTORED on screen on the morning's first open — a phone waking re-opens its socket):
// SIGNAL LOST shows only once the signal has been gone LOST_GRACE_MS; SIGNAL RESTORED only when SIGNAL LOST was really ON SCREEN that long
// (≥ RESTORED_AFTER_MS) — a drop that heals before then is never mentioned
const LOST_GRACE_MS = 1500, RESTORED_AFTER_MS = 1500;
let wasOffline = false;
let backTimer = 0, lostT = 0, lostAt = 0;
function renderConnection(st) {
  const offline = st.ready && (st.net === 'lost' || (st.net === 'online' && !navigator.onLine));
  if (offline && !wasOffline) {
    clearTimeout(backTimer); clearTimeout(lostT);
    lostT = setTimeout(() => {
      lostT = 0; lostAt = performance.now();
      netBadge.classList.remove('is-back');
      netBadge.classList.add('is-on');
      netBadge.querySelector('.net-text').textContent = navigator.onLine ? 'SIGNAL LOST — RECONNECTING…' : 'NO NETWORK — WAITING FOR SIGNAL…';
    }, LOST_GRACE_MS);
  } else if (!offline && wasOffline) {
    clearTimeout(lostT); lostT = 0;
    if (lostAt && performance.now() - lostAt >= RESTORED_AFTER_MS) {
      netBadge.classList.add('is-back');
      netBadge.querySelector('.net-text').textContent = 'SIGNAL RESTORED';
      sfx('lock');
      backTimer = setTimeout(() => netBadge.classList.remove('is-on', 'is-back'), 1800);
    } else netBadge.classList.remove('is-on', 'is-back');
    lostAt = 0;
  }
  wasOffline = offline;
}
window.addEventListener('offline', () => renderConnection(state));
window.addEventListener('online', () => renderConnection(state));

// ---- boot overlay: fades once Firebase is ready and fonts have loaded (max ~1.5 s wait for fonts) ----
async function dismissBoot() {
  const el = document.getElementById('boot');
  if (!el) return;
  // wait for the core stylesheets (never show unstyled UI) and briefly for the web fonts
  await new Promise(r => { const check = () => (document.documentElement.classList.contains('css-ready') ? r() : setTimeout(check, 30)); check(); });
  // (the title's TAP TO ENTER should be up within ~1 s, so it waits less for the fonts)
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, resuming ? 1500 : 700))]); } catch { /* old browser */ }
  // (FP3a — THE LOAD GATE: on ?city=2 the boot screen — the dark sky + the unlit sign — stays until the Harbor's module is in, so a
  // slow network never shows the bare shell between it and the title; ≤ 8 s, then the shell's own boot route covers the rest)
  // (THE LOAD FIX: ≤ 30 s — past 8 s the bare shell's grid used to show between it and the title: THE STRAY SCREEN on a slow network)
  if (harborPending()) await Promise.race([harborReady, onScreenWait(30000)]);   // (LOAD FIX 4: time ON SCREEN)
  // THE LOAD FIX (Nov 6 — the owner's chunks + the whole different screen): on the title the boot screen stays until THE CITY's reveal
  // (title.js#cityShown — under it the city comes in at once), then ONE fade: the boot screen → the whole title + its city. Never THE
  // DARK TITLE (the sign + the dock over the black canvas) between them. The caller goes on at once (Firebase starts when it always did).
  if (current && current.key === 'title') { holdBoot(el); return; }
  bootOut(el);
}
function bootOut(el) { if (window.__boot) window.__boot.revealed(); el.classList.add('out'); setTimeout(() => el.remove(), 500); }
// LOAD FIX 3 — THE BOOT WATCHDOG's "reveal what is ready" (index.html, no reveal after 12 s on screen): true when it could — the city's module
// in + a screen mounted under the boot screen (a city that never revealed shows as it is: the dock + the corners answer); false = reload
window.__bootOut = why => {
  if (harborPending() || !current || current.key === 'boot') return false;
  const el = document.getElementById('boot');
  if (el && !el.classList.contains('out')) { console.warn(`the boot screen lifted by the watchdog (${why})`); bootOut(el); }
  return true;
};
function holdBoot(el) {
  if (el.dataset.hold) return;
  el.dataset.hold = '1';
  // (≤ 9 s: past the title's own safety reveal; two frames so the city's first full frame is painted before the boot screen lifts)
  // (LOAD FIX 4 — THE HIDDEN BOOT: 9 s ON SCREEN — iOS held this timer while the page was hidden and fired it at the return: the boot screen
  //  lifted onto a half-built city)
  // (THE SCHOOL-BOOK FIX — NEVER REVEAL UNBAKED: past 9 s the boot screen holds on while the city's FIRST bake is still coming — a look every 250 ms —
  //  to 22 s on screen at most: the scene's hard ceiling (20 s) + the title's; a city that failed to load at all never holds it)
  const held = onScreenWait(9000).then(function more(n = 0) { return cityBaking() && n < 52 ? onScreenWait(250).then(() => more(n + 1)) : null; });
  Promise.race([cityShown(), held]).then(() => frameOr(() => frameOr(() => bootOut(el))));
}
/** a frame callback — or, if none comes in 250 ms (THE BOOT HANG PASS: a page whose frames never came — scene.js THE TIMER FRAMES), a timer */
function frameOr(fn) { let once = false; const go = () => { if (!once) { once = true; fn(); } }; requestAnimationFrame(go); setTimeout(go, 250); }

async function boot() {
  // (FR7 FIXES C2 — THE SUPPORTED FLOOR: a browser below it keeps the boot screen's plain "too old" line — index.html's watchdog; nothing runs)
  if (window.__boot && window.__boot.old) return;
  watchLayers();   // (LOBBY 2.0 B — ONE SHEET STACK: every pop-up opens on top of whatever opened it — ui/layers.js)
  installAudio();
  installSettingsPanel();
  // (SHELL 2.0 B1 — body[data-cb]: the answer tokens swapped — CITY F THE BOOT TRIM: loaded, not in the boot; no game is on screen before it)
  lazyImport(import('./ui/colorblind.js'), './ui/colorblind.js', import.meta.url).then(m => m.installColorBlind()).catch(() => {});
  installVV();
  // &debug=1: THE AUDIO DIAGNOSTIC (docs/audio.md#m3) — what the music is doing, on any screen; FP: or switched on from THE PREVIEW
  // PANEL → TOOLS → AUDIO PANEL on this device (ui/debug-tools.js: remembered, live on / off)
  const syncDiag = () => { if (PAGE_SILENT) return; const on = debugTool('audio'); if (on || diagLoaded) lazyImport(import('./audio/diag.js'), './audio/diag.js', import.meta.url).then(m => { diagLoaded = true; if (debugTool('audio')) m.mountAudioDiag(); else m.unmountAudioDiag(); }).catch(() => {}); };
  syncDiag();
  onDebugTools(id => { if (id === 'audio') syncDiag(); });
  const fxClass = () => document.body.classList.toggle('reduced-fx', !!settings.reducedFx);
  fxClass();
  onSettings(fxClass);
  let lastMM = settings.menuMusic;
  onSettings(() => { if (settings.menuMusic !== lastMM) { lastMM = settings.menuMusic; render(state); } moodWatch(); });
  // Soft UI tick on every button press (game keyboards opt out with data-sfx="none").
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('button');
    if (b && !b.closest('[data-sfx="none"]') && !b.disabled) sfx('tap');
  }, { capture: true, passive: true });
  // Music is lazy: tracks download only after the first tap unlocks audio (see audio/music.js).
  window.__arcade = { musicDebug, musicSeek, lobbyMusicDebug, partyMusicDebug, beat: beatSource, mood: () => moodNow(), state, serverNow, line: lineInfo, route: () => (current ? current.key : '') };
  // (SHELL 2.0 A — ONE Esc: ui/layers.js owns the only Escape listener — it closes the top layer)
  // iOS: block pinch-zoom gestures (viewport meta alone is ignored by Safari).
  document.addEventListener('gesturestart', e => e.preventDefault());
  // THE SECOND TAB (PERF-A): never "add ?slot=2" (an empty login on a phone) — a banner that stays while the other tab is the player,
  // this tab's host loop stopped (state.dupTab); USE THIS TAB swaps them
  { let bar = null; const tabs = watchDuplicateTabs(y => {
    setState({ dupTab: y });
    setPageQuiet(y);   // (SPEED PASS B: a yielded tab never doubles the music — audio/settings.js)
    if (!y) { if (bar) { bar.remove(); bar = null; } return; }
    if (bar) return;
    bar = h('div.dup-tab', { role: 'status' },
      h('span', 'ALREADY OPEN IN ANOTHER TAB — USE THAT ONE'),   // (the Nov 28 city pass: the same words for every slot — never a slot id)
      h('button.btn.btn-sm.btn-ghost', { type: 'button', onclick: () => tabs.take() }, h('span', 'USE THIS TAB')));
    document.body.prepend(bar);   // (before the toasts' box: they step down under it — components.css)
  }); }

  setState({ invite: inviteCode() });
  render(state);
  // (BOT BLITZ P4D — A FRIEND'S TEST LINK, #test=…: index.html took it out of the address; its card stands over the boot screen, never waits for the city)
  window.__nsTestGo = () => { if (window.__nsTest != null) lazyImport(import('./profile/test-link.js'), './profile/test-link.js', import.meta.url).then(m => m.openTest()).catch(() => {}); }; window.__nsTestGo();
  // (SHELL 2.0 B2 — THE MUSIC's IDLE CUTOFF: 5 h with no tap / key / scroll → the music fades + one message; never during a match in a room)
  lazyImport(import('./audio/idle.js'), './audio/idle.js', import.meta.url).then(m => m.startIdleCutoff({ inMatch: () => !!(state.code && state.game && state.meta && state.meta.status === 'playing'), say: line => toast(line, 'info', { ms: 24 * 3600e3 }) })).catch(() => {});
  // (SHELL 2.0 B2 — THE GIFT's REVEAL: a gift card given by the owner waits on the server → one light check once the title is up)
  setTimeout(() => { lazyImport(import('./profile/gift-reveal.js'), './profile/gift-reveal.js', import.meta.url).then(m => m.checkGift()).catch(() => {}); }, 6000);
  // First-time visitors: show the title first, then start the Firebase SDK (~120 KB) once it has painted —
  // nothing on the title needs it (HOST/JOIN wait for firebaseReady). Returning players reconnect right away.
  if (!resuming && window.__nsTest == null) { await dismissBoot(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); }
  if (!isConfigured) {
    dismissBoot();
    stage.replaceChildren(h('section.screen.screen-in.boot-screen',
      h('h2.sheet-title', 'FIREBASE NOT CONFIGURED'),
      h('p.mono.dim', 'Paste your web config into js/firebase-config.js — see CLAUDE.md.')));
    return;
  }
  // LOAD FIX 4 — THE REJOIN LIMIT (Grok's boot audit #1): the uplink (the gstatic SDK import, the auth restore, the room resume's reads)
  // has NO time limit of its own — on a dead line Firebase's get() just queues for the socket, so a refresh in a room sat on REJOINING YOUR
  // ROOM until THE BOOT WATCHDOG's reload → TAP TO TRY AGAIN, every tap the same. Now the boot waits for it ≤ UPLINK_WAIT_MS ON SCREEN
  // (ui/onscreen.js — paused while hidden), then goes on WITHOUT it: the title + the city (ready) with REJOIN on the dock, the seat KEPT,
  // the socket still trying. The uplink itself runs on: a late 'ok' walks into the room as a normal rejoin (REJOIN goes away — the same
  // handler, room.js#resumeSession's ONE attempt; a REJOIN tap meanwhile joins it: title-dock.js#join), a late failure leaves REJOIN up.
  const saved = loadSession();
  let uplinkDone = false;
  const uplink = (async () => {
    try {
      const uid = await initFirebase((connected, net) => {
        setState({ connected, net });
        if (connected) armPresence();
      });
      setState({ uid });
      withProfile().then(m => { m.me.watchProfile(); m.me.syncMe(); m.queue.startQueue(); }).catch(e => console.warn('profile', e));   // (the profile's ensure: never on the boot path)
      // (CITY D: a SOLO room's end says nothing — the player never saw a room: no "YOUR ROOM CLOSED…", no expired-invite line)
      const wasSolo = !!(saved && saved.code) && soloRejoin(saved.code);
      // (an invite to another room: nothing resumed — JOIN holds the invite, the old room waits on REJOIN)
      if (newInvite) setState({ rejoin: saved.code });
      const resumed = newInvite ? 'none' : await resumeSession();
      if (resumed === 'ok') setState({ invite: '', rejoin: '' });   // (CITY 1.0 OUT — THE STUCK JOIN: a reload in a room left ?room= as an "invite" that filled JOIN after a LEAVE)
      else if (resumed === 'gone') setState({ inviteExpired: wasSolo ? '' : saved.code, invite: '', rejoin: '' });
      else if (resumed === 'moved') { setState({ invite: '', rejoin: '' }); lazyImport(import('./room.js'), './room.js', import.meta.url).then(m => toast(`You’re in room ${m.movedTo() || ''} on another device`, 'info', { ms: 5000, sub: 'Join here to move your seat.' })).catch(() => {}); }
      else if (resumed === 'idle') { setState({ invite: '', rejoin: '' }); if (!wasSolo) toast('YOUR ROOM CLOSED AFTER AN HOUR WITHOUT A GAME', 'info', 5000); }
      // Couldn't reach the room (weak signal): keep the seat and offer a one-tap REJOIN on the title.
      else if (resumed === 'error') setState({ rejoin: saved.code });
      // ('cancelled': a HOST / another JOIN won while the resume was out — nothing to say)
      // An invite link to a room that no longer exists: say so up front instead of failing on JOIN (a dead line: JOIN says it later).
      else if (resumed === 'none' && state.invite) {
        const code = state.invite;
        const there = await Promise.race([roomExists(code), onScreenWait(UPLINK_WAIT_MS).then(() => true)]);
        if (!there && state.invite === code && !state.code) setState({ inviteExpired: code, invite: '' });
      }
    } catch (e) {
      console.error(e);
      toast('UPLINK FAILED — CHECK CONNECTION', 'err', 5000);
      if (resuming && state.uid && !state.code) setState({ rejoin: saved.code });
    } finally { uplinkDone = true; }
  })();
  await Promise.race([uplink, onScreenWait(UPLINK_WAIT_MS)]);
  if (!uplinkDone) {
    console.warn(`[boot] the uplink isn’t back after ${UPLINK_WAIT_MS / 1000} s on screen — the city comes up${resuming ? `, REJOIN ${saved.code} on the dock (the seat kept, still trying)` : ''}`);
    if (resuming && !state.code) setState({ rejoin: saved.code });
  }
  setState({ ready: true });
  dismissBoot();
  startHostLoop();
  // CITY CONTROLS A — THE RADIO: the server says who has one (radio-gate.js) — only then does anything load (City 2.0 only)
  setTimeout(() => lazyImport(import('./screens/harbor/radio-gate.js'), './screens/harbor/radio-gate.js', import.meta.url).then(m => { radioGate = m.startRadioGate({ remote: harborRemote, roomCode: () => state.code || null }); paintCrew(state); }).catch(e => console.warn('radio', e)), 2500);
  // Installable app: a network-first service worker (never caches Firebase traffic). Not on localhost/dev.
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/^(localhost|127\.)/.test(location.hostname)) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}

boot();
harborReady.then(() => render(state));

// EVERY BOTTOM SHEET ABOVE SAFARI's TOOLBAR (THE VAULT 1B — was ui/vv.js; CITY F THE BOOT TRIM folded it in here): --vv-ob on <html> = how
// much of the layout viewport's bottom the VISUAL viewport doesn't show right now (Safari's bars), so a sheet rides above whatever covers
// the bottom (components.css "EVERY BOTTOM SHEET FLOATS"). Over 140 px = a keyboard (the chat's own --kb), left out. visualViewport events only.
function installVV() {
  const vv = window.visualViewport;
  if (!vv || installVV.done) return;
  installVV.done = true;
  let last = -1;
  const set = () => {
    const ob = Math.max(0, Math.round(window.innerHeight - (vv.offsetTop + vv.height)));
    const v = ob > 140 ? 0 : ob;
    if (v !== last) { last = v; document.documentElement.style.setProperty('--vv-ob', `${v}px`); }
  };
  vv.addEventListener('resize', set); vv.addEventListener('scroll', set); window.addEventListener('resize', set);
  set();
}
