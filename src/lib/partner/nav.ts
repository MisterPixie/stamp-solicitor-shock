/** Shared partner portal sidebar links. */
export function partnerNav(base = "/partner") {
  return [
    { href: base, label: "Browse leads" },
    { href: `${base}/billing`, label: "Billing & seats" },
  ];
}
