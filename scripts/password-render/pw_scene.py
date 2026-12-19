# THE PASSWORD — LOOK PASS 1: THE SCENE (docs/password.md "THE RENDER RIG") — run by BLENDER, headless:
#   blender -b --factory-startup --disable-autoexec --python pw_scene.py -- <job> <stage> <look> <pct> <samples> <out.png> [blend=<file>]
#     job = back  : THE BACKDROP (the scene behind everything, 430 x 960 pt at 3x) of <stage> (front | back) in <look> (night | day)
#           wide  : the same scene through a wider window (a desktop / an iPad), 1.5 px a pt
#           <part>: ONE brass part (pw_common.PARTS) alone, lit by the SAME scene + light, on a transparent film: the scene round it is a
#                   SHADOW CATCHER (its cast shadow is in the picture's alpha) — the page lays the parts out (they never move in the light)
#   ONE RULE: the camera, the geometry and the seed are the same in every job of a stage — ONLY THE LIGHT CHANGES between the looks.
#   SPEAKEASY, NOT MEDIEVAL (the owner): the downloaded plank doors are castle doors (arched, strap hinges) — the front door is BUILT here
#   from the CC0 scans (planks, paint, brick) with riveted steel stiles; the back room's vault door IS the CC BY model (CommonSpence).
import bpy, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pw_common as C
from mathutils import Vector

A = sys.argv[sys.argv.index('--') + 1:]
JOB, STAGE, LOOK, PCT, SPP, OUTFILE = A[0], A[1], A[2], int(A[3]), int(A[4]), A[5]
OPT = dict(a.split('=', 1) for a in A[6:] if '=' in a)
PART = JOB if JOB in C.PARTS else None
assert JOB in ('back', 'wide') or PART, JOB
assert STAGE in C.STAGES and LOOK in C.LOOKS
NIGHT = LOOK == 'night'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; D = bpy.data
def link(o): sc.collection.objects.link(o); return o
random.seed(4)
SCENE_OBJS = []               # the backdrop's own objects (a part render turns them into shadow catchers)

# =============================================================================================== node helpers (BREACH's rig's, in this world's XZ)
def mat(n):
    m = D.materials.new(n); m.use_nodes = True; nt = m.node_tree
    return m, nt, next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
def N(nt, t, **k):
    n = nt.nodes.new(t)
    for a, v in k.items(): setattr(n, a, v)
    return n
def xz(nt, swap=False):
    """the world's X + Z as a flat 2D coordinate (every face we see looks at the camera, -Y): a scan is laid on it"""
    g = N(nt, 'ShaderNodeNewGeometry'); s = N(nt, 'ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'], s.inputs[0])
    c = N(nt, 'ShaderNodeCombineXYZ')
    nt.links.new(s.outputs['Z' if swap else 'X'], c.inputs[0]); nt.links.new(s.outputs['X' if swap else 'Z'], c.inputs[1])
    return c.outputs[0]
def image(path, cs='Non-Color'):
    im = D.images.load(path, check_existing=True); im.colorspace_settings.name = cs; return im
def tex(nt, path, T, cs='Non-Color', off=(0.0, 0.0), swap=False, vec=None, ext='REPEAT'):
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / T, 1 / T, 1); mp.inputs['Location'].default_value = (off[0], off[1], 0)
    t = N(nt, 'ShaderNodeTexImage', extension=ext); t.image = image(path, cs)
    nt.links.new(vec or xz(nt, swap), mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0]); return t.outputs[0]
