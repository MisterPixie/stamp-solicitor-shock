/** Canonical public site URL. Prefer NEXT_PUBLIC_APP_URL (cashbeforekeys.co.uk when live). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://cashbeforekeys.co.uk";

export const SITE_NAME = "Cash Before Keys";

export const SITE_TAGLINE =
  "UK day-one cash calculator for stamp duty, solicitor fees, and the buffers buyers forget.";

export const SITE_DESCRIPTION =
  "Estimate UK stamp duty / land tax (SDLT, LBTT, LTT), solicitor, survey and day-one buying costs — the cash you need on top of the mortgage.";

/**
 * Deep links into the calculator with `?s=` share payloads + `#calculator`.
 * Tokens encode default England FTB scenarios for shared ownership / staircasing.
 */
export const CALC_LINKS = {
  home: "/#calculator",
  /** Buying · shared ownership (stages defaults). */
  sharedOwnership:
    "/?s=eyJ2IjoxLCJhIjp7ImYiOiJiIiwicCI6MzUwMDAwLCJuIjoiZSIsImJ0IjoiZiIsInB0Ijoic28ifX0#calculator",
  /** Staircasing mode for existing shared owners. */
  staircasing:
    "/?s=eyJ2IjoxLCJhIjp7ImYiOiJzIiwicCI6MzUwMDAwLCJuIjoiZSIsImJ0IjoiZiJ9fQ#calculator",
} as const;

export const GUIDE_PATHS = {
  buyingCosts: "/uk-stamp-duty-buying-costs",
  sharedOwnership: "/uk-shared-ownership-stamp-duty-costs",
  staircasing: "/uk-staircasing-costs",
} as const;

/** Re-export for callers that already import from `@/lib/site`. */
export { LEGAL_PATHS } from "@/lib/legal/paths";
