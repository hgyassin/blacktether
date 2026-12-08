# HubSpot setup — waitlist, follow-up email, meetings, cookie banner

Portal **149939075** (EU data centre, `app-eu1.hubspot.com`). Live site: **https://wayfarers-preview.vercel.app**.

**Status**

| Step | State |
|---|---|
| §1 Contact properties, §2 data privacy | done (by you in the UI) |
| §3 The two forms | **created via the API**, IDs wired into the site. The follow-up email still has to be added in the UI |
| §3a Clean-up of the auto-captured form | to do in the UI |
| §4 Meetings page | to do in the UI (the API token lacks the meetings scope) |
| §5 Cookie banner | to do in the UI. Until then the footer's *Cookie Settings* opens the site's own consent dialog |
| §6 Website URL / tracking domains | to do in the UI |

The site ships the HubSpot tracking script (`js-eu1.hs-scripts.com/149939075.js`) on every page.
It sets the `hubspotutk` cookie, which the form sends with each submission so the page views a
visitor made before signing up are attached to their contact record.

---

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

> I agree to Wayfarers Security Ltd storing and processing these details to respond to my request,
> as described in the Privacy Policy.

No marketing subscription is ticked on the visitor's behalf. Only the 1:1 follow-up email and the
meeting invite go out, which fall under "responding to the request".

## 3. The two forms (created)

The website renders its own form on **/waitlist** and posts to HubSpot's Forms API. Both forms exist:

| Form | ID | Fields | Follow-up email |
|---|---|---|---|
| **Wayfarers Founders Waitlist** | `e3231e21-3609-4ed7-afa5-29ab8ecc9723` | Email, Website URL | **yes**, add it now (below) |
| **Wayfarers Founders Waitlist – Step 2 (Discovery answers)** | `585e0eeb-3bf7-48b0-bb09-4c97d50f1ac9` | Email, `founder_stage_profile`, `current_security_tool`, `primary_security_trigger` | **none**, so nobody gets two emails |

The IDs are defaults in `src/config.ts`, so no Vercel env vars are needed.

**Add the follow-up email (UI only: the API cannot attach one):**

1. Marketing → **Forms** → *Wayfarers Founders Waitlist* → **Edit** → **Automation** tab (called *Follow-up* in some layouts) → **Simple follow-up email** → *Create email*.
2. Send delay: **2 minutes**.
3. Subject: `Your Founders Cohort spot is reserved — 15 minutes to compare notes?`
4. Body: in the editor use **Advanced → Source code** (`</>`) and paste the whole of `docs/hubspot/follow-up-email.html`.
   Its links already point to `https://wayfarers-preview.vercel.app`; the button opens `/book` with the email filled in.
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

Your Google Calendar **wayfarerssecurity@gmail.com** is already connected, which gives you:

- **Busy blocking:** HubSpot reads that calendar's free/busy, so existing events hide those slots.
- **Calendar events:** each booking creates an event in it, so the slot shows as busy afterwards.

Steps:

1. Library (or Sales) → **Meetings Scheduler** → **Create scheduling page** → **One-on-one**.
2. **Overview**:
   - Internal name: *Wayfarers Security — 15-Min Discovery Call*.
   - Meeting title: `Wayfarers Security · 15-Min Discovery Call`.
   - Location: *Google Meet*. That adds a Meet link to every event.
   - Description: *A sharp founder-to-founder session to review your stack priorities and lock in Founders Cohort results-based pricing.*
   - Page URL slug: e.g. `wayfarers/founder-call`.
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
   - Logo: `public/favicon.svg` or a dark Wayfarers wordmark.
   - Primary colour **#D97736** (ember), secondary **#0D0B0A** (obsidian).
   - The Meetings page uses these for its buttons and selected slots.
   - On the website, the scheduler sits inside the branded `/book` page, so the surrounding experience matches the form.
7. **Save**, then copy the page link, e.g. `https://meetings-eu1.hubspot.com/wayfarers/founder-call`, and send it back (§7).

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
- Domain: **wayfarers-preview.vercel.app** (today the banner exists only for the dummy `.wayfarers.com`, which is why the link seemed dead).

The footer's **Cookie Settings** link re-opens this banner. If no banner is configured for the domain, it opens the
site's own small consent dialog instead (Allow analytics / Decline), which drives HubSpot's tracking opt-in and opt-out.

## 6. Website URL (replace the dummy `wayfarers.com`)

The live URL is **https://wayfarers-preview.vercel.app** (switch to the custom domain later).

1. Settings → **Account Defaults** (*Account setup → General*) → **Company website / domain**: set it to the live URL.
2. Settings → **Tracking & Analytics → Tracking code → Advanced tracking** → *Site domains*:
   - add `wayfarers-preview.vercel.app`;
   - remove `wayfarers.com`.
3. Settings → **Privacy & Consent → Cookies**: make sure the banner applies to that domain (§5).

## 7. Send this value back

| What | Where you find it | Goes into |
|---|---|---|
| Meetings link | Meetings → (page) → Copy link | `HUBSPOT.meetingsUrl` default in `src/config.ts` (or Vercel env `VITE_HUBSPOT_MEETINGS_URL`) |

Until it is set, `/book` shows a short "being connected" panel. To click through all three form steps without
sending anything to HubSpot, append `?demo` to the waitlist URL.

## 8. Test checklist

1. Submit Step 1 with a company email. In Contacts, a new contact appears with *Website URL* set, and the follow-up email arrives about 2 minutes later.
2. Complete Step 2. On the same contact, the three answers show their labels, and no second email arrives.
3. Submit Step 1 with `@gmail.com`. The site refuses it, and **no** contact and **no** form submission appear in HubSpot.
4. Click the email button. `/book` opens with the email prefilled.
5. Book a slot:
   - the confirmation email and Google invite arrive;
   - the event appears in wayfarerssecurity@gmail.com;
   - the slot disappears from the page.
6. In a private window, the cookie banner shows. Footer → *Cookie Settings* re-opens it.