def noise(nt, s, d=6, sx=(1, 1, 1)):
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = sx
    n = N(nt, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = d
    g = N(nt, 'ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
def ramp(nt, src, a, b, ca=(0, 0, 0, 1), cb=(1, 1, 1, 1)):
    r = N(nt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = a; e[1].position = b; e[0].color = ca; e[1].color = cb
    nt.links.new(src, r.inputs[0]); return r.outputs[0]
def mix(nt, f, a, b, kind='MIX'):
    m = N(nt, 'ShaderNodeMix', data_type='RGBA', blend_type=kind); cs = [i for i in m.inputs if i.type == 'RGBA']
    if isinstance(f, (int, float)): m.inputs[0].default_value = f
    else: nt.links.new(f, m.inputs[0])
    for v, s in ((a, cs[0]), (b, cs[1])):
        if isinstance(v, tuple): s.default_value = v if len(v) == 4 else v + (1,)
        else: nt.links.new(v, s)
    return next(o for o in m.outputs if o.type == 'RGBA')
def M(nt, op, a, b=None, c=None, clamp=False):
    m = N(nt, 'ShaderNodeMath', operation=op); m.use_clamp = clamp
    for i, v in enumerate((a, b, c)):
        if v is None: continue
        if isinstance(v, (int, float)): m.inputs[i].default_value = v
        else: nt.links.new(v, m.inputs[i])
    return m.outputs[0]
def V(nt, op, a, b=None, s=None):
    m = N(nt, 'ShaderNodeVectorMath', operation=op)
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, tuple): m.inputs[i].default_value = v
        else: nt.links.new(v, m.inputs[i])
    if s is not None:
        if isinstance(s, (int, float)): m.inputs['Scale'].default_value = s
        else: nt.links.new(s, m.inputs['Scale'])
    return m.outputs['Value'] if op in ('DOT_PRODUCT', 'DISTANCE', 'LENGTH') else m.outputs[0]
def bw(nt, c): n = N(nt, 'ShaderNodeRGBToBW'); nt.links.new(c, n.inputs[0]); return n.outputs[0]
def bump(nt, h, strength, dist, normal=None, invert=False):
    b = N(nt, 'ShaderNodeBump', invert=invert); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist
    nt.links.new(h, b.inputs['Height'])
    if normal: nt.links.new(normal, b.inputs['Normal'])
    return b.outputs[0]
def setin(b, name, v):
    if isinstance(v, (int, float, tuple)): b.inputs[name].default_value = v if not (isinstance(v, tuple) and len(v) == 3 and b.inputs[name].type == 'RGBA') else v + (1,)
    else: b.id_data.links.new(v, b.inputs[name])

PH = lambda a, k, e='jpg': f'{C.TEX}/{a}/{a}_{k}_2k.{e}'
ACG = lambda a, k: f'{C.TEX}/{a}_2K-JPG/{a}_2K-JPG_{k}.jpg'

# =============================================================================================== the materials
def brass(name, T=1.4, off=(0, 0), age=1.0):
    """AGED BRASS: ambientCG Metal048B's brushing (its roughness + height + its light / dark) on an old-brass colour; patina in patches, dark
       grime packed where two faces meet (AO), the edges rubbed bright (a bevel) — the door's metal, never a flat gold"""
    m, nt, b = mat(name)
    c = bw(nt, tex(nt, ACG('Metal048B', 'Color'), T, 'sRGB', off)); r = tex(nt, ACG('Metal048B', 'Roughness'), T, off=off); d = tex(nt, ACG('Metal048B', 'Displacement'), T, off=off)
    col = V(nt, 'SCALE', (.70, .46, .15), s=M(nt, 'MULTIPLY_ADD', c, .7, .55))
    pat = ramp(nt, noise(nt, 5.5, 8), .50, .72)
    col = mix(nt, M(nt, 'MULTIPLY', pat, .38 * age), col, (.30, .19, .07))                                     # patina: darker, browner patches
    ao = N(nt, 'ShaderNodeAmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .035
    grime = ramp(nt, ao.outputs['AO'], .35, .95, (1, 1, 1, 1), (0, 0, 0, 1))
    col = mix(nt, M(nt, 'MULTIPLY', bw(nt, grime), .85 * age), col, (.045, .03, .012))                           # dirt where two faces meet
    bv = N(nt, 'ShaderNodeBevel', samples=6); bv.inputs[0].default_value = .006
    g = N(nt, 'ShaderNodeNewGeometry'); edge = M(nt, 'SUBTRACT', 1, V(nt, 'DOT_PRODUCT', bv.outputs[0], g.outputs['Normal']))
    wear = ramp(nt, edge, .02, .12)
    col = mix(nt, M(nt, 'MULTIPLY', bw(nt, wear), .75), col, (.86, .64, .30))                                   # the edges rubbed bright
    setin(b, 'Base Color', col); setin(b, 'Metallic', 1.0)
    rough = M(nt, 'MULTIPLY_ADD', r, .42, .17); rough = M(nt, 'ADD', rough, M(nt, 'MULTIPLY', bw(nt, grime), .25))
    rough = M(nt, 'SUBTRACT', rough, M(nt, 'MULTIPLY', bw(nt, wear), .12)); setin(b, 'Roughness', rough)
    setin(b, 'Normal', bump(nt, d, .22, .0025, bv.outputs[0]))
    return m
def bronze_dark(name):
    """the panel's backing: dark oil-rubbed bronze, brushed (the tiles' glass sits on it)"""
    m, nt, b = mat(name)
    r = tex(nt, ACG('Metal048B', 'Roughness'), .9, swap=True); d = tex(nt, ACG('Metal048B', 'Displacement'), .9, swap=True)
    setin(b, 'Base Color', V(nt, 'SCALE', (.06, .045, .03), s=M(nt, 'MULTIPLY_ADD', noise(nt, 4, 6), .6, .7))); setin(b, 'Metallic', 1.0)
    setin(b, 'Roughness', M(nt, 'MULTIPLY_ADD', r, .3, .38)); setin(b, 'Normal', bump(nt, d, .15, .002))
    return m
def iron(name, T=1.1):
    """dark riveted steel (the stiles, the casing, the rivets): nearly black, a little rust in the pores"""
    m, nt, b = mat(name)
    d = tex(nt, ACG('Metal048B', 'Displacement'), T, swap=True); n = noise(nt, 7, 8)
    col = V(nt, 'SCALE', (.04, .038, .036), s=M(nt, 'MULTIPLY_ADD', n, .9, .6))
    rust = ramp(nt, noise(nt, 11, 6), .66, .74)
    col = mix(nt, M(nt, 'MULTIPLY', rust, .7), col, (.11, .045, .018))
    bv = N(nt, 'ShaderNodeBevel', samples=6); bv.inputs[0].default_value = .005
    g = N(nt, 'ShaderNodeNewGeometry'); wear = ramp(nt, M(nt, 'SUBTRACT', 1, V(nt, 'DOT_PRODUCT', bv.outputs[0], g.outputs['Normal'])), .02, .14)
    col = mix(nt, M(nt, 'MULTIPLY', bw(nt, wear), .6), col, (.22, .21, .20))
    setin(b, 'Base Color', col); setin(b, 'Metallic', .85); setin(b, 'Roughness', M(nt, 'MULTIPLY_ADD', n, .25, .38 if NIGHT else .45))
    setin(b, 'Normal', bump(nt, d, .25, .003, bv.outputs[0]))
    return m
def planks_dark(name):
    """NIGHT's door: Poly Haven dark_wooden_planks, stood upright (the planks run up the door), darker + a warm stain"""
    m, nt, b = mat(name); T = 3.4
    c = tex(nt, PH('dark_wooden_planks', 'diff'), T, 'sRGB', swap=True); r = tex(nt, PH('dark_wooden_planks', 'rough'), T, swap=True)
    d = tex(nt, PH('dark_wooden_planks', 'disp'), T, swap=True); ao = tex(nt, PH('dark_wooden_planks', 'ao'), T, swap=True)
    col = mix(nt, .45, c, V(nt, 'MULTIPLY', c, (1.25, .95, .75)))
    col = V(nt, 'MULTIPLY', col, V(nt, 'SCALE', ao, s=.85))
    setin(b, 'Base Color', col); setin(b, 'Roughness', M(nt, 'MULTIPLY_ADD', bw(nt, r), .55, .30)); setin(b, 'Normal', bump(nt, d, .9, .02))
    setin(b, 'Coat Weight', .25); setin(b, 'Coat Roughness', .35)                                                 # an old varnish: the neon slides on it
    return m
def planks_painted(name):
    """DAY's door: Poly Haven distressed_painted_planks — the paint turned to an old TEAL (Grok's day door), the scan's rust + bare wood kept"""
    m, nt, b = mat(name); T = 5.6
    c = tex(nt, PH('distressed_painted_planks', 'diff'), T, 'sRGB'); r = tex(nt, PH('distressed_painted_planks', 'rough'), T)
    d = tex(nt, PH('distressed_painted_planks', 'disp'), T); ao = tex(nt, PH('distressed_painted_planks', 'ao'), T)
    hsv = N(nt, 'ShaderNodeSeparateColor', mode='HSV'); nt.links.new(c, hsv.inputs[0])
    paint = ramp(nt, hsv.outputs[1], .30, .14)                                                                  # low saturation = the grey paint (the rust is saturated)
    teal = V(nt, 'SCALE', (.15, .31, .34), s=M(nt, 'MULTIPLY_ADD', bw(nt, c), 1.7, .06))
    col = mix(nt, bw(nt, paint), c, teal)
    col = V(nt, 'MULTIPLY', col, ao)
    setin(b, 'Base Color', col); setin(b, 'Roughness', M(nt, 'MULTIPLY_ADD', bw(nt, r), .5, .42)); setin(b, 'Normal', bump(nt, d, .8, .015))
    return m
def brick(name):
    """Poly Haven castle_brick_02_red: the alley's wall — WET at night (dark, glossy: the neon runs down it), dry + sunny by day"""
    m, nt, b = mat(name); T = 5.0
    c = tex(nt, PH('castle_brick_02_red', 'diff'), T, 'sRGB'); r = tex(nt, PH('castle_brick_02_red', 'rough'), T)
    d = tex(nt, PH('castle_brick_02_red', 'disp'), T); ao = tex(nt, PH('castle_brick_02_red', 'ao'), T)
    col = V(nt, 'MULTIPLY', c, ao)
    if NIGHT:
        wet = ramp(nt, noise(nt, 1.3, 6, (3, 3, .5)), .35, .6)
        col = V(nt, 'SCALE', col, s=.6); setin(b, 'Roughness', M(nt, 'MULTIPLY', bw(nt, r), M(nt, 'MULTIPLY_ADD', bw(nt, wet), -.5, .7)))
        setin(b, 'Coat Weight', M(nt, 'MULTIPLY', bw(nt, wet), .8)); setin(b, 'Coat Roughness', .08)
    else: setin(b, 'Roughness', M(nt, 'MULTIPLY_ADD', bw(nt, r), .3, .62))
    setin(b, 'Base Color', col); setin(b, 'Normal', bump(nt, d, 1.0, .03))
    return m
def velvet(name):
    """Poly Haven velour_velvet: the back room's deep red walls (a sheen that catches the light at a glance)"""
    m, nt, b = mat(name); T = 1.6
    c = tex(nt, PH('velour_velvet', 'diff'), T, 'sRGB'); d = tex(nt, PH('velour_velvet', 'disp'), T)
    fold = ramp(nt, noise(nt, .9, 3, (5, 1, .25)), .3, .7, (.55, .55, .55, 1), (1, 1, 1, 1))                   # long soft folds (the cloth hangs)
    setin(b, 'Base Color', V(nt, 'MULTIPLY', V(nt, 'SCALE', c, s=.62), fold)); setin(b, 'Roughness', .85)
    setin(b, 'Sheen Weight', 1.0); setin(b, 'Sheen Roughness', .35); setin(b, 'Sheen Tint', (1, .55, .6, 1)); setin(b, 'Normal', bump(nt, d, .5, .01))
    return m
def flat(name, col, rough=.6, metal=0.0):
    m, nt, b = mat(name); setin(b, 'Base Color', col + (1,)); setin(b, 'Roughness', rough); setin(b, 'Metallic', metal); return m
def neon(name, col, e):
    m, nt, b = mat(name); setin(b, 'Base Color', (0, 0, 0, 1)); setin(b, 'Emission Color', col + (1,)); setin(b, 'Emission Strength', e); return m
def engraved_brass(name, mask_path, w, h):
    """the name plate: brass with THE PASSWORD cut into it (pw_maps.py's mask over the plate's own coordinates): the cut filled dark, its edge bumped"""
    m = brass(name, T=.9); nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
    tc = N(nt, 'ShaderNodeTexCoord'); mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / w, 1 / h, 1); mp.inputs['Location'].default_value = (.5, .5, 0)
    nt.links.new(tc.outputs['Object'], mp.inputs[0])
    t = N(nt, 'ShaderNodeTexImage', extension='CLIP', interpolation='Cubic'); t.image = image(mask_path); nt.links.new(mp.outputs[0], t.inputs[0])
    cut = t.outputs[0]
    old_col = b.inputs['Base Color'].links[0].from_socket; old_n = b.inputs['Normal'].links[0].from_socket
    setin(b, 'Base Color', mix(nt, cut, old_col, (.018, .013, .008)))
    setin(b, 'Roughness', M(nt, 'ADD', b.inputs['Roughness'].links[0].from_socket, M(nt, 'MULTIPLY', cut, .35)))
    setin(b, 'Normal', bump(nt, cut, .9, .004, old_n, invert=True))
    return m

# =============================================================================================== geometry helpers
def rrect(w, h, r, seg=6, cx=0.0, cy=0.0):
    """a rounded rectangle (half extents from w, h; corner radius r) as a list of (x, y), counter-clockwise"""
    pts = []
    for qx, qy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        ox, oy = cx + qx * (w / 2 - r), cy + qy * (h / 2 - r)
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg); pts.append((ox + r * math.cos(a), oy + r * math.sin(a)))
    return pts
def shape(name, loops, depth, bevel, matl, x=0.0, y=0.0, z=0.0):
    """a flat 2D shape (loops: the outline + any holes) extruded `depth` toward the camera with rounded edges; standing in XZ at (x, y, z)"""
    cu = D.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = depth / 2; cu.bevel_depth = bevel; cu.bevel_resolution = 3
    for lp in loops:
        sp = cu.splines.new('POLY'); sp.points.add(len(lp) - 1)
        for i, (px, py) in enumerate(lp): sp.points[i].co = (px, py, 0, 1)
        sp.use_cyclic_u = True
    o = link(D.objects.new(name, cu)); o.rotation_euler = (math.radians(90), 0, 0); o.location = (x, y - depth / 2, z)
    o.data.materials.append(matl); return o
def box(name, x0, x1, y0, y1, z0, z1, matl, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object; o.name = name
    o.scale = (x1 - x0, y1 - y0, z1 - z0); o.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel: md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 3
    o.data.materials.append(matl); return o
def dome(x, y, z, r, matl, flat_k=.55):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=24, ring_count=12, location=(x, y, z)); o = bpy.context.active_object
    o.scale = (1, flat_k, 1); bpy.ops.object.shade_smooth(); o.data.materials.append(matl); return o

# =============================================================================================== THE FRONT DOOR
def front():
    m_wood = planks_dark('wood') if NIGHT else planks_painted('paint'); m_iron = iron('iron'); m_brick = brick('brick')
    H = 13.0                                                                               # the door + the wall run past the frame's top + foot
    leaf = box('leaf', -C.DOOR_HW, C.DOOR_HW, C.DOOR_Y, C.DOOR_Y + .25, -H / 2, H / 2, m_wood); SCENE_OBJS.append(leaf)
    # the steel stiles (riveted) up both edges of the leaf + a rail across the top of the screen
    for s in (-1, 1):
        x0, x1 = sorted((s * C.DOOR_HW, s * (C.DOOR_HW - C.STILE_W)))
        st = box('stile', x0, x1, C.DOOR_Y - .035, C.DOOR_Y + .01, -H / 2, H / 2, m_iron, .006); SCENE_OBJS.append(st)
        xc = (x0 + x1) / 2; z = -6.0
        while z < 6.0:
            SCENE_OBJS.append(dome(xc, C.DOOR_Y - .035, z, .03, m_iron)); z += .42
    rail = box('rail', -C.DOOR_HW, C.DOOR_HW, C.DOOR_Y - .03, C.DOOR_Y + .01, 4.38, 4.62, m_iron, .006); SCENE_OBJS.append(rail)
    for k in range(9):
        SCENE_OBJS.append(dome(-C.DOOR_HW + .28 + k * (2 * C.DOOR_HW - .56) / 8, C.DOOR_Y - .03, 4.5, .028, m_iron))
    # the steel casing round the leaf, the wall's reveal, the brick wall
    cw = C.CASE_W
    for s in (-1, 1):
        x0, x1 = sorted((s * C.DOOR_HW, s * (C.DOOR_HW + cw)))
        SCENE_OBJS.append(box('case', x0, x1, -.02, C.DOOR_Y + .3, -H / 2, H / 2, m_iron, .008))
    W = 18.0
    for s in (-1, 1):
        x0, x1 = sorted((s * (C.DOOR_HW + cw), s * W / 2))
        SCENE_OBJS.append(box('wall', x0, x1, 0.0, .6, -H / 2, H / 2, m_brick))
    if NIGHT:
        # THE NEON on the alley's walls: a magenta tube up the left wall (just in a 430 phone's frame), a cyan one on the right
        m_mag = neon('mag', (1.0, .12, .62), 28); m_cy = neon('cyan', (.10, .85, 1.0), 26)
        # (THE REVIEW, Dec 19: the two bare vertical tubes by the door read as glitches at 430 + on a desktop — gone; the neon light stays)
        # the alley's two signs (only the WIDE frame sees them — no words): a pink ARROW pointing at the door, a cyan KEYHOLE (the game's mark)
        def tube_path(pts, r, mm):
            cu = D.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4
            sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
            for i, (px, pz) in enumerate(pts): sp.points[i].co = (px, -.06, pz, 1)
            o = link(D.objects.new('tube', cu)); o.data.materials.append(mm); SCENE_OBJS.append(o)
        tube_path([(-6.6, 2.5), (-4.6, 2.5)], .025, m_mag); tube_path([(-5.1, 2.95), (-4.55, 2.5), (-5.1, 2.05)], .025, m_mag)
        kc = [(5.55 + .34 * math.cos(a * math.pi / 24), 2.2 + .34 * math.sin(a * math.pi / 24)) for a in range(-15, 40)]
        tube_path(kc + [(5.42, 1.15), (5.68, 1.15), kc[0]], .022, m_cy)

# =============================================================================================== THE BACK ROOM
def vault_import():
    before = set(sc.objects)
    bpy.ops.import_scene.gltf(filepath=C.MODELS + '/vault-doors/bank_vault_door.glb')
    o = [x for x in sc.objects if x not in before and x.type == 'MESH'][0]
    bpy.context.view_layer.objects.active = o
    for x in sc.objects: x.select_set(x == o)
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')                               # (the glTF's root empty turns it Y-up: keep the world pose)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for x in [x for x in sc.objects if x not in before and x.type == 'EMPTY']: D.objects.remove(x)
    return o
