import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { BOOKING_PATH, HUBSPOT } from '../config';
import { HERO } from '../content/copy';
import { CONSENT_TEXT, HubSpotError, domainOf, isFreeEmail, normalizeWebsite, submitHubSpotForm } from '../lib/hubspot';

/**
 * 2-step progressive Founders Cohort waitlist + customer discovery
 * (spec: docs/references/briefs/wayfarers-waitlist-form-v2.md · setup: docs/HUBSPOT_SETUP.md).
 *
 *  Step 1 — zero-friction capture (work email + company website) → HubSpot form "Waitlist – Step 1".
 *           The lead exists from this moment, even if they never finish Step 2, and that form's
 *           Simple Follow-Up Email invites them to the 15-min call.
 *  Step 2 — 3 single-tap radio-pill groups (no free text) → HubSpot form "Waitlist – Step 2"
 *           (no follow-up email; enriches the same contact, deduplicated by email).
 *  Step 3 — confirmation + bridge to the branded HubSpot Meetings page (/book).
 *
 * Option `value`s are the HubSpot internal option names; `label`s are the exact strings the
 * prospect sees (and the property option labels in HubSpot).
 */
export interface Option {
  value: string;
  label: string;
}

export const ROLE_OPTIONS: Option[] = [
  { value: 'founder_seed_beta', label: 'Founder / CEO / CTO — Seed / Beta (< 50 emp)' },
  { value: 'cto_series_ab', label: 'CTO / VP Eng — Series A/B Scaling (50–250 emp)' },
  { value: 'ciso_growth_enterprise', label: 'CISO / Head of Security — Growth or Enterprise' },
];

export const CURRENT_TOOL_OPTIONS: Option[] = [
  { value: 'nothing_diy', label: 'Nothing yet / DIY internal checks' },
  { value: 'static_scanners_cspm', label: 'Static scanners / CSPM (Wiz, Snyk, Tenable)' },
  { value: 'manual_pentest_firms', label: 'Manual pentest firms / external consultants' },
  { value: 'other_automated_pentest', label: 'Other automated pentest / red-team tool' },
];

export const BLOCKER_OPTIONS: Option[] = [
  { value: 'compliance_reporting', label: 'Lack of Compliance Reporting for Enterprise Deals' },
  { value: 'ai_agent_api_incident', label: 'Experienced AI Agent or API Security Incident' },
  { value: 'low_capacity_budget', label: 'Low Engineering Capacity or Budget' },
  { value: 'pii_leakage_gdpr_ai_act', label: 'Risk of PII Leakage according to GDPR / EU AI Act' },
];

type Step = 1 | 2 | 3;

const inputCls =
  'w-full rounded-xl border border-beige-100/20 bg-obsidian-950/70 px-4 py-3.5 text-[15px] text-beige-50 placeholder:text-beige-400/60 transition duration-300 ease-out-expo focus:border-ember-500 focus:bg-obsidian-950/85 focus:outline-none focus:ring-2 focus:ring-ember-500/25';

const primaryBtn =
  'group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-beige-100 py-4 text-[15px] font-semibold text-obsidian-950 shadow-[0_14px_40px_-12px_rgba(217,119,54,0.55)] transition duration-300 ease-out-expo hover:bg-beige-50 hover:shadow-[0_16px_46px_-10px_rgba(217,119,54,0.7)] disabled:cursor-wait disabled:opacity-60';

