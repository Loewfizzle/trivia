// CITY 2.0 — THE HOLIDAYS' WIRING (SCHED — FR5 C1's cut: a pure MOVE out of scene.js, no behaviour changed): the NEON sign's holiday dressing,
// the holiday sky (the witch, the bats, the ghost ship), the holiday props + the parade (each loaded lazily, in season) + holidayTick (the
// day's holiday state, the light rules, the dusk); one factory over ONE ctx of getters (+ setters) onto scene.js's own state (review-5.md C1).
import { sunTimes } from '../../core/sky.js';
import { tierVal } from '../../core/harbor-tiers.js';
import { project } from '../../core/harbor-layout.js';
import { xmasPrelude, xmasEvening } from '../../core/harbor-xmas.js';
import { legendsTonight } from '../../core/harbor-showcase.js';
import { eveningOf } from '../../core/harbor-legend.js';
import { knob } from '../../core/harbor-schedule.js';
import { litK } from '../../core/harbor-dark.js';
import { paradeWindow, paradeUnits } from '../../core/harbor-parade.js';
import { latchBig, xmasSign, xmasProm, holidayAt, halloweenPieces, dotdPieces, thanksgivingPieces, lightRules, titleHoliday } from '../../core/harbor-holiday.js';
import { cityPrefetch } from '../../audio/city-sound.js';
import { lazyImport } from '../../ui/lazy-import.js';

// (scene.js's own module-level helpers this code uses — copied)
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

