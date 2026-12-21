// THE VAULT — THE SLIM STRIP (THE VAULT 1A; the owner: "THE SLIM CARD IS THE ONE PEOPLE SEE" — the lobby, menus, the board, the end of
// round show it far more than anyone opens a full card). The strip is the PRIMARY canvas: ~360 × 64 pt, the player's EMBLEM + NAME + LV
// on a readable glass plate over the card's art, its tier tag. The material is CSS (a real texture, crisp at the phone's full ratio, no
// canvas for a still card); the motion is one SLOT in the page's shared effect canvas (js/fx/renderer.js) — never a canvas per strip.
//   mountStrips(host, rows, { calm }) → { surface, els, destroy() }   rows: [{ card, name, lv, emblem?, seed? }]
// TIERS (decided): COMMON still · UNCOMMON one effect · RARE an effect + glowing edges · EPIC two effects · LEGENDARY a living scene +
// THE BORDER LASER. THE PROMINENCE RULE: emblems.js#prominence. Reduced motion: each strip's still frame.
import { h } from '../ui/dom.js';
import { createSurface } from '../fx/renderer.js';
import { FX } from '../fx/index.js';
import { LAB, SHIPPED_TIERS } from './catalog.js';
import { TIER_NAMES, ITEM } from '../core/items.js';
import { emblemEl, hasArt } from './emblem-art.js';
import { applyGlow } from './glows.js';
import { emblemSvg, prominence, TEST_EMBLEMS } from './emblems.js';
import { fitName, refit } from '../ui/fit.js';
import { isDevCard, isOneOfOne } from '../core/dev-cards.js';
import { gemEl } from './gems.js';
import { HERO, ROOM } from './hero.js';
import { layFull } from './layout.js';
import { champDress, crownMark, layChamp, champRoom } from './champ-art.js';
import { STILLS, stillWidths } from './stills.js';

