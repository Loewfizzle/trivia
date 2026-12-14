# THE BOUNCER — B2a THE RENDER RIG: THE PROPS (docs/bouncer.md "THE PROPS"). Every thing the door's rules read, on every body:
#   Grok's models (rounds 3 + 4, CC BY — the credits are on the site's CREDITS): cap · cowboy hat · headphones · the neon shutter
#   shades · umbrella · skateboard · balloon · boombox · phone · parrot · the round glasses;
#   BUILT HERE: the four wristband cuffs (studded · striped · ridged · plain) · the gold VIP band + its star · glow sticks · the
#   ticket · the troublemaker's traits (mohawk · afro · pigtails · moustache · face paint · scarf · bow tie · gold chain).
# A prop is placed in WORLD space on a guest standing in the pose it is SHOWN in (their own measures: bn_fit), then hung on a bone.
# THE RULE PROPS READ FIRST: a little bigger than life; the thin bright edge is added by the pack.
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

def front_of(x, z, y0=-1.0):
    """the first body surface met coming from in front (−Y) at (x, z) → its y (None: nothing there)"""
    dg = bpy.context.evaluated_depsgraph_get()
    hit, loc, _n, _i, ob, _m = bpy.context.scene.ray_cast(dg, Vector((x, y0, z)), Vector((0, 1, 0)))
    return loc.y if hit else None

# ---- the built things --------------------------------------------------------------------------------------------------------------------
def ring(bm, r, w, seg=48, teeth=0, tooth=0.0):
    """a band round the X axis: radius r, width w (a toothed edge: `teeth` points of `tooth` on both rims)"""
    vs = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        e = tooth if teeth and (i * teeth * 2 // seg) % 2 == 0 else 0.0
        for sx, rr, ww in ((-1, r * 1.0, w / 2 + e), (-1, r + 0.012, w / 2 + e), (1, r + 0.012, w / 2 + e), (1, r * 1.0, w / 2 + e)):
            vs.append(bm.verts.new((sx * ww, rr * math.cos(a), rr * math.sin(a))))
    for i in range(seg):
        a = i * 4; b = ((i + 1) % seg) * 4
        for k in range(4):
            bm.faces.new((vs[a + k], vs[a + (k + 1) % 4], vs[b + (k + 1) % 4], vs[b + k]))

CUFFS = {
    'green':  ((0.0, 0.62, 0.10), 'studded'),
    'pink':   ((1.0, 0.02, 0.40), 'striped'),
    'blue':   ((0.01, 0.12, 1.0), 'ridged'),
    'orange': ((1.0, 0.22, 0.0), 'plain'),
    'vip':    ((1.0, 0.55, 0.02), 'vip'),
}
def build_cuff(kind, r, w=0.10):
    col, shape = CUFFS[kind]
    base = mat('cuff-' + kind, col, 0.4, 0.0 if shape != 'vip' else 1.0, col, 0.12 if shape != 'vip' else 0.25)
    white = mat('cuff-white', (0.9, 0.9, 0.95), 0.3, 0.5, (1, 1, 1), 0.15)
    dark = mat('cuff-dark', (0.05, 0.01, 0.06), 0.5)
    bm = bmesh.new()
    ring(bm, r, w, 48, 8 if shape == 'ridged' else 0, 0.022)
    o = obj_from_bm('P-cuff-' + kind, bm, [base, white, dark], smooth=False)
    parts = [o]
    for x in (-w / 2 - 0.006, w / 2 + 0.006):     # a dark rim on both edges: a pink or an orange band on bare skin had no outline
        bm = bmesh.new(); ring(bm, r + 0.003, 0.012, 48)
        parts.append(obj_from_bm('rim', bm, [dark], smooth=False)); parts[-1].location.x = x
    if shape == 'studded':      # a ring of big round studs
        for i in range(8):
            a = 2 * math.pi * i / 8
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.019, segments=16, ring_count=8, location=(0, (r + 0.014) * math.cos(a), (r + 0.014) * math.sin(a)))
            s = bpy.context.active_object; s.data.materials.append(white); parts.append(s)
    if shape == 'striped':      # three dark bands round it
        for x in (-0.026, 0.0, 0.026):
            bm = bmesh.new(); ring(bm, r + 0.002, 0.013, 48)
            parts.append(obj_from_bm('stripe', bm, [dark], smooth=False))
            parts[-1].location.x = x; parts[-1].scale = (1, 1.012, 1.012)
    return join('P-cuff-' + kind, parts)

