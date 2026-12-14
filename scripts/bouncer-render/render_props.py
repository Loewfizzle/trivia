# THE BOUNCER — THE RENDER RIG, step 3: A GUEST'S PROPS, ONE LAYER EACH (docs/bouncer.md "THE PROPS" — B2a; B2a-FIX 1: real size, body by body).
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
print('[props %s] top %.3f hair_top %.3f eye_z %.3f face_w %.3f ear_w %.3f band_w %.3f lip_room %.3f hand %.3f' % (name, M['top'], M['hair_top'], M['eye_z'], M['face_w'], M['ear_w'], M['band_w'], M['lip_room'], M['hand']), flush=True)

ppath = os.path.join(out, 'props.json')
meta = json.load(open(ppath)) if os.path.exists(ppath) else {}

def tree(o):
    yield o
    for c in o.children: yield from tree(c)

def shoot(key, o, bone, ref):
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

# ---- THE PARTS (B2a-FIX 1): where this body's own parts land on a frame — the face (brows → chin, cheek → cheek), the eyes, the
# skull's top, the hat band, the ears, the upper lip, the hand, the wrist — in master px from THE GROUND POINT. Stored next to the
# anchors; THE AUTOMATIC CHECK (tests/bouncer-lab.test.mjs) holds every prop's box against them.
HB = F.bone(rig, 'Head'); MWI = rig.matrix_world.inverted(); HREST = HB.matrix_local.inverted()
def px(p):
    x, y, k = S.project(p); return [round(x - S.GROUND[0], 1), round(y - S.GROUND[1], 1)]
def box(pts):
    q = [px(p) for p in pts]; return [min(a[0] for a in q), min(a[1] for a in q), max(a[0] for a in q), max(a[1] for a in q)]
def parts(pose):
    H = rig.matrix_world @ pose[HB.name] @ HREST @ MWI                    # a REST point of the head → where it is now
    hp = lambda x, y, z: H @ Vector((x, y, z))
    J = lambda n: (rig.matrix_world @ pose[F.bone(rig, n).name]).translation
    fy = M['eye_y']; fw, cy = PR.head_fit(M)
    out = {
        'face': box([hp(M['face_x0'], fy, M['brow_z']), hp(M['face_x1'], fy, M['chin_z'])]),
        'eyes': box([hp(M['eyeR'][0], fy, max(M['eyeR'][3], M['eyeL'][3])), hp(M['eyeL'][2], fy, min(M['eyeR'][1], M['eyeL'][1]))]),
        'top': px(hp(0, M['crown_y'], M['top'])), 'brow': px(hp(0, M['front_y'], M['brow_z'])), 'band': box([hp(-fw / 2, cy, M['band_z']), hp(fw / 2, cy, M['band_z'])]),
        'ears': box([hp(-M['ear_x'], M['ear_y'], M['ear_z']), hp(M['ear_x'], M['ear_y'], M['ear_z'])]),
        'nose': px(hp(0, M['nose_y'], M['nose_z'])), 'sub': px(hp(0, M['lip_y'], M['sub_z'])), 'lip': px(hp(0, M['lip_y'], M['lip_z'])), 'mouth': px(hp(0, M['lip_y'], M['mouth_z'])), 'chin': px(hp(0, M['chin_y'], M['chin_z'])),
        'neck': px(J('Neck')), 'shR': px(J('RightArm')), 'shL': px(J('LeftArm')),
    }
    for side, k in (('Right', 'R'), ('Left', 'L')):
        w = J(side + 'Hand'); e = J(side + 'ForeArm'); tipb = F.bone(rig, side + 'HandMiddle4') if any(b.name.endswith(side + 'HandMiddle4') for b in rig.data.bones) else F.bone(rig, side + 'HandMiddle3')
        pts = [w, J(side + 'HandMiddle1'), rig.matrix_world @ pose[tipb.name] @ Vector((0, tipb.length, 0)), J(side + 'HandIndex1'), J(side + 'HandPinky1'), J(side + 'HandThumb3')]
        b = box(pts); pad = 0.02 * C.PX_M
        out['hand' + k] = [round(b[0] - pad, 1), round(b[1] - pad, 1), round(b[2] + pad, 1), round(b[3] + pad, 1)]
        # the WRIST = the middle of the arm's own cross-section where the band sits (the skeleton's joint line can run 4 cm off the
        # arm's middle — Rain's does): the REST point, carried by the forearm into this pose
        FB = F.bone(rig, side + 'ForeArm'); c = rig.matrix_world @ pose[FB.name] @ FB.matrix_local.inverted() @ MWI @ WC[side]
        kk = S.project(c)[2]
        out['wrist' + k] = px(c) + [round(max(WS[side][0], WS[side][1]) * C.PX_M * kk, 1), round(0.062 * C.PX_M * kk, 1)]
    return out
