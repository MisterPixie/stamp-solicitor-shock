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

export const GDPR_DOC: LegalDocumentMeta = {
  id: "gdpr",
  title: "GDPR & Data Rights",
  summary: `How ${SITE_NAME} supports UK GDPR rights for marketplace buyers and partner firms — access, portability, erasure, retention exceptions, and how to use self-serve tools.`,
  path: LEGAL_PATHS.gdpr,
  effectiveDate: "4 December 2026",
  sections: [
    {
      id: "intro",
      title: "1. Purpose of this page",
      blocks: [
        p(
          "This page explains your rights under the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018 when you use ",
          c.productName,
          " — a UK stamp-duty calculator with an anonymised conveyancer / solicitor lead marketplace.",
        ),
        callout(
          "Draft — company details are env-configurable (LEGAL_ENTITY_NAME / LEGAL_ADDRESS / LEGAL_CONTACT_EMAIL). Not a substitute for solicitor-reviewed advice. Have a qualified lawyer review before commercial reliance.",
        ),
        p(
          "Operator: ",
          c.operatorName,
          " trading as ",
          c.tradingAs,
          ". Company number: ",
          c.companyNumber,
          ". Address: ",
          c.registeredAddress,
          ". Privacy contact: ",
          c.privacyEmail,
          " (attn: ",
          c.projectContact,
          ").",
        ),
        p(
          "Related: ",
          link(LEGAL_PATHS.privacy, "Privacy Policy"),
          ", ",
          link(LEGAL_PATHS.terms, "Terms of Service"),
          ", ",
          link(LEGAL_PATHS.acceptableUse, "Acceptable Use"),
          ".",
        ),
      ],
    },
    {
      id: "roles",
      title: "2. Controllers and marketplace context",
      blocks: [
        p(
          "We are the controller for personal data we collect through the calculator, magic-link accounts, lead listings, and partner billing. Partner firms that receive your contact details after you approve a request become independent controllers of how they use that data to quote or advise you.",
        ),
        ul(
          [
            "Buyers — homebuyers who submit quote leads and manage contact requests in the buyer inbox.",
          ],
          [
            "Partners — conveyancers, solicitors, or brokers with a firm seat who browse anonymised leads and request contact.",
          ],
          [
            "Before approval, partners see deal context without email or phone. After approval, that firm receives the contact fields needed to reach you.",
          ],
          [
            "Lead contact fields are encrypted at rest (AES-256-GCM). Decryption happens server-side for you (data export), for approved partner notices, and for operational emails — never for anonymised browse.",
          ],
        ),
      ],
    },
    {
      id: "rights",
      title: "3. Your UK GDPR rights",
      blocks: [
        p("Depending on the circumstances, you may have the right to:"),
        ul(
          [
            "Access — obtain confirmation of processing and a copy of your personal data.",
          ],
          [
            "Rectification — have inaccurate personal data corrected.",
          ],
          [
            "Erasure — request deletion where UK GDPR allows (the “right to be forgotten”), subject to exemptions.",
          ],
          [
            "Restriction — ask us to limit processing in certain cases.",
          ],
          [
            "Objection — object to processing based on legitimate interests, including profiling of that kind.",
          ],
          [
            "Portability — receive data you provided in a structured, commonly used, machine-readable format where processing is automated and based on consent or contract.",
          ],
          [
            "Withdraw consent — where we rely on consent (for example per-firm contact reveal); withdrawal does not affect prior lawful processing.",
          ],
          [
            "Complain — to the Information Commissioner’s Office (ICO) at ico.org.uk.",
          ],
        ),
        p(
          "We aim to respond within one month of a verified request. Complex or numerous requests may take longer; we will tell you if so.",
        ),
      ],
    },
    {
      id: "self-serve",
      title: "4. Self-serve tools for buyers",
      blocks: [
        p(
          "Authenticated buyers (magic link) can manage core data rights in-product without waiting for email-only handling:",
        ),
        ul(
          [
            "Download my data — ",
            link("/account/data", "Account → Your data"),
            " downloads a ZIP of Excel spreadsheets (profile, quote leads, contact requests, deletion requests) with contact fields decrypted for you only.",
          ],
          [
            "Request delete my data — the same page lets you confirm an erasure request. We close your open leads, mark them for purge, email you a confirmation, and schedule deletion of marketplace contact data.",
          ],
          [
            "Sign in: ",
            link("/login?callbackUrl=/account/data", "/login"),
            " then open Your data from the buyer portal navigation.",
          ],
        ),
        p(
          "You can still email ",
          c.privacyEmail,
          " for rectification, restriction, objection, or anything the self-serve tools do not cover. We may need to verify you control the email on the account.",
        ),
      ],
    },
    {
      id: "erasure-process",
      title: "5. How erasure works",
      blocks: [
        p(
          "When you confirm “Request delete my data” we:",
        ),
        ul(
          [
            "Record a data-subject erasure request against your account.",
          ],
          [
            "Set your account deletionRequestedAt timestamp and close related marketplace leads.",
          ],
          [
            "Schedule purge of encrypted lead contact fields and related contact requests (typically within about 30 days).",
          ],
          [
            "Email confirmation to the address on your account.",
          ],
        ),
        p(
          "Erasure is not always absolute. UK GDPR allows us to keep certain information where needed for legal obligation, legal claims, or other exemptions. See Retention exceptions below.",
        ),
      ],
    },
    {
      id: "retention-exceptions",
      title: "6. Retention exceptions",
      blocks: [
        p(
          "Even after an erasure request, we may retain limited data where required or permitted:",
        ),
        ul(
          [
            "Billing and tax — partner firm Stripe customer / subscription identifiers and invoice metadata for UK accounting periods (often up to 6 years).",
          ],
          [
            "Legal claims — records needed to establish, exercise, or defend legal claims, or to respond to a regulator.",
          ],
          [
            "Security — short-lived server and authentication logs that rotate on a delayed schedule.",
          ],
          [
            "Approved partners — if you already revealed contact details to a firm, that firm may keep a copy under its own privacy notice. We stop new sharing and purge our marketplace copy on schedule.",
          ],
        ),
        p(
          "When retention ends we delete or irreversibly anonymise remaining copies, subject to backup rotation.",
        ),
      ],
    },
    {
      id: "partners",
      title: "7. Partner firms (firm-scoped data)",
      blocks: [
        p(
          "Partner self-serve export / delete for firm-scoped marketplace data is not yet a full in-product admin console. Firm owners and members should:",
        ),
        ul(
          [
            "Email ",
            c.privacyEmail,
            " from an address on the firm seat, naming the firm and whether you need an export of anonymised browse history / contact-request metadata you created, or deletion of firm membership data after cancelling billing.",
          ],
          [
            "Manage seats and billing in the partner portal; cancelling a subscription does not automatically erase all historical request rows until we process a verified firm request.",
          ],
          [
            "Treat buyer contact details received after approval as your own controller responsibility — do not ask us to erase data you lawfully hold for your client file without following your own retention rules.",
          ],
        ),
        p(
          "We prioritise buyer DSAR download and deletion requests in product; firm-scoped tooling may follow later.",
        ),
      ],
    },
    {
      id: "security",
      title: "8. Security measures (summary)",
      blocks: [
        ul(
          [
            "Magic-link authentication with short-lived tokens and httpOnly session cookies.",
          ],
          [
            "AES-256-GCM encryption of lead name, email, phone, and full postcode at rest.",
          ],
          [
            "HMAC email blind index for ownership lookups without storing a reversible email index.",
          ],
          [
            "Partners never receive plaintext contact fields until the buyer approves that firm.",
          ],
        ),
        p(
          "No security measure is perfect. Report suspected incidents to ",
          c.privacyEmail,
          ".",
        ),
      ],
    },
    {
      id: "ico",
      title: "9. Complaints",
      blocks: [
        p(
          "If you are unhappy with how we handle your personal data, contact us first at ",
          c.privacyEmail,
          ". You also have the right to complain to the Information Commissioner’s Office (ICO): ico.org.uk.",
        ),
      ],
    },
    {
      id: "changes-gdpr",
      title: "10. Changes",
      blocks: [
        p(
          "We may update this page by posting a revised effective date. Material changes will be highlighted in-product or by email where appropriate.",
        ),
      ],
    },
  ],
};
