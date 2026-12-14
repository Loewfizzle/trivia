# THE BOUNCER — THE RENDER RIG: A GUEST'S MEASURES (B2a-FIX 1: FAIR TO JUDGE — docs/bouncer.md "THE MEASURES"). REST pose, world
# metres, the guest's size already applied. EVERY MEASURE IS TAKEN WITHOUT HAIR: a hat sits on the SKULL, never on a quiff or a
# beehive; sunglasses are as wide as the FACE, never as the ears + the hair. What a prop is sized + placed from:
#   THE FACE (what the camera sees of it — a grid of rays cast from in front, each one passing THROUGH hair, lashes and brows until it
#   meets skin or an eye): the face's box (brows → chin, cheek → cheek), each eye's visible box, the nose's tip, the upper lip, the chin;
#   THE SKULL (the skin that follows the head bone alone): its top, its width + depth at the hat band (over the brows), the ears;
#   THE HAND (the skeleton's own joints): the wrist → the knuckles → the fingertips, the palm's width;
#   THE WRIST (the skin round the forearm just above the wrist's joint): its two half-widths → the band that goes round it.
# B2a measured the hats from `max(skull top, hair top)` and the nose from "the most forward point of the head": a cowboy hat floated on
# Rex's quiff, and Rain's most forward point was her brow — her moustache sat over her eyes.
import bpy, re, math
from mathutils import Vector

HAIR = re.compile(r'hair|scalp|groom', re.I)
SEE_THROUGH = re.compile(r'hair|scalp|groom|lash|brow|earring|hat|shades|scarf|kerchief|necklace|chain|band|pearl', re.I)   # a ray passes these
EYE = re.compile(r'eye(?!brow|lash)|cornea', re.I)
NOT_SKULL = re.compile(r'hair|hat|shades|earring|scalp|groom|eye|brow|lash|teeth|gums|tongue|dot|highlight|cornea|band|scarf|kerchief|necklace|chain', re.I)
HUMAN_FACE = 0.140      # a grown-up's face, cheek to cheek at the eyes (metres) — what "real size" is scaled from, body by body
HUMAN_HAND = 0.185      # … the wrist to the middle fingertip

def bone(rig, n): return next(b for b in rig.data.bones if b.name.endswith(':' + n) or b.name == n)

def cast(dg, x, z, y0=-1.5):
    """the first thing a ray from in front meets at (x, z) that is NOT hair / lashes / brows → (y, the object) or (None, None)"""
    sc = bpy.context.scene; o = Vector((x, y0, z)); d = Vector((0, 1, 0))
    for _ in range(24):
        hit, loc, _n, _i, ob, _m = sc.ray_cast(dg, o, d)
        if not hit: return None, None
        if ob.name.startswith('P-') or SEE_THROUGH.search(ob.name): o = loc + d * 0.0006; continue
        return loc.y, ob
    return None, None

