# THE PASSWORD — THE LOOK REDO: THE PACK (the owner, Dec 19 — docs/password.md "THE LOOK REDO"; BIGGER TILES + CLEARER KEYS, Dec 20 — "THE
# BIGGER TILES"). Offline, never on the site.
# Grok's four painted backgrounds (1290 x 2796 = a 430 x 932 pt phone at 3x — the owner's approved stills with nothing drawn on them;
# Downloads\grok\password\redo2\{front,back}-{night,day}.png since Dec 20 — the redo2 paintings: the same scenes with a BIGGER tile panel,
# square 162 px slots on all four — RAW ART OFF GIT) -> assets/password/:
#   <stage>-<look>.webp       the full picture, WebP q 84 (THE HIGH TIER)
#   <stage>-<look>-2x.webp    860 x 1864, q 80 (THE LOW TIER — the quality step: a 2x screen / a weak phone / Save-Data)
#   <stage>-<look>-blur.webp  72 x 156, pre-blurred + darkened (the sides of a wider screen / a desktop: the same picture, scaled to cover)
# + js/games/password/art.js (GENERATED: the files' bytes + THE MEASUREMENTS below — never edit art.js by hand).
# + LOOK PASS 2's moments' pieces (moments.py — the peephole's cover, the vault wheel's sprite + plate, cut from the same paintings) + MOMENTS.
#
# THE MEASUREMENTS (in the picture's own px, 1290 x 2796; / 3 = pt at 430):
#   the slots + the panel's frame = Grok's own `slots.json` (delivered with the redo2 paintings: every slot's EXACT box — never re-measured by
#   eye): each tile = its slot inset by INSET px (the approved stills' lit glass fills its slot with ~3 px round it — measured: 3 on every
#   side); `cols` / `rows` = each tile's left / top, `w` x `h` its size (156 x 156 on all four: the reveal never changes the tile size) ·
#   frame = the panel's brass frame box (x0, y0, x1, y1) · foot = its lowest row (the door below it is what gives on a shorter screen) ·
#   plaque = the name plate's top (the scene above the panel is unchanged from the Dec 19 paintings) · tag = the redo2 stills' door tag box
#   (top, bottom, left, right — measured: where the still differs from its painting; CENTRED between the frame's foot and the plate on all
#   four) · PLATE = the painted keypad plate (the same on all four) · KEYS = the redo2 stills' keys on it (measured: the same on all four —
#   10 px side margins, ~12 px gaps, 30 px top / bottom, 16 px between rows; ENTER + DEL 1.5 x wide). Checked with
#   `python pack.py overlay <out dir>` (lines on every slot + the frame + the plate + the keys + the tag: the overlay shots).
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = os.environ.get('PW_SRC', os.path.expanduser('~/Downloads/grok/password/redo2'))
OUT = os.path.join(ROOT, 'assets', 'password')
ART = os.path.join(ROOT, 'js', 'games', 'password', 'art.js')
PICS = ['front-night', 'front-day', 'back-night', 'back-day']

INSET = 3                                                  # (a lit tile's glass inside its painted slot — the stills: 3 px each side)
PLAQUE = {'front-night': 155, 'front-day': 156, 'back-night': 157, 'back-day': 148}
TAG = {'front-night': [1814, 1887, 312, 978], 'front-day': [1840, 1913, 312, 978], 'back-night': [1932, 2005, 320, 971], 'back-day': [1912, 1985, 320, 971]}

def table():
    """THE MEASUREMENTS from slots.json (the slots' exact boxes) + the stills' tag + the name plate"""
    S = json.load(open(os.path.join(SRC, 'slots.json'), encoding='utf-8'))
    T = {}
    for name in PICS:
        g = S[name]; sl = g['slots']; f = g['frameBox']
        assert g['cols'] == 5 and g['rows'] == 6 and g['slotSize'] == 162, name
        cols = [next(q['x0'] for q in sl if q['col'] == c and q['row'] == 0) + INSET for c in range(5)]
        rows = [next(q['y0'] for q in sl if q['row'] == r and q['col'] == 0) + INSET for r in range(6)]
        for q in sl: assert q['x1'] - q['x0'] == 162 and q['y1'] - q['y0'] == 162 and q['x0'] + INSET == cols[q['col']] and q['y0'] + INSET == rows[q['row']], (name, q)
        T[name] = {'cols': cols, 'rows': rows, 'w': 162 - 2 * INSET, 'h': 162 - 2 * INSET, 'frame': [f['x0'], f['y0'], f['x1'], f['y1']],
                   'foot': f['y1'], 'plaque': PLAQUE[name], 'tag': TAG[name]}
    return T
TABLE = table()
PLATE = {'x': 65, 'y': 2013, 'w': 1160, 'h': 643}
# the keys on the plate (the redo2 stills, measured on all four): a face 103.5 px wide; row 3 = ENTER (1.5 x) + 7 letters + DEL (1.5 x)
KEYS = {'w': 103.5, 'rows': [
  {'top': 2043, 'h': 184, 'left': 75, 'pitch': 115.22, 'n': 10},
  {'top': 2243, 'h': 184, 'left': 133, 'pitch': 115.13, 'n': 9},
  {'top': 2443, 'h': 183, 'left': 248, 'pitch': 115.17, 'n': 7, 'go': [81, 155], 'back': [1054, 155]},
]}

