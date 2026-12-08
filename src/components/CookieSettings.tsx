import { useEffect, useRef, useState } from 'react';

/**
 * "Cookie Settings" link. Opens HubSpot's consent banner when one is configured for this domain
 * (HubSpot → Settings → Privacy & Consent → Cookies). If HubSpot shows nothing within a moment
 * (no banner configured yet, or the domain isn't listed), a small built-in dialog opens instead.
 * Its choice uses HubSpot's own tracking switch, so it works with or without the banner:
 *   decline → _hsq.push(['doNotTrack'])              (sets HubSpot's __hs_do_not_track cookie)
 *   allow   → _hsq.push(['doNotTrack', { track: true }])
 */
type HsQueue = unknown[];
const hs = () => window as unknown as { _hsp?: HsQueue; _hsq?: HsQueue };
const KEY = 'wf-analytics-consent';

function bannerVisible() {
  const el = document.getElementById('hs-eu-cookie-confirmation');
  return !!el && el.offsetParent !== null;
}

export function CookieSettingsButton({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    try {
      setChoice(localStorage.getItem(KEY));
    } catch {
      /* storage blocked */
    }
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const openSettings = () => {
    const w = hs();
    (w._hsp = w._hsp || []).push(['showBanner']);
    window.setTimeout(() => {
      if (!bannerVisible()) setOpen(true);
    }, 900);
  };

  const decide = (allow: boolean) => {
    const w = hs();
    w._hsq = w._hsq || [];
    if (allow) w._hsq.push(['doNotTrack', { track: true }]);
    else {
      w._hsq.push(['doNotTrack']);
      (w._hsp = w._hsp || []).push(['revokeCookieConsent']);
    }
    try {
      localStorage.setItem(KEY, allow ? 'allow' : 'decline');
    } catch {
      /* storage blocked */
    }
    setChoice(allow ? 'allow' : 'decline');
    setOpen(false);
  };

  return (
    <>
      <button type="button" onClick={openSettings} className={className}>
        Cookie Settings
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        aria-labelledby="wf-cookie-title"
        className="m-auto w-[min(92vw,440px)] rounded-2xl border border-beige-100/15 bg-obsidian-900 p-6 text-left text-beige-300 shadow-2xl backdrop:bg-obsidian-950/60 backdrop:backdrop-blur-sm"
      >
        <h2 id="wf-cookie-title" className="text-[18px] font-semibold text-beige-50">
          Cookie settings
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed">
          Essential cookies keep this site working and are always on. With your permission we also use HubSpot analytics cookies to understand which pages are useful and to connect your
          waitlist request to your visit.{' '}
          <a href="/privacy" className="text-beige-100 underline underline-offset-2">
            Privacy Policy
          </a>
        </p>
        <p className="mt-3 text-[12px] text-beige-400">
          Current choice: {choice === 'allow' ? 'analytics allowed' : choice === 'decline' ? 'analytics declined' : 'not set'}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => decide(true)} className="rounded-full bg-beige-100 px-5 py-2.5 text-[14px] font-semibold text-obsidian-950 transition hover:bg-beige-50">
            Allow analytics
          </button>
          <button type="button" onClick={() => decide(false)} className="rounded-full border border-beige-100/40 px-5 py-2.5 text-[14px] font-semibold text-beige-100 transition hover:bg-beige-100/10">
            Decline
          </button>
          <button type="button" onClick={() => setOpen(false)} className="ml-auto px-2 text-[13px] text-beige-400 transition hover:text-beige-100">
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}
