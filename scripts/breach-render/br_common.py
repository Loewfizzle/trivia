# BREACH — P1 THE TERMINAL PICTURE: what every script of the rig shares (docs/breach.md "THE RENDER RIG").
#   The paths (RAW ART OFF GIT: the scans, the maps, the .blend and the full-size frames live OUTSIDE the repo) + the machine's layout
#   numbers (one copy: the maps are drawn with them, the scene is built with them, the lab page's tap areas are checked against them).
#   Imported by SYSTEM Python (br_maps / br_sym / br_post / br_pack) AND by Blender's Python (br_scene): no bpy, no numpy here.
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
_src = os.environ.get('NS_ART_SRC') or r'C:\Users\benja\Downloads\NEON\art-src'
ART = os.path.join(_src, 'breach').replace('\\', '/')          # the raw side: never in git
TEX = ART + '/tex'                                              # the CC0 scans (Poly Haven + ambientCG), as downloaded
MOCK = ART + '/mockup-src'                                      # the owner's approved mock-up's files (vt323.ttf is read from here)
MAPS = ART + '/maps'                                            # what br_maps.py draws (etch, paint, grime, crack, wall, crt)
SYM = ART + '/sym'                                              # what br_sym.py makes (the six height fields)
OUT = ART + '/out'                                              # the renders (16-bit PNG), the posted frames, the sheets

def deps(which):
    """the extra Python packages live beside the raw art (never in the repo, never in Blender's own folder)"""
    p = ART + ('/pydeps-blender' if which == 'blender' else '/pydeps-sys')
    if p not in sys.path: sys.path.insert(0, p)

# ---------- THE FRAME (world units: the machine is ~9.4 wide, ~18.3 tall; the camera looks straight down -Z from z = CAM_Z)
VIEW_H = 21.6667            # the height the camera sees at z = 0 — the mock-up's own (10 x 21.667 at 1179 x 2556)
VIEW_W = 16.0               # the MASTER is wider than the mock-up's 10: the room left + right for the short phones + desktop
PX_U = 130                  # pixels a unit: 430 pt x 3 = 1290 px across the mock-up's 10 units
RES = (int(VIEW_W * PX_U), int(round(VIEW_H * PX_U / 2) * 2))    # 2080 x 2816
CAM_Z = 34.0

# ---------- THE MACHINE (the mock-up's numbers, kept)
CX, CY = 0.0, 4.2           # the monitor's centre
HW, HH = 3.62, 2.92         # the monitor block's half size
BODY_X = 4.45               # the body's edge beside the monitor
STRIP_X = 4.035             # the middle of the flat strip between the monitor block and the body's edge (the etched signs' column)
STRIP_R = 0.235             # the biggest half-extent an etched sign may have on that strip (THE OWNER'S FIX: clear of both edges)
KX = [-2.92, 0.0, 2.92]     # the keys' columns
KY = [-2.65, -7.0]          # the keys' rows
KW, KH = 1.37, 2.03         # a key's half size (its collar's outer edge)
GLASS_IN = 0.225            # the glass block's edge, in from the collar's outer edge
SYM_FIT = (0.92, 1.36)      # the half box every symbol is fitted into: CLEAR of the glass's edge all round (the mock-up's touched it)

# the six keys, in order (row 1 then row 2): its name, the colour of its light (scene-linear, deeper than it looks: AgX pales it)
KEYS = [
    ('bolt',    (1.00, 0.80, 0.02)),
    ('alien',   (0.16, 1.00, 0.05)),
    ('bitcoin', (1.00, 0.27, 0.01)),
    ('skull',   (1.00, 0.86, 0.62)),
    ('saturn',  (0.03, 0.72, 1.00)),
    ('pyramid', (0.42, 0.07, 1.00)),
]
STATES = ['off'] + ['lit%d' % i for i in range(6)] + ['empty']

# the maps' canvas (etch / paint / grime / crack): world x +-5, y +-10.8333 at MAP_S px a unit
MAP_S = 240
MAP_W, MAP_H = 2400, 5200
# the wall's carving: world x +-10, y +-15 at WALL_S px a unit
WALL_S = 80
WALL_W, WALL_H = 1600, 2400
