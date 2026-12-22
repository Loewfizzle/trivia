// THE TEST BROWSER (ATM-A Group 0) — every test / shot / bench script imports puppeteer from HERE, never 'puppeteer-core' directly:
//   import puppeteer from './kit/puppeteer.mjs';
// It is puppeteer-core with ONE change: launch() adds the test flags every run needs.
//  · --mute-audio — the tests are SILENT (the owner, Oct 30: the city's sounds came out of the mini PC's TV + soundbar during a pass).
//    Web Audio still runs: the audio checks read the page's own state / analysers, never the speakers.
//  · --disable-gpu-compositing on Windows — THE 30 FPS FIX: the mini PC drives its TV at 4K / 29 Hz, and Chromium on Windows takes
//    its frame clock from the primary display's vsync EVEN HEADLESS (a plain rAF counter: 33.4-ms frames, ~28.5 fps). Software
//    compositing runs on Chromium's own 60 Hz clock (16.7-ms frames) while WebGL stays on the real GPU. Linux (the cloud) is untouched.
//    Skipped when a run asks for the GPU on purpose (--enable-gpu, GPU=1) or VSYNC=display — or a launch with { realCompositor: true }
//    (DESKTOP Group 2: the calm-load check measures FRAME PACING — software compositing adds ~30 ms of presentation a frame under 2× CPU
//    that a phone's GPU never pays; since the owner set the TV to 60 Hz (Nov 1) the real compositor is a 60-Hz clock again).
//  · --use-adapter-luid=<the real GPU> on Windows — THE GPU PIN (SHELL 2.0 B1 Group 0): booted with NO DISPLAY attached (the TV off at a
//    restart), Windows puts the "Microsoft Basic Render Driver" first; Chromium's GPU process then crashes on it ("GPU access is disabled
//    due to frequent crashes") → NO WebGL at all (SHELL 2.0 A's 18 local reds). The Radeon 780M is still there as the second adapter, so
//    the kit asks chrome://gpu once per boot for the first non-Microsoft adapter's LUID (cached in the temp folder — a LUID changes each
//    boot) and pins it. GPU_LUID=off skips it; GPU_LUID=<hi,lo> sets it. Proof: node tests/integration/gpu-check.mjs "<browser>".
import puppeteer from 'puppeteer-core';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { guardUrl } from './live-guard.mjs';
import { takeRunLock } from './run-lock.mjs';
import { noticeSeen } from './notice-seen.mjs';

//  · THE CLOUD'S WebGL (THE CLOUD'S REDS, Dec 17): on the cloud (Linux + CI: a runner with NO GPU) every browser may fall back to SwiftShader
//    for WebGL — --enable-unsafe-swiftshader. Chrome 158 allows its software WebGL only with that flag once its GPU path is off, so a runner
//    whose GPU process came up "Disabled" (GL_VENDOR = Disabled … BindToCurrentSequence failed — SIDEWAYS — THE RED CLOUD's smoke red;
//    harbor `models`' "WebGL2: false" in run 49979426854) had NO WebGL at all, by luck of the launch. Measured here (--disable-gpu = that
//    runner): no webgl2 → + the flag: "ANGLE (Google, Vulkan … SwiftShader driver)", the page's frames unchanged (harbor people 20/20, the
//    same timings as without it). NEVER --use-angle=swiftshader on the cloud: it puts the COMPOSITOR + every canvas on SwiftShader too —
//    run 49994070288: 8 drawn frames in 4 s, "the harbor baked" timeouts in 5 jobs. A no-3D launch (--disable-3d-apis) is left as it asked.
//    A GPU-PATH MEASURE ASKS { softGL: false } (THE CONFIRM, Dec 17): the vault's speed loops measure the REAL GPU path — SwiftShader is
//    the software GL a phone never runs. With the fallback the cloud's 2-core runner drew them on it ("GPU at tier 2 3×, 119 draws", 4–14
//    fps, 11–50 s a measure — Dec 16 without it: "2D at tier 2 2×, 0 draws", ~6 s) and harbor `audio` ran into its 15-min cap in all three
//    runs since (49994070288 · 50000242821 · 50055648267 — every check passed). Their speed half is skipped on CI; the rule half holds on 2D.
/** the localStorage keys THIS KIT seeds on every test page (MAGMA A + B — FREEFALL's WHAT'S NEW seen): a page's "what it stores" check leaves
 *  exactly these out (HIGH RISE — THE SECURITY PASS: highrise-play's "the only thing stored" was red on them since MAGMA A) */
