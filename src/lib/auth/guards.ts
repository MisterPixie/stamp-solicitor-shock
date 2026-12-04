import { redirect } from "next/navigation";
import { auth } from "./config";
import { getFirmForUser } from "@/lib/billing/subscription";

export async function requireBuyerSession() {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/login?callbackUrl=/inbox");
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
    redirect("/partner/login?error=no-firm");
  }
  return { session, ...membership };
}
