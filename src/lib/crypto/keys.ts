import { createHash, timingSafeEqual } from "node:crypto";

const KEY_BYTES = 32;

export type PiiKeyRing = {
  /** Active key used for new ciphertext */
  current: Buffer;
  /** Previous key accepted for decrypt during rotation */
  previous: Buffer | null;
};

function decodeKeyMaterial(raw: string, label: string): Buffer {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error(`${label} is empty.`);
  }

  // Prefer standard base64 (openssl rand -base64 32). Also accept hex.
  let buf: Buffer;
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    buf = Buffer.from(trimmed, "hex");
  } else {
    buf = Buffer.from(trimmed, "base64");
  }

  if (buf.length !== KEY_BYTES) {
    throw new Error(
      `${label} must decode to ${KEY_BYTES} bytes (got ${buf.length}). Generate with: openssl rand -base64 32`,
    );
  }
  return buf;
}

/** True when the active encryption key is present (previous is optional). */
export function isPiiEncryptionConfigured(): boolean {
  return Boolean(process.env.PII_ENCRYPTION_KEY?.trim());
}

/**
 * Load the rotate-friendly key ring from env.
 * - PII_ENCRYPTION_KEY — required for encrypt / decrypt
 * - PII_ENCRYPTION_KEY_PREVIOUS — optional; decrypt-only during rotation
 */
export function loadPiiKeyRing(): PiiKeyRing {
  const currentRaw = process.env.PII_ENCRYPTION_KEY;
  if (!currentRaw?.trim()) {
    throw new Error(
      "PII_ENCRYPTION_KEY is not set. Generate with: openssl rand -base64 32",
    );
  }
  const current = decodeKeyMaterial(currentRaw, "PII_ENCRYPTION_KEY");
  const prevRaw = process.env.PII_ENCRYPTION_KEY_PREVIOUS;
  const previous = prevRaw?.trim()
    ? decodeKeyMaterial(prevRaw, "PII_ENCRYPTION_KEY_PREVIOUS")
    : null;

  if (previous && buffersEqual(current, previous)) {
    throw new Error(
      "PII_ENCRYPTION_KEY and PII_ENCRYPTION_KEY_PREVIOUS must differ.",
    );
  }

  return { current, previous };
}

/**
 * Derive a dedicated HMAC key for email blind indexes from the data key.
 * Keeps a single operator secret while separating encrypt vs lookup material.
 */
export function deriveBlindIndexKey(dataKey: Buffer): Buffer {
  return createHash("sha256")
    .update(dataKey)
    .update("stamp-solicitor-shock:pii-blind-index:v1")
    .digest();
}

function buffersEqual(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
