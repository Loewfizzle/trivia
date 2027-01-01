// THE ALIEN RUNNER — THE SHIP (R3 — docs/alienrun.md "THE SHIP"): the owner's UFO in flat silver, its green lights + its glass made in code. It waits at the end of the moon with its
// lights running round, then he flies it. y = its middle; it is 1.7 m wide.
import * as THREE from 'three';
import { own, CEL, celMat, edgeMat, edged, still, light, many } from './look.js';
import { forge, ball, lathe, tube, ring } from './forge.js';

export const SHIP_S = 0.9;
export function createShip(scene, hullGeo, plain) {
  const g = new THREE.Group(); scene.add(g); const mat = celMat({ rim: 0xffffff }), geo = edged(hullGeo || plain), hull = still(new THREE.Mesh(geo, mat)), edge = still(new THREE.Mesh(geo, edgeMat())); g.add(hull, edge);
  // the lights: twenty clean drops round the upper side, a run of brightness going round them
  const lampG = forge([[ball(0.052, 10, 8), 0x3dff7a, { size: [1.25, 0.8, 1.25] }]]), lamps = still(new THREE.InstancedMesh(lampG, new THREE.ShaderMaterial({ uniforms: own({ uRun: { value: 1 }, uPh: { value: 0 } }), vertexShader: 'varying float vA; varying float vD; varying float vN; void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vA = atan(instanceMatrix[3].x, instanceMatrix[3].z); vN = normalize(mat3(modelMatrix) * normal).y; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `${CEL} varying float vA; varying float vD; varying float vN; uniform float uPh; void main() { float k = 0.5 + 0.5 * cos(vA * 2.0 - uPh); k = smoothstep(0.25, 0.9, k); vec3 c = mix(vec3(0.05, 0.42, 0.22), vec3(0.30, 1.0, 0.48), 0.35 + 0.65 * k); c = mix(c, vec3(0.88, 1.0, 0.9), k * smoothstep(0.55, 0.75, vN)); gl_FragColor = vec4(arFog(c, vD), (0.18 + 0.72 * k)); }` }), 20));
  { const m = new THREE.Matrix4(); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; m.makeTranslation(Math.sin(a) * 0.845, 0.156, Math.cos(a) * 0.845); lamps.setMatrixAt(i, m); } } g.add(lamps);
  // the glass: seen through, brighter to its rim, one clean highlight
  const domeG = lathe([[0.525, 0], [0.525, 0.2], [0.5, 0.38], [0.42, 0.55], [0.3, 0.67], [0.15, 0.735], [0, 0.75]], 28), dome = still(new THREE.Mesh(domeG, light(new THREE.ShaderMaterial({ uniforms: own(), vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${CEL} varying vec3 vN; varying vec3 vV; void main() { vec3 n = normalize(vN), v = normalize(vV); float r = 1.0 - abs(dot(n, v)), w = fwidth(r) + 0.01; float a = 0.10 + 0.34 * smoothstep(0.62 - w, 0.62 + w, r); vec3 c = vec3(0.66, 0.90, 1.0) * a; float s = dot(n, normalize(vec3(0.62, 0.40, 0.68))), t = dot(n, normalize(vec3(0.52, 0.74, 0.43))); c += vec3(0.75) * (smoothstep(0.985, 0.988, s) + smoothstep(0.994, 0.996, t)); gl_FragColor = vec4(c, a); }` })))); dome.position.y = 0.235; dome.renderOrder = 6; g.add(dome);
  // the green light under it while it waits: a cone + a pool on the ground
  const poolM = light(new THREE.ShaderMaterial({ uniforms: own({ uK: { value: 1 } }), vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${CEL} varying vec2 vQ; uniform float uK; void main() { float d = length(vQ), q = max(0.0, 1.0 - d); gl_FragColor = vec4(vec3(0.16, 0.95, 0.42) * (q * q * 0.75 + 0.16 * smoothstep(0.62, 0.6, d)) * uK, 0.0); }` }));
  const pg = new THREE.PlaneGeometry(2, 2); pg.rotateX(-Math.PI / 2); const pool = still(new THREE.Mesh(pg, poolM)); pool.scale.set(2.1, 1, 2.1); pool.renderOrder = -4; scene.add(pool);
  const coneM = light(new THREE.ShaderMaterial({ uniforms: own({ uK: { value: 1 } }), side: THREE.DoubleSide, vertexShader: 'varying float vY; void main() { vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float vY; uniform float uK; void main() { gl_FragColor = vec4(vec3(0.12, 0.72, 0.32) * vY * 0.34 * uK, 0.0); }' })), cone = still(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.25, 1, 24, 1, true), coneM)); cone.renderOrder = 5; scene.add(cone);
  let ph = 0;
  return {
    g, dome, lamps, pool, cone, mat, show(on) { g.visible = on; if (!on) pool.visible = cone.visible = false; },
    /** S: x y z, turn (rx ry rz), run = how fast the lights go round, lid 0 … 1 (1 = shut), under = the light below (0: none), floor = where the ground lies, flash */
    draw(dt, x, y, z, rx, ry, rz, run, lid, under, floor, flash, size = 1) { g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(SHIP_S * size); ph += dt * run; lamps.material.uniforms.uPh.value = ph; dome.visible = lid > 0.02; dome.scale.set(1, 0.2 + 0.8 * lid, 1); dome.position.y = 0.235 + (1 - lid) * 0.5; mat.uniforms.uFlash.value = flash;
      pool.visible = cone.visible = under > 0.01; if (under > 0.01) { pool.position.set(x, floor + 0.03, z); cone.position.set(x, floor + (y - 0.2 - floor) / 2, z); cone.scale.y = y - 0.2 - floor; poolM.uniforms.uK.value = under; coneM.uniforms.uK.value = under; } },
  };
}
