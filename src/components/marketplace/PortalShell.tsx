import Link from "next/link";
import { signOut } from "@/lib/auth";
import { PortalNavLinks } from "@/components/marketplace/PortalNavLinks";
import { SITE_NAME } from "@/lib/site";

export function PortalShell({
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
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button type="submit" className="btn ghost">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="portal-main">{children}</main>
    </div>
  );
}
