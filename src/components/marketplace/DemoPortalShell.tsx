import Link from "next/link";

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
          <p className="portal-fine" style={{ margin: 0 }}>
            Demo preview — sample data
          </p>
        </div>
      </aside>
      <main className="portal-main">{children}</main>
    </div>
  );
}
