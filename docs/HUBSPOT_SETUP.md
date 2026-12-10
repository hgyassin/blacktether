# HubSpot setup and migration runbook

This file records **every step taken in HubSpot**, with the exact values, so the whole setup can be rebuilt in a new
account in one sitting. Follow the sections in order; §11 lists everything in this repository that changes when the
account changes.

## 0. Accounts

| | Demo account (today) | Production account (after the custom domain) |
|---|---|---|
| Owner login | info.blacktether@gmail.com (the BlackTether mailbox) | a business mailbox on the custom domain, e.g. `founders@<domain>` |
| Portal ID | **149939075** | new: read it from Settings → Account Defaults |
| Data centre | **EU** (`app-eu1.hubspot.com`, scripts on `js-eu1.hs-scripts.com`) | choose **EU** again at sign-up: it cannot be changed later |
| Site | https://blacktether.vercel.app (Vercel project `blacktether`) | `https://<domain>` |
| Calendar | info.blacktether@gmail.com (Google) | the business Google Workspace calendar |

The demo account stays live for a few early contacts. Nothing is copied between accounts automatically, so export the
demo contacts (Contacts → Export, all properties) just before the switch and import them into the new account after §1.

### Preconditions for the production account (your side)

1. Buy the custom domain and add it to the Vercel project (Domains → Add); wait until Vercel shows it as valid.
2. Create the business mailbox on that domain (Google Workspace or similar) and its calendar.
3. Sign up for HubSpot with that mailbox and pick the **EU** data centre.
4. Connect the domain as an **email sending domain** (Settings → Marketing → Email → Sending domains; add the SPF/DKIM DNS
   records it shows in Vercel DNS or your registrar). Without it, follow-up emails go out from a `hubspot` address and are more likely to land in spam.
5. Connect the new calendar (Settings → General → Calendar), then continue with §1.

### Status in the demo account

| Step | State |
|---|---|
| §1 Contact properties, §2 data privacy | done (in the UI) |
| §3 The two forms | done (created via the API); IDs wired into the site |
| §3 Follow-up email | replaced by the Vercel function (§8) |
| §3a Clean-up of the auto-captured form | to do in the UI |
| §4 Meetings page | done: https://meetings-eu1.hubspot.com/hesham-yassin |
| §5 Cookie banner | to do in the UI. Until then the footer's *Cookie Settings* opens the site's own consent dialog |
| §6 Website URL / tracking domains | to do in the UI |
| §7 Tracking code on every page | done in code |

---

### Rename to BlackTether (December 2026): to do in HubSpot

The company was renamed from **Wayfarers** to **BlackTether**. The repository is done (site, consent text, form
definitions, both email files, brand kit). HubSpot keeps the old name in places only its UI can change. Do these in the
demo portal now; the new account gets the new names from the start:

1. Marketing → **Forms**: rename *Wayfarers Founders Waitlist* → `BlackTether Founders Waitlist`, and
   *Wayfarers Founders Waitlist – Step 2 (Discovery answers)* → `BlackTether Founders Waitlist – Step 2 (Discovery answers)`.
   The GUIDs do not change, so the site keeps submitting to the same forms; nothing to redeploy.
2. The Step 1 form's **Simple follow-up email**: paste `docs/hubspot/follow-up-email.txt` again (new name in the
   subject, body, sign-off and footer). From name: `BlackTether Security Ltd.`.
3. The company name and email footer (the list below).
4. The meetings page (§4): internal name and meeting title. Changing the page **slug** changes the meetings URL:
   if you do, put the new URL in `src/config.ts` (`VITE_HUBSPOT_MEETINGS_URL`) and §11.
5. Settings → **Account Defaults → Branding**: upload `docs/brand/logo-mark-1024.png` as the logo (§4 step 6).
6. Optional: rename the private app (§9) to `blacktether-site-admin`.

