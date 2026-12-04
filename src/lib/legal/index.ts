import { ACCEPTABLE_USE_DOC } from "./acceptable-use";
import { GDPR_DOC } from "./gdpr";
import { PRIVACY_DOC } from "./privacy";
import { TERMS_DOC } from "./terms";
import type { LegalDocId, LegalDocumentMeta } from "./types";

export { LEGAL_COMPANY, LEGAL_DISCLAIMER_BANNER } from "./company";
export { LEGAL_NAV, LEGAL_PATHS, legalPathFor } from "./paths";
export {
  callout,
  link,
  p,
  ul,
  type LegalBlock,
  type LegalDocId,
  type LegalDocumentMeta,
  type LegalInline,
  type LegalSection,
} from "./types";

export const LEGAL_DOCS: Record<LegalDocId, LegalDocumentMeta> = {
  terms: TERMS_DOC,
  privacy: PRIVACY_DOC,
  gdpr: GDPR_DOC,
  "acceptable-use": ACCEPTABLE_USE_DOC,
};

export function getLegalDoc(id: LegalDocId): LegalDocumentMeta {
  return LEGAL_DOCS[id];
}

export const ALL_LEGAL_DOCS: LegalDocumentMeta[] = [
  TERMS_DOC,
  PRIVACY_DOC,
  GDPR_DOC,
  ACCEPTABLE_USE_DOC,
];