def measures(rig):
    hb = bone(rig, 'Head'); mw_r = rig.matrix_world; g = rig.scale[0]
    gi_name = hb.name
    skull = []; eyes = []; teeth_top = []; brows = []
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.name.startswith('G-') or o.hide_render: continue
        mw = o.matrix_world
        if re.search(r'brow', o.name, re.I): brows += [mw @ v.co for v in o.data.vertices]; continue
        if re.search(r'teeth_(top|upper)', o.name, re.I): teeth_top += [mw @ v.co for v in o.data.vertices]; continue
        if EYE.search(o.name) and not re.search(r'dot|highlight', o.name, re.I): eyes += [mw @ v.co for v in o.data.vertices]; continue
        if NOT_SKULL.search(o.name): continue
        gi = o.vertex_groups.find(gi_name)
        if gi < 0: continue
        for v in o.data.vertices:
            for gr in v.groups:
                if gr.group == gi and gr.weight > 0.5: skull.append(mw @ v.co); break
    joint = lambda n: mw_r @ bone(rig, n).head_local
    m = {}
    m['top'] = max(p.z for p in skull)
    m['neck'] = joint('Head').z
    m['eye_z'] = sum(p.z for p in eyes) / len(eyes); m['eye_x'] = 0.0
    m['mouth_z'] = min(p.z for p in teeth_top) if teeth_top else m['eye_z'] - 0.09
    m['brow_z'] = max(p.z for p in brows) if brows else m['eye_z'] + 0.03
    # ---- THE FACE, as the camera sees it: a grid of rays (4 mm) from the chin's neighbourhood to the top of the skull
    dg = bpy.context.evaluated_depsgraph_get()
    half = max(abs(p.x) for p in skull) + 0.02; step = 0.004
    z0 = m['mouth_z'] - 0.16; z1 = m['top'] + 0.01
    nx = int(2 * half / step) + 1; nz = int((z1 - z0) / step) + 1
    Y = [[None] * nx for _ in range(nz)]; E = [[False] * nx for _ in range(nz)]
    for iz in range(nz):
        z = z0 + iz * step
        for ix in range(nx):
            y, ob = cast(dg, -half + ix * step, z)
            if y is None: continue
            Y[iz][ix] = y; E[iz][ix] = bool(EYE.search(ob.name))
    X = lambda ix: -half + ix * step; Z = lambda iz: z0 + iz * step
    # the eyes that SHOW (each side's box) — and the pupils' height: the middle of what shows
    ex = {-1: [], 1: []}
    for iz in range(nz):
        for ix in range(nx):
            if E[iz][ix]: ex[-1 if X(ix) < 0 else 1].append((X(ix), Z(iz), Y[iz][ix]))
    for s, k in ((-1, 'eyeR'), (1, 'eyeL')):       # (the guest's RIGHT eye is at −X)
        pts = ex[s]
        m[k] = [min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)] if pts else [s * 0.045 - 0.02, m['eye_z'] - 0.015, s * 0.045 + 0.02, m['eye_z'] + 0.015]
    allp = ex[-1] + ex[1]
    m['eye_z'] = (min(m['eyeR'][1], m['eyeL'][1]) + max(m['eyeR'][3], m['eyeL'][3])) / 2
    m['eye_y'] = min(p[2] for p in allp) if allp else min(p.y for p in eyes)
    m['eye_w'] = max(m['eyeR'][2], m['eyeL'][2]) - min(m['eyeR'][0], m['eyeL'][0])       # across BOTH eyes, outer edge to outer edge
    m['eye_h'] = max(m['eyeR'][3], m['eyeL'][3]) - min(m['eyeR'][1], m['eyeL'][1])
    # the face at the eyes, cheek to cheek: the skin within reach of the front (the ears + the sides of the head are further back)
    def row_w(z, deep):
        iz = max(0, min(nz - 1, int(round((z - z0) / step))))
        xs = [X(ix) for ix in range(nx) if Y[iz][ix] is not None and Y[iz][ix] < m['eye_y'] + deep]
        return (min(xs), max(xs)) if xs else (0.0, 0.0)
    fw = [row_w(m['eye_z'] + dz, 0.075 * g) for dz in (-0.012, 0, 0.012)]
    m['face_x0'] = sum(a for a, b in fw) / 3; m['face_x1'] = sum(b for a, b in fw) / 3
    m['face_w'] = max(0.08, m['face_x1'] - m['face_x0'])
    hs = m['face_w'] / HUMAN_FACE; m['hs'] = hs
    ew = [row_w(m['eye_z'] + dz, 9.0) for dz in (-0.012, 0, 0.012)]
    m['ear_w'] = max(b - a for a, b in ew)                              # the whole head at the eyes (the ears)
    # the profile down the middle (the front-most skin within 8 mm of x = 0): the nose's tip, the nose's base, the upper lip, the chin
    mid = [ix for ix in range(nx) if abs(X(ix)) <= 0.0081]
    prof = []
    for iz in range(nz):
        ys = [Y[iz][ix] for ix in mid if Y[iz][ix] is not None]
        prof.append(min(ys) if ys else None)
    izm = max(0, min(nz - 1, int(round((m['mouth_z'] - z0) / step)))); ize = max(0, min(nz - 1, int(round((m['eye_z'] - z0) / step))))
    cand = [(prof[iz], iz) for iz in range(izm, ize) if prof[iz] is not None]
    ny, inz = min(cand) if cand else (m['eye_y'], ize)
    m['nose_y'] = ny; m['nose_z'] = Z(inz)
    # the nose's base: between the tip and the mouth, where the profile is furthest BACK (the hollow over the lip)
    below = [(prof[iz], iz) for iz in range(izm, inz + 1) if prof[iz] is not None]
    by, ibz = max(below) if below else (ny, inz)
    m['sub_z'] = Z(ibz); m['lip_room'] = max(0.0, Z(ibz) - m['mouth_z'])
    m['lip_z'] = m['mouth_z'] + m['lip_room'] * 0.55
    izl = max(0, min(nz - 1, int(round((m['lip_z'] - z0) / step))))
    m['lip_y'] = prof[izl] if prof[izl] is not None else by
    # the chin: walking down from the mouth, the last row whose skin is still within 3.5 cm (× the head's scale) of the lip's front
    ic = izm
    for iz in range(izm, -1, -1):
        if prof[iz] is None or prof[iz] > m['lip_y'] + 0.035 * hs or m['mouth_z'] - Z(iz) > 0.13 * hs: break
        ic = iz
    m['chin_z'] = Z(ic); m['chin_y'] = prof[ic] if prof[ic] is not None else m['lip_y']
    # the jaw's width just over the chin + the cheeks' at the mouth (a beard hangs from these)
    jw = row_w(m['mouth_z'], 0.085 * g); m['mouth_w'] = jw[1] - jw[0]
    jw = row_w((m['chin_z'] + m['mouth_z']) / 2, 0.085 * g); m['jaw_w'] = jw[1] - jw[0]
    # ---- THE SKULL at THE HAT BAND (2.2 cm × the head's scale over the brows): its width + its depth; the crown over it
    m['band_z'] = min(m['top'] - 0.02, m['brow_z'] + 0.022 * hs)
    bandp = [p for p in skull if abs(p.z - m['band_z']) < 0.012]
    if len(bandp) < 8: bandp = [p for p in skull if p.z > m['band_z'] - 0.02]
    # (the CROWN a hat must take: the skull's widest from the band up — Jay's cranium is wider than his brow)
    m['band_w'] = max(abs(p.x) for p in skull if p.z > m['band_z'] - 0.012) * 2
    m['front_y'] = min(p.y for p in bandp); m['back_y'] = max(p.y for p in bandp)
    m['brow_w'] = m['band_w']
    crown = [p for p in skull if p.z > m['top'] - 0.03]
    m['crown_y'] = sum(p.y for p in crown) / len(crown)
    # the ears: the skull's widest points at the eyes' height → where a headphone's cup sits (its middle: the ear's own height)
    earp = [p for p in skull if abs(p.z - m['eye_z']) < 0.03 * hs and abs(p.x) > m['face_w'] * 0.5]
    m['ear_x'] = max((abs(p.x) for p in earp), default=m['ear_w'] / 2)
    far = [p for p in earp if abs(p.x) > m['ear_x'] - 0.012]
    m['ear_y'] = sum(p.y for p in far) / len(far) if far else (m['front_y'] + m['back_y']) / 2
    m['ear_z'] = sum(p.z for p in far) / len(far) if far else m['eye_z']
    # the hair, for the record (never a prop's size): how far it stands over the skull
    hair = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('G-') and not o.hide_render and HAIR.search(o.name)]
    m['hair_top'] = max((max((o.matrix_world @ v.co).z for v in o.data.vertices) for o in hair), default=m['top'])
    # ---- THE HAND + THE WRIST (the RIGHT ones; the left mirror them)
    W = joint('RightHand'); K = joint('RightHandMiddle1'); E_ = joint('RightForeArm')
    tipb = bone(rig, 'RightHandMiddle4') if any(b.name.endswith('RightHandMiddle4') for b in rig.data.bones) else bone(rig, 'RightHandMiddle3')
    tip = mw_r @ tipb.tail_local
    m['palm'] = (K - W).length; m['fingers'] = (tip - K).length; m['hand'] = m['palm'] + m['fingers']
    try: m['hand_w'] = (joint('RightHandIndex1') - joint('RightHandPinky1')).length + 0.018 * g
    except StopIteration: m['hand_w'] = m['palm'] * 0.85
    m['hd'] = m['hand'] / HUMAN_HAND
    fore = (W - E_).normalized(); at = W - fore * 0.035 * g
    ry = rz = 0.0
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.name.startswith('G-') or o.hide_render or re.search(r'watch|bracelet', o.name, re.I): continue
        mw = o.matrix_world
        for v in o.data.vertices:
            p = mw @ v.co - at; t = p.dot(fore)
            if abs(t) > 0.012: continue
            q = p - fore * t
            if q.length < 0.10: ry = max(ry, abs(q.y)); rz = max(rz, abs(q.z))
    m['wrist_ry'] = ry or 0.03; m['wrist_rz'] = rz or 0.03
    a, b = m['wrist_ry'], m['wrist_rz']
    m['wrist_c'] = math.pi * (3 * (a + b) - math.sqrt((3 * a + b) * (a + 3 * b)))     # the wrist's circumference (an ellipse's)
    for n in ('RightHand', 'RightForeArm', 'RightArm', 'RightShoulder', 'LeftHand', 'LeftForeArm', 'LeftArm', 'Neck', 'Spine2', 'Head', 'RightHandMiddle1'):
        m[n] = tuple(joint(n))
    return m

def public(m):
    """the measures the pack keeps next to the anchors (metres, 3 places)"""
    keys = ('top', 'hair_top', 'brow_z', 'band_z', 'band_w', 'eye_z', 'eye_w', 'eye_h', 'face_w', 'ear_w', 'ear_x', 'nose_z', 'sub_z', 'lip_z', 'lip_room', 'mouth_z', 'chin_z',
            'jaw_w', 'hs', 'palm', 'fingers', 'hand', 'hand_w', 'hd', 'wrist_ry', 'wrist_rz', 'wrist_c')
    return {k: round(m[k], 3) for k in keys}
