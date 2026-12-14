# THE BOUNCER — B2a THE RENDER RIG: THE POSES. Every Mixamo clip plays on every guest BY BONE NAME, in WORLD space:
#   a bone's turn from ITS OWN rest pose in the clip (on Y Bot) is given to the same bone of the guest, from the guest's rest pose —
#   both rest poses are T-poses, so it does not matter how either skeleton's bones are rolled or how long they are. The hips' travel
#   is scaled by the guest's hip height. No action is baked: a pose is computed for (clip, frame) and set, then the frame is rendered.
import bpy, math
from mathutils import Matrix, Quaternion, Vector

_clips = {}
def load_clip(key, path):
    """import a clip's FBX once: its armature stays in the file, hidden from the render"""
    if key in _clips: return _clips[key]
    before = set(bpy.data.objects)
    try: bpy.ops.wm.fbx_import(filepath=path)
    except Exception: bpy.ops.import_scene.fbx(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in new if o.type == 'ARMATURE')
    for o in new:
        o.hide_render = True
        if o.type != 'ARMATURE': bpy.data.objects.remove(o, do_unlink=True)
    arm.name = 'CLIP-' + key
    act = arm.animation_data.action if arm.animation_data else None
    fr = act.frame_range if act else (1, 1)
    _clips[key] = {'arm': arm, 'f0': int(round(fr[0])), 'f1': int(round(fr[1])), 'cache': {}}
    return _clips[key]

def short(n): return n.split(':')[-1]

def clip_pose(key, frame):
    """the clip at a frame → {bone: world turn from its rest (Quaternion)} + the hips' travel as a fraction of the hip height"""
    c = _clips[key]
    if frame in c['cache']: return c['cache'][frame]
    arm = c['arm']
    bpy.context.scene.frame_set(int(frame))
    bpy.context.view_layer.update()
    mw = arm.matrix_world; R0 = mw.to_quaternion()
    out = {}
    for pb in arm.pose.bones:
        rest = (R0 @ pb.bone.matrix_local.to_quaternion())
        now = (R0 @ pb.matrix.to_quaternion())
        out[short(pb.name)] = now @ rest.inverted()
    hips = arm.pose.bones[next(b.name for b in arm.pose.bones if short(b.name) == 'Hips')]
    p_rest = mw @ hips.bone.matrix_local.translation; p_now = mw @ hips.matrix.translation
    h = (p_rest.z - mw.translation.z) or 1.0
    res = (out, (p_now - p_rest) / h)
    c['cache'][frame] = res
    return res

def turn(axis, deg): return Quaternion(Vector(axis), math.radians(deg))

def apply_pose(rig, spec):
    """
    spec = { 'base': (clip, frame), 'over': [ (set of bone names, (clip, frame) | {bone: world turn}) … ], 'spin': degrees about Z
             (the whole guest turned, e.g. walking off), 'travel': keep the hips' sideways / forward travel (default: only up-down) }
    """
    base, travel = clip_pose(*spec['base'])
    turns = dict(base)
    for names, src in spec.get('over', []):
        t = clip_pose(*src)[0] if isinstance(src, tuple) else src
        for n in names:
            if n in t: turns[n] = t[n]
    for n, q in spec.get('add', {}).items():      # a turn ON TOP of the clip's (world axes)
        if n in turns: turns[n] = q @ turns[n]
    spin = Quaternion((0, 0, 1), math.radians(spec.get('spin', 0)))
    pose = {}   # bone name → its pose matrix (armature space)
    for pb in rig.pose.bones:       # (pose.bones are parents-first)
        b = pb.bone; n = short(b.name)
        rest = b.matrix_local
        if b.parent:
            M = pose[b.parent.name] @ (b.parent.matrix_local.inverted() @ rest)
        else:
            M = rest.copy()
        want = (spin @ turns.get(n, Quaternion()) @ rest.to_quaternion()) if n in turns else M.to_quaternion()
        basis = M.to_quaternion().inverted() @ want
        pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = basis
        loc = Vector((0, 0, 0))
        if n == 'Hips':
            h = rest.translation.z
            d = Vector((travel.x if spec.get('travel') else 0.0, travel.y if spec.get('travel') else 0.0, travel.z)) * h
            loc = rest.to_quaternion().inverted() @ (spin @ d)
        pb.location = loc
        pose[b.name] = M @ Matrix.Translation(loc) @ basis.to_matrix().to_4x4()
    bpy.context.view_layer.update()
    return pose

ARM_R = ['RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'] + ['RightHand%s%d' % (f, i) for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3, 4)]
ARM_L = [n.replace('Right', 'Left') for n in ARM_R]