def pack():
    os.makedirs(OUT, exist_ok=True)
    files = {}
    import moments                                         # (LOOK PASS 2: the moments' pieces — cut from the same paintings)
    MOM = moments.build(SRC, OUT, {n: TABLE[n]['frame'] for n in PICS})
    for name in PICS:
        im = Image.open(os.path.join(SRC, name + '.png')).convert('RGB')
        assert im.size == (1290, 2796), (name, im.size)
        im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=84, method=6)
        im.resize((860, 1864), Image.LANCZOS).save(os.path.join(OUT, name + '-2x.webp'), 'WEBP', quality=80, method=6)
        b = im.resize((72, 156), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
        ImageEnhance.Brightness(b).enhance(0.5).save(os.path.join(OUT, name + '-blur.webp'), 'WEBP', quality=70, method=6)
    for f in sorted(os.listdir(OUT)): files[f] = os.path.getsize(os.path.join(OUT, f))
    J = lambda o: json.dumps(o, separators=(', ', ': '))
    lines = [
      "// THE PASSWORD — THE PICTURES (THE LOOK REDO). GENERATED by scripts/password-pack/pack.py — never edit by hand (docs/password.md \"THE LOOK REDO\").",
      "// Grok's four painted scenes (the owner's approved stills with nothing drawn on them): THE FRONT DOOR / THE BACK ROOM x NIGHT / DAY, each",
      "// 1290 x 2796 px = a 430 x 932 pt phone at 3x (`src`), its LOW TIER (860 x 1864 — the quality step: `src2`) + a tiny pre-blurred copy (`blur`: a",
      "// wider screen's sides). THE MEASUREMENTS are in the picture's own px (/ 3 = pt): each tile's left (`cols`) + top (`rows`), a lit tile's",
      "// size (`w` x `h`), the panel's frame box + its foot, the name plate's top, the door tag (top, bottom, left, right); PLATE + KEYS = the painted keypad plate + the",
      "// stills' keys on it (the same on all four). FILES = every file's bytes (THE BUDGET — tests/password-look.test.mjs).",
      "const u = f => new URL(`../../../assets/password/${f}`, import.meta.url).href;",
      "export const PIC_W = 1290, PIC_H = 2796, PX_PT = 3;",
      "export const PICS = Object.freeze({",
    ]
    for name in PICS:
        t = dict(TABLE[name]); t.update({'src': '@' + name + '.webp', 'src2': '@' + name + '-2x.webp', 'blur': '@' + name + '-blur.webp'})
        s = J(t)
        for k in ('src', 'src2', 'blur'): s = s.replace('"@' + t[k][1:] + '"', "u('" + t[k][1:] + "')")
        lines.append(f"  '{name}': Object.freeze({s}),")
    lines += ["});", f"export const PLATE = Object.freeze({J(PLATE)});", f"export const KEYS = Object.freeze({J(KEYS)});"]
    # THE MOMENTS (LOOK PASS 2 — moments.py): the peephole's cover + knob, the door's edge, the vault wheel's sprite + plate (+ the day's
    # shadow), the panel's frame — picture px; every file name an address
    def addr(o):
        if isinstance(o, dict): return {k: addr(v) for k, v in o.items() if k != 'rest'}
        if isinstance(o, list): return [addr(v) for v in o]
        if isinstance(o, str) and o.endswith('.webp'): return '@' + o
        return o
    ms = J(addr(MOM))
    import re
    ms = re.sub(r'"@([^"]+)"', lambda m: "u('" + m.group(1) + "')", ms)
    lines += [f"export const MOMENTS = {ms};", "export const FILES = Object.freeze({"]
    lines += [f"  '{f}': {n}," for f, n in files.items()] + ["});", ""]
    with open(ART, 'w', newline='\n', encoding='utf-8') as fh: fh.write('\n'.join(lines))
    for f, n in files.items(): print(f'{f:28s} {n // 1024:5d} KB')
    print('->', ART)

def overlay(out):
    """the overlay shots: every slot (cyan), the panel's foot + the plaque's top (yellow), the tag (green), the plate + its keys (magenta)"""
    os.makedirs(out, exist_ok=True)
    for name in PICS:
        g = TABLE[name]
        for kind, path in [('bg', os.path.join(SRC, name + '.png')), ('still', os.path.join(SRC, 'approved', 'still-' + name + '.png'))]:
            if not os.path.exists(path): continue
            im = Image.open(path).convert('RGB'); d = ImageDraw.Draw(im)
            for t in g['rows']:
                for l in g['cols']: d.rectangle([round(l), round(t), round(l + g['w']) - 1, round(t + g['h']) - 1], outline=(0, 255, 255))
            for y in (g['foot'], g['plaque']): d.line([(0, y), (1290, y)], fill=(255, 255, 0))
            fx0, fy0, fx1, fy1 = g['frame']; d.rectangle([fx0, fy0, fx1 - 1, fy1 - 1], outline=(255, 255, 0))
            d.rectangle([g['tag'][2], g['tag'][0], g['tag'][3] - 1, g['tag'][1] - 1], outline=(0, 255, 0))
            d.rectangle([PLATE['x'], PLATE['y'], PLATE['x'] + PLATE['w'] - 1, PLATE['y'] + PLATE['h'] - 1], outline=(255, 0, 255))
            for r in KEYS['rows']:
                for i in range(r['n']):
                    l = r['left'] + i * r['pitch']; d.rectangle([round(l), r['top'], round(l + KEYS['w']) - 1, r['top'] + r['h'] - 1], outline=(255, 0, 255))
                for k in ('go', 'back'):
                    if k in r: d.rectangle([r[k][0], r['top'], r[k][0] + r[k][1] - 1, r['top'] + r['h'] - 1], outline=(255, 0, 255))
            im.save(os.path.join(out, f'{name}-{kind}.png'))

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'overlay': overlay(sys.argv[2])
    else: pack()
