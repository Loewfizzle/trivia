# THE BOUNCER — THE RENDER RIG: THE PROPS (docs/bouncer.md "THE PROPS" — B2a; re-fitted BODY BY BODY in B2a-FIX 1). Every thing the
# door's rules read, on every body:
#   Grok's models (rounds 3 + 4, CC BY — the credits are on the site's CREDITS): cap · cowboy hat · headphones · the neon shutter
#   shades · umbrella · skateboard · balloon · boombox · phone · parrot;
#   BUILT HERE: the four wristbands (dotted · striped · checked · plain) · the gold VIP band + its star · glow sticks · the ticket ·
#   the troublemaker's traits (mohawk · afro · bandana · round glasses · moustache · big beard · scarf · bow tie).
# REAL SIZE + a thin glow edge (the pack's), NEVER BIGGER: a thing WORN is sized + placed from the body part it is worn on, measured
# WITHOUT HAIR (bn_fit.py); a thing HELD is the size the real thing is. A prop that can not be made right on a body raises NoFit:
# it is not rendered there, and THE BAN TABLE bans it (tests/bouncer-lab.test.mjs holds the two together).
import bpy, bmesh, math, os
from mathutils import Vector, Matrix, Euler, Quaternion
import bn_common as C

R3 = os.path.join(C.SRC, 'round-3', 'props'); R4 = os.path.join(C.SRC, 'round-4', 'props')
GLB = {
    'cap': os.path.join(R3, 'cap', 'cap_PICK_vanart.glb'),
    'cowboy': os.path.join(R3, 'cowboy-hat', 'cowboy-hat_PICK_badboy17aiden.glb'),
    'headphones': os.path.join(R3, 'headphones', 'headphones_PICK_udayjeet.glb'),
    'sunglasses': os.path.join(R3, 'sunglasses', 'sunglasses_BACKUP_berkgedik.glb'),   # the NEON SHUTTER SHADES are the pick (round 4's note; the file was not renamed)
    'umbrella': os.path.join(R4, 'umbrella', 'umbrella_PICK_freshlybaked.glb'),
    'skateboard': os.path.join(R4, 'skateboard', 'skateboard_PICK_saeedsafikhani.glb'),
    'balloon': os.path.join(R4, 'balloon', 'balloon_PICK_skillartist.glb'),
    'boombox': os.path.join(R4, 'boombox', 'boombox_PICK_giraffe7.glb'),
    'phone': os.path.join(R4, 'phone', 'phone_PICK_mhkstudio.glb'),
    'parrot': os.path.join(R4, 'parrot', 'parrot_PICK_joshuahenderson.glb'),
    'roundglasses': os.path.join(C.SRC, 'characters', 'traits', 'trait-round-glasses.glb'),
}

# ---- materials (made once) ---------------------------------------------------------------------------------------------------------------
def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m

def obj_from_bm(name, bm, mats, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    return o

def join(name, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = name
    return o

def load_glb(key):
    """a model as ONE object at the origin, as authored (metres, Z up, its front −Y)"""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=GLB[key])
    new = [o for o in bpy.data.objects if o not in before]
    ms = [o for o in new if o.type == 'MESH']
    for o in ms:
        mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    o = join('P-' + key, ms)
    for x in new:
        if x.type != 'MESH' and x.name in bpy.data.objects: bpy.data.objects.remove(x, do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.rotation_mode = 'XYZ'      # (a glTF object turns by quaternion: `rotation_euler` would be ignored — B2a's tilts were)
    return o

def emissive(o, pick, color, strength):
    """light a model's own material(s) up (the phone's screen, the shades' neon)"""
    for s in o.material_slots:
        m = s.material
        if not m or not pick(m): continue
        b = m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
        if b:
            b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = strength

def tint(o, color, pick=None):
    """give a model's base colour OUR colour (multiplied over its own texture when it has one)"""
    for sl in o.material_slots:
        m = sl.material
        if not m or not m.use_nodes or (pick and not pick(m)): continue
        b = m.node_tree.nodes.get('Principled BSDF')
        if not b: continue
        inp = b.inputs['Base Color']
        if inp.is_linked:
            src = inp.links[0].from_socket
            mx = m.node_tree.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
            m.node_tree.links.new(src, mx.inputs[6]); mx.inputs[7].default_value = (*color, 1)
            m.node_tree.links.new(mx.outputs[2], inp)
        else: inp.default_value = (*color, 1)

def bounds(o):
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    return Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs))), Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))

def hang(o, rig, bone):
    """hang a placed thing on a bone, where it is"""
    full = next(b.name for b in rig.data.bones if b.name.endswith(':' + bone) or b.name == bone)
    mw = o.matrix_world.copy()
    o.parent = rig; o.parent_type = 'BONE'; o.parent_bone = full
    bpy.context.view_layer.update()
    o.matrix_world = mw
    bpy.context.view_layer.update()

def front_of(x, z, y0=-1.5):
    """the first SKIN met coming from in front (−Y) at (x, z) → its y (None: nothing there). Hair, lashes, brows and props are passed
    through (bn_fit.cast): a thing is placed on the body, never on a fringe."""
    import bn_fit as F
    return F.cast(bpy.context.evaluated_depsgraph_get(), x, z, y0)[0]

# ---- the built things --------------------------------------------------------------------------------------------------------------------
def band(bm, cy, cz, ry, rz, w, t=0.006, seg=64, mi=0):
    """a band round the X axis (the forearm at REST), an ELLIPSE (ry × rz) centred on (cy, cz): w wide, t thick"""
    vs = []
    for i in range(seg):
        a = 2 * math.pi * i / seg; c, s = math.cos(a), math.sin(a)
        for sx, k in ((-1, 0.0), (-1, t), (1, t), (1, 0.0)):
            vs.append(bm.verts.new((sx * w / 2, cy + (ry + k) * c, cz + (rz + k) * s)))
    for i in range(seg):
        a = i * 4; b = ((i + 1) % seg) * 4
        for k in range(4):
            f = bm.faces.new((vs[a + k], vs[a + (k + 1) % 4], vs[b + (k + 1) % 4], vs[b + k])); f.material_index = mi

