# BREACH — P1 THE TERMINAL PICTURE: THE SCENE (docs/breach.md "THE RENDER RIG") — run by BLENDER, headless:
#   blender -b --factory-startup --disable-autoexec --python br_scene.py -- <state> <pct> <samples> <out.png> [border=x0,y0,x1,y1] [blend=<file>]
#   <state> = off | lit0 … lit5 | empty (the monitor on, no text).  The machine is the owner's approved mock-up's (its scene.py: the same
#   outline, layout, camera, colours and light directions) FINISHED: scanned steel / rust / stone / rubber instead of noise, the six
#   symbols as REAL carved reliefs under thick refracting glass, the etched signs back on their strips, a patch, a crack, grime, wires.
#   ONE RULE: the camera, the geometry and the seed are the same in every state — ONLY THE LIGHT CHANGES (the frames are cross-faded).
import bpy, bmesh, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import br_common as C
C.deps('blender')
import numpy as np
from mathutils import Vector
from shapely.geometry import Polygon, LineString, Point, box
from shapely.affinity import rotate, scale, translate
from shapely.ops import unary_union

A = sys.argv[sys.argv.index('--') + 1:]
STATE, PCT, SPP, OUTFILE = A[0], int(A[1]), int(A[2]), A[3]
OPT = dict(a.split('=', 1) for a in A[4:] if '=' in a)
assert STATE in C.STATES + C.ROOM + ['all'], STATE          # (all = every key lit at once: a tuning frame, never shipped)
# P3b — THE ROOM's states (C.ROOM): the etched signs lit · the cables' glow · the carved eye opening (EYE_T: how far, 0 = the stone eye)
SIGNS = STATE == 'signs'; CABLES = STATE == 'cables'; EYE_T = C.EYE_OPEN[int(STATE[3:]) - 1] if STATE.startswith('eye') else 0.0
GLOW_COL = (.16, 1.0, .40)                         # the machine's own light (the tube's mint green): the signs + the cables wake in it
LIT = int(STATE[3:]) if STATE.startswith('lit') else -1
if STATE == 'all': LIT = -2
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; D = bpy.data
def link(o): sc.collection.objects.link(o); return o
random.seed(4)
METAL = []                    # what a lit key's SPILL may fall on (the metal + the cables — never a neighbour's glass, symbol or backing)

# =============================================================================================== node helpers
def mat(n):
    m = D.materials.new(n); m.use_nodes = True; nt = m.node_tree
    return m, nt, next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
def N(nt, t, **k):
    n = nt.nodes.new(t)
    for a, v in k.items():
        if a[0] == 'i' and a[1:].isdigit(): n.inputs[int(a[1:])].default_value = v
        else: setattr(n, a, v)
    return n
def pos(nt): return N(nt, 'ShaderNodeNewGeometry').outputs['Position']
def image(path, cs='Non-Color'):
    im = D.images.load(path, check_existing=True); im.colorspace_settings.name = cs; return im
def tex(nt, path, T, cs='Non-Color', rot=0.0, off=(0.0, 0.0), box_=False, vec=None):
    """a scan laid FLAT on the world's XY (every face we see looks at the camera), T units a tile"""
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / T, 1 / T, 1 / T); mp.inputs['Rotation'].default_value = (0, 0, rot); mp.inputs['Location'].default_value = (off[0], off[1], 0)
    t = N(nt, 'ShaderNodeTexImage'); t.image = image(path, cs)
    if box_: t.projection = 'BOX'; t.projection_blend = 0.3
    nt.links.new(vec or pos(nt), mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0]); return t.outputs[0]
def mapimg(nt, name):
    """one of br_maps.py's pictures, pinned to the machine (the map covers x +-5, y +-10.8333)"""
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Location'].default_value = (.5, .5, 0); mp.inputs['Scale'].default_value = (C.MAP_S / C.MAP_W, C.MAP_S / C.MAP_H, 0)
    t = N(nt, 'ShaderNodeTexImage', extension='CLIP'); t.image = image(C.MAPS + '/' + name)
    nt.links.new(pos(nt), mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0]); return t.outputs[0]
