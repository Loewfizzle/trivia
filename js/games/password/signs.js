// THE PASSWORD — THE WRITING ON THE SHRINE'S POSTS (THE JAPANESE MORNING — the owner, Dec 27; docs/password.md). The left post = the RUN's own day in
// the Japanese calendar (never the phone's clock): 令和 + year + 年 + month + 月 + day + 日; the right post, always: 奉納 今日の合言葉. The signs are
// one atlas (art.js#SIGNS — scripts/password-pack/signs.py: brushed, bent round the post, a little worn, the ink's alpha in the picture), drawn
// ONCE on one canvas in the gate's own layer (scene.js), source-over.
//   dateSigns(day) → the left post's line ('' = not a day)   columnFit(n, foot) → { y, step, k }   writePosts(g, img, day, { y, step, k }, px)
import { SIGNS, PIC_W } from './art.js';

export const RIGHT_POST = '奉納　今日の合言葉';
export const MOST_SIGNS = 12;   // (令和十一年十二月三十一日 — the longest line until 令和二十一年)
const DIGIT = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
/** PURE: 1–99 in Japanese numbers: 1 一 · 10 十 · 11 十一 · 20 二十 · 28 二十八 */
export const kanji = n => (n < 10 ? DIGIT[n] : `${n < 20 ? '' : DIGIT[Math.floor(n / 10)]}十${DIGIT[n % 10]}`);
/** PURE: a run's day ('d20261228' / '2026-12-28') → 令和八年十二月二十八日 (the Reiwa years: 2019 = 1) */
export function dateSigns(day) {
  const m = /(\d{4})-?(\d{2})-?(\d{2})/.exec(String(day || ''));
  if (!m) return '';
  const y = +m[1] - 2018, mo = +m[2], d = +m[3];
  if (y < 1 || y > 99 || mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  return `令和${kanji(y)}年${kanji(mo)}月${kanji(d)}日`;
}

// the posts, in the painting's px: their width at a height (measured on the gate; they narrow a little downward), the first sign's middle + the step
export const POSTS = Object.freeze({ left: y => 106.9 - 0.00643 * y, right: y => 108.3 - 0.0043 * y, y: 655, step: 88, least: 360, clear: 85 });
/** PURE: where the columns stand when the longer one has `n` signs + the post is seen down to `foot` (the key tray, picture px): on a short page they
 *  start higher, then close up → { y, step, k } (k = the signs' size, 1 = the approved screen's) */
export function columnFit(n, foot) {
  const { y: y0, step: s0, least, clear } = POSTS, end = foot - clear, m = Math.max(1, n - 1);
  const y = Math.max(least, Math.min(y0, end - m * s0)), step = Math.min(s0, Math.max(20, (end - y) / m));
  return { y, step, k: step / s0 };
}
/** both columns onto a canvas context: `px` = canvas px a picture px, `top` = the picture row at the canvas's top */
export function writePosts(g, img, day, { y, step, k }, px, top) {
  const { cell, per, signs } = SIGNS;
  g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high';
  const column = (text, right) => [...text].forEach((ch, i) => {
    const at = signs.indexOf(ch);
    if (at < 0) return;   // (the wide space on the right post)
    const cy = y + i * step, w = (right ? POSTS.right : POSTS.left)(cy), d = w * k, cx = right ? PIC_W - w / 2 : w / 2;
    g.drawImage(img, (at % per) * cell, Math.floor(at / per) * cell, cell, cell, (cx - d / 2) * px, (cy - d / 2 - top) * px, d * px, d * px);
  });
  column(dateSigns(day), false); column(RIGHT_POST, true);
}
