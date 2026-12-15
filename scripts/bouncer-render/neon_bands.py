# THE BOUNCER — THE RENDER RIG, step 3b (B2a-FIX 2: THE NEON BANDS · THE PACKAGE, PART 1: + the gold VIP band + the ticket). The four colour wristbands come out of Blender washed by AgX (a lit
# yellow band was a mustard / peach one — the VIP's gold's own look); this grades each one to its NEON colour, keeping its shading and
# its DARK print (the pattern: the colour-blind rule), and lifts its highlights toward white like a lit tube. Plain Python + Pillow:
#   python -P -E scripts/bouncer-render/neon_bands.py [--only rain,snow]
# Run it after render_props.py (any run that re-renders a band) and before pack.py. Idempotent: the render is kept beside it as
# <key>.raw.png and every grade starts from that (a band re-rendered by Blender replaces its .png: the raw is taken from it again).
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bn_common as C

NEON = {'red': (255, 34, 46), 'yellow': (255, 226, 28), 'green': (40, 245, 84), 'blue': (34, 118, 255), 'vip': (255, 172, 16), 'ticket': (255, 118, 20)}
# THE PACKAGE, PART 1 (the owner: "the gold wristband / tickets are hard to see"):
#   the VIP band = a BRIGHT NEON GOLD (an orange-gold, hue ≈ 39 — never the lemon of the yellow band, hue 52), lit like the colour
#     bands; its BIG star is rendered in a key green (bn_props.build_star) and turned WHITE-HOT here, inside its dark outline;
#   the TICKET = a neon orange card, its rim (rendered in the same key green: bn_props.build_ticket) turned white-hot — THE GLOWING
#     EDGE; its dark outline + its dark print stay as rendered.
KEYED = {'vip': (255, 255, 240), 'ticket': (255, 250, 226)}      # what a key-green pixel becomes
GUESTS = ['snow', 'rain', 'victoria', 'ellie', 'rex', 'jay', 'phil']

def grade(im, col, key=None):
    """each pixel: its brightness → the neon colour at that brightness (a dark print stays dark), the top of it toward white"""
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
            if L < 0.10: continue                          # (the print + the rim: kept as rendered)
            if key and g > r + 40 and g > b + 30:        # (the VIP's star · the ticket's rim — rendered in a KEY GREEN: white-hot, its shading kept)
                k = min(1.0, 0.82 + 0.4 * g / 255)
                px[x, y] = (int(key[0] * k), int(key[1] * k), int(key[2] * k), a); continue
            v = min(1.25, 0.62 + 0.75 * L)                  # (the band's own shading, lifted: a lit tube is never dull)
            w = max(0.0, v - 1.0) / 0.25 * 0.45             # (its brightest part toward white)
            # (THE GOLD BAND IS NEVER LIFTED TOWARD WHITE — the review's round 7, Phil: a brightly lit band came out a pale
            #  cream-gold that "reads as part of the sleeve" on his yellow shirt; gold stays a SATURATED orange-gold on every body)
            if key: w = 0.0; v = min(1.0, 0.8 + 0.3 * L)
            c = [min(255, int(k * min(1.0, v))) for k in col]
            px[x, y] = (int(c[0] + (255 - c[0]) * w), int(c[1] + (255 - c[1]) * w), int(c[2] + (255 - c[2]) * w), a)
    return im

def grade_ticket(im, col, key):
    """THE TICKET (THE PACKAGE, PART 1): three things, each its own — the rim (key green) white-hot · the card a SATURATED neon orange
    (never lifted toward white: a pale card sank into skin and white shirts) · the print + the outline DARK (the render's dark pixels sit
    at L ≈ 0.2 under the door's key light, its card at ≈ 0.75: split between the two, the edge between them blended)."""
    im = im.convert('RGBA'); px = im.load(); dark = (36, 8, 16)
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            if g > r + 40 and g > b + 30:
                k = min(1.0, 0.82 + 0.4 * g / 255)
                px[x, y] = (int(key[0] * k), int(key[1] * k), int(key[2] * k), a); continue
            L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
            t = max(0.0, min(1.0, (L - 0.32) / 0.28)); v = min(1.0, 0.84 + 0.2 * L)
            px[x, y] = tuple(int(dark[i] + (col[i] * v - dark[i]) * t) for i in range(3)) + (a,)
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
            (grade_ticket(Image.open(raw), col, KEYED[key]) if key == 'ticket' else grade(Image.open(raw), col, KEYED.get(key))).save(f)
            os.utime(raw, None)
            print('[neon %s] %s' % (g, key))

if __name__ == '__main__':
    main()
