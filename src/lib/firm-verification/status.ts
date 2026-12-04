import type { FirmVerificationStatus } from "@/db/schema/firms";

export function isFirmApproved(
  status: FirmVerificationStatus | string | null | undefined,
): boolean {
  return status === "approved";
}

export function isFirmPending(
  status: FirmVerificationStatus | string | null | undefined,
): boolean {
  return !status || status === "pending";
}

export function isFirmRejected(
  status: FirmVerificationStatus | string | null | undefined,
): boolean {
  return status === "rejected";
}
