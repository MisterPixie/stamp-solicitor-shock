/** Structured legal copy — kept as data so pages stay thin. */

export type LegalInline =
  | string
  | { href: string; label: string };

export type LegalBlock =
  | { type: "p"; parts: LegalInline[] }
  | { type: "ul"; items: LegalInline[][] }
  | { type: "callout"; parts: LegalInline[] };

export type LegalSection = {
  id: string;
  title: string;
  blocks: LegalBlock[];
};

export type LegalDocId = "terms" | "privacy" | "gdpr" | "acceptable-use";

export type LegalDocumentMeta = {
  id: LegalDocId;
  title: string;
  summary: string;
  path: string;
  effectiveDate: string;
  sections: LegalSection[];
};

export function p(...parts: LegalInline[]): LegalBlock {
  return { type: "p", parts };
}

export function ul(...items: LegalInline[][]): LegalBlock {
  return { type: "ul", items };
}

export function callout(...parts: LegalInline[]): LegalBlock {
  return { type: "callout", parts };
}

export function link(href: string, label: string): LegalInline {
  return { href, label };
}
