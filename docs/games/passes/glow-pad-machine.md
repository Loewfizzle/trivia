# GLOW WORDS — THE PAD MACHINE (Dec 21 2026) — the pass log

The owner's decisions: `docs/games/plan.md` "GLOW WORDS — THE PAD MACHINE (Ben, Dec 21)". The game's doc: `docs/glow.md` "THE PAD MACHINE".
LOOK + SOUND ONLY: no rule, no score, no hit-zone, no server-judging, no share-card data change (RE-PUBLISH: NO). Built on the Beelink.

## GROUP 0 — the start
- `gh run list`: no red (OC10's last push: tests 50853723359 + harbor 50853723213 green, the later runs skipped). THE INBOX: nothing addressed
  to GLOW WORDS / this pass. THE LAB's export: 242 marks, no FIX — nothing to build. STEP 0: the owner's decisions appended to
  `docs/games/plan.md` (16973427).
- THE BEFORE TABLE (THE PAD TEST's baseline): `tests/integration/gl-pads.mjs --write` against a worktree of 16973427 (the code before the pass)
  on :5174 → `tests/fixtures/gl-pads-before.json` (today's tiles: 390 × 844 → 77.88 pt, gaps 8.63 pt).

## GROUP 1 — THE ART (c161713b)
- **THE CLEAN:** the day painting's edge strips (x 0–6 / 713–720 native: a pale sliver, a black slab) filled with the studio's own colours as a
  soft shadow beside the machine — no seam (`pack.py clean`).
- **THE UPSCALE:** the ncnn GPU build crashes on the Radeon 780M (the radar pass) — the same Real-ESRGAN models run on the CPU through ncnn's
  Python package (`scripts/glow-pack/upscale.py`, tiled 160 + 12 px, 16 threads, ~150 s a painting). PyTorch + spandrel are NOT installed on the
  Beelink (the brief named them) — the radar's own CPU route was used. **THE PICK — 4x-UltraSharp** (`Downloads\NEON\glow-pad\upscale-compare\` —
  left a plain LANCZOS stretch for reference · middle UltraSharp · right Remacri, at 3× phone size ×2): the stripes + the pad faces clean;
  Remacri lays a woven crosshatch on the casing and the pads (`compare-night-stripes.png`, `compare-day-pad-edges.png`) — as on the radar.
- **THE RE-LAY (THE PAD RULE's gap):** Grok's pads are 148 native px with ~10 px gaps — at 390 wide a 5.4-pt gap, today's is 8.63. The
  painting is re-spaced inside its pad well by a piecewise-linear warp (x across the well's rows, y down its height): each pad 148 → 145.5
  (today's 86.88 pt at 430 — the widest phone), each gap → 16.5 (today's 9.63 pt at 430), the gap's 1-px centre line kept, the well's floor
  4–6 px wider into the faceplate around it. The pads land on an exact grid (`art.js#PADS`).
- **THE TRACE** (native px, `pack.py profiles` prints the profiles): each window's inner glass (LCD · score · found strip), the title plate's
  face, the 22 LED cells (Grok's 23 boundaries checked: each sits on a separator, the faces 3–4 px after it) — per look. Overlay shots:
  `Downloads\NEON\glow-pad\overlay\`. Packed: 1290 × 2796 + 860 × 1864 + a blur, WebP — 323 KB the set.
