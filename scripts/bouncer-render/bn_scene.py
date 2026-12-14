# THE BOUNCER — B2a THE RENDER RIG: THE CAMERA + THE LIGHT (docs/bouncer.md "THE RENDER RIG").
#   THE CAMERA = the game's: the eye EYE m up, level, D0 in front of the rope guest; the frame is a fixed window of the rope plane.
#   THE LIGHT = the target look (bouncer-ingame-mockup-v2.jpg): a warm door-spill KEY from behind the camera, a MAGENTA rim from one
#   side + a CYAN rim from the other, a dim night-blue world. AgX. Transparent film.
import bpy, math
from mathutils import Vector
from bn_common import EYE, D0, PX_M, FRAME_X, Z0, Z1, RES

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def area(name, loc, target, size, color, watts, spread=None):
    L = bpy.data.lights.new(name, 'AREA'); L.shape = 'DISK'; L.size = size; L.color = color; L.energy = watts
    if spread is not None: L.spread = math.radians(spread)
    o = bpy.data.objects.new(name, L); bpy.context.scene.collection.objects.link(o)
    o.location = loc; look_at(o, target)
    return o

def build(samples=96, engine='CYCLES', scale=1.0, device='CPU'):
    sc = bpy.context.scene
    for o in [o for o in bpy.data.objects if o.type in ('CAMERA', 'LIGHT')]: bpy.data.objects.remove(o, do_unlink=True)
    cam = bpy.data.cameras.new('CAM'); co = bpy.data.objects.new('CAM', cam); sc.collection.objects.link(co)
    co.location = (0, -D0, EYE); co.rotation_euler = (math.radians(90), 0, 0)
    cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36
    cam.lens = 36 * (PX_M * D0) / RES[0]
    cam.shift_x = 0; cam.shift_y = ((Z0 + Z1) / 2 - EYE) * PX_M / RES[0]
    cam.clip_start = 0.05; cam.clip_end = 60
    sc.camera = co
    r = sc.render
    r.resolution_x, r.resolution_y = RES; r.resolution_percentage = round(100 * scale)
    r.film_transparent = True
    try: r.image_settings.media_type = 'IMAGE'      # (Blender 5: a file saved for video has no still formats until this is set)
    except Exception: pass
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '8'; r.image_settings.compression = 30
    sc.view_settings.view_transform = 'AgX'
    try: sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        try: sc.view_settings.look = 'Medium High Contrast'
        except Exception: pass
    sc.view_settings.exposure = 0; sc.view_settings.gamma = 1
    r.engine = engine
    if engine == 'CYCLES':
        c = sc.cycles
        c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
        c.use_denoising = True
        try: c.denoiser = 'OPENIMAGEDENOISE'
        except Exception: pass
        c.max_bounces = 6; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 4; c.transparent_max_bounces = 8
        c.caustics_reflective = False; c.caustics_refractive = False
        c.pixel_filter_type = 'BLACKMAN_HARRIS'; c.filter_width = 1.5
        c.seed = 7; c.use_animated_seed = False
        c.device = 'GPU' if device != 'CPU' else 'CPU'
        if device != 'CPU':
            p = bpy.context.preferences.addons['cycles'].preferences
            p.compute_device_type = device; p.get_devices()
            for d in p.devices: d.use = d.type == device
        r.threads_mode = 'AUTO'
        r.use_persistent_data = True
    # ---- the world: a dim night blue (it fills the shadows; it is never the picture — the film is transparent)
    w = bpy.data.worlds.new('NIGHT'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = (0.04, 0.06, 0.20, 1); bg.inputs[1].default_value = 0.35
    # ---- the lights (the guest stands at the origin, facing −Y: the camera's side)
    area('KEY', (0.5, -D0 - 0.9, 2.0), (0, 0, 1.15), 1.4, (1.0, 0.60, 0.30), 125)             # the door's warm spill, from behind us
    area('FILL', (-0.9, -D0 - 0.4, 0.6), (0, 0, 0.9), 1.2, (1.0, 0.66, 0.42), 22)               # … bounced up off the wet step
    area('RIM-M', (-1.7, 1.25, 1.85), (0, 0, 1.2), 0.7, (1.0, 0.05, 0.55), 1100, 100)           # MAGENTA, from behind on one side
    area('RIM-C', (1.7, 1.25, 1.65), (0, 0, 1.2), 0.7, (0.03, 0.72, 1.0), 1100, 100)            # CYAN, from behind on the other
    area('TOP', (0, 0.9, 3.2), (0, 0, 1.4), 1.4, (0.30, 0.25, 0.9), 90)                         # the street's violet from above
    bpy.context.view_layer.update()
    return co


def project(p):
    """a world point → (x px, y px, scale) in the sprite's frame: the same pinhole as the camera above (checked by render_guest.py)"""
    d = p[1] + D0
    k = D0 / d
    return ((FRAME_X + p[0] * k) * PX_M, (Z1 - (EYE + (p[2] - EYE) * k)) * PX_M, k)
GROUND = (FRAME_X * PX_M, Z1 * PX_M)     # where the guest's own origin (the ground under them) lands
