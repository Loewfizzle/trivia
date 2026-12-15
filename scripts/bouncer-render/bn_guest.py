# THE BOUNCER — B2a THE RENDER RIG: THE CAST (docs/bouncer.md "THE CAST"). What each guest is AT THE DOOR: their size (nobody is taller
# than MAX_TALL; the three small ones are brought up so their props read at the rope), and what they do NOT wear by default —
# because the game hands those things out itself (a hat, sunglasses) or keeps them for the troublemaker (a scarf, a gold chain).
import bpy, re

# (THE PACKAGE, PART 1 — the skateboard's `grip`: how far the board's inner edge sits INSIDE the fist's middle. 1.2 cm reads as a hold
#  on a big hand (Snow, Rex, Jay); the three small closed fists — Rain, Victoria, Ellie — only TOUCHED the edge at that (the fresh-eyes
#  review, round 1: "stuck to her knuckles, not gripped"): their fingers lie 4 cm over the deck. RAIN's hand is OPEN and droops (her
#  fingers do not follow their bones): round 2 — "fingertips only touch the edge"; behind her shoulder line (round 4) — "parked behind
#  her arm". Her board's edge sits 5 cm inside her hand, IN FRONT of her arm, a finger clear of her CHEEK: `cheek`.)
CAST = {
    #            size ×   hidden by default (object-name patterns)                         what the hidden things ARE in the game
    'snow':     dict(size=0.925, hide=[], reach=dict(out=0.025)),      # (his hand's own skin is 4 cm inside its joints: three glow sticks in it brushed his cheek — the automatic check)
    'rain':     dict(size=1.0,   hide=[r'scarf'], reach=dict(out=0.06), fit=dict({k: {'s': 0.9} for k in ('red', 'yellow', 'green', 'blue')}, skateboard={'grip': 0.05, 'cheek': 0.025})),   # (B2a-FIX 2: her thin wrist — B2a-FIX 2's thicker neon band, 6.6 cm, stood 10.2 cm across: THE AUTOMATIC CHECK's "wrist-sized"; 0.9 of it)      # her scarf = the SCARF trait on her (her hand's joints run 8 cm outside the hand they move: held where the others' is, her real hand lay at her chin — the review's round 4)
    'victoria': dict(size=1.0,   hide=[], fit={'vip': {'up': -0.04}, 'skateboard': {'grip': 0.05, 'fore': 0.03}, 'ticket': {'up': 0.04, 'out': 0.045, 'fwd': 0.012}}),      # (her wrist's joint sits a hand's width up her forearm: the VIP band goes down to just above her own bangles)
    'ellie':    dict(size=1.12,  hide=[r'handkerchief', r'ellie_watch'], fit={'skateboard': {'grip': 0.045}}),      # (B2a-FIX 1: her own blue watch read as a BLUE WRISTBAND on wristband night — the review)                                  # her neckerchief = the SCARF trait on her
    'rex':      dict(size=1.0,   hide=[]),
    'jay':      dict(size=1.18,  hide=[r'jay_hat', r'jay_shades', r'jay_chain']),          # his bucket hat + shades are props' places; his chain = the GOLD CHAIN trait
    # (the inbox, Dec 14 9:00 am — the owner: Phil's Union Jack tee → a PLAIN tee whose colour the GAME picks. The tee is rendered
    #  near-white, and once more ALONE as a layer a frame — the game multiplies its colour into that layer: `tint`)
    'phil':     dict(size=1.0,   hide=[], plain={'phil.shirt': (0.80, 0.80, 0.80)}, tint=dict(key='tee', objs=r'phil_shirt'),
                     reach=dict(x=0.45, up=0.06, dy=-0.07)),      # (broad, short arms: his chest is 40 cm in front of his shoulder joint — his hand can not come in front of it. It is held up BESIDE him; the lab stands him a step back so all of him is in the doorway)
}

def setup(name):
    """the guest's file is open: size them, hide what the game hands out. → the rig"""
    g = CAST[name]; rig = bpy.data.objects['RIG']
    rig.scale = (g['size'],) * 3
    for o in bpy.data.objects:
        if o.type == 'MESH' and any(re.search(p, o.name, re.I) for p in g['hide']):
            o.hide_render = True; o.hide_viewport = True
    for mname, col in g.get('plain', {}).items():        # a printed garment made PLAIN: one new cloth material in its place
        old = bpy.data.materials.get(mname)
        if not old: continue
        m = bpy.data.materials.new(mname + '.plain'); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = 0.85; b.inputs['Sheen Weight'].default_value = 0.4
        for o in bpy.data.objects:
            if o.type == 'MESH':
                for sl in o.material_slots:
                    if sl.material == old: sl.material = m
    bpy.context.view_layer.update()
    return rig

def body_objects():
    return [o for o in bpy.data.objects if o.type == 'MESH' and (o.name.startswith('G-') or len(o.particle_systems))]


def reach(name, rig, M):
    """THE RAISED ARM of this guest (bn_recipe.raised) — B2a-FIX 1: the hand is held up AT THE CHEST, in front of the shoulder, the
    forearm UPRIGHT in the picture: a wristband shows as a BAND round the wrist (B2a's fist came 17 cm toward the camera at the chin:
    the forearm pointed at us and a band was a stack of rings), and what the hand holds — a phone, a ticket — is beside the face,
    never in front of it. Where the wrist goes, from their own shoulder, face and arm lengths (REST pose)."""
    from mathutils import Vector
    import bn_props as PR
    S = Vector(M['RightArm']); E = Vector(M['RightForeArm']); W = Vector(M['RightHand'])
    L1 = (E - S).length; L2 = (W - E).length
    g = rig.scale[0]; t = CAST[name].get('reach', {})
    # out to the side: clear of the face (cheek + 8.5 cm), in front of their own shoulder, never past the doorway (0.27 m)
    x = t.get('x', min(t.get('xmax', 0.27), max(abs(S.x) + 0.02, M['face_w'] / 2 + 0.085) + t.get('out', 0.0)))
    # (… and never under 1.12 m: the brass posts stand a metre tall — a wristband behind one is a wristband nobody can judge. A guest
    #  whose shoulders are lower than that — Victoria, Ellie, Jay — holds the hand up beside the face instead.)
    z = max(S.z - 0.05 * g, 1.12) + t.get('up', 0.0)
    chest = PR.front_of(-x * 0.7, z - 0.05)
    chest = chest if chest is not None else S.y - 0.08
    T = Vector((-x, S.y + t['dy'] if 'dy' in t else min(S.y - 0.05, chest - t.get('fwd', 0.075)), z))
    out = {'S': tuple(S), 'T': tuple(T), 'L1': L1, 'L2': L2, 'pole': t.get('pole', (0.30, 0.10, -1.0))}
    for k in ('froll', 'hroll', 'hbend', 'curl', 'thumb'):
        if k in t: out[k] = t[k]
    return out
