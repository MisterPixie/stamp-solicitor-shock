import Link from "next/link";
import { LEGAL_COMPANY, LEGAL_NAV } from "@/lib/legal";
import { GUIDE_PATHS, SITE_NAME } from "@/lib/site";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={compact ? "site-footer site-footer-compact" : "site-footer"}>
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link href="/" className="site-footer-name">
            {SITE_NAME}
          </Link>
          {!compact ? (
            <p className="site-footer-tag">
              UK day-one cash estimates — not tax or legal advice.
            </p>
          ) : null}
        </div>

        <nav className="site-footer-nav" aria-label="Legal and guides">
          <div className="site-footer-col">
            <p className="site-footer-heading">Legal</p>
            <ul>
              {LEGAL_NAV.map((item) => (
                <li key={item.id}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          {!compact ? (
            <div className="site-footer-col">
              <p className="site-footer-heading">Guides</p>
              <ul>
                <li>
                  <Link href={GUIDE_PATHS.buyingCosts}>Buying costs</Link>
                </li>
                <li>
                  <Link href={GUIDE_PATHS.sharedOwnership}>Shared ownership</Link>
                </li>
                <li>
                  <Link href={GUIDE_PATHS.staircasing}>Staircasing</Link>
                </li>
              </ul>
            </div>
          ) : null}
        </nav>

        <p className="site-footer-contact">
          Contact: {LEGAL_COMPANY.contactEmail} · {LEGAL_COMPANY.projectContact}
        </p>
      </div>
    </footer>
  );
}
