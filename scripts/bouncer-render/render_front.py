# THE BOUNCER — B2a THE RENDER RIG: THE FRONT (docs/bouncer.md "THE FRONT") — built here, in Blender:
#   blender -b --factory-startup --python render_front.py -- [--draft] [--only rope|door]
#   THE POSTS + THE VELVET ROPE: turned brass posts, a red velvet rope on brass hooks — rope0 = clipped shut, rope1…3 = it unclips
#   at the RIGHT post and swings down to hang from the left one (the game plays them forward for a LET IN, back to re-hook).
#   Rendered by THE GAME'S CAMERA in a guest's own frame: the game draws them like a guest standing at the rope.
#   THE DOORWAY: the brick jambs at both screen edges (ambientCG Bricks097, CC0 — colour, normal, roughness), their reveals running
#   back to a dark steel frame, lit by the bar's warm light from behind us and the street's neon from the far side. Rendered for the
#   whole screen (430 × 932 pt at 2 ×): the game stretches it over the stage.
import bpy, sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bn_common as C, bn_scene as S, bn_props as PR
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
draft = '--draft' in argv; only = argv[argv.index('--only') + 1] if '--only' in argv else None
out = os.path.join(C.WORK, 'draft' if draft else 'masters', 'front'); os.makedirs(out, exist_ok=True)
TEX = os.path.join(C.WORK, 'tex')        # (the CC0 texture sets, unzipped from <SRC>/scene/textures)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene

def img_mat(name, prefix, scale, rough_mul=1.0, tint=(1, 1, 1)):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    def tex(suffix, cs):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, prefix + suffix)); t.image.colorspace_settings.name = cs
        t.projection = 'BOX'; t.projection_blend = 0.15
        nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    col = tex('_Color.jpg', 'sRGB')
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0; mx.inputs[7].default_value = (*tint, 1)
    nt.links.new(col.outputs['Color'], mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    ro = tex('_Roughness.jpg', 'Non-Color'); nt.links.new(ro.outputs['Color'], b.inputs['Roughness'])
    nm = tex('_NormalGL.jpg', 'Non-Color'); nn = nt.nodes.new('ShaderNodeNormalMap'); nn.inputs['Strength'].default_value = 1.6
    nt.links.new(nm.outputs['Color'], nn.inputs['Color']); nt.links.new(nn.outputs['Normal'], b.inputs['Normal'])
    return m

def box(name, lo, hi, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2))
    o = bpy.context.active_object; o.name = name; o.scale = (hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]); o.data.materials.append(m)
    return o

# ---- THE POSTS + THE ROPE ---------------------------------------------------------------------------------------------------------------
PX, PY, TOP = 0.335, -0.30, 0.93          # a post: this far to each side, this far toward us from the rope guest, this tall
HOOK = 0.86
def build_posts():
    brass = PR.mat('brass', (0.83, 0.55, 0.18), 0.22, 1.0)
    parts = []
    for sx in (-1, 1):
        x = sx * PX
        for r, z0, z1 in ((0.15, 0.0, 0.03), (0.085, 0.03, 0.06), (0.026, 0.06, TOP - 0.06), (0.040, TOP - 0.06, TOP - 0.02)):
            bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=z1 - z0, vertices=40, location=(x, PY, (z0 + z1) / 2)); o = bpy.context.active_object
            o.data.materials.append(brass); parts.append(o)
            for p in o.data.polygons: p.use_smooth = True
        parts.append(PR.sphere('ball', 0.052, (x, PY, TOP + 0.025), brass))
        parts.append(PR.torus('ring', 0.030, 0.006, (x - sx * 0.036, PY, HOOK), (math.radians(90), 0, 0), brass))
    return PR.join('POSTS', parts)

def rope_points(open_):
    """the rope's centre line: hung between the two hooks (open_ 0) → let go at the right post, swinging down to hang from the left"""
    a = Vector((-PX + 0.05, PY, HOOK)); n = 26; L = 2 * (PX - 0.05) * 1.09
    if open_ <= 0:
        b = Vector((PX - 0.05, PY, HOOK)); sag = 0.15
        return [Vector((a.x + (b.x - a.x) * t, PY, HOOK - sag * 4 * t * (1 - t))) for t in (i / n for i in range(n + 1))]
    # a swinging rope: its free end goes round the left hook; the rope bellies a little as it falls
    ang = math.radians(-8 - 80 * open_)         # from just under level to nearly straight down
    end = a + Vector((math.cos(ang), 0, math.sin(ang))) * L * (1 - 0.06 * math.sin(math.pi * open_))
    bel = 0.10 * math.sin(math.pi * min(1, open_ * 1.2))
    pts = []
    for i in range(n + 1):
        t = i / n; p = a.lerp(end, t)
        p.z -= bel * 4 * t * (1 - t); p.y -= 0.02 * math.sin(math.pi * t) * open_
        pts.append(p)
    return pts

