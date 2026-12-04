import Link from "next/link";
import { PortalNavLinks } from "@/components/marketplace/PortalNavLinks";
import { SITE_NAME } from "@/lib/site";

/** Presentational shell for demo routes — no Auth.js signOut. */
export function DemoPortalShell({
  title,
  nav,
  children,
  email,
}: {
  title: string;
  nav: { href: string; label: string }[];
  children: React.ReactNode;
  email?: string | null;
}) {
  return (
    <div className="portal-shell">
      <aside className="portal-nav">
        <Link href="/" className="portal-brand">
          {SITE_NAME}
        </Link>
        <p className="portal-nav-label">{title}</p>
        <PortalNavLinks nav={nav} />
        <div className="portal-nav-foot">
          {email ? <p className="portal-email">{email}</p> : null}
          <p className="portal-demo-badge">Demo preview — sample data</p>
        </div>
      </aside>
      <main className="portal-main">{children}</main>
    </div>
  );
}
