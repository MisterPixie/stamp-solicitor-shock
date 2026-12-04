import type { Metadata } from "next";
import Link from "next/link";
import {
  CALC_LINKS,
  GUIDE_PATHS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Shared ownership stamp duty & buying costs",
  description:
    "How UK shared ownership stamp duty works: stages vs market-value election, Scotland LBTT on the share premium, day-one cash on the share, and a live calculator link.",
  alternates: {
    canonical: GUIDE_PATHS.sharedOwnership,
  },
  openGraph: {
    title: "Shared ownership stamp duty & buying costs",
    description:
      "Stages or election, share-premium tax, deposit on the share, and the fee stack shared owners actually need day-one.",
    url: `${SITE_URL}${GUIDE_PATHS.sharedOwnership}`,
    type: "article",
  },
};

const COST_LINES = [
  {
    label: "Tax on the share (or full MV)",
    detail:
      "Stages path: SDLT / LTT on the initial share premium. Market-value election: tax full value once. Scotland: LBTT on the share premium only — no statutory election.",
  },
  {
    label: "Deposit on the share price",
    detail:
      "Your deposit % usually applies to the share you are buying, not the full market value — that changes how much cash leaves the account on completion.",
  },
  {
    label: "Solicitor, searches & survey",
    detail:
      "Shared-ownership leases still need conveyancing, searches and a survey. Budget them beside the tax, not after it.",
  },
  {
    label: "Later staircasing (not in day-one)",
    detail:
      "Stages deals can attract more tax when you buy further shares — especially over 80% in England & Wales. Model that in staircasing mode.",
  },
] as const;

const METHODS = [
  {
    name: "Pay in stages",
    tax: "Share premium",
    note: "England & Wales: tax the initial share now. Staircasing later may add more once you cross key thresholds.",
  },
  {
    name: "Market-value election",
    tax: "Full MV once",
    note: "England & Wales: one-off tax on full market value; further staircasing is usually settled. Scotland has no statutory MV election.",
  },
  {
    name: "Scotland path",
    tax: "LBTT premium",
    note: "LBTT on the share premium only. Shared equity schemes (e.g. LIFT) are different and not modelled here.",
  },
] as const;

const FAQS = [
  {
    q: "Is stamp duty charged on the full property value?",
    a: "Only if you elect market-value treatment (England & Wales). On the stages path, initial tax is estimated on the share premium. Scotland always looks at the share premium for LBTT in this calculator.",
  },
  {
    q: "Does first-time buyer relief apply to shared ownership?",
    a: "In England & NI, first-time buyer relief eligibility for shared ownership is tested against full market value (up to the published cap), while stages tax is still charged on the premium. Check the live calculator for your price and nation.",
  },
  {
    q: "What cash do I need beyond the mortgage?",
    a: "Day-one cash is typically deposit on the share + stamp / land tax + solicitor, searches, survey, mortgage fees and buffers. The calculator totals that stack for shared ownership.",
  },
  {
    q: "Where do staircasing costs fit?",
    a: "Staircasing is a later purchase of more shares. England & Wales can relieve steps under 80% on the stages path; over 80% uses a linked formula. Use the staircasing guide and calculator mode for that step.",
  },
] as const;

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function UkSharedOwnershipStampDutyCostsPage() {
  return (
    <main className="seo-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="seo-shell">
        <nav className="seo-nav" aria-label="Site">
          <Link href="/" className="seo-nav-brand">
            {SITE_NAME}
          </Link>
          <Link href={CALC_LINKS.sharedOwnership} className="seo-nav-cta">
            Shared ownership calc
          </Link>
        </nav>

        <header className="seo-hero">
          <p className="brand">Stamp + Solicitor Shock</p>
          <h1 className="seo-hero-title">
            Shared ownership stamp duty and the cash beside the share
          </h1>
          <p className="seo-hero-sub">
            Buying a percentage of a home changes the tax base, the deposit and
            what shows up later when you staircase. This guide maps the stack —
            then opens the calculator in shared-ownership mode.
          </p>
          <div className="seo-hero-actions">
            <Link
              href={CALC_LINKS.sharedOwnership}
              className="seo-btn-primary"
            >
              Calculate shared ownership costs
            </Link>
            <a href="#so-stack" className="seo-btn-ghost">
              See what&apos;s in the stack
            </a>
          </div>
        </header>

        <section
          className="seo-visual"
          aria-label="Example shared ownership cost stack"
        >
          <div className="seo-visual-plane">
            <p className="seo-visual-kicker">Example · 40% share</p>
            <p className="seo-visual-total">£12,850</p>
            <p className="seo-visual-caption">
              Illustrative day-one cash beyond the mortgage on a mid-market
              shared-ownership grant — tax + fees + buffers, not including
              deposit.
            </p>
            <ul className="seo-visual-rows">
              <li>
                <span>Stamp / land tax (share premium)</span>
                <strong>£4,200</strong>
              </li>
              <li>
                <span>Solicitor &amp; searches</span>
                <strong>£2,100</strong>
              </li>
              <li>
                <span>Survey &amp; mortgage fees</span>
                <strong>£1,650</strong>
              </li>
              <li>
                <span>Removals &amp; buffer</span>
                <strong>£4,900</strong>
              </li>
            </ul>
          </div>
        </section>

        <section id="so-stack" className="seo-section">
          <h2>What shared owners usually need day-one</h2>
          <p className="seo-lede">
            One job for this section: separate share tax from the fee stack so
            the completion figure stops being a surprise.
          </p>
          <ol className="seo-stack-list">
            {COST_LINES.map((item) => (
              <li key={item.label}>
                <h3>{item.label}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="seo-section">
          <h2>Stages, election, or Scotland</h2>
          <p className="seo-lede">
            The tax method you pick on grant changes both the bill now and what
            staircasing may cost later.
          </p>
          <div className="seo-nation-list">
            {METHODS.map((m) => (
              <article key={m.name} className="seo-nation">
                <p className="seo-nation-tax">{m.tax}</p>
                <h3>{m.name}</h3>
                <p>{m.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="seo-section seo-cta-band">
          <h2>Run shared ownership numbers live</h2>
          <p>
            Price, share %, stages vs election, nation and the fee stack —
            opens the calculator already in shared-ownership buying mode.
          </p>
          <Link href={CALC_LINKS.sharedOwnership} className="seo-btn-primary">
            Open shared ownership calculator
          </Link>
        </section>

        <section className="seo-section" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Common questions</h2>
          <div className="seo-faq">
            {FAQS.map((item) => (
              <details key={item.q} className="seo-faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="seo-section">
          <h2>Related guides</h2>
          <p className="seo-lede">
            Keep going if you are comparing a full purchase or planning the next
            share.
          </p>
          <ul className="seo-related">
            <li>
              <Link href={GUIDE_PATHS.buyingCosts}>
                UK stamp duty &amp; buying costs
              </Link>
            </li>
            <li>
              <Link href={GUIDE_PATHS.staircasing}>
                Staircasing costs explained
              </Link>
            </li>
          </ul>
        </section>

        <footer className="seo-footer">
          <p>
            Estimates only — not tax or legal advice. Confirm with a conveyancer
            before you exchange or elect.
          </p>
          <p className="seo-footer-legal">
            <Link href="/terms">Terms</Link>
            {" · "}
            <Link href="/privacy">Privacy</Link>
            {" · "}
            <Link href="/acceptable-use">Acceptable use</Link>
          </p>
          <Link href="/">Back to {SITE_NAME}</Link>
        </footer>
      </div>
    </main>
  );
}
