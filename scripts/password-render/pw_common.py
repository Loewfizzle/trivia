# THE PASSWORD — LOOK PASS 1: what every script of the rig shares (docs/password.md "THE RENDER RIG").
#   The paths (RAW ART OFF GIT: the models, the scans and the renders live OUTSIDE the repo, in NS_ART_SRC\password) + THE NUMBERS
#   (one copy: the scene is built with them, the pack cuts the pictures with them, js/games/password/art.js is written from them).
#   Imported by SYSTEM Python (pw_pack) AND by Blender's Python (pw_scene): no bpy, no numpy here.
#   WORLD UNITS: 1 unit = 100 pt. X right, Z up, Y into the scene (the camera stands at -Y and looks +Y).
import os

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
_src = os.environ.get('NS_ART_SRC') or r'C:\Users\benja\Downloads\NEON\art-src'
ART = os.path.join(_src, 'password').replace('\\', '/')
TEX = ART + '/tex'                         # the CC0 scans (Poly Haven + ambientCG), as downloaded
MODELS = ART + '/models'                   # the CC BY vault door (Sketchfab) + the doors NOT used (medieval)
OUT = ART + '/out'                         # the renders (16-bit PNG)
MAPS = ART + '/maps'                       # what pw_maps.py draws (the name plate's engraving)
SYS_DEPS = os.path.join(_src, 'breach', 'pydeps-sys').replace('\\', '/')   # OpenCV for system Python (BREACH's folder — one copy)
FONT = 'C:/Windows/Fonts/georgiab.ttf'     # the name plate's engraving only (baked into a picture — the font file is never shipped)

PX = 3                                     # pixels a pt (the phone's 3x)
U = 100                                    # pt a unit
PXU = PX * U                               # 300 pixels a unit

# ---------- THE BACKDROP (the scene behind everything): 430 x 960 pt — the widest phone (430) and taller than the tallest (932).
#   Its TOP is the screen's top; on a narrower phone the sides fall off; on a wider screen it is scaled to cover (docs/password.md "THE FIT").
BACK_W, BACK_H = 4.30, 9.60
TOP = 4.80                                 # z of the backdrop's top edge (its middle is z = 0)
BACK_RES = (int(BACK_W * PXU), int(BACK_H * PXU))      # 1290 x 2880
# THE WIDE BACKDROP (a desktop / an iPad): the same scene, the same camera, a wider window at a lower density
WIDE_W, WIDE_H, WIDE_PX = 16.0, 9.60, 1.5
WIDE_RES = (int(WIDE_W * U * WIDE_PX), int(WIDE_H * U * WIDE_PX))   # 2400 x 1440
CAM_Y = -14.0                              # the camera's distance (a long lens: straight on, a breath of depth at the jambs)

# ---------- THE FRONT DOOR (a riveted plank door, steel stiles, set in a brick wall)
DOOR_HW = 1.76                             # the leaf's half width (352 pt): the brick shows beside it on every phone
CASE_W = 0.07                              # the steel casing round the leaf
DOOR_Y = 0.08                              # the leaf's face, recessed behind the wall's face (y = 0)
STILE_W = 0.15                             # the riveted steel stile at each edge of the leaf
# ---------- THE BACK ROOM (the round vault door in a velvet wall)
VAULT_D = 6.0                              # the vault door's diameter (it fills the phone's width at the panel; the velvet + the name plate above it)
VAULT_Z = 0.95                             # its centre (the panel's middle on a 390 x 844 phone)

# ---------- THE LAYOUT on a 390 x 844 phone (z of each part's middle) — where each brass part is rendered, so its light is the scene's there
Z_PLATE, Z_ROW, Z_PANEL, Z_KEYS = 4.11, 3.50, 1.10, -1.97

# ---------- THE BRASS PARTS (pt). A NINE-SLICE part's corners are cut at SLICE pt (they hold the rivets); its edges + middle stretch.
#   MARGIN = the transparent room round a part for its cast shadow (the page lays it out with border-image-outset).
PARTS = {
    #  name       w (pt)  h (pt)  slice  margin  stage    what
    'plate':    (236,    50,     0,     10,     'front', 'the name plate, THE PASSWORD engraved'),
    'peep':     (116,    34,     0,     10,     'front', 'the peephole slot (shut)'),
    'wheel':    (64,     64,     0,     18,     'back',  'the vault wheel (the model\'s own, in brass)'),
    'panel':    (354,    418,    40,    16,     'front', 'the panel frame + its dark backing (nine-slice)'),
    'bezel':    (64,     64,     14,    6,      'front', 'a tile\'s brass bezel ring (nine-slice; the glass is the page\'s)'),
    'keypad':   (390,    200,    40,    14,     'front', 'the keypad plate (nine-slice)'),
    'keybezel': (34,     50,     12,    5,      'front', 'a key\'s brass bezel ring (nine-slice; the glass is the page\'s)'),
}
PART_Z = {'plate': Z_PLATE, 'peep': Z_ROW, 'wheel': Z_ROW, 'panel': Z_PANEL, 'bezel': Z_PANEL, 'keypad': Z_KEYS, 'keybezel': Z_KEYS}
RIM = {'bezel': 3.0, 'keybezel': 3.0}      # the bezels' brass rim (pt) — the hole inside is where the page lays its glass
PANEL_BORDER = 15                          # the panel frame's brass moulding (pt)

LOOKS = ['night', 'day']
STAGES = ['front', 'back']