/** each card's strip: its material (css/vault.css .vl-m-*), its effect (js/fx), the emblem it's shown with in the lab */
export const LOOKS = Object.freeze({
  'card-brushed': { mat: 'brushed', fx: null, emblem: 'emb-test-prism' },
  'card-smoke': { mat: 'smoke', fx: 'smoke' },
  'card-frostbite': { mat: 'frost', fx: 'frost' },
  'card-inferno': { mat: 'inferno', fx: 'flames' },
  'card-prism': { mat: 'prism', fx: 'prism' },
  'card-marquee': { mat: 'marquee', fx: 'marquee' },
  'card-glitter': { mat: 'glitter', fx: 'glitter' },
  'card-sg-ufo': { mat: 'ufo', fx: 'ufo', emblem: 'emb-test-neon' },
  // THE VAULT 1B — the launch set, part 1 (what players meet first): the ORIGINAL GILDED + the early level rewards (tint = the effect's colour)
  'card-gilded': { mat: 'gilded', fx: null },
  'card-midnight': { mat: 'midnight', fx: null },
  'card-brass': { mat: 'brass', fx: null },
  'card-heartbreaker': { mat: 'heart', fx: 'hearts' },
  'card-emerald': { mat: 'emerald', fx: 'sheen', tint: '120,255,190' },
  'card-neonglass': { mat: 'neonglass', fx: 'tube', tint: '63,224,255' },
  'card-chrome': { mat: 'chrome', fx: 'sheen', tint: '200,225,255' },
  'card-champagne': { mat: 'champagne', fx: 'sheen', tint: '255,232,200' },
  // THE VAULT 1C — THE 8 SIGHTING CARDS (legendary: a living scene + THE BORDER LASER; each its own light in --sg — css/vault.css)
  'card-sg-tr3b': { mat: 'sg-tr3b', fx: 'sgTr3b' },
  'card-sg-blackbird': { mat: 'sg-blackbird', fx: 'sgBlackbird' },
  'card-sg-f22': { mat: 'sg-f22', fx: 'sgF22' },
  'card-sg-ghostship': { mat: 'sg-ghostship', fx: 'sgGhost' },
  'card-sg-aurora': { mat: 'sg-aurora', fx: 'sgAurora' },
  'card-sg-fireball': { mat: 'sg-fireball', fx: 'sgFireball' },
  'card-sg-skull': { mat: 'sg-skull', fx: 'sgSkull' },
  'card-sg-btc': { mat: 'sg-btc', fx: 'btcCard' },   // (THE BTC CARD: Grok's art = the material, js/fx/btc-card.js the motion — was the city-model scene sgBtc)
  // THE VAULT 1C — THE HELD-BACK CARDS (tiers: UNCOMMON one effect · RARE an effect + glowing edges · EPIC two · LEGENDARY a scene + the laser)
  'card-zebra': { mat: 'zebra', fx: 'sheen', tint: '255,79,184' },
  'card-camo': { mat: 'camo', fx: 'scan' },
  'card-velvet': { mat: 'velvet', fx: 'spot', tint: '255,214,150' },
  'card-aurora': { mat: 'auroraglass', fx: 'veil' },
  'card-rosegold': { mat: 'rosegold', fx: 'sheen', tint: '240,176,150' },
  'card-gold': { mat: 'foil', fx: 'rays', tint: '255,226,150' },
  'card-flame30': { mat: 'charcoal', fx: 'embers', tint: '255,140,50' },
  'card-marble': { mat: 'marble', fx: 'twinkle', tint: '255,220,150' },
  'card-neoncamo': { mat: 'neoncamo', fx: 'neoncamo' },
  'card-carbon': { mat: 'carbon', fx: 'sheen', tint: '90,209,255' },
  'card-confetti': { mat: 'confetti', fx: 'confetti' },
  'card-circuit': { mat: 'circuit', fx: 'circuit', tint: '61,255,160' },
  'card-noir': { mat: 'noir', fx: 'noir' },
  'card-sapphire': { mat: 'sapphire', fx: 'sapphire' },
  'card-legend': { mat: 'legend', fx: 'legend' },
  'card-century': { mat: 'century', fx: 'century' },
  'card-marquee-gold': { mat: 'marqueegold', fx: 'bulbs' },
  'card-penthouse': { mat: 'penthouse', fx: 'phDial' },   // (DM2 — the owner's design A · THE DIAL, drawn in code: js/fx/ph-dial.js — was the window over the city)
  'card-wildfire': { mat: 'wildfire', fx: 'wildfire' },
  'card-eternal': { mat: 'eternal', fx: 'eternal' },
  'card-witness': { mat: 'witness', fx: 'witness' },
  // THE VAULT 2A — THE 3 HELD CARDS (the owner's picks, Nov 3 11:50 am)
  'card-founder': { mat: 'founder', fx: 'opening' },
  'card-house': { mat: 'house', fx: 'house' },
  'card-platinum': { mat: 'platinum', fx: 'platinum' },
  // THE VAULT 2B — THE TWO DEV CARDS (the owner's own: ONE OF ONE · DEV, his Nº on the plate)
  'card-dev-switchboard': { mat: 'devswitch', fx: 'devSwitch' },
  'card-dev-source': { mat: 'devsource', fx: 'devSource' },
  // SHELL 2.0 B2 — THE GIFT CARDS (1 OF 1): the art = the material (css/vault.css .vl-s-g-*), the motion = js/fx/gift.js
  'card-gift-playerone': { mat: 'g-playerone', fx: 'gift:card-gift-playerone' },
  'card-gift-halloffame': { mat: 'g-halloffame', fx: 'gift:card-gift-halloffame' },
  'card-gift-enforcer': { mat: 'g-enforcer', fx: 'gift:card-gift-enforcer' },
  'card-gift-linebacker': { mat: 'g-linebacker', fx: 'gift:card-gift-linebacker' },
  'card-gift-underlights': { mat: 'g-underlights', fx: 'gift:card-gift-underlights' },
  'card-gift-sunsetstrip': { mat: 'g-sunsetstrip', fx: 'gift:card-gift-sunsetstrip' },
  'card-gift-goldenhour': { mat: 'g-goldenhour', fx: 'gift:card-gift-goldenhour' },
  'card-gift-goldenboot': { mat: 'g-goldenboot', fx: 'gift:card-gift-goldenboot' },
  'card-gift-youngbuck': { mat: 'g-bruh', fx: 'gift:card-gift-youngbuck' },   // (Liam's tape card — the id kept)
  'card-gift-icecold': { mat: 'g-icecold', fx: 'gift:card-gift-icecold' },
  'card-gift-anarchist': { mat: 'g-anarchist', fx: 'gift:card-gift-anarchist' },
  'card-gift-buzzed': { mat: 'g-buzzed', fx: 'gift:card-gift-buzzed' },   // (THE SEEING-STARS CARD, Nov 6 — its own strip picture)
  // THE CARD PASS (Nov 7) — the seven gifts, each with its own strip picture (the hero far right — THE SLIM-CARD LONG-NAME STANDARD)
  'card-gift-dispatcher': { mat: 'g-dispatcher', fx: 'gift:card-gift-dispatcher' },
  'card-gift-outoforder': { mat: 'g-outoforder', fx: 'gift:card-gift-outoforder' },
  'card-gift-notguilty': { mat: 'g-notguilty', fx: 'gift:card-gift-notguilty' },
  'card-gift-wastelander': { mat: 'g-wastelander', fx: 'gift:card-gift-wastelander' },
  'card-gift-survivor': { mat: 'g-survivor', fx: 'gift:card-gift-survivor' },
  'card-gift-zadomovinu': { mat: 'g-zadomovinu', fx: 'gift:card-gift-zadomovinu' },
  'card-gift-starimost': { mat: 'g-starimost', fx: 'gift:card-gift-starimost' },
  'card-gift-paidpooper': { mat: 'g-paidpooper', fx: 'gift:card-gift-paidpooper' },   // (THE TWO GIFTS PASS, Dec 10)
  'card-gift-zark': { mat: 'g-zark', fx: 'gift:card-gift-zark' },
  'card-gift-clevergirl': { mat: 'g-clevergirl', fx: 'gift:card-gift-clevergirl' },   // (THE TWO MORE GIFTS PASS, Dec 12)
  'card-gift-missingtime': { mat: 'g-missingtime', fx: 'gift:card-gift-missingtime' },
  'card-gift-cheese': { mat: 'g-cheese', fx: 'gift:card-gift-cheese' },   // (THE DEC 15 GIFT PASS, Dec 15)
  // OVERCLOCK CARDS (Nov 5 night): Grok's art = the material (css/vault.css .vl-s-oc-*), the game's layers = js/fx/oc-cards.js
  'card-redline': { mat: 'oc-redline', fx: 'ocRedline' },
  'card-photofinish': { mat: 'oc-photofinish', fx: 'ocPhoto' },
  // JAYWALK CARDS (Nov 12 night): Grok's art = the material (css/vault.css .vl-s-jw-*), the game's layers = js/fx/jw-cards.js
  'card-sonicboom': { mat: 'jw-sonicboom', fx: 'jwSonic' },
  'card-closeencounter': { mat: 'jw-closeencounter', fx: 'jwClose' },
  'card-rightofway': { mat: 'jw-rightofway', fx: 'jwRight' },
  'card-beammeup': { mat: 'jw-beammeup', fx: 'jwBeam' },   // (H6A — THE MOTHERSHIP's card)
  // THE GARDEN PARTY PASS — GARDEN PARTY (LV 34): Grok's garden table = the material (css/vault.css .vl-s-gp-garden), the petals + sparkles = js/fx/gp-card.js
  'card-garden': { mat: 'gp-garden', fx: 'gpGarden' },
  // HIGH RISE S4A — ITS TWO CARDS: Grok's art = the material (css/vault.css .vl-s-hi-* — js/fx/hi-specs.js holds the same crops); no layer of their own yet
  'card-abovetheclouds': { mat: 'hi-abovetheclouds' },
  'card-topoftheworld': { mat: 'hi-topoftheworld' },
  // FREEFALL F4A — ITS THREE CARDS: Grok's art = the material (css/vault.css .vl-s-ff-* — js/fx/ff-specs.js holds the same crops); no layer of their own yet
  'card-splashdown': { mat: 'ff-splashdown' },
  'card-terminalvelocity': { mat: 'ff-terminalvelocity' },
  'card-rockbottom': { mat: 'ff-rockbottom' },
  // SIDEWAYS — ITS THREE CARDS (THE CARDS PASS, Dec 18): the art = the material (css/vault.css .vl-s-sw-* — js/fx/sw-specs.js holds the same crops), the motion = js/fx/sw-cards.js (THE CARDS MOVE, Dec 21)
  'card-goldrush': { mat: 'sw-goldrush', fx: 'swGold' },
  'card-shakedown': { mat: 'sw-shakedown', fx: 'swShake' },
  'card-endofline': { mat: 'sw-endofline', fx: 'swEnd' },
  // BREACH — ITS CARD "IT SEES YOU" (P4b): Grok's art = the material (css/vault.css .vl-s-br-* — js/fx/br-specs.js holds the same crops); no layer of its own
  'card-itseesyou': { mat: 'br-itseesyou' },
  // PW2 — THE PASSWORD's card: Grok's art = the material (css/vault.css .vl-s-pw-*), the game's layers = js/fx/pw-cards.js
  'card-safecracker': { mat: 'pw-safecracker', fx: 'pwSafe' },
  // CC2 — COAST CLEAR's card: Grok's art = the material (css/vault.css .vl-s-cc-*), the game's layers = js/fx/cc-cards.js
  'card-ghost-run': { mat: 'cc-ghost-run', fx: 'ccGhost' },
  // DM2 — THE DAILY MODULE's card: PERFECT WEEK = Grok's fan of tickets (css/vault.css .vl-s-dm-*) + js/fx/dm-cards.js
  'card-perfect-week': { mat: 'dm-week', fx: 'dmWeek' },
  // PD-5B — PRISM DROP's three cards: DRAWN IN CODE (js/fx/pd-cards.js — the scene + its motion on the shared surface; the material is only the ground under it)
  'card-first-ko': { mat: 'pd-firstko', fx: 'pdFirstKo' },
  'card-perfect-clear': { mat: 'pd-perfect', fx: 'pdPerfect' },
  'card-comeback': { mat: 'pd-comeback', fx: 'pdComeback' },
  // THE LEGENDS PASS (Dec 10) — NO QUARTER + THE REAPER: Grok's art = the material (css/vault.css .vl-s-ml-* — js/fx/ml-specs.js holds the same crops), the smoke + the eyes = js/fx/ml-cards.js
  'card-noquarter': { mat: 'ml-noquarter', fx: 'mlNoQuarter' },
  'card-reaper': { mat: 'ml-reaper', fx: 'mlReaper' },
});
/** a card's effect options on a surface (its tint rides along) */
// (THE STALL FIX PASS — THE SNAP: a card with PER-WIDTH strip stills carries its baked widths (`ws`) — the renderer lays a strip out at the width
//  of the still its box shows (fx/renderer.js#snapW); worked out once a card)
const WS = new Map();
const wsOf = card => { if (!WS.has(card)) WS.set(card, /w/.test(STILLS[card] || '') ? Object.freeze(stillWidths(card)) : null); return WS.get(card); };
export const fxOpts = (card, o = {}) => { const ws = wsOf(card); return ws ? { ...o, tint: (LOOKS[card] || {}).tint, ws } : { ...o, tint: (LOOKS[card] || {}).tint }; };
export { vaultSheet } from './sheet.js';
const tierOf = id => (LAB.find(x => x.id === id) || {}).tier || SHIPPED_TIERS[id] || 'common';   // (HIGH RISE's two cards: out of THE LAB at its go-live)
/** an emblem's tier (the lab's row, else the owner's item row; the sign-up shapes are commons) */
export const embTier = id => (id && ((LAB.find(x => x.id === id) || {}).tier || (ITEM[id] || {}).tier)) || 'common';