Done by the owner in December 2026: HubSpot account email, calendar and meetings now use **info.blacktether@gmail.com**;
the GitHub repository (`hgyassin/blacktether`), the Vercel project and the live URL (`blacktether.vercel.app`) were renamed.
Still on the old slug: the meetings link `https://meetings-eu1.hubspot.com/hesham-yassin` (changing the slug needs the
HubSpot Starter plan; the founder holds the meetings, so it stays until then).

**Follow-up email: no longer a HubSpot automation.** HubSpot would require a registered company address in the footer of
its emails, which is not wanted before there are validated customers. Step 1 of the form still creates the contact in
HubSpot, and the site's own function `api/send-followup.ts` sends the email (§8). Do **not** add a Simple follow-up
email to the Step 1 form; step 2 of the list above no longer applies.

### Company name in HubSpot: "BlackTether Security Ltd."

The site, the forms' consent text and both email files say **BlackTether Security Ltd.** (the wordmark alone is
"BlackTether"). The tagline is **Agentic security for agentic AI** (no period); the slogan is **Protect agents, and
everything they touch.** HubSpot holds the name in a few places that only the UI can change. Set each one, in the demo
portal now and in the new account during migration:

1. Settings → **Account Defaults → General** → *Company name*: `BlackTether Security Ltd.` (used in email footers).
2. Settings → **Marketing → Email → Configuration** → *Footer*: company name `BlackTether Security Ltd.` and the address.
3. The follow-up email on the Step 1 form (§3): stay with the **plain-text** version. Paste `docs/hubspot/follow-up-email.txt`
   again so the body and sign-off carry "Ltd." and the new tagline and slogan. From name: `BlackTether Security Ltd.`.
4. The meetings page (§4): internal name and meeting title as listed there.
5. The cookie banner (§5): its text names no company today. If you add one, write `BlackTether Security Ltd.`.

## 1. Contact properties (do this first)

Settings ⚙ → **Data Management → Properties** → *Contact properties* → **Create property**.
Create three, all in group **Contact information**, field type **Radio select**.

The **internal value** column must match exactly: the website submits these values.
The label is what you see in HubSpot.

### `founder_stage_profile` — label "Role & Company Stage"

| Label | Internal value |
|---|---|
| Founder / CEO / CTO — Seed / Beta (< 50 emp) | `founder_seed_beta` |
| CTO / VP Eng — Series A/B Scaling (50–250 emp) | `cto_series_ab` |
| CISO / Head of Security — Growth or Enterprise | `ciso_growth_enterprise` |

### `current_security_tool` — label "Current Security Validation Approach"

| Label | Internal value |
|---|---|
| Nothing yet / DIY internal checks | `nothing_diy` |
| Static scanners / CSPM (Wiz, Snyk, Tenable) | `static_scanners_cspm` |
| Manual pentest firms / external consultants | `manual_pentest_firms` |
| Other automated pentest / red-team tool | `other_automated_pentest` |

### `primary_security_trigger` — label "Primary Blocker Right Now"

| Label | Internal value |
|---|---|
| Lack of Compliance Reporting for Enterprise Deals | `compliance_reporting` |
| Experienced AI Agent or API Security Incident | `ai_agent_api_incident` |
| Low Engineering Capacity or Budget | `low_capacity_budget` |
| Risk of PII Leakage according to GDPR / EU AI Act | `pii_leakage_gdpr_ai_act` |

> Claude can create these three properties for you through the HubSpot connector once you approve it in chat.

## 2. Data privacy (consent)

Settings → **Privacy & Consent → Data Privacy** → turn on data privacy settings if they are off.
The website's Step 1 checkbox sends a "consent to process" record with this exact wording:

> I agree to BlackTether Security Ltd. storing and processing these details to respond to my request,
> as described in the Privacy Policy.

No marketing subscription is ticked on the visitor's behalf. Only the 1:1 follow-up email and the
meeting invite go out, which fall under "responding to the request".

## 3. The two forms (created)

The website renders its own form on **/waitlist** and posts to HubSpot's Forms API. Both forms exist:

