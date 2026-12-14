# THE BOUNCER — THE RENDER RIG, step 3b (B2a-FIX 2): THE NEON BANDS. The four colour wristbands come out of Blender washed by AgX (a lit
# yellow band was a mustard / peach one — the VIP's gold's own look); this grades each one to its NEON colour, keeping its shading and
# its DARK print (the pattern: the colour-blind rule), and lifts its highlights toward white like a lit tube. Plain Python + Pillow:
#   python -P -E scripts/bouncer-render/neon_bands.py [--only rain,snow]
# Run it after render_props.py (any run that re-renders a band) and before pack.py. Idempotent: the render is kept beside it as
# <key>.raw.png and every grade starts from that (a band re-rendered by Blender replaces its .png: the raw is taken from it again).
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bn_common as C

NEON = {'red': (255, 34, 46), 'yellow': (255, 226, 28), 'green': (40, 245, 84), 'blue': (34, 118, 255), 'vip': (236, 138, 14)}
# (the VIP band: a deep AMBER, hue ≈ 35 — the round-2 review: it washed to peach on the pale bodies, Phil's + Ellie's skin; never the
#  lemon of the yellow band (hue 52). Its star is rendered in a key green (bn_props.build_star) and turned back into a pale star here;
#  every other pixel of the band — a face the cyan rim lit to mint white too — is graded amber; its dark rim stays as rendered.)
GUESTS = ['snow', 'rain', 'victoria', 'ellie', 'rex', 'jay', 'phil']

def grade(im, col, star=False):
    """each pixel: its brightness → the neon colour at that brightness (a dark print stays dark), the top of it toward white"""
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
            if L < 0.10: continue                          # (the print + the rim: kept as rendered)
            if star and g > r + 40 and g > b + 30:       # (the VIP's star — rendered in a KEY GREEN: back to a pale gold-white, its shading kept)
                k = min(1.0, 0.55 + 0.6 * g / 255)
                px[x, y] = (int(255 * k), int(246 * k), int(214 * k), a); continue
            v = min(1.25, 0.62 + 0.75 * L)                  # (the band's own shading, lifted: a lit tube is never dull)
            w = max(0.0, v - 1.0) / 0.25 * 0.45             # (its brightest part toward white)
            c = [min(255, int(k * min(1.0, v))) for k in col]
            px[x, y] = (int(c[0] + (255 - c[0]) * w), int(c[1] + (255 - c[1]) * w), int(c[2] + (255 - c[2]) * w), a)
    return im

def main():
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else GUESTS
    for g in only:
        d = os.path.join(C.WORK, 'masters', g, 'props')
        for key, col in NEON.items():
            f, raw = os.path.join(d, key + '.png'), os.path.join(d, key + '.raw.png')
            if not os.path.exists(f): continue
            # (a fresh Blender render is newer than its raw: it becomes the raw)
            if not os.path.exists(raw) or os.path.getmtime(f) > os.path.getmtime(raw) + 1: os.replace(f, raw)
            grade(Image.open(raw), col, key == 'vip').save(f)
            os.utime(raw, None)
            print('[neon %s] %s' % (g, key))

if __name__ == '__main__':
    main()
