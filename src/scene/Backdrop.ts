import * as THREE from 'three';
import { clamp, smooth, track } from './math';

/**
 * Cinematic canyon backdrop — a single full-frustum plane rendered with a custom shader.
 *
 * Two photographic plates make one continuous descent:
 *   hero   (sky + red-sandstone walls)  → Sections 1–2, panned top → middle, zooming in so the walls close in
 *   ground (narrow corridor + sunlit sand) → Sections 3–4, panned middle → floor
 * The swap happens inside the darkest stretch of the "narrow shadow corridor" behind a noisy
 * dissolve + exposure dip, so the viewer never sees a cut. Both plates are graded into one palette.
 *
 * Live, always-moving details: depth-map parallax (pointer + scroll velocity), drifting
 * god rays from the sky gap, heat shimmer above the sand, film grain, impact flash.
 *
 * It is an opaque mesh in the scene on purpose: MeshPhysicalMaterial transmission (crystal cube,
 * glass cards) samples it, so the canyon is physically refracted through the glass.
 */

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uHero;
  uniform sampler2D uHeroDepth;
  uniform sampler2D uGround;
  uniform sampler2D uGroundDepth;
  uniform float uHeroAspect;
  uniform float uGroundAspect;
  uniform float uViewAspect;
  uniform float uPanHero;
  uniform float uPanGround;
  uniform float uZoomHero;
  uniform float uZoomGround;
  uniform float uShiftHero;   // horizontal framing offset (-1..1 of available room)
  uniform float uShiftGround;
  uniform float uMix;         // 0 hero → 1 ground
  uniform float uTime;
  uniform vec2  uPointer;
  uniform float uVelocity;
  uniform float uDark;        // corridor darkness
  uniform float uSkyLight;    // god-ray strength
  uniform vec2  uSun;         // god-ray origin in screen uv
  uniform float uShimmer;
  uniform float uFlash;
  uniform vec2  uFlashPos;
  uniform float uTextShade;   // readability scrim behind left-aligned copy
  uniform float uPortrait;
  uniform float uRays;        // 0 = off (low tier)
  uniform float uReady;

  // ---------- helpers ----------
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

  // "cover" mapping of an image into the view with zoom, vertical pan and horizontal shift.
  // (hero plate's sky gap already sits right of centre — behind the cube, away from the copy)
  vec2 coverUv(vec2 uv, float imgAspect, float zoom, float pan, float shift) {
    float r = imgAspect / uViewAspect;
    float fx = r < 1.0 ? 1.0 / zoom : 1.0 / (r * zoom);
    float fy = r < 1.0 ? r / zoom : 1.0 / zoom;
    float roomX = 1.0 - fx;
    float x0 = 0.5 - fx * 0.5 + shift * roomX * 0.5;
    float top = 1.0 - pan * (1.0 - fy);
    vec2 img = vec2(x0 + uv.x * fx, top - (1.0 - uv.y) * fy);
    return img;
  }

  // unified palette grade: obsidian shadows, terracotta mids, warm-beige highlights
  vec3 grade(vec3 c, float amount, float warm) {
    float l = luma(c);
    vec3 shadow = vec3(0.020, 0.015, 0.013);
    vec3 mid = vec3(0.42, 0.17, 0.085);
    vec3 high = vec3(0.96, 0.86, 0.76);
    vec3 toned = l < 0.35 ? mix(shadow, mid, smoothstep(0.0, 0.35, l)) : mix(mid, high, smoothstep(0.35, 0.95, l));
    vec3 g = mix(c, toned * (0.55 + 0.45 * c / max(l, 1e-3)), amount);
    g *= mix(vec3(1.0), vec3(1.08, 0.97, 0.88), warm);
    return g;
  }

  vec3 samplePlate(sampler2D tex, sampler2D dep, vec2 uv, float aspect, float zoom, float pan, float shift, float parallax, out float depth) {
    vec2 base = coverUv(uv, aspect, zoom, pan, shift);
    depth = texture2D(dep, base).r;
    vec2 par = (uPointer * vec2(-0.010, 0.008) + vec2(0.0, uVelocity * 0.012)) * (depth - 0.35) * parallax;
    // breathing camera drift, stronger on near layers
    par += vec2(sin(uTime * 0.11), cos(uTime * 0.09)) * 0.0035 * depth * parallax;
    vec2 p = base + par;
    // heat shimmer just above the sand
    float shimmerMask = uShimmer * smoothstep(0.55, 0.95, 1.0 - uv.y) * (1.0 - smoothstep(0.98, 1.0, 1.0 - uv.y));
    p.x += (fbm(vec2(p.y * 60.0, uTime * 1.3)) - 0.5) * 0.006 * shimmerMask;
    return texture2D(tex, clamp(p, 0.001, 0.999)).rgb;
  }

  void main() {
    vec2 uv = vUv;
    float dHero, dGround;
    vec3 hero = uMix < 0.999 ? samplePlate(uHero, uHeroDepth, uv, uHeroAspect, uZoomHero, uPanHero, uShiftHero, 1.0, dHero) : vec3(0.0);
    vec3 ground = uMix > 0.001 ? samplePlate(uGround, uGroundDepth, uv, uGroundAspect, uZoomGround, uPanGround, uShiftGround, 1.0, dGround) : vec3(0.0);
    if (uMix <= 0.001) dGround = 0.5;
    if (uMix >= 0.999) dHero = 0.5;

    hero = grade(hero, 0.22, 0.25);
    // warm peach sky instead of a blown-out white (keeps the crystal cube readable against it)
    float hl = smoothstep(0.62, 1.0, luma(hero));
    hero = mix(hero, hero * vec3(0.93, 0.76, 0.62), hl * 0.6);
    ground = grade(ground * vec3(1.06, 0.98, 0.94), 0.5, 0.55); // pull the darker plate into the same red family

    // noisy dissolve so the plate swap reads as light shifting in the corridor, never as a cut
    float n = fbm(uv * vec2(3.0, 5.0) + vec2(0.0, uTime * 0.05));
    float k = smoothstep(0.0, 1.0, clamp((uMix * 1.5 - 0.25) + (n - 0.5) * 0.6, 0.0, 1.0));
    vec3 col = mix(hero, ground, k);
    float depth = mix(dHero, dGround, k);

    // narrow-corridor darkness + depth haze (far = warmer, lighter haze)
    col *= 1.0 - uDark * (0.55 + 0.25 * depth);
    vec3 haze = vec3(0.55, 0.34, 0.22);
    col = mix(col, haze * (0.4 + 0.6 * (1.0 - uDark)), (1.0 - depth) * 0.12);

    // god rays from the sky gap (radial accumulation of bright sky)
    if (uRays > 0.5 && uSkyLight > 0.01) {
      vec2 dir = (uv - uSun);
      float acc = 0.0, w = 1.0;
      vec2 p = uv;
      for (int i = 0; i < 14; i++) {
        p -= dir * 0.055;
        vec3 s = mix(texture2D(uHero, coverUv(p, uHeroAspect, uZoomHero, uPanHero, uShiftHero)).rgb,
                     texture2D(uGround, coverUv(p, uGroundAspect, uZoomGround, uPanGround, uShiftGround)).rgb, k);
        acc += smoothstep(0.62, 0.95, luma(s)) * w;
        w *= 0.9;
      }
      float flicker = 0.85 + 0.15 * fbm(vec2(uTime * 0.25, uv.x * 3.0));
      col += vec3(1.0, 0.78, 0.55) * acc * 0.045 * uSkyLight * flicker;
    }

    // impact flash (ember bloom on the wall)
    float fd = length((uv - uFlashPos) * vec2(uViewAspect, 1.0));
    col += vec3(1.0, 0.55, 0.22) * uFlash * exp(-fd * 3.0) * 1.4;

    // readability scrim for left-aligned copy (desktop) / top copy (portrait)
    float scrimL = (1.0 - smoothstep(0.32, 0.74, uv.x)) * (1.0 - uPortrait);
    float scrimT = smoothstep(0.18, 0.78, uv.y) * uPortrait;
    col *= 1.0 - uTextShade * mix(0.74, 0.82, uPortrait) * max(scrimL, scrimT);

    // vignette
    vec2 vq = (uv - 0.5) * vec2(uViewAspect > 1.0 ? 1.0 : 1.3, 1.0);
    col *= 1.0 - smoothstep(0.35, 1.05, length(vq)) * 0.55;

    // film grain
    float g = hash(uv * vec2(1920.0, 1080.0) + fract(uTime * 7.3) * 100.0) - 0.5;
    col += g * 0.028;

    col *= uReady;
    // the photograph stays below the bloom threshold: only true HDR emitters (MCTS paths, sparks,
    // ember edges) glow; a bright sky must never flood the frame on bloom-enabled tiers
    col = min(col, vec3(0.94)) + max(col - 0.94, 0.0) * 0.15;
    gl_FragColor = vec4(max(col, 0.0), 1.0);
    #include <colorspace_fragment>
  }
