# THE BOUNCER — B2a THE RENDER RIG, step 4: THE PACK (docs/bouncer.md "THE SPRITES"). Plain Python (Pillow), no Blender:
#   python -P -E scripts/bouncer-render/pack.py [--from draft|masters] [--only rex,snow] [--out assets/bouncer]
# Reads the rendered masters (OUTSIDE the repo: <WORK>/masters/<guest>/ — the whole fixed frame, transparent) and writes what the
# site loads: WebP atlases + ONE manifest (assets/bouncer/guests.json). Nothing is rendered here: a re-pack costs seconds, and the
# sizes below are the only place a sprite's resolution is decided.
#   A SPRITE = [atlas, x, y, w, h, ox, oy, res1000]: its box in the atlas, its top-left corner measured from THE GROUND POINT (the
#   spot under the guest; master pixels — PX_M a metre at the rope), and the scale it is stored at (× 1000).
#   '<frame>@r' = THE ROPE's sprite of a standing frame: since the memory pass it IS the frame's own (stored once, whole, full size —
#   the game scales it down for the line); the walk + the exits are stored small (they move).
import time
import os, sys, json, math
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bn_common as C

argv = sys.argv[1:]
arg = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
SRC = os.path.join(C.WORK, arg('--from', 'masters'))
OUT = os.path.abspath(arg('--out', os.path.join(HERE, '..', '..', 'assets', 'bouncer')))
ONLY = arg('--only', '').split(',') if '--only' in argv else C.GUESTS
MASTER = 0.5 if arg('--from', 'masters') == 'draft' else 1.0     # (a draft master is half size)
Q = int(arg('--q', '80'))

GROUND = (C.FRAME_X * C.PX_M, C.Z1 * C.PX_M)
ROPE_CUT = (C.Z1 - 0.15) * C.PX_M           # the rope sprite's last row (master px): 0.15 m over the ground
# the stored scale of a frame (× the master's): the line (the NEXT guest stands at 0.47 ×) · the walk (0.47 → 1, in 0.15–0.5 s) · the two exits
# (sliding off + fading in 0.36 s). THE MEMORY RULE: a stored px is 4 bytes decoded on the phone — only what stands STILL at the rope is full size.
RES = lambda name: 0.75 if name.startswith('rl-') else 1.0 if 'idle' in name else 0.4 if 'walk' in name else 0.3   # (both arms up: HANDS NIGHT's rare "a big thing + a small thing" — three quarters)
# an exit's four side steps are stored as TWO (the two strides): steps 4 + 6 are steps 3 + 5 again — the same box, the same anchors
ALIAS = {'away4': 'away3', 'away6': 'away5', 'in4': 'in3', 'in6': 'in5'}
ROPE = lambda name: 'idle' in name          # these also come at the rope's size
ROPE_OUTFIT = 0.75                          # an outfit's overlay at the rope: cloth, no face — three quarters is enough (it is 4 outfits a guest)
# THE BAN TABLE's outfits (js/games/bouncer/tuning.js#BAN — tests/bouncer-lab.test.mjs holds the two lists together): a body never
# wears these, so they are not packed
OUTFIT_SKIP = C.OUTFIT_SKIP
SECOND = lambda name: name.startswith('rl-')  # HANDS NIGHT only → the guest's second atlas

def load(path):
    im = Image.open(path).convert('RGBA')
    if MASTER != 1.0: im = im.resize((round(im.width / MASTER), round(im.height / MASTER)), Image.LANCZOS)
    return im

def cut(im, res, bottom=None):
    """the sprite of a master: cropped to what is drawn (alpha > 2), scaled → (image, ox, oy) in master px from THE GROUND POINT"""
    a = im.getchannel('A').point(lambda v: 255 if v > 2 else 0)
    if bottom is not None: a.paste(0, (0, int(bottom), im.width, im.height))
    bb = a.getbbox()
    if not bb: return None
    c = im.crop(bb)
    if bottom is not None and bb[3] >= int(bottom): pass
    if res != 1.0: c = c.resize((max(1, round(c.width * res)), max(1, round(c.height * res))), Image.LANCZOS)
    return c, bb[0] - GROUND[0], bb[1] - GROUND[1]

