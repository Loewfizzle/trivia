// REAL WEBKIT TOUCH (THE STEERING HOTFIX, Dec 10) — Playwright's WebKit as an iPhone (isMobile + hasTouch) with REAL multi-touch HOLDS.
// Playwright's own API only TAPS (touchscreen.tap = Input.dispatchTapEvent); its WebKit build's protocol also carries
// Input.dispatchTouchEvent (touchStart / touchMove / touchEnd / touchCancel with touch points) — the engine's own touch path: the touch
// events AND the pointer events WebKit makes from them (implicit capture, got / lostpointercapture, the order) — never a synthetic event.
// The library runs its driver IN THIS PROCESS, so the raw touchscreen's tap() is borrowed: while a plan is queued, the next
// page.touchscreen.tap() sends that plan's touch event instead (the page's own session, its own progress).
//   const W = await wkTouch();              → null when WebKit isn't installed (~/wk — the cloud has none: the caller skips, says so)
//   const { page, close } = await W.phone(url);   // iPhone 13: 390 × 664, DPR 3, isMobile, hasTouch
//   await W.touch(page, 'touchStart', [{ id: 1, x: 80, y: 600 }]);   // every finger on the glass now, in each event
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { guardUrl } from './live-guard.mjs';

export async function wkTouch() {
  const at = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
  if (!existsSync(at)) return null;
  const { webkit, devices } = await import(pathToFileURL(at).href);
  const req = createRequire(at);
  // (the package's export map hides lib/: the file by its path — the SAME module instance the driver loaded, one require cache)
  const core = join(dirname(req.resolve('playwright-core/package.json')), 'lib', 'server', 'webkit', 'wkInput.js');
  const wkInput = req(core);
  const Raw = wkInput.RawTouchscreenImpl;
  if (!Raw.__planned) {
    const tap0 = Raw.prototype.tap;
    Raw.prototype.tap = async function (progress, x, y, modifiers) {
      const plan = Raw.__plan.shift();
      if (!plan) return tap0.call(this, progress, x, y, modifiers);
      await progress.race(this._pageProxySession.send('Input.dispatchTouchEvent', plan));
    };
    Raw.__plan = []; Raw.__planned = true;
  }
  const browser = await webkit.launch();
  return {
    devices,
    async phone(url, o = {}) {
      guardUrl(url);
      const ctx = await browser.newContext({ ...devices[o.device || 'iPhone 13'], ...(o.ua ? { userAgent: o.ua } : {}), serviceWorkers: 'block' });   // (o.ua: the device's own UA says iOS 15.0 — under the app's SUPPORTED FLOOR (15.4): the app's own boot shows "too old"; the engine is current)
      const page = await ctx.newPage();
      if (o.init) await page.addInitScript(o.init, o.initArg);
      await page.goto(url, { waitUntil: 'load' });
      return { page, ctx, close: () => ctx.close() };
    },
    /** one REAL touch event: `type` touchStart | touchMove | touchEnd | touchCancel; `points` = the fingers it names ({ id, x, y }) */
    async touch(page, type, points) {
      Raw.__plan.push({ type, modifiers: 0, touchPoints: points.map(p => ({ id: p.id, x: Math.round(p.x), y: Math.round(p.y) })) });
      await page.touchscreen.tap(0, 0);
    },
    close: () => browser.close(),
  };
}
