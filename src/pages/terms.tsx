import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource/playfair-display/700.css';
import '@fontsource-variable/geist-mono';
import '../styles/tailwind.css';
import { LegalLayout } from '../components/LegalLayout';
import { ENTITY as E } from '../content/legal-entity';

const Mail = ({ to }: { to: string }) => (to.startsWith('[') ? <strong>{to}</strong> : <a href={`mailto:${to}`}>{to}</a>);

function Terms() {
  return (
    <LegalLayout
      title="Terms of Use"
      updated={E.termsUpdated}
      intro={
        <>
          <p>
            These Terms of Use (“Terms”) govern your access to and use of the {E.short} website, Founders Waitlist and the {E.short} platform, including all associated APIs, agents,
            tools, documentation and services (collectively, the “Platform”), operated by {E.name}, a company registered in {E.jurisdiction} under number {E.companyNumber} (“{E.short}”,
            “we”, “us”). By accessing or using the website or the Platform, you agree to be bound by these Terms. If you do not agree, do not use them.
          </p>
          <p>Use of the Platform is also subject to the Acceptable Use rules in section 4, which form part of these Terms.</p>
        </>
      }
    >
      <h2>1. Eligibility</h2>
      <p>
        You must be at least 18 years old and have the legal authority to bind the organisation on whose behalf you are using the Platform. By joining the waitlist or registering an
        account, you represent that you have such authority.
      </p>

      <h2>2. Founders Waitlist and Private MVP Programme</h2>
      <p>
        Joining the Founders Waitlist does not guarantee access to the Platform. We onboard Founders Cohort design partners in small batches and may accept, defer or decline applications at
        our discretion. Founders Cohort results-based pricing and the scope of any engagement are confirmed only in a written order, quote or Design Partner Agreement.
      </p>

      <h2>3. Account and Access</h2>
      <p>
        You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. You must notify us immediately at{' '}
        <Mail to={E.securityEmail} /> if you suspect unauthorised access.
      </p>
      <p>We may suspend or terminate your access at any time if we reasonably believe you have breached these Terms.</p>

      <h2>4. The Platform and Your Responsibilities</h2>
      <p>
        {E.short} is an autonomous, outside-in offensive security testing platform. It deploys AI-powered adversarial agents to identify vulnerabilities in the AI agents, MCP servers,
        APIs and infrastructure you designate for testing, masking personal data in memory at runtime. The Platform is provided “as is” and “as available”.
      </p>
      <p>
        We do not guarantee that the Platform will detect all vulnerabilities in your environment. A test conducted via the Platform does not constitute a certification that your
        systems are secure. New threats, zero-day exploits and configuration changes may introduce risks that were not identified during testing.
      </p>
      <p>
        The Platform utilises autonomous AI agents. While we implement technical safeguards — including scope enforcement, action validation and automated constraint systems —
        autonomous systems may, in rare circumstances, behave unpredictably. You are strongly advised to maintain current backups and ensure disaster-recovery procedures are operational
        before testing.
      </p>
      <p>You agree to:</p>
      <ul>
        <li>Use the Platform only against systems, agents and networks that you own or are expressly authorised to test.</li>
        <li>
          Correctly configure the scope of testing within the Platform before any engagement begins, ensuring all designated targets are properly authorised and all necessary internal
          approvals are in place.
        </li>
        <li>Comply with all applicable laws, including computer misuse, data protection, AI and export control laws.</li>
        <li>Not use the Platform for any unlawful purpose, including unauthorised access to third-party systems.</li>
      </ul>
      <p>
        You acknowledge that you are solely responsible for the scope you configure and the targets you designate. {E.short} is entitled to rely on the accuracy of your scope
        configuration without independent verification.
      </p>

      <h2>5. Fees and Payment</h2>
      <p>
        Fees for the Platform are set out in your order, quote or Design Partner Agreement with {E.short}. Where results-based pricing applies, fees are payable only for vulnerabilities
        we verify with a reproducible proof of concept. All fees are non-refundable unless otherwise agreed in writing. We reserve the right to change our pricing with 30 days’ notice.
      </p>

      <h2>6. Intellectual Property</h2>
      <p>
        All intellectual property rights in the website and the Platform, including software, algorithms, models, documentation and branding, belong to {E.short}. Nothing in these Terms
        transfers any intellectual property to you.
      </p>
      <p>
        You retain ownership of your data. You grant {E.short} a limited licence to process your data solely for the purpose of operating the Platform. We may collect anonymised and
        aggregated usage data to improve the Platform.
      </p>

      <h2>7. Data Protection</h2>
      <p>
        We process personal data in accordance with applicable data protection laws, including the UK GDPR, the Data Protection Act 2018 and, where applicable, the EU GDPR. Where your
        use of the Platform involves the processing of personal data, you are the controller and {E.short} acts as processor. Data processing terms are set out in your agreement with{' '}
        {E.short}. Our handling of website, waitlist and meeting data is described in our <a href="/privacy">Privacy Policy</a>.
      </p>
      <p>
        Where data is transmitted to third-party AI model providers for agent reasoning, it is masked in memory, sanitised and anonymised prior to transmission such that no data subject
        is identifiable.
      </p>

      <h2>8. Confidentiality</h2>
      <p>
        Each party agrees to keep confidential all non-public information disclosed by the other party that is marked as confidential or that a reasonable person would consider
        confidential, including security findings. Obligations of confidentiality survive termination for three years, except for trade secrets, which remain protected for as long as
        they qualify as such.
      </p>

      <h2>9. Disclaimers</h2>
      <p>
        The website and the Platform are provided “as is” and “as available”. {E.short} expressly disclaims all warranties, express or implied, including warranties of merchantability,
        fitness for a particular purpose and non-infringement. {E.short} does not warrant that the Platform will operate error-free or uninterrupted.
      </p>
      <p>
        Security testing carries inherent operational risk. {E.short} will use reasonable care to minimise disruption, but does not accept liability for service degradation, data loss
        or system impact arising from testing activities conducted within your configured scope, save where directly caused by {E.short}’s gross negligence or wilful misconduct.
      </p>

      <h2>10. Limitation of Liability</h2>
      <p>Nothing in these Terms limits liability for death or personal injury caused by negligence, fraud, or any liability that cannot be excluded by law.</p>
      <p>
        Subject to the above, neither party shall be liable for any indirect, special, incidental or consequential loss, including loss of profits, revenue or data. {E.short}’s total
        aggregate liability under these Terms shall not exceed the fees paid by you in the 12 months preceding the claim, or USD $50,000, whichever is greater.
      </p>

      <h2>11. Term and Termination</h2>
      <p>
        These Terms apply from the date you first access the website or the Platform and continue until terminated. Either party may terminate by giving 14 days’ written notice. We may
        terminate or suspend your access immediately if you breach these Terms.
      </p>
      <p>On termination, your access rights cease immediately. We will delete your data within 30 days of termination, unless required by law to retain it.</p>

      <h2>12. Changes to These Terms</h2>
      <p>
        We may update these Terms from time to time. We will notify you of material changes by email or through the Platform. Continued use of the website or the Platform after changes
        take effect constitutes acceptance.
      </p>

      <h2>13. Governing Law</h2>
      <p>These Terms are governed by the laws of {E.jurisdiction}. Each party submits to the exclusive jurisdiction of the courts of {E.jurisdiction}.</p>

      <h2>14. Contact</h2>
      <p>
        For questions about these Terms, contact us at <Mail to={E.legalEmail} />.
      </p>
    </LegalLayout>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Terms />
  </StrictMode>
);
