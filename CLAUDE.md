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
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`, tokens in `@theme`) + **SCSS modules** (`sass-embedded`) for glass recipes |
| 3D | **three.js from npm** (lazy chunk), postprocessing from `three/addons` |
| Scroll | **Lenis** smooth scroll (off under `prefers-reduced-motion`) |
| Fonts | self-hosted `@fontsource-variable/inter-tight` (UI/body), `@fontsource/playfair-display` (wordmark only) |
| Forms / CRM | HubSpot Forms API v3 (unauthenticated), HubSpot tracking + cookie banner, HubSpot Meetings |
| Hosting | Vercel (static, `vercel.json`: clean URLs, immutable caching for `/assets` and `/plates`, security headers) |

```bash
npm install
npm run dev        # http://localhost:5173 (form submissions are simulated in dev)
npm run typecheck
npm run build      # tsc -b && vite build → dist/
npm run preview    # serve dist/ on :4173 (use /privacy/, /terms/, /book/ with a trailing slash locally; Vercel serves them without)
```

Useful URL flags:

- `?tier=high|medium|low` forces a quality tier.
- `?capture` freezes the engine for frame-exact rendering (see §9).
- `?demo` walks the form through all three steps without HubSpot when the form GUIDs are not configured.

## 3. Repository map

```
index.html, waitlist/, book/, privacy/, terms/   HTML entry points (meta, OG, HubSpot tracking script)
src/
  main.tsx, App.tsx                   home page shell: SceneCanvas + Navbar + 4 sections
  content/copy.ts                     ALL marketing copy (exact strings, see §5); legal-entity.ts for legal placeholders
  config.ts                           public runtime config from VITE_* env vars (HubSpot ids, meetings URL)
  hooks/useDeviceProfile.ts           shortest-edge device classification → html[data-device][data-orient]
  hooks/useStoryScroll.ts             Lenis + scroll anchors → story.t (0..5), navbar opacity, scrollToTarget()
  scene/                              the WebGL film (see §6)
    Engine.ts      orchestrator: renderer, camera, lights, composer, timeline, impact state machine, FPS governor
    Backdrop.ts    full-screen shader: two photo plates, depth parallax, grade, god rays, shimmer, scrim, grain
    CrystalCube.ts transmissive cube + edges + lattice + MCTS faces + 3D MCTS graph
    mcts.ts        createMctsCanvasTexture / createMctsGraphTexture / MctsGraph3D
    ObsidianStone.ts  faceted convex-hull obsidian with iridescent clearcoat
    OrbitCards.ts  Section 2: 4 glass cards on a true 3D ring around the cube (tablet/desktop)
    Shards.ts      Voronoi fracture of the cube into 24 shards; explode / reassemble
    Dust.ts        ambient motes + impact bursts
    layout.ts      responsive staging in screen space (portrait vs landscape)
    quality.ts     tiers, story.ts shared state, math.ts helpers
  components/
    SceneCanvas.tsx  fixed canvas + poster fallback; dynamic-imports the engine
    Navbar.tsx, Sections.tsx (Hero, Agitation, ValueMap, Climax), GlassCard.tsx/.module.scss, Reveal.tsx
    FoundersWaitlistForm.tsx  2-step form + confirmation → /book (lives only on /waitlist)
    Footer.tsx, LegalLayout.tsx
  lib/hubspot.ts     submit helper, consent text, free-email blocklist, website normaliser
  pages/privacy.tsx, terms.tsx, book.tsx
  styles/tailwind.css (tokens, variants, utilities), _tokens.scss, _glass.scss
public/
  plates/          graded background plates (webp + jpg, 1024/1600/2560) and depth maps
  video/           cinematic loops rendered from the scene: 720p web versions (MP4 + WebM, 16:9 and 9:16) + posters;
                   video/master/ holds the 1080p masters for sharing and ads
  og-image.jpg, favicon.svg
scripts/build-plates.py  regenerates plates + heuristic depth maps from source photos
docs/
  HUBSPOT_SETUP.md       click-by-click HubSpot configuration (forms, email, meetings, banner)
  hubspot/follow-up-email.html
  references/            design references: images, videos (+ frame sheets), layout SVGs, briefs, v6 example