def build_rope(open_):
    pts = rope_points(open_)
    cu = bpy.data.curves.new('ROPE', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.024; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (q.x, q.y, q.z, 1)
    sp.use_endpoint_u = True; sp.order_u = 4
    o = bpy.data.objects.new('ROPE', cu); sc.collection.objects.link(o)
    vel = bpy.data.materials.new('velvet'); vel.use_nodes = True; b = vel.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.55, 0.0, 0.035, 1); b.inputs['Roughness'].default_value = 0.9
    b.inputs['Sheen Weight'].default_value = 1.0; b.inputs['Sheen Roughness'].default_value = 0.35; b.inputs['Sheen Tint'].default_value = (1.0, 0.25, 0.3, 1)
    cu.materials.append(vel)
    brass = PR.mat('brass', (0.83, 0.55, 0.18), 0.22, 1.0)
    ends = []
    for q, nxt in ((pts[0], pts[1]), (pts[-1], pts[-2])):        # the brass end caps + their snap hooks
        d = (q - nxt).normalized()
        bpy.ops.mesh.primitive_cylinder_add(radius=0.030, depth=0.07, vertices=24, location=q + d * 0.01); c = bpy.context.active_object
        c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); c.data.materials.append(brass); ends.append(c)
        for p in c.data.polygons: p.use_smooth = True
    return [o] + ends

def render_rope():
    cam = S.build(samples=24 if draft else 96, scale=0.5 if draft else 1.0, device=os.environ.get('BN_DEVICE', 'HIP'))
    posts = build_posts()
    for k, op in enumerate((0.0, 0.3, 0.65, 1.0)):
        parts = build_rope(op)
        sc.render.filepath = os.path.join(out, 'rope%d.png' % k)
        t = time.time(); bpy.ops.render.render(write_still=True); print('[front] rope%d %.1fs' % (k, time.time() - t), flush=True)
        for p in parts: bpy.data.objects.remove(p, do_unlink=True)
    bpy.data.objects.remove(posts, do_unlink=True)

# ---- THE DOORWAY --------------------------------------------------------------------------------------------------------------------------
SCREEN = (430, 932)                       # pt: the phone the doorway is rendered for, at 2 ×
VIEW_K = 452.0                            # pt a metre at the rope plane on it (the lab's layout: (932 − 250) / 1.51)
def render_door():
    cam = S.build(samples=32 if draft else 128, scale=0.5 if draft else 1.0, device=os.environ.get('BN_DEVICE', 'HIP'))
    W, H = SCREEN[0] * 2, SCREEN[1] * 2
    half = SCREEN[0] / 2 / VIEW_K                                       # half the screen, in metres at the rope plane
    zb = 0.48; zt = zb + SCREEN[1] / VIEW_K
    c = cam.data; r = sc.render
    r.resolution_x, r.resolution_y = W, H
    c.lens = 36 * (W / (2 * half) * C.D0) / W; c.shift_x = 0; c.shift_y = ((zb + zt) / 2 - C.EYE) * (W / (2 * half)) / W
    brick = img_mat('brick', 'Bricks097_2K-JPG', 3.2, tint=(0.50, 0.40, 0.40))
    steel = PR.mat('door-steel', (0.035, 0.03, 0.045), 0.35, 0.9)
    # (THIN: the lab's layout check — at 0.445 / 0.07 the opening was 0.75 m at the rope and a ticket in a raised hand went behind the jamb)
    d_near = 0.60; d_far = 0.645                                        # the jamb's face + how far its reveal runs back (from the eye)
    edge = half * d_near / C.D0; x_in = 0.458 * d_near / C.D0 * (half / 0.4756)
    y0 = -C.D0 + d_near; y1 = -C.D0 + d_far
    z_lo = C.EYE - (C.EYE - zb) * d_near / C.D0 - 0.05; z_hi = C.EYE + (zt - C.EYE) * d_near / C.D0 + 0.05
    for sx in (-1, 1):
        a, b = sorted((sx * x_in, sx * (edge + 0.05)))
        box('jamb', (a, y0, z_lo), (b, y1, z_hi), brick)
        fa, fb = sorted((sx * (x_in - 0.0035), sx * x_in))
        box('frame', (fa, y1 - 0.012, z_lo), (fb, y1 + 0.004, z_hi), steel)       # the dark steel frame at the back of the reveal
    # the door's own light on the bricks: the bar behind us (warm), the street beyond (magenta one side, cyan the other)
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o, do_unlink=True)
    S.area('BAR', (0, -C.D0 - 0.25, 1.5), (0, y0, 1.5), 0.5, (1.0, 0.58, 0.28), 5)
    S.area('ST-M', (-0.10, y1 + 0.5, 1.7), (-x_in, y1, 1.5), 0.3, (1.0, 0.05, 0.55), 1.6, 120)
    S.area('ST-C', (0.10, y1 + 0.5, 1.4), (x_in, y1, 1.5), 0.3, (0.03, 0.72, 1.0), 1.6, 120)
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0.12
    r.filepath = os.path.join(out, 'door.png')
    t = time.time(); bpy.ops.render.render(write_still=True); print('[front] door %.1fs %d × %d' % (time.time() - t, W, H), flush=True)

if only in (None, 'rope'): render_rope()
if only in (None, 'door'): render_door()
