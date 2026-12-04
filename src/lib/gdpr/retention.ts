/** Documented retention exceptions shown in UI + applied as erase notes. */

export const ERASURE_RETENTION_EXCEPTIONS = [
  {
    id: "billing",
    title: "Billing and tax records",
    detail:
      "Partner firm Stripe customer / subscription identifiers and invoice metadata may be kept for UK accounting and tax periods (often up to 6 years).",
  },
  {
    id: "legal",
    title: "Legal claims and disputes",
    detail:
      "We may retain limited records needed to establish, exercise, or defend legal claims, or to meet a regulatory request.",
  },
  {
    id: "security",
    title: "Security and abuse logs",
    detail:
      "Short-lived server and auth logs may rotate out on a delayed schedule after your erasure request is processed.",
  },
  {
    id: "partners",
    title: "Approved firm introductions",
    detail:
      "If you already approved a firm, that firm may keep a copy under its own privacy notice. We will stop sharing new contact details and schedule purge of our marketplace copy.",
  },
] as const;

export const ERASURE_SCHEDULE_DAYS = 30;

export function erasureNotesSummary(): string {
  return [
    `Marketplace lead PII scheduled for purge within ~${ERASURE_SCHEDULE_DAYS} days.`,
    "Retention exceptions may apply: billing/tax, legal claims, security logs, and copies already held by approved partner firms.",
  ].join(" ");
}