# the model's own numbers (pw_scene's probe, Dec 19): the round door's middle + its size; its face looks -Y; the wheel sits on it
V_CX, V_CZ, V_DIA, V_FACE_Y = -149.5, 88.0, 144.8, 9.7
WHEEL_BOX = (-172.5, -139.0, 69.0, 102.0)
V_SHIFT = 5.9                                   # (model units) the door moved right so its LOCK (the rod, the bosses, the wheel's axis) is in the middle       # x0, x1, z0, z1 of the wheel's loose parts (its ring, spokes, hub + the plate behind)
def wheel_parts(o):
    """separate the model's loose parts: the wheel's (in WHEEL_BOX, in front of the face) vs the rest"""
    before = set(x for x in sc.objects if x != o)
    bpy.context.view_layer.objects.active = o
    for x in sc.objects: x.select_set(x == o)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
    ws, rest = [], []
    for p in [x for x in sc.objects if x not in before and x.type == 'MESH']:
        bb = [p.matrix_world @ Vector(c) for c in p.bound_box]
        x0, x1 = min(v.x for v in bb), max(v.x for v in bb); z0, z1 = min(v.z for v in bb), max(v.z for v in bb); y1 = max(v.y for v in bb)
        (ws if (x0 >= WHEEL_BOX[0] and x1 <= WHEEL_BOX[1] and z0 >= WHEEL_BOX[2] and z1 <= WHEEL_BOX[3] and y1 < 10.5) else rest).append(p)
    return ws, rest
