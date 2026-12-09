/** The CTA arrow, drawn in the aurora chip of every primary button. */
export function Arrow({ dir = 'right', className = '' }: { dir?: 'left' | 'right'; className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={className} style={dir === 'left' ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}
