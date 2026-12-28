# SIDEWAYS U2 - THE PLAYER CAR's PAINT PICTURE (docs/sideways.md "THE NEW CAR"): called by build-sideways-car.mjs -> one 1024 x 1024 lossless
# webp. A texel = [the FIXED colour, 0 where there is none] + alpha 255 (fixed) | 128 (PAINT: rgb 0). So  colour = rgb + paint * (255 - a) / 127
# is right at every blend between the two (linear filtering, mipmaps). Drawn from the owner's sheet (car-E-paint-source.py), its units kept.
#   python -P -E build-sideways-car-paint.py out.webp
import sys
from PIL import Image, ImageDraw
N, S, D = 1024, 4, 150                      # the picture - drawn S times larger - texels a metre
INK, GLASS, VENT = '#1A1220', '#241D33', '#2A2433'
PAINT = (0, 0, 0, 128)
img = Image.new('RGBA', (N * S, N * S), (0x17, 0x10, 0x1F, 255))
hexc = lambda c: c if isinstance(c, tuple) else tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


class Sheet:
    """a sheet's own picture: f maps its drawing units to texels; pasted with its 8 px of padding"""
    def __init__(s, x, y, w, h, f, bg=PAINT, pad=8):
        s.x, s.y, s.w, s.h, s.f, s.pad = x, y, w, h, f, pad
        s.im = Image.new('RGBA', ((w + 2 * pad) * S, (h + 2 * pad) * S), hexc(bg)); s.d = ImageDraw.Draw(s.im)

    def p(s, pts): return [((a + s.pad) * S, (b + s.pad) * S) for a, b in (s.f(*q) for q in pts)]

    def line(s, pts, w, c=INK):
        q = s.p(pts); r = w * S / 2
        s.d.line(q, fill=hexc(c), width=max(1, round(w * S)), joint='curve')
        for x, y in q: s.d.ellipse((x - r, y - r, x + r, y + r), fill=hexc(c))

    def poly(s, pts, c, w=0, edge=INK):
        s.d.polygon(s.p(pts), fill=hexc(c))
        if w: s.line(list(pts) + [pts[0]], w, edge)

    def disc(s, at, r, c):
        x, y = s.p([at])[0]; r *= S
        s.d.ellipse((x - r, y - r, x + r, y + r), fill=hexc(c))

    def done(s): img.paste(s.im, ((s.x - s.pad) * S, (s.y - s.pad) * S))


W = 10                                       # a line: 10 texels = 6.7 cm = 2.6 px on the phone
# ---- THE TOP (the owner's units: 600 x 1300 over 2.7692 x 6 m) -> 435 x 840
U = 6 / 1300
t = Sheet(8, 8, 435, 840, lambda a, b: (217.5 + (a - 300) * U * D, 420 + (b - 650) * U * D))
m = lambda k, x: 600 - x if k else x
t.line([(-30, 92), (630, 92)], W)
t.line([(172, 92), (182, 372)], W); t.line([(428, 92), (418, 372)], W)
for k in (0, 1): t.poly([(m(k, 52), 120), (m(k, 154), 120), (m(k, 154), 196), (m(k, 52), 196)], '#2B2333', W - 2)
t.poly([(68, 392), (170, 364), (300, 356), (430, 364), (532, 392), (448, 586), (152, 586)], GLASS, W + 1)
t.poly([(218, 370), (276, 366), (204, 574), (164, 574)], '#6F86C9')
for k in (0, 1):
    t.line([(m(k, 40), 492), (m(k, 118), 584)], W + 4)
    t.poly([(m(k, 38), 505), (m(k, 122), 598), (m(k, 126), 724), (m(k, 30), 724)], GLASS, W - 1)
    t.poly([(m(k, 48), 408), (m(k, 38), 486), (m(k, 110), 566)], GLASS, W - 2)
    t.line([(m(k, -30), 748), (m(k, 142), 748)], W - 1)
    t.line([(m(k, 152), 592), (m(k, 150), 786)], W - 2)
# the engine cover: its dark well + four bold slats
t.poly([(152, 790), (448, 790), (448, 1036), (152, 1036)], '#17101F', W + 1)
for n in range(4):
    y = 806 + n * 57; a = 155
    t.poly([(a, y), (600 - a, y), (600 - a, y + 38), (a, y + 38)], '#6A6575')
    t.poly([(a, y), (600 - a, y), (600 - a, y + 14), (a, y + 14)], '#A39CB8')