export const KIT_SEEDED_KEYS = Object.freeze(['ff:new:overdrive', 'ns:wn:freefall', 'ns:notice']);
export function testArgs(args = [], o = {}) {
  const out = [...args];
  if (!out.includes('--mute-audio')) out.push('--mute-audio');
  const gpu = out.includes('--enable-gpu') || !!process.env.GPU;
  if (process.platform === 'win32' && !gpu && !o.realCompositor && process.env.VSYNC !== 'display' && !out.includes('--disable-gpu-compositing')) out.push('--disable-gpu-compositing');
  const cloud = o.cloud != null ? o.cloud : (process.platform === 'linux' && !!process.env.CI);
  if (cloud && o.softGL !== false && !out.includes('--disable-3d-apis') && !out.includes('--enable-unsafe-swiftshader')) out.push('--enable-unsafe-swiftshader');
  return out;
}

// FR6 FIXES A (G7) — THE LIVE-SITE GUARD on every page of every test browser: page.goto() of a non-local address throws unless LIVE=1
// (then it carries &test=1). Patched once on the page class (every page of every context shares it)
let guarded = false;
async function guard(browser) {
  if (guarded) return browser;
  const pages = await browser.pages(), p = pages[0] || await browser.newPage(), proto = Object.getPrototypeOf(p);
  if (!proto.__liveGuard) {
    const goto = proto.goto;
    // (MAGMA A — WHAT'S NEW, Dec 17: FREEFALL's one-time OVERDRIVE sheet opens over the game's opening on a phone that never saw it — every
    //  test phone HAS seen it (`ff:new:overdrive` · MAGMA B: the kit's `ns:wn:freefall` = whatsnew.js#WN_ID), as every test phone has met OVERCLOCK's cards (kit/oc-seen.mjs); a check of the sheet
    //  itself sets `page.__ffNew = true` before its first goto)
    // (JAYWALK's LEFTOVERS, Dec 21 — MONDAY'S NOTICE the same way, HERE, for every suite: harbor `cameras` still opened its own pages — the sheet came
    //  up ~5 s after the reveal and the pixel look read ITS words as a second copy of the city's. A check of the notice opens it directly)
    proto.goto = async function (url, o) {
      if (!this.__noticeSeen) { this.__noticeSeen = true; await noticeSeen(this); }
      if (!this.__ffNew && !this.__ffSeen) { this.__ffSeen = true; await this.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('ff:new:overdrive')) localStorage.setItem('ff:new:overdrive', '1'); if (!localStorage.getItem('ns:wn:freefall')) localStorage.setItem('ns:wn:freefall', 'magma-b'); } catch { /* fine */ } }); }
      return goto.call(this, guardUrl(url, 'a test page'), o);
    };
    proto.__liveGuard = true;
  }
  guarded = true;
  return browser;
}
// SHELL 2.0 B2 — THE DISPLAY CHECK (the owner, Nov 5 12:58 pm: NO dummy HDMI plug): a few speed checks measure the REAL compositor (the
// page's frames as a screen would show them) — with no display attached (the mini PC booted with the TV off) Windows presents through a
// display-less DWM and those frames are slow whatever the page does (B1's finding). Such a check asks displayAttached() first: attached →
// it runs exactly as before; none → it is SKIPPED with this reason (never a fail, never a silent pass), counted apart in the summary.
// DISPLAY_ATTACHED=1|0 overrides. docs/testing.md "THE GPU PIN".
export { NO_DISPLAY, displayVerdict, displayAttached } from './display.mjs';   // (its own file: no puppeteer — the unit suite imports it)

