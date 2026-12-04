import { SITE_NAME, SITE_URL } from "@/lib/site";

function envOr(key: string, fallback: string): string {
  const value = process.env[key]?.trim();
  return value || fallback;
}

/**
 * Operator / contact details for legal pages, footers, and related copy.
 *
 * Override via env (see `.env.example`) so Ryan can set real entity details
 * without another code change:
 * - LEGAL_ENTITY_NAME
 * - LEGAL_ADDRESS
 * - LEGAL_CONTACT_EMAIL
 *
 * Contact falls back to LEAD_NOTIFY_EMAIL when LEGAL_CONTACT_EMAIL is unset.
 * Have a solicitor review the policies before commercial reliance.
 */
const contactEmail = envOr(
  "LEGAL_CONTACT_EMAIL",
  envOr("LEAD_NOTIFY_EMAIL", "ryan@example.com"),
);

export const LEGAL_COMPANY = {
  productName: SITE_NAME,
  /** Trading / brand name shown to users. */
  tradingAs: SITE_NAME,
  /**
   * Legal / operating entity. Interim default until incorporation details land.
   */
  operatorName: envOr(
    "LEGAL_ENTITY_NAME",
    "Cash Before Keys (trading name pending)",
  ),
  /**
   * Registered office / service address.
   */
  registeredAddress: envOr(
    "LEGAL_ADDRESS",
    "United Kingdom — registered office address pending",
  ),
  /**
   * Company number if/when incorporated (optional env).
   */
  companyNumber: envOr("LEGAL_COMPANY_NUMBER", "Company number pending"),
  siteUrl: SITE_URL,
  /** Primary contact for privacy / legal / data requests. */
  contactEmail,
  privacyEmail: contactEmail,
  /** Human contact noted in product ops. */
  projectContact: `Ryan (${SITE_NAME})`,
  jurisdiction: "England and Wales",
  governingLaw: "the laws of England and Wales",
} as const;

export const LEGAL_DISCLAIMER_BANNER = `These pages are a product draft for ${SITE_NAME}. They are not a substitute for solicitor-reviewed legal advice. Have a qualified lawyer review them before relying on them commercially.`;
