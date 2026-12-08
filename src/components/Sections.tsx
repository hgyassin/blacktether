import { useEffect, useRef, useState } from 'react';
import { AGITATION, CLIMAX, HERO, NAV, ORBIT_CARDS, VALUE, VALUE_CARDS } from '../content/copy';
import { WAITLIST_PATH } from '../config';
import { DotField } from './DotField';
import { ThreatIcon } from './drawings/Drawings';
import { HeroWorkflow } from './drawings/HeroWorkflow';
import { ValueScene } from './drawings/ValueScenes';
import { prefersReducedMotion } from './drawings/useLoop';
import { Footer } from './Footer';
import { Reveal, Words } from './Reveal';
import s from './Sections.module.scss';

/**
 * Paper and ink sections alternate (hero · paper, S2 · ink, S3 · paper, S4 · ink), joined by smooth
 * halftone seams. Hero and S4 are centred; S2 and S3 keep text left with their visual on the right/below.
 * All type is flat: no shadows, no glows, no 3D.
 */

const h2 = 'text-[clamp(34px,4.6vw,68px)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance';
const sub = 'mt-5 max-w-[46ch] text-[clamp(18px,1.55vw,22px)] leading-[1.45] font-medium text-pretty';

function Arrow({ dir = 'right', className = '' }: { dir?: 'left' | 'right'; className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={className} style={dir === 'left' ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

export function CtaButton({ tone = 'ink', label = HERO.cta, className = '' }: { tone?: 'ink' | 'paper'; label?: string; className?: string }) {
  const toneCls = tone === 'ink' ? 'bg-ink text-paper hover:bg-ink-3' : 'bg-beige-100 text-ink hover:bg-paper';
  return (
    <a
      href={WAITLIST_PATH}
      className={`group inline-flex items-center gap-3 rounded-full px-7 py-4 text-[16px] font-semibold tracking-[-0.01em] no-underline transition-colors duration-300 mobile:px-6 mobile:py-3.5 mobile:text-[15px] ${toneCls} ${className}`}
    >
      {label}
      <Arrow className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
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
      <div aria-hidden="true" className="wf-dots absolute inset-0 [mask-image:radial-gradient(ellipse_75%_55%_at_50%_28%,#000_15%,transparent_75%)]" />
      <div className="relative px-(--gutter) text-center">
        <div className="mx-auto w-full tablet-up:max-w-[75vw]">
          <Reveal>
            <p className="wf-eyebrow border border-ink/15 bg-paper px-3 py-2 text-ink-muted mobile:text-[11px] mobile:leading-[1.5]">{HERO.eyebrow}</p>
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
                    <rect width="16" height="16" fill="#d97736" />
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

/**
 * Section 3: a Notion-style carousel. It advances on its own every few seconds (auto swipe) and
 * stops for good the moment someone takes over (arrows, swipe, wheel); it also pauses on hover,
 * on keyboard focus, off screen and under reduced motion. The pause button satisfies WCAG 2.2.2.
 */
function ValueCarousel() {
  const track = useRef<HTMLUListElement | null>(null);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [edges, setEdges] = useState({ start: true, end: false, scrollable: true });
  const hold = useRef(false);

  const measure = () => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8, scrollable: max > 8 });
  };
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector('li');
    const w = card ? card.getBoundingClientRect().width + 8 : el.clientWidth * 0.8;
    const max = el.scrollWidth - el.clientWidth;
    if (dir === 1 && el.scrollLeft > max - 8) el.scrollTo({ left: 0, behavior: 'smooth' });
    else el.scrollBy({ left: dir * w, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    const timer = window.setInterval(() => {
      if (playing && visible && !hold.current && !document.hidden) step(1);
    }, 4800);
    return () => {
      ro.disconnect();
      io.disconnect();
      clearInterval(timer);
    };
  }, [playing]);

  const takeOver = () => setPlaying(false);

  return (
    <div className="mt-[clamp(40px,7vh,80px)]" onMouseEnter={() => (hold.current = true)} onMouseLeave={() => (hold.current = false)} onFocus={() => (hold.current = true)} onBlur={() => (hold.current = false)}>
      <ul ref={track} className={s.track} aria-label="What you get" onScroll={measure} onPointerDown={takeOver} onWheel={(e) => Math.abs(e.deltaX) > 2 && takeOver()}>
        {VALUE_CARDS.map((c) => (
          <li key={c.id} className={s.slide}>
            <span className="font-mono text-[12px] tracking-[0.08em] text-ink-muted">{c.eyebrow}</span>
            <h3 className="mt-3 text-[clamp(21px,1.8vw,26px)] leading-[1.12] font-semibold tracking-[-0.025em] text-ink">{c.title}</h3>
            <p className="mt-3 text-[15.5px] leading-[1.55] text-ink-muted">{c.body}</p>
            <div className="mt-auto pt-7">
              <ValueScene id={c.id} />
            </div>
          </li>
        ))}
      </ul>
      {edges.scrollable && (
        <div className="mt-6 flex justify-end gap-2 px-(--gutter)">
          <button type="button" className={s.ctrl} onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause auto-advance' : 'Play auto-advance'}>
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M4 2.5v9M10 2.5v9" stroke="currentColor" strokeWidth="2" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M4 2.5l7 4.5-7 4.5z" fill="currentColor" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className={s.ctrl}
            onClick={() => {
              takeOver();
              step(-1);
            }}
            disabled={edges.start}
            aria-label="Previous"
          >
            <Arrow dir="left" />
          </button>
          <button
            type="button"
            className={s.ctrl}
            onClick={() => {
              takeOver();
              step(1);
            }}
            disabled={edges.end}
            aria-label="Next"
          >
            <Arrow />
          </button>
        </div>
      )}
    </div>
  );
}

export function ValueMap() {
  return (
    <section id="value" className="relative pt-[clamp(140px,18vh,210px)] pb-[clamp(140px,18vh,200px)] mobile:pt-[120px]">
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
      <ValueCarousel />
    </section>
  );
}

export function Climax() {
  return (
    <section id="cohort" className="relative overflow-x-clip bg-ink text-paper">
      <Seam to="ink" />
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
      <div className="px-(--gutter)">
        <Footer tone="ink" className="relative mt-0" />
      </div>
      <div className="relative mt-6 h-[clamp(200px,34vh,380px)] overflow-hidden mobile:h-[180px]" aria-hidden="true">
        <DotField variant="field" className="absolute inset-0 h-full w-full opacity-70" />
      </div>
    </section>
  );
}