// chrome://gpu's adapter list → the LUID to pin ('hi,lo'), or null when the ACTIVE adapter is already a real GPU (or none is found).
// PURE — tests/test-browser.test.mjs feeds it the text the mini PC printed.
export function pickAdapter(text) {
  const head = String(text).split(/Optimus\s*:/)[0];         // the adapter rows come first, run together (no line breaks)
  const rows = head.split(/GPU\d+\s*:/).slice(1).map(c => {
    const v = /VENDOR\s*=\s*(0x[0-9a-f]+)/i.exec(c), l = /LUID=\{(\d+),(\d+)\}/.exec(c);
    return v && l ? { vendor: v[1].toLowerCase(), luid: l[1] + ',' + l[2], active: /\*ACTIVE\*/.test(c) } : null;
  }).filter(Boolean);
  const real = rows.find(r => r.vendor !== '0x1414');      // 0x1414 = Microsoft (Basic Render Driver / WARP)
  if (!real || rows.some(r => r.active && r.vendor !== '0x1414')) return null;
  return real.luid;
}
let luidAsk = null;
async function adapterLuid(exe) {
  const env = process.env.GPU_LUID;
  if (env === 'off' || process.platform !== 'win32' || !exe) return null;
  if (env && /^d+,d+$/.test(env)) return env;
  const boot = Math.round((Date.now() / 1000 - os.uptime()) / 120);
  const file = path.join(os.tmpdir(), 'neon-gpu-' + boot + '.json');
  try { return JSON.parse(fs.readFileSync(file, 'utf8')).luid; } catch {}
  luidAsk ||= (async () => {
    let luid = null;
    const b = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--mute-audio'] });
    try {
      const p = await b.newPage();
      await p.goto('chrome://gpu');
      for (let i = 0; i < 40 && luid === null; i++) {
        const t = await p.evaluate(() => document.querySelector('info-view')?.shadowRoot?.textContent || '');
        if (/LUID=/.test(t)) { luid = pickAdapter(t); break; }
        await new Promise(r => setTimeout(r, 100));
      }
    } finally { await b.close(); }
    try { fs.writeFileSync(file, JSON.stringify({ luid })); } catch {}
    return luid;
  })();
  return luidAsk;
}
// THE ONE-RUN LOCK (THE SMALL FIXES PASS — kit/run-lock.mjs): EVERY test browser takes the machine's lock first — { timing: true } (a speed /
// frame script) = the EXCLUSIVE kind: it waits until no other suite runs; anything else = a SUITE: it waits while a timing run holds the machine.
// Inside a timing run (its env mark) or a suite already marked, nothing more is taken.
const scriptName = () => path.basename(process.argv[1] || 'a browser script');
const launch = async (opts = {}) => {
  const { realCompositor, timing, softGL, ...rest } = opts;
  await takeRunLock({ kind: timing ? 'timing' : 'suite', label: scriptName() });
  const args = testArgs(rest.args, { realCompositor, softGL });
  if (!args.some(a => a.startsWith('--use-adapter-luid')) && !args.includes('--disable-gpu')) {
    const luid = await adapterLuid(rest.executablePath).catch(() => null);
    if (luid) {
      args.push('--use-adapter-luid=' + luid);
      // (no display → DirectComposition presents through a display-less DWM at ~20 Hz: the real compositor's frames 51 ms under 2× CPU
      //  with 8 ms of work. Without it the same page runs 15.6-ms frames — the plain swap chain, the GPU's own pace.)
      if (!args.includes('--disable-gpu-compositing') && !args.includes('--disable-direct-composition')) args.push('--disable-direct-composition');
    }
  }
  return guard(await puppeteer.launch({ ...rest, args }));
};

export default new Proxy(puppeteer, {
  get(t, k) {
    if (k === 'launch') return launch;
    const v = t[k];
    return typeof v === 'function' ? v.bind(t) : v;
  },
});