# THE WRISTBANDS (B2a-FIX 2 — the owner): FOUR colours, RED · YELLOW · GREEN · BLUE, bright NEON bands that GLOW IN THEIR OWN COLOUR
# (an emissive band; the pack adds a halo of the same colour), a little thicker than real life (6.6 cm wide, 8 mm thick — B2a-FIX 1 had 6.2 cm, 6 mm). Pink +
# orange are gone: the street's own neon is pink / purple. Each colour keeps a mark of its own (COLOUR-BLIND: never by colour alone),
# PRINTED dark on the glowing band: red = DOTS · yellow = STRIPES · green = CHECKS · blue = PLAIN. (AgX washes a strong light out to
# pastel — the glow sticks' lesson: lit, never to white; the base colours stay deep.)
CUFFS = {
    'red':    ((1.0, 0.0, 0.0), 'dotted'),
    'yellow': ((1.0, 0.80, 0.0), 'striped'),     # (a LEMON yellow: (1, 0.55, 0) came out peach — the VIP's gold's look)
    'green':  ((0.0, 0.75, 0.02), 'checked'),
    'blue':   ((0.0, 0.10, 1.0), 'plain'),
    'vip':    ((1.0, 0.45, 0.0), 'vip'),       # (THE PACKAGE, PART 1 — the owner: "the gold wristband is hard to see": a BRIGHT NEON GOLD, lit like the
                                                 #  colour bands — an orange-gold (hue ≈ 40), never the lemon of the yellow band (52); its BIG STAR is what says VIP)
}
CUFF_GLOW = 0.32         # the emission of a colour band: LIT, never washed (0.9 came out salmon + cream under AgX — the pack's halo is the glow)
CUFF_W, CUFF_T = 0.066, 0.008
def build_cuff(kind, cy, cz, ry, rz, w):
    col, shape = CUFFS[kind]
    vip = shape == 'vip'
    # (THE PACKAGE, PART 1: the VIP band GLOWS like the colour bands — B2a-FIX 2's dark, matt, unlit amber was "hard to see" at the
    #  rope. neon_bands.py grades it to a bright neon gold by its own shading; the pack gives it a halo of its colour.)
    base = mat('cuff-' + kind, col, 0.55, 0.0, col, CUFF_GLOW)
    dark = mat('cuff-rim', (0.03, 0.01, 0.03), 0.6)
    white = mat('cuff-print', (0.025, 0.02, 0.03), 0.8)      # (the print: DARK on a glowing band)
    t = CUFF_T
    bm = bmesh.new(); band(bm, cy, cz, ry, rz, w, t)
    for x in (-w / 2 - 0.002, w / 2 + 0.002):      # a dark rim on both edges: a band the colour of skin still has an outline
        b3 = bmesh.new(); band(b3, cy, cz, ry + 0.001, rz + 0.001, 0.005, t + 0.0005, mi=2)
        for v in b3.verts: v.co.x += x
        tmp = bpy.data.meshes.new('t'); b3.to_mesh(tmp); b3.free(); bm.from_mesh(tmp); bpy.data.meshes.remove(tmp)
    T = t + 0.0012      # (a print sits a hair over the band)
    if shape == 'striped':
        for x in (-w * 0.27, w * 0.27):
            b2 = bmesh.new(); band(b2, cy, cz, ry + T - 0.001, rz + T - 0.001, w * 0.20, 0.001, mi=1)      # (B2a-FIX 2: bolder — they read at 1x on the small bodies)
            for v in b2.verts: v.co.x += x
            tmp = bpy.data.meshes.new('t'); b2.to_mesh(tmp); b2.free(); bm.from_mesh(tmp); bpy.data.meshes.remove(tmp)
    elif shape in ('dotted', 'checked'):
        n = 8 if shape == 'dotted' else 8      # (B2a-FIX 2: fewer, bigger marks — they read at 1x on the small bodies)
        for i in range(n):
            a = 2 * math.pi * (i + 0.5) / n; c, s = math.cos(a), math.sin(a)
            p = Vector((0, cy + (ry + T) * c, cz + (rz + T) * s)); nrm = Vector((0, c / max(ry, 1e-4), s / max(rz, 1e-4))).normalized(); tan = Vector((0, -s * ry, c * rz)).normalized()
            if shape == 'dotted':
                rad = min(w * 0.30, math.pi * (ry + rz) / n * 0.44); ring_ = [bm.verts.new(p + (Vector((1, 0, 0)) * math.cos(q) + tan * math.sin(q)) * rad) for q in [2 * math.pi * j / 14 for j in range(14)]]
                f = bm.faces.new(ring_); f.material_index = 1
            else:
                hx = w * 0.25; ht = math.pi * (ry + rz) / n * 0.5
                for row in (-1, 1):
                    if (i + (row > 0)) % 2: continue
                    cx = row * w * 0.25
                    q = [p + Vector((cx - hx, 0, 0)) - tan * ht, p + Vector((cx + hx, 0, 0)) - tan * ht, p + Vector((cx + hx, 0, 0)) + tan * ht, p + Vector((cx - hx, 0, 0)) + tan * ht]
                    f = bm.faces.new([bm.verts.new(v) for v in q]); f.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm('P-cuff-' + kind, bm, [base, white, dark], smooth=False)

def build_star(radius=0.045, depth=0.010):
    """the VIP's star: a pale-gold badge that faces us (−Y), with a dark rim behind it so it reads on the gold band"""
    def star(r, y, m):
        bm = bmesh.new(); pts = []
        for k in range(10):
            a = math.pi / 2 + k * math.pi / 5; q = r * (0.46 if k & 1 else 1.0)
            pts.append(bm.verts.new((q * math.cos(a), y, q * math.sin(a))))
        f = bm.faces.new(pts)
        rr_ = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, vec=(0, -depth, 0), verts=[v for v in rr_['geom'] if isinstance(v, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return obj_from_bm('P-star', bm, [m], smooth=False)
    # (B2a-FIX 2: the star is rendered in a KEY GREEN that nothing else on a guest is — neon_bands.py turns it back into the pale star and
    #  grades EVERYTHING else of the band amber: a pale face lit by the cyan rim (Ellie's) was taken for the star and stayed white)
    a = star(radius, 0, mat('vip-star-key', (0.0, 1.0, 0.0), 0.5, 0.0, (0.0, 1.0, 0.0), 0.6))
    b = star(radius * 1.2, 0.004, mat('vip-star-rim', (0.012, 0.006, 0.0), 0.7))      # (THE PACKAGE, PART 1: a DARK outline — a white star on a bright gold band needs its edge)
    return join('P-star', [a, b])

def build_glow(length=0.21, r=0.0125):
    """three GLOW STICKS in one fist, fanned: real size (20 cm × 2 cm), each its own neon colour, lit"""
    parts = []
    for ang, col, nm in ((-22, (0.05, 0.85, 0.0), 'g'), (0, (0.95, 0.0, 0.35), 'p'), (22, (0.0, 0.35, 1.0), 'c')):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=length, vertices=16, location=(0, 0, length * 0.36))
        s = bpy.context.active_object; s.data.materials.append(mat('glow-' + nm, col, 0.4, 0.0, col, 0.85))      # (lit, but not to white: AgX washes a strong light out to pastel — the review: "straws / chalk")
        bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
        s.rotation_euler = (0, math.radians(ang), 0)
        parts.append(s)
    o = join('P-glow', parts)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def build_ticket(w=0.15, h=0.065):
    """a TICKET (15 × 6.5 cm). THE PACKAGE, PART 1 (the owner: "tickets are hard to see" — the pale card sank into skin and white
    shirts): a lit orange card with a BRIGHT RIM all round it + a dark outline outside the rim — the dark line separates it from a
    light shirt, the bright rim from skin and from the dark. The rim is rendered in a KEY GREEN (nothing else on a guest is):
    neon_bands.py turns it white-hot and grades the card to a neon orange by its own shading; the print stays dark."""
    bm = bmesh.new()
    def quad(x0, x1, z0, z1, y, mi):
        f = bm.faces.new([bm.verts.new((x0, y, z0)), bm.verts.new((x1, y, z0)), bm.verts.new((x1, y, z1)), bm.verts.new((x0, y, z1))]); f.material_index = mi
    o_ = 0.0035; r_ = 0.0075                                          # the dark outline · the bright rim
    quad(-w / 2 - o_, w / 2 + o_, -o_, h + o_, 0.0005, 1)            # the outline (behind the card, a hair bigger)
    quad(-w / 2, w / 2, 0, h, 0, 0)                                  # the card
    quad(-w / 2 - o_, w / 2 + o_, -o_, h + o_, 0.002, 1)             # its back
    for x0, x1, z0, z1 in ((-w / 2, w / 2, 0, r_), (-w / 2, w / 2, h - r_, h), (-w / 2, -w / 2 + r_, 0, h), (w / 2 - r_, w / 2, 0, h)):
        quad(x0, x1, z0, z1, -0.0012, 3)                             # THE GLOWING EDGE
    quad(w * 0.22, w * 0.25, r_, h - r_, -0.001, 1)                  # the stub's tear line
    quad(-w * 0.38, w * 0.10, h * 0.56, h * 0.76, -0.001, 1)         # two bars of "print"
    quad(-w * 0.38, -w * 0.02, h * 0.24, h * 0.42, -0.001, 1)
    quad(w * 0.30, w * 0.42, h * 0.27, h * 0.73, -0.001, 2)          # the stub's block
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm('P-ticket', bm, [mat('ticket', (1.0, 0.42, 0.0), 0.6, 0.0, (1.0, 0.42, 0.0), 0.32), mat('ticket-print', (0.012, 0.004, 0.006), 0.7), mat('ticket-block', (0.012, 0.004, 0.006), 0.7),
                                        mat('ticket-rim-key', (0.0, 1.0, 0.0), 0.5, 0.0, (0.0, 1.0, 0.0), 0.6)], smooth=False)

def sphere(name, r, loc, m, scale=(1, 1, 1), seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2, location=loc)
    s = bpy.context.active_object; s.name = name; s.scale = scale; s.data.materials.append(m)
    for p in s.data.polygons: p.use_smooth = True
    return s

def cone(name, r, depth, loc, rot, m):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=0, depth=depth, vertices=20, location=loc, rotation=rot)
    s = bpy.context.active_object; s.name = name; s.data.materials.append(m)
    for p in s.data.polygons: p.use_smooth = True
    return s

