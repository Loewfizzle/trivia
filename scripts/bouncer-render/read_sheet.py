# THE BOUNCER — B2a THE READABILITY SHEET (docs/bouncer.md "THE READABILITY TEST"). Plain Python (Pillow):
#   python -P -E scripts/bouncer-render/read_sheet.py [--from masters|draft] [--out <folder>] [--w 430] [--only rex,snow]
# Every RULE PROP on every BODY, AT THE ROPE and AS THE NEXT GUEST, at REAL PHONE SIZE: a tile is the game's own screen (the street, the
# doorway, the posts + rope, the sign's place) at 1 px a point of a 390 / 402 / 430 pt phone, cut from the sign's bottom edge down.
# Written OUTSIDE the repo (Downloads\NEON\bouncer-b2a\read\): <w>-<body>-rope.jpg · <w>-<body>-next.jpg (12 tiles a picture, so a
# picture is looked at near 1 : 1) + <w>-all-rope.jpg (one row a prop, one column a body). The verdicts live in the pass's doc.
import os, sys, json
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bn_common as C

argv = sys.argv[1:]
arg = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
KIND = arg('--from', 'masters'); MK = 0.5 if KIND == 'draft' else 1.0
OUT = arg('--out', os.path.join(C.WORK, '..', 'read')); os.makedirs(OUT, exist_ok=True)
W = int(arg('--w', '430')); H = {390: 844, 402: 874, 430: 932}[W]
ONLY = arg('--only', ','.join(C.GUESTS)).split(',')
SIGN_B = int(arg('--sign', '208'))                     # the sign's bottom edge on the lab's page, pt (the same at every phone: tests/integration/bouncer-lab.mjs prints it)
K = min((H - SIGN_B) / 1.51, W / 0.92); YH = H - (C.EYE - 0.48) * K
GX, GY = C.FRAME_X * C.PX_M, C.Z1 * C.PX_M
PROPS = ['cap', 'cowboy', 'headphones', 'sunglasses', 'leather', 'hoodie', 'hawaiian', 'tracksuit', 'umbrella', 'skateboard', 'balloon', 'boombox',
         'glow', 'phone', 'ticket', 'parrot', 'green', 'pink', 'blue', 'orange', 'vip']
OUTFITS = ('leather', 'hoodie', 'hawaiian', 'tracksuit')
NEXT_X = 0.24        # the NEXT guest's spot (js/games/bouncer/view.js#SLOT_X[1])

_street = None
def street():
    global _street
    if _street is None:
        st = Image.open(os.path.join(C.SRC, 'scene', 'scene-preview@2x.png')).convert('RGB')
        hz = 885 * 2; sc = max(W / st.width, YH / hz, (H - YH) / (st.height - hz))
        st = st.resize((round(st.width * sc), round(st.height * sc)), Image.LANCZOS)
        bg = Image.new('RGBA', (W, H), '#000'); bg.paste(st, (round(W / 2 - st.width / 2), round(YH - hz * sc)))
        _street = bg
    return _street.copy()

_cache = {}
def full(g, frame, props):
    """a guest's whole master frame with what they wear on it"""
    key = (g, frame, tuple(props))
    if key in _cache: return _cache[key]
    d = os.path.join(C.WORK, KIND, g)
    of = [p for p in props if p in OUTFITS]
    f = os.path.join(d, 'outfits', '%s+%s.png' % (frame, of[0])) if of else os.path.join(d, frame + '.png')
    im = Image.open(f).convert('RGBA')
    meta = json.load(open(os.path.join(d, 'props', 'props.json'))) if any(p not in OUTFITS for p in props) else {}
    for p in props:
        if p in OUTFITS or p.startswith('_'): continue
        pr = Image.open(os.path.join(d, 'props', p + '.png')).convert('RGBA')
        im.alpha_composite(pr, (round((GX + meta[p]['x']) * MK), round((GY + meta[p]['y']) * MK)))
    if len(_cache) > 40: _cache.clear()
    _cache[key] = im
    return im