```

## 4. Design system

**Colour tokens** (`src/styles/tailwind.css` `@theme`; SCSS mirrors them in `_tokens.scss`):

| Token | Hex | Use |
|---|---|---|
| `obsidian-950` | `#0D0B0A` | page base, text on light pills |
| `obsidian-900` | `#1A1410` | glass tint |
| `obsidian-800` | `#2E241C` | hairlines |
| `beige-50` | `#FBF6F1` | headings |
| `beige-100` | `#F5E6D8` | primary pill buttons, borders at low alpha |
| `beige-300` | `#CBB29C` | body copy |
| `beige-400` | `#A68C76` | meta text |
| `ember-400` | `#F09454` | eyebrows, accents |
| `ember-500` | `#D97736` | focus / active / MCTS path |

**Smoked glass:** use `@include smoked-glass($alpha, $blur, $border, $radius)` from `_glass.scss`.

- Default is `rgba(26,20,16,.64–.68)`, `blur(20px)`, a 1px border at `rgba(245,230,216,.18)`, an inset top highlight and a deep shadow.
- Active cards add `ember-glow`.

**Type:**

- Inter Tight Variable for everything; Helvetica Neue / Arial are the fallback.
- Playfair Display 700 is used **only** for the "Wayfarers" wordmark.
- Headlines are tight (`tracking -0.045em`, `leading .95`).

**Grid:**

- 12-column transparent grid (`wf-grid`) with a shared left gutter `--gutter: clamp(20px, 4.44vw, 64px)`. Every section aligns to the hero's left edge.
- Desktop text blocks are capped at `60vw` at ≥1180px (`wf-cap`).

**Navbar:**

- Sticky, with the wordmark left and the CTA pill right.
- Its height is measured by `ResizeObserver` into `--nav-h`, so headings never slide under it.
- Background opacity follows scroll: `--nav-bg` = 0 at the top, rising to 1 by Section 2, and fading again on the way up.

**Device classes** come from `useDeviceProfile`, which uses the shortest edge:

- `minSide < 600` → **mobile**, in portrait **and** in tilted landscape (e.g. 932×430). Morph pills in Section 2, low tier.
- `minSide ≥ 600` → **tablet** (< 1180 wide) or **desktop**. 3D orbit ring in Section 2.

Use the Tailwind custom variants:

- `mobile:` / `mobile-land:` for phones in portrait / landscape;
- `tablet-up:` for tablets and desktops;
- `desktop:` for desktops only.

Do not write raw media queries for these classes.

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

## 6. The film: one persistent 3D scene

A single fixed WebGL canvas sits behind the whole page. Scrolling does not cut between scenes: it **moves a
camera through one canyon** while the **crystal cube** (with the **obsidian stone** inside it) travels with you.

**Timeline.** `useStoryScroll` maps scroll position to `story.t` ∈ [0, 5] using anchors measured from
`[data-story]` sections: 0 = hero, 1 = S2 top, 2 = end of the S2 dwell, 3 = S3 runway start, 4 = runway end, 5 = S4 top.

| t | Backdrop (`Backdrop.ts`) | Cube / stone (`Engine.ts`, `layout.ts`) |
|---|---|---|
| 0 | hero plate, sky gap, god rays, heat shimmer | cube in the sky gap at **24 % visibility, pulsing**. Hover or tap illuminates it to **70 %** |
| 0.15–1 | pan down + zoom in: the walls close in | the cube settles to 70 %; S2 orbit cards fly in on a **true 3D ring** (front/back occlusion, refraction) |
| 1–2 | corridor darkens | the ring orbits; hover/click/keyboard focuses a card (320 ms dwell gate prevents hover loops) |
| 2–3 | **plate swap**: noisy dissolve to the ground plate in the darkest corridor beat | the cube rolls to its S3 pose; the **MCTS attack graph** lights up inside it (amber best path) |
| 3–4 | pan toward the sunlit floor | S3 cards swipe horizontally with scroll; the cube drifts and tumbles |
| 4.42 | ember flash + camera shake | **impact**: the cube hits the wall and shatters into **24 Voronoi shards**. The stone falls, bounces and rests on the sand |
| 5 | sunlit sand, heat shimmer | shards settle around the stone; dust motes in the light |

Rules that keep it cinematic:

- **Everything is reversible.** Scrolling back up reassembles the shards and lifts the cube back out. The impact
  is time-based (a state machine), not scrubbed, so it always plays at real speed.
