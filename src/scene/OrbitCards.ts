import * as THREE from 'three';
import type { OrbitCard } from '../content/copy';
import { clamp, damp, invLerp, smooth } from './math';
import type { Tier } from './quality';

/**
 * Section 2 — four smoked-glass cards on a true 3D ring orbiting the crystal cube
 * (motion ref: docs/references/videos/s2-orbit-carousel.mp4 — but glass, not coloured).
 *
 * Real geometry in the same scene as the cube: the frosted glass physically blurs/refracts the
 * canyon behind it (transmission + roughness), cards pass in front of and behind the cube, and
 * perspective comes from the camera — no faked ellipses. Text is drawn to a high-DPI canvas.
 * Hover (pointer ray) or click/tap brings a card to the front; scrolling through the section
 * advances the carousel. Keyboard users drive the same state through visually-hidden DOM buttons.
 */
const W = 2.3;
const H = 1.38;
const D = 0.05;
const RADIUS = 0.16;

interface CardObj {
  root: THREE.Group;
  glass: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshPhysicalMaterial>;
  text: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  border: THREE.LineLoop<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  hover: number;
  active: number;
}

export class OrbitCards {
  group = new THREE.Group();
  ring = new THREE.Group();
  cards: CardObj[] = [];
  private angle = 0;
  private data: OrbitCard[];

