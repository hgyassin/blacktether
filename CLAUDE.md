# CLAUDE.md — The Wayfarers

Read this first. It is the working brief for anyone (human or agent) changing this repository.

## 1. Product in one paragraph

**The Wayfarers** is an AI red-team startup. Autonomous, outside-in offensive agents find the ways into
AI-native products before an enterprise buyer or an attacker does:

- leaked non-human tokens;
- shadow AI endpoints;
- agentic / MCP hijacking;
- sandbox escapes.

They do it with **no code changes**, **in-memory PII masking** and **pay only for verified vulnerabilities**.

This repo is the pre-launch landing site. Its single job is to fill the **Founders Waitlist**
(private MVP cohort) and turn sign-ups into **15-minute founder architecture calls**.

**Personas**

- **"Jeff Howard"**: post-seed founder / CEO / CTO, fewer than 50 people. Is shipping AI features fast, and a
  security questionnaire is stalling an enterprise deal.
- **"David Chen"**: Series A/B CTO or VP Eng with 50–250 people, or a CISO at a growth company. Needs proof for
  compliance and buyers without hiring a pentest firm every quarter.

Voice: confident, short, concrete, founder-to-founder. No fear-mongering stock imagery. The canyon is the metaphor:
*walking every path through the terrain before your buyer does.*

## 2. Stack & commands

| | |
|---|---|
| Build | **Vite 8** multi-page (`index.html`, `waitlist/`, `book/`, `privacy/`, `terms/`), **React 19**, **TypeScript** strict |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`, tokens in `@theme`) + **SCSS modules** (`sass-embedded`) for animation recipes |
| Drawings | hand-built inline **SVG** line drawings animated with CSS (`src/components/drawings/`); no WebGL, no animation library |
| Fonts | self-hosted `@fontsource-variable/inter-tight` (UI/body), `@fontsource-variable/geist-mono` (eyebrows, labels, meta), `@fontsource/playfair-display` (wordmark only) |
| Forms / CRM | HubSpot Forms API v3 (unauthenticated), HubSpot tracking + cookie banner, HubSpot Meetings |
| Hosting | Vercel (static, `vercel.json`: clean URLs, immutable caching for `/assets`, security headers) |

```bash
npm install
npm run dev        # http://localhost:5173 (form submissions are simulated in dev)
npm run typecheck
npm run build      # tsc -b && vite build → dist/
npm run preview    # serve dist/ on :4173 (use /waitlist/, /book/, /privacy/, /terms/ with a trailing slash locally; Vercel serves them without)
```

Useful URL flag: `?demo` walks the waitlist form through all three steps without sending anything to HubSpot.

## 3. Repository map

```
index.html, waitlist/, book/, privacy/, terms/   HTML entry points (meta, OG, HubSpot tracking script)
src/
  main.tsx, App.tsx                   home page: Navbar + 4 sections
  content/copy.ts                     ALL marketing copy (exact strings, see §5); legal-entity.ts for legal placeholders
  config.ts                           public runtime config (HubSpot ids with in-code defaults, meetings URL, page paths)
  hooks/useDeviceProfile.ts           shortest-edge device classification → html[data-device][data-orient]
  components/
    Navbar.tsx, Sections.tsx (Hero, Agitation, ValueMap, Climax), Footer.tsx, LegalLayout.tsx (PageShell)
    Reveal.tsx (Reveal fade-in, Words per-word headline), useInView.ts
    drawings/Drawings.tsx + Drawings.module.scss   HeroTerrain, ExposureGraph, ThreatIcon, ValueIcon, ShatterCube, Halftone
    FoundersWaitlistForm.tsx          2-step form + confirmation → /book (lives only on /waitlist)
    CookieSettings.tsx                footer "Cookie Settings": HubSpot banner, with a built-in consent dialog fallback
  lib/hubspot.ts     submit helper, consent text, free-email blocklist, website normaliser
  pages/waitlist.tsx, book.tsx, privacy.tsx, terms.tsx
  styles/tailwind.css (tokens, variants, utilities), _tokens.scss
