import { useEffect, useRef, useState } from 'react';
import { DeviceProfile } from './useDeviceProfile';

export function useSmoothScrollSwipe(totalCards: number, device: DeviceProfile) {
  const runwayRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const stepVw = device.isMobile
    ? device.isLandscapeMobile
      ? 76
      : 86
    : device.isTablet
    ? 74
    : 70;

  useEffect(() => {
    let rafId = 0;
    let currentProgress = 0;
    let targetProgress = 0;
    let lastReportedIndex = 0;

    const updateTarget = () => {
      const el = runwayRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.visualViewport?.height || window.innerHeight;
      const scrollable = Math.max(1, el.offsetHeight - vh);
      const raw = -rect.top / scrollable;
      targetProgress = Math.min(1, Math.max(0, raw));
    };

    const tick = () => {
      currentProgress += (targetProgress - currentProgress) * 0.14;
      if (Math.abs(targetProgress - currentProgress) < 0.0004) {
        currentProgress = targetProgress;
      }

      const maxIndex = Math.max(0, totalCards - 1);
      const translateVw = -(currentProgress * maxIndex * stepVw);

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${translateVw}vw, 0, 0)`;
      }

      const nextIndex = Math.min(maxIndex, Math.round(currentProgress * maxIndex));
      if (nextIndex !== lastReportedIndex) {
        lastReportedIndex = nextIndex;
        setActiveIndex(nextIndex);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', updateTarget, { passive: true });
    window.addEventListener('orientationchange', updateTarget, { passive: true });
    updateTarget();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', updateTarget);
      window.removeEventListener('orientationchange', updateTarget);
      window.cancelAnimationFrame(rafId);
    };
  }, [totalCards, stepVw]);

  return { runwayRef, trackRef, activeIndex, stepVw };
}