def torus(name, R, r, loc, rot, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=40, minor_segments=14, location=loc, rotation=rot)
    s = bpy.context.active_object; s.name = name; s.scale = scale; s.data.materials.append(m)
    for p in s.data.polygons: p.use_smooth = True
    return s

class NoFit(Exception):
    """this prop can not be made right on this body (the reason is the message): it is not rendered — and THE BAN TABLE must ban it"""

# ---- placing every prop on a guest (M = bn_fit.measures at REST) -----------------------------------------------------------------------------
# REAL SIZE (the owner, Dec 14): a thing WORN is sized from the body part it is worn on — the skull under the hair, the face cheek to
# cheek, the ears, the upper lip, the wrist; a thing HELD is the size the real thing is (Grok's models are in real metres).
def head_fit(M):
    """the skull a hat sits on: its width at the band (never narrower than the head is at the ears), where its middle is"""
    return max(M['band_w'], M['ear_w'] * 0.90), M['ear_y'] - 0.012 * M['hs']

def place_head(key, M, tw=None):
    """the four head props + the head traits, at REST (the head's own space is what they hang in)"""
    tw = tw or {}
    sc = tw.get('s', 1.0); dx, dy, dz = tw.get('d', (0, 0, 0)); tilt = tw.get('tilt', None); hs = M['hs']
    fit_w, cy = head_fit(M)
    hair = max(0.0, M.get('hair_top', M['top']) - M['top'])
    if key == 'cap':
        # ON the skull: its crown takes the skull, its edge is on the band over the brows — and it is worn TURNED A LITTLE + tipped
        # up: seen dead-on from the door a peak points at the camera and a cap is a red bowl. Turned, the peak is its silhouette.
        o = load_glb('cap'); s = fit_w * 1.06 / 0.20 * sc
        o.scale = (s, s, s); o.rotation_euler = (math.radians(tw.get('up', -4) if tilt is None else tilt), 0, math.radians(tw.get('yaw', 48)))
        o.location = (dx, cy - 0.020 * s + dy, max(M['brow_z'] + 0.002 * hs, M['top'] + 0.006 * hs - 0.139 * s * 0.92) + dz)
        tint(o, (1.0, 0.10, 0.08))
    elif key == 'cowboy':
        # (… the head at its WIDEST: Phil's and Rex's faces widen below the ears — a hat sized from the skull's top alone was "tiny for his
        #  head, its brim only as wide as his face" — the review)
        o = load_glb('cowboy'); s = max(fit_w, M['face_w'], M['jaw_w'] * 0.85) / 0.215 * sc      # (its brim = twice the head, ears and all: the review called 2.3 × "giant")
        o.scale = (s, s, s); o.rotation_euler = (math.radians(-6 if tilt is None else tilt), 0, 0)
        o.location = (dx, cy + dy, max(M['brow_z'] + 0.012 * hs, M['top'] - 0.105 * s) + dz)
    elif key == 'headphones':
        # ONE look on every body: a band OVER THE SKULL + a cup ON EACH EAR. The cups keep their shape; only the band between them is
        # stretched to this head (B2a stretched the whole model up to the top of the HAIR: a hoop round a quiff).
        o = load_glb('headphones'); me = o.data
        xmax = max(abs(v.co.x) for v in me.vertices); ztop = max(v.co.z for v in me.vertices)
        # (a CUP = what is out by the ears in the model's lower half: its own middle goes ON the ear — the review: "cups hang at the
        #  jaw, both ears visible above them" when the outermost rim's height was taken for it)
        cupv = [v.co for v in me.vertices if abs(v.co.x) > xmax * 0.62 and v.co.z < ztop * 0.50]
        z0c = min(c.z for c in cupv); z1c = max(c.z for c in cupv)
        zc = (z0c + z1c) / 2; yc = sum(c.y for c in cupv) / len(cupv)
        zs = z1c + 0.004                                          # over the cups: the band
        # (a cup OVER each ear — its outer face 2 cm proud of the ear's tip, the rest of it on the ear: sized from the cups' INNER
        #  faces the whole thing stood a cup's depth off the head — the review: "a hoop, 1.5 × the head, the street between band and hair")
        s = (M['ear_x'] + 0.020 * hs) / xmax * sc
        band_top = M['top'] + 0.010 * hs + min(hair, 0.030 * hs)
        f = max(0.45, min(3.0, (band_top - (M['ear_z'] + (zs - zc) * s)) / ((ztop - zs) * s)))
        for v in me.vertices:
            if v.co.z > zs: v.co.z = zs + (v.co.z - zs) * f
        me.update()
        o.scale = (s, s, s); o.location = (dx, M['ear_y'] - yc * s + dy, M['ear_z'] + 0.006 * hs - zc * s + dz)
        tint(o, (0.0, 0.75, 1.0)); emissive(o, lambda m: True, (0.0, 0.6, 1.0), 0.35)      # (cyan: the sign's own colour)
    elif key == 'roundglasses':
        # glasses-sized, ON THE EYES: a lens an eye, as big as that eye needs — never wider than the two eyes are apart
        wh = mat('specs', (0.96, 0.96, 0.92), 0.3, 0.2, (1.0, 0.97, 0.85), 0.55)
        cen = []; need = 0.0
        for k in ('eyeR', 'eyeL'):
            x0, z0, x1, z1 = M[k]; cen.append(((x0 + x1) / 2, (z0 + z1) / 2)); need = max(need, math.hypot(x1 - x0, z1 - z0) / 2 * 0.88)
        need = max(need, 0.019); half = (cen[1][0] - cen[0][0]) / 2
        r = min(need, half - 0.0012) * sc
        if r < need * 0.80: raise NoFit('the eyes are %.0f mm apart: a round lens that covers one (%.0f mm) runs into the other' % (half * 2000, need * 2000))
        tube = max(0.0035, 0.0042 * hs)
        yb = front_of(0, M['eye_z']) or M['eye_y']; y = min(M['eye_y'], yb) - 0.008 - tube; parts = []
        for (ex, ez) in cen:
            parts.append(torus('rim', r, tube, (ex, y, ez), (math.radians(90), 0, 0), wh))
        bridge = max(0.004, 2 * (half - r))
        bpy.ops.mesh.primitive_cylinder_add(radius=tube * 0.8, depth=bridge + 2 * tube, vertices=12, location=(0, y, cen[0][1] + r * 0.25), rotation=(0, math.radians(90), 0))
        b = bpy.context.active_object; b.data.materials.append(wh); parts.append(b)
        for sx, (ex, ez) in zip((-1, 1), cen):
            L = max(0.02, M['ear_y'] - y)
            bpy.ops.mesh.primitive_cylinder_add(radius=tube * 0.7, depth=L, vertices=10, location=(ex + sx * r, y + L / 2, ez + r * 0.2), rotation=(math.radians(90), 0, 0))
            t = bpy.context.active_object; t.data.materials.append(wh); parts.append(t)
        o = join('P-roundglasses', parts); o.location += Vector((dx, dy, dz))
    elif key == 'sunglasses':
        # the NEON SHUTTER SHADES: the SLATS ON THE FACE, nothing behind them (B2a laid an opaque black visor behind the slats —
        # a black box on every face). Face-width, ON THE EYES, tall enough for this body's eyes; its arms reach the ears.
        o = load_glb(key); lo, hi = bounds(o)
        s = M['face_w'] * tw.get('w', 1.12) / (hi.x - lo.x) * sc
        hz = max(0.050 * hs, M['eye_h'] + 0.016) / (hi.z - lo.z)
        sy = max(0.35, (M['ear_y'] - M['eye_y'] + 0.02) / (hi.y - lo.y))
        o.scale = (s, sy, hz); bpy.context.view_layer.update(); lo, hi = bounds(o)
        yb = front_of(0, M['eye_z']) or M['eye_y']
        o.location = (M['eye_x'] - (lo.x + hi.x) / 2 + dx, min(M['eye_y'], yb) - 0.008 - lo.y + dy, M['eye_z'] - (lo.z + hi.z) / 2 + dz)
        tint(o, (1.0, 0.0, 0.5)); emissive(o, lambda m: 'Neon' in m.name, (1.0, 0.0, 0.45), 1.5); emissive(o, lambda m: 'Neon' not in m.name, (1.0, 0.0, 0.45), 0.35)
    elif key == 'mohawk':
        # (a real mohawk is a thin blade from the front: THIS one is a fan of spikes across the head — it reads from the door.
        #  It stands on the SKULL, as tall as a real one: 15 cm × the head's scale)
        pink = mat('mohawk', (0.85, 0.0, 0.22), 0.6)
        base = M['top'] - 0.025 * hs; parts = []
        for a in (-44, -22, 0, 22, 44):
            h = (0.15 - 0.0010 * abs(a)) * hs * sc; ra = math.radians(a)
            parts.append(cone('spike', 0.030 * hs * sc, h, (math.sin(ra) * (h / 2 + 0.01), cy, base + math.cos(ra) * (h / 2 + 0.01)), (0, ra, 0), pink))
        o = join('P-mohawk', parts); o.location += Vector((dx, dy, dz))
    elif key == 'afro':
        R = (M['ear_w'] / 2 + 0.055 * hs) * sc; cz = M['top'] - 0.02 * hs; h = cz - M['eye_z']
        ext = math.sqrt(max(1e-4, R * R - h * h))
        o = sphere('P-afro', R, (dx, M['eye_y'] + ext + 0.030 * hs + dy, cz + 0.02 * hs + dz), mat('afro', (0.05, 0.022, 0.012), 0.95), (1.05, 1.0, 0.95), 48)
        d = o.modifiers.new('fuzz', 'DISPLACE'); t = bpy.data.textures.new('fuzz', 'CLOUDS'); t.noise_scale = 0.03; d.texture = t; d.strength = 0.03
        o.modifiers.new('sub', 'SUBSURF').levels = 1
    elif key == 'bandana':
        # a red BANDANA tied round the head on the hat band's line, its knot + two tails at the side
        red = mat('bandana', (0.50, 0.0, 0.012), 0.85); wh = mat('bandana-w', (0.85, 0.85, 0.85), 0.8)
        rx = fit_w / 2 + 0.006; ry = max(rx * 1.12, (M['back_y'] - M['front_y']) / 2 + 0.006); hgt = 0.046 * hs * sc
        yc_ = M['front_y'] - 0.006 + ry; z = M['band_z'] + 0.004 * hs
        bm = bmesh.new(); seg = 64; vs = []
        for i in range(seg):
            a = 2 * math.pi * i / seg; c, s_ = math.cos(a), math.sin(a)
            for k, zz in ((0.0, -hgt / 2), (0.005, -hgt / 2), (0.005, hgt / 2), (0.0, hgt / 2)):
                vs.append(bm.verts.new(((rx + k) * s_, yc_ - (ry + k) * c, z + zz)))
        for i in range(seg):
            a = i * 4; b = ((i + 1) % seg) * 4
            for k in range(4): bm.faces.new((vs[a + k], vs[a + (k + 1) % 4], vs[b + (k + 1) % 4], vs[b + k]))
        for i in range(-3, 4):          # white dots across the front
            a = i * 0.30; p = Vector(((rx + 0.0062) * math.sin(a), yc_ - (ry + 0.0062) * math.cos(a), z)); tan = Vector((math.cos(a), math.sin(a), 0))
            f = bm.faces.new([bm.verts.new(p + (tan * math.cos(q) + Vector((0, 0, 1)) * math.sin(q)) * hgt * 0.20) for q in [2 * math.pi * j / 12 for j in range(12)]]); f.material_index = 1
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        parts = [obj_from_bm('P-bandana', bm, [red, wh], smooth=False)]
        kx = rx + 0.012; ky = yc_ - ry * 0.25
        parts.append(sphere('knot', 0.022 * hs, (kx, ky, z), red, (0.8, 1, 1)))
        for ang in (25, 55):
            t = cone('tail', 0.030 * hs, 0.13 * hs, (kx + 0.05 * hs * math.sin(math.radians(ang)), ky, z - 0.05 * hs * math.cos(math.radians(ang))), (0, math.radians(180 - ang), 0), red)
            t.scale = (1, 0.35, 1); parts.append(t)
        o = join('P-bandana', parts); o.location += Vector((dx, dy, dz))
    elif key == 'moustache':
        # ON THE UPPER LIP, between the nose's base and the mouth — or not at all (B2a hung it 3 cm under "the most forward point of
        # the head": on Rain that is her brow, and the moustache sat over her eyes)
        if M['lip_room'] < 0.012 * hs: raise NoFit('%.0f mm between the nose and the mouth: no upper lip to wear it on' % (M['lip_room'] * 1000))
        blk = mat('moustache', (0.02, 0.012, 0.01), 0.55)
        w = 0.42 * M['face_w'] * sc; hgt = min(M['lip_room'] * 0.95, 0.024 * hs); z = M['lip_z'] + dz; parts = []
        for sx in (-1, 1):
            y = front_of(sx * w * 0.22, z) or M['lip_y']
            p = sphere('mo', 1.0, (sx * w * 0.24 + dx, y - 0.004 * hs + dy, z), blk, (w * 0.30, 0.013 * hs, hgt / 2), 24)
            p.rotation_euler = (0, math.radians(sx * 10), math.radians(sx * -10)); parts.append(p)
            y2 = front_of(sx * w * 0.5, z) or y
            parts.append(cone('mo-tip', hgt * 0.42, w * 0.20, (sx * w * 0.50 + dx, y2 - 0.002 + dy, z - hgt * 0.10), (0, math.radians(sx * 80), 0), blk))
        o = join('P-moustache', parts)
    elif key == 'beard':
        # A BIG BEARD: it GROWS ON THE FACE — a skin of fuzz laid 2 cm over the jaw, from ear to ear under the mouth's line, and a
        # lobe that hangs past the chin
        br = mat('beard', (0.62, 0.62, 0.66), 0.95)      # (SILVER: a dark beard on a dark face, at night, was a shadow)
        Wd = max(M['jaw_w'], M['mouth_w'], M['face_w']) + 0.02; zlo = M['chin_z'] - 0.012 * hs; zhi = min(M['ear_z'], M['eyeR'][1], M['eyeL'][1]) - 0.015 * hs      # (its sides climb the jaw — never as high as the eyes)
        mh = M['mouth_w'] * 0.42; zm = M['mouth_z'] - 0.010 * hs; deep = M['eye_y'] + 0.10 * hs; off = 0.028 * hs
        nx, nz = 44, 40; bm = bmesh.new(); G_ = [[None] * (nx + 1) for _ in range(nz + 1)]
        for iz in range(nz + 1):
            z = zlo + (zhi - zlo) * iz / nz
            for ix in range(nx + 1):
                x = -Wd / 2 + Wd * ix / nx; ax = abs(x)
                top_here = zm if ax <= mh else zm + (zhi - zm) * min(1.0, (ax - mh) / max(0.01, Wd / 2 - mh - 0.01))
                if z > top_here: continue
                y = front_of(x, z)
                if y is None or y > deep: continue
                G_[iz][ix] = bm.verts.new((x + dx, y - off + dy, z + dz))
        for iz in range(nz):
            for ix in range(nx):
                q = (G_[iz][ix], G_[iz][ix + 1], G_[iz + 1][ix + 1], G_[iz + 1][ix])
                if all(v is not None for v in q): bm.faces.new(q)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        skin = obj_from_bm('P-beard', bm, [br]); parts = [skin]
        length = min(0.15 * hs, 0.11 * hs + 0.03) * sc
        lobe = sphere('lobe', 1.0, (dx, M['chin_y'] + 0.022 * hs + dy, M['chin_z'] - length * 0.30 + dz), br, (max(M['jaw_w'], M['mouth_w'] * 0.8) * 0.46, 0.055 * hs, length * 0.62), 32)
        parts.append(lobe)
        o = join('P-beard', parts)
        d = o.modifiers.new('fuzz', 'DISPLACE'); t = bpy.data.textures.new('fuzz-b', 'CLOUDS'); t.noise_scale = 0.018; d.texture = t; d.strength = 0.014 * hs; d.mid_level = 0.75
    else: raise KeyError(key)
    bpy.context.view_layer.update()
    return o