public/
  og-image.jpg, favicon.svg
  plates/, video/    legacy assets from the 3D version (not used by this design)
docs/
  HUBSPOT_SETUP.md       HubSpot configuration (forms, email, meetings, banner)
  hubspot/follow-up-email.html
  references/            design references (internal only)
```

## 4. Design system: duo-tone, crisp, drawn

Two colours carry the page, **paper** and **ink**, and **ember** is the only accent. Sections alternate paper → ink → paper → ink
and meet at **halftone seams** (rows of growing dots). No photos, no gradients on text, no shadows, no glass, no 3D.

**Colour tokens** (`src/styles/tailwind.css` `@theme`; SCSS mirrors them in `_tokens.scss`):

| Token | Hex | Use |
|---|---|---|
| `paper` | `#FBF8F4` | page base, text on ink |
| `paper-2` | `#F3EEE7` | S3 value cards |
| `paper-muted` | `#BDB4AA` | body copy on ink |
| `ink` | `#0D0B0A` | headings, dark sections, primary buttons |
| `ink-2` | `#171412` | S2 threat cards |
| `ink-muted` | `#5B534C` | body copy on paper |
| `ember-100` | `#F8DCC6` | highlighter behind "AI Founders." |
| `ember-500` | `#D97736` | dots, accent strokes, focus rings, eyebrow squares |
| `ember-600` | `#B4541E` | small accent text on paper |

**Type:**

- Inter Tight Variable for headings and body; headlines are tight (`tracking -0.04/-0.045em`, `leading .95–1.02`) and enter word by word (`<Words>`).
- Geist Mono for eyebrows (`wf-eyebrow`: uppercase mono with an ember square), card numbers, drawing labels and meta.
- Playfair Display 700 is used **only** for the "Wayfarers" wordmark.
- All text is flat: never add `text-shadow`, glows or 3D effects.

**Shapes:** cards have **sharp corners** and sit in continuous strips with **8px seams** (`gap-2`). Buttons are pills
(ink on paper, paper on ink). Inputs have a small 8px radius.

**Patterns:** `wf-dots` (18px dot grid, masked to fade) behind the hero and static pages; `<Halftone>` between paper and ink sections.

**Drawings** (`drawings/Drawings.tsx`): one stroke weight, ink on paper or paper on ink, ember for the moving part.
They are decorative (`aria-hidden`); labels are HTML positioned over the SVG so they stay 11px on phones. Motion is CSS only
(transforms, opacity, dash offsets, `offset-path`) and stops under `prefers-reduced-motion`, leaving a clean still frame.

**Grid:**

- 12-column transparent grid (`wf-grid`) with a shared left gutter `--gutter: clamp(20px, 4.44vw, 64px)`. Every section aligns to the hero's left edge.
- Desktop text blocks are capped at `60vw` at ≥1180px (`wf-cap`).

**Navbar:** sticky, wordmark left and ink CTA pill right. Its height is measured into `--nav-h`. `--nav-bg` goes from 0 at the top
to 1 after 160px of scroll (solid paper + hairline) and back on the way up.

**Device classes** come from `useDeviceProfile`, which uses the shortest edge:

- `minSide < 600` → **mobile**, in portrait **and** in tilted landscape (e.g. 932×430).
- `minSide ≥ 600` → **tablet** (< 1180 wide) or **desktop**.

Use the Tailwind custom variants `mobile:`, `mobile-land:`, `tablet-up:`, `desktop:`. Do not write raw media queries for these classes.

## 5. Exact copy (source of truth: `src/content/copy.ts`)

Never paraphrase. Section copy:

- **Nav:** wordmark `Wayfarers`; CTA `Join the Founders Waitlist`.
- **S1 Hero:**
  - eyebrow `PRIVATE MVP COHORT NOW OPEN — Accepting AI-Native Startup Founders`;
  - H1 `AI Red Team, for AI Founders.`;
  - sub `Close your next deal with confidence. Your AI Agents won’t go rogue.`;
  - CTA `Join the Founders Waitlist`;
  - trust strip `No Code Changes • In-Memory PII Masking • Pay Only for Verified Vulnerabilities`.
