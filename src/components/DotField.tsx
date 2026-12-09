import { useEffect, useRef } from 'react';

/**
 * Halftone dot fields drawn on a canvas, so dot size can change continuously and blend smoothly
 * (CSS gradients can only fade dots, not grow them).
 *
 *  seam-down / seam-up  paper → ink transition: ink dots grow until they merge into the dark section.
 *  orb                  a soft ring of ember → rose → white dots on ink (sits behind the glass pills).
 *  field                a slow, breathing dot terrain for the footer (CodeWall-style footer field).
 *
 * Animated variants (orb, field) only run while on screen and never under prefers-reduced-motion.
 */
type Variant = 'seam-down' | 'seam-up' | 'orb' | 'field';

const INK: RGB = [13, 11, 10];
type RGB = [number, number, number];
const ORB_STOPS: [number, RGB][] = [
  [0, [215, 119, 87]], // ember (Claw'd orange)
  [0.22, [242, 179, 148]], // peach
  [0.45, [251, 238, 230]], // cream
  [0.7, [214, 170, 214]], // lilac
  [0.86, [232, 130, 110]], // coral
  [1, [215, 119, 87]],
];
const FIELD_RGB: RGB = [215, 119, 87]; // ember-500 (Claw'd orange)

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function ramp(stops: [number, RGB][], t: number): RGB {
  t = ((t % 1) + 1) % 1;
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1];
      const [t1, c1] = stops[i];
      const k = (t - t0) / (t1 - t0);
      return [c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, c0[2] + (c1[2] - c0[2]) * k];
    }
  }
  return stops[stops.length - 1][1];
}

export function DotField({ variant, className = '', spacing }: { variant: Variant; className?: string; spacing?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animated = (variant === 'orb' || variant === 'field') && !reduce;
    const s = spacing ?? (variant === 'orb' ? 7 : variant === 'field' ? 11 : 7);
    let w = 0, h = 0, raf = 0, visible = false, last = 0;

    const draw = (time: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      const dpr = cv.width / Math.max(1, w);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = time / 1000;
      const rows = Math.ceil(h / s) + 1;
      const cols = Math.ceil(w / s) + 1;
      const maxR = s * 0.72; // at v = 1 neighbouring dots overlap: the field closes into a solid tone
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2;

      for (let j = 0; j < rows; j++) {
        const y = j * s;
        const off = j % 2 ? s / 2 : 0;
        for (let i = 0; i < cols; i++) {
          const x = i * s + off;
          let v = 0;
          let col: RGB = INK;
          if (variant === 'seam-down' || variant === 'seam-up') {
            const k = variant === 'seam-down' ? y / h : 1 - y / h;
            v = smooth(0.0, 1.0, k) ** 1.35;
          } else if (variant === 'orb') {
            const dx = x - cx, dy = y - cy;
            const d = Math.hypot(dx, dy) / R; // 0 centre → 1 edge
            const ring = Math.exp(-(((d - 0.6) / 0.2) ** 2)); // bright band around 60 % radius
            v = ring * (0.92 + 0.08 * Math.sin(t * 0.8 + d * 6)) * smooth(1.0, 0.86, d);
            const a = Math.atan2(dy, dx) / (Math.PI * 2) + 0.25 + t * 0.012;
            col = ramp(ORB_STOPS, a);
          } else {
            // footer: two slow interfering waves, densest at the bottom edge
            const nx = x / w, ny = y / h;
            const wave = 0.5 + 0.25 * Math.sin(nx * 7 + t * 0.35) * Math.cos(ny * 5 - t * 0.25) + 0.25 * Math.sin((nx + ny) * 9 - t * 0.5);
            v = wave * smooth(0.0, 1, ny) * 0.9;
            col = FIELD_RGB;
          }
          if (v < 0.03) continue;
          const r = maxR * Math.min(1, v);
          ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = r.width;
      h = r.height;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      draw(performance.now());
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 30) return; // 30 fps is plenty for a slow field
      last = now;
      draw(now);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && animated) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    resize();
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [variant, spacing]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block ${className}`} />;
}
