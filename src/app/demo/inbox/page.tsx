import { DemoPortalShell } from "@/components/marketplace/DemoPortalShell";
import { BuyerInboxList } from "@/components/inbox/BuyerInboxList";
import { DEMO_BUYER_EMAIL, demoInboxItems } from "@/lib/demo/sample-data";

export const metadata = {
  title: "Demo · Buyer inbox",
  robots: { index: false, follow: false },
};

/** Visual preview of buyer contact-request inbox — no Neon/Auth required. */
export default function DemoInboxPage() {
  return (
    <DemoPortalShell
      title="Buyer inbox"
      email={DEMO_BUYER_EMAIL}
      nav={[
        { href: "/demo/inbox", label: "Contact requests" },
        { href: "/demo/account/data", label: "Your data" },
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

      <BuyerInboxList items={demoInboxItems} />
    </DemoPortalShell>
  );
}
