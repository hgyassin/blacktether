import { useEffect, useRef, useState } from 'react';
import { AGITATION, CLIMAX, HERO, NAV, ORBIT_CARDS, VALUE, VALUE_CARDS } from '../content/copy';
import { WAITLIST_PATH } from '../config';
import { DotField } from './DotField';
import { ThreatIcon } from './drawings/Drawings';
import { HeroWorkflow } from './drawings/HeroWorkflow';
import { HowTo } from './drawings/HowTo';
import { Voxel, type VoxelName } from './drawings/voxel';
import { prefersReducedMotion } from './drawings/useLoop';
import { SiteFooter } from './Footer';
import { Arrow } from './Arrow';
import { PulseDots } from './PulseDots';
import { Reveal, Words } from './Reveal';
import s from './Sections.module.scss';

/**
 * Paper and ink sections alternate (hero · paper, S2 · ink, S3 · paper, S4 · ink), joined by smooth
 * halftone seams. Hero and S4 are centred; S2 and S3 keep text left with their visual on the right/below.
 * All type is flat: no shadows, no glows, no 3D.
 */

const h2 = 'text-[clamp(34px,4.6vw,68px)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance';
const sub = 'mt-5 max-w-[46ch] text-[clamp(18px,1.55vw,22px)] leading-[1.45] font-medium text-pretty';

export function CtaButton({ tone = 'ink', label = HERO.cta, className = '' }: { tone?: 'ink' | 'paper'; label?: string; className?: string }) {
  const toneCls = tone === 'ink' ? 'bg-ink text-paper hover:bg-ink-3' : 'wf-cta-aurora text-ink';
  return (
    <a
      href={WAITLIST_PATH}
      className={`wf-cta inline-flex items-center gap-3 rounded-full py-4 pr-7 pl-7 text-[16px] font-semibold tracking-[-0.01em] no-underline transition-colors duration-300 mobile:py-3.5 mobile:pl-6 mobile:text-[15px] ${toneCls} ${className}`}
    >
      {label}
      <span className="wf-cta-chip">
        <Arrow />
      </span>
    </a>
  );
}

function Seam({ to }: { to: 'ink' | 'paper' }) {
  return to === 'ink' ? (
    <DotField variant="seam-down" className="absolute inset-x-0 bottom-full h-[120px] w-full mobile:h-[80px]" />
  ) : (
    <DotField variant="seam-up" className="absolute inset-x-0 top-full h-[120px] w-full mobile:h-[80px]" />
  );
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-[calc(var(--nav-h)+clamp(32px,8vh,104px))] pb-[clamp(160px,20vh,220px)] mobile:pb-[120px]">
      <div className="relative px-(--gutter) text-center">
        <div className="mx-auto w-full tablet-up:max-w-[75vw]">
          <Reveal>
            <p className="inline-flex items-center gap-3 font-mono text-[12px] font-medium tracking-[0.08em] text-ink-muted uppercase mobile:text-[11px] mobile:leading-[1.5]">
              <PulseDots size={20} />
              <span>{HERO.eyebrow}</span>
            </p>
          </Reveal>
          <Words
            as="h1"
            text={HERO.headline}
            mark="AI Startups."
            delay={120}
            className="mt-7 text-[clamp(46px,7.4vw,120px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink mobile-land:mt-4 mobile-land:text-[48px]"
          />
          <Reveal delay={420}>
            <p className="mx-auto mt-7 max-w-[34ch] text-[clamp(20px,1.8vw,26px)] leading-[1.4] font-medium text-ink-muted text-pretty mobile-land:mt-4 mobile-land:text-[18px]">{HERO.sub}</p>
          </Reveal>
          <Reveal delay={540} className="mt-9 mobile-land:mt-5">
            <CtaButton />
          </Reveal>
          <Reveal delay={640}>
            <ul className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[15px] font-medium text-ink mobile-land:mt-5 mobile-land:text-[14px]" aria-label="How it works">
              {HERO.trust.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
                    <rect width="16" height="16" rx="4" fill="#d77757" />
                    <path d="M4 8.3l2.6 2.6L12 5.4" fill="none" stroke="#fbf6f1" strokeWidth="1.8" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={300} className="mx-auto mt-[clamp(48px,8vh,96px)] w-full max-w-[1120px]">
          <HeroWorkflow />
        </Reveal>
      </div>
    </section>
  );
}

