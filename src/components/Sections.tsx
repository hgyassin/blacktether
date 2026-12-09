import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AGITATION, CLIMAX, HERO, NAV, ORBIT_CARDS, VALUE, VALUE_CARDS } from '../content/copy';
import { WAITLIST_PATH } from '../config';
import { DotField } from './DotField';
import { ThreatIcon, ValueIcon } from './drawings/Drawings';
import { HeroWorkflow, type CanvasLook } from './drawings/HeroWorkflow';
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

/** Every button is obsidian. On ink sections (`onInk`) a paper hairline keeps the pill visible. */
export function CtaButton({ onInk = false, label = HERO.cta, className = '' }: { onInk?: boolean; label?: string; className?: string }) {
  const toneCls = onInk ? 'bg-ink text-paper ring-1 ring-paper/25 ring-inset hover:bg-ink-2' : 'bg-ink text-paper hover:bg-ink-3';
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
    <DotField variant="seam-down" className="absolute inset-x-0 bottom-[calc(100%-2px)] h-[120px] w-full mobile:h-[80px]" />
  ) : (
    <DotField variant="seam-up" className="absolute inset-x-0 top-[calc(100%-2px)] h-[120px] w-full mobile:h-[80px]" />
  );
}

/** `?canvas=dark` or `?canvas=light` previews the hero film inside a window; clear (no window) is the default. */
const canvasLook: CanvasLook = (() => {
  const q = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('canvas');
  return q === 'dark' || q === 'light' ? q : 'clear';
})();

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
        <Reveal delay={300} className="mx-auto mt-[clamp(48px,8vh,96px)] w-full max-w-[min(88vw,calc((100svh-var(--nav-h)-24px)*1.71))]">
          <HeroWorkflow look={canvasLook} />
        </Reveal>
      </div>
    </section>
  );
}

/**
 * Section 2 threat pills: one open at a time. Opening a pill closes the one before it; while the drawers
 * animate, the page scroll is nudged so the pill you tapped stays exactly where it was under your finger.
 */
