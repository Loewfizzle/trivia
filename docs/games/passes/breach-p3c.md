# BREACH — P3c POLISH + THE PLAYTEST LINK (Dec 19) — the pass log

The owner's decisions: `docs/games/plan.md` "BREACH — P3c POLISH + THE PLAYTEST LINK". The game's doc: `docs/breach.md`. Built on the
Beelink; the three inbox entries TO THE NEXT BREACH PASS (the red lamp breathes · the carved eye cut off + the button slot · the engravings
run on plasma) are this pass's.

## STEP 0
The owner's seven decisions appended to `docs/games/plan.md` (3ddf3373). The card lab's export (`scripts/lab-export.mjs` from the live
site): no open FIX mark.

## GROUP 1 — THE FRAMING + THE BUTTON SLOT (83cf292d)
- **THE BOX from the master's TOP** (`frames.js` box h 20.93, cy 0.365 — the same in `br_pack.py`'s template): the carved eye's box starts
  at the master's row 0; the open lids at row 33 (measured: the eye frames change the picture from row 33 to 400; eye-glow's faint amber
  from row 5). `fit.js#fitOf` fits the box inside the VISIBLE band — the window less `env(safe-area-inset-top / -bottom)` (the home-screen
  app's status bar + home bar lie over the page), read at a resize through a probe's computed padding (never a layout read) — and second,
  where it can, keeps the master over the whole window.
- Measured (css px of wall over the open lids · a key's width · the machine's share of the width):

  | view | 375 | 390 | 402 | 430 |
  | --- | --- | --- | --- | --- |
  | Safari WITH its bars (548 · 650 · 690 · 746 tall) | 6.6 · 74 · 66 % | 7.9 · 88 · 75 % | 8.3 · 93 · 77 % | 9.0 · 101 · 78 % |
  | full screen (667 · 844 · 874 · 932) | 8.1 · 90 · 80 % | 10.0 · 111 · 95 % | 10.3 · 114 · 95 % | 11.0 · 122 · 95 % |
  | the home-screen app (status bar 47 / 62 / 59, home bar 34) | — | 9.2 under the bar · 103 · 88 % | 9.4 · 105 · 87 % | 10.1 · 113 · 88 % |

  In Safari the machine is 92–93 % of P3b's size (the price of the whole eye); full screen is unchanged (width-bound).
- The top fade over the master's edge: 3.5 % → 1.2 % (only the air over the eye).
- **NO BUTTON BAND:** the dashed "P4 · THE DAILY BUTTONS" slot is gone (the element, its sheet, THE LOCKED SCREEN's move up). P4's hook:
  `fit.js#underKeys(fit, F, vh, inset)` = the band from the keys' collars to the visible bottom — 19–23 px in Safari with its bars, 48–55 px
  full screen, 23–26 px in the app. Shorter than a 44 px button: P4's buttons lie over the machine's dark foot too (the keys are dead on
  THE LOCKED SCREEN).

## GROUP 2 — THE LAMP + THE PLASMA
(below)
