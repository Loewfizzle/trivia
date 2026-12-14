# THE BOUNCER — B2a THE RENDER RIG: the shared numbers (docs/bouncer.md "THE RENDER RIG"). Imported by the Blender scripts beside it.
# RAW ART OFF GIT: the sources are read from NS_ART_SRC\bouncer when that folder is there, else from the owner's delivery
# (Downloads\grok\bouncer); everything this rig writes while iterating goes to WORK (outside the repo).
import os

ART = os.environ.get('NS_ART_SRC') or r'C:\Users\benja\Downloads\NEON\art-src'
SRC = os.path.join(ART, 'bouncer') if os.path.isdir(os.path.join(ART, 'bouncer')) else r'C:\Users\benja\Downloads\grok\bouncer'
WORK = os.environ.get('BN_WORK') or r'C:\Users\benja\Downloads\NEON\bouncer-b2a\work'
SET_A = os.path.join(SRC, 'characters-v2', 'set-A')

GUESTS = ['snow', 'rain', 'victoria', 'ellie', 'rex', 'jay', 'phil']
def original_of(name):
    """a guest's ORIGINAL Blender Studio file (Snow's comes zipped: unpacked into WORK, never into the delivery)"""
    if name == 'snow': return os.path.join(WORK, 'snow', 'Snow', 'snow_v4.2.blend')
    return os.path.join(SET_A, 'originals', name + '.blend')
rigged_fbx = lambda name: os.path.join(SET_A, 'mixamo-rigged', name + '-rigged.fbx')
rigged_blend = lambda name: os.path.join(WORK, 'rigged', name + '.blend')

# ---- THE CAMERA = THE GAME'S CAMERA (the lab's first-person view): the eye 1.25 m up, level, looking up the street; the guest at the
# rope stands D0 in front of it. A sprite is the guest's whole body in ONE fixed frame of the rope plane (x: ±FRAME_X, z: Z0 … Z1),
# at PX_M pixels a metre there — the size the rope guest needs on a 430-pt-wide iPhone with the game's canvas at 2 ×:
# the lab shows 1.51 m of the rope plane (the knees at the bottom edge, 0.29 m of head-room over a 1.70 m guest) in 682 pt.
EYE = 1.25
D0 = 1.5
PX_M = 904
FRAME_X = 0.9
Z0, Z1 = -0.55, 2.15
RES = (round(2 * FRAME_X * PX_M), round((Z1 - Z0) * PX_M))
# nobody at the door is taller than this (a taller original is scaled to it: the head-room over the rope guest is the sign's)
MAX_TALL = 1.72

# ---- the Mixamo clips (on Y Bot; NEVER in the repo — only rendered sprites are)
CLIPS = {
    'walk': os.path.join(SET_A, 'animations', 'walking-inplace.fbx'),
    'idle': os.path.join(SET_A, 'animations', 'being-cocky-idle.fbx'),
    'dismiss': os.path.join(SET_A, 'animations', 'dismissing-gesture.fbx'),
    'turn': os.path.join(SET_A, 'animations', 'walking-turn-180.fbx'),
    'pump': os.path.join(SET_A, 'animations', 'standing-fist-pump.fbx'),
    'show': os.path.join(SRC, 'round-3', 'animations', 'show-wrist_PICK_reaching-out.fbx'),
}

# ---- A TINT LAYER (the inbox, Dec 14: Phil's plain tee): the garment is rendered near-white and once more ALONE a frame ('<frame>+tee',
# the guest's 't' atlas); the GAME multiplies one of these colours into that layer when it loads — "easy varieties of the same guy".
# (None of them is an outfit's colour: on JACKET NIGHT a plain tee must never read as the teal hoodie or the blue tracksuit.)
# (the game keeps the FIRST TWO for now — js/games/bouncer/sprites.js#TINT_MAX: a tinted copy is a whole decoded atlas)
TINTS = {'phil': {'key': 'tee', 'colours': ['#d62839', '#7a3ec9', '#f2efe6', '#46586e', '#e8742c', '#2f2a33']}}

# ---- THE OUTFITS A BODY NEVER WEARS (THE READABILITY TEST → js/games/bouncer/tuning.js#BAN; the pack leaves them out)
OUTFIT_SKIP = {
    'snow': ('leather',),                                         # black leather over his own dark tee: "the sleeves got longer"
    'victoria': ('leather', 'hoodie', 'hawaiian', 'tracksuit'),   # her dress + pearls stay on top: only the sleeves changed
    'ellie': ('hoodie', 'tracksuit'),                             # teal / blue over her own pale-blue denim jacket, the same cut
    'jay': ('leather', 'hoodie', 'hawaiian', 'tracksuit'),        # his chest stands at the rope's height: a top on him is behind the rope (B2a-FIX 1: leather too); his own top IS a white track jacket
}
