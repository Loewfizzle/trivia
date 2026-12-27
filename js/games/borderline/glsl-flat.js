// BORDERLINE — THE FLAT MAP'S SHADERS (docs/borderline.md "THE AMERICA MAP"). Every point knows two places: on the globe and on the table; `uFlat` (0 … 1) lays the land out from one to
// the other, the middle first. A state's own numbers (how high, how full, lit, the wrong pick) come from a small picture, so all fifty are one drawing.
import { SHARED, DRAW } from './glsl.js';
/** uSt: row 0 = high (0 … 1), full, lit, picked · row 1 = its square on the distance picture: middle x y, half its side, its deepest place · row 2 = pale (1: placed or missed, 0: right), the flash of a wrong pick, is it one of the eight small ones of the Northeast, STUDY's own look of a state that lies (above 0: won, that far; below: missed, its outline; 0 everywhere else) */
const PLACE = /* glsl */`
uniform mat4 uVP; uniform vec3 uFT, uFE, uFN; uniform vec4 uPut; uniform vec4 uMid; uniform float uFlat, uHigh; uniform sampler2D uSt;
vec2 onTable(vec2 p) { return vec2(uPut.x * p.x - uPut.y * p.y + uPut.z, uPut.y * p.x + uPut.x * p.y + uPut.w); }
/* uMid: xy + z = the sheet's own frame · w = 1: this sheet grows out of the big map (the Northeast), never off the globe */
vec3 laid(vec2 p, vec3 ball, float z) {
  vec2 q = onTable(p); vec3 flat_ = uFT * (1.0 + z) + uFE * q.x + uFN * q.y; float far = length(p) * 0.9, u = clamp(uFlat * 1.55 - min(0.55, far), 0.0, 1.0); u = u * u * (3.0 - 2.0 * u);
  if (uMid.w > 0.5) { vec3 low = uFT * (1.0 + z) + uFE * p.x + uFN * p.y; return mix(low, flat_, u); }
  vec3 b = normalize(ball) * (1.002 + z); return mix(b, flat_, u) + uFT * 0.10 * u * (1.0 - u) * (0.4 + far); }
vec4 st(float id, int row) { return texelFetch(uSt, ivec2(int(id + 0.5), row), 0); }
`;
const FLAT_MOOD = /* glsl */`
uniform vec2 uFrom; uniform vec4 uWin, uPane; uniform float uShow, uSoft; varying vec3 vClip;
float flatAng(vec2 q) { return length(q - uFrom); }
/* the blown-up sheet is a window: what lies outside it is not there; without its frame it fades out at the sides — past the glass (0.021 on each side, clear of Alaska at every size), so the fade never reaches one of the eight. While its frame stands on the page (uPane, −1 … 1) that is the window, to the pixel */
float inWindow(vec2 q) { if (uPane.z > uPane.x) { vec2 n = vClip.xy / vClip.z; return step(uPane.x, n.x) * step(n.x, uPane.z) * step(uPane.y, n.y) * step(n.y, uPane.w); } if (uWin.z <= uWin.x) return 1.0; float o = 0.021 * uSoft; vec2 w = vec2(mix(0.004, 0.029, uSoft)), a = smoothstep(vec2(0.0), w, q - uWin.xy + o), b = smoothstep(vec2(0.0), w, uWin.zw - q + o); return a.x * a.y * b.x * b.y; }
`;
/** THE LAND: the glass plates as they lie (uPart 0), their sides (1), and the states that stand up: tops (2) + walls (3) */
export const LAND_V = SHARED + PLACE + /* glsl */`
attribute vec2 aP; attribute vec3 aX; attribute float aId; attribute vec4 aW; uniform float uPart, uSlab; varying vec2 vP, vQ; varying vec3 vX, vN, vClip; varying float vUp; flat varying vec4 vA, vB; flat varying float vId; flat varying vec3 vHot;
void main() {
  vec2 p = uMid.xy + aP * uMid.z; vA = st(aId, 0); vB = st(aId, 1); vId = aId; vHot = mix(uHot, uPale, st(aId, 2).x); vP = p; vQ = onTable(p); vX = aX; vUp = aW.z; float z = uPart < 0.5 ? 0.0 : uPart < 1.5 ? -uSlab * (1.0 - aW.z) : uHigh * vA.x * (uPart < 2.5 ? 1.0 : aW.z);
  vec2 n = vec2(uPut.x * aW.x - uPut.y * aW.y, uPut.y * aW.x + uPut.x * aW.y); vN = normalize(uFE * n.x + uFN * n.y + uFT * 0.0001);
  gl_Position = uPart > 1.5 && vA.x < 0.002 ? vec4(2.0, 2.0, 2.0, 1.0) : uVP * vec4(laid(p, aX, z), 1.0); vClip = gl_Position.xyw;
}`;
export const LAND_F = SHARED + DRAW + FLAT_MOOD + /* glsl */`
varying vec2 vP, vQ; varying vec3 vX, vN; varying float vUp; flat varying vec4 vA, vB; flat varying float vId; flat varying vec3 vHot;
uniform vec4 uPut; uniform sampler2D uSt, uSq, uCity, uRelief; uniform vec4 uCityAt; uniform vec3 uLamp; uniform vec4 uCur; uniform vec2 uCap; uniform float uPart, uGlow, uPitch, uKick, uSheet, uTime, uEight; uniform float uAct[6]; uniform vec2 uWon;
/* the distance from a state's border, on its own square: 1 = its deepest place, 0 = the border, −1 = as far outside */
float sdOf(vec4 b, float id, vec2 p, out float in_) { vec2 c = (p - b.xy) / b.z; in_ = step(max(abs(c.x), abs(c.y)), 0.97); float i = id - 1.0; vec2 cell = vec2(mod(i, 10.0), floor(i / 10.0 + 0.001)); return (texture2D(uSq, (cell + 0.5 + 0.5 * vec2(c.x, -c.y)) * vec2(0.1, 0.2)).r * 255.0 - 128.0) / 127.0; }
void main() {
  float a = flatAng(vQ), md = moodAt(a), cr = crest(a), lime = limeAt(a), win = inWindow(vQ) * uShow, own_, pp = paperAt(md); if (win < 0.004) discard;
  float k = length(uPut.xy), sd = clamp(sdOf(vB, vId, vP, own_), -1.0, 1.0), pt = max(fwidth(vQ.x), fwidth(vQ.y));
  if (uPart < 1.5) {
    vec4 more = texelFetch(uSt, ivec2(int(vId + 0.5), 2), 0); float far_ = 0.5 * uEight * (1.0 - more.z); vec3 sea = mix(uSeaA, uSeaB, md), ground = mix(uLandA, uLandB, md), dotC = mix(uDotsA, uDotsB, md), edgeC = mix(uEdgeA, uEdgeB, md), N = normalize(vX);
    if (uPart > 0.5) { vec3 c = lay(mix(edgeC * 0.62, ground, 0.35) * mix(0.25 + 0.75 * vUp, 0.78 + 0.22 * vUp, pp), mix(uEdgeA, uLineB, 0.8), cr * 0.3, pp); c = mix(c, sea, far_); gl_FragColor = vec4((uGlow > 0.5 ? c * 0.10 * (1.0 - pp) : c) * win, uGlow > 0.5 ? 0.0 : win); return; }
    float lon = atan(N.x, N.z) / 6.2831853 + 0.5, la = 0.5 + asin(clamp(N.y, -1.0, 1.0)) / 3.14159265; vec2 cu = (vec2(lon, la) - uCityAt.xy) / (uCityAt.zw - uCityAt.xy);
    float li = lon < uCityAt.z ? texture2D(uCity, vec2(cu.x, 1.0 - cu.y)).r : 0.0, rel = (texture2D(uRelief, vec2(lon, 1.0 - la)).r - 0.5) * 2.0;
    vec2 g = vQ / uPitch; float dt = 0.0;
    if (uSurf == 0) { vec2 row = vec2(0.5 * mod(floor(g.y), 2.0), 0.0); float d = length(fract(g + row) - 0.5), r0 = 1.1 * pt / uPitch; dt = 1.0 - smoothstep(0.19 - r0, 0.19 + r0, d); }
    else if (uSurf == 1) { float n = 0.5 + 0.5 * sin(vQ.y * 9.0 + 2.2 * sin(vQ.x * 5.0 + uTime * 0.07) + vQ.x * 3.0); n = n * n * (3.0 - 2.0 * n); dt = n * (0.42 + 0.58 * rule(g.x * 0.8, fwidth(g.x) * 0.8, 0.9 * uPt)); }
    else if (uSurf == 2) dt = max(rule(g.x * 0.36, fwidth(g.x) * 0.36, 0.8 * uPt), rule(g.y * 0.36, fwidth(g.y) * 0.36, 0.8 * uPt));
    else if (uSurf == 4) { float v = g.y * 0.72 + g.x * 0.5, dark = clamp(0.36 - rel * 1.5, 0.0, 1.0); dt = rule(v, fwidth(v), uPt * mix(0.35, 1.7, dark)) * mix(0.45, 1.0, dark); }
    else if (uSurf == 5) rel += facet(vec2(g.x * 0.24 + g.y * 0.135, g.y * 0.24)) * 0.8;
    float edge = exp(-max(sd, 0.0) * vB.w * k / 0.0065), shade = 0.0, st2 = more.y; vec3 glow = vec3(0.0);
    for (int i = 0; i < 6; i++) { float id = uAct[i]; if (id < 0.5 || abs((abs(id - 2.0) < 0.5 ? 1.0 : abs(id - 11.0) < 0.5 ? 2.0 : 0.0) - uSheet) > 0.5) continue; vec4 A = texelFetch(uSt, ivec2(int(id + 0.5), 0), 0), B = texelFetch(uSt, ivec2(int(id + 0.5), 1), 0); float w = 0.013 / k, in1, in2, s1 = sdOf(B, id, vP, in1) * B.w, s2 = sdOf(B, id, vP + vec2(-0.012, 0.017) / k, in2) * B.w; float lim = smoothstep(-0.98, -0.6, s1 / B.w);
      glow += in1 * lim * exp(-max(0.0, -s1) / w) * A.x * (0.12 + 0.5 * A.y) * mix(uHot, uPale, texelFetch(uSt, ivec2(int(id + 0.5), 2), 0).x); shade = max(shade, in2 * smoothstep(-0.98, -0.6, s2 / B.w) * smoothstep(-w * 0.8, w * 0.3, s2) * A.x); }
    if (uGlow > 0.5) { vec3 c = mix(uLightsA, uLightsB, md) * li * 0.55 + mix(uEdgeA, uLineB, 0.8) * cr * 0.55 + uHot * lime * 0.5 + uPale * vA.z * 0.22 + glow * 0.22 + edgeC * edge * 0.10; if (more.w > 0.0) c -= (mix(uLightsA, uLightsB, md) * li * 0.55 + edgeC * edge * 0.10) * more.w; gl_FragColor = vec4(c * win * (1.0 - pp) * (1.0 - far_ * (1.0 - vA.z)), 0.0); return; }
    vec3 o = lay(lay(mix(ground * (1.12 + rel * 0.85 * uHow.x), hill(ground, dotC, rel * uHow.x), pp), dotC, dt * 0.46 * uHow.y, pp), edgeC, edge * 0.55, pp) + mix(uLightsA, uLightsB, md) * (1.0 - pp) * smoothstep(0.04, 0.8, li) * (0.30 + dt * 1.1);
    if (more.w > 0.0) o = mix(o, mix(ground, uHot * uWon.y, uWon.x) * (1.0 + rel * 0.05), more.w);      /* (WON: flat, no dots, no lights, no glow: as on the globe) */
    o = mix(o, o * uShadeA * pp, 0.62 * shade); o = mix(o, sea, far_); o += glow * 0.34 * (1.0 - pp); o = mix(o, uPale * mix(0.72, 1.0, pp), vA.z * mix(0.42 + 0.3 * edge, 1.0, pp)); o = mix(o, uPickC * mix(0.8, 1.0, pp), st2 * 0.72);
    o = lay(lay(o, mix(mix(uEdgeA, uLineB, 0.85), uCrestC, pp), cr * mix(0.55 + dt * 0.5, 1.0, pp), pp), uHot, lime * (0.24 + dt * 0.35), pp); gl_FragColor = vec4(o * win, win); return;
  }
  /* THE STATES THAT STAND: as a country's block (glsl.js BLOCK_F) */
  float cur = step(abs(vId - uCur.x), 0.5), burst_ = uCur.y * cur, race = uCur.z * cur, fill = vA.y, cd = length(vP - uCap), f = cd / (cd + max(sd, 0.0) * vB.w + 0.0002); sd = max(sd, 0.0); if (uPart > 2.5) { sd = 0.0; f = 1.0; }
  float drain = fill >= 0.999 ? 1.0 : fill <= 0.001 ? 0.0 : 1.0 - smoothstep(fill * 1.12 - 0.10, fill * 1.12, sd), burst = burst_ <= 0.0 ? 0.0 : burst_ >= 1.0 ? 1.0 : 1.0 - smoothstep(burst_ * 1.14 - 0.12, burst_ * 1.14, f), full = max(drain, burst);
  float front = (fill > 0.001 && fill < 0.999 ? exp(-pow((sd - fill * 1.1) / 0.05, 2.0)) : 0.0) + (burst_ > 0.0 && burst_ < 1.0 ? exp(-pow((f - burst_ * 1.1) / 0.06, 2.0)) : 0.0);
  float ring = race > 0.0 && race < 1.0 ? exp(-pow((f - (1.0 - race)) / 0.045, 2.0)) + 0.35 * smoothstep(1.0 - race, 1.0, f) * (1.0 - race) : 0.0; vec3 solid, body = mix(vHot, uHot, burst);      /* (what the capital's burst has reached is the answer's colour, whatever its state is) */
  if (uPart < 2.5) { float bevel = 1.0 - smoothstep(0.0, 0.2, sd), sun = dot((vP - vB.xy) / vB.z, vec2(-0.55, 0.83)); solid = topOf(body, sun * 0.92, 0.0, bevel, dot((vP - vB.xy) / vB.z, vec2(0.80, 0.60))); }
  else { float lam = dot(normalize(vN), uLamp); solid = wallOf(body, lam, vUp, 0.34, 0.45); }
  vec3 hollow = mix(vHot, uLitC, 0.25); float ga = uPart < 2.5 ? 0.07 + 0.14 * exp(-sd * 9.0) : 0.12 + 0.24 * (1.0 - vUp), kick = uKick * cur; vec3 lit = mix(vHot, uLitC, 0.55) * (front * 0.75 + ring * 0.85), c = mix(hollow * ga, solid * (1.0 + kick * 0.35), full) + lit; if (uCur.x > 0.5 && cur < 0.5) c *= 0.55; else if (uCur.x > 0.5) c += hollow * 0.10 * (1.0 - full); float al = clamp(mix(ga * 1.6, 1.0, full) + front * 0.7 + ring * 0.6, 0.0, 1.0);
  if (uGlow > 0.5) gl_FragColor = vec4((solid * full * (0.13 + kick * 0.25) + lit * 0.9) * win * (1.0 - uTopHow.w), 0.0); else gl_FragColor = vec4(c, al) * win;
}`;
/** THE RIBBONS of the flat map: uKind 0 = the borders on the ground, 1 = the outline of a state that stands, 2 = the wrong pick's dashes. aA.zw: on?, how far along (for the dashes) */
export const RIB_V = SHARED + PLACE + FLAT_MOOD + /* glsl */`
attribute vec4 aA, aB, aXA, aXB, aIds; uniform vec2 uRes; uniform vec4 uCur; uniform vec3 uRimC, uHollowA, uHollowB; uniform float uKind, uWide, uThin, uDash, uGlow, uEight, uStrong; varying vec2 vQ; varying float vSide, vWide, vLen, vAlong, vFade, vDash; varying vec3 vCol;
void main() {
  vQ = vec2(0.0); gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vSide = vWide = vLen = vAlong = vFade = vDash = 0.0; vCol = vec3(0.0); vClip = gl_Position.xyw; if (aA.z < 0.5) return; vec4 s0 = st(aIds.x, 0), s1 = st(aIds.y, 0); float e = position.x, side = position.y, z = 0.0008, w = uWide * uThin, show = uShow, eight = 0.0, owed = uKind > 0.5 && uKind < 1.5 && s0.x < 0.02 ? -st(aIds.x, 2).w : 0.0;      /* (owed: STUDY's missed state: an outline on the ground, 3 pt, 2 on the Northeast's sheet; the eight small ones have it there alone) */
  if (uKind < 0.5) { float coast = aIds.y < 0.5 ? 1.0 : 0.0; w *= mix(1.0, 1.35, coast); show *= mix(0.74, 1.0, coast); if (uEight > 0.0) { eight = max(st(aIds.x, 2).z, st(aIds.y, 2).z); w = mix(w, max(w, uStrong), uEight * eight); show = mix(show, uShow, uEight * eight); } } else if (owed > 0.01) { if (uMid.w < 0.5 && st(aIds.x, 2).z > 0.5) return; float full_ = smoothstep(0.3, 1.0, owed); w = mix(1.0, uMid.w > 0.5 ? 2.0 : 3.0, full_) * uPt; show *= min(owed / 0.3, 1.0) * mix(0.5, 1.0, full_); z = 0.0012; } else if (uKind < 1.5) { z = uHigh * s0.x + 0.0006; show *= min(1.0, s0.x * 3.0); if (uCur.x > 0.5 && abs(aIds.x - uCur.x) > 0.5) { show *= 0.5; w *= 0.6; } } else { show *= s0.w; z = uHigh * s0.x + 0.0016; } if (show < 0.004) return;
  vec2 pa = uMid.xy + aA.xy / 32767.0 * uMid.z, pb = uMid.xy + aB.xy / 32767.0 * uMid.z, q = onTable(mix(pa, pb, e)); vec4 ca = uVP * vec4(laid(pa, aXA.xyz, z), 1.0), cb = uVP * vec4(laid(pb, aXB.xyz, z), 1.0); if (ca.w < 0.0004 || cb.w < 0.0004) return;
  float a = flatAng(q), md = moodAt(a), cr = crest(a), lime = limeAt(a), lit = uKind < 0.5 ? max(s0.z, s1.z) : 0.0; w *= 1.0 + 0.7 * min(1.0, cr + lime + lit);
  vec2 sa = ca.xy / ca.w * uRes * 0.5, sb = cb.xy / cb.w * uRes * 0.5, d = sb - sa; float l = length(d); d = l > 0.0001 ? d / l : vec2(1.0, 0.0); float half_ = w * 0.5 + 0.9;
  vec4 c = e < 0.5 ? ca : cb; vec2 off = vec2(-d.y, d.x) * side * half_ + d * (e < 0.5 ? -half_ : half_); gl_Position = c + vec4(off / uRes * 2.0 * c.w, 0.0, 0.0); vClip = gl_Position.xyw;
  vSide = side * half_; vWide = w * 0.5; vLen = l; vAlong = e < 0.5 ? -half_ : l + half_; vFade = show; vQ = q; vDash = (e < 0.5 ? aA.w : aA.w + length(aB.xy - aA.xy)) * uDash;
  vCol = mix(uLineA, uLineB, md); if (uKind < 0.5 && uEight > 0.0) { float pp = paperAt(md); vCol = eight > 0.5 ? mix(vCol, vec3(1.0 - pp), mix(0.6, 0.45, pp) * uEight) : mix(vCol, mix(uSeaA, uSeaB, md), 0.5 * uEight); } vCol = mix(vCol, uCrestC, min(1.0, cr)); vCol = mix(vCol, uHot, min(1.0, lime * 0.9)); vCol = mix(vCol, uLitC, lit); if (owed > 0.01) vCol = mix(uHollowA, uHollowB, md); else if (uKind > 0.5) vCol = uKind > 1.5 ? uPickC : uCur.x > 0.5 && abs(aIds.x - uCur.x) > 0.5 ? mix(uHot, uPale, st(aIds.x, 2).x) : mix(uRimC, mix(uHollowA, uHollowB, md), st(aIds.x, 2).x * (1.0 - st(aIds.x, 0).y)); if (uGlow > 0.5) vCol *= 1.0 - paperAt(md);      /* (a capital is asked: only its state keeps the white edge) */
}`;
export const RIB_F = SHARED + FLAT_MOOD + /* glsl */`
uniform float uKind, uGlow; uniform float uGlowBy; varying vec2 vQ; varying float vSide, vWide, vLen, vAlong, vFade, vDash; varying vec3 vCol;
void main() {
  float past = max(max(-vAlong, vAlong - vLen), 0.0), d = length(vec2(vSide, past)), a = clamp(vWide - d + 0.5, 0.0, 1.0) * vFade * inWindow(vQ);
  if (uKind > 1.5) { float f = fract(vDash), w = fwidth(vDash); a *= smoothstep(0.0, w, f) * (1.0 - smoothstep(0.6, 0.6 + w, f)); }
  gl_FragColor = vec4(vCol * a * (uGlow > 0.5 ? uGlowBy : 1.0), uGlow > 0.5 ? 0.0 : a);
}`;
/** THE TABLE under it: a fine grid in the dark, brighter near the land's middle; the gold wave rolls over it too */
export const TABLE_V = 'precision highp float; uniform mat4 uVP; uniform vec3 uFT, uFE, uFN; uniform float uDeepAt; varying vec2 vQ; varying vec3 vClip; void main() { vQ = position.xy * 3.0; gl_Position = uVP * vec4(uFT * uDeepAt + uFE * vQ.x + uFN * vQ.y, 1.0); vClip = gl_Position.xyw; }';
export const TABLE_F = SHARED + FLAT_MOOD + /* glsl */`
varying vec2 vQ; uniform vec2 uHeart; uniform float uStep;
float lines(float s, float wide) { vec2 g = vQ / s, w = fwidth(g), d = abs(fract(g - 0.5) - 0.5) / max(w, vec2(1e-6)); return 1.0 - smoothstep(wide * 0.5 - 0.5, wide * 0.5 + 0.7, min(d.x, d.y)); }
void main() { float a = flatAng(vQ), md = moodAt(a), cr = crest(a), near = exp(-pow(length((vQ - uHeart) * vec2(1.0, 0.8)) / 0.62, 2.0)); vec3 A = mix(uAirA, uAirB, md); float k = (near * 0.115 + lines(uStep, 1.3) * (0.05 + 0.16 * near) + lines(uStep * 5.0, 1.6) * (0.06 + 0.14 * near)) * uHow.z, pp = paperAt(md); vec3 c = A * k + mix(uEdgeA, uLineB, 0.8) * cr * (0.06 + 0.3 * lines(uStep, 1.3)) + uHot * limeAt(a) * 0.06; gl_FragColor = vec4(c, pp * k) * uShow; }`;
/** THE BOX's OWN GROUND (it lies on TABLE_V too): the look's sea, solid, right behind the Northeast's sheet and over all the rest — nothing that stands on the big map reaches through it */
export const PANE_F = SHARED + FLAT_MOOD + /* glsl */`
varying vec2 vQ;
void main() { float a = inWindow(vQ) * uShow; if (a < 0.004) discard; gl_FragColor = vec4(mix(uSeaA, uSeaB, moodAt(flatAng(vQ))) * a, a); gl_FragDepth = 1.0; }`;
