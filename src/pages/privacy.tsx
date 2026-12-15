import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource/playfair-display/700.css';
import '@fontsource-variable/geist-mono';
import '../styles/tailwind.css';
import { LegalLayout } from '../components/LegalLayout';
import { ENTITY as E } from '../content/legal-entity';

const Mail = ({ to }: { to: string }) => (to.startsWith('[') ? <strong>{to}</strong> : <a href={`mailto:${to}`}>{to}</a>);

function Privacy() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated={E.privacyUpdated}
      intro={
        <p>
          This Privacy Policy explains how {E.name} (“{E.short}”, “we”, “us”) collects and uses personal data when you visit our website, join the Founders Waitlist, book a
          call with us, or use the {E.short} autonomous offensive security platform (the “Platform”), and your rights under UK and EU data protection law.
        </p>
      }
    >
      <h2>1. Who we are</h2>
      <p>{E.name} is the data controller for the personal data described in this policy.</p>
      <ul>
        <li>Company: {E.name}, registered in {E.jurisdiction}, company number {E.companyNumber}.</li>
        <li>Registered office: {E.registeredOffice}.</li>
        <li>ICO registration reference: {E.icoReference}.</li>
        <li>
          Contact: <Mail to={E.legalEmail} />
        </li>
      </ul>

      <h2>2. Controller and processor roles</h2>
      <p>This policy covers personal data for which {E.short} is the controller — for example, data about website visitors, waitlist applicants, account users and business contacts.</p>
      <p>
        When you use the Platform to test your own systems, {E.short} acts as a processor of any personal data within your environment or test data. You remain the controller of that
        data, and our handling of it is governed by the data processing terms in your customer agreement (Design Partner Agreement or equivalent), not by this policy.
      </p>
      <p>Our website and Platform are intended for business users aged 18 or over. We do not knowingly collect personal data from children.</p>

      <h2>3. Personal data we collect</h2>
      <ul>
        <li>
          <strong>Waitlist data:</strong> your work email address and company website, and — if you complete the second step — your role and company stage, your current security
          validation approach and your primary security blocker (selected from fixed options).
        </li>
        <li>
          <strong>Meeting data:</strong> when you book a call, the name, email address, time slot and any notes you provide through our scheduling page.
        </li>
        <li>
          <strong>Account and contact data:</strong> name, work email, job title, organisation and login credentials (once Platform access is granted).
        </li>
        <li>
          <strong>Usage and technical data:</strong> IP address, device and browser information, pages visited and interaction data collected through cookies and similar
          technologies (see section 11), and activity logs from your use of the Platform.
        </li>
        <li>
          <strong>Communications:</strong> emails, replies, support requests and feedback you send us.
        </li>
        <li>
          <strong>Billing data:</strong> where applicable, billing contact and transaction details (card payments are handled by our payment provider).
        </li>
      </ul>
      <p>We collect this directly from you and automatically through your use of our website and Platform.</p>

      <h2>4. Why we use it, and our lawful bases</h2>
      <ul>
        <li>To manage the Founders Waitlist, assess fit for our private MVP cohort and follow up about it, including inviting you to a 15-minute call — legitimate interests.</li>
        <li>To schedule and hold the meetings you book — performance of a contract / steps taken at your request.</li>
        <li>To provide, secure and support the Platform and your account — performance of a contract.</li>
        <li>To operate, protect and improve our website and services and prevent misuse — legitimate interests.</li>
        <li>To analyse anonymised and aggregated usage data to improve the Platform — legitimate interests.</li>
        <li>To use non-essential (analytics) cookies — consent, which you can withdraw at any time through “Cookie Settings”.</li>
        <li>To send service messages, and marketing where you have opted in — legitimate interests (service) / consent (marketing).</li>
        <li>To meet legal, tax and regulatory obligations — legal obligation.</li>
      </ul>

      <h2>5. Who we share it with</h2>
      <p>We share personal data only with:</p>
      <ul>
        <li>
          <strong>Sub-processors</strong> that host and support our website, CRM and Platform under written contracts — including a third-party CRM and analytics tool (forms, contact management and scheduling),
          a calendar and workspace provider (email and meetings) and a website hosting provider, and our cloud hosting providers.
        </li>
        <li>
          <strong>AI model providers</strong> used to deliver Platform features. Personal data encountered during testing is masked in memory at runtime and sanitised and anonymised
          before it is transmitted to any AI provider, so individuals are not identifiable, and we do not use customer data to train AI models.
        </li>
        <li>
          <strong>Professional advisers, auditors and authorities</strong>, where required by law or to protect our legal rights.
        </li>
      </ul>
      <p>We do not sell personal data.</p>

      <h2>6. International transfers</h2>
      <p>
        Some providers process data outside the UK or the European Economic Area. Where they do, we rely on appropriate safeguards — UK or EU adequacy decisions, the UK International
        Data Transfer Agreement, or the EU Standard Contractual Clauses (with the UK Addendum where applicable).
      </p>

      <h2>7. How long we keep it</h2>
      <p>
        We keep personal data only as long as necessary for the purposes above. Waitlist and meeting data is kept while the private MVP programme is running and for up to 24 months
        after our last interaction, unless you ask us to delete it sooner. On termination of a customer relationship, customer data is deleted or returned within 30 days, subject to any
        legal retention requirement. Account and business records are kept for the duration of the relationship and a reasonable period afterwards to meet our legal obligations.
      </p>

      <h2>8. How we protect it</h2>
      <p>
        We apply security controls appropriate to the risk, including encryption of data in transit and at rest, access on a need-to-know basis, in-memory masking of personal data
        encountered during testing, and a documented incident-response process. If you become aware of a security issue, contact <Mail to={E.securityEmail} />.
      </p>

      <h2>9. Automated processing</h2>
      <p>
        The Platform uses autonomous AI agents to test systems and generate security findings about your infrastructure. This does not involve automated decisions that produce legal or
        similarly significant effects concerning individuals. Waitlist answers are used to segment our outreach and are always reviewed by a person.
      </p>

      <h2>10. Your rights</h2>
      <p>
        Under the UK GDPR and the EU GDPR you have the right to access, correct, delete, restrict or object to our use of your personal data, to data portability, and to withdraw consent
        at any time. To exercise these rights, contact <Mail to={E.legalEmail} />.
      </p>
      <p>
        You also have the right to complain to the Information Commissioner’s Office (ICO) — <a href="https://ico.org.uk">ico.org.uk</a>, or 0303 123 1113 — or to the data protection
        authority in your EU country of residence.
      </p>

      <h2>11. Cookies</h2>
      <p>
        Our website uses essential cookies to function and, with your consent, analytics and marketing cookies set by our third-party CRM and analytics tool to understand usage and
        connect your waitlist submission to your visit. You can control non-essential cookies through our cookie banner — reopen it at any time with “Cookie Settings” in the footer — or
        through your browser. More detail is in our <a href="/cookies">Cookie Policy</a>.
      </p>

      <h2>12. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The “last updated” date shows the current version, and we will notify material changes through the Platform or by email.
      </p>

      <h2>13. Contact</h2>
      <p>
        Questions about this policy or your personal data: <Mail to={E.legalEmail} /> — {E.name}, {E.registeredOffice}.
      </p>
    </LegalLayout>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Privacy />
  </StrictMode>
);