for k in (0, 1): t.poly([(m(k, 58), 868), (m(k, 98), 852), (m(k, 92), 1000), (m(k, 58), 1012)], VENT, W - 3)
t.line([(-30, 1052), (630, 1052)], W - 1)
t.line([(-30, 1236), (630, 1236)], W - 1)
t.done()

# ---- A SIDE (both share it; z along, y up; metres of the owner's model: nose +) -> 225 x 840, standing: u = height, v = nose .. tail
s = Sheet(467, 8, 225, 840, lambda z, y: (y * D, 420 - z * D))
s.poly([(3, -1), (3, 0.44), (-3, 0.44), (-3, -1)], INK)                                   # the sill
s.poly([(0.55, 1.42), (-0.22, 1.42), (-0.22, 1.9), (0.55, 1.9)], GLASS)                   # (the window's own foot, where it reaches down here)
s.line([(-0.30, 0.44), (-0.30, 1.6)], W - 1); s.line([(0.72, 0.44), (0.72, 1.6)], W - 1)  # the door
s.poly([(-0.46, 1.20), (-0.86, 1.20), (-0.80, 0.86), (-0.56, 0.86)], VENT, W - 3)         # the scoop
for z in (1.30, -1.65): s.disc((z, 0.525), 0.63 * D, INK)                                 # the arches
s.poly([(-2.16, 0.82), (-3, 0.82), (-3, 1.35), (-2.16, 1.35)], INK); s.poly([(-2.24, 0.88), (-3, 0.88), (-3, 1.29), (-2.24, 1.29)], '#FF2A2A')   # the tail light goes round the corner (seen when the car is sideways)
s.done()

# ---- THE REAR (x across as seen from behind, y up) -> 240 x 435, standing: u = height, v = left .. right
R = 3.7674 / 900
def rear(a, b): return ((1.7 - b / 430 * 1.8) * D, 217.5 + (a - 450) * R * D)
r = Sheet(716, 8, 240, 435, rear)
r.poly([(60, 78), (840, 78), (840, 216), (60, 216)], INK)
for a, b in ((104, 300), (314, 586), (600, 796)): r.poly([(a, 94), (b, 94), (b, 200), (a, 200)], '#FF2A2A')
r.poly([(150, 232), (750, 232), (720, 345), (180, 345)], '#17101F')
for x in (330, 570): r.disc((x, 270), 0.20 * D, '#A39CB8'); r.disc((x, 270), 0.12 * D, '#0B0710')
r.poly([(0, 345), (900, 345), (900, 500), (0, 500)], INK)
r.done()

# ---- THE NOSE (seen from ahead) -> 240 x 435
f = Sheet(716, 467, 240, 381, lambda x, y: (y * D, 190.5 + x * D))
f.poly([(-2, -1), (2, -1), (2, 0.40), (-2, 0.40)], INK)
f.poly([(-0.95, 0.44), (0.95, 0.44), (0.86, 0.58), (-0.86, 0.58)], INK, 4)
f.done()

# ---- THE WING, from above (x across, its chord down: nose edge first) -> 412 x 104
w = Sheet(8, 872, 412, 104, lambda x, z: (206 + x * D, z * D), VENT)
for k in (-1, 1): w.poly([(k * 1.17, -1), (k * 2, -1), (k * 2, 2), (k * 1.17, 2)], INK)
w.poly([(-2, 0.50), (2, 0.50), (2, 2), (-2, 2)], '#FF9AD0')
w.done()
# ---- A WHEEL (side on) -> 120 x 120
o = Sheet(444, 872, 120, 120, lambda x, y: (60 + x * 100, 60 + y * 100), '#17101F')
o.disc((0, 0), 34, '#4D4759'); o.disc((0, 0), 26, '#2A2433'); o.disc((0, 0), 9, '#A39CB8')
o.done()
# ---- THE FLATS, 24 x 24: ink - underneath - the tyre - paint
for i, c in enumerate((INK, '#0D0912', '#17101F', PAINT)): Sheet(588 + i * 44, 880, 24, 24, lambda a, b: (a, b), c).done()

# (the picture is averaged down with its colours as they are: rgb is 0 under the paint, so a mean of the two is the mean of the two)
img = img.reduce(S)
img.save(sys.argv[1], 'WEBP', lossless=True, exact=True, quality=100, method=6)