def place(objs, s, dx, dy, dz):
    for p in objs:
        p.scale = (s, s, s); p.location = (dx, dy, dz)
def back():
    o = vault_import(); ws, rest = wheel_parts(o)
    for p in ws: D.objects.remove(p)                                                       # (the wheel is its own picture — pw part 'wheel')
    s = C.VAULT_D / V_DIA
    # THE WHEEL's PLACE: the lock's TOP bolt block + the rod down from it stand right where the door row's wheel is mounted — taken off the
    # backdrop (the wheel sits on plain steel); the lower block + the two bosses stay (under the panel + the keypad)
    def top_lock(p):
        bb = [p.matrix_world @ Vector(c) for c in p.bound_box]
        x0, x1 = min(v.x for v in bb), max(v.x for v in bb); z0 = min(v.z for v in bb); y0 = min(v.y for v in bb)
        return z0 > 112 and x0 > -190 and x1 < -100 and y0 < 9.0
    for p in [p for p in rest if top_lock(p)]: rest.remove(p); D.objects.remove(p)
    for p in rest:
        p.location = Vector((-V_CX * s + V_SHIFT * s, -V_FACE_Y * s - .02, -V_CZ * s + C.VAULT_Z)); p.scale = (s, s, s); SCENE_OBJS.append(p)
    m_vel = velvet('velvet'); m_wood = planks_dark('trim'); m_iron = iron('ring')
    # the wall: velvet panels in dark wood rails, with a round steel collar the vault door sits in
    W, H = 18.0, 13.0; R = C.VAULT_D / 2 + .22
    wall = shape('wall', [rrect(W, H, .01), [(R * math.cos(a * math.pi / 32), C.VAULT_Z + R * math.sin(a * math.pi / 32)) for a in range(64)]], .05, 0, m_vel, 0, -.05, 0)
    wall.location.z = 0; SCENE_OBJS.append(wall)
    ring = shape('collar', [[((R + .02) * math.cos(a * math.pi / 48), (R + .02) * math.sin(a * math.pi / 48)) for a in range(96)],
                            [((R - .30) * math.cos(a * math.pi / 48), (R - .30) * math.sin(a * math.pi / 48)) for a in range(96)]], .16, .02, m_iron, 0, -.1, C.VAULT_Z)
    SCENE_OBJS.append(ring)
    for k in range(24):
        a = k * math.pi / 12; SCENE_OBJS.append(dome((R - .14) * math.cos(a), -.27, C.VAULT_Z + (R - .14) * math.sin(a), .045, m_iron))
    SCENE_OBJS.append(box('behind', -W / 2, W / 2, .5, .7, -H / 2, H / 2, flat('dark', (.01, .01, .01))))
    for x in (-6.4, 6.4):                                                                  # (the wide frame: dark wood pilasters between the velvet)
        SCENE_OBJS.append(box('pil', x - .35, x + .35, -.2, 0, -H / 2, H / 2, m_wood, .02))