/** one strip: card (an id with a LOOK) — or plain (a card not approved yet: its palette's vars, a plain strip) + tier; embEl = the player's
 *  own emblem element (else a test emblem); the NAME always whole (ui/fit.js — shrunk, then two lines; never an ellipsis) */
export function stripEl({ card, name, lv, emblem, host, embEl, plain, tier: tierIn, no, avatar, color, tube, glow, champ, crowns = 0 }) {
  const look = plain ? { mat: 'plain' } : (LOOKS[card] || LOOKS['card-brushed']), tier = tierIn || tierOf(card);
  // THE EMBLEM (THE VAULT 2A): the player's own (an emblem with art, else their sign-up shape in neon) with its tube style — or 1A's test pair
  let embId, mode, emb;
  if (embEl) { embId = ''; mode = 'even'; emb = embEl; }
  else if (TEST_EMBLEMS[emblem] || (!emblem && !avatar)) { embId = TEST_EMBLEMS[emblem] ? emblem : look.emblem || 'emb-test-neon'; const em = TEST_EMBLEMS[embId] || TEST_EMBLEMS['emb-test-neon']; mode = prominence(tier, em.tier); emb = emblemSvg(em.finish, mode); }
  else { embId = hasArt(emblem) ? emblem : ''; mode = prominence(tier, embTier(embId)); emb = emblemEl({ id: embId || null, avatar, color, tube, mode }); }
  // (the name glow follows the same rule: on a LEGENDARY card it holds its still, lit look — the card leads)
  // (THE VAULT 2B — a DEV card: THE DEVELOPER on the plate; 2C: THE DEV GEM for its tag; FRIENDS B: the slim dev line read just DEV → CITY D:
  //  the owner's slim card shows his LEVEL like everyone's — LV 16 — ✦ PROPRIETOR ✦ lives only on the full card; the dev gem stays)
  const dev = !plain && isDevCard(card), one = !plain && isOneOfOne(card);   // (B2: a GIFT card is 1-of-1 too — the gem; the plate's dev line stays the dev cards')
  const nameEl = applyGlow(h('b.vl-name', name), glow);
  if (tier === 'legendary') nameEl.classList.add('vg-still');
  let plate = null;   // (THE HARDENING PASS: the name's fit belongs to the strip's ONE layout — layStrip below)
  plate = h('div.vl-plate',
    h('span.vl-emb', emb),
    h('span.vl-who', fitName(nameEl, { min: 12, one: true, lay: () => layStrip(plate) }), h('small.vl-lv', champ ? [h('span.vl-ch-w', 'CHAMPION'), ` · LV ${lv}${host ? ' · HOST' : ''}`] : [`LV ${lv}`, crowns ? crownMark(crowns) : null, host ? ' · HOST' : null])));   // (THE CROWN COUNT: a past winner's small plain crown)   // (THE POLISH PASS: ONE line — shrunk, then an ellipsis; never split mid-word — ui/fit.js o.one) (THE TWO GIFTS PASS — the owner: "· FRIEND" wasted the plate; the lists have FRIENDS ONLY — gone from every slim card; THE PLAYERS' PASS, Dec 15: the `friend` option itself gone — no caller can mark a friend)
  const el = h('div.vl-strip', { class: `vl-t-${tier} vl-s-${look.mat}${one ? ' vl-dev1' : ''}${one && !dev ? ' vl-gift' : ''}`, style: plain || undefined, dataset: { card: card || '', tier, emblem: embEl ? '' : embId, lead: mode } },
    h('i.vl-mat', { 'aria-hidden': 'true' }),
    plate,
    // (THE VAULT 2C — THE TIER GEM, the owner's approved mock: no words on the strip — a small gem in the corner; the DEV cards' own
    //  PRISMATIC gem outshines them all; the full card + CUSTOMIZE still spell the tier)
    gemEl(plain && !tierIn ? 'common' : tier, { dev: one }),
    // (FOUNDING MEMBER — the member's REAL number in gold: a numbered first edition; THE VAULT 2A)
    card === 'card-founder' && !plain && no != null ? h('span.vl-no', `№ ${no}`) : null,
    h('i.vl-frame', { 'aria-hidden': 'true' }));
  if (champ) champDress(el, { n: crowns });   // (THE CHAMPION LOOK — vault/champ-art.js)
  el.setAttribute('aria-label', `${name}, level ${lv} (${TIER_NAMES[tier] || tier})${champ ? ', weekly champion' : ''}${crowns > 1 || (crowns && !champ) ? `, ${crowns} weekly crown${crowns > 1 ? 's' : ''}` : ''}`);
  watchStrip(el);
  return el;
}

