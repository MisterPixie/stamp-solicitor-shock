import type { LegalDocId } from "./types";

export const LEGAL_PATHS = {
  terms: "/terms",
  privacy: "/privacy",
  gdpr: "/gdpr",
  acceptableUse: "/acceptable-use",
} as const;

export const LEGAL_NAV: {
  id: LegalDocId;
  href: string;
  label: string;
  shortLabel: string;
}[] = [
  {
    id: "terms",
    href: LEGAL_PATHS.terms,
    label: "Terms of Service",
    shortLabel: "Terms",
  },
  {
    id: "privacy",
    href: LEGAL_PATHS.privacy,
    label: "Privacy Policy",
    shortLabel: "Privacy",
  },
  {
    id: "gdpr",
    href: LEGAL_PATHS.gdpr,
    label: "GDPR & Data Rights",
    shortLabel: "GDPR",
  },
  {
    id: "acceptable-use",
    href: LEGAL_PATHS.acceptableUse,
    label: "Acceptable Use Policy",
    shortLabel: "Acceptable use",
  },
];

export function legalPathFor(id: LegalDocId): string {
  const item = LEGAL_NAV.find((entry) => entry.id === id);
  if (!item) throw new Error(`Unknown legal doc: ${id}`);
  return item.href;
}
