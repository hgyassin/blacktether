import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ORBIT_CARDS } from '../content/copy';
import { Backdrop } from './Backdrop';
import { CrystalCube, createGlassMaterial } from './CrystalCube';
import { Dust } from './Dust';
import { createObsidianStone } from './ObsidianStone';
import { OrbitCards } from './OrbitCards';
import { Shards } from './Shards';
import { stageFor, type Pose, type Stage } from './layout';
import { clamp, damp, easeInCubic, easeOutCubic, invLerp, lerp, noise1, smooth } from './math';
import { settingsFor, type QualitySettings, type Tier } from './quality';
import { emit, story } from './story';

const IMPACT_T = 4.42;

export interface EngineOptions {
  tier: Tier;
  plateWidth: 1024 | 1600 | 2560;
  capture?: boolean;
}

/**
 * The persistent cinematic scene. One renderer, one scene, one camera for the whole page:
 * the obsidian stone and the crystal cube are never re-created between sections — every
 * section transition is a continuous function of the scroll timeline (story.t).
 */
export class CinematicEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  private composer?: EffectComposer;
  private bloom?: UnrealBloomPass;
  private q: QualitySettings;
  private clock = new THREE.Timer();
  private raf = 0;
  private running = false;
  private disposed = false;

  private backdrop?: Backdrop;
  private cube: CrystalCube;
  private cubeAnchor = new THREE.Group(); // position/scale; cube.group carries rotation
  private stone: THREE.Mesh;
  private stoneHolder = new THREE.Group();
  private cards?: OrbitCards;
  private shards: Shards;
  private dust: Dust;
  private sun: THREE.DirectionalLight;
  private ember: THREE.PointLight;
  private ground: THREE.Mesh<THREE.PlaneGeometry, THREE.ShadowMaterial>;
  private blob: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  private stage!: Stage;
  private tS = 0; // smoothed story time
  private time = 0;
  private lastT = 0;
  private velocity = 0;
  private visibility = 0.24;
  private hoverAmt = 0;
  private phase: 'intact' | 'shattered' = 'intact';
  private impactTime = -10;
  private stoneFrom = new THREE.Vector3();
  private stoneAnim: 'none' | 'falling' | 'returning' = 'none';
  private stoneAnimStart = 0;
  private stoneFromScale = 1;
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private frameTimes: number[] = [];
  private dpr = 1;
  private pixelScale = 1000;
  private ready = false;

  constructor(canvas: HTMLCanvasElement, private opts: EngineOptions) {
    this.q = settingsFor(opts.tier);
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: this.q.antialias,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!opts.capture,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.setClearColor('#0d0b0a');
    this.renderer.shadowMap.enabled = this.q.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    (this.renderer as unknown as { transmissionResolutionScale: number }).transmissionResolutionScale = this.q.transmissionScale;

    // --- lights: warm sun through the sky gap, cool sky fill, ember rim from the canyon walls
    this.scene.add(new THREE.HemisphereLight('#cfd8e2', '#3b2216', 0.7));
    this.sun = new THREE.DirectionalLight('#ffd8b0', 3.2);
    this.sun.position.set(5, 9, 6);
    this.sun.castShadow = this.q.shadows;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -8;
    this.sun.shadow.camera.right = 8;
    this.sun.shadow.camera.top = 8;
    this.sun.shadow.camera.bottom = -8;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.radius = 6;
    this.scene.add(this.sun, this.sun.target);
    const rim = new THREE.DirectionalLight('#f09454', 1.6);
    rim.position.set(-6, 2, -6);
    this.scene.add(rim);
    this.ember = new THREE.PointLight('#d97736', 0, 6, 1.6);
    this.scene.add(this.ember);

    // --- hero objects
    this.cube = new CrystalCube(opts.tier);
    this.cubeAnchor.add(this.cube.group);
    this.scene.add(this.cubeAnchor);
    this.stone = createObsidianStone(1.3);
    this.stoneHolder.add(this.stone);
    this.scene.add(this.stoneHolder);

    const shardMat = createGlassMaterial(opts.tier, { thickness: 0.4 });
    shardMat.opacity = opts.tier === 'low' ? 0.42 : 0.88;
    this.shards = new Shards(shardMat, this.cube.size);
    this.scene.add(this.shards.group);

    this.dust = new Dust(this.q.dust);
    this.scene.add(this.dust.group);

    // ground: shadow catcher on the photographed sand + soft contact blob
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0, color: '#1a0d06', depthWrite: false }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
    this.blob = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, opacity: 0, toneMapped: false })
    );
    this.blob.rotation.x = -Math.PI / 2;
    this.scene.add(this.blob);

    if (!story.orbitInDom) {
      this.cards = new OrbitCards(ORBIT_CARDS, opts.tier);
      this.scene.add(this.cards.group);
    }

    this.bindInput();
    this.resize();
    window.addEventListener('resize', this.resize);
    window.visualViewport?.addEventListener('resize', this.resize);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  // ------------------------------------------------------------------ assets
  async load() {
    const loader = new THREE.TextureLoader();
    const w = this.opts.plateWidth;
    const groundW = 1024;
    const get = (url: string, color: boolean) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(
          url,
          (t) => {
            t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
            t.anisotropy = 4;
            t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
            res(t);
          },
          undefined,
          rej
        )
      );
    const [hero, heroDepth, ground, groundDepth] = await Promise.all([
      get(`/plates/hero-${w}.webp`, true),
      get('/plates/hero-depth.png', false),
      get(`/plates/ground-${groundW}.webp`, true),
      get('/plates/ground-depth.png', false),
    ]);
    if (this.disposed) return;
    this.backdrop = new Backdrop({ hero, heroDepth, ground, groundDepth }, this.q.rays);
    this.scene.add(this.backdrop.mesh);
    this.scene.environment = buildEnvironment(this.renderer, hero.image as HTMLImageElement);
    this.setupComposer();
    this.resize();
    // compile shaders up-front so the first scroll never hitches
    this.renderer.compile(this.scene, this.camera);
  }

  private setupComposer() {
    if (!this.q.bloom) return;
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: this.q.antialias ? 4 : 0 }));
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.6, 0.92);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  // ------------------------------------------------------------------ lifecycle
  start() {
    if (this.running) return;
    this.running = true;
    this.clock.reset();
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this.clock.update();
      const dt = Math.min(this.clock.getDelta(), 1 / 20);
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    window.removeEventListener('resize', this.resize);
    window.visualViewport?.removeEventListener('resize', this.resize);
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('click', this.onClick);
    this.renderer.dispose();
    this.composer?.dispose();
  }

  private onVisibility = () => {
    if (document.hidden) this.stop();
    else {
      this.clock.update();
      this.start();
    }
  };

  resize = () => {
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, window.visualViewport?.height ?? 0);
    this.dpr = Math.min(window.devicePixelRatio || 1, this.q.maxDpr);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.composer?.setPixelRatio(this.dpr);
    this.composer?.setSize(w, h);
    this.bloom?.resolution.set(w / 2, h / 2);
    this.camera.aspect = w / h;
    this.camera.fov = this.camera.aspect < 1.05 ? 46 : 35;
    this.camera.updateProjectionMatrix();
    this.stage = stageFor(this.camera.aspect, story.orbitInDom);
    this.pixelScale = h * this.dpr;
  };

  // ------------------------------------------------------------------ input
  private bindInput() {
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDown, { passive: true });
    window.addEventListener('click', this.onClick);
  }

  private onPointerMove = (e: PointerEvent) => {
    story.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    story.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    story.pointer.active = true;
    story.pointer.type = e.pointerType;
  };

  private onPointerDown = (e: PointerEvent) => {
    this.onPointerMove(e);
    if (e.pointerType !== 'mouse') {
      // touch has no hover: a tap on the cube illuminates it for a moment
      this.ndc.set(story.pointer.x, story.pointer.y);
      this.raycaster.setFromCamera(this.ndc, this.camera);
      if (this.raycaster.intersectObject(this.cube.glass, false).length) story.tapPulse = performance.now();
    }
  };

  private onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a,button,input,label,textarea,select,[role="button"]')) return;
    if (!this.cards) return;
    this.ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const i = this.cards.pick(this.raycaster);
    if (i >= 0) {
      story.focusedCard = i;
      story.lastCardInteraction = performance.now();
      emit({ type: 'focus-card', index: i });
    }
  };

  // ------------------------------------------------------------------ helpers
  /** screen-space pose → world position + uniform scale for an object of base size `base` */
  private place(p: Pose, base: number, out: THREE.Vector3) {
    const dist = this.camera.position.z - p.z;
    const visH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const visW = visH * this.camera.aspect;
    out.set((p.sx - 0.5) * visW, (0.5 - p.sy) * visH, p.z);
    return (p.size * visH) / base;
  }

  // ------------------------------------------------------------------ frame
  private frame(dt: number) {
    const reduced = story.reducedMotion;
    this.time += reduced ? 0 : dt;
    const time = this.time;
    this.tS = Math.abs(story.t - this.tS) > 2 ? story.t : damp(this.tS, story.t, 9, dt);
    const t = this.tS;
    this.velocity = damp(this.velocity, clamp((t - this.lastT) / Math.max(dt, 1e-3), -3, 3), 6, dt);
    this.lastT = t;
    this.update(t, time, dt);
    this.render();
    this.governor(dt);
    if (!this.ready && this.backdrop) {
      this.ready = true;
      emit({ type: 'ready' });
    }
  }

  /** deterministic frame for video capture: render the story at (t, time) */
  captureFrame(t: number, time: number, dt = 1 / 30) {
    this.time = time;
    this.tS = t;
    this.update(t, time, dt);
    this.render();
  }

  private update(t: number, time: number, dt: number) {
    const reduced = story.reducedMotion;
    const tmp = new THREE.Vector3();

    // ---------- camera: gentle pointer parallax + breathing + impact shake
    const px = story.pointer.active && !reduced ? story.pointer.x : 0;
    const py = story.pointer.active && !reduced ? story.pointer.y : 0;
    const shakeAge = time - this.impactTime;
    const shake = reduced ? 0 : Math.max(0, 1 - shakeAge / 0.7) * (shakeAge >= 0 ? 1 : 0);
    this.camera.position.set(
      damp(this.camera.position.x, px * 0.18 + Math.sin(time * 0.13) * 0.05, 3, dt) + noise1(time * 40, 1) * 0.12 * shake,
      damp(this.camera.position.y, py * 0.12 + Math.cos(time * 0.11) * 0.04, 3, dt) + noise1(time * 40, 2) * 0.12 * shake,
      10
    );
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld();

    // ---------- backdrop journey
    if (this.backdrop) {
      this.backdrop.fit(this.camera);
      this.backdrop.update(t, time, this.camera.aspect < 1.05);
      const u = this.backdrop.uniforms;
      u.uPointer.value.set(px, py);
      u.uVelocity.value = this.velocity;
      u.uFlash.value = reduced ? 0 : Math.max(0, 1 - shakeAge / 0.5) * (shakeAge >= 0 ? 1 : 0);
      u.uReady.value = Math.min(1, u.uReady.value + dt * 1.5);
    }

    // ---------- hover / tap illumination
    this.ndc.set(px, py);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const overCube = story.pointer.type === 'mouse' && story.pointer.active && this.cube.group.visible && this.raycaster.intersectObject(this.cube.glass, false).length > 0;
    if (overCube !== story.hoverCube) {
      story.hoverCube = overCube;
      emit({ type: 'hover-cube', value: overCube });
    }
    const tapped = performance.now() - story.tapPulse < 2200;
    this.hoverAmt = damp(this.hoverAmt, overCube || tapped ? 1 : 0, 6, dt);

    // ---------- visibility: 24% pulsating in the hero → 70% on hover and from Section 2 on
    const pulse = reduced ? 0 : Math.sin(time * 2.1) * 0.05 + Math.sin(time * 0.7) * 0.02;
    const heroV = lerp(0.24 + pulse, 0.7 + pulse * 0.3, this.hoverAmt);
    const later = smooth(invLerp(0.15, 0.85, t));
    this.visibility = lerp(heroV, 0.7 + pulse * 0.2, later);
    const mcts = smooth(invLerp(2.2, 2.9, t)) * (1 - smooth(invLerp(4.2, IMPACT_T, t)));

    // ---------- cube pose along the story
    const S = this.stage;
    const pose = S.cube(Math.min(t, 4));
    let scale = this.place(pose, this.cube.size, tmp);
    const pos = tmp.clone();
    if (t > 4) {
      // S3 → S4: the cube accelerates into the canyon wall
      const k = easeInCubic(invLerp(4, IMPACT_T, t));
      const ip = new THREE.Vector3();
      const iscale = this.place(S.impact, this.cube.size, ip);
      pos.lerp(ip, k);
      scale = lerp(scale, iscale, k);
    }
    // S3 vibration: the exploit path is "live"
    const vib = reduced ? 0 : mcts * 0.025 * scale;
    pos.x += noise1(time * 38, 3) * vib;
    pos.y += noise1(time * 41, 4) * vib;
    this.cubeAnchor.position.copy(pos);
    this.cubeAnchor.scale.setScalar(scale);
    // rotation: idle drift + scripted roll down the canyon + tumble into the wall
    const roll = smooth(clamp(t)) * Math.PI * 0.5 + smooth(invLerp(2, 3, t)) * Math.PI * 0.25;
    const tumble = easeInCubic(invLerp(4, IMPACT_T, t)) * Math.PI * 2.2;
    this.cube.group.rotation.set(
      0.5 + Math.sin(time * 0.5) * 0.08 + tumble * 0.5 + noise1(time * 30, 5) * 0.02 * mcts,
      time * 0.22 + t * 0.6,
      -roll - tumble + Math.cos(time * 0.4) * 0.05
    );
    this.cube.update(time, this.visibility, mcts, this.pixelScale);
    this.ember.position.copy(pos);
    this.ember.intensity = mcts * 6 + this.hoverAmt * 1.5;

    // ---------- shatter state machine (time-based explosion, reversible by scrolling back)
    const groundPose = S.stoneRest;
    const restPos = new THREE.Vector3();
    const restScale = this.place(groundPose, 1.3, restPos);
    const groundY = restPos.y - 0.65 * restScale;
    if (t >= IMPACT_T && this.phase === 'intact') {
      this.phase = 'shattered';
      this.impactTime = time;
      const impactDir = new THREE.Vector3(1, 0.1, -0.3).normalize();
      this.shards.explode(this.cube.group, impactDir, reduced);
      this.cube.setVisible(false);
      this.stoneFrom.copy(this.stoneHolder.position);
      this.stoneFromScale = this.stoneHolder.scale.x;
      this.stoneAnim = reduced ? 'none' : 'falling';
      this.stoneAnimStart = time;
      this.dust.burst(0, pos, time);
      if (this.backdrop) {
        tmp.copy(pos).project(this.camera);
        this.backdrop.uniforms.uFlashPos.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5);
      }
    } else if (t < IMPACT_T - 0.05 && this.phase === 'shattered') {
      this.phase = 'intact';
      this.shards.reassemble();
      this.stoneFrom.copy(this.stoneHolder.position);
      this.stoneFromScale = this.stoneHolder.scale.x;
      this.stoneAnim = 'returning';
      this.stoneAnimStart = time;
    }
    this.shards.restZ = restPos.z;
    const shardsVisible = this.shards.update(dt, this.cube.group, groundY);
    if (this.phase === 'intact' && !shardsVisible) this.cube.setVisible(true);

    // ---------- obsidian stone: inside the cube until impact, then falls to the sand
    const inCubeScale = scale * 1.0;
    if (this.phase === 'intact') {
      if (this.stoneAnim === 'returning') {
        const k = easeOutCubic(Math.min(1, (time - this.stoneAnimStart) / 0.8));
        this.stoneHolder.position.lerpVectors(this.stoneFrom, pos, k);
        this.stoneHolder.scale.setScalar(lerp(this.stoneFromScale, inCubeScale, k));
        if (k >= 1) this.stoneAnim = 'none';
      } else {
        this.stoneHolder.position.copy(pos);
        this.stoneHolder.scale.setScalar(inCubeScale);
      }
      this.stone.rotation.set(Math.sin(time * 0.6) * 0.12, -time * 0.35 + t * 0.4, 0.18 + Math.cos(time * 0.5) * 0.06);
    } else {
      const restY = restPos.y;
      if (this.stoneAnim === 'falling') {
        const k = Math.min(1, (time - this.stoneAnimStart) / 1.25);
        const e = easeOutBounce(k);
        this.stoneHolder.position.set(lerp(this.stoneFrom.x, restPos.x, easeOutCubic(k)), lerp(this.stoneFrom.y, restY, e), lerp(this.stoneFrom.z, restPos.z, k));
        this.stoneHolder.scale.setScalar(lerp(this.stoneFromScale, restScale, easeOutCubic(k)));
        this.stone.rotation.x = lerp(this.stone.rotation.x, 0, k * 0.2);
        this.stone.rotation.z = lerp(this.stone.rotation.z, 0.16, k * 0.2);
        this.stone.rotation.y += dt * (1 - k) * 4;
        if (k > 0.62 && !this.dustLanded) {
          this.dustLanded = true;
          this.dust.burst(1, new THREE.Vector3(restPos.x, groundY + 0.05, restPos.z), time);
        }
        if (k >= 1) this.stoneAnim = 'none';
      } else {
        this.stoneHolder.position.set(restPos.x, restY, restPos.z);
        this.stoneHolder.scale.setScalar(restScale);
        this.stone.rotation.x = damp(this.stone.rotation.x, 0, 4, dt);
        this.stone.rotation.z = damp(this.stone.rotation.z, 0.16, 4, dt);
        this.stone.rotation.y += reduced ? 0 : dt * 0.06;
      }
    }
    if (this.phase === 'intact') this.dustLanded = false;

    // ---------- ground + contact shadow fade in with the sand
    const groundPresence = smooth(invLerp(4.2, 4.9, t));
    this.ground.position.y = groundY;
    this.ground.material.opacity = 0.5 * groundPresence;
    this.blob.position.set(this.stoneHolder.position.x, groundY + 0.01, this.stoneHolder.position.z);
    const blobS = restScale * 1.5;
    this.blob.scale.set(blobS * 1.3, blobS, 1);
    const stoneHeightAboveGround = this.stoneHolder.position.y - restPos.y;
    this.blob.material.opacity = groundPresence * (this.q.shadows ? 0.35 : 0.7) * clamp(1 - stoneHeightAboveGround / 3);
    this.sun.target.position.copy(restPos);
    this.sun.position.set(restPos.x + 5, restPos.y + 9, restPos.z + 6);
    this.sun.intensity = lerp(3.2, 2.2, smooth(invLerp(1, 2.5, t))) + groundPresence * 0.8;

    // ---------- orbit cards (tablet & desktop)
    if (this.cards) {
      const now = performance.now();
      const dwell = clamp(t - 1);
      const auto = Math.min(3, Math.floor(dwell * 4));
      if (now - story.lastCardInteraction > 5000 && t > 0.9 && t < 2.05 && auto !== story.focusedCard) {
        story.focusedCard = auto;
        emit({ type: 'focus-card', index: auto });
      }
      const hover = story.pointer.type === 'mouse' && this.cards.group.visible ? this.cards.pick(this.raycaster) : -1;
      if (hover !== story.hoverCard) {
        story.hoverCard = hover;
        this.hoverSince = now;
        emit({ type: 'hover-card', index: hover });
      }
      // hover brings a card to the front after a short dwell — but only after real pointer
      // movement, so the rotating ring can't keep re-triggering itself under a still cursor
      const moved = Math.hypot(px - this.focusPointer.x, py - this.focusPointer.y) > 0.06;
      if (hover >= 0 && hover !== story.focusedCard && now - this.hoverSince > 320 && moved) {
        story.focusedCard = hover;
        story.lastCardInteraction = now;
        this.focusPointer.set(px, py);
        emit({ type: 'focus-card', index: hover });
      }
      // ring centred on the cube but below it so the cube stays readable above the front card
      const ringCenterPose = S.cube(clamp(t, 1, 2));
      const rc = new THREE.Vector3();
      const ringScaleBase = this.place(ringCenterPose, this.cube.size, rc);
      this.cards.group.position.set(rc.x, rc.y - S.ringOffsetY * ringScaleBase * this.cube.size * 0.5, rc.z);
      this.cards.update(t, dt, time, story.focusedCard, hover, S.ringScale);
    }

    // ---------- dust: always alive; brighter in the sunlit sky and on the sand
    const dustI = lerp(0.55, 0.3, smooth(invLerp(1, 2.5, t))) + groundPresence * 0.4;
    this.dust.update(time, dustI, -t * 1.2, this.pixelScale);
  }

  private dustLanded = false;
  private hoverSince = 0;
  private focusPointer = new THREE.Vector2(9, 9);

  private render() {
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  /** frame-time governor: drop resolution, then bloom, if the device can't hold ~45 fps */
  private governor(dt: number) {
    if (this.opts.capture) return;
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 120) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes.length = 0;
    if (avg > 1 / 42) {
      if (this.q.maxDpr > 1) {
        this.q.maxDpr = Math.max(1, this.q.maxDpr - 0.25);
        this.resize();
      } else if (this.composer) {
        this.composer.dispose();
        this.composer = undefined;
        this.bloom = undefined;
      }
    }
  }
}

function easeOutBounce(x: number) {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
}

function blobTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(10,6,4,0.85)');
  g.addColorStop(0.5, 'rgba(10,6,4,0.35)');
  g.addColorStop(1, 'rgba(10,6,4,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/**
 * Environment for reflections/refraction: a warm canyon panorama built from the hero plate
 * (sky glow above, red walls wrapping around the horizon, dark floor), prefiltered with PMREM.
 */
function buildEnvironment(renderer: THREE.WebGLRenderer, img: HTMLImageElement) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#f6ece2');
  g.addColorStop(0.3, '#d9a27a');
  g.addColorStop(0.55, '#5a2a18');
  g.addColorStop(1, '#120a07');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 4; i++) ctx.drawImage(img, 0, img.height * 0.25, img.width, img.height * 0.6, i * 256, 150, 256, 230);
  ctx.globalAlpha = 1;
  const sun = ctx.createRadialGradient(700, 70, 0, 700, 70, 90);
  sun.addColorStop(0, 'rgba(255,244,228,1)');
  sun.addColorStop(1, 'rgba(255,244,228,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(560, 0, 280, 180);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  return env;
}
