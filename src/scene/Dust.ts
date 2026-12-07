import * as THREE from 'three';
import { rng } from './math';

/**
 * Ambient canyon dust drifting through the sun shafts (always alive, even when the user stops
 * scrolling) + one-shot dust bursts (cube impact, stone landing).
 */
const ambientVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixel;
  uniform float uFall;   // vertical drift following the camera's descent
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float t = uTime * (0.05 + aSeed * 0.05);
    p.x += sin(t * 2.0 + aSeed * 31.0) * 0.6 + t * 0.4;
    p.y += cos(t * 1.7 + aSeed * 17.0) * 0.4 + uFall;
    p.z += sin(t * 1.3 + aSeed * 7.0) * 0.5;
    // wrap inside the volume
    p.x = mod(p.x + 9.0, 18.0) - 9.0;
    p.y = mod(p.y + 6.0, 12.0) - 6.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed) + aSeed * 50.0);
    vAlpha = twinkle * smoothstep(-26.0, -5.0, mv.z) * (1.0 - smoothstep(-2.5, -0.8, mv.z));
    gl_PointSize = (0.6 + aSeed * 1.6) * uPixel / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const ambientFragment = /* glsl */ `
  uniform float uIntensity;
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, r) * vAlpha * uIntensity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

const burstVertex = /* glsl */ `
  attribute vec3 aVel;
  attribute float aSeed;
  uniform float uAge;
  uniform float uPixel;
  uniform vec3 uOrigin;
  varying float vAlpha;
  void main() {
    float age = uAge * (0.7 + aSeed * 0.6);
    vec3 p = uOrigin + aVel * (1.0 - exp(-age * 2.2)) / 2.2 + vec3(0.0, -0.6 * age * age * aSeed, 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = (1.0 - smoothstep(0.0, 2.4, age)) * step(0.0, uAge);
    gl_PointSize = (1.5 + aSeed * 4.0) * (1.0 + age) * uPixel / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const burstFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, r) * vAlpha * 0.55;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

export class Dust {
  group = new THREE.Group();
  private ambient: THREE.ShaderMaterial;
  private bursts: { mat: THREE.ShaderMaterial; pts: THREE.Points; start: number }[] = [];

  constructor(count: number) {
    const r = rng(77);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() * 2 - 1) * 9;
      pos[i * 3 + 1] = (r() * 2 - 1) * 6;
      pos[i * 3 + 2] = -14 + r() * 18;
      seed[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    this.ambient = new THREE.ShaderMaterial({
      vertexShader: ambientVertex,
      fragmentShader: ambientFragment,
      uniforms: {
        uTime: { value: 0 },
        uPixel: { value: 40 },
        uFall: { value: 0 },
        uIntensity: { value: 0.5 },
        uColor: { value: new THREE.Color('#ffd6ad') },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const pts = new THREE.Points(g, this.ambient);
    pts.frustumCulled = false;
    pts.renderOrder = 8;
    this.group.add(pts);

    for (let b = 0; b < 2; b++) {
      const n = 180;
      const vel = new Float32Array(n * 3);
      const s = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2;
        const up = r();
        const sp = 1 + r() * 3.5;
        vel[i * 3] = Math.cos(a) * sp;
        vel[i * 3 + 1] = up * sp * (b === 0 ? 0.9 : 0.35);
        vel[i * 3 + 2] = Math.sin(a) * sp * 0.6;
        s[i] = r();
      }
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      bg.setAttribute('aVel', new THREE.BufferAttribute(vel, 3));
      bg.setAttribute('aSeed', new THREE.BufferAttribute(s, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: burstVertex,
        fragmentShader: burstFragment,
        uniforms: {
          uAge: { value: -1 },
          uPixel: { value: 40 },
          uOrigin: { value: new THREE.Vector3() },
          uColor: { value: new THREE.Color(b === 0 ? '#ffc898' : '#d9b08c') },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      const bp = new THREE.Points(bg, mat);
      bp.frustumCulled = false;
      bp.renderOrder = 9;
      bp.visible = false;
      this.group.add(bp);
      this.bursts.push({ mat, pts: bp, start: -1 });
    }
  }

  burst(kind: 0 | 1, origin: THREE.Vector3, time: number) {
    const b = this.bursts[kind];
    b.mat.uniforms.uOrigin.value.copy(origin);
    b.start = time;
    b.pts.visible = true;
  }

  update(time: number, intensity: number, fall: number, pixelScale: number) {
    this.ambient.uniforms.uTime.value = time;
    this.ambient.uniforms.uIntensity.value = intensity;
    this.ambient.uniforms.uFall.value = fall;
    this.ambient.uniforms.uPixel.value = pixelScale * 0.02;
    this.bursts.forEach((b) => {
      if (b.start < 0) return;
      const age = time - b.start;
      b.mat.uniforms.uAge.value = age;
      b.mat.uniforms.uPixel.value = pixelScale * 0.02;
      if (age > 3.5) {
        b.pts.visible = false;
        b.start = -1;
      }
    });
  }
}