def place_neck(key, M, tw=None):
    """the neck traits, at REST: hung on the chest (they ride the shoulders, not the chin). Real size: a bow tie is 12 cm across."""
    tw = tw or {}; sc = tw.get('s', 1.0); dx, dy, dz = tw.get('d', (0, 0, 0))
    nz = M['Neck'][2]; hz = M['Head'][2]; mid = (nz + hz) / 2; k = math.sqrt(max(0.6, M['hs']))
    fy = front_of(0, mid) or M['front_y']; cy = M['Neck'][1]
    rn = max(0.04, (cy - fy)) + 0.010
    if key == 'scarf':
        red = mat('scarf', (0.45, 0.0, 0.012), 0.9); wh = mat('scarf-w', (0.85, 0.85, 0.85), 0.85)
        chest = front_of(0.05, nz - 0.10) or fy
        # (round the NECK: its top stays under the chin — on a short neck a scarf over the mouth is a mask)
        parts = [torus('sc', min(rn, 0.085) * 0.95 * sc, 0.030 * k * sc, (0, cy - 0.005, min(nz + 0.030, M['chin_z'] - 0.034 * k * sc - 0.012)), (math.radians(10), 0, 0), red, (1.12, 1, 1))]
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.050, chest - 0.022, nz - 0.11)); t = bpy.context.active_object
        t.scale = (0.070 * k * sc, 0.022, 0.21 * k * sc); t.rotation_euler = (math.radians(-6), 0, math.radians(5)); t.data.materials.append(red); parts.append(t)
        for j in (0, 1, 2):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(0.050, chest - 0.024, nz - 0.06 - 0.058 * k * j)); b = bpy.context.active_object
            b.scale = (0.072 * k * sc, 0.024, 0.018 * k * sc); b.rotation_euler = (math.radians(-6), 0, math.radians(5)); b.data.materials.append(wh); parts.append(b)
        o = join('P-scarf', parts)
    elif key == 'bowtie':
        # (VIOLET: a yellow-orange bow washed out to the colour of a pale neck — the review; violet is no rule prop's colour)
        yel = mat('bowtie', (0.22, 0.02, 0.70), 0.5, 0.0, (0.25, 0.02, 0.8), 0.25); kn = mat('bowtie-k', (0.75, 0.6, 1.0), 0.5)
        z = min(nz - 0.012, M['chin_z'] - 0.042 * k); y = (front_of(0, z) or fy) - 0.016      # (at the collar, UNDER the chin: Phil's chin hangs lower than his neck's joint)
        parts = [cone('bt', 0.034 * k * sc, 0.060 * k * sc, (sx * 0.032 * k * sc, y, z), (0, math.radians(sx * -90), 0), yel) for sx in (-1, 1)]
        for p in parts: p.scale = (1, 0.45, 1)
        parts.append(sphere('btk', 0.013 * k * sc, (0, y - 0.004, z), kn))
        o = join('P-bowtie', parts)
    else: raise KeyError(key)
    o.location += Vector((dx, dy, dz))
    bpy.context.view_layer.update()
    return o

