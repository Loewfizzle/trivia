// BOT BLITZ — THE ONE PICTURE OF SIGNS (docs/botblitz.md "THE SIGNS"): the numerals + − × ÷, the two gun cards (a big silhouette + the gun's name), the four
// specials' icons — painted once by the phone, R = the sign, G = the sign with its outline, B = with a thin one (the numbers + the guns on steel). The gates (gates.js) and the numbers over the enemies (labels.js) share it.
import * as THREE from 'three';
import { SAVE } from './tuning.js';

export const SIGNS = '0123456789+−×÷';
export const CW = 128, CH = 192, CAP = 128, SIZE = 1024, TALL = 1648;
/** the cards: 480 × 320 · the icons: 240 × 240 — [u, v, w, h] of the picture */
const CARD_Y = 448, ICON_Y = 776;
export const cardCell = level => [(level - 1) * 512 / SIZE + 16 / SIZE, CARD_Y / TALL, 480 / SIZE, 320 / TALL];
/** the word MORE ("+15 MORE"): on the signs' second row, after the ÷ */
export const MORE = [(6 * CW + 4) / SIZE, (CH + 32 + 16) / TALL, (2 * CW - 8) / SIZE, CH / TALL], MORE_W = 236;
/** the last row: BOTS (P3C: what comes or goes always says so) · the comma ("4,650") */
const WORD_Y = 1048;
export const BOTS = [4 / SIZE, WORD_Y / TALL, (3 * CW - 8) / SIZE, CH / TALL], BOTS_W = 330, COMMA = 14;
/** the ? beside the sign of a number that is not set yet (P4K: a sign alone looked unfinished): a row of its own */
export const ASK = 15; const ASK_Y = 1440;
/** THE SMALL LINE UNDER THE COUNT (P4B; P4C: THE WARNING's words, danger.js#LINE's order) — each its own words on a solid plate, on the word row's free half + under it: [u, v, w, h], w : h */
const LINE_W = 496, LINE_H = 88, SAY = ['DON\u2019T GET HIT!', `SAFE AT ${SAVE.need} BOTS`, 'NO SAVES LEFT', ...Array.from({ length: SAVE.most }, (_, i) => `${i + 1} SAVE${i ? 'S' : ''} LEFT`)], sayAt = i => (i < 2 ? [4 * CW + 8, WORD_Y + 2 + i * 98] : [(i % 2) * 512 + 8, WORD_Y + 2 + (i >> 1) * 98 + 98]);
export const LINES = SAY.map((_, i) => { const [x, y] = sayAt(i); return [x / SIZE, y / TALL, LINE_W / SIZE, LINE_H / TALL]; }), LINE_K = LINE_W / LINE_H;
export const iconCell = s => [((s - 1) * 256 + 8) / SIZE, ICON_Y / TALL, 240 / SIZE, 240 / TALL];