| Form | ID | Fields | Follow-up email |
|---|---|---|---|
| **BlackTether Founders Waitlist** | `e3231e21-3609-4ed7-afa5-29ab8ecc9723` | Email, Website URL | **yes**, add it now (below) |
| **BlackTether Founders Waitlist – Step 2 (Discovery answers)** | `585e0eeb-3bf7-48b0-bb09-4c97d50f1ac9` | Email, `founder_stage_profile`, `current_security_tool`, `primary_security_trigger` | **none**, so nobody gets two emails |

The IDs are defaults in `src/config.ts`, so no Vercel env vars are needed.

Their full definitions (fields, labels, options, validation, button text) are saved in
`docs/hubspot/forms/step1-founders-waitlist.json` and `docs/hubspot/forms/step2-discovery-answers.json`.
In a new account, recreate each with one API call (private-app token with the `forms` scope, §10):

```bash
curl -X POST https://api.hubapi.com/marketing/v3/forms/ \
  -H "Authorization: Bearer $HUBSPOT_TOKEN" -H "Content-Type: application/json" \
  --data @docs/hubspot/forms/step1-founders-waitlist.json
```

The response's `id` is the new form GUID (§11). Create the three contact properties (§1) first, or the Step 2 call fails.

**Follow-up email: not attached to the form any more (see §8).** The legacy instructions below are kept only in case HubSpot-sent email is ever wanted again.

**Legacy: add the follow-up email (UI only: the API cannot attach one):**

1. Marketing → **Forms** → *BlackTether Founders Waitlist* → **Edit** → **Automation** tab (called *Follow-up* in some layouts) → **Simple follow-up email** → *Create email*.
2. Send delay: **2 minutes**.
3. Subject: `Your Founders Cohort spot is reserved — 15 minutes to compare notes?`
4. Body:
   - **Free plan** (no HTML/source-code editing, no template upload): paste the text from `docs/hubspot/follow-up-email.txt`
     into the rich-text editor and link the button line with the URL given there.
   - **Paid Marketing plan**: use **Advanced → Source code** (`</>`) and paste the whole of `docs/hubspot/follow-up-email.html`.
   - Either way the button opens `/book` with the email filled in and UTM parameters for attribution (§8).
5. **Save** and **Update** the form.

**Free email addresses.** The form has *Block free email providers* turned on, but HubSpot applies that list only to
forms it renders itself. Submissions sent through the API (which is how the site posts) are **not** filtered. The site
blocks free providers itself before anything is sent, and that check is the real gate.

**How the pair behaves.** HubSpot de-duplicates contacts by email:

- Step 1 creates the contact (email + website) and triggers the one follow-up email.
- Step 2 enriches that same contact with the three answers.
- If a visitor leaves after Step 1, you still have them, and they still get the call invitation.

### 3a. Clean up the auto-captured form

The `.relative, .space-y-4` form was not created by the site's code. HubSpot's tracking script captured the page's HTML
form on submit ("non-HubSpot forms"), even when the site had refused the Gmail address. Captured forms are read-only to
the API, so:

1. Marketing → **Forms** → *.relative, .space-y-4* → **Archive** (or delete it with its test submission).
2. Contacts: delete the test contact it created with your personal Gmail address.
3. Settings → **Marketing → Forms → Non-HubSpot forms**: turn **Collect data from website forms** OFF.

The site's forms now carry `data-hs-do-not-collect="true"` and HubSpot's hidden `amex` field, so the collector skips
them even if step 3 is left on.

## 4. Meetings scheduling page (15-min founder call)

**Done in the demo account:** https://meetings-eu1.hubspot.com/hesham-yassin (set as the default `meetingsUrl` in
`src/config.ts`). The settings below are what to reproduce in the new account.

Your Google Calendar **info.blacktether@gmail.com** is already connected, which gives you:

- **Busy blocking:** HubSpot reads that calendar's free/busy, so existing events hide those slots.
- **Calendar events:** each booking creates an event in it, so the slot shows as busy afterwards.

Steps:

