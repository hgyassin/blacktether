# CLAUDE.md — The Wayfarers (v6) Production Execution Prompt

Create the complete website project for **"The Wayfarers"** inside a new GitHub repository named `wayfarers`, and create a linked **Vercel** project connected to that GitHub repository for automatic preview and production deployments.

Use the exported project files (`index.html`, `package.json`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/App.tsx`, `src/hooks/useDeviceProfile.ts`, `src/hooks/useSmoothScrollSwipe.ts`, `src/components/GlassCard.tsx`, `src/components/GlassCard.module.scss`, `src/components/CinematicCubeCanvas.tsx`, `src/styles/global.scss`, `public/assets/wayfarers-layout-v6.svg`, and `public/assets/wayfarers-transitions-map-v6.svg`) and execute these exact steps:

## 1. Three.js via jsDelivr CDN (Zero Local Blender or Threejsresources MCP Server Dependency)
- Load Three.js directly via jsDelivr CDN (`https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js`) using an HTML `importmap` in `index.html` and `rollupOptions.external: ['three']` in `vite.config.ts`.
- Do NOT require local Blender MCP or external Threejsresources MCP servers. All 3D geometry and shaders are built procedurally in `src/components/CinematicCubeCanvas.tsx`:
  - Sunlit faceted volcanic obsidian stone core (`IcosahedronGeometry` with procedural facet displacement).
  - Translucent crystal cube (`BoxGeometry` + `EdgesGeometry`) pulsating at ~24% default opacity in the Hero and illuminating smoothly to 70% visibility on hover.
  - Dynamic `CanvasTexture` radial Knowledge Graph with a glowing amber (`#D97736` / `#F09454`) MCTS exploit path rendered directly on the crystal cube surface in Section 3.
  - 24 exploding translucent crystal shards (`TetrahedronGeometry`) revealing the obsidian stone resting on warm sandy ground in Section 4.

## 2. GitHub Repository (`wayfarers`) & Linked Vercel Project
- Initialize Git, commit all source files, create the GitHub repository `wayfarers` using the connected GitHub integration (or `gh repo create wayfarers --public --source=. --push`), and push to `main`.
- Create and link a Vercel project to the `wayfarers` GitHub repository using the connected Vercel integration (or `vercel link --project wayfarers --yes && vercel --prod`).
- Wire the Founders Waitlist submission form in Section 4 to the connected **HubSpot** integration (contact/form submission endpoint with optimistic confirmation state).

## 3. Sticky Navigation, 12-Column Transparent Table & 60vw Desktop Text Cap
- Sticky top navbar featuring ONLY the `Wayfarers` wordmark in Google Font `'Playfair Display'` (700) on the left (no circular mountain emblem) and a `Join the Founders Waitlist` pill button on the right.
- Measure navbar height dynamically with `ResizeObserver` so headings never clip beneath the sticky header when rotating a phone into landscape or tilting an iPad.
- Compose all sections on a 12-column transparent table grid with consistent left alignment (`--gutter`) matching Section 1 across every section, and cap desktop text blocks to `max-width: 60vw` (`>= 1180px`).

## 4. Shortest-Edge Device Detection (`src/hooks/useDeviceProfile.ts`)
- Classify viewports using `minSide = Math.min(window.innerWidth, window.innerHeight)`:
  - **All Mobile Screens (`minSide < 600`, both portrait AND tilted fullscreen landscape such as `932x430`)**: `isMobile = true` (`isLandscapeMobile = width > height`). Render single-surface **Vertical Morph Pill Cards** (`GlassCard mobileVertical`) in Section 2 that expand smoothly from a compact pill into a vertical card on tap/hover.
  - **iPads, Tablets, Laptops & Desktops (`minSide >= 600`)**: `isTabletOrDesktop = true`. Render the scaled **3D Cylindrical Ring Orbit** encircling the centered 70% translucent crystal cube in Section 2.

## 5. Exact Website Copywriting & Section Behavior
- **Section 1 (Hero)**:
  - Eyebrow: `PRIVATE MVP COHORT NOW OPEN — Accepting AI-Native Startup Founders`
  - H1 Headline: `AI Red Team, for AI Founders.`
  - Subheadline: `Close your next deal with confidence. Your AI Agents won’t go rogue.`
  - Primary CTA Button: `Join the Founders Waitlist`
  - Trust Micro-Strip: `No Code Changes • In-Memory PII Masking • Pay Only for Verified Vulnerabilities`
- **Section 2 (The Agitation)**:
  - Eyebrow: `THE REALITY OF DELIVERY AT AI SPEED`
  - H2 Headline: `One AI Agent is compromised. Your entire business is exposed.`
  - Subheadline: `Confidence without adversarial proof is a liability.`
  - 4 Cards (unlinked to cube, no "Vector X" text): `Leaked Non-Human Tokens`, `Shadow AI Endpoints`, `Agentic & MCP Hijacking`, `Autonomous Sandbox Escaping`.
- **Section 3 (The Value Map — All-Screen rAF Auto-Swipe)**:
  - Eyebrow: `WE HELP YOUR BUSINESS SHIP AT AI SPEED`
  - H2 Headline: `Prove every way in is secured, before walking into your next deal.`
  - Subheadline: `Enterprise-grade attack chains without upfront security retainers—powered by autonomous outside-in adversaries.`
  - Smooth rAF-interpolated horizontal scroll-to-swipe (`useSmoothScrollSwipe.ts`) across ALL screen sizes (`86vw` mobile portrait, `76vw` mobile landscape, `74vw` iPad/tablet, `70vw` desktop): scroll down swipes left (next card), scroll up swipes right (previous card).
- **Section 4 (Origin Climax & Waitlist)**:
  - Entire section wrapped in one large smoked-glass card (`GlassCard variant="section"`) over the shattered crystal cube shards and obsidian stone on sandy ground.
  - Eyebrow: `PRIVATE MVP COHORT`
  - H2 Headline: `Protect AI Agents, and everything they touch.`
  - Manifesto Line: `Protect the world from Agents, and Agents from the world.`

## 6. Cloud & Mobile-Compatible Tools for Claude Code
- Use **Taste** (`Leonxlnx/taste-skill` — `design-taste-frontend`), **Three.js jsDelivr CDN** (`three@0.170.0`), **GitHub** (`wayfarers`), **Vercel**, **HubSpot**, and **Playwright** (to verify portrait mobile, tilted landscape mobile, iPad, and desktop viewports).