def noise(nt, s, d=6, sx=(1, 1, 1)):
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = sx
    n = N(nt, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = d
    nt.links.new(pos(nt), mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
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
def tilt(nt, nor_col, k):
    """a scan's GL normal map as a lean in the world's X + Y (exact on every face that looks up at the camera)"""
    m = N(nt, 'ShaderNodeVectorMath', operation='MULTIPLY_ADD'); nt.links.new(nor_col, m.inputs[0]); m.inputs[1].default_value = (2, 2, 2); m.inputs[2].default_value = (-1, -1, -1)
    return V(nt, 'MULTIPLY', m.outputs[0], (k, k, 0))
def lean(nt, base, *tilts):
    v = base or N(nt, 'ShaderNodeNewGeometry').outputs['Normal']
    for t in tilts: v = V(nt, 'ADD', v, t)
    return V(nt, 'NORMALIZE', v)
def bump(nt, h, strength, dist, normal=None, invert=False):
    b = N(nt, 'ShaderNodeBump', invert=invert); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist
    nt.links.new(h, b.inputs['Height'])
    if normal: nt.links.new(normal, b.inputs['Normal'])
    return b.outputs[0]

PH = lambda a, k, e='jpg': f'{C.TEX}/{a}/{a}_{k}_2k.{e}'
ACG = lambda a, k: f'{C.TEX}/{a}/{a}_2K-JPG_{k}.jpg'

# =============================================================================================== the materials
SIGN_E = float(OPT.get('signe', 5.5))
def steel(name, tint, rust=0.5, marks=True, wear=.06, dirt=.75, T=6.5, rot=0.0, off=(0, 0), paintk=1.0):
    """heavy scratched steel (Poly Haven blue_metal_plate, its colour dropped: only its scratches, stains + sheen are kept) breaking into
       rust (rusty_metal_04) in patches whose torn edges are the scan's own; worn bright on its edges, dirt in its corners, the drips"""
    m, nt, b = mat(name); L = nt.links.new
    a_l = bw(nt, tex(nt, PH('blue_metal_plate', 'diff'), T, 'sRGB', rot, off)); a_r = tex(nt, PH('blue_metal_plate', 'rough'), T, rot=rot, off=off); a_n = tex(nt, PH('blue_metal_plate', 'nor_gl'), T, rot=rot, off=off)
    Tr = T * .62
    r_c = tex(nt, PH('rusty_metal_04', 'diff'), Tr, 'sRGB', rot + .4, off); r_r = tex(nt, PH('rusty_metal_04', 'rough'), Tr, rot=rot + .4, off=off)
    r_n = tex(nt, PH('rusty_metal_04', 'nor_gl'), Tr, rot=rot + .4, off=off); r_m = tex(nt, PH('rusty_metal_04', 'metal'), Tr, rot=rot + .4, off=off)
    fine = noise(nt, 9, 6)
    col = V(nt, 'SCALE', tint, s=M(nt, 'MULTIPLY_ADD', a_l, 16.0, .33))                                         # the steel: the tint x the scan's own light + dark
    scr = M(nt, 'MAXIMUM', ramp(nt, noise(nt, 5, 3, (.25, 7, 1)), .665, .70), ramp(nt, noise(nt, 6, 3, (8, .3, 1)), .685, .72))
    col = mix(nt, M(nt, 'MULTIPLY', scr, .40), col, (.42, .44, .47, 1))                                        # a few long bright scratches (the mock-up's)
    grime = mapimg(nt, 'grime.png')
    patch = ramp(nt, noise(nt, .62, 9), .60 - rust * .22, .74 - rust * .22)
    rm = ramp(nt, M(nt, 'ADD', M(nt, 'MULTIPLY', patch, .62), M(nt, 'MULTIPLY', M(nt, 'SUBTRACT', 1, r_m), .50)), .60, .74)
    rm = M(nt, 'MAXIMUM', rm, M(nt, 'MULTIPLY', ramp(nt, grime, .62, 1.0), M(nt, 'SUBTRACT', .55, r_m)), clamp=True)   # rust follows the drips
    rm = M(nt, 'MULTIPLY', rm, M(nt, 'SUBTRACT', 1, mapimg(nt, 'grime-norust.png'), clamp=True))                      # P3b: … but not the ones under the monitor (no patch of rust there either): dirt, never dark red smears
    if marks: rm = M(nt, 'MULTIPLY', rm, M(nt, 'SUBTRACT', 1, M(nt, 'MULTIPLY', mapimg(nt, 'clean.png'), .88)))     # the signs' ground is kept clean
    rm = M(nt, 'MULTIPLY', rm, ramp(nt, M(nt, 'SUBTRACT', 1, r_m), .30, .72))                                    # RUST, not flaking paint: the scan's pale paint chips stay steel (they read pink under the magenta lamp)
    rustc = mix(nt, .52, V(nt, 'SCALE', mix(nt, .35, r_c, V(nt, 'SCALE', (1, 1, 1), s=bw(nt, r_c))), s=2.3), V(nt, 'SCALE', (.17, .055, .018), s=M(nt, 'MULTIPLY_ADD', bw(nt, r_c), 14.0, .35)))   # the scan's rust, lifted toward the mock-up's orange
    # P2 — THE RUST UNDER THE MAGENTA LAMP warm orange-brown, never dark crimson: that lamp (1, .12, .55) gives almost no green, so on
    # the right a rust with blue in it reads crimson. There it is yellower (more green, almost no blue) and a little brighter
    sx = N(nt, 'ShaderNodeSeparateXYZ'); L(pos(nt), sx.inputs[0])
    rustc = mix(nt, ramp(nt, sx.outputs['X'], .9, 4.3), rustc, mix(nt, 1.0, rustc, (1.30, 1.55, .30, 1), 'MULTIPLY'))
    col = mix(nt, rm, col, rustc)
    g = N(nt, 'ShaderNodeNewGeometry')
    bv = N(nt, 'ShaderNodeBevel', samples=6); bv.inputs[0].default_value = wear                                 # the edges, rubbed back to bright metal
    e = M(nt, 'MULTIPLY', ramp(nt, V(nt, 'DOT_PRODUCT', bv.outputs[0], g.outputs['Normal']), .87, .995, (1, 1, 1, 1), (0, 0, 0, 1)), ramp(nt, fine, .36, .55))
    col = mix(nt, e, col, (.60, .58, .54, 1))
    nrm = lean(nt, None, V(nt, 'SCALE', tilt(nt, a_n, .55), s=M(nt, 'SUBTRACT', 1, rm)), V(nt, 'SCALE', tilt(nt, r_n, 1.5), s=rm))
    nrm = bump(nt, fine, .10, .04, nrm)
    rough = mix(nt, rm, ramp(nt, a_r, .15, .70, (.26,) * 3 + (1,), (.58,) * 3 + (1,)), ramp(nt, r_r, .2, .9, (.62,) * 3 + (1,), (.92,) * 3 + (1,)))
    metal = M(nt, 'SUBTRACT', .90, M(nt, 'MULTIPLY', rm, .72))
    if marks:
        # P2 — THE SIGNS WORN INTO THE METAL (never printed): the cut (worn shallow in places), dirt packed into most of its floor, and
        # its EDGE rubbed bright by years of thumbs — a dark groove with a polished lip reads cut-in at phone size, a pale line reads ink
        t = mapimg(nt, 'etch.png'); lip = mapimg(nt, 'etch-lip.png'); dg = mapimg(nt, 'etch-dirt.png')
        col = mix(nt, M(nt, 'MULTIPLY', t, .78), col, (.56, .54, .50, 1))                                            # the cut's bare chalky floor …
        col = mix(nt, M(nt, 'MULTIPLY', dg, .62), col, (.040, .032, .024, 1))                                        # … mostly packed with old grime
        col = mix(nt, M(nt, 'MULTIPLY', lip, .92), col, (.74, .72, .68, 1))                                         # the rubbed edge: bright bare steel
        nrm = bump(nt, t, .95, .07, nrm, invert=True)
        rough = mix(nt, M(nt, 'MULTIPLY', lip, .8), rough, (.16, .16, .16, 1))                                       # polished where it is rubbed
        metal = M(nt, 'MULTIPLY', metal, M(nt, 'SUBTRACT', 1, M(nt, 'MULTIPLY', M(nt, 'SUBTRACT', t, M(nt, 'MULTIPLY', dg, .8)), .85, clamp=True)))   # the chalky floor takes ANY light (the right-hand strip is in shadow)
        metal = M(nt, 'MAXIMUM', metal, M(nt, 'MULTIPLY', lip, .95))
        b.inputs['Emission Color'].default_value = (.62, .62, .58, 1); L(M(nt, 'ADD', M(nt, 'MULTIPLY', lip, .032), M(nt, 'MULTIPLY', t, .010)), b.inputs['Emission Strength'])   # and it never quite goes out
        if SIGNS:      # P3b — THE SIGNS LIT: the cut burns in the machine's green (its packed dirt dims it in places), the rubbed lip catches it
            b.inputs['Emission Color'].default_value = GLOW_COL + (1,)
            L(M(nt, 'ADD', M(nt, 'MULTIPLY', M(nt, 'MULTIPLY', t, M(nt, 'SUBTRACT', 1, M(nt, 'MULTIPLY', dg, .45))), SIGN_E), M(nt, 'MULTIPLY', lip, SIGN_E * .22)), b.inputs['Emission Strength'])
        p = M(nt, 'MULTIPLY', M(nt, 'MULTIPLY', mapimg(nt, 'paint.png'), .78 * paintk), M(nt, 'SUBTRACT', 1, M(nt, 'MULTIPLY', rm, .55))); col = mix(nt, p, col, (.56, .56, .51, 1)); rough = mix(nt, p, rough, (.7, .7, .7, 1))
        k = mapimg(nt, 'crack.png'); nrm = bump(nt, mapimg(nt, 'crack-lip.png'), .10, .10, nrm)                     # the steel is LIFTED along the split …
        col = mix(nt, ramp(nt, k, .08, .5), col, (.004, .004, .004, 1)); nrm = bump(nt, k, 1.0, .14, nrm, invert=True)   # … and the split itself is deep + black
    ao = N(nt, 'ShaderNodeAmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .42                # dirt gathers where two faces meet
    d = M(nt, 'MULTIPLY', ramp(nt, ao.outputs['AO'], .30, .80, (1, 1, 1, 1), (0, 0, 0, 1)), dirt)
    d = M(nt, 'MAXIMUM', d, M(nt, 'MULTIPLY', grime, .80), clamp=True)
    col = mix(nt, d, col, (.022, .016, .011, 1)); rough = mix(nt, d, rough, (.85, .85, .85, 1)); metal = M(nt, 'MULTIPLY', metal, M(nt, 'SUBTRACT', 1, M(nt, 'MULTIPLY', d, .7)))
    L(col, b.inputs['Base Color']); L(nrm, b.inputs['Normal']); L(rough, b.inputs['Roughness']); L(metal, b.inputs['Metallic']); return m
def plain(n, col, rough=.5, met=0, em=None, es=0, coat=0):
    m, nt, b = mat(n); b.inputs['Base Color'].default_value = col + (1,); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = met; b.inputs['Coat Weight'].default_value = coat
    if em: b.inputs['Emission Color'].default_value = em + (1,); b.inputs['Emission Strength'].default_value = es
    return m
CABLE_E = float(OPT.get('cablee', 5.0))
def rubber(n, col, T=1.6, glow=False):
    """old cable rubber (ambientCG Rubber004): its grain + its dull sheen, dust lying on the side that looks up"""
    m, nt, b = mat(n); L = nt.links.new
    r = tex(nt, ACG('Rubber004', 'Roughness'), T, box_=True); h = tex(nt, ACG('Rubber004', 'Displacement'), T, box_=True)
    g = N(nt, 'ShaderNodeNewGeometry'); s = N(nt, 'ShaderNodeSeparateXYZ'); L(g.outputs['Normal'], s.inputs[0])
    dust = M(nt, 'MULTIPLY', ramp(nt, s.outputs['Z'], .55, 1.0), ramp(nt, noise(nt, 2.2, 8), .35, .75))
    L(mix(nt, M(nt, 'MULTIPLY', dust, .55), col + (1,), (.085, .078, .068, 1)), b.inputs['Base Color'])
    L(mix(nt, dust, ramp(nt, r, .2, .9, (.30,) * 3 + (1,), (.62,) * 3 + (1,)), (.85, .85, .85, 1)), b.inputs['Roughness'])
    L(bump(nt, M(nt, 'ADD', h, M(nt, 'MULTIPLY', noise(nt, 1.3, 4, (1, 1, 1)), .6)), .35, .03), b.inputs['Normal']); b.inputs['Coat Weight'].default_value = .12; b.inputs['Coat Roughness'].default_value = .35
    if glow and CABLES:      # P3b — THE CABLES' GLOW: lengths of the machine's green light inside the black rubber (the page pulses the layer)
        # a thin VEIN of light along the side of each cable that faces us (a whole glowing cable read as a neon noodle, blotches as camouflage), in lengths that fade in and out
        gz = N(nt, 'ShaderNodeSeparateXYZ'); L(N(nt, 'ShaderNodeNewGeometry').outputs['Normal'], gz.inputs[0])
        v = M(nt, 'MULTIPLY', ramp(nt, gz.outputs['Z'], .945, .992), ramp(nt, noise(nt, .42, 1, (1, 1, 1)), .40, .62)); b.inputs['Emission Color'].default_value = GLOW_COL + (1,)
        L(M(nt, 'MULTIPLY', v, CABLE_E), b.inputs['Emission Strength'])
    return m
def copper(n):
    m, nt, b = mat(n); L = nt.links.new; v = noise(nt, 3.5, 10)
    L(mix(nt, ramp(nt, v, .52, .68), (.33, .13, .055, 1), (.10, .21, .16, 1)), b.inputs['Base Color'])            # verdigris in spots
    L(ramp(nt, v, .45, .7, (.34,) * 3 + (1,), (.8,) * 3 + (1,)), b.inputs['Roughness']); L(M(nt, 'SUBTRACT', 1, ramp(nt, v, .52, .68)), b.inputs['Metallic']); return m

BODY = steel('body', (.15, .16, .165), rust=.44)
PLATE = steel('plate', (.092, .099, .108), rust=.28, T=5.3, rot=1.5708, off=(.31, .17), dirt=.55)
BEZ = steel('bez', (.030, .033, .037), rust=.05, marks=False, T=4.0, rot=.6, off=(.5, .2))
COL = steel('collar', (.15, .155, .165), rust=.14, marks=False, wear=.07, dirt=.5, T=3.1, rot=2.2, off=(.13, .57))
SIGN_P = float(OPT.get('signp', 7.0))
PATCH = steel('patch', (.20, .19, .17), rust=.95, marks=False, wear=.04, T=2.4, rot=.9, off=(.7, .1), dirt=.9)
SCREW = plain('screw', (.30, .29, .27), .38, 1); BLACK = plain('black', (.004, .004, .005), .6)
RUB = rubber('rubber', (.012, .012, .013), glow=True); RUBR = rubber('rubred', (.10, .012, .008)); RUBY = rubber('rubyel', (.16, .12, .03)); RUBW = rubber('rubwht', (.20, .19, .17))
COPPER = copper('cop')

def glass(n, off, ground=False):
    """a THICK block of smoky glass. What is seen THROUGH it stays sharp (a clean refraction, IOR 1.5); the fingerprints, smears and
       hairline scratches (ambientCG Fingerprints009 / Smear004 / Scratches004) live in what it REFLECTS — so they never blur a symbol.
       Lights reach what lies under it (a shadow ray passes, tinted)."""
    m, nt, b = mat(n); L = nt.links.new; nt.nodes.remove(b)
    fp = tex(nt, ACG('Fingerprints009', 'Roughness'), 2.9, off=off, rot=off[0] * 7); sm = tex(nt, ACG('Smear004', 'Roughness'), 3.7, off=(off[1], off[0]), rot=off[1] * 5)
    sc_ = tex(nt, f'{C.TEX}/Scratches004/Scratches004_2K-JPG_Opacity.jpg', 3.3, off=off, rot=off[1] * 9)
    r = M(nt, 'ADD', M(nt, 'MULTIPLY', fp, .42), M(nt, 'MULTIPLY', sm, .30)); r = M(nt, 'ADD', M(nt, 'ADD', r, .02), M(nt, 'MULTIPLY', sc_, .35), clamp=True)
    rf = N(nt, 'ShaderNodeBsdfRefraction'); rf.inputs['Color'].default_value = (.66, .68, .72, 1); rf.inputs['Roughness'].default_value = .42 if ground else 0; rf.inputs['IOR'].default_value = 1.5
    gl = N(nt, 'ShaderNodeBsdfGlossy'); L(r, gl.inputs['Roughness'])
    if ground: gl.inputs['Roughness'].default_value = .40; nt.links.remove(gl.inputs['Roughness'].links[0])
    fr = N(nt, 'ShaderNodeFresnel'); fr.inputs['IOR'].default_value = 1.5; g1 = N(nt, 'ShaderNodeMixShader'); L(fr.outputs[0], g1.inputs[0]); L(rf.outputs[0], g1.inputs[1]); L(gl.outputs[0], g1.inputs[2])
    out = next(x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL'); lp = N(nt, 'ShaderNodeLightPath'); tr = N(nt, 'ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (.50, .52, .56, 1)
    ms = N(nt, 'ShaderNodeMixShader'); L(lp.outputs['Is Shadow Ray'], ms.inputs[0]); L(g1.outputs[0], ms.inputs[1]); L(tr.outputs[0], ms.inputs[2]); L(ms.outputs[0], out.inputs['Surface']); return m
FROST = plain('frost', (.50, .51, .53), .95)          # the block's four SIDES are ground matt: no mirror image of the symbol in them — dark when dark, the blaze's colour when lit
ARRIS = glass('arris', (.4, .4), ground=True)        # and its bevelled top edge is GROUND (as thick glass is): it catches light, it never shows a bent second picture of the symbol

# =============================================================================================== shapes (the mock-up's builders)
def shape(geom, z0, z1, m, bev=.04, res=3, metal=True):
    cu = D.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.resolution_u = 1
    g = geom.buffer(-bev, join_style=2) if bev else geom
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        if p.is_empty: continue
        for r in [p.exterior] + list(p.interiors):
            pts = list(r.coords)[:-1]; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
            for q, (x, y) in zip(s.points, pts): q.co = (x, y, 0, 1)
    cu.extrude = max((z1 - z0) / 2 - bev, .001); cu.bevel_depth = bev; cu.bevel_resolution = res
    o = link(D.objects.new('s', cu)); o.location.z = (z0 + z1) / 2; cu.materials.append(m)
    if metal: METAL.append(o)
    return o
def rr(cx, cy, hw, hh, r): return box(cx - hw + r, cy - hh + r, cx + hw - r, cy + hh - r).buffer(r, quad_segs=8)
def cable(pts, r, m=None):
    cu = D.curves.new('k', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.resolution_u = 24
    s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, c in zip(s.bezier_points, pts): p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.materials.append(m or RUB); o = link(D.objects.new('k', cu)); METAL.append(o); return o
def cyl(x, y, z0, z1, r, m, n=32, bev=.02): return shape(Point(x, y).buffer(r, quad_segs=n // 4), z0, z1, m, bev)
def screw(x, y, z, r=.15):
    a = random.random() * 3; slot = rotate(box(x - r, y - r * .16, x + r, y + r * .16), a, use_radians=True)
    cyl(x, y, z - .05, z + .03, r * 1.35, BLACK, bev=.005); shape(Point(x, y).buffer(r).difference(slot), z, z + .09, SCREW, .015)
def rivet(x, y, z, r=.085):
    me = D.meshes.new('rv'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=10, radius=r)
    for f in bm.faces: f.smooth = True
    bm.to_mesh(me); o = link(D.objects.new('rv', me)); o.location = (x, y, z); o.scale.z = .55; me.materials.append(SCREW); METAL.append(o)

# =============================================================================================== THE WALL: old carved stone, really cut
def wall():
    st = .034; xs = np.arange(-10.0, 10.001, st, dtype=np.float32); ys = np.arange(-13.2, 13.201, st, dtype=np.float32); X, Y = np.meshgrid(xs, ys)
    carve = np.load(C.MAPS + '/wall.npy'); disp = np.load(C.MAPS + '/wall-disp.npy')          # (br_maps.py writes both)
    def samp(a, u, v):      # bilinear, u right, v up, both 0..1 (wraps)
        h, w = a.shape[:2]; x = (u % 1) * (w - 1); y = ((1 - v) % 1) * (h - 1); x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); x1 = np.minimum(x0 + 1, w - 1); y1 = np.minimum(y0 + 1, h - 1); fx = x - x0; fy = y - y0
        return (a[y0, x0] * (1 - fx) + a[y0, x1] * fx) * (1 - fy) + (a[y1, x0] * (1 - fx) + a[y1, x1] * fx) * fy
    T = 9.5
    cu = np.clip(X * C.WALL_S / C.WALL_W + .5, 0, .9999); cv = np.clip(Y * C.WALL_S / C.WALL_H + .5, 0, .9999)
    Z = -3.6 + (samp(disp, X / T + .37, Y / T + .21) - .5) * .30 - samp(carve, cu, cv) * .17
    if EYE_T > 0:
        # P3b — THE CARVED EYE OPENS: the stone inside the almond parts along its middle — the lower lid drops all the way, the upper lifts
        # EYE_UP of its arc (hooded) — and the wall falls away there into the socket (a short bevel: the lids have a thickness)
        f = C.EYE_H * np.sin(np.pi * np.clip((X - (C.EYE_X - C.EYE_W)) / (2 * C.EYE_W), 0, 1)) ** .85
        dy = np.minimum(C.EYE_Y + f * EYE_T * C.EYE_UP - Y, Y - (C.EYE_Y - f * EYE_T)); dd = np.clip(dy / .10, 0, 1)
        Z = np.where(dy > 0, Z - .32 * dd - 2.6 * (dd >= 1), Z)
    ny, nx = X.shape; me = D.meshes.new('wall')
    me.vertices.add(nx * ny); me.vertices.foreach_set('co', np.dstack([X, Y, Z]).astype(np.float32).ravel())
    i = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None, :]).ravel(); q = np.column_stack([i, i + 1, i + 1 + nx, i + nx]).astype(np.int32)
    me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(len(q))
    me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(q), 4, np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
    me.update(); me.validate()
    m, nt, b = mat('wall'); L = nt.links.new; off = (.37, .21)
    c = tex(nt, PH('stone_wall_02', 'diff'), T, 'sRGB', off=off); r = tex(nt, PH('stone_wall_02', 'rough'), T, off=off); nn = tex(nt, PH('stone_wall_02', 'nor_gl'), T, off=off)
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Location'].default_value = (.5, .5, 0); mp.inputs['Scale'].default_value = (C.WALL_S / C.WALL_W, C.WALL_S / C.WALL_H, 0)
    t = N(nt, 'ShaderNodeTexImage', extension='CLIP'); t.image = image(C.MAPS + '/wall.png'); L(pos(nt), mp.inputs[0]); L(mp.outputs[0], t.inputs[0]); cut = t.outputs[0]
    damp = ramp(nt, noise(nt, .35, 8), .42, .66)                                                                  # where the stone is wet
    c = mix(nt, 1.0, c, (.62, .60, .56, 1), 'MULTIPLY'); c = mix(nt, M(nt, 'MULTIPLY', damp, .55), c, (.012, .013, .011, 1)); c = mix(nt, M(nt, 'MULTIPLY', cut, .85), c, (.004, .004, .003, 1))
    L(c, b.inputs['Base Color']); L(mix(nt, damp, ramp(nt, r, .2, .9, (.55,) * 3 + (1,), (.95,) * 3 + (1,)), (.22, .22, .22, 1)), b.inputs['Roughness'])
    L(lean(nt, None, tilt(nt, nn, 1.0)), b.inputs['Normal']); me.materials.append(m); link(D.objects.new('wall', me))
wall()
def eyeball():
    """P3b — what the lids part on: a wet dark eye behind the wall, its IRIS an amber fire (bright fibres round a black slit, a darker rim)
       P4a: looking STRAIGHT at the player, the slit crisp + black, the iris dimmer round it — glossy: it catches the room's light"""
    R = 2.4; cx, cy = C.EYE_X, C.EYE_Y + C.EYE_LOOK; me = D.meshes.new('eye'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=128, v_segments=64, radius=R)
    for f in bm.faces: f.smooth = True
    bm.to_mesh(me); o = link(D.objects.new('eye', me)); o.location = (cx, cy, -3.6 - .30 - R)
    m, nt, b = mat('eye'); L = nt.links.new; s = N(nt, 'ShaderNodeSeparateXYZ'); L(pos(nt), s.inputs[0])
    dx = M(nt, 'SUBTRACT', s.outputs['X'], cx); dy = M(nt, 'SUBTRACT', s.outputs['Y'], cy)
    r = M(nt, 'SQRT', M(nt, 'ADD', M(nt, 'MULTIPLY', dx, dx), M(nt, 'MULTIPLY', dy, dy)))
    ang = M(nt, 'ARCTAN2', dy, dx); cv_ = N(nt, 'ShaderNodeCombineXYZ'); L(M(nt, 'MULTIPLY', ang, 2.2), cv_.inputs[0]); L(M(nt, 'MULTIPLY', r, .35), cv_.inputs[1])
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 7.0; nz.inputs['Detail'].default_value = 3; L(cv_.outputs[0], nz.inputs['Vector'])
    fib = ramp(nt, nz.outputs[0], .34, .72)
    RI = C.EYE_IRIS; iris = ramp(nt, r, RI - .05, RI, (1, 1, 1, 1), (0, 0, 0, 1))
    pe = M(nt, 'SQRT', M(nt, 'ADD', M(nt, 'POWER', M(nt, 'DIVIDE', dx, C.EYE_PUPIL[0]), 2), M(nt, 'POWER', M(nt, 'DIVIDE', dy, C.EYE_PUPIL[1]), 2)))
    pup = ramp(nt, pe, .95, 1.0)                                                                  # 0 in the slit (P4a: a CRISP edge — P3b's soft .86 ramp let the glow in)
    collar = ramp(nt, pe, 1.0, 2.2, (C.EYE_COLLAR,) * 3 + (1,), (1, 1, 1, 1))                     # P4a — dimmer right round the slit: the pupil stays the darkest thing in the eye
    rim = ramp(nt, r, RI * .72, RI, (1, 1, 1, 1), (.30, .30, .30, 1))                                # the iris's darker rim
    col = mix(nt, ramp(nt, r, .12, RI * .95), (1.0, .50, .05, 1), (.95, .16, .012, 1))
    L(col, b.inputs['Emission Color'])
    L(M(nt, 'MULTIPLY', M(nt, 'MULTIPLY', M(nt, 'MULTIPLY', M(nt, 'MULTIPLY', iris, pup), collar), rim), M(nt, 'MULTIPLY_ADD', fib, EYE_E * .85, EYE_E * .30)), b.inputs['Emission Strength'])
    b.inputs['Base Color'].default_value = (.002, .002, .002, 1); b.inputs['Roughness'].default_value = .06; b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = .11      # (a soft catch-light: the key lamp is a square · P4a: the eye's own surface near-black — without the amber lamp on it the green tube lamp tinted it)
    me.materials.append(m)
    # its light on the lids + the stone round it (the wall alone takes it)
    l = D.lights.new('eyel', 'POINT'); l.color = (1.0, .42, .06); l.energy = 520 * EYE_T; l.shadow_soft_size = .5; lo = link(D.objects.new('eyel', l)); lo.location = (cx, cy - .1, -3.05); lo.visible_camera = False
    # (P4a: the WALL alone — P3b let the eye take it too, and its glossy coat mirrored the lamp as a white orb over the pupil)
    cc = D.collections.new('eyel'); cc.objects.link(D.objects['wall']); lo.light_linking.receiver_collection = cc
EYE_E = float(OPT.get('eyee', 3.0))
if EYE_T > 0: eyeball()

# =============================================================================================== THE BODY (the mock-up's outline, one chip out of its top edge)
body = Polygon([(-4.72, -9.35), (-4.2, -9.95), (4.2, -9.95), (4.72, -9.35), (4.72, -.5), (4.45, -.1), (4.45, 7.15), (3.65, 8.0), (2.6, 8.0), (2.25, 8.38), (-1.0, 8.38), (-1.35, 8.0), (-3.4, 8.0), (-4.45, 6.9), (-4.45, -.1), (-4.72, -.5)])
chip = Polygon([(.40, 8.50), (.47, 8.33), (.56, 8.20), (.63, 8.31), (.76, 8.50)])
shape(body.difference(chip), -3, 0, BODY, .09, 4)
for sx in (-1, 1):   # side lugs / pipes
    shape(box(min(sx * 4.4, sx * 4.85), 2.2, max(sx * 4.4, sx * 4.85), 5.9), -2.2, -.5, PLATE, .05)
    cable([(sx * 4.88, 6.6, -.9), (sx * 4.88, 3, -.9), (sx * 4.88, .2, -.9)], .12, COPPER)
CX, CY, HW, HH = C.CX, C.CY, C.HW, C.HH
bez = translate(Polygon([(-HW, -HH + .5), (-HW + .5, -HH), (HW - .5, -HH), (HW, -HH + .5), (HW, HH - .5), (HW - .5, HH), (-HW + .5, HH), (-HW, HH - .5)]), CX, CY)
def sup(hw, hh, n=5, k=96): return Polygon([(CX + hw * math.copysign(abs(math.cos(a)) ** (2 / n), math.cos(a)), CY + hh * math.copysign(abs(math.sin(a)) ** (2 / n), math.sin(a))) for a in [2 * math.pi * i / k for i in range(k)]])
shape(bez.difference(sup(3.30, 2.60)), 0, .75, BODY, .09, 4); shape(sup(3.36, 2.66).difference(sup(3.08, 2.38)), -.1, .52, BEZ, .10, 5)
for sx in (-1, 1):
    for sy in (-1, 1): screw(CX + sx * 3.33, CY + sy * 2.63, .75, .11)
# the tube's glass
me = D.meshes.new('crt'); bm = bmesh.new(); nx, ny = 48, 36; uv = bm.loops.layers.uv.new('u')
Vt = [[bm.verts.new((CX + 3.2 * (2 * i / nx - 1), CY + 2.5 * (2 * j / ny - 1), .34 - .22 * ((2 * i / nx - 1) ** 2 + (2 * j / ny - 1) ** 2) * .6)) for i in range(nx + 1)] for j in range(ny + 1)]
for j in range(ny):
    for i in range(nx):
        f = bm.faces.new((Vt[j][i], Vt[j][i + 1], Vt[j + 1][i + 1], Vt[j + 1][i])); f.smooth = True
        for l, (a, q) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uv].uv = (a / nx, q / ny)
bm.to_mesh(me); link(D.objects.new('crt', me)); m, nt, b = mat('crt')
t = N(nt, 'ShaderNodeTexImage'); t.image = image(C.MAPS + ('/crt-empty.png' if STATE == 'empty' else '/crt.png'), 'sRGB'); nt.links.new(t.outputs[0], b.inputs['Emission Color'])
b.inputs['Emission Strength'].default_value = 2.2; b.inputs['Base Color'].default_value = (.004, .012, .008, 1); b.inputs['Coat Weight'].default_value = .6
nt.links.new(M(nt, 'ADD', M(nt, 'MULTIPLY', tex(nt, ACG('Smear004', 'Roughness'), 5.0, off=(.3, .6)), .30), .07), b.inputs['Roughness']); me.materials.append(m)
# the top strip: vents + the red lamp
for i in range(9): shape(box(-2.9 + i * .30, 7.32, -2.78 + i * .30, 7.80), -.02, .03, BLACK, .01)
shape(Point(3.2, 7.55).buffer(.25).difference(Point(3.2, 7.55).buffer(.16)), 0, .16, COL, .03); cyl(3.2, 7.55, 0, .17, .15, plain('lamp', (.3, 0, 0), .2, em=(1, .02, .01), es=4), bev=.06)
for p in ((4.1, 7.1), (-4.1, .28), (4.1, .0)): screw(*p, 0, .13)
# A PATCHED CORNER: a plate of other, rustier steel riveted over the top-left corner, a little crooked
patch = rotate(Polygon([(-4.50, 6.74), (-4.50, 6.93), (-3.43, 8.05), (-3.06, 8.05), (-3.06, 7.66), (-3.93, 6.74)]), 1.6, origin=(-3.8, 7.4))
shape(patch, 0, .075, PATCH, .022, 2)
for p in ((-4.27, 6.93), (-3.30, 7.86), (-3.72, 7.13)): rivet(*p, .075)
# the console plate
cons = Polygon([(-4.5, -9.2), (-4.05, -9.7), (4.05, -9.7), (4.5, -9.2), (4.5, -.65), (4.2, -.3), (-4.2, -.3), (-4.5, -.65)])
KX, KY, hw, hh = C.KX, C.KY, C.KW, C.KH
holes = unary_union([rr(x, y, hw - .08, hh - .08, .2) for x in KX for y in KY])
shape(cons.difference(holes), 0, .34, PLATE, .06)
for p in ((-4.28, -4.83), (4.28, -4.83), (-4.0, -9.38), (4.0, -9.38)): screw(*p, .34, .10)

# =============================================================================================== THE SIX KEYS
PARALLAX = 1.0275
PANE_UNDER = 4
Z_SYM, Z_GL0, Z_GL1 = .07, .64, 1.42          # the symbol stands on .07 · the glass block runs .64 → 1.42 (the collar's lip is at .98)
def symbol(i, name, x, y):
    """a REAL carved relief from br_sym.py's height: every cell of the mask a quad, its cut edge rounded — it floats a hair over the backing"""
    d = np.load(f'{C.SYM}/{name}.npz'); h = d['h']; inside = d['m'] > .5; R = float(d['R']); k = float(d['k']); n = h.shape[0]
    x *= PARALLAX; y *= PARALLAX                              # deep under thick glass + off the lens's axis: it stands a hair further out, to LOOK centred
    ax = np.linspace(-R, R, n); gx = (ax[None, :] - float(d['cx'])) * k + x; gy = (-ax[:, None] - float(d['cy'])) * k + y
    idx = -np.ones((n, n), np.int64); idx[inside] = np.arange(inside.sum())
    co = np.column_stack([np.broadcast_to(gx, (n, n))[inside], np.broadcast_to(gy, (n, n))[inside], Z_SYM + h[inside]]).astype(np.float32)
    ok = inside[:-1, :-1] & inside[1:, :-1] & inside[1:, 1:] & inside[:-1, 1:]
    q = np.column_stack([idx[:-1, :-1][ok], idx[1:, :-1][ok], idx[1:, 1:][ok], idx[:-1, 1:][ok]]).astype(np.int32)
    me = D.meshes.new('sym' + name); me.vertices.add(len(co)); me.vertices.foreach_set('co', co.ravel())
    me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(len(q))
    me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(q), 4, np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
    me.update(); me.validate(); o = link(D.objects.new('sym' + name, me))
    # THE PANES: smoked glass set in everything that is cut through (the alien's are domed: wet black eyes)
    hd = d['holes']; hin = hd > 0
    for _ in range(PANE_UNDER): hin = hin | np.roll(hin, 1, 0) | np.roll(hin, -1, 0) | np.roll(hin, 1, 1) | np.roll(hin, -1, 1)   # P3b: a pane and its carving are two meshes — a quad that straddles the cut belonged to NEITHER, so a one-cell ring of the bare blaze ran round every hole (the lit skull's socket rims looked DRAWN ON in white): the pane now reaches PANE_UNDER cells under the carving's rounded edge
    hid = -np.ones((n, n), np.int64); hid[hin] = np.arange(hin.sum())
    hz = Z_SYM + (.05 + .13 * np.sqrt(np.clip(hd / max(hd.max(), 1e-6), 0, 1)) if name == 'alien' else .03 + 0 * hd)
    hco = np.column_stack([np.broadcast_to(gx, (n, n))[hin], np.broadcast_to(gy, (n, n))[hin], hz[hin]]).astype(np.float32)
    hok = hin[:-1, :-1] & hin[1:, :-1] & hin[1:, 1:] & hin[:-1, 1:]
    hq = np.column_stack([hid[:-1, :-1][hok], hid[1:, :-1][hok], hid[1:, 1:][hok], hid[:-1, 1:][hok]]).astype(np.int32)
    pm = D.meshes.new('pane' + name); pm.vertices.add(len(hco)); pm.vertices.foreach_set('co', hco.ravel())
    pm.loops.add(hq.size); pm.loops.foreach_set('vertex_index', hq.ravel()); pm.polygons.add(len(hq))
    pm.polygons.foreach_set('loop_start', np.arange(0, hq.size, 4, dtype=np.int32)); pm.polygons.foreach_set('loop_total', np.full(len(hq), 4, np.int32)); pm.polygons.foreach_set('use_smooth', np.ones(len(hq), bool))
    pm.update(); pm.validate(); pm.materials.append(SMOKE_W if name == 'skull' else SMOKE); pane = link(D.objects.new('pane' + name, pm))
    return o, pane
def smoked(n='smoke', t=.20):
    """the pane in a hole: it lets half the blaze through (a hole is never the brightest thing in its key) and it SHINES — a glint in the alien's eye"""
    m, nt, b = mat(n); L = nt.links.new; nt.nodes.remove(b); out = next(x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL')
    tr = N(nt, 'ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (t, t, t, 1); gl = N(nt, 'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .10
    ms = N(nt, 'ShaderNodeMixShader'); ms.inputs[0].default_value = .16; L(tr.outputs[0], ms.inputs[1]); L(gl.outputs[0], ms.inputs[2]); L(ms.outputs[0], out.inputs['Surface']); return m
SMOKE = smoked()
SMOKE_W = smoked('smokew', .085)     # P2: the WHITE key's holes — a fifth of a white blaze still out-shone its skull: they glow dimly, as the others' do
RIMK = [1, 1, 1, .30, 1, 1]          # the rim's strength a key: the skull's blaze is WHITE — a full rim there bleaches the skull grey
DIMCOL = {2: (1.0, .46, .03), 4: (.02, .86, .92)}        # dark, the Bitcoin's deep orange read as rust red on this rusty machine: its dim lamp + stone are amber · P3b: Saturn at rest read sky blue — its dim lamp + stone are CYAN
def carved(n, col, lit, blaze=1.0, spec=.10):
    """ONE STONE for all six. Dark: pale, a little of its key's colour in it, grainy (the lamps beside it colour it).
       LIT: it is the dark side of a thing with a blaze behind it — black, glossy enough that its cut edges catch the blaze as a thin rim."""
    m, nt, b = mat(n); L = nt.links.new
    g = tex(nt, PH('rust_coarse_01', 'disp', 'png'), .62)
    if lit:
        b.inputs['Base Color'].default_value = (.0025, .0025, .0025, 1); b.inputs['Roughness'].default_value = .30; b.inputs['Specular IOR Level'].default_value = spec
        # THE RIM (the same for all six): the blaze wraps a carving's CUT EDGE (every face steeper than ~55 degrees) as a thin bright line,
        # and lies faintly on the faces that lean up-left — the bolt's ridge, a brow, a cheekbone, the teeth: carved, never a sticker
        gN = N(nt, 'ShaderNodeNewGeometry').outputs['Normal']; sp = N(nt, 'ShaderNodeSeparateXYZ'); L(gN, sp.inputs[0])
        edge = ramp(nt, M(nt, 'SUBTRACT', 1, sp.outputs['Z']), .52, .92); lean_ = ramp(nt, V(nt, 'DOT_PRODUCT', gN, (-.66, .75, 0)), .22, .80)
        b.inputs['Emission Color'].default_value = col + (1,)                # (its key's own rich colour: a pale rim on a wide bevel read as a white outline)
        L(M(nt, 'ADD', M(nt, 'MULTIPLY', edge, .42 * blaze), M(nt, 'MULTIPLY', lean_, .19 * blaze)), b.inputs['Emission Strength'])      # (the SAME strength on every key — not its blaze's: the skull's white would bleach its face)
    else:
        w = .42 * (1 - REST_SAT); b.inputs['Base Color'].default_value = tuple(w * .42 + (1 - w) * v * .86 for v in col) + (1,); L(ramp(nt, g, .2, .8, (.56,) * 3 + (1,), (.80,) * 3 + (1,)), b.inputs['Roughness'])
    L(bump(nt, g, .11, .012), b.inputs['Normal']); return m
def backing(i, col, x, y, lit):
    """what lies behind the symbol. Dark: black glass with a breath of its colour. LIT: A SOLID BLAZE — brightest in the middle, rich
       at the edges, never white (the colour is carried by the edge value; the middle is only a little paler)"""
    m, nt, b = mat('bk%d' % i); b.inputs['Base Color'].default_value = tuple(DARK_UP * (.008 + .020 * v) for v in col) + (1,); b.inputs['Roughness'].default_value = .32
    L = nt.links.new; s = N(nt, 'ShaderNodeSeparateXYZ'); L(pos(nt), s.inputs[0])
    dx = M(nt, 'DIVIDE', M(nt, 'SUBTRACT', s.outputs['X'], x), hw); dy = M(nt, 'DIVIDE', M(nt, 'SUBTRACT', s.outputs['Y'], y), hh)
    d = M(nt, 'SQRT', M(nt, 'ADD', M(nt, 'MULTIPLY', dx, dx), M(nt, 'MULTIPLY', dy, dy)))
    if not lit:
        # P3b — AT REST: a faint glow of its colour on the glass (a few % of its blaze, brightest behind the symbol, gone at the edge)
        b.inputs['Emission Color'].default_value = DIMCOL.get(i, col) + (1,)
        L(M(nt, 'MULTIPLY', ramp(nt, d, .0, 1.05, (1,) * 3 + (1,), (.04,) * 3 + (1,)), GLOW[i] * BLAZE[i][0]), b.inputs['Emission Strength'])
    if lit:
        pale = tuple(v + (1 - v) * BLAZE[i][1] for v in col)
        edge, low = EDGE.get(i, (col, .15))
        L(mix(nt, ramp(nt, d, .05, .95), pale + (1,), edge + (1,)), b.inputs['Emission Color'])
        L(M(nt, 'MULTIPLY', ramp(nt, d, .0, 1.18, (1.12,) * 3 + (1,), (low,) * 3 + (1,)), BLAZE[i][0]), b.inputs['Emission Strength'])
    return m
# a key's light, tuned key by key (AgX pales a bright saturated colour: each is as strong as it can be and still be ITS colour)
#           blaze: strength, how pale the middle · the dim lamps on the symbol when the key is dark · the spill onto the metal (W)
BLAZE = [(3.6, .06), (2.2, .05), (3.1, .05), (4.8, .0), (1.5, .0), (2.6, .0)]
# P3b (the owner: "show off those colours" — a lit key at FULL brightness, its light spilling onto the collar, the neighbouring metal and the glass):
#   LIT_UP    every blaze by one factor · SPILL_UP the light it throws on the metal · GLASS_SPILL: the neighbours' glass blocks catch it too (their ground sides + edges — never their symbol or backing: a neighbour never looks lit)
LIT_UP = float(OPT.get('blaze', 1.25)); SPILL_UP = float(OPT.get('spill', 2.2)); GLASS_SPILL = OPT.get('gspill', '1') == '1'
BLAZE = [(a * LIT_UP, b) for a, b in BLAZE]
DARK_UP = 1.22                                    # P2 (the owner: "not a lot brighter, just a little"): the DARK symbols + their glass 22 % up — ALL SIX by the same factor, so they stay level
# P3b (the owner, Dec 18 10:05 pm: "at rest the keys are too dark; six clear COLOURS help memorise the code" — P2's +22 % was too timid):
#   REST      every dark lamp again by ONE factor (they stay level) — the six symbols read yellow · green · orange · bone · cyan · purple at 390 pt
#   REST_SAT  the stone takes MORE of its key's colour (less grey in it)
#   GLOW      a faint breath of its colour on the dark glass behind the symbol (the backing glows, brightest in the middle) — a few % of its blaze
REST = float(OPT.get('rest', 2.3)); REST_SAT = float(OPT.get('sat', .80)); GLOW = [float(OPT.get('glow', 1)) * v for v in (.050, .040, .050, .050, .045, .060)]
DIM =   [v * DARK_UP * REST for v in (1.6, 1.2, 2.6, 1.5, 2.7, 2.8)]   # levelled by eye at phone size in P1: the six are found equally (the alien's green is the loudest colour, Saturn's the quietest)
# P2 — THE LIT WHITE KEY WITH DEPTH (the owner's "weaker than I wanted": the flattest blaze): white can not glow whiter, so its depth is
# in its FALL-OFF — a hot warm-white middle falling to a deeper old-bone ivory at the edge (darker there than the others' edges), like
# the five coloured keys' rich edges. key -> (its edge colour, its edge strength)
EDGE = {3: ((1.00, .60, .27), .085)}
SPILL = [1500, 1400, 1700, 2300, 1500, 2500]
def sun(name, col, energy, direction, only):
    l = D.lights.new(name, 'SUN'); l.color = col; l.energy = energy; l.angle = math.radians(14); o = link(D.objects.new(name, l))
    o.rotation_euler = Vector(direction).to_track_quat('Z', 'Y').to_euler()                                       # the lamp looks along -Z: its light comes FROM `direction`
    cc = D.collections.new(name)
    for q in only: cc.objects.link(q)
    o.light_linking.receiver_collection = cc; o.light_linking.blocker_collection = cc
SPILL_TO = D.collections.new('spill'); GLASSES = []
# A FEW CHIPS out of the glass, on its edges only (never over a symbol): which key -> (along x, along y of its half size, how deep, how big)
CHIPS = {0: [(-1.0, .58, .03, .095)], 2: [(-.55, 1.0, .0, .085)], 3: [(-1.0, .32, .03, .10), (-.96, .22, .0, .05)], 5: [(.98, .97, .03, .12)]}
def chipped(o, chips):
    """the glass block (a bevelled curve) becomes a MESH: its four sides ground matt (FROST), and each chip BITTEN out of it by a small
       rough lump — a real shell-shaped break"""
    dg = bpy.context.evaluated_depsgraph_get(); dg.update()
    me = D.meshes.new_from_object(o.evaluated_get(dg)); me.materials.clear(); me.materials.append(o.data.materials[0]); me.materials.append(FROST); me.materials.append(ARRIS)
    n = link(D.objects.new('glass', me)); n.matrix_world = o.matrix_world.copy(); D.objects.remove(o, do_unlink=True); me.update()
    for f in me.polygons: f.material_index = 1 if abs(f.normal.z) < .12 else (2 if f.normal.z < .985 and f.normal.z > 0 else 0)
    rnd = random.Random(len(chips) * 17 + (int(chips[0][0] * 100) if chips else 0))
    for (cx, cy, cz, r) in chips:
        cm = D.meshes.new('chip'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
        for v in bm.verts: v.co *= rnd.uniform(.78, 1.18)
        bm.to_mesh(cm); c = link(D.objects.new('chip', cm)); c.location = (cx, cy, cz); c.scale = (1, 1, .7); c.hide_render = True; c.display_type = 'WIRE'
        md = n.modifiers.new('chip', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = c; md.solver = 'EXACT'
    return n
for i, (name, col) in enumerate(C.KEYS):
    x, y = KX[i % 3], KY[i // 3]; on = (i == LIT) or LIT == -2
    shape(rr(x, y, hw, hh, .24).difference(rr(x, y, hw - .20, hh - .20, .13)), .05, .98, COL, .055, 4)
    shape(rr(x, y, hw - .15, hh - .15, .12), -.06, .02, backing(i, col, x, y, on), 0, metal=False)
    dc = DIMCOL.get(i, col); s, pane = symbol(i, name, x, y); s.data.materials.append(carved('carved%d' % i, col if on else dc, on, RIMK[i], .035 if name == 'skull' else .10))   # (P2: the lit skull's sheen mirrored its white blaze: grey, never black)
    if not on:
        sun('dimA%d' % i, dc, DIM[i], (-.62, .66, .30), (s, pane)); sun('dimB%d' % i, dc, DIM[i] * .07, (.6, -.5, .55), (s, pane))      # ONE low side lamp (the scene's own key side): real shadow in a socket, under a brow
    g = shape(rr(x, y, hw - C.GLASS_IN, hh - C.GLASS_IN, .12), Z_GL0, Z_GL1, glass('gl%d' % i, (.13 + .31 * i, .71 - .17 * i)), .13, 5, metal=False)
    gb = chipped(g, [(x + cx * (hw - C.GLASS_IN), y + cy * (hh - C.GLASS_IN), Z_GL1 - dz, r) for cx, cy, dz, r in CHIPS.get(i, [])])
    if GLASS_SPILL and not on: GLASSES.append(gb)
    if on:
        l = D.lights.new('spill', 'POINT'); l.color = col; l.energy = SPILL[i] * SPILL_UP; l.shadow_soft_size = .9; o = link(D.objects.new('spill', l)); o.location = (x, y, 1.16)      # (LOW: the sides that FACE the lit key catch it, the far sides almost none)
        o.visible_camera = False; o.light_linking.receiver_collection = SPILL_TO; o.light_linking.blocker_collection = SPILL_TO      # (its own glass block would shade the collar: only the METAL shades the spill)

# the hazard strip
m, nt, b = mat('haz'); w = N(nt, 'ShaderNodeTexWave'); mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, .8); nt.links.new(pos(nt), mp.inputs[0]); nt.links.new(mp.outputs[0], w.inputs[0]); w.inputs['Scale'].default_value = .85
c = mix(nt, ramp(nt, w.outputs[1], .49, .51), (.01, .01, .01, 1), (.34, .20, .015, 1)); c = mix(nt, ramp(nt, noise(nt, 5, 10), .47, .56), c, (.05, .05, .052, 1)); c = mix(nt, M(nt, 'MULTIPLY', mapimg(nt, 'grime.png'), .8), c, (.02, .015, .01, 1))
nt.links.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .6
shape(box(-2.6, -9.52, 2.6, -9.26), .335, .35, m, 0)

# =============================================================================================== cables (the mock-up's) + A FEW EXTRA WIRES
cable([(-2.2, 8.2, -1), (-2.6, 9.6, -.6), (-4.3, 9.9, -1.2), (-6.5, 8.8, -2), (-9.5, 9.6, -2.4)], .24); cable([(-1.7, 8.2, -1), (-1.9, 9.1, -.5), (-3.6, 10.6, -1.2), (-5.2, 12.5, -2)], .17, RUBR)
cable([(3.0, 8.0, -1), (3.3, 9.3, -.6), (4.6, 9.2, -1), (6.5, 10.6, -2), (9.5, 10.0, -2.4)], .22); cable([(1.5, 8.3, -1.2), (2.3, 9.6, -1), (2.9, 11.2, -1.6), (3.0, 13, -2)], .13)
cable([(-5.6, 9, -2.9), (-5.15, 4, -2.7), (-5.45, -1, -2.6), (-5.0, -6, -2.4), (-5.5, -12, -2)], .23); cable([(5.5, 9, -2.9), (5.05, 3, -2.7), (5.35, -3, -2.6), (4.95, -8, -2.2), (5.3, -12, -2)], .2); cable([(5.2, 11, -3), (5.5, 2, -3), (5.15, -5, -2.8), (5.6, -12, -2.5)], .12, RUBR)
cable([(-3.2, -9.8, -.8), (-3.3, -10.6, -.5), (-2.4, -11.6, -.6)], .26); cable([(3.0, -9.8, -.8), (3.1, -10.7, -.5), (4.2, -11.4, -.6)], .2); cable([(2.3, -9.8, -.9), (2.2, -10.6, -.7), (1.0, -11.5, -.6)], .14, RUBR)
for x, r in ((-2.2, .33), (-1.7, .25), (3.0, .31)): shape(box(x - r, 7.9, x + r, 8.62), -1 - r, -1 + r, COL, .05)
# the extra wires: none over the keys or the monitor
cable([(3.38, 7.62, .10), (3.62, 7.92, .22), (3.95, 8.35, -.2), (4.7, 9.4, -1.4), (6.2, 12.6, -2.6)], .045, RUBR)                    # a thin red lead off the lamp, over the top edge
cable([(-3.05, 8.02, -.6), (-3.20, 8.75, -.25), (-3.9, 9.5, -.7), (-4.9, 10.9, -1.5), (-6.0, 13.0, -2.4)], .06, RUBY)                    # a yellowed wire out of the top
cable([(-2.86, 8.02, -.7), (-2.95, 8.80, -.35), (-3.6, 9.7, -.9), (-4.5, 11.2, -1.6), (-5.5, 13.0, -2.5)], .05, RUBW)                   # its pale twin
cable([(4.80, 5.55, -.42), (5.12, 5.0, -.15), (5.02, 3.9, -.20), (5.16, 2.9, -.30), (4.82, 2.45, -.5)], .055, RUBY)                 # a jumper looped down the right lug
cable([(-4.80, 5.3, -.45), (-5.10, 4.7, -.2), (-4.96, 3.5, -.3), (-4.80, 2.6, -.5)], .05, RUBW)                                     # and a pale one on the left
cable([(-4.3, -9.7, -1.2), (-4.9, -10.3, -.9), (-5.6, -10.2, -1.3), (-7.2, -11.2, -2.0), (-9.6, -10.8, -2.5)], .07, RUBY)           # out of the bottom-left, off along the floor
cable([(-4.1, -9.75, -1.3), (-4.8, -10.6, -1.0), (-5.9, -10.6, -1.4), (-7.4, -11.9, -2.1), (-9.6, -11.6, -2.5)], .055, RUBR)
# the room the master adds left + right: heavy conduit down the wall, in the dark
cable([(-7.4, 13, -3.1), (-7.15, 6, -3.0), (-7.45, -1, -3.05), (-7.1, -7, -3.0), (-7.4, -13, -3.1)], .30); cable([(-6.75, 13, -3.2), (-6.6, 4, -3.15), (-6.8, -4, -3.2), (-6.55, -13, -3.2)], .15, RUBR)
cable([(7.3, 13, -3.1), (7.5, 5, -3.0), (7.2, -2, -3.05), (7.45, -8, -3.0), (7.25, -13, -3.1)], .27); cable([(6.7, 13, -3.2), (6.85, 3, -3.15), (6.6, -5, -3.2), (6.8, -13, -3.2)], .13)
cable([(-8.9, 13, -3.2), (-8.7, 2, -3.1), (-8.95, -13, -3.2)], .2, COPPER); cable([(8.8, 13, -3.2), (8.95, 0, -3.1), (8.75, -13, -3.2)], .2, COPPER)
for o in METAL + GLASSES: SPILL_TO.objects.link(o)
if SIGNS:      # each lit sign throws a small pool of its green on the metal round it (what reads at phone size is the POOL, not the hairline)
    def pool(x, y, e, r=.12):
        l = D.lights.new('sign', 'POINT'); l.color = GLOW_COL; l.energy = e; l.shadow_soft_size = r; o = link(D.objects.new('sign', l)); o.location = (x, y, .30); o.visible_camera = False; o.visible_glossy = False
        o.light_linking.receiver_collection = SPILL_TO
    for _, side, y in C.SIGNS: pool(side * C.STRIP_X, y, SIGN_P)
    for x in (-3.2, -2.1, -1.35, 0, 1.35, 2.1): pool(x, C.BAND_Y, SIGN_P * 1.3, .2)

# =============================================================================================== THE LIGHT (the mock-up's directions + colours)
def area(loc, tgt, size, e, col, glossy_only=False):
    l = D.lights.new('a', 'AREA'); l.shape = 'DISK'; l.energy = e; l.size = size; l.color = col; o = link(D.objects.new('a', l)); o.location = loc      # (P3b: round — the open eye mirrors the key lamp as its catch-light)
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if glossy_only: o.visible_diffuse = False; o.visible_camera = False
    return o
area((-9, 13, 12), (0, 1, 0), 4, 4200, (.62, .78, 1)); area((12, -2, 5), (2, -2, 0), 4, 1100, (1, .12, .55)); area((-12, -6, 4), (-3, -5, 0), 4, 900, (.15, .35, 1))
# two long soft tubes high overhead: only their REFLECTION is seen — a faint band across the TOP of each row's glass (and an arc in the
# monitor's), the same on every key, clear of the symbols: the glass reads as glass
def tube(y_on_glass, e):
    k = (C.CAM_Z - Z_GL1) / ((C.CAM_Z - Z_GL1) + (30 - Z_GL1)); l = D.lights.new('tube', 'AREA'); l.shape = 'RECTANGLE'; l.size = 20; l.size_y = 1.1; l.energy = e; l.color = (.60, .72, 1)
    o = link(D.objects.new('tube', l)); o.location = (0, y_on_glass / k, 30); o.visible_diffuse = False; o.visible_camera = False
tube(C.KY[0] + 1.08, 150); tube(C.KY[1] + 1.08, 150)
# P2 — A WARM BREATH FROM THE LOW RIGHT, the METAL only: the magenta lamp gives almost no green, so the rust on the right-hand side
# faces read DARK CRIMSON whatever its colour; a faint warm lamp there lets it read the mock-up's warm orange-brown (the magenta stays)
wl = area((10, -4, 1.2), (4.6, -3, -.4), 5, 380, (1, .50, .20)); wl.visible_camera = False; wl.visible_glossy = False
wl.light_linking.receiver_collection = SPILL_TO
def pt(loc, e, col, r=.5):
    l = D.lights.new('p', 'POINT'); l.energy = e; l.color = col; l.shadow_soft_size = r; o = link(D.objects.new('p', l)); o.location = loc; o.visible_camera = False; o.visible_glossy = False
pt((0, 8.3, -1.5), 2600, (.30, 1, .42)); pt((-5.3, -10.5, -1.6), 420, (.3, 1, .5)); pt((5.3, -10.5, -1.6), 380, (.8, .1, .9)); pt((-5.7, 3, -2.2), 150, (.3, 1, .5)); pt((5.7, 3, -2.2), 150, (.3, 1, .5))
pt((CX, CY, 3.4), 260, (.2, 1, .5), 1.6)      # (P2: the EMPTY plate keeps the tube's glow on the bezel too — the game's screen is always on, and the lit layers below the monitor carry it)
w = D.worlds.new('w'); sc.world = w; w.use_nodes = True
for n in w.node_tree.nodes:
    if n.type == 'BACKGROUND': n.inputs[0].default_value = (.01, .013, .02, 1); n.inputs[1].default_value = .5

# =============================================================================================== the camera + the render
cd = D.cameras.new('c'); co = link(D.objects.new('c', cd)); co.location = (0, 0, C.CAM_Z); cd.sensor_fit = 'VERTICAL'; cd.angle = 2 * math.atan(C.VIEW_H / 2 / C.CAM_Z); sc.camera = co
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = C.RES; r.resolution_percentage = PCT
cy = sc.cycles; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .012 if SPP >= 256 else .03
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
try: cy.denoising_prefilter = 'ACCURATE'
except Exception as e: print(e)
cy.max_bounces = 10; cy.transmission_bounces = 10; cy.glossy_bounces = 6; cy.transparent_max_bounces = 12
cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 4; cy.seed = 7; cy.use_animated_seed = False
dev = os.environ.get('BR_DEVICE', 'HIP')
if dev != 'CPU':
    cy.device = 'GPU'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = dev; p.get_devices()
    for d in p.devices: d.use = d.type == dev
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print(e)
if 'border' in OPT:
    x0, y0, x1, y1 = [float(v) for v in OPT['border'].split(',')]; r.use_border = True; r.use_crop_to_border = False
    r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = x0, y0, x1, y1
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.image_settings.color_depth = '16'; r.filepath = OUTFILE
if 'blend' in OPT: bpy.ops.wm.save_as_mainfile(filepath=OPT['blend'])
bpy.ops.render.render(write_still=True)
print('BREACH', STATE, 'rendered', OUTFILE)
