import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource/playfair-display/700.css';
import '@fontsource-variable/geist-mono';
import '../styles/tailwind.css';
import { LegalLayout } from '../components/LegalLayout';
import { CookieSettingsButton } from '../components/CookieSettings';
import { ENTITY as E } from '../content/legal-entity';

const Mail = ({ to }: { to: string }) => <a href={`mailto:${to}`}>{to}</a>;

function Cookies() {
  return (
    <LegalLayout
      title="Cookie Policy"
      updated="15 December 2026"
      intro={
        <p>
          This Cookie Policy explains which cookies and similar technologies {E.name} (“{E.short}”, “we”, “us”) uses on this website, why, and how you can control them. It
          should be read with our <a href="/privacy">Privacy Policy</a>.
        </p>
      }
    >
      <h2>1. What cookies are</h2>
      <p>Cookies are small text files that a website stores on your device. Similar technologies (such as local storage) work in the same way and are covered by this policy.</p>

      <h2>2. The cookies we use</h2>
      <ul>
        <li>
          <strong>Essential cookies and storage:</strong> needed for the site to work, such as remembering your cookie choice. They are always on and do not need consent.
        </li>
        <li>
          <strong>Analytics and marketing cookies:</strong> set by our third-party CRM and analytics tool, only with your consent. They show us which pages are useful and connect your
          waitlist submission or meeting booking to your visit, so we can follow up with you.
        </li>
      </ul>
      <p>We do not use cookies for advertising networks, and we do not sell personal data.</p>

      <h2>3. Your choices</h2>
      <p>
        Non-essential cookies stay off until you accept them. You can change your mind at any time with the button below, or with “Cookie Settings” in the footer of any page. You can also
        block or delete cookies in your browser settings; some parts of the site may then work less well.
      </p>
      <p>
        <CookieSettingsButton className="cursor-pointer rounded-md border border-ink bg-ink px-4 py-2 text-[14px] text-paper" />
      </p>

      <h2>4. How long cookies last</h2>
      <p>Analytics and marketing cookies last up to 13 months. Essential items last for your session or up to 12 months.</p>

      <h2>5. Changes and contact</h2>
      <p>
        We may update this policy when our tools or the law change; the date above shows the latest version. Questions: <Mail to={E.legalEmail} />.
      </p>
    </LegalLayout>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Cookies />
  </StrictMode>
);