def wrist_section(rig, side='Right', a=0.02, b=0.085):
    """the arm's own cross-section between a and b metres above the wrist's joint (REST pose): its middle + its two half-widths, in the
    plane across the forearm — from the OUTERMOST thing there (a sleeve counts: the band goes round it)"""
    import bn_fit as F, re
    mw_r = rig.matrix_world
    W = mw_r @ F.bone(rig, side + 'Hand').head_local; E = mw_r @ F.bone(rig, side + 'ForeArm').head_local
    fore = (W - E).normalized()
    y0 = z0 = 9.0; y1 = z1 = -9.0
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.name.startswith('G-') or o.hide_render or re.search(r'watch|bracelet', o.name, re.I): continue
        mw = o.matrix_world
        for v in o.data.vertices:
            p = mw @ v.co - W; t = -p.dot(fore)
            if t < a or t > b: continue
            q = p + fore * t
            if q.length < 0.16: y0 = min(y0, q.y); y1 = max(y1, q.y); z0 = min(z0, q.z); z1 = max(z1, q.z)
    if y1 < y0: y0, y1, z0, z1 = -0.03, 0.03, -0.03, 0.03
    return W, fore, (y0 + y1) / 2, (z0 + z1) / 2, (y1 - y0) / 2, (z1 - z0) / 2