# =============================================================================================== THE LIGHT (one rig a look; the SAME for both stages' parts)
def area(loc, tgt, w, h, e, col, cam=False, shape_='RECTANGLE'):
    l = D.lights.new('a', 'AREA'); l.shape = shape_; l.size = w; l.size_y = h; l.energy = e; l.color = col
    o = link(D.objects.new('a', l)); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = cam; return o
def pt(loc, e, col, r=.3):
    l = D.lights.new('p', 'POINT'); l.energy = e; l.color = col; l.shadow_soft_size = r; o = link(D.objects.new('p', l)); o.location = loc; o.visible_camera = False; return o
EN = float(OPT.get('e', 1.0))
w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
if NIGHT and STAGE == 'back' and not PART:
    # NIGHT in the back room: dark velvet, the neon only at its edges — cyan from the top left, magenta from the top right (Grok's back room)
    area((-4.0, -2.4, 4.6), (-.4, .1, 1.0), .5, 4.5, 420 * EN, (.08, .78, 1.0))
    area((4.0, -2.4, 4.0), (.4, .1, .6), .5, 4.5, 460 * EN, (1.0, .10, .55))
    pt((0, -1.4, -4.6), 160 * EN, (1.0, .45, .2), .6)                                     # (THE REVIEW: the velvet + the vault's rim read at night)
    area((0, -3.0, 6.5), (0, .1, 2.5), 3.0, 1.0, 140 * EN, (1.0, .62, .32))                                       # a low warm glow from the room (the vault's lower bolts catch it)
    area((0, -9, 9), (0, 0, 2), 8, 3, 30 * EN, (.35, .45, .9))
    bg.inputs[0].default_value = (.004, .004, .008, 1); bg.inputs[1].default_value = 1.0