- **One continuous scene.** Never mount or unmount 3D per section. Never cut the canvas.
- **Staging is in screen space.** `layout.ts` gives `(sx, sy, z, size)` per keyframe, separately for portrait and
  landscape. The engine projects these into the world, so compositions hold from 390×844 to ultrawide. Tune
  `layout.ts` for composition; do not hard-code world coordinates.
- **The photo plate never blooms.** The backdrop output is capped below the bloom threshold (1.0). Only HDR emitters
  bloom: the MCTS path and sparks, ember edges and the impact flash. If you raise plate brightness, keep the cap.
- **Text readability** comes from the backdrop's scrim (left side in landscape, top in portrait) plus a soft text
  shadow on hero copy. Check the hero on a bright sky after any plate or grade change.

**Quality** (`quality.ts`):

| Tier | Who gets it | What it renders |
|---|---|---|
| high | desktop | transmission glass, bloom, shadows, god rays, DPR ≤ 1.75 |
| medium | tablets / 4-core laptops | half-res transmission, bloom, no shadow maps |
| low | phones | env-reflective glass, no bloom, no transmission |

The FPS governor first lowers resolution, then drops bloom.

- Reduced motion: no Lenis, no shake or pulse, and the shards land instantly.
- No WebGL: the exported video loop plays behind the page; a still poster is shown under reduced motion.

**Budgets:**

- Home entry JS is about 30 KB, plus React at ~78 KB gzip.
- The three.js scene is a lazy chunk of ~170 KB gzip.
- Plates: 1024 px on phones, 1600 on tablets, 2560 on high-DPR desktops.
- Aim for 60 fps on an M1 laptop and 45 fps or better on a mid-range phone.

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

Env vars (public by design; optional, because `config.ts` carries the form IDs as defaults):

- `VITE_HUBSPOT_PORTAL_ID=149939075`
- `VITE_HUBSPOT_REGION=eu1`
- `VITE_HUBSPOT_FORM_STEP1_GUID`
- `VITE_HUBSPOT_FORM_STEP2_GUID`
- `VITE_HUBSPOT_MEETINGS_URL`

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

## 9. QA & assets

**Viewports to check on every visual change:**

- phone portrait 390×844;
- phone tilted 932×430;
- iPad 820×1180 and 1180×820;
- laptop 1440×900;
- desktop 1920×1080.

Check t = 0, 1.4, 3.4 and 5 (`window.__wfAnchors` gives the scroll positions).

**Headless gotcha:** SwiftShader runs at about 2 fps, so the FPS governor turns bloom **off**. Screenshots then hide
bloom problems. Use `?tier=high&capture` and `__wfEngine.captureFrame(t, time, dt)` to see the true high tier.

**Video loops** (`public/video/`) are rendered from the live scene, deterministically:

- Load `?capture&tier=high`, hide the DOM, then step `captureFrame` over the storyboard: hero → impact → rewind → hero.
- Render 1920×1080 and 1080×1920 at 24 fps and crossfade the last 0.5 s into the first frames, so the loop is seamless.
- Encode with ffmpeg to H.264 MP4 and VP9 WebM: 1080p masters in `video/master/`, plus 720p denoised web versions of about 3–4 MB in `video/`.
- They serve as the background when WebGL is unavailable (a still poster under reduced motion) and as shareable brand assets.

**Plates:** `python3 -I scripts/build-plates.py <hero_src> <ground_src> public/plates` rebuilds the sizes and depth maps.
Depth maps are heuristic (white = near).

## 10. Working rules

- Keep all copy in `content/copy.ts`; never inline marketing strings in components.
- Tailwind utilities for layout; SCSS modules only for multi-property recipes (glass, glows).
- No new runtime dependencies without a reason in the PR description. Three.js comes from npm, not a CDN.
- Accessibility:
  - every 3D interaction has a DOM equivalent: the S2 pager buttons focus each orbit card and carry its full text as their label, and the S3 cards are real DOM driven by ordinary scrolling;
  - honour `prefers-reduced-motion`;
  - visible focus rings use `ember-500`.
- Don't commit secrets. All `VITE_*` values are public, and nothing secret may use that prefix.
- Reference material in `docs/references/` includes third-party inspiration (Dribbble shots, stock photos).
  It is for internal reference only. Don't ship it in `public/`.
