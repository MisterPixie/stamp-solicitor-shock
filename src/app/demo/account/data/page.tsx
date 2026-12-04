import Link from "next/link";
import { DemoPortalShell } from "@/components/marketplace/DemoPortalShell";
import { DataRightsPanel } from "@/components/account/DataRightsPanel";
import { DEMO_BUYER_EMAIL } from "@/lib/demo/sample-data";

export default function DemoAccountDataPage() {
  return (
    <DemoPortalShell
      title="Your data (demo)"
      email={DEMO_BUYER_EMAIL}
      nav={[
        { href: "/demo/inbox", label: "Contact requests" },
        { href: "/demo/account/data", label: "Your data" },
        { href: "/gdpr", label: "GDPR policy" },
        { href: "/", label: "Calculator" },
      ]}
    >
      <header className="portal-header">
        <h1>Your data</h1>
        <p>
          Preview of buyer self-serve data rights. Live actions need a magic-link
          session — see{" "}
          <Link href="/gdpr">GDPR &amp; Data Rights</Link>.
        </p>
      </header>

      <DataRightsPanel
        email={DEMO_BUYER_EMAIL}
        demo
        erasure={{
          deletionRequestedAt: null,
          pendingErasure: null,
          scheduledLeads: 0,
          totalLeads: 2,
        }}
      />
    </DemoPortalShell>
  );
}
