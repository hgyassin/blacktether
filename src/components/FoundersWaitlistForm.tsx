import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { BOOKING_PATH, HUBSPOT } from '../config';
import { HERO } from '../content/copy';
import { Arrow } from './Arrow';
import { Voxel } from './drawings/voxel';
import { CONSENT_TEXT, HubSpotError, domainOf, isFreeEmail, normalizeWebsite, requestFollowUpEmail, submitHubSpotForm } from '../lib/hubspot';

/**
 * 2-step progressive Founders Cohort waitlist + customer discovery
 * (spec: docs/references/briefs/wayfarers-waitlist-form-v2.md · setup: docs/HUBSPOT_SETUP.md).
 *
 *  Step 1 — zero-friction capture (work email + company website) → HubSpot form "BlackTether Founders Waitlist".
 *           The lead exists from this moment, even if they never finish Step 2, and that form's
 *           Simple Follow-Up Email invites them to the 15-min call.
 *  Step 2 — 3 single-tap radio-pill groups (no free text) → HubSpot form "BlackTether Founders Waitlist – Step 2 (Discovery answers)"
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
  'w-full rounded-lg border border-ink/20 bg-white px-4 py-3.5 text-[16px] text-ink placeholder:text-ink-muted/60 transition-colors duration-200 hover:border-ink/40 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ember-500/30';

const primaryBtn =
  'wf-cta group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-[16px] font-semibold text-paper transition-colors duration-300 hover:bg-ink-3 disabled:cursor-wait disabled:opacity-60';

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
      requestFollowUpEmail(email);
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
    <div className="relative bg-paper-2 p-6 text-left sm:p-9">

      {step < 3 && (
        <div className="relative mb-6 flex items-center gap-4">
          {step === 2 && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep(1);
              }}
              className="-ml-1 grid size-8 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-paper-2 hover:text-ink"
              aria-label="Back to step 1"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M11 4L6 9l5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <div className="relative grid flex-1 grid-cols-2 gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step} aria-label={`Step ${step} of 2`}>
            <span className="h-1 bg-ink" />
            <span className={`h-1 transition-colors duration-500 ${step === 2 ? 'bg-ink' : 'bg-ink/12'}`} />
          </div>
          <span className="shrink-0 font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
            {step}/2 · {step === 1 ? 'Reserve Your Founders Spot' : '3 Quick Questions'}
          </span>
        </div>
      )}

      <div aria-live="polite" className="relative">
        {error && (
          <div role="alert" className="mb-4 border-l-2 border-ember-500 bg-ember-100/60 px-4 py-3 text-[14px] text-ink">
            {error}
          </div>
        )}
      </div>

      {step === 1 && (
        <form onSubmit={handleStep1} className="relative space-y-4" noValidate data-hs-do-not-collect="true">
          <NoCollect />
          <div>
            <label htmlFor={`${uid}-email`} className="mb-1.5 block text-[14px] font-semibold text-ink">
              Work Email <span className="text-ember-600">*</span>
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
            <label htmlFor={`${uid}-web`} className="mb-1.5 block text-[14px] font-semibold text-ink">
              Company Website / Domain <span className="text-ember-600">*</span>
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
          <label className="flex cursor-pointer items-start gap-3 pt-1 text-[13px] leading-relaxed text-ink-muted">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-ink" required />
            <span>
              {CONSENT_TEXT.replace(' as described in the Privacy Policy.', ' as described in the ')}
              <a href="/privacy" className="text-ink underline decoration-ink/30 underline-offset-2 hover:decoration-ember-500">
                Privacy Policy
              </a>
              .
            </span>
          </label>
          <button type="submit" disabled={loading} className={primaryBtn}>
            {loading ? 'Reserving Spot…' : 'Continue'}
            {!loading && (
              <span className="wf-cta-chip">
                <Arrow />
              </span>
            )}
          </button>
          <p className="pt-1 text-center font-mono text-[11px] tracking-[0.02em] text-ink-muted">{HERO.trust.join(' • ')}</p>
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
            {!loading && (
              <span className="wf-cta-chip">
                <Arrow />
              </span>
            )}
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="relative py-2 text-center">
          <Voxel name="check" size={64} className="mx-auto mb-5 block" />
          <p className="wf-eyebrow mb-3 text-ink-muted">Founders Cohort Confirmed</p>
          <h3 ref={headingRef} tabIndex={-1} className="mb-3 text-[28px] leading-tight font-semibold tracking-[-0.03em] text-ink outline-none">
            You’re on the Founders Waitlist.
          </h3>
          <p className="mx-auto mb-6 max-w-sm text-[15px] leading-relaxed text-ink-muted">
            We’ve logged your stack profile for <span className="font-semibold text-ink">{domainOf(form.website)}</span>. Want priority outside-in testing and direct architectural input on our MVP?
          </p>
          <a href={bookHref} className={`${primaryBtn} no-underline`}>
            Reserve Your 15-Min Discovery Call
            <span className="wf-cta-chip">
              <Arrow />
            </span>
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
      <legend className="mb-2.5 block text-[14px] font-semibold text-ink">
        {legend} <span className="text-ember-600">*</span>
      </legend>
      <div className="space-y-2">
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-[14px] leading-snug transition-colors duration-200 has-focus-visible:ring-2 has-focus-visible:ring-ember-500 ${
                checked ? 'border-ink bg-ink text-paper' : 'border-ink/15 bg-white text-ink hover:border-ink/40'
              }`}
            >
              <input type="radio" name={name} required value={o.value} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              <span className="flex-1">{o.label}</span>
              <span
                aria-hidden="true"
                className={`grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${checked ? 'border-ember-500 bg-ember-500 text-paper' : 'border-ink/25'}`}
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
