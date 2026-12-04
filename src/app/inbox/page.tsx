export const instant = false;

import Link from "next/link";
import { requireBuyerSession } from "@/lib/auth/guards";
import { listBuyerInbox } from "@/lib/marketplace";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { BuyerInboxList } from "@/components/inbox/BuyerInboxList";

export default async function InboxPage() {
  const session = await requireBuyerSession();
  const items = await listBuyerInbox({
    userId: session.user.id,
    email: session.user.email!,
  });

  return (
    <PortalShell
      title="Buyer inbox"
      email={session.user.email}
      nav={[
        { href: "/inbox", label: "Contact requests" },
        { href: "/account/data", label: "Your data" },
        { href: "/", label: "Calculator" },
      ]}
    >
      <header className="portal-header">
        <h1>Contact requests</h1>
        <p>
          Solicitors and conveyancers who asked to reach you. Approve reveals
          your email / phone to that firm only.
        </p>
      </header>

      {items.length === 0 ? (
        <div className="portal-empty">
          <p>No quote leads yet.</p>
          <Link href="/" className="btn primary">
            Run the calculator
          </Link>
        </div>
      ) : (
        <BuyerInboxList items={items} />
      )}
    </PortalShell>
  );
}
