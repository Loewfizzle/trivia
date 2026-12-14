# THE BOUNCER — B2a THE RENDER RIG: THE CAST (docs/bouncer.md "THE CAST"). What each guest is AT THE DOOR: their size (nobody is taller
# than MAX_TALL; the three small ones are brought up so their props read at the rope), and what they do NOT wear by default —
# because the game hands those things out itself (a hat, sunglasses) or keeps them for the troublemaker (a scarf, a gold chain).
import bpy, re

CAST = {
    #            size ×   hidden by default (object-name patterns)                         what the hidden things ARE in the game
    'snow':     dict(size=0.925, hide=[]),
    'rain':     dict(size=1.0,   hide=[r'scarf']),                                         # her scarf = the SCARF trait on her
    'victoria': dict(size=1.0,   hide=[]),
    'ellie':    dict(size=1.12,  hide=[r'handkerchief']),                                  # her neckerchief = the SCARF trait on her
    'rex':      dict(size=1.0,   hide=[]),
    'jay':      dict(size=1.18,  hide=[r'jay_hat', r'jay_shades', r'jay_chain'], reach=dict(up=0.14)),          # his bucket hat + shades are props' places; his chain = the GOLD CHAIN trait
    # (the inbox, Dec 14 9:00 am — the owner: Phil's Union Jack tee → a PLAIN tee whose colour the GAME picks. The tee is rendered
    #  near-white, and once more ALONE as a layer a frame — the game multiplies its colour into that layer: `tint`)
    'phil':     dict(size=1.0,   hide=[], plain={'phil.shirt': (0.80, 0.80, 0.80)}, tint=dict(key='tee', objs=r'phil_shirt'),
                     reach=dict(x=0.15), fit={'vip': {'s': 0.80}}),      # (broad + his fist far forward of his belly: at 0.21 his cuff sat on the doorway's jamb)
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
    """THE RAISED ARM of this guest (bn_recipe.raised): where the wrist goes — in front of the chest on their own side, at the chin's
    height, never further out than 0.19 m (the screen is 0.95 m wide at the rope) — from their own shoulder + arm lengths (REST pose)."""
    from mathutils import Vector
    import bn_props as PR
    S = Vector(M['RightArm']); E = Vector(M['RightForeArm']); W = Vector(M['RightHand'])
    L1 = (E - S).length; L2 = (W - E).length
    chest = PR.front_of(-min(0.12, abs(S.x) * 0.5), S.z - 0.06 * rig.scale[0])
    chest = chest if chest is not None else S.y - 0.12
    t = CAST[name].get('reach', {})
    # beside the face, never in front of it (a narrow guest's fist goes just outside their head; a broad guest's stays inside the screen)
    x = min(0.22, max(0.17, M['ear_w'] / 2 + 0.07))
    T = Vector((-t.get('x', x), chest - t.get('fwd', 0.17), M['Neck'][2] - 0.06 * rig.scale[0] + t.get('up', 0.0)))
    return {'S': tuple(S), 'T': tuple(T), 'L1': L1, 'L2': L2}