/** C: scene.js's state by getters (+ a setter where this code assigns it): bakeTones, bigClock=, bigHeld=, bigRelatch=, bigWall=, cam, clock, DEBUG, destroyed, DK, dpr, dprTier, dress=, dressLoading=, duskDay=, duskH=, forceAtOf, HL=, HP=, hprops=, hpropsLoading=, hpropsMs=, HR=, HS=, HZ, L, lastSignLv=, LB, legendPow, LK, lkMs, LOADLOG, nowT, parade=, paradeLoading=, paraKey=, paraUnits=, pokeLog, propModelNow, PWQ, rects, S, signLive, snd, tier, treeHeld=, W, WF, WXS, XP=, zap */
export function createSceneHoliday(C) {
  const DRESS_COLS = { halloween: [[255, 122, 18], [155, 61, 255], [255, 122, 18], [155, 61, 255]], dotd: [[255, 166, 42], [255, 46, 151], [255, 166, 42], [255, 46, 151]], thanksgiving: [[255, 190, 58], [255, 190, 58], [255, 190, 58], [255, 190, 58]], nye: [[255, 194, 74], [255, 194, 74], [255, 194, 74], [255, 194, 74]] };   // (FR7 FIXES C — THE GOLD WEEK's tubes)
  const PINK4 = [[255, 46, 151], [255, 46, 151], [255, 46, 151], [255, 46, 151]];
  // WIN2 — THE SPIDERS' WORLD: the SPEAKEASY word's tubes in LOGO units (the sign's viewBox: -26 -30 384 …; logoRect() is the SVG's
  // rect inset 7 % / 18 %), and the letters' middles for a poke's x
  const LOGO_VB = { x: -26, y: -30, w: 384 }, LETTER_X = [32, 128, 208, 300];
  function wordLogo() {
    const rr = C.rects(); if (!rr.neon || !rr.word || !(rr.neon.w > 0)) return null;
    const svgL = rr.neon.x - rr.neon.w / 0.86 * 0.07, svgT = rr.neon.y - rr.neon.h / 0.64 * 0.18, k = (rr.neon.w / 0.86) / LOGO_VB.w;
    const lx = px => LOGO_VB.x + (px - svgL) / k, ly = py => LOGO_VB.y + (py - svgT) / k;
    return { x0: lx(rr.word.x) + 6, x1: lx(rr.word.x + rr.word.w) - 6, y: ly(rr.word.y + rr.word.h * 0.5) };
  }
  function pokeDress(ev) { if (!C.dress || !C.dress.scare) return 0; const x = ev.x != null ? ev.x : ev.letter != null ? LETTER_X[Math.max(0, Math.min(3, ev.letter | 0))] : null; const n = C.dress.scare({ kind: ev.kind || 'poke', x, k: ev.k }); C.pokeLog.push({ t: +C.nowT.toFixed(1), kind: ev.kind, x, n }); if (C.pokeLog.length > 12) C.pokeLog.shift(); return n; }
  function dressTick(t) {
    const fw = C.clock.force.has('sign-web'), fd = C.clock.force.has('sign-dotd'), ft = C.clock.force.has('sign-thanks');   // (&force=sign-thanks — the maple leaves + the gold tubes, any day)
    // (FR7 FIXES C — A SIGN FORCE ALWAYS SHOWS THE FULL LOOK: it used to fall back to the real calendar while it WAS that holiday's season — the
    //  preview link showed no leaves before ~Nov 15, a half web early in October; now the force wins, in season or not)
    const H = fw ? { id: 'halloween', phase: 'build', stage: 1, down: 0, days: 30, eve: false } : fd ? { id: 'dotd', phase: 'day', stage: 1, down: 0, days: 1, day: 0, eve: false } : ft ? { id: 'thanksgiving', phase: 'build', stage: 1, down: 0, days: 20, eve: false } : C.HS;
    const P = H === C.HS ? C.HP : H.id === 'halloween' ? { web: 1, spider: true, spider2: true } : H.id === 'thanksgiving' ? { leaves: 1, gold: true } : { sign: 1 };
    leavesTick(t, H, P);
    xsignTick();
    if (!C.dress) {
      if (!C.dressLoading && (H.id === 'halloween' || H.id === 'dotd')) { C.dressLoading = true; lazyImport(import('./signdress.js'), './signdress.js').then(m => { if (!C.destroyed) C.dress = m.createSignDress(); }).catch(e => { C.dressLoading = false; console.warn('[harbor] sign dress', e); }); }
      return;
    }
    if (C.S.dressHost) C.dress.setHost(C.S.dressHost);
    { const lv = C.signLive(); if (C.lastSignLv >= 0 && Math.abs(lv - C.lastSignLv) > 0.3) pokeDress({ kind: lv < C.lastSignLv ? 'dim' : 'flash', k: Math.min(1, 0.4 + Math.abs(lv - C.lastSignLv)) }); C.lastSignLv = lv;
      if (C.zap.flash() > 0.35) pokeDress({ kind: 'lightning', k: 0.85 }); }
    C.dress.frame({ holiday: H, pieces: P, t, motion: !!C.S.motion, tier: C.tier, dpr: C.dpr, dressDpr: tierVal('dressDpr', C.dprTier) / 10, signLit: C.signLive(), word: wordLogo(), letterCols: C.HR && C.HR.sign && H === C.HS ? DRESS_COLS[C.HR.sign] || null : null,
      dark: clamp01(1 - (C.LK.w.day || 0) - 0.5 * (C.LK.w.golden || 0)), wind: C.WXS ? C.WXS.gust || 0 : (C.LK.wind == null ? 3 : C.LK.wind) });
  }
  // FR7 FIXES C — THANKSGIVING's MAPLE LEAVES behind NEON (screens/harbor/leafbank.js — lazy: loaded in the season / by the force only; its atlas
  // after the reveal, never in THE BOOT BUDGET); the module is this closure's — destroyLeaves() frees it (scene.js#destroy: THE LONG NIGHT's RULE)
  let leaves = null, leavesLoading = false;
  function leavesTick(t, H, P) {
    const k = H && H.id === 'thanksgiving' && P ? P.leaves || 0 : 0;
    if (!leaves) {
      if (k > 0 && !leavesLoading) { leavesLoading = true; lazyImport(import('./leafbank.js'), './leafbank.js').then(m => { if (!C.destroyed) leaves = m.createLeafBank(); }).catch(e => { leavesLoading = false; console.warn('[harbor] leaf bank', e); }); }
      return;
    }
    if (C.S.dressHost) leaves.setHost(C.S.dressHost);
    leaves.frame({ k, day: 1 - clamp01(1 - (C.LK.w.day || 0) - 0.5 * (C.LK.w.golden || 0)), lit: C.signLive(), gold: !!(P && P.gold), cols: P && P.gold ? DRESS_COLS.thanksgiving : PINK4,
      dpr: tierVal('dressDpr', C.dprTier) / 10, tier: C.tier, motion: !!C.S.motion });
  }
  // THE CHRISTMAS SIGN (screens/harbor/xmas-sign.js — lazy: the season / &force=sign-xmas only, its art after the reveal): the fir bank + its C9
  // bulbs behind the whole sign, the Santa hat on the first N. &xsign=0 = off (the A/B). The bank + the hat change only off-camera
  // (xsHeld: at a load, a return, a jump of the clock — holidayTick); the lit bulbs follow the date, fading
  let xsign = null, xsignLoading = false, xsHeld = null, xsNow = null;
  const XENV = { up: false, share: 0, hat: false, day: 0, lit: 1, cols: PINK4, dpr: 2, motion: true, still: false };
  // (+ &xsign=still — no twinkle · &xsign=nohat: each piece's own A/B)
  const XS = ((typeof location !== 'undefined' && location.search.match(/[?&]xsign=(\w+)/)) || [])[1] || '', XS_OFF = XS === '0';
  function xsignTick() {
    if (XS_OFF) return;
    const F = C.clock.force.has('sign-xmas') || C.clock.force.has('xmas-peak'), up = F || !!(xsHeld && xsHeld.up);
    if (!xsign) {
      if (up && !xsignLoading) { xsignLoading = true; lazyImport(import('./xmas-sign.js'), './xmas-sign.js').then(m => { if (!C.destroyed) xsign = m.createXmasSign(); }).catch(e => { xsignLoading = false; console.warn('[harbor] christmas sign', e); }); }
      return;
    }
    if (C.S.dressHost) xsign.setHost(C.S.dressHost);
    const E = XENV;   // (one object, kept: nothing allocated in a running frame)
    E.up = up; E.share = F ? 1 : xsNow ? xsNow.share : 0; E.hat = F || !!(xsHeld && xsHeld.hat); E.day = 1 - clamp01(1 - (C.LK.w.day || 0) - 0.5 * (C.LK.w.golden || 0)); E.lit = C.signLive();
    E.cols = C.LK.holiday && C.LK.holiday.full && C.LK.holiday.id === 'nye' ? DRESS_COLS.nye : PINK4; E.dpr = tierVal('dressDpr', C.dprTier) / 10; E.motion = !!C.S.motion; E.still = XS === 'still' || C.tier === 0; if (XS === 'nohat') E.hat = false;
    xsign.frame(E);
  }
  // THE CHRISTMAS PROMENADE (screens/harbor/xmas-prom.js — lazy: the season / its forces only): the tree + its presents, the bows, the two trees' lights.
  // The big pieces change only off-camera (xpHeld: a load, a return, a jump of the clock); the evening's light is the strings' clock (core/harbor-xmas.js)
  let xprom = null, xpromLoading = false, xpHeld = null, xpNow = null, xpEv = { on: -1e9, off: null }, xpHP = null, xpGather = null;
  const XE = { L: null, prom: null, ev: null, light: null, until: 1e9, T: null, power: 1, fade: 1, tier: 2, motion: true, t: 0, wet: 0, snow: 0, dpr: 2, strings: 0, blade: null, sway: i => C.swayOf(i) }, XP_PIECES = { tree: false, bows: false, gifts: 0, lights: false };
  const xpForce = () => (C.clock.force.has('xmas-peak') ? 'peak' : C.clock.force.has('xmas-ceremony') ? 'ceremony' : C.clock.force.has('xmas-tree') ? 'tree' : null);
  /** a forced lighting's moment (s, the city clock): the tree dark a breath, then up; the first night: the crowd walks in first */
  const forcedT = F => (F === 'tree' ? C.forceAtOf('xmas-tree') + 4 : C.forceAtOf('xmas-ceremony') + 72);
  /** THE FIRST NIGHT's crowd: the lighting's moment (abs s) it gathers for | null — the season's first evening, its sky clear; a forced one walks in at once */
  const treeGather = () => (xpGatherNow = gatherNow());
  function gatherNow() {
    const lc = C.LK.local, K = knob('xmas.ceremony'), F = xpForce();
    if (F === 'ceremony') { const T = Math.round(forcedT(F)); if (!xpGather || !xpGather.quick || xpGather.T !== T) xpGather = { T, quick: true, clear: true }; return xpGather; }
    if (!lc || lc.m !== K.on[0] || lc.d !== K.on[1] || !xpHeld || !xpHeld.tree || Math.abs(xpEv.on) > 1500) { xpGather = null; return null; }
    const T = Math.round((Math.floor(C.lkMs / 1000) - xpEv.on) / 5) * 5;
    if (!xpGather || xpGather.quick || Math.abs(xpGather.T - T) > 60) {
      let clear = true;
      try { const ev = eveningOf(lc), h = C.duskH; clear = !legendsTonight(ev.y, ev.m, ev.d).some(q => Math.abs(q.h - h) * 3600 < K.clear + 240) && !(C.fwHold && C.fwHold(T - K.clear, T + 240)); } catch { /* clear */ }
      xpGather = { T, quick: false, clear };
    }
    return xpGather.clear ? xpGather : null;
  }
  const xpUp = () => !!(xpHeld && xpHeld.tree) && !C.clock.force.has('no-holiday-props');
  function xpromTick(fadeIn, lit, t) {
    const F = xpForce(), up = (F || (xpHeld && (xpHeld.tree || xpHeld.bows)) || (xpNow && xpNow.lights)) && !C.clock.force.has('no-holiday-props');
    if (!xprom) {
      if (up && !xpromLoading) { xpromLoading = true; lazyImport(import('./xmas-prom.js'), './xmas-prom.js').then(m => { if (!C.destroyed) { xprom = m.createXmasProm(); xprom.treeLight = m.treeLight; C.still.setDeco(xprom.deco); } }).catch(e => { xpromLoading = false; console.warn('[harbor] christmas promenade', e); }); }
      return;
    }
    const E = XE, Pc = XP_PIECES, nowS = C.clock.now() / 1000, dark = litK(C.DK, 'lamps');
    Pc.tree = !!(xpHeld && xpHeld.tree); Pc.bows = !!(xpHeld && xpHeld.bows); Pc.gifts = xpHeld ? xpHeld.gifts : 0; Pc.lights = !!(F || (xpNow && xpNow.lights));
    E.L = C.L; E.prom = up ? Pc : null;
    // (the evening's clock to the frame: the look's local second + the time since it was taken)
    xpEv2.off = F ? null : xpEv.off == null ? null : xpEv.off + (nowS - Math.floor(C.lkMs / 1000));
    xpEv2.on = F === 'peak' ? (dark > 0.25 ? 1e9 : -1e9) : F ? nowS - forcedT(F) : xpEv.on + (nowS - Math.floor(C.lkMs / 1000));
    E.ev = xpEv2; E.light = xprom.treeLight(xpEv2); E.until = xpEv2.on < 0 ? -xpEv2.on : 1e9;
    E.T = C.bakeTones; E.power = C.LB ? C.legendPow(C.W * 0.5, 'near', 207) : 1; E.fade = fadeIn; E.tier = C.tier; E.motion = !!C.S.motion; E.t = t; E.wet = C.WXS ? Math.max(C.WXS.wet || 0, C.clock.force.has('wet-street') ? 1 : 0) : 0; E.snow = C.snowK(); if (bladeL !== C.L || !E.blade) { bladeL = C.L; E.blade = C.blade(); } E.dpr = C.dpr;
    const want = Pc.lights && (F || C.XP.lit) ? dark * (lit > 0 ? lit : 0) : 0; E.strings += (want - E.strings) * Math.min(1, 0.016);
    if (E.strings < 0.002 && want === 0) E.strings = 0;
    xprom.frame(E);
    // (THE FIRST NIGHT's soft cheer as the star lights — the fireworks crowd's own take, fetched a minute ahead; only with the crowd, only heard live)
    const G = xpGatherNow, s = G ? nowS - G.T : -1e9;
    if (s > -60 && s < 0 && performance.now() - cheerWarm > 10000 && cityPrefetch('crowd-cheer', 0, { hold: 90000 })) cheerWarm = performance.now();
    if (s > 7 && s < 9 && cheerFor !== G.T) { cheerFor = G.T; C.snd.play('crowd-cheer', { gain: 0.4, pan: -0.05 }); }
  }
  let bladeL = null, xpGatherNow = null, cheerFor = 0, cheerWarm = -1e9;
  const xpEv2 = { on: -1e9, off: null };
  const xpromDebug = () => ({ now: xpNow, held: xpHeld, ev: { ...xpEv2 }, gather: treeGather(), ...(xprom ? xprom.debug() : {}) });
  function destroyLeaves() { if (xprom) { try { C.still.setDeco(null); xprom.destroy(); } catch { /* fine */ } } xprom = null; xpromLoading = false; if (leaves) { try { leaves.destroy(); } catch { /* fine */ } } leaves = null; leavesLoading = false; if (xsign) { try { xsign.destroy(); } catch { /* fine */ } } xsign = null; xsignLoading = false; }
  /** THE CHRISTMAS SIGN: the hat cut out of the weather's overlay on the tubes (glasswx.js) — null when no hat is up */
  const hatCut = (x, nr) => { if (xsign) xsign.cutHat(x, nr); };
  const xsignDebug = () => (xsign ? xsign.debug() : null);
  const leavesDebug = () => (leaves ? leaves.debug() : null);
  const dressDebug = () => (C.dress ? C.dress.debug() : null);
  const hskyWanted = () => C.HS.id === 'halloween' || C.clock.force.has('ghost-ship') || C.clock.force.has('witch') || C.clock.force.has('bats');
  // (11a-2 — THE WITCH WAS CHOPPY (the owner's phone): LK.local carries WHOLE seconds, refreshed only with the look — her pass (+ the ghost
  // ship's) read from it jumped ~40–120 pt at a time. The sky's holiday pieces get the local time to the millisecond: the look's local
  // second + the time since it was taken)
  const fineLocal = () => { const lc = C.LK.local; if (!lc) return lc; return { ...lc, s: lc.s + (C.clock.now() - Math.floor(C.lkMs / 1000) * 1000) / 1000 }; };
  const hskyEnv = o => ({ L: C.L, W: C.W, HZ: C.HZ, dpr: C.dpr, lc: fineLocal(), nowS: C.clock.now() / 1000, motion: C.S.motion, tier: C.tier, hp: C.HP, dusk: C.duskH, force: C.clock.force, forceAt: C.forceAtOf, play: C.S.motion ? C.snd.play : null, dark: clamp01((C.LK.w.night || 0) + (C.LK.w.late || 0) + 0.6 * (C.LK.w.dusk || 0)), ...o });
  const hpropsEnv = (fadeIn, lit, mon) => { const wd = C.LK.windDir == null ? 250 : C.LK.windDir; return { L: C.L, HS: C.HS, HP: C.HP, tree: !!C.treeHeld, T: C.bakeTones, dark: litK(C.DK, 'lamps') * (lit > 0 ? 1 : 0.3) * C.PWQ /* (C4c: the lamps' light painted into the props dies with the drain) */, t: performance.now() / 1000, ms: C.clock.now(), motion: C.S.motion, tier: C.tier, dpr: C.dpr, fade: fadeIn,
    wind: C.WF.v(0.5), gust: C.WXS ? C.WXS.gust || 0 : 0, power: C.LB ? C.legendPow(C.W * 0.3, 'near', 211) : 1, monarchAt: mon ? C.forceAtOf('monarchs') * 1000 : null,
    propModel: C.propModelNow() /* (C4c: THE HARVEST DISPLAY's 3D model test — &prop=model + its panel row) */ }; };
  function paradeItems(fadeIn) {
    if (!C.L || !C.bakeTones || C.clock.force.has('no-holiday-props')) return [];
    const nowS = C.clock.now() / 1000, fp = C.clock.force.has('parade'), w = paradeWindow(nowS, { off: C.LK.local ? C.LK.local.off : 0, forceAt: fp ? C.forceAtOf('parade') : null });
    if (!w || nowS < w.T0 - 5) return [];
    if (!C.parade) { if (!C.paradeLoading) { C.paradeLoading = true; lazyImport(import('./parade.js'), './parade.js').then(m => { if (!C.destroyed) C.parade = m.createParade(); }).catch(e => { C.paradeLoading = false; console.warn('[harbor] parade', e); }); } return []; }
    const k = `${Math.round(w.T0)}`; if (k !== C.paraKey) { C.paraKey = k; C.paraUnits = paradeUnits(w); }
    const wd = C.LK.windDir == null ? 250 : C.LK.windDir;
    return C.parade.items({ L: C.L, w, units: C.paraUnits, x0: C.L.speakeasy ? C.L.speakeasy.x1 - 2.6 : -20, t: nowS, T: C.bakeTones, dark: litK(C.DK, 'lamps'), dpr: C.dpr, fade: fadeIn,
      wind: C.WF.v(0.5), gust: C.WXS ? C.WXS.gust || 0 : 0 });
  }
  /** the parade for the sounds: { units: [{ kind, i, x (0..1 of the screen: its middle) }] } | null */
  function paraSound() {
    if (!C.paraUnits || !C.L) return null;
    const nowS = C.clock.now() / 1000, x0 = C.L.speakeasy ? C.L.speakeasy.x1 - 2.6 : -20, out = [];
    for (const u of C.paraUnits) { if (u.t > nowS) break; const head = x0 + (nowS - u.t) * 0.78, mid = head - u.len / 2; const [sx] = project(C.cam, mid, 0, 56.2); if (sx < -0.4 * C.W || sx > 1.4 * C.W) continue; out.push({ kind: u.kind, i: u.i, x: sx / C.W }); }
    return out.length ? { units: out } : null;
  }
  /** WIN — the holiday's big set pieces on a pass, z-sorted with the walkers (people.js's extras) → [{ z, draw(c) }] */
  const hpropsItems = (pass, fadeIn, lit) => { const a = hpItems(pass, fadeIn, lit); return xprom && pass === 'near' && !C.clock.force.has('no-holiday-props') ? a.concat(xprom.items()) : a; };
  const hpItems = (pass, fadeIn, lit) => (C.hprops && (C.HS.id || C.treeHeld || (C.HP && (C.HP.giant || C.HP.bigs))) && !C.clock.force.has('no-holiday-props') && C.bakeTones && C.L ? C.hprops.items(pass, hpropsEnv(fadeIn, lit, false)) : []);
  function hpropsDraw(c, pass, fadeIn, lit) {
    if (pass === 'ground') { xpromTick(fadeIn, lit, performance.now() / 1000); if (xprom && fadeIn > 0) { xprom.ground(c); xprom.lights(c, 'ground'); } } else if (pass === 'top' && xprom && fadeIn > 0) xprom.lights(c, 'top');   // (THE CHRISTMAS PROMENADE: the pool + the crabapple's lights under the people, the maple's over them)
    const mon = C.clock.force.has('monarchs');
    if (!C.hprops) {
      if (!C.hpropsLoading && (C.HS.id || mon || C.treeHeld)) { C.hpropsLoading = true; lazyImport(import('./holidayprops.js'), './holidayprops.js').then(m => { if (C.destroyed) return; C.hprops = m.createHolidayProps(); if (C.hprops.onHarvestModel) C.hprops.onHarvestModel(e => C.LOADLOG.add('note', `THE HARVEST MODEL (&prop=model): ${e.state}${e.why ? ` — ${e.why}` : ''}${e.ms ? ` (${e.ms} ms)` : ''}`)); }).catch(e => { C.hpropsLoading = false; console.warn('[harbor] holiday props', e); }); }
      return;
    }
    if ((!C.HS.id && !mon) || C.clock.force.has('no-holiday-props') || !C.bakeTones || !C.L) return;
    const t0 = C.DEBUG ? performance.now() : 0;
    C.hprops.draw(c, pass, hpropsEnv(fadeIn, lit, mon));
    if (C.DEBUG) { const d = performance.now() - t0; C.hpropsMs = C.hpropsMs * 0.97 + d * 0.03 * 3; if (typeof window !== 'undefined') { window.__hpropsMs = +(C.hpropsMs / 3).toFixed(3); window.__hprops = C.hprops; const b = window.__hpropsLog || (window.__hpropsLog = []); if (pass === 'ground') b.push(d); else if (b.length) b[b.length - 1] += d; if (b.length > 900) b.splice(0, 300); } }
  }
  function holidayTick() {
    const lc = C.LK.local;
    C.HS = holidayAt(lc);
    const hr = lc ? lc.h + lc.mi / 60 + (lc.s || 0) / 3600 : 12;
    if (lc && C.duskDay !== `${lc.y}-${lc.m}-${lc.d}`) { C.duskDay = `${lc.y}-${lc.m}-${lc.d}`; try { const st = sunTimes(C.clock.now(), C.clock.tz, C.LK.lat, C.LK.lon); if (st.set) C.duskH = ((((st.set + lc.off * 60000) / 3.6e6) % 24) + 24) % 24; } catch { /* the default */ } }
    const hp = C.HS.id === 'halloween' ? halloweenPieces(C.HS, { hour: hr, giant: C.clock.force.has('giant') }) : C.HS.id === 'dotd' ? dotdPieces(C.HS, { hour: hr, dusk: C.duskH }) : C.HS.id === 'thanksgiving' ? thanksgivingPieces(C.HS, { hour: hr }) : null;
    // (11a-2 — BIG PIECES CHANGE OFF-CAMERA (core/harbor-holiday.js#latchBig): the giant + the big set pieces only change at a load, a return
    // from the background or a jump of the clock (a preview, the panel) — never on screen)
    { const nowMs = C.clock.now(), wall = performance.now(); if (C.bigClock != null && Math.abs((nowMs - C.bigClock) - (wall - C.bigWall)) > 90e3) C.bigRelatch = true; C.bigClock = nowMs; C.bigWall = wall; }
    C.XP = xmasPrelude(lc, { dusk: C.duskH });
    if (C.clock.force.has('xmas-lights')) C.XP = { ...C.XP, lights: 1, lit: true };
    if (C.clock.force.has('shoppers')) C.XP = { ...C.XP, rush: 1 };
    if (C.treeHeld == null || C.bigRelatch) C.treeHeld = !!(C.XP.tree || C.clock.force.has('treestand'));
    if (C.clock.force.has('treestand')) C.treeHeld = true;
    xsNow = xmasSign(lc);
    if (lc && (xsHeld == null || C.bigRelatch)) xsHeld = { up: !!xsNow, hat: !!(xsNow && xsNow.hat) };
    // THE CHRISTMAS PROMENADE: the evening's clock (the strings' own), the pieces (the tree, the bows, the presents: latched), the wheel, the tagline
    { const F = xpForce(); xpNow = xmasProm(lc); xpEv = xmasEvening(lc, C.duskH);
      if (F) xpHeld = { tree: true, bows: true, gifts: F === 'peak' ? 12 : xpNow && xpNow.gifts ? xpNow.gifts : 2, forced: true };
      else if (lc && (xpHeld == null || xpHeld.forced || C.bigRelatch)) xpHeld = xpNow && (xpNow.tree || xpNow.bows) ? { tree: xpNow.tree, bows: xpNow.bows, gifts: xpNow.gifts } : { tree: false, bows: false, gifts: 0 };
      C.LK.xtag = F === 'peak' ? 'MERRY CHRISTMAS EVE.' : xpNow ? xpNow.tag : null; }
    { const r = latchBig(C.bigHeld, hp, C.bigRelatch); C.HP = r.pieces; C.bigHeld = r.held; C.bigRelatch = false; }
    // (THE SOLIDS read the tree through the pieces — one object kept while nothing changes: the walkers' plans never re-flow for nothing)
    if (xpUp()) { if (!C.HP && xpHP && xpHP.xtree === xpHeld.gifts) C.HP = xpHP; else { const o = { ...(C.HP || {}), xtree: xpHeld.gifts }; if (!C.HP) xpHP = o; C.HP = o; } }
    if (C.L && C.L.cart) C.L.cart.cider = !!(C.HP && C.HP.cider);   // (11a-2: the chestnut cart's HOT CIDER board through the Thanksgiving build-up)
    C.HR = lightRules(C.HS, { hour: hr, dark: clamp01((C.LK.w.night || 0) + (C.LK.w.late || 0) + 0.5 * (C.LK.w.dusk || 0)) });
    if (!C.HR.wheel && ((xpNow && xpNow.wheel) || xpForce())) C.HR.wheel = 'christmas';   // (THE WHEEL as a giant ornament: red · green · gold)
    if (!C.HR.strings && C.XP.lit) C.HR.strings = 'christmas';   // (11a-2: the roof's café lights in Christmas colours with the first strings)
    // (City 2.0 owns Halloween + Day of the Dead: the district's Halloween — its witch, bats + rooftop pumpkin — never runs here; the
    // title's sign dressing reads City 2.0's calendar through look())
    // (11a-2: + THANKSGIVING — City 1.0's calendar keeps it 'full' Wed → Fri: the Harbor's sign was amber on Black Friday)
    if (C.LK.holiday && (C.LK.holiday.id === 'halloween' || C.LK.holiday.id === 'thanksgiving')) C.LK.holiday = null;
    C.LK.c2holiday = titleHoliday(C.HS);
    // (FR7 FIXES C: &force=sign-thanks = the FULL look — the gold tubes too, any day)
    if (C.clock.force.has('sign-thanks')) { C.LK.c2holiday = { id: 'thanksgiving', full: true, k: 1, c2: true }; C.HR = { ...C.HR, sign: 'thanksgiving', signLight: '#ffc23a' }; }
    // (the windows' scenes plan by the hour: they read the DAY's stage — noon's — so a plan never shifts mid-hour; eve flips once)
    if (C.HS.id && lc) { const hd = holidayAt({ y: lc.y, m: lc.m, d: lc.d, h: 12, mi: 0 }), pd = hd.id === 'halloween' ? halloweenPieces(hd) : null;
      C.HL = { id: C.HS.id, stage: Math.round((hd.id === C.HS.id ? hd.stage : C.HS.stage) * 100) / 100, eve: !!C.HS.eve, w: pd ? Math.round(pd.windows * 10) / 10 : 1, ofrendas: C.HP && C.HP.ofrendas != null ? C.HP.ofrendas : 0 };
      if (C.HS.id === 'halloween' && C.HS.eve) C.HL.w = 1; } else C.HL = null;
  }
  return { treeGather, xpUp, xpromDebug, destroyLeaves, leavesDebug, xsignDebug, hatCut, dressDebug, dressTick, holidayTick, hpropsDraw, hpropsItems, hskyEnv, hskyWanted, paraSound, paradeItems, pokeDress };
}