HAND = {'umbrella', 'skateboard', 'balloon', 'boombox', 'glow', 'phone', 'ticket', 'green', 'pink', 'blue', 'orange', 'vip'}
def frame_of(props): return 'r-idle' if any(p in HAND for p in props) else 'n-idle'

def put(scr, g, props, s, cx, mirror=False):
    im = full(g, frame_of(props), props)
    if mirror: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    S = K * s / C.PX_M / MK
    im = im.resize((max(1, round(im.width * S)), max(1, round(im.height * S))), Image.LANCZOS)
    gx = (C.RES[0] * MK - GX * MK) if mirror else GX * MK
    scr.alpha_composite(im, (round(cx - gx * S), round(YH + C.EYE * K * s - GY * MK * S)))

_front = {}
def front(scr):
    fd = os.path.join(C.WORK, KIND, 'front')
    if 'rope' not in _front:
        r = Image.open(os.path.join(fd, 'rope0.png')).convert('RGBA'); S = K / C.PX_M / MK
        _front['rope'] = r.resize((round(r.width * S), round(r.height * S)), Image.LANCZOS)
        _front['door'] = Image.open(os.path.join(fd, 'door.png')).convert('RGBA').resize((W, H), Image.LANCZOS)
    scr.alpha_composite(_front['rope'], (round(W / 2 - GX * K / C.PX_M), round(YH + C.EYE * K - GY * K / C.PX_M)))
    scr.alpha_composite(_front['door'])

def tile(g, prop, where, label):
    scr = street()
    if where == 'rope': put(scr, g, [prop], 1.0, W / 2)
    else:
        put(scr, g, [prop], 0.47, W / 2 + NEXT_X * W, True)          # the NEXT guest: on their side, mirrored (their raised arm is outside)
        put(scr, 'snow' if g != 'snow' else 'rain', [], 1.0, W / 2)
    front(scr)
    d = ImageDraw.Draw(scr)
    d.rectangle((W * 0.16, 0, W * 0.84, SIGN_B), fill=(8, 6, 20), outline=(255, 47, 160), width=2)         # the sign's place
    t = scr.crop((0, max(0, SIGN_B - 44), W, H)).convert('RGB')
    ImageDraw.Draw(t).text((W * 0.18, 8), label, fill=(255, 255, 255))
    return t

def grid(tiles, cols):
    w, h = tiles[0].size; rows = (len(tiles) + cols - 1) // cols
    sh = Image.new('RGB', (w * cols + 4 * (cols - 1), h * rows + 4 * (rows - 1)), (0, 0, 0))
    for i, t in enumerate(tiles): sh.paste(t, ((i % cols) * (w + 4), (i // cols) * (h + 4)))
    return sh

for g in ONLY:
    if not os.path.isdir(os.path.join(C.WORK, KIND, g, 'props')): print('-', g, 'has no props yet'); continue
    have_o = os.path.isdir(os.path.join(C.WORK, KIND, g, 'outfits'))
    # (an outfit this body never wears — THE BAN TABLE, bn_common.OUTFIT_SKIP — was not rendered: no tile)
    props = [p for p in PROPS if p not in OUTFITS or (have_o and p not in C.OUTFIT_SKIP.get(g, ()))]
    for where in ('rope', 'next'):
        tiles = [tile(g, p, where, '%s · %s · %s' % (g.upper(), p.upper(), 'AT THE ROPE' if where == 'rope' else 'THE NEXT GUEST')) for p in props]
        for k in range(0, len(tiles), 12):
            f = os.path.join(OUT, '%d-%s-%s-%d.jpg' % (W, g, where, k // 12 + 1)); grid(tiles[k:k + 12], 4).save(f, quality=90)
        print(g, where, len(tiles), 'tiles')
print('->', os.path.abspath(OUT), 'sign bottom', SIGN_B, 'k', round(K, 1), 'pt per m, horizon', round(YH))