// ---------------------------------------------------------------- THE PLATE (FRIENDS B: THE STEP DROPPED — one clean box; the history below)
// A long name used to stretch the smoked-glass plate across BOTH rows, hiding the card's art. Now the plate is full length only on the
// NAME row; the LEVEL row below reaches just past "LV n" (+ HOST / the dev line), then steps in with a rounded inner corner — the art
// shows under the name. The plate keeps its own glass (each card's colours); a clip-path cuts the step and a thin line follows its edge
// (the plate's own inset line, read once). Measured by ONE shared ResizeObserver when a plate's size changes (the name fitted, the
// fonts in) — never in a frame loop. A short name (the step would be tiny) = the plate as it was.
// CARD FIXES (the owner, Nov 5 4:54 + 5:04 pm — reverse-step-mock.png): THE REVERSE STEP — when the SECOND row is the longer one (the dev
// line, LV n · HOST, a short name), the NAME row steps in instead (hugs the name, a rounded corner + the same thin edge line) and only the
// long row runs full length: the upside-down L. The full card's plate steps too (vault/full.js — the same function, its own rows). A GIFT
// strip's plate keeps off the card's hero (vault/hero.js — its face): the plate's max-width ends before it (the name fits smaller first).
// The plate says what it did: data-step = n (normal) · r (reverse) · '' (none), data-x2 / data-y1 = the step's corner in plate px.
// FRIENDS B dropped the step; FIXES R3 brought the NORMAL step back (the owner, Nov 15 11:16 pm — layStep below; the reverse step stays gone).
let stepRO = null, stripRO = null;
const ROWS = el => [el.querySelector('.vl-name, .vl-fc-name'), el.querySelector('.vl-lv, .vl-fc-lv')];
// THE HARDENING PASS — ONE OWNER OF THE SLIM CARD (the inbox, Dec 13 5:16 pm — the ResizeObserver LOOP): the plate's step used to watch the
// plate + its two rows, and ui/fit.js watched the name — the step capped the plate (max-width), the name narrowed, the fit shrank it, the
// plate moved again INSIDE the same delivery (WebKit: "loop completed with undelivered notifications"). Now ONE observer watches the STRIP
// only — a box nothing inside it can resize (the plate is absolute; the strip's size is its list's) — and lays the whole plate in ONE pass:
// the cap → the name's fit → the step. Nothing it changes is watched by anyone (harbor `stripfit` — THE ONE-OWNER GUARD). The fonts + the
// first frame run the same pass (fitName's o.lay), so the FIRST frame is still right (THE INVISIBLE SWAP's stills unchanged).
// THE LATE SHEET (FREEFALL — THE WAKE WITHOUT FRAMES pass, Dec 16 — the 8-player E2E's podium red, old code too): a strip painted BEFORE
// css/vault.css applies (vault/sheet.js#vaultSheet stops waiting at 2.5 s — a slow line, a busy phone) laid its plate UNSTYLED (~760 px tall):
// its step line ran far below the card and the podium scrolled (MORE BELOW). The sheet's arrival changes the PLATE, never the strip the ONE
// observer watches — so the sheet's own `load` (any loader's: captured at the document) lays every slim card on the page once more.
if (typeof document !== 'undefined') document.addEventListener('load', e => {
  const t = e.target;
  if (!t || t.tagName !== 'LINK' || !/\/css\/vault\.css(\?|$)/.test(t.href || '')) return;
  for (const p of document.querySelectorAll('.vl-strip > .vl-plate')) layStrip(p);
}, true);
function watchStrip(strip) {
  if (typeof ResizeObserver === 'undefined') return;
  if (!stripRO) stripRO = new ResizeObserver(es => { for (const e of es) layStrip(e.target.querySelector(':scope > .vl-plate')); });
  stripRO.observe(strip);
}
/** lay one slim card's plate: its cap (a hero / a champion's seal) → the name fitted inside it → the step read from the fitted rows */
export function layStrip(plate) {
  if (!plate || !plate.isConnected) return;
  const room = heroRoom(plate); if (plate.style.maxWidth !== room) plate.style.maxWidth = room;
  refit(plate.querySelector('.vl-name'));
  layStep(plate);
}
/** the FULL card's plate (vault/full.js): its step re-laid when the plate or a row changes size */
export function stepPlate(plate) {
  if (typeof ResizeObserver === 'undefined') return;
  if (!stepRO) stepRO = new ResizeObserver(es => { for (const e of es) layStep(e.target.closest('.vl-plate, .vl-fc-plate')); });
  stepRO.observe(plate);
  for (const r of ROWS(plate)) if (r) stepRO.observe(r);
}
/** a strip with a HERO (js/vault/hero.js): the plate's max-width ends before it — px, or ''. THE CARD PASS — THE SLIM-CARD LONG-NAME STANDARD:
 *  every strip that declares one (was: the gift strips only) — a NAME_MAX-letter name shrinks / goes to two lines, never over the subject */
