import type { Metadata } from "next";
import Link from "next/link";
import {
  CALC_LINKS,
  GUIDE_PATHS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Shared ownership staircasing costs explained",
  description:
    "What UK shared owners pay to staircase: share premium, stamp / land tax over 80%, valuation, HA admin, solicitor fees — plus a live staircasing calculator.",
  alternates: {
    canonical: GUIDE_PATHS.staircasing,
  },
  openGraph: {
    title: "Shared ownership staircasing costs explained",
    description:
      "Premium, tax rules under and over 80%, valuation and housing-association fees — then run staircasing mode live.",
    url: `${SITE_URL}${GUIDE_PATHS.staircasing}`,
    type: "article",
  },
};

const COST_LINES = [
  {
    label: "Premium for the extra share",
    detail:
      "Current market value × the percentage you are buying. Often funded by remortgage — it is still equity or cash you need lined up.",
  },
  {
    label: "Stamp / land tax on the step",
    detail:
      "England & Wales stages path: usually £0 while total ownership stays ≤ 80%. Over 80% uses the linked formula. Prior market-value election → usually £0 more tax. Scotland estimates each step on that premium.",
  },
  {
    label: "Valuation & HA admin",
    detail:
      "Housing associations typically require a RICS-style valuation and charge an admin fee for the staircasing paperwork — check your lease.",
  },
  {
    label: "Solicitor & mortgage fees",
    detail:
      "Conveyancing for a staircase step is often lighter than a full purchase, but not free. Remortgage arrangement fees may sit beside it.",
  },
] as const;

const RULES = [
  {
    name: "Under 80% (E&W stages)",
    tax: "Usually £0",
    note: "Paying in stages: further staircasing is relieved while your total share does not exceed 80%. A return may still be needed in some cases.",
  },
  {
    name: "Over 80% / to 100%",
    tax: "Linked formula",
    note: "Tax ≈ land tax on total paid to date × (this premium ÷ total). Final staircasing to freehold can still need a return.",
  },
  {
    name: "Scotland each step",
    tax: "On the premium",
    note: "No statutory 80% relief or market-value election. Estimated on this step’s premium with residential / ADS bands.",
  },
] as const;

const FAQS = [
  {
    q: "Does first-time buyer relief apply when I staircase?",
    a: "No. HMRC guidance is that first-time buyer relief does not apply to staircasing transactions. The calculator uses staircasing rates accordingly.",
  },
  {
    q: "I elected market value on the original grant — do I pay again?",
    a: "In England & Wales, a prior market-value election usually means further staircasing attracts no more stamp / land tax once grant tax was paid. Scotland has no statutory election path.",
  },
  {
    q: "What is the biggest non-tax cost?",
    a: "Often the valuation plus housing-association admin and solicitor fees. Those sit on top of the share premium even when tax is £0.",
  },
  {
    q: "Can I see cost to 100% ownership?",
    a: "Yes. Staircasing mode can project equal steps to 100% with flat market value and the same fee stack each step — useful for planning, not a quote.",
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

export default function UkStaircasingCostsPage() {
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
          <Link href={CALC_LINKS.staircasing} className="seo-nav-cta">
            Staircasing calc
          </Link>
        </nav>

        <header className="seo-hero">
          <p className="brand">Stamp + Solicitor Shock</p>
          <h1 className="seo-hero-title">
            Staircasing costs: premium, tax, valuation and HA fees
          </h1>
          <p className="seo-hero-sub">
            Buying the next slice of a shared-ownership home is not just “more
            deposit.” This guide maps the cash for the step — then opens the
            calculator in staircasing mode.
          </p>
          <div className="seo-hero-actions">
            <Link href={CALC_LINKS.staircasing} className="seo-btn-primary">
              Calculate my staircasing step
            </Link>
            <a href="#stair-stack" className="seo-btn-ghost">
              See what&apos;s in the stack
            </a>
          </div>
        </header>

        <section
          className="seo-visual"
          aria-label="Example staircasing cost stack"
        >
          <div className="seo-visual-plane">
            <p className="seo-visual-kicker">Example · 40% → 50%</p>
            <p className="seo-visual-total">£36,400</p>
            <p className="seo-visual-caption">
              Illustrative cash for a mid-market 10% step under 80% in England —
              premium + fees, with tax often £0 on the stages path.
            </p>
            <ul className="seo-visual-rows">
              <li>
                <span>Share premium</span>
                <strong>£35,000</strong>
              </li>
              <li>
                <span>Stamp / land tax</span>
                <strong>£0</strong>
              </li>
              <li>
                <span>Valuation &amp; HA admin</span>
                <strong>£650</strong>
              </li>
              <li>
                <span>Solicitor &amp; mortgage fees</span>
                <strong>£750</strong>
              </li>
            </ul>
          </div>
        </section>

        <section id="stair-stack" className="seo-section">
          <h2>What a staircasing step usually costs</h2>
          <p className="seo-lede">
            One job for this section: name every line beside the premium so a
            “small” step does not blow the remortgage headroom.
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
          <h2>Tax rules that change the bill</h2>
          <p className="seo-lede">
            Nation and how you paid on the original grant decide whether this
            step is mostly fees — or fees plus linked tax.
          </p>
          <div className="seo-nation-list">
            {RULES.map((r) => (
              <article key={r.name} className="seo-nation">
                <p className="seo-nation-tax">{r.tax}</p>
                <h3>{r.name}</h3>
                <p>{r.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="seo-section seo-cta-band">
          <h2>Model your next share in staircasing mode</h2>
          <p>
            Current %, target %, market value, prior election and the
            staircasing fee stack — opens the calculator already in staircasing
            mode.
          </p>
          <Link href={CALC_LINKS.staircasing} className="seo-btn-primary">
            Open staircasing calculator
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
            Still comparing the original grant, or need the wider day-one stack?
          </p>
          <ul className="seo-related">
            <li>
              <Link href={GUIDE_PATHS.sharedOwnership}>
                Shared ownership stamp duty &amp; costs
              </Link>
            </li>
            <li>
              <Link href={GUIDE_PATHS.buyingCosts}>
                UK stamp duty &amp; buying costs
              </Link>
            </li>
          </ul>
        </section>

        <footer className="seo-footer">
          <p>
            Estimates only — not tax or legal advice. Confirm with your housing
            association and conveyancer before you instruct.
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