1. Library (or Sales) → **Meetings Scheduler** → **Create scheduling page** → **One-on-one**.
2. **Overview**:
   - Internal name: *BlackTether Security Ltd. — 15-Min Discovery Call*.
   - Meeting title: `BlackTether Security Ltd. · 15-Min Discovery Call`.
   - Location: *Google Meet*. That adds a Meet link to every event.
   - Description: *A sharp founder-to-founder session to review your stack priorities and lock in Founders Cohort results-based pricing.*
   - Page URL slug: e.g. `blacktether/founder-call`.
3. **Scheduling**:
   - Duration: **15 minutes** only.
   - Availability:
     - **Monday–Friday, 12:00–15:00**. Remove any other default hours.
     - Check the **time zone** shown at the top. It is your HubSpot user time zone; visitors see slots converted to theirs.
   - **Buffer time: 15 minutes.**
   - Minimum notice: e.g. 4 hours.
   - Start-time increments: **30 minutes**. With 15-minute meetings and a 15-minute buffer, this gives the clean grid 12:00, 12:30 … 14:30.
4. **Form**:
   - Keep First name, Last name and Email.
   - Turn on *Skip the form for known contacts* if available. Visitors coming from the follow-up email are already known.
5. **Automation / Confirmation**:
   - Turn **Send confirmation email** ON. The prospect receives HubSpot's confirmation with an `.ics` / "Add to calendar" link.
   - They also receive the Google Calendar invitation, because they are added as an attendee.
   - Optional: turn on a reminder email 1 hour before.
6. **Branding**. Settings → **Account Defaults → Branding**:
   - Logo: `docs/brand/logo-mark-1024.png` (the BlackTether mark, transparent; regenerate with `npm run brand`).
   - Primary colour **#D77757** (ember-500, the site token), secondary **#0D0B0A** (obsidian).
   - The Meetings page uses these for its buttons and selected slots.
   - On the website, the scheduler sits inside the branded `/book` page, so the surrounding experience matches the form.
7. **Save**, then copy the page link and put it in `src/config.ts` (§11).

## 5. Cookie consent banner

Settings → **Privacy & Consent → Cookies** → *Consent banners* → edit the default banner (or create one for the site domain):

- Banner type: **opt-in** (EU/UK visitors). Position: bottom, *corner* style.
- Text:
  > We use essential cookies to run this site and, with your permission, analytics cookies to understand how it is used.
  > [Privacy Policy](/privacy)
- Colours:
  - Background **#1A1410**, text **#F5E6D8**.
  - Accept button **#F5E6D8** with text **#0D0B0A**.
  - Decline button outline **#F5E6D8**.
- Include **Decline** and **Cookie settings** buttons.
- Domain: **blacktether.vercel.app** (today the banner exists only for the dummy `.wayfarers.com`, which is why the link seemed dead).

The footer's **Cookie Settings** link re-opens this banner. If no banner is configured for the domain, it opens the
site's own small consent dialog instead (Allow analytics / Decline), which drives HubSpot's tracking opt-in and opt-out.

## 6. Website URL (replace the dummy `wayfarers.com`)

The live URL is **https://blacktether.vercel.app** (switch to the custom domain later).

1. Settings → **Account Defaults** (*Account setup → General*) → **Company website / domain**: set it to the live URL.
2. Settings → **Tracking & Analytics → Tracking code → Advanced tracking** → *Site domains*:
   - add `blacktether.vercel.app`;
   - remove `wayfarers.com`.
3. Settings → **Privacy & Consent → Cookies**: make sure the banner applies to that domain (§5).

## 7. Tracking code on every page

Every HTML entry point (`index.html`, `waitlist/`, `book/`, `privacy/`, `terms/index.html`) carries HubSpot's embed
code exactly as HubSpot gives it (Settings → Tracking & Analytics → Tracking code):

```html
<!-- Start of HubSpot Embed Code -->
<script type="text/javascript" id="hs-script-loader" async defer src="//js-eu1.hs-scripts.com/149939075.js"></script>
<!-- End of HubSpot Embed Code -->
```

