import { SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * Operator / contact details for legal pages.
 * Bracketed PLACEHOLDER values are deliberately unfinished — replace before
 * commercial reliance, and have a solicitor review the policies.
 */
export const LEGAL_COMPANY = {
  productName: SITE_NAME,
  /** Trading / brand name shown to users. */
  tradingAs: SITE_NAME,
  /**
   * [PLACEHOLDER] Operating entity pending formal company registration details.
   * Working reference: MisterPixie (Ryan’s project).
   */
  operatorName: "[PLACEHOLDER] MisterPixie",
  /**
   * [PLACEHOLDER] Registered office / service address — unknown at draft time.
   */
  registeredAddress:
    "[PLACEHOLDER] Registered office address to be confirmed — United Kingdom",
  /**
   * [PLACEHOLDER] Company number if/when incorporated.
   */
  companyNumber: "[PLACEHOLDER] Company number TBD",
  siteUrl: SITE_URL,
  /** Primary contact for privacy / legal / data requests. */
  contactEmail: "[PLACEHOLDER] legal@misterpixie.example",
  privacyEmail: "[PLACEHOLDER] privacy@misterpixie.example",
  /** Human contact noted in product ops. */
  projectContact: "Ryan (Stamp + Solicitor Shock / MisterPixie project)",
  jurisdiction: "England and Wales",
  governingLaw: "the laws of England and Wales",
} as const;

export const LEGAL_DISCLAIMER_BANNER =
  "These pages are a product draft for Stamp + Solicitor Shock. They are not a substitute for solicitor-reviewed legal advice. Have a qualified lawyer review them before relying on them commercially.";
