import React, { useEffect, useRef } from 'react';
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export interface CinematicCubeCanvasProps {
  scrollProgress: number;
  activeSection: number;
  cubeHovered: boolean;
  isMobile: boolean;
  onHoverChange: (hovered: boolean) => void;
}
function createMctsCanvasTexture(THREE) {
  if (!THREE) return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(245, 230, 216, 0.22)';
  ctx.lineWidth = 2;
  [96, 168].forEach((r) => {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const path = [
    [130, 368],
    [256, 256],
    [388, 224],
    [354, 376],
  ];

  ctx.strokeStyle = '#D97736';
  ctx.lineWidth = 6;
  ctx.shadowColor = '#F09454';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  path.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  path.forEach(([x, y], idx) => {
    ctx.fillStyle = idx === 1 ? '#FBF6F1' : '#F09454';
    ctx.beginPath();
    ctx.arc(x, y, idx === 1 ? 12 : 9, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const CinematicCubeCanvas: React.FC<CinematicCubeCanvasProps> = ({
  scrollProgress,
  activeSection,
  cubeHovered,
  isMobile,
  onHoverChange,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ scrollProgress, activeSection, cubeHovered, isMobile, opacity: 0.24 });

  useEffect(() => {
    stateRef.current.scrollProgress = scrollProgress;
    stateRef.current.activeSection = activeSection;
    stateRef.current.cubeHovered = cubeHovered;
    stateRef.current.isMobile = isMobile;
  }, [scrollProgress, activeSection, cubeHovered, isMobile]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 0.2, 6.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const obsidian = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.9, 1),
      new THREE.MeshStandardMaterial({ color: '#110E0C', roughness: 0.25, metalness: 0.85, flatShading: true })
    );
    scene.add(obsidian);

    const cubeGeo = new THREE.BoxGeometry(2.3, 2.3, 2.3);
    const cubeMat = new THREE.MeshPhysicalMaterial({
      color: '#F5E6D8',
      emissive: '#D97736',
      emissiveIntensity: 0.12,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const cube = new THREE.Mesh(cubeGeo, cubeMat);
    scene.add(cube);

    const graphTex = createMctsGraphTexture();
    const graphPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.26, 2.26),
      new THREE.MeshBasicMaterial({ map: graphTex, transparent: true, opacity: 0, depthWrite: false })
    );
    graphPlane.position.z = 1.17;
    cube.add(graphPlane);

    scene.add(new THREE.AmbientLight('#F5E6D8', 0.6));
    const sun = new THREE.DirectionalLight('#FBF6F1', 2.2);
    sun.position.set(3, 5, 4);
    scene.add(sun);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const { activeSection: sec, cubeHovered: hov } = stateRef.current;
      const target = sec === 0 ? (hov ? 0.7 : 0.24) : sec === 3 ? 0 : 0.7;
      stateRef.current.opacity += (target - stateRef.current.opacity) * 0.08;
      cubeMat.opacity = stateRef.current.opacity;
      graphPlane.material.opacity = sec === 2 ? 0.95 : 0;
      cube.rotation.y += sec === 2 ? 0.002 : 0.008;
      obsidian.rotation.y -= 0.005;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
      if (renderer.domElement && el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      style={{
        position: 'fixed',
        inset: 0,
        margin: 'auto',
        width: isMobile ? 'min(220px, 50vmin)' : 'min(480px, 44vw)',
        height: isMobile ? 'min(220px, 50vmin)' : 'min(480px, 44vw)',
        zIndex: 2,
      }}
    />
  );
};