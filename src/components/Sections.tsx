import { AGITATION, CLIMAX, HERO, NAV, ORBIT_CARDS, VALUE, VALUE_CARDS } from '../content/copy';
import { WAITLIST_PATH } from '../config';
import { ExposureGraph, Halftone, HeroTerrain, ShatterCube, ThreatIcon, ValueIcon } from './drawings/Drawings';
import { Footer } from './Footer';
import { Reveal, Words } from './Reveal';

/**
 * Duo-tone page: paper and ink sections alternate (hero · paper, S2 · ink, S3 · paper, S4 · ink),
 * joined by halftone seams. All type is flat: no shadows, no glows, no 3D.
 */

const h2 = 'text-[clamp(34px,4.6vw,68px)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance';
const sub = 'mt-5 max-w-[46ch] text-[clamp(18px,1.55vw,22px)] leading-[1.45] font-medium text-pretty';

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1">
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

export function CtaButton({ tone = 'ink', label = HERO.cta, className = '' }: { tone?: 'ink' | 'paper'; label?: string; className?: string }) {
  const toneCls = tone === 'ink' ? 'bg-ink text-paper hover:bg-ink-3' : 'bg-paper text-ink hover:bg-white';
  return (
    <a
      href={WAITLIST_PATH}
      className={`group inline-flex items-center gap-3 rounded-full px-7 py-4 text-[16px] font-semibold tracking-[-0.01em] no-underline transition-colors duration-300 mobile:px-6 mobile:py-3.5 mobile:text-[15px] ${toneCls} ${className}`}
    >
      {label}
      <Arrow />
    </a>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-[calc(var(--nav-h)+clamp(28px,7vh,96px))] pb-[clamp(112px,14vh,160px)] mobile-land:pt-[calc(var(--nav-h)+20px)] mobile-land:pb-[104px]">
      <div aria-hidden="true" className="wf-dots absolute inset-0 [mask-image:radial-gradient(ellipse_70%_70%_at_75%_45%,#000_20%,transparent_80%)]" />
      <div className="wf-grid relative items-center gap-y-12">
        <div className="col-span-12 desktop:col-span-7 mobile-land:col-span-7">
          <Reveal>
            <p className="wf-eyebrow border border-ink/15 bg-paper px-3 py-2 text-ink-muted mobile:text-[11px] mobile:leading-[1.5]">{HERO.eyebrow}</p>
          </Reveal>
          <Words
            as="h1"
            text={HERO.headline}
            mark="AI Founders."
            delay={120}
            className="mt-7 text-[clamp(48px,7.2vw,112px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink mobile-land:mt-4 mobile-land:text-[46px]"
          />
          <Reveal delay={420}>
            <p className="mt-7 max-w-[30ch] text-[clamp(20px,1.8vw,26px)] leading-[1.4] font-medium text-ink-muted text-pretty mobile-land:mt-4 mobile-land:text-[18px]">{HERO.sub}</p>
          </Reveal>
          <Reveal delay={540} className="mt-9 mobile-land:mt-5">
            <CtaButton />
          </Reveal>
          <Reveal delay={640}>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[15px] font-medium text-ink mobile-land:mt-5 mobile-land:text-[14px]" aria-label="How it works">
              {HERO.trust.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
                    <rect width="16" height="16" fill="#d97736" />
                    <path d="M4 8.3l2.6 2.6L12 5.4" fill="none" stroke="#fbf8f4" strokeWidth="1.8" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={300} className="col-span-12 mx-auto w-full max-w-[560px] desktop:col-span-5 desktop:max-w-none mobile-land:col-span-5">
          <HeroTerrain />
        </Reveal>
      </div>
    </section>
  );
}

export function Agitation() {
  return (
    <section id="reality" className="relative bg-ink text-paper">
      <Halftone className="absolute inset-x-0 bottom-full" />
      <div className="wf-grid items-center gap-y-12 pt-[clamp(72px,11vh,140px)] pb-[clamp(40px,6vh,72px)]">
        <div className="col-span-12 desktop:col-span-6 mobile-land:col-span-7">
          <Reveal>
            <p className="wf-eyebrow text-paper-muted">{AGITATION.eyebrow}</p>
          </Reveal>
          <Words text={AGITATION.headline} className={`mt-6 ${h2}`} />
          <Reveal delay={300}>
            <p className={`${sub} text-paper-muted`}>{AGITATION.sub}</p>
          </Reveal>
        </div>
        <Reveal delay={200} className="col-span-12 mx-auto w-full max-w-[560px] desktop:col-span-6 desktop:max-w-none mobile-land:col-span-5">
          <ExposureGraph />
        </Reveal>
      </div>
      <ul className="grid grid-cols-1 gap-2 px-(--gutter) pb-[clamp(96px,12vh,150px)] tablet-up:grid-cols-2 desktop:grid-cols-4 mobile-land:grid-cols-2">
        {ORBIT_CARDS.map((c, i) => (
          <Reveal as="li" key={c.id} delay={i * 90} className="group flex flex-col border border-paper/12 bg-ink-2 p-[clamp(22px,2.2vw,32px)] transition-colors duration-300 hover:border-paper/35">
            <div className="flex items-start justify-between">
              <ThreatIcon id={c.id} />
              <span className="font-mono text-[12px] tracking-[0.08em] text-paper-muted">{c.badge}</span>
            </div>
            <h3 className="mt-8 text-[clamp(20px,1.7vw,24px)] leading-[1.15] font-semibold tracking-[-0.02em] text-paper mobile-land:mt-5">{c.title}</h3>
            <p className="mt-3 text-[15.5px] leading-[1.55] text-paper-muted">{c.body}</p>
          </Reveal>
        ))}
      </ul>
      <Halftone flip className="absolute inset-x-0 top-full" />
    </section>
  );
}

export function ValueMap() {
  return (
    <section id="value" className="relative pt-[clamp(120px,16vh,190px)] pb-[clamp(120px,14vh,170px)]">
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
      {/* Continuous strip: sharp edges, 8px seams. Phones swipe it (scroll-snap); larger screens see it whole. */}
      <ul
        className="mt-[clamp(40px,7vh,80px)] grid grid-cols-1 gap-2 px-(--gutter) tablet-up:grid-cols-2 desktop:grid-cols-4 mobile:flex mobile:snap-x mobile:snap-mandatory mobile:overflow-x-auto mobile:scroll-px-(--gutter) mobile:[scrollbar-width:none] mobile-land:grid mobile-land:grid-cols-2 mobile-land:overflow-visible"
        aria-label="What you get"
      >
        {VALUE_CARDS.map((c, i) => (
          <Reveal
            as="li"
            key={c.id}
            delay={i * 90}
            className="flex flex-col bg-paper-2 p-[clamp(22px,2.2vw,32px)] mobile:w-[84%] mobile:shrink-0 mobile:snap-start mobile-land:w-auto"
          >
            <div className="flex items-start justify-between text-ink">
              <ValueIcon id={c.id} />
              <span className="font-mono text-[12px] tracking-[0.08em] text-ink-muted">{c.eyebrow}</span>
            </div>
            <h3 className="mt-8 text-[clamp(21px,1.8vw,26px)] leading-[1.12] font-semibold tracking-[-0.025em] text-ink mobile-land:mt-5">{c.title}</h3>
            <p className="mt-3 text-[15.5px] leading-[1.55] text-ink-muted">{c.body}</p>
          </Reveal>
        ))}
      </ul>
      <p className="mt-4 hidden px-(--gutter) font-mono text-[11px] tracking-[0.08em] text-ink-muted mobile:block mobile-land:hidden" aria-hidden="true">
        SWIPE →
      </p>
    </section>
  );
}

export function Climax() {
  return (
    <section id="cohort" className="relative bg-ink text-paper">
      <Halftone className="absolute inset-x-0 bottom-full" />
      <div className="wf-grid items-center gap-y-10 pt-[clamp(80px,12vh,150px)] pb-[clamp(56px,9vh,110px)]">
        <div className="col-span-12 desktop:col-span-7 mobile-land:col-span-8">
          <Reveal>
            <p className="wf-eyebrow text-paper-muted">{CLIMAX.eyebrow}</p>
          </Reveal>
          <Words text={CLIMAX.headline} className={`mt-6 ${h2}`} />
          <div className="mt-8 max-w-[60ch] space-y-5 text-[17px] leading-[1.65] text-paper-muted">
            {CLIMAX.body.map((p, i) => (
              <Reveal as="p" key={i} delay={200 + i * 100}>
                {p}
              </Reveal>
            ))}
          </div>
          <Reveal delay={400}>
            <blockquote className="mt-10 border-l-2 border-ember-500 pl-6 text-[clamp(22px,2.2vw,32px)] leading-[1.25] font-medium tracking-[-0.02em] text-paper text-balance">
              {CLIMAX.manifesto}
            </blockquote>
          </Reveal>
          <Reveal delay={480} className="mt-10">
            <CtaButton tone="paper" label={NAV.cta} />
          </Reveal>
        </div>
        <Reveal delay={200} className="col-span-12 mx-auto w-full max-w-[300px] tablet-up:max-w-[420px] desktop:col-span-5 desktop:max-w-[480px] mobile-land:col-span-4">
          <ShatterCube />
        </Reveal>
      </div>
      <div className="px-(--gutter) pb-8">
        <Footer tone="ink" className="mt-0" />
      </div>
    </section>
  );
}
