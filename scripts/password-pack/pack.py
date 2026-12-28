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
# THE JAPANESE MORNING (the owner, Dec 27 — docs/password.md "THE JAPANESE MORNING"): BY DAY the two scenes come from japan-target.zip
# (Downloads\grok\password\scenes): front-day = THE GARDEN (garden.png), back-day = THE SHRINE: shrine-path.png behind + shrine-gate.png in front
# (transparent, its shadow included) as TWO files (run B flies through the gates). Never repainted, only encoded. + plaque.webp (the name plate:
# plaque.mjs renders it) + signs.webp (signs.py: the brushed signs of the shrine's posts, one atlas). The day's board is drawn by the game over
# both scenes, so its table is one fixed set of numbers (DAY_BOARD), not a slots.json. NIGHT's files stay byte for byte what they were.
# RUN B: shrine-path.png comes REPAIRED from japan-target-2.zip (PW_JAPAN2) + life.webp (Grok's two koi + three maple leaves, small, one atlas: LIFE)
# + heads.webp (heads.mjs: WELCOME IN / LOCKED OUT in the plate's lettering, one over the other: HEADS).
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
import sys, os, io, re, json, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = os.environ.get('PW_SRC', os.path.expanduser('~/Downloads/grok/password/redo2'))
OUT = os.path.join(ROOT, 'assets', 'password')
ART = os.path.join(ROOT, 'js', 'games', 'password', 'art.js')
PICS = ['front-night', 'front-day', 'back-night', 'back-day']
NIGHT = ['front-night', 'back-night']
JAPAN = os.environ.get('PW_JAPAN', os.path.expanduser('~/Downloads/grok/password/scenes/japan-target.zip'))
JAPAN2 = os.environ.get('PW_JAPAN2', os.path.expanduser('~/Downloads/grok/password/scenes/japan-target-2.zip'))   # (run B: the repaired path, the koi, the leaves)
HEAD_SRC = os.path.expanduser('~/Downloads/NEON/art-src/password-japan')
PLAQUE_PNG = os.environ.get('PW_PLAQUE', os.path.expanduser('~/Downloads/NEON/art-src/password-japan/plaque.png'))
DAY = {'front-day': {'file': 'garden', 'art': 'garden'}, 'back-day': {'file': 'shrine-path', 'gate': 'shrine-gate', 'art': 'shrine-path'}}
Q_DAY, Q_DAY2 = 84, 81

INSET = 3                                                  # (a lit tile's glass inside its painted slot — the stills: 3 px each side)
PLAQUE = {'front-night': 155, 'back-night': 157}
TAG = {'front-night': [1814, 1887, 312, 978], 'back-night': [1932, 2005, 320, 971]}
# THE DAY'S LACQUER BOARD (one, the same place for both words): the slots 162 px at x 212 387 562 737 912, y 652 826 1000 1174 1348 1522, the
# frame 163,599 to 1127,1739. The tag = measured on the two approved screens (screen-1 / screen-2: 197.7 / 191.7 px of 402 wide, 28 tall)
DAY_BOARD = {'cols': [212, 387, 562, 737, 912], 'rows': [652, 826, 1000, 1174, 1348, 1522], 'frame': [163, 599, 1127, 1739], 'plaque': 192}
DAY_TAG = {'front-day': [1839, 1929, 328, 962], 'back-day': [1839, 1929, 337, 953]}
PLAQUE_BOX = [257, 96, 777, 533]   # (plaque.png's place on the picture: x, y, w, h, its 30 px of air included)

