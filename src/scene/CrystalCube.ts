import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MctsGraph3D, createMctsGraphTexture, type MctsGraphTexture } from './mcts';
import type { Tier } from './quality';

/**
 * The 3D translucent crystal cube (refs: docs/references/images/crystal-cube-in-canyon.webp for the
 * thick bevelled amber crystal, docs/references/videos/hero-glass-visor.mp4 for the pulsating
 * see-through glass-with-wire-mesh visibility).
 *
 * `visibility` is the single dial the story drives: ~0.24 pulsating in the Hero, 0.70 on hover and
 * from Section 2 on. It scales glass opacity, edge glow, lattice and tint together.
 */
export function createGlassMaterial(tier: Tier, opts: { tint?: string; roughness?: number; thickness?: number } = {}) {
  const tint = new THREE.Color(opts.tint ?? '#f3b47e');
  if (tier === 'low') {
    // no transmission pass on phones: env-reflective transparent glass
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f2c9a4'),
      roughness: 0.06,
      metalness: 0.0,
      transparent: true,
      opacity: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.8,
      specularIntensity: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fff3e8'),
    transmission: 1,
    thickness: opts.thickness ?? 1.1,
    roughness: opts.roughness ?? 0.035,
    ior: 1.47,
    dispersion: 0.35,
    attenuationColor: tint,
    attenuationDistance: 2.6,
    specularIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 1,
    side: THREE.FrontSide,
    depthWrite: false,
  });
}

export class CrystalCube {
  group = new THREE.Group();
  glass: THREE.Mesh<RoundedBoxGeometry, THREE.MeshPhysicalMaterial>;
  edges: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  lattice: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  faces: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
  graph: MctsGraph3D;
  graphTex: MctsGraphTexture;
  readonly size = 2;
  private tier: Tier;

  constructor(tier: Tier) {
    this.tier = tier;
    const s = this.size;
    this.glass = new THREE.Mesh(new RoundedBoxGeometry(s, s, s, 5, 0.16), createGlassMaterial(tier));
    this.glass.renderOrder = 2;
    this.group.add(this.glass);

    // crisp crystal edges, seated just inside the bevel
    this.edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(s * 0.965, s * 0.965, s * 0.965)),
      new THREE.LineBasicMaterial({ color: '#fbe9d6', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })
    );
    this.edges.renderOrder = 3;
    this.group.add(this.edges);

    // faint wire-mesh lattice on every face (the "visor" mesh that pulses in and out)
    this.lattice = new THREE.LineSegments(
      buildLattice(s * 0.955, 6),
      new THREE.LineBasicMaterial({ color: '#f5e6d8', transparent: true, opacity: 0.08, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })
    );
    this.lattice.renderOrder = 3;
    this.group.add(this.lattice);

    // MCTS knowledge-graph telemetry rendered on the inner surface of each face (Section 3)
    this.graphTex = createMctsGraphTexture(tier === 'low' ? 256 : 512);
    const faceMat = new THREE.MeshBasicMaterial({
      map: this.graphTex.texture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const half = (s * 0.94) / 2;
    const faceDefs: [THREE.Vector3, THREE.Euler][] = [
      [new THREE.Vector3(0, 0, half), new THREE.Euler(0, 0, 0)],
      [new THREE.Vector3(0, 0, -half), new THREE.Euler(0, Math.PI, 0)],
      [new THREE.Vector3(half, 0, 0), new THREE.Euler(0, Math.PI / 2, 0)],
      [new THREE.Vector3(-half, 0, 0), new THREE.Euler(0, -Math.PI / 2, 0)],
      [new THREE.Vector3(0, half, 0), new THREE.Euler(-Math.PI / 2, 0, 0)],
      [new THREE.Vector3(0, -half, 0), new THREE.Euler(Math.PI / 2, 0, 0)],
    ];
    faceDefs.forEach(([p, e], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.9, s * 0.9), faceMat);
      m.position.copy(p);
      m.rotation.copy(e);
      m.rotateZ((i * Math.PI) / 3);
      m.renderOrder = 1;
      this.faces.push(m);
      this.group.add(m);
    });

    this.graph = new MctsGraph3D(0.78);
    this.group.add(this.graph.group);
    this.group.name = 'crystal-cube';
  }

  /**
   * @param visibility 0..1 (0.24 hero default, 0.70 hover / sections 2–3)
   * @param mcts 0..1 Section-3 exploit-path telemetry
   */
  update(time: number, visibility: number, mcts: number, pixelScale: number) {
    const v = visibility;
    const m = this.glass.material;
    if (this.tier === 'low') {
      m.opacity = 0.06 + v * 0.42;
    } else {
      m.opacity = 0.18 + v * 0.82;
      m.attenuationDistance = THREE.MathUtils.lerp(6, 1.6, v);
    }
    m.emissive.set('#d97736');
    m.emissiveIntensity = 0.03 + v * 0.06 + mcts * 0.08;
    this.edges.material.opacity = 0.22 + v * 0.75;
    this.edges.material.color.setRGB(1, 0.92 - mcts * 0.25, 0.84 - mcts * 0.45).multiplyScalar(1 + mcts * 1.4);
    this.lattice.material.opacity = 0.03 + v * 0.1 + mcts * 0.05;
    this.faces[0].material.opacity = mcts * 0.55;
    this.graphTex.update(time, mcts);
    this.graph.update(time, mcts, pixelScale);
  }

  setVisible(v: boolean) {
    this.group.visible = v;
  }
}

function buildLattice(s: number, n: number) {
  const h = s / 2;
  const pts: number[] = [];
  for (let i = 1; i < n; i++) {
    const a = -h + (s * i) / n;
    // ±Z faces
    for (const z of [-h, h]) {
      pts.push(a, -h, z, a, h, z, -h, a, z, h, a, z);
    }
    // ±X faces
    for (const x of [-h, h]) {
      pts.push(x, a, -h, x, a, h, x, -h, a, x, h, a);
    }
    // ±Y faces
    for (const y of [-h, h]) {
      pts.push(a, y, -h, a, y, h, -h, y, a, h, y, a);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return g;
}
