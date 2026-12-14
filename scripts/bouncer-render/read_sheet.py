# THE BOUNCER — THE CONTACT SHEET (B2a-FIX 1: FAIR TO JUDGE — docs/bouncer.md "THE CONTACT SHEET"; B2a's READABILITY SHEET, extended).
# Plain Python (Pillow):
#   python -P -E scripts/bouncer-render/read_sheet.py [--from masters|draft] [--out <folder>] [--w 402] [--only rex,snow] [--props cap,vip] [--next]
# EVERY PROP × EVERY BODY THAT MAY CARRY IT, each tile at THE REAL PHONE SIZE: the game's own screen (the street, the doorway, the
# posts + rope, the sign's place) at 1 px a point of a 390 / 402 / 430 pt phone, the guest AT THE ROPE's scale, the face in frame —
# cut from just over the sign's bottom edge down to the hips — and placed by THE FIT, as the game places them (a wide guest a step
# back, shifted into the doorway). Named "body · prop". A pair THE BAN TABLE bans (js/games/bouncer/
# tuning.js — read here through node) is not on the sheet unless --banned asks for it (then it is marked BANNED). Saved as PNG,
# OUTSIDE the repo: <out>/<w>-<body>-<n>.png (12 tiles a picture: looked at near 1 : 1) + <out>/tiles/<body>-<prop>.png (one a tile).
# The verdicts live in the pass's doc (THE FRESH-EYES REVIEWER judges this sheet tile by tile).
import os, sys, json, subprocess
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bn_common as C

argv = sys.argv[1:]
arg = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
KIND = arg('--from', 'masters'); MK = 0.5 if KIND == 'draft' else 1.0
OUT = arg('--out', os.path.join(C.WORK, '..', 'contact')); os.makedirs(os.path.join(OUT, 'tiles'), exist_ok=True)
W = int(arg('--w', '402')); H = {390: 844, 402: 874, 430: 932}[W]
ONLY = arg('--only', ','.join(C.GUESTS)).split(',')
SIGN_B = int(arg('--sign', '208'))                     # the sign's bottom edge on the lab's page, pt (the same at every phone: tests/integration/bouncer-lab.mjs prints it)
TILE_H = int(arg('--tile', '610'))                     # (down past a short guest's collar: Jay's neck is 0.9 m up)
K = min((H - SIGN_B) / 1.51, W / 0.92); YH = H - (C.EYE - 0.48) * K
GX, GY = C.FRAME_X * C.PX_M, C.Z1 * C.PX_M
PROPS = ['cap', 'cowboy', 'headphones', 'sunglasses', 'leather', 'hoodie', 'hawaiian', 'tracksuit', 'umbrella', 'skateboard', 'balloon', 'boombox',
         'glow', 'phone', 'ticket', 'parrot', 'green', 'pink', 'blue', 'orange', 'vip']
TRAITS = ['mohawk', 'afro', 'bandana', 'roundglasses', 'moustache', 'beard', 'scarf', 'bowtie']
OUTFITS = ('leather', 'hoodie', 'hawaiian', 'tracksuit')
WANT = arg('--props', ','.join(PROPS + TRAITS)).split(',')
NEXT_X = float(arg('--nextx', '0.30'))        # the NEXT guest's spot (js/games/bouncer/view.js#SLOT_X[1])
NEXT_S = float(arg('--nexts', '0.42'))

def bans():
    """THE BAN TABLE, from the game's own file → {body: set of prop / trait keys}"""
    js = ("import { BAN, BAN_T, BODIES, PROPS, TRAIT_KEYS } from './js/games/bouncer/tuning.js';"
          "const o = {}; BODIES.forEach((b, i) => { o[b] = [...PROPS.map((p, k) => (BAN[i] >> k) & 1 ? p.id : null), ...TRAIT_KEYS.map((t, k) => (BAN_T[i] >> k) & 1 ? t : null)].filter(Boolean); });"
          "console.log(JSON.stringify(o));")
    try:
        r = subprocess.run(['node', '--input-type=module', '-e', js], cwd=os.path.join(HERE, '..', '..'), capture_output=True, text=True, timeout=30)
        return {k: set(v) for k, v in json.loads(r.stdout).items()}
    except Exception as e:
        print('(THE BAN TABLE could not be read:', e, '— every rendered pair is on the sheet)'); return {}
BAN = bans()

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

_meta = {}
def meta(g):
    if g not in _meta:
        f = os.path.join(C.WORK, KIND, g, 'props', 'props.json'); _meta[g] = json.load(open(f)) if os.path.exists(f) else {}
    return _meta[g]

_cache = {}
def full(g, frame, props):
    """a guest's whole master frame with what they wear on it"""
    key = (g, frame, tuple(props))
    if key in _cache: return _cache[key]
    d = os.path.join(C.WORK, KIND, g)
    of = [p for p in props if p in OUTFITS]
    f = os.path.join(d, 'outfits', '%s+%s.png' % (frame, of[0])) if of else os.path.join(d, frame + '.png')
    im = Image.open(f).convert('RGBA')
    m = meta(g)
    for p in props:
        if p in OUTFITS or p.startswith('_'): continue
        pr = Image.open(os.path.join(d, 'props', p + '.png')).convert('RGBA')
        im.alpha_composite(pr, (round((GX + m[p]['x']) * MK), round((GY + m[p]['y']) * MK)))
    if len(_cache) > 40: _cache.clear()
    _cache[key] = im
    return im