- **S2 Agitation:**
  - eyebrow `THE REALITY OF DELIVERY AT AI SPEED`;
  - H2 `One AI Agent is compromised. Your entire business is exposed.`;
  - sub `Confidence without adversarial proof is a liability.`;
  - cards `Leaked Non-Human Tokens`, `Shadow AI Endpoints`, `Agentic & MCP Hijacking`, `Autonomous Sandbox Escaping`. No "Vector X" labels; the cards are not linked to the cube.
- **S3 Value Map:**
  - eyebrow `WE HELP YOUR BUSINESS SHIP AT AI SPEED`;
  - H2 `Prove every way in is secured, before walking into your next deal.`;
  - sub `Enterprise-grade attack chains without upfront security retainers—powered by autonomous outside-in adversaries.`;
  - 4 value cards (see `VALUE_CARDS`).
- **S4 Climax:**
  - eyebrow `PRIVATE MVP COHORT`;
  - H2 `Protect AI Agents, and everything they touch.`;
  - manifesto `Protect the world from Agents, and Agents from the world.`;
  - the CTA `Join the Founders Waitlist` → `/waitlist` (the form lives only there);
  - the footer.
- **Waitlist option labels** must match the HubSpot property labels exactly (see §7).

## 6. The page, section by section

| Section | Tone | Drawing | Layout notes |
|---|---|---|---|
| S1 Hero | paper + dot grid | `HeroTerrain`: dotted contour lines, four attack routes (Tokens, Shadow AI, MCP, Sandbox) whose wayfarers walk to the crystal cube with the obsidian stone ("Your AI product"); each arrival sends an ember ring | copy 7 cols / drawing 5 cols on desktop and tilted phones; stacked on portrait |
| S2 Agitation | ink | `ExposureGraph`: one AI agent turns ember and the compromise spreads to CRM, billing, repo, docs, Slack, database, email, cloud | 4 threat cards with animated `ThreatIcon`s: 4 columns desktop, 2 tablet / tilted, 1 portrait |
| S3 Value Map | paper | `ValueIcon`s: radar sweep, redaction bars, adapting attack tree, verified stamp | continuous strip, sharp, 8px seams: 4 columns desktop, 2 tablet / tilted, horizontal scroll-snap swipe on portrait phones |
| S4 Climax | ink | `ShatterCube`: the cube splits and reassembles around the stone | copy + manifesto + CTA to `/waitlist`, then the footer |

The waitlist form is **not** on the home page: every CTA links to `/waitlist`, a branded page with only the form.

**Budgets:** home JS about 7 KB gzip plus React (~73 KB gzip); no lazy 3D chunk. Fonts are subset by `@fontsource`.

## 7. Waitlist & HubSpot

**Flow** (`FoundersWaitlistForm.tsx`, `lib/hubspot.ts`):

