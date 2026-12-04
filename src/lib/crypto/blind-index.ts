import { createHmac, timingSafeEqual } from "node:crypto";
import {
  deriveBlindIndexKey,
  loadPiiKeyRing,
  type PiiKeyRing,
} from "./keys";

/** Normalize email before hashing so lookups are stable. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Deterministic HMAC-SHA256 blind index for email equality lookups.
 * Not reversible; safe to store and index beside encrypted email.
 */
export function blindIndexEmail(
  email: string,
  keyRing: PiiKeyRing = loadPiiKeyRing(),
): string {
  const key = deriveBlindIndexKey(keyRing.current);
  return createHmac("sha256", key)
    .update(normalizeEmail(email), "utf8")
    .digest("base64url");
}

/**
 * Compare a stored blind index to a candidate email.
 * During key rotation, also accepts an index derived from the previous key.
 */
export function emailMatchesBlindIndex(
  email: string,
  storedHash: string | null | undefined,
  keyRing: PiiKeyRing = loadPiiKeyRing(),
): boolean {
  if (!storedHash) return false;

  const candidates = [keyRing.current, keyRing.previous]
    .filter((k): k is Buffer => Boolean(k))
    .map((dataKey) => {
      const key = deriveBlindIndexKey(dataKey);
      return createHmac("sha256", key)
        .update(normalizeEmail(email), "utf8")
        .digest("base64url");
    });

  const stored = Buffer.from(storedHash);
  return candidates.some((candidate) => {
    const buf = Buffer.from(candidate);
    return buf.length === stored.length && timingSafeEqual(buf, stored);
  });
}
