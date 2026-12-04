export const instant = false;

import Link from "next/link";
import { LegalLinks } from "@/components/legal";
import { MagicLinkForm } from "@/components/marketplace/MagicLinkForm";
import { AuthSessionProvider } from "@/components/marketplace/AuthSessionProvider";

export default async function PartnerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="portal-page">
      <AuthSessionProvider>
        <MagicLinkForm
          callbackUrl="/partner"
          heading="Partner portal"
          subcopy="Magic-link sign-in for conveyancers and solicitors. Seat must be linked to a subscribed firm."
        />
      </AuthSessionProvider>
      {params.error === "no-firm" ? (
        <p className="lead-error" role="alert">
          That email isn’t linked to a firm seat yet. Ask your firm owner to add
          you, or contact Ryan to provision a firm.
        </p>
      ) : null}
      <p className="portal-fine">
        Buyer? <Link href="/login">Open your inbox</Link>
      </p>
      <LegalLinks className="legal-links legal-links-portal" />
    </div>
  );
}
