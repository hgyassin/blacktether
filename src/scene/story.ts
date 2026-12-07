/**
 * Shared, mutable "story" state: the single bridge between the DOM (scroll, pointer,
 * keyboard) and the WebGL engine. Plain object on purpose — read every frame, no React re-renders.
 *
 * Story timeline `t` (continuous, driven by scroll anchors — see hooks/useStoryScroll.ts):
 *   0      Hero               cube floats in the sky gap, pulses 24% ↔ 70% on hover
 *   0 → 1  Hero → Agitation   camera descends, cube rolls down into the narrow canyon
 *   1 → 2  Agitation dwell    4 glass cards orbit the 70% cube (true 3D ring)
 *   2 → 3  → Value Map        cards scatter, MCTS exploit path ignites, cube vibrates
 *   3 → 4  Value Map dwell    big flat glass cards swipe (DOM), cube keeps vibrating
 *   4 → 5  → Climax           cube hits the canyon wall, shatters into 24 shards,
 *                             obsidian stone falls and rests on the sandy ground
 */
export type DeviceKind = 'mobile' | 'tablet' | 'desktop';

export interface StoryState {
  t: number;
  pointer: { x: number; y: number; active: boolean; type: string };
  tapPulse: number; // performance.now() of last tap (touch "hover")
  hoverCube: boolean;
  focusedCard: number;
  hoverCard: number;
  lastCardInteraction: number;
  device: DeviceKind;
  landscape: boolean;
  reducedMotion: boolean;
  orbitInDom: boolean; // mobile renders morph pills in the DOM instead of WebGL cards
  listeners: Set<(e: StoryEvent) => void>;
}

export type StoryEvent =
  | { type: 'hover-cube'; value: boolean }
  | { type: 'hover-card'; index: number }
  | { type: 'focus-card'; index: number }
  | { type: 'ready' }
  | { type: 'fallback'; reason: string };

export const story: StoryState = {
  t: 0,
  pointer: { x: 0, y: 0, active: false, type: 'mouse' },
  tapPulse: -1e9,
  hoverCube: false,
  focusedCard: 0,
  hoverCard: -1,
  lastCardInteraction: -1e9,
  device: 'desktop',
  landscape: true,
  reducedMotion: false,
  orbitInDom: false,
  listeners: new Set(),
};

export function emit(e: StoryEvent) {
  story.listeners.forEach((l) => l(e));
}

export function onStory(l: (e: StoryEvent) => void) {
  story.listeners.add(l);
  return () => {
    story.listeners.delete(l);
  };
}
