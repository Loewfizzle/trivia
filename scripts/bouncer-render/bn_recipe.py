# THE BOUNCER — B2a THE RENDER RIG: THE RECIPE — every pose a guest is rendered in (docs/bouncer.md "THE MOVES").
#   a FRAME = (its name, the pose). The right arm is one of: N (the clip's own) · R (RAISED: the fist at the shoulder, the wrist
#   toward us — the cuff, the ticket / phone / glow sticks, the umbrella / balloon / board / boombox are all shown in this ONE pose)
#   · RL (both raised: HANDS NIGHT's "umbrella + glow sticks").
import math
from mathutils import Quaternion, Vector
from bn_pose import ARM_R, ARM_L, turn

IDLE = ('idle', 10)
WALK = [1, 6, 12, 17, 22, 28]          # six of the walk's 32 frames (one stride)
SIDE = [1, 9, 17, 25]                  # four of them, seen from the side (walking off)

def aim(rest_dir, to, roll=0.0):
    """the world turn that points a bone lying along rest_dir (its T-pose direction) at `to`, then rolls it about `to`"""
    a = Vector(rest_dir).normalized(); b = Vector(to).normalized()
    return Quaternion(b, math.radians(roll)) @ a.rotation_difference(b)

def raised(side=-1, P=None):
    """the RAISED arm (side −1 = the guest's right, at −X): {bone: world turn}"""
    P = P or {}
    x = side
    # (the fist is brought to a POINT in front of the guest — bn_guest.reach(): at the rope the screen is 0.95 m wide, a fist held
    #  out to the side of a broad guest is off it. Two bones, solved: the elbow hangs down and out.)
    if 'S' in P:
        S_ = Vector(P['S']); S_.x *= -x if S_.x < 0 else x       # (the measures are the RIGHT arm's: mirrored for the left)
        T = Vector(P['T']); T.x = x * abs(T.x); S_.x = x * abs(S_.x)
        L1, L2 = P['L1'], P['L2']
        u = T - S_; d = min(u.length, (L1 + L2) * 0.985); u.normalize()
        a_ = (L1 * L1 - L2 * L2 + d * d) / (2 * d); h = math.sqrt(max(1e-6, L1 * L1 - a_ * a_))
        pq = P.get('pole', (0.55, 0.25, -1.0)); pole = Vector((x * pq[0], pq[1], pq[2])); pole = (pole - u * pole.dot(u)).normalized()
        E = S_ + u * a_ + pole * h; Wr = S_ + u * d
        up = aim((x, 0, 0), E - S_, 0)
        fo = aim((x, 0, 0), Wr - E, P.get('froll', 80) * -x)
        hb = P.get('hbend', (0, 0.04, 0.10)); ha = aim((x, 0, 0), (Wr - E).normalized() + Vector((x * hb[0], hb[1], hb[2])), P.get('hroll', 80) * -x)
    else:
        up = aim((x, 0, 0), (x * P.get('ux', 0.02), P.get('uy', -0.24), P.get('uz', -0.95)), 0)
        fo = aim((x, 0, 0), (x * P.get('fx', -0.18), P.get('fy', -0.40), P.get('fz', 0.90)), P.get('froll', 80) * -x)
        ha = aim((x, 0, 0), (x * P.get('fx', -0.18), P.get('hy', -0.36), P.get('hz', 0.92)), P.get('hroll', 80) * -x)
    out = {}
    pre = 'Right' if side < 0 else 'Left'
    out[pre + 'Shoulder'] = Quaternion()
    out[pre + 'Arm'] = up; out[pre + 'ForeArm'] = fo; out[pre + 'Hand'] = ha
    curl = P.get('curl', 62)
    for f in ('Index', 'Middle', 'Ring', 'Pinky'):
        for i in (1, 2, 3, 4):
            out['%sHand%s%d' % (pre, f, i)] = ha @ Quaternion((0, 1, 0), math.radians(x * curl * min(i, 3)))
    for i in (1, 2, 3, 4):
        out['%sHandThumb%d' % (pre, i)] = ha @ Quaternion((0, 0, 1), math.radians(x * P.get('thumb', 25))) @ Quaternion((0, 1, 0), math.radians(x * 18 * min(i, 3)))
    return out

def frames(P=None):
    """every body frame of a guest: [(name, spec)]"""
    R = raised(-1, P); L = raised(1, P)
    out = [('n-idle', {'base': IDLE}),
           ('r-idle', {'base': IDLE, 'over': [(list(R), R)]}),
           ('rl-idle', {'base': IDLE, 'over': [(list(R), R), (list(L), L)]})]
    for k, f in enumerate(WALK): out.append(('n-walk%d' % k, {'base': ('walk', f)}))
    # TURNED AWAY: the dismissive gesture → turn → walk off LEFT (the screen's left = the guest turned −90°)
    out += [('away0', {'base': ('dismiss', 19)}), ('away1', {'base': ('dismiss', 28)}), ('away2', {'base': ('walk', 1), 'spin': -45})]
    for k, f in enumerate(SIDE): out.append(('away%d' % (3 + k), {'base': ('walk', f), 'spin': -90}))
    # LET IN: a small fist pump → turn → walk past to the RIGHT, into the bar
    out += [('in0', {'base': ('pump', 31)}), ('in1', {'base': ('pump', 41)}), ('in2', {'base': ('walk', 1), 'spin': 45})]
    for k, f in enumerate(SIDE): out.append(('in%d' % (3 + k), {'base': ('walk', f), 'spin': 90}))
    return out

# the bones a frame's ANCHORS are written for (the game hangs the rigid things — a hat, a cuff, a parrot — on them in 2D)
ANCHORS = ['Head', 'Neck', 'Spine2', 'RightShoulder', 'RightForeArm', 'RightHand', 'LeftForeArm', 'LeftHand']
