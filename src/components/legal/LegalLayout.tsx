import Link from "next/link";
import {
  LEGAL_DISCLAIMER_BANNER,
  LEGAL_NAV,
  type LegalDocId,
} from "@/lib/legal";
import { SITE_NAME } from "@/lib/site";

export function LegalLayout({
  activeId,
  children,
}: {
  activeId: LegalDocId;
  children: React.ReactNode;
}) {
  return (
    <main className="legal-page">
      <div className="legal-shell">
        <nav className="legal-topnav" aria-label="Site">
          <Link href="/" className="legal-brand">
            {SITE_NAME}
          </Link>
          <Link href="/#calculator" className="legal-topnav-cta">
            Open calculator
          </Link>
        </nav>

        <aside className="legal-banner" role="note">
          {LEGAL_DISCLAIMER_BANNER}
        </aside>

        <div className="legal-layout">
          <nav className="legal-sidenav" aria-label="Legal documents">
            <p className="legal-sidenav-label">Policies</p>
            <ul>
              {LEGAL_NAV.map((item) => {
                const active = item.id === activeId;
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className={
                        active
                          ? "legal-sidenav-link active"
                          : "legal-sidenav-link"
                      }
                      aria-current={active ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="legal-main">{children}</div>
        </div>
      </div>
    </main>
  );
}
