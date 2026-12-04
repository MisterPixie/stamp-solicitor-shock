import Link from "next/link";
import { LEGAL_NAV } from "@/lib/legal";

/** Compact inline links for footers, lead CTAs, and auth screens. */
export function LegalLinks({
  className = "legal-links",
  separator = "·",
}: {
  className?: string;
  separator?: string;
}) {
  return (
    <nav className={className} aria-label="Legal">
      {LEGAL_NAV.map((item, index) => (
        <span key={item.id} className="legal-links-item">
          {index > 0 ? (
            <span className="legal-links-sep" aria-hidden="true">
              {separator}
            </span>
          ) : null}
          <Link href={item.href}>{item.shortLabel}</Link>
        </span>
      ))}
    </nav>
  );
}
