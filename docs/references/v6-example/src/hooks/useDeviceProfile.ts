import { useEffect, useState } from 'react';

export interface DeviceProfile {
  width: number;
  height: number;
  minSide: number;
  isMobile: boolean;
  isLandscapeMobile: boolean;
  isTabletOrDesktop: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

export function useDeviceProfile(): DeviceProfile {
  const compute = (): DeviceProfile => {
    const width =
      typeof window !== 'undefined'
        ? Math.round(window.visualViewport?.width || window.innerWidth)
        : 1280;
    const height =
      typeof window !== 'undefined'
        ? Math.round(window.visualViewport?.height || window.innerHeight)
        : 800;
    const minSide = Math.min(width, height);
    const isMobile = minSide < 600;
    const isLandscapeMobile = isMobile && width > height;
    const isTabletOrDesktop = !isMobile;
    const isTablet = isTabletOrDesktop && width < 1180;
    const isDesktop = width >= 1180;

    return {
      width,
      height,
      minSide,
      isMobile,
      isLandscapeMobile,
      isTabletOrDesktop,
      isTablet,
      isDesktop,
    };
  };

  const [profile, setProfile] = useState<DeviceProfile>(compute);

  useEffect(() => {
    const handleSync = () => setProfile(compute());
    handleSync();
    window.addEventListener('resize', handleSync, { passive: true });
    window.addEventListener('orientationchange', handleSync, { passive: true });
    window.visualViewport?.addEventListener('resize', handleSync);
    return () => {
      window.removeEventListener('resize', handleSync);
      window.removeEventListener('orientationchange', handleSync);
      window.visualViewport?.removeEventListener('resize', handleSync);
    };
  }, []);

  return profile;
}