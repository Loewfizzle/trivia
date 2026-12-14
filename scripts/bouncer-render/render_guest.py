# THE BOUNCER — B2a THE RENDER RIG, step 2: A GUEST'S BODY FRAMES + THEIR ANCHORS (docs/bouncer.md "THE RENDER RIG").
#   blender -b --factory-startup --disable-autoexec <WORK>/rigged/<name>.blend --python render_guest.py -- <name> [--draft] [--only a,b] [--force]
# Writes <WORK>/masters/<name>/<frame>.png (the whole fixed frame, transparent) + anchors.json (per frame: where each anchor bone
# lands, its angle on the picture, its scale). A frame already there is skipped (--force renders it again): the run can be stopped
# and started. THE SAME recipe + the same seed → the same pixels.
import bpy, sys, os, json, math, time, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bn_common as C, bn_pose as P, bn_scene as S, bn_guest as G, bn_recipe as RC
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index('--') + 1:]
name = argv[0]; draft = '--draft' in argv; force = '--force' in argv
only = argv[argv.index('--only') + 1].split(',') if '--only' in argv else None
out = os.path.join(C.WORK, 'draft' if draft else 'masters', name); os.makedirs(out, exist_ok=True)
rig = G.setup(name)
import bn_fit as F
ARM = G.reach(name, rig, F.measures(rig))        # (at REST: before any clip poses the guest)
for k, p in C.CLIPS.items(): P.load_clip(k, p)
cam = S.build(samples=24 if draft else 64, scale=0.5 if draft else 1.0, device=os.environ.get('BN_DEVICE', 'HIP'))
# (the pinhole the anchors use IS the camera: one point checked against Blender's own projection)
t = Vector((0.31, 0.2, 1.63)); a = world_to_camera_view(bpy.context.scene, cam, t); b = S.project(t)
assert abs(a.x * C.RES[0] - b[0]) < 0.5 and abs((1 - a.y) * C.RES[1] - b[1]) < 0.5, ('the pinhole is not the camera', a, b)

TINT = G.CAST[name].get('tint')
if TINT: os.makedirs(os.path.join(out, TINT['key']), exist_ok=True)
apath = os.path.join(out, 'anchors.json')
anchors = json.load(open(apath)) if os.path.exists(apath) else {}
T0 = time.time(); n = 0
for fname, spec in RC.frames(ARM):
    if only and fname not in only: continue
    pose = P.apply_pose(rig, spec)
    A = {}
    for pb in rig.pose.bones:
        s = P.short(pb.name)
        if s not in RC.ANCHORS: continue
        M = rig.matrix_world @ pose[pb.name]
        h = M.translation; tl = M @ Vector((0, pb.bone.length, 0))
        x, y, k = S.project(h); x2, y2, _ = S.project(tl)
        A[s] = [round(x - S.GROUND[0], 2), round(y - S.GROUND[1], 2), round(math.degrees(math.atan2(y2 - y, x2 - x)), 2), round(k, 4)]
    anchors[fname] = A
    f = os.path.join(out, fname + '.png')
    if not os.path.exists(f) or force:
        bpy.context.scene.render.filepath = f
        t = time.time(); bpy.ops.render.render(write_still=True); n += 1
        print('[render %s] %-10s %.1fs' % (name, fname, time.time() - t), flush=True)
    # THE TINT LAYER (a guest with `tint`): the garment the game colours, ALONE on this frame, everything else a holdout
    if TINT:
        f = os.path.join(out, TINT['key'], fname + '.png')
        if not os.path.exists(f) or force:
            others = [o for o in G.body_objects() if not re.search(TINT['objs'], o.name, re.I)]
            for o in others: o.is_holdout = True
            bpy.context.scene.render.filepath = f
            t = time.time(); bpy.ops.render.render(write_still=True)
            print('[render %s] %-10s %.1fs (the %s layer)' % (name, fname, time.time() - t, TINT['key']), flush=True)
            for o in others: o.is_holdout = False
json.dump(anchors, open(apath, 'w'), indent=0, sort_keys=True)
print('[render %s] %d frames in %.0fs → %s' % (name, n, time.time() - T0, out), flush=True)
