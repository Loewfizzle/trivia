# THE PASSWORD — BRIGHTER GOLD + GREEN (the pass log — Dec 20 2026)

The owner's answer to BIGGER TILES' OPEN FOR BEN "THE GOLD + GREEN" (docs/games/plan.md "THE PASSWORD — BRIGHTER GOLD + GREEN"; the look:
docs/password.md "THE BRIGHTER GOLD + GREEN"). **Look only** — no rules, no scoring, no server change, no rules file. RE-PUBLISH: NO.

## START
- `gh run list`: the last tagged run GREEN (50671745473 — ede7ede1); the later 798fb043 push carried no tag (skipped). No red carried.
- THE ADD-ON INBOX: no entry addressed to THE PASSWORD (or its earlier / next pass) — nothing to build.
- THE LAB: `scripts/lab-export.mjs https://www.neonspeakeasy.com` — 242 marks, no new FIX mark (only the export's time changed; not committed).

## WHAT CHANGED
| what | where | before → after |
| --- | --- | --- |
| RIGHT (lit green) | `css/password.css` `--pw-hit` / `--pw-hit-rim` | #27a254 / #208544 → **#2eb05c** / #26904b (the rim × 0.82, as before) |
| WRONG SPOT (lit gold) | `--pw-near` / `--pw-near-rim` | #b78520 / #966c19 → **#de9c20** / #b6801a |
| THE GLOW | `--pw-hit-glow` / `--pw-near-glow` | #2ebe62 / #e8a828 → the lit colours themselves (#2eb05c / #de9c20) |
| a lit TILE's white letter | `js/games/password/letters.js#SHADOW` | + `0 1px 2px rgba(0,0,0,0.45)` painted on its canvas under the FILL only (× the density; the hairline after it — never a doubled shadow) |
| a lit KEY's white letter | `.pw-key-label::before` (+ `keypad.js`: the label's `data-t`) | + the same shadow (`--pw-lit-shadow`) on its OWN layer — the letter again, transparent — shown by OPACITY on a lit key |
| COLOUR-BLIND | `body[data-cb]` | unchanged (--good / --close + the marks) |

**THE 3 : 1 RULE WAIVED** (the owner) for THE PASSWORD's big bold tile + key letters: white on #2eb05c = 2.81 : 1 (2.63 on the glass's 94 %-white
top), on #de9c20 = 2.36 : 1 (2.24 top). `tests/password-look.test.mjs` "THE INKS" now checks: the exact colours + rims, the glow = the colour,
LOOK PASS 2's deeper colours gone, the white letter's contrast never UNDER the stills' own (floors 2.6 / 2.2 — a paler glass fails), the shadow
(its value, lit-only, under the fill, the key's rule) and no `transition` of a text-shadow. Nothing else in the file loosened.

## THE FOUR STILLS (430 × 932 @3x, beside the approved redo2 stills)
`Downloads\NEON\password-bigger\compare2\{front,back}-{night,day}-pair.png` (+ each `-shot.png`). Sampled on front-night (a 9 × 9 median):
a lit key = the still's exactly (#2eb05c · #de9c20); a lit tile's face near its top #38b464 / #dfa12a against the still's #2eb05c / #de9c20 —
the glass's own top gradient (94 % + white, unchanged since BIGGER TILES). The zooms: `Downloads\NEON\password-brighter\zoom-{tiles,keys}-front-night.png`.

## THE LAYOUT RED (found + fixed in this pass)
The first full look run: 93 / 94 — **NO LAYOUT through the moments: 5 Layout events** in route A (was 0). `PW_DEBUG=1`: every one a
"Style changed" on `SPAN.pw-key-label` — the key's `text-shadow` switched on with its mark. A colour-only switch (the shadow's size always there,
only its colour from a variable) still gave 5: Blink recomputes the overflow on ANY text-shadow change. **The fix:** the shadow on its own layer
(`.pw-key-label::before` — `content: attr(data-t)`, transparent text casting the shadow, `z-index: -1` inside the label), always laid out, shown
by **opacity** on a lit key → Layout 0. The unit check now names the layer + that no other key rule carries a text-shadow.

## THE LOCAL RUN (the Beelink, nothing else busy; its own servers: serve.mjs :5195 plain + :5196 `DAILY_TEST=1 --emu`, fresh emulators)
- unit (`node tests/unit.mjs`): **4,018 / 4,018**
- `password-look.mjs` (all of it): **94 / 94** — 60 fps at 390 × 844 @3x, the CPU slowed 4 ×: 1,388 frames, **p95 16.8 ms, Layout 0, image decodes 0**
- `password-look.mjs --only stills`: 4 / 4 (the pairs in compare2) · `password-moments.mjs`: **58 / 58**
- `e2e-password.mjs`: **42 / 42** · `e2e-smoke.mjs`: **42 / 42**
- No rules / `/api` change → the rules + server tests not run (untouched). RE-PUBLISH: **NO**.

## OPEN FOR BEN
- Nothing new to decide. Your iPhone: the gold + green at arm's length, by day and night — the shadow is meant to be felt more than seen.

## THE CLOUD: GREEN — run 50675841765 (93f167e2; deploy-watch 50675841830 success; harbor skipped — a ci push). LIVE.