function ThreatPills() {
  const [open, setOpen] = useState(0);
  const heads = useRef<(HTMLButtonElement | null)[]>([]);
  // Exclusive pills: a drawer closing above the tapped pill would pull it up under the finger, so while the
  // drawers animate we hold the tapped pill still. The target scroll is absolute (start scroll + the pill's
  // layout shift), never incremental: iOS applies programmatic scrolls asynchronously, and
  // incremental scrollBy calls stacked up there into big jumps. Any touch or wheel hands control back.
  const toggle = (i: number) => {
    const el = heads.current[i];
    setOpen((prev) => (prev === i ? -1 : i));
    if (!el || prefersReducedMotion()) return;
    // measured against the list, so the list's own entrance transform (Reveal) never counts as a shift
    const list = el.closest('ul')!;
    const offsetInList = () => el.getBoundingClientRect().top - list.getBoundingClientRect().top;
    const top0 = offsetInList();
    const scroll0 = scrollY;
    const until = performance.now() + 700;
    let stopped = false;
    const stop = () => {
      stopped = true;
      removeEventListener('touchstart', stop);
      removeEventListener('wheel', stop);
    };
    addEventListener('touchstart', stop, { passive: true });
    addEventListener('wheel', stop, { passive: true });
    const hold = () => {
      if (stopped) return;
      const target = scroll0 + (offsetInList() - top0);
      if (Math.abs(scrollY - target) > 0.5) scrollTo({ top: target, behavior: 'instant' });
      if (performance.now() < until) requestAnimationFrame(hold);
      else stop();
    };
    requestAnimationFrame(hold);
  };
  return (
    <ul className="relative z-10 flex flex-col gap-3 [overflow-anchor:none]">
      {ORBIT_CARDS.map((c, i) => {
        const isOpen = open === i;
        const id = `threat-${c.id}`;
        return (
          <li key={c.id} className={`${s.pill} ${isOpen ? s.open : ''}`}>
            <button type="button" ref={(b) => { heads.current[i] = b; }} className={s.head} aria-expanded={isOpen} aria-controls={id} onClick={() => toggle(i)}>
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
          <Reveal delay={200} fade>
            <ThreatPills />
          </Reveal>
        </div>
      </div>
      <Seam to="paper" />
    </section>
  );
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (x: number) => x * x * (3 - 2 * x);

/**
 * Section 3 runway: the section pins while you scroll, and vertical scroll swipes the screen-wide strip of
 * value cards sideways (each card rests for a moment before the next one takes focus). Reduced motion:
 * no easing, same mapping.
 */
function ValueRunway({ head }: { head: ReactNode }) {
  const runway = useRef<HTMLDivElement | null>(null);
  const track = useRef<HTMLUListElement | null>(null);
  const bar = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const n = VALUE_CARDS.length - 1;

  useEffect(() => {
    const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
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
      // the strip runs from the left gutter; at the end its last card meets the right gutter
      const box = tr.parentElement!;
      const pad = parseFloat(getComputedStyle(box).paddingLeft) || 0;
      const shift = Math.max(0, tr.scrollWidth - (box.clientWidth - pad * 2));
      tr.style.transform = `translate3d(${(-(cur / n) * shift).toFixed(1)}px,0,0)`;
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
    kick();
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', kick);
      removeEventListener('resize', kick);
    };
  }, [n]);

  return (
    <div ref={runway} className="relative h-[calc(100svh+200svh)]">
      <div className="sticky top-(--nav-h) flex h-[calc(100svh-var(--nav-h))] flex-col justify-center gap-[clamp(28px,5vh,56px)] overflow-hidden">
        <div className="wf-grid mobile-land:hidden">{head}</div>
        <div className="px-(--gutter)">
          <ul ref={track} className={s.track} aria-label="What you get">
            {VALUE_CARDS.map((c, i) => (
              <li
                key={c.id}
                className={`${s.slide} ${active === i ? s.slideOn : ''} w-[min(36vw,540px)] tablet:w-[min(60vw,500px)] mobile:w-[84vw] mobile-land:w-[min(52vw,420px)]`}
                aria-current={active === i ? 'step' : undefined}
              >
                <span className="font-mono text-[12px] tracking-[0.08em] text-ink-muted">{c.eyebrow}</span>
                <h3 className="mt-2 text-[clamp(22px,1.9vw,28px)] leading-[1.12] font-semibold tracking-[-0.025em] text-ink mobile-land:text-[19px]">{c.title}</h3>
                <p className="mt-3 text-[15.5px] leading-[1.55] text-ink-muted mobile:text-[14.5px] mobile-land:text-[13.5px] mobile-land:leading-[1.45]">{c.body}</p>
                <div className={s.slideIcon}>
                  <ValueIcon id={c.id} />
                </div>
              </li>
            ))}
          </ul>
          <div className={s.progress} aria-hidden="true">
            <i ref={bar} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ValueMap() {
  const head = (
    <div className="wf-cap col-span-12">
      <Reveal>
        <p className="wf-eyebrow text-ink-muted">{VALUE.eyebrow}</p>
      </Reveal>
      <Words text={VALUE.headline} className={`mt-6 ${h2} text-ink`} />
      <Reveal delay={300}>
        <p className={`${sub} max-w-[52ch] text-ink-muted`}>{VALUE.sub}</p>
      </Reveal>
    </div>
  );
  // the heading pins with the card strip; tilted phones are too short for both, so there it scrolls past first
  return (
    <section id="value" className="relative overflow-x-clip pt-[clamp(110px,14vh,170px)] pb-[clamp(200px,24vh,260px)] mobile:pt-[100px] mobile:pb-[150px]">
      <div className="wf-grid hidden pb-10 mobile-land:grid">{head}</div>
      <ValueRunway head={head} />
    </section>
  );
}

export function Climax() {
  return (
    <SiteFooter id="cohort" tall>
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
            <CtaButton onInk label={NAV.cta} />
          </Reveal>
        </div>
      </div>
    </SiteFooter>
  );
}
