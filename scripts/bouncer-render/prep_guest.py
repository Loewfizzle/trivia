# THE BOUNCER — B2a THE RENDER RIG, step 1: THE ORIGINAL'S LOOK ON THE MIXAMO SKELETON (docs/bouncer.md "THE RENDER RIG").
# Run by Blender, headless, ON a guest's ORIGINAL Blender Studio file:
#   blender -b --factory-startup --disable-autoexec <original.blend> --python prep_guest.py -- <name> <name-rigged.fbx> <out.blend>
# What it does (the original file is never written):
#   1. every mesh the original RENDERS is frozen as it stands in its rest pose — every modifier of the film rig evaluated at its
#      render setting (the subdivision capped at SUBSURF_CAP) — with its own materials, UVs, attributes and custom normals;
#   2. the film rig (1,400–2,200 bones, lattices, widgets, helpers) is dropped; particle hair keeps its own scalp object;
#   3. the 65-bone mixamorig skeleton comes from <name>-rigged.fbx (the same character, already skinned on it, its colours lost):
#      its weights are carried onto the frozen meshes by the nearest point of its surface; small hard things (eyes, teeth, a watch,
#      buttons, pearls) are made RIGID so they never bend;
#   4. the result is saved OUTSIDE the repo (RAW ART OFF GIT) — the Mixamo clips play on it by bone name (poses.py).
import bpy, bmesh, sys, os, re, time
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.interpolate import poly_3d_calc

argv = sys.argv[sys.argv.index('--') + 1:]
NAME, FBX, OUT = argv[0], argv[1], argv[2]
SUBSURF_CAP = 2
T0 = time.time()
log = lambda *a: print('[prep %s %5.1fs]' % (NAME, time.time() - T0), *a, flush=True)

# ---- what renders in the original ----------------------------------------------------------------------------------------------------
SKIP_COL = re.compile(r'proxy|helpers|widgets|face_lines|hair\.mesh', re.I)
def col_visible():
    """every collection that renders (a child of a hidden collection is hidden too)"""
    ok = set()
    def walk(c, vis):
        vis = vis and not c.hide_render
        if vis: ok.add(c.name)
        for ch in c.children: walk(ch, vis)
    walk(bpy.context.scene.collection, True)
    return ok
VIS = col_visible()
def renders(o):
    if o.hide_render or o.name.startswith('WGT'): return False
    cols = [c.name for c in o.users_collection]
    return bool(cols) and all(c in VIS for c in cols) and not any(SKIP_COL.search(c) for c in cols)

meshes = [o for o in bpy.data.objects if o.type == 'MESH' and renders(o)]
scalps = [o for o in meshes if len(o.particle_systems)]
solids = [o for o in meshes if not len(o.particle_systems) and len(o.data.polygons)]
log('renders:', len(solids), 'meshes +', len(scalps), 'particle scalps')

# ---- 1. freeze every mesh at its render setting ---------------------------------------------------------------------------------------
for o in solids:
    # (the film rig DRIVES a modifier's viewport switch + its viewport level — "performance mode": those drivers go first, or the
    #  evaluation below would be the animator's fast preview, never the render)
    ad = o.animation_data
    if ad:
        for d in list(ad.drivers):
            if d.data_path.startswith('modifiers[') and d.data_path.rsplit('.', 1)[-1] in ('show_viewport', 'levels'): ad.drivers.remove(d)
    for m in o.modifiers:
        m.show_viewport = m.show_render
        if m.type == 'SUBSURF': m.levels = min(m.render_levels, SUBSURF_CAP)
dg = bpy.context.evaluated_depsgraph_get(); dg.update()
keep = bpy.data.collections.new('GUEST'); bpy.context.scene.collection.children.link(keep)
frozen = []
for o in solids:
    ev = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
    if not len(me.polygons): bpy.data.meshes.remove(me); continue
    me.name = 'G-' + o.name
    n = bpy.data.objects.new('G-' + o.name, me)
    n.matrix_world = o.matrix_world.copy()
    for i, s in enumerate(o.material_slots):           # (a material linked to the OBJECT is not on the mesh)
        if s.link == 'OBJECT' and i < len(n.material_slots): n.material_slots[i].link = 'OBJECT'; n.material_slots[i].material = s.material
    for k in o.keys():                                  # (a shader may read an object's own properties)
        try: n[k] = o[k]
        except Exception: pass
    n.color = o.color; n.pass_index = o.pass_index
    for a in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'):
        setattr(n, a, getattr(o, a))
    keep.objects.link(n); frozen.append(n)