elif NIGHT:
    # NIGHT (the front door + every part): the neon from the left (magenta) + the right (cyan), a bare warm bulb high over the door, a cold sky in the gloss
    area((-4.2, -2.0, 2.4), (0, .1, 1.4), .5, 4.0, 300 * EN, (1.0, .10, .55))
    area((4.2, -2.0, -.6), (0, .1, .2), .5, 4.0, 260 * EN, (.08, .78, 1.0))
    pt((0, -1.6, 6.2), 520 * EN, (1.0, .55, .25), .2)
    area((0, -9, 9), (0, 0, 2), 8, 3, 40 * EN, (.35, .45, .9))                           # the sky: a cold soft light from above (in the brass + the wet brick)
    bg.inputs[0].default_value = (.004, .005, .012, 1); bg.inputs[1].default_value = 1.0
else:
    if STAGE == 'front' or PART:
        # DAY at the front: a warm sun low from the upper left + a blue sky; the stiles + the jamb throw their shadows across the door
        SUNS = []
        for k in range(2):
            l = D.lights.new('sun', 'SUN'); l.energy = 4.2 * EN; l.angle = math.radians(1.2 if k == 0 else 3.5); l.color = (1.0, .86, .66)
            so = link(D.objects.new('sun', l)); so.rotation_euler = (Vector((.55, .75, -.55))).to_track_quat('-Z', 'Y').to_euler(); SUNS.append(so)
        bg.inputs[0].default_value = (.36, .52, .85, 1); bg.inputs[1].default_value = .55
    else:
        # DAY in the back room: warm window light from a high window on the left + a soft warm room light
        area((-4.6, -3.4, 6.4), (.4, .1, .8), 2.6, 3.4, 2600 * EN, (1.0, .86, .64))
        pt((2.5, -3.0, -3.5), 120 * EN, (1.0, .7, .45), 1.2)
        bg.inputs[0].default_value = (.10, .07, .05, 1); bg.inputs[1].default_value = .35