  constructor(data: OrbitCard[], tier: Tier) {
    this.data = data;
    this.group.add(this.ring);
    this.ring.rotation.x = 0.2; // camera sees the ring from slightly above
    const shape = roundedRect(W, H, RADIUS);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 10 });
    geo.translate(0, 0, -D / 2);
    const outline = new THREE.BufferGeometry().setFromPoints(shape.getPoints(16).map((p) => new THREE.Vector3(p.x, p.y, D / 2 + 0.017)));

    data.forEach((card, i) => {
      const glassMat =
        tier === 'low'
          ? new THREE.MeshPhysicalMaterial({ color: '#1a1410', transparent: true, opacity: 0.78, roughness: 0.4, envMapIntensity: 0.6, depthWrite: false })
          : new THREE.MeshPhysicalMaterial({
              color: '#e9d6c4',
              transmission: 1,
              roughness: 0.42,
              thickness: 0.3,
              ior: 1.4,
              attenuationColor: new THREE.Color('#2a1c13'),
              attenuationDistance: 0.55,
              specularIntensity: 0.7,
              clearcoat: 0.6,
              clearcoatRoughness: 0.25,
              envMapIntensity: 0.8,
              transparent: true,
              depthWrite: false,
            });
      const glass = new THREE.Mesh(geo, glassMat);
      glass.renderOrder = 4;
      glass.userData.cardIndex = i;

      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = Math.round((1200 * H) / W);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      const text = new THREE.Mesh(
        new THREE.PlaneGeometry(W, H),
        new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false })
      );
      text.position.z = D / 2 + 0.02;
      text.renderOrder = 5;

      const border = new THREE.LineLoop(
        outline,
        new THREE.LineBasicMaterial({ color: '#f5e6d8', transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false })
      );
      border.renderOrder = 6;

      const root = new THREE.Group();
      root.add(glass, text, border);
      root.name = `orbit-card-${card.id}`;
      this.ring.add(root);
      const obj: CardObj = { root, glass, text, border, canvas, texture, hover: 0, active: 0 };
      this.cards.push(obj);
      this.draw(i, false);
    });

    // redraw once the brand webfont is ready (canvas text needs it loaded)
    if (document.fonts?.load) {
      Promise.all([
        document.fonts.load('600 64px "Inter Tight Variable"'),
        document.fonts.load('400 36px "Inter Tight Variable"'),
      ])
        .then(() => this.cards.forEach((_, i) => this.draw(i, false)))
        .catch(() => undefined);
    }
    this.group.name = 'orbit-cards';
  }

  private draw(i: number, active: boolean) {
    const { canvas, texture } = this.cards[i];
    const card = this.data[i];
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const pad = 76;
    // badge
    ctx.beginPath();
    ctx.arc(pad + 30, pad + 30, 30, 0, Math.PI * 2);
    ctx.fillStyle = active ? 'rgba(217,119,54,0.32)' : 'rgba(217,119,54,0.18)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(240,148,84,0.75)';
    ctx.stroke();
    ctx.fillStyle = '#F09454';
    ctx.font = '700 24px "Inter Tight Variable", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.badge, pad + 30, pad + 31);
    // title
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#FBF6F1';
    ctx.font = '600 70px "Inter Tight Variable", "Helvetica Neue", Arial, sans-serif';
    let y = pad + 60 + 100;
    y = wrap(ctx, card.title, pad, y, w - pad * 2, 80);
    // body
    ctx.fillStyle = '#CBB29C';
    ctx.font = '400 40px "Inter Tight Variable", "Helvetica Neue", Arial, sans-serif';
    wrap(ctx, card.body, pad, y + 78, w - pad * 2, 56);
    texture.needsUpdate = true;
  }

  /** returns the index of the card under the ray, or -1 */
  pick(ray: THREE.Raycaster): number {
    if (!this.group.visible) return -1;
    const hits = ray.intersectObjects(
      this.cards.map((c) => c.glass),
      false
    );
    return hits.length ? (hits[0].object.userData.cardIndex as number) : -1;
  }

  /**
   * @param t story timeline; @param focus index brought to the front; @param hover hovered index
   */
  update(t: number, dt: number, time: number, focus: number, hover: number, scale: number) {
    const appear = smooth(invLerp(0.55, 1.0, t));
    const leave = smooth(invLerp(2.0, 2.45, t));
    const presence = appear * (1 - leave);
    this.group.visible = presence > 0.002;
    if (!this.group.visible) return;
    this.group.scale.setScalar(scale);

    // shortest-path angular damping to the focused card
    const target = -focus * (Math.PI / 2);
    let diff = target - this.angle;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.angle = damp(this.angle, this.angle + diff, 5, dt);

    const R = 3.3;
    this.cards.forEach((c, i) => {
      const theta = this.angle + (i * Math.PI) / 2 + (1 - appear) * 1.4 + leave * 0.9;
      const radius = R * (1 + (1 - appear) * 0.9 + leave * 1.8);
      const bob = Math.sin(time * 0.8 + i * 1.7) * 0.05;
      c.root.position.set(Math.sin(theta) * radius, bob, Math.cos(theta) * radius);
      const wrapped = Math.atan2(Math.sin(theta), Math.cos(theta));
      c.root.rotation.set(-this.ring.rotation.x * 0.6, wrapped * 0.42, Math.sin(time * 0.5 + i) * 0.015);
      const front = (Math.cos(theta) + 1) / 2; // 1 = nearest the camera
      c.hover = damp(c.hover, hover === i ? 1 : 0, 10, dt);
      const isFocus = focus === i ? 1 : 0;
      const wasActive = c.active > 0.5;
      c.active = damp(c.active, isFocus, 8, dt);
      if (wasActive !== c.active > 0.5) this.draw(i, c.active > 0.5);
      const s = 1 + c.hover * 0.05;
      c.root.scale.setScalar(s);
      c.glass.material.opacity = presence * (0.55 + 0.45 * front);
      c.text.material.opacity = presence * clamp(0.25 + 0.75 * front + c.hover * 0.3);
      const hot = Math.max(c.active, c.hover);
      c.border.material.color.set(hot > 0.5 ? '#d97736' : '#f5e6d8').multiplyScalar(1 + hot * 1.5);
      c.border.material.opacity = presence * (0.18 + 0.6 * hot) * (0.5 + 0.5 * front);
    });
  }
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y;
}
