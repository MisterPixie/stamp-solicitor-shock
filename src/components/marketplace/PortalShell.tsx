import Link from "next/link";
import { signOut } from "@/lib/auth";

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
          Stamp + Solicitor Shock
        </Link>
        <p className="portal-nav-label">{title}</p>
        <nav>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="portal-nav-link">
              {item.label}
            </Link>
          ))}
        </nav>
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
