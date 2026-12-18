/**
 * The company, as its landing page states it. Only relative imports with
 * extensions, so next.config.mjs can load this file directly.
 */
import { SITE_HOST } from "./site.ts";

/** The trade name. Provisional: change it here and it changes everywhere. */
export const COMPANY_NAME = "Laura Beatris Studio";

/**
 * Exactly as registered: it has to match the CNPJ and D-U-N-S records letter
 * for letter, so never shorten or restyle it.
 */
export const COMPANY_LEGAL_NAME = "Laura Sistemas de Computação LTDA";
export const COMPANY_CNPJ = "48.175.903/0001-30";

/** The label in front of the domain. The domain in Vercel has to match it. */
export const COMPANY_SUBDOMAIN = "studio";
export const COMPANY_HOST = `${COMPANY_SUBDOMAIN}.${SITE_HOST}`;
export const COMPANY_URL = `https://${COMPANY_HOST}`;

/** Where the page lives in the app. next.config.mjs serves it at the host's "/". */
export const COMPANY_PATH = "/company";

export const COMPANY_DESCRIPTION =
  "A Brazilian software company that designs and develops apps.";