# THE RULE PROPS READ FIRST: the 21 things the sign can ask for get a thin bright edge (the troublemaker's traits do not)
RULE_PROPS = {'cap', 'cowboy', 'headphones', 'sunglasses', 'umbrella', 'skateboard', 'balloon', 'boombox', 'glow', 'phone', 'ticket', 'parrot', 'red', 'yellow', 'green', 'blue', 'vip'}
CUFF_KEYS = {'red', 'yellow', 'green', 'blue', 'vip', 'ticket'}       # (B2a-FIX 2: neon bands — a halo in their own colour, like the glow sticks'; THE PACKAGE, PART 1: + the gold VIP band + the ticket — "hard to see")
HANDS_ONLY = {'umbrella', 'skateboard', 'balloon', 'boombox', 'glow', 'phone'}       # fetched on HANDS NIGHT only (the guest's '-ph' atlas)
GLOW = 6
def edge(im):
    """a thin bright edge round a prop: its own shape grown 3 px, blurred, in white, under it"""
    big = Image.new('RGBA', (im.width + 2 * GLOW, im.height + 2 * GLOW), (0, 0, 0, 0)); big.paste(im, (GLOW, GLOW))
    # (from the prop's SOLID shape only: over groomed hair a prop's layer carries a faint haze of alpha between the strands — grown
    #  and blurred, that haze became a pale box round the sunglasses)
    a = big.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    halo = a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.4)).point(lambda v: min(255, int(v * 0.5)))
    out = Image.new('RGBA', big.size, (255, 250, 235, 0)); out.putalpha(halo)
    out.alpha_composite(big)
    return out

class Atlas:
    """a shelf packer: tallest first, 2 px between sprites — tried at every width from 1024 to 4096 px, the smallest sheet wins
    (every px of a sheet is 4 bytes of the phone's memory once it is decoded: the empty ones too)"""
    def __init__(self): self.items = []
    def add(self, key, im, ox, oy, res): self.items.append((key, im, ox, oy, res))
    def lay(self, W):
        order = sorted(range(len(self.items)), key=lambda i: (-self.items[i][1].height, -self.items[i][1].width))
        x = y = row = 0; place = {}; wide = 0
        for i in order:
            im = self.items[i][1]
            if x and x + im.width > W: x = 0; y += row + 2; row = 0
            place[i] = (x, y); x += im.width + 2; row = max(row, im.height); wide = max(wide, x - 2)
        return place, wide, y + row
    def build(self):
        if not self.items: return Image.new('RGBA', (1, 1)), {}
        lo = max(1024, max(it[1].width for it in self.items))
        best = None
        for W in range(lo, 4096 + 1, 32):       # (never taller than 4096 px when a width up to 4096 allows it: a phone's bitmap has a longest side)
            place, wide, H = self.lay(W)
            key = (H > 4096, wide * H)
            if best is None or key < best[3]: best = (place, wide, H, key)
        place, wide, H = best[:3]
        sheet = Image.new('RGBA', (wide, max(1, H)), (0, 0, 0, 0))
        out = {}
        for i, (key, im, ox, oy, res) in enumerate(self.items):
            px, py = place[i]; sheet.paste(im, (px, py))
            out[key] = [px, py, im.width, im.height, round(ox, 1), round(oy, 1), round(res * 1000)]
        self.used = sum(it[1].width * it[1].height for it in self.items) / (wide * max(1, H))
        return sheet, out

def save(sheet, path):
    sheet.save(path, 'WEBP', quality=Q, alpha_quality=92, method=6, exact=False)
    return os.path.getsize(path)

