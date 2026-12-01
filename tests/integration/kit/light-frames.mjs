// THE BOOT CLEANUP (Dec 1 2026) — THE LIGHT FRAME's judge (load-cast.mjs + the harbor `load` group): the frames a load PRESENTED → the ones lighter than
// they may be. Two rules:
//   before the reveal  the boot screen is up: the page is the boot's dark. LIGHT = the mean over DARK_MEAN, or any block (1/12 × 1/26 of the screen) over
//                      DARK_BLOCK (the unlit sign + SPEAKEASY at 32 % white stay under it)
//   from the reveal    one fade from the boot's dark to the city: LIGHT = a frame brighter than BOTH the one it came from and the one it goes to by
//                      FLASH_OVER of the mean (a flash — over the city, by day too)
/** runs in a page: base64 jpegs → [{ mean, max }] (0–255: the mean of the whole frame, its brightest block) */
export async function READ(list) {
  const out = [], GX = 12, GY = 26, cv = document.createElement('canvas'); cv.width = GX * 4; cv.height = GY * 4;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high';
  for (const b64 of list) {
    const bm = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${b64}`)).blob());
    cx.drawImage(bm, 0, 0, cv.width, cv.height);
    const d = cx.getImageData(0, 0, cv.width, cv.height).data, s = new Float64Array(GX * GY);
    let all = 0;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) { const k = (y * cv.width + x) * 4, l = 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; s[(y >> 2) * GX + (x >> 2)] += l / 16; all += l; }
    let max = 0; for (const v of s) if (v > max) max = v;
    out.push({ mean: all / (cv.width * cv.height), max });
  }
  return out;
}
export const DARK_MEAN = 26, DARK_BLOCK = 110, FLASH_OVER = 14;
/** frames [{ t, mean, max }] in order, `shown` = the reveal's ms (null = no reveal in this stretch: only the flash rule) → { light, dark, darkMax, city } */
export function lightFrames(frames, { shown = null } = {}) {
  const light = [];
  const pre = shown == null ? [] : frames.filter(f => f.t >= 0 && f.t < shown), post = shown == null ? frames : frames.filter(f => f.t >= shown);
  for (const f of pre) if (f.mean > DARK_MEAN) light.push({ ...f, why: '(the boot’s dark)' }); else if (f.max > DARK_BLOCK) light.push({ ...f, why: '(a bright block)' });
  // (a flash: over everything in the 400 ms before it AND over everything 80–1200 ms after it — the fade to a bright day only ever rises)
  for (let i = 1; i < post.length - 1; i++) {
    const f = post[i], a = post.filter(x => x.t < f.t && x.t > f.t - 400), b = post.filter(x => x.t > f.t + 30 && x.t < f.t + 1200);
    if (!a.length || !b.length) continue;
    const before = Math.max(...a.slice(0, -1).map(x => x.mean), a[0].mean), after = Math.max(...b.slice(-3).map(x => x.mean));
    if (f.mean > before + FLASH_OVER && f.mean > after + FLASH_OVER) light.push({ ...f, why: '(a flash)' });
  }
  const avg = l => (l.length ? l.reduce((s, x) => s + x.mean, 0) / l.length : 0);
  return { light, dark: avg(pre), darkMax: pre.length ? Math.max(...pre.map(f => f.max)) : 0, city: post.length ? post[post.length - 1].mean : 0 };
}
