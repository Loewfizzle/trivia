#!/usr/bin/env python3
"""SIDEWAYS P2A — THE FILES IN (docs/sideways.md "THE ASSETS"): COPIES the owner's delivered pictures into the repo, small. The originals
(Downloads\\grok\\sideways\\ by default) are only READ — never moved, renamed or edited. FREEFALL's pattern (build-freefall-assets.py).

    python -P -E scripts/build-sideways-assets.py [source folder] [--only=sky,clouds]
    (-P -E: nothing is imported from the script's folder / the working folder / the environment; numpy lives in the user's site-packages,
     which -I would hide)

  THE 8 SKY STAGES → assets/sideways/sky/night-1 … night-4.webp · day-1 … day-4.webp (made with Grok for this game: no credit needed)
        night = look\\sky\\sky-N1-purple.png + look\\sky\\v2\\sky-N2-magenta.png · sky-N3-teal.png · sky-N4-midnight.png
        day   = look\\sky\\sky-D1-peach.png  + look\\sky\\v2\\sky-D2-rose.png · sky-D3-gold-r2.png (NOT the old sky-D3-gold.png) · sky-D4-mint.png
        KEPT AT THEIR REAL SIZE (1280 × 720 — the image tool's own: never upscaled), WebP q 96, sharp chroma: THE GRADIENTS MUST NOT
        BAND — measured after the save on the sky's smooth strips: a strip's mean may not step more from row to row than the delivery's
        own + 1 level of 255, and may never stand still for more than 8 rows and then jump (a staircase's tread — the delivery's
        own: 1 – 3 rows). The view adds its own ± 1 level dither when it draws. The worst pixel error is printed. THE STAGES OF A LOOK ARE ALIGNED: the horizon row of every
        stage is measured and must sit within 2 px of its master's (a crossfade never ghosts).
  THE CLOUDS → assets/sideways/sky/clouds.webp — look\\clouds\\clouds-C1-puffs-alpha.png (6 puffs) + clouds-C2-wisps-alpha.png (5 wisps):
        each cloud found by itself (the delivery keeps them apart), cut out and set in its own cell of ONE grey atlas (4 × 3 cells of
        512 × 256; a cloud's alpha = the grey — the delivery's own rule: its light IS its alpha), q 86.
  js/games/sideways/sky-data.js — GENERATED (never edited by hand): each stage's horizon row + its PALETTE measured off the picture (the
        upper sky · the sky at the horizon · the sun · the sea) — the view's haze, cloud tints, water tint and glitter follow the stage
        without a second look at the picture — and the atlas's cells (how much of its cell each cloud fills).
  assets/sideways/sky/CREDITS.md — "made with Grok for this game".
  THE WATER's ripple map is FREEFALL's (assets/freefall/fx/water-normal.webp — reused, no copy).
"""
import sys, os, json
import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
import importlib.util as _ilu
_s = _ilu.spec_from_file_location('art_src', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_src.py'))
art_src = _ilu.module_from_spec(_s); _s.loader.exec_module(art_src)
SRC = art_src.need(ARGS[0]) if ARGS else art_src.source_dir('sideways', r'C:\Users\benja\Downloads\grok\sideways')
ONLY = next((a[7:].split(',') for a in sys.argv[1:] if a.startswith('--only=')), None)
OUT = os.path.join(ROOT, 'assets', 'sideways', 'sky')
DATA = os.path.join(ROOT, 'js', 'games', 'sideways', 'sky-data.js')
os.makedirs(OUT, exist_ok=True)
want = lambda step: ONLY is None or step in ONLY
kb = lambda p: f'{os.path.getsize(p) / 1024:.0f} KB'

W, H = 1280, 720
STAGES = {
    'night': [('look/sky/sky-N1-purple.png', 'purple'), ('look/sky/v2/sky-N2-magenta.png', 'magenta'), ('look/sky/v2/sky-N3-teal.png', 'teal'), ('look/sky/v2/sky-N4-midnight.png', 'midnight')],
    'day': [('look/sky/sky-D1-peach.png', 'peach'), ('look/sky/v2/sky-D2-rose.png', 'rose'), ('look/sky/v2/sky-D3-gold-r2.png', 'gold'), ('look/sky/v2/sky-D4-mint.png', 'mint')],
}
SKY_Q = 96
STEP_MORE, TREAD_MAX = 1.0, 8
CLOUDS = [('look/clouds/clouds-C1-puffs-alpha.png', 6, 'puff'), ('look/clouds/clouds-C2-wisps-alpha.png', 5, 'wisp')]
CELL_W, CELL_H, COLS, ROWS = 512, 256, 4, 3


def horizon(a):
    """the horizon row: where the picture changes most from one row to the next, away from the sun's column (the outer thirds, the lower half)"""
    g = a.astype(np.float32).mean(axis=2)
    side = np.concatenate([g[:, :W // 4], g[:, -W // 4:]], axis=1)
    rows = side.mean(axis=1)
    d = np.abs(rows[1:] - rows[:-1])
    d[:H // 2] = 0
    # (the skyline's base sits ON the sea line: the strongest row-to-row change of the lower half)
    return int(np.argmax(d)) + 1


STRIPS = (slice(8, 120), slice(-120, -8), slice(300, 420), slice(860, 980))


def band(a, y0, y1):
    """BANDING, measured on the sky's smooth strips (rows y0 … y1): → (the worst step of a strip's mean from one row to the next, in levels
    of 255 · the longest TREAD: rows over which a strip's mean stands still (< 0.12 a row) before it jumps ≥ 0.8 — a staircase's step).
    A smooth gradient has small steps and no treads; a banded one stands still for tens of rows, then jumps"""
    step, tread = 0.0, 0
    for sl in STRIPS:
        g3 = a[y0:y1, sl].astype(np.float32).mean(axis=1)
        step = max(step, float(np.abs(g3[1:] - g3[:-1]).max()))
        g = g3.mean(axis=1); run = 0
        for v in np.abs(g[1:] - g[:-1]):
            if v < 0.12:
                run += 1
            else:
                if v > 0.8:
                    tread = max(tread, run)
                run = 0
    return step, tread


def mean(a, y0, y1, x0, x1):
    return [int(round(v)) for v in a[y0:y1, x0:x1].reshape(-1, 3).astype(np.float64).mean(axis=0)]


def sky():
    data = {}
    for look, files in STAGES.items():
        rows = []
        for i, (rel, name) in enumerate(files):
            im = Image.open(art_src.need(os.path.join(SRC, *rel.split('/')))).convert('RGB')
            assert im.size == (W, H), f'{rel}: {im.size} (the stages are 1280 × 720 — kept at their real size)'
            a = np.asarray(im)
            out = os.path.join(OUT, f'{look}-{i + 1}.webp')
            im.save(out, 'WEBP', quality=SKY_Q, method=6, use_sharp_yuv=True)
            b = np.asarray(Image.open(out).convert('RGB'))
            assert b.shape == a.shape
            hz = horizon(a)
            err = np.abs(a.astype(np.int16) - b.astype(np.int16))
            (s0, t0), (s1, t1) = band(a, 20, hz - 150), band(b, 20, hz - 150)
            assert s1 <= s0 + STEP_MORE and t1 <= TREAD_MAX, f'{rel}: the saved sky would band — a step of {s1:.2f} levels a row (the delivery: {s0:.2f}, the line: + {STEP_MORE}), a tread of {t1} rows (the line: {TREAD_MAX})'
            # the sun: the brightest spot of the middle column band, at or above the horizon
            mid = a[max(0, hz - 220):hz, W // 2 - 60:W // 2 + 60].astype(np.float32).sum(axis=2)
            sy, sx = np.unravel_index(int(np.argmax(mid)), mid.shape)
            sun_row = max(0, hz - 220) + int(sy)
            pal = {
                'top': mean(a, 20, 120, 0, W),
                'mid': mean(a, hz // 2 - 40, hz // 2 + 40, 0, W),
                'hor': mean(a, hz - 60, hz - 30, 0, W // 4) if True else None,
                'sun': mean(a, max(0, sun_row - 14), sun_row + 14, W // 2 - 40, W // 2 + 40),
                'sea': mean(a, hz + 40, H - 10, 0, W // 3),
            }
            # (the sky at the horizon: both outer quarters, clear of the skyline's towers — the rows just above the tallest spire are the haze)
            ho = np.concatenate([a[hz - 150:hz - 110, :W // 8], a[hz - 150:hz - 110, -W // 8:]], axis=1).reshape(-1, 3).astype(np.float64).mean(axis=0)
            pal['hor'] = [int(round(v)) for v in ho]
            rows.append({'name': name, 'file': f'{look}-{i + 1}.webp', 'horizon': hz, 'sunRow': sun_row, **pal})
            print(f'  {rel} → {os.path.relpath(out, ROOT)}  {W} × {H}  q {SKY_Q}  {kb(out)}  horizon row {hz} · sun row {sun_row} · worst pixel {int(err.max())} (mean {err.mean():.2f}) · banding: the worst row step {s0:.2f} → {s1:.2f} levels, the longest tread {t0} → {t1} rows')
        base = rows[0]['horizon']
        for r in rows:
            assert abs(r['horizon'] - base) <= 2, f'{look}: {r["name"]}\'s horizon (row {r["horizon"]}) is off its master\'s ({base}) — a crossfade would ghost'
        data[look] = rows
    return data


def islands(mask):
    """the separate clouds of a mask → their boxes (x0, y0, x1, y1), biggest first. A flood fill on a quarter-size mask (no scipy here)"""
    q = 4
    h, w = mask.shape[0] // q, mask.shape[1] // q
    small = mask[:h * q, :w * q].reshape(h, q, w, q).max(axis=(1, 3))
    seen = np.zeros_like(small, bool)
    boxes = []
    for y in range(h):
        for x in range(w):
            if not small[y, x] or seen[y, x]:
                continue
            stack = [(y, x)]; seen[y, x] = True
            x0 = x1 = x; y0 = y1 = y; n = 0
            while stack:
                cy, cx = stack.pop(); n += 1
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and small[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True; stack.append((ny, nx))
            if n >= 12:
                boxes.append((n, x0 * q, y0 * q, (x1 + 1) * q, (y1 + 1) * q))
    boxes.sort(reverse=True)
    return [b[1:] for b in boxes]


def clouds():
    atlas = np.zeros((ROWS * CELL_H, COLS * CELL_W), np.uint8)
    cells = []
    for rel, count, kind in CLOUDS:
        im = Image.open(art_src.need(os.path.join(SRC, *rel.split('/'))))
        assert im.mode == 'RGBA', f'{rel}: {im.mode} (the -alpha file: its alpha is the cloud)'
        al = np.asarray(im)[..., 3]
        boxes = islands(al > 6)
        assert len(boxes) >= count, f'{rel}: {len(boxes)} clouds found, {count} expected'
        for (x0, y0, x1, y1) in boxes[:count]:
            pad = 6
            x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(al.shape[1], x1 + pad), min(al.shape[0], y1 + pad)
            cut = Image.fromarray(al[y0:y1, x0:x1], 'L')
            k = min((CELL_W - 8) / cut.size[0], (CELL_H - 8) / cut.size[1], 1.0)     # (never upscaled)
            if k < 1.0:
                cut = cut.resize((max(1, round(cut.size[0] * k)), max(1, round(cut.size[1] * k))), Image.LANCZOS)
            i = len(cells)
            cx, cy = (i % COLS) * CELL_W, (i // COLS) * CELL_H
            ox, oy = cx + (CELL_W - cut.size[0]) // 2, cy + (CELL_H - cut.size[1]) // 2
            atlas[oy:oy + cut.size[1], ox:ox + cut.size[0]] = np.asarray(cut)
            cells.append({'kind': kind, 'fw': round(cut.size[0] / CELL_W, 3), 'fh': round(cut.size[1] / CELL_H, 3)})
            print(f'    {kind} {i}: {x1 - x0} × {y1 - y0} px of the delivery → {cut.size[0]} × {cut.size[1]} in cell {i} (× {k:.2f})')
    # (every cell's border is clear: a cloud never bleeds into its neighbour under the mipmaps)
    for i in range(len(cells)):
        cx, cy = (i % COLS) * CELL_W, (i // COLS) * CELL_H
        cell = atlas[cy:cy + CELL_H, cx:cx + CELL_W]
        assert cell[0].max() == 0 and cell[-1].max() == 0 and cell[:, 0].max() == 0 and cell[:, -1].max() == 0, f'cell {i}: a cloud touches its cell\'s edge'
    out = os.path.join(OUT, 'clouds.webp')
    Image.fromarray(atlas, 'L').save(out, 'WEBP', quality=86, method=6)
    print(f'  the clouds → {os.path.relpath(out, ROOT)}  {atlas.shape[1]} × {atlas.shape[0]}  {len(cells)} clouds  {kb(out)}')
    return {'cols': COLS, 'rows': ROWS, 'cells': cells}


def credits():
    with open(os.path.join(OUT, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# SIDEWAYS — the sky\n\n'
                'The eight sky stages (`night-1 … night-4.webp`, `day-1 … day-4.webp`) and the clouds (`clouds.webp`): **made with Grok for this game**.\n'
                'No licence needed, no credit required (the delivery: `Downloads\\grok\\sideways\\look\\` — its `README.md` + each folder\'s `notes.txt`).\n\n'
                'Built by `scripts/build-sideways-assets.py` (the pictures are kept at their real size, 1280 × 720 — never upscaled).\n'
                'The water\'s ripple map is FREEFALL\'s (`assets/freefall/fx/water-normal.webp`, made with Grok for FREEFALL — reused, no copy).\n')


def write_data(sky_data, cloud_data):
    hexs = lambda c: '0x' + ''.join(f'{v:02x}' for v in c)
    lines = ['// SIDEWAYS — THE SKY\'s NUMBERS: GENERATED by scripts/build-sideways-assets.py (never edited by hand — docs/sideways.md "THE ASSETS").',
             '// Each stage: its file, its horizon row + its sun\'s row (of 720), and its PALETTE measured off the picture — top (the upper sky) ·',
             '// mid · hor (the sky at the horizon) · sun · sea. THE CLOUDS: the atlas\'s grid + how much of its cell each cloud fills.',
             f'export const SKY_W = {W}, SKY_H = {H};',
             'export const SKY = Object.freeze({']
    for look in ('night', 'day'):
        lines.append(f'  {look}: Object.freeze([')
        for r in sky_data[look]:
            lines.append(f"    Object.freeze({{ name: '{r['name']}', file: '{r['file']}', horizon: {r['horizon']}, sunRow: {r['sunRow']}, top: {hexs(r['top'])}, mid: {hexs(r['mid'])}, hor: {hexs(r['hor'])}, sun: {hexs(r['sun'])}, sea: {hexs(r['sea'])} }}),")
        lines.append('  ]),')
    lines.append('});')
    cells = ', '.join(f"[{c['fw']}, {c['fh']}, {1 if c['kind'] == 'wisp' else 0}]" for c in cloud_data['cells'])
    lines.append(f"/** the atlas: cols × rows cells; a cloud = [the share of its cell's width it fills, of its height, 1 = a wisp (0 = a puff)] */")
    lines.append(f"export const CLOUD_ATLAS = Object.freeze({{ file: 'clouds.webp', cols: {cloud_data['cols']}, rows: {cloud_data['rows']}, cells: Object.freeze([{cells}].map(c => Object.freeze(c))) }});")
    with open(DATA, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(lines) + '\n')
    print(f'  → {os.path.relpath(DATA, ROOT)}')


if ONLY is not None and not (want('sky') and want('clouds')):
    sys.exit('sky-data.js is written from BOTH steps: run the script whole (no --only), or with --only=sky,clouds')
print('THE 8 SKY STAGES'); S = sky()
print('THE CLOUDS'); C = clouds()
credits(); write_data(S, C)
total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.endswith('.webp'))
print(f'assets/sideways/sky: {total / 1024:.0f} KB in all (a look downloads its own four stages + the clouds)')
