import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from "node:crypto";
import { loadPiiKeyRing, type PiiKeyRing } from "./keys";

const ALGO = "aes-256-gcm" as const;
const IV_BYTES = 12;
const TAG_BYTES = 16;
/** Ciphertext wire prefix — bump when algorithm/layout changes. */
export const PII_CIPHER_VERSION = "v1";

/**
 * Format: v1:<base64url(iv || ciphertext || authTag)>
 * Random IV per message; AES-256-GCM authenticated encryption.
 */
export function encryptAesGcm(
  plaintext: string,
  keyRing: PiiKeyRing = loadPiiKeyRing(),
): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGO, keyRing.current, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  const packed = Buffer.concat([iv, encrypted, tag]);
  return `${PII_CIPHER_VERSION}:${packed.toString("base64url")}`;
}

/**
 * Decrypt AES-256-GCM ciphertext. Tries current key, then previous (rotation).
 * Legacy plaintext (no version prefix) is returned unchanged for migration.
 */
export function decryptAesGcm(
  value: string,
  keyRing: PiiKeyRing = loadPiiKeyRing(),
): string {
  if (!isAesGcmCiphertext(value)) {
    return value;
  }

  const payload = value.slice(PII_CIPHER_VERSION.length + 1);
  const packed = Buffer.from(payload, "base64url");
  if (packed.length < IV_BYTES + TAG_BYTES + 1) {
    throw new Error("Invalid PII ciphertext length.");
  }

  const iv = packed.subarray(0, IV_BYTES);
  const tag = packed.subarray(packed.length - TAG_BYTES);
  const data = packed.subarray(IV_BYTES, packed.length - TAG_BYTES);

  const keys = [keyRing.current, keyRing.previous].filter(
    (k): k is Buffer => Boolean(k),
  );

  let lastError: unknown;
  for (const key of keys) {
    try {
      const decipher = createDecipheriv(ALGO, key, iv);
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(data), decipher.final()]).toString(
        "utf8",
      );
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to decrypt PII ciphertext.");
}

export function isAesGcmCiphertext(value: string): boolean {
  return value.startsWith(`${PII_CIPHER_VERSION}:`);
}
