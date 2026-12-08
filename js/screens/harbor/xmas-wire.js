// THE CHRISTMAS WIRING (THE BOOT CLEANUP, Dec 1 2026 — out of scene-holiday.js, so out of the boot; the inbox, Nov 30 9:15 am): the sign's dressing + the
// promenade's, frame by frame. LAZY with their two modules (scene-holiday.js#xmasLoad — the season / a force only). C = scene-holiday's ctx; H = its held
// pieces, by getters: xsHeld, xsNow, xpHeld, xpNow, xpEv, xrNow, xpForce(), DRESS_COLS, PINK4. The rules (core/harbor-holiday.js, harbor-xmas.js) stay where they were.
import { knob } from '../../core/harbor-schedule.js';
import { legendsTonight } from '../../core/harbor-showcase.js';
import { eveningOf } from '../../core/harbor-legend.js';
import { tierVal } from '../../core/harbor-tiers.js';
import { litK } from '../../core/harbor-dark.js';
import { cityPrefetch } from '../../audio/city-sound.js';

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

export function createXmasWire(C, H, Msign, Mprom) {
  // THE CHRISTMAS SIGN (screens/harbor/xmas-sign.js — lazy: the season / &force=sign-xmas only, its art after the reveal): the fir bank + its C9
  // bulbs behind the whole sign, the Santa hat on the first N. &xsign=0 = off (the A/B). The bank + the hat change only off-camera
  // (H.xsHeld: at a load, a return, a jump of the clock — holidayTick); the lit bulbs follow the date, fading
  const xsign = Msign.createXmasSign();
  const XENV = { up: false, share: 0, hat: false, day: 0, lit: 1, cols: H.PINK4, dpr: 2, motion: true, still: false };
  // (+ &xsign=still — no twinkle · &xsign=nohat: each piece's own A/B)
  const XS = ((typeof location !== 'undefined' && location.search.match(/[?&]xsign=(\w+)/)) || [])[1] || '', XS_OFF = XS === '0';
  function xsignTick() {
    if (XS_OFF) return;
    const F = C.clock.force.has('sign-xmas') || C.clock.force.has('xmas-peak'), up = F || !!(H.xsHeld && H.xsHeld.up);
    if (C.S.dressHost) xsign.setHost(C.S.dressHost);
    const E = XENV;   // (one object, kept: nothing allocated in a running frame)
    E.up = up; E.share = F ? 1 : H.xsNow ? H.xsNow.share : 0; E.hat = F || !!(H.xsHeld && H.xsHeld.hat); E.day = 1 - clamp01(1 - (C.LK.w.day || 0) - 0.5 * (C.LK.w.golden || 0)); E.lit = C.signLive();
    E.cols = C.LK.holiday && C.LK.holiday.full && C.LK.holiday.id === 'nye' ? H.DRESS_COLS.nye : H.PINK4; E.dpr = tierVal('dressDpr', C.dprTier) / 10; E.motion = !!C.S.motion; E.still = XS === 'still' || C.tier === 0; if (XS === 'nohat') E.hat = false;
    xsign.frame(E);
  }
  // THE CHRISTMAS PROMENADE (screens/harbor/xmas-prom.js — lazy: the season / its forces only): the tree + its presents, the bows, the two trees' lights.
  // The big pieces change only off-camera (H.xpHeld: a load, a return, a jump of the clock); the evening's light is the strings' clock (core/harbor-xmas.js)
  const xprom = Mprom.createXmasProm(); xprom.treeLight = Mprom.treeLight; C.still.setDeco(xprom.deco);
  let xpGather = null;
  const XE = { L: null, prom: null, ev: null, light: null, until: 1e9, T: null, power: 1, fade: 1, tier: 2, motion: true, t: 0, wet: 0, snow: 0, dpr: 2, strings: 0, share: 1, fadeS: knob('xmas.ramp').fadeS, blade: null, sway: i => C.swayOf(i) }, XP_PIECES = { tree: false, bows: false, gifts: 0, lights: false };
  /** a forced lighting's moment (s, the city clock): the tree dark a breath, then up; the first night: the crowd walks in first */
  const forcedT = F => (F === 'tree' ? C.forceAtOf('xmas-tree') + 4 : C.forceAtOf('xmas-ceremony') + 72);
  /** THE FIRST NIGHT's crowd: the lighting's moment (abs s) it gathers for | null — the season's first evening, its sky clear; a forced one walks in at once */
  const treeGather = () => (xpGatherNow = gatherNow());
  function gatherNow() {
    const lc = C.LK.local, K = knob('xmas.ceremony'), F = H.xpForce();
    if (F === 'ceremony') { const T = Math.round(forcedT(F)); if (!xpGather || !xpGather.quick || xpGather.T !== T) xpGather = { T, quick: true, clear: true }; return xpGather; }
    if (!lc || lc.m !== K.on[0] || lc.d !== K.on[1] || !H.xpHeld || !H.xpHeld.tree || Math.abs(H.xpEv.on) > 1500) { xpGather = null; return null; }
    const T = Math.round((Math.floor(C.lkMs / 1000) - H.xpEv.on) / 5) * 5;
    if (!xpGather || xpGather.quick || Math.abs(xpGather.T - T) > 60) {
      let clear = true;
      try { const ev = eveningOf(lc), h = C.duskH; clear = !legendsTonight(ev.y, ev.m, ev.d).some(q => Math.abs(q.h - h) * 3600 < K.clear + 240) && !(C.fwHold && C.fwHold(T - K.clear, T + 240)); } catch { /* clear */ }
      xpGather = { T, quick: false, clear };
    }
    return xpGather.clear ? xpGather : null;
  }
  function xpromTick(fadeIn, lit, t) {
    const F = H.xpForce(), up = (F || (H.xpHeld && (H.xpHeld.tree || H.xpHeld.bows)) || (H.xpNow && H.xpNow.lights)) && !C.clock.force.has('no-holiday-props');
    const E = XE, Pc = XP_PIECES, nowS = C.clock.now() / 1000, dark = litK(C.DK, 'lamps');
    Pc.tree = !!(H.xpHeld && H.xpHeld.tree); Pc.bows = !!(H.xpHeld && H.xpHeld.bows); Pc.gifts = H.xpHeld ? H.xpHeld.gifts : 0; Pc.lights = !!(F || (H.xpNow && H.xpNow.lights));
    E.L = C.L; E.prom = up ? Pc : null;
    E.share = F ? 1 : H.xrNow ? H.xrNow.share : 1;   // (THE CHRISTMAS RAMP: the two trees' lights, bottom-up, with the sign's bulbs; a force = the full look)
    // (the evening's clock to the frame: the look's local second + the time since it was taken)
    xpEv2.off = F ? null : H.xpEv.off == null ? null : H.xpEv.off + (nowS - Math.floor(C.lkMs / 1000));
    xpEv2.on = F === 'peak' ? (dark > 0.25 ? 1e9 : -1e9) : F ? nowS - forcedT(F) : H.xpEv.on + (nowS - Math.floor(C.lkMs / 1000));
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
  const xpromDebug = () => ({ now: H.xpNow, held: H.xpHeld, ev: { ...xpEv2 }, gather: treeGather(), ...xprom.debug() });
  return {
    xsignTick, xpromTick, treeGather, items: () => xprom.items(), ground: c => xprom.ground(c), lights: (c, pass) => xprom.lights(c, pass),
    /** THE CHRISTMAS SIGN: the hat cut out of the weather's overlay on the tubes (glasswx.js) */
    hatCut: (x, nr) => xsign.cutHat(x, nr),
    xsignDebug: () => xsign.debug(), xpromDebug,
    /** THE SCHOOL-BOOK FIX: the promenade's Christmas pictures in (a return's held picture waits for them) */
    backReady: () => xprom.backReady(),
    destroy() { try { C.still.setDeco(null); xprom.destroy(); } catch { /* fine */ } try { xsign.destroy(); } catch { /* fine */ } },
  };
}
