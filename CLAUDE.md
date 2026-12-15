# CLAUDE.md — BlackTether

Read this first. It is the working brief for anyone (human or agent) changing this repository.

## 1. Product in one paragraph

**BlackTether** (formerly Wayfarers, renamed December 2026) is an AI red-team startup. Autonomous, outside-in offensive agents find the ways into
AI-native products before an enterprise buyer or an attacker does:

- leaked non-human tokens;
- shadow AI endpoints;
- agentic / MCP hijacking;
- sandbox escapes.

They do it with **no code changes**, **in-memory PII masking** and **pay only for verified vulnerabilities**.

Tagline **"Agentic security for agentic AI"** (no period) · slogan **"Protect agents, and the World."** (`BRAND` in `copy.ts`).

The legal and company name is **"BlackTether Security"** everywhere in copy, forms, HubSpot and email. Only the wordmark in the nav and
footer is plain **"BlackTether"** (one word, capital B and T). The repository is `hgyassin/blacktether`, the Vercel project is `blacktether` and the live host is
`https://blacktethersecurity.com` (domain registered at name.com in December 2026; `blacktether.vercel.app` stays as a fallback). The company mailbox, HubSpot owner login and Google
calendar are `hesham@blacktethersecurity.com` (Google Workspace; aliases `hello@` = follow-up sender, `founders@`, `sales@`, `legal@`, `security@`). One slug is still the founder's: the HubSpot meetings link
`https://meetings-eu1.hubspot.com/hesham-yassin` (changing it needs HubSpot Starter). HubSpot's own copies of the old name are listed in
`docs/HUBSPOT_SETUP.md` ("Rename to BlackTether").

This repo is the pre-launch landing site. Its single job is to fill the **Founders Waitlist**
(private MVP cohort) and turn sign-ups into **15-minute founder architecture calls**.

**Personas**

- **"Jeff Howard"**: post-seed founder / CEO / CTO, fewer than 50 people. Is shipping AI features fast, and a
  security questionnaire is stalling an enterprise deal.
- **"David Chen"**: Series A/B CTO or VP Eng with 50–250 people, or a CISO at a growth company. Needs proof for
  compliance and buyers without hiring a pentest firm every quarter.

Voice: confident, short, concrete, founder-to-founder. No fear-mongering stock imagery. The idea: an outside-in
adversary tethered to your agents, *walking every way in before your buyer, or an attacker, does.*

## 2. Stack & commands

| | |
|---|---|
| Build | **Vite 8** multi-page (`index.html`, `waitlist/`, `book/`, `privacy/`, `terms/`), **React 19**, **TypeScript** strict |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`, tokens in `@theme`) + **SCSS modules** (`sass-embedded`) for animation recipes |
| Drawings | hand-built HTML/SVG scenes driven by a small clock hook and CSS transitions (`src/components/drawings/`), canvas halftones (`DotField`); no WebGL, no animation library |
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

Useful URL flags: `?demo` walks the waitlist form through all three steps without sending anything to HubSpot;
`?canvas=dark` and `?canvas=light` show the hero film inside a window (the default is `clear`: no window).
`npm run brand` regenerates the BlackTether mark, favicon, touch icon, mascot, social ads and social profile/cover images (see §11).
`npm run maps` redraws the layout map and transitions map in `docs/references/layout/` (`-- --measure` re-measures a running `npm run preview` first).

## 3. Repository map

```
index.html, waitlist/, book/, privacy/, terms/   HTML entry points (meta, OG, HubSpot tracking script)
src/
  main.tsx, App.tsx                   home page: Navbar + 4 sections
  content/copy.ts                     ALL marketing copy (exact strings, see §5); legal-entity.ts for legal placeholders
  config.ts                           public runtime config (HubSpot ids with in-code defaults, meetings URL, page paths)
  hooks/useDeviceProfile.ts           shortest-edge device classification → html[data-device][data-orient]
  components/
    Navbar.tsx, Footer.tsx (Footer: wordmark + slogan, legal links, mission, legal line; SiteFooter: the shared ink band)
    LegalLayout.tsx                   PageShell + PageHead (every page but home uses the landing chrome), LegalLayout
    Sections.tsx + Sections.module.scss   Hero, Agitation (glass ThreatPills), ValueMap (ValueRunway), Climax
    PulseDots.tsx, Arrow.tsx          the hero eyebrow's flashing dot cluster; the CTA arrow in the aurora chip
    Reveal.tsx (Reveal fade-in, Words per-word headline), useInView.ts
    DotField.tsx                      canvas halftone: seam-down / seam-up / orb / field
    drawings/HeroWorkflow.tsx         S1 hero film: a) workflow probed, four ways in found, then b–d from Scenes.tsx
    drawings/Scenes.tsx               film scenes b) PII masking, c) radial OSINT knowledge graph, d) verified report
    drawings/Drawings.tsx             ThreatIcon (S2 pills) and ValueIcon (S3 cards): big animated voxel scenes
    drawings/voxel.tsx, useLoop.ts    original voxel sprites incl. the BlackTether mascot (<Voxel>, voxels()); animation clock
    FoundersWaitlistForm.tsx          2-step form + confirmation → /book (lives only on /waitlist)
    CookieSettings.tsx                footer "Cookie Settings": HubSpot banner, with a built-in consent dialog fallback
  lib/hubspot.ts     submit helper, consent text, free-email blocklist, website normaliser, identifyFromUrl (/book)
  pages/waitlist.tsx, book.tsx, privacy.tsx, terms.tsx
  styles/tailwind.css (tokens, gradients, variants, utilities), _tokens.scss, _glass.scss (smoked-glass + ember-glow mixins),
         _canvas.scss (canvas window themes dark|light|clear, cards, chips, aurora glow, keyframes)
