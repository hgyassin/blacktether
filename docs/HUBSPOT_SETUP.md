# HubSpot setup — waitlist, follow-up email, meetings, cookie banner

Portal **149939075** (EU data centre, `app-eu1.hubspot.com`). Everything below is done in the HubSpot UI
on the free tier. When you finish, send back the four values listed in [§7](#7-send-these-values-back).

The site already ships the HubSpot tracking script (`js-eu1.hs-scripts.com/149939075.js`) on every page.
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

## 3. The two forms

The website renders its own glass-styled form and posts to HubSpot's Forms API. The HubSpot forms
only need the right fields; their look in HubSpot does not matter.

Marketing → **Forms** → **Create form** → *Embedded form* → *Blank template*.

### Form A — **Waitlist – Step 1**

1. Fields:
   - **Email** (required). Click the field → *Validation* → turn on **Block free email providers**.
     The site already blocks the common providers client-side; this is the server-side backstop.
   - **Website URL** (`website`, required).
2. **Options** tab → *What should happen after a visitor submits*: leave it on *Display a thank-you message*. It is never shown.
3. **Automation** tab (called *Follow-up* in some layouts) → **Simple follow-up email** → *Create email*:
   - Send delay: **2 minutes**.
   - Subject: `Your founding spot is reserved — 15 minutes to compare notes?`
   - Body: paste `docs/hubspot/follow-up-email.html`. In the editor use the toolbar's
     **Advanced → Source code** (`</>`) button and paste the whole file.
   - Before saving, replace `https://YOUR-SITE.vercel.app` in that file with the live site URL (see §6).
     The button opens the branded booking page `/book`. That page embeds your HubSpot Meetings scheduler with the email already filled in.
4. **Publish**. Then open **Share / Embed** and copy the `formId`, which looks like `1a2b3c4d-…`.

### Form B — **Waitlist – Step 2**

1. Fields:
   - **Email** (required). Do **not** block free providers here: it is the same address Step 1 already accepted.
   - `founder_stage_profile`, `current_security_tool` and `primary_security_trigger` (all required).
2. **Automation** tab: **no follow-up email**. This is what guarantees nobody gets two emails.
3. **Publish**, then copy its `formId`.

**How the pair behaves.** HubSpot de-duplicates contacts by email:

- Step 1 creates the contact (email + website) and triggers the one follow-up email.
- Step 2 enriches that same contact with the three answers.
- If a visitor leaves after Step 1, you still have them, and they still get the call invitation.

## 4. Meetings scheduling page (15-min founder call)

Your Google Calendar **wayfarerssecurity@gmail.com** is already connected, which gives you:

- **Busy blocking:** HubSpot reads that calendar's free/busy, so existing events hide those slots.
- **Calendar events:** each booking creates an event in it, so the slot shows as busy afterwards.

Steps:

1. Library (or Sales) → **Meetings Scheduler** → **Create scheduling page** → **One-on-one**.
2. **Overview**:
   - Internal name: *Wayfarers — Founder Architecture Call*.
   - Meeting title: `Wayfarers · 15-min Founder Architecture Call`.
   - Location: *Google Meet*. That adds a Meet link to every event.
   - Description: *A sharp founder-to-founder session to review your stack priorities and lock in founding results-based pricing.*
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
   - On the website, the scheduler sits inside the Wayfarers glass frame at `/book`, so the surrounding experience matches the form exactly.
7. **Save**, then copy the page link, e.g. `https://meetings-eu1.hubspot.com/wayfarers/founder-call`.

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
- Domain: add the live domain (see §6).

The footer's **Cookie Settings** link re-opens this banner.

## 6. Website URL (replace the dummy `wayfarers.com`)

Once the site is live on Vercel (`https://<project>.vercel.app`, or your custom domain later):

1. Settings → **Account Defaults** (*Account setup → General*) → **Company website / domain**: set it to the live URL.
2. Settings → **Tracking & Analytics → Tracking code → Advanced tracking** → *Site domains*:
   - add the live domain;
   - remove `wayfarers.com`.
3. Settings → **Privacy & Consent → Cookies**: make sure the banner applies to that domain.
4. In the Step 1 follow-up email, replace `https://YOUR-SITE.vercel.app` (§3) with it.

## 7. Send these values back

| What | Where you find it | Goes into (Vercel env var) |
|---|---|---|
| Step 1 form ID | Forms → Waitlist – Step 1 → Share/Embed → `formId` | `VITE_HUBSPOT_FORM_STEP1_GUID` |
| Step 2 form ID | Forms → Waitlist – Step 2 → Share/Embed → `formId` | `VITE_HUBSPOT_FORM_STEP2_GUID` |
| Meetings link | Meetings → (page) → Copy link | `VITE_HUBSPOT_MEETINGS_URL` |
| Live site URL | Vercel project → Domains | used in §3 and §6 |

Until the form IDs are set, the live form answers *"The waitlist opens in a moment"* instead of
pretending to sign anyone up. To click through all three steps without HubSpot, append `?demo` to the URL.

## 8. Test checklist

1. Submit Step 1 with a company email. In Contacts, a new contact appears with *Website URL* set, and the follow-up email arrives about 2 minutes later.
2. Complete Step 2. On the same contact, the three answers show their labels, and no second email arrives.
3. Submit Step 1 with `@gmail.com`. The site refuses it, and HubSpot would too.
4. Click the email button. `/book` opens with the email prefilled.
5. Book a slot:
   - the confirmation email and Google invite arrive;
   - the event appears in wayfarerssecurity@gmail.com;
   - the slot disappears from the page.
6. In a private window, the cookie banner shows. Footer → *Cookie Settings* re-opens it.