It records page views and sessions per visitor, sets the `hubspotutk` cookie (sent with each form submission so earlier
visits are attached to the new contact), reads UTM parameters for source attribution, and powers the cookie banner.
It respects the visitor's consent choice (§5). In a new account, replace `149939075` (and `eu1` if the data centre
differs) in all five files.

The site's own forms opt out of HubSpot's "non-HubSpot forms" collector (`data-hs-do-not-collect` + the hidden `amex`
field) because they post to the Forms API themselves (§3a).

## 8. Follow-up email sent from Vercel, tracked in HubSpot

**Flow.** After Step 1 reaches HubSpot, the form calls `POST /api/send-followup` (`requestFollowUpEmail` in
`src/lib/hubspot.ts`; skipped in dev and `?demo`). The function (`api/send-followup.ts`) sends the email from
info.blacktether@gmail.com through Gmail SMTP and logs "Email sent" as a note on the contact. The copy is
`api/_lib/followup-template.ts` (subject, HTML, text; placeholders `{{BOOK_URL}}`, `{{PRIVACY_URL}}`, `{{PIXEL_URL}}`).
It goes out immediately (the old HubSpot version waited 2 minutes).

**Tracking** (`api/t.ts`, all links HMAC-signed with `TRACKING_SECRET`):

- *Open*: a 1×1 pixel at `/api/t?k=open…`. Logged as a note "Email opened" on the contact (image-blocking clients and Apple Mail privacy mean opens are approximate).
- *Click*: the button and the privacy link go through `/api/t?k=click…`, which logs "Email link clicked" and redirects to `/book?email=…&utm_source=email&utm_medium=email&utm_campaign=founders_waitlist&utm_content=book_call_button` (or `/privacy`). Only those two destinations exist, so it is not an open redirect.
- `/book` pushes `_hsq.push(['identify', { email }])` (`identifyFromUrl`), so the page view and the booked meeting attach to the same contact, and the UTMs credit the visit to the email.

**Status (December 2026): configured and tested in production** (Step 1 → email arrives → open and click notes appear on the contact → `/book`). HubSpot's tracking, cookie banner and website URL settings point at the new host.

**Server-only Vercel env vars** (Project → Settings → Environment Variables; none may start with `VITE_`):

| Variable | Value |
|---|---|
| `SMTP_PASS` | a Google **app password** (never the account password; Gmail SMTP rejects it) for info.blacktether@gmail.com (Google Account → Security → 2-Step Verification on → App passwords). Without it the function does nothing. |
| `SMTP_USER` | optional, defaults to `info.blacktether@gmail.com` |
| `TRACKING_SECRET` | a long random string you generate yourself, e.g. `openssl rand -base64 32` (signs tracking links; tracking is ignored without it) |
| `HUBSPOT_PRIVATE_APP_TOKEN` | access token of a HubSpot private app (now listed under **Legacy Apps**) or of a **Service Key**, both used as a bearer token (§10) with contact read/write and note (`crm.objects.contacts.*`) scopes. Without it, mails still send but nothing is logged, and the "contact must exist" guard is off. |
| `SITE_URL` | optional; set to the custom domain later. Defaults to Vercel's production host (links in emails). |

