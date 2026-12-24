// BORDERLINE — THE SHADERS (docs/borderline.md "THE PICTURE"). THE GLOBE is not a mesh: one quad asks, for every pixel, where its ray meets the ball — a perfect edge at every
// height, no seams, no triangles. THE BORDERS are ribbons: one instance a segment, its width given in pixels. Colours are the screen's own (no tone curve).
/** what every surface shares: the two moods, the wave that rolls between them, the lime one, who is lit */
export const SHARED = /* glsl */`
precision highp float; precision highp int;
uniform vec3 uT; uniform vec3 uEye; uniform vec4 uWave; uniform vec2 uLime; uniform vec3 uHot; uniform vec3 uPale; uniform vec3 uBlk; uniform vec3 uPickC; uniform float uSmall;
uniform vec3 uSeaA, uLandA, uDotsA, uEdgeA, uAirA, uLineA, uSeaB, uLandB, uDotsB, uEdgeB, uAirB, uLineB;
float angTo(vec3 n) { return 2.0 * asin(min(1.0, length(n - uT) * 0.5)); }
/* uWave: x = how far the change has rolled (radians) · y = its front's width · z = how bright the front is · w = the mood it starts from is gone (0 … 1: back to A) */
float moodAt(float a, float near) { float w = 1.0 - smoothstep(uWave.x - uWave.y * 0.35, uWave.x + 0.0001, a); return w * uWave.w * mix(1.0, near, uSmall); }
float crest(float a, float near) { float d = (a - uWave.x) / uWave.y, k = d > 0.0 ? exp(-d * d * 90.0) : 0.62 * exp(d * 5.0) + 0.38 * exp(-d * d * 160.0); return k * uWave.z * mix(1.0, near, uSmall); }
float limeAt(float a) { float w = uWave.y + uLime.x * 0.12, d = (a - uLime.x) / w; return (d > 0.0 ? exp(-d * d * 90.0) : 0.55 * exp(d * 2.6) + 0.45 * exp(-d * d * 90.0)) * uLime.y; }
`;
export const GLOBE_V = 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** uGlow = 1: only what gives light (the glow's own picture) */
export const GLOBE_F = SHARED + /* glsl */`
varying vec2 vP;
uniform vec3 uR, uU, uF, uGold; uniform vec4 uLens; /* tan half across, tan half up, the shift up, the height over the ground */
uniform sampler2D uWorldId, uLights, uRelief, uPal, uNearId, uSdf; uniform sampler2D uWideId; uniform float uWReach, uWExt, uBall, uSky; /* the country question's own map, farther out · the ball sinks away as the flat map lies down · the sky's mood then */
uniform float uGlow, uSpin, uNear, uReach, uExt, uSdfExt, uDeep, uLift, uFillAll, uPx;
uniform vec3 uE, uN; uniform vec2 uRes; uniform float uTime;
const float PI = 3.14159265;
vec4 pal(sampler2D t, ivec2 p, ivec2 size, bool wrap) { p.x = wrap ? (p.x + size.x) % size.x : clamp(p.x, 0, size.x - 1); p.y = clamp(p.y, 0, size.y - 1); int id = int(texelFetch(t, p, 0).r * 255.0 + 0.5); vec4 c = texelFetch(uPal, ivec2(id, 0), 0); return vec4(c.rgb, id > 0 ? 1.0 : 0.0); }
vec4 who(sampler2D t, vec2 uv, ivec2 size, bool wrap) { vec2 p = uv * vec2(size) - 0.5; ivec2 i = ivec2(floor(p)); vec2 f = p - floor(p); return mix(mix(pal(t, i, size, wrap), pal(t, i + ivec2(1, 0), size, wrap), f.x), mix(pal(t, i + ivec2(0, 1), size, wrap), pal(t, i + ivec2(1, 1), size, wrap), f.x), f.y); }
float dots(vec3 n, float step) { float la = asin(clamp(n.y, -1.0, 1.0)) / step, row = floor(la), k = max(4.0, floor(cos((row + 0.5) * step) * 2.0 * PI / step)); vec2 q = vec2(fract((atan(n.x, n.z) / (2.0 * PI) + 0.5) * k), la - row) - 0.5; return length(q); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main() {
  vec3 D = normalize(uF + uR * vP.x * uLens.x + uU * (vP.y - uLens.z) * uLens.y);
  float b = dot(uEye, D); vec3 M = uEye - D * b; float m = length(M);          /* the ray's nearest point to the middle of the ball */
  float edge = fwidth(m) * 1.1 + 1e-6, hit = b < 0.0 ? clamp((1.0 - m) / edge + 0.5, 0.0, 1.0) : 0.0;
  vec3 limb = m > 0.0 ? M / m : uT; float la = angTo(limb), lm = mix(uSky, moodAt(la, 0.0), uBall);
  float low = mix(0.62, 1.0, uLens.w), thick = min(0.16, 0.034 + 0.126 * uLens.w), k = clamp((1.0 + thick - m) / thick, 0.0, 1.0);
  vec3 air = mix(uAirA, uAirB * 0.72, lm) + uHot * limeAt(la) * 0.7;
  vec3 col = vec3(0.0);
  if (uGlow < 0.5) {
    vec2 s = vP * vec2(uRes.x / uRes.y, 1.0);
    vec3 neb = vec3(0.30, 0.15, 0.68) * 0.34 * exp(-dot(s - vec2(-0.36, 0.62), s - vec2(-0.36, 0.62)) * 2.2) + vec3(0.07, 0.24, 0.62) * 0.24 * exp(-dot(s - vec2(0.42, -0.42), s - vec2(0.42, -0.42)) * 2.6);
    col = vec3(0.019, 0.015, 0.05) + mix(neb, neb * vec3(0.42, 0.40, 0.12), lm * 0.9);
    col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  }
  hit *= uBall; float halo = b < 0.0 ? k * k * k * uBall : 0.0; col += air * halo * (uGlow > 0.5 ? 0.35 : 0.86) * low;
  if (hit > 0.0) {
    float t = -b - sqrt(max(0.0, 1.0 - min(1.0, m * m))); vec3 P = uEye + D * t, N = normalize(P);
    float a = angTo(N), face = clamp(-dot(N, D), 0.0, 1.0), rim = pow(1.0 - face, 3.0);
    float lon = atan(N.x, N.z) / (2.0 * PI) + 0.5, lonB = fract(lon + 0.5) - 0.5; float la01 = 0.5 - asin(clamp(N.y, -1.0, 1.0)) / PI;
    vec2 uv = vec2(fwidth(lon) <= fwidth(lonB) + 1e-6 ? lon : lonB, la01);
    vec4 w; vec2 q = vec2(dot(N, uE), dot(N, uN));
    bool close = uNear > 0.0 && a < uReach * 0.96, wide = !close && uNear > 0.0 && a < uWReach * 0.96;
    if (close) { w = who(uNearId, vec2(0.5 + q.x / uExt * 0.5, 0.5 - q.y / uExt * 0.5), ivec2(1024), false); w.a = clamp((w.a - 0.5) / max(fwidth(w.a), 0.04) + 0.5, 0.0, 1.0); }
    else if (wide) { w = who(uWideId, vec2(0.5 + q.x / uWExt * 0.5, 0.5 - q.y / uWExt * 0.5), ivec2(1024), false); w.a = clamp((w.a - 0.5) / max(fwidth(w.a), 0.04) + 0.5, 0.0, 1.0); }
    else { w = who(uWorldId, vec2(lon, la01), ivec2(2048, 1024), true); w.a = smoothstep(0.25, 0.75, w.a); }
    float land = w.a, md = moodAt(a, w.g), cr = crest(a, w.g), lime = limeAt(a);
    vec2 blur = vec2(uSpin, 0.0);
    float li = texture2D(uLights, uv).r, big = smoothstep(3.0, 9.0, 0.00307 / (uPx * t));      /* big: one point of the lights' picture covers many pixels — there the light lives in the dots, never as a smear */
    if (uSpin > 0.0005) { float j = hash(gl_FragCoord.xy) * 0.125; li = 0.0; for (int i = 0; i < 8; i++) li += texture2D(uLights, uv + blur * (float(i) * 0.125 + j)).r; li *= 0.24; land = mix(land, 0.4, min(0.75, uSpin * 26.0)); }
    vec3 sea = mix(uSeaA, uSeaB, md), ground = mix(uLandA, uLandB, md), dotC = mix(uDotsA, uDotsB, md), edgeC = mix(uEdgeA, uEdgeB, md);
    if (uGlow > 0.5) {
      vec2 gq = q / uSdfExt; float under = uLift > 0.0 && max(abs(gq.x), abs(gq.y)) < 0.985 ? smoothstep(-0.06, 0.0, (texture2D(uSdf, vec2(0.5 + gq.x * 0.5, 0.5 - gq.y * 0.5)).r * 255.0 - 128.0) / 127.0) : 0.0;
      vec3 g = uGold * li * land * mix(0.9, 0.16, big) * (1.0 - under) + mix(uEdgeA, uLineB, 0.8) * cr * 0.7 + uHot * (lime * 0.5 + w.r * 0.45);
      col = mix(col, g + edgeC * rim * 0.12, hit);
    } else {
      float relief = (texture2D(uRelief, uv).r - 0.5) * 2.0;
      float px = uPx * t;                                                   /* the ground one pixel covers */
      float oct = log2(max(px * 15.0, 1e-6)), o0 = floor(oct), of = oct - o0, s0 = exp2(o0);
      float r0 = 1.2 * px / s0 / max(face, 0.25);
      float dt = mix(1.0 - smoothstep(0.17 - r0, 0.17 + r0, dots(N, s0)), 1.0 - smoothstep(0.17 - r0 * 0.5, 0.17 + r0 * 0.5, dots(N, s0 * 2.0)), smoothstep(0.35, 0.65, of));
      dt *= smoothstep(0.05, 0.35, face) * (1.0 - min(1.0, uSpin * 60.0)) * smoothstep(0.17, 0.3, sqrt(max(0.0, 1.0 - N.y * N.y)));
      vec3 g = ground * (1.0 + relief * 0.75) + dotC * dt * 0.42;
      vec3 o = mix(sea, g, land);
      o += uGold * smoothstep(0.02, 0.75, li) * land * mix(1.05, 0.13 + dt * 1.35, big);
      o += edgeC * (rim * 0.95 + (1.0 - face) * 0.10);
      o = mix(o, uHot * (0.78 + relief * 0.1), w.r * land * 0.86);
      o = mix(o, uPickC * 0.62, w.b * land * 0.42);
      o += mix(uEdgeA, uLineB, 0.85) * cr * (0.22 + land * 0.46 + dt * 0.6) + uHot * lime * (0.08 + land * 0.24 + dt * 0.35);
      if (uLift > 0.001 && (close || wide)) {                                           /* the block's own light on the ground, and its soft shade on the far side of the lamp */
        vec2 sq = q / uSdfExt; vec4 z = vec4(0.5 + sq.x * 0.5, 0.5 - sq.y * 0.5, 0.0, 0.0);
        float inb = step(max(abs(sq.x), abs(sq.y)), 0.985), sd = (texture2D(uSdf, z.xy).r * 255.0 - 128.0) / 127.0 * uDeep;
        float off = min(uLift * 1.1, uDeep * 1.5), sh = (texture2D(uSdf, z.xy + vec2(-off, -off * 0.7) / uSdfExt * 0.5).r * 255.0 - 128.0) / 127.0 * uDeep;
        float W = min(uDeep * 0.55, 0.022);
        o *= 1.0 - inb * mix(0.12, 0.46, land) * smoothstep(-W, W * 0.35, sh);
        o += uBlk * inb * exp(-max(0.0, -sd) / (W * 0.42)) * smoothstep(-uDeep * 0.98, -uDeep * 0.6, sd) * (0.05 + 0.27 * uFillAll);
      }
      col = mix(col, o, hit);
    }
  }
  gl_FragColor = vec4(col, 1.0);
}`;
/** THE RIBBONS. One instance = the segment from point i to point i + 1; wide in PIXELS whatever the height; what is round the back of the ball is not drawn */
export const LINE_V = SHARED + /* glsl */`
attribute vec4 aA, aB; attribute vec4 aIds;
uniform mat4 uVP; uniform vec3 uC; uniform float uS, uLiftBy, uWide, uReach, uNear, uWReach, uOwn, uDim, uDash; uniform vec2 uRes, uKind; /* kind: x = 0 the globe's light set, 1 the sharp one, 2 the block's own, 3 the question's wide one · y = 1 smear */
uniform vec3 uAxis; uniform float uSmear; uniform sampler2D uPal;
varying float vSide, vFade, vWide, vRim, vLen, vAlong, vDash; varying vec3 vCol;
vec3 spin(vec3 p, float a) { float c = cos(a), s = sin(a); return p * c + cross(uAxis, p) * s + uAxis * dot(uAxis, p) * (1.0 - c); }
void main() {
  vec3 A = uC + aA.xyz * uS, B = uC + aB.xyz * uS; float e = position.x, side = position.y;
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vSide = side; vFade = 0.0; vWide = 1.0; vRim = 0.0; vLen = 1.0; vAlong = 0.0; vDash = -1.0; vCol = vec3(0.0);
  if (aA.w < 0.00002) return;
  vec3 mid = normalize(A + B); float up = dot(mid, uEye) - 1.0;
  if (up < -0.03) return;
  float a = angTo(mid);
  vec4 pa = texelFetch(uPal, ivec2(int(aIds.x + 0.5), 0), 0), pb = texelFetch(uPal, ivec2(int(aIds.y + 0.5), 0), 0);
  float near = max(pa.g, pb.g), hot = max(pa.r, pb.r), pick = max(pa.b, pb.b), md = moodAt(a, near), cr = crest(a, near), lime = limeAt(a);
  float show = 1.0;
  float inner = 1.0 - smoothstep(uReach * 0.86, uReach * 0.94, a), outer = 1.0 - smoothstep(uWReach * 0.86, uWReach * 0.94, a); bool ground = uKind.x < 1.5 || uKind.x > 2.5;
  if (uKind.x < 0.5) show = 1.0 - uNear * outer; else if (uKind.x < 1.5) show = uNear * inner; else if (uKind.x > 2.5) show = uNear * outer * (1.0 - inner);
  if (ground && uOwn > 0.5 && (abs(aIds.x - uOwn) < 0.5 || abs(aIds.y - uOwn) < 0.5)) show *= 1.0 - 0.9 * uDim * (1.0 - min(1.0, hot));      /* (the block has its own calm outline: the coast under it steps back) */
  if (show < 0.004) return;
  if (uKind.y > 0.5) {                                                       /* THE SMEAR: the strip a border sweeps while the globe whirls */
    vec3 p = side < 0.0 ? A : B; vec4 h = uVP * vec4(spin(p, uSmear * e), 1.0); if (h.w < 0.01) return; gl_Position = h; vFade = show * (1.0 - e) * 0.34 * smoothstep(0.0, 0.25, up); vCol = mix(uLineA, uLineB, md); vSide = 0.0; vRim = 1.0; return; }
  A *= 1.0 + uLiftBy; B *= 1.0 + uLiftBy;
  vec4 ca = uVP * vec4(A, 1.0), cb = uVP * vec4(B, 1.0); if (ca.w < 0.0004 || cb.w < 0.0004) return;
  vec2 sa = ca.xy / ca.w * uRes * 0.5, sb = cb.xy / cb.w * uRes * 0.5, d = sb - sa; float l = length(d); d = l > 0.0001 ? d / l : vec2(1.0, 0.0);
  float w = uWide * (1.0 + pick * (ground ? 1.0 : 0.0)) * (1.0 + 0.7 * min(1.0, cr + lime + hot * 1.4)), half_ = w * 0.5 + 0.9;
  vec4 c = e < 0.5 ? ca : cb; vec2 off = vec2(-d.y, d.x) * side * half_ + d * (e < 0.5 ? -half_ : half_);
  gl_Position = c + vec4(off / uRes * 2.0 * c.w, 0.0, 0.0);
  vSide = side * half_; vWide = w * 0.5; vLen = l; vAlong = e < 0.5 ? -half_ : l + half_;
  float high = dot(uEye, uEye) - 1.0; vRim = !ground ? 1.0 : smoothstep(0.0, 0.16 * min(1.0, high * 1.4) + 0.004, up);
  vFade = show; if (pick > 0.5 && ground) vDash = (aA.w + (e < 0.5 ? 0.0 : length(aB.xyz - aA.xyz))) * uDash;
  vCol = mix(uLineA, uLineB, md); vCol = mix(vCol, vec3(1.0, 0.95, 0.82), min(1.0, cr)); vCol = mix(vCol, uHot, min(1.0, lime * 0.9)); vCol = mix(vCol, vec3(1.0), hot); vCol = mix(vCol, uPickC, pick);
}`;
export const LINE_F = /* glsl */`
precision highp float; uniform float uAlpha, uGlow, uGlowBy; uniform vec4 uTint; varying float vSide, vFade, vWide, vRim, vLen, vAlong, vDash; varying vec3 vCol;
void main() {
  float past = max(max(-vAlong, vAlong - vLen), 0.0), d = length(vec2(vSide, past)), a = clamp(vWide - d + 0.5, 0.0, 1.0) * mix(0.16, 1.0, vRim); if (vDash >= 0.0) { float f = fract(vDash), w = fwidth(vDash); a *= smoothstep(0.0, w, f) * (1.0 - smoothstep(0.62, 0.62 + w, f)); }      /* THE WRONG PICK is dashed, as its button is */
  a *= vFade * uAlpha; vec3 c = mix(vCol, uTint.rgb, uTint.a); if (uGlow > 0.5) { c *= uGlowBy; }
  gl_FragColor = vec4(c * a, uGlow > 0.5 ? 0.0 : a);
}`;
/** THE BLOCK: top + walls. It is FULL, or a clear glass shell, or half way: `uFill` drains it from its middle outwards (by the distance to the border), `uBurst` fills it again out
 *  of the capital, `uRace` = the ring of light that runs from the border in to the capital (0 at the border, 1 there) */
export const BLOCK_V = /* glsl */`
precision highp float; attribute vec3 aN; attribute float aUp; uniform mat4 uVP; uniform vec3 uC; uniform float uS, uLift; uniform vec3 uE, uN; varying vec3 vN; varying float vUp; varying vec2 vQ; varying vec3 vP;
void main() { vec3 p = uC + position * uS, o = normalize(p); vN = aN; vUp = aUp; vQ = vec2(dot(o, uE), dot(o, uN)); vP = p * (1.0 + uLift * aUp); gl_Position = uVP * vec4(vP, 1.0); }`;
export const BLOCK_F = SHARED + /* glsl */`
varying vec3 vN; varying float vUp; varying vec2 vQ; varying vec3 vP; uniform sampler2D uSdf, uRelief; uniform vec3 uLamp, uE, uN; uniform vec2 uCap; uniform float uTop, uSdfExt, uDeep, uFill, uBurst, uRace, uGlow, uGlass, uKick, uR0;
void main() {
  float sd = clamp((texture2D(uSdf, vec2(0.5 + vQ.x / uSdfExt * 0.5, 0.5 - vQ.y / uSdfExt * 0.5)).r * 255.0 - 128.0) / 127.0, 0.0, 1.0);
  float cd = length(vQ - uCap), f = cd / (cd + sd * uDeep + 0.0002); if (uTop < 0.5) { sd = 0.0; f = 1.0; }
  float dw = 0.10, drain = uFill >= 1.0 ? 1.0 : 1.0 - smoothstep(uFill * 1.12 - dw, uFill * 1.12, sd); if (uFill <= 0.0) drain = 0.0;
  float bw = 0.12, burst = uBurst <= 0.0 ? 0.0 : uBurst >= 1.0 ? 1.0 : 1.0 - smoothstep(uBurst * 1.14 - bw, uBurst * 1.14, f), full = max(drain, burst);
  float front = (uFill > 0.0 && uFill < 1.0 ? exp(-pow((sd - uFill * 1.1) / 0.05, 2.0)) : 0.0) + (uBurst > 0.0 && uBurst < 1.0 ? exp(-pow((f - uBurst * 1.1) / 0.06, 2.0)) : 0.0);
  float ring = uRace > 0.0 && uRace < 1.0 ? exp(-pow((f - (1.0 - uRace)) / 0.045, 2.0)) + 0.35 * smoothstep(1.0 - uRace, 1.0, f) * (1.0 - uRace) : 0.0;
  vec3 up = normalize(vP), solid;
  if (uTop > 0.5) {
    float sun = dot(vQ, vec2(-0.55, 0.83)) / uR0;      /* the lamp stands over its far left corner: that side of the top is lighter */
    vec2 g = vec2(dFdx(sd), dFdy(sd)); float lon = atan(up.x, up.z) / 6.2831853 + 0.5, rel = (texture2D(uRelief, vec2(lon, 0.5 - asin(clamp(up.y, -1.0, 1.0)) / 3.14159265)).r - 0.5) * 2.0;
    float bevel = 1.0 - smoothstep(0.0, 0.16, sd); solid = uBlk * (0.80 + 0.13 * clamp(sun, -1.0, 1.0) + rel * 0.10 + bevel * 0.10) + vec3(0.10, 0.08, 0.10) * bevel;
  } else {
    float lam = clamp(dot(normalize(vN), uLamp), -1.0, 1.0); solid = uBlk * (0.30 + 0.30 * max(lam, 0.0) + 0.06 * lam) * mix(0.42, 1.0, vUp) + vec3(0.02, 0.05, 0.10) * (1.0 - vUp);
  }
  vec3 hollow = mix(uBlk, vec3(1.0), 0.25); float ga = uTop > 0.5 ? uGlass * (0.05 + 0.10 * exp(-sd * 9.0)) : uGlass * (0.10 + 0.22 * (1.0 - vUp));
  vec3 c = mix(hollow * ga, solid * (1.0 + uKick * 0.35), full); float a = mix(ga * 1.6, 1.0, full);
  vec3 lit = mix(uBlk, vec3(1.0), 0.55) * (front * 0.75 + ring * 0.85); c += lit; a = clamp(a + front * 0.7 + ring * 0.6, 0.0, 1.0);
  if (uGlow > 0.5) { gl_FragColor = vec4(solid * full * (0.13 + uKick * 0.25) + lit * 0.9, 1.0); return; }
  gl_FragColor = vec4(c, a);
}`;
export const STAR_V = SHARED + /* glsl */`
attribute vec4 aS; uniform vec3 uR, uU, uF; uniform vec4 uLens; uniform float uDpr, uTime, uSlide; varying float vA; varying vec3 vC;
void main() { vec2 p = aS.xy; p.y = mod(p.y + 1.0 + uSlide * (0.4 + aS.z), 2.0) - 1.0; vec3 D = normalize(uF + uR * p.x * uLens.x + uU * (p.y - uLens.z) * uLens.y); float b = dot(uEye, D), m = length(uEye - D * b);
  vA = (0.12 + aS.z * aS.z * 0.85) * (b < 0.0 ? smoothstep(1.0, 1.10, m) : 1.0) * (0.86 + 0.14 * sin(uTime * (0.6 + aS.w) + aS.w * 40.0)); vC = mix(vec3(0.75, 0.8, 1.0), vec3(1.0, 0.96, 1.0), fract(aS.w * 7.0));
  gl_Position = vec4(p, 0.0, 1.0); gl_PointSize = (1.0 + aS.z * aS.z * aS.z * 2.9) * uDpr; if (vA < 0.01) gl_Position = vec4(2.0); }`;
export const STAR_F = 'precision highp float; varying float vA; varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, a = vA * (1.0 - smoothstep(0.55, 1.0, d)); gl_FragColor = vec4(vC * a, 0.0); }';
export const QUAD_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export const BLUR_F = `precision highp float; uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv;
void main() { vec3 c = texture2D(tMap, vUv).rgb * 0.227; c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316; c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }`;
export const LAY_F = 'precision highp float; uniform sampler2D tMap; uniform float uBy; varying vec2 vUv; void main() { gl_FragColor = vec4(min(vec3(1.0), texture2D(tMap, vUv).rgb * uBy), 0.0); }';