const poly = (c, ...pts) => { c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); };
/** the silhouettes, muzzle to the right, in 480 × 200 */
const ART = {
  1(c) { // THE RIFLE: a stock, a deep body, a magazine, a long barrel, a sight
    poly(c, 14, 62, 118, 56, 118, 112, 62, 122, 14, 152); poly(c, 108, 42, 330, 42, 330, 104, 108, 104); poly(c, 318, 56, 468, 56, 468, 86, 318, 86); poly(c, 424, 44, 446, 44, 446, 98, 424, 98);
    poly(c, 132, 98, 178, 98, 160, 176, 112, 176); poly(c, 214, 98, 272, 98, 296, 178, 236, 178); poly(c, 170, 12, 286, 12, 286, 32, 262, 48, 194, 48, 170, 32);
  },
  2(c) { // THE MINIGUN: a big drum, a grip, a ring of barrels
    poly(c, 20, 66, 60, 40, 176, 40, 200, 66, 200, 138, 176, 164, 60, 164, 20, 138); poly(c, 190, 78, 214, 78, 214, 126, 190, 126);
    for (const y of [44, 72, 100, 128]) poly(c, 208, y, 466, y, 466, y + 20, 208, y + 20);
    poly(c, 232, 34, 262, 34, 262, 158, 232, 158); poly(c, 412, 34, 440, 34, 440, 158, 412, 158); poly(c, 84, 8, 152, 8, 152, 26, 134, 26, 134, 46, 102, 46, 102, 26, 84, 26); poly(c, 84, 158, 130, 158, 118, 196, 72, 196);
  },
};
const ICON = {
  1(c) { poly(c, 206, 34, 196, 104, 128, 172, 68, 112, 136, 44); poly(c, 92, 78, 40, 92, 24, 132, 72, 122); poly(c, 162, 148, 148, 200, 108, 216, 118, 168); poly(c, 60, 138, 102, 180, 44, 196); },                 // a rocket
  2(c) { poly(c, 120, 18, 206, 48, 206, 122, 176, 184, 120, 222, 64, 184, 34, 122, 34, 48); },                                                                                                                   // the shield
  4(c) { // MEGA BOT: wide shoulders, a head with one eye, two heavy fists, the cannon over his right shoulder
    poly(c, 92, 84, 92, 56, 106, 42, 134, 42, 148, 56, 148, 84); poly(c, 72, 92, 168, 92, 160, 158, 140, 172, 100, 172, 80, 158); poly(c, 14, 92, 60, 84, 60, 132, 52, 138, 52, 184, 14, 184, 8, 140); poly(c, 226, 92, 180, 84, 180, 132, 188, 138, 188, 184, 226, 184, 232, 140);
    poly(c, 78, 182, 112, 182, 112, 226, 66, 226); poly(c, 162, 182, 128, 182, 128, 226, 174, 226); poly(c, 168, 18, 214, 18, 214, 70, 168, 70); },
  3(c) { poly(c, 138, 16, 52, 134, 110, 134, 88, 224, 190, 96, 128, 96, 168, 16); },                                                                                                                           // the arc
};