log('frozen:', len(frozen), 'meshes,', sum(len(o.data.vertices) for o in frozen), 'verts,', sum(len(o.data.polygons) for o in frozen), 'faces')

# the particle scalps keep their own object (hair is groomed on it); every modifier but the hair + what hides the emitter goes
for o in scalps:
    for c in list(o.users_collection): c.objects.unlink(o)
    keep.objects.link(o)
    o.parent = None
    o.animation_data_clear()

# ---- 2. the film rig goes ---------------------------------------------------------------------------------------------------------------
kept = set(frozen) | set(scalps)
for o in list(bpy.data.objects):
    if o not in kept: bpy.data.objects.remove(o, do_unlink=True)
for c in list(bpy.data.collections):
    if c != keep: bpy.data.collections.remove(c)
log('film rig removed')

# ---- 3. the mixamorig skeleton + its weights ----------------------------------------------------------------------------------------------
before = set(bpy.data.objects)
try: bpy.ops.wm.fbx_import(filepath=FBX)
except Exception as e:
    log('wm.fbx_import failed (%s) → import_scene.fbx' % e); bpy.ops.import_scene.fbx(filepath=FBX)
new = [o for o in bpy.data.objects if o not in before]
arm = next(o for o in new if o.type == 'ARMATURE')
src = [o for o in new if o.type == 'MESH']
log('fbx:', arm.name, len(arm.data.bones), 'bones;', len(src), 'skinned meshes; armature scale', tuple(round(s, 4) for s in arm.scale))
# metres, no object transform left on the skeleton or its meshes
bpy.ops.object.select_all(action='DESELECT')
for o in [arm] + src: o.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

def bbox(objs, below=1e9):
    lo = Vector((1e9, 1e9, 1e9)); hi = Vector((-1e9, -1e9, -1e9))
    for o in objs:
        mw = o.matrix_world
        for v in o.data.vertices:
            p = mw @ v.co
            if p.z > below: continue
            for k in range(3): lo[k] = min(lo[k], p[k]); hi[k] = max(hi[k], p[k])
    return lo, hi
blo, bhi = bbox(frozen); slo, shi = bbox(src)
log('original bbox', [round(x, 3) for x in blo], [round(x, 3) for x in bhi])
log('rigged   bbox', [round(x, 3) for x in slo], [round(x, 3) for x in shi])
# THE FIT: the rigged copy was centred + scaled for Mixamo (1.75 m tall, the feet round the origin). The ORIGINAL keeps its real
# size + place (the props are in real metres): the skeleton and its skin are brought to it — one scale (the arm span: both have the
# same hands), the floor, the middle of the width, and the depth of the SHOES (toes + heels are in both; the hair is not — the
# rigged copy carries a hair mesh where the original has groomed strands, and big hair moved the whole fit).
fit = (bhi.x - blo.x) / (shi.x - slo.x)
flo, fhi = bbox(frozen, blo.z + 0.12); glo, ghi = bbox(src, slo.z + 0.12 / fit)
move = Vector(((blo.x + bhi.x) / 2 - fit * (slo.x + shi.x) / 2, (flo.y + fhi.y) / 2 - fit * (glo.y + ghi.y) / 2, blo.z - fit * slo.z))
log('fit: scale %.4f move (%.3f, %.3f, %.3f)' % (fit, *move))
for o in [arm] + src:
    if o.parent is None or o.parent not in src + [arm]:
        o.scale = (fit, fit, fit); o.location = move
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
for o in [arm] + src: o.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
slo, shi = bbox(src)
log('rigged, fitted', [round(x, 3) for x in slo], [round(x, 3) for x in shi])

# the skinned surface, at rest, as triangles + each vertex's weights
tv, tt, tw = [], [], []
for o in src:
    for m in o.modifiers: m.show_viewport = False
    names = [g.name for g in o.vertex_groups]
    base = len(tv); mw = o.matrix_world
    for v in o.data.vertices:
        tv.append(mw @ v.co)
        tw.append({names[g.group]: g.weight for g in v.groups if g.weight > 1e-4})
    o.data.calc_loop_triangles()
    for t in o.data.loop_triangles: tt.append(tuple(base + i for i in t.vertices))
