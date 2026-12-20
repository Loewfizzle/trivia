// CITY 2.0 — THE HARBOR (docs/harbor.md): the title's city — the only one since CITY 1.0 OUT (Nov 5). createHarbor() kept the public
// API City 1.0's createDistrict had (title.js drove both); what isn't built yet is a safe stub (listed in docs/harbor.md with the part
// that builds it).
//
//   the sky (the district's sky modules, called as they are) → the far skyline bands + the mid band [baked 'far'] → their lit
//   windows [baked 'farLit', the light timeline] + glitter → the sun's halo + the golden-hour rays through the sun gaps, swifts →
//   the landmark towers, the near band, the hero blocks, the quay [baked 'near'] → their lit windows [baked 'nearLit'] + the
//   TVs, the switched lights, the words in the windows, the beacons → the rays' veil, the searchlights → the water [baked] →
//   the pier + wheel, the breakwater + lighthouse [baked 'harbor'] → the boats → the road [baked] → the FAR people (8P: the
//   crosswalk, the waterside sidewalk, the bus) → the stop lights, the promenade, the lamps, trees, bench [baked 'stage'] →
//   the speakeasy's live layer → the NEAR people (the promenade) + the ROOF's guests → the front row [baked 'front'] → the lights
//   → the café lights → events → rain, snow, the lightning flash, frost → the vignette → &grid=1. (FP3a: the lamps' light lives
//   in core/harbor-light.js; the sounds run in ticks — people.tick, roadLight.tick, sounds.js#life — never inside a painter.)
//
// The camera + every position come from core/harbor-layout.js (pure, tested); the static layers are baked per look key in
// small chunks into a second set of canvases and crossfaded in (bake.js: the memory budget); only lights and moving things
// draw every frame. Progressive start: the sky first, the city fades in when its first bake is done.
import { look as skyLook, skyClock, sunPosition, moonPhase, localParts, setRealNow } from '../../core/sky.js';
import { serverNow } from '../../firebase.js';
import { moodData, loadMoodMusic } from '../../audio/mood.js';
import { deckSpec } from '../../core/party-deck.js';
import { partyTimeline, danceBreaks, partyNight, eveningOf as spEveningOf } from '../../core/harbor-streetparty.js';
import { breakFlight, patrolInSlot } from '../../core/harbor-heli.js';
import { knob } from '../../core/harbor-schedule.js';
import { rngFrom, hashString } from '../../core/rng.js';
import { tierVal, budgetDpr, weakDevice, weakDpr, lowCoreDesk, isIOS, tierHeld, stallCause, SHOW_MS } from '../../core/harbor-tiers.js';
import { LIVE_ROOMS } from '../../core/harbor-moments.js';
import { SLOT_MS } from '../../core/harbor-events.js';
import { paletteFor } from '../../core/palette.js';
import { createStars } from './stars.js';
import { createFx } from './fx.js';
import { createSun } from './sun.js';
import { createFireworks } from './fireworks-2d.js';
import { createSceneFireworks } from './scene-fireworks.js';
import { createSceneRadio } from './scene-radio.js';
import { setShowcase } from '../../core/harbor-showcase.js';
import { hintAt, ownerMessages, intercomHead } from '../../core/harbor-billboard.js';
import { holdemShow, setHoldemForce, holdemRev } from '../../core/harbor-holdem.js';
import { triFaces, triClock, triKnobs, triProgress, slatU, slatLook, setJaywalkForce, jaywalkRev, setDropForce, isJaywalkId, ROW_FACES, newestFace, faceDates } from '../../core/harbor-trivision.js';
import { roomRects } from '../../core/harbor-room.js';
import { createScenePanel } from './scene-panel.js';
import { createScenePerf } from './scene-perf.js';
import { createSceneParty } from './scene-party.js';
import { createSceneWeather } from './scene-weather.js';
import { createSceneHoliday } from './scene-holiday.js';
import { createSceneLegend } from './scene-legend.js';
import { createRainbow } from './rainbow.js';
import { partyHour, createBeatClock } from '../../core/party.js';
import { harborPartyPlan, punchEnv } from '../../core/harbor-show.js';
import { createHarborBeat, pulseGain, pulseOut, createSafety } from '../../core/harbor-beat.js';

import { cameraFor, harborLayout, laneRects, roofline, screenBoxes, groundY, project, Z, TOWERS } from '../../core/harbor-layout.js';
import { createScheduler, anchorFor, densityOf, HARBOR_EVENTS } from '../../core/harbor-events.js';
import * as SR from './sight-react.js';
import { composeCity } from './snapshot.js';
/** PROGRESSION B: the forces that put a sighting on screen — a tap while one is held never claims (the server would refuse it anyway) */
const SIGHT_FORCES = ['ufo', 'tr3b', 'blackbird', 'flyby', 'jets', 'aurora', 'fireball', 'ghost-ship', 'balloons', 'balloon-festival', 'balloon-skull', 'balloons-fast', 'balloon-festival-fast', 'legend', 'demo'];
import { settings } from '../../audio/settings.js';

import { reportError, recentErrors, countQuiet } from '../../errlog.js';
import { createBaker } from './bake.js';
import { toneWeights, toneKey, tones, sunLook, sunKey, harborSky, harborWarm, harborWeights } from './tones.js';
import { paintSky } from './sky.js';
import { facadeSteps } from './skyline.js';
import { litSteps, createLights, newMeta } from './lights.js';
import { rayStrength, drawRays } from './rays.js';
import { searchlightStep, drawBeams } from './searchlights.js';
import { cabinetCut, setJaywalkPainter, setDropPainter, setRowPainter } from './signs.js';
import { vehiclesReset, vehicleInFront } from './occluders.js';

import { quaySteps, drawQuayLamps, quayLampSprite } from './quay.js';
import { createNeon, nightKey, neonGeo } from './neon.js';
import { waterSteps, createWater, waterBand, axisAt } from './water.js';
import { pierSteps, pierLamps } from './pier.js';
import { lighthouseSteps, createBeam, harborBlackout } from './lighthouse.js';
import { createBoats } from './boats.js';
import { createWheel } from './wheel.js';
import { roadSteps, signalSteps, drawSignalLamps, drawLantern, LENS, WORDS, createCrossLight } from './road.js';
import { speakeasySteps, bladeStep, createSpeakeasy, bladeGeo, paintDateStone, DATE } from './speakeasy.js';
import { createCrisp } from './crisp.js';
import { speakGeo, mats as speakMats, wallMap } from './speakeasy-geo.js';
import { lateTvK, dayKey as momentDayKey } from '../../core/harbor-moments.js';
import { createCentre } from './centre.js';
import { ghostAdGame , bladeStyle, adWeek, awningLight, SPEAK_V } from '../../core/harbor-speakeasy.js';
import { partyAtT as partyAtT9 } from '../../core/harbor-moments.js';
import { promenadeSteps, furnitureSteps, dimPools, shadowsStep } from './stage.js';

import { createPeople } from './people.js';
import { createWildlife } from './wildlife.js';
import { seasonOf, seasonPhase, signalAt, streetWet } from '../../core/harbor-promenade.js';
import { weatherLine } from '../../core/harbor-weather.js';
import { windInput, windFrame } from '../../core/harbor-wind.js';
import { drawForeground, makeVignette, createVignetteLayer } from './foreground.js';
import { drawGrid } from './grid.js';
import { createSkyFx } from './skyfx.js';
import { SCENE_IDS } from '../../core/harbor-scenes.js';
import { createCitySounds } from './sounds.js';
import { createRoadLight } from './roadlight.js';
import { createLeaves } from './trees.js';
import { setLightMode, lightMode, LIGHT_DEFAULT, setStageMode, stageMode, STAGE, STAGE_DEFAULT } from '../../core/harbor-light.js';
import { createWaterfront } from './waterfront.js';
import { createSkyBeams } from './skybeams.js';
import { createStrings } from './strings.js';   // (the roof's café-light canopy — SP2)
import { auroraTonight, stormKp } from '../../core/harbor-sky.js';

import { setCityClock } from '../../core/city.js';
import { lhEdgeBlocks, signSpots, signRoster } from '../../core/harbor-neon.js';
import { tracesAt } from '../../core/harbor-crew.js';
import { folkMap, FOLK } from '../../core/harbor-people.js';
import { BODY_H, folkWind } from './folk.js';
import { drawSheets, sheetArt, bladeArt, drawBlade } from './workers.js';
import { createDayFx } from './dayfx.js';
import { createChimneys } from './chimneys.js';
import { xmasPrelude, rushAtT } from '../../core/harbor-xmas.js';   // (11a-2: Black Friday + the first of Christmas)
import { paintXLights, XL_ALL, XL_STAT, xlRuns } from './xlights.js';   // (11a-2: chimney smoke — Thanksgiving's ovens + hearths; 9b's winter)
import { createClouds } from './clouds.js';
import { createHarborRain } from './rainfx.js';
import { createLightning } from './lightning.js';
import { createWaterFog } from './waterfog.js';
import { veilOf } from './fogdepth.js';
import { createStormDeck } from './stormdeck.js';

import { createStill } from './still.js';
import { createCabStand } from './cabstand.js';

import { safeCtx, starvedCount, blurWorks, BAKE_CAP, canvasMb, anyLost, onCanvasLost, reportLost, purgeForTest, freeCanvases } from '../../ui/canvas-safe.js';
import { onScreenSince } from '../../ui/onscreen.js';
import { debugTool } from '../../ui/debug-tools.js';
import { createDebugStrip, createDebugButton } from '../../ui/debug-strip.js';
import { createReporter } from './report.js';
import { setTapContext } from '../../ui/tapwatch.js';
import { createTowerFx } from './tower.js';
import { isFilled, pickTakes } from '../../core/city-sounds.js';
import { towerAt, forcedTower, towerKey, implosionSounds, IMPLODE, TOWER_ID } from '../../core/harbor-tower.js';
import { darkness, litK, windowsNight, isNight, windowShare, windowBias, power, photocell, beaconStep } from '../../core/harbor-dark.js';
import { createSignDim } from '../../core/harbor-signdim.js';
import { legendNear, eveningOf, trafficHold, inHold, HOLD, UFO_LEN, TR3B_LEN } from '../../core/harbor-legend.js';
import { raidEvening, raidPlan, raidAt, forcedRaid, RAID } from '../../core/harbor-raid.js';
import { dayOf as workDayOf, HOT_C, bootlegNight, workDay } from '../../core/harbor-workers.js';
import { createRaid } from './raid.js';
import { roadLampAt } from '../../core/harbor-light.js';
import { WITNESS, witnessWindow } from '../../core/harbor-witness.js';
import { hornsBetween } from '../../core/harbor-boats.js';
import { createDirector } from '../../core/harbor-director.js';
import { createLoadLog, keyDiff, LOAD_LOG_MS } from '../../core/harbor-loadlog.js';
import { weatherSettled, weatherAsk } from './live-weather.js';
import { climateWeather, climateDays, nearestStation } from '../../core/climate.js';
import { snowmanPlan, forcedSnowman } from '../../core/harbor-snowman.js';
import { snowmanPiece, SNOWMAN_H } from './snowman.js';
import { snowState, forcedPack, packFromDays, daysOf, snowKey, emptyPack } from '../../core/harbor-snow.js';
import { capFor, groundSteps, roadStep, speakStep, topsOf, snowTones, releaseSnow, awningSnow, plowedStrip } from './snow.js';
import { createSnowfall } from './snowfx.js';
import { createGaleSea, galeK } from './galesea.js';
import { setTreeModel, treeModelKey, treeVariant, treeModelState } from './tree-model.js';
import { lastCleared, SNOWWORK, flushWet } from '../../core/harbor-snowwork.js';
import { trafficLanes } from '../../core/harbor-traffic.js';
import { createWinterFolk, doorCleared, winterActs } from './winterfolk.js';
import { LOGO_LETTERS, LOGO_TUBE, LOGO_W } from '../../ui/logo.js';

import { createBlackbird } from './blackbird.js';
import { createMothman } from './mothman.js';
import { mothmanAt } from '../../core/harbor-mothman.js';
import { BB, bbChaseAt, soloNear, watcherStep } from '../../core/harbor-blackbird.js';
import { jetLook } from './jets.js';
import { holidayAt, holidaySeason, lightRules } from '../../core/harbor-holiday.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { turn, turnsDebug, turnsSerial } from './turns.js';
import { handoffOn } from '../../core/handoff.js';   // (THE SCHOOL-BOOK FIX — THE HAND-OFF: a game / daily opening is never a city stall)   // (THE SCHOOL-BOOK FIX — ONE THING AT A TIME after the reveal)
import { blurredAt, causeLines, causeState, listen, longTask, ranLines, ranTop } from '../../ui/long-tasks.js';   // (THE BOOT CLEANUP: the STALL report names its cause)
listen();

const TIERS = [0, 1, 2].map(t => ({ dpr: t === 2 ? BAKE_CAP : tierVal('sceneDpr', t) / 10, bakeMs: tierVal('bakeMs', t) }));
/** DT1: how far the billboard's lamps drop once the neon is fully up (1 − LAMP_DIM of full). M3 (the owner: "an advertisement — you
 *  should be able to see it at night"): 0.5 → 0.1 — the board stays lamp-lit all night, a painted poster beside the neon. PF (the
 *  owner: "the roof billboard's lamps a little BRIGHTER"): 0.1 → 0 — full all night (+ signs.js#lampLightMap / lampGlows a step up) */
const LAMP_DIM = 0;
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const GROUPS = ['far', 'near', 'water', 'harbor', 'road', 'bill', 'stage', 'front'];

// LOAD FIX 5 — NO TWO CAMERAS: every scene alive in the page (each = "is its loop running?") — the guard reads how many there are + how many
// loops run (loadProbe().live): one city on screen means ONE scene, ONE loop
const LIVE = new Set();
// CITY G — THE RETURN UNDER THE HOLD: the city as last seen (half size), kept by halt() when a game / a menu goes on top; the next scene holds it at once
let kept = null;
const WORK = { key: '', c: null };   // (CITY G: the crew's plan for the billboard's game at a layout — pure data, one geometry, shared by every scene)
const halfOf = full => { const pic = document.createElement('canvas'); pic.width = Math.max(1, Math.round(full.width / 2)); pic.height = Math.max(1, Math.round(full.height / 2)); const x = safeCtx(pic, { alpha: false }); x.imageSmoothingQuality = 'high'; x.drawImage(full, 0, 0, pic.width, pic.height); full.width = full.height = 0; return pic; };
/** PURE (THE CLOUD'S REDS — signHalo): can this box (the sign's logo / word, in the canvas's points) be the sign on a W × H canvas? Finite,
 *  non-empty, inside the canvas give or take its own size, never taller than half the screen — else a measurement from before the layout */
export function haloFits(r, W, H) { return !!r && [r.x, r.y, r.w, r.h].every(Number.isFinite) && W > 0 && H > 0 && r.w > 0 && r.h > 0 && r.w <= W * 1.5 && r.h <= H * 0.5 && r.x + r.w > 0 && r.x < W && r.y + r.h > 0 && r.y < H; }
export function createHarbor(canvas, { seed = 1924, tier: tier0 = 2, clock = skyClock(), games = [] } = {}) {
  if (typeof window !== 'undefined' && window.__boot) window.__boot.stage('the city started');   // (LOAD FIX 3: THE BOOT WATCHDOG's stage)
  // NIGHT-C — THE PARTY SONG IN SYNC: the live city runs on the SERVER clock (core/sky.js#setRealNow — the saved offset while parked, no
  // socket for it), so its party songs + dance breaks agree with the music every phone hears (audio/party-music.js)
  setRealNow(serverNow);
  // (the PARTY deck: the songs the breaks are planned on — loaded at boot by app.js; asked here too so the first plan has them)
  try { loadMoodMusic(); } catch { /* tests */ }
  let deckSrc = null, deckV = null;
  const partyDeckNow = () => { const d = moodData(); if (d !== deckSrc) { deckSrc = d; deckV = d ? deckSpec(d) : null; } return deckV; };
  const ctx = safeCtx(canvas, { alpha: false });
  const q = typeof location !== 'undefined' ? location.search : '';
  let GRID = /[?&]grid=1(?:&|$)/.test(q), DEBUG = /[?&]debug=1(?:&|$)/.test(q);
  // CITY C 0c — THE ONE-STALL RULE: a phone that stalled at a tier starts a tier lower (`na:tier` — { t, at, why }, until the next 4 am — THE BOOT CLEANUP:
  //  harbor-tiers.js#tierHeld; never under automation unless &tiermem=1, so a test's tier is its own)
  const TIER_MEM = 'na:tier', ownTier = tier0;
  const tierMemOn = (() => { try { return !navigator.webdriver || new URLSearchParams(location.search).has('tiermem'); } catch { return false; } })();
  // (FIXES R1 — THE REVIEW A3: the step itself, too, only for a person's phone — never under automation unless &stallstep=1: the cloud's slow
  //  runner stalled in the first moments, stepped down to 1.5× and the harbor `windows` checks — drawn for 2× — went red on every run since
  //  CITY C. A test keeps the tier it was given; the rule is unchanged for every real visit)
  const stallOn = (() => { try { return !navigator.webdriver || new URLSearchParams(location.search).has('stallstep'); } catch { return true; } })();
  const tierMem = (() => { if (!tierMemOn) return null; try { const raw = localStorage.getItem(TIER_MEM), m = tierHeld(JSON.parse(raw || 'null'), Date.now()); if (raw && !m) localStorage.removeItem(TIER_MEM); return m; } catch { return null; } })();
  if (tierMem && tierMem.t < tier0) tier0 = Math.max(0, tierMem.t);
  // CITY F — THE WEAK DEVICE (core/harbor-tiers.js#weakDevice — ≤ 2 cores or ≤ 4 GB, never an iPhone): the LOWEST tier before the first
  //  bake; at that tier no bake crossfades (a straight swap) and a big screen's backing store is capped (weakDpr). Under automation only with
  //  &weakdev=1 (a test keeps the tier it was given); a tier a test sets by hand (setTier) still wins
  const weak = (() => { try { return (!navigator.webdriver || new URLSearchParams(location.search).has('weakdev')) && weakDevice(navigator); } catch { return false; } })();
  if (weak) tier0 = 0;
  // (THE CITY POLISH PASS — THE SCHOOL CHROMEBOOKS: a low-core desktop Chrome (core/harbor-tiers.js#lowCoreDesk) starts ONE tier lower on its
  //  FIRST visit, before the first bake — remembered (`na:tier`), so it never pays the tier-2 stall first; under automation only with &lowdesk=1)
  const lowDesk = !weak && !tierMem && (() => { try { return (!navigator.webdriver || new URLSearchParams(location.search).has('lowdesk')) && lowCoreDesk(navigator, window.devicePixelRatio || 1); } catch { return false; } })();
  if (lowDesk && tier0 > 1) { tier0 = 1; if (tierMemOn || /[?&]lowdesk/.test(q)) { try { localStorage.setItem(TIER_MEM, JSON.stringify({ t: 1, at: Date.now(), why: 'low-core desktop' })); } catch { /* fine */ } } }
  // (CITY F: before the reveal nothing is on screen — a weak device's bake takes bigger slices of a frame then, so the first full picture
  //  is ready sooner on one core; after the reveal the tier's own slices, as everywhere)
  const WEAK_PRE_SLICE = 90;
  let tier = tier0, W = 0, H = 0, dpr = 1, HZ = 0;
  // (THE BOOT CLEANUP — A STEP NEVER LEAVES AN iPHONE SOFT: a remembered step, and a stall's step before the reveal, take the live EFFECTS only there — the
  //  canvas stays at 2× (a remembered step used to take the resolution too: 2× → 1.5×, the billboards + the signs soft for two weeks))
  const sharp = (() => { try { return isIOS(navigator); } catch { return false; } })();
  let dprTier = sharp && !weak ? ownTier : tier0;   // (WIN2 — THE QUALITY STEP: the canvas RESOLUTION's own tier — after the reveal a step takes the EFFECTS (tier) first, the resolution last)
  turnsSerial(weak || tier === 0);   // (THE SCHOOL-BOOK FIX — ONE THING AT A TIME on the lowest tier / a weak device only; kept in step a frame: frame())
  const weakLow = () => weak && dprTier === 0 && tier === 0;   // (CITY F: the weak device at its lowest tier — no crossfade, the capped store)
  const dprFor = (w, h) => { const want = Math.min(window.devicePixelRatio || 1, TIERS[dprTier].dpr); return weakLow() ? weakDpr(w, h, want) : budgetDpr(w, h, want, dprTier); };
  let cam = null, L = null, skyline = null, nearRoof = null, vignette = null, glow = null, camSig = '';
  const skyCv = document.createElement('canvas');
  const skyMix = { cv: document.createElement('canvas'), sky: null, ver: -1, v: -1 };     // (the sky + the stars: FILL)
  const baker = createBaker();
  const litBaker = createBaker();                 // THE LIT WINDOWS (lights.js): re-baked on the light key, crossfaded on their own
  const lights = createLights();
  // CITY B — THE SIGNS NAME THE PLAYABLE GAMES + JAYWALK (core/harbor-neon.js#signRoster): every sign + the speakeasy blade; never a frozen game
  const signGames = signRoster(games);
  const neon = createNeon({ games: signGames, onContent: () => { lookAt = 0; } });          // THE NEON (Part 3): the signs, the billboards, the outlines on the buildings
  const water = createWater();                    // THE WATER (Part 4): the mirror of the frame above it, ripples, the light columns, the paths
  let waterMirrors = [];                          // the harbor pieces standing in the water: their screen rects + waterlines (the lighthouse: baked)
  const wheel = createWheel();                    // THE HARBOR'S HERO PIECES (Part 5): the Ferris wheel, the lighthouse's beam, the boats
  const beam = createBeam();
  const boats = createBoats();
  const waterfront = createWaterfront();
  const skyBeams = createSkyBeams();               // NEON PASS 4: THE SKY BEAMS (party nights; holidays + the tribute later)
  const speak = createSpeakeasy();                 // PART 7a: THE SPEAKEASY's live layer (the rooms lit, the pole, the ad's lamps; 7b's hooks)
  const centre = createCentre();                   // PF: THE CENTREPIECE on the inlay + its event lighting rig (harbor().centrepiece; 11a–c)
  const people = createPeople();                   // 8P: THE PEOPLE — the promenade's visitors, the bus, the line, the roof (harbor().people)
  const raidFx = createRaid();                     // 8b2: THE RAID's light — the wash, the shades, the flashlight (harbor().raid)
  // SKY-A — THE BLACKBIRD (screens/harbor/blackbird.js on its own full-dpr overlay above the sign; its triggers: core/harbor-blackbird.js)
  const bb = createBlackbird();
  // THE MODELS PASS — THE MOTHMAN on THE NEON NEEDLE (screens/harbor/mothman.js on its own overlay; his nights: core/harbor-mothman.js)
  const moth = createMothman();
  const wild = createWildlife();                   // 8b1: THE WILDLIFE — pigeons, gulls, the owl, the squirrel, the coyote, the trash can, the cat, fish, the heron, fireflies (harbor().wildlife)
  const strings = createStrings();
  // 11a-1 — THE SIGN DECORATION SYSTEM (screens/harbor/signdress.js, LAZY: loaded on a dressed day or a preview): the holiday's dressing
  // on the NEON sign — Halloween's web + spider, Day of the Dead's marigolds, papel picado + candles — on its own full-dpr canvas inside the
  // logo's wrap (S.dressHost, from title.js). &force=sign-web (the finished web + the spider, any day) · &force=sign-dotd (the sign dressed)
  let dress = null, dressLoading = false;
  // SCHED — FR5 C1's cut (scene-holiday.js, a pure move): the holidays' wiring — the sign's dressing, the holiday sky + props + the parade (lazy), holidayTick (HS / HP / HR / HL stay here, set through the ctx)
  const sceneHoliday = createSceneHoliday({ get bakeTones() { return bakeTones; }, get bigClock() { return bigClock; }, set bigClock(v) { bigClock = v; }, get bigHeld() { return bigHeld; }, set bigHeld(v) { bigHeld = v; }, get bigRelatch() { return bigRelatch; }, set bigRelatch(v) { bigRelatch = v; }, get bigWall() { return bigWall; }, set bigWall(v) { bigWall = v; }, get cam() { return cam; }, get clock() { return clock; }, get DEBUG() { return DEBUG; }, get destroyed() { return destroyed; }, get DK() { return DK; }, get dpr() { return dpr; }, get dprTier() { return dprTier; }, get dress() { return dress; }, set dress(v) { dress = v; }, get dressLoading() { return dressLoading; }, set dressLoading(v) { dressLoading = v; }, get duskDay() { return duskDay; }, set duskDay(v) { duskDay = v; }, get duskH() { return duskH; }, set duskH(v) { duskH = v; }, get forceAtOf() { return forceAtOf; }, get still() { return still; }, swayOf: i => { for (const l of swayCut.values()) for (const s of l) if (s.i === i) return s.noCut ? 0 : s.amp / (s.foot - s.top); return 0; }, snowK: () => (snowNow() ? topsOf(SN) : 0), fwHold: (a, b) => fwHold(a, b), blade: () => (speak && speak.bladeRect ? speak.bladeRect() : null), get HL() { return HL; }, set HL(v) { HL = v; }, get HP() { return HP; }, set HP(v) { HP = v; }, get hprops() { return hprops; }, set hprops(v) { hprops = v; }, get hpropsLoading() { return hpropsLoading; }, set hpropsLoading(v) { hpropsLoading = v; }, get hpropsMs() { return hpropsMs; }, set hpropsMs(v) { hpropsMs = v; }, get HR() { return HR; }, set HR(v) { HR = v; }, get HS() { return HS; }, set HS(v) { HS = v; }, get HZ() { return HZ; }, get L() { return L; }, get lastSignLv() { return lastSignLv; }, set lastSignLv(v) { lastSignLv = v; }, get LB() { return LB; }, get legendPow() { return legendPow; }, get LK() { return LK; }, get lkMs() { return lkMs; }, get LOADLOG() { return LOADLOG; }, get nowT() { return nowT; }, get parade() { return parade; }, set parade(v) { parade = v; }, get paradeLoading() { return paradeLoading; }, set paradeLoading(v) { paradeLoading = v; }, get paraKey() { return paraKey; }, set paraKey(v) { paraKey = v; }, get paraUnits() { return paraUnits; }, set paraUnits(v) { paraUnits = v; }, get pokeLog() { return pokeLog; }, get propModelNow() { return propModelNow; }, get PWQ() { return PWQ; }, get rects() { return rects; }, get S() { return S; }, get signLive() { return signLive; }, get snd() { return snd; }, get tier() { return tier; }, get treeHeld() { return treeHeld; }, set treeHeld(v) { treeHeld = v; }, get W() { return W; }, get WF() { return WF; }, get WXS() { return WXS; }, get XP() { return XP; }, set XP(v) { XP = v; }, get zap() { return zap; } });
  const { dressDebug, dressTick, holidayTick, hpropsDraw, hpropsItems, hskyEnv, hskyWanted, paraSound, paradeItems, pokeDress } = sceneHoliday;

  // the flicker detector: a jump of the sign's live level between frames (the boot flicker, a blackout, the power back, a sky dim), a
  // lightning flash → the spiders are scared; title.js pokes the taps, the race, the tired tube (scene.poke)
  let lastSignLv = -1, pokeLog = [], partyPools = [];   // (WIN3: the window party's pools on the cobbles this frame — CSS px, for the e2e)

  // 11a-1 — HALLOWEEN's SKY + WATER (screens/harbor/ghostship.js — the LEGENDARY GHOST SHIP, the WITCH (witch.js), the bats' colony
  // from a tower crown (birds.js via fs.hween)): loaded lazily — in October or for a preview (&force=ghost-ship / witch / bats)
  let hsky = null, hskyLoading = false;

  // PART 11a-1 — THE HOLIDAY DRESSINGS ON THE GROUND (screens/harbor/holidayprops.js, LAZY: a holiday or a preview): the jack-o'-lanterns
  // on the side door's steps; Day of the Dead's petal path, marigolds, garlands, papel picado + the monarchs — three passes (ground · air · top)
  let hprops = null, hpropsLoading = false, hpropsMs = 0;

  // 11a-2 — THE PARADE (screens/harbor/parade.js, LAZY: its morning or &force=parade): its balloons + the float in the FAR pass with the
  // marchers (core/harbor-people.js plans them); the window + the units are pure (core/harbor-parade.js) — every phone the same
  let parade = null, paradeLoading = false, paraKey = '', paraUnits = null;

                 // NEON PASS 4: STRING LIGHTS on the speakeasy's roof (Parts 8 + 11 reuse them)          // NEON PASS 2: THE WATERFRONT STRIP — the far shore's bars, diners, the theatre
  let pierLampsAt = [];
  let litFadeFrom = -1, litFadeMs = 1200, litMeta = null, litLook = { share: 0, warm: 0, night: 0 };
  const qp = new URLSearchParams(q);
  const propModelNow = () => (qp.has('prop') ? qp.get('prop') === 'model' : clock.force.has('harvest-model'));
  const treeModelNow = () => { const q = qp.get('tree'); if (q === 'model') return 'bare'; if (q === 'dead') return 'dead'; if (q === 'drawn') return ''; return clock.force.has('tree-dead') ? 'dead' : clock.force.has('tree-model') ? 'bare' : ''; };
  // NIGHT-A — THE NIGHT LIGHT's switch (core/harbor-light.js): a link's &light=new|old, else the panel's rows, else the default (NEW since
  // NIGHT-A2) — set before every frame + the first bake; the bake key carries it, so a flip re-bakes the ground
  const lightModeNow = () => { const v = qp.get('light'); return v === 'new' || v === 'old' ? v : clock.force.has('light-new') ? 'new' : clock.force.has('light-old') ? 'old' : LIGHT_DEFAULT; };
  setLightMode(lightModeNow());
  // NIGHT-B — THE STAGE LIGHT (core/harbor-light.js#STAGE): &stage=1|0 wins, else the panel's TOOLS rows, else the default (ON since NIGHT-C)
  const stageNow = () => { const v = qp.get('stage'); return v === '1' ? true : v === '0' ? false : clock.force.has('stage-off') ? false : clock.force.has('stage-on') ? true : STAGE_DEFAULT; };
  setStageMode(stageNow());
  // SCHED — FR5 C1's second cut (scene-legend.js, a pure move): the legendaries' wiring — a link's legendary waiting for the reveal + a tap, the lazy load, the sounds' warm-up, the drain + the dark city, the veil; reading this scene's state through getters
  const sceneLegend = createSceneLegend({ get canvas() { return canvas; }, get baker() { return baker; }, get bakeTones() { return bakeTones; }, get cam() { return cam; }, get clock() { return clock; }, get destroyed() { return destroyed; }, get DK() { return DK; }, get dpr() { return dpr; }, get forceSince() { return forceSince; }, get L() { return L; }, get laneKey() { return laneKey; }, get lastT9() { return lastT9; }, get legends() { return legends; }, set legends(v) { legends = v; }, get legendsLoading() { return legendsLoading; }, set legendsLoading(v) { legendsLoading = v; }, get legendWant() { return legendWant; }, set legendWant(v) { legendWant = v; }, get linkGoAt() { return linkGoAt; }, set linkGoAt(v) { linkGoAt = v; }, get linkTapAt() { return linkTapAt; }, set linkTapAt(v) { linkTapAt = v; }, get LK() { return LK; }, get LOADLOG() { return LOADLOG; }, get lookTones() { return lookTones; }, get neon() { return neon; }, get pageClock() { return pageClock; }, get people() { return people; }, get qp() { return qp; }, get remoteKey() { return remoteKey; }, get shownAt() { return shownAt; }, get skyline() { return skyline; }, get snd() { return snd; }, get speak() { return speak; }, get tier() { return tier; }, get TWS() { return TWS; }, get W() { return W; } });
  const { LINK_LEAD, dark, darkOf, darkReady, darkPump, drainCity, freeFront, fv, legendHeard, legendLayout, legendPow, legendSoon, legendSoundsWarm, linkGate, linkHeld, needLegends, neonLegendDim, sndPicks, veilFront, wetReflect } = sceneLegend;

  let linkTapAt = null, linkGoAt = null;

  // THE EVERYDAY SKY (Part 6a): the planes, the banner plane, skywriting + skytyping, the helicopter, the birds, balloons, the
  // drone show, the moon's + the aurora's art (screens/harbor/skyfx.js)
  // PART 6b — THE DIRECTOR (core/harbor-director.js): every heavy moment asks it before it starts — the spectacle budget per tier,
  // holidays > party > legendary > rare > routine; previews bypass it
  const director = createDirector();
  const sky = createSkyFx({ games, clock, qp, dim: (id, o) => signDim.set(id, o), allow: (id, kind) => director.may(id, kind) });   // (6b: sky messages dim the sign — the hook below)
  const skyAfterReveal = () => sky.afterReveal();   // (CITY F: tryReveal's own `sky` is the clouds' gate — this reaches the manager)
  sky.setTier(tier);
  // PART 6b — THE LEGENDARY SKY (screens/harbor/legends.js: the UFO abduction, the TR-3B + its jet chase) — LAZILY loaded: only on a
  // legendary night (core/harbor-legend.js#legendNight, a minute ahead), a preview (&force=ufo / tr3b) or the API (harbor().legend)
  let legends = null, legendsLoading = false, legendCheckAt = -1e9, legendWant = null;


  // 9a — THE BLACKOUT AUDIT: every light source's level as this frame drew it (harbor().lightAudit(); the TR-3B test checks them ALL)
  const AUD = {};
  // 9a — THE WEATHER's live state (weatherTick: core/harbor-weather.js) — declared early: the darkness reads it from the first look
  let WXS = null, wxTarget = null, wxTargetKey = '';
  // ATM-A — THE WIND AS ONE SYSTEM (core/harbor-wind.js): ONE state a frame — speed, side, level, the gust waves rolling from upwind —
  // that every reader shares: the crowns, the leaves, the rain + snow, the people, the smoke, the water, the papel picado
  let WF = windFrame(windInput({}), 0);
  let PWQ = 1;
  const stepPow = () => { if (!LB) return (PWQ = 1); const p = legendPow(W * 0.5, 'near', 210); if (p <= 0.05) PWQ = 0; else if (p >= 0.95) PWQ = 1; else if (Math.abs(p - PWQ) >= 0.3) PWQ = Math.round(p * 4) / 4; return PWQ; };
  let memGuard = null;   // (C4c: the memory guard's last verdict — memAll().guard, the LOAD log, the phone bench)
  let bench = null, benchHook = null, benchHold = false, benchPause = false;
  let coverPause = !!(typeof document !== 'undefined' && document.body && document.body.classList.contains('vl-covered'));
  const onCover = e => { coverPause = !!(e && e.detail); };
  window.addEventListener('vl-cover', onCover);   // (C4c: THE PHONE BENCH — &bench=1; SKY-B: its cool-down pauses the city)
  let LB = null, speakPw = false, raidPole = false, raidLit = new Set(), raidCue = new Set(), raidFrame = { R: null, spotAt: null };
  // 8b2 — THE RAID (core/harbor-raid.js): the night's raid (seeded by the date: the night after the bootleggers' delivery, a rare party
  // night) or the preview (&force=raid: one every 2½ min from the moment it's on) → its plan for this layout, kept 4 h after (the people's
  // reaction holds on their new paths — never the old ones popping back)
  const raidMemo = { key: '', plan: null }, raidDays = new Map();
  let raidSince = null, raidAtS = -1e9, raidRd = null;
  function raidPlanNow() {
    if (clock.force.has('no-raid') || !L || !L.crosswalk) return null;
    const nowS = clock.now() / 1000;
    let rd = null;
    if (clock.force.has('raid')) {
      // (Oct 25: a forced raid never STARTS under a legendary — its clock keeps moving back until the sky is clear; one already rolling finishes)
      const held = trafficHoldNow(); if (raidSince == null || (held && held.on && nowS - raidSince < 3)) raidSince = nowS - 2;
      rd = forcedRaid(nowS, raidSince, PT.on > 0.3 || clock.force.has('party'));
    }
    else {
      raidSince = null;
      if (Math.abs(nowS - raidAtS) > 2) {
        raidAtS = nowS; raidRd = null;
        if (LK.local && !LK.alwaysNight) for (const back of [0, 1]) {
          const dd = workDayOf(nowS - back * 86400, LK.local.off || 0);
          if (!raidDays.has(dd.key)) { raidDays.set(dd.key, raidEvening(dd.key, { off: LK.local.off || 0, seed: L.seed || 1924, day0: dd.day0 })); if (raidDays.size > 6) raidDays.delete(raidDays.keys().next().value); }
          const r0 = raidDays.get(dd.key); if (r0 && nowS >= r0.t0 - 20 && nowS < r0.t0 + RAID.cap) { raidRd = r0; break; }
        }
      }
      rd = raidRd;
    }
    if (rd && rd.key !== raidMemo.key) { raidMemo.key = rd.key; raidMemo.plan = raidPlan(rd, L); }
    const P = raidMemo.plan;
    return P && nowS < P.tEnd + 4 * 3600 && nowS > P.t0 - 30 ? P : null;
  }
  /** the raid's sounds on the city clock (once each): the far hand-crank siren as they come, the 1920s police cars' engines rolling by, the
   *  officer's whistle at the stop (soft + distant, through their slots — silent while empty) */
  function raidSounds(P, nowS) {
    if (!P || !S.motion) return;
    const cue = (id, at, fn) => { const k = `${P.key}|${id}`; if (nowS >= at && nowS < at + 3 && !raidCue.has(k)) { raidCue.add(k); if (raidCue.size > 40) raidCue.clear(); fn(); } };
    cue('siren', P.why === 'forced' ? Math.min(P.t0 - 5, raidSince + 2.2) : P.t0 - 5, () => snd.play('siren-1920s', { gain: 0.75, pan: -0.7 }));
    cue('cars', P.t0 + 0.5, () => snd.play('police-car-1920s', { gain: 0.9, pan: -0.5 }));
    cue('cars2', P.t0 + 6, () => snd.play('car-1920s-pass', { gain: 0.6, pan: -0.2 }));
    if (P.tStop != null) cue('whistle', P.tStop + 2.4, () => snd.play('police-whistle', { gain: 0.6, pan: -0.1 }));
    cue('siren2', P.tPast + 1, () => snd.play('siren-1920s', { gain: 0.45, pan: 0.75 }));
  }                 // (POLISH 4: this frame's blackout — legends.blackout(); the speakeasy's power hook held)
  // PART 8a — THE CITY SOUNDS (screens/harbor/sounds.js): the bed (water + the hum by the darkness) and every event's slot
  const snd = createCitySounds();
  const roadLight = createRoadLight();
  const crossLit = createCrossLight();   // (C4b: the crossing's pools + the stripes' lift, live at the lamps × the power)
  const leaves = createLeaves();                  // (8a: the trees' falling leaves / petals — live)             // (8a: THE IMPLIED ROAD's cars — light only, + their sound)
  // (the word's flags are read when it lights: THE PREVIEW PANEL changes them live)
  const spellOpts = () => [qp.get('text') || 'HELLO', { style: qp.get('style') || 'wipe', tower: qp.get('tower') || undefined }];
  let dbgFadeIn = 0; let spellBy = null;                             // who lit the current word: 'force' | an event's seed
  let raf = 0, last = 0, lastRaf = 0, running = false, destroyed = false, t0 = performance.now(), drawnPerf = 0;
  const liveMe = () => running; LIVE.add(liveMe);
  let rafStamp = -1, loopDup = 0;          // (LOAD FIX 5: two frame callbacks in ONE animation frame = two loops — counted, the guard fails on one)
  const up = onScreenSince();
  let drawn = 0, fastUntil = 0, fastWhy = '';      // BATTERY: the frames actually drawn; what keeps the city at 60 fps right now
  let shownClock = null;                   // (9c: the city's clock at THE REVEAL — a preview forced at the load starts here, not under the curtain)
  const heldBy = {};                        // (LOAD FIX 2: what held the reveal once its gates were open: first–last ms + how many frames)
  const heldAt = why => { const t = Math.round(performance.now() - t0), h = heldBy[why] || (heldBy[why] = [t, t, 0]); h[1] = t; h[2]++; };
  const gateAt = {};                        // (LOAD FIX 2: when each of the reveal's gates first opened — ms since the scene's start)
  let shownAt = -1;                         // THE REVEAL (FP3a): when the city was let in — its first bake ready, the viewport settled
  let fadeT0 = -1;                          // (THE LOAD FIX: the city's own 900 ms fade-in starts here — 900 ms early when the boot screen covers the reveal)
  // POLISH 5 — THE LOAD LOG (core/harbor-loadlog.js; &debug=1 → the 'load' strip; harbor().loadLog): every change to the picture from
  // the first frame to 15 s after the reveal, each with its cause (a resize's sizes before → after, a re-layout, a bake, a tier step,
  // the weather landing, the clouds, the sky, the fonts, the dock's rects)
  const LOADLOG = createLoadLog(t0);
  if (clock.tzNote) { const z = clock.tzNote; LOADLOG.add('note', `&tz= ${z.bad}: "${z.shown}" → ${z.tz}`); reportError(new Error(`a time zone Intl would reject (${z.bad}): "${z.shown}" → ${z.tz}`), 'bad tz'); }
  const vpSize = () => { const vv = window.visualViewport; return `win ${innerWidth}×${innerHeight}${vv ? ` vv ${Math.round(vv.width)}×${Math.round(vv.height)}@${Math.round(vv.offsetTop)}` : ''} scr ${screen.width}×${screen.height}`; };
  let vpLast = '', wxSig = '', wxKindLast = '', wxChangedAt = -1e9, extrasIn = false, cloudPlans = 0, cloudCuts = 0;
  // (a change the weather brought after the reveal blends SLOWLY: the bakes, the sky + the clouds over WX_BLEND ms — never a jump)
  const WX_BLEND = 6000, WX_WAIT = 2500;
  let fadeMs = 1200, skyPrev = null, skyFadeFrom = -1, skyFadeMs = 1500;
  let thinK = 0, thinBox = null;                 // (POLISH 5: the clouds over a sky message thin out while it is up)
  const wxRecent = () => performance.now() - wxChangedAt < 12000;
  // FP3a — THE LOAD GATE: dark until the first full frame is ready (the bake + lit windows, no resize for 400 ms, the fonts) → S.onReveal; never later than REVEAL_MAX (docs/harbor.md)
  const LOAD_WIN = 2500, REVEAL_MAX = 4500;
  // THE SCHOOL-BOOK FIX — NEVER REVEAL UNBAKED (the owner, Dec 8): a late reveal waits for the FIRST BAKE (the city + its lit windows) — the boot
  // screen / the held picture stays up meanwhile; only a truly stuck bake reveals unbaked, at REVEAL_HARD ms on screen (named in the load log).
  // A school Chromebook (2 cores, 6×) revealed at 5.7 s with bakes 0: every frame drawn live, 100 – 830 ms, while the late pieces loaded too.
  const REVEAL_HARD = 20000;
  const firstBaked = () => baker.bakes >= 1 && litBaker.bakes >= 1;
  // (THE CITY POLISH PASS — THE SCHOOL CHROMEBOOKS: a LATE reveal with the FIRST bake (the city or its lit windows) still on its way showed the
  //  city and then ran the bake's last big step in the first frames after it — an 850–920 ms frame at 4× CPU on software graphics (a weak
  //  laptop's), 3 late reveals of 3. The first bakes now finish under the boot screen (≤ REVEAL_MAX + 2 s, like the other holds — then late as before))
  const firstBakeDue = () => baker.bakes < 1 || litBaker.bakes < 1 || (baker.bakes <= 1 && baker.pending) || (litBaker.bakes <= 1 && litBaker.pending);
  const NET_LET_GO_MS = 5000, PAGE_LATE_MS = 6500;
  const pageOnScreen = fallback => { try { const b = typeof window !== 'undefined' && window.__boot; const v = b && typeof b.onScreen === 'function' ? Number(b.onScreen()) : NaN; return Number.isFinite(v) ? v : fallback; } catch { return fallback; } };
  let lastGates = null, lastGatesOn = 0;
  // (CITY PART 1: THE BOOT HANG row names each gate)
  if (typeof window !== 'undefined' && window.__boot && window.__boot.gates) window.__boot.gates(() => {
    if (shownAt >= 0) return `revealed at ${Math.round(shownAt - t0)} ms of the scene (${revealWhy})`;
    const names = ['bake', 'fonts', 'wx', 'sky', 'panel', 'songs', 'folk', 'board'];
    const a = weatherAsk();
    return `${names.map(k => (gateAt[k] != null ? `${k} ${gateAt[k]}` : `${k} CLOSED`)).join(' · ')} · the scene ${Math.round(lastGatesOn)} ms on screen${a ? ` · wx asked: ${a.status ? `HTTP ${a.status}` : a.err ? `failed (${a.err})` : 'waiting'}${a.ms != null ? ` in ${a.ms} ms` : ''}` : ' · wx not asked yet'}${lastGates ? '' : ' · no frame has tried the reveal yet'}${loopLine()}`;
  });
  // (THE BOOT HANG PASS: the loop's own state in the row — a frame that never came, frames that failed, a timer that drove them; read in a
  //  try: a constructor that stopped before these were made says so)
  const loopLine = () => { try { return ` · the loop: ${running ? 'running' : failStop ? 'STOPPED (failed frames)' : 'stopped'} · ${rafCbN} frame callbacks${rafCbN ? ` (the last ${Math.round(performance.now() - rafCbAt)} ms ago)` : ''} · ${drawn} drawn${failedN ? ` · ${failedN} FAILED` : ''}${timerN ? ` · ${timerN} timer frames (${timerRuns}×)` : ''} · restarts ${loopLog.restarts}${loopLog.restarts ? ` (last: ${loopLog.why})` : ''}`; } catch { return ' · the loop: NOT BUILT (the scene stopped inside its constructor)'; } };
  // THE LOAD FIX — ONE CAMERA ON SCREEN: a camera change after the reveal holds the last frame AS SEEN over the city until the new camera is baked, then CUTS (docs/harbor.md "THE LOAD FIX")
  const HOLD_MAX = 4000;
  let heldStart = false;                    // (CITY G: this scene began under the last scene's picture — see `kept`)
  const copyOf = cv => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; safeCtx(c, { alpha: false }).drawImage(cv, 0, 0); return c; };
  /** CITY G: the city as seen now, half size → `kept` (the title going away: a game / a menu on top) */
  function keep() { if (kept) freeCanvases(kept.pic); kept = null; try { const host = canvas.parentElement, full = shownAt >= 0 && W && !away ? (holdOn ? holdCv : holdShoot()) : null; if (full && full.width) kept = { pic: halfOf(full === holdCv ? copyOf(holdCv) : full), w: host.clientWidth, h: host.clientHeight, at: Date.now() }; } catch { kept = null; } }
  let holdCv = null, holdOn = false, holdAt = -1, holdShot = null, holdN = 0, holdUp = null;
  let pinT = null;                         // (THE LOAD FIX: a resize pin's transform — { x, y, s } — while the city's frame is pinned)
  /** the city's layer NOW as ONE picture → a canvas the size of the layer's box (at the city's dpr): the main canvas as CSS shows it (pinned:
   *  its own box; else its cover-fit from the bottom middle); every layer placed in the city's frame (the crisp lettering, a sky overlay —
   *  inline px) mapped the SAME way, so a box that changed a moment before the pin never splits them; a full-box layer by its own fit */
  function holdShoot() {
    const host = canvas.parentElement; if (!host || !canvas.width || !W || !H) return null;
    const hw = host.clientWidth, hh = host.clientHeight, k = canvas.width / W;
    if (!(hw > 0 && hh > 0)) return null;
    const out = document.createElement('canvas'); out.width = Math.round(hw * k); out.height = Math.round(hh * k);
    const x = safeCtx(out, { alpha: false }); if (!x) return null;
    x.fillStyle = '#03040b'; x.fillRect(0, 0, out.width, out.height);
    const fit = (r, iw, ih) => { const sc = Math.max(r.width / iw, r.height / ih), dw = iw * sc, dh = ih * sc; return { x: r.left + (r.width - dw) / 2, y: r.top + (r.height - dh), w: dw, h: dh }; };
    const hr = host.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
    const M = canvas.style.width ? { x: cr.left, y: cr.top, w: cr.width, h: cr.height } : fit(cr, W, H);   // (the city's frame W×H → the screen)
    const sx = M.w / W, sy = M.h / H;
    const layers = [];
    [...host.querySelectorAll('canvas')].forEach((cv, i) => { if (cv === holdCv || !cv.width || !cv.height) return; const cs = getComputedStyle(cv); if (cs.display === 'none' || cs.visibility === 'hidden') return; const op = +cs.opacity; if (!(op > 0.01)) return; const z = parseInt(cs.zIndex, 10); layers.push({ cv, op, z: Number.isFinite(z) ? z : 0, i, framed: cv !== canvas && /px$/.test(cv.style.width || '') }); });
    layers.sort((a, b) => (a.z - b.z) || (a.i - b.i));
    for (const Ly of layers) {
      let d;
      if (Ly.cv === canvas) d = M;
      else if (Ly.framed) { const l = parseFloat(Ly.cv.style.left) || 0, t = parseFloat(Ly.cv.style.top) || 0; d = { x: M.x + l * sx, y: M.y + t * sy, w: parseFloat(Ly.cv.style.width) * sx, h: parseFloat(Ly.cv.style.height) * sy }; }
      else { const r = Ly.cv.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; d = fit(r, Ly.cv.width, Ly.cv.height); }
      x.globalAlpha = Ly.op;
      try { x.drawImage(Ly.cv, (d.x - hr.left) * k, (d.y - hr.top) * k, d.w * k, d.h * k); } catch { /* a lost context: the rest still make the picture */ }
    }
    x.globalAlpha = 1;
    return out;
  }
  /** a camera change after the reveal: the picture on screen held over the city until the new camera is baked */
  function holdStart(why, shot) {
    const host = canvas.parentElement; if (!host) return;
    if (holdOn) { holdAt = performance.now(); holdUp = onScreenSince(); if (shot) shot.width = shot.height = 0; LOADLOG.add('hold', `still held (${why})`); return; }   // (a second change inside a hold: the first picture stays)
    const pic = shot || holdShoot(); if (!pic) return;
    unpinResize();   // (the held picture covers the layer: CSS's own cover-fit shows the canvas the way the pin did)
    if (!holdCv) { holdCv = document.createElement('canvas'); holdCv.className = 'hc-hold'; holdCv.setAttribute('aria-hidden', 'true'); Object.assign(holdCv.style, { position: 'absolute', left: '0px', top: '0px', pointerEvents: 'none', zIndex: '6' }); }
    holdCv.width = pic.width; holdCv.height = pic.height;
    const x = safeCtx(holdCv, { alpha: false }); if (x) { x.globalCompositeOperation = 'copy'; x.drawImage(pic, 0, 0); x.globalCompositeOperation = 'source-over'; }
    pic.width = pic.height = 0;
    Object.assign(holdCv.style, { opacity: '1', display: '' });
    if (holdCv.parentElement !== host) host.append(holdCv);
    holdOn = true; holdAt = performance.now(); holdUp = onScreenSince(); holdN++;
    // (under the held picture nothing crossfades: the stale bake + a running crossfade settle at once, the new one swaps straight in)
    if (fadeFrom >= 0) { fadeFrom = -1; if (!baker.pending) baker.settle(); }
    if (litFadeFrom >= 0) { litFadeFrom = -1; if (!litBaker.pending) litBaker.settle(); }
    LOADLOG.add('hold', `the picture held over the new camera (${why})`);
  }
  /** per frame (before the layers draw): the new camera baked (the city + its lit windows) + the size settled → the held picture goes in
   *  THIS frame, the one that draws the new camera — a CUT, the desktop re-fit's own (any dissolve between two cameras IS two copies) */
  function holdTick(now) {
    if (!holdOn) return;
    const ready = !baker.pending && !wantBake && !wantBuild && !resizeT && now - lastResizeAt > 400 && bakeCamShown === camSig && !litBaker.pending && !!L && lightKey() === litBaker.key && fadeFrom < 0 && litFadeFrom < 0 && (!people.ready || people.ready()) && sceneHoliday.xmasReady();   // (THE SCHOOL-BOOK FIX: + a staged crowd in + the Christmas pieces' pictures — a return's first frame has them all)
    const held = holdUp ? holdUp() : now - holdAt;
    if (shownAt < 0 ? held < REVEAL_MAX + 4500 : !ready && held < HOLD_MAX) return;   // (CITY G: a held start lets go only after the reveal)
    holdOn = false; backHeld = false;
    if (holdCv) { holdCv.style.display = 'none'; holdCv.width = holdCv.height = 0; }
    LOADLOG.add('hold', `let go after ${Math.round(held)} ms on screen${ready ? '' : ' (the safety)'} · the new camera in one frame`);
  }

  // LOAD FIX 5 — THE BOX GATE: is the city BUILT for the box it is shown in? — every path asks it, ONE answer: onResize → build → layout → holdStart (docs/harbor.md "THE BOX GATE")
  let boxSeen = null;                      // the canvas's box as last read — { w, h (pt), styled } (the observer's, or a look's)
  const boxOff = () => !!(boxSeen && boxSeen.styled && W && (Math.abs(Math.max(320, boxSeen.w) - W) >= 0.5 || Math.abs(Math.max(320, boxSeen.h) - H) >= 0.5));
  /** read the box (the layer's rect given — the observer's contentRect / a look's own read): never in a frame, never while pinned */
  function boxRead(hw, hh) { const r = canvas.getBoundingClientRect(); boxSeen = { w: r.width, h: r.height, styled: Math.abs(r.width - hw) < 0.5 && Math.abs(r.height - hh) < 0.5 }; }
  /** the gate: the city not built for its box and no re-fit on its way → the ONE re-fit path → true */
  function boxCheck(why) {
    if (destroyed || !boxOff() || resizeT || wantBuild) return false;
    LOADLOG.add('box', `the city's box ${Math.round(boxSeen.w)}×${Math.round(boxSeen.h)} ≠ built ${Math.round(W)}×${Math.round(H)} (${why}): re-fit`);
    onResize();
    return true;
  }
  /** the box as it is NOW (one layout read: the once-a-second look, a return to the screen — never in a frame), then the gate */
  function boxLook(why) {
    const host = canvas.parentElement; if (!host || destroyed || !W) return false;
    if (canvas.style.width || host.style.transform) return false;   // (a pinned frame: its re-fit is already on its way)
    const r = host.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
    boxRead(r.width, r.height);
    return boxCheck(why);
  }

  // FR7 FIXES A — THE LOST LOOK: a lost context / a blank sentinel on a return → the dark held, the city re-painted through THE ONE RE-FIT PATH (docs/harbor.md "THE LOST LOOK")
  const LOST_GAP_MS = 5000;
  let sentinel = null, lostAt = -1e9;
  const lostLog = { n: 0, why: '', at: 0, checks: 0 };
  /** the sentinel: an opaque pixel near the bottom middle of a finished bake (the ground / the quay — painted in every look). Read as the window BLURS
   *  (before anything can be lost), never by the once-a-second look: reading a fresh bake back waits for everything the GPU still owes (320 ms at 4× CPU) */
  function pickSentinel() {
    if (baker.pending || fadeFrom >= 0 || holdOn) return;
    if (sentinel && sentinel.bakes === baker.bakes) return;
    sentinel = null;
    for (const name of ['near', 'road', 'stage', 'harbor', 'far']) {
      const g = baker.group(name); if (!g || !g.ready || !g.cur || !g.cur.width || !g.cur.height) continue;
      const x = Math.floor(g.cur.width / 2), y = g.cur.height - 2;
      try { const d = safeCtx(g.cur).getImageData(x, y, 1, 1).data; if (d[3] > 200) { sentinel = { name, cv: g.cur, x, y, bakes: baker.bakes }; return; } } catch { /* a lost context reads nothing */ }
    }
  }
  /** the sentinel still painted? (false = its pixel reads blank — the backing store went) */
  function sentinelLost() {
    if (!sentinel) return false;
    const g = baker.group(sentinel.name); if (!g || g.cur !== sentinel.cv || baker.bakes !== sentinel.bakes) return false;
    try { return safeCtx(g.cur).getImageData(sentinel.x, sentinel.y, 1, 1).data[3] < 10; } catch { return true; }
  }
  /** the look itself (a return, a lost event): never before the reveal (the boot paints everything anyway), never in a frame */
  function lostLook(why) {
    if (destroyed || shownAt < 0 || !W || document.visibilityState !== 'visible') return false;
    lostLog.checks++;
    const lost = anyLost() ? 'a context lost' : sentinelLost() ? 'the bake read blank' : '';
    if (!lost) return false;
    const now = performance.now();
    if (now - lostAt < LOST_GAP_MS) return false;
    lostAt = now; lostLog.n++; lostLog.why = `${lost} (${why})`; lostLog.at = Math.round(now);
    LOADLOG.add('lost', `${lost} (${why}): the dark held, the city re-painted through the one re-fit path`);
    sentinel = null;
    if (!holdOn && canvas.width && canvas.height) { const pic = document.createElement('canvas'); pic.width = canvas.width; pic.height = canvas.height; const x = safeCtx(pic, { alpha: false }); x.fillStyle = '#05060c'; x.fillRect(0, 0, pic.width, pic.height); holdStart(`a lost canvas — ${lost}`, pic); }
    skyKey = ''; lookAt = 0; skyMix.sky = null;           // (the sky + its merged stars painted again)
    wantBuild = `a lost canvas (${lost})`;               // (the frame: measure → build → layout → the bakers re-planned: everything re-baked)
    reportLost(`the city: ${lost}`);
    return true;
  }
  // FIXES R2 — AWAY, LIGHT: hidden → the last frame kept at half size, the bakes zeroed AT the hide; back → THE HOLD + THE ONE RE-FIT PATH (docs/harbor.md "AWAY, LIGHT")
  let away = null;
  const awayLog = { n: 0, freedMb: 0, keptMb: 0, backMs: 0, at: 0 };
  function awayFree() {
    if (destroyed || shownAt < 0 || !W || away || document.visibilityState === 'visible') return;
    const mb0 = canvasMb().mb;
    let pic = null;
    const full = holdOn ? null : holdShoot();
    if (full) pic = halfOf(full);
    baker.free(); litBaker.free();
    for (const m of Object.values(merged)) { m.cv.width = m.cv.height = 0; m.ok = false; }
    // (+ the main canvas, the sky + its merged copy: build() + paintSky() size them again on the return, under the held picture)
    for (const c of [canvas, skyCv, skyPrev, skyMix.cv]) if (c) { c.width = 0; c.height = 0; }
    skyMix.sky = null; skyFadeFrom = -1;
    sentinel = null; fadeFrom = -1; litFadeFrom = -1;
    // (CITY G: + the art the return's layout rebuilds anyway — the stars, the wheel, the water, the sign's halo + its dressing)
    stars.destroy(); wheel.destroy(); water.destroy(); if (dress && dress.free) dress.free();   // (THE BOOT CLEANUP: the sign's halo is KEPT — ~0.9 MB; made again at every return its blur was the first frame's biggest piece)
    // (THE CANARY: the bakes' sentinel is gone with them — one opaque pixel on a tracked 1×1 canvas tells the return whether iOS discarded the
    //  page's canvases meanwhile (FR7 FIXES A's blank city): read blank → every cache-holder hears reportLost and re-draws its own art)
    const canary = document.createElement('canvas'); canary.width = canary.height = 1; { const x = safeCtx(canary); x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1); }
    away = { at: performance.now(), pic, canary };
    awayLog.n++; awayLog.at = Math.round(performance.now()); awayLog.keptMb = canvasMb().mb; awayLog.freedMb = +(mb0 - awayLog.keptMb).toFixed(1);
    LOADLOG.add('away', `hidden: ${awayLog.freedMb} MB of bakes freed, ${awayLog.keptMb} MB kept (the picture ${pic ? `${pic.width}×${pic.height}` : 'none'})`);
  }
  let backHeld = false;   // (the held picture is a return's)
  function awayBack(why) {
    if (!away || destroyed) return false;
    const a = away; away = null;
    awayLog.backMs = Math.round(performance.now());
    let wiped = false;
    try { wiped = safeCtx(a.canary).getImageData(0, 0, 1, 1).data[3] < 10; } catch { wiped = true; }
    a.canary.width = a.canary.height = 0;
    if (a.pic) holdStart(`back from away (${why})`, a.pic);
    backHeld = holdOn; if (wiped) haloSp = null;
    if (wiped) { lostLog.n++; lostLog.why = `the canvases discarded while away (${why})`; lostLog.at = Math.round(performance.now()); lostAt = performance.now(); reportLost('the city: the canvases discarded while away'); }
    skyKey = ''; lookAt = 0; skyMix.sky = null;
    wantBuild = `back from away (${why})`;
    LOADLOG.add('away', `back (${why}): the picture held, the city re-baked under it${wiped ? ' — the canary read blank: every layer told (reportLost)' : ''}`);
    return true;
  }
  const offLost = onCanvasLost(why => { if (/lost|restored/.test(why) && !/^the city/.test(why) && document.visibilityState === 'visible') setTimeout(() => lostLook(why), 0); });

  let lastResizeAt = -1e9, wantBuild = false, wantStep = null, revealWhy = '';
  const stepWhy = [];
  let fadeFrom = -1;                        // the crossfade of a re-bake
  const frames = [], costs = [];
  let cool = 0, nowT = 0, knockAt = -1e9, knocks = 0;
  let safeTopV = 0, safeBotV = 0;
  const S = { wave: 0, lit: 0, bill: 0, logo: 0, logoRect: null, motion: 1 };
  // the sky modules City 1.0 shared with the Harbor (harbor/stars, fx, sun, rainbow, fireworks-2d — moved in by CITY 1.0 OUT)
  const stars = createStars();
  const fx = createFx();
  const sun = createSun({ look: 'harbor' });
  const clouds = createClouds();
  const dayfx = createDayFx();
  const chimneys = createChimneys();
  const bow = createRainbow({ harbor: true });   // (6b: the Harbor's own fit — core/rainbow.js#bowGeometry's o.harbor)
  const fw = createFireworks({ onBurst: e => { PT.swell = Math.min(1, PT.swell + 0.55); PT.bursts++; if (S.onBurst) S.onBurst(e); } });   // (the district's 2D fireworks: the fallback when the GPU engine can't start)
  // PART 10 — THE FIREWORKS: scene-fireworks.js (PERF-B — FR5 C1's first cut, a pure move): the night's shows + the previews, the sign
  // joining the show, the crowd's view, the sounds on the clock, the GPU layer's tick — reading this scene's state through getters
  const sceneFw = createSceneFireworks({ get L() { return L; }, get LK() { return LK; }, get cam() { return cam; }, get camSig() { return camSig; }, get skyline() { return skyline; }, get W() { return W; }, get H() { return H; }, get HZ() { return HZ; }, get WF() { return WF; }, get WXS() { return WXS; }, get tier() { return tier; }, get lastDt() { return lastDt; }, get shownAt() { return shownAt; }, get legends() { return legends; }, get occMemo() { return occMemo; }, get PT() { return PT; }, get S() { return S; }, get snd() { return snd; }, get water() { return water; }, get canvas() { return canvas; }, get clock() { return clock; }, get heliOcc() { return heliOcc; }, get forceAtOf() { return forceAtOf; }, get legendForPeople() { return legendForPeople; }, get partyDeckNow() { return partyDeckNow; }, get radioFw() { return () => (champ ? [...radioScene.fw(), ...champ.fw()] : radioScene.fw()); } });
  const fwx = sceneFw.fwx, fwState = sceneFw.state, fwTick = sceneFw.tick, fwCrowd = sceneFw.crowd, fwHold = sceneFw.hold, fwNightOf = sceneFw.nightOf, fwPlan = sceneFw.plan;
  const bc = createBeatClock();
  const hbeat = createHarborBeat(Math.random());     // NEON PASS 5: THE BEAT (the song's grid + the kicks heard: core/harbor-beat.js)
  const safety = createSafety();                     // 8b1: THE SAFETY RULE — punch only on a confirmed lead, else a gentle breath
  const punchHist = new Float32Array(64); let punchI = 0;   // (the punch over the last ~1 s: the show's ripple reads it late across the skyline)
  const PT = { on: 0, ramp: 0, energy: 0, phase: 0, breath: 0.5, beat: false, bar: 0, swell: 0, wave: null, name: null, bursts: 0, finaleDone: '', finaleForced: false, lastHour: null, wasOn: false };
  const NOOP = () => {};
  let wfx = { resize: NOOP, sky: NOOP, fogLayer: NOOP, flash: NOOP, flashNow: () => 0, moonVeil: () => 1, debug: () => ({}), destroy: NOOP };
  // 9a — THE RAIN is the Harbor's own now (rainfx.js: depth, the wind's slant, lit by the tubes + the lamps, rings + splashes)
  const rain = createHarborRain();
  const snowfall = createSnowfall();
  const galeSea = createGaleSea();   // (WSP — THE GALE's SEA: the whitecaps, the swell, the spray — galesea.js)
  const winterFolk = createWinterFolk();   // (9b: the doorman's shovel, the shoveller, the snowball fight, the slip)
  const winterSound = () => { if (clock.force.has('no-snow')) return {}; const lie = SN.stage !== 'none' ? Math.min(1, SN.cover * 1.2) : 0; const a = lie || clock.force.has('shovel') ? winterActs(LK.local, SN.stage !== 'none' ? SN : { stage: 'fresh', cover: 1, age: 0 }, { force: clock.force, falling: WXS ? WXS.snow : 0 }) : null; return { snowLie: lie, shovel: a && (a.shovel || a.shoveller) ? 1 : 0, shovelPan: a && a.shovel ? -0.55 : 0 }; };       // (9b: the Harbor's own falling snow, lit by the neon + the lamps; the awning's slab)
  // 9a — THE LIGHTNING (lightning.js: inside the deck + a bolt behind the skyline; capped, never a white screen) → the thunder after it
  const zap = createLightning({ onStrike: ev => { const r = snd.thunder(ev); if (S.onFlash) S.onFlash(ev); return r; }, seed: qp.has('zapseed') ? Number(qp.get('zapseed')) : null });   // (ATM-C: → { lead, second } — the flash on the take's crack; &zapseed=N: a test's storm the same every run)
  const lightningFlash = () => zap.flash();
  const waterFog = createWaterFog();      // (9a: the fog lying on the harbor)
  const stormDeck = createStormDeck();    // (ATM-B: THE STORM DECK — the low heavy base + the cumulonimbus towers, lit from inside)
  let stormK = 0, stormT = null;
  // CITY CONTROLS A — THE RADIO's LIGHTNING (the timetable's radio.lightning): a storm cell rolls in over a clear sky from upwind (the deck,
  // `rollIn` s), 1–3 CLOSE strikes on the spire (the city's rod) at the flash pacing's own gaps (never a strobe), then it rolls away; in a
  // real storm the deck is there already — just the strikes. { t0, t1 (clock s), times: [s], done }
  let radioStorm = null;
  function radioStrike(atClock, o = {}) {
    const K = knob('radio.lightning'), r = rngFrom(hashString(`zap|${o.seed || atClock}`)), t0 = atClock / 1000, n = K.strikes[0] + Math.floor(r() * (K.strikes[1] - K.strikes[0] + 1)), times = [];
    let t = t0 + K.firstAt; for (let i = 0; i < n; i++) { times.push(t); t += K.between[0] + r() * (K.between[1] - K.between[0]); }
    radioStorm = { t0, t1: t0 + K.len, times, done: 0, away: Math.max(times[times.length - 1] + 2, t0 + K.len - K.rollAway) };
    return true;
  }
  const radioStrikeStop = () => { radioStorm = null; };
  // SCHED — FR5 C1's cut (scene-weather.js, a pure move): the weather's sources (live / held / the climate), the ice's edges, the snow + rain envs, THE SWAY (the trees + the wind's layer), weatherTick — WXS / WF stay here, set through the ctx (THE WIND IS ONE STATE: WF is still made once a frame by scene.js's weatherTick path)
  const sceneWeather = createSceneWeather({ get AUD() { return AUD; }, get baker() { return baker; }, get cam() { return cam; }, get camSig() { return camSig; }, get clock() { return clock; }, get clouds() { return clouds; }, get cloudSetKey() { return cloudSetKey; }, set cloudSetKey(v) { cloudSetKey = v; }, get destroyed() { return destroyed; }, get DK() { return DK; }, get dpr() { return dpr; }, get extrasIn() { return extrasIn; }, set extrasIn(v) { extrasIn = v; }, get frost() { return frost; }, set frost(v) { frost = v; }, get H() { return H; }, get HZ() { return HZ; }, get L() { return L; }, get lampLevels() { return lampLevels; }, get laneKey() { return laneKey; }, get lastT9() { return lastT9; }, get legendPow() { return legendPow; }, get lightningFlash() { return lightningFlash; }, get LK() { return LK; }, get LOADLOG() { return LOADLOG; }, get lookAt() { return lookAt; }, set lookAt(v) { lookAt = v; }, get neon() { return neon; }, get rain() { return rain; }, get remoteKey() { return remoteKey; }, get S() { return S; }, get shownAt() { return shownAt; }, get signLive() { return signLive; }, get SN() { return SN; }, get snowDt() { return snowDt; }, get speak() { return speak; }, get swayDbg() { return swayDbg; }, set swayDbg(v) { swayDbg = v; }, get swayGeo() { return swayGeo; }, set swayGeo(v) { swayGeo = v; }, get swayKey() { return swayKey; }, set swayKey(v) { swayKey = v; }, get tier() { return tier; }, get W() { return W; }, get water() { return water; }, get WF() { return WF; }, set WF(v) { WF = v; }, get wfx() { return wfx; }, set wfx(v) { wfx = v; }, get wxOut() { return wxOut; }, get wxHeld() { return wxHeld; }, set wxHeld(v) { wxHeld = v; }, get wxRevealed() { return wxRevealed; }, get WXS() { return WXS; }, set WXS(v) { WXS = v; }, get wxTarget() { return wxTarget; }, set wxTarget(v) { wxTarget = v; }, get wxTargetKey() { return wxTargetKey; }, set wxTargetKey(v) { wxTargetKey = v; } });
  const { climateNow, extrasT, fogD, glassWx, iceEdgesNow, iceFx, lastWet, liveKp, liveWhy, rainEnv, rainHaze, rainLights, snowEnv, swayCut, swayLayer, swayPlan, swayTrees, weatherTick, wetGround, wxNow, wxSourceNow } = sceneWeather;

  const still = createStill();            // (PROM: the two benches live + sharp, sorted with the walkers — still.js)
  const cabStand = createCabStand();      // (PROM: the cab stand's taxi on the front street while the dock rests — cabstand.js)

  const vigLayer = createVignetteLayer();   // (SKY-B: the vignette on the page — foreground.js#createVignetteLayer)
  const crisp = createCrisp();   // (9c: THE CRISP LAYER — lettering at the phone's full dpr: crisp.js)   // (9a: the weather on the NEON sign's tubes + the dock / corner buttons' glass — small overlay canvases)
  let frost = { resize: NOOP, pane: NOOP, debug: () => ({}), destroy: NOOP };

  // SP3 — THE WEATHER'S SOURCE IS DECIDED ONCE, BEFORE THE REVEAL (the owner's load log: the city flipped from the live clouds to the
  // seeded fallback 0.48 s after it showed — the saved answer went stale under it): live / cached / seeded at the reveal; after it the
  // last answer is HELD (up to 3 h) until a new one arrives — a new answer that differs blends slowly (stepWeather), never a fall-back
  let wxHeld = null, wxRevealed = false;
  // THE STALL FIX PASS — THE WEATHER's BUDGET ON A SLOW MACHINE (the Dec 11 ChromeOS row: "every gate waited on the weather" — its answer landed
  //  2.2 s in, then a re-bake for the look it brought held the boot screen to 4.9 s): on a WEAK device an answer that lands AFTER the budget
  //  (WX_WAIT, from the scene's start) while the city is still under its boot screen stays OUT of the look (scene-weather.js#wxNow → the look it had)
  //  until the reveal's first seconds are over (LOAD_WIN after it) — no re-bake holds the reveal for it; then it comes in as any later change does
  //  (the sky's own blend). A cached answer, an answer in time, a phone, a preview or a forced weather: as before. &force=no-wx-budget = the old way.
  const wallT0 = Date.now();
  let wxLate = null;   // (null: not decided yet · true: a late answer held out · false: none held)
  function wxOut(lw) {
    if (wxLate === false) return false;
    if (wxLate === null) {
      if (!weak || shownAt >= 0 || clock.force.has('no-wx-budget') || !(lw.got > wallT0 + WX_WAIT)) { wxLate = false; return false; }
      wxLate = true; LOADLOG.add('wx', `the answer came ${Math.round(lw.got - wallT0)} ms in — past its ${WX_WAIT} ms budget on a slow machine: the city reveals on the look it has, the weather comes in after`);
    }
    if (shownAt >= 0 && performance.now() - shownAt > LOAD_WIN) { wxLate = false; lookAt = 0; LOADLOG.add('wx', 'the late answer comes in now (the reveal\'s first seconds are over)'); return false; }
    return true;
  }

  // CITY 2.0 MUSIC (core/city.js): the music follows THIS clock — the scene's own, so the preview panel's time jumps + speeds move it too —
  // the weather it shows (the sun's place) and the flags it runs on (&mood=)
  const SHOW_FORCES = ['party', 'neon-party', 'finale', 'fireworks-party', 'drones', 'dance', 'strings-party', 'beams'];
  setCityClock({ now: () => clock.now(), tz: () => clock.tz, wx: () => wxNow(), q: k => qp.get(k), show: () => (!clock.force.has('no-party') && SHOW_FORCES.some(f => clock.force.has(f)) ? 'party' : null),
    speed: () => clock.speed || 1, partyDeck: () => partyDeckNow(), partyLine: () => partyLineNow(), stationsOff: () => clock.force.has('no-stations'),   // (SKY-B: the radio stations' A/B)
    streetParty: () => { const sp = people && people.party ? people.party() : null; return sp ? { brk: sp.brk ? { id: sp.brk.id, kind: sp.brk.kind, s0: sp.brk.s0, s1: sp.brk.s1, song: sp.brk.song || null } : null, k: sp.k || 0 } : null; },
    // (the TR-3B's TAPE STOP bends THIS phone's own song element: while a legendary is due or heard, the party's song stays on it)
    musicHold: () => { try { const o = legends ? legends.listen() : null; return !!(o && o.kind === 'tr3b') || legendSoon(); } catch { return false; } } });
  function partyLineNow() {
    if (clock.force.has('no-party-sync')) return null;   // (A/B: each phone's own party songs, as before NIGHT-C — the breaks keep the deck)
    const dance = clock.force.has('dance') && !clock.force.has('no-dance');
    return partyTimeline(clock.now() / 1000, { off: LK && LK.local ? LK.local.off : 0, seed: (L && L.seed) || 1924, partyForced: !clock.force.has('no-party') && (clock.force.has('party') || clock.force.has('dance') || clock.force.has('finale') || clock.force.has('fireworks-party')),   // (PART 10: a party show's preview plays the deck its bursts are synced to)
      forceDanceAt: dance ? forceAtOf('dance') : null, noDance: clock.force.has('no-dance') });
  }
  let LK = skyLook(clock.now(), clock.tz, { alwaysNight: !!settings.alwaysNight, wx: wxNow() }), lkMs = clock.now();
  // PART 11a-1 — THE HOLIDAY (core/harbor-holiday.js, PURE): what the city is dressed for now (HS), what of it shows (HP), the holiday
  // light rules (HR) — refreshed with the look; every holiday piece reads these (the sign's dressing, the steps, the windows, the people)
  let HS = holidayAt(null), HP = null, HR = lightRules(HS), HL = null, duskH = 17.6, duskDay = '', wheelWant = 'city', beamWant = 'null', stringsWant = null;
  // 11a-2 — BLACK FRIDAY + THE FIRST OF CHRISTMAS (core/harbor-xmas.js): the day's state; the tree stand LATCHED like the big pieces;
  // the strings' switch-on eased
  let XP = xmasPrelude(null), treeHeld = null, xlK = 0, xlS = -1;
  const XLO = { lit: 0, dark: 0, runs: 0 }, XL_FADE = knob('xmas.ramp').fadeS * 1000;   // (THE CHRISTMAS RAMP: one options object, kept)
  let bigHeld = null, bigRelatch = true, bigClock = null, bigWall = 0;

  holidayTick();
  // 8b1 — THE WORKERS: &force=work-<kind> previews that worker (one every few minutes, any day); &force=no-work keeps them all home
  const workForced = () => { if (clock.force.has('hydrant')) return 'hydrant'; for (const id of clock.force) if (id.startsWith('work-')) return id.slice(5); return null; };
  // POLISH 5 — EVERY FORCED EVENT STARTS AT THE MOMENT IT FIRES (the owner: a panel-fired worker popped in mid-job): the city clock (s)
  // when each &force= flag was switched on — the link's load or the panel's 3-2-1 — the forced loops count their slots from it
  const forceSince = new Map();
  function syncForce() { const now = clock.now() / 1000; for (const id of clock.force) if (!forceSince.has(id)) forceSince.set(id, now); for (const id of forceSince.keys()) if (!clock.force.has(id)) forceSince.delete(id); }
  const forceAtOf = id => { if (!clock.force.has(id)) return null; if (!forceSince.has(id)) syncForce(); return forceSince.get(id); };
  const workForceAt = () => { const k = workForced(); return k ? forceAtOf(clock.force.has('hydrant') && k === 'hydrant' ? 'hydrant' : `work-${k}`) : null; };   // (&force=hydrant = &force=work-hydrant)
  // the real DUSK for a local day (the doorman takes his post, the flower seller comes): the sun's set + ~25 min, from the real sun here
  const duskMemo = new Map();
  const duskFor = key => {
    if (duskMemo.has(key)) return duskMemo.get(key);
    let h = null;
    try {
      const [y, m, d] = key.split('-').map(Number), off = LK.local ? LK.local.off : 0, t0 = Date.UTC(y, m - 1, d) - off * 60000;
      if (LK.lat != null && LK.lon != null) { let a = 14, b = 23; for (let i = 0; i < 18; i++) { const mid = (a + b) / 2; if (sunPosition(t0 + mid * 3600e3, LK.lat, LK.lon).el > -0.83) a = mid; else b = mid; } h = (a + b) / 2 + 0.42; }
    } catch { h = null; }
    duskMemo.set(key, h); if (duskMemo.size > 8) duskMemo.delete(duskMemo.keys().next().value);
    return h;
  };
  // POLISH 5 — A HOT DAY (the hydrant's spray): the real temperature now ≥ HOT_C (the live weather; &temp=<°C> previews one)
  const tempNow = () => { const q = qp.get('temp'); return q != null && q !== '' && Number.isFinite(+q) ? +q : LK.temp; };
  const hotDay = () => { const tc = tempNow(); return tc != null && tc >= HOT_C; };
  // the traces outside a frame (the billboard's game at a layout): the crew's pure plan on the base map
  function workTraceNow(l = L, sig = camSig) {
    if (!l || !LK.local || clock.force.has('no-work')) return null;
    // (CITY FIXES: the HOLD'EM switch re-plans the billposter; CITY G: ONE plan per geometry for every scene — a return from a match lays out the same city: not re-planned)
    const wk = `${sig.split('|').slice(0, 4).join('|')}|${l.towerKey}|${holdemRev()}|${LK.local.off}|${workForced()}|${workForceAt()}`; if (WORK.key !== wk) { WORK.key = wk; WORK.c = new Map(); }
    try { return tracesAt(clock.now() / 1000, { L: l, M: folkMap(l), ctx: { off: LK.local.off, seed: l.seed || 1924, force: workForced(), forceAt: workForceAt(), dusk: duskFor, hot: hotDay, flush: () => flushOk() } }, WORK.c); } catch { return null; }
  }
  let LH = harborWeights(LK), P = paletteFor(LH), skyKey = '', lookAt = 0, TW = toneWeights(LH);
  const skyKeyNow = () => `${LK.key}|${Math.round(((LH && LH.blue) || 0) * 40)}|${harborWarm(LK)}`;
  // ONE "HOW DARK IS IT" INPUT (C1.5, core/harbor-dark.js): every lighting decision reads DK through a named ramp (litK)
  const stormDark = () => (!WXS ? (LK.storm ? 1 : 0) : WXS.state === 'storm' ? clamp01(WXS.rain / 0.8) : WXS.state === 'heavy' ? 0.45 * WXS.rain : 0.12 * WXS.rain);
  const darkNow = () => darkness({ sky: P.dark, el: settings.alwaysNight || !LK.sun ? null : LK.sun.el, cloud: LK.cloud, storm: stormDark() });
  let DK = darkNow();
  // THE SIGN-DIM HOOK (C1.5, depth rule 2 — Part 6b's sky messages): a piece asks the NEON sign to dim + the tagline to fade
  // while it flies (dimSign(id, { logo, tag, ms }) / dimSign(id, null)); title.js applies it (S.onSignDim)
  const signDim = createSignDim(d => { if (S.onSignDim) S.onSignDim(d); });
  let events = { active: [], quiet: [] }, eventsAt = 0, sched = null, schedRead = false, density = densityOf([]);
  let heliCtxNow = null;
  const heliBlackNow = ms => { try { const f = heliCtxNow && patrolInSlot(ms, SLOT_MS, heliCtxNow); return !!(f && f.medium); } catch { return false; } };
  // CITY CONTROLS A — THE RADIO's moments, played ONCE each (scene-radio.js; the remote feeds them: the city's from the cached GET, the
  // owner's desk at once)
  const radioScene = createSceneRadio({
    clock, srv: serverNow,
    dark: () => clamp01((TW.day || 0) + 0.8 * (TW.gold || 0)) < 0.2,
    off: () => (LK && LK.local ? LK.local.off : 0),
    legend: (kind, at) => { const w = { kind, at, dir: 1 }; if (legends) legends.start(kind, at, w); else { legendWant = w; needLegends(); } },
    stopLegend: () => { legendWant = null; if (legends) legends.stop(); },
    sky: () => sky.api,
    blackbird: at => { if (!S.motion) return false; const hy = bbStrip(); return bb.start('forced', at + (BB.tell + 1.5) * 1000, 1, hy.y, { clipTop: hy.clip, clipBot: hy.clipBot }); },
    stopBlackbird: () => { if (bb.on()) bb.stop(); },
    lightning: (at, o) => radioStrike(at, o),
    stopLightning: () => radioStrikeStop(),
    resetEvents: () => { sched = null; events = { active: [], quiet: [] }; },
    log: w => LOADLOG.add('radio', w),
  });

  // THE CHAMPION'S ANNOUNCEMENT (champ-show.js — LAZY, after the reveal; docs/harbor.md): what it may touch
  let champ = null, champAt = 2500, champN = 0;   // (a failed load is tried again — 4 tries a visit, 15 s apart — + counted: never a silent no)
  const champC = { clock, srv: serverNow, dim: signDim, qp: () => qp, dark: () => clamp01((TW.day || 0) + 0.8 * (TW.gold || 0)) < 0.2, LK: () => LK, sky: () => sky, legends: () => legends, fwState, fwHold: (a, b) => fwHold(a, b), traffic: () => trafficHoldNow(), raid: () => raidPlanNow(), bird: () => bb.on(),
    radio: () => radioScene.debug(), remote: () => remoteWho, shown: () => shownAt >= 0, sinceShown: () => performance.now() - shownAt, real: () => (!clock.preview && !(clock.speed > 1)) || qp.get('champ') === '1', legend: (kind, at) => { if (legends) legends.start(kind, at, { dir: 1 }); }, log: w => LOADLOG.add('champ', w),
    warmLegend: () => { if (legends) legends.prewarm('tr3b'); else needLegends(); }, legendReady: () => !!legends && legends.ready('tr3b') && (!snd || !snd.legendReady || snd.legendReady('tr3b', sndPicks())), fwWarm: () => sceneFw.warm(), stopLegend: () => { if (legends) legends.stop(); } };
  const champTick = () => { if (champ) champ.tick(); else if (champN < 4 && shownAt >= 0 && performance.now() - shownAt > champAt) { champAt = Infinity; (champN++ ? lazyImport(import(`./champ-show.js?retry=${champN}`), './champ-show.js', import.meta.url) : lazyImport(import('./champ-show.js'), './champ-show.js', import.meta.url)).then(m => { if (!destroyed) champ = m.createChampShow(champC); }).catch(() => { champAt = performance.now() - shownAt + 15e3; countQuiet('champ-held:module'); }); } };

  // ---- the camera + the layout + the bake plan
  function rects() {
    const tr = S.textRects || null;
    const tag = tr && tr.tag && tr.tag.h > 0 ? tr.tag : null;
    // the dock: the lowest wide clear zone the title reports (.nd-actions)
    const dock = (S.clear || []).filter(r => r.y > H * 0.5 && r.w > 120).sort((a, b) => b.y - a.y)[0] || null;
    // the corner buttons (☰ + music): the small clear zones up in the right corner, as one rect (the lanes keep clear)
    const cb = (S.clear || []).filter(r => r.w < 70 && r.h < 70 && r.x > W * 0.6 && r.y < H * 0.4);
    const corner = cb.length ? cb.reduce((a, r) => { const x = Math.min(a.x, r.x), y = Math.min(a.y, r.y); return { x, y, w: Math.max(a.x + a.w, r.x + r.w) - x, h: Math.max(a.y + a.h, r.y + r.h) - y }; }) : null;
    // (7a §0 — SPLIT CORNERS: the ☰ moved to the top-LEFT corner; the lanes keep clear of it too)
    const cornerL = (S.clear || []).find(r => r.w < 70 && r.h < 70 && r.x + r.w < W * 0.4 && r.y < H * 0.4) || null;
    return { tag, dock, neon: tr && tr.neon ? tr.neon : null, word: tr && tr.word ? tr.word : null, orn: tr && tr.orn ? tr.orn : null, corner, cornerL };
  }
  function build(why = 'the start') {
    holdShot = shownAt >= 0 && !holdOn ? holdShoot() : null;   // (THE LOAD FIX: the picture as seen, before the resize clears it)
    unpinResize();   // (DESKTOP: a held resize frame lets go here, the same frame the new layout draws)
    const r = canvas.getBoundingClientRect(), was = W ? `${Math.round(W)}×${Math.round(H)}@${dpr}` : '';
    W = Math.max(320, r.width); H = Math.max(320, r.height);
    dpr = dprFor(W, H);   // (DESKTOP: under THE PIXEL BUDGET — a phone never reaches it; CITY F: a weak device's lowest tier, weakDpr)
    builtLast = performance.now();
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    { const now = `${Math.round(W)}×${Math.round(H)}@${dpr}`; if (now !== was) LOADLOG.add('canvas', `${was || 'none'} → ${now} (${why})`); }
    layout(why);
  }
  // CITY G — THE FIRST BUILD IN STEPS: the layout's two pure heavy pieces (the crew's day for the billboard, the neon's outlines + party plan —
  // 0.3 + 0.75 s of a 1.3 s layout on the Chromebook at 4×) primed in frames of their own on the same geometry, then the build hits both caches
  let primeN = 0, primeL = null, preSkip = 0, warmed = 0, warmNow = false;
  // (THE SCHOOL-BOOK FIX — A RE-FIT IN STEPS: a resize on the lowest tier / a weak device runs the same two primes before its build — the pinned old
  //  picture stays up meanwhile (nothing drawn under it), then the build hits both caches; the people are planned a block a task under the held
  //  picture (people.layout's stage), and the hold lets go once they are in. A school Chromebook's maximise: ONE 4.2 s task → pieces ≤ ~0.8 s at 6× CPU)
  const REFIT_DOCK = 'a re-fit — the title\'s rects moved';   // (THE STALL FIX PASS: a weak device's settled dock move — maybeRelayout)
  const stepRefit = why => why === 'the start' || (shownAt >= 0 && (/resize/.test(String(why)) || why === REFIT_DOCK) && (tier === 0 || weak) && !clock.force.has('no-step-refit'));
  let refitStaged = false;
  function prime() {
    if (primeN === 1) {
      measure();
      const host = canvas.parentElement, r = host && canvas.style.width ? { width: host.clientWidth, height: host.clientHeight } : canvas.getBoundingClientRect(), tw = towerNow();
      const w = Math.max(320, r.width), h = Math.max(320, r.height); if (shownAt < 0) { W = w; H = h; }   // (a re-fit's own size: the old city keeps its W / H until its build)
      const c = cameraFor(w, h, rects(), { top: safeTopV, bottom: safeBotV }); primeL = harborLayout(c, seed, { tower: tw }); primeL.towerKey = towerKey(tw); workTraceNow(primeL, [w, h, Math.round(c.dock.y), Math.round(c.limitY)].join('|'));
    }
    else if (primeL) { neonGeo(primeL); primeL = null; }
  }
  function layout(why = 'a re-layout') {
    const rr = rects(), sig0 = camSig;
    if (shownAt < 0) warmed = 0;
    cam = cameraFor(W, H, rr, { top: safeTopV, bottom: safeBotV });
    cam.tagGone = !!S.tagGone;                    // (a re-layout keeps the faded tagline: its band stays sky-low's)
    camSig = [W, H, Math.round(cam.dock.y), Math.round(cam.limitY), tier].join('|');
    { const geo = g => g.split('|').slice(0, 4).join('|'), shot = holdShot; holdShot = null;   // (THE LOAD FIX: ONE CAMERA ON SCREEN — the tier alone moves nothing)
      if (shownAt >= 0 && sig0 && geo(sig0) !== geo(camSig)) holdStart(why, shot); else if (shot) shot.width = shot.height = 0; }
    LOADLOG.add('layout', `${why}${sig0 ? (sig0 !== camSig ? ` · camera ${sig0} → ${camSig}` : ' · the camera unchanged') : ''}`);
    L = harborLayout(cam, seed, { tower: (TWS = towerNow()) });
    L.towerKey = towerKey(TWS);
    HZ = Math.round(groundY(cam, Z.quay));
    // the roofline (the highest roof over every 4 pt): the sun fits its arch to it, the planes keep above it
    skyline = L.skyline || L.envelope || roofline(L);   // (THE TOWER MOVE: the sky layers' outline — the slot as laid; THE SUN reads L.envelope: archFor)
    nearRoof = roofline(L, b => b.z <= 252);   // (ATM-D: the NEAREST buildings' roofs — the near row + the quay heroes: where a close strike lands)
    towerFx.layout(L);
    archFor();
    lights.layout(L);
    { const bt = workTraceNow(); neon.layout(L, { dpr, tier, night: nightKey(LK.local), board: bt ? bt.board.key : null, boardGame: bt ? (tri.faces && tri.faces[tri.shown]) || boardWant(bt.board.key, L) : null, boardDead: bt ? bt.boardLampDead : null }); } neon.setTier(tier);
    water.layout(L, { dpr, tier });
    waterfront.layout(L, { dpr });
    wheel.layout(L, { dpr, tier }); beam.layout(L); boats.layout(L, { dpr, tier, taxi: clock.force.has('taxi'), turn: clock.force.has('rosie-turn') });
    pierLampsAt = pierLamps(L).map(lp => { const [x, y] = project(cam, lp.x, lp.y, lp.z); return { x, y, s: cam.F / lp.z }; });
    if (pierLampCv) { pierLampCv.cv.width = 0; pierLampCv = null; }
    // the lighthouse + its cottage + the breakwater mirror from the baked harbor layer (they stand still); the wheel, the beam
    // and the boats reflect themselves every frame (water.reflect)
    { const l = L.lighthouse, b = L.breakwater, k = L.cottage, [lx0, ly] = project(cam, Math.max(b.x0, l.x - 9), l.h + 7.2, l.z), [lx1] = project(cam, Math.min(b.x1, k.x + k.w + 4), 0, l.z);
      waterMirrors = [{ x: lx0, y: ly, w: lx1 - lx0, h: axisAt(L, l.z) - ly, axis: axisAt(L, l.z) }]; }
    // the baked layers' bands (pt)
    const s = L.speakeasy, w = L.wheel, l = L.lighthouse;
    const yOf = (y, z) => project(cam, 0, y, z)[1];
    const top = cam.limitY - 6;
    // (THE TOWER MOVE: a NEW design on the slot stands above the limit — its crown beside the SPEAKEASY line: the NEAR bands (+ its lit
    //  windows) start over its tip then; today's EMPIRE never reaches it, so today's bands — + their memory — are unchanged)
    const slotT = (() => { const t = L.towers.find(x => x.id === TOWER_ID); let m = 1e9; if (t) for (const tr of t.tiers) m = Math.min(m, project(cam, 0, (tr.y0 || 0) + tr.h + (tr.crown ? tr.crown.h : 0), tr.z0)[1]); return m; })();
    const topN = Math.min(top, Math.floor(slotT - 8));
    const others9 = Math.max(0, canvasMb().mb - baker.mem().mb - litBaker.mem().mb);
    baker.plan(W, [
      { name: 'far', y0: top, h: groundY(cam, Z.mid[0]) + 3 - top },
      { name: 'near', y0: topN, h: yOf(L.quay.foot, Z.quay) + 3 - topN },
      { name: 'water', y0: waterBand(L).y0 - 3, h: waterBand(L).y1 - waterBand(L).y0 + 12 },
      { name: 'harbor', y0: Math.min(yOf(w.y + w.r + 1, w.z), yOf(l.h + 7, l.z)), h: yOf(-3.2, L.pier.z0) - Math.min(yOf(w.y + w.r + 1, w.z), yOf(l.h + 7, l.z)) + 4 },
      { name: 'road', y0: roadTop() - 3, h: groundY(cam, Z.road[0]) - roadTop() + 6 },
      { name: 'bill', y0: billBand()[0], h: billBand()[1] - billBand()[0] },
      { name: 'stage', y0: stageTop() - 6, h: H - stageTop() + 6 },
      // (PART 7a: the front row — the furniture nearer than the speakeasy's face — bakes on its own, drawn OVER the speakeasy's lit
      // rooms: a tree in front of a window stays in front of its light)
      { name: 'front', y0: frontTop() - 4, h: H - frontTop() + 4 },
    ], Math.min(BAKE_CAP, dpr), tier, others9);
    // the lit windows: the same bands as the skyline's two groups (their budget is the rest of the tier's: bake.js#MEM_BUDGET_MB)
    litBaker.plan(W, [{ name: 'farLit', y0: top, h: groundY(cam, Z.mid[0]) + 3 - top }, { name: 'nearLit', y0: topN, h: yOf(L.quay.foot, Z.quay) + 3 - topN }], Math.min(BAKE_CAP, dpr), tier, baker.planned + others9);
    { const st9 = [...baker.mem().stepped, ...litBaker.mem().stepped]; memGuard = { at: Math.round(performance.now()), tier, dpr: Math.min(BAKE_CAP, dpr), others: +others9.toFixed(1), want: +(baker.mem().want + litBaker.mem().want).toFixed(1), wantBake: baker.mem().want, wantLit: litBaker.mem().want, budget: baker.mem().budget, stepped: st9 };
      LOADLOG.add('memory', st9.length ? `the guard STEPPED DOWN ${st9.map(g => `${g.name} ${g.from}→${g.to}`).join(', ')} (the bakes want ${memGuard.want} MB + ${memGuard.others} MB else live, budget ${memGuard.budget})` : `the guard: nothing stepped (the bakes ${memGuard.want} MB + ${memGuard.others} MB else live of ${memGuard.budget})`); }
    if (DEBUG) console.info('[harbor] layout', { W, H, F: +cam.F.toFixed(1), CAMH: +cam.CAMH.toFixed(2), VPY: +cam.VPY.toFixed(1), limitY: cam.limitY, squeeze: +L.squeeze.toFixed(2), mem: memAll() });
    skyGlowY = Array.from(skyline).sort((a, b) => a - b)[Math.floor(skyline.length * 0.35)];
    paintSky(skyCv, W, HZ, dpr, P, { roof: skyGlowY, party: skyParty, stops: harborSky(P, LK), warm: harborWarm(LK), dark: DK });
    skyKey = skyKeyNow();
    skyMix.sky = null;                                         // (a re-layout repaints the sky: the merged copy too)
    for (const m of [fx, wfx, rain, sun, zap]) m.resize(W, H, HZ);
    snowfall.resize(W, H);
    clouds.resize(W, safeTopV, skyGlowY, HZ, dpr);
    clouds.avoid(tagBand());
    clouds.wide(tier === 0 && !clock.force.has('no-cloud-cap') ? 1 : 3);   // (THE SCHOOL-BOOK FIX: the lowest tier plans a phone's count of clouds — at a layout only, never a re-plan in view)
    sky.layout(L, { HZ, waterTop: waterBand(L).y0, waterY1: waterBand(L).y1, dpr: Math.min(BAKE_CAP, dpr) });
    if (legends) legends.layout(L, legendLayout());
    skyBeams.layout(L, { textRects: S.textRects, corner: rects().corner });
    { const w = L.wheel, [wx, wy] = project(cam, w.x, w.y, w.z); cam.wheelQuiet = { x: wx, y: wy, r: cam.F * w.r / w.z, z: w.z }; }
    cam.lhLit = lhEdgeBlocks(L);
    { const l = L.lighthouse, [x, ty] = project(cam, l.x, l.h + 6, l.z); cam.lhWall = cam.wide ? null : { x, ty, hw: 30 * cam.F / 600, z: l.z }; }
    dayfx.layout(L, signSpots(L).map(sp => sp.rect).filter(Boolean));
    chimneys.layout(L);
    strings.layout(L);
    roadLight.layout(L);
    leaves.layout(L);
    wetGround.layout(L, W, H, dpr);
    speak.layout(L, { dpr });
    centre.layout(L, { dpr: Math.min(BAKE_CAP, dpr) });
    people.layout(L, { stage: refitStaged && holdOn }); refitStaged = false;   // (THE SCHOOL-BOOK FIX: a stepped re-fit's crowd planned a block a task under the held picture)
    wild.layout(L);
    raidFx.layout(L); raidMemo.plan = null; raidMemo.key = '';
    frost.resize(W, H);
    bow.resize(W, H, HZ, dpr); bow.setTier(tier); fw.setTier(tier);
    if (vignette) vignette.width = vignette.height = 0;
    vignette = makeVignette(W, H);
    if (!glow) glow = radial('255,214,150');
    quayLamps = quayLampSprite(L, glow, Math.min(BAKE_CAP, dpr), quayLamps && quayLamps.cv);
    // the stale layers keep showing until this bake lands; during a crossfade it waits (its source is the canvas a bake draws into)
    if (fadeFrom >= 0 || waitRects()) wantBake = true; else rebake();
  }
  // the roof billboard's band (8a): its lamps' tops down to the dunnage's posts behind the parapet
  function billBand() { const b = L.roof.board, yOf = (y, z) => project(cam, 0, y, z)[1]; return [Math.floor(yOf(b.y1 + 1.6, b.z) - 3), Math.ceil(yOf(b.dun - 0.9, b.z) + 3)]; }
  // the road layer's top: the railing
  function roadTop() { const yOf = (y, z) => project(cam, 0, y, z)[1], ln = L.crosswalk && L.crosswalk.lantern; return Math.min(yOf(L.rail.y + 0.4, Z.rail), ln ? yOf(ln.h + ln.bh + 0.7, ln.z) : 1e9); }
  // the stage's top: the speakeasy's crest + the posts on its parapet, the string lights' pole, the stop lights
  function stageTop() { const s = L.speakeasy, pl = L.roof.pole, yOf = (y, z) => project(cam, 0, y, z)[1]; return Math.min(yOf(s.top + 0.6, s.z0), yOf(s.h + pl.h + 0.3, pl.z), yOf(L.signals[0].h + 2, L.signals[0].z)); }
  // the front row's top (the furniture nearer than the speakeasy's face)
  function frontTop() { const zs = L.speakeasy.z0, yOf = (y, z) => project(cam, 0, y, z)[1]; let t = cam.H - 40; for (const tr of L.trees) if (tr.z < zs) t = Math.min(t, yOf(tr.trunk + (tr.h || tr.r * 2), tr.z)); for (const l of L.lamps) if (l.z < zs) t = Math.min(t, yOf(l.h + 0.5, l.z)); for (const p of L.planters) if (p.z < zs) t = Math.min(t, yOf(1.8, p.z)); return t; }
  // the very first bake waits (≤ 300 ms) for the title's real text rects: a bake on the estimates would be thrown away a frame
  // later (the re-layout), and the city + its windows would land late in the title's power-on
  const waitRects = () => { const now = performance.now(); return (!S.textRects && up() < 1200) || (shownAt < 0 && !fontsReady(now)); };
  /** the title's rects measured now vs the camera's: did the dock or the tagline's foot move over 2 pt? */
  function rectsMoved() {
    measure();
    const rr = rects(), dy = rr.dock && cam ? Math.abs(rr.dock.y - cam.dock.y) : 0, ty = rr.tag && cam ? Math.abs(rr.tag.y + rr.tag.h + 10 - cam.limitY) : 0;
    return dy > 2 || ty > 2 ? `dock ${cam ? Math.round(cam.dock.y) : '—'} → ${rr.dock ? Math.round(rr.dock.y) : '—'}, tag foot ${cam ? Math.round(cam.limitY) : '—'} → ${rr.tag ? Math.round(rr.tag.y + rr.tag.h + 10) : '—'}` : '';
  }
  // THE SUN'S + THE MOON'S ARCHES (Part 2; the behaviour unchanged, the arch re-fit): they rise and set BEHIND the skyline — the
  // arch fits the base's roofline (the bands + the quay), so they may pass behind the towers, the wheel, the lighthouse — and
  // the top of the arch stays clear under the tagline (summer) / lower among the crowns (winter: the low sun reads as behind the
  // city). A wide screen keeps the district's own arch over the sign; its moon still rises and sets behind the skyline.
  let archRoof = null;
  function archFor() {
    archRoof = roofline(L, b => b.rank === 'band' || b.rank === 'quay');
    const tagB = cam.tag.y + cam.tag.h, r = 16.5, sorted = Array.from(archRoof).sort((a, b) => a - b), med = sorted[sorted.length >> 1];
    // (NEON PASS 2, the owner's call: the highest point is just under the SPEAKEASY word — the sun + the moon may pass BEHIND the
    // tagline, which always draws on top (showing or faded: the arch never moves); the winter sun keeps its lower path)
    const wordB = cam.word ? cam.word.y + cam.word.h : tagB, under = wordB + 4;
    const at = x => archRoof[Math.max(0, Math.min(archRoof.length - 1, Math.round(x / 4)))];
    // 6b — THE ARCH, HIGHER (the owner, Oct 24): the APEX just below the NEON tubes (SPEAKEASY + the tagline may pass in front of the
    // sun / moon near the top — their dark halo keeps them readable; never behind the NEON tubes themselves). SEASONAL + TRUE TO THE
    // REAL SKY: the year's highest noon (the summer solstice, ~71° in Grand Rapids) maps to the apex, the lowest (December, ~24°) to a
    // point CLEARLY ABOVE the tallest crowns in open sky (about half-way up the arc), and the seasons between on a gentle COMPRESSED
    // curve (pow 0.75: winter isn't buried, an October noon visibly higher than December's, summer up under the sign); rise + set
    // still behind the skyline (sun.js#phoneArch's ends)
    const neonB = cam.neon ? cam.neon.y + cam.neon.h : under - 30, peak = neonB + r + 3;
    // (THE TOWER MOVE — THE SUN RE-FIT: the winter noon clears the crowns it passes over at MIDDAY — the envelope's middle half, where the
    //  low sun crosses; the far-left slot (its TALL full height all year in L.envelope) stands at the arch's sunrise end, where the sun
    //  passes behind the towers as it always did (the arch's ends + its moments fit the base's roofline: archRoof). Was the 10–90 % span:
    //  the same tallest on every phone today — the sunburst)
    const env = L.envelope || skyline, allRoof = env ? Array.from(env) : sorted, tallest = Math.min(...allRoof.slice(Math.floor(allRoof.length * 0.25), Math.ceil(allRoof.length * 0.75)));
    const base = med, low = Math.max(peak + 40, Math.min((base + peak) / 2, tallest - r - 14));
    // (a wide screen: the district's arch over the sign, but rising from behind the base and clearing the towers by ~10°)
    ARCH = cam.wide ? { roof: archRoof, horizon: med + 26 * 1.2, skyline: cam.limitY - 26 - 6 } : { phone: true, roof: archRoof, peak, low, top: neonB + r + 1, pow: 0.75 };
    // (Part 6a: on a phone the moon rises in the sunrise corridor between the EMPIRE and the vertical word tower — at 0.1 it spent
    // its whole amber rise hidden behind the EMPIRE — and sets toward the right edge)
    const mr = Math.min(26, Math.max(15, W * 0.035)), x0 = W * (cam.wide ? 0.05 : 0.185), x1 = W * (cam.wide ? 0.95 : 0.9);
    MOON = { x0, x1, base: Math.max(at(x0), at(x1)) + mr + 2, apex: cam.wide ? cam.safeTop + mr + 24 : (cam.neon ? cam.neon.y + cam.neon.h : under - 30) + mr + 3, pow: cam.wide ? null : 0.75 };
  }
  let ARCH = null, MOON = null, quayLamps = null, moonNow = null, skyGlowY = 0, skyParty = 0;
  // the facades' look: the tone weights + the real sun's side and height (+ the sky the glass mirrors)
  const floodNow = () => Math.round(litK(DK, 'flood') * 6) / 6;
  const lampsNow = () => (clock.force.has('no-lamp-light') ? 0 : Math.round(litK(DK, 'lamps') * 6) / 6);   // (&force=no-lamp-light: the A/B)
  const lookTones = () => ({ ...tones(TW), ...sunLook(LK, P), flood: floodNow(), floodFront: clock.force.has('flood-front'), lamps: lampsNow() });
  // 8a — THE SEASON on the promenade's trees + planters: the real local date (&force=season-spring|summer|autumn|winter forces one —
  // C4d: the old `&season=` is gone, the panel's rows are the one way)
  const seasonForced = () => (clock.force.has('season-spring') ? 'spring' : clock.force.has('season-summer') ? 'summer' : clock.force.has('season-autumn') ? 'autumn' : clock.force.has('season-winter') ? 'winter' : null);
  const seasonNow = () => seasonOf(LK && LK.local ? LK.local.m : 10, LK && LK.local ? LK.local.d : 15, { south: !!(LK && LK.south), force: seasonForced() });
  const impliedOn = () => !clock.force.has('no-implied-road');
  // FP2 — THE STREET's WET HOOK (Part 9 hands it the real rain: streetWet({ wet })); &force=wet-street previews it (baked: in the key)
  // 9b — THE SNOWPACK (core/harbor-snow.js): the ground's snow — &snow= (the panel's SNOW ON THE GROUND) → the climate fallback's → the live
  // answer's real depth + its 30 days → a preview clock: the climate's ground for that date + place. SN: { stage, cover, banks, branches,
  // white, paths, slush, depth, age, why } — refreshed with the look (every 2.5 s); the bake reads it through snowKey (quantized)
  let SN = snowState(emptyPack()), snowSrc = 'none', snowLiveC = { key: '', pack: null }, snowPrevC = { key: '', pack: null };
  function snowPackNow() {
    const sq = qp.get('snow');
    if (sq && sq !== 'auto') { const p = forcedPack(sq, qp.get('snowdepth')); if (p) return { pack: p, depth: null, src: `forced ${sq}` }; }
    if (qp.get('snowdepth') != null && qp.get('snowdepth') !== '') { const d = Number(qp.get('snowdepth')); if (Number.isFinite(d)) return { pack: forcedPack(d > 0 ? 'older' : 'none', d), depth: d, src: `forced ${d} cm` }; }
    const w = wxNow();
    if (w && w.src === 'climate') return { pack: w.pack, depth: null, src: 'the climate fallback' };
    if (w && !clock.wx && !(clock.preview && !clock.keepLive)) {
      const rows = w.days || null, k = rows ? `${rows.length}:${rows[rows.length - 1][0]}` : 'none';
      if (snowLiveC.key !== k) snowLiveC = { key: k, pack: rows ? packFromDays(daysOf(rows, Date.now())) : emptyPack() };
      return { pack: snowLiveC.pack, depth: w.snowDepth != null ? w.snowDepth : null, src: `live${w.snowDepth != null ? ` · ${w.snowDepth} cm deep` : rows ? ' · the model' : ' · no snow data'}` };
    }
    // (a preview clock: the climate's ground on that date at that place — the most likely winter there)
    const lc = LK && LK.local, k = lc ? `${lc.y}-${lc.m}-${lc.d}|${clock.tz}|${LK.lat}|${LK.lon}` : '';
    if (snowPrevC.key !== k) snowPrevC = { key: k, pack: lc ? climateWeather(lkMs, { lat: LK.lat, lon: LK.lon, tz: clock.tz }).pack : emptyPack() };
    return { pack: snowPrevC.pack, depth: null, src: 'a preview: the climate ground' };
  }
  function snowTick() {
    const sp = snowPackNow(), temp = tempNow();
    SN = snowState(sp.pack, { depth: sp.depth, falling: WXS ? WXS.snow || 0 : (LK.snow || 0), temp: temp == null ? -2 : temp });
    snowSrc = sp.src;
  }
  // the waterside road: WHITE while snow is falling + the plow hasn't been by (Group 3: the plow's passes), else its plowed lane
  // 9b — THE WINTER WORK (core/harbor-snowwork.js): the plow + the salt truck on the waterside road — while snow falls (a pass each lane
  // every ~40 min), the morning after a snowfall, or a preview (&force=plow / salt); null when there's no snow + no preview
  function snowWorkNow() {
    const fp = clock.force.has('plow'), fsl = clock.force.has('salt'), ffl = clock.force.has('flusher') && !clock.force.has('no-work');
    const snowy = !(clock.force.has('no-snow') || !snowKey(SN)), fl = flushOk();
    if (!snowy && !fp && !fsl && !fl && !ffl) return null;
    const snowing = snowy && !!(WXS && WXS.snow >= 0.25);
    const fAt = id => { const f = forceAtOf(id); return f == null || shownClock == null ? null : Math.max(f, shownClock); };
    return { snowing, fresh: snowy && SN.stage === 'fresh' && !snowing, flush: fl, off: LK.local ? LK.local.off : 0, seed: L.seed || 1924, forced: { plow: fp ? fAt('plow') : null, salt: fsl ? fAt('salt') : null, flush: ffl ? fAt('flusher') : null }, lead: fp || fsl || ffl ? workLead() : null };
  }
  // 9e — THE WATER WAGON's nights (its passes + the hoser at the hydrant): never after rain (wet / raining now), below freezing, on snow
  function flushOk() {
    if (!L || clock.force.has('no-work')) return false;
    const tc = tempNow();
    return !(tc != null && tc <= 1) && !((LK.rain || 0) > 0.03) && !(WXS && WXS.wet > 0.15) && SN.stage === 'none';
  }
  // 9c — THE PREVIEW STARTS AT ONCE (the owner's iPhone: &force=plow showed nothing — the plow entered off-screen at a crawl and spent its
  // first ~10 s behind the speakeasy): the seconds from the near lane's entry to where the road FIRST SHOWS (the screen's left edge, or
  // past the speakeasy's front corner when it stands on the left), less 1 s — a forced pass starts that much earlier, so it is in view ~1 s
  // after the flag (core/harbor-snowwork.js#workPasses)
  // 9c — the NEON letters' own on-state (title.js's boot flicker toggles .ndl.on per letter): the sign's snow glows by each letter's light
  const letterArr = [1, 1, 1, 1];
  function letterOn() { const ls = S.signLetters; if (!ls || ls.length !== 4) return null; for (let i = 0; i < 4; i++) letterArr[i] = ls[i].classList.contains('on') ? 1 : 0; return letterArr; }
  let leadMemo = null;
  // (9c — THE CRISP LAYER's notes: moved verbatim to docs/harbor.md "THE BOOT TRIM" — THE BOOT HANG PASS)
  const roofK = new Map();
  let roofFrameN = 0;
  function roofCrisp(c, off, fadeIn, on, dt) {
    roofFrameN++;
    const want0 = on && tierVal('roofCrisp', tier) > 0 && !off.has('no-roof-crisp') && !!bakeTones && !!baker.key;
    const list = neon.roofSigns(want0 ? crisp.dpr : 0);
    let yieldK = 0, boxes = [];
    if (want0) {
      const wet = 1 - smooth(0.03, 0.15, Math.max(LK.rain || 0, LK.snow || 0, WXS ? WXS.snow || 0 : 0));
      const veil = (LB || (legends && legends.active())) ? 0 : 1, fogK = 1 - smooth(0.3, 0.55, LK.fog || 0), storm = LK.storm ? 0 : 1;
      let dr = 0; try { const ls = sky.listen(); dr = ls && ls.drones ? 1 : 0; const h = ls && ls.air && ls.air.heli; if (h) { const r = 26 * cam.F / 600; boxes.push({ x: h.x - r * 1.4, y: h.y - r, w: r * 2.8, h: r * 1.8 }); } } catch { /* fine */ }
      const bm = sky.heliBeam ? sky.heliBeam() : null, hb = sky.heliBreakOn && sky.heliBreakOn() ? (sky.listen().air || {}).heli : null;
      if (bm && hb) for (let i = 1; i <= 10; i++) { const u = i / 10, x = hb.x + (bm.x - hb.x) * u, y = hb.y + (bm.y - hb.y) * u, r = 4 + 30 * u; boxes.push({ x: x - r, y: y - 4, w: r * 2, h: 8 }); }
      yieldK = fadeIn * wet * veil * fogK * storm * (1 - dr);
    }
    const hit = b => boxes.some(q => q.x < b.x + b.w && q.x + q.w > b.x && q.y < b.y + b.h && q.y + q.h > b.y);
    const step = Math.min(1, (dt || 16) / 450);
    const seen = new Set();
    for (const s of list) {
      seen.add(s.id);
      const want = want0 && s.ready && !hit(s.lit) && !hit(s.body) ? yieldK : 0;
      let k = roofK.get(s.id) || 0;
      k += (want - k) * step; if (Math.abs(want - k) < 0.01) k = want;
      roofK.set(s.id, k); neon.setCrisp(s.id, k);
      if (k <= 0.002) continue;
      crisp.show(c, { id: `rs-body-${s.id}`, z: 2, box: s.body, key: `${baker.key}|${s.game}`, xfade: 0, alpha: k, draw: x => neon.crispBody(x, s.id, bakeTones) });
      crisp.show(c, { id: `rs-lit-${s.id}`, z: 3, box: { x: Math.min(s.lit.x, s.body.x), y: Math.min(s.lit.y, s.body.y), w: Math.max(s.lit.x + s.lit.w, s.body.x + s.body.w) - Math.min(s.lit.x, s.body.x), h: Math.max(s.lit.y + s.lit.h, s.body.y + s.body.h) - Math.min(s.lit.y, s.body.y) }, key: `f${roofFrameN}`, xfade: 0, alpha: k, blend: 'plus-lighter', draw: x => neon.crispLit(x, s.id, bakeTones, baker.key) });
    }
    for (const id of [...roofK.keys()]) if (!seen.has(id)) { roofK.delete(id); neon.setCrisp(id, 0); }
  }
  const roofCrispDebug = () => [...roofK].map(([id, k]) => ({ id, k: +k.toFixed(3) }));
  // NIGHT-C — THE LIVE WINDOWS AT 3× (THE QUIET BUILDING, the owner Oct 29 5:54 pm: "every live window PREMIUM"): at night the boss's TV
  // room + the two cut-off side rooms on the crisp layer at the phone's full dpr — the SAME window life (speakeasy.js#drawWindow → windows.js
  // draw with env.only), the city's canvas skipping a window once its crisp copy covers it whole (env.skip). They yield to the city's own
  // (a crossfade) whenever something is drawn over the glass: rain on the glass, a raid's shades + flashlight, a legendary's blackout, the
  // Christmas strings, a worker at the facade; by day the windows are unchanged. Tier ≥ 1 (THE TIER TABLE's liveWin3x).
  const winK = new Map();
  function liveWinCrisp(c, off, fadeIn, on, dt, busy) {
    const want0 = on && tierVal('liveWin3x', tier) > 0 && !off.has('no-speakeasy') && !off.has('no-live-crisp') && !!L.speakeasy;
    const night = clamp01((LK.w.night || 0) + (LK.w.late || 0)), wetGlass = !!(WXS && (LK.rain > 0.03 || WXS.drip > 0.05 || WXS.wet > 0.05));
    const want = want0 && !busy && !LB && !(legends && legends.active()) && !(raidFrame && raidFrame.R) && !(xlK > 0.01) && !wetGlass ? fadeIn * smooth(0.55, 0.9, night) : 0;
    const shown = new Set(), step = Math.min(1, (dt || 16) / 450);
    for (const w of want0 || winK.size ? speak.windows() : []) {
      if (!LIVE_ROOMS.includes(w.id) && !(speak.sceneRoom ? speak.sceneRoom(w.id) : w.id === 'back' && speak.boxerRoom && speak.boxerRoom())) continue;   // (SKY-B: + the shadowboxer's room while it's open; WINDOWS: + a scene's room)
      let k = winK.get(w.id) || 0; k += (want - k) * step; if (Math.abs(want - k) < 0.01) k = want; winK.set(w.id, k);
      if (k <= 0.002) continue;
      const r = w.rect;
      crisp.show(c, { id: `win-${w.id}`, z: 1, box: { x: r.x - 1, y: r.y - 1, w: r.w + 2, h: r.h + 2 }, key: `f${roofFrameN}`, xfade: 0, alpha: k, draw: x => speak.drawWindow(x, w.id) });
      if (k >= 0.999) shown.add(w.id);
    }
    speak.setCrispWins(shown);
  }
  const liveCrispDebug = () => [...winK].map(([id, k]) => ({ id, k: +k.toFixed(3) }));
  function crispTick(c, off, fadeIn, pplLive, crispOn, dt) {
    roofCrisp(c, off, fadeIn, crispOn, dt);
    if (!crispOn) { liveWinCrisp(c, off, fadeIn, false, dt, false); crisp.end(); vehiclesReset(); return; }
    const crew = pplLive ? people.crew() : null, busy = !!(crew && crew.works && crew.works.some(w => /paint|billpost|bulb|lamp|wash|repair|sign/.test(w))) ||   // (the works up on the facade / the board; never the doorman at his post)
       !!(crew && crew.traces && (crew.traces.blade || (crew.traces.board && crew.traces.board.pasting)));
    liveWinCrisp(c, off, fadeIn, true, dt, busy);   // (NIGHT-C: the live windows at 3× — a worker at the facade sends them back to the city's)
    const T9 = liveTones || bakeTones, TW9 = liveTW || TW;
    const SNB2 = snowNow() ? SN : null, cp = SNB2 && !clock.force.has('no-snowcaps') ? capFor('stage', T9, SNB2) : null;
    const xf2 = fadeMs, bk = shownKey || baker.key, game = speakCtx().game;
    const day = clamp01((TW9.day || 0) + 0.8 * (TW9.gold || 0)), dk = smooth(0.25, 0.65, day);   // (the date stone + the roof poster: by day — at night later passes light the facade)
    if (!busy && !off.has('no-speakeasy') && L.speakeasy) {
      const G = speakGeo(L), K = G.K;
      if (game) { const r = bladeGeo(G).rect; crisp.show(c, { id: 'blade-board', z: 1, box: { x: r.x - K * 0.6, y: r.y - 6, w: r.w + K * 0.9, h: r.h + 8 }, key: `${bk}|${game.id}|${game.style ? game.style.key : ''}`, xfade: xf2, alpha: fadeIn, draw: x => { bladeStep(L, T9, speakCtx())(x); if (cp) cp(x); } }); }
      if (dk > 0.01) { const [ax, ay] = G.front(5.6 - DATE.hw - 0.1, DATE.v1 + 0.1), [bx2, by2] = G.front(5.6 + DATE.hw + 0.1, DATE.v0 - 0.1);
        crisp.show(c, { id: 'datestone', z: 1, box: { x: ax, y: ay - 4, w: bx2 - ax, h: by2 - ay + 4 }, key: bk, xfade: xf2, alpha: fadeIn * dk, draw: x => { const [ox, oy] = G.front(0, 0); x.save(); wallMap(x, ox, oy, K); paintDateStone(x, speakMats(T9), 5.6); x.restore(); if (cp) cp(x); } }); }
    }
    // PROM — THE STILL PIECES SHARP: the two benches at the phone's full dpr IN THEIR PLACE in the layering — the overlay re-draws whoever
    // stands in front of the bench (people.js#redrawOver), so a walker still passes in front of it (the flat paving — the compass, the
    // grates — stays in the bake: everyone stands on it, the dance, the centrepieces; a brick texture, not lettering)
    const veil9 = LB ? Math.round((1 - legendPow(W * 0.5, 'near', 210)) * clamp01(LK.w.night + LK.w.late) * 20) / 20 : 0;
    const wet9 = 1 - smooth(0.03, 0.15, Math.max(LK.rain || 0, LK.snow || 0, WXS ? WXS.snow || 0 : 0));
    if (!off.has('no-promenade') && !off.has('no-still-crisp') && L.bench) for (const sp of still.sprites(L, bakeTones, crisp.dpr, PWQ)) {
      const ok9 = pplLive ? people.overKey(sp.box, sp.z) : '';
      const car9 = vehicleInFront(sp.box, sp.z), f0 = benchK.get(sp.id) ?? (car9 ? 0 : 1), f9 = Math.max(0, Math.min(1, f0 + (car9 ? -1 : 1) * Math.min(0.1, dt / 1000) / BENCH_XF_S));
      benchK.set(sp.id, f9);
      if (wet9 < 0.01 || f9 < 0.01) continue;
      crisp.show(c, { id: sp.id, z: 0, box: sp.box, key: `${sp.key}|${ok9}|v${veil9}`, xfade: 0, alpha: fadeIn * wet9 * (f9 * f9 * (3 - 2 * f9)), draw: x => { x.drawImage(sp.cv, sp.box.x, sp.box.y, sp.box.w, sp.box.h); if (pplLive) people.redrawOver(x, sp.box, sp.z);
        if (veil9 > 0) { x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(4,4,26,${(0.54 * veil9).toFixed(3)})`; x.fillRect(sp.box.x, sp.box.y, sp.box.w, sp.box.h); x.restore(); } } });
    }
    // the roof board's poster face (by day: at night its lamps light it live in the city's canvas, softly — the crisp copy fades out at dusk)
    const fr9 = neon.fresh(), freshNow = !!(fr9 && fr9.rev > freshDone);
    const rb = !busy && dk > 0.01 && !freshNow ? (neon.boards() || []).find(b => b.spot && b.spot.mount === 'speak') : null;
    if (rb && rb.rect) { const R0 = rb.rect, ck = rb.content ? `${rb.content.title}|${rb.content.sub}` : rb.id, xfNow = rbSwapped ? 0 : xf2;
      if (rbSwapped) { rbSwapped = false; triNote('crisp poster back', 'a cut'); }
      crisp.show(c, { id: 'roofboard', z: 1, box: { x: R0.x, y: R0.y, w: R0.w, h: R0.h }, key: `${bk}|${ck}`, xfade: xfNow, alpha: fadeIn * dk, draw: x => { x.beginPath(); x.rect(R0.x, R0.y, R0.w, R0.h); x.clip(); rb.dayDraw(x, T9); } }); }
    else if (freshNow) rbSwapped = true;
    // CITY CONTROLS A — THE BILLBOARD's MESSAGES CRISP AT NIGHT (the owner's SCHED review: a hint, the Sunday postcard, a typed message at
    // the phone's FULL dpr): the lamp-lit poster face on the crisp layer, at the city's own lamp level for the board (a game's poster stays
    // in the city's canvas — only the messages, the lettering the eye reads)
    // (+ the owner, Nov 8: "the game posters + the hints too" — EVERY roof poster at night at the phone's full dpr, never the 2× bake)
    const rbN = !busy ? (neon.boards() || []).find(b => b.spot && b.spot.mount === 'speak' && b.content && b.nightPoster) : null;
    if (rbN && rbN.rect) { const R0 = rbN.rect, aN = Math.min(1, neon.boardNightA ? neon.boardNightA(rbN.id) : 0);
      if (aN > 0.01) crisp.show(c, { id: 'roofboard-msg', z: 1, box: { x: R0.x, y: R0.y, w: R0.w, h: R0.h }, key: `${rbN.content.lines ? rbN.content.lines.join('|') : rbN.content.poster ? `poster:${rbN.content.poster}` : `game:${rbN.content.title}`}|${rbN.content.art || ''}|${rbN.dead}|${crisp.dpr}`, xfade: 0, alpha: fadeIn * aN, draw: x => rbN.nightPoster(x, crisp.dpr, 1) }); }
    { const u = tri.turn ? triU() : null; if (u != null && tri.turn) { const R0 = tri.turn.R; crisp.show(c, { id: 'roofboard-tri', z: 4, box: { x: R0.x, y: R0.y, w: R0.w, h: R0.h }, key: `tri${tri.turn.id}|${Math.round(u * 600)}`, xfade: 0, alpha: fadeIn, draw: x => drawTri(x, u, crisp.dpr) }); } }   // (THE TRI-VISION's slats — over every poster copy)
    vehiclesReset();   // (THE BENCH OVER THE TAXI: this frame's vehicles read — the next frame reports afresh)
    { const a = boardXfA(); if (a > 0.004 && bxf.box) crisp.show(c, { id: 'roofboard-xf', z: 3, box: bxf.box, key: `xf${bxf.n}`, xfade: 0, alpha: a * fadeIn, draw: x => x.drawImage(bxf.cv, bxf.box.x, bxf.box.y, bxf.box.w, bxf.box.h) }); }
    crisp.end();
  }
  function workLead() {
    if (!cam || !L) return null;
    const sig = `${camSig}|${L.speakeasy ? L.speakeasy.x1 : ''}`;
    if (leadMemo && leadMemo.sig === sig) return leadMemo.v;
    const ln = trafficLanes(L).near, z = ln.z, px = x => project(cam, x, 0, z)[0];
    const a = -50, b = 50, pa = px(a), pb = px(b), atScreen = sx => a + (sx - pa) / (pb - pa) * (b - a);
    let edge = 0;
    if (L.speakeasy && L.speakeasy.x1 != null) { const sc = project(cam, L.speakeasy.x1, 0, L.speakeasy.z0)[0]; if (sc > 0 && sc < cam.W * 0.6) edge = sc; }
    const xVis = atScreen(edge) + 1.5;   // (the truck's centre a little past the edge: its front half in view)
    const v = { plow: Math.max(0, (xVis - ln.xIn) / SNOWWORK.v.plow - 1), salter: Math.max(0, (xVis - ln.xIn) / SNOWWORK.v.salt - 1), flusher: Math.max(0, (xVis - ln.xIn) / SNOWWORK.v.flusher - 1) };
    leadMemo = { sig, v };
    return v;
  }
  // the waterside road: WHITE while the snow falls + the plow hasn't been by for 25 min (the snow building back), else its plowed lane
  const roadModeNow = () => {
    // (&force=plow: the road white ahead of the forced pass, so the cleared lane shows behind it)
    if (clock.force.has('plow') && SN.stage !== 'none') { const f = forceAtOf('plow'); if (f != null && clock.now() / 1000 < Math.max(f, shownClock || 0) + 75) return 'white'; }
    if (!(WXS && WXS.snow > 0.25 && SN.stage === 'fresh')) return 'plowed';
    const w = snowWorkNow(), lc = w ? lastCleared(clock.now() / 1000, w) : null;
    return lc != null && clock.now() / 1000 - lc < 1500 ? 'plowed' : 'white';
  };
  let stripX = null, stripAt = 0;
  // 9b — THE JANUARY SNOWMAN (core/harbor-snowman.js — the plan from the same days as the snowpack; snowman.js — the art on THE CENTREPIECE
  // RIG): LATCHED — decided at the load + on every return from the background, never changing on camera (the big pieces' rule); the
  // previews: &snowman=base|middle|head|face|carrot|scarf|hat|done|slump|melt
  let SM = null, smRelatch = true, smKey = '', smSet = false;
  function snowmanNow() {
    const q = qp.get('snowman');
    if (q && q !== 'auto') return forcedSnowman(q);
    if (clock.force.has('no-snow') || clock.force.has('no-snowman')) return null;
    const lc = LK && LK.local; if (!lc || !(lc.m === 1 || lc.m === 2 || lc.m === 3)) return null;
    const w = wxNow();
    let days;
    if (w && w.days && w.src !== 'climate' && !clock.wx && !(clock.preview && !clock.keepLive)) days = w.days.filter(r => r[0] + 864e5 <= Date.now()).map(r => { const d = localParts(r[0] + 6 * 3600e3, clock.tz); return { y: d.y, m: d.m, d: d.d, tmax: r[1] ?? 0, tmin: r[2] ?? -5, snow: r[3] || 0, rain: r[4] || 0 }; });
    else days = climateDays(nearestStation(LK.lat, LK.lon), lc.y, lc.m, lc.d, 45);
    return snowmanPlan(days, { y: lc.y, m: lc.m, d: lc.d, h: lc.h + lc.mi / 60, tmax: tempNow() != null ? tempNow() : -2 });
  }
  function snowmanTick() {
    const key = `${qp.get('snowman') || ''}|${clock.force.has('no-snow') ? 1 : 0}${qp.get('temp') || ''}|${LK.local ? `${LK.local.y}-${LK.local.m}-${LK.local.d}` : ''}`;
    if (!smRelatch && key === smKey) return;
    // (the day turning over while the city is on screen waits for the next return; a preview link / the panel applies at once)
    if (!smRelatch && smKey && key.split('|').slice(0, 2).join('|') === smKey.split('|').slice(0, 2).join('|')) return;
    smRelatch = false; smKey = key; SM = snowmanNow();
    if (SM && SM.standing) { centre.set({ piece: snowmanPiece(SM), h: SNOWMAN_H }); smSet = true; LOADLOG.add('snowman', `${SM.stage} · ${Math.round(SM.progress * 100)}% · ${SM.why}`); }
    else if (smSet) { centre.clear(); smSet = false; }
  }
  const snowNow = () => { if (clock.force.has('no-snow')) return ''; const k = snowKey(SN); return k ? `${k}${roadModeNow()[0]}${doorCleared(LK.local, SN) ? 'd' : ''}` : ''; };
  const wetNow = () => { const w = L ? snowWorkNow() : null, fw = w ? flushWet(clock.now() / 1000, w) * 0.75 : 0; return streetWet({ force: clock.force.has('wet-street'), wet: Math.round(Math.max(WXS ? WXS.wet : 0, fw) * 4) / 4 }); };

  let snowDt = 16, lastT9 = 0;

  // SP3 → ATM-A — THE CROWNS IN THE WIND (one wind — core/harbor-wind.js; the owner since 9a: "the trees don't react"): each crown is a
  // damped SPRING pushed by the shared wind AT ITS PLACE — the steady lean downwind + the GUST WAVES rolling through from upwind (each tree
  // bends in its turn and swings back past rest), a gentle rock + a flutter. A breeze ≈ 1–2 pt at the top of a crown, a windy day ≈ 5–6, a
  // gale ≈ 12 (the trunk's foot still: a shear). NO GHOST: the layer under a moving crown is drawn with the crown's box CUT OUT and that box
  // filled from a patch of the layer minus the crown's discs (made once a bake), so the crown's old place shows what's behind it; its
  // sheared copy (from the bake, clipped to its discs) is drawn over. What stands in front of a crown in its layer (the blade) stays put.
  let swayKey = '', swayGeo = [], swayDbg = { n: 0, amp: 0, why: '' };

  let lampLevels = null;

  let cloudSetKey = '';
  const bakeParts = () => ({ light: (setLightMode(lightModeNow()), setStageMode(stageNow()), lightMode() + (stageMode() ? '+stage' : '')), season: seasonNow(), lamps: `l${lampsNow()}`, road: `${impliedOn() ? 'r' : ''}${wetNow() ? `w${wetNow()}` : ''}`, tones: toneKey(TW), sun: sunKey(sunLook(LK, P)), camera: camSig, neon: neon.rev, flood: `f${floodNow()}${clock.force.has('flood-front') ? 'w' : ''}`, facade: speakCtx().key, snow: snowNow(), tree: (setTreeModel(treeModelNow()), treeModelKey(treeVariant(seasonNow(), snowNow() ? SN.branches || 0 : 0))) });
  const bakeKey = () => Object.values(bakeParts()).join('|');
  let bakeParts0 = null;
  const partsDiff = (a, b) => (a ? Object.keys(b).filter(k => String(a[k]) !== String(b[k])).join(', ') || 'same' : 'first');
  // SCHED — FR5 C1's cut (scene-party.js, a pure move): the lamps' life + the party's wash, the rainbows' target, partyTick + the finale — PT stays here (read + written by the frame), set through the ctx
  const sceneParty = createSceneParty({ get bc() { return bc; }, get bowForcedAt() { return bowForcedAt; }, set bowForcedAt(v) { bowForcedAt = v; }, get cam() { return cam; }, get centre() { return centre; }, get clock() { return clock; }, get DK() { return DK; }, get fw() { return fw; }, get fwx() { return fwx; }, get H() { return H; }, get hbeat() { return hbeat; }, get HR() { return HR; }, get HZ() { return HZ; }, get L() { return L; }, get lampDbg() { return lampDbg; }, set lampDbg(v) { lampDbg = v; }, get lampFaultNow() { return lampFaultNow; }, get lastDt() { return lastDt; }, get lastWet() { return lastWet; }, get LB() { return LB; }, get legendPow() { return legendPow; }, get legends() { return legends; }, get LK() { return LK; }, get PT() { return PT; }, get pulseQ() { return pulseQ; }, set pulseQ(v) { pulseQ = v; }, get punchHist() { return punchHist; }, get punchI() { return punchI; }, set punchI(v) { punchI = v; }, get qp() { return qp; }, get roPk() { return roPk; }, set roPk(v) { roPk = v; }, get roPkAt() { return roPkAt; }, set roPkAt(v) { roPkAt = v; }, get roPulse() { return roPulse; }, set roPulse(v) { roPulse = v; }, get S() { return S; }, get safety() { return safety; }, get tier() { return tier; }, get W() { return W; }, get wxNow() { return wxNow; } });
  const { bowTarget, lampLife, partyTick, partyWash, startFinale } = sceneParty;

  let lampDbg = null, lampFaultNow = null;
  // 8b1 — the roof board + the blade, kept in step with the workers' traces
  const BOARD_ID = 'bb-left';
  let sheetK = '', sheetV = null, bladeK = '', bladeV = null, boardCheck = 0, boardHeld = 0;
  // (CITY PART 2 — NEVER A GAME TWICE AS A SIGN: the speakeasy blade skips tonight's lit named signs — core/harbor-neon.js#bladeGame)
  const litTonight = key => { try { return neon && neon.litSigns ? neon.litSigns(key) : []; } catch { return []; } };
  const bladeGameOn = key => { const [y, m, d] = key.split('-').map(Number); return ghostAdGame(Date.UTC(y, m - 1, d, 23), signGames.map(g => g.id), litTonight(key)); };
  const boardGameOf = (key, l) => { try { let g = neon.boardPick(key, 0, l); const nx = new Date(Date.UTC(...key.split('-').map((v, i) => +v - (i === 1 ? 1 : 0))) + 864e5).toISOString().slice(0, 10), bl = [bladeGameOn(key), bladeGameOn(nx)]; for (let n = 1; n < 4 && g && bl.includes(g); n++) g = neon.boardPick(key, n, l) || g; return g === 'holdem' ? 'holdem-open' : g; } catch { return null; } };   // (CITY G: the day's pick of HOLD'EM = the playable game — NOW OPEN, never COMING SOON)
  // CITY FIXES + HOLD'EM — THE BASE POSTER (core/harbor-holdem.js): a day key the ad covers shows HOLD'EM instead of its game (the owner's
  // switch via the cached GET; &force=billboard-holdem (+ &holdem=open) = from TODAY on this phone — the billposter pastes it at his slot)
  let holdemForced = false;
  // (THE TRI-VISION's state — its functions below workBoard; declared up here: boardSync reads it)
  let jaywalkForced = false, dropForced = false;
  const benchK = new Map(), BENCH_XF_S = 0.25;   // (THE BENCH OVER THE TAXI: each bench overlay's own fade, 1 = shown)
  const tri = { pick: null, shown: 0, lastN: null, turn: null, swap: false, warmed: false, art: new Map(), jw: null, jwOpen: false, openWarmed: false, fails: 0, retryAt: 0, dr: null, drWarm: false, drRetry: 0, row: {}, rowWarm: {} };   // (the row faces: row[id] — its poster decoded)
  const triWarmFailed = what => {
    tri.warmed = false; tri.fails++;
    tri.retryAt = performance.now() + [3e3, 15e3, 60e3, 300e3][Math.min(tri.fails - 1, 3)];
    if (tri.fails === 1 || tri.fails === 4) reportError(new Error(`THE TRI-VISION: ${/HIGH RISE/.test(what) ? '' : 'JAYWALK’s '}${what} failed to load (try ${tri.fails}) — the board stays on HOLD'EM until it does`), 'trivision art');
  };
  const triTurns = [];
  const boardWant = (key, l) => {
    if (!holdemForced && clock.force.has('billboard-holdem') && LK.local) { holdemForced = true; const dk = workDayOf(clock.now() / 1000, LK.local.off || 0); setHoldemForce({ since: clock.force.has('work-billposter') ? dk.key : workDayOf(clock.now() / 1000 - 86400, LK.local.off || 0).key, bar: qp.get('holdem') === 'open' ? 'open' : 'soon' }); }   // (up all day; with &force=work-billposter from TODAY — the paste to watch)
    return holdemShow(key) || boardGameOf(key, l);
  };
  let boardHintKey = '', boardInSig = '';
  // LOBBY 2.0 A — THE ANNOUNCEMENT BILLBOARD CROSS-FADES (the owner, Nov 3 8:46 pm: his message "snaps on"): the board's swap lands on three
  // layers at once (the baked poster, the crisp lettering, the night lamps) — so at the swap the board is copied ONCE as it looks on screen
  // (the city canvas + its crisp canvases over it) and that copy FADES OUT over the new board (opacity only: a crisp item's CSS opacity, or
  // the city canvas's alpha when the crisp layer is off) — ~0.9 s eased; reduced motion = a quick plain fade (0.25 s); the same back to the
  // normal board at the end. Before the reveal (a fresh load mid-announcement) there is nothing to fade: the message is simply there.
  const BXF_MS = 900, BXF_RM_MS = 250;
  const bxf = { cv: null, at: -1, ms: BXF_MS, n: 0, box: null, last: -1, shown: null };
  function boardSnap() {
    if (shownAt < 0) return;
    const rb = (neon.boards() || []).find(b => b.spot && b.spot.mount === 'speak'); if (!rb || !rb.rect) return;
    const R0 = rb.rect, T = ctx.getTransform ? ctx.getTransform() : null; if (!T) return;
    const dx = Math.floor(T.a * R0.x + T.e), dy = Math.floor(T.d * R0.y + T.f), dw = Math.ceil(T.a * R0.w), dh = Math.ceil(T.d * R0.h);
    if (!(dw > 2 && dh > 2)) return;
    if (!bxf.cv) bxf.cv = document.createElement('canvas');
    if (bxf.cv.width !== dw || bxf.cv.height !== dh) { bxf.cv.width = dw; bxf.cv.height = dh; }
    const x = safeCtx(bxf.cv); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, dw, dh); x.globalAlpha = 1;
    try { x.drawImage(canvas, dx, dy, dw, dh, 0, 0, dw, dh); } catch { return; }
    // (the crisp lettering over it — its own canvases, at their own ratio, at the opacity they show)
    const host = canvas.parentElement, cr = canvas.getBoundingClientRect();
    for (const cv of host ? host.querySelectorAll('canvas.hc-crisp') : []) {
      if (cv.style.display === 'none' || !cv.width) continue;
      const l = parseFloat(cv.style.left) || 0, t = parseFloat(cv.style.top) || 0, w = parseFloat(cv.style.width) || 0, hh = parseFloat(cv.style.height) || 0;
      const k = canvas.width / Math.max(1, cr.width), bx = l * k - dx, by = t * k - dy, bw = w * k, bh = hh * k;
      if (bx > dw || by > dh || bx + bw < 0 || by + bh < 0) continue;
      x.globalAlpha = Math.max(0, Math.min(1, cv.style.opacity === '' ? 1 : Number(cv.style.opacity)));
      try { x.drawImage(cv, bx, by, bw, bh); } catch { /* fine */ }
    }
    x.globalAlpha = 1;
    bxf.box = { x: R0.x, y: R0.y, w: R0.w, h: R0.h }; bxf.at = performance.now(); bxf.ms = !S.motion ? BXF_RM_MS : BXF_MS; bxf.n++;
  }
  /** the old board's copy still fading: its alpha now (1 → 0, eased), or 0 */
  function boardXfA(now = performance.now()) {
    if (bxf.at < 0 || !bxf.cv) return 0;
    const u = (now - bxf.at) / bxf.ms; if (u >= 1) { bxf.at = -1; return 0; }
    const e = u * u * (3 - 2 * u); bxf.last = 1 - e; return 1 - e;
  }
  /** the board's hint now: the queue's (billboard.*) on the city's clock, or the preview's (&force=billboard-hints: &hint= fireworks | party |
   *  lookup | postcard — 20 s on, 10 s off, looping) */
  function boardHintNow() {
    const lc = LK.local; if (!lc) return null;
    if (clock.force.has('billboard-hints')) {
      const k = qp.get('hint') || 'fireworks', fa = forceAtOf('billboard-hints'), on = fa == null || (((clock.now() / 1000 - fa) % 30) + 30) % 30 < 20;
      if (!on) return null;
      const P = { fireworks: ['FIREWORKS', 'TONIGHT 9:30'], party: ['STREET PARTY', 'FROM 8'], lookup: ['LOOK UP', 'ANY MINUTE'], postcard: ['LAST WEEK', 'BLACKBIRD'] }[k] || ['FIREWORKS', 'TONIGHT 9:30'];
      return { lines: P, art: k === 'postcard' ? 'blackbird' : null };
    }
    return hintAt(lc, clock.now() / 1000, { off: lc.off != null ? lc.off : (LK.local && LK.local.off) || 0 });
  }
  function boardSync(tr) {
    lampFaultNow = tr.lampFault || null;
    const now = performance.now();
    // (only the SCHEDULE waits: a change of the board's INPUTS — a panel / link force, the owner's messages, the intercom's headline, the HOLD'EM
    //  switch — is a deliberate act: it lands at once, even in the load's window)
    const inSig = `${[...clock.force].sort().join(',')}|${ownerMessages().map(m => m.id).join(',')}|${(intercomHead() || []).join('|')}|${holdemRev()}|${jaywalkRev()}`;
    if (shownAt < 0) boardInSig = inSig; else if (inSig !== boardInSig) boardInSig = null;
    const loadQuiet = shownAt >= 0 && now - shownAt < LOAD_LOG_MS && boardInSig != null;   // (synced every frame BEFORE the reveal — tryReveal syncs it too)
    const TF = triFrame(tr);   // (THE TRI-VISION: the turn clock, every frame — its face is the board's want)
    if ((shownAt < 0 || now - boardCheck > 500) && now > boardHeld && (!loadQuiet || tri.swap || (TF && !boardHintKey && neon.boardGame(BOARD_ID) !== TF[tri.shown]))) {
      boardCheck = now;
      const want = (TF ? TF[tri.shown] : null) || boardWant(tr.board.key), dead = tr.boardLampDead == null ? null : tr.boardLampDead;
      // SCHED Group 4 — THE BOARD's HINTS (core/harbor-billboard.js — the timetable's billboard.* queue): a hint takes the WHOLE board for its
      // spell, then the day's game is back (never while the billposter pastes); &force=billboard-hints&hint=<kind> previews one on a loop
      const hint = tr.board.pasting || clock.force.has('no-hints') ? null : boardHintNow();
      const hk = hint ? `${hint.lines.join('|')}|${hint.art || ''}` : '';
      // (a re-layout of the neon rebuilds the board with its game: a hint spell re-applies itself whenever the board shows a game)
      if (hint ? hk !== boardHintKey || neon.boardGame(BOARD_ID) != null : hk !== boardHintKey || (want && (neon.boardGame(BOARD_ID) !== want || neon.boardDead(BOARD_ID) !== dead))) {
        boardHintKey = hk;
        // (a fade only when what the board SHOWS changes — a neon re-layout that rebuilds the same message is no swap)
        const showKey = hint ? `h:${hk}` : `g:${want}|${dead}`;
        if (showKey !== bxf.shown) { triNote(tri.swap && !hint ? 'swap (under the slats)' : 'swap + SNAPSHOT fade', `${bxf.shown} → ${showKey}`); if (tri.swap && !hint) tri.swap = false; else boardSnap(); bxf.shown = showKey; }   // (boardSnap itself skips a board not shown yet — a fresh load; THE TRI-VISION's swap lands under its slats / as a cut — no fade)
        if (hint) neon.billboard(BOARD_ID, { lines: hint.lines, art: hint.art, dead });
        else if (want) neon.billboard(BOARD_ID, { game: want, dead });   // (the board shows the key's game; a paste in progress keeps the OLD one under the sheets)
      }
    }
  }
  function workBoard(c, tr) {
    boardSync(tr);
    if (tri.turn && !crisp.on) { const u = triU(); if (u != null) drawTri(c, u, dpr); }   // (THE TRI-VISION: the slats in the city's canvas when there is no crisp layer)
    const ps = tr.board.pasting;
    if (!ps || !bakeTones) return;
    const g = boardWant(ps.to), key = `${g}|${toneKey(TW)}|${camSig}|${tr.boardLampDead}`;
    if (key !== sheetK) { sheetK = key; const b = neon.boardArt(BOARD_ID, { game: g, dead: tr.boardLampDead }); sheetV = b ? sheetArt(b, bakeTones, dpr) : null; }
    if (sheetV) drawSheets(c, sheetV, ps);
  }
  // (THE TRI-VISION's notes: moved verbatim to docs/harbor.md "THE BOOT TRIM" — THE BOOT HANG PASS)
  const triForce = () => (clock.force.has('trivision') ? triKnobs().force : 0);
  const triRect = () => { const rb = (neon.boards() || []).find(b => b.spot && b.spot.mount === 'speak'); return rb && rb.rect ? rb.rect : null; };
  /** a face's pre-render at a dpr (cached per look — the city's tones step slowly; a new camera / dead lamp / dpr = a new one) */
  function triArt(game, dead, d) {
    const k = `${game}|${toneKey(TW)}|${camSig}|${dead}|${d}`;
    let a = tri.art.get(k);
    if (!a) { const b = neon.boardArt(BOARD_ID, { game, dead }); a = b ? sheetArt(b, bakeTones, d) : null; if (tri.art.size > 6) { for (const v of tri.art.values()) if (v && v.canvas) v.canvas.width = v.canvas.height = 0; tri.art.clear(); } tri.art.set(k, a); }
    return a;
  }
  /** the turn's progress now (0 → 1, held at 1 until the new board's bake has LANDED + faded — CITY A: no fixed 3 s; the knob's holdMax is only
   *  the safety cap), or null when it's over — core/harbor-trivision.js#triProgress */
  function triU() {
    const T = tri.turn; if (!T) return null;
    const e = clock.now() / 1000 - T.at, fr = neon.fresh(), baking = !!(fr && fr.rev > freshDone) || neon.boardGame(BOARD_ID) !== T.game;
    const u = triProgress(e, T.dur, baking, triKnobs().holdMax || 20);
    if (u == null) { if (baking) triHeldOut++; tri.turn = null; }
    return u;
  }
  let triHeldOut = 0, rbSwapped = false;   // (rbSwapped: the crisp poster copy is off while a swapped board's bake is out — it comes back as a cut)
  const triLog = [];   // (CITY A — THE BILLBOARD FLASH's probe: the board's events on the city clock — a swap, a snapshot crossfade, a turn, a landed bake)
  const triNote = (ev, x = '') => { triLog.push(`${(clock.now() / 1000).toFixed(2)} ${ev}${x ? ` ${x}` : ''}`); if (triLog.length > 40) triLog.shift(); };   // (CITY A: turns whose hold ran out before the new bake landed — 0 expected; the debug hook shows it)
  // (THE SCHOOL-BOOK FIX — ONE THING AT A TIME: every sign art in an idle slot of its own (turns.js); the board's PICKED face — it holds the reveal — first in line)
  const artTurn = (id, f) => turn(`${id}-art`, f, { first: shownAt < 0 && tri.pick === id });
  const ROW_ART = { highrise: () => artTurn('highrise', () => lazyImport(import('./highrise-art.js'), './highrise-art.js', import.meta.url)), freefall: () => artTurn('freefall', () => lazyImport(import('./freefall-art.js'), './freefall-art.js', import.meta.url)) };   // (the row faces' painters — lazy)
  /** the faces the board turns between today, once JAYWALK's art has decoded (warmed after the reveal) — else null (HOLD'EM alone) */
  function triFacesNow(key) {
    if (!jaywalkForced && (clock.force.has('billboard-jaywalk') || clock.force.has('trivision')) && LK.local) { jaywalkForced = true; setJaywalkForce({ since: workDayOf(clock.now() / 1000 - 86400, LK.local.off || 0).key, bar: qp.get('jaywalk') === 'open' ? 'open' : 'soon' }); }
    if (!dropForced && clock.force.has('billboard-drop') && LK.local) { dropForced = true; setDropForce({ since: workDayOf(clock.now() / 1000 - 86400, LK.local.off || 0).key }); }
    const F = key ? triFaces(key, clock.now()) : null, needJw = !!F && F.some(isJaywalkId), needDr = !!F && F.includes('drop');
    // (CITY F — THE OPEN NOW BILLBOARD: the face the board turns to decides WHICH picture warms — COMING SOON's art, or from the OPEN DAY the
    //  owner's poster (jaywalk-art.js#warmJaywalk(…, open)); a face shows only once ITS picture has decoded)
    const needOpen = !!F && F.includes('jaywalk-open'), needSoon = !!F && F.includes('jaywalk');
    // (CITY H2 — ONE FACE FROM THE FIRST FRAME (the 4:03 pm entry): the face the board OPENS on is picked from ALL of today's faces by their
    //  switch dates (newestFace) — and that ONE face's picture warms at once, before the reveal; the others after it, as ever)
    if (F && tri.lastN == null) tri.pick = F[newestFace(F, faceDates())];   // (until it opens the pick follows the feed — COMING SOON → NOW OPEN)
    const early = f => shownAt >= 0 || tri.pick === f;
    if (needSoon && !tri.warmed && early('jaywalk') && performance.now() >= tri.retryAt) { tri.warmed = true; artTurn('jaywalk', () => lazyImport(import('./jaywalk-art.js'), './jaywalk-art.js', import.meta.url)).then(m => { if (!destroyed) m.warmJaywalk(() => { if (destroyed) return; tri.jw = m; tri.fails = 0; setJaywalkPainter(m.paintJaywalk); boardCheck = 0; }, why => { if (!destroyed) triWarmFailed(`poster art (${why})`); }); }).catch(e => { if (!destroyed) triWarmFailed(`painter (${(e && e.message) || e})`); }); }   // (the poster's module + its art: AFTER the reveal — never the boot graph)
    if (needOpen && !tri.openWarmed && early('jaywalk-open') && performance.now() >= tri.retryAt) { tri.openWarmed = true; artTurn('jaywalk-open', () => lazyImport(import('./jaywalk-art.js'), './jaywalk-art.js', import.meta.url)).then(m => { if (!destroyed) m.warmJaywalk(() => { if (destroyed) return; tri.jwOpen = true; tri.fails = 0; setJaywalkPainter(m.paintJaywalk); boardCheck = 0; }, why => { if (destroyed) return; tri.openWarmed = false; triWarmFailed(`the open-now poster (${why})`); }, true); }).catch(e => { if (destroyed) return; tri.openWarmed = false; triWarmFailed(`painter (${(e && e.message) || e})`); }); }
    if (needDr && !tri.drWarm && early('drop') && performance.now() >= tri.drRetry) { tri.drWarm = true; artTurn('drop', () => lazyImport(import('./drop-art.js'), './drop-art.js', import.meta.url)).then(m => { if (!destroyed) m.warmDrop(() => { if (destroyed) return; tri.dr = m; setDropPainter(m.paintDrop); boardCheck = 0; }); }).catch(e => { if (destroyed) return; tri.drWarm = false; tri.drRetry = performance.now() + 15e3; reportError(new Error(`THE TRI-VISION: THE DROP's painter failed to load (${(e && e.message) || e})`), 'trivision art'); }); }
    for (const id of ROW_FACES) if (F && F.includes(id) && !tri.rowWarm[id] && early(id) && performance.now() >= tri.retryAt) { tri.rowWarm[id] = true; ROW_ART[id]().then(m => { if (!destroyed) m.warm(() => { if (destroyed) return; tri.row[id] = true; tri.fails = 0; setRowPainter(id, m.paint); boardCheck = 0; }, why => { if (!destroyed) { tri.rowWarm[id] = false; triWarmFailed(`${id} poster (${why})`); } }); }).catch(e => { if (!destroyed) { tri.rowWarm[id] = false; triWarmFailed(`${id} painter (${(e && e.message) || e})`); } }); }   // (lazy — never the boot graph; a failure retries on the backoff)
    if (!F) return null;
    const G = F.filter(f => (f !== 'jaywalk' || tri.jw) && (f !== 'jaywalk-open' || tri.jwOpen) && (f !== 'drop' || tri.dr) && (!ROW_FACES.includes(f) || tri.row[f]));
    return G.length >= 2 ? G : null;
  }
  /** every frame (boardSync): the clock's turn → a turn from the face on show to the clock's (never a pop-in) → the faces [A, B], or null */
  function triFrame(tr) {
    tri.key = tr.board.key;
    const F = triFacesNow(tr.board.key);
    if (!F) { tri.lastN = null; tri.shown = 0; tri.turn = null; tri.faces = null; return null; }
    if (tri.faces && tri.faces.join() !== F.join()) { const was = tri.faces[tri.shown]; tri.shown = Math.max(0, F.findIndex(f => f === was || (isJaywalkId(f) && isJaywalkId(was)))); }   // (CITY H2: COMING SOON → NOW OPEN stays JAYWALK — never a fall back to face A)
    tri.faces = F;
    const K = triKnobs(), C = triClock(clock.now() / 1000, K, triForce(), F.length);
    // (the first frame it's up — CITY H1, THE BOARD OPENS ON THE NEWEST GAME: it turns at once to the face switched on most recently
    //  (core/harbor-trivision.js#newestFace), then the shared clock's turns as ever; was: it kept HOLD'EM until the next turn)
    // (CITY H2: the PICK, never a face that merely warmed first — until the pick's picture is in (≤ 4 s after the reveal: then the newest of what
    //  is in) the board waits on its base face; before the reveal the opening is a plain CUT — the first painted frame is already the pick)
    if (tri.lastN == null) {
      let o = F.indexOf(tri.pick);
      if (o < 0) { if (shownAt < 0 || performance.now() - shownAt < 4000) { tri.faces = null; return null; } o = newestFace(F, faceDates()); }
      tri.lastN = C.n; tri.opened = F[o];
      if (o !== tri.shown && shownAt >= 0 && !tr.board.pasting && boardHintKey === '') triTurnTo(F, o, { id: `o${C.n}`, at: clock.now() / 1000 }, K); else { tri.shown = o; tri.swap = true; }
      return F;
    }
    if (C.n === tri.lastN) {
      if (tri.turn && !tri.turn.click2 && C.u != null && C.u > 0.62) { tri.turn.click2 = true; triClick(0.12); }
      return F;
    }
    tri.lastN = C.n;
    const hint = tr.board.pasting || boardHintKey !== '';
    if (hint) { tri.shown = C.face; return F; }   // (a message holds the whole board: the face moves on under it — after it, the clock's face is back)
    if (C.u == null || C.face === tri.shown) return F;   // (a return from the background mid-cycle: the next turn sets it right)
    triTurnTo(F, C.face, C, K, tr);
    return F;
  }
  /** a turn from the face on show to F[to] (C: { id, at } — the clock's turn, or the opening one) */
  function triTurnTo(F, to, C, K, tr = null) {
    const from = tri.shown; tri.shown = to; tri.swap = true; boardCheck = 0;
    if (!S.motion || document.visibilityState !== 'visible') { tri.turn = null; return; }   // (reduced motion: a cut at the turn)
    const R = triRect(), dead = tr && tr.boardLampDead != null ? tr.boardLampDead : null;
    if (!R || !bakeTones) { tri.turn = null; return; }
    const d = crisp.on ? crisp.dpr : dpr;
    tri.turn = { id: C.id, at: C.at, dur: K.turn, game: F[to], R, d, art: [triArt(F[from], dead, d), triArt(F[to], dead, d)], click2: false };
    triTurns.push({ id: C.id, from: F[from], to: F[to], at: C.at }); triNote('turn', `${F[from]} → ${F[to]}`);   // (the test hook's log — the last few)
    if (triTurns.length > 8) triTurns.shift();
    triClick(0.18);
  }
  /** the slats' click: a dial's detent (the radio desk's — the city's SFX bus: quiet, "felt not heard"; silent when the effects are off) */
  function triClick(gain) { const R = triRect(); try { snd.play('radio-tick', { gain, pan: R && W ? Math.max(-0.6, Math.min(0.6, ((R.x + R.w / 2) / W - 0.5) * 1.2)) : 0 }); } catch { /* polish */ } }
  /** THE SLATS at u: each a three-faced prism turning 120° (the old face going round to the left, the new coming round from the right), the light
   *  on the face square to the street, a dark seam between the slats (only while they turn — the still board is the poster) */
  function drawTri(x, u, d) {
    const T = tri.turn, A = T && T.art[0], B = T && T.art[1]; if (!A || !B) return false;
    const R = T.R, n = triKnobs().slats, sw = R.w / n, kx = A.canvas.width / R.w, seam = Math.min(1, u * 6, (1 - u) * 6 + (u >= 1 ? 0 : 0));
    x.save(); x.beginPath(); x.rect(R.x, R.y, R.w, R.h); x.clip();
    for (let i = 0; i < n; i++) {
      const v = slatU(i, n, u), L = slatLook(v), x0 = R.x + i * sw, wa = sw * L.a, wb = sw * L.b;
      if (wa > 0.02) { x.drawImage(A.canvas, i * sw * kx, 0, sw * kx, A.canvas.height, x0, R.y, wa, R.h); if (L.la < 0.995) { x.fillStyle = `rgba(4,3,8,${((1 - L.la) * 0.9).toFixed(3)})`; x.fillRect(x0, R.y, wa, R.h); } }
      if (wb > 0.02) { x.drawImage(B.canvas, i * sw * kx, 0, sw * kx, B.canvas.height, x0 + wa, R.y, wb, R.h); if (L.lb < 0.995) { x.fillStyle = `rgba(4,3,8,${((1 - L.lb) * 0.9).toFixed(3)})`; x.fillRect(x0 + wa, R.y, wb, R.h); } }
      if (v > 0.02 && v < 0.98) { x.fillStyle = 'rgba(255,240,220,0.22)'; x.fillRect(x0 + wa - 0.18, R.y, 0.36, R.h); }   // (the prism's lit edge)
      if (seam > 0.01 && i) { x.fillStyle = `rgba(6,4,10,${(0.6 * seam).toFixed(3)})`; x.fillRect(x0 - 0.2, R.y, Math.max(0.4, 1.2 / d), R.h); }
    }
    x.restore(); return true;
  }
  function workBlade(c, tr) {
    const g = speakCtxFor(clock.now() + (tr.monday && !workForced() ? 0 : 7 * 864e5)).game;      // (the NEW week's name — on a Monday this week's; a preview: next week's)
    const key = `${g ? g.id + '|' + (g.style ? g.style.key : '') : ''}|${toneKey(TW)}|${camSig}`;
    if (key !== bladeK) { bladeK = key; bladeV = bladeArt(L, bakeTones, g, dpr); }
    if (bladeV) drawBlade(c, bladeV, tr.blade, performance.now() / 1000);
  }
  // (8P — THE PEOPLE's inputs' notes: moved verbatim to docs/harbor.md "THE BOOT TRIM" — THE BOOT HANG PASS)
  let hcLast = null, steamAt = -1e12;
  const harborSteam = () => { const u = (clock.now() - steamAt) / 1000; return u < 0 || u > 9 ? 0 : u < 0.6 ? u / 0.6 : u < 5 ? 1 : 1 - (u - 5) / 4; };
  function harborClock(ms) {
    const off = LK.local ? LK.local.off : null, f = clock.force;
    if (off == null || !S.motion) { hcLast = ms; return; }
    const a = hcLast == null ? ms : hcLast; hcLast = ms;
    if (ms - a > 5000 || ms <= a) return;                                // (a jump: a preview, a return from the background — never a burst)
    const hourAt = t => Math.floor((t / 1000 + off * 60) / 3600);
    // (the previews: every 30 s — POLISH 5: counted from the moment each was switched on, the first 1.5 s after it, never up to 30 s later)
    const tick30 = id => { const s0 = forceAtOf(id); if (s0 == null) return false; const k = x => Math.floor((x / 1000 - s0 - 1.5) / 30); return k(ms) !== k(a) && k(ms) >= 0; };
    if (hourAt(ms) !== hourAt(a) || (f.has('ships-bell') && tick30('ships-bell'))) { const h = ((hourAt(ms) % 24) + 24) % 24; if (h !== 12 || f.has('ships-bell')) snd.play('ships-bell', { gain: 0.8, pan: 0.45 }); }
    if ((hourAt(ms) !== hourAt(a) && ((hourAt(ms) % 24) + 24) % 24 === 12) || (f.has('steam-whistle') && tick30('steam-whistle'))) { steamAt = ms; if (snd.ducked) snd.ducked('steam-whistle', { gain: 1, pan: 0.4, depth: 0.5 }); }
    for (const h of hornsBetween(a, ms, off)) { if (h.kind === 'rosie-dinner') { if (snd.ducked) snd.ducked('ship-horn', { gain: 1, pan: 0.4, depth: 0.55 }); } else snd.play('ship-horn', { gain: 0.7, pan: 0.4 }); }
    if (f.has('dinner-horn') && tick30('dinner-horn')) { if (snd.ducked) snd.ducked('ship-horn', { gain: 1, pan: 0.4, depth: 0.55 }); }
    // 9e — SUNDAY MORNING's CHURCH BELLS (plan.md "FILLING THE DEAD TIMES — DECIDED" (3)): far off + soft, 9:00 + 10:45 on Sundays (the
    // ship's bell keeps the hour); &force=church-bells: every 30 s
    { const minAt = t => Math.floor((t / 1000 + off * 60) / 60), dowAt = t => new Date(t + off * 60000).getUTCDay();
      const m1 = minAt(ms), m0 = minAt(a), mm = ((m1 % 1440) + 1440) % 1440;
      if ((m1 !== m0 && dowAt(ms) === 0 && (mm === 9 * 60 || mm === 10 * 60 + 45)) || (f.has('church-bells') && tick30('church-bells'))) snd.play('church-bells', { gain: 0.9, pan: -0.35 }); }
  }
  let lgMemo = null, lgStartled = -1;
  function legendForPeople() {
    if (!legends || clock.force.has('no-legends')) return null;
    const nowS = clock.now() / 1000, st = legends.state();
    { const ch = !st && champ && champ.legend ? champ.legend() : null; if (ch && (!lgMemo || Math.abs(lgMemo.t0 - ch.t0) > 2)) lgMemo = ch; if (ch) return lgMemo; }   // (THE BOOT CLEANUP: the announcement's TR-3B known a few seconds ahead — the crowd's plan for it is made in idle time, not in its first frame)
    if (st) {
      const t0 = Math.round((nowS - Math.max(0, st.s)) * 2) / 2;
      if (!lgMemo || lgMemo.kind !== st.kind || Math.abs(lgMemo.t0 - t0) > 2) lgMemo = { kind: st.kind, t0 };
      if (st.kind === 'ufo' && st.s >= 5.6 && lgStartled !== lgMemo.t0 && wild) { lgStartled = lgMemo.t0; try { wild.startle(); } catch { /* no wildlife */ } }
      return lgMemo;
    }
    if (lgMemo && nowS - lgMemo.t0 < 4 * 3600 && nowS - lgMemo.t0 < (lgMemo.kind === 'ufo' ? UFO_LEN : TR3B_LEN) + 600) return lgMemo;   // (SCHED: the next one may come the same evening — a memo holds 10 min past its run)
    if (LK.local && !LK.alwaysNight && !LK.storm) {
      const lg = legendNear(LK.local, 60);   // (SCHED: tonight's next big one — several a night now)
      // (Oct 25: known a minute AHEAD too — the traffic's hold starts a few seconds before the craft shows)
      if (lg && !(lg.kind === 'ufo' && (LK.rain || 0) > 0.2)) { const s = lg.s; lgMemo = { kind: lg.kind, t0: Math.round((nowS - s) * 2) / 2 }; return lgMemo; }
    }
    return null;
  }
  // Oct 25 — NO TRAFFIC DURING THE LEGENDARIES (core/harbor-legend.js#trafficHold): the hold on every vehicle's start, now; the planners
  // read it through peopleFrame's legend; the street under the dock (roadLight) + the raid read it here
  // CITY A — item 20, NO TRAFFIC DURING THE FIREWORKS: the show under way or due in the next 10 min (the crowd's list — the evening's + a preview's)
  //  is a hold for every vehicle planner, like a legendary's; the people's witnesses keep reacting to legendaries only (legendForPeople)
  const fwShowNow = () => { try { const nowS = clock.now() / 1000, c = fwCrowd(), sh = ((c && c.fwShows) || []).filter(x => !x.tr3b && x.t1 + HOLD.fireworksTail > nowS && x.t0 < nowS + 600).sort((p, q) => p.t0 - q.t0)[0]; return sh ? { kind: 'fireworks', t0: sh.t0, len: sh.t1 - sh.t0 } : null; } catch { return null; } };
  const trafficLegend = () => (champ && champ.hold()) || legendForPeople() || fwShowNow();
  const trafficHoldNow = () => { const h = trafficHold(trafficLegend()); return h ? { t0: h[0], t1: h[1], on: inHold(h, clock.now() / 1000), kind: (trafficLegend() || {}).kind || null } : null; };
  const frontHoldNow = () => { const sp = !clock.force.has('no-people') && people.party ? people.party() : null, h = sp && sp.hold; return h && inHold(h, clock.now() / 1000); };
  const giantUp = () => !!(hprops && hprops.giantOn && !clock.force.has('no-holiday-props') && hprops.giantOn(HS, HP));
  const peopleFrame = () => ({ snowWork: snowWorkNow(), ms: clock.now(), off: LK.local ? LK.local.off : null, rain: LK.rain || 0, blizzard: WXS ? WXS.blizzard || 0 : 0, fog: LK.fog || 0, snow: LK.snow || 0, temp: (() => { const tc = tempNow(); return tc != null ? tc : SN.stage !== 'none' ? -2 : null; })(), wind: WXS ? WXS.gust : LK.wind || 0, event: centre.active() || giantUp() || sceneHoliday.xpUp(), tree: sceneHoliday.treeGather(), ring: !centre.active() && (giantUp() || sceneHoliday.xpUp()) /* (11a-2: the dance RINGS the giant jack-o'-lantern) */, season: L.season, seed: L.seed || 1924, legend: legendForPeople(), trafficLegend: trafficLegend(), raid: raidPlanNow(), holiday: HS, hpieces: HP, solids: clock.force.has('no-holiday-props') ? null : HP /* (NIGHT-A2: the standing props' footprints — people.js) */, local: LK.local, forceHoliday: clock.force, forceAt: id => (clock.force.has(id) ? forceAtOf(id) * 1000 : null) /* (the clock ms the flag came on) */,
    forceWork: workForced(), forceWorkAt: workForceAt(), noWork: clock.force.has('no-work'), dusk: duskFor, hot: hotDay, flush: () => flushOk(), rush: clock.force.has('shoppers') ? () => 1 : XP.bf ? tt => rushAtT(tt, LK.local ? LK.local.off : 0) : null,
    forceJog: clock.force.has('joggers'), forceBus: clock.force.has('bus'), forceBusAt: forceAtOf('bus'), forceDoors: clock.force.has('doors'), forceDance: clock.force.has('dance'), forceDanceAt: forceAtOf('dance'), deck: partyDeckNow(), forceCircle: clock.force.has('circle'), forceCircleAt: forceAtOf('circle'), danceKind: qp.get('dance') || null, noStreetParty: clock.force.has('no-street-party'), partyForced: !clock.force.has('no-party') && (clock.force.has('party') || clock.force.has('dance')), /* (NIGHT-B: THE STREET PARTY — its crowd at the peak under the PARTY preview; &force=dance a break every 5 min) */ forceStandAt: clock.force.has('cabstand') ? forceAtOf('cabstand') : null, forceBenchAt: clock.force.has('waterbench') ? forceAtOf('waterbench') : null, forceDogAt: clock.force.has('dogwalk') ? forceAtOf('dogwalk') : null, noDance: clock.force.has('no-dance'), blocked: danceBlocked, ...fwCrowd(), shopOpen: t => { const h = ((((t + (LK.local ? LK.local.off : 0) * 60) / 3600) % 24) + 24) % 24; return h >= 9 && h < 18; } });
  // 8b1 — THE WILDLIFE's inputs: the clock + the place, the weather, the moon, the people now (their positions: the scares), the window
  // life's dusk (the outside cat never with the window cat), the previews (&force=pigeons, coyote, … — wildlife.js#WILD_FORCES)
  let moonK = 0, moonAt = -1e12, winDark = null, winDarkAt = -1e12;
  const wildFrame = () => {
    const ms = clock.now();
    if (Math.abs(ms - moonAt) > 6e5) { moonAt = ms; try { moonK = moonPhase(ms).illum; } catch { moonK = 0; } }
    if (Math.abs(ms - winDarkAt) > 6e4) { winDarkAt = ms; try { const d = speak.life().dark; winDark = Array.isArray(d) ? d : null; } catch { winDark = null; } }
    return { ms, off: LK.local ? LK.local.off : 0, tz: clock.tz, lat: LK.lat, lon: LK.lon, season: L.season, seed: L.seed || 1924, rain: LK.rain || 0, snow: LK.snow || 0, wind: LK.wind == null ? 3 : LK.wind,
      moon: moonK, force: clock.force, tier, motion: S.motion, holiday: HS, hpieces: HP, people: clock.force.has('no-people') ? [] : people.positions(), dark: litK(DK, 'lamps'), windowDark: winDark, t: performance.now() / 1000,
      hydrant: () => { const cr = people.crew(); return cr && cr.traces ? cr.traces.hydrant || null : null; } };
  };
  function peopleEnv(lit, fadeIn) {
    const h = LK.local ? LK.local.h + LK.local.mi / 60 : 12;
    people.line(clock.force.has('line') ? Number(qp.get('n') || 6) : lobbyLine);
    const gl = hprops && hprops.giantLight ? hprops.giantLight() : null;
    return { noWands: clock.force.has('no-wands'), holCarry: HP && HP.pies ? 'pie' : XP.rush > 0.25 ? 'shop' : null, pointLights: gl ? [gl] : null, T: bakeTones, dark: litK(DK, 'lamps') * (lit > 0 ? 1 : 0.3), power: LB ? legendPow(W * 0.5, 'near', 209) : 1, t: performance.now() / 1000, mo: S.motion, season: L.season, rain: LK.rain || 0, fog: LK.fog || 0, windLook: WXS ? WXS.gust : LK.wind || 0, fade: fadeIn, tier, party: PT.on > 0.3, snd: S.motion ? snd : null,
      beat: PT.on > 0.05 && PT.beatsF != null ? { beatsF: PT.beatsF, punch: PT.punch || 0, pal: PT.palette, ...songEdge() } : null,   // (SP5: the song's edge — the dancers wind down, idle, pick up)
      wind: WF.v(0.5), windF: WF, W, wxDown: WXS && WXS.blizzard ? WXS.blizzard : 0, wxIce: WXS ? WXS.ice || 0 : 0 };   // (ATM-A: the shared wind — the smoke pulses with the gusts, the walkers lean into a strong one; ATM-B: the coats stream, the blizzard bows the heads)
  }
  let lobbyLine = 0, spillCls = false, partyDim = null, crowdMemo = null;
  /** NIGHT-C — the dancers' span on screen for the helicopter's beam: the pockets standing (their rings), the floor's back / middle / front,
   *  the pool's radius — cached per pockets + camera */
  function crowdSpan(sp) {
    if (!cam) return null;
    const pk = sp && Array.isArray(sp.list) ? sp.list : [], key = `${pk.length ? pk[0].id : '-'}|${pk.length}|${cam.W}x${cam.H}`;
    if (crowdMemo && crowdMemo.key === key) return crowdMemo.v;
    let x0 = Infinity, x1 = -Infinity;
    for (const p of pk) { const [sx] = project(cam, p.x, 0, p.z), r = 1.4 * cam.F / p.z; x0 = Math.min(x0, sx - r); x1 = Math.max(x1, sx + r); }
    if (!(x1 > x0)) { x0 = cam.W * 0.35; x1 = cam.W * 0.85; }
    const v = { x0: Math.max(cam.W * 0.08, x0), x1: Math.min(cam.W * 0.95, x1), y: groundY(cam, 44.5), y0: groundY(cam, 50), y1: groundY(cam, 39.5), r: 2.3 * cam.F / 44.5 };
    crowdMemo = { key, v };
    return v;
  }
  // ---- SKY-A — THE BLACKBIRD's TRIGGERS + HEIGHTS (core/harbor-blackbird.js)
  // the strip ABOVE the lit sign, under the corner buttons (≥ 28 pt — else, a short screen, the open sky under the tagline); in the
  // TR-3B's chase ACROSS the dark sign (its middle) while the drain holds it
  let bbSoloAt = 0, bbChaseKey = '', bbPreKey = '', bbSoloKey = '', bbWatchAt = 0, bbWatchPend = 0, bbForcedAt = -1e9, bbForcedN = 0, bbCbKey = '', bbCb = 0;
  const bbCorner = () => { const k = `${cam ? cam.W : 0}x${cam ? cam.H : 0}|${laneKey}`; if (k !== bbCbKey) { bbCbKey = k; let b = 0; try { for (const e of document.querySelectorAll('.menu-btn, .music-btn')) { const r = e.getBoundingClientRect(); if (r.height) b = Math.max(b, r.bottom); } } catch { /* tests */ } bbCb = b || safeTopV + 52; } return bbCb; };
  function bbStrip() {
    const tr = S.textRects, cb = bbCorner();
    if (!tr || !tr.neon) return { y: cb + 30, clip: cb + 2 };
    const top = Math.max(safeTopV + 8, cb + 6), bot = tr.neon.y - 4;
    if (bot - top >= 28) return { y: top + (bot - top) * 0.44, clip: cb + 2, clipBot: tr.neon.y + 6 };   // (SKY-B: the cone + ring stay above the lit letters — MODELS: a touch above the middle, the bigger cone's room below; its top passes behind the buttons)
    const tg = tr.tag || tr.neon;
    return { y: tg.y + tg.h + 24, clip: tg.y + tg.h + 4 };
  }
  function bbTick(fs, now) {
    if (!S.motion) { if (bb.on()) bb.stop(); return; }
    const nowMs = clock.now(), nowS = nowMs / 1000, W = cam ? cam.W : 402, busy = bb.on();
    bb.setArt(qp.get('bbart') || (clock.force.has('bb-drawn') ? 'drawn' : 'model'));
    // THE CHASE: every TR-3B — once the F-22s are ~⅓ across, the same direction (the tell first: it starts BB.tell s before)
    if (legends && legends.active()) {
      const d = legends.debug(), r = d && d.run, sAt = bbChaseAt();
      if (r && r.kind === 'tr3b' && `${r.at || ''}|${r.dir}` !== bbPreKey) { bbPreKey = `${r.at || ''}|${r.dir}`; bb.prefetch(); }   // (SKY-B: its sounds loaded at the TR-3B's start)
      if (r && r.kind === 'tr3b' && d.s >= sAt - BB.tell - 0.2 && d.s < sAt + 1) {
        const key = `${r.kind}|${r.at || ''}|${r.dir}`;
        if (key !== bbChaseKey && !busy) {
          bbChaseKey = key;
          const dark = !!(LB && LB.k > 0.5), tr = S.textRects, hy = dark && tr && tr.neon ? { y: tr.neon.y + tr.neon.h * 0.55, clip: bbCorner() + 2 } : bbStrip();
          bb.start('chase', nowMs + (sAt - d.s) * 1000, r.dir || 1, hy.y, { clipTop: hy.clip, clipBot: hy.clipBot });
        }
      }
    } else if (!busy && fs.now - bbForcedAt > 0) {
      // A PREVIEW (&force=blackbird + the panel's row): a solo flyby now, again every ~8 s while it's on (the tell first)
      if (clock.force.has('blackbird')) { const hy = bbStrip(); bbForcedN++; if (bb.start('forced', nowMs + (BB.tell + 1.5) * 1000, bbForcedN % 2 ? 1 : -1, hy.y, { clipTop: hy.clip, clipBot: hy.clipBot })) bbForcedAt = fs.now + 9500; }
      // THE SOLO SIGHTINGS (the timetable's blackbird.solo: every phone the same; a late load joins it mid-way)
      else if (now - bbSoloAt > 1000) {
        bbSoloAt = now;
        const pre = soloNear(nowS, LK.local ? LK.local.off : 0, L ? L.seed || 1924 : 1924, 0, 25);   // (SKY-B: its sounds loaded ~25 s ahead)
        if (pre && pre.id !== bbPreKey) { bbPreKey = pre.id; bb.prefetch(); }
        const f = soloNear(nowS, LK.local ? LK.local.off : 0, L ? L.seed || 1924 : 1924);
        if (f && f.id !== bbSoloKey) { bbSoloKey = f.id; const hy = bbStrip(); bb.start('solo', f.t * 1000, f.dir, hy.y, { clipTop: hy.clip, clipBot: hy.clipBot }); }
      }
    }
    // THE WATCHER's REWARD (this device's own clock, never announced: 60 visible minutes → one flyby, once a day)
    if (now - bbWatchAt > 5000) {
      bbWatchAt = now;
      try {
        const lc = LK.local, day = lc ? `${lc.y}-${lc.m}-${lc.d}` : '', key = 'na:bbwatch', st0 = JSON.parse(localStorage.getItem(key) || 'null');
        const r = watcherStep(st0, Date.now() / 1000, document.visibilityState === 'visible', day);
        localStorage.setItem(key, JSON.stringify(r.state));
        if (r.fire) bbWatchPend = 1;
        if (document.visibilityState === 'visible' || r.fire) lazyImport(import('../../profile/events.js'), '../../profile/events.js', import.meta.url).then(m => m.progressEvent(r.fire ? 'watch' : 'watchStart')).catch(() => {});
      } catch { /* private mode: no reward */ }
    }
    if (bbWatchPend && !bb.on() && !(legends && legends.active())) { const hy = bbStrip(); if (bb.start('watcher', nowMs + (BB.tell + 1.5) * 1000, Math.random() < 0.5 ? 1 : -1, hy.y, { clipTop: hy.clip, clipBot: hy.clipBot })) bbWatchPend = 0; }
    // THE FLYBY this frame (on its overlay) — the boom shakes the city a touch: the roof signs flicker, a few pigeons lift, the glass glints
    const dev = (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 2;
    if (bb.frame({ now: nowMs, W, H: cam ? cam.H : 874, dpr: dev, look: jetLook(LK), t: fs.t, motion: S.motion }, { duck: (slot, o) => (snd && snd.ducked ? snd.ducked(slot, o) : null), onShake: () => {
      try { neon.jolt(); } catch { /* fine */ }
      try { if (L && L.medallion) wild.scare(L.medallion.x, L.medallion.z, 3.2); } catch { /* fine */ }
      if (S.onFlash) S.onFlash({ near: 0.12, boom: true });
    } })) fastUntil = Math.max(fastUntil, performance.now() + 300);
  }
  // ---- THE MODELS PASS — THE MOTHMAN (core/harbor-mothman.js: his nights, the
  // swap's timing; screens/harbor/mothman.js: the two baked models + the eyes). The previews: &force=mothman (perched now), mothman-arrive
  // (the glide in → the stutter → perched), mothman-leave (the stutter → the glide away); &force=no-mothman keeps him away. Never with a
  // legendary running; in rain / snow / fog / a storm he fades (the weather passes in front of him); reduced motion: perched or not, no glide.
  let mmTipKey = '', mmTip = null, mmNeedle = null, mmShownS = null;
  // (a forced arrival / leaving starts at its fire moment — but never before the city shows: a link's waits for the reveal + 1.5 s)
  const mmAt = id => Math.max(forceAtOf(id), mmShownS != null ? mmShownS + 1.5 : Infinity);
  function mmTipOf() {
    if (!L || !L.towers || !cam) return null;
    const k = `${cam.W}x${cam.H}|${laneKey}`;
    if (k === mmTipKey) return mmTip;
    mmTipKey = k; mmTip = null;
    const t = L.towers.find(q => q.id === 'needle');
    if (t) { const tp = t.tiers[t.tiers.length - 1], cx = (tp.x0 + tp.x1) / 2; mmTip = project(L.cam, cx, tp.y0 + tp.h + (tp.crown ? tp.crown.h : 0) + (t.needle || 0), tp.z0); }
    return mmTip;
  }
  function mmState() {
    const nowS = clock.now() / 1000, f = clock.force;
    if (f.has('mothman-leave')) return { st: mothmanAt(null, { force: true, leaveAt: nowS - mmAt('mothman-leave') }), dir: 1 };
    if (f.has('mothman-arrive')) return { st: mothmanAt(null, { force: true, since: nowS - mmAt('mothman-arrive') }), dir: -1 };
    if (f.has('mothman')) return { st: mothmanAt(null, { force: true }), dir: 1 };
    if (f.has('no-mothman') || !LK.local) return { st: null, dir: 1 };
    const st = mothmanAt(LK.local);
    // (his side: seeded by the night — he arrives from one side, leaves by the other or the same)
    const n = st && st.night, dir = n ? ((Math.round((st.phase === 'out' ? n.leave : n.arrive) * 60) % 2) ? 1 : -1) : 1;
    return { st, dir };
  }
  function mmTick(fs) {
    if (mmShownS == null && shownAt >= 0) mmShownS = clock.now() / 1000;
    let { st, dir } = mmState();
    if (st && legends && legends.active()) st = null;
    if (st && !S.motion && st.model === 'glide') st = null;
    const vis = (1 - smooth(0.03, 0.15, Math.max(LK.rain || 0, LK.snow || 0, WXS ? WXS.snow || 0 : 0))) * (1 - smooth(0.3, 0.55, LK.fog || 0)) * (LK.storm ? 0 : 1);
    const dev = (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 2;
    const on = moth.frame({ st, tip: mmTipOf(), W: cam ? cam.W : 402, H: cam ? cam.H : 874, top: safeTopV, dpr: dev, t: fs.t, motion: S.motion, veil: 1 - vis * (shownAt >= 0 ? 1 : 0), dir }, {
      needle: k => { const q = k == null ? null : Math.round(k * 20) / 20; if (q !== mmNeedle) { mmNeedle = q; neon.moment('itemK', q == null ? null : { needle: q }); } },
    });
    if (on && st && st.model === 'glide') fastUntil = Math.max(fastUntil, performance.now() + 300);
  }
  // ---- THE TR-3B CASTS NO LIGHT ON THE CITY (ATM-A — the owner's MODELS review,
  // Oct 31: "no reflected light on the city at all" — SUPERSEDES SKY-A's "its lights light the world" + SKY-B's "keep the white + red on the
  // tower tops"). The glow on the drained rooftops + its pools on the harbor are gone; the craft's OWN lights (the corners, the hub, the red
  // orb — glowing + blinking on the craft, legends.js) stay; the drained city stays dark.
  /** SKY-A — the TR-3B's full-res overlay: cut out exactly what stands in front of it (the skyline's own bitmaps: far, near, the harbor's
   *  pieces, the billboards) — x already transformed to screen pt; box: the overlay's { left, top, w, h } */
  function cityCut(x, box) {
    for (const n of ['far', 'near', 'harbor', 'bill']) {
      const g = baker.group(n); if (!g || !g.ready || !g.cur) continue;
      const kx = g.cur.width / W, ky = g.cur.height / g.show.h, y0 = Math.max(box.top, g.show.y0), y1 = Math.min(box.top + box.h, g.show.y0 + g.show.h), x0 = Math.max(0, box.left), x1 = Math.min(W, box.left + box.w);
      if (y1 <= y0 || x1 <= x0) continue;
      x.drawImage(g.cur, x0 * kx, (y0 - g.show.y0) * ky, (x1 - x0) * kx, (y1 - y0) * ky, x0, y0, x1 - x0, y1 - y0);
    }
  }
  /** SKY-A — the signs the break helicopter never flies in front of (screen pt): the SIGNAL blade + the roof signs, OVERCLOCK, the WAIT /
   *  WALK lantern, the NEON sign — cached per camera */
  let avoidMemo = null;
  function heliAvoid() {
    if (!cam) return [];
    let ns = 0; try { ns = neon.signRects().length; } catch { /* fine */ }
    const key = `${cam.W}x${cam.H}|${laneKey}|${ns}|${L && L.crosswalk && L.crosswalk.lantern && L.crosswalk.lantern.box ? 1 : 0}|${S.textRects && S.textRects.neon ? 1 : 0}`;
    if (avoidMemo && avoidMemo.key === key) return avoidMemo.v;
    const v = [];
    try { for (const r of neon.signRects()) v.push(r); } catch { /* fine */ }
    try { const br = speak.bladeRect ? speak.bladeRect() : null; if (br) v.push(br); } catch { /* fine */ }
    const ln = L && L.crosswalk && L.crosswalk.lantern; if (ln && ln.box) v.push({ x: ln.box.x, y: ln.box.y, w: ln.box.w, h: ln.box.h });
    if (S.textRects && S.textRects.neon) v.push(S.textRects.neon);
    avoidMemo = { key, v };
    return v;
  }
  /** MODELS — what hides the patrol's near pass (a stop there climbs above it): the speakeasy's front up to its crest + the roof billboard */
  let occMemo = null;
  function heliOcc() {
    if (!cam || !L || !L.speakeasy) return [];
    let ns = 0; try { ns = neon.signRects().length; } catch { /* fine */ }
    let bd = null; try { bd = (neon.boards() || []).find(b => b.spot && b.spot.mount === 'speak' && b.rect); } catch { /* fine */ }
    const key = `${cam.W}x${cam.H}|${laneKey}|${ns}|${bd ? `${Math.round(bd.rect.x)},${Math.round(bd.rect.y)},${Math.round(bd.rect.w)},${Math.round(bd.rect.h)}` : '-'}`;
    if (occMemo && occMemo.key === key) return occMemo.v;
    const sp = L.speakeasy, [ax, ay] = project(cam, sp.x0, 0, sp.z0), [bx, by] = project(cam, sp.x1, SPEAK_V.crest, sp.z0), v = [{ x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax), h: Math.abs(ay - by) }];
    if (bd) { const r = bd.rect, lamps = r.h * 0.35; v.push({ x: r.x - 2, y: r.y - lamps, w: r.w + 4, h: r.h + lamps + 2 }); }
    try { for (const r of neon.signRects()) if (r.x < Math.max(ax, bx) && r.x + r.w > Math.min(ax, bx) && r.y + r.h > Math.min(ay, by) - 80) v.push(r); } catch { /* fine */ }
    occMemo = { key, v };
    return v;
  }
  /** PERF-A — THE SKY's TOPS (the owner, Nov 1: the festival's balloons sat BEHIND the roof billboards + a spire): per 4 pt column, the top
   *  of whatever stands ON the roofs above the skyline — the roof + tower signs, the roof billboards (+ the lamps over a board) and every
   *  tower's tip (its spire + THE NEON NEEDLE's tube, the thin bits the roofline leaves out) — 1e9 where nothing stands; balloons.js
   *  keeps above it (no tuck). Re-made when the layout or the signs change. */
  let topsMemo = null;
  function skyTopsNow() {
    if (!skyline || !L || !cam) return null;
    let rr = []; try { rr = neon.roofRects() || []; } catch { /* fine */ }
    const key = `${camSig}|${rr.length}|${rr.reduce((a, r) => a + Math.round(r.x) * 7 + Math.round(r.y), 0)}`;
    if (topsMemo && topsMemo.key === key) return topsMemo.v;
    const v = new Float32Array(skyline.length).fill(1e9), tips = new Float32Array(skyline.length).fill(1e9), put = (A, x0, x1, y) => { for (let i = Math.max(0, Math.floor(x0 / 4)); i <= Math.min(A.length - 1, Math.ceil(x1 / 4)); i++) if (y < A[i]) A[i] = y; };
    for (const r of rr) { const lamps = r.h * 0.35; put(v, r.x - 2, r.x + r.w + 2, r.y - lamps); }
    // (the thin tips — a spire, the needle's tube — kept apart: they count only right under a balloon's body, never across its whole
    //  window, or every balloon is lifted into one row under the tagline)
    for (const t of L.towers || []) { const tp = t.tiers[t.tiers.length - 1], cx = (tp.x0 + tp.x1) / 2, [sx, sy] = project(cam, cx, tp.y0 + tp.h + (tp.crown ? tp.crown.h : 0) + (t.needle || 0), tp.z0); put(tips, sx - 3, sx + 3, sy - 4); }
    v.tips = tips;
    topsMemo = { key, v };
    return v;
  }
  /** SP5 — the hourly dance never during a raid or a legendary (the TR-3B / the abduction): the evening's raid plan + the traffic hold */
  function danceBlocked(a, b) {
    if (fwHold(a, b)) return true;   // (PART 10: no dance break during a show — the dancers stop + look up)
    try { const P = raidPlanNow(); if (P && b > P.t0 - 90 && a < P.tEnd + 60) return true; const H = trafficHoldNow(); return !!(H && H.on !== false && H.t1 > a - 60 && H.t0 < b + 60); } catch { return false; }
  }
  /** SP5 — THE SONG's EDGE for every dancer (core/harbor-dance.js): the song playing (id), seconds LEFT in it (its end: they wind down),
   *  and GAP = the music is on but between songs (audio/beat.js's 'no song' — music off / muted / a locked context is NOT a gap) */
  function songEdge() {
    const sg = PT.song || null, si = sg && S.song ? S.song() : null, why = !sg && S.beatWhy ? S.beatWhy() : '';
    return { id: sg ? sg.id : null, gap: !sg && why === 'no song', left: sg && si && si.dur > 0 ? Math.max(0, si.dur - sg.pos) : null };
  }
  /** WIN — the cash count's gates (core/harbor-moments.js: boot / noRaid): tonight a bootleggers' night (a weeknight delivery — the
   *  workers' schedule — or Saturday's big one), tonight a raid night (the evening's raid, already planned by raidPlanNow) */
  let truckKey = '', truckAt = null;   // (SP5: the bootleggers' truck tonight — seconds after local midnight; the boss's tell goes off then)
  function nightGates() {
    const lc = LK.local; if (!lc) return { boot: false, raid: false };
    const key = momentDayKey(lc.y, lc.m, lc.d), seed = L ? L.seed || 1924 : 1924, dow = new Date(Date.UTC(lc.y, lc.m - 1, lc.d)).getUTCDay();
    const r = raidDays.get(key), boot = dow === 6 || bootlegNight(key, { seed });
    if (boot && truckKey !== key) { truckKey = key; truckAt = null; try { const d = workDayOf(clock.now() / 1000, lc.off || 0); const w = workDay(d.key, { off: lc.off || 0, seed, day0: d.day0, dusk: duskFor, hot: hotDay, flush: () => flushOk() }).find(o => o.kind === 'bootleg' || o.kind === 'delivery'); truckAt = w ? w.t0 - d.day0 : null; } catch { truckAt = null; } }
    return { boot, raid: !!r, truckAt: boot ? truckAt : null, overcast: (LK.cloud || 0) >= 0.7, bossSignal: clock.force.has('boss-signal'), bossWatch: clock.force.has('boss-watch') };
  }
  // 8P — THE HUSH WORD SIGN's preview: &force=hushsign&hush=JAZZ (the lobby's word; Lobby 2.0 calls harbor().speakeasy.hush(word));
  // undefined = leave the sign to its hook
  let lobbyHush = null;
  const hushPreview = () => (clock.force.has('hushsign') ? (qp.get('hush') || 'JAZZ') : lobbyHush);
  // PART 7b: a forced window moment — &force=window&moment=<id> (the preview links) or the panel's WINDOWS rows (&force=window-<id>)
  function forcedMoment() {
    const f = clock.force;
    if (f.has('window')) return qp.get('moment') || null;
    for (const id of f) if (id.startsWith('window-') && id !== 'window-party') return id.slice(7);   // (WIN3: the window party is the life's own state, not a moment)
    return null;
  }
  // PART 7a: the speakeasy's bake inputs — this week's GHOST AD (the same for everyone: core/harbor-speakeasy.js), the month (the ivy)
  const bladeForce = () => qp.get('blade') || (clock.force.has('blade-look') ? ['bk', 'bf', 'bp', 'bb'].map(k => qp.get(k)).filter(Boolean).join('-') : null) || null;
  const playable = signGames;   // (CITY B: the ghost ad rotates the PLAYABLE games only — core/harbor-neon.js#signRoster)
  let speakMemo = null, trRevealSeen = false;
  function speakCtxFor(ms) {
    const id = ghostAdGame(ms, playable.map(g => g.id), litTonight()), g = playable.find(g => g.id === id) || null;
    return { game: g ? { ...g, style: bladeStyle(adWeek(ms), bladeForce()) } : null };   // (SP5: the week's letter style + colours)
  }
  function bladeMs() {
    const ms = clock.now(), tr = pplLive0() ? (people.crew() || {}).traces : null;
    if (tr && tr.monday && tr.bladeDone && ms / 1000 < tr.bladeDone) return ms - 2 * 864e5;
    return ms;
  }
  const pplLive0 = () => !clock.force.has('no-people') && !clock.force.has('no-work');
  /** PLAY NOW — THE BLADE AS A SIGN: the speakeasy's vertical blade names this week's game (the ghost ad) — a tap on it = that game's sign
   *  (title-taps.js → its CARD). Never over the door (the knock wins there); no speakeasy (a force) → nothing */
  function bladeHit(x, y) {
    if (!L || clock.force.has('no-speakeasy') || !speak.bladeRect) return null;
    const br = speak.bladeRect(), dr = L.door && L.door.rect;
    if (!br || x < br.x - 4 || x > br.x + br.w + 4 || y < br.y - 4 || y > br.y + br.h + 4) return null;
    if (dr && x >= dr.x && x <= dr.x + dr.w && y >= dr.y && y <= dr.y + dr.h) return null;
    const g = speakCtx().game;
    return g ? { kind: 'sign', id: g.id, sign: 'blade', rect: br } : null;
  }
  function speakCtx() {
    const now = performance.now();
    const cms = clock.now();
    if (speakMemo && now - speakMemo.at < 4000 && Math.abs(cms - speakMemo.cms) < 60e3 && speakMemo.v.hushLit === !!hushPreview()) return speakMemo.v;
    const board = (neon.debug().boards[0] || {}).game || null;
    const want = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('ad') : null;     // (SP2: &ad=<game> previews any game's blade)
    const id = (want && playable.some(g => g.id === want) ? want : null) || ghostAdGame(bladeMs(), playable.map(g => g.id), litTonight());   // (CITY PART 2: never a game lit on tonight's named signs)   // (C4d: no `month` — the ivy that read it is gone; a forced season re-baked the facade for nothing)
    const hushLit = !!hushPreview();
    const g0 = playable.find(g => g.id === id) || null, style = bladeStyle(adWeek(bladeMs()), bladeForce());   // (SP5: the week's blade look; &blade=<font>-<ink>-<panel> previews one)
    const v = { game: g0 ? { ...g0, style } : null, hushLit, key: `${id}|${style.key}|${hushLit ? 'h' : ''}` };
    speakMemo = { at: now, cms, v };
    return v;
  }
  function rebake() {
    wantBake = false;
    L.impliedOn = impliedOn(); L.lampK = lampsNow(); L.wet = wetNow();
    { const on = !!snowNow(); L.snow = on ? topsOf(SN) : 0; L.snowBranch = on ? SN.branches : 0; L.snowCol = on ? snowTones(lookTones(), SN).snow : null; }
    L.season = seasonNow(); L.seasonPhase = seasonForced() ? 0.5 : seasonPhase(LK && LK.local ? LK.local.m : 10, LK && LK.local ? LK.local.d : 15, { south: !!(LK && LK.south) });
    // (11a-2: the trees hold their peak autumn colour through the Thanksgiving build-up + the day — core/harbor-holiday.js#holidaySeason)
    if (!seasonForced() && !(LK && LK.south)) { const hs = holidaySeason(HS, L.season, L.seasonPhase); L.season = hs.season; L.seasonPhase = hs.phase; }
    const T = lookTones(), parts = bakeParts(), bk = Object.values(parts).join('|');
    { const d = partsDiff(bakeParts0, parts), slow = shownAt >= 0 && wxRecent() && /tones|sun|road/.test(d);
      const slats = d === 'neon' && !!tri.turn && shownAt >= 0;
      fadeMs = slow ? WX_BLEND : 1200;
      LOADLOG.add('bake', `${holdOn ? 'swap (under the held picture)' : slats ? `crossfade ${fadeMs} ms under the tri-vision's slats` : shownAt >= 0 ? `crossfade ${fadeMs} ms` : 'swap (dark)'} · ${d}${slow ? ' (the weather: slow)' : ''}`, { fade: shownAt >= 0 && !slow && !holdOn && !slats }); bakeParts0 = parts; }
    revOfBake.set(bk, neon.rev); if (revOfBake.size > 8) revOfBake.delete(revOfBake.keys().next().value);   // (8b1: the board swap's overlay)
    camOfBake.set(bk, camSig); if (camOfBake.size > 8) camOfBake.delete(camOfBake.keys().next().value);   // (THE LOAD FIX: the camera each bake was laid out for — the doubled-lettering probe)
    // 9b — THE SNOW (snow.js): the caps on every layer's tops, the ground after the paving (+ the day's shadows again over it), the
    // waterside road (white before the plow, then its clear lane), the speakeasy's sills + awning; nothing when there's none
    const SNB = snowNow() ? { ...SN, door: doorCleared(LK.local, SN) } : null, cap = g => (SNB && !clock.force.has('no-snowcaps') ? capFor(g, T, SNB) : null), ok = a => a.filter(Boolean);
    if (!SNB) releaseSnow();
    baker.start(bk, {
      far: ok([...facadeSteps(L, T, 'far', 6, neon.glass), neon.housingStep('far', T), cap('far')]),
      near: ok([...facadeSteps(L, T, 'near', 6, neon.glass), neon.housingStep('near', T), searchlightStep(L, T), ...quaySteps(L, T), cap('near')]),
      water: waterSteps(L, T),
      harbor: ok([...pierSteps(L, T), ...lighthouseSteps(L, T), cap('harbor')]),
      road: ok([...roadSteps(L, T), SNB ? roadStep(L, T, SNB, roadModeNow()) : null, cap('road')]),
      bill: ok([neon.housingStep('bill', T), cap('bill')]),
      stage: ok([...promenadeSteps(L, T), ...(SNB ? [...groundSteps(L, T, SNB), shadowsStep(L, T)] : []), ...signalSteps(L, T), ...furnitureSteps(L, T, it => it.z >= L.speakeasy.z0 && it.z > L.speakeasy.side.z), ...speakeasySteps(L, T, speakCtx(), { blade: false }), SNB ? speakStep(L, T, SNB) : null, ...furnitureSteps(L, T, it => (it.z >= L.speakeasy.z0 && it.z <= L.speakeasy.side.z) || floorTree(it)), bladeStep(L, T, speakCtx()), cap('stage')]),   // (FP: the blade in front of the curb trees beside the side wall)
      front: ok([...furnitureSteps(L, T, it => it.z < L.speakeasy.z0, it => (floorTree(it) ? crownCut(it.tree) : null)), cap('front')]),
    });
    bakeTones = T; bakeTW = TW;
  }
  // PROM — A TREE OUT ON THE FLOOR (the framing maple moved back to z 42 — walkers pass in front of it AND behind it): the whole tree in the
  // stage layer (under the walkers: anyone in front covers its trunk), its CROWN again in the front layer — everything above the head of a
  // walker standing just in front of its trunk (crownCut): nobody in front ever reaches that line, anyone behind passes under the leaves
  const floorTree = it => !!(it.tree && it.z < L.speakeasy.z0 && it.z > FOLK.zMin);
  const crownCut = t => project(cam, t.x, BODY_H * 1.04, t.z - 0.85)[1];
  let bakeTones = null, liveTones = null, wantBake = false;
  let bakeTW = null, liveTW = null, shownKey = null;
  const revOfBake = new Map();                    // (8b1: the neon's content rev each bake was started with — bakeKey → rev)
  const camOfBake = new Map();                    // (THE LOAD FIX: bakeKey → the camera it was laid out for)
  let bakeCamShown = null, bakeCamPrev = null;    // (THE LOAD FIX: the camera of the bake on screen + the one fading out under it)
  let freshDone = 0;                              // (8b1: the last board swap whose bake has landed + finished its crossfade)
  // THE LIGHT KEY: City 1.0's timeline — the hour's share of windows (P.win) in 1/60 steps, the season's warmth
  const winShare = () => Math.min((P.win || 0) + 0.5 * ((LK.w && LK.w.golden) || 0), windowShare(DK));
  const winBias = () => Math.round(windowBias(DK) * 10) / 10;
  const lightKey = () => `${Math.round(winShare() * 60)}|${winBias()}|${Math.round((P.winWarm || 0) * 10)}|${windowsNight(DK) ? 1 : 0}|${camSig}|${partyLit() ? 'p' : ''}|${holLit() ? `${holLit().id}${holLit().k}` : ''}`;
  /** 11a-1 — THE HOLIDAY IN THE SKYLINE's WINDOWS (lights.js): Halloween night's eerie green + jack-o'-lantern orange share, Day of the
   *  Dead's candlelight — { id, k (quarters) } or null; baked with the light key */
  // (11a-2: Thanksgiving's evening — the skyline's windows AMBER: families home round their tables)
  const holLit = () => (HR.windowTintK > 0.05 ? { id: HS.id === 'thanksgiving' ? 'thanksgiving' : 'halloween', k: Math.round(HR.windowTintK * 4) / 4 } : HR.sign === 'dotd' ? { id: 'dotd', k: 1 } : null);
  const partyLit = () => (PT.litOn != null ? PT.litOn : PT.on) > 0.5 || clock.force.has('neon-party');
  function rebakeLights() {
    { const d = keyDiff(litBaker.key, lightKey(), ['share', 'bias', 'warm', 'night', 'W', 'H', 'dock', 'limit', 'tier', 'party', 'hol']), fade = shownAt >= 0 && litBaker.bakes >= 1;
      const slow = fade && (wxRecent() || performance.now() - shownAt < TIER_GRACE) && /^(share|bias|warm|night|hol)(, (share|bias|warm|night|hol))*$/.test(d);
      litFadeMs = slow ? WX_BLEND : 1200;
      LOADLOG.add('lit', `${holdOn ? 'swap (under the held picture)' : fade ? `crossfade ${litFadeMs} ms` : 'swap (dark)'} · ${d}${slow ? ' (the weather: slow)' : ''}`, { fade: fade && !slow && !holdOn }); }
    litLook = { share: Math.round(winShare() * 60) / 60, bias: winBias(), warm: P.winWarm || 0, night: DK, party: partyLit(), hol: holLit() };
    const mf = newMeta(), mn = newMeta();
    litMeta = { far: mf, near: mn };
    const hung = neon.debug().signs.map(s => s.id);
    litBaker.start(lightKey(), { farLit: [...litSteps(L, litLook, 'far', mf), cabinetCut(L, 'far', mf, hung)], nearLit: [...litSteps(L, litLook, 'near', mn), cabinetCut(L, 'near', mn, hung)] });
  }
  const sigGlow = [], bulbGlow = {};
  function radial(col) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = safeCtx(c), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.35, `rgba(${col},0.35)`); g.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  }

  function refreshLook(now) {
    if (lookAt !== 0 && now - lookAt < ((clock.speed || 1) > 1 ? 250 : 2500) && skyKey) return;
    lookAt = now;
    const ms = clock.now();
    LK = skyLook(ms, clock.tz, { alwaysNight: !!settings.alwaysNight, wx: wxNow() }); lkMs = ms;
    holidayTick();
    snowTick();
    snowmanTick();
    LH = harborWeights(LK, Math.round(0.5 * stormDark() * 10) / 10);     // (9a: a storm afternoon's gloom — in tenths)
    P = paletteFor(LH);
    DK = darkNow();
    TW = toneWeights(LH);
    { const w = wxNow(), sig = w ? `${w.kind}|${w.at}` : 'none';
      if (sig !== wxSig) { if (wxSig && (LK.wxKind !== wxKindLast || shownAt >= 0)) wxChangedAt = now; LOADLOG.add('wx', `${w ? `${w.src === 'climate' ? 'climate' : clock.wx ? 'forced' : 'live'} ${w.kind}` : 'none (seeded)'} → the city reads ${LK.wxKind || 'seeded'}${wxSig ? '' : ' (at the start)'}`); wxSig = sig; wxKindLast = LK.wxKind; } }
    // THE AURORA (Part 6a, the owner's call): a rare timed event for everyone (~2 nights a month, seeded, never two in a row) +
    // a bonus night on a real strong storm (NOAA Kp >= 7, via /api/sky) — at night, under clear-enough skies only
    { const lc = LK.local, ev = lc ? new Date(Date.UTC(lc.y, lc.m - 1, lc.d) - (lc.h < 12 ? 864e5 : 0)) : null;
      const tn = auroraTonight(ev ? { y: ev.getUTCFullYear(), m: ev.getUTCMonth() + 1, d: ev.getUTCDate() } : null, stormKp(liveKp(), ms));
      const clearish = !(LK.rain > 0.02) && !(LK.snow > 0.3) && (LK.cloud || 0) < 0.6 && (LK.fog || 0) < 0.4 && !LK.storm;
      LK.aurora = tn.on && clearish && LK.w.night + LK.w.late > 0.6;
      sky.setAurora({ on: LK.aurora, strength: tn.strength, why: tn.why }); }
    // THE SCHEDULER: made once, anchored at the local midnight a day back and replayed to now; then only new slots are decided
    // (after the first bake has landed: the replay is ~1000 slots of dice + sun positions, never in the first frame)
    if (!sched && shownAt >= 0) {
      // ctx: a function of ms only (the replay asks about the past): the night there and then from the real sun
      const lat = LK.lat, lon = LK.lon, an = !!settings.alwaysNight;
      // (Part 6a: + the sun's elevation + azimuth, the month, the hemisphere: the sky events' windows)
      const heliOff = LK.local ? LK.local.off : 0, brkMemo = new Map(), heliMemo = new Map(), Bk = knob('helicopter.break');
      const brksOf = tt => { const ev = spEveningOf(tt, heliOff), dk = partyDeckNow(), key = `${ev.key}|${dk ? dk.sig : '-'}`;
        if (!brkMemo.has(key)) { if (brkMemo.size > 8) brkMemo.clear(); brkMemo.set(key, partyNight(ev.day0, { off: heliOff }) ? danceBreaks(ev.day0, ev.key, { off: heliOff, seed, deck: dk }) : []); }
        return brkMemo.get(key); };
      const heliCtx = heliCtxNow = { off: heliOff, seed, memo: heliMemo, elAt: tt => (an ? -30 : sunPosition(tt * 1000, lat, lon).el),
        blocked: (a, b) => !!fwHold(a, b) || [a, b].some(tt => brksOf(tt).some(x => b > x.s0 - Bk.lead && a < x.s1 + Bk.trail)) };   // (PART 10: no patrol over a show)
      sched = createScheduler(HARBOR_EVENTS, t => { const sp = sunPosition(t, lat, lon); return { ms: t, force: clock.force, night: an || sp.el < -6, el: an ? -30 : sp.el, az: sp.az, month: new Date(t).getUTCMonth() + 1, south: lat < 0, heli: ms => !!patrolInSlot(ms, SLOT_MS, heliCtx) }; }, { seed, forced: ['demo', 'searchlights'].filter(id => clock.force.has(id)), anchor: anchorFor(ms, LK.local) });
    }
    if (skyKeyNow() !== skyKey || (partyLit() ? 1 : 0) !== skyParty) { holdSky(now); skyKey = skyKeyNow(); skyParty = partyLit() ? 1 : 0; skyMix.sky = null; paintSky(skyCv, W, HZ, dpr, P, { roof: skyGlowY, party: skyParty, stops: harborSky(P, LK), warm: harborWarm(LK), dark: DK }); }
    if (L && neon.night(nightKey(LK.local), TW.day + TW.gold)) layout('tonight\'s signs');          // (tonight's signs: a new pick, only while they are dark + unpainted)
    // (never during a crossfade: its source is the canvas the next bake draws into)
    if (L && bakeKey() !== baker.key && !baker.pending && fadeFrom < 0 && !waitRects()) rebake();
    if (L && lightKey() !== litBaker.key && !litBaker.pending && litFadeFrom < 0) rebakeLights();
  }

  let bowForcedAt = null, bowT = null;

  let lastDt = 16.7, pulseQ, roPk = 0, roPulse = 0, roPkAt = 0;

  // ---- the frame
  let showcaseQ;   // (SCHED: the dial's last value applied — undefined → the first frame applies it)
  let snapWant = null;   // (PROGRESSION B: the polaroid's capture, run after the next drawn frame)
  let devDpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
  // THE iPHONE FIX PASS (Dec 16) — A STALL NAMES ITS FRAME (/admin: "harbor stall … the page was BUSY (t2 · snow fresh)", an iPhone on the title —
  //  Safari has no long-task API, so a long FRAME named nothing): every frame times its parts (mk9's marks — one clock read a mark); a frame
  //  ≥ 60 ms leaves its heaviest part in the stall report's long tasks (ui/long-tasks.js), and a stall's row names it (frameGap)
  function frame(now) {
    const f0 = performance.now(); mkAt = f0; mkTop = ''; mkTopMs = 0; markNow = "the frame's start";
    try { frameBody(now); } finally { frameEnd(f0); }
  }
  function frameEnd(f0) {
    const n = performance.now(), ms = n - f0;
    if (mkAt && n - mkAt > mkTopMs) { mkTopMs = n - mkAt; mkTop = markNow; }
    mkAt = 0;
    if (ms >= FRAME_LONG) longTask(`frame: ${mkTop || '?'} ${Math.round(mkTopMs)} ms`, f0, ms);
  }
  function frameBody(now) {
    if (!timerFrame) { rafCbAt = performance.now(); rafCbN++; }   // (THE BOOT HANG PASS: a REAL frame callback — THE TIMER FRAMES hand back to it)
    { const sq = qp.get('showcase'); if (sq !== showcaseQ) { showcaseQ = sq; setShowcase(sq); } }
    if (!running) return;
    if (now === rafStamp) loopDup++; rafStamp = now;
    raf = requestAnimationFrame(frame);
    // (DESKTOP Group 4: the window moved to a screen of another pixel ratio — not every browser fires 'resize' or the media query for it:
    //  a property read a frame (no layout) starts the same debounced re-fit)
    if (window.devicePixelRatio !== devDpr) { devDpr = window.devicePixelRatio; onResize(); }
    // (FIXES R3 — THE AWAY RACE: iOS runs a frame (the watchdog / a focus) BEFORE visibilitychange — the frame runs the return itself; city-away-race.mjs)
    if (away && document.visibilityState === 'visible') awayBack('a frame first');
    if (away) return;   // (CITY G: hidden + freed — nothing to draw)
    turnsSerial(weak || tier === 0);
    if (wantBuild) mk9('a re-fit');
    if (wantBuild && primeN < 2 && stepRefit(wantBuild)) { primeN++; try { prime(); } catch { primeN = 2; } seenAt = lastRaf = performance.now(); if (wantBuild !== 'the start') { refitStaged = true; LOADLOG.add('note', `a re-fit in steps: prime ${primeN} of 2`); } return; }
    if (wantBuild) { const why = typeof wantBuild === 'string' ? wantBuild : 'a rebuild'; wantBuild = false; measure(); build(why); if (shownAt < 0 || (holdOn && (why.startsWith('back from away') || stepRefit(why)))) { seenAt = lastRaf = performance.now(); return; } }      // (FP3a: the clear and the redraw in ONE frame — never a blank one; CITY G: before the reveal (nothing shown) a build is its frame's only work — the draw in the next; THE BOOT CLEANUP: nor on a return, under the held picture)
    if (benchPause || coverPause) { seenAt = performance.now(); lastRaf = now; last = now; return; }   // (+ SPEED PASS B: under a full card)   // (SKY-B: THE BENCH's COOL-DOWN — the city's frames skipped)
    seenAt = performance.now();                          // (8a: THE LOOP'S PULSE — the watchdog below restarts a loop that stopped getting frames)
    perf(Math.min(100, Math.max(0, now - lastRaf) || 16.7));          // (the frame intervals the tiering watches: every rAF, drawn or not)
    if (now - lastRaf > GAP_MS && shownAt >= 0 && lastRaf > 0 && document.visibilityState === 'visible' && now - hiddenAt > now - lastRaf + 500) frameGap(now - lastRaf, 'a frame gap');
    if (shownAt >= 0) showTick(now);
    if (lastRaf > 0 && now - lastRaf > tierVal('stallStepMs', tier) && (shownAt < 0 || now - shownAt < 15000)) stallStep(now - lastRaf, now);
    lastRaf = now;
    // BATTERY + HEAT (cleanup pass 1): when nothing fast is on screen — a calm day, a quiet night, ALWAYS NIGHT with no events —
    // the city draws every other frame (30 fps; every third under reduced motion), and comes back to 60 the moment anything
    // fast appears: a plane, birds, the party, fireworks, rain, the neon booting or flickering, a bake or a crossfade, a tap —
    // and (PEO) anyone WALKING on screen: by day that is most of the time; the saver is for the still hours.
    // The rAF keeps running (it is what notices the change — and it costs nothing when the draw is skipped).
    fastWhy = fastNow(now);
    const gap = fastWhy ? 0 : S.motion ? 33.3 : 50;
    if (gap && now - last < gap - 4) return;
    // (never negative: a rAF timestamp from before start()'s performance.now() — the first frame back — once ran every dt-driven
    // envelope backwards: PT.swell − dt/3800 jumped UP and held the party's lights at full for half a minute)
    const dt = Math.min(100, Math.max(0, now - last) || 16.7);
    lastDt = dt;
    last = now;
    const t = (now - t0) / 1000;
    const c0 = performance.now(); drawnPerf = c0;   // (CITY A: the draw's REAL start — the planner's clock — beside its rAF stamp `last`: the motion probe's frame stamps)
    // (the Safari floor: a frame that throws — iOS out of canvas memory, a layer's context refused — never takes the city down
    // every frame: it steps the tier down to free memory, and after many in a row stops the loop on the last good frame)
    try { draw(t, dt, now); fails = 0; } catch (e) { if (!frameFailed(e)) return; }
    if (snapWant) { const f = snapWant; snapWant = null; try { f(); } catch (e) { console.warn('[harbor] snapshot', e); } }
    mk9('between frames');
    if (starvedCount() !== starvedSeen && now - starvedAt > 2000) { starvedSeen = starvedCount(); starvedAt = now; if (tier > 0) { if (loadFrozen(now)) { wantStep = wantStep || 'starved'; LOADLOG.add('tier', 'a starved canvas: a step recorded for later'); } else stepTier(tier - 1, 'starved'); } }
    drawn++;
    costs.push(performance.now() - c0); if (costs.length > 90) costs.shift();
    if (benchHook) benchHook(dt, costs[costs.length - 1]);   // (C4c: THE PHONE BENCH's samples)
  }
  // 9d — A STALL NAMES ITSELF (the owner's iPhone: the TR-3B + snow + party link "froze up … very glitching" with no error sent; Chrome
  // never reproduced it): the page visible, yet no frame for over GAP_MS (a frame that came late — or the loop watchdog below restarting
  // a loop iOS stopped feeding) → the LOAD log + /admin ONCE a session, with what was on (the tier, the party, the snow, the legendary,
  // the weather), so the next one arrives with its evidence
  const GAP_MS = 1500;
  const bcn = { on: null, k: 0, ms: null };   // (9d: the beacons' photocell — its state + the lamps' level + the clock it last stepped at)
  let stallSent = false, hiddenAt = -1e9;   // (hiddenAt: a gap that spans a trip to the background is no stall)
  /** CITY C 0c — THE ONE-STALL RULE: a frame over THE TIER TABLE's stallStepMs in the city's first moments (to 15 s after the reveal; the
   *  page visible, not a return from hiding) → a tier down AT ONCE (after the reveal the effects first — no re-bake) + remembered (`na:tier`).
   *  Once a session; a tier a test set by hand stays. */
  let stallStepped = false;
  // THE BOOT CLEANUP — a stall with a KNOWN cause that isn't the phone's speed never counts (core/harbor-tiers.js#stallCause): back from hiding, a sky show
  // starting, a re-fit laying the city out, or the phone itself holding the frames (the page's own once-a-second look ran on time through the gap)
  let returnedAt = -1e9, builtLast = -1e9, showAt = -1e9, showWas = null, wdAt = 0, wdPrev = 0;
  function showTick(now) {
    const n = (legends && legends.active() ? 1 : 0) + (fwState.on ? 1 : 0) + sky.heavies().length + (champ && champ.hold() ? 1 : 0);
    if (showWas != null && n > showWas) showAt = now;
    showWas = n;
  }
  // (a look INSIDE the gap: a busy page's runs only once the block is over, so one near the gap's end proves nothing)
  const freeThrough = (now, ms) => [wdAt, wdPrev].some(t => t > now - ms + 60 && t < now - 400);
  const handoffNow = (now = performance.now()) => { try { const h = globalThis.__nsHandoff; return handoffOn(h, globalThis.__nsFront !== false, now) ? h : null; } catch { return null; } };
  const causeOf = (now, ms) => stallCause({ handoff: !!handoffNow(now - ms) || !!handoffNow(now), sinceReturn: now - returnedAt, show: now - showAt < SHOW_MS + ms, build: shownAt < 0 ? 1e9 : now - builtLast - ms, free: freeThrough(now, ms) });
  function stallStep(ms, now) {
    if (stallStepped || !stallOn || tier <= 0 || manualTier || document.visibilityState !== 'visible' || now - hiddenAt < ms + 500 || blurredAt(now - ms)) return;
    { const c = causeOf(now, ms); if (c) { LOADLOG.add('tier', `a ${Math.round(ms)} ms frame — ${c}: no step`); return; } }
    stallStepped = true;
    const why = `a ${Math.round(ms)} ms frame ${shownAt < 0 ? 'before' : 'after'} the reveal`;
    if (shownAt < 0 && !sharp) { LOADLOG.add('tier', `${tier} → ${tier - 1} at once (${why})`); stepTier(tier - 1, why); } else scenePerf.stepDown(why);
    if (tierMemOn) { try { localStorage.setItem(TIER_MEM, JSON.stringify({ t: tier, at: Date.now(), why })); } catch { /* private mode */ } }
  }
  /** iOS stops a visible page's frames while its window is BLURRED (Notification Center, Control Center, a banner): a gap that BEGAN blurred is no stall —
   *  no step, no row, one quiet count a page (core/quiet-kinds.js 'blur-gap'). → true = it was one */
  let blurGaps = 0;
  function blurGap(ms, now) {
    if (!blurredAt(now - ms)) return false;
    LOADLOG.add('note', `a ${Math.round(ms)} ms gap that began while the window was blurred (Notification / Control Center): no stall`);
    if (!blurGaps++) countQuiet('blur-gap');
    return true;
  }
  /** THE SCHOOL-BOOK FIX — THE HAND-OFF (core/handoff.js): a gap while a game / daily opens over the city (from its tap until the city is back in front) is
   *  the opening's, never a stall — one quiet count a hand-off ('stall-handoff'), the load log's note, no row. → true = it was one */
  let handoffSeen = 0;
  function handoffGap(ms, how) {
    const n = performance.now(), h = handoffNow(n - ms) || handoffNow(n);
    if (!h) return false;
    LOADLOG.add('note', `a ${Math.round(ms)} ms gap (${how}) while ${h.why || 'a game'} opened over the city: the hand-off, no stall`);
    if (!(handoffSeen && Math.abs(h.at - handoffSeen) < 12000)) countQuiet('stall-handoff');   // (one count an opening: the route's mark + the opener's own within 12 s are the same hand-off)
    handoffSeen = h.at;
    return true;
  }
  let gapFrom = null;   // (the reported gap's first moment: the report's focus line)
  // (THE iPHONE FIX PASS: the longest of this page's long frames / turns inside the gap — ', the longest frame: the harbor 1702 ms of 1716')
  function longFrameIn(n, ms) {
    try {
      const t = causeState().tasks.filter(x => x.at >= n - ms - 120 && /^(frame|turn): /.test(x.name)).sort((a, b) => b.ms - a.ms)[0];
      return t ? `, the longest ${t.name.startsWith('turn') ? 'piece' : 'frame'}: ${t.name.replace(/^(frame|turn): /, '')} of ${Math.round(t.ms)}` : '';
    } catch { return ''; }
  }
  function frameGap(ms, how, free = freeThrough(performance.now(), ms)) {
    if (blurGap(ms, performance.now())) return;
    if (handoffGap(ms, how)) return;
    { const n = performance.now(), c = causeOf(n, ms), lf = longFrameIn(n, ms); how = `${how} — ${free ? 'the page was FREE (the phone held the frames)' : 'the page was BUSY'}${c && !/held the frames/.test(c) ? `, ${c}` : ''}${lf}${free ? '' : (bf => (bf ? `, between frames: ${bf}` : lf ? '' : ', between frames: nothing named'))(ranTop(n - ms, n))}`; }
    LOADLOG.add('note', `the city stalled ${Math.round(ms)} ms (${how})`);
    if (stallSent) return;
    stallSent = true; gapFrom = performance.now() - ms;
    let what = '';
    try {
      const lg = legends && legends.state ? legends.state() : null;
      what = [`t${tier}`, PT && PT.on > 0.3 ? 'party' : '', SN && SN.stage && SN.stage !== 'none' ? `snow ${SN.stage}` : '', lg ? `${lg.kind}@${Math.round(lg.s)}s` : '',
        LK && LK.rain > 0.2 ? 'rain' : '', LK && LK.snow > 0.2 ? 'snowing' : '', [...(clock.force || [])].slice(0, 6).join(',')].filter(Boolean).join(' · ');
    } catch { /* the context is polish */ }
    // (CITY FIX PASS 1 — WHAT RAN BETWEEN FRAMES: the row's detail (its stack field — /admin shows the LATEST report's) = the gap + every stamp in
    //  the 3 s before it through its end, with its REAL ms (the message's long numbers are folded to N for the grouping); the frame after it)
    { const err = new Error(`the city stalled ≥ ${GAP_MS / 1000} s — ${how} (${what})`), n = performance.now();
      try { err.stack = `${ranLines(n - ms, n).join('\n')}\n${String(err.stack || '').split('\n').filter(l => /:\d+:\d+/.test(l)).slice(0, 2).join('\n')}`; } catch { /* the detail is polish */ }
      reportError(err, 'harbor stall'); }
    if (reporter) reporter.stall();   // (9e: the whole snapshot to /admin → Reports from phones, once a session)
    gapFrom = null;
  }
  // 9e — THE REPORT (SEND REPORT in the &debug=1 strip; the hang watch's beat; a stall): everything that says why the city stopped, as
  // plain text the owner can read + screenshot on /admin. Each part on its own (a part that throws says so; the rest still comes).
  let reporter = null, repBtn = null, markNow = '';
  // 9e — THE CONSTRUCTION TOWER (core/harbor-tower.js): its stage now — the real calendar, or a preview (&build=<stage>[&buildk=0..1], the
  // panel's build-<stage> rows, &force=implosion: one every IMPLOSION_LOOP s from the flag, the siren ~10 s after it)
  const towerFx = createTowerFx();
  let TWS = null, twKeyAt = 0, twSndS = null;
  const IMPLOSION_LOOP = 300;
  // (THE TOWER MOVE: the site's sounds panned to the slot — the far-left EMPIRE, f ≈ 0.105 → about −0.7; 9e's wordV slot was −0.4 / −0.45)
  const TOWER_PAN = Math.max(-0.8, Math.min(0.8, ((TOWERS.find(x => x.id === TOWER_ID) || { f: 0.25 }).f - 0.5) * 1.8));
  function towerNow() {
    const f = clock.force;
    if (f.has('no-tower')) return null;
    const bk = qp.get('buildk'), k = bk != null && bk !== '' && Number.isFinite(+bk) ? +bk : null;
    if (f.has('implosion')) { const s0 = linkHeld.has('implosion') ? null : forceAtOf('implosion'); const u = s0 == null ? 0 : clock.now() / 1000 - s0; return forcedTower('implosion', null, (((u % IMPLOSION_LOOP) + IMPLOSION_LOOP) % IMPLOSION_LOOP) + IMPLODE.siren - 10); }
    const fb = f.has('build-standing') ? 'standing' : f.has('build-rubble') ? 'rubble' : f.has('build-cleanup') ? 'cleanup' : f.has('build-rising') ? 'rising' : f.has('build-topping') ? 'topping' : f.has('build-finishing') ? 'finishing' : f.has('build-opening') ? 'opening' : f.has('build-finished') ? 'finished' : null;
    const b = fb || qp.get('build');
    // (&builds=<s>: the implosion held at that second — the look review's frame-exact shots)
    // (THE TOWER MOVE: &buildd=<n> — another NEW design, DESIGNS[n], on the rising / finished stages)
    if (b) { const bs = qp.get('builds'), bd = qp.get('buildd'), st = forcedTower(b, k, bs != null && bs !== '' && Number.isFinite(+bs) ? +bs : null, bd != null && bd !== '' && Number.isFinite(+bd) ? +bd : null); if (st) return st; }
    const lc = LK.local; if (!lc) return towerAt({ y: 2026, m: 10, d: 28, h: 12 });
    return towerAt({ y: lc.y, m: lc.m, d: lc.d, h: lc.h + lc.mi / 60 + (lc.s || 0) / 3600 });
  }
  /** per frame: the stage now; a re-layout (+ re-bake) when what the bake shows of it changed; the implosion's sounds; the work's beds */
  function towerTick(now) {
    TWS = towerNow();
    if (L && now - twKeyAt > 1000) { twKeyAt = now; if (towerKey(TWS) !== L.towerKey) { wantBuild = 'the construction tower'; LOADLOG.add('layout', `the construction tower: ${L.towerKey || '-'} → ${towerKey(TWS) || '-'}`); } }
    if (TWS && TWS.stage === 'implosion' && S.motion && !clock.force.has('no-tower')) {
      if (twSndS != null && TWS.s > twSndS && TWS.s - twSndS < 5) for (const e of implosionSounds(twSndS, TWS.s)) {
        if (e.slot === 'tower-siren' && isFilled('tower-siren') && snd.ducked) { snd.ducked('tower-siren', { gain: 1, pan: TOWER_PAN, depth: 0.62, hold: 7, release: 4 }); continue; }
        const alt = e.slot === 'tower-siren' && !isFilled('tower-siren'), take = e.slot === 'tower-horn' ? pickTakes('horn', qp.get('horn'))[0] ?? null : null;
        snd.play(alt ? 'siren-1920s' : e.slot, { gain: alt ? 1.6 : 1, pan: TOWER_PAN, take });
      }
      twSndS = TWS.s;
    } else twSndS = null;
    const day = clamp01((TW.day || 0) + 0.6 * (TW.gold || 0)), work = TWS && (TWS.stage === 'rising' || TWS.stage === 'topping') ? 1 : TWS && (TWS.stage === 'cleanup' || TWS.stage === 'finishing') ? 0.5 : 0;
    if (snd.tower) snd.tower({ crane: TWS && TWS.crane ? day * 0.8 : 0, hammer: work * day, pan: TOWER_PAN });
  }
  let frontStage = null, towerFailed = false;   // (9e: the front street's other players — the night patrol on the curb, the water wagon — set where they're drawn)
  function reportText(kind) {
    const out = [`NEON SPEAKEASY — CITY 2.0 REPORT · ${String(kind || 'tap').toUpperCase()} · ${new Date().toISOString()}`];
    const part = (name, fn) => { try { const v = fn(); if (v != null && v !== '') out.push(`${name}: ${v}`); } catch (e) { out.push(`${name}: (failed: ${e && e.message})`); } };
    const pn = performance.now(), f1 = n => (Number.isFinite(n) ? n.toFixed(1) : String(n));
    part('link', () => location.search || '(none)');
    part('device', () => `${navigator.userAgent} · screen ${screen.width}×${screen.height} · viewport ${innerWidth}×${innerHeight} · dpr ${window.devicePixelRatio} · cores ${navigator.hardwareConcurrency || '?'}${navigator.deviceMemory ? ` · ${navigator.deviceMemory} GB` : ''}`);
    part('page', () => `${document.visibilityState} · up ${f1((pn - t0) / 1000)} s · shown ${shownAt < 0 ? 'not yet' : `${f1((pn - shownAt) / 1000)} s ago`}`);
    part('city clock', () => `${new Date(clock.now()).toISOString()} (${clock.tz || '?'}) · speed ${clock.speed || 1} · preview ${!!clock.preview} · forced ${[...(clock.force || [])].join(',') || 'none'}`);
    part('loop', () => `running ${running} · failStop ${failStop} · fails ${fails} · drawn ${drawn} · last rAF ${Math.round(pn - lastRaf)} ms ago · last frame ${Math.round(pn - seenAt)} ms ago · restarts ${loopLog.restarts} (${loopLog.why || '-'}) · stalls ${loopLog.stalls} · fast ${fastWhy || 'calm'} · in ${markNow || '-'}`);
    try { out.push(...causeLines(pn, gapFrom)); } catch { /* polish */ }
    part('tier', () => `t${tier}${dprTier !== tier ? `/${dprTier}` : ''} · dpr ${dpr} · steps ${tierHist.join('→')} · why ${stepWhy.slice(-4).join(' | ') || '-'} · capped ${capped || '-'}`);
    part('frames', () => {
      const fr = frames.slice().sort((a, b) => a - b), cs = costs.slice().sort((a, b) => a - b), q = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);
      return `interval p50 ${f1(q(fr, 0.5))} p95 ${f1(q(fr, 0.95))} max ${f1(fr[fr.length - 1] || 0)} ms · work p50 ${f1(q(cs, 0.5))} p95 ${f1(q(cs, 0.95))} ms · session ${sess.n} frames, ${sess.n ? f1(100 * sess.slow / sess.n) : 0} % slow, longest ${f1(sess.max)} ms, worst run ${sess.maxRun}`;
    });
    part('legendary', () => {
      if (!legends) return 'not loaded';
      const lg = legends.state ? legends.state() : null;
      if (!lg) return `none running · active ${legends.active ? legends.active() : '?'} · busy ${legends.busy ? legends.busy() : '?'}`;
      const st = lg.st || {};
      return `${lg.kind} at ${f1(lg.s)} s · phase ${st.phase || '?'} · x ${st.x != null ? st.x.toFixed(3) : '?'} · dip ${st.dip != null ? st.dip.toFixed(2) : '?'} · drain ${st.drain != null ? st.drain.toFixed(2) : '?'} · held ${/[?&]lgs=/.test(location.search)} · forced ${clock.force.has(lg.kind)}`;
    });
    part('blackout', () => (LB ? `k ${(LB.k || 0).toFixed(2)} · dark city ${dark.want ? (darkOf('far') && darkOf('near') ? 'baked' : `baking (${dark.q.length} steps left)`) : 'not wanted'}` : 'none'));
    part('scene', () => `party ${PT.on > 0 ? PT.on.toFixed(2) : 'off'} · snow ${SN.stage} (falling ${WXS ? (WXS.snow || 0).toFixed(2) : 0}) · weather ${WXS ? WXS.state : '?'} · temp ${tempNow()} · holiday ${HS && HS.id ? HS.id : '-'} · people ${people.debug().n}`);
    part('bakes', () => `key ${String(baker.key).slice(0, 60)} · pending ${baker.pending} · lit pending ${litBaker.pending} · bakes ${baker.bakes}`);
    part('memory', () => { const m = memAll(); const pm = performance.memory; return `canvases ~${m.mb} MB (budget ${m.budget}) · main ${canvas.width}×${canvas.height} · ${document.querySelectorAll('canvas').length} canvas elements${pm ? ` · JS heap ${Math.round(pm.usedJSHeapSize / 1e6)} / ${Math.round(pm.jsHeapSizeLimit / 1e6)} MB` : ''}`; });
    part('audio', () => { const a = snd && snd.debug ? snd.debug() : null; return a ? JSON.stringify(a).slice(0, 300) : null; });
    part('beat', () => `${PT.on > 0 ? safeLine() : 'no party'} · ${beatLine()}`);
    try { const br = S.beatReport ? S.beatReport() : null; if (br) { out.push(`beat lead: ${br.route} · ${JSON.stringify(br.lead)} · saveable ${br.saveable}${br.visit ? ` (not: after ${br.visit})` : ''} · kicks ${br.kicks} · saved ${JSON.stringify(br.saved)}`); for (const l of br.hist) out.push(`  ${l}`); } } catch { /* polish */ }
    try { const er = recentErrors(); out.push(`errors (${er.length}, newest last):`); for (const e of er) out.push(`  ×${e.n} ${new Date(e.t).toISOString().slice(11, 19)} ${e.m} @ ${e.s}:${e.l}${e.k ? ` · ${e.k}` : ''}`); } catch { /* polish */ }
    try { out.push('load log:'); for (const l of LOADLOG.lines(40)) out.push(`  ${l}`); } catch { /* polish */ }
    return out.join('\n');
  }
  let fails = 0, failLogged = false, starvedSeen = starvedCount(), starvedAt = -1e9;
  function frameFailed(e) {
    fails++; failedN++;
    // (HOTFIX Oct 27: the error was only a console.warn — the owner's iPhone froze and nothing said why. Now it goes to /admin (errlog,
    // once per error) and the LOAD log (&debug=1's strip), and the loop's stop is logged too)
    if (!failLogged) { failLogged = true; console.warn('[harbor] a frame failed', e); reportError(e, 'harbor frame'); LOADLOG.add('note', `a frame failed: ${String(e && e.message || e).slice(0, 120)}`); }
    if (fails === 3 && tier > 0) { if (loadFrozen(performance.now())) { wantStep = wantStep || 'failed'; LOADLOG.add('tier', '3 failed frames: a step recorded for later'); } else stepTier(tier - 1, 'failed frames'); fails = 0; }
    else if (fails >= 30) { running = false; failStop = true; cancelAnimationFrame(raf); LOADLOG.add('note', '30 failed frames in a row: the loop stopped on the last good frame'); if (reporter) reporter.stall(); return false; }
    return true;
  }
  /** what keeps the city at 60 fps right now ('' = calm: every other frame is enough). Cheap: flags of the last draw. */
  function fastNow(now) {
    if (now < fastUntil) return 'wake';
    if ((clock.speed || 1) > 1) return 'speed';
    if (shownAt < 0 || now - shownAt < 900) return 'start';
    if (fadeFrom >= 0 || litFadeFrom >= 0 || skyFadeFrom >= 0 || wantBake || baker.pending || litBaker.pending || neon.pending) return 'bake';
    if (boats.busy()) return 'boats';                // (the water taxi zipping across; the rest of the harbor is slow: 30 fps is smooth)
    if (beam.busy()) return 'beam';                  // (the lighthouse spinning: tapped 3x)
    if ((S.wave != null && S.wave < 1) || (S.lit != null && S.lit < 1)) return 'power-on';
    if (fwState.on || fwx.busy()) return 'fireworks';
    if (PT.on > 0 || fw.busy()) return 'party';
    if (LK.rain || LK.snow || LK.storm) return 'weather';
    if (WF.level > 0.25 && swayCut.size) return 'wind';   // (ATM-A: crowns swaying in a real breeze or more (≈ 5.5 m/s+) — a spring at 30 fps judders; under it the sway is < 1 pt)
    if (zap.flash() > 0) return 'lightning';
    if (neon.busy(nowT)) return 'neon';
    if (beamK > 0.01) return 'beams';
    if (now - knockAt < 1200) return 'knock';
    for (const e of events.active) if (e.id !== 'spell') return 'event';
    if (sky.busy()) return 'sky';
    if (legends && legends.busy()) return 'legend';
    if (roadLight.busy() || cabStand.busy()) return 'car';              // (FP2: the motorcar crossing the street while the dock rests — its wheels at 60; PROM: the cab stand's taxi)
    { const d = people.doors(); if ((d.side > 0.002 && d.side < 0.998) || (d.shop > 0.002 && d.shop < 0.998) || (people.busDoorMoving && people.busDoorMoving())) return 'door'; }   // (C4c: + the bus's folding door)   // (POL4: a door swinging — every frame, never a stepped swing)
    if (people.driving()) return 'traffic';          // (POL4: a motorcar rolling on the back road — its wheels + its glide at 60)
    if (people.moving()) return 'people';            // (PEO: anyone walking on screen — a walker held at 30 fps judders, and the 30 ↔ 60 flips were the afternoon's stutter)
    if (!clock.force.has('no-speakeasy') && speak.busy()) return 'window';   // (WIN: a window moment, a tap's answer, a passer-by — the owner's "choppy toast" was the saver's 30 fps + its 30 ↔ 60 flips with nobody walking)
    if (!clock.force.has('no-wildlife') && wild.busy()) return 'wildlife';   // (8b1: a bird on the wing, the squirrel's dash, the coyote's trot — every frame)
    return '';
  }

  // (9e: the part of the frame we're in — a hang names it; THE iPHONE FIX PASS: + each part's time — the frame's heaviest part, frameEnd)
  const FRAME_LONG = 60;
  let mkAt = 0, mkTop = '', mkTopMs = 0;
  const mk9 = (m) => { const n = performance.now(); if (mkAt && n - mkAt > mkTopMs) { mkTopMs = n - mkAt; mkTop = markNow; } if (mkAt) mkAt = n; markNow = m; if (reporter) reporter.mark(m); };
  function draw(t, dt, now) {
    mk9('the tower + the radio');
    try { towerTick(now); } catch (e) { if (!towerFailed) { towerFailed = true; reportError(e, 'harbor tower'); } }
    const c = ctx;
    try { radioScene.tick(); } catch (e) { console.warn('[harbor] radio', e); }
    champTick();
    syncForce();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    mk9('the look + the weather');
    refreshLook(performance.now());
    weatherTick(dt);
    if (L) swayPlan(t, dt);   // (ATM-A: the crowns' springs on the shared wind — before the layers, which cut the moving ones out)
    nowT = t;
    // bake a little of the next look (never more than a few ms a frame)
    // (the first bake: nothing but the sky draws yet, so it may take a bigger slice of the frame — the city and its windows are
    // ready early in the title's power-on wave)
    mk9('bakes');
    if (baker.pump(shownAt < 0 ? Math.max(weak ? WEAK_PRE_SLICE : 22, TIERS[tier].bakeMs * 3 + 2) : holdOn ? TIERS[tier].bakeMs * 3 + 2 : TIERS[tier].bakeMs)) {
      if (shownAt < 0 || holdOn || weakLow()) baker.settle(); else fadeFrom = now;   // (before the reveal nothing shows: a bake swaps in at once, no crossfade; THE LOAD FIX: nor under a held picture; CITY F: nor on a weak device's lowest tier)
      bakeCamPrev = bakeCamShown; bakeCamShown = camOfBake.get(baker.key) || null;   // (THE LOAD FIX: the camera on screen — the probe)
      liveTones = bakeTones; liveTW = bakeTW; shownKey = baker.key;
      if (DEBUG) console.info('[harbor] baked', baker.key, `${baker.busyMs.toFixed(1)} ms in total`, baker.mem());
    }
    // the lit windows bake behind it (never in the same frame as a facade step: the frame's budget is shared); a new light key
    // (the timeline's next step, a re-layout) starts at once, never during the lit layer's own crossfade
    if (L && !litBaker.pending && litFadeFrom < 0 && lightKey() !== litBaker.key && !waitRects()) rebakeLights();
    if ((!baker.pending || litBaker.bakes === 0) && litBaker.pump(shownAt < 0 ? Math.max(weak ? WEAK_PRE_SLICE / 2 : 12, TIERS[tier].bakeMs * 2) : TIERS[tier].bakeMs * (litBaker.bakes === 0 || holdOn ? 2 : 1))) {
      if (litBaker.bakes > 1 && shownAt >= 0 && !holdOn && !weakLow()) litFadeFrom = now; else litBaker.settle();
      lights.swap(litMeta.far, litMeta.near);
    }
    darkPump(TIERS[tier].bakeMs);
    holdTick(now);   // (THE LOAD FIX: a held picture lets go once the new camera is in)
    // the neon's sprites build a few a frame (behind the facades' bake: never in the same frame as its first bake)
    if (!baker.pending || shownAt >= 0) neon.pump(baker.pending ? 1 : TIERS[tier].bakeMs);
    // (CITY G: while a bake runs before the reveal, three frames in four only bake — the hidden city's draw no longer starves it)
    // (THE BOOT CLEANUP: … nor under the opaque held picture of a return — it lets go sooner, the frames after it at 60)
    if (((shownAt < 0) || (holdOn && backHeld)) && (baker.pending || litBaker.pending) && ++preSkip % 4) { if (shownAt < 0) clouds.pump(weak ? 40 : 16); return; }
    const lit = S.lit, night = DK;
    partyTick(t, dt, lit);
    neon.powerTick(t, S, DK);
    neonMoments(t);
    // (the sky's heavy pieces quiet the city too — from the first frame, before the scheduler exists)
    // (the scheduler's first read is at once, the moment it exists)
    if (now - eventsAt > 500 || (sched && !schedRead)) { eventsAt = now; if (sched && (schedRead || sched.catchUp(clock.now(), 4, () => performance.now()))) { events = sched.at(clock.now()); schedRead = true; } density = densityOf([...events.quiet, ...sky.quiet()]); }
    // density: what each lane keeps of its usual traffic (a heavy event elsewhere thins it: the planes, the birds, the cars read it)
    const fs = { heliBlack: heliBlackNow, windF: WF, cityCut, centre: centre.active() || giantUp() || sceneHoliday.xpUp(), lanes: L.lanes, moonArt: sky.moon, auroraArt: sky.aurora, meteorArt: sky.meteors, arch: ARCH, moonArch: MOON, density, now: clock.now(), speed: clock.speed || 1, blades: [], boatSpots: boats.spots, avoidSky: heliAvoid(), heliOcc: heliOcc(), stageY: groundY(cam, Z.rail), promY: L.prom ? groundY(cam, (L.prom.z0 + L.prom.z1) / 2) : cam.H, dockTop: cam.dock.y, camX: 0, signalMode: 'right', skyline, skyTops: skyTopsNow(), L: LK, P, t, dt, tier, motion: S.motion, force: clock.force, cam: { x: 0, y: 0 }, signRect: S.logoRect, textRects: S.textRects || null, soundsReady: k => !snd || !snd.legendReady || snd.legendReady(k, sndPicks()), darkReady, holiday: XP.banner ? 'blackfriday' : HS.id && (HS.id !== 'halloween' || HS.stage > 0.6) ? HS.id : null, firstSnow: S.firstSnow || 0, clear: S.clear, safeTop: safeTopV, party: PT };
    const off = clock.force;
    // PART 6b — THE LEGENDARY SKY: tonight's, a preview's or the API's → the lazy module; the sign glitches while the TR-3B passes under it
    linkGate(now);
    legendSoundsWarm(now);
    if (now - legendCheckAt > 1000) { legendCheckAt = now; if (!legends && (off.has('ufo') || off.has('tr3b') || linkHeld.has('ufo') || linkHeld.has('tr3b') || legendSoon())) needLegends(); }
    if (legends && shownAt >= 0) for (const id of linkHeld) if (id !== 'implosion') legends.prewarm(id);   // (9g: the held link's craft + the dark city baked while it waits — after the reveal)
    // (THE DIRECTOR's view of this frame: what heavy is on screen now)
    director.frame([PT.on > 0.5 ? { id: 'party', kind: 'party' } : null, ...sky.heavies(), hsky && hsky.active && hsky.active() ? { id: 'ghost-ship', kind: 'legendary' } : null, legends && legends.active() ? { id: 'legend', kind: 'legendary' } : null], tier);
    if (legends) {
      mk9('legend tick');
      legends.tick(fs, (id, kind) => director.may(id, kind));
      const gl = legends.signGlitch();
      if (gl != null) signDim.set('tr3b', { logo: gl, tag: Math.min(1, gl + 0.05), ms: 60 }); else if (signDim.ids().includes('tr3b')) signDim.clear('tr3b');
    }
    // POLISH 4 — THE TR-3B's BLACKOUT this frame: { k (how dark the city is), dead: { far, city, harbor, near } } or null
    LB = legends && legends.active() ? legends.blackout() : null; stepPow(); if (!LB && fv.cv) freeFront();
    if (shownAt >= 0) bbTick(fs, now);   // (SKY-A: the Blackbird — once the city shows)
    if (shownAt >= 0) mmTick(fs);         // (MODELS: the Mothman on the needle)
    const deadFar = !!(LB && LB.dead.far), deadCity = !!(LB && LB.dead.city), dk0 = LB ? LB.k : 0;
    const F = { c, deadCity, deadFar, dk0, fs, lit, night, off };
    // (CITY G — THE WARM FRAMES: before the reveal the layers draw nothing (fadeIn 0) — two frames draw them clipped to nothing once the bake is under way: every module's art built, never in the first frame after the reveal)
    warmNow = shownAt < 0 && warmed < 2 && !!bakeTones && (baker.pending || (baker.bakes > 0 && !litBaker.pending && litBaker.bakes > 0));
    if (warmNow) { c.save(); c.beginPath(); c.rect(0, 0, 0, 0); c.clip(); }
    drawSky(F, t, dt, now); drawCity(F, t, dt, now); if (!warmNow || warmed) { drawHarbor(F, t, dt, now); drawWeather(F, t, dt, now); }
    if (warmNow) { c.restore(); warmNow = false; LOADLOG.add('note', `warm frame ${++warmed} of 2`); }
  }
  /** draw() — THE SKY (FR5 C1: draw() quartered — the locals it shares travel in F) */
  function drawSky(F, t, dt, now) {
    const { c, dk0, fs, off } = F;
    // ---- the sky
    c.globalAlpha = 1;
    { const dk = LK.w.night + LK.w.late, moonWash = LK.moon.el > 0 ? 1 - 0.5 * LK.moon.illum : 1;
      const milky = LK.rain ? 0 : clamp01((dk - 0.5) * 2) * (0.6 + 0.4 * clamp01(LK.w.late / Math.max(0.01, dk))) * moonWash;
      const twilight = clamp01((-LK.sun.el - 1) / 5) * (1 - smooth(0.55, 0.92, LK.cloud || 0)) * (LK.rain ? 0.1 : 1);
      const vis = P.stars * (LK.rain ? 0.15 : 1);
      // NEON PASS 2 — FILL: the star field folded into the sky bitmap (one full-sky blend a frame instead of two; rebuilt when the
      // sky repaints, the stars turn (every 20 s) or their visibility moves a 64th); the twinkles + the planets still drawn live
      const sb = vis > 0.02 && !off.has('no-merge') ? stars.base(W, HZ, LK, clock.now(), milky) : null;
      // (FIXES R3: a freed (0 × 0) sky is never drawn — WebKit's InvalidStateError; a re-build asked instead)
      if (!skyCv.width || !skyCv.height) { if (!wantBuild) wantBuild = 'a freed sky'; }
      else if (sb && sb.cv.width === skyCv.width && sb.cv.height === skyCv.height) {
        const vq = Math.round(Math.min(1, vis) * 64) / 64;
        if (skyMix.sky !== skyKey || skyMix.ver !== sb.ver || skyMix.v !== vq || skyMix.cv.width !== skyCv.width || skyMix.cv.height !== skyCv.height) {
          if (skyMix.cv.width !== skyCv.width || skyMix.cv.height !== skyCv.height) { skyMix.cv.width = skyCv.width; skyMix.cv.height = skyCv.height; }
          const x = safeCtx(skyMix.cv);
          x.globalCompositeOperation = 'copy'; x.globalAlpha = 1; x.drawImage(skyCv, 0, 0);
          x.globalCompositeOperation = 'source-over'; x.globalAlpha = vq; x.drawImage(sb.cv, 0, 0); x.globalAlpha = 1;
          skyMix.sky = skyKey; skyMix.ver = sb.ver; skyMix.v = vq; fillStats.merges++;
        }
        c.drawImage(skyMix.cv, 0, 0, W, HZ);
        stars.draw(c, W, HZ, LK, clock.now(), vis, milky, t, S.motion, 0, twilight, true);
      } else {
        c.drawImage(skyCv, 0, 0, W, HZ);
        stars.draw(c, W, HZ, LK, clock.now(), vis, milky, t, S.motion, 0, twilight);
      } }
    if (skyFadeFrom >= 0 && skyPrev) { const k = 1 - smooth(0, skyFadeMs, now - skyFadeFrom); if (k <= 0.002) { skyFadeFrom = -1; skyPrev.width = skyPrev.height = 0; } else { c.globalAlpha = k; c.drawImage(skyPrev, 0, 0, W, HZ); c.globalAlpha = 1; } }
    if (dk0 > 0.01) { const nk = clamp01(LK.w.night + LK.w.late), y1 = cam.horizon != null ? cam.horizon : HZ, g = c.createLinearGradient(0, y1 - HZ * 0.55, 0, y1);
      g.addColorStop(0, 'rgba(3,2,9,0)'); g.addColorStop(1, `rgba(3,2,9,${(0.42 * dk0 * nk).toFixed(3)})`); c.fillStyle = g; c.fillRect(0, y1 - HZ * 0.55, W, HZ * 0.55); }
    mk9('the sky');
    fs.moonVeil = wfx.moonVeil(LK) * tagMoonDim(dt);
    sky.moonSky({ band: tagBand(), veil: clouds.veil() });
    moonNow = fs.moonAt || null;
    logoHaze(c);
    // (11a-1: the district's witch + bats never fly on the Harbor — City 2.0's own (witch.js, birds.js) answer &force=witch / bats;
    //  PERF-A: nor its 2D rockets — the GPU show (fireworks.js) is the Harbor's only fireworks: FR5 #5 found both on every &force=fireworks)
    { const ff = fs.force; fs.noFireworks = true; if (ff.has('witch') || ff.has('bats') || ff.has('fireworks')) { fs.force = new Set([...ff].filter(id => id !== 'witch' && id !== 'bats' && id !== 'fireworks')); fx.back(c, fs); fs.force = ff; } else fx.back(c, fs); }
    moonNow = fs.moonAt || null;
    // (the golden haze UNDER the disc — additive light over it bleached a 4° amber sun to lemon-white; sun.js#sunColourAt)
    sky.sunHaze(c, fs, sun.debug());
    sun.draw(c, fs);
    sky.tick(fs, events.active, events.recent || []);
    snd.tick(fs, { dark: DK, sky, boats: boats.busy(), W, legend: legendHeard(), hween: HP && HP.spooky ? HP.spooky * clamp01((LK.w.night || 0) + (LK.w.late || 0)) : 0,
      weather: WXS ? { rain: LK.rain || 0, state: WXS.state, drip: WXS.drip, gust: WXS.gust, windF: WF, fog: LK.fog || 0, temp: tempNow(), month: LK.local ? LK.local.m : 0, hour: LK.local ? LK.local.h + LK.local.mi / 60 : 12, night: clamp01((LK.w.night || 0) + (LK.w.late || 0)), blizzard: WXS.blizzard || 0, ...winterSound() } : null,
      hydrant: (() => { const h = wild.hydrantState && wild.hydrantState(); if (!h || !(h.spray > 0.01)) return null; const [hx] = project(cam, h.x + 1.3, 0, h.z); return { k: h.spray, pan: Math.max(-1, Math.min(1, (hx / W) * 2 - 1)) }; })(),
      // 11a-2 — THE PARADE heard (its units in view: the balloons + the bands, screen x 0..1) + THE RAKER raking (people.js#positions)
      parade: paraSound(), raker: (() => { if (off.has('no-people')) return null; const p = people.positions().find(m => m.kind === 'raker' && m.v < 0.05); if (!p) return null; const [rx] = project(cam, p.x, 0, p.z); return { pan: Math.max(-1, Math.min(1, (rx / W) * 2 - 1)) }; })() });
    const cloudsNow = part => {
    // THE DAY PASS — THE CLOUDS (clouds.js: the Harbor's own, every hour, the real cover + wind); City 1.0's weather-fx only for
    // the lightning now (its clouds off: cloud 0)
    const fogHidesSky = fogD.on() && veilOf('far', fogD.look())[0] >= 0.82 && (LK.w.day || 0) + (LK.w.golden || 0) + (LK.w.dawn || 0) < 0.3;
    { const sd = sun.debug(); if (!off.has('no-clouds') && !fogHidesSky) clouds.draw(c, fs, { x: sd && sd.vis > 0.02 ? sd.x : null, y: sd ? sd.y : null, vis: sd ? sd.vis : 0, side: (bakeTones && bakeTones.sunDir) || 0 }, part); }
    };
    const msgB = sky.msgUp ? sky.msgUp() : null, msgUp = !!msgB;
    const thinB = msgB || (sky.showUp ? sky.showUp() : null);
    { const dt0 = Math.min(100, dt || 16); thinK = Math.max(0, Math.min(1, thinK + (thinB ? 1 : -1) * dt0 / (msgB ? 1800 : 700))); if (thinB) thinBox = thinB; clouds.thin(thinK > 0.002 ? thinBox : null, thinK); }
    const balloonsUp = !msgUp && sky.balloonsOn && sky.balloonsOn();
    if (msgUp) cloudsNow(); else if (balloonsUp) cloudsNow('high');
    sky.sky(c, fs);
    if (!msgUp) cloudsNow(balloonsUp ? 'low' : undefined);
    // 9a — THE LIGHTNING in a real thunderstorm (WXS.lightning) or &force=lightning with a storm: the deck lit from inside + a bolt now and then
    snowDt = dt; lastT9 = t;   // (ATM-B: the snow's layers share this frame's clock)
    // ATM-B — THE STORM: the deck rolls in (~25 s live, ~6 s on a preview) under the lightning; the bolts start from its underside; a CLOSE
    // strike onto a crown, the water or THE NEEDLE (mmTipOf); &force=strike (the panel's CLOSE STRIKE) = a close one every ~10 s
    const nowZ = clock.now() / 1000, rs = radioStorm && nowZ >= radioStorm.t0 - 0.5 && nowZ < radioStorm.t1 + 25 ? radioStorm : null;
    if (radioStorm && nowZ >= radioStorm.t1 + 25) radioStorm = null;
    const rsOn = !!(rs && nowZ < rs.away);
    { const want = (WXS && WXS.state === 'storm' && !off.has('no-storm-deck')) || rsOn ? 1 : 0, sdt = stormT == null ? 0 : Math.max(0, Math.min(0.5, t - stormT)); stormT = t;
      const rate = rsOn ? knob('radio.lightning').rollIn : (WXS && WXS.target && WXS.target.why && /forced/.test(WXS.target.why) ? 3 : 12);
      stormK += (want - stormK) * Math.min(1, sdt / rate); if (Math.abs(want - stormK) < 0.002) stormK = want; }
    if (rs && rs.done < rs.times.length && nowZ >= rs.times[rs.done]) { rs.done++; zap.strikeClose(); }
    const skyFoot = (skyline && skyline.length ? Math.max(...skyline) : HZ * 0.9) - 4, deckBase = cam.safeTop + (skyFoot - cam.safeTop) * 0.3;
    zap.tick({ on: (!!(WXS && WXS.lightning) || !!rs) && !off.has('no-lightning'), manual: !!rs && !(WXS && WXS.lightning), rod: !!rs, t, motion: S.motion, base: stormK > 0.3 ? deckBase : cam.safeTop + 40, horizon: skyFoot, force: off.has('lightning'), close: off.has('strike'), needle: mmTipOf(), skyline, near: nearRoof, occ: fs.heliOcc, water: water.band() });
    if (stormK > 0.01) stormDeck.draw(c, { k: stormK, W, top: Math.max(0, cam.safeTop - 20), base: deckBase, horizon: skyFoot, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0) + 0.6 * (LK.w.dawn || 0)), night: litK(DK, 'lamps'), party: PT.on > 0.5, t, motion: S.motion, wind: WF.v(0.5) * 0.35, dpr, flash: zap.flashInfo() });
    zap.draw(c, fs);
    if (sky.bannerOver) sky.bannerOver(c, fs);   // (LOBBY FIXES: the banner plane in front of the clouds — never a ghost mid-flight)
    if (legends && !off.has('no-legends')) legends.sky(c, fs);
    signHalo(c);
    if (shownAt < 0 && !warmNow) tryReveal(now);
    sun.through(c, fs, (x, y) => clouds.coverAt(x, y));
    if (!off.has('no-rain') && LK.rain > 0.02) rain.veils(c, rainEnv(fs, 'veils'));
    bowT = bowTarget(t);
    bow.update(fs, bowT, { t, dt, motion: S.motion, breath: 0 });
    if (!off.has('no-rainbow')) bow.sky(c, fs);
    fw.draw(c, dt, S.motion);
    // 11a-1 — THE WITCH across the moon (+ her sparks); the bats' Halloween input for birds.js (sky.low, below)
    if (!hsky && !hskyLoading && hskyWanted()) { hskyLoading = true; lazyImport(import('./ghostship.js'), './ghostship.js', import.meta.url).then(m => { if (!destroyed) hsky = m.createHalloweenSky(); }).catch(e => { hskyLoading = false; console.warn('[harbor] halloween sky', e); }); }
    fs.hween = null;
    if (hsky) { fs.hween = hsky.sky(c, hskyEnv({ t, dt, lanes: L.lanes, moonAt: fs.moonAt || null, safeTop: safeTopV })); if (hsky.busy()) fastUntil = Math.max(fastUntil, performance.now() + 200); }
    drawEvents(c, 'sky');
  }
  /** draw() — THE CITY (FR5 C1: draw() quartered — the locals it shares travel in F) */
  function drawCity(F, t, dt, now) {
    const { c, deadCity, deadFar, dk0, fs, lit, off } = F;
    // ---- the city: the baked layers, far → near, with the moving things between them
    const fadeIn = shownAt < 0 ? +warmNow : smooth(0, 900, now - fadeT0);
    mk9('the skyline');
    const crispOn = crisp.begin(c, tier, !off.has('no-crisp') && fadeIn > 0 && !!L && !!bakeTones && !!baker.key);   // (9c: the crisp layer this frame)
    const xf = fadeFrom < 0 ? 1 : smooth(0, fadeMs, now - fadeFrom);
    if (xf >= 1 && fadeFrom >= 0) { fadeFrom = -1; if (!baker.pending) baker.settle(); }
    if (wantBake && fadeFrom < 0 && !waitRects()) { const mv = shownAt < 0 && S.measure ? rectsMoved() : ''; if (mv) { LOADLOG.add('dock', `measured before the first bake: ${mv}`); layout('measured before the bake'); } else { wantBake = false; rebake(); } }
    { const cs = clouds.stats(); if (cs.plans !== cloudPlans) { const cut = cs.cuts !== cloudCuts; cloudPlans = cs.plans; cloudCuts = cs.cuts; LOADLOG.add('clouds', `${cs.plans > 1 ? 're-planned' : 'planned'} · ${cs.n} (${cs.kinds})${cs.slow ? ` · blended ${cs.slow} ms` : ''}${cut ? ` · CUT: ${cs.lastCut}` : ''}`, { replan: cs.plans > 1 && shownAt >= 0, slow: !!cs.slow && !cut, cut }); } }
    const T = liveTones || tones(TW);
    // a layer: its current canvas in the band it was baked for (a re-layout keeps drawing the stale one there — stretched into
    // the new band after a resize or a tier change — until the new bake swaps in; then the crossfade from the old one)
    const layer = drawLayer = name => {
      const g = baker.group(name);
      if (!g || !g.ready || fadeIn <= 0) return;
      if (xf < 1 && g.prev) { c.globalAlpha = fadeIn; c.drawImage(g.next, 0, g.prev.y0, W, g.prev.h); c.globalAlpha = fadeIn * xf; }
      else c.globalAlpha = fadeIn;
      if (!swayLayer(c, name, g, xf)) c.drawImage(g.cur, 0, g.show.y0, W, g.show.h);   // (ATM-A: a moving crown's box cut out — no ghost)
      c.globalAlpha = 1;
    };
    // the lit windows (their own layer: the light timeline), the bottom rows first while the city powers on (S.wave)
    const lx = litFadeFrom < 0 ? 1 : smooth(0, litFadeMs, now - litFadeFrom);
    if (lx >= 1 && litFadeFrom >= 0) { litFadeFrom = -1; if (!litBaker.pending) litBaker.settle(); }
    const winK = fadeIn * (0.82 + 0.18 * T.night) * (lit > 0 ? 1 : 0);
    const nightK = litK(DK, 'city') * fadeIn * lit;
    { const dkF = deadFar && darkOf('far'); if (dkF && fadeIn > 0) { const g = baker.group('far'); c.globalAlpha = fadeIn; c.drawImage(dkF.cv, 0, g.show.y0, W, g.show.h); c.globalAlpha = 1; } else pair('far', 'farLit', deadFar ? 0 : winK, lx, xf, fadeIn); }
    if (!deadFar) lights.draw(c, 'far', now, nightK, S.motion);
    const sp0 = lights.spelling;
    const lampsF = clock.force.has('lamps-on') ? 1 : clock.force.has('lamps-off') ? 0 : null;
    if (lampsF !== lampsForced) { lampsForced = lampsF; neon.moment('lamps', lampsF); }
    const billK = lampsF != null ? lampsF : litK(DK, 'bill') * (1 - LAMP_DIM * litK(DK, 'neon'));
    const nf = { t, now, ms: clock.now(), dt, night: litK(DK, 'neon'), bill: billK, fade: fadeIn, motion: S.motion, tier, party: PT.on > 0 ? PT : null, spelling: sp0 ? sp0.towers : null, finale: fw.busy(), hour: LK.local ? LK.local.h + LK.local.mi / 60 : null, force: clock.force, pulse: PT.pulse, legendDim: LB && legends && legends.state && (legends.state() || {}).kind === 'tr3b' ? neonLegendDim : null };
    neon.draw(c, 'far', deadFar ? { ...nf, off: true } : nf);
    if (legends && legends.active()) drainCity(c, fadeIn, 'far');   // (C2: the far strips over the far layer only — before the near rows)
    const sunNow = sun.debug(), rk = off.has('no-rays') ? 0 : rayStrength(LK, sunNow);
    sun.halo(c, fs); drawRays(c, L, sunNow, rk * fadeIn, t, 'behind', S.motion, tier); sky.low(c, fs);
    // 11a-1 — THE GHOST SHIP's place this frame + its reflection + its lanterns' columns into the water (before the water composes)
    if (hsky) hsky.queue(hskyEnv({ t, dt, fade: fadeIn }), off.has('no-water') ? null : water);
    // ATM-B — FOG AS DEPTH (fogdepth.js): the far rows GONE in dense fog (softened in mist) — the veil from the sky down to the water
    const bzK = WXS ? WXS.blizzard || 0 : 0, snowVeil = Math.max(clamp01(((LK.snow || 0) - 0.55) / 0.45) * 0.42, bzK > 0.01 ? 0.6 + 0.4 * bzK : 0);
    const fogOn = !off.has('no-fog') && fadeIn > 0 && fogD.frame({ fog: Math.max(LK.fog || 0, off.has('no-snowfall') ? 0 : snowVeil), snow: snowVeil > 0.01 ? clamp01(Math.max(snowVeil / 0.42, bzK)) : 0, whiteout: bzK, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0) + 0.6 * (LK.w.dawn || 0)), golden: clamp01((LK.w.golden || 0) + 0.6 * (LK.w.dawn || 0)), night: litK(DK, 'lamps') * (lit > 0 ? lit : 0), party: PT.on > 0.5, t, motion: S.motion, wind: WF.v(0.5), W, tier }).k > 0.01;
    const fogWb = fogOn ? water.band() : null, fogTop = fogWb ? fogWb.y0 : HZ;
    if (fogOn) fogD.veil(c, 'far', 0, fogTop);
    if (!off.has('no-snowfall') && fadeIn > 0 && (LK.snow || 0) > 0.004) snowfall.draw(c, { ...snowEnv(), layer: 'far' });
    // SP3 — HEAVY RAIN's biggest read: the far skyline GREYED behind a rain haze (the far rows melt into it; the near rows stay clearer)
    rainHaze(c, 'far', 0.62, fadeIn);
    if (sky.showOver) sky.showOver(c, fs);
    { const dkN = deadCity && darkOf('near'); if (dkN && fadeIn > 0) { const g = baker.group('near'); c.globalAlpha = fadeIn; c.drawImage(dkN.cv, 0, g.show.y0, W, g.show.h); c.globalAlpha = 1; } else pair('near', 'nearLit', deadCity ? 0 : winK, lx, xf, fadeIn); }
    rainHaze(c, 'near', 0.34, fadeIn);       // (SP3: heavy rain greys the skyline — the far rows most)
    eventsTick(now, nightK); dbgFadeIn = fadeIn;
    lights.lateTv(LK.local ? lateTvK(LK.local.h + LK.local.mi / 60) * nightK : 0);
    if (!deadCity) lights.draw(c, 'near', now, nightK, S.motion);
    neon.draw(c, 'near', deadCity ? { ...nf, off: true } : nf);
    if (legends && legends.active() && fadeIn > 0) { const tl = legends.triLights && legends.triLights(); if (tl) for (const l of tl) { const k = l.k * (l.orb ? 0.34 : 0.24); if (k >= 0.02) try { water.light(l.x, l.y, l.col, k * (l.orb ? 0.8 : 0.6), l.orb ? 5 : 3.5); } catch { /* fine */ } } }
    // 9e — THE CONSTRUCTION TOWER's live layer (tower.js: the crane, the work lights, topping out, the implosion + its dust, the opening's
    // searchlights) — behind the roofs nearer than the slot (its own clip)
    if (TWS && !off.has('no-tower')) towerFx.draw(c, { st: TWS, T: bakeTones, dpr, bt: now / 1000, night: litK(DK, 'lamps'), t, motion: S.motion, power: LB ? legendPow(W * 0.3, 'city', 411) : 1, logo: S.logoRect, fade: fadeIn, wind: LK.wind == null ? 3 : LK.wind });
    if (cam.lhWall && !off.has('no-beam')) beam.wall(c, { k: fadeIn * litK(DK, 'beams') * litK(DK, 'flood') * (lit > 0 ? lit : 0) * legendPow(cam.lhWall.x, 'harbor', 303), wallZ: 241, motion: S.motion, now: performance.now(), ms: clock.now() });
    // THE DAY PASS — the day's motion: flags on the roofs in the real wind, sun glints on the towers' glass (dayfx.js)
    if (!off.has('no-dayfx')) dayfx.draw(c, { t, LK, windF: WF, T: bakeTones, fade: fadeIn, motion: S.motion, tier });
    // 11a-2 — CHIMNEY SMOKE (chimneys.js): the skyline's roof vents here, the speakeasy's own chimney after its roof (&force=chimneys)
    chimneys.set(clock.force.has('chimneys') ? 1 : HP && HP.chimneys ? HP.chimneys : 0);
    const chimF = { t, dt, LK, windF: WF, T: bakeTones, fade: fadeIn, motion: S.motion, tier };
    chimneys.draw(c, chimF, 'far');
    // THE SKY BEAMS (NEON PASS 4): straight up from the tall towers' crowns on a party night — one by one through the warm-up (FP2: 8:30 →
    // 9:30 pm, later when the dusk is late), all from the peak, taking turns with the searchlights; pulsing on the beat; in each tower's colour (the sweeps too)
    { const sh = neon.show(), forced = clock.force.has('beams');
      const hr = partyHour(LK.local), nB = skyBeams.count(), pl = PT.plan || harborPartyPlan(), onN = forced || PT.name === 'peak' || PT.name === 'after' || hr == null ? nB : 1 + (nB - 1) * smooth(pl.warm + 0.15, pl.peak, hr);
      const k = (off.has('no-beams') ? 0 : (forced ? 1 : PT.on > 0 ? PT.ramp * (sh.beams || (tier === 0 ? 0.8 : 0)) : 0) * litK(DK, 'beams') * lit) * (1 - dk0) * (1 - 0.88 * sceneFw.dimK());   // (PART 10: the beams stand down for a show — the sky is the fireworks')
      AUD.skyBeams = k;
      if (k > 0.004) skyBeams.draw(c, { k, on: onN, signs: neon.signRects(), cols: ids => neon.beamCols(ids), punch: PT.punch || 0, haze: Math.max(LK.fog || 0, (LK.cloud || 0) * 0.6), fog: LK.fog || 0, fade: fadeIn, motion: S.motion, tier, hit: off.has('no-clouds') ? null : clouds.rayHit, patch: off.has('no-clouds') ? null : (h, col, a, gw) => clouds.beamPatch(c, h, col, a, gw) }); }
    // the party show's drops for the title (the NEON word joins the biggest ones) + the wheel (its sparkle, its party colours)
    { const sh = neon.show(); PT.drop = sh.drop; PT.big = sh.big; PT.scene = sh.scene;
      const wantParty = PT.on > 0.5;          // (NEON PASS 4: the wheel wears the party's colours all party night)
      // (11a-1: THE HOLIDAY LIGHT RULES — core/harbor-holiday.js#lightRules — the holiday's scheme wins over the party's)
      { const want = HR.wheel && (HS.eve || !wantParty) ? HR.wheel : wantParty ? 'party' : 'city'; if ((want !== wheelWant || wantParty !== wheelParty) && !clock.force.has('wheel-scheme')) { wheelParty = wantParty; wheelWant = want; wheel.scheme(want); } }
      if (!clock.force.has('rosie-lights')) { const rate = hbeat.bpm && hbeat.locked > 0.5 ? Math.round(hbeat.bpm / 60 * 2 * 4) / 4 : 6; boats.set({ rosie: HR.rosie || (wantParty ? 'party' : 'city'), chase: wantParty ? { rate, k: 0.85, span: 6 } : null }); }
      if (!clock.force.has('beam-green') && String(HR.beam) !== beamWant) { beamWant = String(HR.beam); beam.set({ colour: HR.beam }); }
      if (HR.strings !== stringsWant && !clock.force.has('strings-party')) { stringsWant = HR.strings; strings.set({ scheme: HR.strings }); } }
    // the far shore's storefronts (before the quay's lamps + the water: the harbor reflects them)
    const pQuay = LB ? legendPow(W * 0.5, 'harbor', 304) : 1;
    if (!off.has('no-waterfront')) waterfront.draw(c, T, fadeIn * litK(DK, 'lamps') * (lit > 0 ? lit : 0) * pQuay, fadeIn, t, S.motion, off.has('no-water') ? null : water);
    // the far quay's lamps (Part 4: lit at night, with the city's power-on; their light runs down into the water)
    drawQuayLamps(c, quayLamps, fadeIn * litK(DK, 'lamps') * lit * pQuay);
    AUD.quay = fadeIn * litK(DK, 'lamps') * Math.max(0, lit) * pQuay; AUD.windows = (deadFar && deadCity) ? 0 : winK; AUD.neon = (deadFar && deadCity) ? 0 : nf.night * nf.fade; AUD.beacons = deadCity ? 0 : nightK;   // (the beacons' hum stays with the night; 9d's photocell is the light)
    { const ms = clock.now(), cellOn = photocell(DK, bcn.on); if (cellOn !== bcn.on) LOADLOG.add('note', `the beacons' photocell ${cellOn ? 'on' : 'off'} (darkness ${DK.toFixed(3)})`); bcn.on = cellOn;
      bcn.k = beaconStep(bcn.k, cellOn, bcn.ms == null ? 1e9 : Math.abs(ms - bcn.ms) / 1000); bcn.ms = ms; }
    const beaconK = bcn.k * fadeIn * (lit > 0 ? lit : 0);
    if (!deadCity) lights.beacons(c, now, beaconK, fadeIn * (1 - bcn.k) * (bcn.on ? 0 : 1), S.motion);
    if (legends && legends.active()) drainCity(c, fadeIn, 'near');   // (6b: THE TR-3B's power drain rolling across the city under it)
    drawRays(c, L, sunNow, rk * fadeIn, t, 'front', S.motion, tier);
    mk9('the harbor');
    // ATM-B — the MIDDLE rows ghostly in dense fog; then every lit sign + the NEON logo a soft halo HANGING in the air (the light scatters
    // through the murk — drawn over the veil: the glow you see where the building is gone)
    if (fogOn) {
      const crownTop = skyline && skyline.length ? Math.max(0, Math.min(...skyline) - 24) : 0;   // (the sky above the crowns already took the far veil)
      fogD.veil(c, 'mid', crownTop, fogTop);
      const sl = deadCity ? [] : neon.signLights().map(g => ({ x: g.x, y: g.y, w: g.w, h: g.h, col: g.col, k: g.on * nf.night * nf.fade }));
      const nr = S.textRects && S.textRects.neon, sc0 = S.signCol ? (n => [n >> 16, (n >> 8) & 255, n & 255])(parseInt(S.signCol.slice(1), 16)) : [255, 95, 180];
      // (S.signPow: the lit share title.js reports once the intro is through — before it (the gate) the sign shows its plan's look)
      const fsWant = LB ? 0 : litK(DK, 'logo') * signDim.now().logo * (S.signPow == null ? 1 : clamp01(S.signPow));
      fogSignK = fogSignK < 0 ? fsWant : fogSignK + (fsWant - fogSignK) * Math.min(1, (dt || 16.7) / 350);
      if (nr && fogSignK > 0.01) sl.unshift({ x: nr.x, y: nr.y, w: nr.w, h: nr.h * 1.3, col: sc0, k: 0.75 * fogSignK, cap: 130 });
      fogD.halos(c, sl, tierVal('fogHalos', tier));
    }
    if ((LK.fog || 0) > 0.35 && !deadCity) lights.beacons(c, now, Math.max(nightK, beaconK) * (lit > 0 ? lit : 0) * (1 - dk0), 0, S.motion, LK.fog, true);
    // the searchlights: over the city's fog (a foggy night is when they are most dramatic: the beams light the cloud)
    AUD.search = beamK * nightK * (1 - dk0);
    if (beamK * (1 - dk0) > 0.01) drawBeams(c, L, beamK * nightK * (1 - dk0), t, { mist: LK.fog || 0, tier, fog: clamp01(Math.max(LK.fog || 0, ((LK.cloud || 0) - 0.55) * 1.6)), cloudY: (LK.fog || 0) > 0.3 ? HZ * 0.42 : cam.safeTop + 40, motion: S.motion, hit: off.has('no-clouds') ? null : clouds.rayHit, patch: off.has('no-clouds') ? null : (h, col, a, w, ux, uy) => clouds.beamPatch(c, h, col, a, w, ux, uy) });
    // the drones up in the sky + the gulls over the harbor (in front of the city, before the water: the mirror doubles them)
    sky.city(c, fs);
    Object.assign(F, { T, chimF, crispOn, fadeIn, fogOn, fogWb, lampsF, layer, nf, sunNow, xf });
  }
  /** draw() — THE HARBOR's HERO PIECES (FR5 C1: draw() quartered — the locals it shares travel in F) */
  function drawHarbor(F, t, dt, now) {
    const { T, c, chimF, crispOn, fadeIn, fogOn, fogWb, fs, lampsF, layer, lit, nf, night, off, sunNow, xf } = F;
    // ---- THE HARBOR'S HERO PIECES (Part 5): their state for this frame, their reflections queued for the water's mirror
    lastNf = LB ? { ...nf, fade: nf.fade * legendPow(cam.lhWall ? cam.lhWall.x : W * 0.8, 'harbor', 303) } : nf;   // (POLISH 4: the water's reflection of the harbor's neon goes dark with it)
    const hf = harborFrame(t, fadeIn, T);
    AUD.wheel = hf.wheel.lights; AUD.pier = hf.lamps; AUD.beam = hf.beam.k; AUD.boats = hf.boat.lights * hf.boat.power;
    layer('water');
    drawWater(c, t, fs, T, fadeIn, sunNow);
    if (!off.has('no-gale-sea') && galeK(WF) > 0.02) { const wb = water.band(); if (wb) galeSea.rough(c, { W, y0: wb.y0, y1: wb.y1, WF, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0) + 0.5 * (LK.w.dawn || 0)), gold: clamp01(LK.w.golden || 0), t, dt, tier, motion: S.motion, fade: fadeIn }); }
    zap.front(c);                                   // (ATM-B: a CLOSE strike's fork — in front of the skyline, landing on a crown, the needle or the water)
    // far → near: the far boats (behind the lighthouse) → the pier, the lighthouse, the cottage [baked] → the beam → Rosie →
    // the wheel (+ the pier's lamps) → the water taxi (in front of the pier head)
    // (&force=no-boats / no-wakes / no-wheel / no-beam: each piece off — the perf A/B of one piece on one page)
    const noB = off.has('no-boats');
    if (!noB) boats.draw(c, hf.boat, L.lighthouse.z, 1e9);
    layer('harbor');
    if (LB) harborBlackout(c, L, 1 - legendPow(cam.lhWall ? cam.lhWall.x : W * 0.8, 'harbor', 303));
    if (!off.has('no-gale-sea') && galeK(WF) > 0.05) {
      const b = L.breakwater, ph = L.pier.head, [bx0, by] = project(cam, b.x0, b.h, b.z), [bx1] = project(cam, b.x1, b.h, b.z), [px0, py] = project(cam, ph.x0, L.pier.y - 1.6, ph.z0), [px1] = project(cam, ph.x1, 0, ph.z0);
      galeSea.spray(c, { sites: [{ x0: bx0, x1: bx1, y: by, s: cam.F / b.z / 4 }, { x0: px0, x1: px1, y: py, s: cam.F / ph.z0 / 4 }], WF, W, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0)), t, dt, tier, motion: S.motion, fade: fadeIn });
    }   // (POLISH 4: its baked lights go dark too)
    if (!off.has('no-beam')) beam.draw(c, hf.beam);
    neon.draw(c, 'harbor', LB ? { ...nf, fade: nf.fade * legendPow(cam.lhWall ? cam.lhWall.x : W * 0.8, 'harbor', 303) } : nf);   // (NEON PASS 3: the lighthouse + the keeper's house in neon)
    if (!noB) boats.draw(c, hf.boat, L.wheel.z + L.wheel.frame + 0.5, L.lighthouse.z);
    // 11a-1 — THE GHOST SHIP on the water (z 140: in front of the breakwater, the lighthouse + Rosie's berth; behind the wheel +
    // the near boats — the taxi passes in front), its pool of green light, the mist rolling off it
    if (hsky) hsky.water(c, hskyEnv({ t, dt, fade: fadeIn }));
    if (!off.has('no-wheel')) wheel.draw(c, hf.wheel);
    drawPierLamps(c, hf.lamps * (PT.on > 0 ? 0.85 + 0.7 * (PT.punch || 0) : 1));
    sky.harbor(c, fs);                              // (the drone show's barge in front of Rosie's landing + the drones still low by it)
    if (!noB) boats.draw(c, hf.boat, 0, L.wheel.z + L.wheel.frame + 0.5);
    sky.beam(c, fs);                                // (the helicopter's searchlight down to the water)
    if (!off.has('no-snowfall') && fadeIn > 0 && (LK.snow || 0) > 0.004) snowfall.draw(c, { ...snowEnv(), layer: 'mid' });   // (ATM-B: the MID layer over the harbor, under its veil)
    if (fogOn && fogWb) fogD.veil(c, 'harbor', Math.max(0, fogWb.y0 - (fogWb.y1 - fogWb.y0) * 3), fogWb.y1);   // (ATM-B: the harbor's pieces softened — the lighthouse's cone + glow come through)
    // 9a — THE FOG ON THE WATER (real fog / mist): a bank lying on the harbor, the far quay melting into it, wisps drifting with the wind
    if ((LK.fog || 0) > 0.16 && fadeIn > 0 && !off.has('no-fog')) { const wb = water.band(); if (wb) waterFog.draw(c, { y0: wb.y0, y1: wb.y1, W, fog: LK.fog, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0) + 0.6 * (LK.w.dawn || 0)), t, motion: S.motion, wind: (LK.wind == null ? 3 : LK.wind) * (Math.sin((LK.windDir == null ? 250 : LK.windDir) * Math.PI / 180) >= 0 ? -1 : 1), glow: PT.on > 0.5 ? [150, 90, 170] : [118, 96, 150] }); }
    // 8b1 — THE WILDLIFE's plan + reactions this frame (before any of its passes), then the WATER pass: the heron's mooring piling in the
    // near water + the heron, the fish jumping — before the road layer (the railing stands in front of them)
    const wlLive = !off.has('no-wildlife') && !!L.hydrant, wlOn = wlLive && fadeIn > 0 && !!bakeTones;
    if (wlLive) wild.frame(wildFrame());
    const wlEnv = wlOn ? { T: bakeTones, dark: litK(DK, 'lamps') * (lit > 0 ? 1 : 0.3) * PWQ /* (C4c: the lamps' light on the animals + the hydrant dies with the drain) */, fade: fadeIn, tier } : null;
    if (wlOn) wild.draw(c, 'water', wlEnv);
    layer('road');
    if (WXS && WXS.ice > 0.03 && fadeIn > 0 && !off.has('no-ice') && L.speakeasy) iceFx.draw(c, { ice: WXS.ice, edges: iceEdgesNow().rail, seed: 50, night: litK(DK, 'lamps'), day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0)), t, motion: S.motion, max: 40 });
    // 9b — THE PLOWED LANE appearing behind the plow (the road baked white while it snows): from where it came in to its tail; held across
    // the road for a little after it has gone until the bake's own plowed lane lands
    if (fadeIn > 0 && L.road && snowNow() && roadModeNow() === 'white' && !off.has('no-people')) {
      const pc = people.cars().find(k => k.model === 'plow' && k.lane === 'near');
      if (pc) { stripX = project(cam, pc.x - 3.2, 0, 56.3)[0]; stripAt = now; } else if (stripX != null && now - stripAt > 400) stripX = now - stripAt < 120000 ? W + 10 : null;
      if (stripX != null && stripX > 0) plowedStrip(c, L, bakeTones || T, SN, -10, stripX);
    } else stripX = null;
    const sigSt = signalAt(clock.now()), sigO = { fade: fadeIn * (LB ? legendPow(W * 0.62, 'near', 206) : 1), lk: litK(DK, 'lamps'), glow: i => sigGlow[i] || (sigGlow[i] = radial(LENS[i].join(','))) };
    // C4b — THE CROSSING's LIGHT, live: the lamps' ramp × the power at the crossing (a TR-3B's drain + the blackout take it, the lamps' hours)
    if (fadeIn > 0 && L.crosswalk && !off.has('no-promenade')) { const lkX = litK(DK, 'lamps') * (LB ? legendPow(project(cam, (L.crosswalk.x0 + L.crosswalk.x1) / 2, 0, 57)[0], 'near', 213) : 1); AUD.crossing = lkX; crossLit.draw(c, L, lkX * fadeIn, Math.min(BAKE_CAP, (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1)); }
    if (fadeIn > 0) drawLantern(c, L, sigSt, { ...sigO, glow: k => sigGlow[3 + k] || (sigGlow[3 + k] = radial(WORDS[k].col.join(','))) });
    // 8P — THE PEOPLE: who's where now (a pure function of the city clock), then the FAR pass — the crosswalk, the waterside sidewalk,
    // the bus — before the stage (the stop lights, the lamps, the trees + the speakeasy stand in front of them)
    // (FP3a, FREV H3: the people's clock + their sounds run every frame — tick() — whether or not they're drawn; drawn only over a baked stage)
    mk9('the stage + people');
    const pplLive = !off.has('no-people'), pplOn = pplLive && fadeIn > 0 && !!bakeTones && !!(baker.group('stage') || {}).ready;
    const pplEnv = pplLive ? { ...peopleEnv(lit, fadeIn), sig: sigSt.road } : null;   // (C4a: the signal's colour on a car at the crossing)
    if (pplLive) people.frame(peopleFrame());
    { const pt = pplLive ? people.party() : null, on = !!(pt && pt.brk && pt.k > 0.02); if (on !== spillCls && typeof document !== 'undefined') { spillCls = on; document.body.classList.toggle('nd-spill', on); } }
    // 8b2 — THE RAID now: its red + blue wash on the wet road, the kerb + the near water — under the patrol cars (drawn in the far pass)
    const RP = raidPlanNow(), nowRS = clock.now() / 1000, RR = RP ? raidAt(RP, nowRS) : null;
    raidSounds(RP, nowRS);
    if (RR && RR.cars.length && fadeIn > 0) raidFx.ground(c, RR, { t: performance.now() / 1000, dark: litK(DK, 'lamps'), wet: (LK.rain || 0) > 0.1 ? 1 : 0.55, fade: fadeIn, tier });
    if (pplOn) { const px = paradeItems(fadeIn); people.draw(c, 'far', wlOn || px.length ? { ...pplEnv, extra: [...(wlOn ? wild.items('far', wlEnv) : []), ...px], dogLunge: vid => wild.dogLunge(vid) } : pplEnv); }
    else if (wlOn) wild.draw(c, 'far', wlEnv);
    // ATM-B — a BANK drifting along the road on the shared wind (the far side of the stage: the crossers fade in + out of it)
    if (fogOn) { const r0 = groundY(cam, Z.road[1]) - 26, r1 = groundY(cam, Z.road[0]); fogD.veil(c, 'road', r0 - 20, r1); fogD.bank(c, 'road', r0, r1); }
    layer('bill');
    { const fr = neon.fresh(), landed = fr && (revOfBake.get(shownKey || baker.key) ?? -1) >= fr.rev;
      if (fr && landed && xf >= 1 && fr.rev > freshDone) triNote('landed', `rev ${fr.rev}`);
      if (fr && landed && xf >= 1) freshDone = Math.max(freshDone, fr.rev);
      if (fr && fr.rev > freshDone && bakeTones && fadeIn > 0) {
        // (a bake canvas's fresh text state — the screen's own may carry another align / spacing from earlier painters)
        c.save(); c.globalAlpha = fadeIn; c.textAlign = 'start'; c.textBaseline = 'alphabetic'; c.direction = 'ltr'; if ('letterSpacing' in c) c.letterSpacing = '0px'; if ('fontStretch' in c) c.fontStretch = 'normal'; if ('fontKerning' in c) c.fontKerning = 'auto';
        fr.b.dayDraw(c, bakeTones); c.restore();
      } }
    neon.draw(c, 'bill', LB ? { ...nf, fade: nf.fade * legendPow(W * 0.16, 'near', 205) } : nf);   // (8a: the roof billboard's lamps + their light on the poster)
    // 8b1 — THE WORKERS' TRACES on the city (core/harbor-crew.js#tracesAt): the roof board's game follows the billposter (+ its dead
    // gooseneck until he fixes it), his sheets pasted over the old poster, the blade's dead bulb, a lamppost's bad night
    const wTr = pplLive && !off.has('no-work') ? (people.crew() || {}).traces : null;
    if (wTr && fadeIn > 0) workBoard(c, wTr); else if (wTr && shownAt < 0) boardSync(wTr);
    if (!crisp.on && bxf.box) { const a = boardXfA(); if (a > 0.004) { c.save(); c.globalAlpha = a * fadeIn; c.drawImage(bxf.cv, bxf.box.x, bxf.box.y, bxf.box.w, bxf.box.h); c.restore(); } }
    if (wlOn) wild.draw(c, 'bill', wlEnv);           // (8b1: the birds on the roof billboard's top edge + its catwalk railing)
    layer('stage');
    swayTrees(c, 'stage', t, xf, fadeIn);            // (SP3: the crowns in the wind)
    // 8P — THE LAMPS' LIFE: one by one at dusk with a warm-up stutter, a rare flicker / a rarer short outage (core/harbor-lamps.js); a
    // lamp that is off takes its baked pool back down
    const LLF = lampLife(t); lampLevels = LLF.levels;
    if (LLF.dim && fadeIn > 0 && bakeTones) dimPools(c, L, LLF.off, bakeTones.lamps || 0);
    partyWash(c, fadeIn);
    // the stop lights' lamps: lit at every hour, a glow after dark (FP: side-on, the glow spilling along the road; the cycle: signalAt) —
    // right after their bake, so the people + the front row stand in front of them
    if (fadeIn > 0) drawSignalLamps(c, L, sigSt, sigO);
    // 9a — THE WET PROMENADE (after real rain: the puddles drying patch by patch, the lamps' wet streaks, rings while it rains, the drips)
    if (WXS && (WXS.wet > 0.02 || WXS.drip > 0.02 || WXS.ice > 0.03 || clock.force.has('wet-street')) && fadeIn > 0 && !off.has('no-wet')) wetGround.draw(c, { wet: clock.force.has('wet-street') ? 1 : Math.max(WXS.wet, Math.min(1, WXS.ice * 1.2)), ice: WXS.ice || 0, drip: WXS.drip, rain: LK.rain || 0, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0) + 0.6 * (LK.w.dawn || 0)), night: litK(DK, 'lamps') * (lit > 0 ? lit : 0) * (LB ? legendPow(W * 0.5, 'near', 209) : 1), levels: LLF.levels, reflect: wetReflect(), lightAt: rain.lightAt, lightKey: neon.rev, t, dt, motion: S.motion, tier, fade: fadeIn });
    AUD.signals = sigO.fade * sigO.lk; AUD.lampsPost = LLF.levels.length ? Math.max(...LLF.levels) * LLF.ramp : 0;
    // PART 7a — THE SPEAKEASY's live layer: its rooms lit (from dusk, by the hour), their glow on the brick, the shop's lamp, the
    // sconce, the basement's amber (day + night), the ghost ad's lamps, the barber pole (turning while the shop is open)
    // FP3b — REAL DOORS: the doors' swing from the people's plan + whoever is in a doorway (drawn between its opening + its leaf)
    speak.doors(pplLive ? { ...people.doors(), inside: (cc, id) => { if (pplOn) people.drawInside(cc, id, pplEnv); } } : { side: 0, shop: 0 });
    const rpw = RR ? RR.power : 1;
    if (LB || rpw < 1) { speak.power(Math.min(LB ? legendPow(W * 0.16, 'near', 200) : 1, rpw)); speakPw = true; } else if (speakPw) { speakPw = false; speak.power(1); }
    if (RR && (RR.dark || RR.power < 1)) { const ws = speak.windows(); ws.forEach((wn, i) => { const lv = RR.win(i); if (lv == null) { if (raidLit.has(wn.id)) { raidLit.delete(wn.id); speak.light(wn.id, null); } } else { raidLit.add(wn.id); speak.light(wn.id, lv); } }); }
    else if (raidLit.size) { for (const id of raidLit) speak.light(id, null); raidLit.clear(); }
    if (RR && RR.dark) { if (!raidPole) { raidPole = true; speak.pole({ on: false }); } } else if (raidPole) { raidPole = false; speak.pole({ on: true }); }
    { const bd = wTr && wTr.bulbDead; speak.bulb(bd ? bd.i : null, bd ? bd.k : 1); }
    const awnK = LK.local ? awningLight(LK.local, DK, partyAtT9(clock.now() / 1000 - (LK.local.h < 12 ? (LK.local.h + 2) * 3600 : 0), LK.local.off)) : 0;
    if (fadeIn > 0 && !off.has('no-speakeasy')) speak.draw(c, { awning: off.has('no-awning-light') ? 0 : awnK, bakeT: bakeTones, crisp: crispOn ? crisp : null, k: litK(DK, 'lamps') * (lit > 0 ? lit : 0), lamp: (lampsF != null ? lampsF : litK(DK, 'bill')) * (lit > 0 ? lit : 0.4), day: (TW.day || 0) + (TW.gold || 0), night: litK(DK, 'lamps'), open: (TW.night || 0) < 0.5, t, motion: S.motion, fade: fadeIn, hour: LK.local ? LK.local.h + LK.local.mi / 60 : null, game: speakCtx().game, tier, party: PT.on > 0 ? { ramp: PT.ramp, punch: PT.punch || 0, pal: PT.palette, beats: PT.beats || 0, beatU: PT.beatU || 0 } : null,   // (FP2: the barber pole's party neon + the beat; 7b: the marquee's chase)
      tw: TW, hush: hushPreview(), flash: lightningFlash(), life: { ms: clock.now(), off: LK.local ? LK.local.off : 0, raidS: RP ? nowRS - (RP.t0 - 5) : null, seed: L ? L.seed || 1924 : 1924,
        partyPhase: PT.name, partyPeakS: (() => { const hr = partyHour(LK.local), pl = PT.plan || harborPartyPlan(); return hr == null ? null : (hr - pl.peak) * 3600; })(), partyEndS: (() => { const hr = partyHour(LK.local), pl = PT.plan || harborPartyPlan(); return hr == null ? null : (pl.calm - hr) * 3600; })(),
        partyForce: clock.force.has('window-party'), shown: shownAt >= 0, bossShade: clock.force.has('boss-shade'), shadesForce: clock.force.has('shades'), noPark: clock.force.has('no-quiet-building'), oldWindows: clock.force.has('old-windows'), scene: (() => { if (clock.force.has('bookie-slam')) return { id: 'bookie', min: 10, slam: true, win: qp.get('win') || null }; for (const id of SCENE_IDS) if (clock.force.has(`scene-${id}`)) return { id, min: qp.get('min') === 'end' ? 'end' : Number(qp.get('min')) || 0, win: qp.get('win') || null }; return null; })(), boxer: clock.force.has('boxer') ? { round: Number(qp.get('round')) || 1 } : null, beat: PT.on > 0.05 && PT.beatsF != null ? { beatsF: PT.beatsF, punch: PT.punch || 0, ...songEdge() } : null, tz: clock.tz, lat: LK.lat, lon: LK.lon, moment: forcedMoment(), hol: HL, wx: WXS && WXS.rain > 0.3 ? 'rain' : hotDay() ? 'hot' : null, ...nightGates(), smoke: clock.force.has('smoke'), party: PT.on > 0.3 || clock.force.has('party') }, play: S.motion ? snd.play : null });   // (7b: THE LIFE — the windows' moments on the city clock)
    if (fadeIn > 0 && !off.has('no-speakeasy')) chimneys.draw(c, chimF, 'near');
    // 11a-2 — THE FIRST CHRISTMAS STRINGS on the speakeasy (xlights.js): up from the Black Friday crew's last minute (core/harbor-xmas.js),
    // switched on at dusk — eased — × the facade's power (the blackout, the raid's cut)
    if (XP.lights >= 1 && fadeIn > 0 && !off.has('no-speakeasy') && !off.has('no-holiday-props')) {
      const want = XP.lit ? litK(DK, 'lamps') * (lit > 0 ? lit : 0) : 0; xlK += (want - xlK) * Math.min(1, Math.min(100, dt || 16) / 1800);
      // (THE CHRISTMAS RAMP — core/harbor-holiday.js#xmasRamp → xlights.js#xlRuns: tonight's whole strands, bottom-up; off (or at a load) it is simply tonight's,
      //  a change while they shine — a clock jump, the panel — eases over fadeS; a night's new strands come on with the rest at dusk)
      const tgt = xlRuns(L.speakeasy, XP.share == null ? 1 : XP.share);
      if (xlS < 0 || xlK < 0.01 || Math.abs(tgt - xlS) < 0.01) xlS = tgt; else xlS += (tgt - xlS) * Math.min(1, Math.min(100, dt || 16) * 3 / XL_FADE);
      XLO.lit = xlK * (LB ? legendPow(W * 0.2, 'near', 212) : 1); XLO.dark = litK(DK, 'lamps'); XLO.runs = xlS;
      paintXLights(c, cam, L.speakeasy, XL_ALL, XLO);
    }
    // WIN3 — THE WINDOW PARTY's COLOUR ON THE COBBLES: each room's light pooled on the promenade in front of its window (a flat ellipse,
    // 'lighter', in the room's colour — the foreground takes the party's colour)
    partyPools = [];
    if (fadeIn > 0 && !off.has('no-speakeasy') && L.speakeasy && speak.partySpill) { const sp = speak.partySpill(); if (sp.length) { c.save(); c.globalCompositeOperation = lightMode() === 'new' ? 'source-over' : 'lighter';   /* (NIGHT-A: in the new light the rooms' colour TINTS the lit cobbles — added on the wash it outshone the windows themselves: THE LADDER) */ const sz = L.speakeasy.z0 - 1.3;
      for (const q of sp) { const [px, py] = project(cam, L.speakeasy.x0 + q.u, 0, sz), rx = 2.8 * cam.F / sz; partyPools.push({ id: q.id, x: +px.toFixed(1), y: +py.toFixed(1), r: +rx.toFixed(1), col: q.col, k: +q.k.toFixed(2) }); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${q.col[0]},${q.col[1]},${q.col[2]},${((lightMode() === 'new' ? 0.3 : 0.45) * q.k * (lit > 0 ? lit : 0)).toFixed(3)})`);   /* (NIGHT-A: a tint over the new light's wash, not added light) */ g.addColorStop(0.5, `rgba(${q.col[0]},${q.col[1]},${q.col[2]},${(0.16 * q.k).toFixed(3)})`); g.addColorStop(1, `rgba(${q.col[0]},${q.col[1]},${q.col[2]},0)`);
        c.save(); c.translate(px, py); c.scale(1, 0.3); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }
      c.restore(); } }
    // 9a — THE SPEAKEASY IN THE RAIN: the glass wet (a sheen, beads, rivulets), the hush sign's cyan on the wet pavement
    if (WXS && (LK.rain > 0.03 || WXS.drip > 0.05 || WXS.wet > 0.05) && fadeIn > 0 && !off.has('no-speakeasy')) { const hs = speak.hush(); wetGround.glass(c, { wins: speak.windows(), rain: LK.rain || 0, drip: WXS.drip, wet: WXS.wet, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0) + 0.6 * (LK.w.dawn || 0)), t, dt, motion: S.motion, fade: fadeIn, hush: hs && hs.lit && hs.rect ? { rect: hs.rect, k: litK(DK, 'lamps') * 0.7 + 0.3 } : null }); }
    { const bd = speak.beds(); snd.speakeasy(RR && bd ? { ...bd, club: (bd.club || 0) * RR.club } : bd); }   // (7b: the club's murmur through the wall, the TV upstairs — sounds.js keeps them; 8b2: the raid hushes it, it creeps back — louder on a party night)
    // 8b2 — THE RAID on the facade: the wash up the side wall, the shades down, the officer's flashlight sweeping the windows
    raidFrame = { R: RR, spotAt: null };
    if (RR && fadeIn > 0 && !off.has('no-speakeasy')) {
      const side = speak.sidePoly(), ws = speak.windows();
      // (the add-on: the FRONT car's spotlight — where its circle lands on the facade this frame: the door, the windows, the blade)
      raidFrame.spotAt = RR.spot > 0.01 ? raidFx.spotPath(RR, L) : null;
      raidFx.facade(c, RR, { t: performance.now() / 1000, dark: litK(DK, 'lamps'), fade: fadeIn, tier }, { side, windows: ws, officer: people.officer(), spotAt: raidFrame.spotAt });
    }
    // PF — THE CENTREPIECE on the inlay + its rig's floor spots (nothing without one; &force=centrepiece-test: the test obelisk)
    mk9('the promenade');
    centre.test(off.has('centrepiece-test'));
    // FP3b — THE DANCE CIRCLE lights the inlay's floor spots (the rig without a piece), in the party palette's colour of the phrase
    { const dn = pplLive ? people.dance() : null; centre.dance(dn && dn.on ? { k: dn.k, col: PT.palette && PT.palette.length ? PT.palette[Math.floor((PT.beatsF || 0) / 8) % PT.palette.length] : null } : null); }
    const centreItem = fadeIn > 0 && bakeTones ? centre.draw(c, { T: bakeTones, lamps: litK(DK, 'lamps') * (lit > 0 ? 1 : 0.3) * (LB ? legendPow(W * 0.5, 'near', 207) : 1), fade: fadeIn, t, tier, defer: true }) : null;
    // NIGHT-B — THE PARTY DIM (with THE STAGE LIGHT on — core/harbor-light.js#STAGE.party): once the street party warms up the wash eases down
    // + the street a step darker again (the neon, the beat, the wands + the street's dancers pop), back up as it thins — the party's curve.
    // A cheap gradient over the ground, the people + the pieces drawn after it (never a re-bake); cached by its level in 32 steps
    if (stageMode() && fadeIn > 0 && bakeTones) { const sp = pplLive ? people.party() : null, pk = Math.round((sp ? Math.max(0, Math.min(1, sp.crowd || 0)) : 0) * litK(DK, 'lamps') * 32) / 32;
      if (pk > 0) {
        if (!partyDim || partyDim.pk !== pk || partyDim.cam !== cam) { const yR = groundY(cam, 63), y1 = groundY(cam, 46), yC = groundY(cam, STAGE.curb[1]), yS = groundY(cam, STAGE.curb[0]), H0 = cam.H, f = y => Math.max(0, Math.min(1, (y - yR) / Math.max(1, H0 - yR)));
          const g = c.createLinearGradient(0, yR, 0, H0), aw = STAGE.party.wash * pk, as = (STAGE.party.wash + STAGE.party.street) * pk;
          g.addColorStop(0, 'rgba(4,5,14,0)'); g.addColorStop(f(y1), `rgba(4,5,14,${aw.toFixed(3)})`); g.addColorStop(f(yC), `rgba(4,5,14,${aw.toFixed(3)})`); g.addColorStop(f(yS), `rgba(4,5,14,${as.toFixed(3)})`); g.addColorStop(1, `rgba(4,5,14,${as.toFixed(3)})`);
          partyDim = { pk, cam, g, y: yR, h: H0 - yR }; }
        c.fillStyle = partyDim.g; c.fillRect(0, partyDim.y, cam.W, partyDim.h); } }
    hpropsDraw(c, 'ground', fadeIn, lit);         // (11a-1: the petal path, the marigolds, the back garlands, the jack-o'-lanterns)
    // 8P — THE PEOPLE on the promenade (after the stage + the speakeasy's live layer, before the front row: the corner globes, the framing
    // maple, the cab stand nearer than anyone on the floor) + the ROOF's guests (clipped to the sky over the parapet)
    // 8b1 — MONDAY's REPAINT over the baked blade (still the old week's name until the painters finish)
    if (wTr && wTr.blade && fadeIn > 0 && bakeTones) workBlade(c, wTr);
    { const hx = hpropsItems('near', fadeIn, lit);
      const wx9 = pplOn && (SN.stage !== 'none' || (SM && SM.standing) || ['shovel', 'snowball', 'slip'].some(id => clock.force.has(id))) && !clock.force.has('no-snow') ? winterFolk.items({ sm: SM, L, t: clock.now() / 1000, lc: LK.local, sn: SN.stage !== 'none' ? SN : { ...SN, stage: 'fresh', cover: 1, age: 0 }, falling: WXS ? WXS.snow : 0, force: clock.force, env: pplEnv, snowCol: bakeTones ? snowTones(bakeTones, SN.stage !== 'none' ? SN : null).snow : [240, 244, 252] }) : [];
      if (pplLive && L.cabStand) { const TH9 = trafficHoldNow(); cabStand.tick({ L, t: performance.now() / 1000, gone: !!S.dockGone, motion: S.motion, hold: !!(TH9 && TH9.on) || frontHoldNow() || !!(legends && legends.active()) || !!(raidFrame.R && raidFrame.R.front), busy: roadLight.busy(), waiters: people.waiters(), people }); }
      const sx = !off.has('no-promenade') && bakeTones ? still.items(L, bakeTones, { dpr: (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 2, fade: fadeIn, pw: PWQ }) : [];   // (PROM: the benches)
      // ATM-B — FREEZING RAIN: the ice on everything above (the speakeasy's ledges, the signs' frames, the railing, the benches) + the
      // promenade's sheen — before the near people (they walk in front of it)
      if (WXS && WXS.ice > 0.03 && fadeIn > 0 && !off.has('no-ice') && L.speakeasy) iceFx.draw(c, { ice: WXS.ice, edges: iceEdgesNow().main, panes: iceEdgesNow().panes, grade: { W, H }, keep: true, ground: { y0: groundY(cam, Z.prom[1]) - 4, y1: Math.min(H, cam.dock.y + 60), W }, night: litK(DK, 'lamps'), day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0)), t, motion: S.motion, max: tierVal('icicles', tier) });
      // ATM-B — HEAVY SNOW + THE BLIZZARD on the stage: the trees shaking snow off in the gusts, the ground snow blowing in streamers +
      // banked in drifts against the speakeasy's foot + the benches' legs (the promenade only — the street under the dock stays open)
      { const lieK = snowNow() ? topsOf(SN) : 0;
        if (fadeIn > 0 && !off.has('no-snowfall') && (lieK > 0.15 || (LK.snow || 0) > 0.5)) {
          const sp = L.speakeasy, dr = [];
          if (sp) for (const u of [0.6, 5.4, 8.6, 11.0]) { const [x, y] = project(cam, sp.x0 + u, 0, sp.z0 - 0.05); dr.push({ x, y, w: cam.F * 0.9 / sp.z0 }); }
          for (const b of [L.bench, L.cabStand].filter(Boolean)) for (const e of [-0.5, 0.5]) { const [x, y] = project(cam, b.x + e * b.w, 0, b.z + 0.2); dr.push({ x, y, w: cam.F * 0.55 / b.z }); }
          snowfall.ground(c, { lie: Math.max(lieK, (LK.snow || 0) > 0.5 ? 0.5 : 0), band: { y0: groundY(cam, Z.prom[1]), y1: Math.min(H, cam.dock.y - 2) }, W, at: WF.at, side: WF.side, level: WF.level, t, dt, motion: S.motion, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0)), drifts: dr, blizzard: WXS ? WXS.blizzard || 0 : 0, bld: sp ? (() => { const [fx, fy] = project(cam, sp.x1, 0, sp.z0), [sx, sy] = project(cam, sp.side.x, 0, sp.side.z); return { fx, fy, sx, sy }; })() : null });   // (ATM-D: the building clipped out of the streamers)
          snowfall.shake(c, { on: Math.max(lieK, (LK.snow || 0) > 0.6 ? 0.4 : 0), trees: (L.trees || []).map(tr => { const ch = (tr.h || (tr.w || 3)) * 0.6, [x, y] = project(cam, tr.x, (tr.trunk || 2) + ch * 0.7, tr.z); return { x, y, r: cam.F * (tr.w || 3) / 2 / tr.z }; }), at: WF.at, wind: WF.v(0.5) * 2, W, t, dt, motion: S.motion, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0)) });
        } }
      if (pplOn) { people.draw(c, 'near', { ...pplEnv, extra: [...(wlOn ? wild.items('near', wlEnv) : []), ...hx, ...wx9, ...sx, ...(centreItem ? [centreItem] : [])], dogLunge: vid => wild.dogLunge(vid) }); people.draw(c, 'roof', pplEnv); }
      else { for (const it of sx.sort((a, b) => b.z - a.z)) it.draw(c); if (centreItem) centreItem.draw(c); if (wlOn) wild.draw(c, 'near', wlEnv); for (const it of hx) { c.save(); it.draw(c); c.restore(); } } }
    // NIGHT-C — THE HELICOPTER UP FOR EVERY DANCE BREAK (core/harbor-heli.js#breakFlight → skyfx.heliBreak → air.js#breakDraw): over the
    // dancing crowd for the whole song, its beam on them (after the people: they stand in its light), the dock's top the light's end
    if (fadeIn > 0) sky.heliFront(c, fs);   // (SKY-B: the patrol's searchlight on the promenade — a stop that looks at it — after the people)
    if (fadeIn > 0 && off.has('break-heli') && !off.has('no-heli')) {
      const sp9 = pplLive ? people.party() : null, f9 = sp9 && sp9.brk && !(LK.storm) && (LK.wind || 0) < 14 ? breakFlight(sp9.brk) : null;
      if (f9 || sky.heliBreakOn()) sky.heliBreak(c, fs, f9, crowdSpan(sp9), f9 ? heliAvoid() : null);
    }
    // ATM-B — THE PROMENADE IN FOG: the near stage stays CLEAR — a faint muting wash + a thin bank drifting through (thicker at the far
    // side), the speakeasy's lit windows smeared warm, the implied lamps' light hanging in the murk
    if (fogOn) {
      const p0 = groundY(cam, Z.prom[1]) - 30, p1 = Math.min(H, cam.dock.y + 40);
      const pw = speak.power ? speak.power() : 1, wk = litK(DK, 'lamps') * (lit > 0 ? lit : 0) * pw;
      const wins = !off.has('no-speakeasy') && L.speakeasy ? speak.windows() : [];
      fogD.glass(off.has('fog-glass') ? null : wins.map(w => w.rect), wk);
      fogD.veil(c, 'stage', p0 - 40, p1);
      fogD.bank(c, 'prom', p0, groundY(cam, Z.prom[0]));
      fogD.lampGlow(c, p0, p1);
      if (wk > 0.02) fogD.halos(c, wins.filter(w => !w.edge).map(w => ({ ...w.rect, col: [255, 190, 120], k: 0.9 * wk })), Math.max(4, tierVal('fogHalos', tier) >> 1), 64, true);
      fogD.wisps(c, WF.v(0.2));
      fogD.glass(null, 0);
    }
    mk9('the front row + weather');
    if (wlOn) wild.draw(c, 'front', wlEnv);
    if (pplLive) people.tick(pplEnv);
    if (wlLive) wild.tick({ snd: S.motion ? snd : null });
    // PART 6b — THE UFO ABDUCTION over the compass (its pool, the beam, the walker + the figure lifted, the saucer) — in front of everyone
    // on the floor, behind the front row (the framing maple + the near lamps stand in front of the beam)
    if (legends && legends.active() && fadeIn > 0 && !off.has('no-legends')) legends.near(c, fs, { ...(pplEnv || peopleEnv(lit, fadeIn)), waterLight: (x, y, col, k, r) => water.light(x, y, col, k, r) });
    hpropsDraw(c, 'air', fadeIn, lit);            // (11a-1: the papel picado strung across the promenade, over the people)
    layer('front');
    swayTrees(c, 'front', t, xf, fadeIn);
    // (11a-1: the front garlands + marigolds, the monarchs, the pieces by the hydrant + the cab stand — C4c: BEFORE the blackout's veil
    // (they were drawn after it: the mum by the hydrant stayed bright yellow mid-drain); the car's headlights + the leaves pass over them)
    hpropsDraw(c, 'top', fadeIn, lit);
    if (LB && fadeIn > 0) { const pn = legendPow(W * 0.5, 'near', 210), rg = baker.group('road'); if (pn < 0.98 && rg && rg.ready) { const y0 = rg.show.y0, nk = clamp01(LK.w.night + LK.w.late);
      if (bakeTones) dimPools(c, L, null, bakeTones.lamps || 0, (1 - pn) * nk);
      c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = (1 - pn) * nk; c.fillStyle = 'rgb(118,116,150)'; c.fillRect(0, y0, W, H - y0);
      // (the trees' baked UPLIGHTS: their warm glow under each crown + up the trunk taken down a little more — the crown a dark mass)
      for (const tr of L.trees) { if (!tr.grate) continue; const ch = (tr.h || (tr.w || 3)) * 0.3, [tx, ty] = project(cam, tr.x, (tr.trunk || 2) + ch, tr.z), r = cam.F * (tr.w || 3) / 2 / tr.z, g = c.createRadialGradient(tx, ty, 0, tx, ty, r * 1.25);
        g.addColorStop(0, 'rgb(84,76,100)'); g.addColorStop(0.55, 'rgb(150,140,164)'); g.addColorStop(1, 'rgb(255,255,255)'); c.fillStyle = g; c.fillRect(tx - r * 1.25, ty - r * 1.25, r * 2.5, r * 2.9);
        const [bx, by] = project(cam, tr.x, 0, tr.z), [, topY] = project(cam, tr.x, (tr.trunk || 2) + ch * 0.5, tr.z), tw = cam.F * 0.85 / tr.z;
        const gt = c.createLinearGradient(bx - tw, 0, bx + tw, 0); gt.addColorStop(0, 'rgb(255,255,255)'); gt.addColorStop(0.3, 'rgb(104,94,118)'); gt.addColorStop(0.7, 'rgb(104,94,118)'); gt.addColorStop(1, 'rgb(255,255,255)');
        c.fillStyle = gt; c.fillRect(bx - tw, topY, tw * 2, by - topY + tw * 0.3); }
      c.restore();
      veilFront(c, (1 - pn) * nk); } }
    // THE IMPLIED ROAD (8a): a passing car's headlights sweeping the near cobbles at night, its soft shadow by day, its sound
    if (!off.has('no-road-light')) { const ms = clock.now(), h0 = LK.local ? LK.local.h + LK.local.mi / 60 : 12, THN = trafficHoldNow(); const rf = { ms, hourAt: t => h0 + (t - ms) / 3.6e6, night: litK(DK, 'lamps'), day: (TW.day || 0) + 0.6 * (TW.gold || 0), motion: S.motion, fade: fadeIn, on: L.impliedOn !== false, force: clock.force.has('road-pass'), play: S.motion ? snd.play : null,
      gone: !!S.dockGone, dt, T: bakeTones || T, dpr, t, wet: L.wet || 0, party: PT.on > 0.5 /* (POL4: a party night — a few cars glow) */,
      hold: !!(THN && THN.on) || frontHoldNow() || cabStand.busy() /* (PROM: no pass while the cab stand's taxi stands) */, power: LB ? legendPow(W * 0.5, 'near', 208) : 1 /* (Oct 25: no new pass under a legendary; its lamps die with the city — the lamps only, never its night look) */ }; roadLight.tick(rf); roadLight.draw(c, rf);
      if (cabStand.busy() && fadeIn > 0) { const st9 = L.impliedRoad && L.impliedRoad.street; cabStand.draw(c, { L, t: performance.now() / 1000, T: bakeTones || T, fade: fadeIn, night: litK(DK, 'lamps'), lampAt: x => roadLampAt(L.lamps, x), dpr, motion: S.motion, wet: L.wet || 0, rails: st9 ? st9.rails : null, power: LB ? legendPow(W * 0.5, 'near', 208) : 1, fare: (cc, vid, s, gy) => (pplOn && pplEnv ? people.drawFare(cc, vid, s, pplEnv, gy) : false) }); } }   // (ATM-C: the fare round the tail + in through the near door)
    // 8b2 add-on — THE RAID FROM THE FRONT: its patrol car on the street under the dock (seen whole while the dock rests; behind JOIN / HOST
    // otherwise — its beam + its circle on the brick read above them), its red + blue, the spotlight's beam
    if (raidFrame.R && raidFrame.R.front && fadeIn > 0) { const st = L.impliedRoad && L.impliedRoad.street; raidFx.front(c, raidFrame.R, { t: performance.now() / 1000, dark: litK(DK, 'lamps'), fade: fadeIn, T: bakeTones || T, night: litK(DK, 'lamps'), lampAt: x => roadLampAt(L.lamps, x), dpr, wet: L.wet || 0, rails: st ? st.rails : null, motion: S.motion }, { spotAt: raidFrame.spotAt }); }   // (FP2: the dock rests (title.js#tagState) → the motorcar is seen; FP3a: its sound in tick())
    // the trees' falling leaves (autumn) / the crabapple's petals (its blossom) in the real wind (8a: trees.js)
    if (fadeIn > 0 && !off.has('no-leaves')) { const wd = LK.windDir == null ? 250 : LK.windDir; leaves.draw(c, { t, dt, motion: S.motion, wind: WF.v(0.5), windAt: u => WF.v(u), gale: galeK(WF), wd, season: L.season, phase: L.seasonPhase, fade: fadeIn, night: litK(DK, 'lamps'), tier }); }
    // THE STRING LIGHTS on the speakeasy's roof (NEON PASS 4): warm from dusk; a party night's colours chasing on the beat.
    if (fadeIn > 0 && !off.has('no-strings')) {
      const fp = clock.force.has('strings-party') || clock.force.has('neon-party'), tb = t / 0.5;
      const sp = PT.on > 0 ? { on: PT.ramp, energy: PT.energy, beats: PT.beats, beatU: PT.beatU, punch: PT.punch } : fp ? { on: 1, energy: 1, beats: Math.floor(tb), beatU: tb % 1, punch: S.motion ? pulseOut(punchEnv(tb % 1, 0.5), PT.pulse) : 0 } : null;
      AUD.strings = fadeIn * litK(DK, 'strings') * (lit > 0 ? lit : 0) * legendPow(W * 0.16, 'near', 201);
      strings.draw(c, { k: AUD.strings, day: TW.day || 0, party: sp, t, motion: S.motion, tier });
    }
    // 8b1: the birds on the speakeasy (the blade's top, the parapet, the date stone, the café posts) in front of the canopy's wire; the
    // squirrel on the big maple's trunk (in front of it — it fades into the crown) + the fireflies on summer nights
    if (wlOn) { wild.draw(c, 'high', wlEnv); wild.draw(c, 'top', wlEnv); }
    { const k = 1 - smooth(0, 900, (performance.now() - knockAt)); if (k > 0) { const d = L.door; c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.7 * k; const r = d.h * 1.6; c.drawImage(glow, d.x - r, d.y - d.h * 0.7 - r, r * 2, r * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } }
    // before the power-on the city sits in near-darkness (only at night)
    if (lit < 1) { c.fillStyle = `rgba(2,2,9,${0.58 * (1 - lit) * night})`; c.fillRect(0, 0, W, H); }
    drawEvents(c, 'front');
    Object.assign(F, { pplLive });
  }
  /** draw() — THE WEATHER over everything (FR5 C1: draw() quartered — the locals it shares travel in F) */
  function drawWeather(F, t, dt, now) {
    const { c, crispOn, fadeIn, fs, night, off, pplLive } = F;
    // ---- the weather over everything, the frame
    if (!off.has('no-rain')) { rain.lights(rainLights, now, LB ? 100 : 300); rain.drops(c, rainEnv(fs, 'drops')); }
    // 9b — THE AWNING's SLAB sliding off now + then (while snow lies on it), then THE FALLING SNOW (the Harbor's own: City 1.0's flakes off)
    if (fadeIn > 0 && L.speakeasy && !off.has('no-snow')) {
      const sa = awningSnow(L.speakeasy), sx = L.speakeasy.x0, [ax0, ay] = project(cam, sx + sa.u0, sa.yF, sa.zF), [ax1] = project(cam, sx + sa.u1, sa.yF, sa.zF);
      snowfall.slab(c, { on: (topsOf(SN) > 0.25 || off.has('awning-slab')) && !!snowNow(), a: { x0: ax0, x1: ax1, y: ay }, foot: groundY(cam, L.speakeasy.z0 - 1.6), col: bakeTones ? snowTones(bakeTones, SN).snow : [240, 244, 252], t, motion: S.motion, force: off.has('awning-slab') });
    }
    if (!off.has('no-snowfall') && fadeIn > 0) snowfall.draw(c, { ...snowEnv(), layer: 'near' });   // (ATM-B: the big NEAR flakes over everything — this call moves them all)
    { const sn = LK.snow; LK.snow = 0; fx.front(c, fs); LK.snow = sn; }
    zap.city(c, { y0: 0, y1: H });
    // 9a — THE WEATHER ON THE SIGN + THE GLASS (only when real / forced): the beads on the NEON tubes, the freezing glaze + icicles,
    // the rain + the cold frost on the dock's + the corner buttons' glass (glasswx.js; its own small canvases over the title)
    if (WXS && fadeIn > 0 && !off.has('no-glasswx')) {
      if (S.logoRect) glassWx.setSign(S.logoRect);
      if (S.glass) glassWx.setGlass(S.glass, S.dockIdle);
      const tc = tempNow();
      const cold = clock.force.has('freeze') ? 1 : tc == null ? 0 : smooth(1, -6, tc);
      const sc = S.signCol ? (n => [n >> 16, (n >> 8) & 255, n & 255])(parseInt(S.signCol.slice(1), 16)) : [255, 95, 180];
      AUD.signWx = (LK.rain || 0) > 0.02 || WXS.ice > 0.01 ? signLive() : 0;   // (SP3: the beads' light on the NEON tubes — the blackout audit)
      glassWx.frame({ cut: sceneHoliday.hatCut, rain: LK.rain || 0, drip: WXS.drip, ice: WXS.ice, cold: Math.max(cold, WXS.ice * 0.7), out: signDim.now().logo < 0.05, glassWet: Math.max(clamp01((LK.rain || 0) * 2.2), 0.5 * WXS.drip), lit: signLive(), snow: { fast: clock.force.has('sign-melt') ? 20 : 1, joinLit: litK(DK, 'neon'), lie: snowNow() ? topsOf(SN) : 0, falling: LK.snow || 0, cold: tc != null ? tc <= -2 : SN.stage !== 'none' && SN.stage !== 'thaw' && SN.stage !== 'spring' }, signCol: sc, power: LB ? clamp01(1 - LB.k) : 1, letters: letterOn(), frostButtons: false, day: clamp01((LK.w.day || 0) + 0.7 * (LK.w.golden || 0) + 0.6 * (LK.w.dawn || 0)), t, dt, motion: S.motion, tier, dpr: window.devicePixelRatio || dpr, shown: shownAt >= 0 });
    }
    // 11a-1 — THE SIGN'S DRESSING (its own canvas in the logo's wrap: redrawn only when it changes; the spider + flames ≤ 30 fps)
    if (fadeIn > 0 || shownAt >= 0) dressTick(t);
    sun.dim(c, fs);
    mk9('the foreground + frost');
    const vigK = Math.min(1.22, night + (HR.shadow > 0.01 ? HR.shadow * 1.4 : 0)), tcV = tempNow();
    const vigOnCanvas = off.has('vig-canvas') || !vigLayer.show(canvas, vignette, 0.45 + 0.45 * vigK);
    if (vigOnCanvas) { vigLayer.hide(); drawForeground(c, W, H, vignette, vigK); }
    // 9c — THE FROZEN PANE (the owner prefers City 1.0's frost): harbor/frost.js#pane over the whole screen on a REAL deep freeze (−4 °C →
    // full by −12 °C, or FROST forced), forming slowly, kept clear of the NEON sign + SPEAKEASY, the dock's labels + the corner buttons
    // (soft-edged holes: only the lace's finest edge reaches them). 9d: the pane only — no frost on the buttons.
    if (!(fadeIn > 0 && !off.has('no-glasswx')) && frost.hideLayer) frost.hideLayer();
    if (fadeIn > 0 && !off.has('no-glasswx')) {
      const tc2 = tempNow();
      const fz = clock.force.has('freeze') ? 1 : tc2 == null ? 0 : smooth(-4, -12, tc2);
      if (fz <= 0.01 && frost.hideLayer) frost.hideLayer();
      if (fz > 0.01) {
        const cr = [];
        if (S.logoRect) { const r = S.logoRect; cr.push({ x: r.x - 14, y: r.y - 18, w: r.w + 28, h: r.h * 1.75 + 36, f: 34 }); }
        if (S.textRects && S.textRects.tag) { const r = S.textRects.tag; cr.push({ x: r.x - 8, y: r.y - 6, w: r.w + 16, h: r.h + 12, f: 22 }); }
        for (const g of S.glass || []) if (g.group !== 'corner') cr.push({ x: g.x + 2, y: g.y + 2, w: g.w - 4, h: g.h - 4, f: 10 });
        frost.setClear && frost.setClear(cr);
        frost.pane(c, { layer: vigOnCanvas ? null : { host: canvas.parentElement, after: vigLayer.el }, L: { freeze: fz, w: { night: LK.w.night || 0, late: LK.w.late || 0 } }, force: clock.force, dt, motion: S.motion, joined: shownAt < 0 || performance.now() - shownAt < 3000, bakeOk: shownAt >= 0 && performance.now() - shownAt > 800 });   // (PERF-B: the pane bakes in steps after the reveal)
      }
    }
    mk9('the crisp layer');
    crispTick(c, off, fadeIn, pplLive, crispOn, dt);
    mk9('the fireworks');
    try { fwTick(); } catch (e) { console.warn('[harbor] fireworks', e); }
    if (GRID) drawGrid(c, L, S, skyline, sun.debug());
    if (debugTool('readout', DEBUG)) { readout(now); loadStrip(now); pixWatch(now); if (!repBtn && reporter) repBtn = createDebugButton('SEND REPORT', () => reporter.send('tap')); } else { if (roStrip) { roStrip.remove(); roStrip = null; } if (llStrip) { llStrip.remove(); llStrip = null; } if (repBtn) { repBtn.remove(); repBtn = null; } }
  }
  // POLISH 5 — THE LOAD LOG's strip (&debug=1, foldable like the readout; remembered per device): the reveal's why + ms and every
  // change to the picture after it, ⚠ on the ones the eye sees. Twice a second while the log records, once more when it closes.
  let llStrip = null, llAt = 0, llDone = false;
  const roEvery = now => (shownAt < 0 || now - shownAt < 15000 ? 1000 : 500);
  function loadStrip(now) {
    if (now - llAt < roEvery(now) && llStrip) return;
    llAt = now;
    const open = LOADLOG.open();
    if (!open && llDone && llStrip) return;
    if (!open) llDone = true;
    if (!llStrip) llStrip = createDebugStrip('load');
    llStrip.set({ head: `${LOADLOG.head()} ▾`, line: `${LOADLOG.head()} ▸`, rows: LOADLOG.lines().map(t => [t.includes('⚠') ? 'dbg-bad' : 'dbg-ev', t]), ok: LOADLOG.visible().length === 0 });
  }
  // the PIXEL WATCH (&debug=1 only): from 1 s after the reveal (the fade) to the log's end, 4× a second the picture shrunk to 12×24 →
  // six bands' mean brightness; a band jumping > 9 levels between two looks is logged — anything the instruments above don't name
  let pxCv = null, pxPrev = null, pxAt = 0;
  function pixWatch(now) {
    if (shownAt < 0 || now - shownAt < 1000 || !LOADLOG.open() || now - pxAt < 250) return;
    if (baker.pending || litBaker.pending || neon.pending || fadeFrom >= 0 || litFadeFrom >= 0) { pxPrev = null; return; }
    pxAt = now;
    try {
      if (!pxCv) { pxCv = document.createElement('canvas'); pxCv.width = 12; pxCv.height = 24; }
      const x = safeCtx(pxCv, { willReadFrequently: true });
      x.drawImage(canvas, 0, 0, 12, 24);
      const d = x.getImageData(0, 0, 12, 24).data, band = [0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 12 * 24; i++) band[Math.floor(Math.floor(i / 12) / 4)] += (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 48;
      if (pxPrev) { const names = ['the high sky', 'the sky', 'the skyline', 'the harbor', 'the promenade', 'the dock']; const pw = (S.wave < 1 || S.lit < 1 || S.bill < 1 || neon.busy(nowT)) ? 'power' : 'pix'; band.forEach((v, i) => { const dv = v - pxPrev[i]; if (Math.abs(dv) > 9) LOADLOG.add(pw, `${names[i]} ${dv > 0 ? '+' : '−'}${Math.abs(dv).toFixed(0)} levels in 250 ms${pw === 'power' ? ' (the power-on: the neon / the windows lighting, by design)' : ''}`); }); }
      pxPrev = band;
    } catch { /* a tainted / lost canvas: no watch */ }
  }
  // (&debug=1 — THE FRAME-TIME READOUT's notes: moved verbatim to docs/harbor.md "THE BOOT TRIM" — THE BOOT HANG PASS)
  const safeLine = () => { const k = safety.k, m = safety.mode === 'punch' ? `PUNCH ${safety.full ? 'FULL' : `HALF ${Math.round((safety.amp || 0) * 100)} %`}` : 'BREATHE', tr = k > 0.03 && k < 0.97 ? ` (${safety.mode === 'punch' ? '→' : '←'} punch ${Math.round(k * 100)} %)` : '';
    const first = safety.punchAt != null ? ` · 1st punch bar ${safety.punchAt}${safety.fullAt != null ? `, full bar ${safety.fullAt}` : ''}` : '';
    return `lights ${m}${tr} · ${safety.why}${first}`; };
  const beatLine = () => `beat ${hbeat.src}${hbeat.src === 'calm' && S.beatWhy && S.beatWhy() ? ` — ${S.beatWhy()}` : ''}${hbeat.bpm ? ` ${hbeat.bpm.toFixed(1)}` : ''} · bar ${hbeat.songBar != null ? hbeat.songBar : hbeat.bar} · ${(hbeat.songIdx != null ? hbeat.songIdx : hbeat.idx) + 1}/4${hbeat.drift != null ? ` · drift ${hbeat.drift >= 0 ? '+' : '−'}${Math.abs(Math.round(hbeat.drift))} ms` : ''} · pulse ${roPulse.toFixed(2)}${PT.pulse && PT.pulse !== pulseGain(null) ? ` ×${PT.pulse.toFixed(2)}` : ''}${hbeat.live ? ` · level ${hbeat.level.toFixed(2)}` : hbeat.src === 'grid' ? ' · level steady' : ''}`;
  // (FP3a, FREV B4: a DOM strip at the TOP under the corner buttons — ui/debug-strip.js — never over the promenade or the dock: it
  // sat on the canvas over the promenade's middle (and ran measureText per line per frame inside the very `work` it reported). Its
  // text is still made HERE, in the frame — a stopped loop freezes it, as the AUDIO panel's `city` row expects — twice a second;
  // a tap on its title folds it to ONE line: `t2 · 60 fps · 1% slow · beat grid`, remembered on this device)
  let roAt = 0, roN = 0, roT0 = 0, roStrip = null;
  let roMem = null;
  // (HOTFIX Oct 29 — the owner's harvest model never showed on his iPhone: the readout's FIRST line names the DEPLOYED build (GET
  // /api/log → the commit; 'local' without /api) and a row says what the harvest display drew + why — read off the phone, no guessing)
  let buildId = '';
  function askBuild() { buildId = '…'; try { fetch('/api/log', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(j => { buildId = j && j.v ? String(j.v).slice(0, 7) : 'local'; }).catch(() => { buildId = 'local'; }); } catch { buildId = 'local'; } }
  /** `harvest: MODEL | drawn (why: not asked · loading · loaded … · failed: <error>)` — only while the display stands or the model is asked */
  function harvestLine() {
    const want = propModelNow();
    let hv = null; try { hv = hprops && hprops.debug ? hprops.debug().harvest : null; } catch { hv = null; }
    if (!want && !(hv && hv.drawn)) return [];
    if (!hv) return [`harvest: none yet (the holiday props not loaded)${want ? ' · model asked' : ''}`];
    const st = hv.modelState || {}, why = !want ? 'not asked' : st.state === 'in' ? `loaded ${st.why} in ${st.ms} ms` : st.state === 'failed' ? `failed: ${st.why}` : st.state === 'loading' ? `loading (${st.why})` : 'asked, not started';
    return [`harvest: ${hv.model ? 'MODEL' : 'drawn'} (${why})${hv.drawn ? '' : ' · not on screen'}`];
  }
  /** NIGHT-A — `panel: JUST ME (kept in this tab) · force harvest-model · when …` — what a panel state forces on this phone (the owner's
   *  stored 'harvest-model' row stayed on, unseen) — or `panel: none` */
  function panelLine() {
    if (!remoteWho) return `panel: none${[...clock.force].length ? ` · the link forces ${[...clock.force].join(',')}` : ''}`;
    const who = remoteWho.who === 'all' ? 'EVERYONE’s' : remoteWho.who === 'me-stored' ? 'JUST ME (kept in this tab)' : 'JUST ME';
    return `panel: ${who} · ${Object.entries(remoteWho.params).map(([k, v]) => `${k} ${v}`).join(' · ').slice(0, 160)}`;
  }
  function readout(now) {
    roN++;
    if (now - roAt <= roEvery(now)) return;
    if (!buildId) askBuild();
    const fps = roT0 ? Math.round(roN * 1000 / (now - roT0)) : 0; roN = 0; roT0 = now; roAt = now;
    const cs = [...costs].sort((a, b) => a - b), fr = [...frames].sort((a, b) => a - b);
    const mean = cs.length ? cs.reduce((a, b) => a + b, 0) / cs.length : 0, p95 = cs.length ? cs[Math.floor(cs.length * 0.95)] : 0;
    const p50f = fr.length ? fr[fr.length >> 1] : 0, slow = fr.length ? Math.round(100 * fr.filter(v => v > 20).length / fr.length) : 0;
    const head = `${buildId} · t${tier}${dprTier !== tier ? `/${dprTier}` : ''} · dpr ${dpr} · ${fps} fps${tierHist.length > 1 ? ` · ${tierHist.join('→')}` : ''}${capped ? ` · capped ${capped} Hz` : ''}`;
    const hv = heavyNow(now), sinceR = shownAt < 0 ? -1 : (now - shownAt) / 1000;
    const tierLine = lastJudge ? `tier ${lastJudge.text}` : `tier: no step${sinceR >= 0 && sinceR < TIER_GRACE / 1000 ? ` · not judged until ${TIER_GRACE / 1000} s (${sinceR.toFixed(0)} s)` : hv ? ` · not judged now (${hv})` : slowN ? ` · slow ${slowN}/4 looks` : ''} · effects first, resolution last`;
    if (!roMem || now - roMem.at > 2000) { const m = memAll(), g = m.guard; roMem = { at: now, text: `canvases ${m.tracked} MB live (${m.canvases}) · bakes ${m.mb} · guard ${g && g.stepped.length ? `STEPPED ${g.stepped.map(x => x.name).join(',')}` : 'ok'} of ${m.budget} MB${BAKE_CAP > 2 ? ' · &dpr=3' : ''}` }; }
    const rows = [...harvestLine(), panelLine(), `work ${mean.toFixed(1)} / ${p95.toFixed(1)} ms (mean / p95)`, `frame ${p50f.toFixed(1)} ms · ${slow}% slow`, tierLine, roMem.text, sessLine('session', sess, now), sessLine(`after ${LOAD_SKIP / 1000} s`, sess.after, now), `last 10 min ${tenMinSlow().toFixed(1)}% slow · heavy ${director.state().running.length}/${director.budget(tier)}`, `${fastWhy || 'calm'}${waterQuiet ? ' · water quiet' : ''}`, ...wxLines(), ...thunderLines(), ...(S.musicLine ? [].concat(S.musicLine()) : []), ...(PT.on > 0 ? [beatLine(), safeLine()] : [])];
    if (!roStrip) roStrip = createDebugStrip('readout');
    roStrip.set({ head: `${head} ▾`, line: `${buildId} · t${tier} · ${fps} fps · ${slow}% slow${PT.on > 0 ? ` · beat ${hbeat.src}` : ''} ▸`, rows });
  }
  /** the readout's weather lines (FP3a, FREV B2): where the weather came from, how old, the raw answer, and what the city made of it */
  //   `wx open-meteo/best_match · 43,-85.5 · slot 11:15 · 9 min old · WMO 3 · cc 100 (lo 100 mid 0 hi 4) · vis 12.2 km`
  //   `→ overcast · opaque 1.00 veil 0.04 fog 0.00 · live`  (or `wx FORCED fog (the panel)` / `wx seeded (no live answer)`)
  /** PART 10 G0 — THE FLASH LOG on the readout (the owner: bright flashes with no thunder): every flash + its thunder — kind, brightness,
   *  the take, the gap from the flash to the crack / the roll as it PLAYED (or why not: locked / muted / failed) + a verdict */
  //   `thunder 6 flashes · 5 ok · 1 waiting · 0 SILENT · 0 LATE`  +  `· 41.2 s close b0.96 0.6 km → thunder-close-3 · heard 0.31 s ok`
  function thunderLines() {
    const fl = snd.flashLog ? snd.flashLog() : [];
    if (!fl.length) return [];
    const n = v => fl.filter(e => e.verdict === v).length;
    const head = `thunder ${fl.length} flashes · ${n('ok')} ok · ${n('waiting')} waiting${n('muted') ? ` · ${n('muted')} muted/locked` : ''} · ${n('SILENT')} SILENT · ${n('LATE')} LATE`;
    return [head, ...fl.slice(-3).reverse().map(e => `· ${e.t} s ${e.kind} b${e.bright ?? '?'} ${e.km ?? '?'} km → ${e.take || '—'} · ${e.heard != null ? `heard ${e.heard} s` : e.why} ${e.verdict}`)];
  }
  function wxLines() {
    const f2 = v => (+v || 0).toFixed(2), pct = v => Math.round((+v || 0) * 100);
    const out = `→ ${LK.wxKind || 'seeded'} · opaque ${f2(LK.cloud)} veil ${f2(LK.veil)} fog ${f2(LK.fog)}`;
    const wl = weatherLine(WXS) + (SN.stage !== 'none' ? ` · ground ${SN.stage} ${SN.depth} cm (${snowSrc})` : '') + ` · WIND ${WF.look} ${WF.speed.toFixed(1)} m/s g ${WF.gust.toFixed(1)} ${WF.side > 0 ? '→' : '←'} (${WF.src})`;   // (ATM-A: the shared wind)
    if (clock.force.has('climate')) { const cw = climateNow(); return [`weather: climate fallback — forced (&force=climate)`, `wx ${cw.climate.why} · from ${cw.climate.how} · ${cw.temp} °C · WMO ${cw.code}`, `${out} · climate`, wl]; }
    if (clock.wx) return [`wx FORCED ${clock.wx.kind} (${remoteKey ? 'the panel' : 'the link'})`, `${out} · forced`, wl];
    if (clock.force.has('climate')) { const cw = climateNow(); return [`weather: climate fallback — forced (&force=climate)`, `wx ${cw.climate.why} · from ${cw.climate.how} · ${cw.temp} °C · WMO ${cw.code}`, `${out} · climate`, wl]; }
    if (clock.preview && !clock.keepLive) return [`wx a preview clock — no live weather (${remoteKey ? 'the panel: JUST ME / EVERYONE' : 'the link'})`, `${out} · seeded`, wl];
    const lw = wxNow();
    if (!lw) return [`wx ${wxSourceNow()}`, `${out} · seeded`, wl];
    if (lw.src === 'climate') return [`weather: climate fallback — live failed: ${liveWhy()}`, `wx ${lw.climate.why} · from ${lw.climate.how} · ${lw.temp} °C · WMO ${lw.code}`, `${out} · climate`, wl];
    const hm = ms => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
    const L = lw.layers, vis = lw.vis != null ? (lw.vis >= 1000 ? `${(lw.vis / 1000).toFixed(1)} km` : `${lw.vis} m`) : '?';
    return [`wx ${lw.src || 'open-meteo'} · ${lw.lat},${lw.lon} · slot ${lw.t ? hm(lw.t) : '?'} · ${Math.round((Date.now() - (lw.t || lw.at)) / 60000)} min old · WMO ${lw.code != null ? lw.code : '?'} · cc ${pct(lw.cloud)}${L ? ` (lo ${pct(L.lo)} mid ${pct(L.mid)} hi ${pct(L.hi)})` : ''} · vis ${vis}`, `${out} · ${wxSourceNow()}`, wl];
  }
  const sessLine = (name, o, now) => `${name} ${o.n ? (100 * o.slow / o.n).toFixed(1) : '0.0'}% slow · ${o.slow} of ${o.n} in ${Math.round((now - (o.t0 || now)) / 1000)} s · run ${o.maxRun} · max ${Math.round(o.max)} ms`;

  // THE HARBOR'S HERO PIECES (Part 5): this frame's look for the wheel, the beam, the boats; their reflections queued for the
  // water's mirror (read when it is built: 10 times a second — the wheel, Rosie, the tug and the sailboats are slow)
  let nightCache = new Map();
  const nightAt = ms => {
    if (settings.alwaysNight) return true;
    const k = Math.round(ms / 60000);
    let v = nightCache.get(k);
    if (v == null) { if (nightCache.size > 64) nightCache = new Map(); v = sunPosition(k * 60000, LK.lat, LK.lon).el < -6; nightCache.set(k, v); }
    return v;
  };
  let waterQuiet = false, lastNf = null, wheelParty = false, lampsForced = null;
  const sch = (name, fb) => (clock.force.has(name) ? qp.get('scheme') || fb : null);
  function harborFrame(t, fadeIn, T) {
    const ms = clock.now(), glowK = fadeIn * litK(DK, 'lamps') * (S.lit > 0 ? S.lit : 0);
    const sunDir = (bakeTones || lookTones()).sunDir || 0, motion = S.motion;
    // the previews of the colour hooks (Parts 10, 11a-c call wheel.scheme / beam.set / boats.set): &force=wheel-scheme&scheme=...,
    // &force=beam-green, &force=rosie-lights&scheme=valentine|parade
    { if (clock.force.has('rosie-turn')) boats.set({ turnAt: forceAtOf('rosie-turn') - 1 }); const ws = sch('wheel-scheme', 'halloween'); if (ws) wheel.scheme(ws); if (clock.force.has('beam-green')) beam.set({ colour: [90, 255, 140] }); const rs = sch('rosie-lights', 'parade'); if (rs) boats.set({ rosie: rs }); }
    // THE WATER LANE'S QUIET (the owner's call): while a BIG SHOW runs — two of the party peak, the searchlights, a word in the
    // windows — or a heavy event quiets the water (the scheduler's density), or on tier 1 a party night, the extra boats wait
    // (boats.js: the taxi skips a crossing, the tug a visit; nobody's look is lowered)
    const party = PT.on > 0.5 || clock.force.has('neon-party');
    const show = (party ? 1 : 0) + (beamK > 0.3 ? 1 : 0) + (lights.spelling ? 1 : 0);
    waterQuiet = show >= 2 || (tier === 1 && party) || density.water < 1;
    // (reduced motion: the boats hold still where the hour began — no zipping taxi, no wakes)
    boats.tick(motion ? ms : Math.floor(ms / 3600000) * 3600000, nightAt, { quiet: waterQuiet, off: LK.local ? LK.local.off : null });
    harborClock(ms);
    const heel = clamp01((LK.wind || 0) / 10) * 0.16;
    const lgW = legendPow(cam.wheelQuiet ? cam.wheelQuiet.x : W * 0.45, 'harbor', 301);   // (6b: the legendary's pull on the wheel + the pier's lamps)
    const sh0 = neon.show(), hw = { t, ms, T, sunDir, lights: glowK * lgW, fade: fadeIn, motion, party: PT.on > 0 ? PT : null, sparkle: PT.on > 0 ? sh0.sparkle : 0, cn: sh0.cn || 0, drop: sh0.drop || 0 };
    const hb = { t, T, lights: glowK * legendPow(W * 0.55, 'harbor', 302), power: LB ? legendPow(W * 0.55, 'harbor', 302) : 1, motion, heel, nightAt, fade: fadeIn, noWake: clock.force.has('no-wakes'), steam: harborSteam(), wind: (LK.wind == null ? 3 : LK.wind) * (Math.sin((LK.windDir == null ? 250 : LK.windDir) * Math.PI / 180) >= 0 ? 1 : -1) };
    const hl = { ms, now: performance.now(), k: legendPow(cam.lhWall ? cam.lhWall.x : W * 0.8, 'harbor', 303) * fadeIn * Math.max(litK(DK, 'beams') * (S.lit > 0 ? S.lit : 0), clamp01(((LK.fog || 0) - 0.5) * 2) * 0.6), fog: LK.fog || 0, night: litK(DK, 'beams') * (S.lit > 0 ? S.lit : 0), motion, tier, dim: !!lights.spelling, water };   // (ATM-C: night — by day in fog the shaft barely shows)
    // (NEON PASS 6, the owner: on a party night the lighthouse holds its own — a stronger, wider beam; now and then (4 bars in 16) it
    // picks up the party's colour — the right word tower's palette colour, eased in + out)
    if (PT.on > 0) { const u = (PT.bar % 16) + (PT.phase || 0); hl.party = PT.ramp * Math.max(0.6, PT.energy || 0); hl.pm = S.motion ? smooth(8, 9, u) * (1 - smooth(12, 13, u)) : 0; hl.pcol = hl.pm > 0 ? (neon.beamCols(['wordB'])[0] || null) : null; }
    if (fadeIn > 0 && !clock.force.has('no-water')) {
      if (!clock.force.has('no-wheel')) { wheel.prep(hw); water.live(wheel.mirror(), axisAt(L, L.wheel.z)); }
      if (!clock.force.has('no-boats')) boats.mirrors(water, hb);
      if (hl.k > 0.01) water.reflect(cx => beam.reflect(cx, hl), axisAt(L, L.lighthouse.z));
      if (lastNf && lastNf.night > 0.02) water.reflect(cx => neon.draw(cx, 'harbor', lastNf), axisAt(L, L.lighthouse.z));
      if (LB) { const kb = 1 - legendPow(cam.lhWall ? cam.lhWall.x : W * 0.8, 'harbor', 303);
        if (kb > 0.01) for (const m of waterMirrors) water.reflect(cx => { cx.save(); cx.beginPath(); cx.rect(m.x, m.y, m.w, m.h); cx.clip(); harborBlackout(cx, L, kb); cx.restore(); }, m.axis); }
    }
    return { wheel: hw, boat: hb, beam: hl, lamps: glowK * lgW };
  }
  // the pier's lamps (night, with the city's power-on): a warm globe + its halo, a column in the water under each
  // (all of them in ONE sprite per layout — like the quay lamps — drawn in one call)
  let pierLampCv = null;
  function pierLampSprite() {
    if (!pierLampsAt.length || !glow) return null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const lp of pierLampsAt) { const r = lp.s * 1.5; x0 = Math.min(x0, lp.x - r); x1 = Math.max(x1, lp.x + r); y0 = Math.min(y0, lp.y - r); y1 = Math.max(y1, lp.y + r + 8); }
    const d = Math.min(BAKE_CAP, dpr), cv = (pierLampCv && pierLampCv.cv) || document.createElement('canvas');
    cv.width = Math.ceil((x1 - x0) * d); cv.height = Math.ceil((y1 - y0) * d);
    const x = safeCtx(cv);
    x.setTransform(d, 0, 0, d, -x0 * d, -y0 * d); x.globalCompositeOperation = 'lighter';
    for (const lp of pierLampsAt) {
      const r = lp.s * 1.5;
      x.globalAlpha = 0.85; x.drawImage(glow, lp.x - r, lp.y - r, r * 2, r * 2);
      x.globalAlpha = 1; x.fillStyle = 'rgb(255,236,200)'; x.beginPath(); x.arc(lp.x, lp.y, Math.max(0.6, lp.s * 0.22), 0, Math.PI * 2); x.fill();
    }
    // NEON PASS 3 — THE PIER'S BULB STRINGS: festoons sagging lamp to lamp round the platform and down the pier (warm white, every
    // fourth bulb a colour), so the pier reads at night as a string of light on the water
    const COLS = ['255,238,206', '255,238,206', '255,214,150', '255,120,190', '255,238,206', '255,214,150', '120,220,255', '255,238,206'];
    const pairs = [[0, 1], [2, 3], [0, 2], [1, 3]];
    for (let i = 3; i < pierLampsAt.length - 1; i++) pairs.push([i, i + 1]);
    let bi = 0;
    for (const [a, b] of pairs) {
      const A = pierLampsAt[a], B = pierLampsAt[b];
      if (!A || !B) continue;
      const d = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(3, Math.round(d / Math.max(1.6, (A.s + B.s) * 0.55))), sag = Math.min(6, d * 0.08 + 1);
      x.strokeStyle = 'rgba(40,30,40,0.5)'; x.lineWidth = 0.3; x.beginPath();
      for (let j = 0; j <= n; j++) { const u = j / n, px = A.x + (B.x - A.x) * u, py = A.y + 0.6 + (B.y - A.y) * u + Math.sin(Math.PI * u) * sag; if (j) x.lineTo(px, py); else x.moveTo(px, py); }
      x.stroke();
      for (let j = 1; j < n; j++) {
        const u = j / n, px = A.x + (B.x - A.x) * u, py = A.y + 0.6 + (B.y - A.y) * u + Math.sin(Math.PI * u) * sag, s = (A.s + (B.s - A.s) * u), col = COLS[bi++ % COLS.length];
        const g = Math.max(1.1, s * 0.42);
        if (!bulbGlow[col]) bulbGlow[col] = radial(col);
        x.globalAlpha = 0.55; x.drawImage(bulbGlow[col], px - g, py - g, g * 2, g * 2);
        x.globalAlpha = 1; x.fillStyle = `rgb(${col})`; x.beginPath(); x.arc(px, py, Math.max(0.35, s * 0.08), 0, Math.PI * 2); x.fill();
      }
    }
    x.globalAlpha = 1;
    return { cv, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function drawPierLamps(c, k) {
    if (k <= 0.01) return;
    if (!pierLampCv) pierLampCv = pierLampSprite();
    if (!pierLampCv) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k);
    c.drawImage(pierLampCv.cv, pierLampCv.x, pierLampCv.y, pierLampCv.w, pierLampCv.h);
    if (k > 1.01) { c.globalAlpha = Math.min(1, k - 1); c.drawImage(pierLampCv.cv, pierLampCv.x, pierLampCv.y, pierLampCv.w, pierLampCv.h); }   // (the party's punch)
    c.restore();
    for (const lp of pierLampsAt) water.light(lp.x, lp.y, [255, 206, 140], k * 0.7, lp.s * 0.6);
  }
  // THE WHEEL'S QUIET ZONE: no tube behind its disc (neon.js); NEON PASS 3 (the owner): no veil either — the wheel is SEE-THROUGH,
  // the city's windows show between its spokes and it reads by its own light (wheel.js: the rim, the lit struts, the hub, the cars)
  // THE WATER (Part 4): everything above the waterline is drawn — the water mirrors it (water.js)
  function drawWater(c, t, fs, T, fadeIn, sunNow) {
    if (clock.force.has('no-water')) return;
    const hg = baker.group('harbor');
    const mirrors = [];
    if (hg && hg.ready) for (const m of waterMirrors) {
      // (the piece's rect inside the harbor layer's band, in the layer's own pixels)
      const x0 = Math.max(0, m.x), x1 = Math.min(W, m.x + m.w), ya = Math.max(m.y, hg.show.y0), yb = Math.min(m.y + m.h, hg.show.y0 + hg.show.h), k = hg.cur.width / W;
      if (x1 - x0 > 1 && yb - ya > 1) mirrors.push({ cv: hg.cur, sx: x0 * k, sy: (ya - hg.show.y0) * k, sw: (x1 - x0) * k, sh: (yb - ya) * k, x: x0, y: ya, w: x1 - x0, h: yb - ya, axis: m.axis });
    }
    const mo = fs.moonAt, moonK = mo && LK.moon.el > -1 ? (P.moonA || 0) * clamp01((LK.moon.el + 1) / 4) * (0.3 + 0.7 * clamp01(LK.moon.illum * 3)) * (fs.moonVeil == null ? 1 : fs.moonVeil) : 0;
    water.draw(c, canvas, { t, T, night: litK(DK, 'water'), fade: fadeIn, motion: S.motion, wind: LK.wind, windF: WF, gale: clock.force.has('no-gale-sea') ? 0 : galeK(WF), cloud: LK.cloud, rain: clamp01(+LK.rain || 0), sun: sunNow && LK.sun.el > -3 ? { ...sunNow, el: LK.sun.el } : null, moon: moonK > 0.02 ? { x: mo.x, y: mo.y, k: moonK } : null, mirrors, punch: clock.force.has('no-punch') ? 0 : neon.show().punch || 0 });
  }
  // DT1 — THE SIGN'S DARK HALO (the owner: the pink letters hard to read with the moon behind): a soft dark shadow hugging the NEON
  // word's tubes and SPEAKEASY's letters, painted on the sky BEHIND the sign (the page draws over the canvas) — dark on the dark night
  // sky (invisible), it only shows where something bright sits behind: the moon, the day sky, the sun, a beam. Never a box. One
  // cached sprite per sign rect (the LIVE rects the title reports: 6b moves the sign); the tagline's own halo is CSS (title.css).
  // &force=no-halo: off (the comparison)
  let haloSp = null, haloKey = '';
  function signHalo(c) {
    const un = r => (r && pinT ? { x: (r.x - pinT.x) / pinT.s, y: (r.y - pinT.y) / pinT.s, w: r.w / pinT.s, h: r.h / pinT.s } : r);
    const tr = S.textRects, nr = un(tr && tr.neon), wr = un(tr && (tr.glyphs || tr.word));
    if (typeof document !== 'undefined') document.documentElement.classList.toggle('nd-nohalo', clock.force.has('no-halo'));
    if (!nr || !wr || clock.force.has('no-halo')) return;
    // (THE CLOUD'S REDS, Dec 17 — harbor street › freeze's "Navigation timeout" (Dec 14 + Dec 17): a city whose first frames ran before the
    //  page's layout settled (W × H still 640 × 640) read the sign's word box as 0,1863 402×10055 → a halo sprite 892 × 22,600 px with a blur,
    //  rasterized in ONE frame: 8.6 s with the page's thread held. A box that can't be the sign on THIS canvas is a measurement from before the
    //  layout — no halo until the next one: haloFits)
    if (!haloFits(nr, W, H) || !haloFits(wr, W, H)) return;
    const key = [nr.x, nr.y, nr.w, nr.h, wr.x, wr.y, wr.w, wr.h].map(v => Math.round(v)).join(',');
    if (key !== haloKey || !haloSp) { haloKey = key; if (haloSp) haloSp.cv.width = 0; haloSp = haloSprite(nr, wr); }
    if (!haloSp) return;
    // (by night a firm shadow — it only shows on something bright; by day softer: a quiet shade on the blue)
    const sd = signDim.now(), want = sd.logo < 0.9 ? Math.max(0, (sd.logo - 0.15) / 0.75) : 1;
    haloK += (want - haloK) * 0.06; if (Math.abs(want - haloK) < 0.004) haloK = want;
    if (haloK < 0.01) return;
    c.save(); c.globalAlpha = (0.3 + 0.25 * litK(DK, 'logo')) * haloK; c.drawImage(haloSp.cv, haloSp.x, haloSp.y, haloSp.w, haloSp.h); c.restore();
  }
  let haloK = 1, fogSignK = -1;
  const signLive = () => litK(DK, 'logo') * (S.logo || 0) * signDim.now().logo;
  function haloSprite(nr, wr) {
    // the logo's own box from its inset rect (title.js#logoRect: 7 % / 18 % in) → the SVG viewBox (logo.js: pad 26, +4 / +8)
    const w0 = nr.w / 0.86, h0 = nr.h / 0.64, x0 = nr.x - w0 * 0.07, y0 = nr.y - h0 * 0.18, k = w0 / (LOGO_W + 52);
    const pad = 22, bx = Math.min(x0, wr.x) - pad, by = y0 - pad, bw = Math.max(x0 + w0, wr.x + wr.w) - bx + pad, bh = wr.y + wr.h - by + pad;
    const d = Math.min(BAKE_CAP, dpr), cv = document.createElement('canvas'); cv.width = Math.ceil(bw * d); cv.height = Math.ceil(bh * d);
    const x = safeCtx(cv), FAR = 4000;
    const logo = () => {
      x.save(); x.translate(x0 + 26 * k, y0 + 30 * k); x.scale(k, k);
      x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(5,4,16,1)'; x.lineWidth = LOGO_TUBE * 2.2;
      for (const L of LOGO_LETTERS) { x.save(); x.translate(L.x, 0); x.stroke(new Path2D(L.d)); x.restore(); }
      x.restore();
    };
    const word = () => {
      // SPEAKEASY: its nine letters in their cells (each cell a glyph + the 0.66 em letter-spacing trailing it: css/title.css)
      x.font = `700 ${Math.round(wr.h * 0.78)}px Orbitron, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(5,4,16,1)';
      x.lineWidth = wr.h * 0.12; x.strokeStyle = 'rgba(5,4,16,1)';
      const t = 'SPEAKEASY', sp = wr.w / t.length, em = wr.h / 1.25;
      for (let i = 0; i < t.length; i++) { const cx = wr.x + sp * i + (sp - 0.66 * em) / 2; x.strokeText(t[i], cx, wr.y + wr.h * 0.55); x.fillText(t[i], cx, wr.y + wr.h * 0.55); }
    };
    x.setTransform(d, 0, 0, d, -bx * d, -by * d);
    // (the logo's halo a little wider than the word's: each hugs its own letters)
    for (const [fn, blur] of [[logo, 9 * k], [word, Math.max(2, wr.h * 0.16)]]) {
      x.save();
      if (blurWorks()) { x.filter = `blur(${blur.toFixed(1)}px)`; fn(); }
      else { x.shadowColor = 'rgba(5,4,16,1)'; x.shadowBlur = blur * d * 1.6; x.shadowOffsetX = FAR * d; x.translate(-FAR, 0); fn(); }
      x.restore();
    }
    return { cv, x: bx, y: by, w: bw, h: bh };
  }
  // DT1: THE MOON BEHIND THE TAGLINE dims ~25 % (softly, over ~1 s) while its disc sits in the tagline's band — the band's LIVE rect
  let tagDim = 1;
  function tagMoonDim(dt) {
    const tg = S.textRects && S.textRects.tag, m = moonNow;
    let want = 1;
    if (tg && m && !S.tagGone) {
      const cy = tg.y + tg.h / 2, hb = tg.h / 2 + m.r, dy = Math.abs(m.y - cy), inX = m.x + m.r > tg.x && m.x - m.r < tg.x + tg.w;
      if (inX && dy < hb) want = 1 - 0.27 * (1 - smooth(hb * 0.55, hb, dy));
    }
    tagDim += (want - tagDim) * Math.min(1, (dt || 16.7) / 900);
    return tagDim;
  }
  // THE NEON logo's glow in the night air (Part 3): a soft haze of its colour around the sign, as strong as the sign is lit
  let hazeCv = null, hazeCol = '';
  function logoHaze(c) {
    const r = S.logoRect, k = litK(DK, 'logo') * (S.logo || 0) * (S.caught === false ? 0.6 : 1) * signDim.now().logo;   // (PART 10: a dim takes its glow too)
    if (!r || k <= 0.01) return;
    const col = S.signCol || '#ff4fb4';
    if (col !== hazeCol || !hazeCv) { hazeCol = col; if (hazeCv) hazeCv.width = 0; const n = parseInt(col.slice(1), 16); hazeCv = radial(`${n >> 16},${(n >> 8) & 255},${n & 255}`); }
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, rw = r.w * 0.95, rh = r.h * 1.7;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.16 * k;
    c.drawImage(hazeCv, cx - rw, cy - rh, rw * 2, rh * 2);
    c.restore();
  }
  // SCHED — FR5 C1's cut (scene-panel.js, a pure move): THE PREVIEW PANEL's state on this city (realCity, applyRemote, the neon moments) + the everyday events' tick + their drawing
  const scenePanel = createScenePanel({ get beam() { return beam; }, get beamK() { return beamK; }, set beamK(v) { beamK = v; }, get boats() { return boats; }, get bowForcedAt() { return bowForcedAt; }, set bowForcedAt(v) { bowForcedAt = v; }, get clock() { return clock; }, get DEBUG() { return DEBUG; }, set DEBUG(v) { DEBUG = v; }, get dpr() { return dpr; }, get events() { return events; }, set events(v) { events = v; }, get fastUntil() { return fastUntil; }, set fastUntil(v) { fastUntil = v; }, get GRID() { return GRID; }, set GRID(v) { GRID = v; }, get L() { return L; }, get lastDt() { return lastDt; }, get legends() { return legends; }, get legendWant() { return legendWant; }, set legendWant(v) { legendWant = v; }, get lights() { return lights; }, get linkHeld() { return linkHeld; }, get LOADLOG() { return LOADLOG; }, get lookAt() { return lookAt; }, set lookAt(v) { lookAt = v; }, get neon() { return neon; }, get pageClock() { return pageClock; }, set pageClock(v) { pageClock = v; }, get PT() { return PT; }, get q() { return q; }, get qp() { return qp; }, get realLive() { return realLive; }, set realLive(v) { realLive = v; }, get refreshLook() { return refreshLook; }, get remoteApplied() { return remoteApplied; }, set remoteApplied(v) { remoteApplied = v; }, get remoteKey() { return remoteKey; }, set remoteKey(v) { remoteKey = v; }, get remoteWho() { return remoteWho; }, set remoteWho(v) { remoteWho = v; }, get S() { return S; }, get sched() { return sched; }, set sched(v) { sched = v; }, get shownAt() { return shownAt; }, get sky() { return sky; }, get skyKey() { return skyKey; }, set skyKey(v) { skyKey = v; }, get spellBy() { return spellBy; }, set spellBy(v) { spellBy = v; }, get spellOpts() { return spellOpts; }, get tier() { return tier; }, get W() { return W; }, get wheel() { return wheel; }, get wheelParty() { return wheelParty; } });
  const { applyRemote, drawEvents, eventsTick, neonMoments, realCity, remoteStored } = scenePanel;
  let pageClock = { now: clock.now, wx: clock.wx, speed: clock.speed, tz: clock.tz, preview: clock.preview, force: new Set(clock.force) };

  let remoteWho = null;   // (NIGHT-A: what the panel forces here + whose — the readout's `panel:` row)
  let remoteKey = '', remoteApplied = false, realLive = false;   // (SP5: realLive — after CLEAR ALL a place-only link keeps the LIVE weather on its 'preview' clock)


  // NEON PASS 2 — FILL (the iPhone's slow frames: its GPU blends every pixel of every layer, ~6.4 screens a party-night frame at
  // DPR 2): while a band and its lit windows are both steady, they are drawn as ONE bitmap (the band, then its lights at their
  // level, merged once — rebuilt when either re-bakes or the level moves a 64th). The same picture ('over' is associative), half
  // the pixels to blend. Any fade, crossfade or the power-on wave draws them apart as before. (&force=no-merge: always apart)
  const merged = {};
  let drawLayer = () => {};
  function pair(name, litName, k, lx, xf, fadeIn) {
    const g = baker.group(name), gl = litBaker.group(litName), wave = S.wave == null ? 1 : S.wave;
    const steady = !clock.force.has('no-merge') && g && g.ready && gl && gl.ready && k > 0 && fadeIn >= 1 && xf >= 1 && lx >= 1 && wave >= 1 && !(g.prev && xf < 1)
      && g.show.y0 === gl.show.y0 && g.show.h === gl.show.h && g.cur.width === gl.cur.width && g.cur.height === gl.cur.height;
    if (!steady) { if (merged[name]) merged[name].ok = false; drawLayer(name); litLayer(litName, k, lx); return; }
    const kq = Math.round(Math.min(1, k) * 64) / 64;
    const m = merged[name] || (merged[name] = { cv: document.createElement('canvas'), a: -1, b: -1, k: -1, ok: false });
    if (!m.ok || m.a !== g.ver || m.b !== gl.ver || m.k !== kq) {
      if (m.cv.width !== g.cur.width || m.cv.height !== g.cur.height) { m.cv.width = g.cur.width; m.cv.height = g.cur.height; }
      const x = safeCtx(m.cv);
      x.globalCompositeOperation = 'copy'; x.globalAlpha = 1; x.drawImage(g.cur, 0, 0);
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = kq; x.drawImage(gl.cur, 0, 0); x.globalAlpha = 1;
      m.a = g.ver; m.b = gl.ver; m.k = kq; m.ok = true; fillStats.merges++;
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(m.cv, 0, g.show.y0, W, g.show.h);
  }
  const fillStats = { merges: 0 };
  const mergedMb = () => +(Object.values(merged).reduce((a, m) => a + m.cv.width * m.cv.height * 4 / 1e6, 0) + skyMix.cv.width * skyMix.cv.height * 4 / 1e6).toFixed(2);
  // a lit layer: its canvas (+ the previous one in its crossfade); while the city powers on, the bottom rows light first
  function litLayer(name, k, lx) {
    const g = litBaker.group(name);
    if (!g || !g.ready || k <= 0) return;
    // while the city powers on (the title's tap), City 1.0's window by window wave instead of the baked layer
    const wave = S.wave == null ? 1 : S.wave;
    if (wave < 1 && lights.drawWave(ctx, name === 'farLit' ? 'far' : 'near', wave, k)) return;
    c0save();
    if (lx < 1 && g.prev) { ctx.globalAlpha = k * (1 - lx); ctx.drawImage(g.next, 0, g.prev.y0, W, g.prev.h); }
    ctx.globalAlpha = k * (g.prev && lx < 1 ? lx : 1);
    ctx.drawImage(g.cur, 0, g.show.y0, W, g.show.h);
    ctx.restore();
  }
  const c0save = () => ctx.save();
  // THE EVENTS of Part 2: the searchlights (a rare grand-opening night, &force=searchlights) and a word in the windows (the
  // scheduler's random one, or &force=spell&text=HELLO&style=wipe|steady|twinkle&tower=wordA|wordB|wordV)
  let beamK = 0;

  // SCHED — FR5 C1's cut (scene-perf.js, a pure move): THE TIERING — the session's frame stats, perf(), judge(), the tier steps + their log; tier / dprTier stay here, set through the ctx
  const scenePerf = createScenePerf({ get baker() { return baker; }, get boats() { return boats; }, get bow() { return bow; }, get build() { return build; }, get capped() { return capped; }, set capped(v) { capped = v; }, get cool() { return cool; }, set cool(v) { cool = v; }, get costs() { return costs; }, get DEBUG() { return DEBUG; }, get dprTier() { return dprTier; }, set dprTier(v) { dprTier = v; }, get fadeFrom() { return fadeFrom; }, get fastUntil() { return fastUntil; }, set fastUntil(v) { fastUntil = v; }, get frames() { return frames; }, get fw() { return fw; }, get graceDone() { return graceDone; }, set graceDone(v) { graceDone = v; }, get heavyHeld() { return heavyHeld; }, set heavyHeld(v) { heavyHeld = v; }, get heavyUntil() { return heavyUntil; }, get heavyWhy() { return heavyWhy; }, get lastJudge() { return lastJudge; }, set lastJudge(v) { lastJudge = v; }, get legendHeld() { return legendHeld; }, set legendHeld(v) { legendHeld = v; }, get legends() { return legends; }, get litBaker() { return litBaker; }, get LOADLOG() { return LOADLOG; }, get lockAt() { return lockAt; }, set lockAt(v) { lockAt = v; }, get manualTier() { return manualTier; }, set manualTier(v) { manualTier = v; }, get perfN() { return perfN; }, set perfN(v) { perfN = v; }, get probe() { return probe; }, set probe(v) { probe = v; }, get PT() { return PT; }, get resizeT() { return resizeT; }, get shownAt() { return shownAt; }, get sky() { return sky; }, get slowN() { return slowN; }, set slowN(v) { slowN = v; }, get stepWhy() { return stepWhy; }, get tier() { return tier; }, set tier(v) { tier = v; }, get tierAt() { return tierAt; }, set tierAt(v) { tierAt = v; }, get tierHold() { return tierHold; }, set tierHold(v) { tierHold = v; }, get upAt() { return upAt; }, set upAt(v) { upAt = v; }, get upLock() { return upLock; }, set upLock(v) { upLock = v; }, get ups() { return ups; }, set ups(v) { ups = v; }, get wantBake() { return wantBake; }, get wantBuild() { return wantBuild; }, get wantStep() { return wantStep; }, set wantStep(v) { wantStep = v; }, get wasHeavy9() { return wasHeavy9; }, set wasHeavy9(v) { wasHeavy9 = v; }, get wheel() { return wheel; } });
  const { LOAD_SKIP, TIER_GRACE, UP_RETRY, heavyNow, perf, sess, setTier, stepTier, tenMinSlow, tierHist, tierLog } = scenePerf;



  let graceDone = false, legendHeld = false, heavyHeld = null, heavyUntil = 0, heavyWhy = '', slowN = 0, lastJudge = null;

  let tierHold = 0, perfN = 0, tierAt = performance.now(), ups = 0, upAt = 0, upLock = false, manualTier = false, probe = null, capped = 0;

  let lockAt = 0, wasHeavy9 = false;

                      // (the readout shows the steps: 2→1→2)


  // 8a — THE LOOP COMES BACK: a visible page whose loop stopped (or "running" with no frame for STALL_MS) is restarted — on visible, pageshow, focus, any tap + once a second (harbor().loop)
  const STALL_MS = 1500;
  let seenAt = 0, startAt = 0, failStop = false;
  // THE BOOT HANG PASS — THE TIMER FRAMES (the owner's /admin, Dec 12 10:35 pm: an iPhone page that loaded HIDDEN ~4 min, then 12.1 s ON SCREEN
  // with NOT ONE frame — every restart below asked for one, none came; Chromium's real hidden tab, 30 s – 240 s, revealed in ~2 s): on screen,
  // running, and no frame callback for TIMER_AFTER ms → the frames come from a timer (~30 fps) until a real one is back (it takes over at once).
  // Logged (the LOAD LOG) and named in THE BOOT HANG row's gates line
  const TIMER_AFTER = 2000, TIMER_MS = 33;
  let rafCbAt = 0, rafCbN = 0, runAt = 0, timerFrame = false, timerOn = 0, timerT = 0, timerN = 0, timerRuns = 0, visAt = document.visibilityState === 'visible' ? performance.now() : -1;
  function timerCheck() {
    if (timerOn || destroyed || !running || document.visibilityState !== 'visible' || visAt < 0) return;
    const now = performance.now(), since = Math.max(rafCbAt, visAt, runAt);   // (runAt: the last start that was NOT a stall restart — those come every second here)
    if (now - since < TIMER_AFTER) return;
    timerOn = now; timerRuns++;
    LOADLOG.add('note', `no frame for ${Math.round(now - since)} ms on screen (${rafCbN} callbacks so far) — the frames driven by a timer until one comes`);
    const tick = () => {
      timerT = 0;
      const back = rafCbAt > timerOn;
      if (back || destroyed || !running || document.visibilityState !== 'visible') { if (back) LOADLOG.add('note', `a frame callback came back after ${timerN} timer frames`); timerOn = 0; return; }
      cancelAnimationFrame(raf); timerFrame = true; timerN++;
      try { frame(performance.now()); } finally { timerFrame = false; }
      timerT = setTimeout(tick, TIMER_MS);
    };
    tick();
  }
  const loopLog = { restarts: 0, stalls: 0, why: '', at: 0 };
  function wakeLoop(why) {
    if (destroyed || document.visibilityState !== 'visible') return false;
    if (failStop) { if (why !== 'visible' && why !== 'pageshow') return false; failStop = false; fails = 0; }
    // (stalled: no frame for STALL_MS — counted from the last frame, not the last start, so a restart whose frame was dropped too is
    // seen at once — and not in the first ½ s after a start)
    const now = performance.now(), stalled = running && now - seenAt > STALL_MS && now - startAt > 500;
    if (running && !stalled) return false;
    if (stalled) { loopLog.stalls++; cancelAnimationFrame(raf); running = false; if (shownAt >= 0 && (why === 'watchdog' || why === 'tap') && now - hiddenAt > now - seenAt + 500) frameGap(now - seenAt, `the loop restarted (${why})`); }
    loopLog.restarts++; loopLog.why = why; loopLog.at = performance.now();
    returnGrace();                                    // (a restart is a return too: its first frames never cost a tier)
    if (!stalled) runAt = performance.now();
    start();
    return true;
  }
  // THE BEAT-SYNC PASS — A RETURN NEVER COSTS A TIER (the owner's readout: back from the home screen the tier went 2→1→2 with a run
  // of 38 slow frames): the first seconds back are iOS rebuilding the audio session, the song clock re-anchoring, a resize from the
  // toolbar, the bakes a step-down itself would start — not the city's steady cost. The frame window is emptied and nothing steps
  // for RETURN_GRACE ms after a return (the frames in it never count), the way the first seconds after the city shows don't.
  const RETURN_GRACE = 3000;
  function returnGrace() { tierHold = Math.max(tierHold, performance.now() + RETURN_GRACE); frames.length = 0; cool = Math.max(cool, 30); returns++; }
  let returns = 0;
  const onVis = () => { if (document.visibilityState === 'visible') { visAt = returnedAt = performance.now(); bigRelatch = true; smRelatch = true; returnGrace(); awayBack('visible'); wakeLoop('visible'); boxLook('back on screen'); lostLook('back on screen'); } else { hiddenAt = performance.now(); stop(); awayFree(); } };   // (11a-2: back from the background — the big holiday pieces may change now)
  const onShow = e => { if (e && e.persisted) returnedAt = performance.now();   /* (a load's own pageshow is no return) */ bigRelatch = true; smRelatch = true; returnGrace(); if (document.visibilityState === 'visible') awayBack('pageshow'); wakeLoop('pageshow'); if (document.visibilityState === 'visible') { boxLook('a pageshow'); lostLook('a pageshow'); } }, onFocus = () => { wakeLoop('focus'); lostLook('focus'); }, onBlur = () => { if (document.visibilityState === 'visible') pickSentinel(); }, onTapWake = () => wakeLoop('tap');
  const watchdog = setInterval(() => { wdPrev = wdAt; wdAt = performance.now(); wakeLoop('watchdog'); timerCheck(); const t0w = wdAt; if (document.visibilityState === 'visible') boxLook('the once-a-second look'); longTask('the once-a-second look', t0w, performance.now() - t0w); }, 1000);   // (LOAD FIX 5: + THE BOX GATE's look)
  let resizeT = 0, relayT = 0, relayTo = '', laneKey = '';
  const DOCK_SETTLE = 2500;   // (THE STALL FIX PASS: a weak device's post-reveal rect move waits this long, held still — maybeRelayout)
  // (a resize that changed nothing — iOS fires one on the way back from the home screen — never re-bakes the city)
  // DESKTOP Group 4 — THE RESIZE, SMOOTH (the owner: dragging the window bigger / smaller / to another monitor — no stretch, flash, reload or
  // freeze): while the size is unsettled the city's last frame is HELD at its built size + the whole layer (the canvas, the crisp lettering,
  // the panes) scaled uniformly to cover the new window, anchored at the bottom middle (the ground + the dock) — one transform, no
  // re-draw; the debounced re-fit below lays the city out again + clears it (build → unpinResize) in the frame it draws
  const pinResize = () => {
    const host = canvas.parentElement; if (!host || !W || shownAt < 0 || holdOn) return;   // (THE LOAD FIX: a held picture covers it — CSS's own cover-fit under it)
    const nw = host.clientWidth, nh = host.clientHeight;   // (the layout size — untransformed, unlike a bounding rect)
    if (Math.abs(nw - W) < 0.5 && Math.abs(nh - H) < 0.5) { unpinResize(); return; }
    const s = Math.max(nw / W, nh / H);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    host.style.transformOrigin = '0 0'; host.style.transform = `translate(${((nw - s * W) / 2).toFixed(1)}px, ${(nh - s * H).toFixed(1)}px) scale(${s.toFixed(4)})`;
    pinT = { x: (nw - s * W) / 2, y: nh - s * H, s }; measure();   // (THE LOAD FIX: the sign's halo is drawn through its inverse at the sign's rects NOW — it stays under the real sign)
  };
  function unpinResize() { pinT = null; if (canvas.style.width) { canvas.style.width = ''; canvas.style.height = ''; } const host = canvas.parentElement; if (host && host.style.transform) host.style.transform = ''; }
  const onResize = () => {
    pinResize();
    const now = performance.now(), hostR = canvas.parentElement, r0 = hostR && canvas.style.width ? { width: hostR.clientWidth, height: hostR.clientHeight } : canvas.getBoundingClientRect();
    lastResizeAt = now;
    { const vp = vpSize(); LOADLOG.add('resize', `${vpLast || '?'} → ${vp} · canvas ${Math.round(r0.width)}×${Math.round(r0.height)} (city ${Math.round(W)}×${Math.round(H)})`); vpLast = vp; }
    const big = Math.abs(Math.max(320, r0.width) - W) >= 0.5 || Math.abs(Math.max(320, r0.height) - H) >= 0.25 * H;
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      resizeT = 0;
      if (destroyed) return;
      const hostE = canvas.parentElement, r = hostE && canvas.style.width ? { width: hostE.clientWidth, height: hostE.clientHeight } : canvas.getBoundingClientRect();
      if (Math.abs(Math.max(320, r.width) - W) < 0.5 && Math.abs(Math.max(320, r.height) - H) < 0.5 && dprFor(Math.max(320, r.width), Math.max(320, r.height)) === dpr) { LOADLOG.add('note', 'the resize changed nothing the city uses: kept'); return; }
      fastUntil = Math.max(fastUntil, performance.now() + 1500);
      if (running) { wantBuild = 'a resize'; if (stepRefit('a resize')) { primeN = 0; primeL = null; } } else { measure(); build('a resize'); }
    }, inLoad(now) && !big ? 400 : 180);
  };
  const inLoad = now => shownAt < 0 || now < shownAt + LOAD_WIN;
  const loadFrozen = now => shownAt < 0 || now < shownAt + TIER_GRACE;
  /** the title's rects measured NOW (S.measure) — a resize lays the city out ONCE, never on the last report's stale dock */
  function measure() {
    if (!S.measure) return;
    let m = null;
    try { m = S.measure(); } catch { /* the title is going */ }
    if (m && m.clear) S.clear = m.clear;
    if (m && m.textRects) S.textRects = m.textRects;
  }
  /** THE REVEAL: the first full frame is ready → the city fades in (900 ms) and the title lets the canvas show */
  let hardSaid = false;
  function tryReveal(now) {
    const on = up();   // (LOAD FIX 4: the gates in time ON SCREEN)
    // (THE STALL FIX PASS — TESTS: &wxhold=1 holds the reveal until the weather's ask has settled — a late answer then ALWAYS lands before the
    //  reveal, on any machine (harbor `stallfix`: THE WEATHER's BUDGET). A plain parameter, never a force flag: any &force= makes the sky's clock
    //  a PREVIEW, and a preview never asks the live weather. Never set by the site)
    if (qp.get('wxhold') === '1' && !weatherSettled() && on < REVEAL_HARD) { heldAt('the test hold (wxhold)'); return; }
    if (!tri.pick && LK.local) triFacesNow(workDayOf(clock.now() / 1000, LK.local.off || 0).key);   // (CITY H2: the roof board's ONE face + its warm, from the first look)
    if (wantStep && tier > 0 && on < REVEAL_MAX) { const w = wantStep; wantStep = null; stepWhy.push(w); LOADLOG.add('tier', `${tier} → ${tier - 1} before the reveal (${w})`); stepTier(tier - 1); return; }
    const box = !boxOff(); if (!box) { boxCheck('at the reveal'); heldAt('the box'); }
    const ready = box && baker.bakes >= 1 && litBaker.bakes >= 1 && !baker.pending && !litBaker.pending && !wantBake && !wantBuild && !resizeT && now - lastResizeAt > 400 && (!L || lightKey() === litBaker.key);   // (SP4: + no lit re-bake wanted)
    const fonts = fontsReady(now);
    const wx = clock.preview || clock.wx || weatherSettled() || on > WX_WAIT;
    const cs = clouds.stats(), sky = extrasIn && (cs.ready || clock.force.has('no-clouds'));
    const panel = !remoteStored || remoteApplied || on > WX_WAIT + 1500;   // (SP4: a stored JUST ME state lands before the reveal)
    const songs = !!partyDeckNow() || on > REVEAL_MAX - 500;
    let late = on > REVEAL_MAX && !(((baker.bakes >= 1 && bakeCamShown !== camSig) || firstBakeDue() || !box || !!resizeT || !!wantBuild || (!fonts && fontsAsked) || (people.ready && !people.ready())) && on < REVEAL_MAX + 2000);   // (CITY C 0c: + the title's faces already on their way + the people's staged first plan — the Chromebook's swap 0.8 s after a late reveal re-laid the dock + an 870 ms frame)
    const folk = (clock.force && clock.force.has && clock.force.has('no-people')) || !people.ready || people.ready() || on > REVEAL_MAX - 500;
    // (CITY H2 — ONE FACE FROM THE FIRST FRAME: the reveal waits for the roof board's PICKED poster (≤ REVEAL_MAX − 0.5 s; a failed load lets go))
    const bp = tri.pick, board = !bp || /^holdem/.test(bp) || (bp === 'jaywalk' ? !!tri.jw : bp === 'jaywalk-open' ? tri.jwOpen : bp === 'drop' ? !!tri.dr : ROW_FACES.includes(bp) ? !!tri.row[bp] : true) || tri.fails > 0 || on > REVEAL_MAX - 500;
    // CITY PART 1 — THE PAGE'S CLOCK: the network's gates let go by the PAGE's time on screen; a baked city reveals from PAGE_LATE_MS (docs/harbor.md)
    const pageOn = pageOnScreen(on), netGo = pageOn > NET_LET_GO_MS;
    const g = { bake: ready, fonts: fonts || netGo, wx: wx || netGo, sky: sky || netGo, panel: panel || netGo, songs: songs || netGo, folk: folk || netGo, board: board || netGo };
    lastGates = g; lastGatesOn = on;
    for (const k in g) if (g[k] && gateAt[k] == null) gateAt[k] = Math.round(now - t0);
    const pageLate = pageOn > PAGE_LATE_MS && baker.bakes >= 1 && litBaker.bakes >= 1 && bakeCamShown === camSig && !baker.pending && !litBaker.pending;   // (the review: never a stale bake)
    if (pageLate && !late) { late = true; LOADLOG.add('note', `the page's clock: ${Math.round(pageOn)} ms on screen — a baked city reveals now (the network fills in after)`); }
    if (late && !firstBaked() && !clock.force.has('old-reveal')) {
      if (on < REVEAL_HARD) { late = false; heldAt('the first bake (never unbaked)'); }
      else if (!hardSaid) { hardSaid = true; LOADLOG.add('note', `THE HARD CEILING: ${Math.round(on)} ms on screen and the first bake still not in (bakes ${baker.bakes} · lit ${litBaker.bakes}) — revealed unbaked`); }
    }
    if (!(g.bake && g.fonts && g.wx && g.sky && g.panel && g.songs && g.folk && g.board) && !late) return;
    // (the look the weather brought must be IN the bake that shows: an answer that landed since the last look (read every 2.5 s) is
    // read now, and a changed look re-bakes once more, still dark)
    { const w = wxNow(), sig = w ? `${w.kind}|${w.at}` : 'none'; if (!late && sig !== wxSig) { lookAt = 0; heldAt('the weather look'); return; } }
    if (!late && L && !clock.force.has('no-people') && !clock.force.has('no-work')) {
      const tr = (people.crew && people.crew() || {}).traces || null;
      if (!tr && on < REVEAL_MAX - 500) { heldAt("the workers' traces"); return; }
      if (tr) boardSync(tr);
      if (tr && !trRevealSeen) { trRevealSeen = true; speakMemo = null; }
    }
    if (!late && L && bakeKey() !== baker.key) { lookAt = 0; heldAt('a re-bake (the key changed)'); return; }
    // (CITY C 0c — THE LATE DOCK MOVE: a LATE reveal re-measures too (to REVEAL_MAX + 2 s), and a re-layout already queued by the 500 ms
    //  look runs NOW, under the boot screen — the Chromebook's 541 → 557 dock move landed 30 ms before a late reveal → a re-bake after it)
    if ((!late || on < REVEAL_MAX + 2000) && L && S.measure) {
      const mv = rectsMoved();
      if (mv || relayT) { clearTimeout(relayT); relayT = 0; relayTo = ''; LOADLOG.add('dock', `measured before the reveal: ${mv || 'a re-layout queued'}`); layout('measured before the reveal'); heldAt('the title re-measured'); return; }
    }
    // (FIXES R2 — THE CAMERAS FLAKE's root cause (`no-observer-pre`, "fit … 85 ms after the reveal", ~1 run in 3 at three pages at a time):
    //  boxCheck answers "fine" while a re-fit is already ON ITS WAY (a debounced resize, a queued build) — so under load the reveal could go
    //  out on the OLD build and the re-fit landed a few frames later: cover-fitted frames of the old camera right after the reveal. The
    //  reveal now waits for that re-fit, in the dark, like every other re-measure before it.)
    if ((!late || on < REVEAL_MAX + 2000) && (resizeT || wantBuild)) { heldAt('a re-fit on its way'); return; }
    if ((!late || on < REVEAL_MAX + 2000) && boxLook('at the reveal')) { heldAt('the box'); return; }
    // (CITY H2: the roof board's pick CUT in under the boot screen — a late reveal skips the traces' sync above; one more frame for its repaint)
    if (tri.lastN == null && tri.pick && !/^holdem/.test(tri.pick)) { const tr0 = (people.crew && people.crew() || {}).traces || workTraceNow(); if (tr0) { boardSync(tr0); if (tri.lastN != null && on < REVEAL_MAX + 2000) { heldAt('the roof board'); return; } } }
    shownAt = now; shownClock = clock.now() / 1000; revealWhy = ready && fonts && wx && sky && panel ? 'ready' : 'late';
    { let inst = false; try { inst = heldStart || !!(S.revealInstant && S.revealInstant()); } catch { /* the title's */ } fadeT0 = inst ? now - 900 : now; if (inst) LOADLOG.add('note', 'revealed under the boot screen: at once (its fade is the one fade)'); }
    clouds.settle();                              // (the clouds baked in the dark show at once with the city — no fade of their own)
    const waits = [!folk && 'the people', !ready && 'the bake', !fonts && 'the fonts', !wx && 'the weather', !sky && 'the clouds', !panel && "the panel's stored state", !songs && 'the party songs'].filter(Boolean);
    wxRevealed = true; wxHeld = wxNow() || wxHeld;
    { const a = weatherAsk(); if (a) LOADLOG.add('note', `wx asked: ${a.status ? `HTTP ${a.status}` : `failed (${a.err})`} in ${a.ms} ms`); }
    LOADLOG.reveal(revealWhy, `t${tier} dpr ${dpr} · ${Math.round(W)}×${Math.round(H)} · wx ${LK.wxKind || 'seeded'} (${wxSourceNow()}) · bakes ${baker.bakes}/${litBaker.bakes}${waits.length ? ` · still waiting for ${waits.join(', ')}` : ''}`, now);   // (THE SCHOOL-BOOK FIX: the bakes in at the reveal — NEVER REVEAL UNBAKED's proof)
    LOADLOG.add('note', `the gates opened (ms): ${Object.entries(gateAt).map(([k, v]) => `${k} ${v}`).join(' · ')}${Object.keys(heldBy).length ? ` · then held by ${Object.entries(heldBy).map(([k, v]) => `${k} ${v[0]}–${v[1]} (${v[2]}×)`).join(', ')}` : ''}`, null, now);
    if (S.onReveal) { try { S.onReveal({ why: revealWhy, ms: Math.round(now - t0) }); } catch { /* the title's */ } }
    skyAfterReveal();   // (CITY F — THE BOOT TRIM: the sky's pieces left out of the boot load now)
  }
  // POLISH 5 — THE FONTS (the owner's jumping load): the title's fonts come from Google's stylesheet, loaded late (a preload swapped
  // to a stylesheet) — until it lands document.fonts holds NO face of theirs and reads 'loaded', so the old check let the reveal
  // through and the tagline's JetBrains Mono swapped in after it (the tagline 16 pt lower → the skyline re-laid). Now: the three
  // families must be registered and their title weights loaded (asked for once they are), or FONT_WAIT ms passed.
  const FONT_WAIT = 3000, TITLE_FONTS = ['700 10px "JetBrains Mono"', '700 16px Orbitron', '900 16px Orbitron', '600 16px "Chakra Petch"', '700 16px "Chakra Petch"'];
  let fontsIn = false, fontsAsked = false;
  function fontsReady(now) {
    if (fontsIn || typeof document === 'undefined' || !document.fonts) return true;
    // (CITY C 0c: faces already asked for get to REVEAL_MAX + 2 s — a slow phone's arrive ~5–6 s in; a swap AFTER the reveal re-lays the dock)
    if (up() > FONT_WAIT && (!fontsAsked || up() > REVEAL_MAX + 2000)) { fontsIn = true; LOADLOG.add('fonts', `not all in after ${Math.round(up())} ms: revealed on the fallbacks`); return true; }
    const fams = new Set(); try { document.fonts.forEach(f => fams.add(String(f.family).replace(/["']/g, ''))); } catch { return true; }
    if (!['Orbitron', 'Chakra Petch', 'JetBrains Mono'].every(f => fams.has(f))) return false;
    if (!fontsAsked) { fontsAsked = true; Promise.all(TITLE_FONTS.map(f => document.fonts.load(f))).then(() => { fontsIn = true; LOADLOG.add('fonts', 'the title faces loaded'); }, () => { fontsIn = true; }); }
    return false;
  }
  /** the sky about to be repainted after the reveal: the old one kept to fade out over it (slow when the weather changed it) */
  function holdSky(now) {
    if (shownAt < 0 || !skyCv.width || holdOn) return;   // (FR7 FIXES A: under a held picture / the held dark nothing crossfades)
    const src = skyMix.sky && skyMix.cv.width === skyCv.width && skyMix.cv.height === skyCv.height ? skyMix.cv : skyCv;
    if (!skyPrev) skyPrev = document.createElement('canvas');
    if (skyPrev.width !== src.width || skyPrev.height !== src.height) { skyPrev.width = src.width; skyPrev.height = src.height; }
    const x = safeCtx(skyPrev); x.globalCompositeOperation = 'copy'; x.globalAlpha = 1; x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-over';
    skyFadeFrom = now; skyFadeMs = wxRecent() ? WX_BLEND : 1500;
    LOADLOG.add('sky', `repainted · faded over ${skyFadeMs} ms${wxRecent() ? ' (the weather)' : ''}`, { slow: true });
  }
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pageshow', onShow); window.addEventListener('focus', onFocus); window.addEventListener('blur', onBlur);
  window.addEventListener('pointerdown', onTapWake, { capture: true, passive: true });
  window.addEventListener('resize', onResize);
  let boxRO = null;
  try { if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) { boxRO = new ResizeObserver(es => { const e = es[es.length - 1]; if (!e || destroyed || !W) return; const cw = e.contentRect.width, ch = e.contentRect.height; if (canvas.style.width || (canvas.parentElement && canvas.parentElement.style.transform)) { if (Math.abs(cw - W) >= 0.5 || Math.abs(ch - H) >= 0.5) onResize(); return; }   /* (a pinned frame: its re-fit's debounce follows the box, as before) */ boxRead(cw, ch); if (boxOff()) { if (shownAt < 0 && !resizeT && !wantBuild) LOADLOG.add('box', `the city's box ${Math.round(boxSeen.w)}×${Math.round(boxSeen.h)} ≠ built ${Math.round(W)}×${Math.round(H)} (before the reveal, no window resize): re-fit in the dark`); onResize(); } }); boxRO.observe(canvas.parentElement); } } catch { boxRO = null; }
  // (DESKTOP Group 4 — THE RESIZE: a window dragged to a monitor with another pixel ratio may fire no 'resize' at all — the ratio itself is
  //  watched: its media query changes → the same debounced re-fit (re-armed for the new ratio each time); while the window changes, the
  //  last frame scales uniformly (css/title.css .nd-scene canvas: object-fit cover) — never stretched, never a flash, no reload)
  let dprMq = null;
  const onDpr = () => { armDpr(); onResize(); };
  const armDpr = () => { try { if (dprMq) dprMq.removeEventListener('change', onDpr); dprMq = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`); dprMq.addEventListener('change', onDpr); } catch { dprMq = null; } };
  armDpr();
  const onVV = () => { const vp = vpSize(); if (vp !== vpLast) { LOADLOG.add('resize', `visualViewport: ${vpLast || '?'} → ${vp}`); vpLast = vp; } };
  if (window.visualViewport) window.visualViewport.addEventListener('resize', onVV);
  const onFonts = e => { LOADLOG.add('fonts', `${(e.fontfaces || []).map(f => f.family).filter((v, i, a) => a.indexOf(v) === i).join(', ') || 'fonts'} in`); if (shownAt < 0 && !destroyed) { try { maybeRelayout(); } catch { /* the title is going */ } } };   // (CITY C 0c: a face landing before the reveal re-measures the dock at once)
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', onFonts);
  vpLast = vpSize();
  let failedN = 0;   // (FIXES R3: every failed frame)
  // (CITY F — THE WEAK DEVICE: the city's FIRST frame waits one task — its construction + its first frame ran back to back on one core, no
  //  paint between them (a 2 s freeze on the Chromebook); a paint lands between them now)
  let firstStart = true;
  function start() {
    if (running || destroyed) return; running = true; last = lastRaf = startAt = performance.now(); if (!seenAt) seenAt = startAt; fastUntil = last + 1500;
    if (weak && firstStart) { firstStart = false; setTimeout(() => { if (running && !destroyed && !raf) { last = lastRaf = performance.now(); raf = requestAnimationFrame(frame); } }, 0); return; }
    if (heldStart && firstStart) { firstStart = false; raf = requestAnimationFrame(() => { if (running && !destroyed) raf = requestAnimationFrame(frame); }); return; }   // (CITY G: a held start paints its picture before the city's first build)
    firstStart = false; raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }
  // the title reports the sign's and the dock's real rects a frame after mount (and every 500 ms): a moved rect re-lays the city
  function maybeRelayout() {
    if (!cam) return;
    const rr = rects();
    const tagBase = cam.tagBase != null ? cam.tagBase : cam.limitY;   // (THE LOAD FIX: the tag foot the city last KEPT — a bar move's, else its own)
    const moved = (rr.dock && Math.abs(rr.dock.y - cam.dock.y) > 2) || (rr.tag && Math.abs(rr.tag.y + rr.tag.h + 10 - tagBase) > 2);   // (FP3a: > 2 pt)
    if (moved && shownAt >= 0 && (performance.now() - lastResizeAt < 2000 || vpSize() !== vpLast)) { LOADLOG.add('dock', `the dock moved with the bars (${Math.round(cam.dock.y)} → ${rr.dock ? Math.round(rr.dock.y) : '—'}): the city kept`); cam.dock = rr.dock || cam.dock; if (rr.tag) cam.tagBase = rr.tag.y + rr.tag.h + 10; return; }   // (THE LOAD FIX: the TAGLINE's move with the bars is kept too — it used to wait out the 2 s and re-lay the city: THE DOUBLED LETTERING)
    // THE STALL FIX PASS — THE DOCK SETTLES FIRST (the Dec 11 ChromeOS row: the dock 506 → 484 at +0.65 s after the reveal, back at +2.44 s — two
    //  camera re-layouts, each a held picture + a full bake on 2 cores → a 1.55 s stall): after the reveal on a WEAK device (or the lowest tier) a
    //  moved rect re-lays the city only once it has HELD STILL for DOCK_SETTLE ms (the 500 ms report seeing the same move keeps the wait, a new
    //  place restarts it); a rect that comes BACK to the camera's before then = no re-layout, no bake; the re-layout itself = A RE-FIT IN STEPS
    if (moved) {
      const to = `${rr.dock ? Math.round(rr.dock.y) : '-'}|${rr.tag ? Math.round(rr.tag.y + rr.tag.h + 10) : '-'}`;
      if (relayT && to === relayTo) return;   // (the same move, still waiting)
      const slow = shownAt >= 0 && (weak || tier === 0) && !clock.force.has('no-dock-settle');
      LOADLOG.add('dock', `the title's rects moved: dock ${Math.round(cam.dock.y)} → ${rr.dock ? Math.round(rr.dock.y) : '—'}, tag foot ${Math.round(cam.limitY)} → ${rr.tag ? Math.round(rr.tag.y + rr.tag.h + 10) : '—'}${slow ? ` — the city waits ${DOCK_SETTLE} ms for it to settle` : ''}`);
      clearTimeout(relayT); relayTo = to;
      relayT = setTimeout(() => {
        relayT = 0; relayTo = '';
        if (destroyed) return;
        if (!slow) { layout('the title\'s rects moved'); return; }
        if (!rectsMoved()) { LOADLOG.add('dock', 'the title\'s rects came back: the city kept (no re-layout, no bake)'); return; }
        wantBuild = REFIT_DOCK; primeN = 0; primeL = null;   // (A RE-FIT IN STEPS: primed in frames of its own, built under the held picture)
      }, slow ? DOCK_SETTLE : 60);
      return;
    }
    if (relayT && relayTo) { clearTimeout(relayT); relayT = 0; relayTo = ''; LOADLOG.add('dock', 'the title\'s rects came back before the re-layout: the city kept (no re-layout, no bake)'); }
    // the sign or the corner buttons moved, the city didn't: only the lanes follow (no bake)
    const sig = r => (r ? `${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.w)},${Math.round(r.h)}` : '-');
    const lk = [rr.neon, rr.word, rr.corner, rr.cornerL].map(sig).join('|');
    if (lk !== laneKey) { laneKey = lk; if (rr.neon) cam.neon = rr.neon; if (rr.word) cam.word = rr.word; if (rr.corner) cam.corner = rr.corner; cam.cornerL = rr.cornerL; L.lanes = laneRects(L); sky.setLanes(L.lanes); skyBeams.layout(L, { textRects: S.textRects, corner: rr.corner }); }
    clouds.avoid(tagBand());
  }
  /** SP: the tagline's band (SPEAKEASY's top → the tagline's foot): the cirrus keep above it (clouds.js) */
  function tagBand() {
    const rr = rects(), wd = rr.word, tg = rr.tag;
    if (!wd && !tg) return null;
    const y0 = Math.min(wd ? wd.y : 1e9, tg ? tg.y : 1e9), y1 = Math.max(wd ? wd.y + wd.h : -1e9, tg ? tg.y + tg.h : -1e9);
    return { y0: y0 - 6, y1: y1 + 6 };
  }

  wantBuild = 'the start';   // (CITY G — ONE LAYOUT: the first build in the first frame, on the title's rects measured then — never in the constructor's task)
  { const r = canvas.getBoundingClientRect(), w = Math.max(320, r.width), h = Math.max(320, r.height), d = dprFor(w, h); canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }   // (its size at once, as before)
  { const k = kept, host = canvas.parentElement; kept = null;
    if (k && host && Math.abs(host.clientWidth - k.w) < 1 && Math.abs(host.clientHeight - k.h) < 1 && Date.now() - k.at < 7200e3) { heldStart = true; holdStart('back to the city: the last picture', k.pic); } else if (k) freeCanvases(k.pic); }
  runAt = performance.now(); start();
  // 9e — THE HANG WATCH + SEND REPORT (report.js): the worker beats from now; &debug=1 also names the frame's parts
  try { reporter = createReporter({ text: reportText, marks: DEBUG }); } catch { reporter = null; }
  // CITY FIXES — THE TAP WATCH (ui/tapwatch.js): what the city was doing when a tap was lost (read only then — never per frame)
  setTapContext(() => ({ 'the city': shownAt < 0 ? 'not shown yet' : 'running', 'last frame ms': lastDt, 'a bake pending': !!(baker.pending || litBaker.pending || neon.pending) }));
  // C4c — THE PHONE BENCH (`&bench=1`, LAZY: bench.js): the heaviest scenes ~20 s each through the panel's own switch, measured; the report
  // on screen (COPY) + to /admin. Never without the flag; it starts on a tap. While it runs the panel's re-apply is held off (benchHold)
  if (qp.get('bench') === '1') lazyImport(import('./bench.js'), './bench.js', import.meta.url).then(m => {
    if (destroyed) return;
    bench = m.createBench({
      apply: p => applyRemote(p, {}),
      legend: kind => { const w = { kind, at: clock.now(), dir: 1 }; if (legends) legends.start(kind, w.at, w); else { legendWant = w; needLegends(); } },
      clear: () => { try { legendWant = null; if (legends) legends.stop(); } catch { /* */ } remoteKey = '~'; applyRemote(null, {}); },
      hold: on => { benchHold = !!on; },
      hook: f => { benchHook = f; },
      ready: () => shownAt >= 0 && !baker.pending && !litBaker.pending && !wantBake && fadeFrom < 0 && litFadeFrom < 0 && skyFadeFrom < 0 && !neon.pending,
      pause: on => { benchPause = !!on; },
      pin: t => { if (t != null) setTier(t); },
      running: qp.get('benchrun') === '1',
      snap: () => ({ tier, dprTier, dpr, cap: BAKE_CAP, W, H, mem: memAll(), tierLog: tierLog.slice(), fast: fastWhy }),
      send: text => (reporter && reporter.sendText ? reporter.sendText('bench', text) : Promise.resolve(false)),
      fast: qp.get('benchfast') === '1',
    });
  }).catch(e => console.warn('[harbor] bench', e));

  return {
    /** LOBBY 2.0 A — THE ROOM IN THE CITY: the roster (screens/harbor/room-tags.js from the room's data — null = no room) + where each
     *  player was drawn this frame (uid → box) for the tags over their heads */
    room(list, o) { people.room(list, o); },
    /** the room's hush word in neon on the speakeasy (the lobby sign — its wall-washer steps aside: speakCtx) — null = off */
    hush(w) { const v = w ? String(w).toUpperCase().slice(0, 4) : null; if (v !== lobbyHush) lobbyHush = v; },
    roomBoxes: () => people.roomBoxes(),
    roomDoor: () => people.roomDoor(),   // (LOBBY 2.0 B: the game start's push through the side door)
    /** LOBBY 2.0 B — THE WINNER's BANNER PLANE (screens/room-banner.js): the city's own banner plane with the room's lines from a clock time
     *  (o.at — city clock ms; o.passes). NO TRAFFIC DURING THE LEGENDARIES: refused (false — the room waits, then flies or skips) while a
     *  legendary is up or its traffic hold is on (core/harbor-legend.js#trafficHold), or another banner is in the sky */
    roomBanner: (lines, o = {}) => { try { const H = trafficHoldNow(); if ((legends && legends.active()) || (H && H.on) || (sky.listen().banner)) return false; return sky.api.banner(lines, o); } catch { return false; } },
    bannerOn: () => { try { return !!sky.listen().banner; } catch { return false; } },
    roomDebug: () => people.roomDebug(),
    drawnNow: () => people.drawnNow(),   // (SPEED PASS B: the near pass's figures — the leaver counted)
    roomSolidHits: () => people.roomSolidHits(),
    roomRects: () => (L ? roomRects(L) : null),
    radio(list) { radioScene.set(list); },
    radioDebug: () => radioScene.debug(),
    /** CC-B — THE INTERCOM waits for a legendary's own audio (audio/intercom.js#setIntercomBusy) */
    legendBusy: () => { try { return !!(legends && legends.active()); } catch { return false; } },
    set(v) {
      Object.assign(S, v);
      if (v.textRects || v.clear) maybeRelayout();
      // the tagline faded (title.js, City 2.0): the freed band joins the sky-low lane (no bake: nothing in the city moves)
      if ('tagGone' in v && cam && !!v.tagGone !== !!cam.tagGone) { cam.tagGone = !!v.tagGone; if (L) { L.lanes = laneRects(L); sky.setLanes(L.lanes); } }
    },
    look: () => (LK.c2holiday ? { ...LK, holiday: LK.c2holiday } : LK),
    /** PART 11a-1: the holiday now — { state (core/harbor-holiday.js#holidayAt), pieces, rules } */
    holiday: () => ({ state: HS, pieces: HP, rules: HR, dusk: duskH }),
    /** a tap: the moon / UFO / cat (fx), the birds, then the speakeasy's door (last). { kind } or null */
    hit(x, y) {
      fastUntil = performance.now() + 1500;        // (a tap: whatever answers it moves at 60 fps)
      if (dress) { const d = dress.hit(x, y); if (d) return d; }      // (11a-1: the spider on the sign bolts down its line)
      // (11a-1: the black cat on the side door's step — a tap: it hisses + darts off, back a minute later)
      { const dr = L && L.door.rect, onDoor = dr && x >= dr.x && x <= dr.x + dr.w && y >= dr.y && y <= dr.y + dr.h;   // (the door's knock always wins over the cat beside it)
        const ct = L && !onDoor && !clock.force.has('no-wildlife') && wild.catTap ? wild.catTap(x, y) : null; if (ct) { if (S.motion) snd.play('cat-hiss', { gain: 0.85, pan: ct.pan }); return { kind: 'black-cat' }; } }
      const f = fx.hit(x, y);
      if (f) return { kind: f };
      const sg = neon.hit(x, y);
      if (sg) return sg;
      { const bs = bladeHit(x, y); if (bs) return bs; }   // (PLAY NOW: the speakeasy's blade — the game it names → its card)
      // the harbor (Part 5; Part 12's eggs): the lighthouse (3 taps: the beam spins), a boat, the wheel
      if (L && beam.hit(x, y)) return { kind: 'lighthouse', spun: beam.tap() };
      const bt = L && boats.hit(x, y);
      if (bt) return { kind: 'boat', id: bt };
      if (L && wheel.hit(x, y)) return { kind: 'wheel' };
      // PART 7b: the speakeasy's windows (a curtain twitches, a head peeks out, the patron salutes, the lamp swings) + the cat (it leaps off)
      const sw = L && !clock.force.has('no-speakeasy') && speak.hit(x, y);
      if (sw) { if (sw.kind === 'cat' && S.motion) snd.play('cat-meow', { gain: 0.8, pan: -0.6 }); return { ...sw, kind: sw.kind === 'cat' ? 'speakeasy-cat' : 'speakeasy' }; }
      const r = L && L.door.rect;
      if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { kind: 'door' };
      return null;
    },
    /** DESKTOP Group 4 — THE HOVER (a mouse only, title.js#onCityHover): what a click here would answer, asked with NO side effects (no
     *  spin, no sound, no 60-fps boost) → { kind, rect? (pt: a game sign or the door — the glow's box) } | null */
    hover(x, y) {
      const sg = neon.hit(x, y) || bladeHit(x, y); if (sg) return { kind: 'sign', rect: sg.rect || null };
      const r = L && L.door.rect; if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { kind: 'door', rect: r };
      if (L && (beam.hit(x, y) || boats.hit(x, y) || wheel.hit(x, y))) return { kind: 'harbor' };
      return null;
    },
    /** PROGRESSION B — CITY SIGHTINGS: a tap on a legendary (asked FIRST by title.js#onCityTap — before the letters: a balloon / the
     *  Blackbird can cross the sign). Its reaction starts here (every tap, only on this phone); → { id, key, x, y, t (the tap on the city's
     *  clock — the server's when live), tz, live (a real visit: a &force= / &when= / &tz= page or the preview panel never claims) } | null */
    sightTap(x, y, o = {}) {
      const h = SR.hit(x, y, o.skip || null);
      if (!h) return null;
      SR.fire(h.key, { x, y }); fastUntil = performance.now() + 2500;
      const forced = SIGHT_FORCES.some(f => clock.force.has(f));   // (the preview panel's forces land in clock.force too)
      return { id: h.id, key: h.key, x: h.x, y: h.y, t: clock.now(), tz: clock.tz, live: !!clock.live && !clock.preview && !forced };
    },
    /** PROGRESSION B — THE POLAROID: the city's ACTUAL frame (every city layer — the canvases + the crisp lettering + the overlays — at
     *  the phone's full dpr) cropped square round (cx, cy) → Promise<{ canvas, ms (the capture's own cost), box }> (screens/harbor/snapshot.js) */
    snapshot(cx, cy, o = {}) {
      return new Promise((res, rej) => {
        fastUntil = performance.now() + 600;
        snapWant = () => { try { const sh = o.key ? SR.shot(o.key) : null, side = sh ? Math.max(Math.min(innerWidth * 0.8, innerHeight * 0.5), Math.min(innerWidth, innerHeight, 2.3 * Math.max(sh.w, sh.h))) : null, r = composeCity({ host: canvas.parentElement, cx: sh ? sh.x : cx, cy: sh ? sh.y : cy, side, ...o }); r.at = { x: Math.round(sh ? sh.x : cx), y: Math.round(sh ? sh.y : cy) }; r.craft = sh ? { w: Math.round(sh.w), h: Math.round(sh.h) } : null; r.src = sh ? 'live' : 'given'; res(r); } catch (e) { rej(e); } };   // (in THIS frame, synchronously)
      });
    },
    /** the legendaries' tap boxes up now (tests + &debug) */
    sightBoxes: () => SR.live(),
    /** THE VAULT 1B — the legendary under (x, y) WITHOUT firing its reaction (the tap's DOWN is checked here; only its UP may fire) */
    sightAt: (x, y, skip = null) => { const h = SR.hit(x, y, skip); return h ? h.key : null; },
    /** WIN — THE SPIDER'S TAP (the owner's iPhone: tapping it did nothing — title.js answered every tap inside the logo's rect with a
     *  letter buzz before the scene was asked): the dressing's hit alone, asked FIRST by title.js#onCityTap; { kind: 'spider' } or null */
    spiderHit(x, y) { if (!dress) return null; const d = dress.hit(x, y); if (d) fastUntil = performance.now() + 1500; return d; },
    /** WIN2 — a flicker on the sign the city can't see itself (title.js: a tapped letter re-igniting, the race / surge, the tired tube):
     *  { kind, letter (0..3) | x (logo units), k } → how many spiders reacted */
    poke(ev) { fastUntil = performance.now() + 1500; if (ev && /^(race|tap|tired|surge)$/.test(ev.kind || '')) { heavyUntil = performance.now() + 3000; heavyWhy = `the sign's ${ev.kind}`; } return pokeDress(ev || {}); },
    signOn: () => P.sign > 0.5,
    palette: () => P,
    signCol: () => S.signCol || null,
    refresh: () => { lookAt = 0; skyKey = ''; },
    safeTop: v => { safeTopV = v || 0; fx.safeTop(v); },
    safeBottom: v => { const n = v || 0; if (n !== safeBotV) { LOADLOG.add('note', `the safe area's bottom ${safeBotV} → ${n}`); safeBotV = n; if (W) layout('the safe area'); } },
    get state() { return S; },
    setTier,
    /** THE BOOT CLEANUP — the owner's TIER row: the tier now, the device's own, the remembered step (why + when) */
    /** … the wheel's angle as drawn, its reflection's (tests: in step, even) */
    wheelTurn: () => ({ a: wheel.turn(), r: water.liveTurn(), n: drawn }),
    tierInfo: () => { let m = null; try { m = tierHeld(JSON.parse(localStorage.getItem(TIER_MEM) || 'null'), Date.now()); } catch { m = null; } return { tier, dprTier, dpr, own: weak ? 0 : ownTier, weak, mem: m, steps: tierHist.slice(), why: stepWhy.slice(-3), capped }; },
    /** … RESET MY TIER: the memory gone, this visit back at the device's own tier */
    resetTier: () => { try { localStorage.removeItem(TIER_MEM); } catch { /* none kept */ } manualTier = false; stallStepped = false; upLock = false; ups = 0; probe = null; slowN = 0; frames.length = 0; tierHold = performance.now() + TIER_GRACE; const t = weak ? 0 : ownTier; if (tier !== t || dprTier !== t) scenePerf.stepTo(t, t, 'RESET MY TIER'); },
    tier: () => tier, tierLog: () => tierLog.slice(),   // (C4c: every quality step + its why — the phone bench)
    sun: () => sun.debug(),
    /** the moon on screen ({ x, y, r } or null) — the title's tagline shade (NEON PASS 2) */
    moonAt: () => (moonNow ? { ...moonNow } : null),
    neonMoments: () => sun.moments(clock.now(), clock.tz, LK.lat, LK.lon),
    stormLit: () => (stormDark() > 0.2 ? litK(DK, 'neon') : 0),
    signCount: () => neon.count(),            // the neon plan's items: the signs, the billboards, each building's outline
    now: () => clock.now(),
    /** THE PREVIEW PANEL (City 2.0): the preview flags swapped live — params { key: value } or null (the page's own); o: { at, srv } */
    remote: (params, o) => (benchHold ? false : applyRemote(params, o)),   // (C4c: held while THE PHONE BENCH plays its scenes)
    realCity,   // (SP5: CLEAR ALL — the link's own flags dropped too → the stripped keys)
    speed: () => clock.speed || 1,
    skyline: () => (skyline ? Array.from(skyline) : null),
    frames: () => frames.slice(),
    /** C1.5: the session's frame pacing since the city showed (the readout's 'session' line) */
    session: () => ({ ...sess, after: { ...sess.after } }),
    /** NEON PASS 5: the tiering's state (capped: the phone's frame-rate cap it found, Hz; probe: a step down being tried) */
    speakCtx: () => { const v = speakCtx(); return { key: v.key, hushLit: !!v.hushLit }; },   // (WIN2: the facade's bake context — the washer swap)
    // (THE TRI-VISION's state for the tests: the face on show, the clock's, the turn now, what the board holds)
    tri: () => { const C = triClock(clock.now() / 1000, triKnobs(), triForce(), tri.faces ? tri.faces.length : 2); return { key: tri.key || null, opened: tri.opened || null, faces: tri.faces ? tri.faces.slice() : null, drop: !!tri.dr, rect: triRect(), now: clock.now() / 1000, dur: triKnobs().turn, heldOut: triHeldOut, log: triLog.slice(), shown: tri.shown, clock: C.face, n: C.n, at: C.at, lastN: tri.lastN, ready: !!tri.jw, warmed: tri.warmed, open: tri.jwOpen, openWarmed: tri.openWarmed, fails: tri.fails, turn: tri.turn ? { id: tri.turn.id, game: tri.turn.game, u: triU() } : null, board: neon.boardGame(BOARD_ID), turns: triTurns }; },
    boardCrisp: () => { const fr = neon.fresh(), rb = (neon.boards() || []).find(b => b.spot && b.spot.mount === 'speak'); return { rev: fr ? fr.rev : 0, freshDone, started: String(baker.key || '').slice(-24), shown: String(shownKey || '').slice(-24), revStarted: revOfBake.get(baker.key) ?? null, revShown: revOfBake.get(shownKey) ?? null, pending: baker.pending, fading: fadeFrom >= 0, content: rb && rb.content ? `${rb.content.title || ''}|${rb.content.sub || ''}|${rb.content.lines ? rb.content.lines.join('/') : ''}` : null, game: neon.boardGame(BOARD_ID), crisp: crisp.debug().items.filter(i => /^roofboard/.test(i.id)).map(i => `${i.id}:${i.op}`) }; },
    boardXf: () => ({ n: bxf.n, a: +boardXfA().toFixed(3), ms: bxf.ms, layer: crisp.on ? 'crisp' : 'city', rev: (neon.fresh() || {}).rev || 0, show: bxf.shown }),   // (CITY FIXES: + the board's rebuild count — one swap per real change)   // (LOBBY 2.0 A: the billboard's cross-fade — swaps faded, the old copy's alpha now)
    tiering: () => ({ tier, dprTier, weak, dpr, capped, probe: probe ? { ...probe } : null, hist: tierHist.slice(), why: stepWhy.slice(), wantStep, manual: manualTier, returns, holdMs: Math.max(0, Math.round(tierHold - performance.now())), grace: TIER_GRACE, heavy: heavyNow(performance.now()), judge: lastJudge, slowN, sinceReveal: shownAt < 0 ? null : +((performance.now() - shownAt) / 1000).toFixed(1) }),
    cost: () => costs.slice(),
    streetParty: () => { const sp = people && people.party ? people.party() : null; return sp ? { brk: sp.brk ? { id: sp.brk.id, kind: sp.brk.kind, s0: sp.brk.s0, s1: sp.brk.s1, song: sp.brk.song || null } : null, k: sp.k || 0, crowd: sp.crowd || 0 } : null; },
    party: () => ({ on: PT.on, ramp: PT.ramp, energy: PT.energy, name: PT.name, phase: PT.phase, breath: PT.breath, punch: PT.punch || 0, safe: PT.safe || null, safeK: PT.safeK == null ? null : +PT.safeK.toFixed(3), pulse: PT.pulse || pulseGain(null), pulsePeak: +roPulse.toFixed(3),beatU: PT.beatU, beatT: PT.beatT, bpm: hbeat.bpm, rate: PT.rate, locked: +hbeat.locked.toFixed(2), src: hbeat.src, bar: PT.bar, beatIdx: PT.beatIdx, beatsF: +hbeat.beats.toFixed(3), songPos: PT.songPos == null ? null : +PT.songPos.toFixed(4), level: +hbeat.level.toFixed(2), live: hbeat.live, hits: { ...hbeat.hits }, swell: PT.swell, wave: PT.wave, plan: PT.plan ? { ...PT.plan } : null, finale: fw.busy(), sparks: fw.count(), bursts: PT.bursts, beams: +beamK.toFixed(3), show: { ...neon.show() } }),
    finale: () => startFinale(),
    /** 8a — THE LOOP: running, ms since its last frame, frames drawn, the watchdog's restarts (stalls: 'running' with no frame) + why */
    /** FR7 FIXES A — THE LOST LOOK: { n, why, at, checks, sentinel } · purge(): TESTS — wipe every watched canvas as iOS would (no event) */
    lost: () => ({ ...lostLog, sentinel: sentinel ? sentinel.name : null, bakes: baker.bakes, holdOn }),
    purge: () => purgeForTest(),
    loop: () => ({ running, ago: Math.round(performance.now() - seenAt), drawn, failed: failedN, callbacks: rafCbN, timerFrames: timerN, timerRuns, drawnAt: last, drawnPerf, bpm: PT.on > 0.05 && PT.beatsF != null ? hbeat.bpm : 120, failStop, ...loopLog, at: Math.round(loopLog.at), wx: WXS ? WXS.state : null, wxBeds: snd.weatherBeds() }),
    /** 8a (test hook): what the watchdog does now (why: 'visible' | 'pageshow' | 'focus' | 'tap' | 'watchdog') → true = restarted */
    wakeLoop: why => wakeLoop(why),
    /** 9e — THE CONSTRUCTION TOWER: its stage now + what the live layer sees */
    tower: () => ({ st: TWS ? { stage: TWS.stage, k: TWS.k, s: TWS.s, crane: TWS.crane, announce: TWS.announce, design: TWS.design ? TWS.design.name : null } : null, key: L ? L.towerKey : null, fx: towerFx.debug(), envelope: !!(L && L.envelope) }),
    /** 9e — THE STREET UNDER THE DOCK IS A STAGE: a scene playing on it now (the title's QUICK FADE) */
    frontBusy: () => !!(roadLight.front() || cabStand.busy() || (frontStage && frontStage())),
    cabStand: () => cabStand.debug(),
    /** 9e: the report's snapshot text + whether the hang watch runs */
    report: () => ({ text: reportText('tap'), watching: !!(reporter && reporter.watching), button: !!repBtn }),
    partyLight: () => null,                   // the party's light for the lobby's still: Part 11
    /** THE STAGE (test hook): the layout's stage pieces + the knocks */
    street: () => (L ? { city: 2, HZ: Math.round(groundY(cam, Z.road[1])), K: cam.F / 600, lamps: L.lamps.map(l => ({ x: project(cam, l.x, 0, l.z)[0], lit: T0(), tree: false })), trees: L.trees.length, signals: L.signals.map(s => ({ x: project(cam, s.x, 0, s.z)[0], state: s.state })), door: { ...L.door }, people: { knocks, peds: people.debug().n } } : null),
    knock: () => { knockAt = performance.now(); knocks++; },
    /** BATTERY: keep 60 fps for ms (a later part starting something fast: a boat casting off, a bird landing on the sign) */
    wake: (ms = 1500) => { fastUntil = Math.max(fastUntil, performance.now() + ms); },
    /** don't step the tier down for ms: the title's own moment (the sign's catch animates the filtered SVG every frame for
     *  1.5 s — a transient the city must not answer with a re-layout + rebake at the most-watched second of the day) */
    hold: (ms = 2500) => { tierHold = Math.max(tierHold, performance.now() + ms); fastUntil = Math.max(fastUntil, performance.now() + ms); },
    door: () => (L ? { ...L.door, rect: { ...L.door.rect } } : null),
    /** NEON PASS 3: the sky needs the tagline's band right now (a drone show): title.js hides the tagline meanwhile */
    holdTag: () => sky.holdTag(),
    /** C1.5: THE SIGN-DIM HOOK — dim the NEON sign / fade the tagline while a sky message plays (core/harbor-signdim.js) */
    dimSign: (id, o) => signDim.set(id, o),
    signDim: () => signDim.now(),
    rainbow: () => ({ ...bow.debug(), target: bowT ? { day: +bowT.day.toFixed(3), moon: +bowT.moon.toFixed(3), neon: +bowT.neon.toFixed(3), secondary: bowT.secondary, wet: bowT.wet || null, env: bowT.env ?? null, forced: bowT.forced || null } : null, sunAt: null }),
    /** City 2.0 only: the camera, the layout's screen boxes, the bake + memory, the events */
    /** PART 7a: is a &force= preview on right now (the URL's or THE PREVIEW PANEL's, live) */
    forced: id => clock.force.has(id),
    away: () => ({ ...awayLog, on: !!away, hold: holdOn, holds: holdN, baked: !!baker.key && !!litBaker.key && !baker.pending && !litBaker.pending && !wantBuild && canvas.width > 0 }),   // (FIXES R2 — AWAY, LIGHT: tests/integration/city-away.mjs)
    firstBakeDue: () => shownAt < 0 && !firstBaked() && !clock.force.has('old-reveal'), revealHard: REVEAL_HARD,   // (THE SCHOOL-BOOK FIX: the title's safety reveal + the boot screen wait for it — NEVER REVEAL UNBAKED)
    loadProbe: () => ({ shown: shownAt >= 0, gates: gateAt, t0, sky: clouds.probe(), W, H, hold: holdOn ? 1 : 0, holds: holdN, cams: { now: camSig, baked: bakeCamShown, prev: fadeFrom >= 0 ? bakeCamPrev : null, lit: litBaker.key ? litBaker.key.includes(`|${camSig}|`) : null, litGeo: litBaker.key && camSig ? litBaker.key.includes(`|${camSig.split('|').slice(0, 4).join('|')}|`) : null },
      box: boxSeen ? [boxSeen.w, boxSeen.h] : null, boxOff: boxOff(), live: { scenes: LIVE.size, loops: [...LIVE].filter(f => f()).length, dup: loopDup } }),
    harbor: () => (L ? { fireworks: () => { const nowS = clock.now() / 1000; let tonight = []; try { tonight = LK.local ? fwNightOf(nowS).map(sh => ({ kind: sh.kind, t0: sh.t0, t1: sh.t1, inS: Math.round(sh.t0 - nowS) })) : []; } catch { /* fine */ } const fwd = fwx.debug(); return { ...fwd, glWhy: fwd.why, on: fwState.on, why: fwState.why, dim: fwState.dim, show: fwState.show ? { id: fwState.show.id, kind: fwState.show.kind, t0: fwState.show.t0, t1: fwState.show.t1, s: +(nowS - fwState.show.t0).toFixed(2) } : null, tonight, lights: fwx.lights().length, ly: fwx.lights().map(l => Math.round(l.y)), synced: !!(fwState.show && fwPlan(fwState.show.kind, fwState.show.seed, fwState.show.t0).synced), under: (() => { const cv = document.querySelector('.hb-fw'); return cv ? { parent: cv.parentElement ? cv.parentElement.className : '', afterCity: (() => { const k = [...cv.parentElement.children], i = k.indexOf(cv), crisp = k.findIndex(e => e.classList && e.classList.contains('hc-crisp')); return i > k.indexOf(canvas) && (crisp < 0 || i < crisp); })(), z: cv.style.zIndex } : null; })(), mb: fwx.mem(), crowd: (() => { try { return fwCrowd(); } catch (e) { return String(e); } })() }; }, tower: { st: TWS ? { stage: TWS.stage, k: TWS.k, s: TWS.s, crane: TWS.crane, announce: TWS.announce, design: TWS.design ? TWS.design.name : null } : null, key: L.towerKey, fx: towerFx.debug() }, holiday: { state: HS, pieces: HP, rules: HR, dusk: duskH }, dress: dressDebug(), leaves: sceneHoliday.leavesDebug(), xsign: sceneHoliday.xsignDebug(), hprops: hprops ? hprops.debug() : null, spiderAt: dress && dress.spiderAt ? dress.spiderAt() : null, spiders: dress && dress.spidersAt ? dress.spidersAt() : [], pokes: pokeLog.slice(), poke: ev => pokeDress(ev || {}), spiderTrip: i => (dress && dress.trip ? dress.trip(i | 0) : false), partyPools: partyPools.slice(), halloweenSky: hsky ? hsky.debug() : null, cam: { W, H, F: cam.F, CAMH: cam.CAMH, VPY: cam.VPY, limitY: cam.limitY, wide: cam.wide, spread: cam.spread, dock: cam.dock, tagGone: !!cam.tagGone, zFront: cam.zFront, cx0: cam.cx0 || 0, dpr }, squeeze: L.squeeze, medallion: L.medallion ? { x: L.medallion.x, z: L.medallion.z, ring: L.medallion.ring } : null, wxSource: wxSourceNow(), keepLive: !!clock.keepLive,
      clouds: { ...clouds.debug(), set: o => clouds.set(o), KINDS: clouds.KINDS, rayHit: clouds.rayHit }, dayfx: dayfx.debug(), turns: turnsDebug(), chimneys: chimneys.debug(), xmas: { ...XP, tree: treeHeld, xlK: +xlK.toFixed(2), xlS: +xlS.toFixed(3), strings: { ...XL_STAT } }, xprom: sceneHoliday.xpromDebug(), parade: parade ? { ...parade.debug(), units: paraUnits ? paraUnits.length : 0 } : null,
      windows: { faces: lights.faces(), spelling: lights.spelling, spellBy, fadeIn: +dbgFadeIn.toFixed(3), ...lights.debug(), lateTvRects: lights.lateTvs(), share: litLook.share, key: litBaker.key, bakes: litBaker.bakes, pending: litBaker.pending, mem: litBaker.mem() },
      towers: L.towers.map(tw => ({ id: tw.id, rank: tw.rank, x: project(cam, tw.x0, 0, tw.z0)[0], w: project(cam, tw.x1, 0, tw.z0)[0] - project(cam, tw.x0, 0, tw.z0)[0], top: project(cam, 0, tw.tiers[tw.tiers.length - 1].y0 + tw.tiers[tw.tiers.length - 1].h + (tw.crown ? tw.crown.h : 0), tw.z0)[1] })),
      wheel: (() => { const w = L.wheel, [x, y] = project(cam, w.x, w.y, w.z), r = cam.F * w.r / w.z, [, deck] = project(cam, w.x, L.pier.y, w.z), hd = L.pier.head, [h0] = project(cam, hd.x0, L.pier.y, w.z), [h1] = project(cam, hd.x1, L.pier.y, w.z); return { ...wheel.debug(), schemeId: wheel.debug().scheme, x, y, r, deck, legs: [x - w.leg * r, x + w.leg * r], head: [h0, h1], scheme: n => wheel.scheme(n) }; })(),
      lighthouse: { ...beam.debug(), set: o => beam.set(o), spin: () => beam.spin() },
      boats: { ...boats.debug(), set: o => boats.set(o), steam: harborSteam(), clock: hcLast },
      waterfront: waterfront.debug(),
      skyBeams: { ...skyBeams.debug(), set: o => skyBeams.set(o) },
      lampLife: () => lampDbg,
      director: director.state(), champ: champ && champ.debug(),
      // 8P: THE PEOPLE — who's on the promenade + the roof, the bus; setLine(n): Lobby 2.0's line at the door; budget(k): 6b's director
      people: { ...people.debug(), stageN: people.stageN ? people.stageN() : null, plans: people.plans ? people.plans() : null, wind: folkWind(), party: people.party(), cars: people.cars(), traffic: people.traffic(), crew: people.crew(), setLine: n => { lobbyLine = n || 0; }, budget: k => people.budget(k), rigs: () => people.rigs(), cost: () => people.cost() },   // (PEO: rigs() + cost() — the motion probe)      // (8P: the lamps' life — each lamp's level, its switch-on threshold, the rare moment)
      raid: (() => { const P = raidPlanNow(), nowS = clock.now() / 1000, R = P ? raidAt(P, nowS) : null; return P ? { key: P.key, why: P.why, party: P.party, s: +(nowS - P.t0).toFixed(1), tAppear: +(P.tAppear - P.t0).toFixed(1), tStop: P.tStop != null ? +(P.tStop - P.t0).toFixed(1) : null, tDepart: P.tDepart != null ? +(P.tDepart - P.t0).toFixed(1) : null, tBack: +(P.tBack - P.t0).toFixed(1), tEnd: +(P.tEnd - P.t0).toFixed(1), phase: R ? R.phase : 'after', power: R ? +R.power.toFixed(2) : 1, cars: R ? R.cars.length : 0, beam: R ? +R.beam.toFixed(2) : 0, club: R ? +R.club.toFixed(2) : 1 } : null; })(),
      wildlife: { ...wild.debug(), scare: (x, z, r) => wild.scare(x, z, r), startle: () => wild.startle(), budget: k => wild.budget(k), hydrantState: () => wild.hydrantState(), busy: wild.busy() },      // (8P: the lamps' life — each lamp's level, its switch-on threshold, the rare moment)
      speakeasy: { ...speak.debug(), life: speak.life(), doors: () => speak.doors(), hit: (x, y) => speak.hit(x, y), windows: () => speak.windows(), light: (id, k) => speak.light(id, k), mirror: k => speak.mirror(k), power: k => speak.power(k), pole: o => speak.pole(o), quiet: on => speak.quiet(on), roomDraw: (id, fn) => speak.roomDraw(id, fn), hush: w => { if (w !== undefined) lobbyHush = w || null; return speak.hush(w); }, ad: (speakCtx().game || {}).id || null, door: L.door },
      centrepiece: { ...centre.debug(), set: o => centre.set(o), clear: () => centre.clear(), active: () => centre.active() },
      strings: { ...strings.debug(), on: true, set: o => strings.set(o) },
      sky: { state: sky.debug(), ...sky.api },
      skyFloor: (() => { const v = skyTopsNow(); return skyline ? Array.from(skyline, (y, i) => Math.round(Math.min(y, v ? v[i] : 1e9, v && v.tips ? v.tips[i] : 1e9))) : null; })(),
      textRects: S.textRects || null,
      legend: { state: legends ? legends.debug() : { run: null, loaded: false, loading: legendsLoading },
        start: (kind, o = {}) => { const w = { kind, at: o.at || clock.now(), dir: o.dir || 1 }; if (legends) return legends.start(kind, w.at, w); legendWant = w; needLegends(); return true; },
        stop: () => { legendWant = null; if (legends) legends.stop(); }, power: (x, band) => legendPow(x, band || 'city', 0), drain: (d = 'city') => (legends ? legends.drainCols(d) : null), blackout: () => (legends ? legends.blackout() : null), dark: () => ({ far: !!darkOf('far'), near: !!darkOf('near') }),
        link: { held: [...linkHeld], tap: linkTapAt, go: linkGoAt, shown: shownAt, lead: LINK_LEAD },   // (9g: a link's legendary waiting for the reveal + the first tap)
        hold: trafficHoldNow() /* (Oct 25: the traffic's hold — { t0, t1 (abs s), on }) */ },
      sounds: { ...snd.debug(), play: snd.play, loop: snd.loop, jets: snd.jets, bus: snd.bus, periscope: o => snd.periscope(o), thunderLog: snd.thunderLog(), flashLog: snd.flashLog(), boxDuck: snd.boxDuck ? snd.boxDuck() : null },   // (ATM-C: the recorded thunder's picks)
      road: { ...roadLight.debug(), wash: o => roadLight.wash(o) },
      crossing: (() => { const ln = L.crosswalk && L.crosswalk.lantern; return { ...signalAt(clock.now()), lantern: ln && ln.box ? { x: ln.box.x, y: ln.box.y, w: ln.box.w, h: ln.box.h, letter: ln.box.panes[0].h * 0.74, panes: ln.box.panes.map(q => ({ word: q.word, x: q.x, y: q.y, w: q.w, h: q.h })) } : null, heads: L.signals.map(s => (s.head ? { id: s.id, x: s.head.x, y: s.head.y, w: s.head.w, h: s.head.h, state: s.state } : null)) }; })(),
      ladder: L ? (() => { const s = L.speakeasy, rz = (x0, x1, z0, z1) => { const [ax, ay] = project(cam, x0, 0, z1), [bx, by] = project(cam, x1, 0, z0); return { x: +Math.min(ax, bx).toFixed(1), y: +ay.toFixed(1), w: +Math.abs(bx - ax).toFixed(1), h: +(by - ay).toFixed(1) }; };
        const tr = S.textRects || {}, yb = groundY(cam, L.prom.z1), ty = tr.tag ? tr.tag.y + tr.tag.h + 10 : HZ - 120;
        return { mode: lightMode(), sign: tr.neon || null, shop: rz(s.x0 + s.shop.win[0], s.x0 + s.door.u1, s.z0 - 2.4, s.z0 - 0.9), wash: rz(2.5, 6.5, 37.2, 39.4), base: rz(2.5, 6.5, 50.5, 52.6), skyline: { x: Math.round(W * 0.45), y: Math.round(ty), w: Math.round(W * 0.55), h: Math.max(10, Math.round(yb - 70 - ty)) } }; })() : null,
      promenade: L ? (() => { const P = (x, z, y = 0) => project(cam, x, y, z).map(v => +v.toFixed(1));
        return { season: L.season, phase: L.seasonPhase, impliedOn: L.impliedOn !== false, lampK: L.lampK, flag: !!L.flag,
          lamps: L.lamps.map(l => ({ kind: l.kind, at: P(l.x, l.z), heads: (l.heads || []).length })), trees: L.trees.map(t => ({ kind: t.kind, at: P(t.x, t.z), r: +(cam.F * t.w / 2 / t.z).toFixed(1), crown: P(t.x, t.z, (t.trunk || 2) + (t.h || t.w || 3) * 0.5) /* (C4c: the crown's middle — the blackout probe) */ })),
          medallion: P(L.medallion.x, L.medallion.z), news: L.newsSpot ? P(L.newsSpot.x, L.newsSpot.z) : null, crossing: L.crosswalk && L.road ? [P(L.crosswalk.x0 - 8, L.road.z1 + 1), P(L.crosswalk.x1 + 8, L.road.z0 - 1)] : null /* (C4a: the crossing's box for shots.mjs --crop crossing) */, stripes: L.crosswalk ? [P(L.crosswalk.x0, L.crosswalk.z1), P(L.crosswalk.x1, L.crosswalk.z0)] : null /* (C4b: the stripes' own box — the blackout + the stripe-ratio probes) */, shopWin: L.speakeasy ? [P(L.speakeasy.x0 + L.speakeasy.shop.win[0], L.speakeasy.z0, L.speakeasy.shop.win[3]), P(L.speakeasy.x0 + L.speakeasy.shop.win[1], L.speakeasy.z0, L.speakeasy.shop.win[2])] : null, crossX: L.crosswalk ? +((L.crosswalk.x0 + L.crosswalk.x1) / 2).toFixed(2) : null, bench: P(L.bench.x, L.bench.z), planters: L.planters.map(p => P(p.x, p.z)),
          pool: (() => { const g = L.lamps.filter(l => l.implied).sort((a, b) => Math.abs(a.x - L.medallion.x) - Math.abs(b.x - L.medallion.x))[0]; return g ? { lit: P(g.x, 37.4) } : null; })(), cabStand: L.cabStand ? P(L.cabStand.x, L.cabStand.z) : null, hydrant: L.hydrant ? P(L.hydrant.x, L.hydrant.z) : null, still: still.debug(), cabTaxi: cabStand.debug() /* (PROM: cabStand = the bench on screen, cabTaxi = its taxi) */ }; })() : null,   // (FP: the open floor beside the left corner globe)      // (8a: THE IMPLIED ROAD — the pass now; wash({ col, k }) for 7b's raid)      // (PART 8a: the city's sound slots — play('car-1920s-pass', { pan, gain }))
      gaps: L.gaps, arch: ARCH ? { peak: ARCH.peak, low: ARCH.low, top: ARCH.top } : null, moonArch: MOON, rays: rayStrength(LK, sun.debug()), beams: +beamK.toFixed(3),
      water: { ...water.debug(), band: water.band(), reflect: (fn, y) => water.reflect(fn, y), light: (...a) => water.light(...a), wake: o => water.wake(o), set: o => water.set(o) },
      neon: neon.debug(), neonRuns: () => neon.runs(), show: neon.show(), daily: neon.daily(), roofModes: neon.roofModes(), moment: (n, v) => neon.moment(n, v), billboard: (id, v) => { boardHeld = performance.now() + 60000; return neon.billboard(id, v); } /* (C2: a manual / preview board holds a minute over the workers' sync) */, reflections: () => neon.reflections(), beacons: lights.beaconList(),
      dark: +DK.toFixed(3), power: +power(DK).toFixed(3), powerUp: neon.power(), lamps: +(litK(DK, 'bill')).toFixed(3),     // C1.5: the one darkness input (core/harbor-dark.js); DT1: the power-up's progress
      spell: (text, o) => lights.spell(text, o), clearSpell: () => lights.clear(false), setWindow: (...a) => lights.set(...a), boxes: screenBoxes(L), door: L.door, lanes: L.lanes, density, sched: sched ? { slot: sched.slot, decided: sched.decided } : null, fading: fadeFrom >= 0 || litFadeFrom >= 0, mem: memAll(), phoneBench: bench ? { ...bench.state(), start: () => bench.start(), stop: () => bench.stop() } : null, tierLog: tierLog.slice(), upLock: { lock: upLock, ups, retryIn: upLock ? Math.max(0, Math.round((UP_RETRY - (performance.now() - lockAt)) / 1000)) : 0 },
      snowman: SM ? { ...SM } : null,
      gale: { k: +galeK(WF).toFixed(2), ...galeSea.debug() },
      treeModel: treeModelState(),
      snow: { ...SN, src: snowSrc, key: snowNow(), falling: WXS ? +(WXS.snow || 0).toFixed(3) : 0, fall: snowfall.debug(), road: L && L.road ? roadModeNow() : null, work: snowWorkNow(), crisp: crisp.debug(), pane: frost.debug(), gwx: glassWx.debug(), sign: glassWx.debug().snow, signLum: glassWx.debug().snowLum, icicles: glassWx.debug().icicles },          // (9b: THE SNOWPACK + where it came from)
      weather: WXS ? { state: WXS.state, k: +WXS.k.toFixed(2), rain: +WXS.rain.toFixed(3), wet: +WXS.wet.toFixed(3), drip: +WXS.drip.toFixed(3), fog: +WXS.fog.toFixed(3), ice: +WXS.ice.toFixed(3), wind: +WXS.wind.toFixed(1), gust: +WXS.gust.toFixed(1), lightning: WXS.lightning, fogDepth: fogD.debug(), storm: { k: +stormK.toFixed(2), deck: stormDeck.debug() }, iceFx: iceFx.debug(), strikeClose: () => zap.strikeClose(), zap: zap.debug(), rainFx: rain.debug(), ground: wetGround.debug(), glass: glassWx.debug(), sway: { ...swayDbg, geo: swayGeo.map(s => [s.layer, Math.round(s.foot - s.top), s.holes.length]), amps: swayGeo.map(s => +(s.amp || 0).toFixed(2)), cut: [...swayCut.values()].flat().filter(s => !s.noCut).length }, windF: { speed: +WF.speed.toFixed(1), gust: +WF.gust.toFixed(1), dir: WF.dir, side: WF.side, level: +WF.level.toFixed(2), look: WF.look, src: WF.src, gusts: WF.gusts, at: [0, 0.25, 0.5, 0.75, 1].map(u => +WF.at(u).toFixed(2)) }, why: WXS.target ? WXS.target.why : '', line: weatherLine(WXS) } : null,
      lightAudit: () => { const o = {}; for (const k in AUD) o[k] = +(+AUD[k] || 0).toFixed(3); const wl = wheel.lit(); o.wheelBulbs = wl.bulbs; o.wheelCars = wl.cars; o.speakeasy = +speak.power().toFixed(3); return o; },
      flags: { force: [...clock.force], q: Object.fromEntries(qp), wx: clock.wx ? clock.wx.kind : null, speed: clock.speed || 1, now: clock.now(), remote: !!remoteKey, preview: !!clock.preview, keepLive: !!clock.keepLive, debug: DEBUG, readout: debugTool('readout', DEBUG), grid: GRID },
      beatLine: PT.on > 0 ? beatLine() : null, safeLine: PT.on > 0 ? safeLine() : null, safety: { mode: safety.mode, why: safety.why, k: +safety.k.toFixed(3), amp: +(safety.amp || 0).toFixed(3), full: !!safety.full, punchAt: safety.punchAt, fullAt: safety.fullAt },
      partySync: S.musicLine ? [].concat(S.musicLine()).find(l => /^party /.test(l)) || null : null,   // (NIGHT-C: the readout's party line)
      roofCrisp: roofCrispDebug(), liveCrisp: liveCrispDebug(),   // (NIGHT-C: the live windows' crisp share each)   // (NIGHT-C: the roof signs' crisp share each — 1 = at the phone's full dpr)
      heliOcc: heliOcc(), tr3bLight: { cast: false, water: true, lights: legends && legends.triLights ? (legends.triLights() || []).length : 0 } /* (ATM-A: its lights cast nothing on the city; ATM-C: their reflections on the water back) */, mothman: { ...(moth.debug() || {}), tip: mmTip ? mmTip.map(v => Math.round(v)) : null, ready: moth.ready() }, blackbird: { ...(bb.debug() || {}), strip: bbStrip(), watch: (() => { try { return JSON.parse(localStorage.getItem('na:bbwatch') || 'null'); } catch { return null; } })(), start: (kind = 'forced', dir = 1, inS = BB.tell) => { const hy = bbStrip(); return bb.start(kind, clock.now() + inS * 1000, dir, hy.y, { clipTop: hy.clip, clipBot: hy.clipBot }); } },
      heli: { planFor: seed => (sky.heliPlanFor ? sky.heliPlanFor(seed) : null), breakOn: sky.heliBreakOn(), beam: sky.heliBeam(), ms: sky.heliMs ? sky.heliMs() : null, crowd: crowdMemo ? crowdMemo.v : null, up: (() => { try { const a = sky.listen().air; return a && a.heli ? a.heli : null; } catch { return null; } })() },   // (NIGHT-C: the helicopter over a dance break + its beam's pool)
      music: S.musicLine ? [].concat(S.musicLine())[0] : null, sync: S.musicLine ? [].concat(S.musicLine())[1] || null : null, clock: S.musicLine ? [].concat(S.musicLine())[2] || null : null,       // (CITY 2.0 MUSIC: the readout's music line)
      rate: { drawn, fast: fastWhy, running }, main: { w: canvas.width, h: canvas.height, mb: +(canvas.width * canvas.height * 4 / 1e6).toFixed(2) }, bakes: baker.bakes, key: baker.key, cams: { now: camSig, baked: bakeCamShown, prev: fadeFrom >= 0 ? bakeCamPrev : null, lit: litBaker.key ? litBaker.key.includes(`|${camSig}|`) : null }, pending: baker.pending || litBaker.pending || lightKey() !== litBaker.key, bakeLeft: baker.left + litBaker.left, shown: shownAt >= 0, shownAtMs: shownAt >= 0 ? shownAt : null, tier, reveal: shownAt >= 0 ? { why: revealWhy, ms: Math.round(shownAt - t0) } : null, loadLog: { rows: LOADLOG.rows.slice(), visible: LOADLOG.visible(), open: LOADLOG.open(), lines: LOADLOG.lines(200) }, events: events.active.map(e => ({ id: e.id, lanes: e.lanes, k: +e.k.toFixed(3) })), quiet: events.quiet } : null),
    debug: () => ({ city: 2, signs: neon.debug().signs, changes: [], tier, dpr, W, H, running, layers: GROUPS.length, windows: 0, ...S, logoRect: undefined, w: LK.w, holiday: LK.holiday, rain: LK.rain, snow: LK.snow, storm: LK.storm, fog: LK.fog, cloud: LK.cloud, wind: LK.wind, live: LK.live, wxKind: LK.wxKind, moon: LK.moon, fx: fx.debug(), wfx: wfx.debug(), rainFx: rain.debug(), birds: sky.debug().birds, road: {}, air: sky.debug().air, sun: sun.debug(), skyline: skyline ? Array.from(skyline, v => Math.round(v)) : null, mem: memAll(), bakes: baker.bakes }),
    /** THE CITY's LONG NIGHT (Nov 12 night): the title going away STOPS the city AT ONCE — the frame loop + every timer (the last frame stays on
     *  screen under the 420-ms fade-out) — destroy() follows after the fade; never a frame drawn after the unmount */
    held: () => heldStart && holdOn,
    halt() { keep(); destroyed = true; stop(); clearTimeout(timerT); clearTimeout(resizeT); clearTimeout(relayT); clearTimeout(extrasT); clearInterval(watchdog); },
    destroy() {
      try { bb.destroy(); } catch { /* fine */ }
      try { moth.destroy(); } catch { /* fine */ }
      if (dress) { try { dress.destroy(); } catch { /* fine */ } }
      try { sceneHoliday.destroyLeaves(); } catch { /* fine */ }   // (FR7 FIXES C: Thanksgiving's leaf bank — its canvases freed at once)
      if (hsky && hsky.destroy) { try { hsky.destroy(); } catch { /* fine */ } }
      if (hprops && hprops.destroy) { try { hprops.destroy(); } catch { /* fine */ } }
      destroyed = true;
      try { if (window.__boot && window.__boot.gates) window.__boot.gates(null); } catch { /* fine */ }   // (CITY PART 1: this scene's gates leave the report)
      stop(); LIVE.delete(liveMe);
      clearTimeout(resizeT); clearTimeout(relayT); clearTimeout(extrasT);
      document.removeEventListener('visibilitychange', onVis);
      offLost();
      window.removeEventListener('pageshow', onShow); window.removeEventListener('focus', onFocus); window.removeEventListener('blur', onBlur); window.removeEventListener('pointerdown', onTapWake, { capture: true }); clearInterval(watchdog); clearTimeout(timerT);
      window.removeEventListener('vl-cover', onCover);
      window.removeEventListener('resize', onResize); if (boxRO) { try { boxRO.disconnect(); } catch { /* fine */ } } try { if (dprMq) dprMq.removeEventListener('change', onDpr); } catch { /* fine */ }
      if (window.visualViewport) window.visualViewport.removeEventListener('resize', onVV);
      if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', onFonts);
      baker.destroy(); litBaker.destroy(); wild.destroy(); for (const d of Object.values(dark.g)) d.cv.width = d.cv.height = 0; freeFront(); sky.destroy(); if (champ) champ.destroy(); champ = null; if (legends) legends.destroy(); snd.destroy(); roadLight.destroy(); leaves.destroy(); waterfront.destroy(); skyBeams.destroy(); strings.destroy(); speak.destroy(); centre.destroy(); neon.destroy(); water.destroy(); wheel.destroy(); beam.destroy(); boats.destroy();
      // THE CITY's LONG NIGHT (Nov 12 night — Grok's review, every item checked in the code): what the teardown missed — the GPU fireworks (their
      // context lost: fireworks.js#free) + the 2D fallback's sprites, the people's caches, the gale's sea, the raid's light, the chimneys' puffs,
      // the lit windows' sprites, the tower's, the crossing's light, the billposter's sheets + the blade's repaint, the board's cross-fade copy,
      // THE TRI-VISION's faces — every module the scene creates is destroyed here
      for (const m of [people, galeSea, raidFx, fw, fwx, chimneys, lights, towerFx, crossLit]) { try { if (m && m.destroy) m.destroy(); } catch { /* fine */ } }
      freeCanvases(tri.art, bxf.cv, sheetV, bladeV, away && away.pic); away = null; tri.art.clear(); tri.turn = null; bxf.cv = null; sheetV = bladeV = null;
      if (hazeCv) hazeCv.width = hazeCv.height = 0;
      if (haloSp) haloSp.cv.width = 0;
      still.destroy(); cabStand.destroy(); crisp.destroy(); fx.destroy(); wfx.destroy(); clouds.destroy(); rain.destroy(); waterFog.destroy(); fogD.destroy(); stormDeck.destroy(); wetGround.destroy(); glassWx.destroy(); frost.destroy(); sun.destroy(); if (bow.destroy) bow.destroy(); if (stars.destroy) stars.destroy();
      if (roStrip) { roStrip.remove(); roStrip = null; }
      if (llStrip) { llStrip.remove(); llStrip = null; }
      if (repBtn) { repBtn.remove(); repBtn = null; }
      if (reporter) { reporter.destroy(); reporter = null; }
      setTapContext(null);
      if (bench) { bench.destroy(); bench = null; } benchHook = null; benchHold = false;
      vigLayer.destroy();
      for (const c of [skyCv, skyPrev, pxCv, vignette, glow, ...sigGlow, ...Object.values(bulbGlow), canvas, quayLamps && quayLamps.cv, pierLampCv && pierLampCv.cv, ...Object.values(merged).map(m => m.cv), skyMix.cv]) if (c) { c.width = 0; c.height = 0; }
      L = null;
    },
  };
  function T0() { return isNight(DK); }
  /** every baked canvas of the scene (the city's layers + the lit windows) against the tier's one budget */
  function memAll() { const a = baker.mem(), b = litBaker.mem(), w = water.mem(), h = wheel.debug().mb + boats.debug().mb; const mm = mergedMb(), tr = canvasMb(); return { mb: +(a.mb + b.mb + w + h + mm).toFixed(2), tracked: tr.mb, canvases: tr.n, guard: memGuard, budget: a.budget, tier: a.tier, merges: fillStats.merges, layers: [...a.layers, ...b.layers, { name: 'water (the mirror, live)', dpr: 1, mb: w }, { name: 'harbor sprites (the wheel, the boats)', dpr, mb: +h.toFixed(2) }, { name: 'the merged bands (band + its lights: FILL)', dpr, mb: mm }] }; }
}