def table():
    """THE MEASUREMENTS from slots.json (the slots' exact boxes) + the stills' tag + the name plate"""
    S = json.load(open(os.path.join(SRC, 'slots.json'), encoding='utf-8'))
    T = {}
    for name in NIGHT:
        g = S[name]; sl = g['slots']; f = g['frameBox']
        assert g['cols'] == 5 and g['rows'] == 6 and g['slotSize'] == 162, name
        cols = [next(q['x0'] for q in sl if q['col'] == c and q['row'] == 0) + INSET for c in range(5)]
        rows = [next(q['y0'] for q in sl if q['row'] == r and q['col'] == 0) + INSET for r in range(6)]
        for q in sl: assert q['x1'] - q['x0'] == 162 and q['y1'] - q['y0'] == 162 and q['x0'] + INSET == cols[q['col']] and q['y0'] + INSET == rows[q['row']], (name, q)
        T[name] = {'cols': cols, 'rows': rows, 'w': 162 - 2 * INSET, 'h': 162 - 2 * INSET, 'frame': [f['x0'], f['y0'], f['x1'], f['y1']],
                   'foot': f['y1'], 'plaque': PLAQUE[name], 'tag': TAG[name]}
    for name in DAY:
        b = DAY_BOARD
        T[name] = {'cols': [x + INSET for x in b['cols']], 'rows': [y + INSET for y in b['rows']], 'w': 156, 'h': 156, 'frame': b['frame'], 'foot': b['frame'][3],
                   'plaque': b['plaque'], 'tag': DAY_TAG[name]}
    return T
TABLE = table()
PLATE = {'x': 65, 'y': 2013, 'w': 1160, 'h': 643}
# the keys on the plate (the redo2 stills, measured on all four): a face 103.5 px wide; row 3 = ENTER (1.5 x) + 7 letters + DEL (1.5 x)
KEYS = {'w': 103.5, 'rows': [
  {'top': 2043, 'h': 184, 'left': 75, 'pitch': 115.22, 'n': 10},
  {'top': 2243, 'h': 184, 'left': 133, 'pitch': 115.13, 'n': 9},
  {'top': 2443, 'h': 183, 'left': 248, 'pitch': 115.17, 'n': 7, 'go': [81, 155], 'back': [1054, 155]},
]}

def day_pic(n, mode='RGB'):
    with zipfile.ZipFile(JAPAN if n in ('garden', 'shrine-gate') else JAPAN2) as z:
        name = next(x for x in z.namelist() if x.endswith('/' + n + '.png') or x == n + '.png')
        return Image.open(io.BytesIO(z.read(name))).convert(mode)

KOI, SHADE, LEAF = (150, 350), (60, 140), 96
def life():
    """the koi (150 x 350, head up, under the water's tint: .10 since Dec 28: at .26 their white bodies were gone over the bright water), the three leaves (96 px), the koi's shadows (filled dark + blurred once, here)"""
    x1, x2 = 2 * KOI[0] + 6, 2 * KOI[0] + LEAF + 12
    im = Image.new('RGBA', (x2 + SHADE[0], KOI[1]), (0, 0, 0, 0)); koi, shade, leaf = [], [], []
    for i in (0, 1):
        k = day_pic(f'koi-{i + 1}', 'RGBA'); a = k.getchannel('A')
        t = Image.composite(Image.blend(k.convert('RGB'), Image.new('RGB', k.size, (20, 90, 100)), .10), Image.new('RGB', k.size, (20, 90, 100)), a.point(lambda v: 255 if v else 0)); t.putalpha(a)
        im.paste(t.resize(KOI, Image.LANCZOS), (i * (KOI[0] + 3), 0)); koi.append([i * (KOI[0] + 3), 0, *KOI])
        s = Image.new('L', k.size, 0); s.paste(a.resize((264, 640), Image.LANCZOS), (18, 30)); s = s.filter(ImageFilter.GaussianBlur(18)).resize(SHADE, Image.LANCZOS)
        d = Image.new('RGBA', SHADE, (5, 42, 51, 0)); d.putalpha(s); im.paste(d, (x2, i * (SHADE[1] + 8))); shade.append([x2, i * (SHADE[1] + 8), *SHADE])
    def warm(p):   # (GROUP 6: the leaves' crimson read pink beside the painted maple: the picture's own warm red)
        r, g, b, a = p.split(); return Image.merge('RGBA', [r.point(lambda v: v * .97), Image.blend(g, r, .17), b.point(lambda v: v * .5), a])
    for i in range(3): im.paste(warm(day_pic(f'leaf-{i + 1}', 'RGBA').resize((LEAF, LEAF), Image.LANCZOS)), (x1, i * (LEAF + 8))); leaf.append([x1, i * (LEAF + 8), LEAF, LEAF])
    im.save(os.path.join(OUT, 'life.webp'), 'WEBP', quality=86, method=6, exact=True)
    return {'src': 'life.webp', 'koi': koi, 'shade': shade, 'leaf': leaf}
