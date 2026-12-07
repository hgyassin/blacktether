/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_HUBSPOT_PORTAL_ID?: string;
  readonly VITE_HUBSPOT_REGION?: string;
  readonly VITE_HUBSPOT_FORM_STEP1_GUID?: string;
  readonly VITE_HUBSPOT_FORM_STEP2_GUID?: string;
  readonly VITE_HUBSPOT_MEETINGS_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
declare module '*.module.scss' {
  const classes: Record<string, string>;
  export default classes;
}
