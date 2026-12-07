// Public runtime configuration (Vite env). Everything here ships to the browser by design.
const env = import.meta.env;

export const HUBSPOT = {
  portalId: env.VITE_HUBSPOT_PORTAL_ID || '149939075',
  region: (env.VITE_HUBSPOT_REGION || 'eu1') as 'eu1' | 'na1',
  formStep1: env.VITE_HUBSPOT_FORM_STEP1_GUID || '',
  formStep2: env.VITE_HUBSPOT_FORM_STEP2_GUID || '',
  meetingsUrl: env.VITE_HUBSPOT_MEETINGS_URL || '',
};

export const BOOKING_PATH = '/book';
