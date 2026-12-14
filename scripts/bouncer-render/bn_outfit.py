# THE BOUNCER — B2a THE RENDER RIG: THE FOUR OUTFITS (JACKET NIGHT's props) as OUTFIT MATERIALS (docs/bouncer.md "THE OUTFITS").
#   LEATHER JACKET (ambientCG Leather026, CC0 — its normal map) · HOODIE · HAWAIIAN SHIRT (Grok's seamless print) · TRACKSUIT (its
#   stripes drawn here). No new geometry: an outfit is PAINTED over the guest's own torso + sleeves — every material they wear there is
#   mixed with the outfit's by a mask written on the mesh (how much a vertex follows the spine / shoulder / arm bones), and the
#   pattern is laid out in the REST pose (a second attribute), so it rides the body in every pose. A material swap, as the brief asks.
import bpy, os, re
import bn_common as C

SKIP = re.compile(r'hair|scalp|eye|teeth|gums|tongue|brow|lash|dot|highlight|cornea|earring|watch|bracelet|necklace|chain|scarf|kerchief|hat|shades', re.I)
TORSO = ('Spine', 'Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder')
UPPER = ('LeftArm', 'RightArm'); FORE = ('LeftForeArm', 'RightForeArm')

def prepare(rig):
    """write the masks + the rest position on every body mesh (once a guest) → the guest's own numbers for the patterns"""
    jt = lambda n: next(b for b in rig.data.bones if b.name.endswith(':' + n) or b.name == n).head_local
    hipz = jt('Hips').z - 0.015
    P = {'neck': jt('Neck').z, 'waist': hipz, 'sh': abs(jt('RightArm').x), 'army': jt('RightArm').y, 'armz': jt('RightArm').z, 'yc': jt('Spine2').y,
         'elbow': abs(jt('RightForeArm').x)}
    objs = []
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.name.startswith('G-') or SKIP.search(o.name) or o.hide_render: continue
        me = o.data; idx = {g.index: g.name.split(':')[-1] for g in o.vertex_groups}
        la = me.attributes.get('of_long') or me.attributes.new('of_long', 'FLOAT', 'POINT')
        sa = me.attributes.get('of_short') or me.attributes.new('of_short', 'FLOAT', 'POINT')
        ra = me.attributes.get('of_rest') or me.attributes.new('of_rest', 'FLOAT_VECTOR', 'POINT')
        any_ = False
        cutx = P['sh'] + (P['elbow'] - P['sh']) * 0.62          # a short sleeve ends here
        for v in me.vertices:
            t = u = f = 0.0
            for g in v.groups:
                n = idx.get(g.group)
                if n in TORSO or (n == 'Hips' and v.co.z > hipz): t += g.weight      # (down to the belt line)
                elif n in UPPER: u += g.weight
                elif n in FORE: f += g.weight
            la.data[v.index].value = min(1.0, t + u + f)
            sa.data[v.index].value = min(1.0, t + (u + f if abs(v.co.x) < cutx else 0.0))
            ra.data[v.index].vector = v.co
            any_ = any_ or (t + u + f) > 0.5
        if any_: objs.append(o)
    return P, objs