**Limits and notes.** Gmail allows about 500 emails a day, plenty for the pre-launch stage. Replies reach the mailbox.
Guards: fixed template, work emails only, the contact must exist in HubSpot (when the token is set), one email per
address per hour. Once there is a custom domain, move to a provider such as Resend (verify the domain's SPF/DKIM) by
changing only the transport in `api/send-followup.ts`. Commercial email can carry legal footer duties (CAN-SPAM, GDPR/PECR):
the template has a short "why you receive this" line and a Privacy Policy link; check with counsel before wider outreach.

## 9. Recreate the forms' surroundings

After the forms exist in the new account (§3):

1. Settings → Marketing → Forms → **Non-HubSpot forms**: turn **Collect data from website forms** OFF.
2. Settings → Privacy & Consent → Data Privacy: ON, with the consent text from §2.
3. On each form, check *Block free email providers* (cosmetic for API posts; the site's own check is the gate).

## 10. Private-app token (for API work)

HubSpot has moved private apps to **Legacy Apps** (still running) and offers **Service Keys** on the new developer platform; either gives a bearer token with the scopes below. Menu names may differ from the steps that follow.

Settings → Integrations → **Private Apps** → Create. Name it `blacktether-site-admin`. Scopes (names as shown in the picker):

| Scope | Used for |
|---|---|
| `forms` | creating/updating the two forms (§3) |
| `crm.objects.contacts.read`, `crm.objects.contacts.write` | contact clean-up; email-tracking webhooks (§8) |
| `crm.schemas.contacts.read`, `crm.schemas.contacts.write` | creating the contact properties (§1, §8) |
| `scheduler.meetings.meeting-link.read` (optional) | reading the meetings link by API (the demo token lacked it) |

The token is a secret: keep it in a password manager or a server-only env var, never in the repository and never in a
`VITE_` variable (those are bundled into the public site).

## 11. What changes in this repository when the account changes

| Value | Where | Demo value |
|---|---|---|
| Portal ID | `src/config.ts` default (`VITE_HUBSPOT_PORTAL_ID`) and the embed code in all five HTML entry points | `149939075` |
| Region | `src/config.ts` default (`VITE_HUBSPOT_REGION`) and `js-eu1` in the embed code | `eu1` |
| Step 1 form GUID | `src/config.ts` (`VITE_HUBSPOT_FORM_STEP1_GUID`) | `e3231e21-3609-4ed7-afa5-29ab8ecc9723` |
| Step 2 form GUID | `src/config.ts` (`VITE_HUBSPOT_FORM_STEP2_GUID`) | `585e0eeb-3bf7-48b0-bb09-4c97d50f1ac9` |
| Meetings link | `src/config.ts` (`VITE_HUBSPOT_MEETINGS_URL`) | `https://meetings-eu1.hubspot.com/hesham-yassin` |
| Site host in the email | none hard-coded: `SITE_URL` or Vercel's production host (`api/_lib/common.ts`) | `blacktether.vercel.app` |
| Site URLs in meta / OG tags | built by `vite.config.ts` from `SITE_URL` or Vercel's production host | `blacktether.vercel.app` |
| Consent wording (entity name) | `CONSENT_TEXT` in `src/lib/hubspot.ts`, §2 | `BlackTether Security Ltd.` |
| Company name, tagline, slogan | `src/content/copy.ts` (`BRAND`, `FOOTER`), `src/content/legal-entity.ts`, the five `index.html` files, both email files | `BlackTether Security Ltd.` · `Agentic security for agentic AI` · `Protect agents, and everything they touch.` |

All of these are public values; Vercel env vars override the defaults without a code change.

### Migration order (checklist)

1. Preconditions (§0).
2. §1 properties → §2 data privacy → §3 forms (API) → §8 env vars → §9 surroundings.
3. §4 meetings page → §5 cookie banner → §6 website URL and tracking domains.
4. Update the values in §11, deploy a preview, run §12 against it, then ask for approval to merge to `main`.
5. Import the exported demo contacts; keep the demo account read-only until the new one has its first real sign-up.

## 12. Test checklist

1. Submit Step 1 with a company email. In Contacts, a new contact appears with *Website URL* set, and the follow-up email arrives within a few seconds (sent by `api/send-followup`; needs the §8 env vars). Open it and click the button: notes "Email opened" / "Email link clicked" appear on the contact.
2. Complete Step 2. On the same contact, the three answers show their labels, and no second email arrives.
3. Submit Step 1 with `@gmail.com`. The site refuses it, and **no** contact and **no** form submission appear in HubSpot.
4. Open the follow-up email and click its button. `/book` opens with the email prefilled, and the contact's timeline
   shows the email open, the click and a page view of `/book` (allow a few minutes).
5. Book a slot:
   - the confirmation email and Google invite arrive;
   - the event appears in info.blacktether@gmail.com;
   - the slot disappears from the page.
6. In a private window, the cookie banner shows. Footer → *Cookie Settings* re-opens it.