export function FoundersWaitlistForm() {
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [form, setForm] = useState({
    email: '',
    website: '',
    founder_stage_profile: '',
    current_security_tool: '',
    primary_security_trigger: '',
  });
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const uid = useId();

  useEffect(() => {
    if (step > 1) headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleStep1 = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const email = form.email.trim();
    const website = normalizeWebsite(form.website);
    if (isFreeEmail(email)) {
      setError('Please use your work email — personal email providers aren’t accepted for the Founders Cohort.');
      return;
    }
    if (!website) {
      setError('Please enter your company website or domain, e.g. company.ai');
      return;
    }
    if (!consent) {
      setError('Please confirm you agree to us processing your details.');
      return;
    }
    setLoading(true);
    try {
      await submitHubSpotForm(
        HUBSPOT.formStep1,
        [
          { name: 'email', value: email },
          { name: 'website', value: website },
        ],
        { consent: true }
      );
      setStep(2);
    } catch (err) {
      setError(err instanceof HubSpotError ? err.message : 'Submission failed. Please check your work email.');
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.founder_stage_profile || !form.current_security_tool || !form.primary_security_trigger) {
      setError('Please choose one option in each group — three taps and you’re done.');
      return;
    }
    setLoading(true);
    try {
      await submitHubSpotForm(
        HUBSPOT.formStep2,
        [
          { name: 'email', value: form.email.trim() },
          { name: 'founder_stage_profile', value: form.founder_stage_profile },
          { name: 'current_security_tool', value: form.current_security_tool },
          { name: 'primary_security_trigger', value: form.primary_security_trigger },
        ],
        { consent: true }
      );
      setStep(3);
    } catch (err) {
      setError(err instanceof HubSpotError ? err.message : 'Could not save preferences. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const bookHref = `${BOOKING_PATH}?email=${encodeURIComponent(form.email.trim())}`;

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-beige-100/15 bg-obsidian-900/55 p-6 shadow-[0_30px_70px_-24px_rgba(13,11,10,0.9),inset_0_1px_0_rgba(245,230,216,0.16)] backdrop-blur-xl sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-ember-500/15 blur-3xl" />

      {step < 3 && (
        <div className="relative mb-6 flex items-center gap-4">
          {step === 2 && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep(1);
              }}
              className="-ml-1 grid size-8 shrink-0 place-items-center rounded-full text-beige-300 transition hover:bg-beige-100/10 hover:text-beige-50"
              aria-label="Back to step 1"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M11 4L6 9l5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <div className="relative h-1.5 flex-1 rounded-full bg-beige-100/10" role="progressbar" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step} aria-label={`Step ${step} of 2`}>
            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-ember-500/60 to-beige-100 transition-[width] duration-700 ease-out-expo" style={{ width: step === 1 ? '50%' : '100%' }} />
            <span
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-beige-50 px-2.5 py-0.5 text-[11px] font-semibold text-obsidian-950 shadow-md transition-[left] duration-700 ease-out-expo"
              style={{ left: step === 1 ? '50%' : 'calc(100% - 18px)' }}
            >
              {step}/2
            </span>
          </div>
          <span className="shrink-0 text-[11px] font-semibold tracking-[0.16em] text-beige-400 uppercase">{step === 1 ? 'Reserve Your Founders Spot' : '3 Quick Questions'}</span>
        </div>
      )}

      <div aria-live="polite" className="relative">
        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-ember-500/50 bg-ember-500/10 px-4 py-3 text-[13px] text-ember-400">
            {error}
          </div>
        )}
      </div>

      {step === 1 && (
        <form onSubmit={handleStep1} className="relative space-y-4" noValidate data-hs-do-not-collect="true">
          <NoCollect />
          <div>
            <label htmlFor={`${uid}-email`} className="mb-1.5 block text-[13px] font-semibold text-beige-100">
              Work Email <span className="text-ember-500">*</span>
            </label>
            <input
              id={`${uid}-email`}
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              placeholder="alex@company.ai"
              value={form.email}
              onChange={(e) => set('email')(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor={`${uid}-web`} className="mb-1.5 block text-[13px] font-semibold text-beige-100">
              Company Website / Domain <span className="text-ember-500">*</span>
            </label>
            <input
              id={`${uid}-web`}
              type="text"
              required
              autoComplete="url"
              inputMode="url"
              placeholder="https://company.ai"
              value={form.website}
              onChange={(e) => set('website')(e.target.value)}
              className={inputCls}
            />
          </div>
          <label className="flex cursor-pointer items-start gap-3 pt-1 text-[12px] leading-relaxed text-beige-300">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-ember-500" required />
            <span>
              {CONSENT_TEXT.replace(' as described in the Privacy Policy.', ' as described in the ')}
              <a href="/privacy" className="text-beige-100 underline decoration-beige-100/30 underline-offset-2 hover:decoration-ember-400">
                Privacy Policy
              </a>
              .
            </span>
          </label>
          <button type="submit" disabled={loading} className={primaryBtn}>
            {loading ? 'Reserving Spot…' : 'Continue'}
            {!loading && <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>}
          </button>
          <p className="pt-1 text-center text-[11px] text-beige-400">{HERO.trust.join(' • ')}</p>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleStep2} className="relative space-y-6" noValidate data-hs-do-not-collect="true">
          <NoCollect />
          <h3 ref={headingRef} tabIndex={-1} className="sr-only">
            Three quick questions
          </h3>
          <PillGroup legend="Role & Company Stage" name="founder_stage_profile" options={ROLE_OPTIONS} value={form.founder_stage_profile} onChange={set('founder_stage_profile')} />
          <PillGroup legend="Current Security Validation Approach" name="current_security_tool" options={CURRENT_TOOL_OPTIONS} value={form.current_security_tool} onChange={set('current_security_tool')} />
          <PillGroup legend="Primary Blocker Right Now" name="primary_security_trigger" options={BLOCKER_OPTIONS} value={form.primary_security_trigger} onChange={set('primary_security_trigger')} />
          <button type="submit" disabled={loading} className={primaryBtn}>
            {loading ? 'Finalizing Spot…' : 'Join the Founders Waitlist'}
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="relative py-2 text-center">
          <div className="mx-auto mb-5 grid size-14 place-items-center rounded-full border border-ember-400/50 bg-ember-500/15 shadow-[0_0_40px_-6px_rgba(217,119,54,0.6)]">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#F09454" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="wf-eyebrow mb-2">Founders Cohort Confirmed</p>
          <h3 ref={headingRef} tabIndex={-1} className="mb-3 text-[26px] leading-tight font-semibold tracking-tight text-beige-50 outline-none">
            You’re on the Founders Waitlist.
          </h3>
          <p className="mx-auto mb-6 max-w-sm text-[14px] leading-relaxed text-beige-300">
            We’ve logged your stack profile for <span className="font-semibold text-beige-100">{domainOf(form.website)}</span>. Want priority outside-in testing and direct architectural input on our MVP?
          </p>
          <a href={bookHref} className={`${primaryBtn} no-underline`}>
            Reserve Your 15-Min Discovery Call <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </a>
        </div>
      )}
    </div>
  );
}