class N:
    """a few shader-math nodes in one line each"""
    def __init__(self, nt): self.nt = nt
    def m(self, op, a, b=None):
        n = self.nt.nodes.new('ShaderNodeMath'); n.operation = op
        for i, x in enumerate((a, b)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: self.nt.links.new(x, n.inputs[i])
        return n.outputs[0]
    lt = lambda s, a, b: s.m('LESS_THAN', a, b)
    gt = lambda s, a, b: s.m('GREATER_THAN', a, b)
    mul = lambda s, a, b: s.m('MULTIPLY', a, b)
    sub = lambda s, a, b: s.m('SUBTRACT', a, b)
    mx = lambda s, a, b: s.m('MAXIMUM', a, b)
    ab = lambda s, a: s.m('ABSOLUTE', a)
    def band(s, v, lo, hi): return s.mul(s.gt(v, lo), s.lt(v, hi))
    def mix(s, fac, a, b):
        n = s.nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'
        s.nt.links.new(fac, n.inputs[0])
        for i, x in ((6, a), (7, b)):
            if isinstance(x, tuple): n.inputs[i].default_value = (*x, 1)
            else: s.nt.links.new(x, n.inputs[i])
        return n.outputs[2]

def outfit_nodes(nt, kind, P):
    """the outfit's own shader in a material's tree → (its BSDF output, the mask attribute's name)"""
    n = N(nt)
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'of_rest'
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(at.outputs['Vector'], sep.inputs[0])
    x, y, z = sep.outputs
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    front = n.lt(y, P['yc'])
    ax = n.ab(x)
    mask = 'of_long'
    if kind == 'leather':
        # a BIKER's jacket: the zip runs on a slant from the hip to the shoulder, a pale collar band at the neck — shape tells (the
        # hoodie's cords and the tracksuit's zip are upright: the fresh-eyes review could only tell the tops apart by colour)
        slant = n.sub(x, n.mul(n.sub(z, P['waist'] + 0.12), 0.38))
        zip_ = n.mul(n.lt(n.ab(slant), 0.012), front)
        # (B2a's pale collar band across the shoulders is gone: on the sheet it read as the guest's own white top showing through)
        col = n.mix(zip_, (0.012, 0.012, 0.016), (0.80, 0.80, 0.86))
        nt.links.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.30
        nt.links.new(zip_, b.inputs['Metallic'])
        tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.join(C.WORK, 'tex', 'Leather026_2K-JPG_NormalGL.jpg'), check_existing=True)
        tex.image.colorspace_settings.name = 'Non-Color'; tex.projection = 'BOX'; tex.projection_blend = 0.2
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3.5, 3.5, 3.5)
        nt.links.new(at.outputs['Vector'], mp.inputs[0]); nt.links.new(mp.outputs[0], tex.inputs[0])
        nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 0.7
        nt.links.new(tex.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
        b.inputs['Coat Weight'].default_value = 0.4
    elif kind == 'hoodie':
        pocket = n.mul(n.mul(n.lt(ax, 0.13), n.band(z, P['waist'] + 0.02, P['waist'] + 0.15)), front)
        cords = n.mul(n.mul(n.lt(n.ab(n.sub(ax, 0.034)), 0.007), n.band(z, P['neck'] - 0.21, P['neck'] - 0.02)), front)
        col = n.mix(pocket, (0.0, 0.50, 0.42), (0.0, 0.26, 0.24))
        col = n.mix(cords, col, (0.95, 0.95, 0.95))
        nt.links.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.95
        b.inputs['Sheen Weight'].default_value = 0.6
    elif kind == 'hawaiian':
        mask = 'of_short'
        tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.join(C.SRC, 'scene', 'patterns', 'hawaiian-print@2x.png'), check_existing=True)
        cmb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(x, cmb.inputs[0]); nt.links.new(z, cmb.inputs[1])
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.6, 2.6, 2.6)
        nt.links.new(cmb.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], tex.inputs[0])
        placket = n.mul(n.lt(ax, 0.012), front)
        col = n.mix(placket, tex.outputs['Color'], (0.95, 0.90, 0.75))
        nt.links.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.75
    elif kind == 'tracksuit':
        ay = n.ab(n.sub(y, P['army']))
        on_arm = n.mul(n.gt(ax, P['sh'] + 0.02), n.gt(z, P['armz'] - 0.01))
        on_arm = n.mul(n.gt(ax, P['sh'] - 0.03), n.gt(z, P['armz'] + 0.002))
        stripes = n.mul(on_arm, n.lt(ay, 0.034))      # ONE wide white band along the top of each sleeve, from the shoulder (thin stripes vanished on three guests)
        zip_ = n.mul(n.lt(ax, 0.008), front)
        hem = n.band(z, P['waist'] - 0.01, P['waist'] + 0.045)
        white = n.mx(n.mx(stripes, zip_), hem)
        col = n.mix(white, (0.0, 0.07, 0.80), (0.95, 0.95, 0.95))
        nt.links.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.42
    return b.outputs[0], mask

_saved = []
def wear(kind, P, objs, matte=False):
    """mix the outfit into every material the masked meshes use (un-done by strip()). `matte` = THE GARMENT'S MATTE (B2a-FIX 1):
    the outfit's part is plain white light, everything else a holdout — the picture's alpha is then exactly the garment, as the
    camera sees it (a hand in front of the chest cuts it). The pack lays the outfit on OPAQUE through this matte: B2a kept "what
    changed against the plain frame", and where a mint hoodie was near the cream of the jumper under it, the jumper showed through."""
    strip()
    done = set()
    for o in objs:
        for s in o.material_slots:
            m = s.material
            if not m or m.name in done or not m.use_nodes: continue
            done.add(m.name)
            nt = m.node_tree
            out = next((x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL' and x.is_active_output), None)
            if not out or not out.inputs['Surface'].is_linked: continue
            src = out.inputs['Surface'].links[0].from_socket
            before = set(nt.nodes)
            sh, mask = outfit_nodes(nt, kind, P)
            ma = nt.nodes.new('ShaderNodeAttribute'); ma.attribute_name = mask
            fac = N(nt).gt(ma.outputs['Fac'], 0.5)
            mix = nt.nodes.new('ShaderNodeMixShader')
            if matte:
                em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1, 1, 1, 1); em.inputs['Strength'].default_value = 1.0
                ho = nt.nodes.new('ShaderNodeHoldout')
                nt.links.new(fac, mix.inputs[0]); nt.links.new(ho.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2])
            else:
                nt.links.new(fac, mix.inputs[0]); nt.links.new(src, mix.inputs[1]); nt.links.new(sh, mix.inputs[2])
            nt.links.new(mix.outputs[0], out.inputs['Surface'])
            _saved.append((m, out, src, [x for x in nt.nodes if x not in before]))

def strip():
    for m, out, src, new in _saved:
        m.node_tree.links.new(src, out.inputs['Surface'])
        for x in new: m.node_tree.nodes.remove(x)
    _saved.clear()

def hood(rig, P):
    """THE HOODIE'S HOOD, down: a soft roll behind the neck that stands out on both sides of it — the hoodie's shape tell"""
    import bn_props as PR
    g = rig.scale[0]
    m = PR.mat('hood', (0.0, 0.50, 0.42), 0.95)
    parts = [PR.torus('hood', 0.085 * g, 0.050 * g, (0, (P['yc'] + 0.055) * g, (P['neck'] + 0.035) * g), (0.30, 0, 0), m, (1.35, 1.0, 1.0)),
             PR.sphere('hood-b', 0.085 * g, (0, (P['yc'] + 0.11) * g, (P['neck'] - 0.03) * g), m, (1.25, 0.7, 1.1))]
    o = PR.join('HOOD', parts)
    PR.hang(o, rig, 'Spine2')
    return o

OUTFITS = ['leather', 'hoodie', 'hawaiian', 'tracksuit']
