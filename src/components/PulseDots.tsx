/**
 * A small cluster of dots that breathes outward ring by ring (the CodeWall-style "live" marker),
 * coloured with the aurora stops. Decorative; still under reduced motion.
 */
const RINGS: { r: number; n: number; size: number; color: string }[] = [
  { r: 0, n: 1, size: 1.9, color: '#d77757' },
  { r: 3.6, n: 6, size: 1.5, color: '#e8826e' },
  { r: 7, n: 10, size: 1.05, color: '#f2b394' },
  { r: 10, n: 14, size: 0.7, color: '#d6aad6' },
];

export function PulseDots({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden="true" className={`wf-pulse shrink-0 ${className}`}>
      {RINGS.map((ring, ri) =>
        Array.from({ length: ring.n }, (_, i) => {
          const a = (i / ring.n) * Math.PI * 2 + ri * 0.4;
          return (
            <circle
              key={`${ri}-${i}`}
              cx={(Math.cos(a) * ring.r).toFixed(2)}
              cy={(Math.sin(a) * ring.r).toFixed(2)}
              r={ring.size}
              fill={ring.color}
              style={{ animationDelay: `${ri * 0.18}s` }}
            />
          );
        }),
      )}
    </svg>
  );
}