`;

export interface BackdropTextures {
  hero: THREE.Texture;
  heroDepth: THREE.Texture;
  ground: THREE.Texture;
  groundDepth: THREE.Texture;
}

export class Backdrop {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  uniforms: Record<string, THREE.IUniform>;
  private distance = 60;

  constructor(tex: BackdropTextures, rays: boolean) {
    const img = (t: THREE.Texture) => t.image as { width: number; height: number };
    this.uniforms = {
      uHero: { value: tex.hero },
      uHeroDepth: { value: tex.heroDepth },
      uGround: { value: tex.ground },
      uGroundDepth: { value: tex.groundDepth },
      uHeroAspect: { value: img(tex.hero).width / img(tex.hero).height },
      uGroundAspect: { value: img(tex.ground).width / img(tex.ground).height },
      uViewAspect: { value: 1.6 },
      uPanHero: { value: 0 },
      uPanGround: { value: 0 },
      uZoomHero: { value: 1.1 },
      uZoomGround: { value: 1.2 },
      uShiftHero: { value: 0 },
      uShiftGround: { value: 0 },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
      uVelocity: { value: 0 },
      uDark: { value: 0 },
      uSkyLight: { value: 1 },
      uSun: { value: new THREE.Vector2(0.62, 1.05) },
      uShimmer: { value: 0 },
      uFlash: { value: 0 },
      uFlashPos: { value: new THREE.Vector2(0.9, 0.6) },
      uTextShade: { value: 1 },
      uPortrait: { value: 0 },
      uRays: { value: rays ? 1 : 0 },
      uReady: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: this.uniforms,
      depthWrite: false,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    this.mesh.renderOrder = -10;
    this.mesh.frustumCulled = false;
    this.mesh.name = 'backdrop';
  }

  /** keep the plane exactly filling the camera frustum */
  fit(camera: THREE.PerspectiveCamera) {
    const h = 2 * this.distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const w = h * camera.aspect;
    this.mesh.scale.set(w * 1.02, h * 1.02, 1);
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    this.mesh.position.copy(camera.position).addScaledVector(dir, this.distance);
    this.mesh.quaternion.copy(camera.quaternion);
    this.uniforms.uViewAspect.value = camera.aspect;
    this.uniforms.uPortrait.value = camera.aspect < 1 ? 1 : 0;
  }

  /** map the story timeline to the camera's journey down the canyon */
  update(t: number, time: number, portrait: boolean) {
    const u = this.uniforms;
    u.uTime.value = time;
    // Hero plate: top (sky + walls) → middle (narrow corridor), zooming in so walls close in
    u.uPanHero.value = track(t, [
      [0, 0.0],
      [1, 0.42],
      [2, 0.62],
      [2.8, 0.86],
    ]);
    u.uZoomHero.value = track(t, [
      [0, portrait ? 1.35 : 1.08],
      [1, portrait ? 1.6 : 1.25],
      [2, portrait ? 1.75 : 1.4],
      [2.8, portrait ? 1.9 : 1.55],
    ]);
    // Ground plate: corridor → sunlit sandy floor
    u.uPanGround.value = track(t, [
      [2.0, 0.12],
      [3, 0.38],
      [4, 0.6],
      [5, 1.0],
    ]);
    u.uZoomGround.value = track(t, [
      [2.0, portrait ? 1.8 : 1.5],
      [3, portrait ? 1.6 : 1.32],
      [4, portrait ? 1.5 : 1.22],
      [5, portrait ? 1.55 : 1.06],
    ]);
    u.uShiftHero.value = portrait ? 0.35 : 0.25;
    u.uShiftGround.value = portrait ? -0.1 : -0.25;
    u.uMix.value = smooth(clamp((t - 2.05) / 0.75));
    // corridor darkness peaks while the plates swap; the floor is sunlit again
    u.uDark.value = track(t, [
      [0, 0.0],
      [1, 0.18],
      [2, 0.32],
      [2.45, 0.5],
      [3, 0.3],
      [4, 0.22],
      [5, 0.05],
    ]);
    u.uSkyLight.value = track(t, [
      [0, 1.0],
      [1.4, 0.6],
      [2.4, 0.15],
      [4, 0.35],
      [5, 0.9],
    ]);
    // sun direction drifts: through the sky gap → down the corridor onto the sand
    const sunX = track(t, [
      [0, 0.66],
      [2, 0.6],
      [5, 0.45],
    ]);
    u.uSun.value.set(sunX + Math.sin(time * 0.05) * 0.02, track(t, [[0, 1.05], [5, 0.75]]));
    u.uShimmer.value = track(t, [
      [3.6, 0],
      [5, 1],
    ]);
    u.uTextShade.value = track(t, [
      [0, 0.85],
      [3, 0.9],
      [4.4, 0.4],
    ]);
  }
}
