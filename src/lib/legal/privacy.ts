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

export const PRIVACY_DOC: LegalDocumentMeta = {
  id: "privacy",
  title: "Privacy Policy",
  summary: `How ${SITE_NAME} handles personal data under UK GDPR and PECR-oriented rules — calculator leads, magic links, partner billing, and contact reveal.`,
  path: LEGAL_PATHS.privacy,
  effectiveDate: "4 December 2026",
  sections: [
    {
      id: "intro",
      title: "1. Introduction",
      blocks: [
        p(
          "This Privacy Policy explains how ",
          c.operatorName,
          " (“we”, “us”), trading as ",
          c.tradingAs,
          ", processes personal data when you use ",
          c.productName,
          " at ",
          link(c.siteUrl, c.siteUrl.replace(/^https?:\/\//, "")),
          ".",
        ),
        p(
          "We aim to comply with the UK General Data Protection Regulation (UK GDPR), the Data Protection Act 2018, and — where electronic marketing or cookies are involved — the Privacy and Electronic Communications Regulations (PECR).",
        ),
        callout(
          "Draft policy — operator details are env-configurable (LEGAL_ENTITY_NAME / LEGAL_ADDRESS / LEGAL_CONTACT_EMAIL). Not a substitute for solicitor-reviewed advice. Have a lawyer review before commercial reliance.",
        ),
        p(
          "Data protection / privacy requests: ",
          c.privacyEmail,
          " (attn: ",
          c.projectContact,
          "). Postal: ",
          c.registeredAddress,
          ".",
        ),
      ],
    },
    {
      id: "controller",
      title: "2. Controller",
      blocks: [
        p(
          "For personal data we collect through the Service, we are the data controller. Partner firms that receive your contact details after you approve a request become independent controllers of how they use that data to quote or advise you — their own privacy notices also apply.",
        ),
      ],
    },
    {
      id: "data-we-collect",
      title: "3. Data we collect",
      blocks: [
        p("Depending on how you use the Service, we may process:"),
        ul(
          [
            "Identity and contact data — name, email, phone (optional), postcode — when you submit a lead or sign in.",
          ],
          [
            "Deal / scenario data — calculator inputs and summaries you choose to attach to a lead or share via URL.",
          ],
          [
            "Marketplace metadata — interest type (conveyancer / broker / both), attribution (UTM, partner key), request and approval status.",
          ],
          [
            "Account data — magic-link auth records, firm membership, seat assignments.",
          ],
          [
            "Billing data — firm subscription status, seat counts, Stripe customer / subscription identifiers (card details are handled by Stripe).",
          ],
          [
            "Technical data — IP address, user agent, basic server logs needed to operate and secure the Service.",
          ],
        ),
        p(
          "You do not need an account to run the public calculator. Scenario share links encode inputs in the URL; avoid putting sensitive personal data in shareable links.",
        ),
      ],
    },
    {
      id: "purposes",
      title: "4. Purposes and lawful bases",
      blocks: [
        ul(
          [
            "Provide the calculator and website — legitimate interests in operating a useful planning tool (Art. 6(1)(f)).",
          ],
          [
            "Process lead listings and marketplace matching — performance of a request you initiate / steps at your request before a contract (Art. 6(1)(b)), and legitimate interests in connecting buyers with firms.",
          ],
          [
            "Send magic-link sign-in emails — performance of a contract / authentication you request (Art. 6(1)(b)); transactional messages of this kind are not marketing.",
          ],
          [
            "Partner firm subscriptions and seats — performance of contract (Art. 6(1)(b)) and legal obligation for accounting where applicable (Art. 6(1)(c)).",
          ],
          [
            "Reveal contact details to a firm only after your approval — consent / your clear affirmative action on each request (Art. 6(1)(a)), aligned with the control described at signup.",
          ],
          [
            "Security, abuse prevention, and service improvement — legitimate interests (Art. 6(1)(f)).",
          ],
        ),
        p(
          "If we ever send electronic marketing, we will do so only where PECR allows (for example soft opt-in or consent) and always with an unsubscribe option. We do not sell personal data.",
        ),
      ],
    },
    {
      id: "marketplace-privacy",
      title: "5. Anonymised marketplace and contact reveal",
      blocks: [
        p(
          "Leads listed to partner firms are shown in anonymised form: firms see deal context without your email or phone until you approve that firm’s contact request in your buyer inbox.",
        ),
        ul(
          [
            "Before approval, partners must not receive your direct contact details through the Service.",
          ],
          [
            "After approval, the requesting firm receives the contact fields needed to reach you about that deal.",
          ],
          [
            "You can decline requests. Declining does not automatically erase your lead; you may ask us to delete it (see Your rights).",
          ],
        ),
      ],
    },
    {
      id: "sharing",
      title: "6. Who we share data with",
      blocks: [
        ul(
          [
            "Partner firms — anonymised browse data always; contact details only after your approval of that firm.",
          ],
          [
            "Processors — hosting (e.g. Vercel), database (e.g. Neon), email delivery (e.g. Resend), authentication (Auth.js / NextAuth), and payments (Stripe), under appropriate agreements.",
          ],
          [
            "Professional advisers or authorities — where required by law or to protect rights and safety.",
          ],
        ),
        p(
          "Some processors may process data outside the UK. Where that happens we rely on appropriate safeguards (for example UK IDTA / addendum or adequacy) as required by UK GDPR.",
        ),
      ],
    },
    {
      id: "retention",
      title: "7. Data retention basics",
      blocks: [
        p("We keep personal data only as long as needed for the purposes above:"),
        ul(
          [
            "Calculator use alone — transient; we do not require an account. Server logs are kept for a short operational period (typically up to 90 days) unless needed longer for security investigations.",
          ],
          [
            "Lead listings — retained while the listing is active and for a limited period afterwards (typically up to 24 months) for disputes, audit, and marketplace integrity, unless you request earlier deletion and no overriding need applies.",
          ],
          [
            "Magic-link / session records — short-lived verification tokens; account session data while you remain a user.",
          ],
          [
            "Partner billing — subscription and invoice-related records retained as required for accounting and tax (often up to 6 years in the UK).",
          ],
          [
            "Approved contact reveals — retained with the lead/request history for the same marketplace retention window so both sides have a record of the introduction.",
          ],
        ),
        p(
          "When retention ends we delete or irreversibly anonymise data, subject to backups that rotate out on a delayed schedule.",
        ),
      ],
    },
    {
      id: "cookies",
      title: "8. Cookies and similar technologies",
      blocks: [
        p(
          "We use cookies or similar storage where needed for the Service to function — in particular session / authentication cookies after you request a magic link and sign in, and any strictly necessary cookies required by our hosting platform.",
        ),
        ul(
          [
            "Strictly necessary cookies — authentication, security, and load balancing. These do not require consent under PECR.",
          ],
          [
            "Analytics or advertising cookies — we do not currently set non-essential analytics or advertising cookies. If that changes, we will update this policy and seek consent where PECR requires it.",
          ],
          [
            "You can control cookies through your browser settings; blocking necessary cookies may stop sign-in from working.",
          ],
        ),
      ],
    },
    {
      id: "rights",
      title: "9. Your rights (UK GDPR)",
      blocks: [
        p("Under UK GDPR you may have the right to:"),
        ul(
          ["Access your personal data."],
          ["Rectify inaccurate data."],
          ["Erase data in certain circumstances."],
          ["Restrict or object to certain processing."],
          ["Data portability where processing is automated and based on consent or contract."],
          ["Withdraw consent where we rely on consent (withdrawal does not affect prior lawful processing)."],
          ["Complain to the Information Commissioner’s Office (ICO) at ico.org.uk."],
        ),
        p(
          "Buyers can use self-serve tools at ",
          link("/account/data", "Your data"),
          " (download Excel ZIP export; request deletion). Full UK GDPR rights detail: ",
          link(LEGAL_PATHS.gdpr, "GDPR & Data Rights"),
          ".",
        ),
        p(
          "You can also email ",
          c.privacyEmail,
          ". We may need to verify your identity. We aim to respond within one month.",
        ),
      ],
    },
    {
      id: "children",
      title: "10. Children",
      blocks: [
        p(
          "The Service is aimed at adults dealing with UK property purchases. We do not knowingly collect data from children under 18.",
        ),
      ],
    },
    {
      id: "changes-privacy",
      title: "11. Changes",
      blocks: [
        p(
          "We may update this Privacy Policy by posting a new version with a revised effective date. Material changes will be highlighted in-product or by email where appropriate.",
        ),
        p(
          "Related documents: ",
          link(LEGAL_PATHS.terms, "Terms of Service"),
          ", ",
          link(LEGAL_PATHS.gdpr, "GDPR & Data Rights"),
          ", and ",
          link(LEGAL_PATHS.acceptableUse, "Acceptable Use Policy"),
          ".",
        ),
      ],
    },
  ],
};