def build_star(radius=0.075, depth=0.014):
    bm = bmesh.new(); pts = []
    for k in range(10):
        a = math.pi / 2 + k * math.pi / 5; q = radius * (0.44 if k & 1 else 1.0)
        pts.append(bm.verts.new((q * math.cos(a), 0, q * math.sin(a))))
    f = bm.faces.new(pts)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, -depth, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm('P-star', bm, [mat('vip-star', (1.0, 0.50, 0.0), 0.35, 0.5, (1.0, 0.45, 0.0), 0.25)], smooth=False)

def build_glow():
    parts = []
    for ang, col, nm in ((-17, (0.15, 1.0, 0.0), 'g'), (0, (1.0, 0.02, 0.5), 'p'), (17, (0.0, 0.6, 1.0), 'c')):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.019, depth=0.36, vertices=16, location=(0, 0, 0.13))
        s = bpy.context.active_object; s.data.materials.append(mat('glow-' + nm, col, 0.3, 0.0, col, 0.9))
        # fanned out from the fist (pivot = the origin)
        bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
        s.rotation_euler = (0, math.radians(ang), 0)
        parts.append(s)
    o = join('P-glow', parts)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def build_ticket(w=0.20, h=0.095):
    bm = bmesh.new()
    def quad(x0, x1, z0, z1, y, mi):
        f = bm.faces.new([bm.verts.new((x0, y, z0)), bm.verts.new((x1, y, z0)), bm.verts.new((x1, y, z1)), bm.verts.new((x0, y, z1))]); f.material_index = mi
    quad(-w / 2, w / 2, 0, h, 0, 0)                                  # the card
    quad(-w / 2, w / 2, 0, h, 0.002, 0)
    quad(w * 0.22, w * 0.25, 0, h, -0.001, 1)                        # the stub's tear line
    quad(-w * 0.40, w * 0.10, h * 0.58, h * 0.80, -0.001, 1)         # two bars of "print"
    quad(-w * 0.40, -w * 0.02, h * 0.22, h * 0.42, -0.001, 1)
    quad(w * 0.30, w * 0.44, h * 0.25, h * 0.75, -0.001, 2)          # the stub's block
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm('P-ticket', bm, [mat('ticket', (1.0, 0.55, 0.0), 0.6, 0.0, (1.0, 0.5, 0.0), 0.12), mat('ticket-red', (0.45, 0.0, 0.02), 0.6), mat('ticket-gold', (0.45, 0.0, 0.02), 0.6)], smooth=False)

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

