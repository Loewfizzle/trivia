# THE BOUNCER — B2a THE RENDER RIG: A GUEST'S MEASURES (rest pose, world metres, the size already applied) — where a hat, sunglasses,
# headphones, a cuff sit on THIS body. Read off the frozen meshes: the skull = the skin that follows the head bone alone (never
# hair, a hat, an earring); the eyes = the eye meshes; the wrists / hands / shoulders = the skeleton's own joints.
import bpy, re
from mathutils import Vector

NOT_SKULL = re.compile(r'hair|hat|shades|earring|scalp|eye|brow|lash|teeth|gums|tongue|dot|highlight|cornea|band|scarf|kerchief|necklace|chain', re.I)

def measures(rig):
    hb = next(b for b in rig.data.bones if b.name.endswith('Head'))
    mw_r = rig.matrix_world
    zcut = (mw_r @ hb.head_local).z + 0.03 * rig.scale[0]      # (over the neck's joint: the skull, the jaw)
    skull = []; eyes = []
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.name.startswith('G-') or o.hide_render: continue
        mw = o.matrix_world
        if re.search(r'eye(?!brow|lash|dot|_dot|_high)', o.name, re.I) and not re.search(r'brow|lash|dot|highlight', o.name, re.I):
            eyes += [mw @ v.co for v in o.data.vertices]
            continue
        if NOT_SKULL.search(o.name): continue
        gi = o.vertex_groups.find(hb.name)
        if gi < 0: continue
        for v in o.data.vertices:
            for g in v.groups:
                if g.group == gi and g.weight > 0.5:
                    p = mw @ v.co
                    if p.z > zcut: skull.append(p)
                    break
    joint = lambda n: mw_r @ next(b for b in rig.data.bones if b.name.endswith(':' + n) or b.name == n).head_local
    m = {}
    m['top'] = max(p.z for p in skull)
    m['neck'] = joint('Head').z
    ex0 = min(p.x for p in eyes); ex1 = max(p.x for p in eyes)
    m['eye_z'] = sum(p.z for p in eyes) / len(eyes); m['eye_w'] = ex1 - ex0; m['eye_x'] = (ex0 + ex1) / 2
    m['eye_y'] = min(p.y for p in eyes)                      # the front of the eyes (−Y = toward us)
    band = [p for p in skull if abs(p.z - m['eye_z']) < 0.025]
    m['ear_w'] = max(abs(p.x) for p in band) * 2             # the head's width at the eyes (the ears)
    upper = [p for p in skull if p.z > m['eye_z'] + 0.03]
    m['brow_w'] = max(abs(p.x) for p in upper) * 2 if upper else m['ear_w']
    m['back_y'] = max(p.y for p in upper) if upper else max(p.y for p in skull)
    m['front_y'] = min(p.y for p in upper) if upper else m['eye_y']
    m['nose_y'] = min(p.y for p in skull)
    m['nose_z'] = min(skull, key=lambda p: p.y).z
    hair = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('G-') and not o.hide_render and re.search(r'hair', o.name, re.I)]
    m['hair_top'] = max((max((o.matrix_world @ v.co).z for v in o.data.vertices) for o in hair), default=m['top'])
    crown = [p for p in skull if p.z > m['top'] - 0.03]
    m['crown_y'] = sum(p.y for p in crown) / len(crown)
    for n in ('RightHand', 'RightForeArm', 'RightArm', 'RightShoulder', 'LeftHand', 'LeftForeArm', 'Neck', 'Spine2', 'Head', 'RightHandMiddle1'):
        m[n] = tuple(joint(n))
    return m