function heroRoom(plate) {
  const strip = plate.parentElement;
  if (!strip || !strip.classList.contains('vl-strip')) return '';
  const b = (HERO[strip.dataset.card] || [])[0];
  if (strip.classList.contains('is-champ')) return champRoom(strip, plate, b);   // (the seal's band between the name and the face)
  if (!b) return '';
  const cap = px => Math.max(120, Math.floor(px * strip.clientWidth - plate.offsetLeft - 6));
  if (ROOM[strip.dataset.card] == null || ROOM[strip.dataset.card] >= b[0]) return `${cap(b[0])}px`;
  // (THE TWO GIFTS PASS: a strip's ROOM — the plate stops before the graffiti left of his face; never narrower than its own LEVEL line (LV 100 ·
  //  HOST — the name shrinks, the level line can't: harbor platefit), and never past the hero's own cap)
  const lv = plate.querySelector('.vl-lv'), need = lv ? Math.ceil(lv.getBoundingClientRect().left - plate.getBoundingClientRect().left + lv.scrollWidth) + 13 : 0;   // (its start in the plate + its width + the plate's right padding)
  return `${Math.min(cap(b[0]), Math.max(cap(ROOM[strip.dataset.card]), need))}px`;
}
function layStep(plate) {
  if (!plate || !plate.isConnected) return;
  // (THE CARD PASS: a full card's plate has its own cap from vault/layout.js#layFull; a STRIP's cap is set by layStrip before its name is fitted)
  // FIXES R3 — THE STEPPED PLATE (the owner, Nov 15 11:16 pm: R2 hugged the NAME only — under a short "LV 13" a block of empty glass sat over
  //  the art): the TOP step full width behind the emblem + the NAME; the BOTTOM step cut in to end ONE PADDING (the plate's own right padding)
  //  after the LV line — the art shows through the cut corner. Rounded outer corners + a small inner radius at the step; the plate's own glass
  //  (its colours, every material) through a clip-path + the plate's own thin edge line drawn along the step (no seam). The LV line as wide as
  //  the name (a short name) = the plain rectangle. FULL + SLIM alike (the step only — never FRIENDS B's reverse step).
  const W = plate.offsetWidth, H = plate.offsetHeight, [nm, lv] = ROWS(plate);
  if (plate.parentElement && plate.parentElement.matches('.vl-strip.is-champ')) layChamp(plate.parentElement, plate, (HERO[plate.parentElement.dataset.card] || [])[0]);
  const off = () => { const was = plate.dataset.step; plate.style.clipPath = ''; plate.classList.remove('vl-stepped', 'vl-rstep'); plate.dataset.step = ''; const o = plate.querySelector(':scope > .vl-step'); if (o) o.remove(); if (was !== '' && plate.classList.contains('vl-fc-plate')) layFull(plate.closest('.vl-fc')); };
  if (!W || !H || !nm || !lv) return off();
  // (rects in the plate's own px: a card shown scaled — the lab's 72 % viewer, the reveal's flip — divides out)
  const P = plate.getBoundingClientRect(), sc = P.width / W || 1, rg = document.createRange();
  const ext = el => { rg.selectNodeContents(el); const rs = [...rg.getClientRects()]; const r = rs.length ? { right: Math.max(...rs.map(x => x.right)), top: Math.min(...rs.map(x => x.top)), bottom: Math.max(...rs.map(x => x.bottom)) } : rg.getBoundingClientRect(); return { r: (r.right - P.left) / sc, t: (r.top - P.top) / sc, b: (r.bottom - P.top) / sc }; };
  const N = ext(nm), V = ext(lv), full = plate.classList.contains('vl-fc-plate'), cs = getComputedStyle(plate);
  const pad = Math.max(4, parseFloat(cs.paddingRight) || 0);
  const x2 = Math.ceil(V.r + pad), y1 = Math.round((N.b + V.t) / 2 * 2) / 2;
  if (W - x2 < STEP_MIN || y1 <= 4 || y1 >= H - 4) return off();
  const R0 = parseFloat(cs.borderTopRightRadius) || STEP_R;
  const r = Math.max(2, Math.min(full ? R0 * 0.6 : STEP_R * 0.75, (H - y1) / 2, (W - x2) / 2, y1 / 2)), m = full ? 28 : STEP_M, f = v => +v.toFixed(2);
  plate.style.clipPath = `path('M ${-m} ${-m} L ${f(W + m)} ${-m} L ${f(W + m)} ${f(y1 - r)} L ${W} ${f(y1 - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(W - r)} ${f(y1)} L ${f(x2 + r)} ${f(y1)} A ${f(r)} ${f(r)} 0 0 0 ${x2} ${f(y1 + r)} L ${x2} ${f(H - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x2 - r)} ${H} L ${f(x2 - r)} ${H + m} L ${-m} ${H + m} Z')`;
  plate.classList.add('vl-stepped'); plate.classList.remove('vl-rstep');
  plate.dataset.step = 'n'; plate.dataset.x2 = x2; plate.dataset.y1 = y1;
  // the edge line along the step (the rest of the outline is the plate's own inset ring)
  let svg = plate.querySelector(':scope > .vl-step');
  if (!svg) { svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'vl-step'); svg.setAttribute('aria-hidden', 'true'); svg.append(document.createElementNS(SVGNS, 'path')); plate.append(svg); }
  const L = lineOf(plate), k = L.w / 2, path = svg.firstChild;
  svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  path.setAttribute('d', `M ${f(W - k)} ${f(y1 - r)} A ${f(r - k)} ${f(r - k)} 0 0 1 ${f(W - r)} ${f(y1 - k)} L ${f(x2 + r)} ${f(y1 - k)} A ${f(r + k)} ${f(r + k)} 0 0 0 ${f(x2 - k)} ${f(y1 + r)} L ${f(x2 - k)} ${f(H - r)} A ${f(r - k)} ${f(r - k)} 0 0 1 ${f(x2 - r)} ${f(H - k)}`);
  path.setAttribute('stroke', L.c); path.setAttribute('stroke-width', L.w); path.setAttribute('fill', 'none');
  if (full) layFull(plate.closest('.vl-fc'));   // (the full card's placement reads the step's real shape — lay it again now it's known)
}
const STEP_MIN = 14, STEP_R = 8, STEP_M = 16;   // (FIXES R3: a step under 14 px reads as a nick — the plain rectangle then)
const SVGNS = 'http://www.w3.org/2000/svg';
/** the plate's own thin inset line (its colour + width), read from its box-shadow — the step's edge follows it */
function lineOf(plate) {
  const m = /(rgba?\([^)]+\))\s+0px\s+0px\s+0px\s+([\d.]+)px\s+inset/.exec(getComputedStyle(plate).boxShadow || '');
  return m ? { c: m[1], w: Math.min(2, parseFloat(m[2]) || 1) } : { c: 'rgba(255,255,255,0.09)', w: 1 };
}

/** a list of strips on ONE shared effect surface (the host becomes it) */
export function mountStrips(host, rows, o = {}) {
  host.classList.add('vl-list');
  const surface = createSurface(host, { label: o.label || 'strips' });
  const els = rows.map((r, i) => {
    const el = stripEl(r);
    host.append(el);
    const look = LOOKS[r.card];
    if (look && look.fx && FX[look.fx]) surface.add(el, FX[look.fx], fxOpts(r.card, { seed: r.seed != null ? r.seed : i + 1, calm: o.calm ? 1 : 0, radius: 12 }));
    return el;
  });
  return { surface, els, destroy() { surface.destroy(); els.forEach(e => e.remove()); } };
}