1. **Step 1:**
   - Fields: work email + company website, plus a consent checkbox.
   - Free email providers are blocked client-side (HubSpot's own block list does not apply to API submissions).
   - Posts to the **"Wayfarers Founders Waitlist"** form (`e3231e21-3609-4ed7-afa5-29ab8ecc9723`). That form owns the **only** follow-up email: a 15-min call invite sent after 2 min.
2. **Step 2:**
   - Fields: three single-tap pill groups.
   - Posts the same email to **"Wayfarers Founders Waitlist – Step 2 (Discovery answers)"** (`585e0eeb-3bf7-48b0-bb09-4c97d50f1ac9`), which has **no** email.
   - HubSpot de-duplicates by email, so the contact is enriched, not duplicated.
3. **Step 3:** confirmation, then the button to `/book?email=…`. That is the branded page wrapping the HubSpot Meetings scheduler
   (one-on-one, 15 min, Mon–Fri 12:00–15:00, 15-min buffer, synced with wayfarerssecurity@gmail.com).

Contact properties (radio select; **values are what the site submits**):

- `founder_stage_profile`: `founder_seed_beta` | `cto_series_ab` | `ciso_growth_enterprise`
- `current_security_tool`: `nothing_diy` | `static_scanners_cspm` | `manual_pentest_firms` | `other_automated_pentest`
- `primary_security_trigger`: `compliance_reporting` | `ai_agent_api_incident` | `low_capacity_budget` | `pii_leakage_gdpr_ai_act`

The labels live in `FoundersWaitlistForm.tsx` and in `docs/HUBSPOT_SETUP.md` §1. Change both together.

Env vars (public by design; optional, because `config.ts` carries the same values as defaults):

- `VITE_HUBSPOT_PORTAL_ID=149939075`
- `VITE_HUBSPOT_REGION=eu1`
- `VITE_HUBSPOT_FORM_STEP1_GUID`, `VITE_HUBSPOT_FORM_STEP2_GUID`
- `VITE_HUBSPOT_MEETINGS_URL` (until it is set, `/book` shows a "being connected" panel)

Dev and `?demo` simulate submissions; nothing reaches HubSpot.

**HubSpot gotchas:**

- HubSpot's free-email block list applies only to HubSpot-rendered forms. Submissions API calls are **not** filtered, so the
  client-side `isFreeEmail` check is the real gate. Keep it.
- The tracking script auto-collects any HTML `<form>` on submit ("non-HubSpot forms"), even one our validation rejected.
  Every form must carry `data-hs-do-not-collect="true"` and the hidden `amex` input (`<NoCollect />`).
- Write `backdrop-filter` unprefixed only: with both spellings, the Lightning CSS minifier keeps only the `-webkit-` one and Chrome loses the blur.

**Consent & legal:**

- The Step 1 consent text is in `lib/hubspot.ts` (`CONSENT_TEXT`) and is sent as `legalConsentOptions`.
- The HubSpot cookie banner is opt-in; the footer's "Cookie Settings" re-opens it.
- `/privacy` and `/terms` are adapted from the CodeWall.ai drafts. The entity details are placeholders in
  `src/content/legal-entity.ts`; fill them before launch.

## 8. Deploy

- Vercel project **wayfarers**, imported from GitHub `hgyassin/wayfarers`. Framework preset: Vite; output `dist`.
- `main` deploys to production; every other branch gets a preview URL.
- Live URL: https://wayfarers-preview.vercel.app. HubSpot's website URL, tracking domains and cookie banner domain must
  point at it (`docs/HUBSPOT_SETUP.md` §5–6); the follow-up email already links to it.
- Nothing is merged to `main` without the owner's explicit approval of that specific change.

## 9. QA

**Viewports to check on every visual change:**

- phone portrait 390×844;
- phone tilted 932×430 (and a short 844×340);
- iPad 820×1180 and 1180×820;
- laptop 1440×900;
- desktop 1920×1080.

Scroll the whole page before a full-page screenshot: headings and cards enter on scroll (`data-in`). Check for horizontal
overflow, labels overlapping drawings, and that the hero's trust list clears the halftone seam.
Check `/waitlist/?demo` through all three steps, the Cookie Settings dialog, `/book/`, `/privacy/`, `/terms/`.
`public/og-image.jpg` is a 1200×630 capture of the hero (navbar hidden); re-capture it when the hero changes.

## 10. Working rules

- Keep all copy in `content/copy.ts`; never inline marketing strings in components.
- Tailwind utilities for layout; SCSS modules only for multi-property recipes (drawing animations).
- No new runtime dependencies without a reason in the PR description.
- Accessibility:
  - drawings are decorative (`aria-hidden`): all meaning is in the DOM copy next to them;
  - honour `prefers-reduced-motion`;
  - visible focus rings use `ember-500`.
- Don't commit secrets. All `VITE_*` values are public, and nothing secret may use that prefix.
- Reference material in `docs/references/` includes third-party inspiration (Dribbble shots, stock photos).
  It is for internal reference only. Don't ship it in `public/`.
