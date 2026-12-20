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
# P3b — THE ROOM WAKES UP: the light layers the room's stages are made of (rendered from the SAME scene, same camera + seed):
#   signs   the etched signs lit (cut into seven layers by br_pack: the six side signs + the band under the monitor)
#   cables  the black cables' glow (cut into four: top · bottom · the two sides)
#   eye1…5  THE CARVED EYE OPENS: the stone lids part (EYE_OPEN: how far) on a wet eye looking STRAIGHT at the player (P4a), a dark slit pupil
ROOM = ['signs', 'cables'] + ['eye%d' % i for i in range(1, 6)]
EYE_OPEN = [0.10, 0.30, 0.55, 0.80, 1.00]
EYE_F = 1.10                # the wall carving's scale (br_maps.wall)
EYE_X, EYE_Y, EYE_W, EYE_H = 0.0, 9.35 * EYE_F, 1.75 * EYE_F, 0.95 * EYE_F     # the carved eye: its centre + half size (br_maps.wall draws it with these)
EYE_UP = 0.55               # the upper lid lifts only this far (hooded: the frame's top edge is just above it)
EYE_LOOK = -0.16            # P4a (the owner: "looking STRAIGHT AT THE PLAYER"): the iris centred in the lid opening (its middle is 0.235 under EYE_Y; the eye stands 0.3 deeper than the lids: +0.075 for the camera) — P3b's -0.36 looked DOWN
EYE_IRIS = 0.62             # the iris's radius
EYE_PUPIL = (0.14, 0.52)    # P4a — THE PUPIL: the slit's half width + half height (a crisp black slit ~7 pt wide at 390 pt, full open)
EYE_COLLAR = 0.22           # P4a — the iris's light right at the slit's edge (x its own), rising to full ~1.2 slit-widths out: the glow sits ROUND the iris, never on the pupil
# the etched signs (br_maps.etch draws them here): name -> (side, y) on the strips beside the monitor; the band under it is one piece
SIGNS = [('triangle', -1, 6.17), ('ring', 1, 6.22), ('sun', -1, 4.75), ('hourglass', 1, 4.78), ('chevrons', -1, 3.31), ('eye', 1, 3.32)]
BAND_Y = 0.44
# where the sparks fly from (the three cable plugs on TOP of the machine — a spark's whole arc, 84 px on a phone, stays clear of the tube under them): the page's bursts start here
SPARKS = [(-2.0, 8.35), (2.6, 8.25), (0.6, 8.4)]      # the left plugs · the right plug · the crack in the top edge

# the maps' canvas (etch / paint / grime / crack): world x +-5, y +-10.8333 at MAP_S px a unit
MAP_S = 240
MAP_W, MAP_H = 2400, 5200
# the wall's carving: world x +-10, y +-15 at WALL_S px a unit
WALL_S = 80
WALL_W, WALL_H = 1600, 2400
