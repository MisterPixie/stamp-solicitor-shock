import type { Metadata } from "next";
import Link from "next/link";
import {
  CALC_LINKS,
  GUIDE_PATHS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "UK stamp duty & buying costs explained",
  description:
    "What UK buyers actually need in cash on completion: stamp duty (SDLT), Scotland LBTT, Wales LTT, solicitor fees, surveys and the buffers people forget — then run the live calculator.",
  alternates: {
    canonical: GUIDE_PATHS.buyingCosts,
  },
  openGraph: {
    title: "UK stamp duty & buying costs explained",
    description:
      "Day-one cash beyond the mortgage: tax, conveyancing, survey and buffers for England, Scotland and Wales.",
    url: `${SITE_URL}${GUIDE_PATHS.buyingCosts}`,
    type: "article",
  },
};

const COST_LINES = [
  {
    label: "Stamp / land tax",
    detail: "SDLT in England & NI, LBTT in Scotland, LTT in Wales — with first-time and additional-property rates.",
  },
  {
    label: "Solicitor & searches",
    detail: "Conveyancing fees plus local searches that land before exchange.",
  },
  {
    label: "Survey & mortgage fees",
    detail: "Level 2 or 3 surveys, valuation, and arrangement fees you may or may not roll into the loan.",
  },
  {
    label: "Removals & buffers",
    detail: "Moving costs, auction deposits, furniture and the quiet extras that blow a tight cash plan.",
  },
] as const;

const NATIONS = [
  {
    name: "England & Northern Ireland",
    tax: "SDLT",
    note: "Residential bands from April 2025, first-time buyer relief, and higher rates on additional dwellings.",
  },
  {
    name: "Scotland",
    tax: "LBTT",
    note: "Different nil-rate bands plus Additional Dwelling Supplement (ADS) where it applies.",
  },
  {
    name: "Wales",
    tax: "LTT",
    note: "Main and higher residential rates — not the same thresholds as SDLT.",
  },
] as const;

const FAQS = [
  {
    q: "Is stamp duty the same as day-one cash?",
    a: "No. Stamp / land tax is often the largest line, but solicitor fees, searches, survey, mortgage fees and removals sit on top. Day-one cash is the stack you need available when the deal completes — usually in addition to your deposit.",
  },
  {
    q: "Do first-time buyers pay stamp duty?",
    a: "In England & NI, first-time buyer relief can reduce or remove SDLT on qualifying purchases up to the published thresholds. Scotland and Wales use their own reliefs and bands. Always check the live calculator for your price and nation.",
  },
  {
    q: "What about shared ownership or staircasing?",
    a: "Shared ownership can tax the share premium (stages) or full market value (election). Staircasing has its own rules — including England/Wales relief under 80%. See the shared ownership and staircasing guides, or open those calculator modes directly.",
  },
  {
    q: "Is this tax or legal advice?",
    a: "No. Figures are estimates for planning. Confirm with a conveyancer and, where needed, a tax adviser before you exchange.",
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

export default function UkStampDutyBuyingCostsPage() {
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
          <Link href={CALC_LINKS.home} className="seo-nav-cta">
            Open calculator
          </Link>
        </nav>

        <header className="seo-hero">
          <p className="brand">Stamp + Solicitor Shock</p>
          <h1 className="seo-hero-title">
            UK stamp duty and the buying costs that sit beside it
          </h1>
          <p className="seo-hero-sub">
            Stamp duty is rarely the whole bill. This guide maps the day-one
            cash UK buyers need — then drops you into a live calculator for
            England, Scotland and Wales.
          </p>
          <div className="seo-hero-actions">
            <Link href={CALC_LINKS.home} className="seo-btn-primary">
              Calculate my day-one cash
            </Link>
            <a href="#cost-stack" className="seo-btn-ghost">
              See what&apos;s in the stack
            </a>
          </div>
        </header>

        <section
          className="seo-visual"
          aria-label="Example day-one cost stack"
        >
          <div className="seo-visual-plane">
            <p className="seo-visual-kicker">Example stack</p>
            <p className="seo-visual-total">£18,400</p>
            <p className="seo-visual-caption">
              Illustrative day-one cash on a mid-market purchase — tax + fees +
              buffers, not including deposit.
            </p>
            <ul className="seo-visual-rows">
              <li>
                <span>Stamp / land tax</span>
                <strong>£9,500</strong>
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
                <strong>£5,150</strong>
              </li>
            </ul>
          </div>
        </section>

        <section id="cost-stack" className="seo-section">
          <h2>What day-one cash usually includes</h2>
          <p className="seo-lede">
            One job for this section: name the lines that sit next to stamp
            duty so the total stops being a surprise.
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
          <h2>Three nations, three tax regimes</h2>
          <p className="seo-lede">
            Buying in Cardiff is not the same tax problem as buying in Leeds or
            Glasgow. Pick the nation in the calculator and the rates follow.
          </p>
          <div className="seo-nation-list">
            {NATIONS.map((n) => (
              <article key={n.tax} className="seo-nation">
                <p className="seo-nation-tax">{n.tax}</p>
                <h3>{n.name}</h3>
                <p>{n.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="seo-section seo-cta-band">
          <h2>Run your numbers in under a minute</h2>
          <p>
            Price, nation, buyer type, deposit and the fee stack — live totals
            for standard purchases, shared ownership, Right to Buy, auction and
            staircasing.
          </p>
          <Link href={CALC_LINKS.home} className="seo-btn-primary">
            Launch the calculator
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
            Dig into shared ownership grant tax or the next staircasing step.
          </p>
          <ul className="seo-related">
            <li>
              <Link href={GUIDE_PATHS.sharedOwnership}>
                Shared ownership stamp duty &amp; costs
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
            Estimates only — not tax or legal advice. Rates checked for this
            product build; confirm before you exchange.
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