def place_cuff(key, rig, side='Right', tw=None):
    """a WRISTBAND, built at REST round the arm's own cross-section just above the wrist — wrist-sized, ON the wrist. → the band (the
    caller hangs it on the forearm, THEN poses the guest: it rides the arm into the picture)"""
    tw = tw or {}; g = rig.scale[0]; w = tw.get('w', 0.085 if key == 'vip' else CUFF_W) * tw.get('s', 1.0)      # (the VIP's is wider: a gold BAND with a star on it, not a star with a band behind — the review)
    a = tw.get('up', 0.016) * g
    W, fore, cy, cz, ry, rz = wrist_section(rig, side, a, a + w)
    o = build_cuff(key, cy, cz, ry + 0.001, rz + 0.001, w)
    # (the band is built round the X axis; the forearm at rest lies along ±X)
    o.location = W - fore * (a + w / 2)
    bpy.context.view_layer.update()
    return o, {'ry': ry, 'rz': rz, 'w': w}

def vip_star(o, rig, pose, side='Right', tw=None):
    """the VIP's star, on the side of the posed band that faces us"""
    tw = tw or {}
    bpy.context.view_layer.update()
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    c = sum(vs, Vector()) / len(vs); front = min(v.y for v in vs)
    st = build_star(tw.get('star', 0.033))      # (THE PACKAGE, PART 1 — A BIG CLEAR STAR: 6.6 cm on an 8.5 cm band (B2a-FIX 2: 4.6) — it reads at a glance at the rope)
    st.location = Vector((c.x, front - 0.004, c.z))
    bpy.context.view_layer.update()
    return join('P-cuff-vip', [o, st])

def grip(rig, side='Right'):
    """the middle of the HAND ITSELF in the pose it stands in now: its own skin (what follows the hand's + the fingers' bones) — the
    skeleton's joints can run centimetres off the hand they move (Rain's do: her phone floated beside her fingers)"""
    dg = bpy.context.evaluated_depsgraph_get(); acc = Vector(); n = 0
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.name.startswith('G-') or o.hide_render: continue
        gi = {g.index for g in o.vertex_groups if g.name.split(':')[-1].startswith(side + 'Hand')}
        if not gi: continue
        ev = o.evaluated_get(dg); me = ev.to_mesh(); mw = ev.matrix_world
        if len(me.vertices) == len(o.data.vertices):
            for v in o.data.vertices:
                if sum(g.weight for g in v.groups if g.group in gi) > 0.6: acc += mw @ me.vertices[v.index].co; n += 1
        ev.to_mesh_clear()
    return acc / n if n else None

