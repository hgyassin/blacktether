import { useEffect, useRef, useState } from 'react';
import { AGITATION, CLIMAX, HERO, NAV, ORBIT_CARDS, VALUE, VALUE_CARDS } from '../content/copy';
import type { DeviceProfile } from '../hooks/useDeviceProfile';
import { onStoryFrame } from '../hooks/useStoryScroll';
import { WAITLIST_PATH } from '../config';
import { clamp, smooth } from '../scene/math';
import { emit, onStory, story } from '../scene/story';
import { Footer } from './Footer';
import { MorphPill, SectionGlass, SwipeCard } from './GlassCard';
import { Reveal } from './Reveal';

const sectionPad = 'pt-[calc(var(--nav-h)+clamp(28px,6vh,72px))]';
const h2 = 'text-[clamp(32px,4.6vw,72px)] leading-[1.02] font-semibold tracking-[-0.03em] text-beige-50 text-balance';
const sub = 'mt-5 max-w-[48ch] text-[clamp(18px,1.6vw,24px)] leading-[1.45] font-medium text-beige-100 text-pretty';

// ------------------------------------------------------------------------------------------------
// Section 1 — Hero
// ------------------------------------------------------------------------------------------------
export function Hero() {
  return (
    <section data-story="hero" className="wf-grid relative min-h-svh items-center mobile:items-start mobile-land:items-center" aria-labelledby="hero-title">
      <div className={`col-span-12 wf-cap ${sectionPad} pb-16 mobile:pt-[calc(var(--nav-h)+7svh)] mobile-land:pt-[calc(var(--nav-h)+12px)] mobile-land:pb-6 tablet-up:col-span-8 desktop:col-span-12`}>
        <Reveal as="p" className="wf-eyebrow mb-5 max-w-[46ch] leading-relaxed mobile:mb-4 mobile:text-[11px]">
          {HERO.eyebrow}
        </Reveal>
        <Reveal as="h1" delay={90} className="text-[clamp(44px,7.4vw,124px)] leading-[0.95] font-semibold tracking-[-0.045em] text-beige-50 text-balance mobile-land:text-[44px]">
          <span id="hero-title">{HERO.headline}</span>
        </Reveal>
        <Reveal as="p" delay={180} className="mt-6 max-w-[27ch] text-[clamp(19px,1.8vw,27px)] leading-[1.4] font-medium text-beige-100 text-pretty mobile-land:mt-3 mobile-land:text-[17px]">
          {HERO.sub}
        </Reveal>
        <Reveal delay={270} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 mobile-land:mt-5">
          <a
            href={WAITLIST_PATH}
            className="group inline-flex items-center gap-2 rounded-full bg-beige-100 px-7 py-4 text-[15px] font-semibold text-obsidian-950 no-underline shadow-[0_18px_50px_-14px_rgba(217,119,54,0.65)] transition duration-300 ease-out-expo hover:bg-beige-50 hover:shadow-[0_20px_56px_-10px_rgba(217,119,54,0.8)] mobile-land:py-3"
          >
            {HERO.cta}
            <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </a>
        </Reveal>
        <Reveal as="ul" delay={360} className="mt-8 flex max-w-[34rem] flex-wrap gap-x-3 gap-y-2 text-[15px] font-medium text-beige-100 mobile:text-[14px] mobile-land:mt-4 mobile-land:text-[13px]">
          {HERO.trust.map((t, i) => (
            <li key={t} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden="true" className="text-ember-500">•</span>}
              {t}
            </li>
          ))}
        </Reveal>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-beige-400 uppercase tablet-up:flex">
        <span>Scroll</span>
        <span className="block h-10 w-px animate-pulse bg-gradient-to-b from-beige-400 to-transparent" />
      </div>
    </section>
  );
}

