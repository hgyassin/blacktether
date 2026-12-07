import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { easeInOutCubic, rng } from './math';

/**
 * Section 4 — the crystal cube explodes into 24 faceted glass shards when it hits the canyon wall.
 * Shards are a Voronoi-style fracture of the cube: sample points through the volume and on its
 * surface, assign each to the nearest of 24 seeds, convex-hull every cluster. Together they
 * reassemble into the cube exactly, so scrolling back up plays the explosion in reverse.
 */
const COUNT = 24;

interface Shard {
  mesh: THREE.Mesh;
  home: THREE.Vector3; // centroid in cube-local space
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  from: THREE.Vector3;
  fromQ: THREE.Quaternion;
  landed: boolean;
  rest: number; // centroid height when lying on its flattest side (≈ smallest half-extent)
}

export class Shards {
  group = new THREE.Group();
  shards: Shard[] = [];
  state: 'idle' | 'flying' | 'returning' | 'rest' = 'idle';
  private returnT = 0;
  private tmpV = new THREE.Vector3();
  private tmpQ = new THREE.Quaternion();

  constructor(material: THREE.Material, cubeSize = 2) {
    const r = rng(42);
    const h = cubeSize / 2;
    const seeds: THREE.Vector3[] = [];
    for (let i = 0; i < COUNT; i++) seeds.push(new THREE.Vector3((r() * 2 - 1) * h * 0.95, (r() * 2 - 1) * h * 0.95, (r() * 2 - 1) * h * 0.95));
    const clusters: THREE.Vector3[][] = seeds.map(() => []);
    const assign = (p: THREE.Vector3) => {
      let best = 0;
      let bd = Infinity;
      seeds.forEach((s, i) => {
        const d = s.distanceToSquared(p);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      clusters[best].push(p);
    };
    const n = 16;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n; j++)
        for (let k = 0; k <= n; k++) {
          const onSurface = i === 0 || j === 0 || k === 0 || i === n || j === n || k === n;
          if (!onSurface && (i + j + k) % 2) continue; // thinner interior sampling
          assign(new THREE.Vector3(-h + (cubeSize * i) / n, -h + (cubeSize * j) / n, -h + (cubeSize * k) / n));
        }

    clusters.forEach((pts) => {
      if (pts.length < 6) return;
      const geo = new ConvexGeometry(pts);
      geo.computeBoundingBox();
      const c = new THREE.Vector3();
      geo.boundingBox!.getCenter(c);
      geo.translate(-c.x, -c.y, -c.z);
      geo.scale(0.985, 0.985, 0.985); // hairline cracks between shards
      const size = new THREE.Vector3();
      geo.boundingBox!.getSize(size);
      const rest = Math.min(size.x, size.y, size.z) * 0.45;
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = true;
      mesh.renderOrder = 2;
      this.group.add(mesh);
      this.shards.push({ mesh, home: c, vel: new THREE.Vector3(), spin: new THREE.Vector3(), from: new THREE.Vector3(), fromQ: new THREE.Quaternion(), landed: false, rest });
    });
    this.group.visible = false;
    this.group.name = 'shards';
  }

  /** place every shard at its slot inside the cube's current world transform */
  private snapToCube(cube: THREE.Object3D) {
    cube.updateWorldMatrix(true, false);
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    cube.matrixWorld.decompose(this.tmpV, q, s);
    this.shards.forEach((sh) => {
      sh.mesh.position.copy(sh.home).applyMatrix4(cube.matrixWorld);
      sh.mesh.quaternion.copy(q);
      sh.mesh.scale.copy(s);
    });
  }

  /** explode outward from an impact point on the wall side of the cube */
  explode(cube: THREE.Object3D, impactDir: THREE.Vector3, reduced = false) {
    this.snapToCube(cube);
    const r = rng(9);
    const q = cube.getWorldQuaternion(new THREE.Quaternion());
    this.shards.forEach((sh) => {
      const out = sh.home.clone().applyQuaternion(q).normalize();
      sh.vel
        .copy(out)
        .multiplyScalar(2.2 + r() * 3.2)
        .addScaledVector(impactDir, -(2.5 + r() * 3.5))
        .add(new THREE.Vector3((r() - 0.5) * 1.5, 1.5 + r() * 2.8, 0));
      // keep the debris in a shallow band around the stone so it settles on the photographed sand
      sh.vel.z = THREE.MathUtils.clamp(sh.vel.z, -0.9, 0.9);
      sh.spin.set((r() - 0.5) * 14, (r() - 0.5) * 14, (r() - 0.5) * 14);
      sh.landed = false;
    });
    this.group.visible = true;
    this.state = 'flying';
    if (reduced) for (let i = 0; i < 240; i++) this.step(1 / 60, this.groundY);
  }

  /** fly every shard back into the cube (scroll up past the impact) */
  reassemble() {
    if (this.state === 'idle' || this.state === 'returning') return;
    this.shards.forEach((sh) => {
      sh.from.copy(sh.mesh.position);
      sh.fromQ.copy(sh.mesh.quaternion);
    });
    this.returnT = 0;
    this.state = 'returning';
  }

  groundY = -2;
  restZ = 0;

  private step(dt: number, groundY: number) {
    let allRest = true;
    this.shards.forEach((sh) => {
      if (sh.landed && sh.vel.lengthSq() < 0.0004) return;
      allRest = false;
      sh.vel.y -= 9.8 * 1.15 * dt;
      sh.vel.multiplyScalar(1 - 0.35 * dt);
      sh.mesh.position.addScaledVector(sh.vel, dt);
      if (Math.abs(sh.mesh.position.z - this.restZ) > 1.4) {
        sh.mesh.position.z = this.restZ + Math.sign(sh.mesh.position.z - this.restZ) * 1.4;
        sh.vel.z *= -0.3;
      }
      const floor = groundY + sh.rest * sh.mesh.scale.x; // rest on the sand, never sink through it
      if (sh.mesh.position.y < floor) {
        sh.mesh.position.y = floor;
        sh.vel.y *= -0.22;
        sh.vel.x *= 0.55;
        sh.vel.z *= 0.55;
        sh.spin.multiplyScalar(0.45);
        sh.landed = true;
        if (Math.abs(sh.vel.y) < 0.25) sh.vel.y = 0;
      }
      this.tmpQ.setFromEuler(new THREE.Euler(sh.spin.x * dt, sh.spin.y * dt, sh.spin.z * dt));
      sh.mesh.quaternion.multiply(this.tmpQ);
    });
    if (allRest) this.state = 'rest';
  }

  /** @returns true while shards are visible */
  update(dt: number, cube: THREE.Object3D, groundY: number) {
    this.groundY = groundY;
    if (this.state === 'flying') {
      // fixed ~90 Hz sub-steps so slow frames don't turn the explosion into slow motion
      const span = Math.min(dt, 0.12);
      const sub = Math.max(2, Math.ceil(span * 90));
      for (let i = 0; i < sub; i++) this.step(span / sub, groundY);
    } else if (this.state === 'returning') {
      this.returnT = Math.min(1, this.returnT + dt / 0.85);
      const k = easeInOutCubic(this.returnT);
      cube.updateWorldMatrix(true, false);
      const cq = cube.getWorldQuaternion(new THREE.Quaternion());
      this.shards.forEach((sh) => {
        this.tmpV.copy(sh.home).applyMatrix4(cube.matrixWorld);
        sh.mesh.position.lerpVectors(sh.from, this.tmpV, k);
        sh.mesh.quaternion.slerpQuaternions(sh.fromQ, cq, k);
      });
      if (this.returnT >= 1) {
        this.state = 'idle';
        this.group.visible = false;
      }
    }
    return this.group.visible;
  }
}