# ---- placing every prop on a guest (M = bn_fit.measures at REST; `fist` = where the raised fist is in the shown pose) ------------------------
def place_head(key, M, tw=None):
    """the four head props + the head traits, at REST (the head's own space is what they hang in)"""
    tw = tw or {}
    sc = tw.get('s', 1.0); dx, dy, dz = tw.get('d', (0, 0, 0)); tilt = tw.get('tilt', 0)
    cy = (M['front_y'] + M['back_y']) / 2; skull_d = M['back_y'] - M['front_y']; hw = max(M['brow_w'], 0.12)
    if key == 'cap':
        o = load_glb('cap'); s = max(0.95, 1.22 * max(hw / 0.185, skull_d / 0.21)) * sc
        o.scale = (s, s, s); o.location = (dx, cy - 0.035 * s + dy, max(M['top'], M.get('hair_top', 0) - 0.02) - 0.139 * s * 0.80 + dz)
        tint(o, (1.0, 0.10, 0.08))
    elif key == 'cowboy':
        o = load_glb('cowboy'); s = max(0.74, 1.18 * max(hw / 0.19, skull_d / 0.22)) * sc
        o.scale = (s, s, s); o.location = (dx, cy + dy, max(M['top'], M.get('hair_top', 0) - 0.02) - 0.163 * s * 0.62 + dz)
    elif key == 'headphones':
        o = load_glb('headphones'); s = 1.12 * max(M['ear_w'], 0.175) / 0.165 * sc
        lo, hi = bounds(o)
        o.scale = (s, s * 1.15, s); o.location = (dx, cy + dy, M['eye_z'] + 0.025 - 0.085 * s + dz)
        # (the band must clear the top of the head: the model is stretched up to it)
        need = (max(M['top'], M.get('hair_top', 0)) + 0.012 - o.location.z) / (0.218 * s)
        if need > 1: o.scale.z = s * need
        tint(o, (0.0, 0.75, 1.0)); emissive(o, lambda m: True, (0.0, 0.6, 1.0), 0.25)      # (cyan: the sign's own colour — red cups were lost in ginger hair)
    elif key == 'roundglasses':
        wh = mat('specs', (0.95, 0.95, 0.9), 0.3, 0.3, (1.0, 0.95, 0.8), 0.25)
        r = max(0.038, M['eye_w'] * 0.33) * sc; gap = max(r + 0.006, M['eye_w'] * 0.27)
        y = M['eye_y'] - 0.012; parts = []
        for sx in (-1, 1): parts.append(torus('rim', r, 0.011 * sc, (M['eye_x'] + sx * gap, y, M['eye_z']), (math.radians(90), 0, 0), wh))
        bpy.ops.mesh.primitive_cylinder_add(radius=0.006 * sc, depth=max(0.01, 2 * (gap - r)), vertices=12, location=(M['eye_x'], y, M['eye_z'] + 0.006), rotation=(0, math.radians(90), 0))
        b = bpy.context.active_object; b.data.materials.append(wh); parts.append(b)
        for sx in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(radius=0.005 * sc, depth=0.09, vertices=10, location=(M['eye_x'] + sx * (gap + r), y + 0.045, M['eye_z'] + 0.004), rotation=(math.radians(90), 0, 0))
            t = bpy.context.active_object; t.data.materials.append(wh); parts.append(t)
        o = join('P-roundglasses', parts); o.location += Vector((dx, dy, dz))
    elif key == 'sunglasses':
        # the NEON SHUTTER SHADES: Grok's model is thin neon slats — on a phone they vanish. An OPAQUE black visor is laid right behind
        # the slats, the whole thing stands 3.5 cm off the eyes (the brow + the nose never cut it) and is no wider than the face.
        o = load_glb(key); lo, hi = bounds(o); w = hi.x - lo.x
        s = min(max(0.16, M['eye_w'] * 1.75 + 0.03), max(0.16, M['ear_w'] * 0.98)) / w * sc
        o.scale = (s, s * 0.45, s * 1.45); bpy.context.view_layer.update(); lo, hi = bounds(o)
        o.location = (M['eye_x'] - (lo.x + hi.x) / 2 + dx, min(M['eye_y'], M['nose_y'] + 0.02) - 0.035 - lo.y + dy, M['eye_z'] - (lo.z + hi.z) / 2 + dz)
        bpy.context.view_layer.update(); lo, hi = bounds(o)
        tint(o, (1.0, 0.0, 0.5)); emissive(o, lambda m: 'Neon' in m.name, (1.0, 0.0, 0.5), 2.5)
        bpy.ops.mesh.primitive_cube_add(size=1, location=((lo.x + hi.x) / 2, lo.y + 0.007, (lo.z + hi.z) / 2))
        v = bpy.context.active_object; v.scale = ((hi.x - lo.x) * 0.99, 0.006, (hi.z - lo.z) * 0.96); v.data.materials.append(mat('visor', (0.004, 0.0, 0.008), 0.3))
        bpy.context.view_layer.update()
        o = join('P-sunglasses', [o, v])
    elif key == 'mohawk':
        # (a real mohawk is a thin blade from the front: THIS one is a fan of tall spikes across the head — it reads from the door)
        pink = mat('mohawk', (1.0, 0.0, 0.32), 0.55)
        base = max(M['top'], M.get('hair_top', 0) - 0.03) - 0.03; parts = []
        for a in (-52, -26, 0, 26, 52):
            h = (0.21 - 0.0012 * abs(a)) * sc; ra = math.radians(a)
            parts.append(cone('spike', 0.036 * sc, h, (math.sin(ra) * (h / 2 + 0.01), cy, base + math.cos(ra) * (h / 2 + 0.01)), (0, ra, 0), pink))
        o = join('P-mohawk', parts); o.location += Vector((dx, dy, dz))
    elif key == 'afro':
        R = max(0.185, M['ear_w'] * 0.80) * sc; cz = M['top'] - 0.01; h = cz - M['eye_z']
        ext = math.sqrt(max(1e-4, R * R - h * h))
        o = sphere('P-afro', R, (dx, M['front_y'] + ext + 0.045 + dy, cz + 0.03 + dz), mat('afro', (0.05, 0.022, 0.012), 0.95), (1.08, 1.0, 0.95), 48)
        d = o.modifiers.new('fuzz', 'DISPLACE'); t = bpy.data.textures.new('fuzz', 'CLOUDS'); t.noise_scale = 0.03; d.texture = t; d.strength = 0.035
        o.modifiers.new('sub', 'SUBSURF').levels = 1
    elif key == 'pigtails':
        # two bunches with hanging tails, electric blue (pale yellow balls read as ears — the fresh-eyes review)
        blu = mat('pigtail', (0.0, 0.20, 1.0), 0.5, 0.0, (0.0, 0.2, 1.0), 0.15); pk = mat('pigtail-band', (1.0, 0.03, 0.45), 0.4, 0.0, (1.0, 0.03, 0.45), 0.3)
        parts = []
        for sx in (-1, 1):
            x = sx * (M['ear_w'] / 2 + 0.07 * sc)
            parts.append(sphere('pt', 0.062 * sc, (x, cy + 0.01, M['eye_z'] + 0.05), blu, (1, 1, 1.1)))
            parts.append(cone('pt-tail', 0.058 * sc, 0.26 * sc, (x + sx * 0.02, cy + 0.01, M['eye_z'] - 0.07), (math.radians(180), math.radians(sx * -8), 0), blu))
            parts.append(torus('ptb', 0.036 * sc, 0.014 * sc, (sx * (M['ear_w'] / 2 + 0.012), cy + 0.01, M['eye_z'] + 0.05), (0, math.radians(90), 0), pk))
        o = join('P-pigtails', parts); o.location += Vector((dx, dy, dz))
    elif key == 'moustache':
        blk = mat('moustache', (0.02, 0.012, 0.01), 0.55)
        z = M['nose_z'] - 0.030 + dz; parts = []
        for sx in (-1, 1):
            y = front_of(sx * 0.02, z) or M['front_y']
            parts.append(sphere('mo', 0.03 * sc, (sx * 0.036 * sc + dx, y - 0.012 + dy, z), blk, (1.75, 0.55, 0.62), 24))
            parts[-1].rotation_euler = (0, math.radians(sx * 16), math.radians(sx * -12))
            parts.append(cone('mo-tip', 0.016 * sc, 0.05 * sc, (sx * 0.092 * sc + dx, y + 0.002 + dy, z + 0.014), (0, math.radians(sx * 62), 0), blk))
        o = join('P-moustache', parts)
    elif key == 'facepaint':
        # a bold stripe of paint across the nose + both cheeks, pressed onto the face
        cy_ = M['eye_z'] - 0.050 + dz; w = min(M['ear_w'] * 0.62, M['eye_w'] * 1.5) * sc; hgt = 0.055 * sc
        bm = bmesh.new(); nx, nz = 28, 4; grid = []
        for iz in range(nz + 1):
            row = []
            for ix in range(nx + 1):
                x = -w / 2 + w * ix / nx; z = cy_ - hgt / 2 + hgt * iz / nz
                y = front_of(x, z)
                row.append(bm.verts.new((x + dx, (y if y is not None else M['front_y']) - 0.004 + dy, z)))
            grid.append(row)
        for iz in range(nz):
            for ix in range(nx): bm.faces.new((grid[iz][ix], grid[iz][ix + 1], grid[iz + 1][ix + 1], grid[iz + 1][ix]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        o = obj_from_bm('P-facepaint', bm, [mat('facepaint', (0.0, 0.22, 1.0), 0.7, 0.0, (0.0, 0.3, 1.0), 0.2)])
    else: raise KeyError(key)
    if tilt: o.rotation_euler.x = math.radians(tilt)
    bpy.context.view_layer.update()
    return o

def place_neck(key, M, tw=None):
    """the neck traits, at REST: hung on the chest (they ride the shoulders, not the chin)"""
    tw = tw or {}; sc = tw.get('s', 1.0); dx, dy, dz = tw.get('d', (0, 0, 0))
    nz = M['Neck'][2]; hz = M['Head'][2]; mid = (nz + hz) / 2
    fy = front_of(0, mid) or M['front_y']; cy = M['Neck'][1]
    rn = max(0.05, (cy - fy)) + 0.012
    if key == 'scarf':
        red = mat('scarf', (0.75, 0.01, 0.02), 0.85); wh = mat('scarf-w', (0.9, 0.9, 0.9), 0.85)
        chest = front_of(0.05, nz - 0.10) or fy
        parts = [torus('sc', min(rn, 0.085) * 0.92 * sc, 0.040 * sc, (0, cy - 0.005, nz + 0.035), (math.radians(10), 0, 0), red, (1.12, 1, 1))]
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.055, chest - 0.03, nz - 0.13)); t = bpy.context.active_object
        t.scale = (0.085 * sc, 0.03, 0.26 * sc); t.rotation_euler = (math.radians(-6), 0, math.radians(4)); t.data.materials.append(red); parts.append(t)
        for k in (0, 1, 2):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(0.055, chest - 0.032, nz - 0.07 - 0.07 * k)); b = bpy.context.active_object
            b.scale = (0.088 * sc, 0.033, 0.022 * sc); b.rotation_euler = (math.radians(-6), 0, math.radians(4)); b.data.materials.append(wh); parts.append(b)
        o = join('P-scarf', parts)
    elif key == 'bowtie':
        yel = mat('bowtie', (1.0, 0.55, 0.0), 0.5); kn = mat('bowtie-k', (0.45, 0.2, 0.0), 0.5)
        z = nz - 0.012; y = (front_of(0, z) or fy) - 0.03
        parts = [cone('bt', 0.075 * sc, 0.125 * sc, (sx * 0.068 * sc, y, z), (0, math.radians(sx * -90), 0), yel) for sx in (-1, 1)]
        for p in parts: p.scale = (1, 0.5, 1)
        parts.append(sphere('btk', 0.028 * sc, (0, y - 0.006, z), kn))
        o = join('P-bowtie', parts)
    elif key == 'chain':
        gold = mat('chain', (1.0, 0.62, 0.05), 0.25, 1.0, (1.0, 0.55, 0.03), 0.3)
        R = 0.082 * sc; z = nz - 0.065; chest = front_of(0, z - R) or fy
        parts = [torus('ch', R, 0.013 * sc, (0, chest - 0.012 + 0.028, z), (math.radians(90 + 20), 0, 0), gold, (1, 1.25, 1))]
        bpy.ops.mesh.primitive_cylinder_add(radius=0.042 * sc, depth=0.012, vertices=28, location=(0, chest - 0.03, z - R * 1.25 - 0.02), rotation=(math.radians(90), 0, 0))
        dsk = bpy.context.active_object; dsk.data.materials.append(gold); parts.append(dsk)
        o = join('P-chain', parts)
    else: raise KeyError(key)
    o.scale *= 1.0; o.location += Vector((dx, dy, dz))
    bpy.context.view_layer.update()
    return o

