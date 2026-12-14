# THE BOUNCER — B2a THE RENDER RIG, step 3b: A GUEST IN THE FOUR OUTFITS (docs/bouncer.md "THE OUTFITS").
#   blender -b --factory-startup --disable-autoexec <WORK>/rigged/<name>.blend --python render_outfits.py -- <name> [--draft] [--only leather] [--force]
# The two standing frames (n-idle, r-idle) again, wearing each outfit → <WORK>/masters/<name>/outfits/<frame>+<outfit>.png (the whole
# frame). The pack keeps only what CHANGED against the plain frame (the torso + sleeves) as an overlay.
import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bn_common as C, bn_pose as P, bn_scene as S, bn_guest as G, bn_recipe as RC, bn_fit as F, bn_outfit as OF

argv = sys.argv[sys.argv.index('--') + 1:]
name = argv[0]; draft = '--draft' in argv; force = '--force' in argv
only = argv[argv.index('--only') + 1].split(',') if '--only' in argv else OF.OUTFITS
out = os.path.join(C.WORK, 'draft' if draft else 'masters', name, 'outfits'); os.makedirs(out, exist_ok=True)
rig = G.setup(name)
for k, p in C.CLIPS.items(): P.load_clip(k, p)
ARM = G.reach(name, rig, F.measures(rig))
S.build(samples=24 if draft else 64, scale=0.5 if draft else 1.0, device=os.environ.get('BN_DEVICE', 'HIP'))
FR = dict(RC.frames(ARM))
PP, objs = OF.prepare(rig)
print('[outfits %s] %d meshes take the outfit' % (name, len(objs)), flush=True)
SKIP = C.OUTFIT_SKIP.get(name, ())
def rest():
    for pb in rig.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    bpy.context.view_layer.update()
for kind in only:
    if kind in SKIP: print('[outfits %s] %s: never worn by this body (THE BAN TABLE) — not rendered' % (name, kind), flush=True); continue
    OF.wear(kind, PP, objs)
    extra = None
    if kind == 'hoodie': rest(); extra = OF.hood(rig, PP)
    for fr in ('n-idle', 'r-idle'):
        f = os.path.join(out, '%s+%s.png' % (fr, kind))
        if os.path.exists(f) and not force: continue
        P.apply_pose(rig, FR[fr])
        bpy.context.scene.render.filepath = f
        t = time.time(); bpy.ops.render.render(write_still=True); print('[outfits %s] %s+%s %.1fs' % (name, fr, kind, time.time() - t), flush=True)
    if extra: bpy.data.objects.remove(extra, do_unlink=True)
OF.strip()