def front(man):
    """THE FRONT: the still street (Grok's layers, flattened — B2b brings them alive one by one), the doorway, the posts + rope"""
    from PIL import ImageChops
    L = os.path.join(C.SRC, 'scene'); two = lambda *p: Image.open(os.path.join(L, *p)).convert('RGBA')
    st = two('layers', '01-sky@2x.png')
    for n in ('layers/02-far-skyline', 'layers/02b-far-skyline-windows', 'layers/03-buildings', 'signs/billboard-frame', 'signs/sign-hotel-LIT', 'signs/sign-arcade-LIT',
              'signs/sign-diner-LIT', 'signs/sign-records-LIT', 'signs/sign-open-LIT', 'signs/sign-marquee-LIT', 'layers/05-street'):
        st.alpha_composite(two(*(n + '@2x.png').split('/')))
    for n in ('layers/05b-street-reflections', 'layers/06b-door-spill'):          # light: laid on as light (screen)
        l = two(*(n + '@2x.png').split('/')); lit = Image.new('RGB', l.size, 0); lit.paste(l.convert('RGB'), mask=l.getchannel('A'))
        st = ImageChops.screen(st.convert('RGB'), lit).convert('RGBA')
    g = two('layers', '05c-traffic-light-red@2x.png'); lit = Image.new('RGB', st.size, 0); lit.paste(g.convert('RGB'), (359 * 2, 778 * 2), g.getchannel('A'))
    st = ImageChops.screen(st.convert('RGB'), lit)
    k = 860 / st.width; st = st.resize((860, round(st.height * k)), Image.LANCZOS)       # (2 × a 430-pt phone; the lab scales it to cover)
    st.save(os.path.join(OUT, 'street.webp'), 'WEBP', quality=82, method=6)
    F = {'street': {'file': 'street.webp', 'w': st.width, 'h': st.height, 'horizon': round(885 * 2 * k)}}
    fd = os.path.join(SRC, 'front')
    dr = load(os.path.join(fd, 'door.png')); size = save(dr, os.path.join(OUT, 'door.webp'))
    F['door'] = {'file': 'door.webp', 'w': dr.width, 'h': dr.height}
    at = Atlas()
    for k_ in range(4):
        c = cut(load(os.path.join(fd, 'rope%d.png' % k_)), 0.7)
        at.add('rope%d' % k_, c[0], c[1], c[2], 0.7)
    sheet, places = at.build(); save(sheet, os.path.join(OUT, 'rope.webp'))
    F['rope'] = {'file': 'rope.webp', 'sprites': places}
    # THE TIMER's line (B2a-FIX 1): the rope's own curve, from the clipped-shut frame — the middle of the velvet at three columns
    # (by both posts + half way) → a curve through them: [x0, y0, cx, cy, x1, y1] in master px from THE GROUND POINT (cx, cy = the
    # control point of the curve that passes through the middle one)
    r0 = load(os.path.join(fd, 'rope0.png')); px = r0.load(); bb = r0.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()
    def mid(x):
        # (between the posts the first thing a column meets from above is the rope: its top edge + half its thickness)
        for y in range(bb[1], bb[3]):
            if px[x, y][3] > 128: return y + 0.016 * C.PX_M
        return None
    pts = []
    for xm in (-0.31, 0.0, 0.31):          # (the rope's free span: the posts stand at ± 0.36 m and beyond)
        x = round(GROUND[0] + xm * C.PX_M); y = mid(x)
        pts.append((x - GROUND[0], (y if y is not None else bb[3] - 40) - GROUND[1]))
    (x0, y0), (xm, ym), (x1, y1) = pts
    F['rope']['line'] = [round(x0), round(y0), round(2 * xm - (x0 + x1) / 2), round(2 * ym - (y0 + y1) / 2), round(x1), round(y1)]
    man['front'] = F
    for f in ('street.webp', 'door.webp', 'rope.webp'): print('front     %-16s %6.0f KB' % (f, os.path.getsize(os.path.join(OUT, f)) / 1024))

