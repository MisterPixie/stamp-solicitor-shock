"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function isNavActive(pathname: string, href: string, allHrefs: string[]) {
  const matches = allHrefs.filter(
    (h) => pathname === h || pathname.startsWith(`${h}/`),
  );
  if (!matches.length) return false;
  const best = matches.reduce((a, b) => (a.length >= b.length ? a : b));
  return best === href;
}

export function PortalNavLinks({
  nav,
}: {
  nav: { href: string; label: string }[];
}) {
  const pathname = usePathname();
  const hrefs = nav.map((item) => item.href);

  return (
    <nav>
      {nav.map((item) => {
        const active = isNavActive(pathname, item.href, hrefs);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              active ? "portal-nav-link portal-nav-link-active" : "portal-nav-link"
            }
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