def arm_radius(rig, at, axis, slab=0.02):
    """how thick the body is round a point of a limb (the furthest skin within `slab` of the cut plane)"""
    at = Vector(at); axis = Vector(axis).normalized(); r = 0.0
    dg = bpy.context.evaluated_depsgraph_get()
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.name.startswith('G-') or o.hide_render: continue
        ev = o.evaluated_get(dg); mw = ev.matrix_world
        me = ev.to_mesh()
        for v in me.vertices:
            p = mw @ v.co - at; t = p.dot(axis)
            if abs(t) > slab: continue
            d = (p - axis * t).length
            if d < 0.09: r = max(r, d)
        ev.to_mesh_clear()
    return r

def place_hand(key, rig, pose, side='Right', tw=None):
    """a thing on the RAISED arm, placed in the pose it is shown in (`pose` = bn_pose.apply_pose's matrices)"""
    tw = tw or {}; sc = tw.get('s', 1.0); d = Vector(tw.get('d', (0, 0, 0)))
    full = lambda n: next(b.name for b in rig.data.bones if b.name.endswith(':' + side + n))
    Mh = rig.matrix_world @ pose[full('Hand')]; Mf = rig.matrix_world @ pose[full('ForeArm')]
    wrist = Mh.translation; elbow = Mf.translation
    fore = (wrist - elbow).normalized()
    Mk = rig.matrix_world @ pose[full('HandMiddle1')]
    fist = (wrist + Mk.translation) / 2 + (Mk.translation - wrist) * 0.35          # the middle of the closed hand
    sx = -1 if side == 'Right' else 1
    g = rig.scale[0]
    if key in CUFFS:
        at = wrist - fore * 0.075 * g
        r = min(0.046 * g, max(0.028, arm_radius(rig, at, fore, 0.012))) * 1.10 + 0.004
        o = build_cuff(key, r, 0.10 * sc)
        o.matrix_world = Matrix.Translation(at) @ Vector((1, 0, 0)).rotation_difference(fore).to_matrix().to_4x4()
        bpy.context.view_layer.update(); bone = 'ForeArm'
        if key == 'vip':        # the big star, on the side of the band that faces us
            st = build_star(0.082 * sc)
            st.location = at + Vector((0, -(r + 0.022), 0))
            bpy.context.view_layer.update()
            o = join('P-cuff-vip', [o, st])
    elif key == 'glow':
        o = build_glow(); o.scale = (sc, sc, sc); o.location = fist + Vector((0, -0.01, 0.0)) + d; o.rotation_euler = (0, math.radians(sx * -9), 0); bone = 'Hand'      # (the fan leans IN: the doorway's jamb is on the other side)
    elif key == 'ticket':
        o = build_ticket(0.20 * sc, 0.10 * sc); o.location = fist + Vector((-sx * 0.045, -0.045, 0.035)) + d; o.rotation_euler = (math.radians(-8), math.radians(sx * 10), 0); bone = 'Hand'
    elif key == 'phone':
        o = load_glb('phone'); s = 1.75 * sc; o.scale = (s, s, s)
        o.location = fist + Vector((-sx * 0.04, -0.045, 0.085 * s)) + d; o.rotation_euler = (math.radians(-6), 0, math.radians(sx * 6)); bone = 'Hand'      # (a little IN: the jamb)
        # its screen, LIT (the model's glass is one black slab): a bright panel laid on the front face
        bm = bmesh.new(); w, h = 0.068, 0.128
        def quad(x0, x1, z0, z1, y, mi):
            f = bm.faces.new([bm.verts.new((x0, y, z0)), bm.verts.new((x1, y, z0)), bm.verts.new((x1, y, z1)), bm.verts.new((x0, y, z1))]); f.material_index = mi
        quad(-w / 2, w / 2, -h / 2, h / 2, -0.0095, 0)
        quad(-w * 0.36, w * 0.36, h * 0.12, h * 0.36, -0.0100, 1); quad(-w * 0.36, w * 0.10, -h * 0.10, h * 0.02, -0.0100, 2); quad(-w * 0.36, w * 0.30, -h * 0.32, -h * 0.20, -0.0100, 2)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        scr = obj_from_bm('P-screen', bm, [mat('screen', (0.05, 0.45, 1.0), 0.3, 0.0, (0.05, 0.45, 1.0), 1.6), mat('screen-a', (1.0, 0.05, 0.5), 0.3, 0.0, (1.0, 0.05, 0.5), 2.0), mat('screen-b', (1, 1, 1), 0.3, 0.0, (1, 1, 1), 2.2)], smooth=False)
        scr.parent = o; bpy.context.view_layer.update()
    elif key == 'umbrella':
        # the handle in the fist, the canopy just over the head, leaning a little back + out. The fist is held TOWARD us, so what it
        # holds is nearer than the rope and the camera makes it taller: the umbrella is cut down (first its shaft, then all of it)
        # until its top, AS THE CAMERA SEES IT, is under the sign (1.97 m at the rope plane).
        import bn_scene as S
        o = load_glb('umbrella'); bone = 'Hand'
        o.rotation_euler = (math.radians(-tw.get('back', 10)), math.radians(sx * tw.get('side', 12)), 0)
        limit = (C.Z1 - 1.97) * C.PX_M
        # (the LONGEST shaft that fits comes first: on a short guest there is room over the head — a short shaft put the canopy's rim
        #  across their eyes)
        for s, zs in ((0.78, 1.0), (0.78, 0.88), (0.78, 0.76), (0.78, 0.66), (0.78, 0.58), (0.72, 0.52), (0.66, 0.46), (0.60, 0.42), (0.55, 0.38), (0.50, 0.34), (0.45, 0.30)):
            o.scale = (s * sc, s * sc, s * sc * zs)
            bpy.context.view_layer.update()
            o.location = fist - (o.matrix_world.to_3x3() @ Vector((0, 0, 0.08))) + d
            bpy.context.view_layer.update()
            top = min(S.project(o.matrix_world @ v.co)[1] for v in o.data.vertices[:])
            if top >= limit: break
        tint(o, (1.0, 0.75, 0.0))
    elif key == 'balloon':
        # (the model's string is 0.6 m: its middle is cut out and the balloon brought down — a full round balloon just over the
        #  head, under the sign)
        o = load_glb('balloon'); bm = bmesh.new(); bm.from_mesh(o.data)
        lo_c, hi_c, drop = 0.06, 0.40, 0.34
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if lo_c < v.co.z < hi_c], context='VERTS')
        for v in bm.verts:
            if v.co.z >= hi_c: v.co.z -= drop
        bm.to_mesh(o.data); bm.free(); o.data.update()
        s = 0.76 * sc; o.scale = (s, s, s)          # (the lab's layout check: at 0.92 Snow's balloon was 2.05 m up — in the sign)
        o.rotation_euler = (0, math.radians(sx * 14), 0); o.location = fist + Vector((0, 0, -0.02)) + d; bone = 'Hand'      # (leaning OUT: never over the face)
    elif key == 'skateboard':
        # held up in front, the deck to us (never out to the side: the screen ends there)
        o = load_glb('skateboard'); s = 0.92 * sc; o.scale = (s, s, s)
        o.rotation_euler = (0, math.radians(sx * 6), 0); o.location = fist + Vector((sx * 0.03, -0.06, -0.27 * s)) + d; bone = 'Hand'      # (its lower third under the fist: lower, a short guest's board was behind the rope)
    elif key == 'boombox':
        # carried by its handle in front of the chest
        o = load_glb('boombox'); s = 0.80 * sc; o.scale = (s, s, s)
        o.location = fist + Vector((-sx * 0.06, -0.07, -0.403 * s * 0.6)) + d; o.rotation_euler = (0, 0, math.radians(sx * 8)); bone = 'Hand'
    else: raise KeyError(key)
    bpy.context.view_layer.update()
    return o, bone