// ------------------------------------------------------------------------------------------------
// Section 2 — The Agitation (3D ring orbit on ≥600 minSide, morph pills on all mobile)
// ------------------------------------------------------------------------------------------------
export function Agitation({ device }: { device: DeviceProfile }) {
  const [focused, setFocused] = useState(0);
  const pagerRef = useRef<HTMLDivElement | null>(null);

  // the pager belongs to the orbit: fade it out as the cards scatter (t 1.9 → 2.1)
  useEffect(
    () =>
      onStoryFrame((t) => {
        if (pagerRef.current) pagerRef.current.style.opacity = String(1 - clamp((t - 1.9) / 0.2) - (1 - clamp((t - 0.7) / 0.3)));
      }),
    []
  );
  // pills toggle independently: auto-closing the open one made the tapped pill jump upward mid-animation
  const [openPills, setOpenPills] = useState<Set<number>>(() => new Set([0]));
  const togglePill = (i: number) =>
    setOpenPills((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  useEffect(() => onStory((e) => e.type === 'focus-card' && setFocused(e.index)), []);

  const focusCard = (i: number) => {
    story.focusedCard = i;
    story.lastCardInteraction = performance.now();
    emit({ type: 'focus-card', index: i });
    setFocused(i);
  };

  if (device.isMobile) {
    return (
      <section data-story="agitation" className={`wf-grid relative min-h-svh ${sectionPad} pb-[38svh] mobile-land:pb-16`} aria-labelledby="agitation-title">
        <div className="col-span-12">
          <Reveal as="p" className="wf-eyebrow mb-4">
            {AGITATION.eyebrow}
          </Reveal>
          <Reveal as="h2" delay={80} className={h2}>
            <span id="agitation-title">{AGITATION.headline}</span>
          </Reveal>
          <Reveal as="p" delay={160} className={sub}>
            {AGITATION.sub}
          </Reveal>
          <div className={`mt-7 flex flex-col ${device.isLandscapeMobile ? 'gap-2' : 'gap-3'}`}>
            {ORBIT_CARDS.map((c, i) => (
              <Reveal key={c.id} delay={220 + i * 70}>
                <MorphPill
                  id={c.id}
                  badge={c.badge}
                  title={c.title}
                  body={c.body}
                  open={openPills.has(i)}
                  landscape={device.isLandscapeMobile}
                  onToggle={() => togglePill(i)}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section data-story="agitation" className="relative h-[230svh]" aria-labelledby="agitation-title">
      <div className="sticky top-0 flex h-svh flex-col">
        <div className={`wf-grid ${sectionPad}`}>
          <div className="col-span-12 wf-cap">
            <Reveal as="p" className="wf-eyebrow mb-4">
              {AGITATION.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={80} className={h2}>
              <span id="agitation-title">{AGITATION.headline}</span>
            </Reveal>
            <Reveal as="p" delay={160} className={sub}>
              {AGITATION.sub}
            </Reveal>
          </div>
        </div>
        {/* The four cards are real 3D glass in the WebGL scene; this list is their accessible twin
            and doubles as a pager (click a dot or tab to it to bring that card to the front). */}
        <div ref={pagerRef} className="mt-auto mb-[max(24px,4svh)] flex justify-center">
          <ul className="flex items-center gap-2 rounded-full border border-beige-100/10 bg-obsidian-950/35 px-3 py-2 backdrop-blur-md" aria-label="Threat vectors">
            {ORBIT_CARDS.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => focusCard(i)}
                  onFocus={() => focusCard(i)}
                  aria-pressed={focused === i}
                  aria-label={`${c.title}: ${c.body}`}
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.14em] transition duration-300 ease-out-expo ${
                    focused === i ? 'bg-ember-500/20 text-ember-400' : 'text-beige-400 hover:text-beige-100'
                  }`}
                >
                  <span className={`size-1.5 rounded-full ${focused === i ? 'bg-ember-400 shadow-[0_0_10px_#F09454]' : 'bg-beige-400/60'}`} />
                  {c.badge}
                  <span className={`overflow-hidden whitespace-nowrap transition-all duration-500 ease-out-expo ${focused === i ? 'max-w-[220px] opacity-100' : 'max-w-0 opacity-0'}`}>{c.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------------------------------------
// Section 3 — The Value Map: pinned runway, rAF scroll-to-swipe on every screen size
// ------------------------------------------------------------------------------------------------
export function ValueMap({ device }: { device: DeviceProfile }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const cardW = device.isMobile ? (device.isLandscapeMobile ? 76 : 86) : device.isTablet ? 74 : 70;
  const compact = device.isLandscapeMobile;

  useEffect(() => {
    let current = 0;
    let last = -1;
    let lastActive = 0;
    return onStoryFrame((t) => {
      const n = VALUE_CARDS.length - 1;
      const raw = clamp(t - 3) * n; // 0..3 across the pinned runway
      // magnetic dwell: each card rests in place for part of its scroll span
      const i = Math.min(n - 1, Math.floor(raw));
      const f = raw - i;
      const target = raw >= n ? n : i + smooth(clamp((f - 0.2) / 0.6));
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.0005) current = target;
      if (Math.abs(current - last) > 0.0001 && trackRef.current) {
        const card = trackRef.current.firstElementChild as HTMLElement | null;
        const gap = parseFloat(getComputedStyle(trackRef.current).columnGap) || 8;
        const step = (card?.offsetWidth ?? window.innerWidth * (cardW / 100)) + gap;
        trackRef.current.style.transform = `translate3d(${-current * step}px,0,0)`;
        if (barRef.current) barRef.current.style.transform = `scaleX(${(current + 1) / (n + 1)})`;
        last = current;
      }
      const a = Math.round(current);
      if (a !== lastActive) {
        lastActive = a;
        setActive(a);
      }
    });
  }, [cardW]);

  return (
    <section data-story="value" className="relative h-[420svh]" aria-labelledby="value-title">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div className={`wf-grid shrink-0 ${sectionPad} basis-[40%] mobile:basis-auto mobile-land:pt-[calc(var(--nav-h)+10px)]`}>
          <div className="col-span-12 wf-cap">
            <Reveal as="p" className="wf-eyebrow mb-4 mobile-land:mb-2">
              {VALUE.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={80} className="text-[clamp(28px,3.7vw,58px)] leading-[1.04] font-semibold tracking-[-0.03em] text-beige-50 text-balance mobile-land:text-[24px]">
              <span id="value-title">{VALUE.headline}</span>
            </Reveal>
            <Reveal as="p" delay={160} className={`${sub} mobile-land:hidden`}>
              {VALUE.sub}
            </Reveal>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-end pt-6 pb-[max(20px,3.5svh)] mobile-land:pt-2 mobile-land:pb-3">
          <div
            ref={trackRef}
            className={`flex min-h-0 gap-2 px-(--gutter) will-change-transform ${compact ? 'items-stretch' : 'flex-1'}`}
            style={{ ['--card-w' as string]: `${cardW}vw`, ['--card-h' as string]: compact ? 'auto' : '100%', maxHeight: compact ? undefined : 560 }}
          >
            {VALUE_CARDS.map((c, i) => (
              <SwipeCard key={c.id} eyebrow={c.eyebrow} title={c.title} body={c.body} active={active === i} compact={compact} />
            ))}
          </div>
          <div className="mt-5 px-(--gutter) mobile-land:mt-3">
            <div className="h-px w-full max-w-[70vw] bg-beige-100/12" aria-hidden="true">
              <div ref={barRef} className="h-px origin-left bg-gradient-to-r from-ember-500 to-beige-100" style={{ transform: 'scaleX(0.25)' }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------------------------------------
// Section 4 — Origin Climax & Waitlist: the whole section is one smoked-glass card
// ------------------------------------------------------------------------------------------------
export function Climax({ device }: { device: DeviceProfile }) {
  const portrait = !device.landscape;
  return (
    <section id="waitlist" data-story="climax" className={`wf-grid relative scroll-mt-(--nav-h) pt-[calc(var(--nav-h)+20px)] pb-6`} aria-labelledby="climax-title">
      {/* clear window onto the obsidian stone resting on the sand (portrait screens) */}
      {portrait && <div aria-hidden="true" className="col-span-12 h-[52svh]" />}
      <div className="col-span-12">
        <SectionGlass className="flex min-h-[calc(100svh-var(--nav-h)-44px)] flex-col p-[clamp(24px,4vw,56px)]">
          <div className="grid flex-1 grid-cols-12 gap-x-6">
            <div className="col-span-12 desktop:col-span-7 tablet-up:col-span-8 mobile-land:col-span-12">
              <Reveal as="p" className="wf-eyebrow mb-4">
                {CLIMAX.eyebrow}
              </Reveal>
              <Reveal as="h2" delay={80} className={`${h2} max-w-[18ch]`}>
                <span id="climax-title">{CLIMAX.headline}</span>
              </Reveal>
              {CLIMAX.body.map((p, i) => (
                <Reveal as="p" key={i} delay={140 + i * 60} className="mt-6 max-w-[60ch] text-[clamp(15px,1.2vw,18px)] leading-relaxed text-beige-300 text-pretty">
                  {p}
                </Reveal>
              ))}
              <Reveal as="p" delay={280} className="mt-7 text-[clamp(17px,1.5vw,22px)] font-semibold text-beige-50">
                {CLIMAX.manifesto}
              </Reveal>
              <Reveal delay={340} className="mt-9">
                <a
                  href={WAITLIST_PATH}
                  className="group inline-flex items-center gap-2 rounded-full bg-beige-100 px-7 py-4 text-[15px] font-semibold text-obsidian-950 no-underline shadow-[0_18px_50px_-14px_rgba(217,119,54,0.65)] transition duration-300 ease-out-expo hover:bg-beige-50"
                >
                  {NAV.cta}
                  <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                </a>
              </Reveal>
            </div>
          </div>
          <Footer />
        </SectionGlass>
      </div>
    </section>
  );
}
