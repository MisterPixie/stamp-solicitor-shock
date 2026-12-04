import { LEGAL_COMPANY } from "./company";
import { SITE_NAME } from "@/lib/site";
import { LEGAL_PATHS } from "./paths";
import {
  callout,
  link,
  p,
  ul,
  type LegalDocumentMeta,
} from "./types";

const c = LEGAL_COMPANY;

export const TERMS_DOC: LegalDocumentMeta = {
  id: "terms",
  title: "Terms of Service",
  summary: `The rules for using ${SITE_NAME}: calculator estimates, lead marketplace, partner seats, and billing.`,
  path: LEGAL_PATHS.terms,
  effectiveDate: "4 December 2026",
  sections: [
    {
      id: "about",
      title: "1. Who we are",
      blocks: [
        p(
          "These Terms of Service (“Terms”) govern your use of ",
          c.productName,
          " (the “Service”), available at ",
          link(c.siteUrl, c.siteUrl.replace(/^https?:\/\//, "")),
          ".",
        ),
        p(
          "The Service is operated by ",
          c.operatorName,
          ", trading as ",
          c.tradingAs,
          ". ",
          c.registeredAddress,
          ". ",
          c.companyNumber,
          ".",
        ),
        p(
          "Questions about these Terms: ",
          c.contactEmail,
          " (attn: ",
          c.projectContact,
          ").",
        ),
        callout(
          "Draft only — not solicitor-reviewed legal advice. Operator details come from LEGAL_ENTITY_NAME / LEGAL_ADDRESS / LEGAL_CONTACT_EMAIL (see .env.example). Obtain a lawyer’s review before commercial reliance.",
        ),
      ],
    },
    {
      id: "acceptance",
      title: "2. Acceptance",
      blocks: [
        p(
          "By accessing or using the Service — including the calculator, submitting a lead, signing in with a magic link, or creating a partner firm account — you agree to these Terms and our ",
          link(LEGAL_PATHS.privacy, "Privacy Policy"),
          " and ",
          link(LEGAL_PATHS.acceptableUse, "Acceptable Use Policy"),
          ".",
        ),
        p(
          "If you use the Service on behalf of a firm or organisation, you confirm you have authority to bind that organisation.",
        ),
      ],
    },
    {
      id: "estimates",
      title: "3. Calculator estimates are not advice",
      blocks: [
        p(
          "The stamp duty / land tax and day-one cash figures shown by the Service are estimates for planning and illustration only. They are not tax advice, legal advice, mortgage advice, or a conveyancing quote.",
        ),
        ul(
          [
            "Rates, reliefs, and thresholds change. Confirm figures with a qualified solicitor, conveyancer, or tax adviser before you exchange or complete.",
          ],
          [
            "Scenario defaults (fees, surveys, buffers) are editable assumptions, not market quotes for your deal.",
          ],
          [
            "We do not create a solicitor–client, broker–client, or fiduciary relationship by letting you run calculations or share a scenario link.",
          ],
        ),
        p(
          "Where we introduce you to partner firms, we do not arrange mortgages or give regulated mortgage advice. Mortgage advice in the UK may only be given by firms authorised by the Financial Conduct Authority (FCA).",
        ),
      ],
    },
    {
      id: "marketplace",
      title: "4. Anonymised lead marketplace",
      blocks: [
        p(
          "Buyers may list a deal in our anonymised lead marketplace. Partner firms see deal context (for example postcode area, interest type, and attached calculator summary) without your email or phone until you approve a contact request.",
        ),
        ul(
          [
            "Listing a lead does not guarantee quotes, introductions, or responses.",
          ],
          [
            "You control contact reveal: each firm’s request appears in your buyer inbox; contact details are shared only after you approve that firm.",
          ],
          [
            "You may decline requests. Declining or ignoring a request does not by itself delete your listing — see the Privacy Policy for retention.",
          ],
          [
            "Partner firms must use revealed contact details only to quote or discuss the listed deal in line with the Acceptable Use Policy.",
          ],
        ),
      ],
    },
    {
      id: "auth",
      title: "5. Magic-link authentication",
      blocks: [
        p(
          "Buyer inbox and partner portal access use passwordless magic links sent by email. Anyone with access to that inbox can use a valid link. Keep your email account secure and do not forward live magic links.",
        ),
        p(
          "Magic links expire (typically within 24 hours). We may invalidate sessions or refuse access if we suspect misuse or account compromise.",
        ),
      ],
    },
    {
      id: "partners",
      title: "6. Partner firm accounts and seats",
      blocks: [
        p(
          "Conveyancers, solicitors, and other authorised partner firms may hold a firm account with billed seats. Seat holders can browse anonymised leads and request contact where the product allows.",
        ),
        ul(
          [
            "Firm owners are responsible for inviting only authorised staff and removing seats promptly when people leave.",
          ],
          [
            "Seat access is personal to the linked email; sharing login links between unlicensed users is not allowed.",
          ],
          [
            "We may suspend a firm or seat for breach of these Terms, non-payment, or Acceptable Use violations.",
          ],
        ),
      ],
    },
    {
      id: "billing",
      title: "7. Stripe billing and seats",
      blocks: [
        p(
          "Partner subscriptions and additional seats are billed through Stripe. Prices shown in-product (or configured via environment) are exclusive of any applicable VAT unless stated otherwise.",
        ),
        ul(
          [
            "Payment is processed by Stripe; we do not store full card numbers on our servers.",
          ],
          [
            "Subscriptions renew until cancelled via the Stripe customer portal or as otherwise provided in the partner billing UI.",
          ],
          [
            "Failed payments may lead to suspension of marketplace access until the account is brought current.",
          ],
          [
            "Refunds are considered case-by-case; statutory rights for UK consumers (where applicable) are not affected.",
          ],
        ),
      ],
    },
    {
      id: "ip",
      title: "8. Intellectual property",
      blocks: [
        p(
          "The Service, including branding, layout, calculator logic, and copy, is owned by us or our licensors. You receive a limited, revocable licence to use the Service for its intended purpose. You may not scrape, reverse engineer, or resell the Service except as permitted by law.",
        ),
      ],
    },
    {
      id: "liability",
      title: "9. Limitation of liability",
      blocks: [
        p(
          "Nothing in these Terms excludes or limits liability for death or personal injury caused by negligence, fraud, or any other liability that cannot be limited under ",
          c.governingLaw,
          ".",
        ),
        p(
          "Subject to the above, to the fullest extent permitted by law:",
        ),
        ul(
          [
            "The Service and all estimates are provided “as is” without warranties of accuracy, completeness, or fitness for a particular purchase decision.",
          ],
          [
            "We are not liable for decisions you make based on calculator outputs, marketplace introductions, or partner communications.",
          ],
          [
            "We are not liable for acts or omissions of partner firms, Stripe, email providers, or hosting providers beyond our reasonable control.",
          ],
          [
            "Our total aggregate liability arising out of or in connection with the Service in any 12-month period is limited to the greater of (a) fees you paid us for the Service in that period, or (b) £100.",
          ],
        ),
      ],
    },
    {
      id: "changes",
      title: "10. Changes and termination",
      blocks: [
        p(
          "We may update these Terms by posting a revised version with a new effective date. Continued use after the effective date constitutes acceptance, except where the law requires a different process.",
        ),
        p(
          "We may suspend or discontinue parts of the Service. You may stop using the Service at any time. Provisions that by nature should survive (including liability limits and intellectual property) continue after termination.",
        ),
      ],
    },
    {
      id: "law",
      title: "11. Governing law",
      blocks: [
        p(
          "These Terms are governed by ",
          c.governingLaw,
          ". Courts of ",
          c.jurisdiction,
          " have exclusive jurisdiction, without prejudice to mandatory consumer protections that may apply where you live in the UK.",
        ),
      ],
    },
  ],
};