def place_hand(key, rig, pose, side='Right', tw=None, M=None):
    """a thing HELD in the raised fist, placed in the pose it is shown in (`pose` = bn_pose.apply_pose's matrices) — REAL SIZE"""
    tw = tw or {}; sc = tw.get('s', 1.0); d = Vector(tw.get('d', (0, 0, 0)))
    full = lambda n: next(b.name for b in rig.data.bones if b.name.endswith(':' + side + n))
    Mh = rig.matrix_world @ pose[full('Hand')]; Mf = rig.matrix_world @ pose[full('ForeArm')]
    wrist = Mh.translation; elbow = Mf.translation
    Mk = rig.matrix_world @ pose[full('HandMiddle1')]
    fist = (wrist + Mk.translation) / 2 + (Mk.translation - wrist) * 0.35          # the middle of the closed hand
    sx = -1 if side == 'Right' else 1
    bone = 'Hand'
    # (… of the hand's own SKIN, where the joints run off it by more than 2.5 cm across the picture)
    gp = grip(rig, side)
    if gp is not None and math.hypot(gp.x - fist.x, gp.z - fist.z) > 0.025:
        print('[grip] %s hand: the joints say (%.3f, %.3f), the skin (%.3f, %.3f)' % (side, fist.x, fist.z, gp.x, gp.z), flush=True)
        fist = Vector((gp.x, min(fist.y, gp.y), gp.z))
    if key == 'glow':
        o = build_glow(0.21 * sc, 0.0125 * sc); o.location = fist + Vector((0, -0.012, 0.0)) + d; o.rotation_euler = (math.radians(-6), math.radians(sx * -6), 0)
    elif key == 'ticket':
        # hand-sized (15 × 6.5 cm), held up in the fingers
        o = build_ticket(0.15 * sc, 0.065 * sc); o.rotation_euler = (math.radians(-6), math.radians(sx * -62), 0)
        # (the review's round 5, Victoria: "her hand is IN FRONT of the ticket and covers the middle of its face, and the orange
        #  ticket sits right on her orange hair" — a fit may lift it in the fingers (`up`), bring it out from the head (`out`) and
        #  towards us (`fwd`): the card's face whole, a fingertip on its corner, the dark street behind it)
        o.location = fist + Vector((sx * (0.012 + tw.get('out', 0)), -0.030 - tw.get('fwd', 0), 0.045 + tw.get('up', 0))) + d
    elif key == 'phone':
        # hand-sized (the model is a real phone: 8.4 × 15 cm), held at the chest, its lit screen to us — beside the face, never on it
        o = load_glb('phone'); s = 1.0 * sc; o.scale = (s, s, s)
        o.location = fist + Vector((sx * 0.004, -0.034, 0.050 * s)) + d; o.rotation_euler = (math.radians(-6), 0, math.radians(sx * 5))
        bm = bmesh.new(); w, h = 0.068, 0.128
        def quad(x0, x1, z0, z1, y, mi):
            f = bm.faces.new([bm.verts.new((x0, y, z0)), bm.verts.new((x1, y, z0)), bm.verts.new((x1, y, z1)), bm.verts.new((x0, y, z1))]); f.material_index = mi
        quad(-w / 2, w / 2, -h / 2, h / 2, -0.0095, 0)
        quad(-w * 0.36, w * 0.36, h * 0.12, h * 0.36, -0.0100, 1); quad(-w * 0.36, w * 0.10, -h * 0.10, h * 0.02, -0.0100, 2); quad(-w * 0.36, w * 0.30, -h * 0.32, -h * 0.20, -0.0100, 2)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        scr = obj_from_bm('P-screen', bm, [mat('screen', (0.05, 0.45, 1.0), 0.3, 0.0, (0.05, 0.45, 1.0), 2.2), mat('screen-a', (1.0, 0.05, 0.5), 0.3, 0.0, (1.0, 0.05, 0.5), 2.6), mat('screen-b', (1, 1, 1), 0.3, 0.0, (1, 1, 1), 2.8)], smooth=False)
        scr.parent = o; bpy.context.view_layer.update()
    elif key == 'umbrella':
        # OPEN, OVER THE HEAD — the whole umbrella reads: the canopy's rim just over the head, its middle over the guest, the handle
        # in the fist. Its size is the doorway's (0.80 m shows at the rope: a canopy 0.72 m across) and the sign's (its top, as the
        # camera sees it, under 1.97 m at the rope plane). Only the SHAFT is shortened to this body — never the canopy squashed.
        import bn_scene as S
        o = load_glb('umbrella'); me = o.data
        rad = lambda v: math.hypot(v.co.x, v.co.y)
        rim = max(me.vertices, key=rad); rim_z = rim.co.z; rim_r = rad(rim); tip_z = max(v.co.z for v in me.vertices)
        s = min(0.76, (0.385 - 0.03) / rim_r) * sc
        head_top = M['top'] + min(max(0.0, M.get('hair_top', M['top']) - M['top']), 0.10 * M['hs']) if M else fist.z + 0.35
        # (a guest whose own raised hand is outside the doorway — Phil — is stood a step back by the lab: the umbrella keeps its size)
        limit = (C.Z1 - 1.965) * C.PX_M; wide = max(0.395, (abs(fist.x) + 0.07) * 1.2) * C.PX_M
        zr = min(head_top + 0.035, 1.95 - (tip_z - rim_z) * s)
        cx = -sx * min(0.03, abs(fist.x) * 0.15)
        for _ in range(8):
            Pr = Vector((cx, (M['ear_y'] if M else fist.y + 0.1) - 0.02, zr))
            dirv = Pr - fist; D = dirv.length; dirv.normalize()
            f = max(0.25, min(1.0, D / ((rim_z - 0.06) * s)))             # the shaft, shortened to reach from the fist to the rim
            me2 = o.data
            if not hasattr(place_hand, '_umb'): place_hand._umb = {}
            base = place_hand._umb.setdefault(o.name, [v.co.copy() for v in me2.vertices])
            for v, c0 in zip(me2.vertices, base):
                v.co = c0.copy()
                if c0.z < rim_z - 0.004 and math.hypot(c0.x, c0.y) < rim_r * 0.5: v.co.z = rim_z - (rim_z - c0.z) * f
            me2.update()
            o.scale = (s, s, s); o.rotation_euler = Vector((0, 0, 1)).rotation_difference(dirv).to_euler()
            bpy.context.view_layer.update()
            grip_z = rim_z - (rim_z - 0.06) * f
            o.location = fist - (o.matrix_world.to_3x3() @ Vector((0, 0, grip_z))) + d
            bpy.context.view_layer.update()
            pr = [S.project(o.matrix_world @ v.co) for v in o.data.vertices[:]]
            top = min(q[1] for q in pr); far = max(abs(q[0] - S.GROUND[0]) for q in pr)
            if top >= limit and far <= wide: break
            if top < limit: zr -= (limit - top) / C.PX_M + 0.004
            if far > wide: s *= max(0.90, wide / far * 0.99)
        tint(o, (1.0, 0.75, 0.0))
    elif key == 'balloon':
        # a real balloon (28 cm) on a short string from the fist: beside the head, under the sign
        o = load_glb('balloon'); bm = bmesh.new(); bm.from_mesh(o.data)
        lo_c, hi_c, drop = 0.06, 0.46, 0.40
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if lo_c < v.co.z < hi_c], context='VERTS')
        for v in bm.verts:
            if v.co.z >= hi_c: v.co.z -= drop
        bm.to_mesh(o.data); bm.free(); o.data.update()
        s = 0.90 * sc; o.scale = (s, s, s)
        lean = tw.get('lean', 12 if abs(fist.x) < 0.20 else -8 if abs(fist.x) > 0.25 else 0)      # (leaning OUT, clear of the face — unless the fist is already out by the doorway's jamb)
        o.rotation_euler = (0, math.radians(sx * lean), 0); o.location = fist + Vector((0, 0, -0.02)) + d
    elif key == 'skateboard':
        # a real board (80 cm), carried upright beside the body, its wheels to us — HELD BY ITS EDGE (THE PACKAGE, PART 1 — the owner:
        # "the hand goes through the skateboard — it doesn't show it at all": B2a-FIX 1 stood the deck's MIDDLE behind the raised fist,
        # so the fist showed in the middle of the deck like a hand pushed through it). The board stands a hand OUT from there: its
        # inner long edge runs through the fist — the fingers lie over the edge, the rest of the hand and the whole wrist are clear of
        # the deck: a hand ON the board, the board whole.
        o = load_glb('skateboard'); s = 1.0 * sc; o.scale = (s, s, s)
        o.rotation_euler = (math.radians(tw.get('flip', 0)), math.radians(sx * 5), math.radians(tw.get('turn', 0)))
        o.location = Vector((0, 0, 0)); bpy.context.view_layer.update()
        xs = [(o.matrix_world @ v.co).x for v in o.data.vertices]; half = (max(xs) - min(xs)) / 2; off = (max(xs) + min(xs)) / 2
        # (its tail never under 0.84 m: the rope hangs under that — a board half behind the rope is half a rule prop)
        # … and beside the face, never on it: its inner edge a finger clear of the cheek
        # (the hand = its own SKIN's middle: the joints run up to 2.5 cm off it without the grip() swap above — on a small fist that is
        #  the whole difference between fingers over the edge and a fist beside it: the review's round 1, Victoria + Ellie)
        hx = abs(gp.x) if gp is not None else abs(fist.x)
        inner = max(hx - tw.get('grip', 0.012), (M['ear_x'] if M else 0.1) + 0.02)
        by = fist.y + 0.012 - tw.get('fore', 0)
        if tw.get('cheek') and M:
            # (an OPEN hand that droops — Rain's: her fingers do not follow their bones. A finger clear of the EAR her fingertips only
            #  touched the edge (the review's round 2: "propped next to her, not held"); behind her shoulder line her whole arm lay
            #  over the deck (round 4: "parked behind her arm"). The board stands IN FRONT of her arm, its edge 5 cm inside her hand:
            #  her fingers + half her palm lie over the deck's edge, her arm goes behind the board — a hand that holds. Its edge then
            #  runs a finger clear of her CHEEK (the face's own width), over the rim of her ear: beside the face, never on it.)
            inner = max(hx - tw.get('grip', 0.012), M['face_w'] / 2 + tw.get('cheek', 0.025))
        o.location = Vector((sx * (inner + half) - off, by, fist.z + max(-0.10 * s, 0.84 + 0.40 * s - fist.z))) + d
        print('[board] half %.3f · the fist at x %.3f (its skin %.3f) · its inner edge at %.3f (the ear %.3f · the cheek %.3f)' % (half, abs(fist.x), hx, inner, M['ear_x'] if M else -1, M['face_w'] / 2 if M else -1), flush=True)
    elif key == 'boombox':
        # a compact boombox (40 × 29 cm), carried BY ITS HANDLE in the raised hand: it hangs in front of the chest, against the body
        o = load_glb('boombox'); s = 0.72 * sc; o.scale = (s, s, s)
        # (… and never under 0.84 m: the rope hangs under that)
        o.location = fist + Vector((-sx * 0.07, -0.01, max(-0.403 * s * 0.93, 0.84 - fist.z))) + d; o.rotation_euler = (0, 0, math.radians(sx * 6))
        if M and fist.z + 0.03 > M['chin_z'] - 0.02:
            # (a guest whose raised hand is up BESIDE THE FACE — Victoria, Ellie, Jay: hanging from that hand the box would hang over
            #  the face. They carry it ON THE SHOULDER, against the head, the hand on it)
            o.rotation_euler = (0, 0, math.radians(sx * 4))
            o.location = Vector((sx * (M['ear_x'] + 0.275 * s + 0.012), M['ear_y'] - 0.03, max(M['RightArm'][2] + 0.015, fist.z - 0.403 * s * 0.55))) + d
    else: raise KeyError(key)
    bpy.context.view_layer.update()
    return o, bone

