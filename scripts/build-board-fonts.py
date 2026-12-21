# CITY PASS 2 — THE ROOF BOARD's FONTS (the owner's approved looks, Dec 20 11:47 am — docs/harbor.md "THE TRI-VISION"): each face's display font,
# SELF-HOSTED + SUBSET to the letters it draws (the game faces: their own names; the champion's: A-Z, 0-9 + ASCII punctuation — a username is
# folded to those, js/screens/harbor/board-faces.js#champName). The sources (OFL, from github.com/google/fonts) live OFF git in
# Downloads\NEON\art-src\board-fonts (RAW ART OFF GIT); only the .woff2 + each licence land in assets/fonts/board/.
#   python -P -E scripts/build-board-fonts.py
import os
from fontTools import subset, ttLib
from fontTools.varLib import instancer

SRC = os.path.join(os.path.expanduser('~'), 'Downloads', 'NEON', 'art-src', 'board-fonts')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'fonts', 'board')
FULL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 !"#$%&\'()*+,-./:;=?@[]^_{|}~'
# (out name, source ttf, licence, variable pins, the text it must draw)
FONTS = [
    ('racing', 'RacingSansOne-Regular.ttf', 'OFL-racingsansone.txt', {}, 'SIDEWAYS CONGRATS'),          # SIDEWAYS + the champion's style 5 CONGRATS
    ('block', 'Bungee-Regular.ttf', 'OFL-bungee.txt', {}, 'FREEFALL ' + FULL),                         # FREEFALL + the champion's style 1
    ('deco', 'Righteous-Regular.ttf', 'OFL-righteous.txt', {}, 'HIGH RISE'),                            # HIGH RISE (Monoton's tube face did not read at real size)
    ('heavy', 'BowlbyOne-Regular.ttf', 'OFL-bowlbyone.txt', {}, 'JAYWALK'),                             # JAYWALK
    ('western', 'Rye-Regular.ttf', 'OFL-rye.txt', {}, "HOLD'EM’"),                                 # HOLD'EM
    ('sleek', 'Michroma-Regular.ttf', 'OFL-michroma.txt', {}, FULL),                                    # the champion's style 2
    ('round', 'Fredoka[wdth,wght].ttf', 'OFL-fredoka.txt', {'wght': 700, 'wdth': 100}, 'CONGRATS'),     # the champion's style 3 CONGRATS
    ('inline', 'BungeeInline-Regular.ttf', 'OFL-bungeeinline.txt', {}, FULL),                           # the champion's style 3 name
    ('techno', 'Audiowide-Regular.ttf', 'OFL-audiowide.txt', {}, 'CONGRATS ' + FULL),                   # the champion's style 4
    ('stencil', 'BlackOpsOne-Regular.ttf', 'OFL-blackopsone.txt', {}, FULL),                            # the champion's style 5 name
]

os.makedirs(OUT, exist_ok=True)
total = 0
for name, src, lic, pin, text in FONTS:
    f = ttLib.TTFont(os.path.join(SRC, src))
    if pin:
        f = instancer.instantiateVariableFont(f, pin)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['kern', 'liga']
    opts.name_IDs = [0, 1, 2]
    opts.notdef_outline = True
    s = subset.Subsetter(opts)
    s.populate(text=text)
    s.subset(f)
    dst = os.path.join(OUT, name + '.woff2')
    subset.save_font(f, dst, opts)
    with open(os.path.join(SRC, lic), 'rb') as a, open(os.path.join(OUT, 'LICENSE-' + name + '.txt'), 'wb') as b:
        b.write(a.read())
    n = os.path.getsize(dst)
    total += n
    print(f'{name:8} {n:6} bytes  ({src})')
print(f'total    {total:6} bytes')
