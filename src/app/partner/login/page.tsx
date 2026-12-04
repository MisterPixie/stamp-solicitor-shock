export const instant = false;

import Link from "next/link";
import { LegalLinks } from "@/components/legal";
import { MagicLinkForm } from "@/components/marketplace/MagicLinkForm";
import { AuthSessionProvider } from "@/components/marketplace/AuthSessionProvider";

export default async function PartnerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; applied?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="portal-page">
      <AuthSessionProvider>
        <MagicLinkForm
          callbackUrl="/partner"
          heading="Partner portal"
          subcopy="Magic-link sign-in for verified conveyancers and solicitors. New firms must apply first — access stays pending until Ryan verifies you."
        />
      </AuthSessionProvider>
      {params.applied === "1" ? (
        <p className="lead-success-copy" role="status">
          Application submitted. Sign in with your work email to track
          verification.
        </p>
      ) : null}
      {params.error === "no-firm" ? (
        <p className="lead-error" role="alert">
          That email isn’t linked to a firm yet.{" "}
          <Link href="/partner/apply">Apply as a new firm</Link>, or ask your
          firm owner to invite you after verification.
        </p>
      ) : null}
      <p className="portal-fine">
        New firm? <Link href="/partner/apply">Apply for verification</Link>
        {" · "}
        Buyer? <Link href="/login">Open your inbox</Link>
      </p>
      <LegalLinks className="legal-links legal-links-portal" />
    </div>
  );
}