def place_parrot(rig, pose, M, tw=None):
    tw = tw or {}; sc = tw.get('s', 1.0); d = Vector(tw.get('d', (0, 0, 0)))
    o = load_glb('parrot'); s = 0.85 * sc; o.scale = (s, s, s)
    arm = rig.matrix_world @ pose[next(b.name for b in rig.data.bones if b.name.endswith(':RightArm'))].translation
    sho = rig.matrix_world @ pose[next(b.name for b in rig.data.bones if b.name.endswith(':RightShoulder'))].translation
    p = sho.lerp(arm, 0.6)
    p.x = min(p.x, -(M['face_w'] / 2 + 0.028))      # (beside the face, never on it: its middle clear of the cheek — THE AUTOMATIC CHECK holds its share of the face)
    dg = bpy.context.evaluated_depsgraph_get()
    # (the shoulder's TOP under that spot: the skeleton's joint line can run behind the limb's middle — Rain's does — so the spot is
    #  tried a little further forward too; the highest skin wins)
    best = None
    for dy in (0.0, -0.025, -0.05, -0.075):
        hit, loc, *_ = bpy.context.scene.ray_cast(dg, Vector((p.x, p.y + dy, p.z + 0.5)), Vector((0, 0, -1)))
        if hit and (best is None or loc.z > best.z): best = loc.copy()
    if best is None or best.z < p.z - 0.07: raise NoFit('no shoulder beside the face to sit on (the nearest thing under that spot is %.0f cm below the shoulder)' % ((p.z - (best.z if best else 0)) * 100))
    o.location = Vector((p.x, best.y, min(best.z, p.z + 0.09) - 0.008)) + d      # (on the shoulder — never up on big hair)
    bpy.context.view_layer.update()
    # ITS FEET STAND ON THE SHOULDER (the review's rounds 5 + 6 — Rain, Rex: "the outer foot stands on air"). The model is a figurine on
    # flat ground: its toes are splayed 18 x 20 cm, and no shoulder is a flat 18 cm. So (1) the feet GRIP: the lowest slice is drawn
    # in under the body to 6 cm, the legs following; (2) the skin is read under the feet — from under the chin's line where the head
    # is in the way of a ray from above (Rain's hair: 34 cm over the joint; the 9 cm cap above was a guess) — and each foot is set
    # down ON it, the legs taking up the difference as a real bird's do (the body stays upright); (3) where the shoulder falls away
    # more than a leg can reach, it does not fit.
    def skin(x, z_from):
        t = None
        for dy in (0.0, -0.025, -0.05, -0.075):
            hit, loc, *_ = bpy.context.scene.ray_cast(dg, Vector((x, p.y + dy, z_from)), Vector((0, 0, -1)))
            if hit and (t is None or loc.z > t): t = loc.z
        return t
    o.hide_viewport = True; o.hide_render = True; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    z_from = p.z + 0.5 if best.z <= p.z + 0.09 else M['chin_z'] - 0.005
    HALF = 0.03; xs = [p.x + HALF * k / 3 for k in range(-3, 4)]; prof = [skin(x, z_from) for x in xs]
    o.hide_viewport = False; o.hide_render = False; bpy.context.view_layer.update()
    if any(t is None for t in prof): raise NoFit('no shoulder under the bird\'s feet (it would stand on air beside the neck)')
    for k in range(4, 7): prof[k] = min(prof[k], prof[k - 1] + 0.012)      # (inward, a jump is the neck / the hair that hangs on it — Rex's: not a place to stand)
    zc = prof[3]
    print('[parrot] the skin under its feet, cm over the joint, outer to inner: ' + ' '.join('%.1f' % ((t - p.z) * 100) for t in prof), flush=True)
    if max(abs(t - zc) for t in prof) > 0.055: raise NoFit('the shoulder falls %.0f cm under the bird\'s feet: further than its legs reach' % (max(abs(t - zc) for t in prof) * 100))
    me = o.data; zt = max(v.co.z for v in me.vertices); zb = min(v.co.z for v in me.vertices); hgt = zt - zb
    low = [v for v in me.vertices if v.co.z < zb + 0.06 * hgt]
    fx0 = min(v.co.x for v in low); fx1 = max(v.co.x for v in low); fy0 = min(v.co.y for v in low); fy1 = max(v.co.y for v in low)
    mx = (fx0 + fx1) / 2; my = (fy0 + fy1) / 2; q = min(1.0, 2 * HALF / s / max(fx1 - fx0, fy1 - fy0))
    def at(xw):                                           # the skin's height at a world x, between the samples
        u = (xw - xs[0]) / (xs[-1] - xs[0]) * (len(xs) - 1); u = max(0.0, min(len(xs) - 1 - 1e-6, u)); k = int(u)
        return prof[k] + (prof[k + 1] - prof[k]) * (u - k)
    for v in me.vertices:
        h = (v.co.z - zb) / hgt
        w = 1.0 if h < 0.06 else max(0.0, 1 - (h - 0.06) / 0.16)      # the feet whole, the legs fading out by the belly (22 % up)
        if w <= 0: continue
        v.co.x = mx + (v.co.x - mx) * (1 - (1 - q) * w); v.co.y = my + (v.co.y - my) * (1 - (1 - q) * w)
        v.co.z += (at(p.x + (v.co.x - mx) * s) - zc) / s * w
    me.update()
    o.location = Vector((p.x - mx * s, best.y - my * s, zc - 0.004 - zb * s)) + d
    bpy.context.view_layer.update()
    return o

HEAD_PROPS = ['cap', 'cowboy', 'headphones', 'sunglasses']
HEAD_TRAITS = ['mohawk', 'bandana', 'roundglasses', 'moustache']      # (the afro + the big beard were built, reviewed and NOT shipped: tuning.js TRAITS)
NECK_TRAITS = ['scarf', 'bowtie']
WRIST_PROPS = ['red', 'yellow', 'green', 'blue', 'vip']
HAND_PROPS = ['umbrella', 'skateboard', 'balloon', 'boombox', 'glow', 'phone', 'ticket']
LEFT_PROPS = ['glow', 'phone']          # HANDS NIGHT's side things, when the right hand holds a big one