def place_parrot(rig, pose, M, tw=None):
    tw = tw or {}; sc = tw.get('s', 1.0); d = Vector(tw.get('d', (0, 0, 0)))
    o = load_glb('parrot'); s = 1.05 * sc; o.scale = (s, s, s)
    arm = rig.matrix_world @ pose[next(b.name for b in rig.data.bones if b.name.endswith(':RightArm'))].translation
    sho = rig.matrix_world @ pose[next(b.name for b in rig.data.bones if b.name.endswith(':RightShoulder'))].translation
    p = sho.lerp(arm, 0.5)
    dg = bpy.context.evaluated_depsgraph_get()
    hit, loc, *_ = bpy.context.scene.ray_cast(dg, Vector((p.x, p.y, p.z + 0.5)), Vector((0, 0, -1)))
    o.location = Vector((p.x, p.y, min(loc.z if hit else p.z + 0.05, p.z + 0.09) - 0.008)) + d      # (on the shoulder — never up on big hair)
    bpy.context.view_layer.update()
    return o

HEAD_PROPS = ['cap', 'cowboy', 'headphones', 'sunglasses']
HEAD_TRAITS = ['mohawk', 'afro', 'pigtails', 'roundglasses', 'moustache', 'facepaint']
NECK_TRAITS = ['scarf', 'bowtie', 'chain']
HAND_PROPS = ['umbrella', 'skateboard', 'balloon', 'boombox', 'glow', 'phone', 'ticket', 'green', 'pink', 'blue', 'orange', 'vip']
LEFT_PROPS = ['glow', 'phone']          # HANDS NIGHT's side things, when the right hand holds a big one