/** how wide the word BOTS is at the numerals' own height */
export const BOTS_AT = { w: BOTS_W };
let made = null;
/** the picture (made once a page) → { t, adv: the signs' widths, cell(i) } */
export function signAtlas() { return made || (made = paint()); }
async function paint() {
  try { await Promise.race([document.fonts.load('700 100px "Chakra Petch"', SIGNS + 'RIFLEMNGUO'), new Promise(r => setTimeout(r, 2500))]); } catch { /* the phone's own bold */ }
  const cv = document.createElement('canvas'); cv.width = SIZE; cv.height = TALL;
  const c = cv.getContext('2d', { willReadFrequently: true }), adv = [];
  c.fillStyle = '#000'; c.fillRect(0, 0, SIZE, TALL); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.font = '700 176px "Chakra Petch", "Arial Narrow", sans-serif'; c.globalCompositeOperation = 'lighter';
  const cap = c.measureText('0').actualBoundingBoxAscent || 123, sy = CAP / cap;
  [...SIGNS].forEach((ch, i) => {
    const x = (i % 8) * CW + CW / 2, y = Math.floor(i / 8) * (CH + 32) + 32 + CAP + 16, w = c.measureText(ch).width, big = i < 10 ? 1 : i === 12 ? 1.3 : 1.12, sx = Math.min(0.98 * big, 94 / w);
    const put = (style, line) => { c.save(); c.translate(x, y - (big - 1) * 0.5 * CAP * -1 * (i < 10 ? 0 : 0.62) - (i < 10 ? 0 : 6)); c.scale(sx, sy * big); c.strokeStyle = c.fillStyle = style; if (line) { c.lineWidth = line; c.strokeText(ch, 0, 0); } c.fillText(ch, 0, 0); c.restore(); };
    put('#0f0', 34); put('#00f', 15); put('#f00', 5);
    adv.push(w * sx);
  });
  { // (MORE)
    c.font = '700 104px "Chakra Petch", "Arial Narrow", sans-serif'; const w = c.measureText('MORE').width, sx = Math.min(1.1, 204 / w);
    for (const [style, line] of [['#0f0', 30], ['#f00', 3]]) { c.save(); c.translate(7 * CW, CH + 32 + 32 + CAP + 16); c.scale(sx, 1.12); c.strokeStyle = c.fillStyle = style; c.lineWidth = line; c.strokeText('MORE', 0, 0); c.fillText('MORE', 0, 0); c.restore(); }
  }
  { // (BOTS + the comma: as tall as the numerals)
    c.font = '700 176px "Chakra Petch", "Arial Narrow", sans-serif'; const w = c.measureText('BOTS').width, sx = Math.min(1, 330 / w), y = WORD_Y + 16 + CAP;
    for (const [ch, x, k] of [['BOTS', 1.5 * CW, sx], [',', 3.5 * CW, 1]]) for (const [style, line] of [['#0f0', 34], ['#f00', 5]]) { c.save(); c.translate(x, y); c.scale(k, sy); c.strokeStyle = c.fillStyle = style; c.lineWidth = line; c.strokeText(ch, 0, 0); c.fillText(ch, 0, 0); c.restore(); }
    for (const [style, line] of [['#0f0', 34], ['#00f', 15], ['#f00', 5]]) { c.save(); c.translate(CW / 2, ASK_Y + 16 + CAP); c.scale(1, sy); c.strokeStyle = c.fillStyle = style; c.lineWidth = line; c.strokeText('?', 0, 0); c.fillText('?', 0, 0); c.restore(); } adv[ASK] = c.measureText('?').width;
    adv[COMMA] = c.measureText(',').width; BOTS_AT.w = w * sx;
  }
  { // (the small lines: G = the plate, R = the words)
    c.font = '700 60px "Chakra Petch", "Arial Narrow", sans-serif'; SAY.forEach((t, i) => {
      const [x, y] = sayAt(i), w = c.measureText(t).width, k = Math.min(1, (LINE_W - 56) / w), half = Math.min(LINE_W / 2 - 3, w * k / 2 + 24), m = x + LINE_W / 2;
      c.fillStyle = '#0f0'; c.beginPath(); poly(c, m - half + 14, y + 4, m + half, y + 4, m + half, y + LINE_H - 18, m + half - 14, y + LINE_H - 4, m - half, y + LINE_H - 4, m - half, y + 18); c.fill(); c.save(); c.translate(m, y + 65); c.scale(k, 1); c.fillStyle = c.strokeStyle = '#f00'; c.lineWidth = 1.5; c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); });
  }
  const shape = (x, y, k, draw) => { for (const [style, line] of [['#0f0', 30], ['#00f', 13], ['#f00', 3]]) { c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = c.fillStyle = style; c.lineWidth = line / k; c.beginPath(); draw(c); c.globalCompositeOperation = 'lighten'; c.stroke(); c.fill(); c.restore(); } };
  c.font = '700 124px "Chakra Petch", "Arial Narrow", sans-serif';
  ['RIFLE', 'MINIGUN'].forEach((name, i) => {
    const x = i * 512 + 16; shape(x + 24, CARD_Y + 16, 0.9, ART[i + 1]);
    const w = c.measureText(name).width, sx = Math.min(1.12, 440 / w);
    for (const [style, line] of [['#0f0', 30], ['#00f', 13], ['#f00', 3]]) { c.save(); c.globalCompositeOperation = 'lighten'; c.translate(x + 240, CARD_Y + 300); c.scale(sx, 1); c.strokeStyle = c.fillStyle = style; c.lineWidth = line; c.strokeText(name, 0, 0); c.fillText(name, 0, 0); c.restore(); }
  });
  for (let s = 1; s <= 4; s++) shape((s - 1) * 256 + 8 + 16, ICON_Y + 16, 0.867, ICON[s]);
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace;
  return { t, adv, wide: Math.max(...adv.slice(0, 10)), cell: i => (i === ASK ? [0, ASK_Y / TALL, CW / SIZE, CH / TALL] : i === COMMA ? [3 * CW / SIZE, WORD_Y / TALL, CW / SIZE, CH / TALL] : [(i % 8) * CW / SIZE, (Math.floor(i / 8) * (CH + 32) + 16) / TALL, CW / SIZE, CH / TALL]) };
}
