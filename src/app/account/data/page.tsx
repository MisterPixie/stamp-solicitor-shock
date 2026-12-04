export const instant = false;

import Link from "next/link";
import { requireBuyerSession } from "@/lib/auth/guards";
import { getBuyerErasureState } from "@/lib/gdpr";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { DataRightsPanel } from "@/components/account/DataRightsPanel";

export default async function AccountDataPage() {
  const session = await requireBuyerSession("/account/data");
  const erasure = await getBuyerErasureState({
    userId: session.user.id,
    email: session.user.email!,
  });

  return (
    <PortalShell
      title="Your data"
      email={session.user.email}
      nav={[
        { href: "/inbox", label: "Contact requests" },
        { href: "/account/data", label: "Your data" },
        { href: "/gdpr", label: "GDPR policy" },
        { href: "/", label: "Calculator" },
      ]}
    >
      <header className="portal-header">
        <h1>Your data</h1>
        <p>
          Download a copy of what we hold about you, or request deletion under
          UK GDPR. Full policy:{" "}
          <Link href="/gdpr">GDPR &amp; Data Rights</Link>.
        </p>
      </header>

      <DataRightsPanel
        email={session.user.email!}
        erasure={{
          deletionRequestedAt:
            erasure.deletionRequestedAt?.toISOString() ?? null,
          pendingErasure: erasure.pendingErasure
            ? {
                id: erasure.pendingErasure.id,
                status: erasure.pendingErasure.status,
                createdAt: erasure.pendingErasure.createdAt.toISOString(),
                notes: erasure.pendingErasure.notes,
              }
            : null,
          scheduledLeads: erasure.scheduledLeads,
          totalLeads: erasure.totalLeads,
        }}
      />
    </PortalShell>
  );
}