api/                     Vercel functions (Node): send-followup.ts, t.ts (tracking), _lib/ (template, HubSpot + HMAC helpers); `npx tsc -p api/tsconfig.json` checks them
public/
  og-image.jpg, favicon.svg + apple-touch-icon.png (the mark in ink on a paper tile; generated by scripts/brand-kit.cjs)
  plates/, video/    legacy assets from the 3D version (not used by this design)
docs/
  HUBSPOT_SETUP.md       HubSpot setup + migration runbook (every step, preconditions, values to change)
  hubspot/BACKUP.md, properties.json   backup index and the contact properties; follow-up-email.html/.txt are LEGACY (live copy: api/_lib/)
  hubspot/forms/*.json   exact form definitions, re-creatable with one API call
  brand/                 the mark (logo-mark*.svg transparent, 1024 PNG, tile, 512 avatar), lockups (mark + wordmark,
                         transparent PNG, ink and paper), the mascot (SVG, 1024 PNG), social ads
                         (1080², 1200×628, 1080×1920), social/ (X, YouTube, Instagram, LinkedIn profile pictures and covers).
                         All generated by `npm run brand`; don't edit the files by hand
scripts/brand-kit.cjs    the brand-kit generator (logo geometry, mascot from voxel.tsx, ad layouts, social images)
scripts/layout-maps.cjs  draws docs/references/layout/blacktether-layout.svg|png and blacktether-transitions-map.svg|png
                         from measurements.json (live sizes) and HeroWorkflow.tsx (film timing)
docs/references/         design references (internal only); layout/ holds the current layout and transitions maps
```

## 4. Design system: duo-tone, drawn, with glass only where it has something to refract

**Paper** (warm beige) and **ink** (obsidian) carry the page, and **ember** is the only accent. Sections alternate
paper → ink → paper → ink and meet at **halftone seams** (`DotField` canvases whose dots grow continuously until they
merge into the next colour). No photos and no gradients on text. The only "3D" is the voxel icon style (see Drawings).

**Glass rule:** use the `smoked-glass` mixin only where something sits behind it (the S2 pills over the dotted orb). Cards on
a flat background are opaque (S3 slides, the film's cards): glass over nothing reads as grey.

**Colour tokens** (`src/styles/tailwind.css` `@theme static`, so every token is emitted even when only SCSS uses it;
SCSS mirrors them in `_tokens.scss`):

| Token | Hex | Use |
|---|---|---|
| `paper` = `beige-50` | `#FBF6F1` | page base, text on ink |
| `paper-2` = `beige-100` | `#F5E6D8` | S3 slides, paper button on ink |
| `paper-3` = `beige-200` | `#EADBCB` | hairlines on paper |
| `paper-muted` = `beige-300` | `#CBB29C` | body copy on ink |
| `beige-400` | `#A68C76` | meta on ink |
| `ink` = `obsidian-950` | `#0D0B0A` | headings, dark sections, primary buttons |
| `ink-2` = `obsidian-900` | `#1A1410` | raised surfaces on ink |
| `ink-3` = `obsidian-800` | `#2E241C` | hover on ink buttons |
| `ink-muted` | `#5E4E42` | body copy on paper |
| `ember-100` | `#F7DCD0` | tints, form alerts |
| `ember-400` | `#E8957A` | small accent text on ink (8.4:1) |
| `ember-500` | `#D77757` | the warm orange: dots, accent strokes, focus rings, eyebrow squares, voxel fronts |
| `ember-600` | `#AD5034` | small accent text on paper (4.9:1) |
| `peach-300`, `cream-50`, `lilac-300`, `coral-400` | `#F2B394`, `#FBEEE6`, `#D6AAD6`, `#E8826E` | aurora stops (from the S2 orb) |

**Aurora gradient:** the S2 orb's colours, reused across the site. `--grad-aurora` (ember → peach → cream → lilac → coral)
fills the arrow chip in every CTA (`wf-cta-chip`), tags, progress bars and probe paths in the canvases.
`--grad-aurora-soft` is the highlighter behind "AI Startups.". The `wf-aurora` utility applies the full gradient.

**Type:**

- Inter Tight Variable for headings and body; headlines are tight (`tracking -0.04/-0.045em`, `leading .95–1.02`) and enter word by word (`<Words>`).
- Geist Mono for eyebrows (`wf-eyebrow`: uppercase mono with an ember square), card numbers, drawing labels and meta.
- Playfair Display 700 is used **only** for the "BlackTether" wordmark.
- All text is flat: never add `text-shadow`, glows or 3D effects.

**Shapes:**

- S3 slides have **sharp corners** with **8px seams**; the S2 pills are rounded glass (32px closed → 24px open, both in px so the radius animates).
- **Every button is obsidian** (`bg-ink`, paper text): on ink sections it adds a paper hairline ring (`CtaButton onInk`) so the pill
  stays visible. CTAs carry the round aurora arrow chip (`wf-cta` + `wf-cta-chip`). Inputs have a small 8px radius.
- Card composition: S2 pill drawer = header → copy → big voxel scene; S3 slide = number → title → copy → big animated voxel scene (`ValueIcon`).

**Patterns:** no dot grids anywhere (not behind the hero, the pages or the canvases). `DotField` variants:

- `seam-down` / `seam-up` between paper and ink (120px; the S3 → S4 seam is a taller 220px dotted band);
- `orb`: the slowly rotating ember → lilac ring behind the S2 pills;
- `field`: the ember waves in their own band under the footer, never behind text.

They draw at 30 fps only while on screen, and show one still frame under reduced motion. Seam canvases overlap the ink
section by 2px (`bottom-[calc(100%-2px)]` / `top-[calc(100%-2px)]`) so no paper hairline shows at the junction.

**Drawings** are HTML/SVG scenes (cards with a hairline frame, glowing wires with mono labels, aurora glow) in a fixed-size
stage scaled to fit (`HeroWorkflow`: 960×560 wide; 360×520 tall on portrait phones under 520px). The hero film is
**clear** by default: no window, no title bar, no step tabs, no captions, straight on the paper. Canvas colours are CSS
variables (`_canvas.scss` `theme-clear` / `theme-dark` / `theme-light`), so one stylesheet serves the three looks.

A 100ms clock (`useLoop`) advances each script only while the scene is on screen. CSS transitions do the easing and
`offset-path` moves the pulses. Drawings are decorative (`aria-hidden`): the meaning is in the copy next to them. Under
`prefers-reduced-motion` they show their final frame.

Icons are original **voxel sprites** (`voxel.tsx`: a 2D sprite extruded with an oblique offset, with front/top/side
shades per material). Never copy an existing character or game sprite.

**The BlackTether mascot** (`mascot` in `voxel.tsx`): an original, simplified voxel figure: an **obsidian** hood and body with a
smooth (lightly chamfered) outline and a small tip at the top right, an **ember** face turned slightly to the right (3/4 view)
with two obsidian eyes, two ember drawstrings, hands attached to the body and short legs. Its black hood is what keeps it
apart from other orange characters (e.g. Claude's Claw'd): never drop the hood. On the site it appears only as the
adversary in the hero film. It leads the social ads in `docs/brand/`, where on ink it sits on a soft aurora glow.

**The BlackTether mark** (`MARK_SHAPES` in `scripts/brand-kit.cjs`): flat, one colour, sharp-edged, on a strict grid
(u = 100, 45° diagonals, 2u × 3u): a top block with its left corner cut away, and below it a block with a notch at the top
right and a 45° foot (traced from the owner's reference). The two parts are separated by an even gap (`MARK_GAP`, 6% of
u) so they never blur together at favicon size. Files are transparent: `logo-mark.svg` (ink) for light backgrounds,
`logo-mark-paper.svg` for dark ones; the favicon and touch icon put the ink mark on the nav's paper colour (square tile,
sharp corners). It leads branded communications; the nav and footer wordmark stay text-only "BlackTether".

**Grid:**

- 12-column transparent grid (`wf-grid`) with a shared left gutter `--gutter: clamp(20px, 4.44vw, 64px)`. Every section aligns to the hero's left edge.
- Desktop text blocks are capped at `60vw` at ≥1180px (`wf-cap`).

**Navbar:** sticky, wordmark left and ink CTA pill right. Its height is measured into `--nav-h`. `--nav-bg` goes from 0 at the top
to 1 after 160px of scroll (solid paper + hairline) and back on the way up.

**Device classes** come from `useDeviceProfile`, which uses the shortest edge:

- `minSide < 600` → **mobile**, in portrait **and** in tilted landscape (e.g. 932×430).
- `minSide ≥ 600` → **tablet** (< 1180 wide) or **desktop**.

Use the Tailwind custom variants `mobile:`, `mobile-land:`, `tablet:`, `tablet-up:`, `desktop:`. Do not write raw media queries for these classes.

## 5. Exact copy (source of truth: `src/content/copy.ts`)

Never paraphrase. Section copy:

- **Nav:** wordmark `BlackTether`; CTA `Join the Founders Waitlist`.
- **S1 Hero:**
  - eyebrow `PRIVATE MVP COHORT NOW OPEN — Accepting AI-Native Startup Founders`;
  - H1 `AI Red Team, for AI Startups.` ("AI Startups." is highlighted);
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
  - H2 `Protect AI Agents, and the World.`;
  - one body paragraph (`CLIMAX.body`); no manifesto and no drawing;
  - the CTA `Join the Founders Waitlist` → `/waitlist` (the form lives only there);
  - the footer (`FOOTER`): wordmark + slogan; `Privacy Policy • Terms of Use • Cookie Settings`; **Our mission** (bold)
    and the mission text; legal line `© 2026 BlackTether Security, Agentic security for agentic AI`
- **Waitlist option labels** must match the HubSpot property labels exactly (see §7).

## 6. The page, section by section

| Section | Tone | Drawing | Layout notes |
|---|---|---|---|
| S1 Hero | paper; eyebrow without a border, led by `PulseDots` | `HeroWorkflow`, one ~25s **film from problem to solution** (scripted in 31.6s of film time, played at `SPEED` 1.25), clear look, no tabs or captions: **a)** a support-copilot agent wired to Model, Memory, Inference, APIs, MCP Tools and Sandbox; BlackTether probes it and finds the four ways in (Leaked Non-Human Tokens on APIs, Shadow AI Endpoints on an unmonitored `/v1/infer`, Agentic & MCP Hijacking, Autonomous Sandbox Escaping); **b)** PII masked in memory; **c)** OSINT assets and relations form a radial knowledge graph with a 4-hop path to customer data; **d)** the verified attack-chain report. Scenes b–d are centred and scaled up (`sceneK`; in the clear look they may overflow the stage slightly). Reduced motion: step a's final frame | centred: copy at ~75vw, then the film, which scales with the screen: `min(88vw, (100svh − nav − 24px) × 1.71)`, so it is as wide as possible while its full height fits the screen |
| S2 Agitation | ink | none besides the `orb` halftone behind the pills | copy left, glass **morph pills** right on desktop and tilted phones; stacked on tablet portrait and phones. Pills are **exclusive** (opening one closes the other); the tapped pill is held in place while the drawers animate (absolute scroll target measured against the list, released on any touch or wheel; incremental `scrollBy` jumped on iOS). The pills fade in without a lift (`Reveal fade`), so nothing slides under a finger. The drawer holds copy + a big `ThreatIcon` |
| S3 Value Map | paper | a big animated `ValueIcon` under each card's copy (as in the S2 pills) | **pinned scroll-swipe**: heading and a **screen-wide** strip of sharp cards (8px seams) pin under the nav; scrolling slides the strip from the left gutter until its last card meets the right gutter, with a magnetic dwell per card and an aurora progress bar. Phones show one card at a time; on tilted phones the heading scrolls past first. No timer, so nothing moves without the visitor |
| S4 Climax | ink | none | centred like the hero: eyebrow, H2, paragraph, obsidian CTA (with a paper hairline); then `SiteFooter`'s footer (no separator line) and its dot field |

The waitlist form is **not** on the home page: every CTA links to `/waitlist`, a branded page with only the form.

**Other pages** (`/waitlist`, `/book`, `/privacy`, `/terms`) use exactly the landing chrome through `PageShell`: the same navbar
(transparent, solid on scroll), paper with no dot grid, a centred `PageHead` in the hero's style (PulseDots eyebrow,
word-by-word H1, sub), and the same ink `SiteFooter` band (seam, footer, dot field).

**Budgets:** home JS about 11 KB gzip plus React (~73 KB gzip); no lazy 3D chunk. Fonts are subset by `@fontsource`.

## 7. Waitlist & HubSpot

**Flow** (`FoundersWaitlistForm.tsx`, `lib/hubspot.ts`):

1. **Step 1:**
   - Fields: work email + company website, plus a consent checkbox.
   - Free email providers are blocked client-side (HubSpot's own block list does not apply to API submissions).
   - Posts to the **"BlackTether Founders Waitlist"** form (`e3231e21-3609-4ed7-afa5-29ab8ecc9723`). HubSpot sends **no** email (its footer would need a registered company address). The form calls `api/send-followup`, which sends the 15-min call invite (see below).
2. **Step 2:**
   - Fields: three single-tap pill groups.
   - Posts the same email to **"BlackTether Founders Waitlist – Step 2 (Discovery answers)"** (`585e0eeb-3bf7-48b0-bb09-4c97d50f1ac9`), which has **no** email.
   - HubSpot de-duplicates by email, so the contact is enriched, not duplicated.
   **Follow-up email:** `requestFollowUpEmail()` (`lib/hubspot.ts`, skipped in dev/`?demo`) posts the email to the Vercel function
   `api/send-followup.ts`, which sends the copy in `api/_lib/followup-template.ts` from `hello@blacktethersecurity.com` (`MAIL_FROM`) over Google SMTP, logging in as `hesham@blacktethersecurity.com` (`SMTP_USER`).
   `api/t.ts` is the open pixel and click redirect; both log notes on the HubSpot contact. Everything is server-only and
   is configured and tested in production; it no-ops without its env vars (`SMTP_PASS` = Google app password, `TRACKING_SECRET` = self-generated random string, `HUBSPOT_PRIVATE_APP_TOKEN` = a HubSpot Service Key, `SMTP_USER` (mailbox), optional `MAIL_FROM`, `SITE_URL=https://blacktethersecurity.com`; full table in
   `docs/HUBSPOT_SETUP.md` §8). Never use a `VITE_` prefix for these.
3. **Step 3:** confirmation, then the button to `/book?email=…`. That is the branded page wrapping the HubSpot Meetings scheduler
   (one-on-one, 15 min, Mon–Fri 12:00–15:00, 15-min buffer, synced with hesham@blacktethersecurity.com;
   demo page `https://meetings-eu1.hubspot.com/hesham-yassin`). `/book` also calls `identifyFromUrl()`, so visits from
   the follow-up email are attached to the contact.

Contact properties (radio select; **values are what the site submits**):

- `founder_stage_profile`: `founder_seed_beta` | `cto_series_ab` | `ciso_growth_enterprise`
- `current_security_tool`: `nothing_diy` | `static_scanners_cspm` | `manual_pentest_firms` | `other_automated_pentest`
- `primary_security_trigger`: `compliance_reporting` | `ai_agent_api_incident` | `low_capacity_budget` | `pii_leakage_gdpr_ai_act`

The labels live in `FoundersWaitlistForm.tsx` and in `docs/HUBSPOT_SETUP.md` §1. Change both together.

Env vars (public by design; optional, because `config.ts` carries the same values as defaults):

- `VITE_HUBSPOT_PORTAL_ID=149939075`
- `VITE_HUBSPOT_REGION=eu1`
- `VITE_HUBSPOT_FORM_STEP1_GUID`, `VITE_HUBSPOT_FORM_STEP2_GUID`
- `VITE_HUBSPOT_MEETINGS_URL` (defaults to the demo scheduling page)

Dev and `?demo` simulate submissions; nothing reaches HubSpot.

**Accounts.** The current portal is a demo on a personal login. Everything moves to a new EU account on a business email once
the custom domain exists. Record **every** HubSpot change in `docs/HUBSPOT_SETUP.md` (it is the migration runbook) and
keep its §11 table of repository values current.

Every HTML entry point carries HubSpot's embed code verbatim (Start/End comments included), for page analytics on all pages.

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

- Vercel project **blacktether**, imported from GitHub `hgyassin/blacktether`. Framework preset: Vite; output `dist`.
- `main` deploys to production; every other branch gets a preview URL.
- Live URL: https://blacktethersecurity.com (fallback https://blacktether.vercel.app). HubSpot's website URL, tracking domains and cookie banner domain must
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

## 11. How to change things (quick guide)

| To change… | Edit | Then |
|---|---|---|
| Any visible text | `src/content/copy.ts` (exact strings; §5 lists them). Legal placeholders: `content/legal-entity.ts` | if it is in the ads too, update `COPY` in `scripts/brand-kit.cjs` and run `npm run brand` |
| Colours | `@theme static` in `styles/tailwind.css` **and** `styles/_tokens.scss` (keep them identical) | canvas themes in `_canvas.scss` use the same hexes |
| Hero film speed | `SPEED` in `drawings/HeroWorkflow.tsx` (1.25 now); CSS durations (`.probe` travel 0.95s) are tuned to it | keep the probe travel ≤ `PROBE / SPEED` |
| Hero film timing / order | `SCENES`, `CYCLE`, `VECTORS`, `PROBE`, `FOUND`, `GHOST_AT` in `HeroWorkflow.tsx` (film time, ms); per-scene beats in `drawings/Scenes.tsx` (`t > …`) | update the timeline comment at the top of `HeroWorkflow.tsx` and §6 |
| Hero film layout | `makeWide()` / `makeTall()` in `HeroWorkflow.tsx` (node positions, wires, probes, `sceneK` for scenes b–d); film width: the wrapper class around `<HeroWorkflow>` in `Sections.tsx` | QA 390×844, 932×430, 1440×900 |
| Hero film look | default `look` prop of `HeroWorkflow` and `canvasLook` in `Sections.tsx`; theme vars in `_canvas.scss` | |
| Labels inside drawings | `HERO_WORKFLOW`, `HERO_FILM` in `copy.ts` | |
| A voxel icon or the mascot | sprite rows and `MATERIALS` in `drawings/voxel.tsx` (one char = one block) | `npm run brand` if the mascot changed |
| The mark | `MARK_SHAPES`, `MARK_GAP` in `scripts/brand-kit.cjs` (polygons on a 100-unit grid) | `npm run brand` (rewrites favicon, touch icon and `docs/brand/`) |
| S2 threat pills | `ORBIT_CARDS` in `copy.ts`; drawer scene `ThreatIcon` in `drawings/Drawings.tsx` | |
| S3 value cards | `VALUE_CARDS` in `copy.ts`; card scene `ValueIcon` in `Drawings.tsx`; widths and dwell in `ValueRunway` (`Sections.tsx`) | scroll through S3 at every viewport |
| Seams, orb, footer dots | `DotField.tsx` (variants), placement in `Sections.tsx` (`Seam`) and `Footer.tsx` (`SiteFooter`) | |
| Footer / legal links | `FOOTER` in `copy.ts`; layout in `Footer.tsx` | |
| The follow-up email (copy, sender, tracking) | `api/_lib/followup-template.ts`, `api/send-followup.ts`, `api/t.ts` | `npx tsc -p api/tsconfig.json`; env vars in `docs/HUBSPOT_SETUP.md` §8 |
| Waitlist options | labels in `FoundersWaitlistForm.tsx` **and** `docs/HUBSPOT_SETUP.md` §1 (values must match HubSpot) | record it in the runbook |
| HubSpot ids, meetings URL | `src/config.ts` defaults or `VITE_*` env vars | update `docs/HUBSPOT_SETUP.md` §11 |
| Social profile pictures / covers | `social` in `scripts/brand-kit.cjs` (`profile()`, `cover()` with each platform's safe area) | `npm run brand` → `docs/brand/social/` |
| Layout / transitions maps | `scripts/layout-maps.cjs` | after a layout or motion change: `npm run build && npm run preview`, then `npm run maps -- --measure` |
| OG image | capture the hero at 1200×630 with the navbar hidden → `public/og-image.jpg` | after any hero change |