DEC = [0.0]
def main():
    os.makedirs(OUT, exist_ok=True)
    mpath = os.path.join(OUT, 'guests.json')
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    man.update({'v': 2, 'pxm': C.PX_M, 'eye': C.EYE, 'd0': C.D0, 'eyeRow': round((C.Z1 - C.EYE) * C.PX_M - GROUND[1], 1)})
    man.setdefault('guests', {})
    total = 0
    for g in ONLY:
        d = os.path.join(SRC, g)
        if not os.path.isdir(d): print('—', g, ': no masters in', d); continue
        anchors = json.load(open(os.path.join(d, 'anchors.json')))
        if MASTER != 1.0: pass   # (the anchors are in full master px whatever the draft's size)
        names = sorted(f[:-4] for f in os.listdir(d) if f.endswith('.png'))
        A = [Atlas(), Atlas(), Atlas(), Atlas(), Atlas(), Atlas()]; SAME = []
        tall = 0
        for n in names:
            if n in ALIAS: continue
            im = load(os.path.join(d, n + '.png'))
            k = 1 if SECOND(n) else 0
            s = cut(im, RES(n))
            if not s: continue
            A[k].add(n, s[0], s[1], s[2], RES(n))
            if n == 'n-idle': tall = -s[2] / C.PX_M
            if ROPE(n): SAME.append((n + '@r', n))        # (a standing frame is stored ONCE, whole, at full size: the rope's + the line's)
        # ---- the props: ONE sprite each (shown on its own frame; the game hangs it on its bone's anchor in every other frame)
        props = {}
        pd = os.path.join(d, 'props')
        if os.path.isdir(pd):
            meta = json.load(open(os.path.join(pd, 'props.json')))
            for key in sorted(meta):
                if key.startswith('_'): continue
                f = os.path.join(pd, key + '.png')
                if not os.path.exists(f): continue
                im = load(f); m = meta[key]
                im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 10 else v))
                # THE AUTOMATIC CHECK's numbers (B2a-FIX 1): the prop's SOLID box (alpha over 110 — never its glow edge), in master px
                # from THE GROUND POINT, and how much of THIS body's face it covers on its own frame (per mille of the face's box)
                solid = im.getchannel('A').point(lambda v: 255 if v > 110 else 0); sb = solid.getbbox()
                if not sb: continue
                face = (meta.get('_parts', {}).get(m['ref']) or {}).get('face')
                fc = 0
                if face:
                    fb = (int(face[0] - m['x']), int(face[1] - m['y']), int(face[2] - m['x']), int(face[3] - m['y']))
                    cb = (max(0, fb[0]), max(0, fb[1]), min(im.width, fb[2]), min(im.height, fb[3]))
                    if cb[2] > cb[0] and cb[3] > cb[1]:
                        hist = solid.crop(cb).histogram(); fc = round(1000 * hist[255] / max(1, (fb[2] - fb[0]) * (fb[3] - fb[1])))
                extra = {'b': [round(m['x'] + sb[0], 1), round(m['y'] + sb[1], 1), round(m['x'] + sb[2], 1), round(m['y'] + sb[3], 1)], 'fc': fc}
                rule = key.replace('-l', '') in RULE_PROPS
                if rule: im = edge(im)
                if key.replace('-l', '') == 'glow':      # GLOW STICKS GLOW: each stick's own colour, blurred wide under it (never a white edge alone)
                    halo = im.filter(ImageFilter.GaussianBlur(5)); halo.putalpha(halo.getchannel('A').point(lambda v: min(255, int(v * 1.6))))
                    halo.alpha_composite(im); im = halo
                elif key in CUFF_KEYS:                    # A NEON BAND GLOWS IN ITS OWN COLOUR (B2a-FIX 2): its colour, blurred under it, a little wider than the edge
                    # (its colour is graded to NEON before this: neon_bands.py — AgX washed yellow to peach)
                    hp = 9 if key == 'vip' else 4
                    big = Image.new('RGBA', (im.width + 2 * hp, im.height + 2 * hp), (0, 0, 0, 0)); big.paste(im, (hp, hp))
                    halo = big.filter(ImageFilter.GaussianBlur(6 if key == 'vip' else 4.5)); halo.putalpha(halo.getchannel('A').point(lambda v: min(255, int(v * 1.9))))
                    if key == 'vip':
                        # (THE GOLD BAND HAS A DARK LINE ROUND IT, as the ticket has — the review's round 7: gold on a yellow shirt
                        #  and pale skin "reads as part of the sleeve". The line parts it from a light shirt, its glow from the dark.)
                        line = Image.new('RGBA', big.size, (52, 22, 0, 0)); line.putalpha(big.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(0.7)))
                        halo.alpha_composite(line)
                    halo.alpha_composite(big); im = halo
                    m = dict(m, x=m['x'] - hp, y=m['y'] - hp)
                bb = im.getchannel('A').point(lambda v: 255 if v > 2 else 0).getbbox()
                if not bb: continue
                pad = GLOW if rule else 0
                k = 3 if key.replace('-l', '') in HANDS_ONLY else 2
                pim = im.crop(bb); pres = 0.85 if k == 3 else 1.0         # (B2a-FIX 1: real-size props are small — a wristband is 60 px — so they are stored whole; the big hand things 0.85)
                if pres != 1.0: pim = pim.resize((max(1, round(pim.width * pres)), max(1, round(pim.height * pres))), Image.LANCZOS)
                A[k].add(key, pim, m['x'] - pad + bb[0], m['y'] - pad + bb[1], pres)
                props[key] = dict({'bone': m['bone'], 'ref': m['ref']}, **extra)
        # ---- the outfits (JACKET NIGHT): the garment — the torso + sleeves — as an overlay over the plain frame. OPAQUE (B2a-FIX 1):
        # its alpha is THE GARMENT'S MATTE (render_outfits.py: the garment alone, as the camera sees it). B2a kept "what changed
        # against the plain frame": where a mint hoodie was close to the cream jumper under it nothing "changed", and the jumper
        # showed through.
        od = os.path.join(d, 'outfits')
        if os.path.isdir(od):
            from PIL import ImageChops
            for f in sorted(os.listdir(od)):
                if not f.endswith('.png') or f.endswith('.matte.png'): continue
                key = f[:-4]; fr = key.split('+')[0]
                if key.split('+')[1] in OUTFIT_SKIP.get(g, ()): continue
                mp = os.path.join(od, key + '.matte.png')
                if not os.path.exists(mp): raise SystemExit('no matte for %s %s: run render_outfits.py %s' % (g, key, g))
                im = load(os.path.join(od, f)); matte = load(mp).getchannel('A')
                # (a hair's breadth in from the matte's soft edge: the garment's last half pixel is the body's colour)
                matte = matte.point(lambda v: 0 if v < 24 else 255 if v > 200 else v)
                ov = im.copy(); ov.putalpha(ImageChops.darker(im.getchannel('A'), matte))
                c = cut(ov, ROPE_OUTFIT)
                if not c: continue
                A[4].add(key, c[0], c[1], c[2], ROPE_OUTFIT); SAME.append((key + '@r', key))
        # ---- the tint layer (a garment the game colours): the same frames, the garment alone
        tint = C.TINTS.get(g)
        if tint and os.path.isdir(os.path.join(d, tint['key'])):
            td = os.path.join(d, tint['key'])
            for f in sorted(os.listdir(td)):
                if not f.endswith('.png'): continue
                fr = f[:-4]
                if fr in ALIAS: continue
                im = load(os.path.join(td, f))
                c = cut(im, RES(fr))
                if not c: continue
                A[5].add(fr + '+' + tint['key'], c[0], c[1], c[2], RES(fr))
                if ROPE(fr): SAME.append((fr + '+' + tint['key'] + '@r', fr + '+' + tint['key']))
        files = {}; sprites = {}
        for k, at in enumerate(A):
            if not at.items: continue
            sheet, places = at.build()
            fn = g + ('', '-rl', '-p', '-ph', '-o', '-t')[k] + '.webp'
            size = save(sheet, os.path.join(OUT, fn)); total += size
            files['a rl p ph o t'.split()[k]] = fn
            for key, v in places.items():
                if k < 2 or k >= 4: sprites[key] = ['a rl p ph o t'.split()[k]] + v
                else: props[key]['s'] = ['a rl p ph o t'.split()[k]] + v
            DEC[0] += sheet.width * sheet.height * 4 / 1e6
            print('%-9s %-16s %4d x %4d  %6.0f KB  %5.1f MB decoded  %d sprites  %d%% used' % (g, fn, sheet.width, sheet.height, size / 1024, sheet.width * sheet.height * 4 / 1e6, len(places), round(100 * at.used)))
        for dst, src in SAME:
            if src in sprites: sprites[dst] = sprites[src]
        for dst, src in ALIAS.items():
            for suf in ('',) + (('+' + tint['key'],) if tint else ()):
                if src + suf in sprites: sprites[dst + suf] = sprites[src + suf]
        man['guests'][g] = {'tall': round(tall, 3), 'atlas': files, 'sprites': sprites,
                            'anchors': {n: anchors[ALIAS.get(n, n)] for n in names if ALIAS.get(n, n) in anchors}, 'props': props}
        if os.path.isdir(pd) and '_m' in meta: man['guests'][g]['m'] = meta['_m']
        # (B2a-FIX 1: next to the anchors — where this body's own parts land on the standing frames, and what does not fit them)
        if os.path.isdir(pd) and '_parts' in meta: man['guests'][g]['parts'] = meta['_parts']
        if os.path.isdir(pd): man['guests'][g]['nofit'] = sorted(meta.get('_nofit', {}))
        if tint and 't' in files: man['guests'][g]['tint'] = {'key': tint['key'], 'colours': tint['colours']}
    if '--front' in argv: front(man)
    # (THE PACKAGE, PART 1: Windows refused this open once — Errno 22, a reader holding the file — AFTER the atlases were written:
    #  a pack whose manifest is the OLD one. The text is made first, then written under a few tries; a refusal still ends red.)
    text = json.dumps(man, separators=(',', ':'), sort_keys=True)
    for go in range(6):
        try:
            with open(mpath, 'w', newline='') as f:
                f.write(text)
            break
        except OSError:
            if go == 5:
                raise
            time.sleep(0.5)
    print('guests.json %.0f KB, the atlases written now: %.2f MB on the wire, %.0f MB decoded' % (os.path.getsize(mpath) / 1024, total / 1e6, DEC[0]))

main()