def frame_of(g, props):
    m = meta(g)
    for p in props:
        if p in m and m[p].get('ref'): return m[p]['ref']
    return 'n-idle'

def put(scr, g, props, s, cx, mirror=False):
    im = full(g, frame_of(g, props), props)
    if mirror: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    S = K * s / C.PX_M / MK
    im = im.resize((max(1, round(im.width * S)), max(1, round(im.height * S))), Image.LANCZOS)
    gx = (C.RES[0] * MK - GX * MK) if mirror else GX * MK
    scr.alpha_composite(im, (round(cx - gx * S), round(YH + C.EYE * K * s - GY * MK * S)))

_front = {}
def front(scr):
    fd = os.path.join(C.WORK, 'masters', 'front')
    if 'rope' not in _front:
        r = Image.open(os.path.join(fd, 'rope0.png')).convert('RGBA'); S = K / C.PX_M
        _front['rope'] = r.resize((round(r.width * S), round(r.height * S)), Image.LANCZOS)
        _front['door'] = Image.open(os.path.join(fd, 'door.png')).convert('RGBA').resize((W, H), Image.LANCZOS)
    scr.alpha_composite(_front['rope'], (round(W / 2 - GX * K / C.PX_M), round(YH + C.EYE * K - GY * K / C.PX_M)))
    scr.alpha_composite(_front['door'])

OPEN_M, FIT_MIN = 0.78, 0.5      # THE FIT (js/games/bouncer/view.js): the party at the rope is inside the doorway — a wide guest (or one
                                 # with an umbrella, a board at their side) stands a step back and is shifted so both edges are in
def fit(g, props):
    """→ (scale, the guest's middle on the screen) — the game's own rule, from the same boxes: the body + everything they wear"""
    bb = full(g, frame_of(g, props), props).getchannel('A').point(lambda v: 255 if v > 2 else 0).getbbox()
    L = (GX * MK - bb[0]) / MK; R = (bb[2] - GX * MK) / MK
    s = max(FIT_MIN, min(1.0, OPEN_M * C.PX_M / (L + R))); ks = K * s / C.PX_M; half = OPEN_M * K / 2
    x = W / 2
    if L * ks > half: x = W / 2 - half + L * ks
    elif R * ks > half: x = W / 2 + half - R * ks
    return s, x

def tile(g, prop, where, label):
    scr = street()
    if where == 'rope':
        s, x = fit(g, [prop]); put(scr, g, [prop], s, x)
        if s < 0.995: label += ' · stands at x %.2f' % s
    else:
        put(scr, g, [prop], NEXT_S, W / 2 + NEXT_X * W, True)          # the NEXT guest: on their side, mirrored (their raised arm is outside)
        put(scr, 'snow' if g != 'snow' else 'rain', [], 1.0, W / 2)
    front(scr)
    d = ImageDraw.Draw(scr)
    d.rectangle((W * 0.07, 0, W * 0.93, SIGN_B), fill=(8, 6, 20), outline=(255, 47, 160), width=2)         # the sign's place
    top = max(0, SIGN_B - 26)
    t = scr.crop((0, top, W, min(H, top + TILE_H))).convert('RGB')
    ImageDraw.Draw(t).text((W * 0.10, 6), label, fill=(255, 255, 255))
    return t

def grid(tiles, cols):
    w, h = tiles[0].size; rows = (len(tiles) + cols - 1) // cols
    sh = Image.new('RGB', (w * cols + 4 * (cols - 1), h * rows + 4 * (rows - 1)), (0, 0, 0))
    for i, t in enumerate(tiles): sh.paste(t, ((i % cols) * (w + 4), (i // cols) * (h + 4)))
    return sh

n_tiles = 0
for g in ONLY:
    if not os.path.isdir(os.path.join(C.WORK, KIND, g, 'props')): print('-', g, 'has no props yet'); continue
    m = meta(g); have_o = os.path.isdir(os.path.join(C.WORK, KIND, g, 'outfits'))
    props = []
    for p in WANT:
        banned = p in BAN.get(g, ())
        if banned and '--banned' not in argv: continue
        if p in OUTFITS:
            if not have_o or not os.path.exists(os.path.join(C.WORK, KIND, g, 'outfits', 'n-idle+%s.png' % p)): continue
        elif p not in m: continue
        props.append((p, banned))
    for where in (('rope', 'next') if '--next' in argv else ('rope',)):
        tiles = []
        for p, banned in props:
            t = tile(g, p, where, '%s · %s%s%s' % (g, p, ' · BANNED' if banned else '', '' if where == 'rope' else ' · the next guest'))
            if where == 'rope': t.save(os.path.join(OUT, 'tiles', '%s-%s.png' % (g, p)))
            tiles.append(t)
        for k in range(0, len(tiles), 12):
            f = os.path.join(OUT, '%d-%s%s-%d.png' % (W, g, '' if where == 'rope' else '-next', k // 12 + 1)); grid(tiles[k:k + 12], 4).save(f)
        n_tiles += len(tiles)
        print(g, where, len(tiles), 'tiles', '(does not fit: %s)' % ', '.join(m.get('_nofit', {})) if m.get('_nofit') else '')
print('->', os.path.abspath(OUT), n_tiles, 'tiles at', W, 'pt · sign bottom', SIGN_B, '· k', round(K, 1), 'pt per m · horizon', round(YH))
