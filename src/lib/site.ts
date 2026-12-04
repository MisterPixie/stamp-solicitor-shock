/** Canonical public site URL (Vercel production). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://stamp-solicitor-shock.vercel.app";

export const SITE_NAME = "Stamp + Solicitor Shock";

export const SITE_TAGLINE =
  "UK day-one cash calculator for stamp duty, solicitor fees, and the buffers buyers forget.";

export const SITE_DESCRIPTION =
  "Estimate UK stamp duty / land tax (SDLT, LBTT, LTT), solicitor, survey and day-one buying costs — the cash you need on top of the mortgage.";
