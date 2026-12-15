# HubSpot assets backup (portal 149939075, EU1, "BlackTether Security")

Snapshot taken December 2026, after the BlackTether rename and the move to the Google Workspace mailbox hesham@blacktethersecurity.com.

| Asset | Backed up as | How it was verified |
|---|---|---|
| Form "BlackTether Founders Waitlist" (Step 1, `e3231e21-3609-4ed7-afa5-29ab8ecc9723`) | `forms/step1-founders-waitlist.json` | Definition kept in the repo from the API create call; no read access to forms through the tools used for this backup, so **re-export it from HubSpot if you edited the form by hand** (Marketing → Forms → form → ⋯ → Export, or `GET /marketing/v3/forms/{guid}` with a private-app token). |
| Form "… Step 2 (Discovery answers)" (`585e0eeb-3bf7-48b0-bb09-4c97d50f1ac9`) | `forms/step2-discovery-answers.json` | same |
| Contact properties `founder_stage_profile`, `current_security_tool`, `primary_security_trigger` | `properties.json` | read live from the portal (names, labels, option values) |
| Follow-up email | **no longer in HubSpot.** Sent by `api/send-followup.ts`; copy in `api/_lib/followup-template.ts` (and the legacy `follow-up-email.html/.txt`) | n/a |
| Meetings link `https://meetings-eu1.hubspot.com/hesham-yassin` | referenced in `src/config.ts` | the slug can only be changed on the Starter plan; meetings are held by the founder, so it stays |
| Calendar / account email | hesham@blacktethersecurity.com | set by the owner in HubSpot |