/** Section 2 threat pills: each toggles on its own (no auto-closing the others, so the tapped pill never jumps). */
function ThreatPills() {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  return (
    <ul className="relative z-10 flex flex-col gap-3">
      {ORBIT_CARDS.map((c, i) => {
        const isOpen = open.has(i);
        const id = `threat-${c.id}`;
        return (
          <li key={c.id} className={`${s.pill} ${isOpen ? s.open : ''}`}>
            <button type="button" className={s.head} aria-expanded={isOpen} aria-controls={id} onClick={() => toggle(i)}>
              <span className={s.badge}>{c.badge}</span>
              <span className={s.label}>{c.title}</span>
              <svg className={s.chev} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M4.5 7l4.5 4.5L13.5 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div id={id} className={s.drawer} role="region" aria-label={c.title}>
              <div className={s.drawerInner}>
                <p>{c.body}</p>
                <div className={s.bigIcon}>
                  <ThreatIcon id={c.id} />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Agitation() {
  return (
    <section id="reality" className="relative bg-ink text-paper">
      <Seam to="ink" />
      <div className="wf-grid overflow-hidden items-center gap-y-12 pt-[clamp(80px,12vh,150px)] pb-[clamp(110px,15vh,180px)]">
        <div className="col-span-12 desktop:col-span-6 mobile-land:col-span-6 tablet-up:pr-6">
          <Reveal>
            <p className="wf-eyebrow text-paper-muted">{AGITATION.eyebrow}</p>
          </Reveal>
          <Words text={AGITATION.headline} className={`mt-6 ${h2}`} />
          <Reveal delay={300}>
            <p className={`${sub} text-paper-muted`}>{AGITATION.sub}</p>
          </Reveal>
        </div>
        <div className="relative col-span-12 desktop:col-span-6 mobile-land:col-span-6">
          <DotField variant="orb" className="absolute top-1/2 left-1/2 aspect-square w-[min(100%,600px)] -translate-x-1/2 -translate-y-1/2 tablet:w-[min(92%,600px)] mobile:w-[130%] mobile-land:w-[120%]" />
          <Reveal delay={200}>
            <ThreatPills />
          </Reveal>
        </div>
      </div>
      <Seam to="paper" />
    </section>
  );
}

const CARD_ICONS: VoxelName[] = ['radar', 'mask', 'graph', 'stamp'];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (x: number) => x * x * (3 - 2 * x);

/**
 * Section 3 runway: the section pins while you scroll, and vertical scroll swipes the value cards
 * sideways (each card rests for a moment before the next slides in). The how-to canvas follows the
 * active card step by step. Clicking a step tab scrolls to it. Reduced motion: no easing, same mapping.
 */
function ValueRunway() {
  const runway = useRef<HTMLDivElement | null>(null);
  const cardsCol = useRef<HTMLDivElement | null>(null);
  const canvasCol = useRef<HTMLDivElement | null>(null);
  const track = useRef<HTMLUListElement | null>(null);
  const bar = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const [avail, setAvail] = useState(400);
  const n = VALUE_CARDS.length - 1;

  const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;

  useEffect(() => {
    const reduce = prefersReducedMotion();
    let cur = 0;
    let raf = 0;
    let last = -1;
    const frame = () => {
      raf = 0;
      const el = runway.current;
      const tr = track.current;
      if (!el || !tr) return;
      const nh = navH();
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - (innerHeight - nh));
      const raw = clamp01((nh - r.top) / span) * n;
      const i = Math.min(n - 1, Math.floor(raw));
      const target = raw >= n ? n : i + smoothstep(clamp01((raw - i - 0.3) / 0.4));
      cur = reduce ? target : cur + (target - cur) * 0.16;
      if (Math.abs(target - cur) < 0.001) cur = target;
      const card = tr.firstElementChild as HTMLElement | null;
      const step = (card?.offsetWidth ?? 300) + 8;
      tr.style.transform = `translate3d(${(-cur * step).toFixed(1)}px,0,0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${((cur + 1) / (n + 1)).toFixed(3)})`;
      const a = Math.round(cur);
      if (a !== last) {
        last = a;
        setActive(a);
      }
      if (cur !== target) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const measure = () => {
      const cc = cardsCol.current;
      const vc = canvasCol.current;
      if (!cc || !vc) return;
      const stacked = cc.offsetTop >= vc.offsetTop + vc.offsetHeight - 4;
      setAvail(innerHeight - navH() - 44 - 40 - (stacked ? cc.offsetHeight + 20 : 0));
      kick();
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (cardsCol.current) ro.observe(cardsCol.current);
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener('scroll', kick);
      removeEventListener('resize', measure);
    };
  }, [n]);

  const goTo = (i: number) => {
    const el = runway.current;
    if (!el) return;
    const nh = navH();
    const span = el.offsetHeight - (innerHeight - nh);
    const top = el.getBoundingClientRect().top + scrollY - nh;
    const t = i >= n ? 1 : (i + 0.15) / n;
    scrollTo({ top: top + span * t, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <div ref={runway} className="relative h-[calc(100svh+240svh)] mobile:h-[calc(100svh+200svh)]">
      <div className="sticky top-(--nav-h) flex h-[calc(100svh-var(--nav-h))] items-center overflow-hidden">
        <div className="wf-grid w-full items-center gap-y-5">
          <div ref={canvasCol} className="col-span-12 desktop:col-span-7 mobile-land:col-span-7">
            <HowTo step={active} onStep={goTo} maxHeight={avail} />
          </div>
          <div ref={cardsCol} className="col-span-12 [clip-path:inset(-40px_-100vw_-40px_0)] desktop:col-span-5 mobile-land:col-span-5">
            <ul ref={track} className={s.track} aria-label="What you get">
              {VALUE_CARDS.map((c, i) => (
                <li key={c.id} className={`${s.slide} ${active === i ? s.slideOn : ''} mobile:w-[84vw] tablet:w-[min(62vw,520px)] mobile-land:w-full`} aria-current={active === i ? 'step' : undefined}>
                  <span className={s.slideIcon}>
                    <Voxel name={CARD_ICONS[i]} size={34} />
                  </span>
                  <span className="font-mono text-[12px] tracking-[0.08em] text-ink-muted">{c.eyebrow}</span>
                  <h3 className="mt-2 text-[clamp(21px,1.8vw,26px)] leading-[1.12] font-semibold tracking-[-0.025em] text-ink mobile-land:text-[19px]">{c.title}</h3>
                  <p className="mt-3 text-[15.5px] leading-[1.55] text-ink-muted mobile:text-[14.5px] mobile-land:text-[13.5px] mobile-land:leading-[1.45]">{c.body}</p>
                </li>
              ))}
            </ul>
            <div className={s.progress} aria-hidden="true">
              <i ref={bar} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ValueMap() {
  return (
    <section id="value" className="relative overflow-x-clip pt-[clamp(140px,18vh,210px)] pb-[clamp(120px,14vh,180px)] mobile:pt-[120px]">
      <div className="wf-grid">
        <div className="wf-cap col-span-12">
          <Reveal>
            <p className="wf-eyebrow text-ink-muted">{VALUE.eyebrow}</p>
          </Reveal>
          <Words text={VALUE.headline} className={`mt-6 ${h2} text-ink`} />
          <Reveal delay={300}>
            <p className={`${sub} max-w-[52ch] text-ink-muted`}>{VALUE.sub}</p>
          </Reveal>
        </div>
      </div>
      <ValueRunway />
    </section>
  );
}

export function Climax() {
  return (
    <SiteFooter id="cohort">
      <div className="px-(--gutter) pt-[clamp(90px,13vh,160px)] pb-[clamp(64px,10vh,120px)] text-center">
        <div className="mx-auto w-full tablet-up:max-w-[75vw]">
          <Reveal>
            <p className="wf-eyebrow text-paper-muted">{CLIMAX.eyebrow}</p>
          </Reveal>
          <Words text={CLIMAX.headline} className={`mt-6 ${h2}`} />
          {CLIMAX.body.map((p, i) => (
            <Reveal as="p" key={i} delay={200 + i * 100} className="mx-auto mt-7 max-w-[60ch] text-[18px] leading-[1.65] text-paper-muted text-pretty">
              {p}
            </Reveal>
          ))}
          <Reveal delay={400} className="mt-10">
            <CtaButton tone="paper" label={NAV.cta} />
          </Reveal>
        </div>
      </div>
    </SiteFooter>
  );
}
