import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { rng } from './math';

/**
 * Sunlit volcanic obsidian stone (ref: docs/references/images/obsidian-stone.jpg).
 * An elongated, faceted crystal: hexagonal prism body, slanted flat top facet that catches the sun,
 * chipped conchoidal base. Built as a convex hull of jittered rings → naturally flat-shaded facets.
 * Glossy black glass with an oily iridescent sheen; rough chipped patches via a procedural map.
 */
export function createObsidianStone(height = 1.3): THREE.Mesh {
  const r = rng(7);
  const pts: THREE.Vector3[] = [];
  const sides = 6;
  const rings: [number, number, number][] = [
    // [y (fraction of height), radius scale, jitter]
    [-0.5, 0.62, 0.18],
    [-0.42, 0.9, 0.12],
    [-0.15, 1.0, 0.06],
    [0.22, 0.98, 0.05],
    [0.36, 0.86, 0.08],
  ];
  const radius = height * 0.27;
  const twist = 0.35;
  for (const [yf, rs, jit] of rings) {
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 + twist * yf + (r() - 0.5) * 0.18;
      const rr = radius * rs * (1 + (r() - 0.5) * jit * 2) * (i % 2 ? 0.92 : 1);
      pts.push(new THREE.Vector3(Math.cos(a) * rr, yf * height + (r() - 0.5) * jit * 0.2 * height, Math.sin(a) * rr * 0.86));
    }
  }
  // slanted flat top facet (the sunlit face in the reference)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    const rr = radius * 0.55;
    const x = Math.cos(a) * rr;
    const z = Math.sin(a) * rr * 0.86;
    pts.push(new THREE.Vector3(x, height * 0.47 + x * 0.32 + (r() - 0.5) * 0.02, z));
  }
  // chipped base points
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2;
    const rr = radius * (0.2 + r() * 0.35);
    pts.push(new THREE.Vector3(Math.cos(a) * rr, -0.5 * height - r() * 0.05 * height, Math.sin(a) * rr));
  }

  const geo = new ConvexGeometry(pts);
  geo.computeVertexNormals();
  // box-projected UVs so the procedural roughness/bump map wraps every facet
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = geo.attributes.normal as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let u: number, v: number;
    if (nx >= ny && nx >= nz) [u, v] = [z, y];
    else if (ny >= nx && ny >= nz) [u, v] = [x, z];
    else [u, v] = [x, y];
    uv[i * 2] = u / height + 0.5;
    uv[i * 2 + 1] = v / height + 0.5;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));

  const surface = createChipTexture();
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0b0908'),
    roughness: 0.16,
    metalness: 0.05,
    roughnessMap: surface,
    bumpMap: surface,
    bumpScale: 1.2,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    iridescence: 0.85,
    iridescenceIOR: 1.55,
    specularIntensity: 1,
    specularColor: new THREE.Color('#fff1e0'),
    envMapIntensity: 1.5,
    flatShading: true,
  });
  mat.iridescenceThicknessMinimum = 180;
  mat.iridescenceThicknessMaximum = 720;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.name = 'obsidian';
  return mesh;
}

/** grey-scale map: mostly glassy (dark = low roughness) with rough, chipped bright patches */
function createChipTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#262626';
  ctx.fillRect(0, 0, size, size);
  const r = rng(21);
  for (let i = 0; i < 70; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = 4 + r() * 22;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const v = Math.floor(120 + r() * 110);
    g.addColorStop(0, `rgba(${v},${v},${v},0.9)`);
    g.addColorStop(1, 'rgba(38,38,38,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // fine grit
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 26;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
