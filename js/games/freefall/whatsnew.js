// FREEFALL — MAGMA A: WHAT'S NEW (the owner, Dec 16 — docs/freefall.md "MAGMA A"): a ONE-TIME sheet the first time a player opens FREEFALL
// after OVERDRIVE came — OVERDRIVE ONLY (how to earn it + what it does), short, readable at a real iPhone's size, ONE dismiss button. Nothing
// about floor 250, the Magma Core or the crumbling floors. A LAZY chunk (stage.js opens it at a calm moment — never in a match, never mid-run);
// THE SHEET (ui/sheet.js) + THE NEON TUBE's look (ONE pink main — the .btn markup, as the SOUNDS sheet (audition.js) builds it: the test
// page's graph never takes ui/components.js — it reaches Firebase + the profile; tests/freefall-play.test.mjs NOTHING COUNTS).
import { h, HTML } from '../../ui/dom.js';
import { openSheet } from '../../ui/sheet.js';

// (the memory of it is the CALLER's — the cartridge + the daily: `ff:new:overdrive` in this phone's storage; the stage marks it as it opens)

// the drawing: the ball, charged — plasma blue, two arcs — over five floors it slams through
const ART = '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="wnb" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#9cc8ff"/><stop offset="1" stop-color="#2a6bff"/></radialGradient></defs>'
  + '<g fill="none" stroke="#5aa6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M33 22l9 9-6 4 10 9"/><path d="M87 20l-8 10 7 3-9 10"/></g>'
  + '<circle cx="60" cy="34" r="15" fill="url(#wnb)"/>'
  + '<g stroke-width="5" stroke-linecap="round">' + [62, 74, 86, 98, 110].map((y, i) => `<path d="M${22 + i * 2} ${y}h${30 - i * 2}M${68} ${y}h${30 - i * 2}" stroke="#ff4fa8" opacity="${1 - i * 0.12}"/>`).join('') + '</g>'
  + '<path d="M60 54v52M50 96l10 12 10-12" fill="none" stroke="#bfe0ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** open it → the sheet (a swipe, the scrim, Esc or GOT IT close it) */
export function openWhatsNew({ onClose = null } = {}) {
  let s = null;
  const ok = h('button.btn.btn-primary.btn-block.ff-wn-ok', { type: 'button' }, h('span', 'GOT IT'));
  ok.addEventListener('click', () => s && s.close());
  const body = h('div.ff-wn',
    h('div.ff-wn-art', { [HTML]: ART }),
    h('p.ff-wn-lead', h('b', 'FALL 10 FLOORS WITHOUT A BOUNCE.'), ' Blaze smashes count.'),
    h('ol.ff-wn-steps',
      h('li', h('b', 'EVERYTHING FREEZES'), ' — your ball charges up.'),
      h('li', 'It ', h('b', 'SLAMS DOWN 5 FLOORS'), ' — gaps or red, it smashes through.'),
      h('li', 'It ', h('b', 'LANDS SAFE'), '. Then the count starts again.')),
    ok);
  s = openSheet({ title: 'NEW: OVERDRIVE', kicker: 'FREEFALL', body, cls: 'ff-wn-sheet', onClose });
  return s;
}
