export const instant = false;

import Link from "next/link";
import { LegalLinks } from "@/components/legal";
import { MagicLinkForm } from "@/components/marketplace/MagicLinkForm";
import { AuthSessionProvider } from "@/components/marketplace/AuthSessionProvider";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; verify?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl || "/inbox";

  return (
    <div className="portal-page">
      <AuthSessionProvider>
        {params.verify === "1" ? (
          <div className="portal-card" role="status">
            <h1 className="portal-title">Check your email</h1>
            <p className="portal-copy">
              A magic link is on its way. Open it on this device to continue.
            </p>
          </div>
        ) : (
          <MagicLinkForm
            callbackUrl={callbackUrl}
            heading="Buyer inbox"
            subcopy="Enter the email you used on your quote request. We’ll email a magic link — no password."
          />
        )}
      </AuthSessionProvider>
      <p className="portal-fine">
        Partner firm? <Link href="/partner/login">Sign in here</Link>
      </p>
      <LegalLinks className="legal-links legal-links-portal" />
    </div>
  );
}
