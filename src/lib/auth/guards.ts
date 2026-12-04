import { redirect } from "next/navigation";
import { auth } from "./config";
import { getFirmForUser } from "@/lib/billing/subscription";
import { isFirmApproved } from "@/lib/firm-verification/status";

export async function requireBuyerSession(callbackUrl = "/inbox") {
  const session = await auth();
  if (!session?.user?.email) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return session;
}

export async function requirePartnerSession() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/partner/login");
  }
  const membership = await getFirmForUser(session.user.id);
  if (!membership) {
    redirect("/partner/apply");
  }
  return { session, ...membership };
}

/** Partner session that must already be verification-approved. */
export async function requireApprovedPartnerSession() {
  const result = await requirePartnerSession();
  if (!isFirmApproved(result.firm.verificationStatus)) {
    redirect("/partner/pending");
  }
  return result;
}
