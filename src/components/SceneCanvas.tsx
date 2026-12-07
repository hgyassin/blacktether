import { useEffect, useRef, useState } from 'react';
import type { CinematicEngine } from '../scene/Engine';
import { pickTier } from '../scene/quality';
import { onStory, story } from '../scene/story';

declare global {
  interface Window {
    __wfEngine?: CinematicEngine;
  }
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Fixed full-viewport WebGL layer behind the page. Shows a graded still of the canyon until the
 * first frame is ready (and permanently if WebGL is unavailable).
 */
export function SceneCanvas({ deviceKind }: { deviceKind: 'mobile' | 'tablet' | 'desktop' }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => onStory((e) => e.type === 'ready' && setReady(true)), []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (!webglAvailable()) {
      setFailed(true);
      return;
    }
    const capture = new URLSearchParams(location.search).has('capture');
    const tierOverride = new URLSearchParams(location.search).get('tier') as 'high' | 'medium' | 'low' | null;
    const tier = tierOverride ?? (capture ? 'high' : pickTier(story.device));
    const dprW = window.screen.width * Math.min(window.devicePixelRatio || 1, 2);
    const plateWidth = deviceKind === 'mobile' ? 1024 : deviceKind === 'tablet' || dprW < 2000 ? 1600 : 2560;
    let engine: CinematicEngine | null = null;
    let cancelled = false;
    // three.js + the scene are a separate chunk: copy and the poster paint first, the engine streams in
    import('../scene/Engine')
      .then(({ CinematicEngine }) => {
        if (cancelled) return;
        engine = new CinematicEngine(canvas, { tier, plateWidth, capture });
        window.__wfEngine = engine;
        return engine.load().then(() => {
          if (cancelled || !engine) return;
          if (!capture) engine.start();
          else setReady(true);
        });
      })
      .catch((err) => {
        console.warn('[wayfarers] WebGL scene unavailable', err);
        setFailed(true);
      });
    return () => {
      cancelled = true;
      engine?.dispose();
      if (window.__wfEngine === engine) delete window.__wfEngine;
    };
    // the engine is rebuilt only when the device class changes (e.g. phone → tablet on resize)
  }, [deviceKind]);

  const portrait = typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ratio = portrait ? '9x16' : '16x9';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-lvh w-full">
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
        style={{
          backgroundImage: "linear-gradient(180deg, rgba(13,11,10,0.15), rgba(13,11,10,0.55)), url('/plates/hero-1024.jpg')",
          opacity: ready && !failed ? 0 : 1,
        }}
      />
      {failed && !reduced && (
        // no WebGL: the same film, pre-rendered from the live scene (public/video)
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={`/video/wayfarers-loop-${ratio}.jpg`}
        >
          <source src={`/video/wayfarers-loop-${ratio}.webm`} type="video/webm" />
          <source src={`/video/wayfarers-loop-${ratio}.mp4`} type="video/mp4" />
        </video>
      )}
      <canvas ref={ref} className="absolute inset-0 h-full w-full transition-opacity duration-1000" style={{ opacity: ready && !failed ? 1 : 0 }} />
    </div>
  );
}
