import { decryptAesGcm, encryptAesGcm, isAesGcmCiphertext } from "./aes-gcm";
import { blindIndexEmail } from "./blind-index";
import { isPiiEncryptionConfigured, loadPiiKeyRing } from "./keys";

export type LeadContactPlain = {
  name: string;
  email: string;
  phone: string | null;
  postcode: string;
};

export type LeadContactCipher = {
  buyerName: string;
  buyerEmail: string;
  buyerEmailHash: string;
  buyerPhone: string | null;
  postcode: string;
};

/** Encrypt buyer contact fields for at-rest storage. Never call from client code. */
export function encryptLeadContact(plain: LeadContactPlain): LeadContactCipher {
  const keyRing = loadPiiKeyRing();
  const email = plain.email.trim().toLowerCase();
  return {
    buyerName: encryptAesGcm(plain.name.trim(), keyRing),
    buyerEmail: encryptAesGcm(email, keyRing),
    buyerEmailHash: blindIndexEmail(email, keyRing),
    buyerPhone: plain.phone?.trim()
      ? encryptAesGcm(plain.phone.trim(), keyRing)
      : null,
    postcode: encryptAesGcm(plain.postcode.trim(), keyRing),
  };
}

/** Decrypt lead contact for server-side use (email send, approved partner view). */
export function decryptLeadContact(row: {
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string | null;
  postcode: string;
}): LeadContactPlain {
  const keyRing = isPiiEncryptionConfigured() ? loadPiiKeyRing() : null;

  const decrypt = (value: string) => {
    if (!isAesGcmCiphertext(value)) return value;
    if (!keyRing) {
      throw new Error(
        "Encrypted PII present but PII_ENCRYPTION_KEY is not set.",
      );
    }
    return decryptAesGcm(value, keyRing);
  };

  return {
    name: decrypt(row.buyerName),
    email: decrypt(row.buyerEmail).toLowerCase(),
    phone: row.buyerPhone ? decrypt(row.buyerPhone) : null,
    postcode: decrypt(row.postcode),
  };
}

export {
  isPiiEncryptionConfigured,
  isAesGcmCiphertext,
  encryptAesGcm,
  decryptAesGcm,
  blindIndexEmail,
};
