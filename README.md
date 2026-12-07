# The Wayfarers — landing site

AI Red Team, for AI Founders. A live, cinematic three.js scroll story: a crystal cube carries an obsidian stone down a canyon, lights up with an MCTS attack graph, shatters on the wall, and leaves the stone on sunlit sand, ending at the Founders Waitlist.

- **Stack:** Vite + React 19 + TypeScript, Tailwind v4 + SCSS, three.js, Lenis, HubSpot (forms, meetings, cookie banner), Vercel.
- **Working brief:** [`CLAUDE.md`](CLAUDE.md). Read it before changing anything.
- **HubSpot configuration:** [`docs/HUBSPOT_SETUP.md`](docs/HUBSPOT_SETUP.md).

```bash
npm install
npm run dev      # local dev server
npm run build    # production build → dist/
```

Copy `.env.example` to `.env.local` for local overrides. In production, set the same `VITE_*` variables in Vercel.

## Before launch

- [ ] Create the two HubSpot forms, the three contact properties, the follow-up email and the Meetings page (`docs/HUBSPOT_SETUP.md`).
- [ ] Set `VITE_HUBSPOT_FORM_STEP1_GUID`, `VITE_HUBSPOT_FORM_STEP2_GUID` and `VITE_HUBSPOT_MEETINGS_URL` in Vercel, then redeploy.
- [ ] Point HubSpot's website URL, tracking domains and cookie banner at the live domain. Update the link in the follow-up email.
- [ ] Fill in the legal placeholders in `src/content/legal-entity.ts`: company number, registered office, ICO registration, legal and security contact emails.
- [ ] Have the Privacy Policy and Terms of Use reviewed by counsel.
- [ ] Optional: add a custom domain in Vercel and update the HubSpot settings again.

## Assets

- `public/plates/` holds the graded canyon plates and depth maps, built by `scripts/build-plates.py`.
- `public/video/` holds the cinematic loops rendered from the live scene: MP4 and WebM, in 16:9 and 9:16.
- `docs/references/` holds design references. Some are third-party inspiration images and are kept for internal reference only.

## License

Code: CC0-1.0 (see `LICENSE`). Photography, references and brand assets are not covered by that license.