def heads():
    """the two end headlines, the same box each (heads.mjs's 1260 x 270 cut to the ink's line)"""
    box = (58, 80, 1072, 190); w, h = box[2] - box[0], box[3] - box[1]
    im = Image.new('RGBA', (w, h * 2), (240, 196, 105, 0))
    for i, f in enumerate(('head-in', 'head-out')):
        g = Image.open(os.path.join(HEAD_SRC, f + '.png')).convert('RGBA').crop(box); b = g.getbbox(); x = (w - (b[2] - b[0])) // 2 - b[0]
        im.paste(g, (x, i * h))
    a = im.getchannel('A'); im = Image.merge('RGBA', [Image.new('L', im.size, v) for v in (240, 196, 105)] + [a.point(lambda v: min(255, round(v / 17) * 17))])   # (one flat gold: only its edge is drawn)
    im.save(os.path.join(OUT, 'heads.webp'), 'WEBP', lossless=True, quality=100, method=6)
    return {'src': 'heads.webp', 'w': w, 'h': h}

def save(im, f, q): im.save(os.path.join(OUT, f), 'WEBP', quality=q, method=6)
LOW = (860, 1864)

def pack():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.webp'): os.remove(os.path.join(OUT, f))
    files = {}; T = {n: dict(TABLE[n]) for n in PICS}
    import moments, signs                                  # (LOOK PASS 2: the night moments' pieces — cut from the same paintings)
    MOM = moments.build(SRC, OUT, {n: TABLE[n]['frame'] for n in NIGHT})
    for name in NIGHT:
        im = Image.open(os.path.join(SRC, name + '.png')).convert('RGB')
        assert im.size == (1290, 2796), (name, im.size)
        save(im, name + '.webp', 84)
        save(im.resize(LOW, Image.LANCZOS), name + '-2x.webp', 80)
        b = im.resize((72, 156), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
        save(ImageEnhance.Brightness(b).enhance(0.5), name + '-blur.webp', 70)
        T[name].update({'src': name + '.webp', 'src2': name + '-2x.webp', 'blur': name + '-blur.webp'})
    for name, d in DAY.items():
        im = day_pic(d['file']); f = d['art']
        assert im.size == (1290, 2796), (name, im.size)
        save(im, f + '.webp', Q_DAY); save(im.resize(LOW, Image.LANCZOS), f + '-2x.webp', Q_DAY2)
        whole = im
        T[name].update({'src': f + '.webp', 'src2': f + '-2x.webp', 'blur': f + '-blur.webp'})
        if 'gate' in d:
            g = day_pic(d['gate'], 'RGBA'); whole = Image.alpha_composite(im.convert('RGBA'), g).convert('RGB')
            save(g, d['gate'] + '.webp', 88); save(g.resize(LOW, Image.LANCZOS), d['gate'] + '-2x.webp', 88)
            T[name].update({'gate': d['gate'] + '.webp', 'gate2': d['gate'] + '-2x.webp'})
        b = whole.resize((72, 156), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
        save(ImageEnhance.Brightness(b).enhance(0.8), f + '-blur.webp', 70)
    pl = Image.open(PLAQUE_PNG).convert('RGBA')
    save(pl.resize((PLAQUE_BOX[2], PLAQUE_BOX[3]), Image.LANCZOS), 'plaque.webp', 90)
    save(pl.resize((round(PLAQUE_BOX[2] * 2 / 3), round(PLAQUE_BOX[3] * 2 / 3)), Image.LANCZOS), 'plaque-2x.webp', 88)
    SIGNS = signs.build(JAPAN, OUT)
    LIFE, HEADS = life(), heads()
    for f in sorted(os.listdir(OUT)): files[f] = os.path.getsize(os.path.join(OUT, f))
    J = lambda o: json.dumps(o, separators=(', ', ': '))
    lines = [
      "// THE PASSWORD — THE PICTURES (THE LOOK REDO). GENERATED by scripts/password-pack/pack.py — never edit by hand (docs/password.md \"THE LOOK REDO\").",
      "// NIGHT: Grok's two painted scenes (THE FRONT DOOR / THE BACK ROOM). DAY (THE JAPANESE MORNING): THE GARDEN (front-day) and THE SHRINE (back-day: `src` = the",
      "// path behind, `gate` = the gate in front, transparent), the lacquer board on them drawn by the game (day.js), PLAQUE = the name plate, SIGNS = the brushed signs,",
      "// LIFE = the koi + the leaves, HEADS = the end's two headlines. Each",
      "// 1290 x 2796 px = a 430 x 932 pt phone at 3x (`src`), its LOW TIER (860 x 1864 — the quality step: `src2`) + a tiny pre-blurred copy (`blur`: a",
      "// wider screen's sides). THE MEASUREMENTS are in the picture's own px (/ 3 = pt): each tile's left (`cols`) + top (`rows`), a lit tile's",
      "// size (`w` x `h`), the panel's frame box + its foot, the name plate's top, the door tag (top, bottom, left, right); PLATE + KEYS = the painted keypad plate + the",
      "// stills' keys on it (the same on all four). FILES = every file's bytes (THE BUDGET — tests/password-look.test.mjs).",
      "const u = f => new URL(`../../../assets/password/${f}`, import.meta.url).href;",
      "export const PIC_W = 1290, PIC_H = 2796, PX_PT = 3;",
      "export const PICS = Object.freeze({",
    ]
    addrs = lambda s: re.sub(r'"([^"]+\.webp)"', lambda m: "u('" + m.group(1) + "')", s)
    for name in PICS: lines.append(f"  '{name}': Object.freeze({addrs(J(T[name]))}),")
    lines += ["});", f"export const PLATE = Object.freeze({J(PLATE)});", f"export const KEYS = Object.freeze({J(KEYS)});",
              f"export const PLAQUE = Object.freeze({addrs(J({'box': PLAQUE_BOX, 'src': 'plaque.webp', 'src2': 'plaque-2x.webp'}))});",
              f"export const SIGNS = Object.freeze({addrs(json.dumps(SIGNS, separators=(', ', ': '), ensure_ascii=False))});",
              f"export const LIFE = Object.freeze({addrs(J(LIFE))});", f"export const HEADS = Object.freeze({addrs(J(HEADS))});"]
    # THE MOMENTS (LOOK PASS 2 — moments.py, night only): the peephole's cover + knob, the door's edge, the vault wheel's sprite + plate,
    # the panel's frame — picture px; every file name an address
    def addr(o):
        if isinstance(o, dict): return {k: addr(v) for k, v in o.items() if k != 'rest'}
        if isinstance(o, list): return [addr(v) for v in o]
        return o
    ms = addrs(J(addr(MOM)))
    lines += [f"export const MOMENTS = {ms};", "export const FILES = Object.freeze({"]
    lines += [f"  '{f}': {n}," for f, n in files.items()] + ["});", ""]
    with open(ART, 'w', newline='\n', encoding='utf-8') as fh: fh.write('\n'.join(lines))
    for f, n in files.items(): print(f'{f:28s} {n // 1024:5d} KB')
    print('->', ART)

def overlay(out):
    """the overlay shots: every slot (cyan), the panel's foot + the plaque's top (yellow), the tag (green), the plate + its keys (magenta)"""
    os.makedirs(out, exist_ok=True)
    for name in NIGHT:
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
