// SIDEWAYS — THE SHARE CARD (P4A — docs/sideways.md "THE SHARE CARD"; the owner's approved mockup: Downloads\NEON\sideways-p4a\
// share-card-mockup.png). THE PICTURE ONLY (FREEFALL F4B / F5B): 1080 × 1350 — the DRIFT logo up top · SOLO · THE HERO FRAME (the car
// mid-drift, the run's own look + neon pair + stage: stage.js#shot, staged) in a rounded ELECTRIC VIOLET neon frame · the big corner
// number · CORNERS · ONE gold line "N PERFECTS" (+ " · NEW BEST") · NEONSPEAKEASY.COM at the foot · the site's own fonts. Day / night by
// the run's look (the card's ground stays the dark night glass — the logo is drawn on dark: it is light on pure black). No pills, no emoji,
// no dev text. DOM + canvas only: nothing here asks a server or counts anything (the test page loads it).
import { ctx2d } from '../../ui/canvas-safe.js';
import { SHARE_W, SHARE_H, SITE, spacedText } from '../../daily/share.js';
import { CARD_LOGO_URL as LOGO_URL } from './endscreen.js';
import { perfectsLine } from './logic.js';
import { statLine } from './districts.js';

export const CARD_W = SHARE_W, CARD_H = SHARE_H;
/** THE HERO FRAME's box on the card (the mockup: 960 × 620 at 60, 320) + its corner radius */
export const SW_CARD = Object.freeze({ box: Object.freeze({ x: 60, y: 320, w: 960, h: 620 }), r: 30 });
export const VIOLET = '#7614f5', VIOLET_HI = '#9a5cff', LAVENDER = '#cdbcff', GOLD = '#ffc83c', INK = '#0b0618';
/** the logo's place: its width + its top (the mockup: ~ 830 wide, the trails from the left) */
export const HEAD = Object.freeze({ logoW: 860, logoY: 46, modeY: 296, modePx: 34 });
export const TYPE = Object.freeze({ bigY: 1132, bigPx: 210, capY: 1222, capPx: 52, lineY: 1280, linePx: 40, lineMax: 980, siteY: 1328, sitePx: 26 });
export const LOGO_WAIT_MS = 3000;
let logoP = null;
/** the logo, decoded (once a page; null after LOGO_WAIT_MS — the card is drawn without it, never a broken card) */
export function loadLogo(ms = LOGO_WAIT_MS) {
  if (!logoP) logoP = new Promise(res => { try { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = LOGO_URL; setTimeout(() => res(null), ms); } catch { res(null); } });
  return logoP;
}
const whole = n => Math.max(0, Math.floor(Number(n) || 0));
/** PURE: the card's words from a run's PUBLIC numbers only (never a name, a uid, a key) */
/** (THE DISTRICTS — BRAGGING: the furthest district rides IN the one stat line — "12 PERFECTS · THE DESERT · NEW BEST"; never a second line) */
export function swRunCard({ corners = 0, perfects = 0, isNew = false, look = 'night', mode = 'solo', stage = 0 } = {}) {
  return { big: String(whole(corners)), cap: whole(corners) === 1 ? 'CORNER' : 'CORNERS', line: statLine(perfectsLine(perfects), stage, isNew), mode: mode === 'match' ? 'MATCH' : 'SOLO', look: look === 'day' ? 'day' : 'night' };
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/**
 * drawSwCard(card, shot, logo) → the 1080 × 1350 canvas. `shot` = THE HERO FRAME (a canvas of the box's size — stage.js#shot) or null
 * (a plain violet-lit road-dark panel, never a hole); `logo` = the decoded lettering or null (the word in the site's display font).
 */
export function drawSwCard(card, shot = null, logo = null) {
  const cv = document.createElement('canvas'); cv.width = CARD_W; cv.height = CARD_H;
  const c = ctx2d(cv);
  if (!c) return null;
  // the ground: the night glass (both looks — the logo is light on black; the HERO FRAME carries the run's own look)
  const g = c.createLinearGradient(0, 0, 0, CARD_H); g.addColorStop(0, '#120a26'); g.addColorStop(0.5, '#0c0719'); g.addColorStop(1, '#08050f');
  c.fillStyle = g; c.fillRect(0, 0, CARD_W, CARD_H);
  // THE LOGO: the picture's black vanishes (it is ADDED to the ground — light on black, as the title draws it)
  if (logo && logo.width) {
    const w = HEAD.logoW, hh = w * logo.height / logo.width;
    c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(logo, (CARD_W - w) / 2, HEAD.logoY + (210 - hh) / 2, w, hh); c.restore();
  } else {
    c.save(); c.font = '900 150px Orbitron, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#9a5cff'; c.shadowColor = '#7614f5'; c.shadowBlur = 30; c.fillText('SIDEWAYS', CARD_W / 2, 150); c.restore();
  }
  // SOLO
  c.save(); c.font = `700 ${HEAD.modePx}px "Chakra Petch", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = LAVENDER;
  spacedText(c, card.mode, CARD_W / 2, HEAD.modeY - 16, 14); c.restore();
  // THE HERO FRAME in its rounded violet neon frame
  const B = SW_CARD.box;
  c.save(); roundRect(c, B.x, B.y, B.w, B.h, SW_CARD.r); c.clip();
  if (shot && shot.width) c.drawImage(shot, B.x, B.y, B.w, B.h);
  else { const p = c.createLinearGradient(0, B.y, 0, B.y + B.h); p.addColorStop(0, '#2a1650'); p.addColorStop(1, '#0d0820'); c.fillStyle = p; c.fillRect(B.x, B.y, B.w, B.h); }
  c.restore();
  c.save(); roundRect(c, B.x, B.y, B.w, B.h, SW_CARD.r); c.lineWidth = 7; c.strokeStyle = VIOLET_HI; c.shadowColor = VIOLET; c.shadowBlur = 38; c.stroke(); c.shadowBlur = 14; c.stroke(); c.lineWidth = 3; c.shadowBlur = 0; c.strokeStyle = '#d9c8ff'; c.stroke(); c.restore();
  // THE NUMBER (white, a violet glow) · CORNERS · THE GOLD LINE · THE SITE
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.font = `700 ${TYPE.bigPx}px Orbitron, sans-serif`; c.fillStyle = '#ffffff'; c.shadowColor = VIOLET_HI; c.shadowBlur = 40; c.fillText(card.big, CARD_W / 2, TYPE.bigY); c.shadowBlur = 12; c.fillText(card.big, CARD_W / 2, TYPE.bigY);
  c.shadowBlur = 0; c.font = `700 ${TYPE.capPx}px "Chakra Petch", sans-serif`; c.fillStyle = LAVENDER; spacedText(c, card.cap, CARD_W / 2, TYPE.capY, 18);
  // (the ONE stat line always fits the card: with a district + NEW BEST in it, its type steps down until it does — 40 px at the most)
  { let px = TYPE.linePx, sp = 9; c.font = `700 ${px}px "Chakra Petch", sans-serif`; while (px > 24 && c.measureText(card.line).width + sp * (card.line.length - 1) > TYPE.lineMax) { px -= 2; sp = Math.max(4, sp - 0.5); c.font = `700 ${px}px "Chakra Petch", sans-serif`; }
    c.fillStyle = GOLD; c.shadowColor = 'rgba(255,170,40,0.55)'; c.shadowBlur = 16; spacedText(c, card.line, CARD_W / 2, TYPE.lineY, sp); }
  c.shadowBlur = 0; c.font = `600 ${TYPE.sitePx}px "Chakra Petch", sans-serif`; c.fillStyle = '#8a82a6'; spacedText(c, SITE.toUpperCase(), CARD_W / 2, TYPE.siteY, 7);
  c.restore();
  return cv;
}
/** the card of a run: its numbers + its hero frame → a canvas (the fonts + the logo awaited first: the card is never drawn in a fallback face) */
export async function cardFor(run, shot = null) {
  try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all(['700 210px Orbitron', '700 52px "Chakra Petch"', '600 26px "Chakra Petch"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]); } catch { /* the system's face */ }
  const logo = await loadLogo();
  return drawSwCard(swRunCard(run), shot, logo);
}
