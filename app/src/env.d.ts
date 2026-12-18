/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Web3Forms access key for the contact form (app/.env locally, the WEB3FORMS_KEY secret in CI). */
  readonly PUBLIC_WEB3FORMS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