/**
 * HubSpot's tracking script auto-collects any HTML <form> on the page ("non-HubSpot forms") on submit,
 * even when our validation rejects it. That is how a personal Gmail address once reached HubSpot as
 * a form called ".relative, .space-y-4". Submissions go only through the Forms API (lib/hubspot.ts), so
 * opt every form out: the `data-hs-do-not-collect` attribute plus HubSpot's documented hidden
 * "amex" field, which its collector always skips.
 */
function NoCollect() {
  return (
    <>
      <label htmlFor="amex" style={{ display: 'none' }}>
        AMEX
      </label>
      <input type="hidden" name="amex" id="amex" defaultValue="" />
    </>
  );
}

function PillGroup({ legend, name, options, value, onChange }: { legend: string; name: string; options: Option[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2.5 block text-[13px] font-semibold text-beige-100">
        {legend} <span className="text-ember-500">*</span>
      </legend>
      <div className="space-y-2">
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-[13px] leading-snug transition duration-300 ease-out-expo has-focus-visible:ring-2 has-focus-visible:ring-ember-400 ${
                checked
                  ? 'border-ember-500 bg-ember-500/12 text-beige-50 shadow-[0_0_24px_-8px_rgba(217,119,54,0.55)]'
                  : 'border-beige-100/12 bg-obsidian-950/55 text-beige-300 hover:border-beige-100/30 hover:bg-obsidian-950/70'
              }`}
            >
              <input type="radio" name={name} required value={o.value} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              <span className="flex-1">{o.label}</span>
              <span
                aria-hidden="true"
                className={`grid size-5 shrink-0 place-items-center rounded-full border transition ${checked ? 'border-ember-400 bg-ember-500 text-obsidian-950' : 'border-beige-100/25'}`}
              >
                {checked && (
                  <svg width="11" height="11" viewBox="0 0 12 12">
                    <path d="M2.5 6.2l2.3 2.3L9.5 3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
