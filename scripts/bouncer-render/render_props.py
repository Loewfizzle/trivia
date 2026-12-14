# THE BOUNCER — B2a THE RENDER RIG, step 3: A GUEST'S PROPS, ONE LAYER EACH (docs/bouncer.md "THE PROPS").
#   blender -b --factory-startup --disable-autoexec <WORK>/rigged/<name>.blend --python render_props.py -- <name> [--draft] [--only cap,vip] [--force]
# Every prop is rendered ALONE on the guest in the pose it is shown in, with THE BODY AS A HOLDOUT (a hand in front of a handle stays in
# front; the body still shades it) → <WORK>/masters/<name>/props/<prop>.png (cropped to the prop) + props.json (where the crop sits,
# the bone it rides, the frame it was shown on). A hat is rendered over the hair (the hair is not a holdout for it).
import bpy, sys, os, json, re, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bn_common as C, bn_pose as P, bn_scene as S, bn_guest as G, bn_recipe as RC, bn_fit as F, bn_props as PR
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
name = argv[0]; draft = '--draft' in argv; force = '--force' in argv
only = argv[argv.index('--only') + 1].split(',') if '--only' in argv else None
out = os.path.join(C.WORK, 'draft' if draft else 'masters', name, 'props'); os.makedirs(out, exist_ok=True)
rig = G.setup(name)
for k, p in C.CLIPS.items(): P.load_clip(k, p)
cam = S.build(samples=24 if draft else 64, scale=0.5 if draft else 1.0, device=os.environ.get('BN_DEVICE', 'HIP'))
sc = bpy.context.scene
TW = G.CAST[name].get('fit', {})
body = G.body_objects()
hair = [o for o in body if re.search(r'hair', o.name, re.I) or len(o.particle_systems)]
hidden0 = {o: o.hide_render for o in body}
for o in body: o.is_holdout = True

def rest():
    for pb in rig.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    bpy.context.view_layer.update()
rest(); M = F.measures(rig)
ARM = G.reach(name, rig, M); FR = dict(RC.frames(ARM))
print('[props %s] top %.3f hair_top %.3f eye_z %.3f ear_w %.3f brow_w %.3f' % (name, M['top'], M['hair_top'], M['eye_z'], M['ear_w'], M['brow_w']), flush=True)

ppath = os.path.join(out, 'props.json')
meta = json.load(open(ppath)) if os.path.exists(ppath) else {}

def tree(o):
    yield o
    for c in o.children: yield from tree(c)

def shoot(key, o, bone, ref, over_hair=False):
    """render the layer of one placed prop, cropped to it"""
    dg = bpy.context.evaluated_depsgraph_get()
    xs, ys = [], []
    for q in tree(o):       # (its own vertices, not the cached box: a mesh edited a moment ago still has its old one)
        ev = q.evaluated_get(dg); me = ev.to_mesh()
        vs = me.vertices; step = max(1, len(vs) // 4000)
        for i in range(0, len(vs), step):
            x, y, _ = S.project(ev.matrix_world @ vs[i].co); xs.append(x); ys.append(y)
        ev.to_mesh_clear()
    W, H = C.RES; pad = 22
    x0 = max(0, int(min(xs)) - pad); x1 = min(W, int(max(xs)) + pad + 1); y0 = max(0, int(min(ys)) - pad); y1 = min(H, int(max(ys)) + pad + 1)
    r = sc.render
    r.use_border = True; r.use_crop_to_border = True
    r.border_min_x = x0 / W; r.border_max_x = x1 / W; r.border_min_y = 1 - y1 / H; r.border_max_y = 1 - y0 / H
    # (EVERY prop is rendered with the hair OUT of the scene, not as a holdout: groomed strands as a holdout left a haze of alpha over
    #  the whole crop — a translucent box round the sunglasses on five guests. A prop is drawn OVER the hair: it reads first.)
    for h in hair: h.hide_render = True
    f = os.path.join(out, key + '.png'); r.filepath = f
    t = time.time(); bpy.ops.render.render(write_still=True)
    meta[key] = {'bone': bone, 'ref': ref, 'x': round(x0 - S.GROUND[0], 1), 'y': round(y0 - S.GROUND[1], 1)}
    print('[props %s] %-14s %.1fs  %d × %d' % (name, key, time.time() - t, x1 - x0, y1 - y0), flush=True)

def want(key): return (not only or key in only) and (force or not os.path.exists(os.path.join(out, key + '.png')))
def drop(o):
    for q in list(tree(o)): bpy.data.objects.remove(q, do_unlink=True)

T0 = time.time()
# ---- on the head + round the neck: placed at REST, shown on the plain idle frame
for key in PR.HEAD_PROPS + PR.HEAD_TRAITS + PR.NECK_TRAITS:
    if not want(key): continue
    rest()
    neck = key in PR.NECK_TRAITS
    o = (PR.place_neck if neck else PR.place_head)(key, M, TW.get(key))
    bone = ('Neck' if key == 'scarf' else 'Spine2') if neck else 'Head'
    PR.hang(o, rig, bone)
    P.apply_pose(rig, FR['n-idle'])
    shoot(key, o, bone, 'n-idle', over_hair=key in ('cap', 'cowboy'))
    drop(o)
# ---- the parrot on the shoulder
if want('parrot'):
    pose = P.apply_pose(rig, FR['n-idle'])
    o = PR.place_parrot(rig, pose, M, TW.get('parrot')); PR.hang(o, rig, 'Spine2')
    shoot('parrot', o, 'Spine2', 'n-idle'); drop(o)
# ---- on the RAISED arm: placed + shown on the raised frame (the right arm; HANDS NIGHT's side things on the left too)
for key in PR.HAND_PROPS:
    if not want(key): continue
    pose = P.apply_pose(rig, FR['r-idle'])
    o, bone = PR.place_hand(key, rig, pose, 'Right', TW.get(key)); PR.hang(o, rig, 'Right' + bone)
    shoot(key, o, 'Right' + bone, 'r-idle'); drop(o)
for key in PR.LEFT_PROPS:
    if not want(key + '-l'): continue
    pose = P.apply_pose(rig, FR['rl-idle'])
    o, bone = PR.place_hand(key, rig, pose, 'Left', TW.get(key)); PR.hang(o, rig, 'Left' + bone)
    shoot(key + '-l', o, 'Left' + bone, 'rl-idle'); drop(o)
# the guest's own measures the game's layout checks read (metres at the rope plane): the skull's width, the shoulders' half-width + height
rest(); meta['_m'] = {'skull': round(M['ear_w'], 3), 'sh': round(abs(M['RightArm'][0]), 3), 'shz': round(M['RightArm'][2], 3), 'eye': round(M['eye_z'], 3)}
json.dump(meta, open(ppath, 'w'), indent=0, sort_keys=True)
print('[props %s] done in %.0fs → %s' % (name, time.time() - T0, out), flush=True)
