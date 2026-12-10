// Public runtime configuration (Vite env). Everything here ships to the browser by design.
const env = import.meta.env;

export const HUBSPOT = {
  portalId: env.VITE_HUBSPOT_PORTAL_ID || '149939075',
  region: (env.VITE_HUBSPOT_REGION || 'eu1') as 'eu1' | 'na1',
  formStep1: env.VITE_HUBSPOT_FORM_STEP1_GUID || 'e3231e21-3609-4ed7-afa5-29ab8ecc9723', // "BlackTether Founders Waitlist"
  formStep2: env.VITE_HUBSPOT_FORM_STEP2_GUID || '585e0eeb-3bf7-48b0-bb09-4c97d50f1ac9', // "BlackTether Founders Waitlist – Step 2 (Discovery answers)"
  meetingsUrl: env.VITE_HUBSPOT_MEETINGS_URL || 'https://meetings-eu1.hubspot.com/hesham-yassin', // demo account (see docs/HUBSPOT_SETUP.md)
};

export const BOOKING_PATH = '/book';
export const WAITLIST_PATH = '/waitlist';