rest(); WC = {}; WS = {}
for side in ('Right', 'Left'):
    a_ = 0.016 * rig.scale[0]; W_, fore_, cy_, cz_, ry_, rz_ = PR.wrist_section(rig, side, a_, a_ + 0.062)
    WC[side] = W_ - fore_ * (a_ + 0.031) + Vector((0, cy_, cz_)); WS[side] = (ry_, rz_)

T0 = time.time()
nofit = {}
for old in ('pigtails', 'facepaint', 'chain', 'afro', 'beard'):      # (the traits that are gone: their masters go too)
    meta.pop(old, None)
    if os.path.exists(os.path.join(out, old + '.png')): os.remove(os.path.join(out, old + '.png'))
# ---- on the head + round the neck: placed at REST, shown on the plain idle frame
for key in PR.HEAD_PROPS + PR.HEAD_TRAITS + PR.NECK_TRAITS:
    rest()
    neck = key in PR.NECK_TRAITS
    try: o = (PR.place_neck if neck else PR.place_head)(key, M, TW.get(key))
    except PR.NoFit as e:
        nofit[key] = str(e); meta.pop(key, None)
        if os.path.exists(os.path.join(out, key + '.png')): os.remove(os.path.join(out, key + '.png'))
        print('[props %s] %-14s DOES NOT FIT: %s' % (name, key, e), flush=True); continue
    if not want(key): drop(o); continue
    bone = ('Neck' if key == 'scarf' else 'Spine2') if neck else 'Head'
    PR.hang(o, rig, bone)
    P.apply_pose(rig, FR['n-idle'])
    shoot(key, o, bone, 'n-idle')
    drop(o)
# ---- the parrot on the shoulder
pose = P.apply_pose(rig, FR['n-idle'])
before = set(bpy.data.objects)
try:
    o = PR.place_parrot(rig, pose, M, TW.get('parrot'))
    if want('parrot'): PR.hang(o, rig, 'Spine2'); shoot('parrot', o, 'Spine2', 'n-idle')
    drop(o)
except PR.NoFit as e:
    # (B2a-FIX 2: a parrot that does not fit was LEFT in the scene — it stood in every later layer of that guest, Jay's bands too)
    for ob in [x for x in bpy.data.objects if x not in before]: bpy.data.objects.remove(ob, do_unlink=True)
    nofit['parrot'] = str(e); meta.pop('parrot', None)
    if os.path.exists(os.path.join(out, 'parrot.png')): os.remove(os.path.join(out, 'parrot.png'))
    print('[props %s] %-14s DOES NOT FIT: %s' % (name, 'parrot', e), flush=True)
# ---- THE WRISTBANDS: built at REST round the arm's own cross-section, hung on the forearm, THEN the guest is posed
for key in PR.WRIST_PROPS:
    if not want(key): continue
    rest()
    o, _w = PR.place_cuff(key, rig, 'Right', TW.get(key)); PR.hang(o, rig, 'RightForeArm')
    pose = P.apply_pose(rig, FR['r-idle'])
    if key == 'vip': o = PR.vip_star(o, rig, pose, 'Right', TW.get(key))
    shoot(key, o, 'RightForeArm', 'r-idle'); drop(o)
# ---- HELD in the raised hand: placed + shown on the raised frame (the right hand; HANDS NIGHT's side things in the left too)
for key in PR.HAND_PROPS:
    if not want(key): continue
    pose = P.apply_pose(rig, FR['r-idle'])
    o, bone = PR.place_hand(key, rig, pose, 'Right', TW.get(key), M); PR.hang(o, rig, 'Right' + bone)
    shoot(key, o, 'Right' + bone, 'r-idle'); drop(o)
for key in PR.LEFT_PROPS:
    if not want(key + '-l'): continue
    pose = P.apply_pose(rig, FR['rl-idle'])
    o, bone = PR.place_hand(key, rig, pose, 'Left', TW.get(key), M); PR.hang(o, rig, 'Left' + bone)
    shoot(key + '-l', o, 'Left' + bone, 'rl-idle'); drop(o)
# the guest's own measures (metres) + where their parts land on the three standing frames + what does not fit them
rest()
meta['_m'] = dict(F.public(M), skull=round(M['ear_w'], 3), sh=round(abs(M['RightArm'][0]), 3), shz=round(M['RightArm'][2], 3), eye=round(M['eye_z'], 3))
meta['_parts'] = {fr: parts(P.apply_pose(rig, FR[fr])) for fr in ('n-idle', 'r-idle', 'rl-idle')}
meta['_nofit'] = nofit
json.dump(meta, open(ppath, 'w'), indent=0, sort_keys=True)
print('[props %s] done in %.0fs → %s' % (name, time.time() - T0, out), flush=True)