# THE REFLECTION CARDS: a flat brass face mirrors what stands BEHIND the camera — an empty sky made it black (night) or olive (day). A warm card
# there (the bar's glow across the alley by night, the sunlit wall across the street by day), seen ONLY in reflections (never lights a wall)
def card(z0, z1, e, col):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -16, (z0 + z1) / 2)); o = bpy.context.active_object
    o.scale = (24, z1 - z0, 1); o.rotation_euler = (math.radians(-90), 0, 0)
    m, nt, b = mat('card'); setin(b, 'Base Color', (0, 0, 0, 1)); setin(b, 'Emission Color', col + (1,)); setin(b, 'Emission Strength', e); o.data.materials.append(m)
    o.visible_camera = False; o.visible_diffuse = False; o.visible_shadow = False; o.visible_transmission = False; o.visible_volume_scatter = False
if NIGHT: card(3, 14, .55 * EN, (1.0, .66, .36)); card(-14, 3, .10 * EN, (.9, .5, .35))
else: card(3, 14, 1.15 * EN, (1.0, .93, .80)); card(-14, 3, .30 * EN, (.85, .72, .55))

# =============================================================================================== the stage + the part
if STAGE == 'front': front()
else: back()
if not NIGHT and STAGE == 'front' and not PART:
    # THE SUN THROUGH A FIRE ESCAPE (the day's side street): slats high up the left throw long diagonal stripes — on the BRICK only (the door
    # + the brass parts are lit whole: a stripe across the door would have to cross the panel + the keypad, which are pictures of their own)
    bricks = D.collections.new('bricks'); rest = D.collections.new('rest'); gob = D.collections.new('gobo')
    for o in SCENE_OBJS: (bricks if o.name.startswith('wall') else rest).objects.link(o)
    mg = flat('gobo', (.02, .02, .02))
    for k in range(14):
        z = 8.0 - k * 1.15 - (.35 if k % 3 == 1 else 0)
        o = box('slat', -12, 12, -1.6, -1.5, z, z + .14, mg); o.rotation_euler = (0, math.radians(-26), 0); o.visible_camera = False; o.visible_glossy = False
        for cc in o.users_collection: cc.objects.unlink(o)
        gob.objects.link(o); sc.collection.children.link(gob) if gob.name not in sc.collection.children else None
    SUNS[0].light_linking.receiver_collection = rest; SUNS[0].light_linking.blocker_collection = rest
    SUNS[1].light_linking.receiver_collection = bricks; SUNS[1].light_linking.blocker_collection = gob

def part_objs(name):
    """ONE brass part, built at its place on a 390 x 844 phone (pw_common.PART_Z) just in front of the door's face"""
    w, h, sl, mg, stg, _ = C.PARTS[name]; W, Hh = w / C.U, h / C.U; z = C.PART_Z[name]
    face = C.DOOR_Y if STAGE == 'front' else C.DOOR_Y - .04
    out = []
    if name == 'plate':
        m = engraved_brass('plate', C.MAPS + '/plate-text.png', W, Hh)
        o = shape('plate', [rrect(W, Hh, .045)], .045, .008, m, 0, face, z); out.append(o)
        for sx in (-1, 1):
            for sz in (-1, 1): out.append(dome(sx * (W / 2 - .10), face - .045, z + sz * (Hh / 2 - .10), .022, brass('screw', .5)))
    elif name == 'peep':
        mb = brass('peep'); dark = flat('slot', (.004, .004, .004), .7)
        out.append(shape('peep', [rrect(W, Hh, .05), rrect(W * .74, Hh * .30, .03)], .05, .01, mb, 0, face, z))
        out.append(box('slotback', -W * .4, W * .4, face - .03, face - .02, z - Hh * .2, z + Hh * .2, dark))
        out.append(dome(-W * .18, face - .05, z, .05, brass('knob', .4), .8))                   # the slider's knob
        for sx in (-1, 1): out.append(dome(sx * (W / 2 - .085), face - .05, z, .02, brass('screw', .5)))
    elif name == 'wheel':
        o = vault_import(); ws, rest = wheel_parts(o)
        for p in rest: D.objects.remove(p)
        s = (W * .96) / (WHEEL_BOX[1] - WHEEL_BOX[0]); cx = (WHEEL_BOX[0] + WHEEL_BOX[1]) / 2; cz = (WHEEL_BOX[2] + WHEEL_BOX[3]) / 2
        mb = brass('wheel', .6)
        for p in ws:
            p.location = Vector((-cx * s, -10.5 * s + face - .01, -cz * s + z)); p.scale = (s, s, s); p.data.materials.clear(); p.data.materials.append(mb); out.append(p)
    elif name == 'panel':
        mb = brass('panel'); bk = bronze_dark('backing'); B = C.PANEL_BORDER / C.U
        out.append(shape('frame', [rrect(W, Hh, .07), rrect(W - 2 * B, Hh - 2 * B, .035)], .035, .006, mb, 0, face - .005, z))
        out.append(shape('lip', [rrect(W - 2 * B + .05, Hh - 2 * B + .05, .04), rrect(W - 2 * B, Hh - 2 * B, .03)], .055, .008, mb, 0, face - .005, z))
        out.append(box('back', -W / 2 + B, W / 2 - B, face - .012, face, z - Hh / 2 + B, z + Hh / 2 - B, bk))
        for sx in (-1, 1):
            for sz in (-1, 1): out.append(dome(sx * (W / 2 - B / 2), face - .04, z + sz * (Hh / 2 - B / 2), .03, brass('rivet', .5)))
    elif name == 'bezel':
        r = C.RIM[name] / C.U
        out.append(shape('bezel', [rrect(W, Hh, .07), rrect(W - 2 * r, Hh - 2 * r, .05)], .03, .007, brass('bezel', .8), 0, face - .012, z))
        cb = box('backing', -2, 2, face - .012, face, z - 2, z + 2, bronze_dark('bk')); cb.is_shadow_catcher = True   # (it sits on the panel's backing)
    elif name == 'keybezel':
        r = C.RIM[name] / C.U
        out.append(shape('kbezel', [rrect(W, Hh, .06), rrect(W - 2 * r, Hh - 2 * r, .045)], .028, .006, brass('kbezel', .8), 0, face - .055, z))
        cb = shape('kplate', [rrect(4, 3, .05)], .05, 0, brass('kp'), 0, face - .005, z); cb.is_shadow_catcher = True   # (it sits on the keypad's plate)
    elif name == 'keypad':
        mb = brass('keypad', 1.6)
        out.append(shape('plate', [rrect(W, Hh, .07)], .05, .012, mb, 0, face - .005, z))
        out.append(shape('bead', [rrect(W - .16, Hh - .16, .05), rrect(W - .21, Hh - .21, .04)], .012, .004, mb, 0, face - .055, z))
        for sx in (-1, 1):
            for sz in (-1, 1): out.append(dome(sx * (W / 2 - .09), face - .055, z + sz * (Hh / 2 - .09), .045, brass('rivet', .5)))   # (THE REVIEW: rivets that read)
    return out

