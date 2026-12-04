export {
  encryptLeadContact,
  decryptLeadContact,
  isPiiEncryptionConfigured,
  isAesGcmCiphertext,
  encryptAesGcm,
  decryptAesGcm,
  blindIndexEmail,
  type LeadContactPlain,
  type LeadContactCipher,
} from "./pii";
export { normalizeEmail, emailMatchesBlindIndex } from "./blind-index";
export { loadPiiKeyRing, deriveBlindIndexKey } from "./keys";
