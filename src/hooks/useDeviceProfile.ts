import { useEffect, useState } from 'react';
import { story } from '../scene/story';

/**
 * Shortest-edge device detection (CLAUDE.md §4):
 *   minSide < 600  → mobile (portrait AND tilted fullscreen landscape, e.g. 932×430)
 *   minSide ≥ 600  → tablet (< 1180 wide) or desktop
 * Mirrors the result onto <html data-device data-orient> for the Tailwind custom variants and
 * onto the shared story state for the WebGL engine.
 */
export interface DeviceProfile {
  width: number;
  height: number;
  minSide: number;
  isMobile: boolean;
  isLandscapeMobile: boolean;
  isTabletOrDesktop: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  kind: 'mobile' | 'tablet' | 'desktop';
  landscape: boolean;
}

export function computeDeviceProfile(): DeviceProfile {
  const width = Math.round(window.visualViewport?.width || window.innerWidth);
  const height = Math.round(window.visualViewport?.height || window.innerHeight);
  const minSide = Math.min(width, height);
  const isMobile = minSide < 600;
  const landscape = width > height;
  const isTabletOrDesktop = !isMobile;
  const isDesktop = isTabletOrDesktop && width >= 1180;
  const isTablet = isTabletOrDesktop && !isDesktop;
  const kind = isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop';
  return { width, height, minSide, isMobile, isLandscapeMobile: isMobile && landscape, isTabletOrDesktop, isTablet, isDesktop, kind, landscape };
}

function apply(p: DeviceProfile) {
  const root = document.documentElement;
  root.dataset.device = p.kind;
  root.dataset.orient = p.landscape ? 'landscape' : 'portrait';
  story.device = p.kind;
  story.landscape = p.landscape;
  story.orbitInDom = p.isMobile;
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(() => {
    const p = computeDeviceProfile();
    apply(p);
    return p;
  });

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = computeDeviceProfile();
        apply(p);
        setProfile((prev) => (prev.kind === p.kind && prev.width === p.width && prev.height === p.height ? prev : p));
      });
    };
    window.addEventListener('resize', sync, { passive: true });
    window.addEventListener('orientationchange', sync, { passive: true });
    window.visualViewport?.addEventListener('resize', sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      window.visualViewport?.removeEventListener('resize', sync);
    };
  }, []);

  return profile;
}