# =============================================================================================== the camera + the render
cd = D.cameras.new('c'); co = link(D.objects.new('c', cd)); sc.camera = co
r = sc.render; r.engine = 'CYCLES'; r.resolution_percentage = PCT
if PART:
    # the scene = ONE flat shadow catcher at the door's face (only the shadow the part casts on it); the rest of the scene is taken away
    # (its rivets + stiles poked through the frames) but the neon tubes, which the brass's edges mirror
    for o in SCENE_OBJS:
        if not (o.type == 'MESH' and o.data.materials and o.data.materials[0].name in ('mag', 'cyan')): D.objects.remove(o)
    face = C.DOOR_Y if STAGE == 'front' else C.DOOR_Y - .04
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, face, C.PART_Z[PART])); cp = bpy.context.active_object; cp.scale = (30, 30, 1); cp.rotation_euler = (math.radians(90), 0, 0)
    cp.data.materials.append(flat('catch', (.2, .2, .2))); cp.is_shadow_catcher = True
    part_objs(PART)
    w_, h_, sl, mg, stg, _ = C.PARTS[PART]
    # THE BACKDROP'S OWN CAMERA, shifted onto the part (a flat part square to the lens is not distorted): its sheen varies across it as the
    # scene's light does, and 3 px a pt at the door's face
    FW, FH = (w_ + 2 * mg) / C.U, (h_ + 2 * mg) / C.U; dist = C.DOOR_Y - C.CAM_Y; big = max(FW, FH)
    cd.sensor_fit = 'AUTO'; cd.angle = 2 * math.atan(big / 2 / dist); cd.shift_y = C.PART_Z[PART] / big; cd.clip_end = 100
    co.location = (0, C.CAM_Y, 0); co.rotation_euler = (math.radians(90), 0, 0)
    r.resolution_x, r.resolution_y = int(round(FW * C.PXU)), int(round(FH * C.PXU)); r.film_transparent = True
else:
    if JOB == 'wide': fw, (r.resolution_x, r.resolution_y) = C.WIDE_W, C.WIDE_RES
    else: fw, (r.resolution_x, r.resolution_y) = C.BACK_W, C.BACK_RES
    cd.sensor_fit = 'HORIZONTAL'; cd.angle = 2 * math.atan(fw / 2 / -C.CAM_Y)
    co.location = (0, C.CAM_Y, 0); co.rotation_euler = (math.radians(90), 0, 0); cd.clip_end = 100
cy = sc.cycles; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .01 if SPP >= 256 else .03
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
try: cy.denoising_prefilter = 'ACCURATE'
except Exception as e: print(e)
cy.max_bounces = 8; cy.glossy_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6; cy.seed = 7; cy.use_animated_seed = False
dev = os.environ.get('PW_DEVICE', 'HIP')
if dev != 'CPU':
    cy.device = 'GPU'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = dev; p.get_devices()
    for d in p.devices: d.use = d.type == dev
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print(e)
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if PART else 'RGB'; r.image_settings.color_depth = '16'; r.filepath = OUTFILE
if 'blend' in OPT: bpy.ops.wm.save_as_mainfile(filepath=OPT['blend'])
bpy.ops.render.render(write_still=True)
print('PASSWORD', JOB, STAGE, LOOK, 'rendered', OUTFILE)