bvh = BVHTree.FromPolygons(tv, tt)
BONES = {b.name for b in arm.data.bones}
HEAD = next(b for b in BONES if b.endswith('Head'))

RIGID_HEAD = re.compile(r'eye|teeth|gums|tongue|brow|lash|hair|hat|shades|earring|highlight|dot|cornea|hairband', re.I)
RIGID_PART = re.compile(r'watch|button|pin_|buckle|zipper|bracelet|slide|chain|necklace|laces', re.I)

DIST = []; ALLD = []
def weights_of(o):
    """per vertex: {bone: weight} from the nearest point of the skinned surface (top 4, normalised)"""
    out = []; mw = o.matrix_world; DIST.clear()
    for v in o.data.vertices:
        loc, _n, idx, _d = bvh.find_nearest(mw @ v.co); DIST.append(_d)
        a, b, c = tt[idx]
        k = poly_3d_calc((tv[a], tv[b], tv[c]), loc)
        w = {}
        for kk, vi in zip(k, (a, b, c)):
            if kk <= 1e-5: continue
            for g, x in tw[vi].items(): w[g] = w.get(g, 0.0) + x * kk
        top = sorted(w.items(), key=lambda q: -q[1])[:4]
        s = sum(x for _, x in top) or 1.0
        out.append({g: x / s for g, x in top if g in BONES})
    return out

def islands(me):
    """each vertex's connected part"""
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    part = [-1] * len(bm.verts); n = 0
    for v in bm.verts:
        if part[v.index] >= 0: continue
        stack = [v]; part[v.index] = n
        while stack:
            x = stack.pop()
            for e in x.link_edges:
                y = e.other_vert(x)
                if part[y.index] < 0: part[y.index] = n; stack.append(y)
        n += 1
    bm.free()
    return part, n

for o in frozen:
    nm = o.name
    if RIGID_HEAD.search(nm): W = [{HEAD: 1.0}] * len(o.data.vertices); kind = 'head'
    else:
        W = weights_of(o); kind = 'skin'
        if RIGID_PART.search(nm):   # every loose part moves as ONE piece: the mean of its weights
            part, n = islands(o.data); acc = [dict() for _ in range(n)]; cnt = [0] * n
            for i, w in enumerate(W):
                cnt[part[i]] += 1
                for g, x in w.items(): acc[part[i]][g] = acc[part[i]].get(g, 0.0) + x
            mean = []
            for p in range(n):
                top = sorted(acc[p].items(), key=lambda q: -q[1])[:2]; s = sum(x for _, x in top) or 1.0
                mean.append({g: x / s for g, x in top})
            W = [mean[part[i]] for i in range(len(W))]; kind = 'parts(%d)' % n
    o.vertex_groups.clear()
    by = {}
    for i, w in enumerate(W):
        for g, x in w.items(): by.setdefault(g, {}).setdefault(round(x, 4), []).append(i)
    for g, vals in by.items():
        vg = o.vertex_groups.new(name=g)
        for x, idxs in vals.items(): vg.add(idxs, x, 'REPLACE')
    mod = o.modifiers.new('mixamorig', 'ARMATURE'); mod.object = arm
    o.parent = arm
    d = sorted(DIST) if kind != 'head' and DIST else [0.0]
    if kind != 'head': ALLD.extend(DIST)
    log('  %-44s %7d verts  %-10s off the skin: mean %.1f mm · p95 %.1f mm' % (nm, len(o.data.vertices), kind, 1000 * sum(d) / len(d), 1000 * d[int(len(d) * 0.95)]))

log('ALL SKIN off the rigged surface: mean %.1f mm' % (1000 * sum(ALLD) / max(1, len(ALLD))))
for o in scalps:   # hair follows the head as one piece
    mw = o.matrix_world.copy()
    o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = HEAD
    bpy.context.view_layer.update()
    o.matrix_world = mw
for o in src: bpy.data.objects.remove(o, do_unlink=True)
for c in list(arm.users_collection): c.objects.unlink(arm)
keep.objects.link(arm); arm.name = 'RIG'; arm.data.name = 'RIG'
arm.animation_data_clear()
for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'

# ---- 4. save (outside the repo) ---------------------------------------------------------------------------------------------------------
bpy.ops.outliner.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)
try: bpy.ops.file.pack_all()
except Exception as e: log('pack_all:', e)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True)
log('saved', OUT, '%.1f MB' % (os.path.getsize(OUT) / 1e6))
